import { useEffect, useSyncExternalStore } from "react";
import { english } from "./english";
import { translateDynamicMessage } from "./dynamicMessages";

export type Language = "vi" | "en";
const storageKey = "emobility.language";
const listeners = new Set<() => void>();

function savedLanguage(): Language {
  try {
    return globalThis.localStorage?.getItem(storageKey) === "en" ? "en" : "vi";
  } catch {
    return "vi";
  }
}

let language = savedLanguage();

function subscribe(listener: () => void) {
  listeners.add(listener);
  return () => {
    listeners.delete(listener);
  };
}

const currentLanguage = () => language;

export function useLanguage() {
  const selected = useSyncExternalStore<Language>(
    subscribe,
    currentLanguage,
    () => "vi",
  );
  useEffect(() => {
    document.documentElement.lang = selected;
  }, [selected]);
  return selected;
}

export function changeLanguage(next: Language) {
  if (language === next) return;
  language = next;
  try {
    globalThis.localStorage?.setItem(storageKey, next);
  } catch {
    // The switch also works when browser storage is unavailable.
  }
  for (const listener of listeners) listener();
}

export const locale = () => (language === "en" ? "en-GB" : "vi-VN");

/** Translate interface copy, preserving whitespace around inline fragments. */
export function t(source: string): string {
  if (language === "vi" || !source.trim()) return source;
  const key = source.trim();
  const translated = english.get(key);
  if (!translated) return translateDynamicMessage(source);
  const start = source.indexOf(key);
  return source.slice(0, start) + translated + source.slice(start + key.length);
}
