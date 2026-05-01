import { useEffect, useState } from "react";
import { DashboardLayout } from "@/components/DashboardLayout";
import { useAuth } from "@/contexts/AuthContext";
import { Star, Gift, Trophy, Target, Watch, BadgeIndianRupee, Percent, CheckCircle, Flame, Clock, TrendingUp, ArrowUp, ArrowDown, Sparkles } from "lucide-react";
import { toast } from "sonner";
import {
  getPoints,
  getStreak,
  canCheckinToday,
  performCheckin,
  getHistory,
  redeemPoints,
  POINT_VALUES,
  type PointsHistoryEntry,
} from "@/utils/rewardPoints";

const REWARDS = [
  { id: 1, title: "Free 1-on-1 Trainer Session", cost: 500, icon: Target, desc: "Unlock a 45-minute personal training session with a top-rated trainer." },
  { id: 2, title: "₹100 Off Next Booking", cost: 200, icon: BadgeIndianRupee, desc: "Get ₹100 off on your next trainer booking or subscription." },
  { id: 3, title: "EVO Premium Smartwatch", cost: 5000, icon: Watch, desc: "Claim our exclusive fitness tracking smartwatch." },
  { id: 4, title: "1 Month Pro Membership", cost: 2500, icon: Percent, desc: "Upgrade to Pro tier for free for one month." },
];

const TASKS = [
  { label: "Daily Check-in", points: POINT_VALUES.DAILY_CHECKIN, desc: "Open the app every day", icon: CheckCircle },
  { label: "Book a Trainer", points: POINT_VALUES.TRAINER_BOOKING, desc: "Complete a trainer booking", icon: Target },
  { label: "Buy Subscription", points: POINT_VALUES.SUBSCRIPTION_PURCHASE, desc: "Purchase any subscription plan", icon: Sparkles },
  { label: "3-Day Streak", points: POINT_VALUES.STREAK_BONUS_3, desc: "Check-in 3 days in a row", icon: Flame },
  { label: "7-Day Streak", points: POINT_VALUES.STREAK_BONUS_7, desc: "Check-in 7 days in a row", icon: Flame },
  { label: "30-Day Streak", points: POINT_VALUES.STREAK_BONUS_30, desc: "Check-in 30 days in a row", icon: Trophy },
];

