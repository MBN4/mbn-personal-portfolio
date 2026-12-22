"use client";

import { useSyncExternalStore } from "react";

/** Motion preference: the visitor's saved choice, else their system setting. */
const KEY = "motion";
const listeners = new Set<() => void>();
const query = () => window.matchMedia("(prefers-reduced-motion: reduce)");

function subscribe(cb: () => void) {
  listeners.add(cb);
  const q = query();
  q.addEventListener("change", cb);
  return () => {
    listeners.delete(cb);
    q.removeEventListener("change", cb);
  };
}

function read() {
  try {
    const saved = localStorage.getItem(KEY);
    if (saved) return saved === "on";
  } catch {
    // Storage can be blocked; fall through to the system setting.
  }
  return !query().matches;
}

export function useMotion() {
  return useSyncExternalStore(subscribe, read, () => true);
}

export function setMotion(on: boolean) {
  try {
    localStorage.setItem(KEY, on ? "on" : "off");
  } catch {
    // Without storage the choice cannot be kept.
  }
  document.documentElement.dataset.motion = on ? "on" : "off";
  listeners.forEach((cb) => cb());
}
