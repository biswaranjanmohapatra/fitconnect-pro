import { DashboardLayout } from "@/components/DashboardLayout";
import { supabase } from "@/integrations/supabase/client";
import { useEffect, useState } from "react";
import { CreditCard } from "lucide-react";

export default function AllPayments() {
  const [payments, setPayments] = useState<any[]>([]);

  useEffect(() => {
    supabase.from("payments").select("*").order("created_at", { ascending: false })
      .then(({ data }) => setPayments(data || []));
  }, []);

  return (
    <DashboardLayout>
      <div className="space-y-6 animate-fade-in">
        <h1 className="font-display text-4xl">ALL PAYMENTS</h1>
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
                      <p className="text-sm font-medium">{p.description || p.type}</p>
                      <p className="text-xs text-muted-foreground">{new Date(p.created_at).toLocaleDateString()}</p>
                    </div>
                  </div>
                  <div className="flex items-center gap-3">
                    <span className="text-accent font-semibold">₹{p.amount}</span>
                    <span className="text-xs px-2 py-1 rounded bg-primary/20 text-primary">{p.status}</span>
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
