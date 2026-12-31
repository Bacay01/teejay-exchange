"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState, useTransition } from "react";
import { ArrowLeft, KeyRound, Loader2, Lock, Smartphone } from "lucide-react";
import TJMark from "../brand/TJMark";
import { Field, inputProps } from "../find/Field";
import { adminCode, adminLogin } from "@/app/allwell-tj/login/actions";
import PasswordInput from "./PasswordInput";
import Wordmark from "../brand/Wordmark";

// Sign in: email + password, then the 6-digit code from the authenticator app.
// The first time, the admin links the app by scanning a QR code.
export default function AdminLogin() {
  const router = useRouter();
  const [step, setStep] = useState("password"); // password | code | setup
  const [setup, setSetup] = useState(null);
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [code, setCode] = useState("");
  const [errors, setErrors] = useState({});
  const [pending, start] = useTransition();

  const restart = (msg) => {
    setStep("password");
    setCode("");
    setPassword("");
    setSetup(null);
    setErrors(msg ? { form: msg } : {});
  };

  const submitPassword = (e) => {
    e.preventDefault();
    start(async () => {
      try {
        const res = await adminLogin({ email, password });
        if (!res.ok) return setErrors(res.errors);
        setErrors({});
        setPassword("");
        if (res.step === "setup") setSetup({ secret: res.secret, qr: res.qr });
        setStep(res.step);
      } catch {
        setErrors({ form: "Couldn't sign in. Check your connection." });
      }
    });
  };

  const submitCode = (e) => {
    e.preventDefault();
    start(async () => {
      try {
        const res = await adminCode({ code });
        if (res.ok) return router.replace("/allwell-tj");
        if (res.expired) return restart(res.errors.code);
        setErrors(res.errors);
        setCode("");
      } catch {
        setErrors({ code: "Couldn't check the code. Check your connection." });
      }
    });
  };

  const card = "mt-8 space-y-5 rounded-[1.75rem] border border-line bg-paper p-6 shadow-[0_24px_60px_-36px_rgb(4_35_244/0.35)] xs:p-8";
  const submitBtn = "inline-flex h-12 w-full items-center justify-center gap-2 rounded-full bg-brand font-semibold text-white hover:bg-brand-700 disabled:opacity-60";

  return (
    <div className="grid min-h-dvh place-items-center bg-brand-50/60 px-4 py-12">
      <div className="w-full max-w-sm">
        <div className="flex items-center gap-3">
          <TJMark className="h-10 w-auto text-brand" />
          <div>
            <p className="text-xl"><Wordmark /></p>
            <p className="text-xs font-medium text-muted">Admin</p>
          </div>
        </div>

        {step === "password" && (
          <form onSubmit={submitPassword} noValidate className={card}>
            <h1 className="font-display text-2xl font-bold text-ink">Sign in</h1>
            <Field id="email" label="Email" error={errors.email}>
              <input {...inputProps("email", errors.email)} type="email" autoComplete="username" value={email} onChange={(e) => setEmail(e.target.value)} />
            </Field>
            <Field id="password" label="Password" error={errors.password}>
              <PasswordInput id="password" error={errors.password} value={password} onChange={(e) => setPassword(e.target.value)} />
            </Field>
            {errors.form && <p role="alert" className="rounded-2xl bg-gift-50 px-4 py-3 text-sm font-medium text-error">{errors.form}</p>}
            <button type="submit" disabled={pending} className={submitBtn}>
              {pending ? <Loader2 className="size-5 animate-spin" aria-hidden /> : <Lock className="size-4" aria-hidden />}
              {pending ? "Checking…" : "Continue"}
            </button>
            <p className="text-center text-sm">
              <Link href="/allwell-tj/forgot" className="font-semibold text-brand hover:underline">Forgot password?</Link>
            </p>
          </form>
        )}

        {step !== "password" && (
          <form onSubmit={submitCode} noValidate className={card}>
            <button type="button" onClick={() => restart()} className="-mt-1 inline-flex items-center gap-1 text-sm font-medium text-muted hover:text-brand">
              <ArrowLeft className="size-4" aria-hidden /> Back
            </button>
            {step === "setup" ? (
              <>
                <div>
                  <h1 className="font-display text-2xl font-bold text-ink">Link your phone</h1>
                  <p className="mt-2 text-[15px] leading-relaxed text-body">
                    Open an authenticator app (Google Authenticator, Microsoft Authenticator or similar), tap <strong>+</strong> and scan this code. You only do this once.
                  </p>
                </div>
                <div className="mx-auto w-48 rounded-2xl border border-line bg-white p-2" aria-label="QR code to link the authenticator app" dangerouslySetInnerHTML={{ __html: setup?.qr || "" }} />
                <details className="rounded-2xl bg-brand-50 px-4 py-3 text-sm text-brand">
                  <summary className="cursor-pointer font-semibold">Can&apos;t scan? Type this key instead</summary>
                  <p className="mt-2 font-mono text-[13px] break-all select-all">{setup?.secret.match(/.{1,4}/g)?.join(" ")}</p>
                </details>
              </>
            ) : (
              <div>
                <span className="grid size-12 place-items-center rounded-2xl bg-brand-50 text-brand"><Smartphone className="size-6" aria-hidden /></span>
                <h1 className="mt-4 font-display text-2xl font-bold text-ink">Enter your code</h1>
                <p className="mt-2 text-[15px] leading-relaxed text-body">Open your authenticator app and type the 6-digit code for TeejayGifts.</p>
              </div>
            )}
            <Field id="code" label="6-digit code" error={errors.code}>
              <input
                {...inputProps("code", errors.code)}
                inputMode="numeric"
                autoComplete="one-time-code"
                maxLength={6}
                autoFocus
                value={code}
                onChange={(e) => setCode(e.target.value.replace(/\D/g, "").slice(0, 6))}
                className={`${inputProps("code", errors.code).className} text-center font-mono text-2xl tracking-[0.4em]`}
              />
            </Field>
            <button type="submit" disabled={pending || code.length !== 6} className={submitBtn}>
              {pending ? <Loader2 className="size-5 animate-spin" aria-hidden /> : <KeyRound className="size-4" aria-hidden />}
              {pending ? "Checking…" : step === "setup" ? "Link and sign in" : "Sign in"}
            </button>
          </form>
        )}
      </div>
    </div>
  );
}
