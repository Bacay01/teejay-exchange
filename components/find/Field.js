const INPUT =
  "mt-2 block w-full rounded-2xl border bg-paper px-4 text-base text-ink placeholder:text-muted/70 transition-colors focus:border-brand focus:outline-none focus-visible:outline-none focus:ring-4 focus:ring-brand/10";

export function Field({ id, label, optional, hint, error, children }) {
  return (
    <div>
      <label htmlFor={id} className="flex items-baseline justify-between gap-3 text-[15px] font-semibold text-ink">
        {label}
        {optional && <span className="text-xs font-medium text-muted">Optional</span>}
      </label>
      {hint && (
        <p id={`${id}-hint`} className="mt-1 text-sm text-muted">
          {hint}
        </p>
      )}
      {children}
      {error && (
        <p id={`${id}-error`} className="mt-2 text-sm font-medium text-error">
          {error}
        </p>
      )}
    </div>
  );
}

export function inputProps(id, error, hint) {
  return {
    id,
    name: id,
    "aria-invalid": error ? true : undefined,
    "aria-describedby": [error && `${id}-error`, hint && `${id}-hint`].filter(Boolean).join(" ") || undefined,
    className: `${INPUT} h-13 ${error ? "border-error" : "border-line"}`,
  };
}

export function textareaProps(id, error, hint) {
  const p = inputProps(id, error, hint);
  return { ...p, className: p.className.replace("h-13", "min-h-28 py-3 leading-relaxed") };
}
