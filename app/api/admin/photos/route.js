import { NextResponse } from "next/server";
import { getAdmin } from "@/lib/server/admin-auth";
import { db, photos } from "@/lib/server/db";
import { hit } from "@/lib/server/rate-limit";
import { MAX_UPLOAD_BYTES, PhotoError, storePhoto } from "@/lib/server/photo-store";

// Admin uploads one gift photo. The server checks it's really a picture, cleans it and stores it.
// The gift only points at it once the gift is saved.
export async function POST(request) {
  const admin = await getAdmin();
  if (!admin) return NextResponse.json({ ok: false, reason: "Your session has ended. Please sign in again." }, { status: 401 });

  // same-site only: blocks other websites from posting here with the admin's cookie
  const origin = request.headers.get("origin");
  if (origin && origin !== new URL(request.url).origin) return NextResponse.json({ ok: false, reason: "Not allowed." }, { status: 403 });

  if (!(await hit(`upload:${admin.id}`, 200, 60 * 60)).ok) {
    return NextResponse.json({ ok: false, reason: "That's a lot of photos in an hour. Wait a bit, then try again." }, { status: 429 });
  }
  if (Number(request.headers.get("content-length") || 0) > MAX_UPLOAD_BYTES + 64 * 1024) {
    return NextResponse.json({ ok: false, reason: "Each photo must be under 8 MB." }, { status: 413 });
  }

  let file;
  try {
    file = (await request.formData()).get("file");
  } catch {
    return NextResponse.json({ ok: false, reason: "Couldn't read that upload." }, { status: 400 });
  }
  if (!file || typeof file === "string") return NextResponse.json({ ok: false, reason: "No photo was sent." }, { status: 400 });

  try {
    const row = await storePhoto(Buffer.from(await file.arrayBuffer()));
    await db.insert(photos).values(row);
    return NextResponse.json({ ok: true, photo: { id: row.id, url: row.url } });
  } catch (e) {
    if (e instanceof PhotoError) return NextResponse.json({ ok: false, reason: e.message }, { status: 400 });
    console.error("[photos] upload failed", e);
    return NextResponse.json({ ok: false, reason: "Couldn't upload that photo. Please try again." }, { status: 500 });
  }
}
