"use client";

import { useEffect, useId, useRef, useState } from "react";
import { useTheme } from "next-themes";
import { updateSettings, useSettings } from "@/lib/settings";
import { eclipse } from "@/lib/theme-transition";
import type { SettingsContent } from "@/types";
import { Text } from "./Text";

const THEMES = ["light", "dark", "system"] as const;

interface SwitchProps {
  id: string;
  label: string;
  hint: string;
  checked: boolean;
  onChange: (checked: boolean) => void;
}

function Switch({ id, label, hint, checked, onChange }: SwitchProps) {
  return (
    <div className="flex items-center justify-between gap-4">
      <div className="min-w-0">
        <Text
          as="label"
          id={`${id}-label`}
          htmlFor={id}
          text={label}
          className="block font-medium"
        />
        <Text
          as="p"
          id={`${id}-hint`}
          text={hint}
          className="text-sm leading-snug text-text-muted"
        />
      </div>
      <button
        id={id}
        type="button"
        role="switch"
        aria-checked={checked}
        aria-describedby={`${id}-hint`}
        onClick={() => onChange(!checked)}
        className="switch"
      >
        <span aria-hidden className="switch-sun" />
      </button>
    </div>
  );
}

function ThemePicker({ content }: { content: SettingsContent["theme"] }) {
  const { theme, resolvedTheme, setTheme } = useTheme();
  const [mounted, setMounted] = useState(false);
  const name = useId();
  useEffect(() => setMounted(true), []);
  const selected = mounted ? THEMES.findIndex((option) => option === theme) : 0;

  const choose = (option: (typeof THEMES)[number], origin: Element) => {
    const system = window.matchMedia("(prefers-color-scheme: dark)").matches ? "dark" : "light";
    const next = option === "system" ? system : option;
    if (next === resolvedTheme) setTheme(option);
    else eclipse(origin, () => setTheme(option));
  };

  return (
    <fieldset>
      <Text as="legend" text={content.label} className="mb-2 font-medium" />
      <div className="segmented" style={{ "--i": selected } as React.CSSProperties}>
        <span aria-hidden className="segmented-pill" />
        {THEMES.map((option, i) => (
          <label key={option} data-selected={selected === i}>
            <input
              type="radio"
              name={name}
              value={option}
              checked={selected === i}
              onChange={(event) => choose(option, event.currentTarget.parentElement!)}
              className="sr-only"
            />
            <Text text={content[option]} />
          </label>
        ))}
      </div>
    </fieldset>
  );
}

interface SettingsMenuProps {
  content: SettingsContent;
  // Para onde o painel cresce a partir do botão.
  side?: "down" | "up";
  className?: string;
}

export default function SettingsMenu({
  content,
  side = "down",
  className = "",
}: SettingsMenuProps) {
  const [open, setOpen] = useState(false);
  const rootRef = useRef<HTMLDivElement>(null);
  const triggerRef = useRef<HTMLButtonElement>(null);
  const bodyRef = useRef<HTMLDivElement>(null);
  const id = useId();
  const { reduced, comet, intro } = useSettings();

  // O painel tem a altura do conteúdo, inclusive quando o idioma muda.
  useEffect(() => {
    const body = bodyRef.current!;
    const observer = new ResizeObserver(() =>
      rootRef.current?.style.setProperty("--panel-height", `${body.offsetHeight + 2}px`)
    );
    observer.observe(body);
    return () => observer.disconnect();
  }, []);

  useEffect(() => {
    if (!open) return;
    const onPointer = (event: PointerEvent) => {
      if (event.target instanceof Node && !rootRef.current?.contains(event.target)) setOpen(false);
    };
    const onKey = (event: KeyboardEvent) => {
      if (event.key !== "Escape") return;
      setOpen(false);
      triggerRef.current?.focus();
    };
    const onFocus = (event: FocusEvent) => {
      if (event.target instanceof Node && !rootRef.current?.contains(event.target)) setOpen(false);
    };
    const startedAt = window.scrollY;
    const onScroll = () => {
      if (Math.abs(window.scrollY - startedAt) > 80) setOpen(false);
    };
    window.addEventListener("scroll", onScroll, { passive: true });
    document.addEventListener("pointerdown", onPointer);
    document.addEventListener("keydown", onKey);
    document.addEventListener("focusin", onFocus);
    return () => {
      window.removeEventListener("scroll", onScroll);
      document.removeEventListener("pointerdown", onPointer);
      document.removeEventListener("keydown", onKey);
      document.removeEventListener("focusin", onFocus);
    };
  }, [open]);

  return (
    <div ref={rootRef} data-open={open} data-side={side} className={`settings ${className}`}>
      <div className="settings-surface">
        <button
          ref={triggerRef}
          type="button"
          aria-expanded={open}
          aria-controls={id}
          aria-label={open ? content.close : content.title}
          onClick={() => setOpen((value) => !value)}
          className="fill settings-trigger"
        >
          <svg aria-hidden viewBox="0 0 24 24" className="settings-icon" data-icon="sliders">
            <path d="M4 8.5h16M4 15.5h16" />
            <circle cx="9" cy="8.5" r="2.5" />
            <circle cx="15" cy="15.5" r="2.5" />
          </svg>
          <svg aria-hidden viewBox="0 0 24 24" className="settings-icon" data-icon="close">
            <path d="M6.5 6.5l11 11M17.5 6.5l-11 11" />
          </svg>
        </button>

        <div
          id={id}
          ref={bodyRef}
          role="group"
          aria-label={content.title}
          inert={!open}
          className="settings-body"
        >
          <Text
            as="p"
            text={content.title}
            className="settings-title font-display text-xl font-bold"
          />
          <ThemePicker content={content.theme} />
          <Switch
            id={`${id}-motion`}
            {...content.motion}
            checked={!reduced}
            onChange={(on) => updateSettings({ reduced: !on })}
          />
          <div inert={reduced} className="settings-extras">
            <div className="settings-mouse">
              <Switch
                id={`${id}-comet`}
                {...content.comet}
                checked={comet && !reduced}
                onChange={(on) => updateSettings({ comet: on })}
              />
            </div>
            <Switch
              id={`${id}-intro`}
              label={content.intro.label}
              hint={content.intro.hint}
              checked={intro && !reduced}
              onChange={(on) => updateSettings({ intro: on })}
            />
          </div>
        </div>
      </div>
    </div>
  );
}
