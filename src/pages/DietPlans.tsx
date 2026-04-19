import { DashboardLayout } from "@/components/DashboardLayout";
import { Flame } from "lucide-react";

const plans = [
  { name: "Weight Loss", calories: "1500 kcal/day", meals: 5, type: "Low Carb" },
  { name: "Muscle Gain", calories: "2800 kcal/day", meals: 6, type: "High Protein" },
  { name: "Maintenance", calories: "2200 kcal/day", meals: 4, type: "Balanced" },
  { name: "Keto Plan", calories: "1800 kcal/day", meals: 4, type: "Keto" },
];

export default function DietPlans() {
  return (
    <DashboardLayout>
      <div className="space-y-6 animate-fade-in">
        <h1 className="font-display text-4xl">DIET PLANS</h1>
        <p className="text-muted-foreground">Nutrition plans tailored to your goals.</p>
        <div className="grid md:grid-cols-2 gap-4">
          {plans.map((p) => (
            <div key={p.name} className="stat-card hover:border-primary/50">
              <Flame className="h-8 w-8 text-accent mb-3" />
              <h3 className="font-display text-xl">{p.name.toUpperCase()}</h3>
              <div className="flex gap-3 mt-2 text-xs text-muted-foreground">
                <span>{p.calories}</span><span>•</span><span>{p.meals} meals</span><span>•</span><span className="text-primary">{p.type}</span>
              </div>
            </div>
          ))}
        </div>
      </div>
    </DashboardLayout>
  );
}
