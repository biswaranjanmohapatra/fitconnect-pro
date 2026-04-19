import { useEffect, useState } from "react";
import { DashboardLayout } from "@/components/DashboardLayout";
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
    <DashboardLayout>
      <div className="space-y-6 animate-fade-in">
        <h1 className="font-display text-4xl">MY EARNINGS</h1>
        <div className="stat-card-yellow">
          <div className="flex items-center gap-2 mb-1"><TrendingUp className="h-4 w-4 text-accent" /><span className="text-xs text-muted-foreground">Total Earned</span></div>
          <p className="font-display text-4xl text-accent">₹{total}</p>
        </div>
        <div className="stat-card">
          {payments.length === 0 ? (
            <p className="text-center text-muted-foreground py-12">No earnings yet.</p>
          ) : (
            <div className="space-y-3">
              {payments.map((p) => (
                <div key={p.id} className="flex items-center justify-between p-4 rounded-lg bg-secondary">
                  <div><p className="text-sm font-medium">{p.description || "Session"}</p><p className="text-xs text-muted-foreground">{new Date(p.created_at).toLocaleDateString()}</p></div>
                  <span className="text-accent font-semibold">₹{p.amount}</span>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    </DashboardLayout>
  );
}
