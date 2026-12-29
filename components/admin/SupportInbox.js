"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import { ArrowLeft, Info, MessageCircle, Search, Star, X } from "lucide-react";
import Messages from "../support/Messages";
import Composer from "../support/Composer";
import { StatusPill, ago, naira } from "./ui";
import { PRIORITIES, STATUSES } from "@/lib/support-schema";
import { agentSend, agentUpdate, isTyping, markSeen, setTyping, unreadFor, useChats } from "@/lib/support-store";
import { useRequests } from "@/lib/local-requests";
import { useNow } from "@/lib/use-now";
import { checkAgentMessage, checkUpdate } from "@/app/allwell-tj/(panel)/support/actions";

const VIEWS = [
  { key: "open", label: "Needs reply", match: (c) => c.status === "open" },
  { key: "pending", label: "Waiting", match: (c) => c.status === "pending" },
  { key: "solved", label: "Solved", match: (c) => c.status === "solved" },
  { key: "all", label: "All", match: () => true },
];
const PILL = { open: "bg-gift-50 text-gift", pending: "bg-amber-50 text-amber-700", solved: "bg-emerald-50 text-emerald-700" };
const PRIO = { low: "text-muted", normal: "text-body", high: "text-amber-700", urgent: "text-gift" };

const QUICK = [
  { label: "Greeting", text: (n) => `Hi ${n}, thanks for reaching out! I'm looking into this for you now.` },
  { label: "Photos coming", text: () => "I'm putting together some gift options for you. I'll send real photos here and on WhatsApp shortly." },
  { label: "Payment", text: () => "Once you're happy with the gift, I'll send you the total including delivery and our bank details on WhatsApp." },
  { label: "On its way", text: () => "Good news: your gift is on its way. You can follow every step on the Track page with your code." },
  { label: "Anything else?", text: () => "Is there anything else I can help you with today?" },
];

const mins = (ms) => {
  if (!ms) return "—";
  const m = Math.round(ms / 60000);
  if (m < 1) return "Under 1 min";
  return m < 60 ? `${m} min` : `${Math.round(m / 6) / 10} h`;
};

