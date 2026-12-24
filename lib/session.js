"use client";

import { useSyncExternalStore } from "react";

// MVP ONLY: the signed-in customer is kept on this phone. With the backend this becomes
// a secure httpOnly cookie that the browser's JavaScript can't read or change.
const KEY = "tj.user.v1";
const EVENT = "tj-session";

let cache = { raw: undefined, value: null };

function read() {
  let raw = null;
  try {
    raw = localStorage.getItem(KEY);
  } catch {}
  if (raw !== cache.raw) {
    try {
      cache = { raw, value: raw ? JSON.parse(raw) : null };
    } catch {
      cache = { raw, value: null };
    }
  }
  return cache.value;
}

function subscribe(cb) {
  window.addEventListener("storage", cb);
  window.addEventListener(EVENT, cb);
  return () => {
    window.removeEventListener("storage", cb);
    window.removeEventListener(EVENT, cb);
  };
}

export function useUser() {
  return useSyncExternalStore(subscribe, read, () => null);
}

export function signIn(user) {
  try {
    localStorage.setItem(KEY, JSON.stringify(user));
  } catch {}
  window.dispatchEvent(new Event(EVENT));
}

export function signOut() {
  try {
    localStorage.removeItem(KEY);
  } catch {}
  window.dispatchEvent(new Event(EVENT));
}

const ACCOUNTS = "tj.accounts.v1";
const key = (phone) => phone.replace(/\D/g, "").slice(-10);

export function saveAccount(user) {
  try {
    const all = JSON.parse(localStorage.getItem(ACCOUNTS) || "{}");
    all[key(user.phone)] = user;
    localStorage.setItem(ACCOUNTS, JSON.stringify(all));
  } catch {}
}

export function getAccount(phone) {
  try {
    return JSON.parse(localStorage.getItem(ACCOUNTS) || "{}")[key(phone)] || null;
  } catch {
    return null;
  }
}

const noop = () => () => {};
// true once the page is running in the browser, so we never flash the wrong screen
export function useHydrated() {
  return useSyncExternalStore(noop, () => true, () => false);
}
