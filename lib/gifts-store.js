"use client";

// MVP ONLY: the gift catalogue lives in this browser. With the backend it lives in the
// database, photos live on Cloudinary, and only the admin's server session can change it.
import { useSyncExternalStore } from "react";
import { SAMPLE_GIFTS } from "./sample-gifts";

const KEY = "tj.gifts.v1";
const EVENT = "tj-gifts";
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
  } catch {
    return false; // usually: storage full because of photos
  }
  window.dispatchEvent(new Event(EVENT));
  return true;
}

const subscribe = (cb) => {
  window.addEventListener("storage", cb);
  window.addEventListener(EVENT, cb);
  return () => {
    window.removeEventListener("storage", cb);
    window.removeEventListener(EVENT, cb);
  };
};

export const useGifts = () => useSyncExternalStore(subscribe, readAll, () => EMPTY);
export const getGift = (id) => readAll().find((g) => g.id === id) || null;

export function saveGift(gift) {
  const list = readAll();
  const exists = list.some((g) => g.id === gift.id);
  const next = exists ? list.map((g) => (g.id === gift.id ? { ...g, ...gift, updatedAt: Date.now() } : g)) : [{ ...gift, createdAt: Date.now() }, ...list];
  return writeAll(next);
}

export const removeGift = (id) => writeAll(readAll().filter((g) => g.id !== id));
export const setVisible = (id, visible) => writeAll(readAll().map((g) => (g.id === id ? { ...g, visible } : g)));

export function newGiftId() {
  const a = "abcdefghijkmnpqrstuvwxyz23456789";
  const r = crypto.getRandomValues(new Uint8Array(8));
  return "g-" + Array.from(r, (b) => a[b % a.length]).join("");
}

export function loadDemoGifts() {
  const now = Date.now();
  const demo = SAMPLE_GIFTS.map((g, i) => ({ ...g, inStock: true, visible: true, store: "Other", sample: true, createdAt: now - i * 36e5 }));
  const keep = readAll().filter((g) => !g.id.startsWith("g-demo-"));
  writeAll([...demo, ...keep]);
}

// First visit on a device: fill the shop with the sample gifts once.
// After that (even if the admin deletes them all) it never refills by itself.
export function ensureCatalog() {
  try {
    if (localStorage.getItem(KEY) === null) return loadDemoGifts();
    // swap the old photo-less demo gifts for the new sample gifts
    if (readAll().some((g) => /^g-demo-\d+$/.test(g.id))) loadDemoGifts();
  } catch {}
}

export const clearDemoGifts = () => writeAll(readAll().filter((g) => !g.id.startsWith("g-demo-")));
