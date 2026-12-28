import { cn } from "@/lib/utils";
import type { Tone } from "@/content/landing";

/** Thickness of a real bumper plate in that colour, in millimetres. */
const THICKNESS: Record<Tone, number> = { red: 65, blue: 55, yellow: 43, green: 34 };

/** A loaded sleeve seen side-on. */
export const PlateStack = ({ tones, className }: { tones: readonly Tone[]; className?: string }) => (
  <div aria-hidden className={cn("relative flex h-14 items-center", className)}>
    <span className="absolute left-0 h-[13%] w-full min-w-24 rounded-r-sm bg-foreground/35" />
    <span className="relative mr-0.5 h-[34%] w-1.5 rounded-sm bg-foreground/60" />
    {tones.map((tone) => (
      <span
        key={tone}
        data-plate={tone}
        className={cn("relative mr-0.5 h-full rounded-[3px] bg-tone", `tone-${tone}`)}
        style={{ width: THICKNESS[tone] * 0.3 }}
      />
    ))}
  </div>
);
