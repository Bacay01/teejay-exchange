import Link from "next/link";
import TJMark from "./TJMark";

export default function Logo({ onClick }) {
  return (
    <Link
      href="/"
      onClick={onClick}
      className="group flex min-w-0 items-center gap-2.5 rounded-md outline-offset-4"
      aria-label="TeeJay Exchange, home"
    >
      <TJMark data-hmark className="h-8 w-auto shrink-0 text-brand" />
      <span className="flex min-w-0 flex-col leading-none">
        <span className="truncate font-display text-[15px] font-bold tracking-[-0.01em] text-ink xs:text-base">
          TEEJAY EXCHANGE
        </span>
        <span className="mt-1 hidden truncate text-[11px] font-medium text-muted sm:block">
          Gifts delivered worldwide
        </span>
      </span>
    </Link>
  );
}
