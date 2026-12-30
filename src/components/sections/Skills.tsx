"use client";

import { useState } from "react";
import { Text } from "@/components/ui/Text";
import type { ProjectItem, SkillsData } from "@/types";

interface SkillsProps {
  data: SkillsData;
  projects: ProjectItem[];
}

export default function Skills({ data, projects }: SkillsProps) {
  const [selected, setSelected] = useState<number | null>(null);
  const used = selected === null ? null : new Set(projects[selected].tech);

  return (
    <section
      id="skills"
      data-atlas-stage
      className="wrap grid content-center gap-x-[clamp(1.75rem,5vw,5.5rem)] py-24 md:py-40 lg:min-h-svh lg:grid-cols-[minmax(0,1.25fr)_minmax(0,1fr)]"
    >
      <div>
        <Text
          as="h2"
          reveal
          text={data.title}
          className="mb-10 font-display text-5xl font-bold tracking-[-0.025em] md:text-7xl"
        />

        <div className="mb-6 flex flex-col gap-3">
          <Text as="p" id="skills-filter" text={data.usedInLabel} className="text-text-muted" />
          <div role="group" aria-labelledby="skills-filter" className="flex flex-wrap gap-2">
            {projects.map((project, i) => (
              <button
                key={project.shape}
                type="button"
                aria-pressed={selected === i}
                onClick={() => setSelected(selected === i ? null : i)}
                className="fill chip"
              >
                <Text text={project.title} />
              </button>
            ))}
          </div>
        </div>

        {data.groups.map((group, i) => (
          <div
            key={i}
            className="flex flex-col gap-3 border-b border-border py-7 xl:flex-row xl:items-baseline xl:gap-8"
          >
            <Text
              as="h3"
              text={group.category}
              className="font-display text-2xl font-bold xl:w-56 xl:shrink-0 xl:text-3xl"
            />
            <ul className="flex flex-wrap gap-x-5 gap-y-1.5">
              {group.skills.map((skill, j) => {
                const active = used?.has(skill);
                return (
                  <li
                    key={j}
                    className={`text-lg transition-[opacity,color] duration-500 ${
                      active ? "text-accent" : ""
                    } ${used && !active ? "opacity-30" : ""}`}
                  >
                    <Text text={skill} />
                  </li>
                );
              })}
            </ul>
          </div>
        ))}
      </div>

      {/* Fora do fluxo: quem dá a altura é o texto, e o desenho se centraliza nele em qualquer tela. */}
      <div className="relative hidden lg:block">
        <div className="absolute inset-0">
          <div className="sticky top-0 flex h-svh max-h-full items-center">
            <div data-atlas-slot="constellation" aria-hidden className="aspect-square w-full" />
          </div>
        </div>
      </div>
    </section>
  );
}
