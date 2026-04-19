import { useEffect, useState } from "react";
import { useAuth } from "@/contexts/AuthContext";
import { DashboardLayout } from "@/components/DashboardLayout";
import { supabase } from "@/integrations/supabase/client";
import { Dumbbell, Flame, Zap, Calendar, Star, Clock, Users, Pencil, ArrowRight, Target } from "lucide-react";
import { Link } from "react-router-dom";

export default function UserDashboard() {
  const { user, profile } = useAuth();
  const [stats, setStats] = useState({ workouts: 0, calories: 0, avgWorkout: 0, minutes: 0 });

  useEffect(() => {
    if (!user) return;
    // Stats are placeholder since we don't have a workouts tracking table yet
  }, [user]);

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
          <div className="stat-card">
            <div className="flex items-center gap-2 mb-2"><Calendar className="h-4 w-4 text-foreground" /><span className="text-xs text-muted-foreground">BMI</span></div>
            <p className="font-display text-2xl">N/A</p>
            <p className="text-xs text-muted-foreground">N/A</p>
          </div>
          <div className="stat-card-green">
            <div className="flex items-center gap-2 mb-2"><Clock className="h-4 w-4 text-primary" /><span className="text-xs text-muted-foreground">Total Minutes</span></div>
            <p className="font-display text-2xl text-primary">0</p>
            <p className="text-xs text-muted-foreground">min trained</p>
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
                <p className="font-display text-3xl text-accent">0</p>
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
                <span className="font-display text-2xl">0</span>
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
