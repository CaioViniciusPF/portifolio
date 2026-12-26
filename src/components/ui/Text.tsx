"use client";

import { useLayoutEffect, useRef, type ComponentPropsWithoutRef, type ElementType } from "react";
import { gsap, useGSAP, ScrollTrigger, SplitText } from "@/lib/gsap";
import { isReduced, useSettings } from "@/lib/settings";
import { useLanguage } from "./LanguageProvider";

const LETTERS = "abcdefghijklmnopqrstuvwxyz";
const useIsomorphicLayoutEffect =
  typeof window === "undefined" ? () => undefined : useLayoutEffect;

// A caixa de cada palavra fica parada; só as letras giram. Assim a linha não pula.
function scramble(element: HTMLElement, text: string): (() => void) | undefined {
  const box = element.getBoundingClientRect();
  const offscreen = box.bottom < 0 || box.top > window.innerHeight;
  if (offscreen || isReduced()) return;

  const wrap = document.createElement("span");
  const words = text.split(" ").map((word) => {
    const span = document.createElement("span");
    span.textContent = word;
    return span;
  });
  words.forEach((word, i) => wrap.append(...(i ? [" ", word] : [word])));
  element.replaceChildren(wrap);
  const widths = words.map((word) => word.getBoundingClientRect().width);
  words.forEach((word, i) => {
    word.style.cssText = `display:inline-block;width:${widths[i]}px;white-space:nowrap;overflow:clip;overflow-clip-margin:4px`;
  });

  const originals = words.map((word) => word.textContent ?? "");
  const state = { progress: 0 };
  let lastPaint = 0;
  const tween = gsap.to(state, {
    progress: 1,
    duration: 0.52 + Math.min(0.5, text.length * 0.003),
    ease: "none",
    onUpdate: () => {
      const now = performance.now();
      if (now - lastPaint < 45) return;
      lastPaint = now;
      const settled = state.progress * (text.length + 6);
      let offset = 0;
      words.forEach((word, i) => {
        word.textContent = [...originals[i]]
          .map((letter, j) =>
            offset + j < settled || !/[a-zà-ú]/i.test(letter)
              ? letter
              : LETTERS[Math.floor(Math.random() * LETTERS.length)]
          )
          .join("");
        offset += originals[i].length + 1;
      });
    },
    onComplete: () => {
      element.textContent = text;
    },
  });
  return () => void tween.kill();
}

type TextProps<T extends ElementType> = {
  as?: T;
  text: string;
  reveal?: boolean;
} & Omit<ComponentPropsWithoutRef<T>, "as" | "children">;

// Todo texto que muda com o idioma passa por aqui. O elemento precisa ter só o texto como filho:
// é o que permite ao React trocar o conteúdo mesmo depois de o GSAP mexer no DOM.
export function Text<T extends ElementType = "span">({
  as,
  text,
  reveal = false,
  ...props
}: TextProps<T>) {
  const Tag: ElementType = as ?? "span";
  const ref = useRef<HTMLElement>(null);
  const latest = useRef(text);
  const revealed = useRef(false);
  const { switches } = useLanguage();
  const { reduced } = useSettings();

  useIsomorphicLayoutEffect(() => {
    const changed = latest.current !== text;
    latest.current = text;
    if (!changed || !switches || !ref.current) return;
    return scramble(ref.current, text);
  }, [text]);

  useGSAP(
    () => {
      if (!reveal || revealed.current || isReduced()) return;
      const element = ref.current!;
      gsap.set(element, { autoAlpha: 0 });
      // O split nasce no disparo e é desfeito com o texto atual, para não ressuscitar o idioma antigo.
      ScrollTrigger.create({
        trigger: element,
        start: "top 85%",
        // Sem `once`: um gatilho que se apaga durante a criação dos outros derruba a página.
        onEnter: () => {
          if (revealed.current) return;
          revealed.current = true;
          gsap.set(element, { autoAlpha: 1 });
          const split = SplitText.create(element, {
            type: "chars, words",
            mask: "chars",
          });
          gsap.from(split.chars, {
            yPercent: 110,
            duration: 0.8,
            ease: "power4.out",
            stagger: 0.03,
            onComplete: () => {
              element.textContent = latest.current;
            },
          });
        },
      });
    },
    { dependencies: [reduced], revertOnUpdate: true }
  );

  return (
    <Tag ref={ref} {...props}>
      {text}
    </Tag>
  );
}
