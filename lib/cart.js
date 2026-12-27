"use client";

// The cart only ever holds gift IDs, quantities, the delivery choice and any personalisation text. Prices are looked up fresh,
// and at checkout the SERVER works out the total from its own prices.
import { useSyncExternalStore } from "react";

const CART = "tj.cart.v1";
const SAVED = "tj.saved.v1";
const EVENT = "tj-cart";
const EMPTY = [];
const caches = {};

function read(key) {
  let raw = null;
  try {
    raw = localStorage.getItem(key);
  } catch {}
  const c = caches[key];
  if (!c || c.raw !== raw) {
    let list = EMPTY;
    try {
      list = raw ? JSON.parse(raw) : EMPTY;
    } catch {}
    caches[key] = { raw, list };
  }
  return caches[key].list;
}
function write(key, list) {
  try {
    localStorage.setItem(key, JSON.stringify(list));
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

export const useCart = () => useSyncExternalStore(subscribe, () => read(CART), () => EMPTY);
export const useSaved = () => useSyncExternalStore(subscribe, () => read(SAVED), () => EMPTY);


// One line per gift, delivery choice AND personalisation (two mugs with different names are two lines).
export const lineKey = (x) => `${x.id}:${x.delivery || "standard"}:${x.note || ""}`;

export function addToCart(id, qty = 1, delivery = "standard", note = "") {
  const list = read(CART);
  const clean = String(note).trim().slice(0, 120);
  const key = lineKey({ id, delivery, note: clean });
  const hit = list.find((x) => lineKey(x) === key);
  write(CART, hit ? list.map((x) => (lineKey(x) === key ? { ...x, qty: Math.min(10, x.qty + qty) } : x)) : [...list, { id, qty: Math.min(10, qty), delivery, note: clean }]);
}
export const setQty = (key, qty) =>
  write(CART, qty <= 0 ? read(CART).filter((x) => lineKey(x) !== key) : read(CART).map((x) => (lineKey(x) === key ? { ...x, qty: Math.min(10, qty) } : x)));
export const clearCart = () => write(CART, []);

export function toggleSaved(id) {
  const list = read(SAVED);
  write(SAVED, list.includes(id) ? list.filter((x) => x !== id) : [...list, id]);
}
