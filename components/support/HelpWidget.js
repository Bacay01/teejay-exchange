"use client";

import { useEffect, useMemo, useRef, useState, useTransition } from "react";
import { AnimatePresence, motion } from "motion/react";
import { ArrowLeft, ChevronRight, Loader2, MessageCircle, Plus, Star, X } from "lucide-react";
import Messages from "./Messages";
import Composer from "./Composer";
import TJMark from "../brand/TJMark";
import Choice from "../find/Choice";
import { Field, inputProps, textareaProps } from "../find/Field";
import { TOPICS, startSchema } from "@/lib/support-schema";
import { fieldErrors } from "@/lib/schemas";
import { customerSend, isTyping, markSeen, myChatIds, rateChat, setTyping, startChat, unreadFor, useChats } from "@/lib/support-store";
import { useRequests } from "@/lib/local-requests";
import { useHydrated, useUser } from "@/lib/session";
import { useNow } from "@/lib/use-now";
import { checkMessage, checkRating, checkStart } from "@/app/(site)/help/actions";

const STATUS = { open: "Open", pending: "Replied", solved: "Solved" };

// The floating Help button and chat panel on every customer page.
export default function HelpWidget() {
  const hydrated = useHydrated();
  const user = useUser();
  const chats = useChats();
  const [open, setOpen] = useState(false);
  const [view, setView] = useState("list"); // list | new | <chat id>

  const mine = useMemo(() => {
    if (!hydrated) return [];
    const ids = myChatIds();
    const tail = user?.phone?.replace(/\D/g, "").slice(-9);
    return chats.filter((c) => ids.includes(c.id) || (tail && c.customer.phone.slice(-9) === tail));
  }, [chats, user, hydrated]);
  const unread = mine.reduce((s, c) => s + unreadFor(c, "customer"), 0);

  // other pages can open the chat (the menu's Gift Concierge, My account's Help)
  const hasChats = useRef(false);
  useEffect(() => {
    hasChats.current = mine.length > 0;
  }, [mine.length]);
  useEffect(() => {
    const onOpen = () => {
      setOpen(true);
      setView(hasChats.current ? "list" : "new");
    };
    window.addEventListener("tj-open-help", onOpen);
    return () => window.removeEventListener("tj-open-help", onOpen);
  }, []);

  useEffect(() => {
    if (!open) return;
    const onKey = (e) => e.key === "Escape" && setOpen(false);
    document.addEventListener("keydown", onKey);
    return () => document.removeEventListener("keydown", onKey);
  }, [open]);

  if (!hydrated) return null;

  const openList = () => {
    setView(mine.length ? "list" : "new");
    setOpen(true);
  };

  return (
    <>
      <button
        type="button"
        onClick={() => (open ? setOpen(false) : openList())}
        aria-label={open ? "Close help" : `Help${unread ? `, ${unread} new message${unread > 1 ? "s" : ""}` : ""}`}
        aria-expanded={open}
        className="fixed right-4 bottom-[calc(env(safe-area-inset-bottom)+1rem)] z-40 grid size-14 place-items-center rounded-full bg-brand text-white shadow-xl shadow-brand/30 transition-transform hover:scale-105 active:scale-95 sm:right-6 sm:bottom-6"
      >
        {open ? <X className="size-6" aria-hidden /> : <MessageCircle className="size-6" aria-hidden />}
        {!open && unread > 0 && (
          <span className="absolute -top-1 -right-1 grid h-6 min-w-6 place-items-center rounded-full bg-gift px-1.5 text-xs font-bold ring-2 ring-white">{unread}</span>
        )}
      </button>

      <AnimatePresence>
        {open && (
          <motion.div
            role="dialog"
            aria-label="Help chat"
            initial={{ opacity: 0, y: 24, scale: 0.98 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 24, scale: 0.98 }}
            transition={{ duration: 0.25, ease: [0.22, 1, 0.36, 1] }}
            data-no-ptr
            className="fixed inset-0 z-50 flex flex-col bg-[#f5f7ff] pt-[env(safe-area-inset-top)] pb-[env(safe-area-inset-bottom)] sm:inset-auto sm:right-6 sm:bottom-24 sm:h-[min(40rem,calc(100dvh-8rem))] sm:w-[24rem] sm:overflow-hidden sm:rounded-[1.75rem] sm:shadow-2xl sm:ring-1 sm:ring-line"
          >
            {view === "list" && <ChatList chats={mine} onOpen={setView} onNew={() => setView("new")} onClose={() => setOpen(false)} />}
            {view === "new" && <NewChat user={user} onBack={mine.length ? () => setView("list") : null} onClose={() => setOpen(false)} onStarted={setView} />}
            {view.startsWith?.("c-") && <ChatThread id={view} onBack={() => setView("list")} onClose={() => setOpen(false)} />}
          </motion.div>
        )}
      </AnimatePresence>
    </>
  );
}

