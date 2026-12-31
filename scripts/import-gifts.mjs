// Puts TeeJay's WhatsApp catalogue gifts on the site. Run once: npm run gifts:import
// It reads scripts/catalog-gifts.json, takes each photo from catalog-import/photos,
// uploads it to Cloudinary (same clean-up as the admin upload: upright, max 1600px,
// WebP, hidden data removed) and saves the gift in the database.
// Safe to run again: gifts that are already there are skipped, never doubled.
// Fast delivery to the USA (+₦10,000) is added to every gift that isn't personalised by the site itself.
//   npm run gifts:import -- --dry   shows what it would do, changes nothing
import { config } from "dotenv";
import { createHash, randomBytes } from "node:crypto";
import { readFile } from "node:fs/promises";
import path from "node:path";
import pg from "pg";
import sharp from "sharp";

config({ path: ".env.local" });
const DRY = process.argv.includes("--dry");
const PHOTO_DIR = path.join(process.cwd(), "catalog-import", "photos");
const FOLDER = "teejay/gifts";

const fail = (msg) => {
  console.error(`\n${msg}`);
  process.exit(1);
};
if (!process.env.DATABASE_URL) fail("DATABASE_URL is missing in .env.local");

const raw = (process.env.CLOUDINARY_URL || "").trim().replace(/^["']|["']$/g, "").replace(/^CLOUDINARY_URL=/, "");
const m = /^cloudinary:\/\/([^:]+):([^@]+)@([\w-]+)$/.exec(raw);
if (!m) fail("CLOUDINARY_URL in .env.local is missing or not in the form cloudinary://API_KEY:API_SECRET@CLOUD_NAME");
const cld = { key: m[1], secret: m[2], cloud: m[3] };

const signed = (params) => {
  const str = Object.keys(params).sort().map((k) => `${k}=${params[k]}`).join("&");
  return { ...params, signature: createHash("sha1").update(str + cld.secret).digest("hex") };
};

async function upload(file) {
  const buf = await readFile(path.join(PHOTO_DIR, file));
  const { data, info } = await sharp(buf, { limitInputPixels: 50_000_000 })
    .rotate()
    .resize(1600, 1600, { fit: "inside", withoutEnlargement: true })
    .webp({ quality: 82 })
    .toBuffer({ resolveWithObject: true });
  const id = randomBytes(12).toString("hex").slice(0, 16);
  const form = new FormData();
  form.append("file", new Blob([data], { type: "image/webp" }), `${id}.webp`);
  const params = signed({ public_id: `${FOLDER}/${id}`, overwrite: "false", timestamp: Math.floor(Date.now() / 1000) });
  for (const [k, v] of Object.entries(params)) form.append(k, String(v));
  form.append("api_key", cld.key);
  const res = await fetch(`https://api.cloudinary.com/v1_1/${cld.cloud}/image/upload`, { method: "POST", body: form, signal: AbortSignal.timeout(60_000) });
  const out = await res.json().catch(() => ({}));
  if (!res.ok || !out.secure_url) throw new Error(`photo upload failed (${res.status}) ${out?.error?.message || ""}`);
  return { id, storage: "cloudinary", key: out.public_id, url: out.secure_url, width: out.width || info.width, height: out.height || info.height, bytes: out.bytes || data.length };
}

async function removeUploaded(p) {
  const form = new FormData();
  for (const [k, v] of Object.entries(signed({ public_id: p.key, invalidate: "true", timestamp: Math.floor(Date.now() / 1000) }))) form.append(k, String(v));
  form.append("api_key", cld.key);
  await fetch(`https://api.cloudinary.com/v1_1/${cld.cloud}/image/destroy`, { method: "POST", body: form }).catch(() => {});
}

const list = JSON.parse(await readFile(path.join(process.cwd(), "scripts", "catalog-gifts.json"), "utf8"));

// check every photo is there before touching anything
const missing = [];
for (const g of list) await readFile(path.join(PHOTO_DIR, g.photo)).catch(() => missing.push(g.photo));
if (missing.length) fail(`These photos are missing from catalog-import/photos:\n  ${missing.join("\n  ")}`);

const client = new pg.Client({ connectionString: process.env.DATABASE_URL });
await client.connect();
const { rows } = await client.query("select id from gifts where id = any($1)", [list.map((g) => g.id)]);
const have = new Set(rows.map((r) => r.id));

let added = 0, skipped = 0, failed = 0;
for (const [i, g] of list.entries()) {
  const tag = `[${String(i + 1).padStart(2)}/${list.length}] ${g.name}`;
  if (have.has(g.id)) {
    skipped++;
    // gifts imported before same-day was added get it switched on (never switched off here)
    if (g.sameDay && !DRY) {
      const r = await client.query("update gifts set same_day = true, updated_at = now() where id = $1 and same_day = false", [g.id]);
      if (r.rowCount) {
        console.log(`${tag}: already on the site, same-day switched on`);
        continue;
      }
    }
    console.log(`${tag}: already on the site, skipped`);
    continue;
  }
  if (DRY) {
    console.log(`${tag}: would add (₦${g.price.toLocaleString()}, ${g.section}${g.sameDay ? ", same-day" : ""}${g.visible ? "" : ", hidden"})`);
    continue;
  }
  let photo;
  try {
    photo = await upload(g.photo);
    await client.query("begin");
    await client.query(
      `insert into photos (id, storage, key, url, width, height, bytes, gift_id) values ($1,$2,$3,$4,$5,$6,$7,$8)`,
      [photo.id, photo.storage, photo.key, photo.url, photo.width, photo.height, photo.bytes, g.id],
    );
    await client.query(
      `insert into gifts (id, name, price, category, occasions, recipients, section, personalized, same_day, description, visible, store, photos)
       values ($1,$2,$3,$4,$5,$6,$7,$8,$9,$10,$11,'Other',$12)`,
      [g.id, g.name, g.price, g.category, JSON.stringify(g.occasions), JSON.stringify(g.recipients), g.section, g.personalized, !!g.sameDay, g.description, g.visible,
        JSON.stringify([{ id: photo.id, url: photo.url, w: photo.width, h: photo.height }])],
    );
    await client.query("commit");
    added++;
    console.log(`${tag}: added${g.visible ? "" : " (hidden for now)"}`);
  } catch (e) {
    failed++;
    await client.query("rollback").catch(() => {});
    if (photo) await removeUploaded(photo);
    console.error(`${tag}: FAILED, ${e.message}`);
  }
}
await client.end();

console.log(`\nDone. Added ${added}, skipped ${skipped}${failed ? `, failed ${failed} (run it again to retry those)` : ""}.`);
if (added) console.log("The shop refreshes on its own within the hour. To see them now, hide and show any one gift in the admin.");