export default function Rewards() {
  const { user } = useAuth();
  const [points, setPointsState] = useState(0);
  const [streak, setStreakState] = useState(0);
  const [canCheckin, setCanCheckin] = useState(false);
  const [history, setHistory] = useState<PointsHistoryEntry[]>([]);
  const [checkinAnimation, setCheckinAnimation] = useState(false);

  const refreshState = () => {
    if (!user) return;
    setPointsState(getPoints(user.id));
    setStreakState(getStreak(user.id));
    setCanCheckin(canCheckinToday(user.id));
    setHistory(getHistory(user.id));
  };

  useEffect(() => {
    refreshState();
  }, [user]);

  const handleCheckin = () => {
    if (!user) return;
    const result = performCheckin(user.id);
    if (result.pointsEarned === 0) {
      toast.info("You've already checked in today! Come back tomorrow.");
      return;
    }
    setCheckinAnimation(true);
    setTimeout(() => setCheckinAnimation(false), 1500);

    if (result.bonusPoints > 0) {
      toast.success(`🔥 +${result.pointsEarned + result.bonusPoints} points! ${result.streak}-day streak bonus!`, { duration: 4000 });
    } else {
      toast.success(`✅ +${result.pointsEarned} points! Day ${result.streak} streak!`);
    }
    refreshState();
  };

  const handleClaimReward = (reward: typeof REWARDS[0]) => {
    if (!user) return;
    if (points < reward.cost) {
      toast.error(`Not enough points! You need ${reward.cost - points} more.`);
      return;
    }
    const success = redeemPoints(user.id, reward.cost, `Claimed: ${reward.title}`);
    if (success) {
      toast.success(`🎉 Claimed "${reward.title}"! ${reward.cost} points redeemed.`, { duration: 4000 });
      refreshState();
    }
  };

  const totalEarned = history.filter(h => h.type === "earned").reduce((s, h) => s + h.points, 0);
  const totalRedeemed = history.filter(h => h.type === "redeemed").reduce((s, h) => s + h.points, 0);
  const achievements = [
    { done: streak >= 3, label: "3-Day Streak" },
    { done: streak >= 7, label: "7-Day Streak" },
    { done: streak >= 14, label: "14-Day Streak" },
    { done: streak >= 30, label: "30-Day Streak" },
    { done: totalEarned >= 100, label: "100 Points Club" },
    { done: totalRedeemed > 0, label: "First Claim" },
  ];
  const achievementCount = achievements.filter(a => a.done).length;

  // Streak milestones for visual
  const streakMilestones = [3, 7, 14, 30];
  const nextMilestone = streakMilestones.find(m => streak < m) || 30;

  return (
    <DashboardLayout>
      <div className="space-y-8 animate-fade-in">
        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
          <div>
            <h1 className="font-display text-4xl">REWARDS</h1>
            <p className="text-muted-foreground">Earn points, unlock discounts, claim prizes.</p>
          </div>
          {/* Daily Check-in Button */}
          <button
            onClick={handleCheckin}
            disabled={!canCheckin}
            className={`flex items-center gap-2 px-6 py-3 rounded-xl font-bold text-sm transition-all duration-300 ${
              canCheckin
                ? "bg-gradient-to-r from-primary to-emerald-400 text-primary-foreground shadow-lg shadow-primary/30 hover:shadow-xl hover:shadow-primary/40 hover:scale-[1.02] active:scale-95"
                : "bg-secondary text-muted-foreground cursor-not-allowed opacity-60"
            } ${checkinAnimation ? "animate-bounce" : ""}`}
          >
            <CheckCircle className="h-5 w-5" />
            {canCheckin ? "DAILY CHECK-IN" : "✓ CHECKED IN TODAY"}
          </button>
        </div>

        {/* Stats Row */}
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
          <div className="stat-card-yellow text-center py-6">
            <Star className="h-8 w-8 text-accent mx-auto mb-2" />
            <p className="font-display text-3xl text-accent">{points}</p>
            <p className="text-xs text-muted-foreground mt-1">Total Points</p>
          </div>
          <div className="stat-card text-center py-6">
            <Gift className="h-8 w-8 text-primary mx-auto mb-2" />
            <p className="font-display text-3xl text-primary">{totalRedeemed}</p>
            <p className="text-xs text-muted-foreground mt-1">Points Redeemed</p>
          </div>
          <div className="stat-card text-center py-6">
            <Trophy className="h-8 w-8 text-accent mx-auto mb-2" />
            <p className="font-display text-3xl text-accent">{achievementCount}</p>
            <p className="text-xs text-muted-foreground mt-1">Achievements</p>
          </div>
          <div className="stat-card text-center py-6 relative overflow-hidden">
            <Flame className={`h-8 w-8 mx-auto mb-2 ${streak >= 3 ? "text-orange-500" : "text-primary"}`} />
            <p className={`font-display text-3xl ${streak >= 7 ? "text-orange-500" : "text-primary"}`}>{streak}x</p>
            <p className="text-xs text-muted-foreground mt-1">Day Streak</p>
            {streak >= 3 && (
              <div className="absolute top-2 right-2 text-[8px] font-bold bg-orange-500/20 text-orange-500 px-2 py-0.5 rounded-full border border-orange-500/30">
                🔥 ON FIRE
              </div>
            )}
          </div>
        </div>

        {/* Streak Progress Bar */}
        <div className="stat-card">
          <div className="flex items-center justify-between mb-3">
            <h3 className="font-display text-sm flex items-center gap-2">
              <Flame className="h-4 w-4 text-orange-500" /> STREAK PROGRESS
            </h3>
            <span className="text-xs text-muted-foreground">Next milestone: {nextMilestone} days</span>
          </div>
          <div className="w-full h-3 bg-secondary rounded-full overflow-hidden">
            <div
              className="h-full rounded-full bg-gradient-to-r from-orange-500 via-amber-400 to-yellow-300 transition-all duration-700 ease-out"
              style={{ width: `${Math.min(100, (streak / nextMilestone) * 100)}%` }}
            />
          </div>
          <div className="flex justify-between mt-2">
            {streakMilestones.map(m => (
              <span key={m} className={`text-[10px] font-bold ${streak >= m ? "text-orange-500" : "text-muted-foreground"}`}>
                {m}d {streak >= m ? "✓" : ""}
              </span>
            ))}
          </div>
        </div>

        {/* How to Earn Points */}
        <div className="space-y-4">
          <h2 className="font-display text-2xl flex items-center gap-2">
            <TrendingUp className="h-5 w-5 text-primary" /> HOW TO EARN POINTS
          </h2>
          <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-3">
            {TASKS.map((task) => (
              <div key={task.label} className="flex items-center gap-3 p-4 rounded-xl border border-border bg-card hover:border-primary/40 transition-colors">
                <div className="h-10 w-10 shrink-0 rounded-lg bg-primary/10 flex items-center justify-center border border-primary/20">
                  <task.icon className="h-5 w-5 text-primary" />
                </div>
                <div className="flex-1">
                  <p className="text-sm font-semibold">{task.label}</p>
                  <p className="text-xs text-muted-foreground">{task.desc}</p>
                </div>
                <span className="flex items-center gap-1 text-xs font-bold text-accent bg-accent/10 px-2 py-1 rounded-md border border-accent/20">
                  <Star className="h-3 w-3 fill-accent" />+{task.points}
                </span>
              </div>
            ))}
          </div>
        </div>

        {/* Discount Info */}
        <div className="stat-card border-accent/30 bg-gradient-to-r from-accent/5 to-transparent">
          <div className="flex items-start gap-4">
            <div className="h-12 w-12 shrink-0 rounded-xl bg-accent/10 flex items-center justify-center border border-accent/20">
              <Percent className="h-6 w-6 text-accent" />
            </div>
            <div>
              <h3 className="font-display text-lg">USE POINTS FOR DISCOUNTS</h3>
              <p className="text-sm text-muted-foreground mt-1">
                Every <strong className="text-accent">{POINT_VALUES.POINTS_PER_RUPEE_DISCOUNT} points = ₹1 discount</strong> on your next booking or subscription.
                Max <strong className="text-accent">{POINT_VALUES.MAX_DISCOUNT_PERCENT}% off</strong> per purchase.
                Your points: <strong className="text-accent">{points} pts</strong> = up to <strong className="text-accent">₹{Math.floor(points / POINT_VALUES.POINTS_PER_RUPEE_DISCOUNT)} discount</strong>
              </p>
            </div>
          </div>
        </div>

        {/* Available Rewards */}
        <div className="space-y-4">
          <h2 className="font-display text-2xl flex items-center gap-2">
            <Gift className="h-5 w-5 text-primary" /> AVAILABLE REWARDS
          </h2>
          <div className="grid lg:grid-cols-2 gap-4">
            {REWARDS.map(reward => {
              const canAfford = points >= reward.cost;
              return (
                <div key={reward.id} className={`flex gap-4 p-4 rounded-xl border bg-card transition-all ${canAfford ? "border-primary/50 hover:border-primary hover:shadow-lg hover:shadow-primary/5" : "border-border opacity-70"}`}>
                  <div className={`h-16 w-16 shrink-0 rounded-xl flex items-center justify-center border ${canAfford ? "bg-primary/10 border-primary/20" : "bg-secondary border-border"}`}>
                    <reward.icon className={`h-8 w-8 ${canAfford ? "text-primary" : "text-muted-foreground"}`} />
                  </div>
                  <div className="flex-1 flex flex-col justify-center">
                    <div className="flex justify-between items-start mb-1">
                      <h3 className="font-semibold text-lg leading-tight">{reward.title}</h3>
                      <span className={`flex shrink-0 items-center gap-1 text-sm font-bold px-2 py-0.5 rounded-md ${canAfford ? "text-accent bg-accent/10" : "text-muted-foreground bg-secondary"}`}>
                        <Star className={`h-3 w-3 ${canAfford ? "fill-accent" : ""}`} /> {reward.cost}
                      </span>
                    </div>
                    <p className="text-sm text-muted-foreground line-clamp-2">{reward.desc}</p>
                    {!canAfford && (
                      <p className="text-[10px] text-muted-foreground mt-1">Need {reward.cost - points} more points</p>
                    )}
                  </div>
                  <div className="flex shrink-0 items-center justify-center border-l border-border/50 pl-4 ml-2">
                    <button
                      onClick={() => handleClaimReward(reward)}
                      disabled={!canAfford}
                      className={`px-4 py-2 text-sm font-semibold rounded-lg transition-all ${
                        canAfford
                          ? "text-primary border border-primary/20 hover:bg-primary hover:text-primary-foreground"
                          : "text-muted-foreground border border-border cursor-not-allowed"
                      }`}
                    >
                      Claim
                    </button>
                  </div>
                </div>
              );
            })}
          </div>
        </div>

        {/* Points History */}
        <div className="space-y-4">
          <h2 className="font-display text-2xl flex items-center gap-2">
            <Clock className="h-5 w-5 text-primary" /> POINTS HISTORY
          </h2>
          <div className="stat-card">
            {history.length === 0 ? (
              <p className="text-center text-muted-foreground py-8">No activity yet. Start by checking in today!</p>
            ) : (
              <div className="space-y-2 max-h-[300px] overflow-y-auto pr-2">
                {history.map((h) => (
                  <div key={h.id} className="flex items-center justify-between p-3 rounded-lg bg-secondary">
                    <div className="flex items-center gap-3">
                      <div className={`h-8 w-8 rounded-full flex items-center justify-center ${h.type === "earned" ? "bg-primary/20" : "bg-accent/20"}`}>
                        {h.type === "earned" ? <ArrowUp className="h-4 w-4 text-primary" /> : <ArrowDown className="h-4 w-4 text-accent" />}
                      </div>
                      <div>
                        <p className="text-sm font-medium">{h.reason}</p>
                        <p className="text-[10px] text-muted-foreground">{new Date(h.date).toLocaleDateString("en-IN", { day: "numeric", month: "short", year: "numeric", hour: "2-digit", minute: "2-digit" })}</p>
                      </div>
                    </div>
                    <span className={`text-sm font-bold ${h.type === "earned" ? "text-primary" : "text-accent"}`}>
                      {h.type === "earned" ? "+" : "−"}{h.points}
                    </span>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>

        {/* Achievements */}
        <div className="space-y-4">
          <h2 className="font-display text-2xl flex items-center gap-2">
            <Trophy className="h-5 w-5 text-accent" /> ACHIEVEMENTS
          </h2>
          <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-6 gap-3">
            {achievements.map((a) => (
              <div key={a.label} className={`stat-card text-center py-4 transition-all ${a.done ? "border-accent/50 bg-accent/5" : "opacity-40"}`}>
                <div className={`h-10 w-10 rounded-full mx-auto mb-2 flex items-center justify-center ${a.done ? "bg-accent/20 border border-accent/30" : "bg-secondary"}`}>
                  {a.done ? <Trophy className="h-5 w-5 text-accent" /> : <Trophy className="h-5 w-5 text-muted-foreground" />}
                </div>
                <p className={`text-[10px] font-bold uppercase tracking-wider ${a.done ? "text-accent" : "text-muted-foreground"}`}>{a.label}</p>
              </div>
            ))}
          </div>
        </div>
      </div>
    </DashboardLayout>
  );
}
