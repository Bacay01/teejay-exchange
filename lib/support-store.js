"use client";

// MVP ONLY: support chats live in this browser, and every open tab sees changes live
// (try the shop in one tab and Admin → Support in another). With the backend they move
// to the database: customers can only read chats tied to their session, and only the
// admin can read all of them.
import { useSyncExternalStore } from "react";

const KEY = "tj.support.v1";
const MINE = "tj.support.mine.v1"; // chat ids this browser started (for guests)
const EVENT = "tj-support";
const EMPTY = [];
let cache = { raw: undefined, list: EMPTY };

function readAll() {
  let raw = null;
  try {
    raw = localStorage.getItem(KEY);
  } catch {}
  if (raw !== cache.raw) {
    try {
      cache = { raw, list: raw ? JSON.parse(raw) : EMPTY };
    } catch {
      cache = { raw, list: EMPTY };
    }
  }
  return cache.list;
}
function writeAll(list) {
  try {
    localStorage.setItem(KEY, JSON.stringify(list.slice(0, 100)));
  } catch {}
  window.dispatchEvent(new Event(EVENT));
}
const subscribe = (cb) => {
  window.addEventListener("storage", cb);
  window.addEventListener(EVENT, cb);
  return () => {
    window.removeEventListener("storage", cb);
    window.removeEventListener(EVENT, cb);
  };
};

export const useChats = () => useSyncExternalStore(subscribe, readAll, () => EMPTY);

const rid = (n) => {
  const a = "abcdefghijkmnpqrstuvwxyz23456789";
  return Array.from(crypto.getRandomValues(new Uint8Array(n)), (b) => a[b % a.length]).join("");
};
const patch = (id, fn) => writeAll(readAll().map((c) => (c.id === id ? fn(c) : c)));
const msg = (from, text, extra = {}) => ({ id: `m-${rid(8)}`, from, text, at: Date.now(), ...extra });

export function myChatIds() {
  try {
    return JSON.parse(localStorage.getItem(MINE) || "[]");
  } catch {
    return [];
  }
}

export function startChat({ topic, ref, name, phone, body }) {
  const id = `c-${rid(10)}`;
  const now = Date.now();
  const first = name.split(" ")[0];
  const chat = {
    id, topic, ref, status: "open", priority: "normal",
    customer: { name, phone: phone.replace(/\D/g, "") },
    createdAt: now, updatedAt: now, firstReplyAt: null, rating: null,
    seen: { customer: now, agent: 0 }, typing: { customer: 0, agent: 0 },
    messages: [
      msg("customer", body),
      msg("bot", `Thanks ${first}, you're through to TeeJay Exchange. We'll reply right here, so keep this chat open or come back to it from the Help button.`, { at: now + 1 }),
    ],
  };
  writeAll([chat, ...readAll()]);
  try {
    localStorage.setItem(MINE, JSON.stringify([id, ...myChatIds()].slice(0, 30)));
  } catch {}
  return id;
}

export function customerSend(id, text) {
  patch(id, (c) => ({
    ...c,
    messages: [...c.messages, msg("customer", text)],
    // a reply after "solved" reopens the chat
    status: c.status === "solved" ? "open" : c.status === "pending" ? "open" : c.status,
    ...(c.status === "solved" ? { rating: null } : {}),
    updatedAt: Date.now(),
    seen: { ...c.seen, customer: Date.now() },
    typing: { ...c.typing, customer: 0 },
  }));
}

export function agentSend(id, text) {
  patch(id, (c) => ({
    ...c,
    messages: [...c.messages, msg("agent", text)],
    firstReplyAt: c.firstReplyAt ?? Date.now(),
    status: c.status === "open" ? "pending" : c.status, // waiting on the customer now
    updatedAt: Date.now(),
    seen: { ...c.seen, agent: Date.now() },
    typing: { ...c.typing, agent: 0 },
  }));
}

const NOTE = { open: "Marked as open", pending: "Waiting for the customer", solved: "Marked as solved" };
export function agentUpdate(id, { status, priority }) {
  patch(id, (c) => ({
    ...c,
    ...(status ? { status } : {}),
    ...(priority ? { priority } : {}),
    messages: [
      ...c.messages,
      ...(status && status !== c.status ? [msg("system", NOTE[status])] : []),
      ...(priority && priority !== c.priority ? [msg("system", `Priority set to ${priority}`)] : []),
    ],
    updatedAt: Date.now(),
  }));
}

export const markSeen = (id, who) => patch(id, (c) => (c.seen?.[who] >= (c.messages.at(-1)?.at || 0) ? c : { ...c, seen: { ...c.seen, [who]: Date.now() } }));
export const setTyping = (id, who) => patch(id, (c) => ({ ...c, typing: { ...c.typing, [who]: Date.now() } }));
export const rateChat = (id, rating) => patch(id, (c) => ({ ...c, rating, messages: [...c.messages, msg("system", `Rated ${rating} out of 5`)] }));

export const TYPING_MS = 4000;
export const isTyping = (c, who) => Date.now() - (c?.typing?.[who] || 0) < TYPING_MS;
export const unreadFor = (c, who) =>
  c.messages.filter((m) => (who === "agent" ? m.from === "customer" : m.from === "agent") && m.at > (c.seen?.[who] || 0)).length;
