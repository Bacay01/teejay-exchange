"use client";

// MVP ONLY: customer reviews live in this browser. With the backend, the admin adds
// real reviews from real customers (with their permission) and they're saved in the database.
import { useSyncExternalStore } from "react";

const KEY = "tj.reviews.v1";
const EVENT = "tj-reviews";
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
    localStorage.setItem(KEY, JSON.stringify(list));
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

export const useReviews = () => useSyncExternalStore(subscribe, readAll, () => EMPTY);

export function addReview(r) {
  const id = "r-" + Array.from(crypto.getRandomValues(new Uint8Array(6)), (b) => b.toString(36)).join("");
  writeAll([{ ...r, id, sample: false, createdAt: Date.now() }, ...readAll()]);
}
export const removeReview = (id) => writeAll(readAll().filter((r) => r.id !== id));

// Placeholders so the slider can be seen before real reviews exist.
// They are always labelled "Sample" on the site. Replace them with real ones.
const SAMPLES = [
  { quote: "Replace this with a real review from a happy customer: what they sent, who it was for and how it went.", name: "Sample review", place: "Add their city" },
  { quote: "Ask customers for one or two lines after delivery on WhatsApp, then add them in Admin → Settings → Reviews.", name: "Sample review", place: "Add their city" },
  { quote: "Real names and places build trust. Only post reviews customers agreed to share.", name: "Sample review", place: "Add their city" },
];
export function loadSampleReviews() {
  const now = Date.now();
  writeAll([...readAll().filter((r) => !r.sample), ...SAMPLES.map((r, i) => ({ ...r, id: `r-sample-${i}`, sample: true, createdAt: now - i }))]);
}
export const clearSampleReviews = () => writeAll(readAll().filter((r) => !r.sample));
export function ensureReviews() {
  try {
    if (localStorage.getItem(KEY) === null) loadSampleReviews();
  } catch {}
}
