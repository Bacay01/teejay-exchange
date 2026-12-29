"use client";

import { useState } from "react";
import { Eye, EyeOff } from "lucide-react";
import { inputProps } from "../find/Field";

// Password box with an eye button to show or hide what's typed.
export default function PasswordInput({ id, error, hint, value, onChange, autoComplete = "current-password" }) {
  const [shown, setShown] = useState(false);
  const base = inputProps(id, error, hint);
  return (
    <div className="relative">
      <input {...base} type={shown ? "text" : "password"} autoComplete={autoComplete} autoCapitalize="none" autoCorrect="off" spellCheck={false} value={value} onChange={onChange} className={`${base.className} pr-14`} />
      <button
        type="button"
        onClick={() => setShown((s) => !s)}
        aria-label={shown ? "Hide password" : "Show password"}
        aria-pressed={shown}
        aria-controls={id}
        className="absolute top-1/2 right-2 mt-1 grid size-10 -translate-y-1/2 place-items-center rounded-full text-muted hover:bg-brand-50 hover:text-brand"
      >
        {shown ? <EyeOff className="size-5" aria-hidden /> : <Eye className="size-5" aria-hidden />}
      </button>
    </div>
  );
}
