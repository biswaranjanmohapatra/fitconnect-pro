import { DashboardLayout } from "@/components/DashboardLayout";
import { supabase } from "@/integrations/supabase/client";
import { useEffect, useState } from "react";
import { Award } from "lucide-react";

export default function ManageTrainers() {
  const [trainers, setTrainers] = useState<any[]>([]);

  useEffect(() => {
    supabase.from("trainer_profiles").select("*").order("created_at", { ascending: false })
      .then(({ data }) => setTrainers(data || []));
  }, []);

  return (
    <DashboardLayout>
      <div className="space-y-6 animate-fade-in">
        <h1 className="font-display text-4xl">MANAGE TRAINERS</h1>
        <div className="stat-card">
          {trainers.length === 0 ? (
            <p className="text-center text-muted-foreground py-12">No trainers registered.</p>
          ) : (
            <div className="space-y-3">
              {trainers.map((t) => (
                <div key={t.id} className="flex items-center justify-between p-4 rounded-lg bg-secondary">
                  <div className="flex items-center gap-3">
                    <Award className="h-5 w-5 text-accent" />
                    <div>
                      <p className="text-sm font-medium">{t.name}</p>
                      <p className="text-xs text-muted-foreground">{t.specialty} · {t.experience}</p>
                    </div>
                  </div>
                  <div className="flex items-center gap-3">
                    <span className="text-sm text-accent font-semibold">₹{t.price_per_session}</span>
                    <span className={`text-xs px-2 py-1 rounded ${t.is_active ? "bg-primary/20 text-primary" : "bg-destructive/20 text-destructive"}`}>
                      {t.is_active ? "Active" : "Inactive"}
                    </span>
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
