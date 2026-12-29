"use client";

// MVP ONLY. Requests live in this browser until the backend is ready.
// Every function here becomes a server call later: the server will look requests
// up by code AND phone, rate-limit lookups, and check that only the admin can
// change a status or send gift options.
import { useSyncExternalStore } from "react";

const KEY = "tj.requests.v1";
const EVENT = "tj-requests";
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
    localStorage.setItem(KEY, JSON.stringify(list.slice(0, 200)));
  } catch {
    return false;
  }
  window.dispatchEvent(new Event(EVENT));
  return true;
}

function subscribe(cb) {
  window.addEventListener("storage", cb);
  window.addEventListener(EVENT, cb);
  return () => {
    window.removeEventListener("storage", cb);
    window.removeEventListener(EVENT, cb);
  };
}

export function useRequests() {
  return useSyncExternalStore(subscribe, readAll, () => EMPTY);
}

const tail = (d) => d.replace(/\D/g, "").slice(-9);

export function saveRequest(entry) {
  writeAll([entry, ...readAll()]);
}

export function findRequest(code, phoneDigits) {
  return readAll().find((r) => r.code === code && tail(r.phone) === tail(phoneDigits)) || null;
}

export function listByPhone(phoneDigits) {
  return readAll().filter((r) => tail(r.phone) === tail(phoneDigits));
}

export function updateRequest(code, patch) {
  const list = readAll().map((r) => (r.code === code ? { ...r, ...patch } : r));
  return writeAll(list);
}

export function setStatus(code, status) {
  const r = readAll().find((x) => x.code === code);
  if (!r) return false;
  return updateRequest(code, { status, times: { ...(r.times || {}), [status]: Date.now() } });
}

// Demo requests so the admin pages have something to show. Clearly fake names,
// and every code starts with TJ-DEMO- so they can be removed in one tap.
const DEMO_CITIES = [
  ["United Kingdom", "London"], ["United Kingdom", "Manchester"], ["United States", "Houston"],
  ["United States", "Atlanta"], ["Canada", "Toronto"], ["Ireland", "Dublin"], ["Germany", "Berlin"],
  ["Nigeria", "Lagos"], ["United Arab Emirates", "Dubai"], ["Ghana", "Accra"],
];
const DEMO_OCC = ["Birthday", "Birthday", "Valentine's", "Anniversary", "Wedding", "New baby", "Graduation", "Thank you", "Just because"];
const DEMO_REL = ["Family", "Friends", "White head", "Family", "Friends"];
const DEMO_BUDGET = ["Under ₦30,000", "₦30,000 – ₦80,000", "₦80,000 – ₦150,000", "₦150,000 – ₦300,000"];
const DEMO_GIFTS = [["Perfume gift set", 68000, "Amazon"], ["Silk scarf", 24000, "Shein"], ["Leather wallet", 41000, "eBay"], ["Flower bouquet", 52000, "Other"], ["Smart watch", 135000, "Amazon"], ["Teddy bear", 18000, "AliExpress"], ["Jewellery box", 47000, "Alibaba"]];
const STEPS = ["received", "options", "picked", "bought", "shipped", "delivered"];

export function loadDemo() {
  const now = Date.now();
  const day = 864e5;
  let seed = 7;
  const rnd = () => ((seed = (seed * 16807) % 2147483647) / 2147483647);
  const pick = (a) => a[Math.floor(rnd() * a.length)];
  const chars = "23456789ABCDEFGHJKLMNPQRSTUVWXYZ";
  const demo = [];
  for (let i = 0; i < 64; i++) {
    // more requests in recent weeks, a few spread over the year
    const age = i < 22 ? rnd() * 14 * day : i < 44 ? (14 + rnd() * 46) * day : (60 + rnd() * 300) * day;
    const createdAt = now - age - rnd() * 6 * 3600e3;
    const [country, city] = pick(DEMO_CITIES);
    const ageDays = age / day;
    const stage = ageDays < 1 ? 0 : ageDays < 3 ? Math.floor(rnd() * 3) : ageDays < 10 ? 2 + Math.floor(rnd() * 3) : 5;
    const status = STEPS[stage];
    const times = {};
    let t = createdAt;
    for (let s = 1; s <= stage; s++) {
      t += (0.2 + rnd() * 1.4) * day;
      times[STEPS[s]] = Math.min(t, now - 60e3);
    }
    const [title, price, store] = pick(DEMO_GIFTS);
    const options = stage >= 1 ? [{ id: `d${i}a`, title, price, store, note: "", photo: "" }] : undefined;
    const code = `TJ-DEMO-${Array.from({ length: 4 }, () => chars[Math.floor(rnd() * chars.length)]).join("")}`;
    demo.push({
      code, name: `Demo Customer ${i + 1}`, phone: `23480000${String(1000 + i).padStart(5, "0")}`, email: "",
      gender: pick(["Male", "Female"]), relation: pick(DEMO_REL), recipientName: "", age: pick(["Adult", "Adult", "Kids"]), occasion: pick(DEMO_OCC),
      country, city, neededBy: "", budget: pick(DEMO_BUDGET), likes: "", photos: 0,
      status, createdAt, times, options, chosen: stage >= 2 ? `d${i}a` : undefined,
    });
  }
  const keep = readAll().filter((r) => !r.code.startsWith("TJ-DEMO-"));
  writeAll([...keep, ...demo].sort((a, b) => b.createdAt - a.createdAt));
}

export function clearDemo() {
  writeAll(readAll().filter((r) => !r.code.startsWith("TJ-DEMO-")));
}
