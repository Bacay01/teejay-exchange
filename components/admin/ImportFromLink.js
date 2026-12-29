"use client";

import { useEffect, useRef, useState, useTransition } from "react";
import { ArrowLeft, Link2, Loader2 } from "lucide-react";
import { Field, inputProps } from "../find/Field";
import { importFromLink } from "@/app/allwell-tj/(panel)/gifts/import-actions";

const firstUrl = (t) => String(t || "").match(/https:\/\/[^\s"'<>]+/)?.[0] ?? String(t || "").trim();

// Paste a shop link → our server reads the public details → the gift form opens filled in.
export default function ImportFromLink({ initial = "", onBack, onReady }) {
  const [url, setUrl] = useState(initial);
  const [error, setError] = useState("");
  const [pending, start] = useTransition();
  const auto = useRef(!!initial);

  const read = (value = url) => {
    const link = firstUrl(value);
    setError("");
    start(async () => {
      try {
        const res = await importFromLink({ url: link });
        if (res.ok) {
          const d = res.data;
          onReady({
            fields: { name: d.name, description: d.description, store: d.store, sourceUrl: d.url },
            reference: { image: d.image, images: d.images?.length ? d.images : d.image ? [d.image] : [], price: d.price, currency: d.currency, store: d.store },
          });
        } else if (res.url) {
          // the shop blocked us: still open the form with the link and store saved
          onReady({ fields: { store: res.store, sourceUrl: res.url }, note: /yourself/.test(res.reason) ? res.reason : `${res.reason} The link is saved; fill in the rest yourself.` });
        } else {
          setError(res.reason);
        }
      } catch {
        setError("Couldn't read that link. Check your connection and try again.");
      }
    });
  };

  // Shared from the Amazon/Shein app: read it straight away
  useEffect(() => {
    if (auto.current) {
      auto.current = false;
      read(initial);
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps -- run once for a shared link
  }, []);

  return (
    <div className="space-y-6">
      <button type="button" onClick={onBack} className="inline-flex items-center gap-2 text-sm font-semibold text-body hover:text-brand">
        <ArrowLeft className="size-4" aria-hidden /> All gifts
      </button>
      <div>
        <h1 className="font-display text-[clamp(1.5rem,1.2rem+1.2vw,2.1rem)] font-bold tracking-[-0.02em] text-ink">Add from a link</h1>
        <p className="mt-2 max-w-lg leading-relaxed text-body">Paste a link from Amazon, Shein, AliExpress, Alibaba or eBay. We fill in the name and description, then you set your price and add your photo.</p>
      </div>
      <form
        onSubmit={(e) => {
          e.preventDefault();
          read();
        }}
        noValidate
        className="space-y-4 rounded-[1.5rem] border border-line bg-paper p-5 xs:p-6"
      >
        <Field id="link" label="Product link" error={error}>
          <input {...inputProps("link", error)} type="url" inputMode="url" autoFocus={!initial} maxLength={1000} value={url} onChange={(e) => setUrl(e.target.value)} placeholder="https://www.amazon.co.uk/dp/…" />
        </Field>
        <button type="submit" disabled={pending || !url.trim()} className="inline-flex h-12 items-center gap-2 rounded-full bg-brand px-6 font-semibold text-white hover:bg-brand-700 disabled:opacity-50">
          {pending ? <Loader2 className="size-5 animate-spin" aria-hidden /> : <Link2 className="size-5" aria-hidden />}
          {pending ? "Reading the page…" : "Read this gift"}
        </button>
        <p className="text-xs leading-relaxed text-muted">Amazon and Shein sometimes block this. If they do, the form still opens with the link saved and you type the name.</p>
      </form>
    </div>
  );
}
