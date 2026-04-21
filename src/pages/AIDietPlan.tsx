import { useState } from "react";
import { DashboardLayout } from "@/components/DashboardLayout";
import { Bot, Sparkles, Loader2, Info } from "lucide-react";
import { toast } from "sonner";

export default function AIDietPlan() {
  const [loading, setLoading] = useState(false);
  const [result, setResult] = useState<null | any>(null);
  
  const [formData, setFormData] = useState({
    goal: "Weight Loss",
    preference: "None",
    age: "",
    weight: "",
    height: "",
    activity: "Moderate",
  });

  const handleGenerate = (e: React.FormEvent) => {
    e.preventDefault();
    if (!formData.age || !formData.weight || !formData.height) {
      toast.error("Please fill all required fields.");
      return;
    }

    setLoading(true);
    setResult(null);

    // Simulate AI Generation delay
    setTimeout(() => {
      setLoading(false);
      setResult({
        calories: formData.goal === "Weight Loss" ? "1800" : formData.goal === "Muscle Gain" ? "2800" : "2200",
        protein: formData.goal === "Muscle Gain" ? "180g" : "140g",
        carbs: formData.goal === "Weight Loss" ? "120g" : "250g",
        fat: "60g",
        meals: [
          { time: "Breakfast", name: "Oatmeal with berries and protein powder" },
          { time: "Lunch", name: "Grilled chicken salad with quinoa" },
          { time: "Snack", name: "Greek yogurt with almonds" },
          { time: "Dinner", name: "Baked salmon with asparagus and sweet potato" },
        ],
        tip: `For ${formData.goal.toLowerCase()}, consistency is key. Make sure to hydrate well and track your progress weekly.`
      });
      toast.success("AI Diet Plan generated successfully!");
    }, 2500);
  };

  return (
    <DashboardLayout>
      <div className="space-y-6 animate-fade-in max-w-4xl mx-auto">
        <div className="flex items-center gap-3">
          <div className="h-12 w-12 rounded-full bg-primary/20 flex items-center justify-center">
            <Bot className="h-6 w-6 text-primary" />
          </div>
          <div>
            <h1 className="font-display text-4xl">AI DIET PLAN</h1>
            <p className="text-muted-foreground">Generate a customized nutrition plan instantly.</p>
          </div>
        </div>

        <div className="grid md:grid-cols-2 gap-6 items-start">
          <div className="stat-card backdrop-blur-sm bg-card/50 border border-border/50">
            <form onSubmit={handleGenerate} className="space-y-4">
              <div className="space-y-2">
                <label className="text-sm font-medium">Primary Goal</label>
                <select 
                  className="w-full rounded-md border border-border bg-background px-3 py-2 text-sm"
                  value={formData.goal}
                  onChange={(e) => setFormData({ ...formData, goal: e.target.value })}
                >
                  <option>Weight Loss</option>
                  <option>Muscle Gain</option>
                  <option>Maintenance</option>
                </select>
              </div>

              <div className="space-y-2">
                <label className="text-sm font-medium">Dietary Preference</label>
                <select 
                  className="w-full rounded-md border border-border bg-background px-3 py-2 text-sm"
                  value={formData.preference}
                  onChange={(e) => setFormData({ ...formData, preference: e.target.value })}
                >
                  <option>None</option>
                  <option>Vegetarian</option>
                  <option>Vegan</option>
                  <option>Keto</option>
                  <option>Paleo</option>
                </select>
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div className="space-y-2">
                  <label className="text-sm font-medium">Age</label>
                  <input 
                    type="number" 
                    className="w-full rounded-md border border-border bg-background px-3 py-2 text-sm" 
                    placeholder="e.g. 25"
                    value={formData.age}
                    onChange={(e) => setFormData({ ...formData, age: e.target.value })}
                  />
                </div>
                <div className="space-y-2">
                  <label className="text-sm font-medium">Weight (kg)</label>
                  <input 
                    type="number" 
                    className="w-full rounded-md border border-border bg-background px-3 py-2 text-sm" 
                    placeholder="e.g. 70"
                    value={formData.weight}
                    onChange={(e) => setFormData({ ...formData, weight: e.target.value })}
                  />
                </div>
              </div>

              <div className="space-y-2">
                <label className="text-sm font-medium">Height (cm)</label>
                <input 
                  type="number" 
                  className="w-full rounded-md border border-border bg-background px-3 py-2 text-sm" 
                  placeholder="e.g. 175"
                  value={formData.height}
                  onChange={(e) => setFormData({ ...formData, height: e.target.value })}
                />
              </div>

              <div className="space-y-2">
                <label className="text-sm font-medium">Activity Level</label>
                <select 
                  className="w-full rounded-md border border-border bg-background px-3 py-2 text-sm"
                  value={formData.activity}
                  onChange={(e) => setFormData({ ...formData, activity: e.target.value })}
                >
                  <option>Sedentary</option>
                  <option>Lightly Active</option>
                  <option>Moderate</option>
                  <option>Very Active</option>
                </select>
              </div>

              <button 
                type="submit" 
                disabled={loading}
                className="w-full mt-4 flex items-center justify-center gap-2 rounded-md bg-primary text-primary-foreground px-4 py-2.5 font-medium hover:opacity-90 transition-opacity disabled:opacity-50"
              >
                {loading ? (
                  <>
                    <Loader2 className="h-5 w-5 animate-spin" />
                    Analyzing...
                  </>
                ) : (
                  <>
                    <Sparkles className="h-5 w-5" />
                    Generate Plan
                  </>
                )}
              </button>
            </form>
          </div>

          <div className="space-y-6">
            {loading && (
              <div className="stat-card backdrop-blur-sm bg-card/50 border border-primary/30 flex flex-col items-center justify-center py-12 space-y-4 animate-pulse">
                <Bot className="h-12 w-12 text-primary animate-bounce" />
                <p className="text-sm text-foreground font-medium">AI is crafting your tailored meal plan...</p>
                <p className="text-xs text-muted-foreground text-center max-w-[250px]">Analyzing your macros and finding the best ingredient combinations based on your preferences.</p>
              </div>
            )}

            {!loading && !result && (
              <div className="stat-card border-dashed border-2 bg-transparent flex flex-col items-center justify-center py-16 opacity-50">
                <Bot className="h-10 w-10 mb-3" />
                <p className="text-sm text-center">Fill out your details and let AI create the perfect nutrition plan for you.</p>
              </div>
            )}

            {result && (
              <div className="space-y-4 animate-fade-in">
                <div className="grid grid-cols-2 gap-4">
                  <div className="stat-card bg-primary/10 border-primary/20">
                    <p className="text-sm text-muted-foreground">Daily Calories</p>
                    <p className="text-3xl font-display text-primary mt-1">{result.calories}</p>
                  </div>
                  <div className="stat-card text-sm space-y-2">
                    <div className="flex justify-between border-b border-border pb-1">
                      <span className="text-muted-foreground">Protein</span>
                      <span className="font-semibold">{result.protein}</span>
                    </div>
                    <div className="flex justify-between border-b border-border pb-1">
                      <span className="text-muted-foreground">Carbs</span>
                      <span className="font-semibold">{result.carbs}</span>
                    </div>
                    <div className="flex justify-between">
                      <span className="text-muted-foreground">Fat</span>
                      <span className="font-semibold">{result.fat}</span>
                    </div>
                  </div>
                </div>

                <div className="stat-card space-y-4">
                  <h3 className="font-display text-xl border-b border-border pb-2">Your Daily Meals</h3>
                  <div className="space-y-3">
                    {result.meals.map((meal: any, idx: number) => (
                      <div key={idx} className="flex gap-4">
                        <div className="w-20 shrink-0 text-sm font-semibold text-primary">{meal.time}</div>
                        <div className="text-sm text-muted-foreground">{meal.name}</div>
                      </div>
                    ))}
                  </div>
                </div>

                <div className="stat-card bg-secondary/50 flex gap-3 text-sm">
                  <Info className="h-5 w-5 text-accent shrink-0" />
                  <p className="text-muted-foreground">{result.tip}</p>
                </div>
              </div>
            )}
          </div>
        </div>
      </div>
    </DashboardLayout>
  );
}
