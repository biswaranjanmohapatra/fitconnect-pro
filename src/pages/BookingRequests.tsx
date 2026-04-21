import { useEffect, useState } from "react";
import { DashboardLayout } from "@/components/DashboardLayout";
import { useAuth } from "@/contexts/AuthContext";
import { supabase } from "@/integrations/supabase/client";
import { Calendar } from "lucide-react";
import { toast } from "sonner";

export default function BookingRequests() {
  const { user } = useAuth();
  const [bookings, setBookings] = useState<any[]>([]);

  const fetchBookings = async () => {
    if (!user) return;
    const { data } = await supabase.from("trainer_bookings").select("*").eq("trainer_id", user.id).eq("status", "approved").order("created_at", { ascending: false });
    setBookings(data || []);
  };

  useEffect(() => { fetchBookings(); }, [user]);

  return (
    <DashboardLayout>
      <div className="space-y-6 animate-fade-in">
        <div className="flex items-center justify-between">
          <h1 className="font-display text-4xl">CONFIRMED BOOKINGS</h1>
          <div className="bg-primary/10 text-primary px-3 py-1 rounded-full text-xs font-bold border border-primary/20 animate-pulse">
            SYSTEM AUTO-ACCEPTED
          </div>
        </div>
        <div className="stat-card">
          {bookings.length === 0 ? (
            <p className="text-center text-muted-foreground py-12">No confirmed sessions yet.</p>
          ) : (
            <div className="space-y-3">
              {bookings.map((b) => (
                <div key={b.id} className="flex items-center justify-between p-4 rounded-lg bg-secondary border border-border/50">
                  <div className="flex items-center gap-3">
                    <div className="h-10 w-10 bg-primary/10 rounded-full flex items-center justify-center text-primary">
                      <Calendar className="h-5 w-5" />
                    </div>
                    <div>
                      <p className="text-sm font-medium">Session #{b.id.slice(0, 8)}</p>
                      <p className="text-xs text-muted-foreground">{b.booking_date} · ₹{b.payment_amount}</p>
                    </div>
                  </div>
                  <div className="flex items-center gap-2">
                    <div className="text-[10px] bg-primary/20 text-primary px-3 py-1.5 rounded-md font-bold uppercase tracking-wider border border-primary/30">
                      PAID & CONFIRMED
                    </div>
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
