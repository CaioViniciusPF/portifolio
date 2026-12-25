"use client";

import { useRef, useEffect, useState } from "react";
import { useTheme } from "next-themes";
import { useLenis } from "lenis/react";
import { gsap, useGSAP } from "@/lib/gsap";
import { isHeroReady } from "@/components/atlas/store";
import { isReduced } from "@/lib/settings";
import { eclipse } from "@/lib/theme-transition";
import type { NavLink, SettingsContent } from "@/types";
import { useLanguage } from "./LanguageProvider";
import SettingsMenu from "./SettingsMenu";
import { Text } from "./Text";

function LanguageToggle() {
  const { locale, toggleLocale } = useLanguage();
  const isPt = locale === "pt";

  return (
    <button
      onClick={toggleLocale}
      aria-label={isPt ? "Switch to English" : "Mudar para português"}
      className="fill round-button font-mono text-sm"
    >
      <Text text={isPt ? "EN" : "PT"} />
    </button>
  );
}

function ThemeToggle() {
  const [mounted, setMounted] = useState(false);
  const { resolvedTheme, setTheme } = useTheme();
  const btnRef = useRef<HTMLButtonElement>(null);

  useEffect(() => setMounted(true), []);

  if (!mounted) return <div className="h-11 w-11" />;

  const isDark = resolvedTheme === "dark";

  const handleClick = () => {
    eclipse(btnRef.current!, () => setTheme(isDark ? "light" : "dark"));
  };

  return (
    <button
      ref={btnRef}
      onClick={handleClick}
      aria-label={isDark ? "Ativar modo claro" : "Ativar modo escuro"}
      className="fill round-button"
    >
      <svg viewBox="-13 -13 26 26" aria-hidden className="h-6 w-6 overflow-hidden">
        <circle r="11.5" className="eclipse-rays" />
        <circle r="8" className="fill-accent" />
        <circle r="7" className="eclipse-moon" />
      </svg>
    </button>
  );
}

interface ResumeButtonProps {
  label: string;
  className?: string;
  onClick?: () => void;
}

function CurriculoButton({ label, className = "", onClick }: ResumeButtonProps) {
  return (
    <a
      href="/Caio_Vinicius_Curriculo.pdf"
      target="_blank"
      rel="noopener noreferrer"
      onClick={onClick}
      className={`fill resume-button items-center gap-2 rounded border border-accent font-mono text-sm text-accent ${className}`}
    >
      <Text text={label} />
      <svg
        aria-hidden
        className="h-3.5 w-3.5"
        fill="none"
        viewBox="0 0 24 24"
        stroke="currentColor"
      >
        <path
          strokeLinecap="round"
          strokeLinejoin="round"
          strokeWidth={2}
          d="M10 6H6a2 2 0 00-2 2v10a2 2 0 002 2h10a2 2 0 002-2v-4M14 4h6m0 0v6m0-6L10 14"
        />
      </svg>
    </a>
  );
}

let hasAnimated = false;

interface NavbarProps {
  links: NavLink[];
  resumeLabel: string;
  settings: SettingsContent;
}

