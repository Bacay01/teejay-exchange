"use client";

import Link from "next/link";
import { useState, useTransition } from "react";
import { Check, ChevronDown, Loader2, LogOut, MessageCircle, Plus } from "lucide-react";
import Timeline from "../track/Timeline";
import TJMark from "../brand/TJMark";
import { WELCOME_GIFT } from "../WelcomeGift";
import { signOut, useHydrated, useUser } from "@/lib/session";
import { setStatus, updateRequest, useRequests } from "@/lib/local-requests";
import { pickOption } from "@/app/(site)/account/actions";
import { naira } from "../admin/ui";
import { TRACK_STEPS } from "@/lib/track";
import { waLink } from "@/lib/site";

const date = (ts) => new Date(ts).toLocaleDateString("en-GB", { day: "numeric", month: "short", year: "numeric" });

export default function AccountPage() {
  const hydrated = useHydrated();
  const user = useUser();

  if (!hydrated) return <AccountSkeleton />;
  if (!user) return <SignedOut />;
  return <SignedIn user={user} />;
}

function SignedIn({ user }) {
  const all = useRequests();
  const mine = user.phone.replace(/\D/g, "").slice(-9);
  const requests = all.filter((r) => r.phone.slice(-9) === mine);
  const [open, setOpen] = useState(requests[0]?.code ?? null);
  const first = user.name ? user.name.split(" ")[0] : "there";
  const giftReady = user.welcomeGift !== "used";

  return (
    <div className="wrap max-w-[56rem] pt-8 pb-20 sm:pt-12 lg:pt-14 lg:pb-28">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div className="min-w-0">
          <p className="text-[13px] font-semibold tracking-wider text-gift uppercase">My account</p>
          <h1 className="mt-3 font-display text-[clamp(1.9rem,1.2rem+3vw,3rem)] leading-[1.08] font-bold tracking-[-0.025em] text-ink">
            Hi, {first}
          </h1>
          <p className="mt-2 text-body">{user.phone}</p>
        </div>
        <div className="flex gap-2">
        <button
          type="button"
          onClick={() => window.dispatchEvent(new Event("tj-open-help"))}
          className="inline-flex h-11 items-center gap-2 rounded-full bg-brand-50 px-4 text-sm font-semibold text-brand transition-colors hover:bg-brand hover:text-white"
        >
          <MessageCircle className="size-4" aria-hidden />
          Help
        </button>
        <button
          type="button"
          onClick={signOut}
          className="inline-flex h-11 items-center gap-2 rounded-full border border-line px-4 text-sm font-semibold text-body transition-colors hover:border-brand hover:text-brand"
        >
          <LogOut className="size-4" aria-hidden />
          Sign out
        </button>
        </div>
      </div>

      {giftReady && (
        <div className="relative mt-8 overflow-hidden rounded-[1.5rem] bg-gift p-6 text-white sm:p-7">
          <TJMark className="pointer-events-none absolute -right-6 -bottom-10 h-40 w-auto text-white/10" />
          <p className="relative text-[13px] font-semibold tracking-wider text-white/80 uppercase">Welcome gift ready</p>
          <p className="relative mt-2 max-w-lg font-display text-xl leading-snug font-bold">
            {WELCOME_GIFT[0].toUpperCase() + WELCOME_GIFT.slice(1)} on your first gift.
          </p>
          <p className="relative mt-1 text-sm text-white/80">We add it automatically. Nothing to enter.</p>
        </div>
      )}

      <div className="mt-12 flex flex-wrap items-center justify-between gap-3">
        <h2 className="font-display text-2xl font-bold tracking-[-0.01em] text-ink">My requests</h2>
        <Link
          href="/find"
          className="inline-flex h-11 shrink-0 items-center gap-2 rounded-full bg-brand px-4 text-sm font-semibold text-white transition-colors hover:bg-brand-700 xs:px-5"
        >
          <Plus className="size-4" aria-hidden />
          New request
        </Link>
      </div>

      {requests.length === 0 ? (
        <div className="mt-6 rounded-[1.5rem] border border-dashed border-line px-6 py-12 text-center">
          <p className="font-display text-lg font-bold text-ink">No requests yet</p>
          <p className="mx-auto mt-2 max-w-sm text-[15px] leading-relaxed text-body">
            Tell us who you&apos;re shopping for and we&apos;ll send you real photos of gift ideas.
          </p>
          <Link href="/find" className="mt-6 inline-flex h-12 items-center rounded-full bg-gift px-6 font-semibold text-white hover:bg-gift-700">
            Find me a gift
          </Link>
        </div>
      ) : (
        <ul className="mt-6 space-y-3">
          {requests.map((r, i) => {
            const isOpen = open === r.code;
            const step = TRACK_STEPS.find((s) => s.key === r.status) || TRACK_STEPS[0];
            return (
              <li key={r.code} className="acc-in overflow-hidden rounded-[1.5rem] border border-line bg-paper" style={{ "--i": i }}>
                <button
                  type="button"
                  onClick={() => setOpen(isOpen ? null : r.code)}
                  aria-expanded={isOpen}
                  aria-controls={`req-${r.code}`}
                  className="flex w-full items-center gap-4 p-5 text-left transition-colors hover:bg-brand-50/40 xs:p-6"
                >
                  <div className="min-w-0 flex-1">
                    <p className="truncate font-semibold text-ink">
                      {r.occasion} gift for {r.recipientName || r.relation.toLowerCase()}
                    </p>
                    <p className="mt-1 truncate text-sm text-muted">
                      {r.code} · {r.city}, {r.country} · {date(r.createdAt)}
                    </p>
                  </div>
                  <span className="hidden shrink-0 rounded-full bg-brand-50 px-3 py-1 text-xs font-semibold text-brand sm:inline">
                    {step.label}
                  </span>
                  <ChevronDown className={`size-5 shrink-0 text-muted transition-transform duration-300 ${isOpen ? "rotate-180" : ""}`} aria-hidden />
                </button>
                <div
                  id={`req-${r.code}`}
                  className={`grid transition-[grid-template-rows] duration-300 ease-out ${isOpen ? "grid-rows-[1fr]" : "grid-rows-[0fr]"}`}
                >
                  <div className="overflow-hidden">
                    <div className="grid gap-8 border-t border-line p-5 xs:p-6 md:grid-cols-2">
                      <div>
                        <p className="text-sm font-semibold text-ink">Progress</p>
                        <div className="mt-4">
                          <Timeline status={r.status} times={{ received: r.createdAt, ...(r.times || {}) }} />
                        </div>
                      </div>
                      <div>
                        <p className="text-sm font-semibold text-ink">Gift options</p>
                        <Options r={r} />
                        <dl className="mt-5 space-y-2 text-sm">
                          <div className="flex justify-between gap-4"><dt className="text-muted">Budget</dt><dd className="text-right font-semibold text-ink">{r.budget}</dd></div>
                          <div className="flex justify-between gap-4"><dt className="text-muted">For</dt><dd className="text-right font-semibold text-ink">{r.relation}</dd></div>
                        </dl>
                        <a
                          href={waLink(`Hi TeeJay Exchange, a question about my request ${r.code}.`)}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="mt-5 inline-flex h-11 items-center gap-2 rounded-full border border-line px-4 text-sm font-semibold text-ink hover:border-brand hover:text-brand"
                        >
                          <MessageCircle className="size-4" aria-hidden />
                          Ask about this request
                        </a>
                      </div>
                    </div>
                  </div>
                </div>
              </li>
            );
          })}
        </ul>
      )}
    </div>
  );
}

