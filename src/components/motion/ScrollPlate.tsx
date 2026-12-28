import { useEffect, useRef } from "react";
import { clamp, trackScroll } from "@/lib/scroll";
import type { AppRole } from "@/lib/auth";
import { ROLE_PLATE } from "./rolePlate";

/** Reading progress: a small plate rolls along the bottom edge of the menu bar. */
export const ScrollPlate = ({ role }: { role: AppRole }) => {
  const rootRef = useRef<HTMLDivElement>(null);
  const plate = ROLE_PLATE[role];

  useEffect(() => {
    const root = rootRef.current;
    const [line, wheel] = (root?.children ?? []) as HTMLCollectionOf<HTMLElement>;
    if (!root || !line || !wheel) return;
    return trackScroll((y) => {
      const length = document.documentElement.scrollHeight - window.innerHeight;
      root.style.opacity = length > 120 && y > 4 ? "1" : "0";
      const p = clamp(y / Math.max(1, length));
      const distance = p * (root.offsetWidth - wheel.offsetWidth);
      line.style.transform = `scaleX(${p})`;
      wheel.style.transform = `translateX(${distance}px) rotate(${distance / (wheel.offsetWidth / 2)}rad)`;
    });
  }, []);

  return (
    <div ref={rootRef} aria-hidden className={`scroll-plate ${plate.tone}`}>
      <span className="absolute inset-x-0 bottom-0 h-0.5 origin-left bg-tone" />
      <img src={plate.src} alt="" className="absolute bottom-0.5 left-0 h-[22px] w-[22px]" />
    </div>
  );
};
