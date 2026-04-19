import { DashboardLayout } from "@/components/DashboardLayout";
import { Dumbbell } from "lucide-react";

const workouts = [
  { name: "Full Body Blast", duration: "45 min", level: "Beginner", exercises: 8 },
  { name: "Upper Body Power", duration: "40 min", level: "Intermediate", exercises: 10 },
  { name: "Leg Day Crusher", duration: "50 min", level: "Advanced", exercises: 12 },
  { name: "Core Strength", duration: "30 min", level: "Beginner", exercises: 6 },
  { name: "HIIT Cardio", duration: "25 min", level: "Intermediate", exercises: 8 },
  { name: "Flexibility Flow", duration: "35 min", level: "Beginner", exercises: 10 },
];

export default function Workouts() {
  return (
    <DashboardLayout>
      <div className="space-y-6 animate-fade-in">
        <h1 className="font-display text-4xl">WORKOUTS</h1>
        <p className="text-muted-foreground">Choose from our curated workout programs.</p>
        <div className="grid md:grid-cols-3 gap-4">
          {workouts.map((w) => (
            <div key={w.name} className="stat-card hover:border-primary/50 cursor-pointer">
              <Dumbbell className="h-8 w-8 text-primary mb-3" />
              <h3 className="font-display text-xl">{w.name.toUpperCase()}</h3>
              <div className="flex gap-3 mt-2 text-xs text-muted-foreground">
                <span>{w.duration}</span>
                <span>•</span>
                <span>{w.exercises} exercises</span>
                <span>•</span>
                <span className={w.level === "Beginner" ? "text-primary" : w.level === "Intermediate" ? "text-accent" : "text-destructive"}>{w.level}</span>
              </div>
            </div>
          ))}
        </div>
      </div>
    </DashboardLayout>
  );
}
