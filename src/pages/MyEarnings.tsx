import { useEffect, useState } from "react";
import { DashboardLayout } from "@/components/DashboardLayout";
import { CountUp } from "@/components/motion/CountUp";
import { useAuth } from "@/contexts/AuthContext";
import { supabase } from "@/integrations/supabase/client";
import { TrendingUp } from "lucide-react";

export default function MyEarnings() {
  const { user } = useAuth();
  const [payments, setPayments] = useState<any[]>([]);

  useEffect(() => {
    if (!user) return;
    supabase.from("payments").select("*").eq("trainer_id", user.id).eq("status", "paid").order("created_at", { ascending: false })
      .then(({ data }) => setPayments(data || []));
  }, [user]);

  const total = payments.reduce((s, p) => s + p.amount, 0);

  return (
    <DashboardLayout title="My earnings">
      <div className="space-y-6">
        <div className="stat-card-yellow">
          <div className="flex items-center gap-2 mb-1"><TrendingUp className="h-4 w-4 text-accent" /><span className="text-xs text-muted-foreground">Total Earned</span></div>
          <p className="font-display text-4xl text-accent"><CountUp value={total} prefix="₹" /></p>
        </div>
        <div className="stat-card p-0 overflow-hidden">
          {payments.length === 0 ? (
            <p className="text-center text-muted-foreground py-12">No earnings yet.</p>
          ) : (
            <div className="divide-y divide-border/50">
              {payments.map((p) => (
                <div key={p.id} data-lift className="flex items-center justify-between p-6 hover:bg-white/5 transition-colors">
                  <div className="space-y-1">
                    <p className="font-medium text-sm">{p.description || "Session Booking"}</p>
                    <p className="text-[10px] text-muted-foreground uppercase tracking-widest">
                      {new Date(p.created_at).toLocaleDateString(undefined, { 
                        weekday: 'short', year: 'numeric', month: 'short', day: 'numeric' 
                      })}
                    </p>
                  </div>
                  <div className="text-right">
                    <p className="text-accent font-display text-2xl font-bold">₹{p.amount}</p>
                    <p className="text-[8px] text-green-500 font-bold uppercase tracking-tighter">Settled</p>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    </DashboardLayout>
  );
}
