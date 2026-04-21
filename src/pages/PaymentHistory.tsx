import { useEffect, useState } from "react";
import { DashboardLayout } from "@/components/DashboardLayout";
import { supabase } from "@/integrations/supabase/client";
import { useAuth } from "@/contexts/AuthContext";
import { CreditCard, TrendingUp } from "lucide-react";

export default function PaymentHistory() {
  const { user, role } = useAuth();
  const [payments, setPayments] = useState<any[]>([]);

  useEffect(() => {
    if (!user) return;
    let query = supabase.from("payments").select("*").order("created_at", { ascending: false });
    if (role === "trainer") query = query.eq("trainer_id", user.id);
    else if (role !== "admin") query = query.eq("user_id", user.id);
    query.then(({ data }) => setPayments(data || []));
  }, [user, role]);

  const total = payments.reduce((sum, p) => sum + p.amount, 0);

  return (
    <DashboardLayout>
      <div className="space-y-6 animate-fade-in">
        <h1 className="font-display text-4xl">PAYMENT HISTORY</h1>
        <div className="stat-card-green">
          <div className="flex items-center gap-2 mb-1"><TrendingUp className="h-4 w-4 text-primary" /><span className="text-xs text-muted-foreground">Total Spent</span></div>
          <p className="font-display text-3xl text-primary">₹{total}</p>
        </div>
        <div className="stat-card">
          {payments.length === 0 ? (
            <p className="text-center text-muted-foreground py-12">No payments yet.</p>
          ) : (
            <div className="space-y-3">
              {payments.map((p) => (
                <div key={p.id} className="flex items-center justify-between p-4 rounded-lg bg-secondary">
                  <div className="flex items-center gap-3">
                    <CreditCard className="h-5 w-5 text-primary" />
                    <div>
                      <p className="text-sm font-medium">{p.description || (p.type === "subscription" ? "Subscription" : "Trainer Session")}</p>
                      <p className="text-xs text-muted-foreground">{new Date(p.created_at).toLocaleDateString()}</p>
                    </div>
                  </div>
                  <div className="flex items-center gap-3">
                    <span className="text-sm font-semibold text-accent">₹{p.amount}</span>
                    <span className={`text-[10px] font-bold uppercase tracking-wider px-3 py-1 rounded-full border ${
                      p.status === "paid" || p.status === "success" 
                        ? "bg-primary/20 text-primary border-primary/30" 
                        : p.status === "failed" 
                          ? "bg-destructive/20 text-destructive border-destructive/30" 
                          : "bg-accent/20 text-accent border-accent/30"
                    }`}>
                      {p.status === "paid" ? "SUCCESS" : p.status.toUpperCase()}
                    </span>
                    <span className="text-xs px-2 py-1 rounded bg-secondary text-muted-foreground">{p.type}</span>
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
