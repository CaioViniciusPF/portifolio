"use client";

import { useEffect, useRef, useState, type KeyboardEvent, type RefObject } from "react";
import { gsap } from "@/lib/gsap";
import { isReduced } from "@/lib/settings";
import { Text } from "./Text";

const DRAG_START = 6;
// Um gesto curto já passa para o vizinho: por distância, em px, ou por velocidade, em px/ms.
const SWIPE = 36;
const FLICK = 0.35;
// Espaço entre um nome e outro na roda deitada, em px.
const NAME_GAP = 30;

interface OptionWheelProps {
  id: string;
  label: string;
  items: string[];
  active: number;
  // Quanto a rolagem já avançou rumo à próxima opção, de -0.5 a 0.5: a roda cede antes de trocar.
  lean: RefObject<number>;
  // Área em que deslizar o dedo para o lado também gira a roda deitada.
  swipeArea: RefObject<HTMLElement | null>;
  onPreview: (index: number) => void;
  onSelect: (index: number) => void;
}

// Distância de cada opção até a primeira, ao longo da órbita, e o caminho inverso.
function along(centers: number[], position: number) {
  const i = Math.min(centers.length - 2, Math.max(0, Math.floor(position)));
  return centers[i] + (centers[i + 1] - centers[i]) * (position - i);
}

function positionAt(centers: number[], distance: number) {
  let i = 0;
  while (i < centers.length - 2 && distance > centers[i + 1]) i++;
  return i + (distance - centers[i]) / (centers[i + 1] - centers[i]);
}