export default function SupportInbox() {
  const chats = useChats();
  const now = useNow(15000);
  const [view, setView] = useState("open");
  const [q, setQ] = useState("");
  const [sel, setSel] = useState(null);

  const list = useMemo(() => {
    const v = VIEWS.find((x) => x.key === view);
    const n = q.trim().toLowerCase();
    return chats
      .filter(v.match)
      .filter((c) => !n || [c.customer.name, c.topic, c.ref, ...c.messages.map((m) => m.text)].some((s) => s?.toLowerCase().includes(n)))
      .sort((a, b) => b.updatedAt - a.updatedAt);
  }, [chats, view, q]);

  const replied = chats.filter((c) => c.firstReplyAt);
  const avgFirst = replied.length ? replied.reduce((s, c) => s + (c.firstReplyAt - c.createdAt), 0) / replied.length : 0;
  const rated = chats.filter((c) => c.rating);
  const csat = rated.length ? Math.round((rated.filter((c) => c.rating >= 4).length / rated.length) * 100) : null;
  const current = chats.find((c) => c.id === sel) || null;

  return (
    <div className="mx-auto flex max-w-7xl flex-col px-4 py-6 sm:px-6 lg:h-dvh lg:px-10 lg:py-8">
      <div className={current ? "hidden lg:block" : ""}>
        <p className="text-[13px] font-semibold tracking-wider text-gift uppercase">Support</p>
        <h1 className="mt-1 font-display text-[clamp(1.5rem,1.2rem+1.2vw,2.1rem)] font-bold tracking-[-0.02em] text-ink">Customer chats</h1>
        <dl className="mt-4 grid grid-cols-3 gap-2 sm:max-w-lg">
          {[
            ["To reply", chats.filter((c) => c.status === "open").length],
            ["1st reply", mins(avgFirst)],
            ["Rated 4–5", csat == null ? "—" : `${csat}%`],
          ].map(([k, v]) => (
            <div key={k} className="rounded-2xl bg-paper px-3 py-2.5 ring-1 ring-line">
              <dt className="truncate text-xs text-muted">{k}</dt>
              <dd className="truncate font-display text-lg font-bold text-ink tabular-nums">{v}</dd>
            </div>
          ))}
        </dl>
      </div>

      <div className="mt-5 grid min-h-0 flex-1 gap-4 lg:grid-cols-[21rem_minmax(0,1fr)]">
        <section className={`flex min-h-0 min-w-0 flex-col rounded-[1.5rem] bg-paper ring-1 ring-line ${current ? "hidden lg:flex" : ""}`}>
          <div className="space-y-2 border-b border-line p-3">
            <div role="tablist" aria-label="Chat views" className="no-scrollbar flex gap-1 overflow-x-auto">
              {VIEWS.map((v) => {
                const n = chats.filter(v.match).length;
                return (
                  <button key={v.key} role="tab" aria-selected={view === v.key} onClick={() => setView(v.key)} className={`h-9 shrink-0 rounded-full px-3 text-[13px] font-semibold ${view === v.key ? "bg-ink text-white" : "text-body hover:bg-brand-50"}`}>
                    {v.label} <span className={view === v.key ? "text-white/60" : "text-muted"}>{n}</span>
                  </button>
                );
              })}
            </div>
            <label className="relative block">
              <span className="sr-only">Search chats</span>
              <Search className="pointer-events-none absolute top-1/2 left-3.5 size-4 -translate-y-1/2 text-muted" aria-hidden />
              <input value={q} onChange={(e) => setQ(e.target.value)} placeholder="Search name, code, message" className="h-10 w-full rounded-full border border-line pr-4 pl-10 text-sm focus:border-brand focus:outline-none" />
            </label>
          </div>
          {list.length === 0 ? (
            <div className="grid flex-1 place-items-center px-6 py-14 text-center text-sm text-body">
              <div>
                <MessageCircle className="mx-auto size-8 text-brand-100" aria-hidden />
                <p className="mt-3 font-semibold text-ink">No chats here</p>
                <p className="mt-1">Customer chats from the Help button show up here live.</p>
              </div>
            </div>
          ) : (
            <ul className="min-h-0 flex-1 divide-y divide-line overflow-y-auto">
              {list.map((c) => {
                const n = unreadFor(c, "agent");
                const last = c.messages.findLast((m) => m.from === "customer" || m.from === "agent");
                const waiting = c.status === "open" && last?.from === "customer";
                return (
                  <li key={c.id}>
                    <button type="button" onClick={() => setSel(c.id)} aria-current={sel === c.id ? "true" : undefined} className={`flex w-full gap-3 px-4 py-3.5 text-left ${sel === c.id ? "bg-brand-50" : "hover:bg-brand-50/50"}`}>
                      <span className="grid size-10 shrink-0 place-items-center rounded-full bg-brand-50 font-display text-sm font-bold text-brand">{c.customer.name[0]}</span>
                      <span className="min-w-0 flex-1">
                        <span className="flex items-center gap-2">
                          <span className={`truncate text-[15px] ${n ? "font-bold text-ink" : "font-semibold text-ink"}`}>{c.customer.name}</span>
                          <span className="ml-auto shrink-0 text-[11px] text-muted">{ago(c.updatedAt)}</span>
                        </span>
                        <span className={`block truncate text-sm ${n ? "font-medium text-ink" : "text-body"}`}>{last?.from === "agent" ? "You: " : ""}{last?.text}</span>
                        <span className="mt-1 flex flex-wrap items-center gap-1.5 text-[11px]">
                          <span className={`rounded-full px-2 py-0.5 font-semibold capitalize ${PILL[c.status]}`}>{c.status === "open" ? "needs reply" : c.status}</span>
                          <span className="text-muted">{c.topic}</span>
                          {c.priority !== "normal" && <span className={`font-semibold capitalize ${PRIO[c.priority]}`}>· {c.priority}</span>}
                          {waiting && <span className="font-semibold text-gift">· waiting {ago(last.at).replace(" ago", "")}</span>}
                        </span>
                      </span>
                      {n > 0 && <span className="mt-1 grid h-5 min-w-5 shrink-0 place-items-center rounded-full bg-gift px-1 text-[11px] font-bold text-white">{n}</span>}
                    </button>
                  </li>
                );
              })}
            </ul>
          )}
        </section>

        <section className={`min-h-0 min-w-0 ${current ? "flex" : "hidden lg:flex"}`}>
          {current ? (
            <Thread key={current.id} chat={current} onBack={() => setSel(null)} now={now} />
          ) : (
            <div className="grid flex-1 place-items-center rounded-[1.5rem] border border-dashed border-line p-8 text-center text-body">Choose a chat to reply.</div>
          )}
        </section>
      </div>
    </div>
  );
}

