"use client";

export default function RetryButton() {
  return (
    <button type="button" onClick={() => window.location.reload()} className="mt-8 inline-flex h-12 items-center rounded-full bg-brand px-6 font-semibold text-white hover:bg-brand-700">
      Try again
    </button>
  );
}
