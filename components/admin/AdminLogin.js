"use client";

import { useRouter } from "next/navigation";
import { useState, useTransition } from "react";
import { Loader2, Lock } from "lucide-react";
import TJMark from "../brand/TJMark";
import { Field, inputProps } from "../find/Field";
import { adminLogin } from "@/app/admin/login/actions";
import { adminSignIn } from "@/lib/admin-session";

export default function AdminLogin() {
  const router = useRouter();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [errors, setErrors] = useState({});
  const [pending, start] = useTransition();

  const submit = (e) => {
    e.preventDefault();
    start(async () => {
      try {
        const res = await adminLogin({ email, password });
        if (!res.ok) return setErrors(res.errors);
        adminSignIn(res.email);
        router.replace("/admin");
      } catch {
        setErrors({ form: "Couldn't sign in. Check your connection." });
      }
    });
  };

  return (
    <div className="grid min-h-dvh place-items-center bg-brand-50/60 px-4 py-12">
      <div className="w-full max-w-sm">
        <div className="flex items-center gap-3">
          <TJMark className="h-10 w-auto text-brand" />
          <div>
            <p className="font-display text-base font-bold text-ink">TEEJAY EXCHANGE</p>
            <p className="text-xs font-medium text-muted">Admin</p>
          </div>
        </div>

        <form onSubmit={submit} noValidate className="mt-8 space-y-5 rounded-[1.75rem] border border-line bg-paper p-6 shadow-[0_24px_60px_-36px_rgb(4_35_244/0.35)] xs:p-8">
          <h1 className="font-display text-2xl font-bold text-ink">Sign in</h1>
          <button
            type="button"
            onClick={() => {
              setEmail("admin@teejay.test");
              setPassword("teejay-demo");
              setErrors({});
            }}
            className="w-full rounded-2xl border border-dashed border-brand/30 bg-brand-50 px-4 py-3 text-left text-sm text-brand hover:bg-brand-100"
          >
            <strong className="font-semibold">Test mode.</strong> Tap to fill the demo admin.
          </button>
          <Field id="email" label="Email" error={errors.email}>
            <input {...inputProps("email", errors.email)} type="email" autoComplete="username" value={email} onChange={(e) => setEmail(e.target.value)} />
          </Field>
          <Field id="password" label="Password" error={errors.password}>
            <input {...inputProps("password", errors.password)} type="password" autoComplete="current-password" value={password} onChange={(e) => setPassword(e.target.value)} />
          </Field>
          {errors.form && <p role="alert" className="rounded-2xl bg-gift-50 px-4 py-3 text-sm font-medium text-error">{errors.form}</p>}
          <button type="submit" disabled={pending} className="inline-flex h-12 w-full items-center justify-center gap-2 rounded-full bg-brand font-semibold text-white hover:bg-brand-700 disabled:opacity-60">
            {pending ? <Loader2 className="size-5 animate-spin" aria-hidden /> : <Lock className="size-4" aria-hidden />}
            {pending ? "Signing in…" : "Sign in"}
          </button>
        </form>
      </div>
    </div>
  );
}
