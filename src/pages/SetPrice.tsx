import { useState, useEffect } from "react";
import { DashboardLayout } from "@/components/DashboardLayout";
import { useAuth } from "@/contexts/AuthContext";
import { supabase } from "@/integrations/supabase/client";
import { IndianRupee } from "lucide-react";
import { toast } from "sonner";

export default function SetPrice() {
  const { user } = useAuth();
  const [price, setPrice] = useState(500);
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    if (!user) return;
    supabase.from("trainer_profiles").select("price_per_session").eq("user_id", user.id).single()
      .then(({ data }) => { if (data) setPrice(data.price_per_session); });
  }, [user]);

  const updatePrice = async () => {
    if (!user) return;
    setLoading(true);
    const { error } = await supabase.from("trainer_profiles").update({ price_per_session: price }).eq("user_id", user.id);
    if (error) toast.error(error.message);
    else toast.success("Price updated!");
    setLoading(false);
  };

  return (
    <DashboardLayout>
      <div className="max-w-md mx-auto space-y-6 animate-fade-in">
        <h1 className="font-display text-4xl">SET YOUR PRICE</h1>
        <div className="stat-card space-y-4">
          <label className="text-sm text-muted-foreground">Price per session (₹)</label>
          <div className="relative">
            <IndianRupee className="absolute left-3 top-3 h-5 w-5 text-muted-foreground" />
            <input type="number" value={price} onChange={(e) => setPrice(Number(e.target.value))}
              className="w-full rounded-lg border border-border bg-secondary pl-11 pr-4 py-3 text-sm text-foreground focus:border-primary focus:outline-none" />
          </div>
          <button onClick={updatePrice} disabled={loading}
            className="w-full rounded-lg bg-primary py-3 font-semibold text-primary-foreground hover:opacity-90 disabled:opacity-50">
            {loading ? "Updating..." : "Update Price"}
          </button>
        </div>
      </div>
    </DashboardLayout>
  );
}
