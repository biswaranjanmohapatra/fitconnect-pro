import { Link } from "react-router-dom";
import { cn } from "@/lib/utils";

/** The mark is a loaded sleeve seen side-on: collar, two plates, bar end. */
export const Logo = ({ className }: { className?: string }) => (
  <Link to="/" className={cn("focus-ring inline-flex w-fit shrink-0 items-center gap-2.5 rounded", className)} aria-label="EVO Fitness, home">
    <svg viewBox="0 0 28 28" className="h-7 w-7" aria-hidden>
      <rect x="0" y="12.5" width="28" height="3" rx="1" className="fill-foreground/60" />
      <rect x="6" y="2" width="6" height="24" rx="2" className="fill-primary" />
      <rect x="14" y="5" width="5" height="18" rx="2" className="fill-foreground" />
    </svg>
    <span className="type-wide text-[0.95rem] leading-none">EVO Fitness</span>
  </Link>
);
