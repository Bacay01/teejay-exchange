"use client";

import Link from "next/link";
import { useState, useTransition } from "react";
import { Check, Copy, Landmark, Loader2, Lock, MessageCircle } from "lucide-react";
import { Field, inputProps, textareaProps } from "../find/Field";
import AddressFields from "../AddressFields";
import GiftImage from "./GiftImage";
import { naira } from "../admin/ui";
import { useCartLines } from "./CartPage";
import { CARD_FEE, SAME_DAY_PLACES, deliveryText } from "@/lib/catalog";
import { orderSchema } from "@/lib/gift-schema";
import { addressErrors } from "@/lib/address-formats";
import { fieldErrors } from "@/lib/schemas";
import { clearCart, useCart } from "@/lib/cart";
import { saveRequest } from "@/lib/local-requests";
import { signIn, saveAccount, useHydrated, useUser } from "@/lib/session";
import { placeOrder } from "@/app/(site)/checkout/actions";
import { PAYMENT, waLink } from "@/lib/site";

export default function CheckoutPage() {
  const hydrated = useHydrated();
  const user = useUser();
  const cart = useCart();
  const { lines, subtotal } = useCartLines();
  const [form, setForm] = useState(null);
  const [errors, setErrors] = useState({});
  const [done, setDone] = useState(null);
  const [pending, start] = useTransition();

  if (!hydrated) return <div className="wrap py-16"><span className="skel block h-96 rounded-[1.5rem]" /></div>;
  if (done) return <Placed done={done} />;
  if (!lines.length) {
    return (
      <div className="wrap py-24 text-center">
        <h1 className="font-display text-2xl font-bold text-ink">Your cart is empty</h1>
        <Link href="/gifts" className="mt-8 inline-flex h-12 items-center rounded-full bg-brand px-6 font-semibold text-white">Browse gifts</Link>
      </div>
    );
  }

  const f = form ?? {
    recipientName: "", street: "", address2: "", state: "", city: "", postcode: "", country: "", recipientPhone: "", addCard: false, cardMessage: "",
    name: user?.name || "", phone: user?.phone || "", email: user?.email || "", consent: false,
  };
  const set = (k, v) => {
    setForm({ ...f, [k]: v });
    if (errors[k]) setErrors((e) => ({ ...e, [k]: undefined }));
  };
  const setMany = (patch) => {
    setForm({ ...f, ...patch });
    setErrors((e) => ({ ...e, ...Object.fromEntries(Object.keys(patch).map((k) => [k, undefined])) }));
  };
  const fp = (id, hint) => inputProps(id, errors[id], hint);
  const cardFee = f.addCard ? CARD_FEE : 0;
  const total = subtotal + cardFee;

  const submit = (e) => {
    e.preventDefault();
    const payload = { ...f, items: cart.map(({ id, qty, delivery, note }) => ({ id, qty, delivery: delivery || "standard", note: note || "" })) }; // no prices leave the browser
    const local = orderSchema.safeParse(payload);
    if (!local.success) {
      // the country checks (postcode, state) show at the same time as the other errors
      const errs = { ...addressErrors(payload), ...fieldErrors(local) };
      setErrors(errs);
      requestAnimationFrame(() => document.querySelector(`[name="${Object.keys(errs)[0]}"]`)?.focus());
      return;
    }
    start(async () => {
      try {
        const res = await placeOrder(payload);
        if (!res.ok) return setErrors(res.errors);
        const first = lines[0].gift;
        const count = lines.reduce((s, l) => s + l.qty, 0);
        const title = lines.length > 1 ? `${first.name} + ${lines.length - 1} more` : first.name;
        const giftApplied = !!user && user.welcomeGift !== "used";
        saveRequest({
          code: res.code, kind: "order", phone: f.phone.replace(/\D/g, ""), name: f.name.trim(), email: f.email.trim(),
          relation: "Order", recipientName: f.recipientName.trim(), occasion: "Shop", age: "", budget: "",
          street: f.street.trim(), address2: f.address2.trim(), state: f.state.trim(), city: f.city.trim(), postcode: f.postcode.trim(), country: f.country, recipientPhone: f.recipientPhone.trim(), cardMessage: f.addCard ? f.cardMessage.trim() : "", addCard: f.addCard,
          likes: "", photos: 0, welcomeGift: giftApplied,
          items: lines.map((l) => ({ id: l.id, qty: l.qty, name: l.gift.name, price: l.unit, delivery: deliveryText(l.ship), note: l.note || "" })),
          options: [{ id: "order", title, price: total, store: "Shop", note: `${count} item${count > 1 ? "s" : ""}`, photo: first.photos?.[0] || "" }],
          chosen: "order", status: "picked", createdAt: Date.now(), times: { picked: Date.now() },
        });
        if (giftApplied) {
          const next = { ...user, welcomeGift: "used" };
          saveAccount(next);
          signIn(next);
        }
        try {
          sessionStorage.setItem("tj.track.prefill", JSON.stringify({ code: res.code, phone: f.phone }));
        } catch {}
        clearCart();
        setDone({ code: res.code, name: f.name.split(" ")[0], title, total, card: f.addCard, city: f.city, country: f.country, giftApplied });
        window.scrollTo({ top: 0, behavior: "smooth" });
      } catch {
        setErrors({ form: "We couldn't place that. Check your connection and try again." });
      }
    });
  };

  return (
    <div className="wrap max-w-6xl pt-8 pb-20 sm:pt-12 lg:pb-28">
      <h1 className="font-display text-[clamp(1.9rem,1.2rem+3vw,3rem)] leading-[1.08] font-bold tracking-[-0.025em] text-ink">Checkout</h1>

      <form onSubmit={submit} noValidate className="mt-8 grid gap-8 lg:grid-cols-[minmax(0,1fr)_24rem] lg:items-start [&>*]:min-w-0">
        <div className="space-y-6">
          <section className="space-y-5 rounded-[1.5rem] border border-line bg-paper p-5 xs:p-7">
            <h2 className="font-display text-lg font-bold text-ink">Who it&apos;s going to</h2>
            <Field id="recipientName" label="Their name" error={errors.recipientName}>
              <input {...fp("recipientName")} autoComplete="off" maxLength={60} value={f.recipientName} onChange={(e) => set("recipientName", e.target.value)} />
            </Field>
            {lines.some((l) => l.ship.key === "express") && (
              <p className="rounded-2xl bg-brand-50 px-4 py-3 text-sm leading-relaxed text-brand-700">
                <strong className="font-semibold">Fast delivery</strong> (2–5 days) is only to the USA.
              </p>
            )}
            {lines.some((l) => l.ship.key === "same-day") && (
              <p className="rounded-2xl bg-gift-50 px-4 py-3 text-sm leading-relaxed text-gift-700">
                <strong className="font-semibold">Same-day delivery</strong> is only for the {SAME_DAY_PLACES}. It arrives today by a local courier.
              </p>
            )}
            <AddressFields value={f} set={set} setMany={setMany} errors={errors} />
            <Field id="recipientPhone" label="Their phone" optional hint="Note: their phone number helps us deliver better to your loved one." error={errors.recipientPhone}>
              <input {...fp("recipientPhone", true)} type="tel" inputMode="tel" maxLength={20} value={f.recipientPhone} onChange={(e) => set("recipientPhone", e.target.value)} />
            </Field>
            <div className={`rounded-2xl border p-4 transition-colors ${f.addCard ? "border-brand/40 bg-brand-50/50" : "border-line"}`}>
              <label className="flex cursor-pointer items-start gap-3">
                <input type="checkbox" name="addCard" checked={f.addCard} onChange={(e) => set("addCard", e.target.checked)} className="mt-1 size-5 shrink-0 accent-brand" />
                <span className="min-w-0 flex-1">
                  <span className="flex flex-wrap items-baseline justify-between gap-x-3 font-semibold text-ink">Add a greeting card <span className="text-sm font-semibold text-brand">+{naira(CARD_FEE)}</span></span>
                  <span className="mt-0.5 block text-sm text-muted">We write your message on a card and send it with the gift.</span>
                </span>
              </label>
              {f.addCard && (
                <div className="mt-4">
                  <Field id="cardMessage" label="Message for the card" error={errors.cardMessage}>
                    <textarea {...textareaProps("cardMessage", errors.cardMessage)} maxLength={240} value={f.cardMessage} onChange={(e) => set("cardMessage", e.target.value)} placeholder="Happy birthday Mum! Love you." />
                    <p className="mt-1 text-right text-xs text-muted">{f.cardMessage.length}/240</p>
                  </Field>
                </div>
              )}
            </div>
          </section>

          <section className="space-y-5 rounded-[1.5rem] border border-line bg-paper p-5 xs:p-7">
            <h2 className="font-display text-lg font-bold text-ink">Your details</h2>
            <Field id="name" label="Your name" error={errors.name}>
              <input {...fp("name")} autoComplete="name" maxLength={60} value={f.name} onChange={(e) => set("name", e.target.value)} />
            </Field>
            <div className="grid gap-5 sm:grid-cols-2">
              <Field id="phone" label="Your WhatsApp number" error={errors.phone}>
                <input {...fp("phone")} type="tel" inputMode="tel" autoComplete="tel" maxLength={20} value={f.phone} onChange={(e) => set("phone", e.target.value)} placeholder="+234 801 234 5678" />
              </Field>
              <Field id="email" label="Email" optional error={errors.email}>
                <input {...fp("email")} type="email" autoComplete="email" maxLength={120} value={f.email} onChange={(e) => set("email", e.target.value)} />
              </Field>
            </div>
            <div>
              <label className="flex cursor-pointer items-start gap-3 text-[15px] leading-relaxed text-body">
                <input type="checkbox" name="consent" checked={f.consent} onChange={(e) => set("consent", e.target.checked)} className="mt-1 size-5 shrink-0 accent-brand" />
                TeeJay Exchange can message me on WhatsApp to confirm delivery and payment.
              </label>
              {errors.consent && <p className="mt-2 text-sm font-medium text-error">{errors.consent}</p>}
              <p className="mt-3 pl-8 text-sm text-muted">We only use these details to deliver your gift. <Link href="/privacy" className="font-medium text-brand hover:underline">How we look after them</Link></p>
            </div>
          </section>
        </div>

        <aside className="space-y-4 lg:sticky lg:top-24">
          <div className="rounded-[1.5rem] border border-line bg-brand-50/50 p-5 xs:p-6">
            <h2 className="font-display text-lg font-bold text-ink">Order summary</h2>
            <ul className="mt-4 space-y-3">
              {lines.map(({ key, qty, gift, ship, unit, note }) => (
                <li key={key} className="flex items-center gap-3">
                  <div className="relative w-12 shrink-0">
                    <GiftImage src={gift.photos?.[0]} alt="" className="aspect-square rounded-lg" />
                    <span className="absolute -top-1.5 -right-1.5 grid size-5 place-items-center rounded-full bg-ink text-[10px] font-bold text-white">{qty}</span>
                  </div>
                  <p className="min-w-0 flex-1 text-sm text-ink"><span className="block truncate">{gift.name}</span>{note && <span className="block truncate text-xs text-ink">&ldquo;{note}&rdquo;</span>}<span className={`block text-xs ${ship.key === "same-day" ? "font-semibold text-gift" : "text-muted"}`}>{deliveryText(ship)}</span></p>
                  <p className="text-sm font-semibold text-ink tabular-nums">{naira(unit * qty)}</p>
                </li>
              ))}
            </ul>
            <dl className="mt-5 space-y-2 border-t border-line pt-4 text-sm">
              <div className="flex justify-between"><dt className="text-body">Gifts &amp; delivery</dt><dd className="font-semibold text-ink tabular-nums">{naira(subtotal)}</dd></div>
              {f.addCard && <div className="flex justify-between"><dt className="text-body">Greeting card</dt><dd className="font-semibold text-ink tabular-nums">{naira(CARD_FEE)}</dd></div>}
              {user && user.welcomeGift !== "used" && <div className="flex justify-between gap-4"><dt className="text-body">Welcome gift</dt><dd className="text-right font-semibold text-gift">Included</dd></div>}
              <div className="flex justify-between border-t border-line pt-3 text-base"><dt className="font-semibold text-ink">Total</dt><dd className="font-display font-bold text-ink tabular-nums">{naira(total)}</dd></div>
            </dl>
            <div className="mt-4 rounded-2xl border border-dashed border-brand/30 bg-paper px-4 py-3 text-sm leading-relaxed text-body">
              {PAYMENT.accountNumber ? (
                <><strong className="font-semibold text-ink">Payment:</strong> by bank transfer to TeeJay&apos;s {PAYMENT.bank} account. You&apos;ll see the account details after you place your order.</>
              ) : (
                <><strong className="font-semibold text-ink">Payment:</strong> we&apos;ll confirm your order on WhatsApp and send you the payment details.</>
              )}
            </div>
            {errors.items && <p className="mt-3 text-sm font-medium text-error">{errors.items}</p>}
            {errors.form && <p role="alert" className="mt-3 rounded-2xl bg-gift-50 px-4 py-3 text-sm font-medium text-error">{errors.form}</p>}
            <button type="submit" disabled={pending} className="mt-5 inline-flex h-13 w-full items-center justify-center gap-2 rounded-full bg-gift font-semibold text-white shadow-lg shadow-gift/25 hover:bg-gift-700 disabled:opacity-60">
              {pending ? <Loader2 className="size-5 animate-spin" aria-hidden /> : <Lock className="size-4" aria-hidden />}
              {pending ? "Placing order…" : "Place order"}
            </button>
          </div>
        </aside>
      </form>
    </div>
  );
}

