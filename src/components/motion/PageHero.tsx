import { ReactNode, useLayoutEffect, useRef } from "react";
import { EASE_OUT } from "@/lib/motion";
import { clamp, lerp, prefersReducedMotion, trackScroll } from "@/lib/scroll";
import type { AppRole } from "@/lib/auth";
import { ROLE_PLATE } from "./rolePlate";

const WIDE = 108;
const NARROW = 64;

/** How far a wheel of this width turns when it rolls this far. */
const turn = (distance: number, width: number) => `${distance / (width / 2)}rad`;

interface PageHeroProps {
  title: string;
  subtitle?: string;
  role: AppRole;
  children?: ReactNode;
}

/** Page title on a platform. The plate rolls in along the floor, then rolls away with the scroll. */
export const PageHero = ({ title, subtitle, role, children }: PageHeroProps) => {
  const titleRef = useRef<HTMLHeadingElement>(null);
  const plateRef = useRef<HTMLDivElement>(null);
  const arrived = useRef(false);
  const plate = ROLE_PLATE[role];

  useLayoutEffect(() => {
    const heading = titleRef.current;
    const wheel = plateRef.current;
    const face = wheel?.firstElementChild;
    if (!heading || !wheel || !face || prefersReducedMotion()) return;

    const width = wheel.offsetWidth;
    // Changing the letter width only stays smooth on one line; a wrapped title would jump.
    const oneLine = heading.offsetHeight < parseFloat(getComputedStyle(heading).fontSize) * 1.5;

    // A title that changes once data arrives keeps its place instead of entering twice.
    if (!arrived.current) {
      arrived.current = true;
      const run = window.innerWidth * 0.5;
      wheel.animate([{ translate: `${run}px 0` }, { translate: "0 0" }], { duration: 1200, easing: EASE_OUT, fill: "backwards" });
      face.animate([{ rotate: turn(run, width) }, { rotate: "0rad" }], { duration: 1200, easing: EASE_OUT, fill: "backwards" });
      heading.animate(
        [
          { opacity: 0, transform: "translateY(40%)", ...(oneLine && { fontStretch: `${NARROW}%` }) },
          { opacity: 1, transform: "none", ...(oneLine && { fontStretch: `${WIDE}%` }) },
        ],
        { duration: 1000, easing: EASE_OUT, fill: "backwards" },
      );
    }

    return trackScroll((y) => {
      const distance = y * 1.6;
      wheel.style.transform = `translateX(${distance}px)`;
      (face as HTMLElement).style.transform = `rotate(${turn(distance, width)})`;
      if (oneLine) heading.style.fontStretch = `${lerp(WIDE, NARROW, clamp(y / 260))}%`;
    });
  }, [title]);

  return (
    <header className={`page-hero ${plate.tone}`}>
      <div ref={plateRef} aria-hidden className="page-hero__plate">
        <img src={plate.src} alt="" className="h-full w-full" />
      </div>
      <div className="container relative">
        <h1 ref={titleRef} className="page-hero__title">{title}</h1>
        {subtitle && <p className="page-hero__text">{subtitle}</p>}
        {children && <div className="mt-5">{children}</div>}
      </div>
    </header>
  );
};
