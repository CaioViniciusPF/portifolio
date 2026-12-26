"use client";

import { useEffect, useRef, useState } from "react";
import { useTheme } from "next-themes";
import { atlasStore } from "@/components/atlas/store";
import { eclipse } from "@/lib/theme-transition";
import {
  contrast,
  PALETTES,
  parsePalette,
  toCss,
  type Palette,
  type ThemeColors,
} from "./palettes";

const STORAGE_KEY = "palette-lab";
const ROLES: [keyof ThemeColors, string][] = [
  ["background", "Fundo"],
  ["text", "Texto"],
  ["accent", "Destaque"],
  ["wave1", "Degradê 1"],
  ["wave2", "Degradê 2"],
];

// Ferramenta de teste: só existe no `npm run dev`. Cores próprias, para não mudar junto com a paleta.
export default function PaletteLab() {
  const { resolvedTheme, setTheme } = useTheme();
  const [palette, setPalette] = useState<Palette>(PALETTES[0]);
  const [open, setOpen] = useState(true);
  const [message, setMessage] = useState("");
  const themeRef = useRef<HTMLButtonElement>(null);
  const theme = resolvedTheme === "dark" ? "dark" : "light";

  useEffect(() => {
    try {
      const saved = localStorage.getItem(STORAGE_KEY);
      if (saved) setPalette(JSON.parse(saved));
    } catch {
      // Sem armazenamento, começa pela atual.
    }
  }, []);

  useEffect(() => {
    const style = document.createElement("style");
    // A "Atual" é o próprio globals.css, sem nada por cima.
    style.textContent = palette === PALETTES[0] || palette.name === "Atual" ? "" : toCss(palette);
    document.head.append(style);
    atlasStore.current?.refreshColors();
    return () => style.remove();
  }, [palette]);

  const choose = (next: Palette) => {
    setPalette(next);
    setMessage("");
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(next));
    } catch {
      // A escolha vale até recarregar.
    }
  };

  const toggleTheme = () =>
    eclipse(themeRef.current ?? document.body, () => setTheme(theme === "dark" ? "light" : "dark"));

  const latest = useRef({ choose, toggleTheme });
  latest.current = { choose, toggleTheme };
  useEffect(() => {
    const onKey = (event: KeyboardEvent) => {
      if (event.ctrlKey || event.metaKey || event.altKey) return;
      if (event.target instanceof Element && event.target.closest("input, textarea")) return;
      const next = PALETTES[Number(event.key) - 1];
      if (next) latest.current.choose(next);
      else if (event.key.toLowerCase() === "t") latest.current.toggleTheme();
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, []);

  const paste = (text: string) => {
    const next = parsePalette(text);
    if (next) choose(next);
    else if (text.trim()) setMessage("Preciso de pelo menos 3 cores em hex.");
  };

  const edit = (role: keyof ThemeColors, value: string) =>
    choose({
      ...palette,
      name: palette.name.replace(/ \(editada\)$/, "") + " (editada)",
      [theme]: { ...palette[theme], [role]: value },
    });

  const copy = async () => {
    try {
      await navigator.clipboard.writeText(`/* ${palette.name} */\n${toCss(palette)}`);
      setMessage("Copiado. É só me mandar no chat.");
    } catch {
      setMessage("O navegador não deixou copiar.");
    }
  };

  const colors = palette[theme];
  const textContrast = contrast(colors.text, colors.background);
  const accentContrast = contrast(colors.accent, colors.background);

  return (
    <aside
      aria-label="Laboratório de paletas"
      data-lenis-prevent
      className="fixed bottom-4 right-4 z-[60] max-h-[calc(100dvh-6rem)] w-[17rem] overflow-y-auto rounded-lg border border-[#555] bg-[#1b1b1b] text-sm text-[#f2f2f2]"
    >
      <button
        type="button"
        aria-expanded={open}
        onClick={() => setOpen(!open)}
        className="flex min-h-11 w-full items-center justify-between px-4 font-medium"
      >
        <span>Paletas: {palette.name}</span>
        <span aria-hidden>{open ? "Fechar" : "Abrir"}</span>
      </button>

      {open && (
        <div className="space-y-4 px-4 pb-4">
          <ul className="space-y-1">
            {PALETTES.map((item, i) => (
              <li key={item.name}>
                <button
                  type="button"
                  aria-pressed={palette.name === item.name}
                  onClick={() => choose(item)}
                  className="flex min-h-9 w-full items-center gap-2 rounded px-2 hover:bg-[#333] aria-pressed:bg-[#444]"
                >
                  <span className="w-3 text-[#aaa]">{i + 1}</span>
                  <span className="flex overflow-hidden rounded">
                    {[
                      item.light.background,
                      item.light.accent,
                      item.dark.accent,
                      item.dark.background,
                    ].map((color, k) => (
                      <span key={k} className="h-5 w-4" style={{ background: color }} />
                    ))}
                  </span>
                  {item.name}
                </button>
              </li>
            ))}
          </ul>

          <button
            ref={themeRef}
            type="button"
            onClick={toggleTheme}
            className="min-h-9 w-full rounded border border-[#666] hover:bg-[#333]"
          >
            Ver no {theme === "dark" ? "claro" : "escuro"} (T)
          </button>

          <label className="block">
            <span className="mb-1 block">Colar paleta de um site</span>
            <input
              type="text"
              placeholder="Link ou códigos hex"
              onChange={(event) => paste(event.target.value)}
              className="min-h-9 w-full rounded border border-[#666] bg-[#111] px-2 text-[#f2f2f2] placeholder:text-[#999]"
            />
          </label>

          <fieldset>
            <legend className="mb-1">Ajustar o {theme === "dark" ? "escuro" : "claro"}</legend>
            {ROLES.map(([role, label]) => (
              <label key={role} className="flex min-h-8 items-center justify-between">
                {label}
                <span className="flex items-center gap-2 font-mono text-xs text-[#bbb]">
                  {colors[role]}
                  <input
                    type="color"
                    value={colors[role]}
                    onChange={(event) => edit(role, event.target.value)}
                    className="h-6 w-8 bg-transparent"
                  />
                </span>
              </label>
            ))}
          </fieldset>

          <p className="text-xs leading-relaxed text-[#bbb]">
            Leitura (mínimo 4.5): texto {textContrast.toFixed(1)}
            {textContrast < 4.5 ? ", baixo" : ""}; destaque {accentContrast.toFixed(1)}
            {accentContrast < 4.5 ? ", baixo" : ""}.
          </p>

          <button
            type="button"
            onClick={copy}
            className="min-h-9 w-full rounded bg-[#f2f2f2] font-medium text-[#111]"
          >
            Copiar esta paleta
          </button>
          <p role="status" className="text-xs text-[#bbb]">
            {message}
          </p>
        </div>
      )}
    </aside>
  );
}
