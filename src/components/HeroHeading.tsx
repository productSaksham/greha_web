"use client";

import { useEffect, useLayoutEffect, useRef } from "react";

const BASE = 42;

// One line on desktop and tablet (shrinks to fit), two lines on a phone.
export default function HeroHeading({ children }: { children: React.ReactNode }) {
  const ref = useRef<HTMLHeadingElement>(null);

  const fit = () => {
    const h = ref.current;
    if (!h || !h.parentElement) return;
    if (window.innerWidth <= 560) {
      h.style.fontSize = "";
      return;
    }
    let size = BASE;
    h.style.fontSize = size + "px";
    const box = h.parentElement.clientWidth;
    while (h.scrollWidth > box + 1 && size > 20) {
      size -= 1;
      h.style.fontSize = size + "px";
    }
  };

  useLayoutEffect(fit, []);
  useEffect(() => {
    window.addEventListener("resize", fit);
    document.fonts?.ready.then(fit);
    return () => window.removeEventListener("resize", fit);
  }, []);

  return (
    <h1 ref={ref} className="hero-h1">
      {children}
    </h1>
  );
}
