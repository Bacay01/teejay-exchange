"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { Menu, MessageCircle, ShoppingBag } from "lucide-react";
import Logo from "./brand/Logo";
import MenuDrawer from "./MenuDrawer";
import { useHydrated, useUser } from "@/lib/session";
import { useCart } from "@/lib/cart";
import { NAV, waLink } from "@/lib/site";

export default function Header() {
  const [open, setOpen] = useState(false);
  const [scrolled, setScrolled] = useState(false);
  const user = useUser();
  const hydrated = useHydrated();
  const cartCount = useCart().reduce((s, x) => s + x.qty, 0);

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 8);
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  return (
    <>
      <header
        className={`sticky top-0 z-40 bg-paper/90 pt-[env(safe-area-inset-top)] backdrop-blur-md transition-shadow duration-300 ${
          scrolled ? "shadow-[0_1px_0_var(--color-line)]" : ""
        }`}
      >
        <div className="wrap flex h-16 items-center justify-between gap-3 lg:h-[4.5rem]">
          <Logo />

          <nav aria-label="Main" className="hidden items-center gap-1 lg:flex">
            {NAV.map((item) => (
              <Link
                key={item.href}
                href={item.href}
                className="rounded-full px-4 py-2 text-[15px] font-medium text-body transition-colors hover:bg-brand-50 hover:text-brand"
              >
                {item.label}
              </Link>
            ))}
          </nav>

          <div className="flex shrink-0 items-center gap-2">
            <a
              href={waLink()}
              target="_blank"
              rel="noopener noreferrer"
              className="hidden items-center gap-2 rounded-full px-3 py-2 text-[15px] font-medium text-body transition-colors hover:text-brand md:flex"
            >
              <MessageCircle className="size-[18px]" aria-hidden />
              Chat with us
            </a>
            <Link href="/cart" aria-label={`Cart${cartCount ? `, ${cartCount} item${cartCount > 1 ? "s" : ""}` : ""}`} className="relative grid size-11 place-items-center rounded-full text-ink transition-colors hover:bg-brand-50">
              <ShoppingBag className="size-[22px]" aria-hidden />
              {hydrated && cartCount > 0 && (
                <span className="absolute top-1 right-0.5 grid h-5 min-w-5 place-items-center rounded-full bg-gift px-1 text-[11px] font-bold text-white">{cartCount}</span>
              )}
            </Link>
            {hydrated &&
              (user ? (
                <Link
                  href="/account"
                  aria-label="My account"
                  className="grid size-10 place-items-center rounded-full bg-brand-50 font-display text-sm font-bold text-brand transition-colors hover:bg-brand hover:text-white"
                >
                  {(user.name || "Me").trim()[0].toUpperCase()}
                </Link>
              ) : (
                <Link
                  href="/login"
                  className="hidden rounded-full px-3 py-2 text-[15px] font-medium text-body transition-colors hover:text-brand md:block"
                >
                  Sign in
                </Link>
              ))}
            <Link
              href="/find"
              className="hidden h-11 items-center rounded-full bg-gift px-5 text-[15px] font-semibold text-white transition-colors hover:bg-gift-700 sm:flex"
            >
              Find me a gift
            </Link>
            <button
              type="button"
              onClick={() => setOpen(true)}
              aria-label="Open menu"
              aria-expanded={open}
              aria-controls="site-menu"
              className="grid size-11 place-items-center rounded-full text-ink transition-colors hover:bg-brand-50 lg:hidden"
            >
              <Menu className="size-6" aria-hidden />
            </button>
          </div>
        </div>
      </header>
      <MenuDrawer open={open} onClose={() => setOpen(false)} />
    </>
  );
}
