"use client";

import { useEffect, useState, useTransition } from "react";
import { Laptop, Loader2, Smartphone } from "lucide-react";
import { myDevices, signOutOneDevice, signOutOtherDevices } from "@/app/allwell-tj/(panel)/settings/actions";
import { ago } from "./ui";

// Every phone or computer signed in to the admin. Lost a phone? Sign it out here.
export default function AdminDevices() {
  const [list, setList] = useState(null);
  const [error, setError] = useState("");
  const [pending, start] = useTransition();

  const load = () =>
    start(async () => {
      try {
        setList(await myDevices());
        setError("");
      } catch {
        setError("Couldn't load your devices. Refresh the page.");
      }
    });

  useEffect(load, []);

  const out = (handle) =>
    start(async () => {
      await signOutOneDevice(handle).catch(() => {});
      setList(await myDevices().catch(() => list));
    });
  const outAll = () =>
    start(async () => {
      await signOutOtherDevices().catch(() => {});
      setList(await myDevices().catch(() => list));
    });

  const others = list?.filter((d) => !d.current).length || 0;

  return (
    <section aria-labelledby="devices-title" className="mt-10 rounded-[1.5rem] border border-line bg-paper p-5">
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div>
          <h2 id="devices-title" className="font-semibold text-ink">Signed-in devices</h2>
          <p className="mt-1 text-sm text-body">Each phone or computer signs in on its own. Sign out any you don&apos;t recognise.</p>
        </div>
        {pending && <Loader2 className="size-5 animate-spin text-muted" aria-label="Loading" />}
      </div>
      {error && <p role="alert" className="mt-4 text-sm font-medium text-error">{error}</p>}
      {list && (
        <ul className="mt-4 divide-y divide-line">
          {list.map((d) => {
            const Icon = /iPhone|Android phone/.test(d.device) ? Smartphone : Laptop;
            return (
              <li key={d.handle} className="flex flex-wrap items-center gap-3 py-3.5">
                <span className="grid size-10 shrink-0 place-items-center rounded-xl bg-brand-50 text-brand"><Icon className="size-5" aria-hidden /></span>
                <div className="min-w-0 flex-1">
                  <p className="truncate text-[15px] font-semibold text-ink">
                    {d.device} {d.current && <span className="ml-1 rounded-full bg-brand px-2 py-0.5 text-[11px] font-bold text-white">This device</span>}
                  </p>
                  <p className="text-sm text-muted">Active {ago(Date.parse(d.lastSeenAt))} · signed in {ago(Date.parse(d.createdAt))}</p>
                </div>
                {!d.current && (
                  <button type="button" onClick={() => out(d.handle)} disabled={pending} className="h-9 rounded-full border border-line px-4 text-sm font-semibold text-body hover:border-gift hover:text-gift disabled:opacity-50">Sign out</button>
                )}
              </li>
            );
          })}
        </ul>
      )}
      {others > 1 && (
        <button type="button" onClick={outAll} disabled={pending} className="mt-2 h-10 rounded-full bg-gift-50 px-4 text-sm font-semibold text-gift hover:bg-gift hover:text-white disabled:opacity-50">Sign out all other devices</button>
      )}
    </section>
  );
}
