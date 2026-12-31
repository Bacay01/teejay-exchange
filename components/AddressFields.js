"use client";

import { useEffect, useId, useRef, useState } from "react";
import { ChevronDown, Loader2, MapPin } from "lucide-react";
import { Field, inputProps } from "./find/Field";
import { COUNTRIES, POPULAR_COUNTRIES } from "@/lib/find-options";
import { addressFormat, cleanPostcode } from "@/lib/address-formats";

// Country comes first; the rest of the form changes to match it (names, state list, postcode),
// and the street box suggests real addresses as you type.
export default function AddressFields({ value, set, setMany, errors, countryLabel = "Country" }) {
  const fp = (id, optional) => inputProps(id, errors[id], optional);
  const fmt = addressFormat(value.country);
  const patch = setMany || ((p) => Object.entries(p).forEach(([k, v]) => set(k, v)));

  const changeCountry = (country) => {
    const next = addressFormat(country);
    // a state from another country is never right; keep it only if it's in the new country's list
    const keepState = !!next.region?.options?.includes(value.state);
    if (country === value.country) return;
    // city, state and postcode belong to the old country, so they're cleared
    patch({ country, city: value.country ? "" : value.city, state: keepState ? value.state : "", postcode: "" });
  };

  const select = (id, children) => (
    <div className="relative">
      <select {...fp(id)} className={`${fp(id).className} appearance-none pr-12`} value={value[id] || ""} onChange={(e) => (id === "country" ? changeCountry(e.target.value) : set(id, e.target.value))}>
        {children}
      </select>
      <ChevronDown className="pointer-events-none absolute top-1/2 right-4 size-5 -translate-y-1/2 text-muted" aria-hidden />
    </div>
  );

  const city = (
    <Field key="city" id="city" label={fmt.city.label} error={errors.city}>
      <input {...fp("city")} autoComplete="address-level2" maxLength={80} value={value.city} onChange={(e) => set("city", e.target.value)} placeholder={fmt.city.placeholder || ""} />
    </Field>
  );

  const region = fmt.region && (
    <Field key="state" id="state" label={fmt.region.label} optional={!fmt.region.required} error={errors.state}>
      {fmt.region.options ? (
        select(
          "state",
          <>
            <option value="" disabled>Choose…</option>
            {fmt.region.options.map((o) => <option key={o} value={o}>{o}</option>)}
          </>
        )
      ) : (
        <input {...fp("state", !fmt.region.required)} autoComplete="address-level1" maxLength={80} value={value.state} onChange={(e) => set("state", e.target.value)} placeholder={fmt.region.placeholder || ""} />
      )}
    </Field>
  );

  const postcode = fmt.postcode && (
    <Field key="postcode" id="postcode" label={fmt.postcode.label} optional={!fmt.postcode.required} error={errors.postcode}>
      <input
        {...fp("postcode", !fmt.postcode.required)}
        autoComplete="postal-code"
        maxLength={12}
        autoCapitalize={fmt.postcode.upper ? "characters" : "off"}
        inputMode={/^\d+$/.test(fmt.postcode.example) ? "numeric" : "text"}
        value={value.postcode || ""}
        onChange={(e) => set("postcode", e.target.value)}
        onBlur={(e) => set("postcode", cleanPostcode(value.country, e.target.value))}
        placeholder={fmt.postcode.example ? `e.g. ${fmt.postcode.example}` : ""}
      />
    </Field>
  );

  // Countries like Germany write the postcode before the city
  const row = fmt.postcode?.before ? [postcode, city] : [city, region];
  const extra = fmt.postcode?.before ? region : postcode;

  return (
    <>
      <Field id="country" label={countryLabel} error={errors.country}>
        {select(
          "country",
          <>
            <option value="" disabled>Choose a country</option>
            <optgroup label="Popular">{POPULAR_COUNTRIES.map((c) => <option key={`p-${c}`} value={c}>{c}</option>)}</optgroup>
            <optgroup label="All countries">{COUNTRIES.map((c) => <option key={c} value={c}>{c}</option>)}</optgroup>
          </>
        )}
      </Field>

      <StreetField value={value} set={set} patch={patch} errors={errors} fmt={fmt} />

      <Field id="address2" label="Additional address" hint={fmt.address2 + ", if there is one."} error={errors.address2}>
        <input {...fp("address2", true)} autoComplete="address-line2" maxLength={120} value={value.address2} onChange={(e) => set("address2", e.target.value)} />
      </Field>

      <div className="grid gap-6 sm:grid-cols-2">{row.filter(Boolean)}</div>
      {extra && <div className="grid gap-6 sm:grid-cols-2">{extra}</div>}
    </>
  );
}

