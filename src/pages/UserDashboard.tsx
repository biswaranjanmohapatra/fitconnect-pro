import { useEffect, useState } from "react";
import { useAuth } from "@/contexts/AuthContext";
import { DashboardLayout } from "@/components/DashboardLayout";
import { supabase } from "@/integrations/supabase/client";
import { Dumbbell, Flame, Zap, Calendar, Star, Clock, Users, Pencil, ArrowRight, Target, Apple, Sun, Moon } from "lucide-react";
import { Link } from "react-router-dom";
import { getPoints, getStreak } from "@/utils/rewardPoints";

const DAILY_PLANS = [
  {
    day: "Sunday",
    breakfast: "Greek Yogurt with Berries & Nuts",
    lunch: "Quinoa & Avocado Salad",
    dinner: "Grilled Salmon with Asparagus",
    workout: "Light Cardio: 30 min Walk or Yoga"
  },
  {
    day: "Monday",
    breakfast: "Scrambled Eggs with Avocado Toast",
    lunch: "Grilled Chicken with Brown Rice",
    dinner: "Lean Beef Stir-fry with Veggies",
    workout: "Upper Body Power: Push-ups & Rows"
  },
  {
    day: "Tuesday",
    breakfast: "Oatmeal with Blueberries & Flaxseed",
    lunch: "Tuna Salad Wrap with Hummus",
    dinner: "Baked Chicken & Sweet Potatoes",
    workout: "Lower Body Strength: Squats & Lunges"
  },
  {
    day: "Wednesday",
    breakfast: "Protein Smoothie with Spinach & PB",
    lunch: "Lentil Soup with Whole Grain Bread",
    dinner: "Roasted Tofu & Mixed Grain Bowl",
    workout: "HIIT: 20 min Circuit Training"
  },
  {
    day: "Thursday",
    breakfast: "Chia Seed Pudding with Mango",
    lunch: "Turkey & Swiss Cheese Sandwich",
    dinner: "Shrimp Scampi with Zucchini Noodles",
    workout: "Pull Day: Pull-ups & Bicep Curls"
  },
  {
    day: "Friday",
    breakfast: "Whole Grain Pancakes with Fruit",
    lunch: "Cobb Salad with Lean Chicken",
    dinner: "Pesto Pasta with Grilled Veggies",
    workout: "Push Day: Bench Press & Tricep Dips"
  },
  {
    day: "Saturday",
    breakfast: "Omelette with Peppers & Onion",
    lunch: "Buddha Bowl with Chickpeas",
    dinner: "Homemade Thin Crust Veggie Pizza",
    workout: "Core & Mobility: Planks & Stretching"
  }
];

