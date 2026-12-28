/** One pair of plates per beat, heaviest first, in competition colours. Progress windows, 0..1. */
export const BAR_KG = 20;
export const LOADS = [
  { kg: 25, tone: "red", start: 0.1 },
  { kg: 20, tone: "blue", start: 0.27 },
  { kg: 15, tone: "yellow", start: 0.44 },
  { kg: 10, tone: "green", start: 0.61 },
] as const;

/** How long a plate takes to slide home, and how long its beat holds. */
export const SLIDE = 0.075;
export const BEAT = 0.17;
/** The camera pulls back and the loaded bar leaves the floor. */
export const LIFT = { start: 0.79, end: 0.97 } as const;

export const weightAt = (p: number) =>
  LOADS.reduce((kg, load) => (p >= load.start + SLIDE * 0.92 ? kg + load.kg * 2 : kg), BAR_KG);
