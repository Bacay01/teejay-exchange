// Pill-shaped choices built on real radio buttons, so keyboards and screen readers work.
export default function Choice({ name, legend, hint, options, value, onChange, error, columns = "" }) {
  const errId = `${name}-error`;
  return (
    <fieldset aria-describedby={error ? errId : undefined} aria-invalid={error ? true : undefined}>
      <legend className="text-[15px] font-semibold text-ink">{legend}</legend>
      {hint && <p className="mt-1 text-sm text-muted">{hint}</p>}
      <div className={`mt-3 flex flex-wrap gap-2 ${columns}`}>
        {options.map((opt) => {
          const id = `${name}-${opt}`.replace(/[^a-z0-9-]/gi, "_");
          return (
            <div key={opt}>
              <input
                type="radio"
                id={id}
                name={name}
                value={opt}
                checked={value === opt}
                onChange={() => onChange(opt)}
                className="peer sr-only"
              />
              <label
                htmlFor={id}
                className="flex min-h-11 cursor-pointer items-center rounded-full border border-line bg-paper px-4 text-[15px] font-medium text-body transition-all select-none hover:border-brand/40 active:scale-[0.97] peer-checked:border-brand peer-checked:bg-brand peer-checked:text-white peer-focus-visible:outline-2 peer-focus-visible:outline-offset-2 peer-focus-visible:outline-brand"
              >
                {opt}
              </label>
            </div>
          );
        })}
      </div>
      {error && (
        <p id={errId} className="mt-2 text-sm font-medium text-error">
          {error}
        </p>
      )}
    </fieldset>
  );
}
