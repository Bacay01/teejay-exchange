"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { Suspense, useEffect, useState } from "react";
import { Menu, MessageCircle, ShoppingBag } from "lucide-react";
import Logo from "./brand/Logo";
import MenuDrawer from "./MenuDrawer";
import { CategoryLinks, CategoryLinksFallback } from "./shop/CategoryBar";
import { useHydrated, useUser } from "@/lib/session";
import { useCart } from "@/lib/cart";
import { NAV, waLink } from "@/lib/site";

const LINK = "rounded-full px-3.5 py-2 text-[15px] font-medium transition-colors xl:px-4";

function NavLinks() {
  const path = usePathname();
  return NAV.map((item) => {
    const on = path === item.href || (item.href !== "/" && path.startsWith(item.href + "/"));
    return (
      <Link key={item.href} href={item.href} aria-current={on ? "page" : undefined} className={`${LINK} ${on ? "bg-brand-50 text-brand" : "text-body hover:text-brand"}`}>
        {item.label}
      </Link>
    );
  });
}

// Floating pill nav bar over the page (same idea as the Agrova nav).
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
      <header className="pointer-events-none fixed inset-x-0 top-0 z-40 px-2.5 pt-[calc(env(safe-area-inset-top)+0.625rem)] xs:px-3 sm:px-6 sm:pt-[calc(env(safe-area-inset-top)+0.875rem)]">
        <div
          className={`pointer-events-auto mx-auto flex max-w-7xl items-center justify-between gap-2 rounded-full bg-paper/95 py-1.5 pr-1.5 pl-3.5 ring-1 ring-black/5 backdrop-blur-md transition-shadow duration-300 xs:pl-4 sm:py-2 sm:pr-2 sm:pl-5 3xl:max-w-[96rem] ${
            scrolled ? "shadow-xl shadow-brand/10" : "shadow-lg shadow-brand/5"
          }`}
        >
          <Logo />

          <nav aria-label="Main" className="hidden items-center gap-0.5 lg:flex">
            <Suspense fallback={NAV.map((item) => <Link key={item.href} href={item.href} className={`${LINK} text-body`}>{item.label}</Link>)}>
              <NavLinks />
            </Suspense>
          </nav>

          <div className="flex shrink-0 items-center gap-1.5 sm:gap-2">
            <a href={waLink()} target="_blank" rel="noopener noreferrer" className="hidden items-center gap-2 rounded-full px-3 py-2 text-[15px] font-medium text-body transition-colors hover:text-brand xl:flex">
              <MessageCircle className="size-[18px]" aria-hidden />
              Chat with us
            </a>
            <Link
              href="/cart"
              aria-label={`Cart${cartCount ? `, ${cartCount} item${cartCount > 1 ? "s" : ""}` : ""}`}
              className="relative flex h-10 shrink-0 items-center gap-1.5 rounded-full bg-brand px-3 text-sm font-semibold text-white transition-colors hover:bg-brand-700 sm:h-11 sm:px-3.5"
            >
              <ShoppingBag className="size-[18px]" aria-hidden />
              {hydrated && cartCount > 0 && <span className="grid h-5 min-w-5 place-items-center rounded-full bg-gift px-1 text-[11px] font-bold">{cartCount}</span>}
            </Link>
            {hydrated &&
              (user ? (
                <Link href="/account" aria-label="My account" className="hidden size-10 place-items-center rounded-full bg-brand-50 font-display text-sm font-bold text-brand transition-colors hover:bg-brand hover:text-white sm:grid sm:size-11">
                  {(user.name || "Me").trim()[0].toUpperCase()}
                </Link>
              ) : (
                <Link href="/login" className="hidden h-11 items-center rounded-full px-4 text-[15px] font-semibold text-brand ring-1 ring-brand/20 transition-colors hover:bg-brand-50 md:flex">
                  Sign in
                </Link>
              ))}
            <Link href="/find" className="hidden h-11 items-center rounded-full bg-gift px-5 text-[15px] font-semibold whitespace-nowrap text-white transition-colors hover:bg-gift-700 sm:flex">
              Find me a gift
            </Link>
            <button
              type="button"
              onClick={() => setOpen(true)}
              aria-label="Open menu"
              aria-expanded={open}
              aria-controls="site-menu"
              className="grid size-10 shrink-0 place-items-center rounded-full text-ink transition-colors hover:bg-brand-50 sm:size-11 lg:hidden"
            >
              <Menu className="size-6" aria-hidden />
            </button>
          </div>
        </div>
        {/* Kash-style category row on laptops */}
        <nav aria-label="Gift categories" className="pointer-events-auto mx-auto mt-2 hidden w-fit max-w-full lg:block">
          <div data-no-ptr className="no-scrollbar flex items-center overflow-x-auto rounded-full bg-paper/90 px-3 ring-1 ring-black/5 backdrop-blur-md">
            <Suspense fallback={<CategoryLinksFallback variant="bar" />}>
              <CategoryLinks variant="bar" />
            </Suspense>
          </div>
        </nav>
      </header>
      <MenuDrawer open={open} onClose={() => setOpen(false)} />
    </>
  );
}