function Thread({ chat, onBack }) {
  useNow(1000);
  const requests = useRequests();
  const [panel, setPanel] = useState(false);
  const [draft, setDraft] = useState("");
  const bottom = useRef(null);
  const typing = isTyping(chat, "customer");
  const first = chat.customer.name.split(" ")[0];
  const theirs = requests.filter((r) => r.phone.slice(-9) === chat.customer.phone.slice(-9));
  const ref = theirs.find((r) => r.code === chat.ref);

  useEffect(() => {
    markSeen(chat.id, "agent");
    bottom.current?.scrollIntoView({ behavior: "smooth", block: "end" });
  }, [chat.id, chat.messages.length, typing]);

  const send = async (text) => {
    const res = await checkAgentMessage({ id: chat.id, body: text });
    if (!res.ok) return res.error;
    agentSend(chat.id, res.body);
  };
  const update = async (p) => {
    if ((await checkUpdate({ id: chat.id, ...p })).ok) agentUpdate(chat.id, p);
  };

  const info = (
    <div className="space-y-5 p-4 text-sm">
      <div>
        <p className="font-semibold text-ink">{chat.customer.name}</p>
        <p className="text-muted">+{chat.customer.phone}</p>
        <a href={`https://wa.me/${chat.customer.phone}`} target="_blank" rel="noopener noreferrer" className="mt-2 inline-flex h-9 items-center gap-1.5 rounded-full bg-brand px-3 text-xs font-semibold text-white">
          <MessageCircle className="size-3.5" aria-hidden /> WhatsApp
        </a>
      </div>
      {ref && (
        <div className="rounded-2xl bg-brand-50/60 p-3">
          <p className="text-xs font-semibold text-muted">About this request</p>
          <p className="mt-1 font-semibold text-ink">{ref.code}</p>
          <p className="text-body">{ref.kind === "order" ? ref.options?.[0]?.title : `${ref.occasion} for ${ref.relation.toLowerCase()}`}</p>
          <div className="mt-2"><StatusPill status={ref.status} /></div>
        </div>
      )}
      <div>
        <p className="text-xs font-semibold text-muted">Their requests ({theirs.length})</p>
        <ul className="mt-2 space-y-2">
          {theirs.slice(0, 5).map((r) => (
            <li key={r.code} className="flex items-center justify-between gap-2">
              <span className="min-w-0">
                <span className="block truncate font-medium text-ink">{r.code}</span>
                <span className="block truncate text-xs text-muted">{r.chosen ? naira(r.options?.find((o) => o.id === r.chosen)?.price) : r.budget}</span>
              </span>
              <StatusPill status={r.status} />
            </li>
          ))}
          {theirs.length === 0 && <li className="text-muted">None on this device.</li>}
        </ul>
      </div>
    </div>
  );

  return (
    <div className="flex min-h-[70dvh] min-w-0 flex-1 overflow-hidden rounded-[1.5rem] bg-paper ring-1 ring-line lg:min-h-0">
      <div className="flex min-w-0 flex-1 flex-col">
        <header className="border-b border-line px-4 py-3">
          <div className="flex items-center gap-2">
            <button type="button" onClick={onBack} aria-label="Back to chats" className="grid size-9 place-items-center rounded-full hover:bg-brand-50 lg:hidden"><ArrowLeft className="size-5" aria-hidden /></button>
            <div className="min-w-0 flex-1">
              <p className="truncate font-semibold text-ink">{chat.customer.name} · {chat.topic}</p>
              <p className="truncate text-xs text-muted">
                Started {ago(chat.createdAt)}{chat.ref ? ` · ${chat.ref}` : ""}
                {chat.rating ? <span className="ml-1 inline-flex items-center gap-0.5 text-amber-600">· <Star className="size-3 fill-current" aria-hidden /> {chat.rating}</span> : null}
              </p>
            </div>
            <button type="button" onClick={() => setPanel((p) => !p)} aria-label="Customer details" aria-expanded={panel} className="grid size-9 place-items-center rounded-full hover:bg-brand-50 xl:hidden"><Info className="size-5" aria-hidden /></button>
          </div>
          <div className="mt-3 flex flex-wrap items-center gap-2">
            <div className="flex rounded-full bg-brand-50/70 p-1" role="radiogroup" aria-label="Status">
              {STATUSES.map((s) => (
                <button key={s} role="radio" aria-checked={chat.status === s} onClick={() => update({ status: s })} className={`h-8 rounded-full px-3 text-xs font-semibold capitalize ${chat.status === s ? `${PILL[s]} shadow-sm` : "text-muted"}`}>
                  {s}
                </button>
              ))}
            </div>
            <select aria-label="Priority" value={chat.priority} onChange={(e) => update({ priority: e.target.value })} className="h-9 rounded-full border border-line bg-paper px-3 text-xs font-semibold capitalize focus:border-brand focus:outline-none">
              {PRIORITIES.map((p) => <option key={p} value={p}>{p} priority</option>)}
            </select>
          </div>
        </header>
        <div className="min-h-0 flex-1 overflow-y-auto bg-brand-50/30 px-4 py-4">
          <Messages chat={chat} mine="agent" typing={typing} />
          <div ref={bottom} />
        </div>
        <div className="no-scrollbar flex gap-1.5 overflow-x-auto border-t border-line px-3 pt-2.5">
          {QUICK.map((qr) => (
            <button key={qr.label} type="button" onClick={() => setDraft(qr.text(first))} className="h-8 shrink-0 rounded-full bg-brand-50 px-3 text-xs font-semibold text-brand hover:bg-brand hover:text-white">
              {qr.label}
            </button>
          ))}
        </div>
        <Composer onSend={send} onTyping={() => setTyping(chat.id, "agent")} draft={draft} setDraft={setDraft} placeholder={`Reply to ${first}`} />
      </div>
      <aside className="hidden w-72 shrink-0 border-l border-line xl:block" aria-label="Customer details">{info}</aside>
      {panel && (
        <div className="fixed inset-0 z-50 bg-ink/40 xl:hidden" onClick={() => setPanel(false)}>
          <aside className="absolute inset-y-0 right-0 w-[min(20rem,88vw)] overflow-y-auto bg-paper shadow-2xl" onClick={(e) => e.stopPropagation()} aria-label="Customer details">
            <div className="flex justify-end p-2"><button type="button" onClick={() => setPanel(false)} aria-label="Close" className="grid size-10 place-items-center rounded-full hover:bg-brand-50"><X className="size-5" aria-hidden /></button></div>
            {info}
          </aside>
        </div>
      )}
    </div>
  );
}
