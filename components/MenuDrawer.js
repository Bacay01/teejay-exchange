"use client";

import Link from "next/link";
import { useEffect, useRef, useState } from "react";
import { AnimatePresence, motion } from "motion/react";
import { ChevronDown, MessageCircle, X } from "lucide-react";
import TJMark from "./brand/TJMark";
import { OCCASIONS, RECIPIENTS, waLink } from "@/lib/site";
import { useUser } from "@/lib/session";

const LINK =
  "flex min-h-12 items-center rounded-xl px-3 text-[17px] font-semibold text-ink transition-colors hover:bg-brand-50 hover:text-brand";

export default function MenuDrawer({ open, onClose }) {
  const panelRef = useRef(null);
  const [giftsOpen, setGiftsOpen] = useState(false);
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

            <nav aria-label="Menu" className="flex-1 overflow-y-auto overscroll-contain px-2 py-2">
              <Link href="/" onClick={onClose} className={LINK}>Home</Link>

              <button
                type="button"
                onClick={() => setGiftsOpen((v) => !v)}
                aria-expanded={giftsOpen}
                aria-controls="menu-gifts"
                className={`${LINK} w-full justify-between`}
              >
                Gifts
                <ChevronDown
                  className={`size-5 text-muted transition-transform duration-300 ${giftsOpen ? "rotate-180" : ""}`}
                  aria-hidden
                />
              </button>
              <div
                id="menu-gifts"
                className={`grid transition-[grid-template-rows] duration-300 ease-out ${
                  giftsOpen ? "grid-rows-[1fr]" : "grid-rows-[0fr]"
                }`}
              >
                <div className="overflow-hidden">
                  <p className="px-3 pt-2 pb-1 text-xs font-semibold tracking-wider text-muted uppercase">By occasion</p>
                  <ul className="grid grid-cols-2 gap-x-1 px-1">
                    {OCCASIONS.map((o) => (
                      <li key={o.slug}>
                        <Link
                          href={`/gifts?occasion=${o.slug}`}
                          onClick={onClose}
                          tabIndex={giftsOpen ? 0 : -1}
                          className="flex min-h-11 items-center rounded-lg px-2 text-[15px] text-body hover:bg-brand-50 hover:text-brand"
                        >
                          {o.label}
                        </Link>
                      </li>
                    ))}
                  </ul>
                  <p className="px-3 pt-3 pb-1 text-xs font-semibold tracking-wider text-muted uppercase">By person</p>
                  <ul className="grid grid-cols-2 gap-x-1 px-1 pb-2">
                    {RECIPIENTS.map((r) => (
                      <li key={r.slug}>
                        <Link
                          href={`/gifts?for=${r.slug}`}
                          onClick={onClose}
                          tabIndex={giftsOpen ? 0 : -1}
                          className="flex min-h-11 items-center rounded-lg px-2 text-[15px] text-body hover:bg-brand-50 hover:text-brand"
                        >
                          {r.label}
                        </Link>
                      </li>
                    ))}
                  </ul>
                </div>
              </div>

              <Link href="/gifts" onClick={onClose} className={LINK}>Shop all gifts</Link>
              <Link href="/saved" onClick={onClose} className={LINK}>Saved gifts</Link>
              <Link href="/find" onClick={onClose} className={LINK}>
                Find me a gift
                <span className="ml-2 size-2 rounded-full bg-gift" aria-hidden />
              </Link>
              <Link href="/how-it-works" onClick={onClose} className={LINK}>How it works</Link>
              <Link href="/track" onClick={onClose} className={LINK}>Track a gift</Link>
              <Link href="/contact" onClick={onClose} className={LINK}>Contact</Link>
            </nav>

            <div className="space-y-3 border-t border-line p-4">
              {user ? (
                <Link href="/account" onClick={onClose} className="flex h-12 items-center justify-center rounded-full border border-line font-semibold text-ink hover:border-brand hover:text-brand">
                  My account
                </Link>
              ) : (
                <div className="grid grid-cols-2 gap-2">
                  <Link href="/login" onClick={onClose} className="flex h-12 items-center justify-center rounded-full border border-line font-semibold text-ink hover:border-brand hover:text-brand">
                    Sign in
                  </Link>
                  <Link href="/signup" onClick={onClose} className="flex h-12 items-center justify-center rounded-full bg-gift-50 font-semibold text-gift hover:bg-gift hover:text-white">
                    Sign up
                  </Link>
                </div>
              )}
              <a
                href={waLink()}
                target="_blank"
                rel="noopener noreferrer"
                className="flex h-12 items-center justify-center gap-2 rounded-full bg-brand font-semibold text-white transition-colors hover:bg-brand-700"
              >
                <MessageCircle className="size-5" aria-hidden />
                Chat on WhatsApp
              </a>
            </div>
          </motion.aside>
        </div>
      )}
    </AnimatePresence>
  );
}