function Placed({ done }) {
  const pay = !!PAYMENT.accountNumber;
  const msg = `Hi TeeJay Exchange, I just placed an order.\nCode: ${done.code}\n${done.title}${done.card ? "\nWith a greeting card" : ""}\nTotal: ${naira(done.total)}\nGoing to: ${done.city}, ${done.country}${pay ? "\nI'm sending the payment proof now." : ""}`;
  return (
    <div role="status" className="wrap max-w-lg py-16 text-center">
      <div className="sent-pop mx-auto grid size-16 place-items-center rounded-full bg-brand text-white shadow-lg shadow-brand/30">
        <Check className="size-8" strokeWidth={3} aria-hidden />
      </div>
      <h1 className="mt-6 font-display text-[clamp(1.6rem,1.2rem+1.6vw,2.25rem)] font-bold tracking-[-0.02em] text-ink">Order placed, {done.name}!</h1>
      <p className="mx-auto mt-3 max-w-md leading-relaxed text-body">
        {pay ? "Pay by bank transfer below, then send us the payment proof on WhatsApp." : "We'll message you on WhatsApp to confirm delivery and payment."}
        {done.giftApplied ? " Your welcome gift is included." : ""}
      </p>
      <div className="mx-auto mt-8 max-w-sm rounded-[1.5rem] border border-line bg-brand-50/60 p-5">
        <p className="text-sm text-muted">Order code</p>
        <p className="mt-1 font-display text-2xl font-bold tracking-wider text-ink">{done.code}</p>
      </div>
      {pay && <PayBox total={done.total} code={done.code} />}
      <div className="mx-auto mt-8 flex max-w-sm flex-col gap-3">
        <a href={waLink(msg)} target="_blank" rel="noopener noreferrer" className="inline-flex h-13 items-center justify-center gap-2 rounded-full bg-gift font-semibold text-white shadow-lg shadow-gift/25 hover:bg-gift-700">
          <MessageCircle className="size-5" aria-hidden /> Send it on WhatsApp
        </a>
        <Link href="/track" className="inline-flex h-13 items-center justify-center rounded-full border border-line font-semibold text-ink hover:border-brand hover:text-brand">Track my order</Link>
      </div>
    </div>
  );
}