export default function OptionWheel({
  id,
  label,
  items,
  active,
  lean,
  swipeArea,
  onPreview,
  onSelect,
}: OptionWheelProps) {
  const rootRef = useRef<HTMLDivElement>(null);
  const latest = useRef({ active, onPreview, onSelect });
  const [flat, setFlat] = useState(false);
  latest.current = { active, onPreview, onSelect };

  useEffect(() => {
    const root = rootRef.current!;
    const area = swipeArea.current ?? root;
    const tabs = Array.from(root.querySelectorAll<HTMLElement>("[role='tab']"));
    const last = tabs.length - 1;
    const drag = {
      id: -1,
      x: 0,
      y: 0,
      from: 0,
      position: 0,
      moved: false,
      speed: 0,
      at: 0,
      time: 0,
    };
    let horizontal = false;
    let centers = tabs.map((_, i) => i * 100);
    let position = latest.current.active;
    let drawn = NaN;

    // Em pé, o passo é igual; deitada, cada nome ocupa a própria largura.
    const measure = () => {
      const style = getComputedStyle(root);
      horizontal = style.getPropertyValue("--wheel-axis").trim() === "x";
      setFlat(horizontal);
      if (horizontal) {
        const widths = tabs.map((tab) => tab.offsetWidth);
        centers = widths.map(() => 0);
        for (let i = 1; i <= last; i++)
          centers[i] = centers[i - 1] + (widths[i - 1] + widths[i]) / 2 + NAME_GAP;
      } else {
        const step =
          parseFloat(style.fontSize) * parseFloat(style.getPropertyValue("--wheel-spacing"));
        centers = tabs.map((_, i) => i * step);
      }
      drawn = NaN;
    };

    const turn = () => {
      const target = drag.moved
        ? drag.position
        : latest.current.active + (isReduced() ? 0 : lean.current * 0.32);
      const ease = isReduced() ? 1 : 1 - Math.exp(-gsap.ticker.deltaRatio() / (drag.moved ? 2 : 7));
      position += (target - position) * ease;
      if (Math.abs(target - position) < 0.0005) position = target;
      if (position === drawn) return;
      drawn = position;
      const middle = along(centers, position);
      tabs.forEach((tab, i) => {
        tab.style.setProperty("--offset", (i - position).toFixed(4));
        tab.style.setProperty("--distance", Math.abs(i - position).toFixed(4));
        tab.style.setProperty("--shift", (centers[i] - middle).toFixed(1));
      });
    };

    const clampIndex = (value: number) => Math.min(last, Math.max(0, value));

    const onDown = (event: PointerEvent) => {
      if (!event.isPrimary || event.button !== 0) return;
      const inside = event.target instanceof Node && root.contains(event.target);
      // Com mouse, só a roda arrasta, para não atrapalhar a seleção do texto.
      // Em pé, o dedo já rola a página, e a rolagem gira a roda.
      if (event.pointerType === "mouse" ? !inside : !horizontal) return;
      Object.assign(drag, {
        id: event.pointerId,
        x: event.clientX,
        y: event.clientY,
        from: latest.current.active,
        position: latest.current.active,
        moved: false,
        speed: 0,
        at: horizontal ? event.clientX : event.clientY,
        time: event.timeStamp,
      });
    };

    const onMove = (event: PointerEvent) => {
      if (drag.id !== event.pointerId) return;
      const dx = event.clientX - drag.x;
      const dy = event.clientY - drag.y;
      const distance = horizontal ? dx : dy;
      if (!drag.moved) {
        if (Math.abs(distance) < DRAG_START) return;
        if (horizontal && Math.abs(dx) < Math.abs(dy)) {
          drag.id = -1;
          return;
        }
        area.setPointerCapture(event.pointerId);
        drag.moved = true;
      }
      const now = horizontal ? event.clientX : event.clientY;
      const elapsed = Math.max(1, event.timeStamp - drag.time);
      drag.speed += ((now - drag.at) / elapsed - drag.speed) * 0.5;
      drag.at = now;
      drag.time = event.timeStamp;
      const reached = positionAt(centers, along(centers, drag.from) - distance);
      drag.position = Math.min(last + 0.25, Math.max(-0.25, reached));
      latest.current.onPreview(clampIndex(Math.round(drag.position)));
    };

    const onEnd = (event: PointerEvent) => {
      if (drag.id !== event.pointerId) return;
      drag.id = -1;
      if (!drag.moved) return;
      drag.moved = false;
      let index = Math.round(drag.position);
      if (index === drag.from && event.type === "pointerup") {
        const travel = drag.at - (horizontal ? drag.x : drag.y);
        const speed = event.timeStamp - drag.time > 80 ? 0 : drag.speed;
        // Voltar o dedo no fim do gesto é desistir da troca.
        const gaveUp = travel * speed < 0;
        if (!gaveUp && (Math.abs(travel) > SWIPE || Math.abs(speed) > FLICK))
          index -= Math.sign(travel);
      }
      latest.current.onSelect(clampIndex(index));
    };

    measure();
    const observer = new ResizeObserver(measure);
    observer.observe(root);
    tabs.forEach((tab) => observer.observe(tab));
    area.addEventListener("pointerdown", onDown);
    area.addEventListener("pointermove", onMove);
    area.addEventListener("pointerup", onEnd);
    area.addEventListener("pointercancel", onEnd);
    gsap.ticker.add(turn);
    return () => {
      observer.disconnect();
      area.removeEventListener("pointerdown", onDown);
      area.removeEventListener("pointermove", onMove);
      area.removeEventListener("pointerup", onEnd);
      area.removeEventListener("pointercancel", onEnd);
      gsap.ticker.remove(turn);
    };
  }, [items.length, lean, swipeArea]);

  const onKeyDown = (event: KeyboardEvent<HTMLDivElement>) => {
    const next = {
      ArrowDown: active + 1,
      ArrowRight: active + 1,
      ArrowUp: active - 1,
      ArrowLeft: active - 1,
      Home: 0,
      End: items.length - 1,
    }[event.key];
    if (next === undefined) return;
    event.preventDefault();
    const index = Math.min(items.length - 1, Math.max(0, next));
    onSelect(index);
    rootRef.current
      ?.querySelectorAll<HTMLElement>("[role='tab']")
      [index]?.focus({ preventScroll: true });
  };

  return (
    <div
      ref={rootRef}
      role="tablist"
      aria-label={label}
      aria-orientation={flat ? "horizontal" : "vertical"}
      onKeyDown={onKeyDown}
      className="wheel"
    >
      <span aria-hidden className="wheel-orbit" />
      {items.map((item, i) => (
        <button
          key={i}
          type="button"
          role="tab"
          id={`${id}-tab-${i}`}
          aria-controls={`${id}-panel-${i}`}
          aria-selected={i === active}
          tabIndex={i === active ? 0 : -1}
          onClick={() => onSelect(i)}
          style={{ "--offset": i, "--distance": i, "--shift": i * 160 } as React.CSSProperties}
          className="wheel-option"
        >
          <Text text={item} />
        </button>
      ))}
    </div>
  );
}
