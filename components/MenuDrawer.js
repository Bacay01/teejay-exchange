"use client";

import Link from "next/link";
import { useEffect, useRef, useState } from "react";
import { AnimatePresence, motion } from "motion/react";
import { ArrowRight, ChevronDown, ChevronRight, MessageCircle, UserRound, X } from "lucide-react";
import TJMark from "./brand/TJMark";
import { OCCASIONS, SECTIONS, waLink } from "@/lib/site";
import { CATEGORIES } from "@/lib/catalog";
import { useUser } from "@/lib/session";

const LINK =
  "flex min-h-12 items-center rounded-xl px-3 text-base font-semibold text-ink transition-colors hover:bg-brand-50 hover:text-brand";

function Group({ title, children }) {
  return (
    <div className="mt-3 border-t border-line pt-3 first-of-type:mt-1">
      <p className="px-3 pb-1 text-[11px] font-bold tracking-[0.16em] text-gift uppercase">{title}</p>
      {children}
    </div>
  );
}
const Item = ({ href, onClose, children }) => (
  <Link href={href} onClick={onClose} className={LINK}>{children}</Link>
);

export default function MenuDrawer({ open, onClose }) {
  const panelRef = useRef(null);
  const [giftsOpen, setGiftsOpen] = useState(false);
  const [catsOpen, setCatsOpen] = useState(false);
  const user = useUser();

  // Escape closes, focus stays inside, the page behind can't scroll
  useEffect(() => {
    if (!open) return;
    const prev = document.activeElement;
    const html = document.documentElement;
    html.style.overflow = "hidden";
    const panel = panelRef.current;
    panel?.querySelector("button, a")?.focus();

    const onKey = (e) => {
      if (e.key === "Escape") return onClose();
      if (e.key !== "Tab" || !panel) return;
      const items = panel.querySelectorAll("a[href], button:not([disabled])");
      const first = items[0];
      const last = items[items.length - 1];
      if (e.shiftKey && document.activeElement === first) {
        e.preventDefault();
        last.focus();
      } else if (!e.shiftKey && document.activeElement === last) {
        e.preventDefault();
        first.focus();
      }
    };
    document.addEventListener("keydown", onKey);
    return () => {
      document.removeEventListener("keydown", onKey);
      html.style.overflow = "";
      prev?.focus?.();
    };
  }, [open, onClose]);

  return (
    <AnimatePresence>
      {open && (
        <div className="fixed inset-0 z-50 lg:hidden">
          <motion.div
            className="absolute inset-0 bg-ink/40"
            onClick={onClose}
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.25 }}
          />
          <motion.aside
            ref={panelRef}
            id="site-menu"
            role="dialog"
            aria-modal="true"
            aria-label="Menu"
            className="absolute inset-y-0 left-0 flex w-[min(22rem,88vw)] flex-col bg-paper pt-[env(safe-area-inset-top)] pb-[env(safe-area-inset-bottom)] shadow-2xl"
            initial={{ x: "-100%" }}
            animate={{ x: 0 }}
            exit={{ x: "-100%" }}
            transition={{ type: "tween", duration: 0.32, ease: [0.22, 1, 0.36, 1] }}
          >
            <div className="flex h-16 items-center justify-between px-4">
              <TJMark className="h-8 w-auto text-brand" />
              <button
                type="button"
                onClick={onClose}
                aria-label="Close menu"
                className="grid size-11 place-items-center rounded-full text-ink hover:bg-brand-50"
              >
                <X className="size-6" aria-hidden />
              </button>
            </div>

            <nav aria-label="Menu" className="flex-1 overflow-y-auto overscroll-contain px-2 pb-4">
              {/* account card */}
              <Link href={user ? "/account" : "/login"} onClick={onClose} className="mx-1 mb-2 flex items-center gap-3 rounded-2xl bg-brand-50/70 px-3 py-3 transition-colors hover:bg-brand-50">
                <span className="grid size-10 shrink-0 place-items-center rounded-full bg-paper font-display font-bold text-brand ring-1 ring-brand/15">
                  {user ? user.name?.[0]?.toUpperCase() : <UserRound className="size-5" aria-hidden />}
                </span>
                <span className="min-w-0 flex-1">
                  <span className="block truncate font-semibold text-ink">{user ? user.name : "Sign in / Create account"}</span>
                  <span className="block truncate text-xs font-medium text-muted">{user ? "My requests and orders" : "Track gifts and get your welcome gift"}</span>
                </span>
                <ChevronRight className="size-4 shrink-0 text-muted" aria-hidden />
              </Link>

              <Group title="Shop">
                <Item href="/gifts" onClose={onClose}>All gifts</Item>
                {SECTIONS.map((s) => <Item key={s.slug} href={`/gifts?section=${s.slug}`} onClose={onClose}>{s.label}</Item>)}
                <Item href="/gifts?sameday=1" onClose={onClose}>
                  Same-day delivery
                  <span className="ml-auto rounded-full bg-gift px-2 py-0.5 text-[10px] font-bold tracking-wider text-white uppercase">Today</span>
                </Item>
                <Item href="/gifts?personal=1" onClose={onClose}>Personalised gifts</Item>
                <Item href="/gifts?express=1" onClose={onClose}>
                  Fast delivery
                  <span className="ml-auto rounded-full bg-ink px-2 py-0.5 text-[10px] font-bold tracking-wider text-white uppercase">USA</span>
                </Item>
                <button type="button" onClick={() => setCatsOpen((v) => !v)} aria-expanded={catsOpen} aria-controls="menu-categories" className={`${LINK} w-full justify-between`}>
                  By category
                  <ChevronDown className={`size-5 text-muted transition-transform duration-300 ${catsOpen ? "rotate-180" : ""}`} aria-hidden />
                </button>
                <div id="menu-categories" className={`grid transition-[grid-template-rows] duration-300 ease-out ${catsOpen ? "grid-rows-[1fr]" : "grid-rows-[0fr]"}`}>
                  <div className="overflow-hidden">
                    <ul className="grid grid-cols-2 gap-x-1 px-1 pb-2">
                      {CATEGORIES.map((c) => (
                        <li key={c.slug}>
                          <Link href={`/gifts?category=${c.slug}`} onClick={onClose} tabIndex={catsOpen ? 0 : -1} className="flex min-h-11 items-center rounded-lg px-2 text-[15px] text-body hover:bg-brand-50 hover:text-brand">
                            {c.short}
                          </Link>
                        </li>
                      ))}
                    </ul>
                  </div>
                </div>
                <button type="button" onClick={() => setGiftsOpen((v) => !v)} aria-expanded={giftsOpen} aria-controls="menu-occasions" className={`${LINK} w-full justify-between`}>
                  By occasion
                  <ChevronDown className={`size-5 text-muted transition-transform duration-300 ${giftsOpen ? "rotate-180" : ""}`} aria-hidden />
                </button>
                <div id="menu-occasions" className={`grid transition-[grid-template-rows] duration-300 ease-out ${giftsOpen ? "grid-rows-[1fr]" : "grid-rows-[0fr]"}`}>
                  <div className="overflow-hidden">
                    <ul className="grid grid-cols-2 gap-x-1 px-1 pb-2">
                      {OCCASIONS.map((o) => (
                        <li key={o.slug}>
                          <Link href={`/gifts?occasion=${o.slug}`} onClick={onClose} tabIndex={giftsOpen ? 0 : -1} className="flex min-h-11 items-center rounded-lg px-2 text-[15px] text-body hover:bg-brand-50 hover:text-brand">
                            {o.label}
                          </Link>
                        </li>
                      ))}
                    </ul>
                  </div>
                </div>
                <Item href="/saved" onClose={onClose}>Saved gifts</Item>
              </Group>

              <Group title="Personal shopper">
                <Item href="/find" onClose={onClose}>
                  Find me a gift
                  <span className="ml-auto rounded-full bg-gift px-2 py-0.5 text-[10px] font-bold tracking-wider text-white uppercase">Free</span>
                </Item>
                <Item href="/how-it-works" onClose={onClose}>How it works</Item>
                <Item href="/track" onClose={onClose}>Track a gift</Item>
              </Group>

              <Group title="Help">
                <Item href="/contact" onClose={onClose}>Contact us</Item>
              </Group>
            </nav>

            <div className="space-y-2 border-t border-line p-4">
              <button
                type="button"
                onClick={() => {
                  onClose();
                  setTimeout(() => window.dispatchEvent(new Event("tj-open-help")), 320);
                }}
                className="flex h-13 w-full items-center justify-between gap-2 rounded-full bg-brand pr-2 pl-5 font-semibold whitespace-nowrap text-white transition-colors hover:bg-brand-700"
              >
                <span className="truncate"><span className="hidden min-[340px]:inline">Ask the </span>Gift Concierge</span>
                <span className="grid size-9 place-items-center rounded-full bg-white/15"><ArrowRight className="size-4" aria-hidden /></span>
              </button>
              <a href={waLink()} target="_blank" rel="noopener noreferrer" className="flex min-h-10 items-center justify-center gap-1.5 text-sm font-semibold text-body underline-offset-4 hover:text-brand hover:underline">
                <MessageCircle className="size-4" aria-hidden /> Or message us on WhatsApp
              </a>
            </div>
          </motion.aside>
        </div>
      )}
    </AnimatePresence>
  );
}
