import { flushSync } from "react-dom";
import { isReduced } from "./settings";

// Troca de tema como eclipse: o círculo nasce no centro do elemento que foi acionado.
export function eclipse(origin: Element, change: () => void) {
  const root = document.documentElement;
  const rect = origin.getBoundingClientRect();
  const x = rect.left + rect.width / 2;
  const y = rect.top + rect.height / 2;
  const radius = Math.hypot(
    Math.max(x, window.innerWidth - x),
    Math.max(y, window.innerHeight - y)
  );
  root.style.setProperty("--vt-x", `${x}px`);
  root.style.setProperty("--vt-y", `${y}px`);
  root.style.setProperty("--vt-radius", `${radius + 20}px`);

  if (!document.startViewTransition || isReduced()) {
    change();
    return;
  }
  const transition = document.startViewTransition(() => {
    root.classList.add("eclipsing");
    flushSync(change);
  });
  void transition.finished.finally(() => root.classList.remove("eclipsing"));
}
