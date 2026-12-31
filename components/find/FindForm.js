"use client";

import Link from "next/link";
import { useRef, useState, useTransition } from "react";
import { AnimatePresence, motion } from "motion/react";
import { ArrowLeft, ArrowRight, Loader2 } from "lucide-react";
import Choice from "./Choice";
import { Field, inputProps, textareaProps } from "./Field";
import PhotoPicker from "./PhotoPicker";
import Sent from "./Sent";
import { createRequest } from "@/app/(site)/find/actions";
import { saveRequest } from "@/lib/local-requests";
import { requestBase, requestSchema, fieldErrors, STEP_FIELDS } from "@/lib/schemas";
import { addressErrors } from "@/lib/address-formats";
import AddressFields from "../AddressFields";
import { AGES, BUDGETS, GENDERS, OCCASION_LABELS, RELATIONS } from "@/lib/find-options";

const STEPS = ["About them", "Where it's going", "Budget and ideas", "Your details"];

const EMPTY = {
  gender: "", relation: "", age: "", occasion: "", recipientName: "",
  street: "", address2: "", state: "", city: "", postcode: "", country: "", neededBy: "",
  budget: "", likes: "",
  name: "", phone: "", email: "", consent: false,
};

const today = () => new Date().toISOString().slice(0, 10);

