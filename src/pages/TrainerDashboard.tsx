import { useEffect, useState } from "react";
import { useAuth } from "@/contexts/AuthContext";
import { DashboardLayout } from "@/components/DashboardLayout";
import { supabase } from "@/integrations/supabase/client";
import { Award, Users, Calendar, TrendingUp, CheckCircle, Clock, IndianRupee, BarChart3 } from "lucide-react";
import { toast } from "sonner";

export default function TrainerDashboard() {
  const { user, profile } = useAuth();
  const [stats, setStats] = useState({ clients: 0, pending: 0, approved: 0, earned: 0 });
  const [bookings, setBookings] = useState<any[]>([]);
  const [trainerProfile, setTrainerProfile] = useState<any>(null);
  const [price, setPrice] = useState(500);
  const [tab, setTab] = useState("overview");

  useEffect(() => {
    if (!user) return;
    fetchData();
  }, [user]);

  const fetchData = async () => {
    if (!user) return;
    const { data: bk } = await supabase.from("trainer_bookings").select("*").eq("trainer_id", user.id).order("created_at", { ascending: false });
    setBookings(bk || []);

    const pending = (bk || []).filter((b) => b.status === "pending").length;
    const approved = (bk || []).filter((b) => b.status === "approved").length;
    const uniqueUsers = new Set((bk || []).map((b) => b.user_id)).size;

    const { data: payments } = await supabase.from("payments").select("amount").eq("trainer_id", user.id).eq("status", "paid");
    const earned = (payments || []).reduce((sum, p) => sum + p.amount, 0);

    setStats({ clients: uniqueUsers, pending, approved, earned });

    const { data: tp } = await supabase.from("trainer_profiles").select("*").eq("user_id", user.id).single();
    if (tp) {
      setTrainerProfile(tp);
      setPrice(tp.price_per_session);
    }
  };

  const handleBooking = async (bookingId: string, action: "approved" | "cancelled") => {
    const booking = bookings.find((b) => b.id === bookingId);
    if (action === "approved" && booking) {
      await supabase.from("trainer_bookings").update({ status: "approved", payment_status: "paid" }).eq("id", bookingId);
      await supabase.from("payments").insert({
        user_id: booking.user_id, trainer_id: booking.trainer_id,
        amount: booking.payment_amount, type: "trainer", status: "paid", description: "Trainer session booking",
      });
      toast.success("Booking approved!");
    } else {
      await supabase.from("trainer_bookings").update({ status: "cancelled" }).eq("id", bookingId);
      toast.info("Booking rejected");
    }
    fetchData();
  };

  const updatePrice = async () => {
    if (!user) return;
    const { error } = await supabase.from("trainer_profiles").update({ price_per_session: price }).eq("user_id", user.id);
    if (error) toast.error(error.message);
    else { toast.success("Price updated!"); fetchData(); }
  };

  const tabs = [
    { id: "overview", label: "Overview", icon: BarChart3 },
    { id: "bookings", label: "Bookings", icon: Calendar },
    { id: "schedule", label: "Schedule", icon: Clock },
    { id: "earnings", label: "Earnings", icon: IndianRupee },
  ];

  return (
    <DashboardLayout>
      <div className="space-y-8 animate-fade-in">
        <div className="flex items-center gap-4">
          <div className="flex h-14 w-14 items-center justify-center rounded-xl bg-accent/10 border border-accent/30">
            <Award className="h-7 w-7 text-accent" />
          </div>
          <div>
            <h1 className="font-display text-4xl">TRAINER DASHBOARD</h1>
            <p className="text-muted-foreground">Manage bookings, schedule, and earnings</p>
          </div>
        </div>

        {/* Stats */}
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
          <div className="stat-card-green"><div className="flex items-center gap-2 mb-2"><Users className="h-4 w-4 text-primary" /><span className="text-xs text-muted-foreground">Unique Clients</span></div><p className="font-display text-2xl text-primary">{stats.clients}</p></div>
          <div className="stat-card-yellow"><div className="flex items-center gap-2 mb-2"><Calendar className="h-4 w-4 text-accent" /><span className="text-xs text-muted-foreground">Pending</span></div><p className="font-display text-2xl text-accent">{stats.pending}</p></div>
          <div className="stat-card-green"><div className="flex items-center gap-2 mb-2"><CheckCircle className="h-4 w-4 text-primary" /><span className="text-xs text-muted-foreground">Approved</span></div><p className="font-display text-2xl text-primary">{stats.approved}</p></div>
          <div className="stat-card"><div className="flex items-center gap-2 mb-2"><TrendingUp className="h-4 w-4 text-accent" /><span className="text-xs text-muted-foreground">Total Earned</span></div><p className="font-display text-2xl text-accent">₹{stats.earned}</p></div>
        </div>

        {/* Tabs */}
        <div className="flex gap-2 flex-wrap">
          {tabs.map((t) => (
            <button key={t.id} onClick={() => setTab(t.id)} className={`tab-btn flex items-center gap-2 ${tab === t.id ? "tab-btn-active" : ""}`}>
              <t.icon className="h-4 w-4" /> {t.label}
            </button>
          ))}
        </div>

        {/* Overview Tab */}
        {tab === "overview" && (
          <>
            {/* Trainer Profile Card */}
            <div className="stat-card-yellow">
              <div className="flex items-center gap-4 mb-4">
                <div className="h-16 w-16 rounded-full bg-accent/20 flex items-center justify-center text-3xl">💪</div>
                <div>
                  <h3 className="font-display text-xl flex items-center gap-2">
                    {trainerProfile?.name?.toUpperCase() || profile?.full_name?.toUpperCase() || "TRAINER"}
                    <Award className="h-4 w-4 text-accent" />
                  </h3>
                  <p className="text-sm text-muted-foreground">Fitness Coach</p>
                  <p className="text-xs text-muted-foreground">{trainerProfile?.experience || "1-3 years"} experience</p>
                </div>
              </div>
              <div className="border-t border-border pt-4">
                <p className="text-sm font-medium mb-2">Session Price</p>
                <div className="flex items-center gap-3">
                  <div className="relative">
                    <IndianRupee className="absolute left-3 top-2.5 h-4 w-4 text-muted-foreground" />
                    <input type="number" value={price} onChange={(e) => setPrice(Number(e.target.value))}
                      className="w-32 rounded-lg border border-border bg-secondary pl-9 pr-3 py-2 text-sm text-foreground focus:border-primary focus:outline-none" />
                  </div>
                  <button onClick={updatePrice} className="rounded-lg bg-primary px-4 py-2 text-sm font-semibold text-primary-foreground hover:opacity-90">
                    Update Price
                  </button>
                  <span className="text-sm text-muted-foreground">Current: ₹{trainerProfile?.price_per_session || 500}/session</span>
                </div>
              </div>
            </div>

            {/* Recent Bookings */}
            <div className="stat-card">
              <h3 className="font-display text-lg mb-4 flex items-center gap-2"><Calendar className="h-5 w-5 text-primary" /> RECENT BOOKINGS</h3>
              {bookings.length === 0 ? (
                <p className="text-center text-muted-foreground py-8">No bookings yet. Make sure your profile is active!</p>
              ) : (
                <div className="space-y-3">
                  {bookings.slice(0, 5).map((b) => (
                    <div key={b.id} className="flex items-center justify-between p-4 rounded-lg bg-secondary">
                      <div><p className="text-sm font-medium">Booking #{b.id.slice(0, 8)}</p><p className="text-xs text-muted-foreground">{b.booking_date} · ₹{b.payment_amount}</p></div>
                      <div className="flex items-center gap-2">
                        <span className={`text-xs px-2 py-1 rounded ${b.status === "approved" ? "bg-primary/20 text-primary" : b.status === "cancelled" ? "bg-destructive/20 text-destructive" : "bg-accent/20 text-accent"}`}>{b.status}</span>
                        {b.status === "pending" && (
                          <div className="flex gap-1">
                            <button onClick={() => handleBooking(b.id, "approved")} className="text-xs bg-primary text-primary-foreground px-3 py-1 rounded">Accept</button>
                            <button onClick={() => handleBooking(b.id, "cancelled")} className="text-xs bg-destructive text-destructive-foreground px-3 py-1 rounded">Reject</button>
                          </div>
                        )}
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>
          </>
        )}

        {/* Bookings Tab */}
        {tab === "bookings" && (
          <div className="stat-card">
            <h3 className="font-display text-lg mb-4 flex items-center gap-2"><Calendar className="h-5 w-5 text-primary" /> ALL BOOKINGS</h3>
            {bookings.length === 0 ? (
              <p className="text-center text-muted-foreground py-8">No bookings yet.</p>
            ) : (
              <div className="space-y-3">
                {bookings.map((b) => (
                  <div key={b.id} className="flex items-center justify-between p-4 rounded-lg bg-secondary">
                    <div><p className="text-sm font-medium">Booking #{b.id.slice(0, 8)}</p><p className="text-xs text-muted-foreground">{b.booking_date} · ₹{b.payment_amount}</p></div>
                    <div className="flex items-center gap-2">
                      <span className={`text-xs px-2 py-1 rounded ${b.status === "approved" ? "bg-primary/20 text-primary" : b.status === "cancelled" ? "bg-destructive/20 text-destructive" : "bg-accent/20 text-accent"}`}>{b.status}</span>
                      {b.status === "pending" && (
                        <div className="flex gap-1">
                          <button onClick={() => handleBooking(b.id, "approved")} className="text-xs bg-primary text-primary-foreground px-3 py-1 rounded">Accept</button>
                          <button onClick={() => handleBooking(b.id, "cancelled")} className="text-xs bg-destructive text-destructive-foreground px-3 py-1 rounded">Reject</button>
                        </div>
                      )}
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        )}

        {/* Schedule Tab */}
        {tab === "schedule" && (
          <div className="stat-card">
            <h3 className="font-display text-lg mb-4 flex items-center gap-2"><Clock className="h-5 w-5 text-primary" /> SCHEDULE</h3>
            <p className="text-muted-foreground text-center py-8">Schedule management coming soon.</p>
          </div>
        )}

        {/* Earnings Tab */}
        {tab === "earnings" && (
          <div className="space-y-6">
            <div className="stat-card-yellow">
              <div className="flex items-center gap-2 mb-1"><TrendingUp className="h-4 w-4 text-accent" /><span className="text-xs text-muted-foreground">Total Earned</span></div>
              <p className="font-display text-4xl text-accent">₹{stats.earned}</p>
              <p className="text-sm text-muted-foreground mt-2">From {stats.approved} completed sessions</p>
            </div>
          </div>
        )}
      </div>
    </DashboardLayout>
  );
}
