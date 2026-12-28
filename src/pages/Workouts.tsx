import { CSSProperties, useEffect, useRef } from "react";
import { DashboardLayout } from "@/components/DashboardLayout";
import { Rack } from "@/components/motion/Rack";
import { clamp, trackScroll } from "@/lib/scroll";
import type { Tone } from "@/content/landing";

const workouts = [
  { name: "Full Body Blast", duration: "45 min", level: "Beginner", exercises: 8 },
  { name: "Upper Body Power", duration: "40 min", level: "Intermediate", exercises: 10 },
  { name: "Leg Day Crusher", duration: "50 min", level: "Advanced", exercises: 12 },
  { name: "Core Strength", duration: "30 min", level: "Beginner", exercises: 6 },
  { name: "HIIT Cardio", duration: "25 min", level: "Intermediate", exercises: 8 },
  { name: "Flexibility Flow", duration: "35 min", level: "Beginner", exercises: 10 },
];

/** Harder sessions load a heavier bar. */
const LEVELS: Record<string, { tone: Tone; plates: Tone[] }> = {
  Beginner: { tone: "green", plates: ["green"] },
  Intermediate: { tone: "yellow", plates: ["yellow", "green"] },
  Advanced: { tone: "red", plates: ["red", "yellow", "green"] },
};

export default function Workouts() {
  const listRef = useRef<HTMLOListElement>(null);

  // Each card settles back as the next one slides over it.
  useEffect(() => {
    const cards = [...(listRef.current?.children ?? [])] as HTMLElement[];
    return trackScroll((y) => {
      const lag = window.scrollY - y;
      const tops = cards.map((card) => card.getBoundingClientRect().top + lag);
      cards.forEach((card, i) => {
        if (i === cards.length - 1) return;
        const covered = clamp(1 - (tops[i + 1] - tops[i]) / card.offsetHeight);
        card.style.scale = String(1 - covered * 0.05);
        card.style.filter = covered > 0 ? `brightness(${1 - covered * 0.45})` : "";
      });
    });
  }, []);

  return (
    <DashboardLayout title="Workouts" subtitle="Choose from our curated workout programs.">
      <ol ref={listRef} className="space-y-6">
        {workouts.map((w, i) => {
          const { tone, plates } = LEVELS[w.level];
          return (
            <li key={w.name} data-lift className={`stack-card tone-${tone}`} style={{ "--i": i } as CSSProperties}>
              <div className="flex flex-wrap items-end justify-between gap-x-8 gap-y-3">
                <h2 className="text-[clamp(2.1rem,6vw,4.5rem)] leading-[0.92]">{w.name}</h2>
                <p className="text-lg font-semibold text-tone-ink">{w.level}</p>
              </div>
              <Rack tones={plates} full className="h-20 sm:h-28" />
              <p className="flex gap-6 text-base text-muted-foreground">
                <span>{w.duration}</span>
                <span>{w.exercises} exercises</span>
              </p>
            </li>
          );
        })}
      </ol>
    </DashboardLayout>
  );
}
