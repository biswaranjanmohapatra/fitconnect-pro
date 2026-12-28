import type { CSSProperties } from "react";
import { cn } from "@/lib/utils";
import type { Tone } from "@/content/landing";

/** Thickness of a real bumper plate in that colour, in millimetres. */
const THICKNESS: Record<Tone, number> = { red: 65, blue: 55, yellow: 43, green: 34 };

interface PlateStackProps {
  tones: readonly Tone[];
  /** Pixels per millimetre of plate thickness. */
  unit?: number;
  className?: string;
}

/** A loaded sleeve seen side-on. */
export const PlateStack = ({ tones, unit = 0.3, className }: PlateStackProps) => (
  <div aria-hidden className={cn("relative flex h-14 items-center", className)}>
    <span className="absolute left-0 h-[13%] w-full min-w-24 rounded-r-sm bg-foreground/35" />
    <span className="relative mr-0.5 h-[34%] w-1.5 rounded-sm bg-foreground/60" />
    {tones.map((tone, i) => (
      <span
        key={tone}
        data-plate={tone}
        className={cn("relative mr-0.5 h-full rounded-[3px] bg-tone", `tone-${tone}`)}
        style={{ width: THICKNESS[tone] * unit, "--i": i } as CSSProperties}
      />
    ))}
  </div>
);
