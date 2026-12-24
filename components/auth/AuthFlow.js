"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useEffect, useState, useTransition } from "react";
import { ArrowLeft, ArrowRight, Check, Loader2 } from "lucide-react";
import { Field, inputProps } from "../find/Field";
import CodeInput from "./CodeInput";
import TJMark from "../brand/TJMark";
import WelcomeGift, { WELCOME_GIFT } from "../WelcomeGift";
import { startLogin, startSignup, verifyCode } from "@/app/(site)/signup/actions";
import { getAccount, saveAccount, signIn } from "@/lib/session";
import { loginSchema, signupSchema } from "@/lib/auth-schemas";
import { fieldErrors } from "@/lib/schemas";

const RESEND_AFTER = 30;

export default function AuthFlow({ mode }) {
  const isSignup = mode === "signup";
  const router = useRouter();
  const [stage, setStage] = useState("details"); // details → code → welcome
  const [form, setForm] = useState({ name: "", phone: "", email: "", terms: false });
  const [code, setCode] = useState("");
  const [errors, setErrors] = useState({});
  const [resendIn, setResendIn] = useState(0);
  const [pending, start] = useTransition();

  useEffect(() => {
    if (resendIn <= 0) return;
    const t = setTimeout(() => setResendIn((s) => s - 1), 1000);
    return () => clearTimeout(t);
  }, [resendIn]);

  const set = (k, v) => {
    setForm((f) => ({ ...f, [k]: v }));
    if (errors[k]) setErrors((e) => ({ ...e, [k]: undefined }));
  };

  const sendCode = (e) => {
    e?.preventDefault();
    const schema = isSignup ? signupSchema : loginSchema;
    const local = schema.safeParse(form);
    if (!local.success) return setErrors(fieldErrors(local));
    setErrors({});
    start(async () => {
      try {
        const res = await (isSignup ? startSignup(form) : startLogin({ phone: form.phone }));
        if (!res.ok) return setErrors(res.errors);
        setCode("");
        setStage("code");
        setResendIn(RESEND_AFTER);
      } catch {
        setErrors({ form: "We couldn't send the code. Check your connection and try again." });
      }
    });
  };

  const confirm = (e) => {
    e.preventDefault();
    if (!/^\d{6}$/.test(code)) return setErrors({ code: "Enter the 6-digit code" });
    start(async () => {
      try {
        const res = await verifyCode({ phone: form.phone, code });
        if (!res.ok) return setErrors(res.errors);
        if (isSignup) {
          const user = {
            name: form.name.trim(),
            phone: form.phone.trim(),
            email: form.email.trim(),
            welcomeGift: "ready",
            createdAt: Date.now(),
          };
          saveAccount(user);
          signIn(user);
          setStage("welcome");
        } else {
          const known = getAccount(form.phone);
          signIn(known || { name: "", phone: form.phone.trim(), email: "", welcomeGift: "ready", createdAt: Date.now() });
          router.push("/account");
        }
      } catch {
        setErrors({ form: "We couldn't check the code. Try again." });
      }
    });
  };

  if (stage === "welcome") {
    return (
      <div className="text-center">
        <div className="sent-pop relative mx-auto grid size-20 place-items-center rounded-[1.5rem] bg-gift shadow-xl shadow-gift/30">
          <TJMark className="h-9 w-auto text-white" />
        </div>
        <h1 className="mt-7 font-display text-[clamp(1.75rem,1.3rem+1.6vw,2.25rem)] leading-tight font-bold tracking-[-0.02em] text-ink">
          Welcome, {form.name.split(" ")[0]}!
        </h1>
        <p className="mx-auto mt-3 max-w-sm leading-relaxed text-body">
          Your welcome gift is ready: <strong className="font-semibold text-ink">{WELCOME_GIFT}</strong>. We&apos;ll add it to your first gift automatically.
        </p>
        <div className="mx-auto mt-8 flex max-w-xs flex-col gap-3">
          <Link href="/find" className="inline-flex h-13 items-center justify-center gap-2 rounded-full bg-gift px-6 font-semibold text-white shadow-lg shadow-gift/25 hover:bg-gift-700">
            Find a gift now
            <ArrowRight className="size-5" aria-hidden />
          </Link>
          <Link href="/account" className="inline-flex h-13 items-center justify-center rounded-full border border-line px-6 font-semibold text-ink hover:border-brand hover:text-brand">
            Go to my account
          </Link>
        </div>
      </div>
    );
  }

  const heading = isSignup ? "Create your account" : "Welcome back";
  const sub = isSignup
    ? "No password needed. We'll send a code to your WhatsApp."
    : "Enter your WhatsApp number and we'll send you a code.";

  return (
    <div>
      {stage === "code" && (
        <button
          type="button"
          onClick={() => setStage("details")}
          className="mb-6 inline-flex items-center gap-2 text-sm font-semibold text-body hover:text-brand"
        >
          <ArrowLeft className="size-4" aria-hidden />
          Change number
        </button>
      )}

      <h1 className="font-display text-[clamp(1.75rem,1.3rem+1.6vw,2.4rem)] leading-tight font-bold tracking-[-0.02em] text-ink">
        {stage === "code" ? "Enter your code" : heading}
      </h1>
      <p className="mt-3 leading-relaxed text-body">
        {stage === "code" ? (
          <>
            We sent a 6-digit code to <strong className="font-semibold text-ink">{form.phone}</strong> on WhatsApp.
          </>
        ) : (
          sub
        )}
      </p>

      {isSignup && stage === "details" && (
        <div className="mt-6 lg:hidden">
          <WelcomeGift compact />
        </div>
      )}

      {stage === "details" ? (
        <form onSubmit={sendCode} noValidate className="mt-8 space-y-6">
          {isSignup && (
            <Field id="name" label="Your name" error={errors.name}>
              <input {...inputProps("name", errors.name)} autoComplete="name" maxLength={60} value={form.name} onChange={(e) => set("name", e.target.value)} placeholder="e.g. Samuel Bakare" />
            </Field>
          )}
          <Field id="phone" label="WhatsApp number" error={errors.phone}>
            <input {...inputProps("phone", errors.phone)} type="tel" inputMode="tel" autoComplete="tel" maxLength={20} value={form.phone} onChange={(e) => set("phone", e.target.value)} placeholder="+234 801 234 5678" />
          </Field>
          {isSignup && (
            <>
              <Field id="email" label="Email" optional error={errors.email}>
                <input {...inputProps("email", errors.email)} type="email" inputMode="email" autoComplete="email" maxLength={120} value={form.email} onChange={(e) => set("email", e.target.value)} placeholder="you@example.com" />
              </Field>
              <div>
                <label className="flex cursor-pointer items-start gap-3 text-[15px] leading-relaxed text-body">
                  <input type="checkbox" name="terms" checked={form.terms} onChange={(e) => set("terms", e.target.checked)} aria-invalid={errors.terms ? true : undefined} className="mt-1 size-5 shrink-0 accent-brand" />
                  I agree that TeeJay Exchange can contact me on WhatsApp about my gifts.
                </label>
                {errors.terms && <p className="mt-2 text-sm font-medium text-error">{errors.terms}</p>}
              </div>
            </>
          )}
          {errors.form && <p role="alert" className="rounded-2xl bg-gift-50 px-4 py-3 text-sm font-medium text-error">{errors.form}</p>}
          <button type="submit" disabled={pending} className="inline-flex h-13 w-full items-center justify-center gap-2 rounded-full bg-brand px-7 font-semibold text-white transition-colors hover:bg-brand-700 disabled:opacity-60">
            {pending ? <Loader2 className="size-5 animate-spin" aria-hidden /> : null}
            {pending ? "Sending code…" : "Send me a code"}
          </button>
        </form>
      ) : (
        <form onSubmit={confirm} noValidate className="mt-8 space-y-6">
          <p className="rounded-2xl border border-dashed border-brand/30 bg-brand-50 px-4 py-3 text-sm text-brand">
            <strong className="font-semibold">Test mode:</strong> no message is sent yet. Use code <strong className="font-semibold tracking-wider">123456</strong>.
          </p>
          <CodeInput value={code} onChange={(v) => { setCode(v); if (errors.code) setErrors({}); }} error={errors.code} autoFocus />
          {errors.form && <p role="alert" className="rounded-2xl bg-gift-50 px-4 py-3 text-sm font-medium text-error">{errors.form}</p>}
          <button type="submit" disabled={pending} className="inline-flex h-13 w-full items-center justify-center gap-2 rounded-full bg-brand px-7 font-semibold text-white transition-colors hover:bg-brand-700 disabled:opacity-60">
            {pending ? <Loader2 className="size-5 animate-spin" aria-hidden /> : <Check className="size-5" aria-hidden />}
            {pending ? "Checking…" : isSignup ? "Create account" : "Sign in"}
          </button>
          <p className="text-center text-sm text-body">
            Didn&apos;t get it?{" "}
            {resendIn > 0 ? (
              <span className="text-muted">Resend in {resendIn}s</span>
            ) : (
              <button type="button" onClick={() => sendCode()} className="font-semibold text-brand hover:underline">
                Send again
              </button>
            )}
          </p>
        </form>
      )}

      {stage === "details" && (
        <p className="mt-8 text-center text-[15px] text-body">
          {isSignup ? "Already have an account? " : "New to TeeJay Exchange? "}
          <Link href={isSignup ? "/login" : "/signup"} className="font-semibold text-brand hover:underline">
            {isSignup ? "Sign in" : "Create an account"}
          </Link>
        </p>
      )}
    </div>
  );
}
