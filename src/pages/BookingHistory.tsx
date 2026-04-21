import { useEffect, useState } from "react";
import { DashboardLayout } from "@/components/DashboardLayout";
import { supabase } from "@/integrations/supabase/client";
import { useAuth } from "@/contexts/AuthContext";
import { Calendar, CreditCard } from "lucide-react";

export default function BookingHistory() {
  const { user, role } = useAuth();
  const [bookings, setBookings] = useState<any[]>([]);

  useEffect(() => {
    if (!user) return;
    const col = role === "trainer" ? "trainer_id" : "user_id";
    supabase.from("trainer_bookings").select("*").eq(col, user.id).order("created_at", { ascending: false })
      .then(({ data }) => setBookings(data || []));
  }, [user, role]);

  return (
    <DashboardLayout>
      <div className="space-y-6 animate-fade-in">
        <h1 className="font-display text-4xl">BOOKING HISTORY</h1>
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
                      <p className="text-sm font-medium">Booking #{b.id.slice(0, 8)}</p>
                      <p className="text-xs text-muted-foreground">{b.booking_date}</p>
                    </div>
                  </div>
                  <div className="flex items-center gap-3">
                    <span className="text-sm font-medium text-accent font-display">₹{b.payment_amount}</span>
                    <span className={`text-[10px] font-bold uppercase tracking-wider px-3 py-1 rounded-full border ${
                      b.status === "approved" || b.status === "success" || b.status === "paid" || b.payment_status === "paid"
                        ? "bg-primary/20 text-primary border-primary/30 shadow-[0_0_10px_-3px_rgba(34,197,94,0.3)]" 
                        : b.status === "cancelled" || b.status === "rejected"
                          ? "bg-destructive/20 text-destructive border-destructive/30" 
                          : "bg-accent/20 text-accent border-accent/20"
                    }`}>
                      {b.status === "approved" || b.status === "success" || b.status === "paid" || b.payment_status === "paid" ? "SUCCESS" : b.status.toUpperCase()}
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
