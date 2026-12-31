"use client";

import { useRef, useState, useTransition } from "react";
import { ArrowLeft, Check, ImagePlus, Loader2, Plus, Star, X } from "lucide-react";
import { Field, inputProps, textareaProps } from "../find/Field";
import { CATEGORIES, DEFAULT_STANDARD_DAYS, FAST_DAYS, MAX_GIFT_PHOTOS, PERSONALISED_DAYS } from "@/lib/catalog";
import { OCCASIONS, RECIPIENTS, SECTIONS } from "@/lib/site";
import { STORE_NAMES } from "@/lib/admin-schemas";
import { PHOTO_TYPES, MAX_PHOTO_MB } from "@/lib/find-options";
import { giftSchema } from "@/lib/gift-schema";
import { fieldErrors } from "@/lib/schemas";
import { compressImage } from "@/lib/compress-image";
import { fetchStorePhoto } from "@/app/allwell-tj/(panel)/gifts/import-actions";
import { saveGift } from "@/app/allwell-tj/(panel)/gifts/actions";

// A photo in the form is either a new picture (data URL, not uploaded yet)
// or one already stored: { id, url } for uploads, { site, url } for the sample photos.
const srcOf = (p) => (typeof p === "string" ? p : p.url);
const fromSaved = (g) => (g.photoRefs || []).map((p) => (p.id ? { id: p.id, url: p.url } : { site: p.url, url: p.url }));

async function uploadPhoto(dataUrl) {
  const blob = await (await fetch(dataUrl)).blob();
  const body = new FormData();
  body.append("file", blob, "photo.jpg");
  const res = await fetch("/api/admin/photos", { method: "POST", body });
  const out = await res.json().catch(() => ({}));
  if (!res.ok || !out.ok) throw new Error(out.reason || "Couldn't upload a photo. Try again.");
  return out.photo;
}

const BLANK = { name: "", price: "", salePrice: "", category: "", occasions: [], recipients: [], section: "", standardDays: DEFAULT_STANDARD_DAYS, express: false, expressFee: "", expressDays: "", personalized: false, sameDay: false, sameDayFee: "", editorsPick: false, description: "", inStock: true, visible: true, store: "", sourceUrl: "", photos: [] };

function Toggle({ checked, onChange, label, hint }) {
  return (
    <label className="flex cursor-pointer items-center justify-between gap-4 rounded-2xl border border-line px-4 py-3">
      <span>
        <span className="block text-[15px] font-semibold text-ink">{label}</span>
        {hint && <span className="block text-sm text-muted">{hint}</span>}
      </span>
      <input type="checkbox" role="switch" checked={checked} onChange={(e) => onChange(e.target.checked)} className="peer sr-only" />
      <span className="relative h-7 w-12 shrink-0 rounded-full bg-line transition-colors peer-checked:bg-brand peer-focus-visible:outline-2 peer-focus-visible:outline-offset-2 peer-focus-visible:outline-brand after:absolute after:top-1 after:left-1 after:size-5 after:rounded-full after:bg-white after:shadow after:transition-transform peer-checked:after:translate-x-5" aria-hidden />
    </label>
  );
}

function Multi({ legend, options, value, onChange, error, name }) {
  const flip = (slug) => onChange(value.includes(slug) ? value.filter((x) => x !== slug) : [...value, slug]);
  return (
    <fieldset aria-invalid={error ? true : undefined}>
      <legend className="text-[15px] font-semibold text-ink">{legend}</legend>
      <div className="mt-3 flex flex-wrap gap-2">
        {options.map((o) => {
          const on = value.includes(o.slug);
          return (
            <button key={o.slug} type="button" name={name} aria-pressed={on} onClick={() => flip(o.slug)} className={`min-h-10 rounded-full border px-3.5 text-sm font-medium transition-colors ${on ? "border-brand bg-brand text-white" : "border-line text-body hover:border-brand/40"}`}>
              {o.label}
            </button>
          );
        })}
      </div>
      {error && <p className="mt-2 text-sm font-medium text-error">{error}</p>}
    </fieldset>
  );
}

