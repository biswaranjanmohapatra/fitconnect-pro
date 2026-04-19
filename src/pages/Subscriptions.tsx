import React from "react";
import { DashboardLayout } from "@/components/DashboardLayout";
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
    <DashboardLayout>
      <div className="space-y-8 animate-fade-in">
        <div className="text-center">
          <span className="inline-flex items-center gap-2 rounded-full bg-primary/10 border border-primary/30 px-4 py-1.5 text-sm text-primary mb-4">
            <Crown className="h-4 w-4" /> Subscription Plans
          </span>
          <h1 className="font-display text-5xl mt-4">CHOOSE YOUR PLAN</h1>
          <p className="text-muted-foreground mt-2 max-w-lg mx-auto">
            Unlock your fitness potential with the right plan.
          </p>
        </div>

        <div className="grid md:grid-cols-3 gap-6 max-w-5xl mx-auto">
          {plans.map((plan) => (
            <div key={plan.name} className={`stat-card relative ${plan.color} ${plan.popular ? "border-primary" : ""}`}>
              {plan.popular && (
                <span className="absolute -top-3 left-1/2 -translate-x-1/2 bg-primary text-primary-foreground text-xs font-semibold px-3 py-1 rounded-full">
                  Most Popular
                </span>
              )}
              <div className="flex items-center gap-3 mb-2 mt-2">
                <div className={`h-10 w-10 rounded-lg flex items-center justify-center ${plan.popular ? "bg-primary/20" : plan.name === "Elite" ? "bg-accent/20" : "bg-secondary"}`}>
                  <plan.icon className={`h-5 w-5 ${plan.popular ? "text-primary" : plan.name === "Elite" ? "text-accent" : "text-foreground"}`} />
                </div>
                <div>
                  <h3 className="font-display text-xl">{plan.name.toUpperCase()}</h3>
                  <p className={`text-sm font-semibold ${plan.popular ? "text-primary" : plan.name === "Elite" ? "text-accent" : ""}`}>₹{plan.price} / month</p>
                </div>
              </div>
              <p className="text-sm text-muted-foreground mb-4">{plan.description}</p>
              <div className="space-y-2 mb-6">
                {plan.features.map((f) => (
                  <div key={f} className="flex items-center gap-2 text-sm">
                    <Check className={`h-4 w-4 ${plan.popular ? "text-primary" : plan.name === "Elite" ? "text-accent" : "text-muted-foreground"}`} />
                    {f}
                  </div>
                ))}
              </div>
              <div className="mt-auto">
                <p className="text-center mb-3">
                  <span className="text-muted-foreground text-sm">₹ </span>
                  <span className={`font-display text-3xl ${plan.popular ? "text-primary" : plan.name === "Elite" ? "text-accent" : ""}`}>{plan.price}</span>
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
