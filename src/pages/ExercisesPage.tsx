import { useRef, useState } from "react";
import { DashboardLayout } from "@/components/DashboardLayout";
import { useFlip } from "@/lib/motion";
import { ChevronDown, Search, Dumbbell } from "lucide-react";

const exercises = [
  { name: "Push-Up", category: "Chest", level: "Beginner", muscles: ["Pectorals", "Triceps", "Anterior Deltoid"], instructions: "Start in plank position, lower chest to ground, push back up." },
  { name: "Bench Press", category: "Chest", level: "Intermediate", muscles: ["Pectorals", "Triceps", "Shoulders"], instructions: "Lie on bench, lower barbell to chest, press up." },
  { name: "Pull-Up", category: "Back", level: "Intermediate", muscles: ["Latissimus Dorsi", "Biceps", "Rhomboids"], instructions: "Hang from bar, pull body up until chin over bar." },
  { name: "Deadlift", category: "Back", level: "Advanced", muscles: ["Erector Spinae", "Glutes", "Hamstrings", "Traps"], instructions: "Stand over barbell, hinge at hips, lift with legs and back." },
  { name: "Squat", category: "Legs", level: "Beginner", muscles: ["Quadriceps", "Glutes", "Hamstrings", "Core"], instructions: "Stand feet shoulder-width, bend knees, lower hips, stand back up." },
  { name: "Barbell Squat", category: "Legs", level: "Intermediate", muscles: ["Quadriceps", "Glutes", "Hamstrings", "Core"], instructions: "Bar on upper back, squat down to parallel, drive up." },
  { name: "Romanian Deadlift", category: "Legs", level: "Intermediate", muscles: ["Hamstrings", "Glutes", "Lower Back"], instructions: "Hold barbell, hinge at hips keeping legs slightly bent." },
  { name: "Overhead Press", category: "Shoulders", level: "Intermediate", muscles: ["Deltoids", "Triceps", "Core"], instructions: "Press barbell from shoulders to overhead, lock arms out." },
  { name: "Lateral Raise", category: "Shoulders", level: "Beginner", muscles: ["Lateral Deltoid"], instructions: "Hold dumbbells at sides, raise arms to shoulder height." },
  { name: "Bicep Curl", category: "Arms", level: "Beginner", muscles: ["Biceps", "Forearms"], instructions: "Hold dumbbells, curl up towards shoulders, lower slowly." },
  { name: "Tricep Dip", category: "Arms", level: "Intermediate", muscles: ["Triceps", "Chest", "Shoulders"], instructions: "Support body on bars, lower by bending elbows, push back up." },
  { name: "Plank", category: "Core", level: "Beginner", muscles: ["Core", "Shoulders", "Glutes"], instructions: "Hold push-up position on forearms, keep body straight." },
];

const categories = ["All", "Chest", "Back", "Legs", "Shoulders", "Arms", "Core"];
const levels = ["All", "Beginner", "Intermediate", "Advanced"];

export default function ExercisesPage() {
  const [search, setSearch] = useState("");
  const [category, setCategory] = useState("All");
  const [level, setLevel] = useState("All");
  const [expanded, setExpanded] = useState<string | null>(null);

  const filtered = exercises.filter((e) => {
    if (category !== "All" && e.category !== category) return false;
    if (level !== "All" && e.level !== level) return false;
    if (search && !e.name.toLowerCase().includes(search.toLowerCase())) return false;
    return true;
  });

  const gridRef = useRef<HTMLDivElement>(null);
  useFlip(gridRef, filtered.map((e) => e.name).join());

  return (
    <DashboardLayout title="Master every move" subtitle="Browse exercises by muscle group, search, and learn proper form.">
      <div className="space-y-6">
        <div className="relative max-w-2xl mx-auto">
          <Search className="absolute left-4 top-3 h-5 w-5 text-muted-foreground" />
          <input type="text" placeholder="Search exercises..." value={search} onChange={(e) => setSearch(e.target.value)}
            className="w-full rounded-xl border border-border bg-card pl-12 pr-4 py-3 text-sm text-foreground placeholder:text-muted-foreground focus:border-primary focus:outline-none" />
        </div>

        <div className="flex flex-wrap gap-2 justify-center">
          {categories.map((c) => (
            <button key={c} onClick={() => setCategory(c)} className={`tab-btn ${category === c ? "tab-btn-active" : ""}`}>{c}</button>
          ))}
        </div>
        <div className="flex flex-wrap gap-2 justify-center">
          {levels.map((l) => (
            <button key={l} onClick={() => setLevel(l)} className={`tab-btn ${level === l ? "tab-btn-active" : ""}`}>{l}</button>
          ))}
        </div>

        <div ref={gridRef} className="grid items-start gap-4 md:grid-cols-2 lg:grid-cols-3">
          {filtered.length === 0 && <p className="col-span-full py-12 text-center text-muted-foreground">No exercises match. Try another muscle group or level.</p>}
          {filtered.map((e) => (
            <div key={e.name} className="stat-card border-t-2 border-t-primary">
              <div className="flex items-center justify-between mb-2">
                <div className="flex items-center gap-2">
                  <Dumbbell className="h-5 w-5 text-primary" />
                  <div>
                    <h3 className="font-display text-lg">{e.name.toUpperCase()}</h3>
                    <p className="text-xs text-muted-foreground">{e.category}</p>
                  </div>
                </div>
                <span className={`text-xs px-2 py-1 rounded ${e.level === "Beginner" ? "bg-primary/20 text-primary" : e.level === "Intermediate" ? "bg-accent/20 text-accent" : "bg-destructive/20 text-destructive"}`}>
                  {e.level}
                </span>
              </div>
              <div className="flex flex-wrap gap-1 mb-3">
                {e.muscles.map((m) => (
                  <span key={m} className="text-[10px] px-2 py-0.5 rounded-full bg-secondary text-muted-foreground">{m}</span>
                ))}
              </div>
              <button onClick={() => setExpanded(expanded === e.name ? null : e.name)} aria-expanded={expanded === e.name} className="focus-ring flex items-center gap-1 rounded text-sm font-medium text-primary">
                Instructions
                <ChevronDown aria-hidden className={`h-4 w-4 transition-transform duration-300 ${expanded === e.name ? "rotate-180" : ""}`} />
              </button>
              <div className="fold" data-open={expanded === e.name}>
                <div><p className="mt-2 rounded bg-secondary p-3 text-sm text-muted-foreground">{e.instructions}</p></div>
              </div>
            </div>
          ))}
        </div>
      </div>
    </DashboardLayout>
  );
}