export default function GiftEditor({ gift, prefill, onDone }) {
  const [form, setForm] = useState(
    gift
      ? { ...BLANK, ...gift, photos: fromSaved(gift), price: String(gift.price ?? ""), salePrice: gift.salePrice ? String(gift.salePrice) : "", expressFee: gift.expressFee ? String(gift.expressFee) : "", expressDays: "", sameDayFee: gift.sameDayFee ? String(gift.sameDayFee) : "" }
      : { ...BLANK, ...(prefill?.fields || {}) }
  );
  const ref = prefill?.reference;
  const [errors, setErrors] = useState({});
  const [busyPhoto, setBusyPhoto] = useState(false);
  const [storeBusy, setStoreBusy] = useState(""); // the store photo being added
  const [added, setAdded] = useState([]); // store photos already added
  const [pending, start] = useTransition();
  const [uploading, setUploading] = useState(""); // "Uploading photo 2 of 5"
  const fileRef = useRef(null);

  const set = (k, v) => {
    setForm((f) => ({ ...f, [k]: v }));
    if (errors[k]) setErrors((e) => ({ ...e, [k]: undefined }));
  };

  const addPhotos = async (files) => {
    const room = MAX_GIFT_PHOTOS - form.photos.length;
    const picked = Array.from(files).slice(0, room);
    setBusyPhoto(true);
    const out = [];
    for (const f of picked) {
      if (!PHOTO_TYPES.includes(f.type)) { setErrors((e) => ({ ...e, photos: "Use JPG, PNG or WEBP pictures." })); continue; }
      if (f.size > MAX_PHOTO_MB * 1024 * 1024) { setErrors((e) => ({ ...e, photos: `Each picture must be under ${MAX_PHOTO_MB} MB.` })); continue; }
      try { out.push(await compressImage(f, 1600, 0.85)); } catch {}
    }
    setBusyPhoto(false);
    if (out.length) set("photos", [...form.photos, ...out]);
    if (fileRef.current) fileRef.current.value = "";
  };

  // Adds one of the store's photos: the server downloads it, then it's shrunk here like any upload
  const addStorePhotos = async (list) => {
    let room = MAX_GIFT_PHOTOS - form.photos.length;
    if (room <= 0) return setErrors((e) => ({ ...e, photos: `${MAX_GIFT_PHOTOS} photos at most. Remove one first.` }));
    let failed = "";
    for (const src of list) {
      if (room <= 0) break;
      setStoreBusy(src);
      try {
        const res = await fetchStorePhoto({ url: src });
        if (!res.ok) {
          failed = res.reason;
          continue;
        }
        const blob = await (await fetch(res.dataUrl)).blob();
        const small = await compressImage(blob, 1600, 0.85);
        setForm((f) => ({ ...f, photos: [...f.photos, small].slice(0, MAX_GIFT_PHOTOS) }));
        setAdded((a) => [...a, src]);
        room--;
      } catch {
        failed = "Couldn't add a photo. Try again or upload your own.";
      }
    }
    setStoreBusy("");
    setErrors((e) => ({ ...e, photos: failed || undefined }));
  };

  const makeCover = (i) => set("photos", [form.photos[i], ...form.photos.filter((_, j) => j !== i)]);

  const save = (e) => {
    e.preventDefault();
    const payload = { ...form, photos: form.photos.length };
    const local = giftSchema.safeParse(payload);
    if (!local.success) {
      const errs = fieldErrors(local);
      setErrors(errs);
      requestAnimationFrame(() => document.querySelector(`[name="${Object.keys(errs)[0]}"]`)?.focus());
      return;
    }
    start(async () => {
      // 1. upload the new pictures (each one once, even if saving is tried again)
      let list = form.photos;
      const fresh = list.filter((p) => typeof p === "string").length;
      let n = 0;
      try {
        for (let i = 0; i < list.length; i++) {
          if (typeof list[i] !== "string") continue;
          setUploading(`Uploading photo ${++n} of ${fresh}`);
          const up = await uploadPhoto(list[i]);
          list = list.map((p, j) => (j === i ? up : p));
          setForm((f) => ({ ...f, photos: list }));
        }
      } catch (err) {
        setUploading("");
        return setErrors({ photos: err.message });
      }
      setUploading("Saving");
      // 2. save the gift: the server checks everything again
      const photoIds = list.map((p) => (p.site ? `site:${p.site}` : p.id));
      const { photos: _p, ...fields } = payload;
      let res;
      try {
        res = await saveGift({ ...fields, id: gift?.id ?? null, photoIds });
      } catch {
        res = { ok: false, errors: { form: "Couldn't reach the server. Check your connection and try again." } };
      }
      setUploading("");
      if (!res.ok) return setErrors(res.errors);
      onDone();
    });
  };

  return (
    <form onSubmit={save} noValidate className="space-y-7">
      <button type="button" onClick={onDone} className="inline-flex items-center gap-2 text-sm font-semibold text-body hover:text-brand">
        <ArrowLeft className="size-4" aria-hidden /> All gifts
      </button>
      <h1 className="font-display text-[clamp(1.5rem,1.2rem+1.2vw,2.1rem)] font-bold tracking-[-0.02em] text-ink">{gift ? "Edit gift" : "Add a gift"}</h1>

      {prefill?.note && <p className="rounded-2xl bg-amber-50 px-4 py-3 text-sm leading-relaxed text-amber-800">{prefill.note}</p>}

      {ref && (ref.images?.length || ref.image || ref.price) && (
        <section className="rounded-[1.5rem] border border-dashed border-brand/30 bg-brand-50/50 p-4 xs:p-5">
          <p className="font-semibold text-ink">From {ref.store}</p>
          {ref.price && <p className="mt-1 text-sm text-body">Store price: <strong className="font-semibold text-ink">{ref.currency} {ref.price.toLocaleString("en-GB", { maximumFractionDigits: 2 })}</strong>. Set your own price in naira below.</p>}
          {(ref.images?.length ? ref.images : ref.image ? [ref.image] : []).length > 0 && (
            <>
              {(() => {
                const all = ref.images?.length ? ref.images : [ref.image];
                const left = all.filter((src) => !added.includes(src));
                return (
                  <div className="mt-1 flex flex-wrap items-center justify-between gap-2">
                    <p className="text-sm text-body">{all.length > 1 ? `The store has ${all.length} photos. Use all of them, or tap the ones you want.` : "Tap the photo to use it for this gift."}</p>
                    {left.length > 1 && (
                      <button type="button" onClick={() => addStorePhotos(left)} disabled={!!storeBusy} className="inline-flex h-9 items-center gap-1.5 rounded-full bg-brand px-4 text-sm font-semibold text-white hover:bg-brand-700 disabled:opacity-60">
                        {storeBusy ? <Loader2 className="size-4 animate-spin" aria-hidden /> : <Plus className="size-4" aria-hidden />} Use all {left.length}
                      </button>
                    )}
                  </div>
                );
              })()}
              <ul className="mt-3 flex flex-wrap gap-3">
                {(ref.images?.length ? ref.images : [ref.image]).map((src) => {
                  const done = added.includes(src);
                  const busy = storeBusy === src;
                  return (
                    <li key={src}>
                      <button type="button" onClick={() => addStorePhotos([src])} disabled={done || !!storeBusy} aria-label={done ? "Photo added" : "Use this photo"} className="group relative block size-24 overflow-hidden rounded-xl bg-paper ring-1 ring-line hover:ring-2 hover:ring-brand disabled:cursor-default xs:size-28">
                        {/* eslint-disable-next-line @next/next/no-img-element -- preview straight from the store before it's added */}
                        <img src={src} alt="" referrerPolicy="no-referrer" className="size-full object-contain" />
                        <span className={`absolute inset-x-1.5 bottom-1.5 flex h-7 items-center justify-center gap-1 rounded-full text-xs font-semibold ${done ? "bg-brand text-white" : "bg-ink/75 text-white group-hover:bg-brand"}`}>
                          {busy ? <Loader2 className="size-3.5 animate-spin" aria-hidden /> : done ? <Check className="size-3.5" aria-hidden /> : <Plus className="size-3.5" aria-hidden />}
                          {busy ? "Adding" : done ? "Added" : "Use"}
                        </span>
                      </button>
                    </li>
                  );
                })}
              </ul>
              <p className="mt-3 text-xs leading-relaxed text-muted">These photos belong to {ref.store}. Your own photos of the gift are always the safest choice.</p>
            </>
          )}
        </section>
      )}

      <section className="rounded-[1.5rem] border border-line bg-paper p-5 xs:p-6">
        <p className="text-[15px] font-semibold text-ink">Photos</p>
        <p className="mt-1 text-sm text-muted">Up to {MAX_GIFT_PHOTOS}. The first one is the cover.</p>
        <ul className="mt-4 grid grid-cols-2 gap-3 sm:grid-cols-4">
          {form.photos.map((p, i) => (
            <li key={srcOf(p).slice(-32) + i} className="relative aspect-[4/5] overflow-hidden rounded-2xl bg-brand-50">
              {/* eslint-disable-next-line @next/next/no-img-element -- admin's own upload */}
              <img src={srcOf(p)} alt="" className="size-full object-cover" />
              {i === 0 ? (
                <span className="absolute bottom-2 left-2 rounded-full bg-ink/75 px-2 py-0.5 text-[11px] font-semibold text-white">Cover</span>
              ) : (
                <button type="button" onClick={() => makeCover(i)} className="absolute bottom-2 left-2 inline-flex items-center gap-1 rounded-full bg-paper/90 px-2 py-0.5 text-[11px] font-semibold text-ink"><Star className="size-3" aria-hidden />Make cover</button>
              )}
              <button type="button" onClick={() => set("photos", form.photos.filter((_, j) => j !== i))} aria-label="Remove photo" className="absolute top-2 right-2 grid size-8 place-items-center rounded-full bg-ink/70 text-white hover:bg-ink"><X className="size-4" aria-hidden /></button>
            </li>
          ))}
          {form.photos.length < MAX_GIFT_PHOTOS && (
            <li>
              <button type="button" name="photos" onClick={() => fileRef.current?.click()} className={`flex aspect-[4/5] w-full flex-col items-center justify-center gap-1.5 rounded-2xl border-2 border-dashed text-sm font-medium transition-colors hover:border-brand hover:text-brand ${errors.photos ? "border-error text-error" : "border-line text-muted"}`}>
                {busyPhoto ? <Loader2 className="size-6 animate-spin" aria-hidden /> : <ImagePlus className="size-6" aria-hidden />}
                Add photos
              </button>
            </li>
          )}
        </ul>
        <input ref={fileRef} type="file" multiple accept={PHOTO_TYPES.join(",")} className="sr-only" tabIndex={-1} onChange={(e) => addPhotos(e.target.files)} />
        {errors.photos && <p className="mt-2 text-sm font-medium text-error">{errors.photos}</p>}
      </section>

      <section className="space-y-5 rounded-[1.5rem] border border-line bg-paper p-5 xs:p-6">
        <Field id="name" label="Gift name" error={errors.name}>
          <input {...inputProps("name", errors.name)} maxLength={80} value={form.name} onChange={(e) => set("name", e.target.value)} placeholder="e.g. Rose gold watch" />
        </Field>
        <div className="grid gap-5 min-[420px]:grid-cols-2">
          <Field id="price" label="Price (₦)" error={errors.price}>
            <input {...inputProps("price", errors.price)} inputMode="numeric" value={form.price} onChange={(e) => set("price", e.target.value.replace(/\D/g, ""))} placeholder="45000" />
          </Field>
          <Field id="salePrice" label="Sale price (₦)" optional error={errors.salePrice}>
            <input {...inputProps("salePrice", errors.salePrice)} inputMode="numeric" value={form.salePrice} onChange={(e) => set("salePrice", e.target.value.replace(/\D/g, ""))} placeholder="39000" />
          </Field>
        </div>
        <div className="grid gap-5 min-[420px]:grid-cols-2">
          <Field id="category" label="Category" error={errors.category}>
            <select {...inputProps("category", errors.category)} value={form.category} onChange={(e) => set("category", e.target.value)}>
              <option value="" disabled>Choose</option>
              {CATEGORIES.map((c) => <option key={c.slug} value={c.slug}>{c.label}</option>)}
            </select>
          </Field>
          <Field id="store" label="Where you buy it" hint="Only you see this." error={errors.store}>
            <select {...inputProps("store", errors.store, true)} value={form.store} onChange={(e) => set("store", e.target.value)}>
              <option value="" disabled>Choose</option>
              {STORE_NAMES.map((s) => <option key={s} value={s}>{s}</option>)}
            </select>
          </Field>
        </div>
        <Field id="sourceUrl" label="Link to buy it" optional hint="Only you see this." error={errors.sourceUrl}>
          <input {...inputProps("sourceUrl", errors.sourceUrl, true)} type="url" inputMode="url" maxLength={1000} value={form.sourceUrl} onChange={(e) => set("sourceUrl", e.target.value.trim())} placeholder="https://www.amazon.co.uk/…" />
        </Field>
        <Field id="description" label="Description" optional error={errors.description}>
          <textarea {...textareaProps("description", errors.description)} maxLength={600} value={form.description} onChange={(e) => set("description", e.target.value)} placeholder="Size, colour, what's in the box…" />
        </Field>
      </section>

      <section className="space-y-6 rounded-[1.5rem] border border-line bg-paper p-5 xs:p-6">
        <fieldset aria-invalid={errors.section ? true : undefined}>
          <legend className="text-[15px] font-semibold text-ink">Shop section</legend>
          <p className="mt-1 text-sm text-muted">Where it shows in the shop: Him, Her or Everyone.</p>
          <div className="mt-3 grid grid-cols-3 gap-2">
            {SECTIONS.map((o) => {
              const on = form.section === o.slug;
              return (
                <button key={o.slug} type="button" name="section" aria-pressed={on} onClick={() => set("section", o.slug)} className={`min-h-11 rounded-2xl border px-2 text-sm font-semibold transition-colors ${on ? "border-brand bg-brand text-white" : "border-line text-body hover:border-brand/40"}`}>
                  {o.short}
                </button>
              );
            })}
          </div>
          {errors.section && <p className="mt-2 text-sm font-medium text-error">{errors.section}</p>}
        </fieldset>
        <Multi name="occasions" legend="Occasions" options={OCCASIONS} value={form.occasions} onChange={(v) => set("occasions", v)} error={errors.occasions} />
        <Multi name="recipients" legend="Who it's for" options={RECIPIENTS} value={form.recipients} onChange={(v) => set("recipients", v)} error={errors.recipients} />
      </section>

      <section className="space-y-5 rounded-[1.5rem] border border-line bg-paper p-5 xs:p-6">
        <div>
          <p className="text-[15px] font-semibold text-ink">Delivery</p>
          <p className="mt-1 text-sm text-muted">
            Standard delivery is included in the price: <strong className="text-ink">{form.personalized ? PERSONALISED_DAYS : DEFAULT_STANDARD_DAYS}</strong>, anywhere in the world.
          </p>
        </div>
        <Toggle
          label="Personalised gift"
          hint={`Made with their name, photo or message. Takes ${PERSONALISED_DAYS} and shows in the Personalised section. Customers type what to add.`}
          checked={form.personalized}
          onChange={(v) => setForm((f) => ({ ...f, personalized: v, express: v ? false : f.express }))}
        />
        {!form.personalized && (
          <Toggle label="Offer fast delivery to the USA" hint={`${FAST_DAYS}, USA only. Customers pay the fast fee on top.`} checked={form.express} onChange={(v) => set("express", v)} />
        )}
        {form.express && !form.personalized && (
          <Field id="expressFee" label="Fast delivery fee (₦)" error={errors.expressFee}>
            <input {...inputProps("expressFee", errors.expressFee)} inputMode="numeric" value={form.expressFee} onChange={(e) => set("expressFee", e.target.value.replace(/\D/g, ""))} placeholder="7500" />
          </Field>
        )}
        <Toggle
          label="Offer same-day delivery"
          hint="Only for fresh or edible gifts (flowers, cakes, treats). Delivered today in the USA, Canada, UK and Australia."
          checked={form.sameDay}
          onChange={(v) => set("sameDay", v)}
        />
        {form.sameDay && (
          <Field id="sameDayFee" label="Same-day fee (₦)" error={errors.sameDayFee}>
            <input {...inputProps("sameDayFee", errors.sameDayFee)} inputMode="numeric" value={form.sameDayFee} onChange={(e) => set("sameDayFee", e.target.value.replace(/\D/g, ""))} placeholder="15000" />
          </Field>
        )}
      </section>

      <section className="grid gap-3 sm:grid-cols-2">
        <Toggle label="Editor's pick" hint="Spotlight this gift on the home page. Only one at a time." checked={form.editorsPick} onChange={(v) => set("editorsPick", v)} />
        <Toggle label="In stock" hint="Out of stock gifts can't be added to a cart." checked={form.inStock} onChange={(v) => set("inStock", v)} />
        <Toggle label="Show in the shop" hint="Turn off to keep it as a draft." checked={form.visible} onChange={(v) => set("visible", v)} />
      </section>

      {errors.form && <p role="alert" className="rounded-2xl bg-gift-50 px-4 py-3 text-sm font-medium text-error">{errors.form}</p>}

      <div className="sticky bottom-20 z-10 flex gap-3 lg:bottom-4">
        <button type="submit" disabled={pending || busyPhoto} className="inline-flex h-12 flex-1 items-center justify-center gap-2 rounded-full bg-brand px-6 font-semibold text-white shadow-lg shadow-brand/20 hover:bg-brand-700 disabled:opacity-60 sm:flex-none">
          {pending && <Loader2 className="size-5 animate-spin" aria-hidden />}
          <span aria-live="polite">{uploading || (gift ? "Save changes" : "Add gift")}</span>
        </button>
        <button type="button" onClick={onDone} className="h-12 rounded-full border border-line bg-paper px-5 font-semibold text-body hover:border-brand hover:text-brand">Cancel</button>
      </div>
    </form>
  );
}
