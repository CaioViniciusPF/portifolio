"use client";

import { useEffect, useState } from "react";
import { Text } from "@/components/ui/Text";
import { useLanguage } from "@/components/ui/LanguageProvider";
import type { SkyContent } from "@/types";
import { atlasStore } from "./store";

const TICKS = Array.from({ length: 72 }, (_, i) => i * 5);
const COMPASS = [
  { x: 0, y: -109 },
  { x: -109, y: 0 },
  { x: 0, y: 109.5 },
  { x: 109, y: 0 },
];

function point(angle: number, radius: number) {
  const rad = (angle * Math.PI) / 180;
  return `${(Math.sin(rad) * radius).toFixed(2)} ${(-Math.cos(rad) * radius).toFixed(2)}`;
}

export default function SkyChart({ content }: { content: SkyContent }) {
  const { locale } = useLanguage();
  const [hours, setHours] = useState(0);
  const [now, setNow] = useState<number | null>(null);

  useEffect(() => {
    const update = () => setNow(Date.now());
    update();
    const timer = window.setInterval(() => {
      update();
      atlasStore.current?.wake();
    }, 60_000);
    return () => window.clearInterval(timer);
  }, []);

  const time =
    now === null
      ? ""
      : new Date(now + hours * 36e5).toLocaleTimeString(
          locale === "pt" ? "pt-BR" : "en-US",
          { hour: "2-digit", minute: "2-digit", timeZone: "America/Fortaleza" }
        );

  const turn = (value: number) => {
    const next = Math.abs(value) < 0.2 ? 0 : value;
    setHours(next);
    atlasStore.current?.setHour(next);
  };

  return (
    <div className="flex w-full flex-col items-center gap-4">
      <div
        data-atlas-chart
        role="img"
        aria-label={content.label}
        className="relative aspect-square w-[min(100%,62svh)] md:w-[min(100%,calc(100svh-15rem))]"
      >
        <svg
          data-atlas-frame
          aria-hidden
          viewBox="-112 -112 224 224"
          className="h-full w-full overflow-visible fill-none stroke-border opacity-0"
          strokeWidth={0.45}
        >
          <circle r={100} />
          <circle r={104} />
          <circle r={57.7} strokeDasharray=".6 2" />
          <circle r={26.8} strokeDasharray=".6 2" />
          {TICKS.map((angle) => (
            <path
              key={angle}
              d={`M${point(angle, 104)}L${point(angle, angle % 15 ? 102 : 100)}`}
            />
          ))}
          {COMPASS.map(({ x, y }, i) => (
            <text
              key={i}
              x={x}
              y={y}
              textAnchor="middle"
              dominantBaseline="central"
              className="fill-text-muted stroke-none font-mono text-[5.4px]"
            >
              {content.compass[i]}
            </text>
          ))}
        </svg>
        <div aria-hidden>
          {content.constellations.map((item) => (
            <span
              key={`${item.ra}`}
              data-atlas-label={`${item.ra},${item.dec}`}
              className="atlas-label"
            >
              {item.name}
            </span>
          ))}
        </div>
      </div>

      <div className="grid w-full max-w-lg grid-cols-[auto_minmax(0,1fr)_auto] items-center gap-4 text-text-muted">
        <Text as="label" htmlFor="sky-hour" text={content.turn} />
        <input
          id="sky-hour"
          type="range"
          min={-12}
          max={12}
          step={0.05}
          value={hours}
          onChange={(event) => turn(Number(event.target.value))}
          style={{ "--value": `${((hours + 12) / 24) * 100}%` } as React.CSSProperties}
          className="sky-range"
        />
        <output htmlFor="sky-hour" className="min-w-[5ch] text-right font-mono text-text-main">
          {time}
        </output>
      </div>
    </div>
  );
}
