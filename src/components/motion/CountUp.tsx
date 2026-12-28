import { useLayoutEffect, useRef } from "react";
import { clamp, easeOutCubic, lerp, prefersReducedMotion } from "@/lib/scroll";

/** A number that counts to its value when first seen, and again from the old value when it changes. */
export const CountUp = ({ value, prefix = "" }: { value: number; prefix?: string }) => {
  const ref = useRef<HTMLSpanElement>(null);
  const shown = useRef(0);

  useLayoutEffect(() => {
    const el = ref.current;
    const text = el?.firstChild;
    const from = shown.current;
    if (!el || !text || from === value || prefersReducedMotion()) return;

    const decimals = String(value).split(".")[1]?.length ?? 0;
    const write = (n: number) => {
      shown.current = n;
      text.nodeValue = prefix + n.toFixed(decimals);
    };
    write(from);

    let raf = 0;
    const observer = new IntersectionObserver(([entry]) => {
      if (!entry.isIntersecting) return;
      observer.disconnect();
      const start = performance.now();
      const tick = (now: number) => {
        const t = clamp((now - start) / 1000);
        write(t === 1 ? value : lerp(from, value, easeOutCubic(t)));
        if (t < 1) raf = requestAnimationFrame(tick);
      };
      raf = requestAnimationFrame(tick);
    });
    observer.observe(el);
    return () => {
      observer.disconnect();
      cancelAnimationFrame(raf);
    };
  }, [value, prefix]);

  return <span ref={ref} className="tabular-nums">{prefix + value}</span>;
};
