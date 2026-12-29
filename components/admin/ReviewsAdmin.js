"use client";

import { useState, useTransition } from "react";
import { Loader2, Trash2 } from "lucide-react";
import { Field, inputProps, textareaProps } from "../find/Field";
import { reviewSchema } from "@/lib/reviews";
import { fieldErrors } from "@/lib/schemas";
import { addReview, clearSampleReviews, loadSampleReviews, removeReview, useReviews } from "@/lib/reviews-store";
import { checkReview } from "@/app/allwell-tj/(panel)/settings/actions";

const BLANK = { quote: "", name: "", place: "" };

// Settings → Reviews: what shows in the "Loved around the world" slider.
export default function ReviewsAdmin() {
  const reviews = useReviews();
  const [f, setF] = useState(BLANK);
  const [errors, setErrors] = useState({});
  const [pending, start] = useTransition();
  const set = (k, v) => {
    setF((x) => ({ ...x, [k]: v }));
    if (errors[k]) setErrors((e) => ({ ...e, [k]: undefined }));
  };
  const save = (e) => {
    e.preventDefault();
    const local = reviewSchema.safeParse(f);
    if (!local.success) return setErrors(fieldErrors(local));
    start(async () => {
      const res = await checkReview(f);
      if (!res.ok) return setErrors(res.errors);
      addReview(res.review);
      setF(BLANK);
    });
  };
  const samples = reviews.some((r) => r.sample);

  return (
    <div className="mt-10 rounded-[1.5rem] border border-line bg-paper p-5">
      <p className="font-semibold text-ink">Reviews</p>
      <p className="mt-1 text-sm text-body">Shown on the home page. Only add real reviews that customers agreed to share.</p>

      <ul className="mt-4 divide-y divide-line rounded-2xl border border-line">
        {reviews.length === 0 && <li className="px-4 py-5 text-sm text-muted">No reviews yet, so the slider is hidden.</li>}
        {reviews.map((r) => (
          <li key={r.id} className="flex items-start gap-3 px-4 py-3">
            <div className="min-w-0 flex-1">
              <p className="line-clamp-2 text-sm text-ink">“{r.quote}”</p>
              <p className="mt-1 text-xs text-muted">
                {r.name} · {r.place}
                {r.sample && <span className="ml-2 rounded-full bg-amber-50 px-2 py-0.5 font-semibold text-amber-700">Sample</span>}
              </p>
            </div>
            <button type="button" onClick={() => removeReview(r.id)} aria-label={`Remove review from ${r.name}`} className="grid size-9 shrink-0 place-items-center rounded-full text-muted hover:bg-gift-50 hover:text-gift"><Trash2 className="size-4" aria-hidden /></button>
          </li>
        ))}
      </ul>

      <form onSubmit={save} noValidate className="mt-5 space-y-4">
        <Field id="quote" label="What they said" error={errors.quote}>
          <textarea {...textareaProps("quote", errors.quote)} maxLength={280} value={f.quote} onChange={(e) => set("quote", e.target.value)} placeholder="My mum loved the flowers, and they arrived right on her birthday." />
        </Field>
        <div className="grid gap-4 min-[420px]:grid-cols-2">
          <Field id="rname" label="Their name" error={errors.name}>
            <input {...inputProps("rname", errors.name)} name="name" maxLength={40} value={f.name} onChange={(e) => set("name", e.target.value)} placeholder="Amaka O." />
          </Field>
          <Field id="place" label="Where they are" error={errors.place}>
            <input {...inputProps("place", errors.place)} maxLength={60} value={f.place} onChange={(e) => set("place", e.target.value)} placeholder="London, UK" />
          </Field>
        </div>
        <div className="flex flex-wrap gap-2">
          <button type="submit" disabled={pending} className="inline-flex h-10 items-center gap-2 rounded-full bg-brand px-4 text-sm font-semibold text-white hover:bg-brand-700 disabled:opacity-60">
            {pending && <Loader2 className="size-4 animate-spin" aria-hidden />} Add review
          </button>
          {samples ? (
            <button type="button" onClick={clearSampleReviews} className="h-10 rounded-full border border-line px-4 text-sm font-semibold text-body hover:border-gift hover:text-gift">Remove sample reviews</button>
          ) : (
            <button type="button" onClick={loadSampleReviews} className="h-10 rounded-full border border-line px-4 text-sm font-semibold text-body hover:border-brand hover:text-brand">Show sample reviews</button>
          )}
        </div>
      </form>
    </div>
  );
}
