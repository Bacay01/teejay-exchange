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
    localStorage.setItem(KEY, JSON.stringify(list.slice(0, 60)));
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

// Demo requests so the admin pages have something to show. Clearly fake names.
export function loadDemo() {
  const now = Date.now();
  const h = 3600e3;
  const demo = [
    { code: "TJ-DEMO-A2K7", name: "Demo Customer One", phone: "2348000000001", email: "", relation: "Mum", recipientName: "", age: "60 and over", occasion: "Birthday", country: "United Kingdom", city: "London", neededBy: "", budget: "₦80,000 – ₦150,000", likes: "Loves gardening and soft scarves.", photos: 0, status: "received", createdAt: now - 2 * h },
    { code: "TJ-DEMO-B8QP", name: "Demo Customer Two", phone: "2348000000002", email: "", relation: "Partner", recipientName: "", age: "Adult (20–59)", occasion: "Valentine's", country: "Canada", city: "Toronto", neededBy: "", budget: "₦150,000 – ₦300,000", likes: "Perfume, gold jewellery.", photos: 1, status: "received", createdAt: now - 26 * h },
    { code: "TJ-DEMO-C4MX", name: "Demo Customer Three", phone: "2348000000003", email: "", relation: "Friend", recipientName: "", age: "Adult (20–59)", occasion: "Graduation", country: "United States", city: "Houston", neededBy: "", budget: "₦30,000 – ₦80,000", likes: "", photos: 0, status: "picked", createdAt: now - 72 * h, times: { options: now - 60 * h, picked: now - 50 * h } },
    { code: "TJ-DEMO-D9RT", name: "Demo Customer Four", phone: "2348000000004", email: "", relation: "Child", recipientName: "", age: "Child (3–12)", occasion: "Just because", country: "Ireland", city: "Dublin", neededBy: "", budget: "Under ₦30,000", likes: "Dinosaurs and Lego.", photos: 0, status: "shipped", createdAt: now - 140 * h, times: { options: now - 130 * h, picked: now - 120 * h, bought: now - 110 * h, shipped: now - 70 * h } },
  ];
  const keep = readAll().filter((r) => !r.code.startsWith("TJ-DEMO-"));
  writeAll([...keep, ...demo].sort((a, b) => b.createdAt - a.createdAt));
}

export function clearDemo() {
  writeAll(readAll().filter((r) => !r.code.startsWith("TJ-DEMO-")));
}
