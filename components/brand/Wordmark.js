// The TeejayGifts name in its handwritten style: "Teejay" dark, "Gifts" in TeeJay blue.
export default function Wordmark({ className = "" }) {
  return (
    <span className={`font-script leading-[1.3] tracking-normal whitespace-nowrap ${className}`}>
      <span className="text-ink">Teejay</span>
      <span className="text-brand">Gifts</span>
    </span>
  );
}