function Top({ title, sub, onBack, onClose }) {
  return (
    <div className="flex items-center gap-2 border-b border-line bg-paper px-3 py-3">
      {onBack ? (
        <button type="button" onClick={onBack} aria-label="Back" className="grid size-10 place-items-center rounded-full hover:bg-brand-50"><ArrowLeft className="size-5" aria-hidden /></button>
      ) : (
        <span className="grid size-10 place-items-center"><TJMark className="h-6 w-auto text-brand" /></span>
      )}
      <div className="min-w-0 flex-1">
        <p className="truncate font-display text-[15px] font-bold text-ink">{title}</p>
        {sub && <p className="truncate text-xs text-muted">{sub}</p>}
      </div>
      <button type="button" onClick={onClose} aria-label="Close help" className="grid size-10 place-items-center rounded-full hover:bg-brand-50"><X className="size-5" aria-hidden /></button>
    </div>
  );
}

function ChatList({ chats, onOpen, onNew, onClose }) {
  return (
    <>
      <Top title="Help" sub="Chat with TeeJay Exchange" onClose={onClose} />
      <div className="flex-1 overflow-y-auto overscroll-contain p-3">
        <ul className="space-y-2">
          {chats.map((c) => {
            const last = c.messages.findLast((m) => m.from !== "system");
            const n = unreadFor(c, "customer");
            return (
              <li key={c.id}>
                <button type="button" onClick={() => onOpen(c.id)} className="flex w-full items-center gap-3 rounded-2xl bg-paper p-4 text-left ring-1 ring-line hover:ring-brand">
                  <div className="min-w-0 flex-1">
                    <p className="flex items-center gap-2">
                      <span className="truncate font-semibold text-ink">{c.topic}</span>
                      <span className={`shrink-0 rounded-full px-2 py-0.5 text-[10px] font-bold ${c.status === "solved" ? "bg-emerald-50 text-emerald-700" : "bg-brand-50 text-brand"}`}>{STATUS[c.status]}</span>
                    </p>
                    <p className="mt-0.5 truncate text-sm text-body">{last?.text}</p>
                  </div>
                  {n > 0 ? <span className="grid h-6 min-w-6 place-items-center rounded-full bg-gift px-1.5 text-xs font-bold text-white">{n}</span> : <ChevronRight className="size-4 text-muted" aria-hidden />}
                </button>
              </li>
            );
          })}
        </ul>
      </div>
      <div className="border-t border-line bg-paper p-3">
        <button type="button" onClick={onNew} className="inline-flex h-12 w-full items-center justify-center gap-2 rounded-full bg-brand font-semibold text-white hover:bg-brand-700">
          <Plus className="size-5" aria-hidden /> New chat
        </button>
      </div>
    </>
  );
}

