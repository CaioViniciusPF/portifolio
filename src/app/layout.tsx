import type { Metadata } from "next";
import {
  Bricolage_Grotesque,
  Instrument_Sans,
  JetBrains_Mono,
} from "next/font/google";
import "./globals.css";
import { ThemeProvider } from "@/components/ui/ThemeProvider";
import { LanguageProvider } from "@/components/ui/LanguageProvider";
import { SmoothScroll } from "@/components/ui/SmoothScroll";

const display = Bricolage_Grotesque({
  subsets: ["latin", "latin-ext"],
  variable: "--font-display",
});

const sans = Instrument_Sans({
  subsets: ["latin", "latin-ext"],
  variable: "--font-sans",
});

const mono = JetBrains_Mono({
  subsets: ["latin", "latin-ext"],
  variable: "--font-mono",
});

export const metadata: Metadata = {
  title: "Caio Vinicius | Desenvolvedor Full Stack",
  description:
    "Portfólio de Caio Vinicius, desenvolvedor full stack em formação em Fortaleza: projetos, experiência e currículo.",
};

// Roda antes da primeira pintura: aplica as configurações salvas e segura a página em cor sólida para a abertura.
// Se o script principal não chegar, a página aparece sozinha.
const INTRO_SCRIPT = `
var saved = {};
try { saved = JSON.parse(localStorage.getItem("settings")) || {}; } catch (e) {}
var reduced = "reduced" in saved ? saved.reduced : matchMedia("(prefers-reduced-motion: reduce)").matches;
document.documentElement.dataset.motion = reduced ? "reduced" : "full";
if (!reduced && saved.intro !== false && !location.hash && scrollY < 40) {
  document.documentElement.classList.add("intro");
  setTimeout(function () { document.documentElement.classList.remove("intro"); }, 6000);
}`;

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html
      lang="pt-BR"
      suppressHydrationWarning
      className={`${display.variable} ${sans.variable} ${mono.variable}`}
    >
      {/* Extensões do navegador marcam o body antes do React, e o Next acusava erro. */}
      <body suppressHydrationWarning className="antialiased">
        <script dangerouslySetInnerHTML={{ __html: INTRO_SCRIPT }} />
        <ThemeProvider>
          <LanguageProvider>
            <SmoothScroll>{children}</SmoothScroll>
          </LanguageProvider>
        </ThemeProvider>
        <div aria-hidden className="corona" />
      </body>
    </html>
  );
}
