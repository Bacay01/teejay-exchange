import "server-only";
import { cookies } from "next/headers";
import { connection } from "next/server";
import { redirect } from "next/navigation";
import { and, desc, eq, gt, isNull, ne } from "drizzle-orm";
import { hash, verify } from "@node-rs/argon2";
import { Secret, TOTP } from "otpauth";
import { adminResets, adminSessions, admins, db } from "./db";
import { emailHtml, sendEmail, siteUrl } from "./email";
import { decrypt, encrypt, randomToken, sha256, sign, unsign } from "./crypto";
import { clearLimit, hit, isBlocked } from "./rate-limit";
import { requestInfo } from "./request-info";

const PROD = process.env.NODE_ENV === "production";
// __Host- cookies only work over https, so plain names on localhost
export const SESSION_COOKIE = PROD ? "__Host-tj_admin" : "tj_admin";
const PENDING_COOKIE = PROD ? "__Host-tj_admin_step" : "tj_admin_step";
const SESSION_DAYS = 30;
const DAY = 86_400_000;
const cookieBase = { httpOnly: true, secure: PROD, sameSite: "strict", path: "/" };
// __Host- cookies can only be removed with the same Secure/Path flags they were set with
const dropCookie = (store, name) => store.set(name, "", { ...cookieBase, maxAge: 0 });

const ARGON = { memoryCost: 19_456, timeCost: 2, parallelism: 1 }; // OWASP minimum for argon2id
export const hashPassword = (pw) => hash(pw, ARGON);
// verified when the email doesn't exist, so a wrong email takes as long as a wrong password
let dummyHash;
const dummy = async () => (dummyHash ??= await hash("not-a-real-password", ARGON));

const totpFor = (email, secret) => new TOTP({ issuer: "TeeJay Exchange", label: email, algorithm: "SHA1", digits: 6, period: 30, secret: Secret.fromBase32(secret) });

const LOGIN_LIMIT = { email: 5, ip: 20, window: 15 * 60 };
const CODE_LIMIT = { tries: 5, window: 10 * 60 };
const LOCKED = "Too many tries. Wait 15 minutes, then try again.";

// Step 1: email + password. Same answer whether the email or the password was wrong.
export async function checkPassword(email, password) {
  const { ip } = await requestInfo();
  const e = email.trim().toLowerCase();
  const [byEmail, byIp] = await Promise.all([hit(`login:email:${e}`, LOGIN_LIMIT.email, LOGIN_LIMIT.window), hit(`login:ip:${ip}`, LOGIN_LIMIT.ip, LOGIN_LIMIT.window)]);
  if (!byEmail.ok || !byIp.ok) return { ok: false, error: LOCKED };

  const [admin] = await db.select().from(admins).where(eq(admins.email, e));
  const good = admin ? await verify(admin.passwordHash, password).catch(() => false) : (await verify(await dummy(), password).catch(() => false), false);
  if (!good) return { ok: false, error: "That email and password don't match." };

  // Password is right: remember that for 5 minutes while we ask for the code
  const store = await cookies();
  store.set(PENDING_COOKIE, sign({ a: admin.id, n: randomToken(8) }, 5 * 60), { ...cookieBase, maxAge: 5 * 60 });
  if (admin.totpSecret) return { ok: true, step: "code" };

  // First sign-in: link an authenticator app
  const secret = new Secret({ size: 20 }).base32;
  await db.update(admins).set({ totpPending: encrypt(secret) }).where(eq(admins.id, admin.id));
  return { ok: true, step: "setup", secret, uri: totpFor(e, secret).toString() };
}

// Step 2: the 6-digit code from the app. On success the device gets its own session.
export async function checkCode(code) {
  const store = await cookies();
  const pending = unsign(store.get(PENDING_COOKIE)?.value);
  if (!pending) return { ok: false, expired: true, error: "That took too long. Sign in again." };
  const tries = await hit(`code:${pending.a}:${pending.n}`, CODE_LIMIT.tries, CODE_LIMIT.window);
  if (!tries.ok) {
    dropCookie(store, PENDING_COOKIE);
    return { ok: false, expired: true, error: "Too many wrong codes. Sign in again." };
  }

  const [admin] = await db.select().from(admins).where(eq(admins.id, pending.a));
  if (!admin) return { ok: false, expired: true, error: "Sign in again." };
  const linking = !admin.totpSecret;
  const box = admin.totpSecret || admin.totpPending;
  if (!box) return { ok: false, expired: true, error: "Sign in again." };
  const step = codeStep(admin, box, code);
  if (!step) return { ok: false, error: "That code isn't right. Check the app and try again." };

  await db
    .update(admins)
    .set(linking ? { totpSecret: box, totpPending: null, totpLastStep: step } : { totpLastStep: step })
    .where(eq(admins.id, admin.id));
  await clearLimit(`login:email:${admin.email}`);
  dropCookie(store, PENDING_COOKIE);
  await startSession(admin.id);
  return { ok: true };
}

