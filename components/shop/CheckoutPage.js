"use client";

import Link from "next/link";
import { useState, useTransition } from "react";
import { Check, ChevronDown, Loader2, Lock, MessageCircle } from "lucide-react";
import { Field, inputProps, textareaProps } from "../find/Field";
import GiftImage from "./GiftImage";
import { naira } from "../admin/ui";
import { useCartLines } from "./CartPage";
import { priceNow } from "@/lib/catalog";
import { COUNTRIES, POPULAR_COUNTRIES } from "@/lib/find-options";
import { orderSchema } from "@/lib/gift-schema";
import { fieldErrors } from "@/lib/schemas";
import { clearCart, useCart } from "@/lib/cart";
import { saveRequest } from "@/lib/local-requests";
import { signIn, saveAccount, useHydrated, useUser } from "@/lib/session";
import { placeOrder } from "@/app/(site)/checkout/actions";
import { waLink } from "@/lib/site";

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
    recipientName: "", country: "", city: "", address: "", recipientPhone: "", cardMessage: "",
    name: user?.name || "", phone: user?.phone || "", email: user?.email || "", consent: false,
  };
  const set = (k, v) => {
    setForm({ ...f, [k]: v });
    if (errors[k]) setErrors((e) => ({ ...e, [k]: undefined }));
  };
  const fp = (id, hint) => inputProps(id, errors[id], hint);

  const submit = (e) => {
    e.preventDefault();
    const payload = { ...f, items: cart.map(({ id, qty }) => ({ id, qty })) }; // no prices leave the browser
    const local = orderSchema.safeParse(payload);
    if (!local.success) {
      const errs = fieldErrors(local);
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
          country: f.country, city: f.city.trim(), address: f.address.trim(), recipientPhone: f.recipientPhone.trim(), cardMessage: f.cardMessage.trim(),
          likes: "", photos: 0, welcomeGift: giftApplied,
          items: lines.map((l) => ({ id: l.id, qty: l.qty, name: l.gift.name, price: priceNow(l.gift) })),
          options: [{ id: "order", title, price: subtotal, store: "Shop", note: `${count} item${count > 1 ? "s" : ""}`, photo: first.photos?.[0] || "" }],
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
        setDone({ code: res.code, name: f.name.split(" ")[0], title, total: subtotal, city: f.city, country: f.country, giftApplied });
        window.scrollTo({ top: 0, behavior: "smooth" });
      } catch {
        setErrors({ form: "We couldn't place that. Check your connection and try again." });
      }
    });
  };

  return (
    <div className="wrap max-w-6xl pt-8 pb-20 sm:pt-12 lg:pb-28">
      <h1 className="font-display text-[clamp(1.9rem,1.2rem+3vw,3rem)] leading-[1.08] font-bold tracking-[-0.025em] text-ink">Checkout</h1>

      <form onSubmit={submit} noValidate className="mt-8 grid gap-8 lg:grid-cols-[minmax(0,1fr)_24rem] lg:items-start">
        <div className="space-y-6">
          <section className="space-y-5 rounded-[1.5rem] border border-line bg-paper p-5 xs:p-7">
            <h2 className="font-display text-lg font-bold text-ink">Who it&apos;s going to</h2>
            <Field id="recipientName" label="Their name" error={errors.recipientName}>
              <input {...fp("recipientName")} autoComplete="off" maxLength={60} value={f.recipientName} onChange={(e) => set("recipientName", e.target.value)} />
            </Field>
            <div className="grid gap-5 sm:grid-cols-2">
              <Field id="country" label="Country" error={errors.country}>
                <div className="relative">
                  <select {...fp("country")} value={f.country} onChange={(e) => set("country", e.target.value)} className={`${fp("country").className} appearance-none pr-12`}>
                    <option value="" disabled>Choose a country</option>
                    <optgroup label="Popular">{POPULAR_COUNTRIES.map((c) => <option key={`p-${c}`} value={c}>{c}</option>)}</optgroup>
                    <optgroup label="All countries">{COUNTRIES.map((c) => <option key={c} value={c}>{c}</option>)}</optgroup>
                  </select>
                  <ChevronDown className="pointer-events-none absolute top-1/2 right-4 mt-1 size-5 -translate-y-1/2 text-muted" aria-hidden />
                </div>
              </Field>
              <Field id="city" label="City or town" error={errors.city}>
                <input {...fp("city")} autoComplete="off" maxLength={80} value={f.city} onChange={(e) => set("city", e.target.value)} />
              </Field>
            </div>
            <Field id="address" label="Delivery address" error={errors.address}>
              <textarea {...textareaProps("address", errors.address)} maxLength={200} value={f.address} onChange={(e) => set("address", e.target.value)} placeholder="House number, street, area, postcode" />
            </Field>
            <Field id="recipientPhone" label="Their phone" optional hint="Helps the courier reach them." error={errors.recipientPhone}>
              <input {...fp("recipientPhone", true)} type="tel" inputMode="tel" maxLength={20} value={f.recipientPhone} onChange={(e) => set("recipientPhone", e.target.value)} />
            </Field>
            <Field id="cardMessage" label="Message for the card" optional error={errors.cardMessage}>
              <textarea {...textareaProps("cardMessage", errors.cardMessage)} maxLength={240} value={f.cardMessage} onChange={(e) => set("cardMessage", e.target.value)} placeholder="Happy birthday Mum! Love you." />
              <p className="mt-1 text-right text-xs text-muted">{f.cardMessage.length}/240</p>
            </Field>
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
            </div>
          </section>
        </div>

        <aside className="space-y-4 lg:sticky lg:top-24">
          <div className="rounded-[1.5rem] border border-line bg-brand-50/50 p-5 xs:p-6">
            <h2 className="font-display text-lg font-bold text-ink">Order summary</h2>
            <ul className="mt-4 space-y-3">
              {lines.map(({ id, qty, gift }) => (
                <li key={id} className="flex items-center gap-3">
                  <div className="relative w-12 shrink-0">
                    <GiftImage src={gift.photos?.[0]} alt="" className="aspect-square rounded-lg" />
                    <span className="absolute -top-1.5 -right-1.5 grid size-5 place-items-center rounded-full bg-ink text-[10px] font-bold text-white">{qty}</span>
                  </div>
                  <p className="min-w-0 flex-1 truncate text-sm text-ink">{gift.name}</p>
                  <p className="text-sm font-semibold text-ink tabular-nums">{naira(priceNow(gift) * qty)}</p>
                </li>
              ))}
            </ul>
            <dl className="mt-5 space-y-2 border-t border-line pt-4 text-sm">
              <div className="flex justify-between"><dt className="text-body">Gifts</dt><dd className="font-semibold text-ink tabular-nums">{naira(subtotal)}</dd></div>
              <div className="flex justify-between gap-4"><dt className="text-body">Delivery</dt><dd className="text-right text-muted">We&apos;ll confirm it with you</dd></div>
              {user && user.welcomeGift !== "used" && <div className="flex justify-between gap-4"><dt className="text-body">Welcome gift</dt><dd className="text-right font-semibold text-gift">Included</dd></div>}
            </dl>
            <div className="mt-4 rounded-2xl border border-dashed border-brand/30 bg-paper px-4 py-3 text-sm leading-relaxed text-body">
              <strong className="font-semibold text-ink">Payment:</strong> online payment is coming soon. We&apos;ll confirm the total, including delivery, on WhatsApp before you pay.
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
  const msg = `Hi TeeJay Exchange, I just placed an order.\nCode: ${done.code}\n${done.title}\nGifts total: ${naira(done.total)}\nGoing to: ${done.city}, ${done.country}`;
  return (
    <div role="status" className="wrap max-w-lg py-16 text-center">
      <div className="sent-pop mx-auto grid size-16 place-items-center rounded-full bg-brand text-white shadow-lg shadow-brand/30">
        <Check className="size-8" strokeWidth={3} aria-hidden />
      </div>
      <h1 className="mt-6 font-display text-[clamp(1.6rem,1.2rem+1.6vw,2.25rem)] font-bold tracking-[-0.02em] text-ink">Order placed, {done.name}!</h1>
      <p className="mx-auto mt-3 max-w-md leading-relaxed text-body">We&apos;ll message you on WhatsApp to confirm delivery and payment.{done.giftApplied ? " Your welcome gift is included." : ""}</p>
      <div className="mx-auto mt-8 max-w-sm rounded-[1.5rem] border border-line bg-brand-50/60 p-5">
        <p className="text-sm text-muted">Order code</p>
        <p className="mt-1 font-display text-2xl font-bold tracking-wider text-ink">{done.code}</p>
      </div>
      <div className="mx-auto mt-8 flex max-w-sm flex-col gap-3">
        <a href={waLink(msg)} target="_blank" rel="noopener noreferrer" className="inline-flex h-13 items-center justify-center gap-2 rounded-full bg-gift font-semibold text-white shadow-lg shadow-gift/25 hover:bg-gift-700">
          <MessageCircle className="size-5" aria-hidden /> Send it on WhatsApp
        </a>
        <Link href="/track" className="inline-flex h-13 items-center justify-center rounded-full border border-line font-semibold text-ink hover:border-brand hover:text-brand">Track my order</Link>
      </div>
    </div>
  );
}
