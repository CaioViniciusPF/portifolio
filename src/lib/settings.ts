import { useSyncExternalStore } from "react";

// Preferências do visitante. O script do layout aplica as salvas antes da primeira pintura.
const STORAGE_KEY = "settings";
const REDUCED_QUERY = "(prefers-reduced-motion: reduce)";

export interface Settings {
  reduced: boolean;
  comet: boolean;
  intro: boolean;
}

const DEFAULTS: Settings = { reduced: false, comet: true, intro: true };

let current: Settings | null = null;
const listeners = new Set<() => void>();

function stored(): Partial<Settings> {
  try {
    return JSON.parse(localStorage.getItem(STORAGE_KEY) ?? "{}") ?? {};
  } catch {
    return {};
  }
}

function resolve(): Settings {
  return { ...DEFAULTS, reduced: window.matchMedia(REDUCED_QUERY).matches, ...stored() };
}

export function getSettings(): Settings {
  return (current ??= resolve());
}

export const isReduced = () => getSettings().reduced;

function apply(next: Settings) {
  current = next;
  document.documentElement.dataset.motion = next.reduced ? "reduced" : "full";
  listeners.forEach((listener) => listener());
}

export function updateSettings(change: Partial<Settings>) {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify({ ...stored(), ...change }));
  } catch {
    // Sem armazenamento, a escolha vale só até fechar a página.
  }
  apply({ ...getSettings(), ...change });
}

function subscribe(listener: () => void) {
  const query = window.matchMedia(REDUCED_QUERY);
  // Quem nunca mexeu no movimento continua seguindo o sistema.
  const followSystem = () => {
    if (stored().reduced === undefined && getSettings().reduced !== query.matches)
      apply({ ...getSettings(), reduced: query.matches });
  };
  listeners.add(listener);
  query.addEventListener("change", followSystem);
  return () => {
    listeners.delete(listener);
    query.removeEventListener("change", followSystem);
  };
}

export const useSettings = () => useSyncExternalStore(subscribe, getSettings, () => DEFAULTS);
