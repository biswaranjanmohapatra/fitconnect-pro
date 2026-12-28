export const clamp = (v: number, min = 0, max = 1) => Math.min(max, Math.max(min, v));
export const lerp = (a: number, b: number, t: number) => a + (b - a) * t;
/** Where v sits between a and b, clamped to 0..1. */
export const range = (v: number, a: number, b: number) => clamp((v - a) / (b - a));
export const smoothstep = (t: number) => t * t * (3 - 2 * t);
export const easeOutCubic = (t: number) => 1 - (1 - t) ** 3;

export const prefersReducedMotion = () => window.matchMedia("(prefers-reduced-motion: reduce)").matches;

/**
 * Calls render(p) as a tall section with a sticky child scrolls past: 0 when it pins, 1 when it
 * unpins. The page scrolls natively; only p is smoothed, so nothing fights the scrollbar.
 */
export function drivePinned(section: HTMLElement, render: (p: number) => void) {
  const reduced = prefersReducedMotion();
  let raf = 0;
  let current = -1;
  let before = 0;

  const frame = (now: number) => {
    raf = requestAnimationFrame(frame);
    const dt = Math.min(0.2, (now - before) / 1000);
    before = now;
    const rect = section.getBoundingClientRect();
    if (current >= 0 && (rect.bottom < 0 || rect.top > window.innerHeight)) return;
    const target = clamp(-rect.top / Math.max(1, rect.height - window.innerHeight));
    if (current === target) return;
    const next = current < 0 || reduced ? target : lerp(current, target, 1 - Math.exp(-dt * 10));
    current = Math.abs(target - next) < 0.0002 ? target : next;
    render(current);
  };
  raf = requestAnimationFrame(frame);
  return () => cancelAnimationFrame(raf);
}

/**
 * Calls render(y) with a smoothed scroll position. Only runs while something is moving, and never
 * for people who ask for reduced motion, so whatever it drives must look right at rest.
 */
export function trackScroll(render: (y: number) => void) {
  if (prefersReducedMotion()) return () => {};
  let raf = 0;
  let y = window.scrollY;
  let before = 0;

  const frame = (now: number) => {
    const target = window.scrollY;
    const dt = Math.min(0.1, (now - before) / 1000);
    before = now;
    y = Math.abs(target - y) < 0.5 ? target : lerp(y, target, 1 - Math.exp(-dt * 14));
    render(y);
    raf = y === target ? 0 : requestAnimationFrame(frame);
  };
  const wake = () => {
    if (raf) return;
    before = performance.now();
    raf = requestAnimationFrame(frame);
  };

  render(y);
  window.addEventListener("scroll", wake, { passive: true });
  window.addEventListener("resize", wake);
  return () => {
    cancelAnimationFrame(raf);
    window.removeEventListener("scroll", wake);
    window.removeEventListener("resize", wake);
  };
}
