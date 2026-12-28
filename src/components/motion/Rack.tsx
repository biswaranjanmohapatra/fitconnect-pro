import { useRef } from "react";
import { cn } from "@/lib/utils";
import { useInView } from "@/lib/motion";
import type { Tone } from "@/content/landing";
import { PlateStack } from "@/components/landing/PlateStack";

interface RackProps {
  tones: readonly Tone[];
  /** Both ends of the bar instead of one sleeve. */
  full?: boolean;
  className?: string;
}

/** Plates slide on one after another when the bar is on screen. */
export const Rack = ({ tones, full, className }: RackProps) => {
  const ref = useRef<HTMLDivElement>(null);
  const loaded = useInView(ref, 0.6);
  if (!full) {
    return <div ref={ref} data-loaded={loaded} className="rack"><PlateStack tones={tones} className={className} /></div>;
  }
  return (
    <div ref={ref} aria-hidden data-loaded={loaded} className="rack rack-full">
      <div className="-scale-x-100"><PlateStack tones={tones} unit={0.5} className={className} /></div>
      <span className="h-1.5 flex-1 bg-foreground/35 sm:h-2" />
      <div><PlateStack tones={tones} unit={0.5} className={className} /></div>
    </div>
  );
};