function Options({ r }) {
  const [pending, start] = useTransition();
  const [busy, setBusy] = useState(null);

  if (!r.options?.length) {
    return (
      <div className="mt-4 rounded-2xl bg-brand-50/60 p-5">
        <div className="grid grid-cols-3 gap-2" aria-hidden>
          {[0, 1, 2].map((k) => (
            <span key={k} className="skel aspect-square rounded-xl" style={{ "--k": k }} />
          ))}
        </div>
        <p className="mt-4 text-sm leading-relaxed text-body">
          We&apos;re finding options for you. Photos will show here and on WhatsApp, and you&apos;ll pick one with a tap.
        </p>
      </div>
    );
  }

  const choose = (id) => {
    setBusy(id);
    start(async () => {
      const res = await pickOption({ code: r.code, optionId: id });
      if (res.ok) {
        updateRequest(r.code, { chosen: id });
        setStatus(r.code, "picked");
      }
      setBusy(null);
    });
  };

  const waiting = r.status === "options";
  return (
    <ul className="mt-4 grid gap-3">
      {r.options.map((o, i) => {
        const picked = r.chosen === o.id;
        if (!waiting && !picked) return null;
        return (
          <li key={o.id} className={`acc-in flex gap-3 rounded-2xl border p-3 ${picked ? "border-brand bg-brand-50" : "border-line"}`} style={{ "--i": i }}>
            <div className="size-20 shrink-0 overflow-hidden rounded-xl bg-brand-50">
              {/* eslint-disable-next-line @next/next/no-img-element -- photo sent by TeeJay */}
              {o.photo && <img src={o.photo} alt={o.title} className="size-full object-cover" />}
            </div>
            <div className="min-w-0 flex-1">
              <p className="font-semibold text-ink">{o.title}</p>
              <p className="text-sm text-body">{naira(o.price)} · {o.store}</p>
              {o.note && <p className="mt-1 text-xs text-muted">{o.note}</p>}
              {waiting ? (
                <button type="button" disabled={pending} onClick={() => choose(o.id)} className="mt-2 inline-flex h-9 items-center gap-1.5 rounded-full bg-gift px-4 text-xs font-semibold text-white hover:bg-gift-700 disabled:opacity-60">
                  {busy === o.id ? <Loader2 className="size-3.5 animate-spin" aria-hidden /> : null}
                  I want this one
                </button>
              ) : (
                <p className="mt-2 inline-flex items-center gap-1.5 text-xs font-semibold text-brand">
                  <Check className="size-3.5" aria-hidden /> Your pick
                </p>
              )}
            </div>
          </li>
        );
      })}
    </ul>
  );
}

