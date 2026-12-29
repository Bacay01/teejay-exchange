"use client";

import { useRef, useState, useTransition } from "react";
import { ImagePlus, Loader2, Plus, Send, Trash2 } from "lucide-react";
import { Field, inputProps, textareaProps } from "../find/Field";
import { naira } from "./ui";
import { STORE_NAMES, optionSchema } from "@/lib/admin-schemas";
import { fieldErrors } from "@/lib/schemas";
import { compressImage } from "@/lib/compress-image";
import { PHOTO_TYPES, MAX_PHOTO_MB } from "@/lib/find-options";
import { sendOptions } from "@/app/allwell-tj/(panel)/requests/actions";
import { setStatus, updateRequest } from "@/lib/local-requests";

const BLANK = { title: "", price: "", store: "", note: "", photo: "" };

export default function OptionBuilder({ request }) {
  const [drafts, setDrafts] = useState([]);
  const [form, setForm] = useState(BLANK);
  const [errors, setErrors] = useState({});
  const [photoErr, setPhotoErr] = useState("");
  const [pending, start] = useTransition();
  const fileRef = useRef(null);

  const set = (k, v) => {
    setForm((f) => ({ ...f, [k]: v }));
    if (errors[k]) setErrors((e) => ({ ...e, [k]: undefined }));
  };

  const pickPhoto = async (file) => {
    setPhotoErr("");
    if (!file) return;
    if (!PHOTO_TYPES.includes(file.type)) return setPhotoErr("Use a JPG, PNG or WEBP picture.");
    if (file.size > MAX_PHOTO_MB * 1024 * 1024) return setPhotoErr(`Picture must be under ${MAX_PHOTO_MB} MB.`);
    try {
      set("photo", await compressImage(file));
    } catch {
      setPhotoErr("Couldn't read that picture.");
    }
    if (fileRef.current) fileRef.current.value = "";
  };

  const add = (e) => {
    e.preventDefault();
    const r = optionSchema.safeParse(form);
    if (!r.success) return setErrors(fieldErrors(r));
    if (drafts.length >= 6) return setErrors({ form: "Send 6 options at most." });
    setDrafts((d) => [...d, { ...r.data, photo: form.photo, id: `o${Date.now().toString(36)}${d.length}` }]);
    setForm(BLANK);
    setErrors({});
  };

  const send = () => {
    start(async () => {
      const payload = drafts.map(({ photo: _p, ...o }) => o); // photos go to Cloudinary later
      const res = await sendOptions({ code: request.code, options: payload });
      if (!res.ok) return setErrors({ form: Object.values(res.errors)[0] || "Check the options." });
      updateRequest(request.code, { options: drafts });
      setStatus(request.code, "options");
      setDrafts([]);
    });
  };

  return (
    <div>
      {drafts.length > 0 && (
        <ul className="mb-5 grid gap-3 sm:grid-cols-2">
          {drafts.map((o) => (
            <li key={o.id} className="flex gap-3 rounded-2xl border border-line p-3">
              <div className="size-16 shrink-0 overflow-hidden rounded-xl bg-brand-50">
                {/* eslint-disable-next-line @next/next/no-img-element -- admin's own upload preview */}
                {o.photo && <img src={o.photo} alt="" className="size-full object-cover" />}
              </div>
              <div className="min-w-0 flex-1">
                <p className="truncate text-sm font-semibold text-ink">{o.title}</p>
                <p className="text-sm text-body">{naira(o.price)} · {o.store}</p>
              </div>
              <button type="button" onClick={() => setDrafts((d) => d.filter((x) => x.id !== o.id))} aria-label={`Remove ${o.title}`} className="grid size-9 shrink-0 place-items-center rounded-full text-muted hover:bg-gift-50 hover:text-gift">
                <Trash2 className="size-4" aria-hidden />
              </button>
            </li>
          ))}
        </ul>
      )}

      <form onSubmit={add} noValidate className="space-y-4 rounded-2xl bg-brand-50/50 p-4 xs:p-5">
        <div className="flex gap-4">
          <button type="button" onClick={() => fileRef.current?.click()} className="grid size-24 shrink-0 place-items-center overflow-hidden rounded-2xl border-2 border-dashed border-line bg-paper text-muted hover:border-brand hover:text-brand" aria-label="Add a photo">
            {form.photo ? (
              // eslint-disable-next-line @next/next/no-img-element -- admin's own upload preview
              <img src={form.photo} alt="" className="size-full object-cover" />
            ) : (
              <span className="flex flex-col items-center gap-1 text-xs font-medium"><ImagePlus className="size-6" aria-hidden />Photo</span>
            )}
          </button>
          <div className="min-w-0 flex-1">
            <Field id="opt-title" label="Gift" error={errors.title}>
              <input {...inputProps("opt-title", errors.title)} name="title" maxLength={80} value={form.title} onChange={(e) => set("title", e.target.value)} placeholder="e.g. Silk scarf, green" />
            </Field>
          </div>
        </div>
        <input ref={fileRef} type="file" accept={PHOTO_TYPES.join(",")} className="sr-only" tabIndex={-1} onChange={(e) => pickPhoto(e.target.files?.[0])} />
        {photoErr && <p className="text-sm font-medium text-error">{photoErr}</p>}
        <div className="grid gap-4 min-[420px]:grid-cols-2">
          <Field id="opt-price" label="Price (₦)" error={errors.price}>
            <input {...inputProps("opt-price", errors.price)} name="price" inputMode="numeric" value={form.price} onChange={(e) => set("price", e.target.value.replace(/[^\d]/g, ""))} placeholder="45000" />
          </Field>
          <Field id="opt-store" label="Store" error={errors.store}>
            <select {...inputProps("opt-store", errors.store)} name="store" value={form.store} onChange={(e) => set("store", e.target.value)}>
              <option value="" disabled>Choose</option>
              {STORE_NAMES.map((s) => <option key={s} value={s}>{s}</option>)}
            </select>
          </Field>
        </div>
        <Field id="opt-note" label="Note for the customer" optional error={errors.note}>
          <textarea {...textareaProps("opt-note", errors.note)} name="note" maxLength={200} value={form.note} onChange={(e) => set("note", e.target.value)} placeholder="e.g. Arrives in about 7 days" />
        </Field>
        <button type="submit" className="inline-flex h-11 items-center gap-2 rounded-full border border-brand px-5 text-sm font-semibold text-brand hover:bg-brand hover:text-white">
          <Plus className="size-4" aria-hidden /> Add option
        </button>
      </form>

      {errors.form && <p role="alert" className="mt-4 rounded-2xl bg-gift-50 px-4 py-3 text-sm font-medium text-error">{errors.form}</p>}

      <button type="button" disabled={!drafts.length || pending} onClick={send} className="mt-5 inline-flex h-12 w-full items-center justify-center gap-2 rounded-full bg-gift px-6 font-semibold text-white shadow-lg shadow-gift/20 hover:bg-gift-700 disabled:opacity-40 disabled:shadow-none sm:w-auto">
        {pending ? <Loader2 className="size-5 animate-spin" aria-hidden /> : <Send className="size-4" aria-hidden />}
        {drafts.length ? `Send ${drafts.length} option${drafts.length > 1 ? "s" : ""} to customer` : "Add options to send"}
      </button>
    </div>
  );
}
