import "server-only";
import { cacheLife, cacheTag } from "next/cache";
import { and, desc, eq, inArray, isNull, lt } from "drizzle-orm";
import { db, gifts, photos } from "./db";
import { removePhotoFile } from "./photo-store";
import { SAMPLE_EXTRAS, SAMPLE_GIFTS } from "@/lib/sample-gifts";
import { withGiftDefaults } from "@/lib/catalog";

export const GIFTS_TAG = "gifts";

// What customers may see. Never includes where TeeJay buys it (store, source link).
function toPublic(row) {
  return withGiftDefaults({
    id: row.id,
    name: row.name,
    price: row.price,
    salePrice: row.salePrice ?? undefined,
    category: row.category,
    occasions: row.occasions,
    recipients: row.recipients,
    section: row.section,
    personalized: row.personalized,
    express: row.express,
    expressFee: row.expressFee ?? undefined,
    sameDay: row.sameDay,
    sameDayFee: row.sameDayFee ?? undefined,
    editorsPick: row.editorsPick,
    description: row.description,
    inStock: row.inStock,
    visible: row.visible,
    photos: row.photos.map((p) => p.url),
    sample: row.sample,
    createdAt: row.createdAt.getTime(),
  });
}

// The admin also gets the private fields and the photo ids (to edit or reorder them).
const toAdmin = (row) => ({ ...toPublic(row), store: row.store, sourceUrl: row.sourceUrl, photoRefs: row.photos });

// The shop's catalogue: cached and shared by every visitor, refreshed the moment the admin changes a gift.
export async function listPublicGifts() {
  "use cache";
  cacheTag(GIFTS_TAG);
  try {
    const rows = await db.select().from(gifts).where(eq(gifts.visible, true)).orderBy(desc(gifts.createdAt));
    cacheLife("hours");
    return rows.map(toPublic);
  } catch (e) {
    // database unreachable (e.g. during a deploy): show an empty shop briefly and try again soon, never crash the site
    console.error("[gifts] couldn't load the catalogue:", e?.cause?.message || e?.message);
    cacheLife("minutes"); // retried within about a minute
    return [];
  }
}

export async function listAdminGifts() {
  const rows = await db.select().from(gifts).orderBy(desc(gifts.createdAt));
  return rows.map(toAdmin);
}

export async function getGiftRow(id) {
  const [row] = await db.select().from(gifts).where(eq(gifts.id, id));
  return row || null;
}

// The site's own sample photos (in /public/gifts) may stay on a gift TeeJay edits.
const SITE_PHOTOS = new Set(SAMPLE_GIFTS.flatMap((g) => g.photos || []));

// Saves a checked gift. Each photo is an upload id (must exist and be free or already on this gift)
// or "site:/gifts/…jpg" for one of the sample photos.
export async function upsertGift(id, data, photoIds) {
  const uploadIds = photoIds.filter((p) => !p.startsWith("site:"));
  const found = uploadIds.length ? await db.select().from(photos).where(inArray(photos.id, uploadIds)) : [];
  const byId = new Map(found.map((p) => [p.id, p]));
  const ordered = [];
  for (const pid of photoIds) {
    if (pid.startsWith("site:")) {
      const url = pid.slice(5);
      if (!SITE_PHOTOS.has(url)) return { ok: false, errors: { photos: "One of the photos couldn't be found. Remove it and add it again." } };
      ordered.push({ id: "", url, w: 0, h: 0 });
      continue;
    }
    const p = byId.get(pid);
    if (!p || (p.giftId && p.giftId !== id)) return { ok: false, errors: { photos: "One of the photos couldn't be found. Remove it and add it again." } };
    ordered.push({ id: p.id, url: p.url, w: p.width, h: p.height });
  }

  const values = {
    name: data.name,
    price: data.price,
    salePrice: data.salePrice ?? null,
    category: data.category,
    occasions: data.occasions,
    recipients: data.recipients,
    section: data.section,
    personalized: data.personalized,
    express: data.express && !data.personalized,
    expressFee: data.express && !data.personalized ? data.expressFee ?? null : null,
    sameDay: data.sameDay,
    sameDayFee: data.sameDay ? data.sameDayFee ?? null : null,
    editorsPick: data.editorsPick,
    description: data.description,
    inStock: data.inStock,
    visible: data.visible,
    store: data.store,
    sourceUrl: data.sourceUrl,
    photos: ordered,
    sample: false,
    updatedAt: new Date(),
  };

  const before = await getGiftRow(id);
  await db.transaction(async (tx) => {
    // only one editor's pick at a time
    if (data.editorsPick) await tx.update(gifts).set({ editorsPick: false }).where(eq(gifts.editorsPick, true));
    if (before) await tx.update(gifts).set(values).where(eq(gifts.id, id));
    else await tx.insert(gifts).values({ id, ...values });
    if (uploadIds.length) await tx.update(photos).set({ giftId: id }).where(inArray(photos.id, uploadIds));
  });

  // photos taken off this gift are deleted
  const dropped = (before?.photos || []).filter((p) => p.id && !uploadIds.includes(p.id)).map((p) => p.id);
  if (dropped.length) await deletePhotos(dropped);
  return { ok: true };
}

