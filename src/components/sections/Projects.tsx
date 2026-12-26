"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import Image from "next/image";
import { useLenis } from "lenis/react";
import { atlasStore } from "@/components/atlas/store";
import OptionWheel from "@/components/ui/OptionWheel";
import { Text } from "@/components/ui/Text";
import type { ProjectItem, ProjectsData } from "@/types";

interface ProjectsProps {
  data: ProjectsData;
}

const IMAGE_CLASSES: Partial<Record<ProjectItem["shape"], string>> = {
  mascot: "w-[78%]",
  screen: "mt-[14%] w-[96%] rounded",
};

// Folga na divisa entre dois projetos, para não ficar trocando quando a rolagem para em cima dela.
const HYSTERESIS = 0.08;

export default function Projects({ data }: ProjectsProps) {
  const trackRef = useRef<HTMLDivElement>(null);
  const stageRef = useRef<HTMLDivElement>(null);
  const lean = useRef(0);
  const jumping = useRef(false);
  const current = useRef(0);
  const [active, setActive] = useState(0);
  const lenis = useLenis();
  const total = data.items.length;

  const show = useCallback((index: number) => {
    if (current.current === index) return;
    current.current = index;
    setActive(index);
    atlasStore.current?.setWheel(index);
  }, []);

  // A rolagem é a única fonte da verdade: cada projeto ocupa uma fatia igual do trecho fixo.
  useEffect(() => {
    const onScroll = () => {
      if (jumping.current) return;
      const track = trackRef.current!;
      const travel = track.offsetHeight - window.innerHeight;
      const progress = Math.min(1, Math.max(0, -track.getBoundingClientRect().top / travel));
      const position = progress * total - 0.5;
      if (Math.abs(position - current.current) > 0.5 + HYSTERESIS)
        show(Math.min(total - 1, Math.max(0, Math.round(position))));
      const inside = progress > 0 && progress < 1;
      lean.current = inside ? Math.min(0.5, Math.max(-0.5, position - current.current)) : 0;
    };
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    window.addEventListener("resize", onScroll);
    return () => {
      window.removeEventListener("scroll", onScroll);
      window.removeEventListener("resize", onScroll);
    };
  }, [show, total]);

  // Escolher uma opção troca na hora e leva a rolagem para o meio da fatia dela.
  const select = (index: number) => {
    const track = trackRef.current!;
    const travel = track.offsetHeight - window.innerHeight;
    const top = track.getBoundingClientRect().top + window.scrollY;
    const destination = top + (travel * (index + 0.5)) / total;
    show(index);
    lean.current = 0;
    const box = track.getBoundingClientRect();
    const pinned = box.top <= 0 && box.bottom >= window.innerHeight;
    // Com o palco fixo a rolagem não aparece, então vai direto e nada pode interrompê-la.
    if (!lenis || pinned) {
      if (lenis) lenis.scrollTo(destination, { immediate: true, force: true });
      else window.scrollTo(0, destination);
      return;
    }
    jumping.current = true;
    const release = () => {
      jumping.current = false;
    };
    lenis.scrollTo(destination, { duration: 0.9, onComplete: release });
    // Se a pessoa rolar no meio do caminho, o Lenis cancela sem avisar.
    window.addEventListener("wheel", release, { once: true, passive: true });
    window.addEventListener("touchmove", release, { once: true, passive: true });
  };

  return (
    <section id="projects">
      <div className="wrap">
        <Text
          as="h2"
          reveal
          text={data.title}
          className="-ml-[0.04em] pb-8 pt-20 font-display text-[clamp(3.5rem,11vw,10.5rem)] font-bold leading-[0.95] tracking-[-0.035em] md:pt-[20vh]"
        />
      </div>

      <div
        ref={trackRef}
        data-atlas-wheel={active}
        style={{ "--total": total } as React.CSSProperties}
        className="projects-track"
      >
        <div ref={stageRef} className="projects-stage wrap">
          <div className="projects-shapes">
            {data.items.map((item, i) => (
              <div
                key={item.shape}
                data-atlas-slot={item.shape}
                data-active={i === active}
                className="projects-shape"
              >
                {item.image && (
                  <Image
                    src={item.image.src}
                    alt={item.image.alt}
                    width={item.image.width}
                    height={item.image.height}
                    unoptimized
                    className={`h-auto ${IMAGE_CLASSES[item.shape] ?? ""}`}
                  />
                )}
              </div>
            ))}
          </div>

          <OptionWheel
            id="projects"
            label={data.title}
            items={data.items.map((item) => item.title)}
            active={active}
            lean={lean}
            swipeArea={stageRef}
            onPreview={show}
            onSelect={select}
          />

          <div className="projects-panels">
            {data.items.map((item, i) => (
              <article
                key={item.shape}
                role="tabpanel"
                id={`projects-panel-${i}`}
                aria-labelledby={`projects-tab-${i}`}
                data-state={i === active ? "active" : i < active ? "before" : "after"}
                className="projects-panel"
              >
                <Text as="p" text={item.context} className="text-text-muted" />
                <Text as="p" text={item.description} className="projects-description" />
                <p className="font-mono text-sm leading-relaxed text-text-muted">
                  {item.tech.join(", ")}
                </p>
                {(item.github || item.link) && (
                  <p className="flex flex-wrap gap-x-6 gap-y-3">
                    {item.github && (
                      <a
                        href={`https://${item.github}`}
                        target="_blank"
                        rel="noopener noreferrer"
                        aria-label={`${data.codeLabel}: ${item.title}`}
                        className="text-link"
                      >
                        <Text text={data.codeLabel} />
                      </a>
                    )}
                    {item.link && (
                      <a
                        href={item.link}
                        target="_blank"
                        rel="noopener noreferrer"
                        aria-label={`${data.viewSiteLabel}: ${item.title}`}
                        className="text-link"
                      >
                        <Text text={data.viewSiteLabel} />
                      </a>
                    )}
                  </p>
                )}
                {item.note && <Text as="p" text={item.note} className="text-sm text-text-muted" />}
              </article>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
}