// TeeJay's bank details for paying by transfer, with copy buttons
function PayBox({ total, code }) {
  const rows = [
    { k: "Amount", v: naira(total), copy: String(total) },
    { k: "Bank", v: PAYMENT.bank },
    { k: "Account number", v: PAYMENT.accountNumber, copy: PAYMENT.accountNumber, big: true },
    { k: "Account name", v: PAYMENT.accountName },
    { k: "Narration", v: code, copy: code },
  ];
  return (
    <div className="mx-auto mt-4 max-w-sm rounded-[1.5rem] border border-line bg-paper p-5 text-left">
      <p className="flex items-center gap-2 font-semibold text-ink"><Landmark className="size-5 text-brand" aria-hidden /> Pay by bank transfer</p>
      <dl className="mt-4 space-y-3">
        {rows.map((r) => (
          <div key={r.k} className="flex items-center justify-between gap-3">
            <div className="min-w-0">
              <dt className="text-xs text-muted">{r.k}</dt>
              <dd className={`truncate font-semibold text-ink ${r.big ? "font-display text-xl tracking-wider tabular-nums" : ""}`}>{r.v}</dd>
            </div>
            {r.copy && <CopyButton text={r.copy} label={r.k} />}
          </div>
        ))}
      </dl>
      <p className="mt-4 rounded-2xl bg-brand-50 px-4 py-3 text-sm leading-relaxed text-brand-700">Put your order code as the narration, so we can match your payment quickly.</p>
    </div>
  );
}

function CopyButton({ text, label }) {
  const [copied, setCopied] = useState(false);
  const copy = async () => {
    try {
      await navigator.clipboard.writeText(text);
      setCopied(true);
      setTimeout(() => setCopied(false), 1800);
    } catch {}
  };
  return (
    <button type="button" onClick={copy} aria-label={`Copy ${label.toLowerCase()}`} className="inline-flex h-9 shrink-0 items-center gap-1.5 rounded-full border border-line px-3 text-sm font-medium text-ink hover:border-brand hover:text-brand">
      {copied ? <Check className="size-4 text-gift" aria-hidden /> : <Copy className="size-4" aria-hidden />}
      {copied ? "Copied" : "Copy"}
    </button>
  );
}
