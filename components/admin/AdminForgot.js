"use client";

import Link from "next/link";
import { useState, useTransition } from "react";
import { ArrowLeft, Loader2, MailCheck } from "lucide-react";
import AuthFrame, { authButton, authCard } from "./AuthFrame";
import { Field, inputProps } from "../find/Field";
import { askForReset } from "@/app/allwell-tj/forgot/actions";

export default function AdminForgot() {
  const [email, setEmail] = useState("");
  const [errors, setErrors] = useState({});
  const [sent, setSent] = useState(false);
  const [pending, start] = useTransition();

  const submit = (e) => {
    e.preventDefault();
    start(async () => {
      try {
        const res = await askForReset({ email });
        if (!res.ok) return setErrors(res.errors);
        setErrors({});
        setSent(true);
      } catch {
        setErrors({ form: "Couldn't send it. Check your connection." });
      }
    });
  };

  return (
    <AuthFrame>
      <div className={authCard}>
        <Link href="/allwell-tj/login" className="-mt-1 inline-flex items-center gap-1 text-sm font-medium text-muted hover:text-brand">
          <ArrowLeft className="size-4" aria-hidden /> Back to sign in
        </Link>
        {sent ? (
          <div role="status">
            <span className="grid size-12 place-items-center rounded-2xl bg-brand-50 text-brand"><MailCheck className="size-6" aria-hidden /></span>
            <h1 className="mt-4 font-display text-2xl font-bold text-ink">Check your email</h1>
            <p className="mt-2 text-[15px] leading-relaxed text-body">
              If <strong className="break-all">{email}</strong> is the admin email, a reset link is on its way. It works once, for 30 minutes. Check spam too.
            </p>
          </div>
        ) : (
          <form onSubmit={submit} noValidate className="space-y-5">
            <div>
              <h1 className="font-display text-2xl font-bold text-ink">Forgot password</h1>
              <p className="mt-2 text-[15px] leading-relaxed text-body">Enter the admin email and we&apos;ll send a link to choose a new password.</p>
            </div>
            <Field id="email" label="Email" error={errors.email}>
              <input {...inputProps("email", errors.email)} type="email" autoComplete="username" value={email} onChange={(e) => setEmail(e.target.value)} />
            </Field>
            {errors.form && <p role="alert" className="rounded-2xl bg-gift-50 px-4 py-3 text-sm font-medium text-error">{errors.form}</p>}
            <button type="submit" disabled={pending} className={authButton}>
              {pending && <Loader2 className="size-5 animate-spin" aria-hidden />} Send reset link
            </button>
          </form>
        )}
      </div>
    </AuthFrame>
  );
}