export default function UserDashboard() {
  const { user, profile } = useAuth();
  const [stats, setStats] = useState({ workouts: 0, calories: 0, avgWorkout: 0, minutes: 0 });
  const [rewardPts, setRewardPts] = useState(0);
  const [streakDays, setStreakDays] = useState(0);

  useEffect(() => {
    if (!user) return;
    // Stats are placeholder since we don't have a workouts tracking table yet
    setRewardPts(getPoints(user.id));
    setStreakDays(getStreak(user.id));
  }, [user]);

  // HealthifyMe Calculations
  const height = user?.user_metadata?.height; // in cm
  const weight = user?.user_metadata?.weight; // in kg
  
  let bmi = 0;
  let bmiCategory = "N/A";
  let targetWeight = 0;
  let weightToLose = 0;

  if (height && weight) {
    const heightInMeters = height / 100;
    bmi = parseFloat((weight / (heightInMeters * heightInMeters)).toFixed(1));
    
    if (bmi < 18.5) bmiCategory = "Underweight";
    else if (bmi < 25) bmiCategory = "Normal";
    else if (bmi < 30) bmiCategory = "Overweight";
    else bmiCategory = "Obese";

    // Target BMI 22 (healthify-style suggestion)
    targetWeight = parseFloat((22 * heightInMeters * heightInMeters).toFixed(1));
    weightToLose = parseFloat((weight - targetWeight).toFixed(1));
  }

  const todayIndex = new Date().getDay();
  const todaysPlan = DAILY_PLANS[todayIndex];

  const quickLinks = [
    { to: "/workouts", label: "Workouts", icon: Dumbbell },
    { to: "/diet-plans", label: "Diet Plans", icon: Flame },
    { to: "/booking-history", label: "Calendar", icon: Calendar },
    { to: "/exercises", label: "Exercises", icon: Target },
    { to: "/rewards", label: "Rewards", icon: Star },
  ];

  const days = ["M", "T", "W", "T", "F", "S", "S"];

  return (
    <DashboardLayout>
      <div className="space-y-8 animate-fade-in">
        <div>
          <h1 className="font-display text-4xl">WELCOME, {profile?.full_name?.toUpperCase() || "USER"}</h1>
          <p className="text-muted-foreground">Track your progress and crush your goals.</p>
        </div>

        {/* Quick Links */}
        <div className="grid grid-cols-2 md:grid-cols-5 gap-4">
          {quickLinks.map((ql) => (
            <Link key={ql.to} to={ql.to} className="stat-card flex flex-col items-center gap-2 py-6 hover:border-primary/50">
              <ql.icon className="h-7 w-7 text-primary" />
              <span className="text-sm font-medium">{ql.label}</span>
            </Link>
          ))}
        </div>

        {/* Stats Row */}
        <div className="grid grid-cols-2 md:grid-cols-5 gap-4">
          <div className="stat-card-green">
            <div className="flex items-center gap-2 mb-2"><Flame className="h-4 w-4 text-primary" /><span className="text-xs text-muted-foreground">Total Workouts</span></div>
            <p className="font-display text-2xl text-primary">0</p>
            <p className="text-xs text-muted-foreground">sessions</p>
          </div>
          <div className="stat-card-green">
            <div className="flex items-center gap-2 mb-2"><Flame className="h-4 w-4 text-accent" /><span className="text-xs text-muted-foreground">Calories Burned</span></div>
            <p className="font-display text-2xl text-accent">0</p>
            <p className="text-xs text-muted-foreground">kcal</p>
          </div>
          <div className="stat-card-green">
            <div className="flex items-center gap-2 mb-2"><Zap className="h-4 w-4 text-primary" /><span className="text-xs text-muted-foreground">Avg / Workout</span></div>
            <p className="font-display text-2xl text-primary">0</p>
            <p className="text-xs text-muted-foreground">kcal</p>
          </div>
          <div className="stat-card border-primary/30 bg-primary/5">
            <div className="flex items-center gap-2 mb-2"><Target className="h-4 w-4 text-primary" /><span className="text-xs text-muted-foreground">BMI Status</span></div>
            <p className="font-display text-2xl text-primary">{bmi || "N/A"}</p>
            <p className={`text-[10px] font-bold ${bmiCategory === 'Normal' ? 'text-green-500' : 'text-orange-500'}`}>{bmiCategory.toUpperCase()}</p>
          </div>
          <div className="stat-card border-accent/30 bg-accent/5">
            <div className="flex items-center gap-2 mb-2"><Flame className="h-4 w-4 text-accent" /><span className="text-xs text-muted-foreground">Weight Goal</span></div>
            <p className="font-display text-2xl text-accent">{weightToLose > 0 ? `-${weightToLose}` : weightToLose < 0 ? `+${Math.abs(weightToLose)}` : "0"}</p>
            <p className="text-[10px] text-muted-foreground">kg to reach ideal ({targetWeight}kg)</p>
          </div>
          <div className="stat-card-green">
            <div className="flex items-center gap-2 mb-2"><Clock className="h-4 w-4 text-primary" /><span className="text-xs text-muted-foreground">Total Minutes</span></div>
            <p className="font-display text-2xl text-primary">0</p>
            <p className="text-xs text-muted-foreground">min trained</p>
          </div>
        </div>

        {/* Daily Routine Section - Healthify Style */}
        <div className="space-y-4">
          <div className="flex items-center justify-between">
            <h2 className="font-display text-2xl flex items-center gap-2">
              <Apple className="h-6 w-6 text-primary" /> TODAY'S ROUTINE <span className="text-sm font-normal text-muted-foreground ml-2">({todaysPlan.day})</span>
            </h2>
            <Link to="/diet-plans" className="text-xs text-primary hover:underline">View Full Week →</Link>
          </div>

          <div className="grid md:grid-cols-4 gap-4">
            <div className="stat-card hover:border-primary/50 transition-all flex flex-col gap-3">
              <div className="flex items-center gap-2 text-primary font-semibold text-sm">
                <Sun className="h-4 w-4" /> BREAKFAST
              </div>
              <p className="text-sm">{todaysPlan.breakfast}</p>
            </div>
            <div className="stat-card hover:border-primary/50 transition-all flex flex-col gap-3">
              <div className="flex items-center gap-2 text-primary font-semibold text-sm">
                <Apple className="h-4 w-4" /> LUNCH
              </div>
              <p className="text-sm">{todaysPlan.lunch}</p>
            </div>
            <div className="stat-card hover:border-primary/50 transition-all flex flex-col gap-3">
              <div className="flex items-center gap-2 text-primary font-semibold text-sm">
                <Moon className="h-4 w-4" /> DINNER
              </div>
              <p className="text-sm">{todaysPlan.dinner}</p>
            </div>
            <div className="stat-card border-accent/50 bg-accent/5 hover:border-accent transition-all flex flex-col gap-3">
              <div className="flex items-center gap-2 text-accent font-semibold text-sm">
                <Dumbbell className="h-4 w-4" /> WORKOUT
              </div>
              <p className="text-sm font-medium">{todaysPlan.workout}</p>
            </div>
          </div>
        </div>

        {/* Profile, Rewards, Streak */}
        <div className="grid md:grid-cols-3 gap-6">
          <div className="stat-card">
            <div className="flex items-center justify-between mb-4">
              <h3 className="font-display text-lg flex items-center gap-2">
                <Users className="h-5 w-5 text-primary" /> PROFILE
              </h3>
              <button className="text-xs text-primary flex items-center gap-1"><Pencil className="h-3 w-3" /> Edit</button>
            </div>
            <div className="flex flex-col items-center gap-3">
              <div className="h-20 w-20 rounded-full bg-primary/20 flex items-center justify-center text-3xl">💪</div>
              <p className="font-semibold">{profile?.full_name || "User"}</p>
            </div>
          </div>

          <div className="stat-card-yellow">
            <div className="flex items-center justify-between mb-3">
              <h3 className="font-display text-lg flex items-center gap-2">
                <Star className="h-5 w-5 text-accent" /> REWARD POINTS
              </h3>
              <ArrowRight className="h-4 w-4 text-muted-foreground" />
            </div>
            <div className="flex items-center gap-3">
              <div className="h-12 w-12 rounded-full border-2 border-accent/50 flex items-center justify-center">
                <Star className="h-6 w-6 text-accent" />
              </div>
              <div>
              <p className="font-display text-3xl text-accent">{rewardPts}</p>
                <p className="text-xs text-muted-foreground">Total Points</p>
              </div>
            </div>
          </div>

          <div className="stat-card">
            <h3 className="font-display text-lg flex items-center gap-2 mb-3">
              <Clock className="h-5 w-5 text-primary" /> WORKOUT STREAK
            </h3>
            <div className="flex justify-center mb-4">
              <div className="h-20 w-20 rounded-full border-2 border-border flex flex-col items-center justify-center">
                <span className="font-display text-2xl">{streakDays}</span>
                <span className="text-[10px] text-muted-foreground">days</span>
              </div>
            </div>
            <div className="grid grid-cols-7 gap-1 text-center">
              {days.map((d, i) => (
                <div key={i}>
                  <span className="text-xs font-medium">{d}</span>
                  <div className="text-[10px] text-muted-foreground mt-1">{d}</div>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>
    </DashboardLayout>
  );
}
