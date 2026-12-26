"use client";

import dynamic from "next/dynamic";
import Atlas from "@/components/atlas/Atlas";
import Comet from "@/components/atlas/Comet";
import HoverFill from "@/components/ui/HoverFill";
import Navbar from "@/components/ui/Navbar";
import Hero from "@/components/sections/Hero";
import About from "@/components/sections/About";
import Skills from "@/components/sections/Skills";
import Projects from "@/components/sections/Projects";
import Experience from "@/components/sections/Experience";
import Contact from "@/components/sections/Contact";
import { useLanguage } from "@/components/ui/LanguageProvider";
import { siteData } from "@/lib/data";
import { siteDataEn } from "@/lib/data.en";

// Laboratório de paletas: fica fora do site publicado.
const PaletteLab =
  process.env.NODE_ENV === "development"
    ? dynamic(() => import("@/components/dev/PaletteLab"), { ssr: false })
    : null;

export default function SiteContent() {
  const { locale } = useLanguage();
  const data = locale === "pt" ? siteData : siteDataEn;

  return (
    <>
      <Navbar links={data.nav} resumeLabel={data.resumeLabel} settings={data.settings} />
      <main className="min-h-screen text-text-main">
        <Hero data={data.hero} />
        <About data={data.about} />
        <Skills data={data.skills} projects={data.projects.items} />
        <Projects data={data.projects} />
        <Experience data={data.experience} education={data.education} />
        <Contact data={data.contact} />
      </main>
      <Atlas />
      <Comet />
      <HoverFill />
      {PaletteLab && <PaletteLab />}
    </>
  );
}
