import { useEffect, useState } from "react";
import { DashboardLayout } from "@/components/DashboardLayout";
import { supabase } from "@/integrations/supabase/client";
import { useAuth } from "@/contexts/AuthContext";
import { Star, Calendar, Search, Users, Clock, CheckCircle2 } from "lucide-react";
import { toast } from "sonner";
import { RazorpayButton } from "@/components/RazorpayButton";

const TIME_SLOTS = [
  "09:00 AM", "10:00 AM", "11:00 AM", "12:00 PM", 
  "01:00 PM", "02:00 PM", "03:00 PM", "04:00 PM", 
  "05:00 PM", "06:00 PM", "07:00 PM", "08:00 PM"
];

const trainerEmojis = ["💪", "🧘", "🏋️", "🏃", "⚡", "🥊"];

export default function TrainersPage() {
  const { user } = useAuth();
  const [trainers, setTrainers] = useState<any[]>([]);
  const [search, setSearch] = useState("");
  const [bookingDate, setBookingDate] = useState("");
  const [selectedTime, setSelectedTime] = useState<string | null>(null);
  const [busySlots, setBusySlots] = useState<string[]>([]);
  const [bookingTrainerId, setBookingTrainerId] = useState<string | null>(null);
  const [pendingBookingId, setPendingBookingId] = useState<string | null>(null);

  useEffect(() => {
    supabase.from("trainer_profiles").select("*").eq("is_active", true).then(({ data }) => setTrainers(data || []));
  }, []);

  const createBooking = async (trainer: any) => {
    if (!user) return;
    if (!selectedTime) {
      toast.error("Please select a time slot");
      return;
    }

    const { data, error } = await supabase.from("trainer_bookings").insert({
      user_id: user.id,
      trainer_id: trainer.user_id,
      booking_date: `${bookingDate} ${selectedTime}`,
      payment_amount: trainer.price_per_session,
      status: "pending",
      payment_status: "pending",
    }).select("id").single();

    if (error) {
      toast.error(error.message);
      return;
    }
    setPendingBookingId(data.id);
  };

  const filtered = trainers.filter(t =>
    t.name.toLowerCase().includes(search.toLowerCase()) ||
    t.specialty.toLowerCase().includes(search.toLowerCase())
  );

  return (
    <DashboardLayout>
      <div className="space-y-8 animate-fade-in">
        <div className="text-center">
          <h1 className="font-display text-5xl">FIND YOUR COACH</h1>
          <p className="text-muted-foreground mt-2 max-w-lg mx-auto">
            Browse certified trainers, view their specialties and pricing, then book a session.
          </p>
        </div>

        <div className="max-w-2xl mx-auto relative">
          <Search className="absolute left-4 top-3.5 h-5 w-5 text-muted-foreground" />
          <input type="text" placeholder="Search by name, specialty..." value={search} onChange={(e) => setSearch(e.target.value)}
            className="w-full rounded-xl border border-border bg-secondary pl-12 pr-4 py-3 text-sm text-foreground placeholder:text-muted-foreground focus:border-primary focus:outline-none" />
        </div>

        <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6">
          {filtered.map((t, i) => (
            <div key={t.id} className="stat-card hover:border-primary/50 transition-all overflow-hidden">
              <div className="bg-gradient-to-br from-primary/10 to-primary/5 -mx-5 -mt-5 p-8 flex justify-center mb-4">
                <div className="h-20 w-20 rounded-full bg-primary/10 border border-primary/30 flex items-center justify-center text-4xl">
                  {trainerEmojis[i % trainerEmojis.length]}
                </div>
              </div>

              <h3 className="font-display text-xl">{t.name.toUpperCase()}</h3>
              <p className="text-sm text-primary mb-2">{t.specialty}</p>

              <div className="flex flex-wrap gap-1 mb-3">
                {t.specialty.split(/[&,]/).map((s: string) => (
                  <span key={s.trim()} className="text-xs px-2 py-0.5 rounded-full border border-primary/30 text-primary">{s.trim()}</span>
                ))}
              </div>

              <div className="flex items-center justify-between mb-1">
                <div className="flex items-center gap-1">
                  <Star className="h-4 w-4 text-accent fill-accent" />
                  <span className="text-sm font-medium">4.{8 + (i % 2)}</span>
                  <span className="text-xs text-muted-foreground">({150 + i * 47})</span>
                </div>
                <span className="text-primary font-semibold">₹{t.price_per_session}<span className="text-xs text-muted-foreground font-normal">/session</span></span>
              </div>

              <div className="flex items-center gap-1 text-xs text-muted-foreground mb-4">
                <Users className="h-3 w-3" />
                <span>{t.experience} experience</span>
              </div>

              {bookingTrainerId === t.id ? (
                <div className="space-y-4 animate-scale-in">
                  <div className="space-y-2">
                    <label className="text-[10px] font-bold text-muted-foreground uppercase flex items-center gap-1">
                      <Calendar className="h-3 w-3" /> Select Date
                    </label>
                    <input 
                      type="date" 
                      min={new Date().toISOString().split('T')[0]}
                      value={bookingDate} 
                      onChange={async (e) => {
                        const date = e.target.value;
                        setBookingDate(date);
                        setSelectedTime(null);
                        // Fetch busy slots
                        const { data } = await supabase
                          .from("trainer_bookings")
                          .select("booking_date")
                          .eq("trainer_id", t.user_id)
                          .ilike("booking_date", `${date}%`);
                        
                        if (data) {
                          const taken = data.map(b => b.booking_date.split(' ').slice(1).join(' '));
                          setBusySlots(taken);
                        }
                      }}
                      className="w-full rounded-lg border border-border bg-secondary px-4 py-2 text-sm text-foreground focus:border-primary focus:outline-none" 
                    />
                  </div>

                  {bookingDate && (
                    <div className="space-y-2">
                      <label className="text-[10px] font-bold text-muted-foreground uppercase flex items-center gap-1">
                        <Clock className="h-3 w-3" /> Select Time Slot
                      </label>
                      <div className="grid grid-cols-3 gap-2">
                        {TIME_SLOTS.filter(slot => {
                          const isBusy = busySlots.includes(slot);
                          if (isBusy) return false; // REMOVE busy slots as requested

                          // If date is today, remove past time slots
                          const today = new Date().toISOString().split('T')[0];
                          if (bookingDate === today) {
                            const [time, modifier] = slot.split(' ');
                            let [hours, minutes] = time.split(':').map(Number);
                            if (modifier === 'PM' && hours < 12) hours += 12;
                            if (modifier === 'AM' && hours === 12) hours = 0;
                            
                            const slotDate = new Date();
                            slotDate.setHours(hours, minutes, 0, 0);
                            if (slotDate < new Date()) return false;
                          }
                          return true;
                        }).length > 0 ? (
                          TIME_SLOTS.filter(slot => {
                            const isBusy = busySlots.includes(slot);
                            if (isBusy) return false;
                            
                            const today = new Date().toISOString().split('T')[0];
                            if (bookingDate === today) {
                              const [time, modifier] = slot.split(' ');
                              let [hours, minutes] = time.split(':').map(Number);
                              if (modifier === 'PM' && hours < 12) hours += 12;
                              if (modifier === 'AM' && hours === 12) hours = 0;
                              const slotDate = new Date();
                              slotDate.setHours(hours, minutes, 0, 0);
                              if (slotDate < new Date()) return false;
                            }
                            return true;
                          }).map(slot => (
                            <button
                              key={slot}
                              onClick={() => setSelectedTime(slot)}
                              className={`text-[10px] py-2 rounded-md border transition-all ${
                                selectedTime === slot
                                  ? "bg-primary border-primary text-primary-foreground font-bold shadow-lg shadow-primary/20"
                                  : "bg-secondary border-border text-foreground hover:border-primary/50"
                              }`}
                            >
                              {slot}
                            </button>
                          ))
                        ) : (
                          <div className="col-span-3 py-4 text-center bg-destructive/5 border border-destructive/20 rounded-lg">
                            <p className="text-[10px] font-bold text-destructive uppercase tracking-widest">No slots available for today</p>
                            <p className="text-[8px] text-muted-foreground mt-1 text-red-500">All slots are booked or have passed</p>
                          </div>
                        )}
                      </div>
                    </div>
                  )}

                  {pendingBookingId ? (
                    <div className="pt-2">
                      <RazorpayButton
                        amount={t.price_per_session}
                        description={`Session with ${t.name} on ${bookingDate} at ${selectedTime}`}
                        trainerId={t.user_id}
                        type="trainer"
                        bookingId={pendingBookingId}
                        onSuccess={() => {
                          toast.success("Booking confirmed & paid!");
                          setBookingDate("");
                          setSelectedTime(null);
                          setBookingTrainerId(null);
                          setPendingBookingId(null);
                        }}
                        className="w-full rounded-lg bg-primary py-3 text-sm font-bold text-primary-foreground hover:opacity-90 flex items-center justify-center gap-2 shadow-lg shadow-primary/20"
                      >
                        Pay ₹{t.price_per_session} & Confirm
                      </RazorpayButton>
                    </div>
                  ) : (
                    <div className="flex gap-2 pt-2">
                      <button 
                        onClick={() => createBooking(t)} 
                        disabled={!selectedTime}
                        className="flex-1 rounded-lg bg-primary py-3 text-sm font-bold text-primary-foreground hover:opacity-90 flex items-center justify-center gap-2 shadow-lg shadow-primary/20 disabled:opacity-50"
                      >
                        <CheckCircle2 className="h-4 w-4" /> Book & Pay
                      </button>
                      <button onClick={() => { setBookingTrainerId(null); setPendingBookingId(null); setSelectedTime(null); }} className="rounded-lg bg-secondary px-4 py-3 text-sm text-muted-foreground hover:text-foreground">Cancel</button>
                    </div>
                  )}
                </div>
              ) : (
                <button onClick={() => { setBookingTrainerId(t.id); setPendingBookingId(null); setSelectedTime(null); setBookingDate(""); }}
                  className="w-full rounded-lg bg-primary py-3 text-sm font-bold text-primary-foreground hover:opacity-90 flex items-center justify-center gap-2 shadow-lg shadow-primary/20">
                  <Calendar className="h-4 w-4" /> Book Now
                </button>
              )}
            </div>
          ))}
          {filtered.length === 0 && (
            <p className="col-span-full text-center text-muted-foreground py-12">No trainers available yet.</p>
          )}
        </div>
      </div>
    </DashboardLayout>
  );
}
