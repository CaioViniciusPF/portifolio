"use client";

import { createContext, useContext, useEffect, useState, type ReactNode } from "react";
import type { Locale } from "@/types";

interface LanguageContextValue {
  locale: Locale;
  // Quantas vezes a pessoa trocou de idioma: a restauração do idioma salvo não anima.
  switches: number;
  toggleLocale: () => void;
}

const LanguageContext = createContext<LanguageContextValue>({
  locale: "pt",
  switches: 0,
  toggleLocale: () => {},
});

export function LanguageProvider({ children }: { children: ReactNode }) {
  const [{ locale, switches }, setLanguage] = useState<{
    locale: Locale;
    switches: number;
  }>({ locale: "pt", switches: 0 });

  useEffect(() => {
    if (localStorage.getItem("locale") === "en") {
      setLanguage({ locale: "en", switches: 0 });
      document.documentElement.lang = "en";
    }
  }, []);

  const toggleLocale = () => {
    const next: Locale = locale === "pt" ? "en" : "pt";
    localStorage.setItem("locale", next);
    document.documentElement.lang = next === "pt" ? "pt-BR" : "en";
    setLanguage({ locale: next, switches: switches + 1 });
  };

  return (
    <LanguageContext.Provider value={{ locale, switches, toggleLocale }}>
      {children}
    </LanguageContext.Provider>
  );
}

export const useLanguage = () => useContext(LanguageContext);
