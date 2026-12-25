"use client";

import { useEffect } from "react";

// Diz ao CSS por onde o mouse entrou ou saiu de um elemento .fill; o círculo cresce e some a partir dali.
export default function HoverFill() {
  useEffect(() => {
    const mark = (event: PointerEvent) => {
      const element = event.target instanceof Element ? event.target.closest<HTMLElement>(".fill") : null;
      if (!element) return;
      const other = event.relatedTarget;
      if (other instanceof Node && element.contains(other)) return;
      const box = element.getBoundingClientRect();
      const x = Math.min(box.width, Math.max(0, event.clientX - box.left));
      const y = Math.min(box.height, Math.max(0, event.clientY - box.top));
      const radius = Math.hypot(Math.max(x, box.width - x), Math.max(y, box.height - y));
      element.style.setProperty("--fill-x", `${x}px`);
      element.style.setProperty("--fill-y", `${y}px`);
      element.style.setProperty("--fill-size", `${Math.ceil(radius * 2) + 6}px`);
    };
    // O Safari do iPhone só aplica :active quando a página escuta toques.
    const touch = () => undefined;
    document.addEventListener("pointerover", mark, { passive: true });
    document.addEventListener("pointerout", mark, { passive: true });
    document.addEventListener("touchstart", touch, { passive: true });
    return () => {
      document.removeEventListener("pointerover", mark);
      document.removeEventListener("pointerout", mark);
      document.removeEventListener("touchstart", touch);
    };
  }, []);

  return null;
}