export default function FindForm({ onChange, onSent }) {
  const [step, setStep] = useState(0);
  const [dir, setDir] = useState(1);
  const [data, setData] = useState(EMPTY);
  const [errors, setErrors] = useState({});
  const [photos, setPhotos] = useState([]);
  const [done, setDone] = useState(null);
  const [pending, startTransition] = useTransition();
  const formRef = useRef(null);
  const headingRef = useRef(null);

  const set = (key, value) => {
    const next = { ...data, [key]: value };
    setData(next);
    onChange?.(next);
    if (errors[key]) setErrors((e) => ({ ...e, [key]: undefined }));
  };
  // several fields at once (e.g. picking a suggested address fills street, city, state and postcode)
  const setMany = (patch) => {
    const next = { ...data, ...patch };
    setData(next);
    onChange?.(next);
    setErrors((e) => ({ ...e, ...Object.fromEntries(Object.keys(patch).map((k) => [k, undefined])) }));
  };

  const focusFirstError = (errs) => {
    requestAnimationFrame(() => {
      const key = Object.keys(errs)[0];
      const el = formRef.current?.querySelector(`[name="${key}"]`);
      el?.focus({ preventScroll: false });
    });
  };

  const checkStep = (i) => {
    const pick = Object.fromEntries(STEP_FIELDS[i].map((k) => [k, true]));
    const errs = fieldErrors(requestBase.pick(pick).safeParse(data));
    return STEP_FIELDS[i].includes("country") ? { ...addressErrors(data), ...errs } : errs;
  };

  const go = (to) => {
    setDir(to > step ? 1 : -1);
    setStep(to);
    requestAnimationFrame(() => headingRef.current?.focus());
    formRef.current?.scrollIntoView({ block: "start", behavior: "smooth" });
  };

  const next = () => {
    const errs = checkStep(step);
    if (Object.keys(errs).length) {
      setErrors(errs);
      return focusFirstError(errs);
    }
    go(step + 1);
  };

  const submit = (e) => {
    e.preventDefault();
    if (step < STEPS.length - 1) return next();
    const errs = checkStep(step);
    if (Object.keys(errs).length) {
      setErrors(errs);
      return focusFirstError(errs);
    }
    startTransition(async () => {
      try {
        const res = await createRequest({ ...data, photos: photos.length });
        if (!res.ok) {
          setErrors(res.errors);
          const first = STEP_FIELDS.findIndex((f) => f.some((k) => res.errors[k]));
          if (first >= 0 && first !== step) go(first);
          return;
        }
        saveRequest({
          code: res.code,
          phone: data.phone.replace(/\D/g, ""),
          name: data.name.trim(),
          email: data.email.trim(),
          age: data.age,
          neededBy: data.neededBy,
          likes: data.likes.trim(),
          photos: photos.length,
          gender: data.gender,
          relation: data.relation,
          recipientName: data.recipientName,
          occasion: data.occasion,
          street: data.street.trim(),
          address2: data.address2.trim(),
          state: data.state.trim(),
          postcode: data.postcode.trim(),
          city: data.city.trim(),
          country: data.country,
          budget: data.budget,
          status: "received",
          createdAt: Date.now(),
        });
        try {
          sessionStorage.setItem("tj.track.prefill", JSON.stringify({ code: res.code, phone: data.phone }));
        } catch {}
        setDone({ ...res, data });
        onSent?.();
        window.scrollTo({ top: 0, behavior: "smooth" });
      } catch {
        setErrors({ form: "We couldn't send that. Check your connection and try again." });
      }
    });
  };

  if (done) return <Sent result={done} />;

  const field = (id, hint) => inputProps(id, errors[id], hint);

  return (
    <form ref={formRef} onSubmit={submit} noValidate className="scroll-mt-[calc(var(--hdr)+1.5rem)]">
      {/* progress */}
      <div className="flex items-center justify-between text-sm">
        <p className="font-semibold text-brand">
          Step {step + 1} of {STEPS.length}
        </p>
        <p className="text-muted">{STEPS[step]}</p>
      </div>
      <div className="mt-3 grid grid-cols-4 gap-1.5" aria-hidden>
        {STEPS.map((s, i) => (
          <span key={s} className="h-1.5 overflow-hidden rounded-full bg-brand-100">
            <span
              className={`block h-full rounded-full transition-transform duration-500 ease-out ${
                i === STEPS.length - 1 ? "bg-gift" : "bg-brand"
              } ${i <= step ? "scale-x-100" : "scale-x-0"} origin-left`}
            />
          </span>
        ))}
      </div>

      <div className="relative mt-8 overflow-hidden">
        <AnimatePresence mode="wait" initial={false} custom={dir}>
          <motion.div
            key={step}
            custom={dir}
            initial={{ opacity: 0, x: dir * 28 }}
            animate={{ opacity: 1, x: 0 }}
            exit={{ opacity: 0, x: dir * -28 }}
            transition={{ duration: 0.28, ease: [0.22, 1, 0.36, 1] }}
            className="space-y-8"
          >
            <h2
              ref={headingRef}
              tabIndex={-1}
              className="font-display text-2xl font-bold tracking-[-0.01em] text-ink outline-none"
            >
              {STEPS[step]}
            </h2>

            {step === 0 && (
              <>
                <Choice name="gender" legend="Male or female?" options={GENDERS} value={data.gender} onChange={(v) => set("gender", v)} error={errors.gender} />
                <Choice name="relation" legend="Who is the gift for?" options={RELATIONS} value={data.relation} onChange={(v) => set("relation", v)} error={errors.relation} />
                <Choice name="age" legend="How old are they?" options={AGES} value={data.age} onChange={(v) => set("age", v)} error={errors.age} />
                <Choice name="occasion" legend="What's the occasion?" options={OCCASION_LABELS} value={data.occasion} onChange={(v) => set("occasion", v)} error={errors.occasion} />
                <Field id="recipientName" label="Their first name" optional hint="So we can add it to the card." error={errors.recipientName}>
                  <input {...field("recipientName", true)} autoComplete="off" maxLength={60} value={data.recipientName} onChange={(e) => set("recipientName", e.target.value)} placeholder="e.g. Amaka" />
                </Field>
              </>
            )}

            {step === 1 && (
              <>
                <AddressFields value={data} set={set} setMany={setMany} errors={errors} countryLabel="Which country are we sending to?" />
                <Field id="neededBy" label="When should it arrive?" optional hint="Leave empty if there's no rush." error={errors.neededBy}>
                  <input {...field("neededBy", true)} type="date" min={today()} suppressHydrationWarning value={data.neededBy} onChange={(e) => set("neededBy", e.target.value)} />
                </Field>
              </>
            )}

            {step === 2 && (
              <>
                <Choice name="budget" legend="What's your budget?" hint="For the gift itself. We'll confirm delivery cost with you." options={BUDGETS} value={data.budget} onChange={(v) => set("budget", v)} error={errors.budget} />
                <Field id="likes" label="What do they like?" optional hint="Hobbies, colours, sizes, things they've mentioned." error={errors.likes}>
                  <textarea {...textareaProps("likes", errors.likes, true)} maxLength={600} value={data.likes} onChange={(e) => set("likes", e.target.value)} placeholder="e.g. She loves perfume and the colour green. Size M." />
                  <p className="mt-1 text-right text-xs text-muted">{data.likes.length}/600</p>
                </Field>
                <PhotoPicker photos={photos} setPhotos={setPhotos} />
              </>
            )}

            {step === 3 && (
              <>
                <Field id="name" label="Your name" error={errors.name}>
                  <input {...field("name")} autoComplete="name" maxLength={60} value={data.name} onChange={(e) => set("name", e.target.value)} placeholder="e.g. Samuel Bakare" />
                </Field>
                <Field id="phone" label="Your WhatsApp number" hint="With country code. We'll send gift photos here." error={errors.phone}>
                  <input {...field("phone", true)} type="tel" inputMode="tel" autoComplete="tel" maxLength={20} value={data.phone} onChange={(e) => set("phone", e.target.value)} placeholder="+234 801 234 5678" />
                </Field>
                <Field id="email" label="Email" optional error={errors.email}>
                  <input {...field("email")} type="email" inputMode="email" autoComplete="email" maxLength={120} value={data.email} onChange={(e) => set("email", e.target.value)} placeholder="you@example.com" />
                </Field>
                <div>
                  <label className="flex cursor-pointer items-start gap-3 text-[15px] leading-relaxed text-body">
                    <input
                      type="checkbox"
                      name="consent"
                      checked={data.consent}
                      onChange={(e) => set("consent", e.target.checked)}
                      aria-invalid={errors.consent ? true : undefined}
                      aria-describedby={errors.consent ? "consent-error" : undefined}
                      className="mt-1 size-5 shrink-0 accent-brand"
                    />
                    TeeJay Exchange can message me on WhatsApp about this gift.
                  </label>
                  {errors.consent && <p id="consent-error" className="mt-2 text-sm font-medium text-error">{errors.consent}</p>}
                  <p className="mt-3 pl-8 text-sm text-muted">We only use these details for your gift. <Link href="/privacy" className="font-medium text-brand hover:underline">How we look after them</Link></p>
                </div>
              </>
            )}
          </motion.div>
        </AnimatePresence>
      </div>

      {errors.form && (
        <p role="alert" className="mt-6 rounded-2xl bg-gift-50 px-4 py-3 text-sm font-medium text-error">
          {errors.form}
        </p>
      )}

      <div className="mt-10 flex flex-col-reverse gap-3 min-[400px]:flex-row min-[400px]:items-center min-[400px]:justify-between">
        {step > 0 ? (
          <button
            type="button"
            onClick={() => go(step - 1)}
            className="inline-flex h-13 items-center justify-center gap-2 rounded-full px-5 font-semibold text-body transition-colors hover:bg-brand-50 hover:text-brand"
          >
            <ArrowLeft className="size-5" aria-hidden />
            Back
          </button>
        ) : (
          <span className="hidden min-[400px]:block" />
        )}
        <button
          type="submit"
          disabled={pending}
          className={`inline-flex h-13 items-center justify-center gap-2 rounded-full px-7 font-semibold text-white transition-colors disabled:opacity-70 ${
            step === STEPS.length - 1 ? "bg-gift shadow-lg shadow-gift/25 hover:bg-gift-700" : "bg-brand hover:bg-brand-700"
          }`}
        >
          {pending ? (
            <>
              <Loader2 className="size-5 animate-spin" aria-hidden />
              Sending…
            </>
          ) : step === STEPS.length - 1 ? (
            "Send my request"
          ) : (
            <>
              Continue
              <ArrowRight className="size-5" aria-hidden />
            </>
          )}
        </button>
      </div>
    </form>
  );
}
