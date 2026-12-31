"use client";

// The gift catalogue now comes from the database. The server loads it once per page and hands it to
// <GiftsProvider>; components read it with useGifts(). Changes only happen through the admin's
// server actions (app/allwell-tj/(panel)/gifts/actions.js), never in the browser.
import { createContext, createElement, useContext } from "react";

const EMPTY = [];
const GiftsContext = createContext(EMPTY);

export function GiftsProvider({ gifts, children }) {
  return createElement(GiftsContext.Provider, { value: gifts || EMPTY }, children);
}

export const useGifts = () => useContext(GiftsContext);
