"use client";

import { useRef } from "react";
import { gsap, useGSAP } from "@/lib/gsap";
import { getSettings, useSettings } from "@/lib/settings";

const FINE_POINTER = "(hover: hover) and (pointer: fine)";
const TYPING = "input:not([type='range'], [type='radio']), textarea, select";
const CLICKABLE = "a, button, label, summary, input[type='range'], [role='button']";
const TRAIL_MS = 340;
const TRAIL_WIDTH = 7;
const STEP = 5;

interface TrailPoint {
  x: number;
  y: number;
  time: number;
}

// Curva de Catmull-Rom: passa por todas as posições do mouse sem formar quinas.
function curve(a: number, b: number, c: number, d: number, t: number) {
  return (
    0.5 *
    (2 * b +
      (c - a) * t +
      (2 * a - 5 * b + 4 * c - d) * t * t +
      (3 * b - a - 3 * c + d) * t * t * t)
  );
}

export default function Comet() {
  const headRef = useRef<HTMLDivElement>(null);
  const trailRef = useRef<HTMLCanvasElement>(null);

  const { reduced, comet } = useSettings();

  useGSAP(
    () => {
      const settings = getSettings();
      if (settings.reduced || !settings.comet) return;
      const mm = gsap.matchMedia();

      mm.add(FINE_POINTER, () => {
        const root = document.documentElement;
        const head = headRef.current!;
        const canvas = trailRef.current!;
        const context = canvas.getContext("2d")!;
        const target = { x: 0, y: 0 };
        const position = { x: 0, y: 0 };
        let trail: TrailPoint[] = [];
        let shown = false;
        let painted = false;

        // Mede o canvas, e não a janela: innerWidth inclui a barra de rolagem e entortaria a ponta.
        const resize = () => {
          const { clientWidth, clientHeight } = canvas;
          const dpr = Math.min(window.devicePixelRatio || 1, 2);
          canvas.width = Math.round(clientWidth * dpr);
          canvas.height = Math.round(clientHeight * dpr);
          context.setTransform(
            canvas.width / clientWidth,
            0,
            0,
            canvas.height / clientHeight,
            0,
            0
          );
        };

        const show = (visible: boolean) => {
          if (visible === shown) return;
          shown = visible;
          if (visible) {
            Object.assign(position, target);
            trail = [];
          }
          gsap.to([head, canvas], {
            autoAlpha: visible ? 1 : 0,
            duration: 0.2,
            overwrite: "auto",
          });
        };

        const onMove = (event: PointerEvent) => {
          if (event.pointerType !== "mouse") return;
          target.x = event.clientX;
          target.y = event.clientY;
          root.classList.add("comet");
          const element = event.target instanceof Element ? event.target : null;
          head.dataset.active = String(!!element?.closest(CLICKABLE));
          show(!element?.closest(TYPING));
        };
        const onLeave = () => show(false);

        const paint = (now: number) => {
          if (painted) context.clearRect(0, 0, canvas.clientWidth, canvas.clientHeight);
          painted = trail.length > 1;
          if (!painted) return;

          const path: TrailPoint[] = [];
          for (let i = 0; i < trail.length - 1; i++) {
            const a = trail[Math.max(0, i - 1)];
            const b = trail[i];
            const c = trail[i + 1];
            const d = trail[Math.min(trail.length - 1, i + 2)];
            const steps = Math.max(1, Math.ceil(Math.hypot(c.x - b.x, c.y - b.y) / STEP));
            for (let s = 0; s < steps; s++) {
              const t = s / steps;
              path.push({
                x: curve(a.x, b.x, c.x, d.x, t),
                y: curve(a.y, b.y, c.y, d.y, t),
                time: b.time + (c.time - b.time) * t,
              });
            }
          }
          path.push({ ...position, time: trail[trail.length - 1].time });

          context.strokeStyle = getComputedStyle(canvas).color;
          for (const glow of [true, false]) {
            for (let i = 1; i < path.length; i++) {
              const from = path[i - 1];
              const to = path[i];
              const length = Math.hypot(to.x - from.x, to.y - from.y);
              if (!length) continue;
              const age = (now - to.time) / TRAIL_MS;
              const life = Math.max(0, 1 - age);
              // O brilho nasce estreito na bolinha e abre logo atrás dela.
              const spread = glow ? 1 + 2 * Math.min(1, age * 5) : 1;
              // Cada trecho invade um pouco o anterior para não aparecer emenda.
              const overlap = 0.6 / length;
              context.globalAlpha = (glow ? 0.1 : 0.95) * life * Math.sqrt(life);
              context.lineWidth = Math.max(0.6, TRAIL_WIDTH * spread * life);
              context.beginPath();
              context.moveTo(
                from.x - (to.x - from.x) * overlap,
                from.y - (to.y - from.y) * overlap
              );
              context.lineTo(to.x, to.y);
              context.stroke();
            }
          }
        };

        const follow = () => {
          const now = performance.now();
          if (shown) {
            const ease = 1 - Math.pow(1 - 0.42, gsap.ticker.deltaRatio());
            position.x += (target.x - position.x) * ease;
            position.y += (target.y - position.y) * ease;
            head.style.transform = `translate(${position.x}px, ${position.y}px)`;
            const last = trail[trail.length - 1];
            if (!last || Math.hypot(position.x - last.x, position.y - last.y) > 0.5)
              trail.push({ ...position, time: now });
          }
          while (trail.length && now - trail[0].time > TRAIL_MS) trail.shift();
          paint(now);
        };

        const observer = new ResizeObserver(resize);
        observer.observe(canvas);
        window.addEventListener("pointermove", onMove, { passive: true });
        root.addEventListener("pointerleave", onLeave);
        gsap.ticker.add(follow);
        return () => {
          observer.disconnect();
          window.removeEventListener("pointermove", onMove);
          root.removeEventListener("pointerleave", onLeave);
          gsap.ticker.remove(follow);
          context.clearRect(0, 0, canvas.clientWidth, canvas.clientHeight);
          root.classList.remove("comet");
          // O fade é criado no evento do mouse, fora do contexto do useGSAP, então o revert não o desfaz.
          gsap.killTweensOf([head, canvas]);
          gsap.set([head, canvas], { autoAlpha: 0 });
        };
      });
    },
    { dependencies: [reduced, comet], revertOnUpdate: true }
  );

  return (
    <div aria-hidden className="pointer-events-none fixed inset-0 z-[70] overflow-hidden">
      <canvas
        ref={trailRef}
        className="invisible absolute inset-0 h-full w-full text-accent opacity-0"
      />
      <div ref={headRef} className="comet-head invisible opacity-0" />
    </div>
  );
}
