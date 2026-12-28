import { RefObject, useEffect, useLayoutEffect, useRef, useState } from "react";
import { prefersReducedMotion } from "./scroll";

export const EASE_OUT = "cubic-bezier(0.16, 1, 0.3, 1)";

const LIFTED = ".stat-card, .stat-card-green, .stat-card-yellow, .stat-card-purple, [data-lift]";

const lift = (elements: Element[]) =>
  elements.forEach((el, i) =>
    el.animate(
      [
        { opacity: 0, transform: "perspective(900px) translateY(56px) rotateX(-16deg) scale(0.97)" },
        { opacity: 1, transform: "none" },
      ],
      { duration: 750, easing: EASE_OUT, delay: Math.min(i * 65, 450), fill: "backwards" },
    ),
  );

/**
 * Lifts cards and rows into place the first time they are seen, including ones added later by a tab,
 * a filter or a finished request. Nothing is hidden beforehand, so content never depends on this.
 */
export function useLift(ref: RefObject<HTMLElement>) {
  useLayoutEffect(() => {
    const root = ref.current;
    if (!root || prefersReducedMotion()) return;
    const seen = new WeakSet<Element>();

    const observer = new IntersectionObserver((entries) => {
      const due = entries.filter((entry) => entry.isIntersecting).map((entry) => entry.target);
      due.forEach((el) => observer.unobserve(el));
      lift(due);
    });
    const scan = () => {
      const onScreen: Element[] = [];
      root.querySelectorAll(LIFTED).forEach((el) => {
        if (seen.has(el)) return;
        seen.add(el);
        const { top, bottom } = el.getBoundingClientRect();
        // Already visible: start before the first paint, so it doesn't flash in place.
        if (top < window.innerHeight && bottom > 0) onScreen.push(el);
        else observer.observe(el);
      });
      lift(onScreen);
    };

    scan();
    const mutations = new MutationObserver(scan);
    mutations.observe(root, { childList: true, subtree: true });
    return () => {
      mutations.disconnect();
      observer.disconnect();
    };
  }, [ref]);
}

/** Children that stay in a grid glide to their new place when `key` changes. */
export function useFlip(ref: RefObject<HTMLElement>, key: string) {
  const places = useRef(new Map<Element, { x: number; y: number }>());
  useLayoutEffect(() => {
    const next = new Map<Element, { x: number; y: number }>();
    for (const child of ref.current?.children ?? []) {
      const { offsetLeft: x, offsetTop: y } = child as HTMLElement;
      const old = places.current.get(child);
      if (old && (old.x !== x || old.y !== y) && !prefersReducedMotion()) {
        child.animate([{ translate: `${old.x - x}px ${old.y - y}px` }, { translate: "0 0" }], { duration: 500, easing: EASE_OUT });
      }
      next.set(child, { x, y });
    }
    places.current = next;
  }, [ref, key]);
}

/** True while enough of the element is on screen. */
export function useInView(ref: RefObject<HTMLElement>, threshold = 0.5) {
  const [inView, setInView] = useState(false);
  useEffect(() => {
    if (!ref.current) return;
    const observer = new IntersectionObserver(([entry]) => setInView(entry.isIntersecting), { threshold });
    observer.observe(ref.current);
    return () => observer.disconnect();
  }, [ref, threshold]);
  return inView;
}