async function deletePhotos(ids) {
  const rows = await db.select().from(photos).where(inArray(photos.id, ids));
  await db.delete(photos).where(inArray(photos.id, ids));
  await Promise.all(rows.map(removePhotoFile));
}

export async function deleteGift(id) {
  const row = await getGiftRow(id);
  if (!row) return false;
  await db.delete(gifts).where(eq(gifts.id, id));
  const ids = row.photos.map((p) => p.id).filter(Boolean);
  if (ids.length) await deletePhotos(ids);
  return true;
}

export const setGiftVisible = (id, visible) => db.update(gifts).set({ visible, updatedAt: new Date() }).where(eq(gifts.id, id));

// Uploads that never ended up on a saved gift (editor closed, save failed) are removed after a day.
export async function cleanOrphanPhotos() {
  const old = await db
    .select({ id: photos.id })
    .from(photos)
    .where(and(isNull(photos.giftId), lt(photos.createdAt, new Date(Date.now() - 864e5))))
    .limit(50);
  if (old.length) await deletePhotos(old.map((p) => p.id));
}

// Sample gifts with the site's own photos, so the shop isn't empty before TeeJay adds his.
// Sample photos are site files, not uploads, so they have no photo id.
export async function loadSampleGifts() {
  const now = Date.now();
  const rows = SAMPLE_GIFTS.map((g, i) => {
    const x = withGiftDefaults({ ...g, ...SAMPLE_EXTRAS[g.id] });
    return {
      id: g.id,
      name: x.name,
      price: x.price,
      salePrice: x.salePrice ?? null,
      category: x.category,
      occasions: x.occasions,
      recipients: x.recipients,
      section: x.section,
      personalized: !!x.personalized,
      express: !!x.express,
      expressFee: x.expressFee ?? null,
      sameDay: !!x.sameDay,
      sameDayFee: x.sameDayFee ?? null,
      editorsPick: !!x.editorsPick,
      description: x.description || "",
      inStock: true,
      visible: true,
      store: "Other",
      sourceUrl: "",
      photos: (x.photos || []).map((url) => ({ id: "", url, w: 0, h: 0 })),
      sample: true,
      createdAt: new Date(now - i * 36e5),
      updatedAt: new Date(now - i * 36e5),
    };
  });
  await db.transaction(async (tx) => {
    // don't steal the editor's pick from one of TeeJay's own gifts
    const [mine] = await tx.select({ id: gifts.id }).from(gifts).where(and(eq(gifts.editorsPick, true), eq(gifts.sample, false))).limit(1);
    await tx.delete(gifts).where(eq(gifts.sample, true));
    await tx.insert(gifts).values(mine ? rows.map((r) => ({ ...r, editorsPick: false })) : rows);
  });
}

export const clearSampleGifts = () => db.delete(gifts).where(eq(gifts.sample, true));