function SignedOut() {
  return (
    <div className="wrap max-w-md pt-16 pb-24 text-center">
      <TJMark className="mx-auto h-12 w-auto text-brand" />
      <h1 className="mt-6 font-display text-3xl font-bold tracking-[-0.02em] text-ink">Sign in to see your gifts</h1>
      <p className="mt-3 leading-relaxed text-body">All your requests, gift photos and tracking in one place.</p>
      <div className="mt-8 flex flex-col gap-3">
        <Link href="/login" className="inline-flex h-13 items-center justify-center rounded-full bg-brand px-6 font-semibold text-white hover:bg-brand-700">Sign in</Link>
        <Link href="/signup" className="inline-flex h-13 items-center justify-center rounded-full border border-line px-6 font-semibold text-ink hover:border-brand hover:text-brand">Create an account</Link>
      </div>
    </div>
  );
}

function AccountSkeleton() {
  return (
    <div className="wrap max-w-[56rem] pt-14 pb-24" aria-busy="true" aria-label="Loading your account">
      <span className="skel block h-4 w-28 rounded-full" />
      <span className="skel mt-4 block h-10 w-56 rounded-xl" />
      <span className="skel mt-8 block h-32 rounded-[1.5rem]" />
      <span className="skel mt-10 block h-20 rounded-[1.5rem]" />
    </div>
  );
}
