"use client";

import Link from "next/link";
import { useEffect, useRef, useState, useTransition } from "react";
import { CircleCheck, Loader2 } from "lucide-react";
import AuthFrame, { authButton, authCard } from "./AuthFrame";
import { Field, inputProps } from "../find/Field";
import PasswordInput from "./PasswordInput";
import { checkResetLink, saveNewPassword } from "@/app/allwell-tj/forgot/actions";

export default function AdminReset() {
  const token = useRef("");
  const [state, setState] = useState("checking"); // checking | bad | form | done
  const [needsCode, setNeedsCode] = useState(true);
  const [form, setForm] = useState({ next: "", confirm: "", code: "" });
  const [errors, setErrors] = useState({});
  const [pending, start] = useTransition();

  // Read the token once, then take it out of the address bar and history
  useEffect(() => {
    token.current = new URLSearchParams(window.location.search).get("t") || "";
    window.history.replaceState(null, "", "/allwell-tj/reset");
    checkResetLink(token.current)
      .then((r) => {
        setNeedsCode(r.needsCode !== false);
        setState(r.ok ? "form" : "bad");
      })
      .catch(() => setState("bad"));
  }, []);

  const set = (k) => (e) => setForm((f) => ({ ...f, [k]: k === "code" ? e.target.value.replace(/\D/g, "").slice(0, 6) : e.target.value }));

  const submit = (e) => {
    e.preventDefault();
    start(async () => {
      try {
        const res = await saveNewPassword({ token: token.current, ...form, code: needsCode ? form.code : "" });
        if (res.ok) return setState("done");
        if (res.expired) {
          setErrors(res.errors);
          return setState("bad");
        }
        setErrors(res.errors || {});
        setForm((f) => ({ ...f, code: "" }));
      } catch {
        setErrors({ form: "Couldn't save it. Check your connection." });
      }
    });
  };

  return (
    <AuthFrame>
      <div className={authCard}>
        {state === "checking" && <div className="grid h-40 place-items-center text-muted"><Loader2 className="size-6 animate-spin" aria-label="Checking the link" /></div>}

        {state === "bad" && (
          <div>
            <h1 className="font-display text-2xl font-bold text-ink">Link not working</h1>
            <p className="mt-2 text-[15px] leading-relaxed text-body">{errors.form || "This link has expired or was already used. Reset links work once, for 30 minutes."}</p>
            <Link href="/allwell-tj/forgot" className={`${authButton} mt-6`}>Get a new link</Link>
          </div>
        )}

        {state === "done" && (
          <div role="status">
            <span className="grid size-12 place-items-center rounded-2xl bg-brand-50 text-brand"><CircleCheck className="size-6" aria-hidden /></span>
            <h1 className="mt-4 font-display text-2xl font-bold text-ink">Password changed</h1>
            <p className="mt-2 text-[15px] leading-relaxed text-body">Every device was signed out. Sign in with your new password.</p>
            <Link href="/allwell-tj/login" className={`${authButton} mt-6`}>Sign in</Link>
          </div>
        )}

        {state === "form" && (
          <form onSubmit={submit} noValidate className="space-y-5">
            <h1 className="font-display text-2xl font-bold text-ink">Choose a new password</h1>
            <Field id="next" label="New password" hint="At least 12 characters" error={errors.next}>
              <PasswordInput id="next" error={errors.next} hint="At least 12 characters" value={form.next} onChange={set("next")} autoComplete="new-password" />
            </Field>
            <Field id="confirm" label="New password again" error={errors.confirm}>
              <PasswordInput id="confirm" error={errors.confirm} value={form.confirm} onChange={set("confirm")} autoComplete="new-password" />
            </Field>
            {needsCode && (
              <Field id="code" label="6-digit code from the app" hint="From your authenticator app, like when you sign in" error={errors.code}>
                <input {...inputProps("code", errors.code, true)} inputMode="numeric" autoComplete="one-time-code" maxLength={6} value={form.code} onChange={set("code")} className={`${inputProps("code", errors.code).className} text-center font-mono text-2xl tracking-[0.4em]`} />
              </Field>
            )}
            {errors.form && <p role="alert" className="rounded-2xl bg-gift-50 px-4 py-3 text-sm font-medium text-error">{errors.form}</p>}
            <button type="submit" disabled={pending} className={authButton}>
              {pending && <Loader2 className="size-5 animate-spin" aria-hidden />} Save new password
            </button>
          </form>
        )}
      </div>
    </AuthFrame>
  );
}
