import type { Atlas } from "./engine";

export const atlasStore: { current: Atlas | null } = { current: null };

let ready = false;

// O aviso fica registrado: com tudo em cache, o motor termina antes de o header começar a escutar.
export const isHeroReady = () => ready;

export function announceHero() {
  ready = true;
  window.dispatchEvent(new CustomEvent("hero:ready"));
}
