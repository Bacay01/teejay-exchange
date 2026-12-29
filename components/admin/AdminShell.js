"use client";

import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { Headset, Inbox, LayoutDashboard, LogOut, Menu, Package, Settings, Tags, Users } from "lucide-react";
import TJMark from "../brand/TJMark";
import { adminLogout } from "@/app/allwell-tj/login/actions";
import { useRequests } from "@/lib/local-requests";
import { unreadFor, useChats } from "@/lib/support-store";

export const ADMIN_NAV = [
  { href: "/allwell-tj", label: "Dashboard", icon: LayoutDashboard },
  { href: "/allwell-tj/requests", label: "Requests", icon: Inbox, badge: "new" },
  { href: "/allwell-tj/orders", label: "Orders", icon: Package },
  { href: "/allwell-tj/support", label: "Support", icon: Headset, badge: "chats" },
  { href: "/allwell-tj/gifts", label: "Gifts", icon: Tags },
  { href: "/allwell-tj/customers", label: "Customers", icon: Users },
  { href: "/allwell-tj/settings", label: "Settings", icon: Settings },
];

// Phones get five tabs; Gifts and Settings live under "More"
const MOBILE_NAV = [
  { ...ADMIN_NAV[0], label: "Home" },
  ADMIN_NAV[1],
  ADMIN_NAV[2],
  ADMIN_NAV[3],
  { href: "/allwell-tj/settings", label: "More", icon: Menu, also: ["/allwell-tj/gifts", "/allwell-tj/customers"] },
];

const isActive = (path, href) => (href === "/allwell-tj" ? path === "/allwell-tj" : path.startsWith(href));

export default function AdminShell({ email, children }) {
  const path = usePathname();
  const router = useRouter();
  const requests = useRequests();
  const newCount = requests.filter((r) => r.status === "received").length;
  const chatCount = useChats().reduce((s, c) => s + unreadFor(c, "agent"), 0);
  const badgeFor = (b) => (b === "new" ? newCount : b === "chats" ? chatCount : 0);

  const signOut = async () => {
    await adminLogout().catch(() => {});
    router.replace("/allwell-tj/login");
  };

  return (
    <div className="min-h-dvh bg-brand-50/50">
      {/* Expanding icon rail: icons only, labels slide out on hover or keyboard focus */}
      <aside className="group/rail fixed inset-y-0 left-0 z-40 hidden w-[4.5rem] flex-col overflow-hidden border-r border-line bg-paper py-5 transition-[width,box-shadow] duration-300 ease-out hover:w-60 hover:shadow-2xl focus-within:w-60 focus-within:shadow-2xl lg:flex">
        <Link href="/allwell-tj" className="mx-4 flex h-10 items-center gap-3 rounded-xl" aria-label="TeeJay Exchange admin">
          <TJMark className="h-8 w-10 shrink-0 text-brand" />
          <span className="font-display text-sm font-bold whitespace-nowrap text-ink opacity-0 transition-opacity duration-200 group-hover/rail:opacity-100 group-focus-within/rail:opacity-100">
            TEEJAY ADMIN
          </span>
        </Link>
        <nav aria-label="Admin" className="mt-8 flex flex-1 flex-col gap-1 px-3">
          {ADMIN_NAV.map(({ href, label, icon: Icon, badge }) => {
            const on = isActive(path, href);
            return (
              <Link
                key={href}
                href={href}
                aria-current={on ? "page" : undefined}
                className={`relative flex h-12 items-center gap-4 rounded-xl px-3 transition-colors ${
                  on ? "bg-brand text-white" : "text-body hover:bg-brand-50 hover:text-brand"
                }`}
              >
                <Icon className="size-5 shrink-0" aria-hidden />
                <span className="text-[15px] font-medium whitespace-nowrap opacity-0 transition-opacity duration-200 group-hover/rail:opacity-100 group-focus-within/rail:opacity-100">
                  {label}
                </span>
                {badge && badgeFor(badge) > 0 && (
                  <span className={`absolute top-2 left-8 grid h-5 min-w-5 place-items-center rounded-full px-1 text-[11px] font-bold ${on ? "bg-white text-brand" : "bg-gift text-white"}`}>
                    {badgeFor(badge)}
                  </span>
                )}
              </Link>
            );
          })}
        </nav>
        <p className="mx-4 mb-2 truncate text-xs text-muted opacity-0 transition-opacity group-hover/rail:opacity-100 group-focus-within/rail:opacity-100">{email}</p>
        <button type="button" onClick={signOut} className="mx-3 flex h-12 items-center gap-4 rounded-xl px-3 text-body hover:bg-gift-50 hover:text-gift">
          <LogOut className="size-5 shrink-0" aria-hidden />
          <span className="text-[15px] font-medium whitespace-nowrap opacity-0 transition-opacity duration-200 group-hover/rail:opacity-100 group-focus-within/rail:opacity-100">
            Sign out
          </span>
        </button>
      </aside>

      {/* phones and tablets: top bar + bottom tabs */}
      <header className="sticky top-0 z-30 flex h-14 items-center justify-between border-b border-line bg-paper/90 px-4 pt-[env(safe-area-inset-top)] backdrop-blur lg:hidden">
        <Link href="/allwell-tj" className="flex items-center gap-2" aria-label="Admin home">
          <TJMark className="h-7 w-auto text-brand" />
          <span className="font-display text-sm font-bold text-ink">ADMIN</span>
        </Link>
        <button type="button" onClick={signOut} className="grid size-10 place-items-center rounded-full text-body hover:bg-gift-50 hover:text-gift" aria-label="Sign out">
          <LogOut className="size-5" aria-hidden />
        </button>
      </header>

      <main className="pb-24 lg:pb-10 lg:pl-[4.5rem]">{children}</main>

      <nav aria-label="Admin" className="fixed inset-x-0 bottom-0 z-30 grid grid-cols-5 border-t border-line bg-paper/95 pb-[env(safe-area-inset-bottom)] backdrop-blur lg:hidden">
        {MOBILE_NAV.map(({ href, label, icon: Icon, badge, also }) => {
          const on = isActive(path, href) || also?.some((a) => path.startsWith(a));
          return (
            <Link key={href} href={href} aria-current={on ? "page" : undefined} className={`relative flex h-16 min-w-0 flex-col items-center justify-center gap-1 text-[11px] font-semibold ${on ? "text-brand" : "text-muted"}`}>
              <Icon className="size-5" aria-hidden />
              {label}
              {badge && badgeFor(badge) > 0 && (
                <span className="absolute top-2 left-[calc(50%+4px)] grid h-4.5 min-w-4.5 place-items-center rounded-full bg-gift px-1 text-[10px] font-bold text-white">{badgeFor(badge)}</span>
              )}
            </Link>
          );
        })}
      </nav>
    </div>
  );
}