function NewChat({ user, onBack, onClose, onStarted }) {
  const requests = useRequests();
  const tail = user?.phone?.replace(/\D/g, "").slice(-9);
  const mineReqs = tail ? requests.filter((r) => r.phone.slice(-9) === tail).slice(0, 8) : [];
  const [f, setF] = useState({ topic: "", ref: "", name: user?.name || "", phone: user?.phone || "", body: "" });
  const [errors, setErrors] = useState({});
  const [pending, start] = useTransition();
  const set = (k, v) => {
    setF((x) => ({ ...x, [k]: v }));
    if (errors[k]) setErrors((e) => ({ ...e, [k]: undefined }));
  };

  const submit = (e) => {
    e.preventDefault();
    const local = startSchema.safeParse(f);
    if (!local.success) return setErrors(fieldErrors(local));
    start(async () => {
      const res = await checkStart(f);
      if (!res.ok) return setErrors(res.errors);
      onStarted(startChat(res.data));
    });
  };

  return (
    <>
      <Top title="New chat" sub="We usually reply on the same day" onBack={onBack} onClose={onClose} />
      <form onSubmit={submit} noValidate className="flex-1 space-y-5 overflow-y-auto overscroll-contain bg-paper p-4">
        <Choice name="topic" legend="What's it about?" options={TOPICS} value={f.topic} onChange={(v) => set("topic", v)} error={errors.topic} />
        {mineReqs.length > 0 && (
          <Field id="ref" label="Which request?" optional error={errors.ref}>
            <select {...inputProps("ref", errors.ref)} value={f.ref} onChange={(e) => set("ref", e.target.value)}>
              <option value="">Not about a request</option>
              {mineReqs.map((r) => (
                <option key={r.code} value={r.code}>{r.code} · {r.kind === "order" ? "Shop order" : `${r.occasion} for ${r.relation.toLowerCase()}`}</option>
              ))}
            </select>
          </Field>
        )}
        {!user && (
          <>
            <Field id="name" label="Your name" error={errors.name}>
              <input {...inputProps("name", errors.name)} autoComplete="name" maxLength={60} value={f.name} onChange={(e) => set("name", e.target.value)} />
            </Field>
            <Field id="phone" label="Your WhatsApp number" error={errors.phone}>
              <input {...inputProps("phone", errors.phone)} type="tel" inputMode="tel" autoComplete="tel" maxLength={20} value={f.phone} onChange={(e) => set("phone", e.target.value)} placeholder="+234 801 234 5678" />
            </Field>
          </>
        )}
        <Field id="body" label="Your message" error={errors.body}>
          <textarea {...textareaProps("body", errors.body)} maxLength={1000} value={f.body} onChange={(e) => set("body", e.target.value)} placeholder="How can we help?" />
        </Field>
        <button type="submit" disabled={pending} className="inline-flex h-12 w-full items-center justify-center gap-2 rounded-full bg-brand font-semibold text-white hover:bg-brand-700 disabled:opacity-60">
          {pending && <Loader2 className="size-5 animate-spin" aria-hidden />}
          Start chat
        </button>
      </form>
    </>
  );
}

function ChatThread({ id, onBack, onClose }) {
  const chats = useChats();
  const chat = chats.find((c) => c.id === id);
  useNow(1000);
  const bottom = useRef(null);
  const count = chat?.messages.length;
  const agentTyping = chat && isTyping(chat, "agent");

  useEffect(() => {
    if (chat) markSeen(id, "customer");
    bottom.current?.scrollIntoView({ behavior: "smooth", block: "end" });
  }, [id, count, agentTyping]); // eslint-disable-line react-hooks/exhaustive-deps -- re-run when new messages arrive

  if (!chat) return <Top title="Chat" onBack={onBack} onClose={onClose} />;

  const send = async (text) => {
    const res = await checkMessage({ id, body: text });
    if (!res.ok) return res.error;
    customerSend(id, res.body);
  };

  return (
    <>
      <Top title={chat.topic} sub={chat.ref ? `About ${chat.ref}` : STATUS[chat.status]} onBack={onBack} onClose={onClose} />
      <div className="flex-1 overflow-y-auto overscroll-contain px-3 py-4">
        <Messages chat={chat} mine="customer" typing={agentTyping} />
        {chat.status === "solved" && <Rating chat={chat} />}
        <div ref={bottom} />
      </div>
      <Composer onSend={send} onTyping={() => setTyping(id, "customer")} placeholder={chat.status === "solved" ? "Reply to reopen this chat" : "Write a message"} />
    </>
  );
}

function Rating({ chat }) {
  const [hover, setHover] = useState(0);
  if (chat.rating) {
    return <p className="mx-auto mt-4 text-center text-sm text-muted">Thanks for rating us {chat.rating}/5.</p>;
  }
  const rate = async (n) => {
    const res = await checkRating({ id: chat.id, rating: n });
    if (res.ok) rateChat(chat.id, n);
  };
  return (
    <div className="mx-auto mt-5 w-full max-w-xs rounded-2xl bg-paper p-4 text-center ring-1 ring-line">
      <p className="text-sm font-semibold text-ink">How did we do?</p>
      <div className="mt-2 flex justify-center gap-1" onPointerLeave={() => setHover(0)}>
        {[1, 2, 3, 4, 5].map((n) => (
          <button key={n} type="button" onClick={() => rate(n)} onPointerEnter={() => setHover(n)} onFocus={() => setHover(n)} aria-label={`${n} out of 5`} className="p-1">
            <Star className={`size-7 transition-colors ${n <= hover ? "fill-amber-400 text-amber-400" : "text-muted/50"}`} aria-hidden />
          </button>
        ))}
      </div>
    </div>
  );
}
