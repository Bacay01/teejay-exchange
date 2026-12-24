"use client";

import { useSyncExternalStore } from "react";

// MVP ONLY. With the backend, the admin signs in with email + password + a second code,
// gets a secure httpOnly cookie, and the SERVER checks that cookie on every admin action.
// Hiding pages in the browser is not security; it's only for the demo.
const KEY = "tj.admin.v1";
const EVENT = "tj-admin";

const read = () => {
  try {
    return localStorage.getItem(KEY);
  } catch {
    return null;
  }
};
const subscribe = (cb) => {
  window.addEventListener("storage", cb);
  window.addEventListener(EVENT, cb);
  return () => {
    window.removeEventListener("storage", cb);
    window.removeEventListener(EVENT, cb);
  };
};

export const useAdmin = () => useSyncExternalStore(subscribe, read, () => null);

export function adminSignIn(email) {
  try {
    localStorage.setItem(KEY, email);
  } catch {}
  window.dispatchEvent(new Event(EVENT));
}

export function adminSignOut() {
  try {
    localStorage.removeItem(KEY);
  } catch {}
  window.dispatchEvent(new Event(EVENT));
}
