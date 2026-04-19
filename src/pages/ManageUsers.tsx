import { DashboardLayout } from "@/components/DashboardLayout";
import { supabase } from "@/integrations/supabase/client";
import { useEffect, useState } from "react";
import { Users, Award, Calendar, CreditCard } from "lucide-react";

export default function ManageUsers() {
  const [profiles, setProfiles] = useState<any[]>([]);

  useEffect(() => {
    const fetch = async () => {
      const { data } = await supabase.from("profiles").select("*").order("created_at", { ascending: false });
      const enriched = await Promise.all((data || []).map(async (p) => {
        const { data: r } = await supabase.from("user_roles").select("role").eq("user_id", p.user_id).single();
        return { ...p, role: r?.role || "user" };
      }));
      setProfiles(enriched);
    };
    fetch();
  }, []);

  return (
    <DashboardLayout>
      <div className="space-y-6 animate-fade-in">
        <h1 className="font-display text-4xl">MANAGE USERS</h1>
        <div className="stat-card">
          <div className="space-y-3">
            {profiles.map((p) => (
              <div key={p.id} className="flex items-center justify-between p-3 rounded-lg bg-secondary">
                <div className="flex items-center gap-3">
                  <Users className="h-5 w-5 text-primary" />
                  <div>
                    <p className="text-sm font-medium">{p.full_name || "Unknown"}</p>
                    <p className="text-xs text-muted-foreground">{p.user_id.slice(0, 12)}...</p>
                  </div>
                </div>
                <span className={`text-xs px-2 py-1 rounded ${p.role === "admin" ? "bg-admin/20 text-admin" : p.role === "trainer" ? "bg-accent/20 text-accent" : "bg-primary/20 text-primary"}`}>
                  {p.role}
                </span>
              </div>
            ))}
          </div>
        </div>
      </div>
    </DashboardLayout>
  );
}
