import { DashboardLayout } from "@/components/DashboardLayout";
import { supabase } from "@/integrations/supabase/client";
import { useEffect, useState } from "react";
import { Calendar } from "lucide-react";

export default function AllBookings() {
  const [bookings, setBookings] = useState<any[]>([]);

  useEffect(() => {
    supabase.from("trainer_bookings").select("*").order("created_at", { ascending: false })
      .then(({ data }) => setBookings(data || []));
  }, []);

  return (
    <DashboardLayout>
      <div className="space-y-6 animate-fade-in">
        <h1 className="font-display text-4xl">ALL BOOKINGS</h1>
        <div className="stat-card">
          {bookings.length === 0 ? (
            <p className="text-center text-muted-foreground py-12">No bookings yet.</p>
          ) : (
            <div className="space-y-3">
              {bookings.map((b) => (
                <div key={b.id} className="flex items-center justify-between p-4 rounded-lg bg-secondary">
                  <div className="flex items-center gap-3">
                    <Calendar className="h-5 w-5 text-primary" />
                    <div>
                      <p className="text-sm font-medium">#{b.id.slice(0, 8)}</p>
                      <p className="text-xs text-muted-foreground">{b.booking_date} · ₹{b.payment_amount}</p>
                    </div>
                  </div>
                  <span className={`text-xs px-2 py-1 rounded ${b.status === "approved" ? "bg-primary/20 text-primary" : b.status === "cancelled" ? "bg-destructive/20 text-destructive" : "bg-accent/20 text-accent"}`}>
                    {b.status}
                  </span>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    </DashboardLayout>
  );
}