export default function Navbar({ links, resumeLabel, settings }: NavbarProps) {
  const navRef = useRef<HTMLElement>(null);
  const [scrolled, setScrolled] = useState(false);
  const [menuOpen, setMenuOpen] = useState(false);
  const [activeHref, setActiveHref] = useState<string | null>(null);
  const lenis = useLenis();

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 40);
    // Lido depois de montar: o servidor não sabe a rolagem, e a diferença quebrava a hidratação.
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  useEffect(() => {
    const sections = ["#hero", ...links.map((link) => link.href)]
      .map((href) => document.querySelector<HTMLElement>(href))
      .filter((el): el is HTMLElement => !!el);
    if (!sections.length) return;

    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            setActiveHref(entry.target.id === "hero" ? null : `#${entry.target.id}`);
          }
        });
      },
      { rootMargin: "-45% 0px -45% 0px" }
    );

    sections.forEach((el) => observer.observe(el));
    return () => observer.disconnect();
  }, [links]);

  useEffect(() => {
    if (lenis) {
      if (menuOpen) lenis.stop();
      else lenis.start();
      return () => lenis.start();
    }

    if (menuOpen) document.body.style.overflow = "hidden";
    else document.body.style.overflow = "";
    return () => {
      document.body.style.overflow = "";
    };
  }, [menuOpen, lenis]);

  useGSAP(
    () => {
      if (hasAnimated) {
        gsap.set(navRef.current, { y: 0, opacity: 1 });
      }
    },
    { scope: navRef, dependencies: [] }
  );

  useEffect(() => {
    const enter = () => {
      hasAnimated = true;
      gsap.to(navRef.current, {
        y: 0,
        opacity: 1,
        duration: isReduced() ? 0 : 0.6,
        ease: "power3.out",
      });
    };
    if (isHeroReady()) enter();
    window.addEventListener("hero:ready", enter);
    return () => {
      window.removeEventListener("hero:ready", enter);
    };
  }, []);

  const closeMenu = () => setMenuOpen(false);

  return (
    <>
      <nav
        ref={navRef}
        style={{ opacity: 0, transform: "translateY(-60px)" }}
        className={`fixed top-0 left-0 right-0 z-50 transition-colors duration-300 ${
          scrolled || menuOpen ? "nav-solid" : "border-b border-transparent"
        }`}
      >
        <div className="wrap flex items-center justify-between gap-4 py-3">
          <a
            href="#"
            onClick={closeMenu}
            className="logo font-mono text-accent font-bold text-lg tracking-wider"
          >
            <span>&lt;</span>CaioVini <span>/&gt;</span>
          </a>

          <ul className="hidden lg:flex items-center gap-8">
            {links.map((link) => {
              const isActive = activeHref === link.href;
              return (
                <li key={link.href}>
                  <a
                    href={link.href}
                    className={`nav-link relative transition-colors duration-300 ${
                      isActive ? "text-accent" : "text-text-muted hover:text-accent"
                    }`}
                  >
                    <Text text={link.label} />
                    <span data-active={isActive} className="nav-line" />
                  </a>
                </li>
              );
            })}
          </ul>

          <div className="flex items-center gap-2">
            <CurriculoButton
              label={resumeLabel}
              className="mr-2 hidden px-4 py-2.5 lg:inline-flex"
            />
            <LanguageToggle />
            <ThemeToggle />
            <SettingsMenu content={settings} className="hidden lg:block" />
            <button
              className="lg:hidden flex h-11 w-11 flex-col items-center justify-center gap-1.5"
              onClick={() => setMenuOpen((prev) => !prev)}
              aria-expanded={menuOpen}
              aria-label={menuOpen ? "Fechar menu" : "Abrir menu"}
            >
              <span
                className={`block w-6 h-0.5 bg-accent transition-all duration-300 origin-center ${
                  menuOpen ? "rotate-45 translate-y-2" : ""
                }`}
              />
              <span
                className={`block w-6 h-0.5 bg-accent transition-all duration-300 ${
                  menuOpen ? "opacity-0" : ""
                }`}
              />
              <span
                className={`block w-6 h-0.5 bg-accent transition-all duration-300 origin-center ${
                  menuOpen ? "-rotate-45 -translate-y-2" : ""
                }`}
              />
            </button>
          </div>
        </div>
      </nav>

      <div
        data-lenis-prevent
        data-open={menuOpen}
        inert={!menuOpen}
        className="mobile-menu fixed inset-0 z-40 flex flex-col items-center justify-center gap-8 bg-background lg:hidden"
      >
        {links.map((link, i) => (
          <a
            key={link.href}
            href={link.href}
            onClick={closeMenu}
            style={{ "--i": i } as React.CSSProperties}
            className="mobile-item font-display text-4xl font-bold text-text-main hover:text-accent"
          >
            <Text text={link.label} />
          </a>
        ))}
        <div className="mobile-item mt-4" style={{ "--i": links.length } as React.CSSProperties}>
          <CurriculoButton
            label={resumeLabel}
            className="inline-flex px-6 py-3"
            onClick={closeMenu}
          />
        </div>
        <div
          className="mobile-item absolute bottom-5 right-5"
          style={{ "--i": links.length + 1 } as React.CSSProperties}
        >
          <SettingsMenu content={settings} side="up" />
        </div>
      </div>
    </>
  );
}