// Checks a 6-digit code against the (encrypted) secret. Returns its time step, or 0 if wrong
// or already used (each code works once).
function codeStep(admin, box, code) {
  const delta = totpFor(admin.email, decrypt(box)).validate({ token: code, window: 1 });
  if (delta === null) return 0;
  const step = Math.floor(Date.now() / 30_000) + delta;
  return step > admin.totpLastStep ? step : 0;
}

// Change password: needs the current password AND a fresh code. Signs out every other device.
export async function changePassword(admin, current, code, next) {
  const tries = await hit(`pwchange:${admin.id}`, 5, 15 * 60);
  if (!tries.ok) return { ok: false, errors: { form: LOCKED } };
  const [row] = await db.select().from(admins).where(eq(admins.id, admin.id));
  if (!row?.totpSecret) return { ok: false, errors: { form: "Sign in again first." } };
  if (!(await verify(row.passwordHash, current).catch(() => false))) return { ok: false, errors: { current: "That isn't your current password." } };
  const step = codeStep(row, row.totpSecret, code);
  if (!step) return { ok: false, errors: { code: "That code isn't right. Use a new one from the app." } };
  await db.update(admins).set({ passwordHash: await hashPassword(next), totpLastStep: step }).where(eq(admins.id, admin.id));
  await signOutOthers(admin);
  await clearLimit(`pwchange:${admin.id}`);
  await sendEmail({
    to: row.email,
    subject: "Your TeeJay Exchange admin password was changed",
    text: "Your admin password was just changed from Settings, and your other devices were signed out. If this wasn't you, contact your developer straight away.",
    html: emailHtml({ title: "Password changed", body: ["Your admin password was just changed from Settings, and your other devices were signed out.", "If this wasn't you, contact your developer straight away."] }),
  });
  return { ok: true };
}

async function startSession(adminId) {
  const { device } = await requestInfo();
  const token = randomToken();
  await db.insert(adminSessions).values({ id: sha256(token), adminId, device, expiresAt: new Date(Date.now() + SESSION_DAYS * DAY) });
  (await cookies()).set(SESSION_COOKIE, token, { ...cookieBase, maxAge: SESSION_DAYS * 86_400 });
}

// The signed-in admin for this request, or null. Sessions slide: each visit keeps them alive 30 days.
export async function getAdmin() {
  await connection(); // always checked per request, never during a static render
  const token = (await cookies()).get(SESSION_COOKIE)?.value;
  if (!token || token.length > 100) return null;
  const id = sha256(token);
  const [row] = await db
    .select({ sessionId: adminSessions.id, lastSeenAt: adminSessions.lastSeenAt, adminId: admins.id, email: admins.email })
    .from(adminSessions)
    .innerJoin(admins, eq(admins.id, adminSessions.adminId))
    .where(and(eq(adminSessions.id, id), gt(adminSessions.expiresAt, new Date())));
  if (!row) return null;
  if (Date.now() - row.lastSeenAt.getTime() > 10 * 60_000) {
    await db.update(adminSessions).set({ lastSeenAt: new Date(), expiresAt: new Date(Date.now() + SESSION_DAYS * DAY) }).where(eq(adminSessions.id, id));
  }
  return { id: row.adminId, email: row.email, sessionId: row.sessionId };
}

// Every admin page and admin action starts with this.
export async function requireAdmin() {
  const admin = await getAdmin();
  if (!admin) throw new Error("Not signed in as admin");
  return admin;
}
export async function requireAdminPage() {
  const admin = await getAdmin();
  if (!admin) redirect("/allwell-tj/login");
  return admin;
}

export async function endSession() {
  const store = await cookies();
  const token = store.get(SESSION_COOKIE)?.value;
  if (token) await db.delete(adminSessions).where(eq(adminSessions.id, sha256(token)));
  dropCookie(store, SESSION_COOKIE);
}

export async function listDevices(admin) {
  const rows = await db.select().from(adminSessions).where(and(eq(adminSessions.adminId, admin.id), gt(adminSessions.expiresAt, new Date()))).orderBy(desc(adminSessions.lastSeenAt));
  // the browser gets a short handle, never the stored session id
  return rows.map((r) => ({ handle: r.id.slice(0, 16), device: r.device, createdAt: r.createdAt.toISOString(), lastSeenAt: r.lastSeenAt.toISOString(), current: r.id === admin.sessionId }));
}

