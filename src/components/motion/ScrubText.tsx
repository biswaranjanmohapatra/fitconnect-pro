import { useEffect, useRef } from "react";
import { range, trackScroll } from "@/lib/scroll";

/** Words light up one by one as the text climbs the screen. */
export const ScrubText = ({ children }: { children: string }) => {
  const ref = useRef<HTMLSpanElement>(null);
  const words = children.split(" ");

  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    const spans = [...el.children] as HTMLElement[];
    return trackScroll((y) => {
      const top = el.getBoundingClientRect().top + window.scrollY - y;
      const p = range(top, window.innerHeight * 0.95, window.innerHeight * 0.6) * (spans.length + 3);
      spans.forEach((span, i) => (span.style.opacity = String(0.2 + 0.8 * range(p, i, i + 3))));
    });
  }, []);

  return <span ref={ref}>{words.map((word, i) => <span key={i}>{word}{i < words.length - 1 && " "}</span>)}</span>;
};
