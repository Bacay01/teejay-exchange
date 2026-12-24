"use client";

import { useEffect, useRef, useState, useTransition } from "react";
import Link from "next/link";
import { Loader2, MessageCircle, Search } from "lucide-react";
import { Field, inputProps } from "../find/Field";
import Timeline from "./Timeline";
import { lookupRequest } from "@/app/(site)/track/actions";
import { findRequest } from "@/lib/local-requests";
import { formatCode, trackSchema } from "@/lib/track";
import { fieldErrors } from "@/lib/schemas";
import { waLink } from "@/lib/site";

const NOT_FOUND = "We couldn't find a request with that code and phone number. Check both and try again.";
const MAX_TRIES = 5;
const COOL_DOWN = 30; // seconds. A courtesy here; the real limit will live on the server.

export default function TrackPage() {
  const [code, setCode] = useState("");
  const [phone, setPhone] = useState("");
  const [errors, setErrors] = useState({});
  const [found, setFound] = useState(null);
  const [tries, setTries] = useState(0);
  const [wait, setWait] = useState(0);
  const [pending, startTransition] = useTransition();
  const resultRef = useRef(null);

  // Coming straight from "Request sent": fill the form for them
  useEffect(() => {
    try {
      const pre = JSON.parse(sessionStorage.getItem("tj.track.prefill") || "null");
      if (pre?.code) {
        // eslint-disable-next-line react-hooks/set-state-in-effect -- reading browser-only storage once on mount
        setCode(pre.code);
        setPhone(pre.phone || "");
      }
    } catch {
      /* ignore */
    }
  }, []);

  useEffect(() => {
    if (wait <= 0) return;
    const t = setTimeout(() => setWait((w) => w - 1), 1000);
    return () => clearTimeout(t);
  }, [wait]);

  const submit = (e) => {
    e.preventDefault();
    if (wait > 0) return;
    const local = trackSchema.safeParse({ code, phone });
    if (!local.success) return setErrors(fieldErrors(local));
    setErrors({});

    startTransition(async () => {
      try {
        const res = await lookupRequest({ code, phone });
        if (!res.ok) return setErrors(res.errors);
        const hit = res.found ?? findRequest(res.code, res.phone);
        if (!hit) {
          setFound(null);
          const n = tries + 1;
          setTries(n);
          if (n >= MAX_TRIES) {
            setTries(0);
            setWait(COOL_DOWN);
          }
          return setErrors({ form: NOT_FOUND });
        }
        setTries(0);
        setFound(hit);
        requestAnimationFrame(() => resultRef.current?.focus());
      } catch {
        setErrors({ form: "We couldn't check that right now. Check your connection and try again." });
      }
    });
  };

  return (
    <div className="wrap max-w-[46rem] pt-8 pb-20 sm:pt-12 lg:pt-14 lg:pb-28">
      <p className="text-[13px] font-semibold tracking-wider text-gift uppercase">Track a gift</p>
      <h1 className="mt-3 font-display text-[clamp(1.9rem,1.2rem+3vw,3.25rem)] leading-[1.08] font-bold tracking-[-0.025em] text-ink">
        Where&apos;s my gift?
      </h1>
      <p className="mt-4 text-[clamp(1rem,0.95rem+0.3vw,1.125rem)] leading-relaxed text-body">
        Enter your tracking code and the WhatsApp number you used for the request.
      </p>

      <form
        onSubmit={submit}
        noValidate
        className="mt-10 grid gap-6 rounded-[1.75rem] border border-line bg-paper p-5 shadow-[0_24px_60px_-36px_rgb(4_35_244/0.35)] xs:p-7 sm:grid-cols-2 sm:p-8"
      >
        <Field id="code" label="Tracking code" error={errors.code}>
          <input
            {...inputProps("code", errors.code)}
            value={code}
            onChange={(e) => setCode(formatCode(e.target.value))}
            placeholder="TJ-7KQ4-M9XD"
            autoComplete="off"
            autoCapitalize="characters"
            spellCheck={false}
            maxLength={12}
            className={`${inputProps("code", errors.code).className} font-display font-semibold tracking-wider uppercase placeholder:font-sans placeholder:font-normal placeholder:tracking-normal`}
          />
        </Field>
        <Field id="phone" label="WhatsApp number" error={errors.phone}>
          <input
            {...inputProps("phone", errors.phone)}
            type="tel"
            inputMode="tel"
            autoComplete="tel"
            maxLength={20}
            value={phone}
            onChange={(e) => setPhone(e.target.value)}
            placeholder="+234 801 234 5678"
          />
        </Field>

        {errors.form && (
          <p role="alert" className="rounded-2xl bg-gift-50 px-4 py-3 text-sm font-medium text-error sm:col-span-2">
            {errors.form}
          </p>
        )}

        <button
          type="submit"
          disabled={pending || wait > 0}
          className="inline-flex h-13 items-center justify-center gap-2 rounded-full bg-brand px-7 font-semibold text-white transition-colors hover:bg-brand-700 disabled:opacity-60 sm:col-span-2 sm:justify-self-start"
        >
          {pending ? <Loader2 className="size-5 animate-spin" aria-hidden /> : <Search className="size-5" aria-hidden />}
          {wait > 0 ? `Try again in ${wait}s` : pending ? "Checking…" : "Track my gift"}
        </button>
      </form>

      {found && (
        <section
          ref={resultRef}
          tabIndex={-1}
          aria-label="Your gift"
          className="track-in mt-8 rounded-[1.75rem] border border-line bg-paper p-5 outline-none xs:p-7 sm:p-8"
        >
          <div className="flex flex-wrap items-start justify-between gap-4 border-b border-line pb-6">
            <div className="min-w-0">
              <p className="text-sm text-muted">Tracking code</p>
              <p className="font-display text-xl font-bold tracking-wider text-ink">{found.code}</p>
            </div>
            <span className="rounded-full bg-brand-50 px-3 py-1.5 text-sm font-semibold text-brand">
              {found.status === "delivered" ? "Delivered" : "In progress"}
            </span>
          </div>

          <dl className="grid gap-4 border-b border-line py-6 text-sm min-[420px]:grid-cols-3">
            <div>
              <dt className="text-muted">For</dt>
              <dd className="mt-0.5 font-semibold text-ink">
                {found.relation}
                {found.recipientName ? ` (${found.recipientName})` : ""}
              </dd>
            </div>
            <div>
              <dt className="text-muted">Occasion</dt>
              <dd className="mt-0.5 font-semibold text-ink">{found.occasion}</dd>
            </div>
            <div>
              <dt className="text-muted">Going to</dt>
              <dd className="mt-0.5 font-semibold text-ink">
                {found.city}, {found.country}
              </dd>
            </div>
          </dl>

          <div className="pt-7">
            <Timeline status={found.status} times={{ received: found.createdAt, ...(found.times || {}) }} />
          </div>

          <a
            href={waLink(`Hi TeeJay Exchange, I have a question about my gift. Code: ${found.code}`)}
            target="_blank"
            rel="noopener noreferrer"
            className="mt-8 inline-flex h-12 items-center gap-2 rounded-full border border-line px-5 text-[15px] font-semibold text-ink transition-colors hover:border-brand hover:text-brand"
          >
            <MessageCircle className="size-5" aria-hidden />
            Ask about this gift
          </a>
        </section>
      )}

      {!found && (
        <p className="mt-8 text-[15px] text-body">
          Lost your code?{" "}
          <a href={waLink("Hi TeeJay Exchange, I lost my tracking code.")} target="_blank" rel="noopener noreferrer" className="font-semibold text-brand hover:underline">
            Chat with us
          </a>{" "}
          or{" "}
          <Link href="/find" className="font-semibold text-brand hover:underline">
            send a new request
          </Link>
          .
        </p>
      )}
    </div>
  );
}