export async function signOutDevice(admin, handle) {
  const rows = await db.select({ id: adminSessions.id }).from(adminSessions).where(eq(adminSessions.adminId, admin.id));
  const hitRow = rows.find((r) => r.id.slice(0, 16) === handle && r.id !== admin.sessionId);
  if (hitRow) await db.delete(adminSessions).where(eq(adminSessions.id, hitRow.id));
  return !!hitRow;
}

export const signOutOthers = (admin) => db.delete(adminSessions).where(and(eq(adminSessions.adminId, admin.id), ne(adminSessions.id, admin.sessionId)));

export const loginBlocked = (email) => isBlocked(`login:email:${email.trim().toLowerCase()}`, LOGIN_LIMIT.email);

// ---------- Forgot password ----------
const RESET_MINUTES = 30;

// Always answers the same way, so nobody can use this to find out the admin's email.
export async function requestReset(email) {
  const { ip } = await requestInfo();
  const e = email.trim().toLowerCase();
  const [byEmail, byIp] = await Promise.all([hit(`reset:email:${e}`, 3, 60 * 60), hit(`reset:ip:${ip}`, 10, 60 * 60)]);
  if (!byEmail.ok || !byIp.ok) return;
  const [admin] = await db.select().from(admins).where(eq(admins.email, e));
  if (!admin) return;
  const token = randomToken();
  await db.delete(adminResets).where(eq(adminResets.adminId, admin.id)); // only the newest link works
  await db.insert(adminResets).values({ id: sha256(token), adminId: admin.id, expiresAt: new Date(Date.now() + RESET_MINUTES * 60_000) });
  const link = `${siteUrl()}/allwell-tj/reset?t=${token}`;
  await sendEmail({
    to: admin.email,
    subject: "Reset your TeeJay Exchange admin password",
    text: `Someone asked to reset the admin password.\n\nOpen this link within ${RESET_MINUTES} minutes:\n${link}\n\nYou'll also need a code from your authenticator app. If this wasn't you, ignore this email. Your password stays the same.`,
    html: emailHtml({
      title: "Reset your password",
      body: [`Someone asked to reset the admin password. The link works once, for ${RESET_MINUTES} minutes.`, "You'll also need a code from your authenticator app. If this wasn't you, ignore this email. Your password stays the same."],
      button: { href: link, label: "Choose a new password" },
    }),
  });
}

async function findReset(token) {
  if (typeof token !== "string" || token.length < 30 || token.length > 100) return null;
  const [row] = await db
    .select({ id: adminResets.id, admin: admins })
    .from(adminResets)
    .innerJoin(admins, eq(admins.id, adminResets.adminId))
    .where(and(eq(adminResets.id, sha256(token)), gt(adminResets.expiresAt, new Date()), isNull(adminResets.usedAt)));
  return row || null;
}

export async function checkReset(token) {
  const row = await findReset(token);
  return row ? { ok: true, needsCode: !!row.admin.totpSecret } : { ok: false };
}

export async function resetPassword(token, next, code) {
  const row = await findReset(token);
  if (!row) return { ok: false, expired: true, errors: { form: "This link has expired or was already used. Ask for a new one." } };
  const admin = row.admin;
  const tries = await hit(`resetcode:${row.id}`, 5, RESET_MINUTES * 60);
  if (!tries.ok) {
    await db.update(adminResets).set({ usedAt: new Date() }).where(eq(adminResets.id, row.id));
    return { ok: false, expired: true, errors: { form: "Too many wrong codes. Ask for a new link." } };
  }
  let step = admin.totpLastStep;
  if (admin.totpSecret) {
    step = codeStep(admin, admin.totpSecret, code || "");
    if (!step) return { ok: false, errors: { code: "That code isn't right. Use a new one from the app." } };
  }
  // the link is used up even if something below fails
  await db.update(adminResets).set({ usedAt: new Date() }).where(eq(adminResets.id, row.id));
  await db.update(admins).set({ passwordHash: await hashPassword(next), totpLastStep: step }).where(eq(admins.id, admin.id));
  await db.delete(adminSessions).where(eq(adminSessions.adminId, admin.id)); // sign out everywhere
  await clearLimit(`login:email:${admin.email}`);
  await sendEmail({
    to: admin.email,
    subject: "Your TeeJay Exchange admin password was changed",
    text: "Your admin password was just reset and every device was signed out. If this wasn't you, contact your developer straight away.",
    html: emailHtml({ title: "Password changed", body: ["Your admin password was just reset and every device was signed out.", "If this wasn't you, contact your developer straight away."] }),
  });
  return { ok: true };
}
