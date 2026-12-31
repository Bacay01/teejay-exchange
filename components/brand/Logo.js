import Link from "next/link";
import TJMark from "./TJMark";
import Wordmark from "./Wordmark";

export default function Logo({ onClick }) {
  return (
    <Link
      href="/"
      onClick={onClick}
      className="group flex min-w-0 items-center gap-2.5 rounded-md outline-offset-4"
      aria-label="TeejayGifts, home"
    >
      <TJMark data-hmark className="h-8 w-auto shrink-0 text-brand" />
      <span className="flex min-w-0 flex-col leading-none">
        <Wordmark className="text-[19px] xs:text-[21px]" />
      </span>
    </Link>
  );
}
