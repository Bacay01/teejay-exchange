// Creates (or resets) the admin account. Run: npm run admin:create
// It asks for the email and password here in your terminal, so they never go in a file or chat.
import { config } from "dotenv";
import { createInterface } from "node:readline";
import { randomBytes } from "node:crypto";
import pg from "pg";
import { hash } from "@node-rs/argon2";

config({ path: ".env.local" });
if (!process.env.DATABASE_URL) {
  console.error("DATABASE_URL is missing in .env.local");
  process.exit(1);
}

const rl = createInterface({ input: process.stdin, output: process.stdout });
const ask = (q, hidden = false) =>
  new Promise((res) => {
    if (!hidden) return rl.question(q, res);
    process.stdout.write(q);
    const onData = (c) => {
      if (["\n", "\r", "\u0004"].includes(c.toString())) process.stdout.write("\n");
      else process.stdout.write("\x1B[2K\x1B[200D" + q + "•".repeat(rl.line.length));
    };
    process.stdin.on("data", onData);
    rl.question("", (v) => {
      process.stdin.off("data", onData);
      res(v);
    });
  });

const email = (await ask("Admin email: ")).trim().toLowerCase();
if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
  console.error("That email doesn't look right.");
  process.exit(1);
}
const pw = await ask("Password (at least 12 characters): ", true);
if (pw.length < 12) {
  console.error("Use at least 12 characters.");
  process.exit(1);
}
if ((await ask("Type it again: ", true)) !== pw) {
  console.error("The two passwords don't match.");
  process.exit(1);
}
rl.close();

const passwordHash = await hash(pw, { memoryCost: 19456, timeCost: 2, parallelism: 1 });
const client = new pg.Client({ connectionString: process.env.DATABASE_URL });
await client.connect();
const id = randomBytes(12).toString("base64url");
// A reset also unlinks the authenticator app and signs out every device
await client.query(
  `insert into admins (id, email, password_hash) values ($1, $2, $3)
   on conflict (email) do update set password_hash = excluded.password_hash, totp_secret = null, totp_pending = null, totp_last_step = 0`,
  [id, email, passwordHash],
);
await client.query(`delete from admin_sessions where admin_id = (select id from admins where email = $1)`, [email]);
await client.end();
console.log(`\nAdmin ready: ${email}\nSign in at /admin/login. The first time, you'll link an authenticator app.`);
