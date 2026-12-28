import { useEffect, useRef, useState } from "react";
import { Link } from "react-router-dom";
import { ArrowRight } from "lucide-react";
import { cn } from "@/lib/utils";
import { drivePinned, easeOutCubic, range } from "@/lib/scroll";
import { beats, hero, lift } from "@/content/landing";
import stageWide from "@/assets/stage-wide.webp";
import stageTall from "@/assets/stage-tall.webp";
import type { BarbellScene } from "./barbellScene";
import { BAR_KG, BEAT, LIFT, LOADS, SLIDE, weightAt } from "./barbellTimeline";
import { PlateStack } from "./PlateStack";

const TONES = LOADS.map((load) => load.tone);

/** Opacity and drift for a block of words that belongs to one window of the scroll. */
function place(el: HTMLElement | null, enter: number, exit: number) {
  if (!el) return;
  const shown = enter * (1 - exit);
  el.style.opacity = String(shown);
  el.style.transform = `translate3d(0, ${(1 - enter) * 28 - exit * 28}px, 0)`;
  // Hidden words also leave the tab order.
  el.style.visibility = shown < 0.02 ? "hidden" : "visible";
}

interface BarbellStageProps {
  /** Where the main button goes: sign-up for visitors, the dashboard for members. */
  action: { label: string; to: string; state?: object };
  signedIn: boolean;
}

export const BarbellStage = ({ action, signedIn }: BarbellStageProps) => {
  const sectionRef = useRef<HTMLElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const heroRef = useRef<HTMLDivElement>(null);
  const beatRefs = useRef<(HTMLDivElement | null)[]>([]);
  const liftRef = useRef<HTMLDivElement>(null);
  const meterRef = useRef<HTMLDivElement>(null);
  const scrimRef = useRef<HTMLDivElement>(null);
  const liftScrimRef = useRef<HTMLDivElement>(null);
  const weightRef = useRef<HTMLSpanElement>(null);
  const [live, setLive] = useState(false);

  useEffect(() => {
    const section = sectionRef.current;
    const canvas = canvasRef.current;
    if (!section || !canvas) return;

    let scene: BarbellScene | null = null;
    let cancelled = false;
    let progress = 0;
    const observer = new ResizeObserver(() => scene?.resize());
    const plates = [...(meterRef.current?.querySelectorAll<HTMLElement>("[data-plate]") ?? [])];

    const stop = drivePinned(section, (p) => {
      progress = p;
      place(heroRef.current, 1, range(p, 0.05, 0.1));
      LOADS.forEach((load, i) => {
        const enter = easeOutCubic(range(p, load.start + 0.02, load.start + SLIDE));
        const exit = range(p, load.start + BEAT - 0.02, load.start + BEAT + 0.015);
        place(beatRefs.current[i], enter, exit);
        if (plates[i]) {
          const landed = range(p, load.start + SLIDE * 0.7, load.start + SLIDE);
          plates[i].style.opacity = String(0.16 + landed * 0.84);
        }
      });
      place(meterRef.current, 1, range(p, LIFT.start - 0.01, LIFT.start + 0.04));
      place(liftRef.current, easeOutCubic(range(p, LIFT.start + 0.1, LIFT.end)), 0);
      const lifted = range(p, LIFT.start, LIFT.start + 0.1);
      if (scrimRef.current) scrimRef.current.style.opacity = String(1 - lifted);
      if (liftScrimRef.current) liftScrimRef.current.style.opacity = String(lifted);
      if (weightRef.current) weightRef.current.textContent = String(weightAt(p));
      scene?.render(p);
    });

    // The page reads fine on the still picture; three.js arrives after it.
    Promise.all([import("./barbellScene"), document.fonts.load('900 expanded 40px "Archivo Variable"')])
      .then(([{ createBarbellScene }]) => {
        if (cancelled) return;
        scene = createBarbellScene(canvas);
        scene.render(progress);
        observer.observe(canvas);
        setLive(true);
      })
      .catch((error) => console.warn("3D barbell unavailable, showing the still picture:", error));

    return () => {
      cancelled = true;
      stop();
      observer.disconnect();
      scene?.dispose();
    };
  }, []);

  const button = "focus-ring inline-flex h-12 items-center justify-center gap-2 rounded-full px-7 font-semibold transition-colors duration-200";

  return (
    <section ref={sectionRef} className="relative -mt-16 h-[640svh]">
      <div className="sticky top-0 h-svh overflow-hidden bg-[#0d0f11]">
        <picture>
          <source media="(max-aspect-ratio: 17/20)" srcSet={stageTall} />
          <img src={stageWide} alt="" className="absolute inset-0 h-full w-full object-cover" />
        </picture>
        <canvas
          ref={canvasRef}
          aria-hidden
          className={cn("absolute inset-0 h-full w-full transition-opacity duration-500", live ? "opacity-100" : "opacity-0")}
        />
        <div ref={scrimRef} aria-hidden className="stage-scrim absolute inset-0" />
        <div ref={liftScrimRef} aria-hidden className="stage-scrim-lift absolute inset-0 opacity-0" />

        <div className="container relative h-full">
          <div className="stage-copy">
            <div ref={heroRef} className="stage-block">
              <h1 className="type-wide text-[clamp(2.75rem,7vw,6.5rem)]">{hero.title}</h1>
              <p className="mt-5 max-w-[34ch] text-lg leading-relaxed text-foreground/80">{hero.text}</p>
              <div className="mt-7 flex flex-wrap gap-3">
                <Link to={action.to} state={action.state} className={cn(button, "bg-primary text-primary-foreground hover:bg-[hsl(147_62%_52%)]")}>
                  {action.label}
                </Link>
                {!signedIn && (
                  <Link to="/user-login" className={cn(button, "border border-foreground/30 hover:border-foreground/70")}>
                    {hero.secondary}
                  </Link>
                )}
              </div>
            </div>

            {beats.map((beat, i) => (
              <div key={beat.title} ref={(el) => (beatRefs.current[i] = el)} className={cn("stage-block opacity-0", `tone-${LOADS[i].tone}`)}>
                <h2 className="type-wide text-[clamp(2.1rem,4.6vw,4.25rem)]">{beat.title}</h2>
                <p className="mt-4 max-w-[38ch] text-base leading-relaxed text-foreground/80 sm:text-lg">{beat.text}</p>
                <Link to={beat.link.to} className="focus-ring group mt-5 inline-flex items-center gap-2 rounded font-semibold text-tone-ink">
                  {beat.link.label}
                  <ArrowRight className="h-4 w-4 transition-transform duration-200 group-hover:translate-x-1" aria-hidden />
                </Link>
              </div>
            ))}
          </div>

          <div ref={meterRef} aria-hidden className="absolute bottom-7 left-[var(--gutter)] flex items-end gap-6 sm:bottom-10">
            <p className="type-wide text-[clamp(3rem,6vw,5rem)] tabular-nums leading-[0.8]">
              <span ref={weightRef}>{BAR_KG}</span>
              <span className="ml-1.5 text-[0.36em] text-foreground/60">kg</span>
            </p>
            <PlateStack tones={TONES} className="h-10 sm:h-12" />
          </div>
        </div>

        <div ref={liftRef} className="absolute inset-x-0 bottom-[9svh] px-6 text-center opacity-0">
          <h2 className="type-wide text-[clamp(2.4rem,7vw,6rem)]">{lift.title}</h2>
          <Link to={action.to} state={action.state} className={cn(button, "mt-8 bg-primary text-primary-foreground hover:bg-[hsl(147_62%_52%)]")}>
            {action.label}
          </Link>
        </div>
      </div>
    </section>
  );
};
