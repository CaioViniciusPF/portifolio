"use client";

import { useEffect } from "react";
import { ReactLenis, useLenis } from "lenis/react";
import { gsap, ScrollTrigger } from "@/lib/gsap";
import { useSettings } from "@/lib/settings";

function GsapTickerDriver() {
  const lenis = useLenis();

  useEffect(() => {
    if (!lenis) return;

    lenis.on("scroll", ScrollTrigger.update);
    const update = (time: number) => lenis.raf(time * 1000);
    gsap.ticker.add(update);
    gsap.ticker.lagSmoothing(0);

    return () => {
      lenis.off("scroll", ScrollTrigger.update);
      gsap.ticker.remove(update);
    };
  }, [lenis]);

  return null;
}

// Irmão do conteúdo, e não pai: ligar ou desligar o movimento não remonta a página.
export function SmoothScroll({ children }: { children: React.ReactNode }) {
  const { reduced } = useSettings();

  return (
    <>
      {!reduced && (
        <ReactLenis
          root
          options={{
            autoRaf: false,
            duration: 1.1,
            anchors: { offset: -80 },
          }}
        >
          <GsapTickerDriver />
        </ReactLenis>
      )}
      {children}
    </>
  );
}
