import React from "react";
import { DashboardLayout } from "@/components/DashboardLayout";
import { CountUp } from "@/components/motion/CountUp";
import { Rack } from "@/components/motion/Rack";
import { PLAN_PLATES } from "@/content/landing";
import { useAuth } from "@/contexts/AuthContext";
import { supabase } from "@/integrations/supabase/client";
import { useNavigate } from "react-router-dom";
import { Crown, Star, Zap, Check } from "lucide-react";
import { toast } from "sonner";
import { RazorpayButton } from "@/components/RazorpayButton";

const plans = [
  {
    name: "Basic",
    price: 199,
    icon: Star,
    description: "Perfect to explore EVO Fitness and track your basic workouts.",
    features: ["Access to trainer profiles", "Basic workout tracking", "Community access", "1 trainer booking/month"],
    color: "border-border",
    btnClass: "bg-secondary text-foreground",
  },
  {
    name: "Pro",
    price: 499,
    icon: Zap,
    popular: true,
    description: "Unlock advanced workouts, analytics, and unlimited trainer bookings.",
    features: ["Everything in Basic", "Unlimited trainer bookings", "Advanced workout plans", "Diet & nutrition tracking", "Priority support"],
    color: "border-primary",
    btnClass: "bg-primary text-primary-foreground",
  },
  {
    name: "Elite",
    price: 999,
    icon: Crown,
    description: "Everything in Pro plus priority trainer access and exclusive programs.",
    features: ["Everything in Pro", "Priority trainer access", "Exclusive training programs", "Monthly 1-on-1 consultation", "Dedicated support", "Custom meal plans"],
    color: "border-accent",
    btnClass: "bg-accent text-accent-foreground",
  },
];

export default function Subscriptions() {
  const { user } = useAuth();
  const navigate = useNavigate();
  const [activePlan, setActivePlan] = React.useState<string | null>(null);

  React.useEffect(() => {
    async function checkSubscription() {
      if (!user) return;
      const { data } = await supabase
        .from("subscriptions")
        .select("plan, status")
        .eq("user_id", user.id)
        .eq("status", "active")
        .limit(1);

      if (data && data.length > 0) {
        setActivePlan(data[0].plan);
      }
    }
    checkSubscription();
  }, [user]);

  const handleSubscribe = async (plan: typeof plans[0]) => {
    if (!user) return;
    const { error: subError } = await supabase.from("subscriptions").insert({
      user_id: user.id,
      plan: plan.name.toLowerCase() as any,
      amount: plan.price,
      status: "active",
      expires_at: new Date(Date.now() + 30 * 24 * 60 * 60 * 1000).toISOString(),
    });
    if (subError) { toast.error(subError.message); return; }
    navigate("/payment-history");
  };

  return (
    <DashboardLayout title="Choose your plan" subtitle="Unlock your fitness potential with the right plan.">
      <div className="space-y-8">
        <div className="grid md:grid-cols-3 gap-6 max-w-6xl mx-auto">
          {plans.map((plan) => (
            <div key={plan.name} className={`stat-card relative flex flex-col ${plan.color} ${plan.popular ? "border-primary" : ""}`}>
              {plan.popular && (
                <span className="absolute -top-3 left-1/2 -translate-x-1/2 bg-primary text-primary-foreground text-xs font-semibold px-3 py-1 rounded-full">
                  Most Popular
                </span>
              )}
              <Rack tones={PLAN_PLATES[plan.name]} className="mt-1 h-14" />
              <div className="flex items-center gap-3 mb-2 mt-4">
                <div className={`h-10 w-10 rounded-lg flex items-center justify-center ${plan.popular ? "bg-primary/20" : plan.name === "Elite" ? "bg-accent/20" : "bg-secondary"}`}>
                  <plan.icon className={`h-5 w-5 ${plan.popular ? "text-primary" : plan.name === "Elite" ? "text-accent" : "text-foreground"}`} />
                </div>
                <h3 className="font-display text-2xl">{plan.name.toUpperCase()}</h3>
              </div>
              <p className="text-sm text-muted-foreground mb-4">{plan.description}</p>
              <div className="space-y-2 mb-6">
                {plan.features.map((f, i) => (
                  <div key={f} className="flex items-center gap-2 text-sm">
                    <Check style={{ "--i": i } as React.CSSProperties} className={`tick h-4 w-4 shrink-0 ${plan.popular ? "text-primary" : plan.name === "Elite" ? "text-accent" : "text-muted-foreground"}`} />
                    {f}
                  </div>
                ))}
              </div>
              <div className="mt-auto">
                <p className="text-center mb-3">
                  <span className="text-muted-foreground text-sm">₹ </span>
                  <span className={`font-display text-5xl ${plan.popular ? "text-primary" : plan.name === "Elite" ? "text-accent" : ""}`}><CountUp value={plan.price} /></span>
                  <span className="text-muted-foreground text-sm"> /month</span>
                </p>
                {activePlan ? (
                  <button 
                    disabled 
                    className={`w-full rounded-lg py-3 font-semibold transition-opacity flex items-center justify-center gap-2 opacity-50 cursor-not-allowed ${
                      activePlan === plan.name.toLowerCase() 
                        ? plan.name === 'Elite' ? 'bg-accent text-accent-foreground' : 'bg-primary text-primary-foreground'
                        : 'bg-card border border-border text-muted-foreground'
                    }`}
                  >
                    {activePlan === plan.name.toLowerCase() ? "Current Plan" : "Unavailable (Active Sub)"}
                  </button>
                ) : (
                  <RazorpayButton
                    amount={plan.price}
                    description={`${plan.name} Plan Subscription`}
                    type="subscription"
                    onSuccess={() => handleSubscribe(plan)}
                    className={`w-full rounded-lg py-3 font-semibold transition-opacity hover:opacity-90 flex items-center justify-center gap-2 ${plan.btnClass}`}
                  >
                    Subscribe to {plan.name}
                  </RazorpayButton>
                )}
              </div>
            </div>
          ))}
        </div>
      </div>
    </DashboardLayout>
  );
}
