"use client";

import { useRef } from "react";
import { gsap, useGSAP, ScrollTrigger } from "@/lib/gsap";
import { isReduced, useSettings } from "@/lib/settings";
import { Text } from "@/components/ui/Text";
import type { ExperienceData, EducationItem } from "@/types";

interface ExperienceProps {
  data: ExperienceData;
  education: EducationItem[];
}

export default function Experience({ data, education }: ExperienceProps) {
  const sectionRef = useRef<HTMLElement>(null);
  const timelineRef = useRef<HTMLDivElement>(null);
  const progressRef = useRef<SVGPathElement>(null);
  const educationRef = useRef<HTMLDivElement>(null);
  const presented = useRef(false);
  const { reduced } = useSettings();

  useGSAP(
    () => {
      const timeline = timelineRef.current!;
      const progress = progressRef.current!;

      const syncRail = () => {
        const h = timeline.offsetHeight;
        if (h) progress.setAttribute("d", `M2,0 L2,${h}`);
      };

      syncRail();
      ScrollTrigger.addEventListener("refreshInit", syncRail);

      let firstResize = true;
      const ro = new ResizeObserver(() => {
        if (firstResize) {
          firstResize = false;
          return;
        }
        ScrollTrigger.refresh();
      });
      ro.observe(timeline);

      const still = isReduced();
      // As entradas tocam uma vez; religar o movimento não esconde o que já foi lido.
      if (still || presented.current) {
        gsap.set(timeline.querySelectorAll("[data-dot]"), { scale: 1 });
      }

      if (still) {
        gsap.set(progress, { drawSVG: "100%" });
      } else {
        gsap.fromTo(
          progress,
          { drawSVG: "0%" },
          {
            drawSVG: "100%",
            ease: "none",
            scrollTrigger: {
              trigger: timeline,
              start: "top 70%",
              end: "bottom 70%",
              scrub: 0.5,
              invalidateOnRefresh: true,
            },
          }
        );

        if (!presented.current) {
          gsap.utils.toArray<HTMLElement>("[data-item]", timeline).forEach((item) => {
            const dot = item.querySelector("[data-dot]");
            const period = item.querySelector<HTMLElement>("[data-period]");

            const tl = gsap.timeline({
              scrollTrigger: { trigger: item, start: "top 80%", once: true },
            });

            tl.from(item, {
              y: 24,
              autoAlpha: 0,
              duration: 0.7,
              ease: "power3.out",
            }).fromTo(dot, { scale: 0 }, { scale: 1, duration: 0.55, ease: "back.out(3)" }, 0.15);

            if (period) {
              tl.to(
                period,
                {
                  duration: 0.9,
                  ease: "none",
                  scrambleText: {
                    text: period.textContent ?? "",
                    chars: "0123456789",
                    speed: 0.4,
                  },
                },
                0
              );
            }
          });

          gsap.from(educationRef.current, {
            y: 24,
            autoAlpha: 0,
            duration: 0.6,
            scrollTrigger: {
              trigger: educationRef.current,
              start: "top 85%",
              once: true,
            },
          });
        }
      }
      presented.current = true;

      return () => {
        ScrollTrigger.removeEventListener("refreshInit", syncRail);
        ro.disconnect();
      };
    },
    { scope: sectionRef, dependencies: [reduced], revertOnUpdate: true }
  );

  return (
    <section
      ref={sectionRef}
      id="experience"
      data-atlas-stage
      className="wrap grid gap-x-[clamp(1.75rem,5vw,5.5rem)] py-24 md:py-40 lg:grid-cols-[minmax(0,1.35fr)_minmax(0,1fr)]"
    >
      <div>
        <Text
          as="h2"
          reveal
          text={data.title}
          className="mb-14 font-display text-5xl font-bold tracking-[-0.025em] md:mb-20 md:text-7xl"
        />

        <div ref={timelineRef} className="relative flex flex-col">
          <div
            aria-hidden
            className="pointer-events-none absolute left-[1.5px] top-0 h-full w-px bg-border"
          />
          <svg aria-hidden className="pointer-events-none absolute left-0 top-0 h-full w-1">
            <path
              ref={progressRef}
              d="M2,0 L2,0"
              fill="none"
              className="stroke-accent"
              strokeWidth={2}
            />
          </svg>

          {data.items.map((item, i) => (
            <div key={i} data-item className="relative pb-14 pl-8 last:pb-0">
              <span
                data-dot
                className="absolute -left-[3px] top-2 h-2.5 w-2.5 scale-0 rounded-full bg-accent"
              />
              <div className="mb-1 flex flex-col gap-1 sm:flex-row sm:items-baseline sm:justify-between sm:gap-6">
                <Text as="h3" text={item.role} className="font-display text-2xl font-bold" />
                <Text
                  text={item.period}
                  data-period
                  className="shrink-0 font-mono text-sm text-text-muted"
                />
              </div>
              <Text
                as="p"
                text={`${item.company}, ${item.location}`}
                className="mb-4 text-text-muted"
              />
              <ul className="mb-4 flex max-w-[60ch] list-disc flex-col gap-1.5 pl-5 leading-relaxed marker:text-accent">
                {item.description.map((line, j) => (
                  <Text key={j} as="li" text={line} />
                ))}
              </ul>
              <p className="font-mono text-sm text-text-muted">{item.tech.join(", ")}</p>
            </div>
          ))}
        </div>

        <div ref={educationRef} className="mt-16 border-t border-border pt-10">
          <Text
            as="h3"
            text={data.educationTitle}
            className="mb-5 font-display text-3xl font-bold"
          />
          {education.map((item, i) => (
            <div
              key={i}
              className="flex flex-col gap-1 sm:flex-row sm:items-baseline sm:justify-between sm:gap-6"
            >
              <div>
                <Text as="p" text={item.degree} className="text-lg font-semibold" />
                <Text as="p" text={item.institution} className="text-text-muted" />
              </div>
              <Text text={item.period} className="shrink-0 font-mono text-sm text-text-muted" />
            </div>
          ))}
        </div>
      </div>

      <div className="hidden lg:block">
        <div className="sticky top-0 flex h-svh items-center">
          <div data-atlas-slot="galaxy" aria-hidden className="aspect-square w-full" />
        </div>
      </div>
    </section>
  );
}
