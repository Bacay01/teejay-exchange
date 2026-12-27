"use client";

import { ChevronDown } from "lucide-react";
import { Field, inputProps } from "./find/Field";
import { COUNTRIES, POPULAR_COUNTRIES } from "@/lib/find-options";

// Street, additional address, state, city, country — in that order.
export default function AddressFields({ value, set, errors, countryLabel = "Country" }) {
  const fp = (id, optional) => inputProps(id, errors[id], optional);
  return (
    <>
      <Field id="street" label="Street address" hint="House number and street name." error={errors.street}>
        <input {...fp("street", true)} autoComplete="address-line1" maxLength={120} value={value.street} onChange={(e) => set("street", e.target.value)} placeholder="e.g. 12 Baker Street" />
      </Field>
      <Field id="address2" label="Additional address" optional hint="Flat, building, estate or a landmark." error={errors.address2}>
        <input {...fp("address2", true)} autoComplete="address-line2" maxLength={120} value={value.address2} onChange={(e) => set("address2", e.target.value)} placeholder="e.g. Flat 3, opposite the church" />
      </Field>
      <div className="grid gap-6 sm:grid-cols-2">
        <Field id="state" label="State / region" error={errors.state}>
          <input {...fp("state")} autoComplete="address-level1" maxLength={80} value={value.state} onChange={(e) => set("state", e.target.value)} placeholder="e.g. Lagos or Texas" />
        </Field>
        <Field id="city" label="City or town" error={errors.city}>
          <input {...fp("city")} autoComplete="address-level2" maxLength={80} value={value.city} onChange={(e) => set("city", e.target.value)} placeholder="e.g. Ikeja or Houston" />
        </Field>
      </div>
      <Field id="country" label={countryLabel} error={errors.country}>
        <div className="relative">
          <select {...fp("country")} value={value.country} onChange={(e) => set("country", e.target.value)} className={`${fp("country").className} appearance-none pr-12`}>
            <option value="" disabled>Choose a country</option>
            <optgroup label="Popular">{POPULAR_COUNTRIES.map((c) => <option key={`p-${c}`} value={c}>{c}</option>)}</optgroup>
            <optgroup label="All countries">{COUNTRIES.map((c) => <option key={c} value={c}>{c}</option>)}</optgroup>
          </select>
          <ChevronDown className="pointer-events-none absolute top-1/2 right-4 size-5 -translate-y-1/2 text-muted" aria-hidden />
        </div>
      </Field>
    </>
  );
}
