"use client";

import { useState, useTransition } from "react";
import { Check, KeyRound, Loader2 } from "lucide-react";
import { Field, inputProps } from "../find/Field";
import PasswordInput from "./PasswordInput";
import { changeAdminPassword } from "@/app/allwell-tj/(panel)/settings/actions";

const EMPTY = { current: "", next: "", confirm: "", code: "" };

export default function ChangePassword() {
  const [open, setOpen] = useState(false);
  const [form, setForm] = useState(EMPTY);
  const [errors, setErrors] = useState({});
  const [done, setDone] = useState(false);
  const [pending, start] = useTransition();
  const set = (k) => (e) => setForm((f) => ({ ...f, [k]: k === "code" ? e.target.value.replace(/\D/g, "").slice(0, 6) : e.target.value }));

  const submit = (e) => {
    e.preventDefault();
    start(async () => {
      try {
        const res = await changeAdminPassword(form);
        if (!res.ok) {
          setErrors(res.errors || {});
          setForm((f) => ({ ...f, code: "" }));
          return;
        }
        setForm(EMPTY);
        setErrors({});
        setDone(true);
        setOpen(false);
      } catch {
        setErrors({ form: "Couldn't change it. Check your connection." });
      }
    });
  };

  return (
    <section aria-labelledby="pw-title" className="mt-10 rounded-[1.5rem] border border-line bg-paper p-5">
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div>
          <h2 id="pw-title" className="font-semibold text-ink">Password</h2>
          <p className="mt-1 text-sm text-body">Changing it signs out every other phone and computer.</p>
        </div>
        {!open && (
          <button type="button" onClick={() => { setOpen(true); setDone(false); }} className="inline-flex h-10 items-center gap-2 rounded-full border border-line px-4 text-sm font-semibold text-body hover:border-brand hover:text-brand">
            <KeyRound className="size-4" aria-hidden /> Change password
          </button>
        )}
      </div>
      {done && <p role="status" className="mt-4 inline-flex items-center gap-2 rounded-2xl bg-brand-50 px-4 py-3 text-sm font-medium text-brand"><Check className="size-4" aria-hidden /> Password changed. Other devices were signed out.</p>}
      {open && (
        <form onSubmit={submit} noValidate className="mt-5 grid gap-5 sm:grid-cols-2">
          <div className="sm:col-span-2">
            <Field id="current" label="Current password" error={errors.current}>
              <PasswordInput id="current" error={errors.current} value={form.current} onChange={set("current")} />
            </Field>
          </div>
          <Field id="next" label="New password" hint="At least 12 characters" error={errors.next}>
            <PasswordInput id="next" error={errors.next} hint="At least 12 characters" value={form.next} onChange={set("next")} autoComplete="new-password" />
          </Field>
          <Field id="confirm" label="New password again" error={errors.confirm}>
            <PasswordInput id="confirm" error={errors.confirm} value={form.confirm} onChange={set("confirm")} autoComplete="new-password" />
          </Field>
          <div className="sm:col-span-2">
            <Field id="pwcode" label="6-digit code from the app" error={errors.code}>
              <input {...inputProps("pwcode", errors.code)} inputMode="numeric" autoComplete="one-time-code" maxLength={6} value={form.code} onChange={set("code")} className={`${inputProps("pwcode", errors.code).className} max-w-56 font-mono text-xl tracking-[0.35em]`} />
            </Field>
          </div>
          {errors.form && <p role="alert" className="rounded-2xl bg-gift-50 px-4 py-3 text-sm font-medium text-error sm:col-span-2">{errors.form}</p>}
          <div className="flex flex-wrap gap-2 sm:col-span-2">
            <button type="submit" disabled={pending} className="inline-flex h-11 items-center gap-2 rounded-full bg-brand px-5 text-sm font-semibold text-white hover:bg-brand-700 disabled:opacity-60">
              {pending && <Loader2 className="size-4 animate-spin" aria-hidden />} Save new password
            </button>
            <button type="button" onClick={() => { setOpen(false); setForm(EMPTY); setErrors({}); }} className="h-11 rounded-full px-4 text-sm font-semibold text-muted hover:text-ink">Cancel</button>
          </div>
        </form>
      )}
    </section>
  );
}
