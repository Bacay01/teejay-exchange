import "server-only";
import { createHash } from "node:crypto";
import { mkdir, readFile, unlink, writeFile } from "node:fs/promises";
import path from "node:path";
import sharp from "sharp";
import { newId } from "./crypto";

// Where gift photos are kept.
// Production: Cloudinary (CLOUDINARY_URL = cloudinary://API_KEY:API_SECRET@CLOUD_NAME).
// Local dev without that key: files in .data/uploads, served by /api/photos/[name].
// (A production build run locally needs PHOTO_STORE=local to use the disk.)
const PROD = process.env.NODE_ENV === "production";
export const LOCAL_DIR = path.join(process.cwd(), ".data", "uploads");
const FOLDER = "teejay/gifts";
const ALLOWED = new Set(["jpeg", "png", "webp", "avif", "heif", "gif"]);
export const MAX_UPLOAD_BYTES = 8 * 1024 * 1024;

// Messages in PhotoError are shown to the admin, so they stay plain and friendly.
// Technical details (setup problems, Cloudinary replies) only go to the server log.
export class PhotoError extends Error {}
const UNAVAILABLE = "Photo uploads aren't available right now. Please try again in a few minutes.";
const setupProblem = (detail) => {
  console.error(`[photos] setup problem: ${detail}`);
  return new PhotoError(UNAVAILABLE);
};

function cloudinary() {
  // also accepts the value pasted with its name in front ("CLOUDINARY_URL=cloudinary://..."), a common copy slip
  const raw = (process.env.CLOUDINARY_URL || "").trim().replace(/^["']|["']$/g, "").replace(/^CLOUDINARY_URL=/, "");
  if (!raw) return null;
  const m = /^cloudinary:\/\/([^:]+):([^@]+)@([\w-]+)$/.exec(raw);
  if (!m) throw setupProblem("CLOUDINARY_URL is set but not in the form cloudinary://API_KEY:API_SECRET@CLOUD_NAME");
  return { key: m[1], secret: m[2], cloud: m[3] };
}

export function photoStorage() {
  if (cloudinary()) return "cloudinary";
  // never write to the server's disk in production (Vercel's disk isn't kept); PHOTO_STORE=local is for testing only
  if (PROD && process.env.PHOTO_STORE !== "local") return null;
  return "local";
}

// Cloudinary signs requests with sha1 of the sorted params + the secret.
function signed(params, secret) {
  const str = Object.keys(params).sort().map((k) => `${k}=${params[k]}`).join("&");
  return { ...params, signature: createHash("sha1").update(str + secret).digest("hex") };
}


// Checks the file really is a picture, turns it upright, caps it at 1600px, removes hidden data
// (like the GPS location phones add), saves it as WebP, then stores it. Returns the row to save.
export async function storePhoto(buffer) {
  const storage = photoStorage();
  if (!storage) throw setupProblem("CLOUDINARY_URL is missing on this server");
  if (!buffer?.length || buffer.length > MAX_UPLOAD_BYTES) throw new PhotoError("Each photo must be under 8 MB.");

  let meta;
  try {
    meta = await sharp(buffer, { limitInputPixels: 50_000_000 }).metadata();
  } catch {
    throw new PhotoError("That file isn't a photo. Please choose a JPG, PNG or WEBP picture.");
  }
  if (!ALLOWED.has(meta.format)) throw new PhotoError("Please choose a JPG, PNG or WEBP picture.");

  const { data, info } = await sharp(buffer, { limitInputPixels: 50_000_000, animated: false })
    .rotate()
    .resize(1600, 1600, { fit: "inside", withoutEnlargement: true })
    .webp({ quality: 82 })
    .toBuffer({ resolveWithObject: true });

  const id = newId().replace(/[^a-zA-Z0-9]/g, "").slice(0, 16).toLowerCase() || newId();

  if (storage === "local") {
    await mkdir(LOCAL_DIR, { recursive: true });
    const name = `${id}.webp`;
    await writeFile(path.join(LOCAL_DIR, name), data);
    return { id, storage, key: name, url: `/api/photos/${name}`, width: info.width, height: info.height, bytes: data.length };
  }

  const c = cloudinary();
  const params = signed({ public_id: `${FOLDER}/${id}`, overwrite: "false", timestamp: Math.floor(Date.now() / 1000) }, c.secret);
  const form = new FormData();
  form.append("file", new Blob([data], { type: "image/webp" }), `${id}.webp`);
  for (const [k, v] of Object.entries(params)) form.append(k, String(v));
  form.append("api_key", c.key);
  const res = await fetch(`https://api.cloudinary.com/v1_1/${c.cloud}/image/upload`, { method: "POST", body: form, signal: AbortSignal.timeout(30_000) });
  const out = await res.json().catch(() => ({}));
  if (!res.ok || !out.secure_url) {
    console.error("[photos] Cloudinary upload failed", res.status, out?.error?.message);
    throw new PhotoError("Couldn't upload that photo. Please try again.");
  }
  return { id, storage, key: out.public_id, url: out.secure_url, width: out.width, height: out.height, bytes: out.bytes };
}

// Removes the file. Failures are logged, not thrown: a missing file must never block deleting a gift.
export async function removePhotoFile(row) {
  try {
    if (row.storage === "local") {
      if (/^[a-z0-9]+\.webp$/.test(row.key)) await unlink(path.join(LOCAL_DIR, row.key));
      return;
    }
    const c = cloudinary();
    if (!c) return;
    const params = signed({ public_id: row.key, invalidate: "true", timestamp: Math.floor(Date.now() / 1000) }, c.secret);
    const form = new FormData();
    for (const [k, v] of Object.entries(params)) form.append(k, String(v));
    form.append("api_key", c.key);
    await fetch(`https://api.cloudinary.com/v1_1/${c.cloud}/image/destroy`, { method: "POST", body: form, signal: AbortSignal.timeout(15_000) });
  } catch (e) {
    console.error("Photo delete failed", row.key, e?.message);
  }
}

export async function readLocalPhoto(name) {
  if (photoStorage() !== "local" || !/^[a-z0-9]+\.webp$/.test(name)) return null;
  try {
    return await readFile(path.join(LOCAL_DIR, name));
  } catch {
    return null;
  }
}
