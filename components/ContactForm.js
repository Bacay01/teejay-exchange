"use client";

import { useState, useTransition } from "react";
import { Loader2, MessageCircle } from "lucide-react";
import { Field, inputProps, textareaProps } from "./find/Field";
import { checkContact } from "@/app/(site)/contact/actions";
import { waLink } from "@/lib/site";

export default function ContactForm() {
  const [name, setName] = useState("");
  const [message, setMessage] = useState("");
  const [errors, setErrors] = useState({});
  const [pending, start] = useTransition();

  const submit = (e) => {
    e.preventDefault();
    // open the tab now, while the tap still counts, so phones don't block it as a popup
    const tab = window.open("about:blank", "_blank");
    if (tab) tab.opener = null;
    start(async () => {
      try {
        const res = await checkContact({ name, message });
        if (!res.ok) {
          tab?.close();
          return setErrors(res.errors);
        }
        const url = waLink(`Hi TeeJay Exchange, this is ${res.name}.\n\n${res.message}`);
        if (tab) tab.location.href = url;
        else window.location.href = url;
      } catch {
        tab?.close();
        setErrors({ form: "Couldn't send. Check your connection." });
      }
    });
  };

  return (
    <form onSubmit={submit} noValidate className="space-y-5">
      <Field id="name" label="Your name" error={errors.name}>
        <input {...inputProps("name", errors.name)} autoComplete="name" maxLength={60} value={name} onChange={(e) => setName(e.target.value)} />
      </Field>
      <Field id="message" label="Message" error={errors.message}>
        <textarea {...textareaProps("message", errors.message)} maxLength={800} value={message} onChange={(e) => setMessage(e.target.value)} placeholder="Ask anything about gifts, delivery or an order." />
      </Field>
      {errors.form && <p role="alert" className="rounded-2xl bg-gift-50 px-4 py-3 text-sm font-medium text-error">{errors.form}</p>}
      <button type="submit" disabled={pending} className="inline-flex h-13 w-full items-center justify-center gap-2 rounded-full bg-brand px-6 font-semibold text-white hover:bg-brand-700 disabled:opacity-60 sm:w-auto">
        {pending ? <Loader2 className="size-5 animate-spin" aria-hidden /> : <MessageCircle className="size-5" aria-hidden />}
        Send on WhatsApp
      </button>
    </form>
  );
}
