"use client";

import { useRef, useState } from "react";
import { Loader2, SendHorizontal } from "lucide-react";

// Enter sends, Shift+Enter adds a new line. Tells the other side you're typing (at most every 2s).
export default function Composer({ onSend, onTyping, placeholder = "Write a message", draft, setDraft }) {
  const [own, setOwn] = useState("");
  const value = draft ?? own;
  const setValue = setDraft ?? setOwn;
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const last = useRef(0);
  const box = useRef(null);

  const send = async () => {
    const text = value.trim();
    if (!text || busy) return;
    setBusy(true);
    setError("");
    const err = await onSend(text);
    setBusy(false);
    if (err) return setError(err);
    setValue("");
    box.current?.focus();
  };

  return (
    <div className="border-t border-line bg-paper p-3">
      {error && <p className="mb-2 px-1 text-sm font-medium text-error">{error}</p>}
      <div className="flex items-end gap-2">
        <label className="min-w-0 flex-1">
          <span className="sr-only">Message</span>
          <textarea
            ref={box}
            rows={1}
            maxLength={1000}
            value={value}
            onChange={(e) => {
              setValue(e.target.value);
              if (Date.now() - last.current > 2000) {
                last.current = Date.now();
                onTyping?.();
              }
            }}
            onKeyDown={(e) => {
              if (e.key === "Enter" && !e.shiftKey) {
                e.preventDefault();
                send();
              }
            }}
            placeholder={placeholder}
            className="field-sizing-content max-h-36 min-h-12 w-full resize-none rounded-[1.25rem] border border-line bg-brand-50/40 px-4 py-3 text-[15px] leading-snug text-ink focus:border-brand focus:ring-4 focus:ring-brand/10 focus:outline-none focus-visible:outline-none"
          />
        </label>
        <button type="button" onClick={send} disabled={!value.trim() || busy} aria-label="Send" className="grid size-12 shrink-0 place-items-center rounded-full bg-brand text-white transition-colors hover:bg-brand-700 disabled:opacity-40">
          {busy ? <Loader2 className="size-5 animate-spin" aria-hidden /> : <SendHorizontal className="size-5" aria-hidden />}
        </button>
      </div>
    </div>
  );
}
