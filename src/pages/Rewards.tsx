import { DashboardLayout } from "@/components/DashboardLayout";
import { Star, Gift, Trophy, Target, Watch, BadgeIndianRupee, Percent } from "lucide-react";

export default function Rewards() {
  return (
    <DashboardLayout>
      <div className="space-y-6 animate-fade-in">
        <h1 className="font-display text-4xl">REWARDS</h1>
        <p className="text-muted-foreground">Earn points, unlock achievements.</p>
        <div className="grid md:grid-cols-2 lg:grid-cols-4 gap-4">
          {[
            { icon: Star, label: "Total Points", value: "0", color: "text-accent" },
            { icon: Gift, label: "Rewards Claimed", value: "0", color: "text-primary" },
            { icon: Trophy, label: "Achievements", value: "0", color: "text-accent" },
            { icon: Target, label: "Streak Bonus", value: "0x", color: "text-primary" },
          ].map((r) => (
            <div key={r.label} className="stat-card text-center py-6">
              <r.icon className={`h-8 w-8 ${r.color} mx-auto mb-2`} />
              <p className={`font-display text-3xl ${r.color}`}>{r.value}</p>
              <p className="text-xs text-muted-foreground mt-1">{r.label}</p>
            </div>
          ))}
        </div>

        {/* Available Rewards */}
        <div className="mt-12 space-y-6 pt-8 border-t border-border/50">
          <h2 className="font-display text-2xl">AVAILABLE REWARDS</h2>
          <div className="grid lg:grid-cols-2 gap-4">
            {[
              { id: 1, title: "Free 1-on-1 Trainer Session", cost: 500, icon: Target, desc: "Unlock a 45-minute personal training session with a top-rated trainer." },
              { id: 2, title: "₹1000 Off Supplements", cost: 1200, icon: BadgeIndianRupee, desc: "Get ₹1000 off on your next purchase of whey protein or pre-workout." },
              { id: 3, title: "EVO Smartwatch", cost: 5000, icon: Watch, desc: "Claim our exclusive fitness tracking smartwatch." },
              { id: 4, title: "1 Month Pro Membership", cost: 2500, icon: Percent, desc: "Upgrade to Pro tier for free for one month." }
            ].map(reward => (
              <div key={reward.id} className="flex gap-4 p-4 rounded-xl border border-border bg-card hover:border-primary/50 transition-colors">
                <div className="h-16 w-16 shrink-0 rounded-xl bg-primary/10 flex items-center justify-center border border-primary/20">
                  <reward.icon className="h-8 w-8 text-primary" />
                </div>
                <div className="flex-1 flex flex-col justify-center">
                  <div className="flex justify-between items-start mb-1">
                    <h3 className="font-semibold text-lg leading-tight">{reward.title}</h3>
                    <span className="flex shrink-0 items-center gap-1 text-sm font-bold text-accent bg-accent/10 px-2 py-0.5 rounded-md">
                      <Star className="h-3 w-3 fill-accent" /> {reward.cost}
                    </span>
                  </div>
                  <p className="text-sm text-muted-foreground line-clamp-2">{reward.desc}</p>
                </div>
                <div className="flex shrink-0 items-center justify-center border-l border-border/50 pl-4 ml-2">
                  <button className="px-4 py-2 text-sm font-semibold text-primary border border-primary/20 hover:bg-primary/10 rounded-lg transition-colors">
                    Claim
                  </button>
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>
    </DashboardLayout>
  );
}
