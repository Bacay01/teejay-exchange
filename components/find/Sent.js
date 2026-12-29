"use client";

import { formatAddress } from "@/lib/address";
import Link from "next/link";
import { useState } from "react";
import { Check, Copy, MessageCircle } from "lucide-react";
import WelcomeGift from "../WelcomeGift";
import { waLink } from "@/lib/site";

export default function Sent({ result }) {
  const { code, firstName, data } = result;
  const [copied, setCopied] = useState(false);

  const copy = async () => {
    try {
      await navigator.clipboard.writeText(code);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    } catch {
      /* clipboard blocked: the code is still visible */
    }
  };

  const message = [
    `Hi TeeJay Exchange, I just sent a gift request.`,
    `Code: ${code}`,
    `For: ${[data.gender, data.relation].filter(Boolean).join(", ")}${data.recipientName ? ` (${data.recipientName})` : ""}, ${data.occasion}`,
    `Ship to: ${formatAddress(data)}`,
    `Budget: ${data.budget}`,
    data.likes ? `They like: ${data.likes}` : "",
  ]
    .filter(Boolean)
    .join("\n");

  return (
    <div role="status" className="text-center">
      <div className="sent-pop mx-auto grid size-16 place-items-center rounded-full bg-brand text-white shadow-lg shadow-brand/30">
        <Check className="size-8" strokeWidth={3} aria-hidden />
      </div>
      <h2 className="mt-6 font-display text-[clamp(1.6rem,1.2rem+1.6vw,2.25rem)] leading-tight font-bold tracking-[-0.02em] text-ink">
        Request sent, {firstName}!
      </h2>
      <p className="mx-auto mt-3 max-w-md leading-relaxed text-body">
        We&apos;ll message you on WhatsApp with real photos of gift ideas for {data.recipientName || "them"}.
      </p>

      <div className="mx-auto mt-8 max-w-sm rounded-[1.5rem] border border-line bg-brand-50/60 p-5">
        <p className="text-sm font-medium text-muted">Your tracking code</p>
        <p className="mt-1 font-display text-[clamp(1.5rem,1.2rem+1.4vw,2rem)] font-bold tracking-wider text-ink">{code}</p>
        <button
          type="button"
          onClick={copy}
          className="mt-3 inline-flex h-10 items-center gap-2 rounded-full bg-paper px-4 text-sm font-semibold text-brand shadow-sm transition-colors hover:bg-brand hover:text-white"
        >
          {copied ? <Check className="size-4" aria-hidden /> : <Copy className="size-4" aria-hidden />}
          {copied ? "Copied" : "Copy code"}
        </button>
        <p className="mt-4 text-xs leading-relaxed text-muted">
          Keep this code. You&apos;ll need it and your phone number to track your gift.
        </p>
      </div>

      <div className="mx-auto mt-8 flex max-w-sm flex-col gap-3">
        <a
          href={waLink(message)}
          target="_blank"
          rel="noopener noreferrer"
          className="inline-flex h-13 items-center justify-center gap-2 rounded-full bg-gift px-6 font-semibold text-white shadow-lg shadow-gift/25 transition-colors hover:bg-gift-700"
        >
          <MessageCircle className="size-5" aria-hidden />
          Send it on WhatsApp too
        </a>
        <Link
          href="/track"
          className="inline-flex h-13 items-center justify-center rounded-full border border-line px-6 font-semibold text-ink transition-colors hover:border-brand hover:text-brand"
        >
          Track my request
        </Link>
      </div>

      <div className="mx-auto mt-10 max-w-sm text-left">
        <WelcomeGift />
      </div>
    </div>
  );
}
