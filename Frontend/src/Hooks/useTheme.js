import { useSyncExternalStore } from "react";

const KEY = "theme";
const listeners = new Set();

// the source of truth is the "dark" class on <html>
// (index.html sets it before the page paints)
const readDark = () => document.documentElement.classList.contains("dark");

const subscribe = (callback) => {
  listeners.add(callback);
  return () => listeners.delete(callback);
};

export const setDark = (dark) => {
  document.documentElement.classList.toggle("dark", dark);
  try {
    localStorage.setItem(KEY, dark ? "dark" : "light");
  } catch {
    /* storage blocked: the theme still changes for this visit */
  }
  listeners.forEach((listener) => listener());
};

// Every component that calls this re-renders when the theme changes,
// so the navbar button and the Landing page always agree.
export const useTheme = () => {
  const dark = useSyncExternalStore(subscribe, readDark, () => false);
  return { dark, toggle: () => setDark(!dark), setDark };
};