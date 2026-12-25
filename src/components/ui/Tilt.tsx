"use client";

import type { PointerEvent, ReactNode } from "react";

const MAX_ANGLE = 13;

interface TiltProps {
  className?: string;
  children: ReactNode;
}

// Inclina o conteúdo na direção do mouse. O brilho acompanha a ponta do cometa.
export default function Tilt({ className = "", children }: TiltProps) {
  const follow = (event: PointerEvent<HTMLDivElement>) => {
    if (event.pointerType !== "mouse") return;
    const element = event.currentTarget;
    const box = element.getBoundingClientRect();
    const x = (event.clientX - box.left) / box.width;
    const y = (event.clientY - box.top) / box.height;
    element.style.setProperty("--tilt-x", `${((0.5 - y) * 2 * MAX_ANGLE).toFixed(2)}deg`);
    element.style.setProperty("--tilt-y", `${((x - 0.5) * 2 * MAX_ANGLE).toFixed(2)}deg`);
    element.style.setProperty("--glare-x", `${(x * 100).toFixed(1)}%`);
    element.style.setProperty("--glare-y", `${(y * 100).toFixed(1)}%`);
  };

  const rest = (event: PointerEvent<HTMLDivElement>) => {
    event.currentTarget.style.setProperty("--tilt-x", "0deg");
    event.currentTarget.style.setProperty("--tilt-y", "0deg");
  };

  return (
    <div className={`tilt ${className}`} onPointerMove={follow} onPointerLeave={rest}>
      <div className="tilt-body">{children}</div>
    </div>
  );
}
