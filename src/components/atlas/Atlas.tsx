"use client";

import { useEffect, useRef, useState } from "react";
import { gsap, useGSAP } from "@/lib/gsap";
import { getSettings, isReduced, useSettings } from "@/lib/settings";
import type { Atlas as Engine } from "./engine";
import { announceHero, atlasStore } from "./store";

const LOADER_DELAY = 0.7;

// Tempos da abertura, em segundos. O header entra em `ready` e termina junto com o nome.
const INTRO = { start: 0.1, flight: 3.4, text: 1.3, ready: 2.9 };

function playIntro(engine: Engine) {
  const { intro } = engine;
  const fromBlur = { autoAlpha: 0, filter: "blur(14px)" };
  const toSharp = {
    autoAlpha: 1,
    filter: "blur(0px)",
    duration: 0.8,
    ease: "power2.out",
    clearProps: "filter",
  };

  const timeline = gsap
    .timeline({ defaults: { ease: "none" } })
    .fromTo(intro, { flight: 0 }, { flight: 1, duration: INTRO.flight }, INTRO.start)
    .fromTo(intro, { sky: 0 }, { sky: 1, duration: INTRO.flight * 0.6 }, INTRO.start)
    .fromTo("[data-intro='text']", fromBlur, { ...toSharp, stagger: 0.25 }, INTRO.text)
    .fromTo("[data-intro='action']", fromBlur, toSharp, INTRO.ready)
    .call(announceHero, [], INTRO.ready);

  document.documentElement.classList.remove("intro");
  return timeline;
}

export default function Atlas() {
  const pointsRef = useRef<HTMLCanvasElement>(null);
  const backgroundRef = useRef<HTMLCanvasElement>(null);
  const loaderRef = useRef<HTMLDivElement>(null);
  const introRef = useRef<gsap.core.Timeline | null>(null);
  const [failed, setFailed] = useState(false);
  const { reduced } = useSettings();

  useGSAP((_, contextSafe) => {
    const events = ["wheel", "touchmove", "pointerdown", "keydown"] as const;
    let engine: Engine | null = null;
    let cancelled = false;

    const loader = gsap.to(loaderRef.current, {
      autoAlpha: 1,
      duration: 0.4,
      delay: LOADER_DELAY,
    });
    const tick = () => engine?.tick(performance.now());
    const hurry = () => introRef.current?.timeScale(6);
    const revealPage = () => {
      document.documentElement.classList.remove("intro");
      announceHero();
    };

    const start = contextSafe!(async () => {
      try {
        const [{ Atlas: AtlasEngine }] = await Promise.all([
          import("./engine"),
          document.fonts.ready,
        ]);
        if (cancelled) return;
        engine = new AtlasEngine({
          points: pointsRef.current!,
          background: backgroundRef.current!,
          reduced: isReduced(),
        });
        atlasStore.current = engine;
      } catch {
        loader.kill();
        gsap.set(loaderRef.current, { autoAlpha: 0 });
        setFailed(true);
        revealPage();
        return;
      }

      loader.kill();
      gsap.to(loaderRef.current, { autoAlpha: 0, duration: 0.3 });

      if (isReduced() || !getSettings().intro || engine.scrolledPastHero) {
        revealPage();
        void engine.loadShapes();
      } else {
        const ready = engine;
        introRef.current = playIntro(ready);
        introRef.current.eventCallback("onComplete", () => void ready.loadShapes());
        events.forEach((type) =>
          window.addEventListener(type, hurry, { passive: true, once: true })
        );
      }
      gsap.ticker.add(tick);
    });
    void start();

    return () => {
      cancelled = true;
      events.forEach((type) => window.removeEventListener(type, hurry));
      gsap.ticker.remove(tick);
      introRef.current?.kill();
      engine?.destroy();
      if (atlasStore.current === engine) atlasStore.current = null;
    };
  });

  useEffect(() => {
    if (reduced) introRef.current?.progress(1);
    atlasStore.current?.setReduced(reduced);
  }, [reduced]);

  return (
    <div aria-hidden>
      <canvas
        ref={backgroundRef}
        className={`pointer-events-none fixed inset-0 -z-10 h-full w-full ${failed ? "hidden" : ""}`}
      />
      <canvas
        ref={pointsRef}
        className={`pointer-events-none fixed inset-0 z-10 h-full w-full ${failed ? "hidden" : ""}`}
      />
      <div ref={loaderRef} className="atlas-loader invisible opacity-0">
        {Array.from({ length: 12 }, (_, i) => (
          <span key={i} style={{ "--i": i } as React.CSSProperties} />
        ))}
      </div>
    </div>
  );
}