// Street box with address suggestions (a combobox: arrow keys, Enter to pick, Esc to close).
function StreetField({ value, set, patch, errors, fmt }) {
  const listId = useId();
  const [items, setItems] = useState([]);
  const [open, setOpen] = useState(false);
  const [active, setActive] = useState(-1);
  const [loading, setLoading] = useState(false);
  const [off, setOff] = useState(false); // suggestions not set up on the server
  const typed = useRef(false); // only search after the customer types, not after picking
  const boxRef = useRef(null);

  const q = value.street.trim();
  const canSearch = !off && !!value.country && q.length >= 3;

  useEffect(() => {
    if (!typed.current || !canSearch) return;
    const ctl = new AbortController();
    const t = setTimeout(async () => {
      setLoading(true);
      try {
        const res = await fetch(`/api/address?${new URLSearchParams({ q, country: value.country })}`, { signal: ctl.signal });
        const out = await res.json();
        if (out.available === false) setOff(true);
        setItems(out.results || []);
        setActive(-1);
        setOpen((out.results || []).length > 0);
      } catch {
        /* typing again cancels the last search */
      } finally {
        setLoading(false);
      }
    }, 300);
    return () => {
      clearTimeout(t);
      ctl.abort();
    };
  }, [q, value.country, canSearch]);

  useEffect(() => {
    const close = (e) => !boxRef.current?.contains(e.target) && setOpen(false);
    document.addEventListener("pointerdown", close);
    return () => document.removeEventListener("pointerdown", close);
  }, []);

  const pick = (r) => {
    typed.current = false;
    setOpen(false);
    setItems([]);
    patch({ street: r.street, ...(r.city ? { city: r.city } : {}), ...(r.state ? { state: r.state } : {}), ...(r.postcode ? { postcode: r.postcode } : {}) });
  };

  const onKey = (e) => {
    if (!open || !items.length) return;
    if (e.key === "ArrowDown") { e.preventDefault(); setActive((i) => (i + 1) % items.length); }
    else if (e.key === "ArrowUp") { e.preventDefault(); setActive((i) => (i <= 0 ? items.length - 1 : i - 1)); }
    else if (e.key === "Enter" && active >= 0) { e.preventDefault(); pick(items[active]); }
    else if (e.key === "Escape") setOpen(false);
  };

  const p = inputProps("street", errors.street);
  const hint = value.country ? (off ? "House number and street name." : "Start typing and pick your address, or type it in full.") : "Choose the country first.";

  return (
    <Field id="street" label="Street address" hint={hint} error={errors.street}>
      <div ref={boxRef} className="relative">
        <input
          {...p}
          role="combobox"
          aria-expanded={open}
          aria-controls={listId}
          aria-autocomplete="list"
          aria-activedescendant={open && active >= 0 ? `${listId}-${active}` : undefined}
          autoComplete="address-line1"
          maxLength={120}
          value={value.street}
          onChange={(e) => {
            typed.current = true;
            set("street", e.target.value);
          }}
          onKeyDown={onKey}
          onFocus={() => items.length && setOpen(true)}
          placeholder={value.country ? fmt.street : ""}
          className={`${p.className} pr-11`}
        />
        {loading && <Loader2 className="absolute top-1/2 right-4 mt-1 size-4 -translate-y-1/2 animate-spin text-muted" aria-hidden />}
        {open && (
          <div className="absolute inset-x-0 top-full z-30 mt-2 overflow-hidden rounded-2xl border border-line bg-paper shadow-xl shadow-ink/10">
            <ul id={listId} role="listbox" aria-label="Suggested addresses" className="max-h-72 overflow-y-auto py-1.5">
              {items.map((r, i) => (
                <li
                  key={r.label}
                  id={`${listId}-${i}`}
                  role="option"
                  aria-selected={i === active}
                  onPointerDown={(e) => e.preventDefault()}
                  onClick={() => pick(r)}
                  onPointerEnter={() => setActive(i)}
                  className={`flex cursor-pointer items-start gap-3 px-4 py-2.5 text-[15px] ${i === active ? "bg-brand-50" : ""}`}
                >
                  <MapPin className="mt-0.5 size-4 shrink-0 text-brand" aria-hidden />
                  <span className="min-w-0">
                    <span className="block truncate font-medium text-ink">{r.street}</span>
                    <span className="block truncate text-sm text-muted">{[r.city, r.state, r.postcode].filter(Boolean).join(", ")}</span>
                  </span>
                </li>
              ))}
            </ul>
            <p className="border-t border-line px-4 py-1.5 text-right text-[11px] text-muted">Address suggestions by Geoapify</p>
          </div>
        )}
      </div>
    </Field>
  );
}
