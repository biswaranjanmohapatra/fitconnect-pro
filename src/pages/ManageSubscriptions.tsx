import { DashboardLayout } from "@/components/DashboardLayout";
import { supabase } from "@/integrations/supabase/client";
import { useEffect, useState } from "react";
import { CreditCard } from "lucide-react";

export default function ManageSubscriptions() {
  const [subs, setSubs] = useState<any[]>([]);

  useEffect(() => {
    supabase.from("subscriptions").select("*").order("created_at", { ascending: false })
      .then(({ data }) => setSubs(data || []));
  }, []);

  return (
    <DashboardLayout>
      <div className="space-y-6 animate-fade-in">
        <h1 className="font-display text-4xl">MANAGE SUBSCRIPTIONS</h1>
        <div className="stat-card">
          {subs.length === 0 ? (
            <p className="text-center text-muted-foreground py-12">No subscriptions yet.</p>
          ) : (
            <div className="space-y-3">
              {subs.map((s) => (
                <div key={s.id} className="flex items-center justify-between p-4 rounded-lg bg-secondary">
                  <div className="flex items-center gap-3">
                    <CreditCard className="h-5 w-5 text-primary" />
                    <div>
                      <p className="text-sm font-medium capitalize">{s.plan} Plan</p>
                      <p className="text-xs text-muted-foreground">{new Date(s.created_at).toLocaleDateString()}</p>
                    </div>
                  </div>
                  <div className="flex items-center gap-3">
                    <span className="text-accent font-semibold">₹{s.amount}</span>
                    <span className={`text-xs px-2 py-1 rounded ${s.status === "active" ? "bg-primary/20 text-primary" : "bg-destructive/20 text-destructive"}`}>{s.status}</span>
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
