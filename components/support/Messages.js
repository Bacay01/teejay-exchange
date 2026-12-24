"use client";

import { motion } from "motion/react";
import TJMark from "../brand/TJMark";

const clock = (t) => new Date(t).toLocaleTimeString("en-GB", { hour: "numeric", minute: "2-digit" });
const day = (t) => {
  const d = new Date(t);
  const today = new Date();
  const y = new Date(Date.now() - 864e5);
  if (d.toDateString() === today.toDateString()) return "Today";
  if (d.toDateString() === y.toDateString()) return "Yesterday";
  return d.toLocaleDateString("en-GB", { day: "numeric", month: "short" });
};

// `mine` is "customer" in the shop and "agent" in the admin.
export default function Messages({ chat, mine, typing }) {
  const ms = chat.messages;
  const isMine = (m) => m.from === mine;
  const lastMine = ms.findLastIndex(isMine);
  const otherSeen = chat.seen?.[mine === "customer" ? "agent" : "customer"] || 0;

  return (
    <div className="flex flex-col gap-1.5">
      {ms.map((m, i) => {
        const prev = ms[i - 1];
        const showDay = !prev || day(prev.at) !== day(m.at);
        const start = !prev || prev.from !== m.from || showDay;
        const me = isMine(m);
        return (
          <div key={m.id} className="contents">
            {showDay && <p className="my-3 text-center text-[11px] font-semibold tracking-wider text-muted uppercase">{day(m.at)}</p>}
            {m.from === "system" ? (
              <p className="mx-auto my-2 rounded-full bg-ink/5 px-3 py-1 text-center text-xs text-muted">{m.text}</p>
            ) : (
              <motion.div
                initial={{ opacity: 0, y: 8, scale: 0.98 }}
                animate={{ opacity: 1, y: 0, scale: 1 }}
                transition={{ duration: 0.22 }}
                className={`flex max-w-[85%] flex-col ${me ? "items-end self-end" : "items-start self-start"} ${start ? "mt-2" : ""}`}
              >
                {start && !me && (
                  <span className="mb-1 flex items-center gap-1.5 px-1 text-[11px] font-medium text-muted">
                    {m.from === "customer" ? chat.customer.name.split(" ")[0] : <><TJMark className="h-3 w-auto text-brand" /> TeeJay</>}
                    {m.from === "agent" && mine === "customer" && <span className="rounded bg-brand-50 px-1 text-[10px] font-semibold text-brand">Support</span>}
                  </span>
                )}
                <div
                  className={`rounded-[1.25rem] px-4 py-2.5 text-[15px] leading-snug break-words whitespace-pre-wrap ${
                    me
                      ? "rounded-br-md bg-brand text-white"
                      : m.from === "bot"
                        ? "rounded-bl-md bg-brand-50 text-ink"
                        : "rounded-bl-md bg-paper text-ink shadow-[0_1px_2px_rgb(0_0_0/0.05)] ring-1 ring-line"
                  }`}
                >
                  {m.text}
                </div>
                {i === lastMine && (
                  <span className="mt-1 px-1 text-[11px] text-muted">{otherSeen >= m.at ? "Seen" : "Sent"} · {clock(m.at)}</span>
                )}
              </motion.div>
            )}
          </div>
        );
      })}
      {typing && (
        <motion.div initial={{ opacity: 0, y: 6 }} animate={{ opacity: 1, y: 0 }} className="mt-2 flex items-center gap-2 self-start" aria-live="polite">
          <span className="chat-typing flex gap-1 rounded-[1.25rem] rounded-bl-md bg-paper px-4 py-3.5 ring-1 ring-line">
            <span className="size-1.5 rounded-full bg-muted" />
            <span className="size-1.5 rounded-full bg-muted" />
            <span className="size-1.5 rounded-full bg-muted" />
          </span>
          <span className="text-[11px] text-muted">typing…</span>
        </motion.div>
      )}
    </div>
  );
}
