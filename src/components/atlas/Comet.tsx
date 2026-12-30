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
// Do brilho largo e fraco ao miolo. Mais camadas, degradê mais liso.
const BANDS = [
  { spread: 3.2, alpha: 0.05, layers: 4 },
  { spread: 2.3, alpha: 0.06, layers: 4 },
  { spread: 1.6, alpha: 0.08, layers: 6 },
  { spread: 1, alpha: 0.95, layers: 48 },
];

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

          const ribbon = path.map((point, i) => {
            const before = path[Math.max(0, i - 1)];
            const after = path[Math.min(path.length - 1, i + 1)];
            const length = Math.hypot(after.x - before.x, after.y - before.y) || 1;
            const age = (now - point.time) / TRAIL_MS;
            return {
              x: point.x,
              y: point.y,
              nx: (before.y - after.y) / length,
              ny: (after.x - before.x) / length,
              age,
              life: Math.min(1, Math.max(0, 1 - age)),
            };
          });

          // Faixas inteiras empilhadas, cada uma começando mais perto da bolinha: a opacidade
          // cresce sem emendas. Trechos translúcidos separados deixam riscos em cada junção.
          context.fillStyle = getComputedStyle(canvas).color;
          for (const { spread, alpha, layers } of BANDS) {
            let start = 0;
            let covered = 0;
            for (let layer = 1; layer <= layers; layer++) {
              const reach = layer / layers;
              const life = Math.pow((layer - 0.5) / layers, 2 / 3);
              while (start < ribbon.length && ribbon[start].life < life) start++;
              if (ribbon.length - start < 2) break;

              const total = alpha * reach;
              context.globalAlpha = (total - covered) / (1 - covered);
              covered = total;
              context.beginPath();
              for (const side of [1, -1]) {
                for (let k = start; k < ribbon.length; k++) {
                  const point = ribbon[side === 1 ? k : ribbon.length - 1 - k + start];
                  // O brilho nasce estreito na bolinha e abre logo atrás dela.
                  const open = 1 + (spread - 1) * Math.min(1, point.age * 5);
                  const half = (Math.max(0.6, TRAIL_WIDTH * open * point.life) / 2) * side;
                  context.lineTo(point.x + point.nx * half, point.y + point.ny * half);
                }
              }
              context.fill();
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
