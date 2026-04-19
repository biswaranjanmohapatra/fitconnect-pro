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
    const { data } = await supabase.from("trainer_bookings").select("*").eq("trainer_id", user.id).eq("status", "pending").order("created_at", { ascending: false });
    setBookings(data || []);
  };

  useEffect(() => { fetchBookings(); }, [user]);

  const handleAction = async (id: string, action: "approved" | "cancelled") => {
    const booking = bookings.find((b) => b.id === id);
    if (action === "approved" && booking) {
      await supabase.from("trainer_bookings").update({ status: "approved", payment_status: "paid" }).eq("id", id);
      await supabase.from("payments").insert({
        user_id: booking.user_id, trainer_id: booking.trainer_id,
        amount: booking.payment_amount, type: "trainer", status: "paid", description: "Trainer session",
      });
      toast.success("Booking approved!");
    } else {
      await supabase.from("trainer_bookings").update({ status: "cancelled" }).eq("id", id);
      toast.info("Booking rejected");
    }
    fetchBookings();
  };

  return (
    <DashboardLayout>
      <div className="space-y-6 animate-fade-in">
        <h1 className="font-display text-4xl">BOOKING REQUESTS</h1>
        <div className="stat-card">
          {bookings.length === 0 ? (
            <p className="text-center text-muted-foreground py-12">No pending requests.</p>
          ) : (
            <div className="space-y-3">
              {bookings.map((b) => (
                <div key={b.id} className="flex items-center justify-between p-4 rounded-lg bg-secondary">
                  <div className="flex items-center gap-3">
                    <Calendar className="h-5 w-5 text-accent" />
                    <div>
                      <p className="text-sm font-medium">Request #{b.id.slice(0, 8)}</p>
                      <p className="text-xs text-muted-foreground">{b.booking_date} · ₹{b.payment_amount}</p>
                    </div>
                  </div>
                  <div className="flex gap-2">
                    <button onClick={() => handleAction(b.id, "approved")} className="text-xs bg-primary text-primary-foreground px-4 py-1.5 rounded-md font-medium">Accept</button>
                    <button onClick={() => handleAction(b.id, "cancelled")} className="text-xs bg-destructive text-destructive-foreground px-4 py-1.5 rounded-md font-medium">Reject</button>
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
