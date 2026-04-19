import { useEffect, useState } from "react";
import { DashboardLayout } from "@/components/DashboardLayout";
import { supabase } from "@/integrations/supabase/client";
import { Shield, Users, Award, Calendar, CreditCard, TrendingUp, Settings, Trash2 } from "lucide-react";
import { toast } from "sonner";

export default function AdminDashboard() {
  const [stats, setStats] = useState({ users: 0, trainers: 0, admins: 0, totalMembers: 0, bookings: 0, pending: 0, revenue: 0, activeSubs: 0 });
  const [members, setMembers] = useState<any[]>([]);
  const [trainers, setTrainers] = useState<any[]>([]);
  const [bookings, setBookings] = useState<any[]>([]);
  const [payments, setPayments] = useState<any[]>([]);
  const [subs, setSubs] = useState<any[]>([]);
  const [tab, setTab] = useState("overview");

  useEffect(() => { fetchAll(); }, []);

  const fetchAll = async () => {
    const { data: roles } = await supabase.from("user_roles").select("*");
    const users = (roles || []).filter((r) => r.role === "user").length;
    const trainerCount = (roles || []).filter((r) => r.role === "trainer").length;
    const admins = (roles || []).filter((r) => r.role === "admin").length;

    const { data: bk } = await supabase.from("trainer_bookings").select("*").order("created_at", { ascending: false });
    setBookings(bk || []);
    const pendingBookings = (bk || []).filter((b) => b.status === "pending").length;

    const { data: pay } = await supabase.from("payments").select("*").order("created_at", { ascending: false });
    setPayments(pay || []);
    const revenue = (pay || []).filter(p => p.status === "paid").reduce((sum, p) => sum + p.amount, 0);

    const { data: subData } = await supabase.from("subscriptions").select("*").order("created_at", { ascending: false });
    setSubs(subData || []);
    const activeSubs = (subData || []).filter(s => s.status === "active").length;

    setStats({ users, trainers: trainerCount, admins, totalMembers: users + trainerCount + admins, bookings: (bk || []).length, pending: pendingBookings, revenue, activeSubs });

    const { data: profiles } = await supabase.from("profiles").select("*").order("created_at", { ascending: false });
    const enriched = await Promise.all((profiles || []).map(async (p) => {
      const { data: r } = await supabase.from("user_roles").select("role").eq("user_id", p.user_id).single();
      return { ...p, role: r?.role || "user" };
    }));
    setMembers(enriched);

    const { data: tp } = await supabase.from("trainer_profiles").select("*").order("created_at", { ascending: false });
    setTrainers(tp || []);
  };

  const deleteUser = async (member: any) => {
    if (!confirm(`Delete user "${member.full_name || "Unknown"}"? This cannot be undone.`)) return;
    await supabase.from("user_roles").delete().eq("user_id", member.user_id);
    await supabase.from("profiles").delete().eq("id", member.id);
    toast.success("User deleted");
    fetchAll();
  };

  const deleteTrainer = async (trainer: any) => {
    if (!confirm(`Delete trainer "${trainer.name}"? This cannot be undone.`)) return;
    await supabase.from("trainer_profiles").delete().eq("id", trainer.id);
    toast.success("Trainer deleted");
    fetchAll();
  };

  const tabs = [
    { id: "overview", label: "Overview", icon: TrendingUp },
    { id: "users", label: `Users (${stats.users})`, icon: Users },
    { id: "trainers", label: `Trainers (${stats.trainers})`, icon: Award },
    { id: "bookings", label: `Bookings (${stats.bookings})`, icon: Calendar },
    { id: "payments", label: "Payments", icon: CreditCard },
    { id: "subscriptions", label: "Subscriptions", icon: CreditCard },
    { id: "settings", label: "Settings", icon: Settings },
  ];

  return (
    <DashboardLayout>
      <div className="space-y-8 animate-fade-in">
        <div className="flex items-center gap-4">
          <div className="flex h-14 w-14 items-center justify-center rounded-xl bg-[hsl(var(--admin))]/10 border border-[hsl(var(--admin))]/30">
            <Shield className="h-7 w-7 text-[hsl(var(--admin))]" />
          </div>
          <div>
            <h1 className="font-display text-4xl">ADMIN DASHBOARD</h1>
            <p className="text-muted-foreground">Full system control — users, trainers, bookings, payments</p>
          </div>
        </div>

        <div className="flex gap-2 flex-wrap">
          {tabs.map((t) => (
            <button key={t.id} onClick={() => setTab(t.id)} className={`tab-btn flex items-center gap-2 ${tab === t.id ? "tab-btn-active" : ""}`}>
              <t.icon className="h-4 w-4" /> {t.label}
            </button>
          ))}
        </div>

        {tab === "overview" && (
          <>
            <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
              <div className="stat-card-green"><div className="flex items-center gap-2 mb-2"><Users className="h-4 w-4 text-primary" /><span className="text-xs text-muted-foreground">Total Users</span></div><p className="font-display text-2xl text-primary">{stats.users}</p></div>
              <div className="stat-card-green"><div className="flex items-center gap-2 mb-2"><Award className="h-4 w-4 text-primary" /><span className="text-xs text-muted-foreground">Trainers</span></div><p className="font-display text-2xl text-accent">{stats.trainers}</p></div>
              <div className="stat-card-purple"><div className="flex items-center gap-2 mb-2"><Shield className="h-4 w-4 text-[hsl(var(--admin))]" /><span className="text-xs text-muted-foreground">Admins</span></div><p className="font-display text-2xl text-[hsl(var(--admin))]">{stats.admins}</p></div>
              <div className="stat-card"><div className="flex items-center gap-2 mb-2"><Users className="h-4 w-4 text-foreground" /><span className="text-xs text-muted-foreground">Total Members</span></div><p className="font-display text-2xl">{stats.totalMembers}</p></div>
            </div>
            <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
              <div className="stat-card"><div className="flex items-center gap-2 mb-2"><Calendar className="h-4 w-4 text-primary" /><span className="text-xs text-muted-foreground">Total Bookings</span></div><p className="font-display text-2xl text-primary">{stats.bookings}</p></div>
              <div className="stat-card"><div className="flex items-center gap-2 mb-2"><Calendar className="h-4 w-4 text-accent" /><span className="text-xs text-muted-foreground">Pending</span></div><p className="font-display text-2xl text-accent">{stats.pending}</p></div>
              <div className="stat-card"><div className="flex items-center gap-2 mb-2"><TrendingUp className="h-4 w-4 text-accent" /><span className="text-xs text-muted-foreground">Total Revenue</span></div><p className="font-display text-2xl text-accent">₹{stats.revenue}</p></div>
              <div className="stat-card"><div className="flex items-center gap-2 mb-2"><CreditCard className="h-4 w-4 text-primary" /><span className="text-xs text-muted-foreground">Active Subs</span></div><p className="font-display text-2xl text-primary">{stats.activeSubs}</p></div>
            </div>
            <div className="stat-card">
              <h3 className="font-display text-lg mb-4 flex items-center gap-2"><Users className="h-5 w-5 text-primary" /> RECENT MEMBERS</h3>
              <div className="space-y-3">
                {members.slice(0, 10).map((m) => (
                  <div key={m.id} className="flex items-center justify-between p-3 rounded-lg bg-secondary">
                    <div className="flex items-center gap-3">
                      <div className="h-8 w-8 rounded-full bg-primary/20 flex items-center justify-center"><Users className="h-4 w-4 text-primary" /></div>
                      <div><p className="text-sm font-medium">{m.full_name || "Unknown"}</p><p className="text-xs text-muted-foreground">{m.user_id.slice(0, 10)}...</p></div>
                    </div>
                    <span className={`text-xs px-2 py-1 rounded ${m.role === "admin" ? "bg-[hsl(var(--admin))]/20 text-[hsl(var(--admin))]" : m.role === "trainer" ? "bg-accent/20 text-accent" : "bg-primary/20 text-primary"}`}>{m.role}</span>
                  </div>
                ))}
              </div>
            </div>
          </>
        )}

        {tab === "users" && (
          <div className="stat-card">
            <h3 className="font-display text-lg mb-4 flex items-center gap-2"><Users className="h-5 w-5 text-primary" /> ALL USERS</h3>
            <div className="space-y-3">
              {members.map((m) => (
                <div key={m.id} className="flex items-center justify-between p-3 rounded-lg bg-secondary">
                  <div className="flex items-center gap-3">
                    <div className="h-8 w-8 rounded-full bg-primary/20 flex items-center justify-center"><Users className="h-4 w-4 text-primary" /></div>
                    <div><p className="text-sm font-medium">{m.full_name || "Unknown"}</p><p className="text-xs text-muted-foreground">{m.user_id.slice(0, 10)}...</p></div>
                  </div>
                  <div className="flex items-center gap-3">
                    <span className={`text-xs px-2 py-1 rounded ${m.role === "admin" ? "bg-[hsl(var(--admin))]/20 text-[hsl(var(--admin))]" : m.role === "trainer" ? "bg-accent/20 text-accent" : "bg-primary/20 text-primary"}`}>{m.role}</span>
                    {m.role !== "admin" && (
                      <button onClick={() => deleteUser(m)} className="p-1.5 rounded-lg bg-destructive/10 text-destructive hover:bg-destructive/20 transition-colors">
                        <Trash2 className="h-4 w-4" />
                      </button>
                    )}
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}

        {tab === "trainers" && (
          <div className="stat-card">
            <h3 className="font-display text-lg mb-4 flex items-center gap-2"><Award className="h-5 w-5 text-accent" /> ALL TRAINERS</h3>
            {trainers.length === 0 ? <p className="text-center text-muted-foreground py-8">No trainers.</p> : (
              <div className="space-y-3">
                {trainers.map((t) => (
                  <div key={t.id} className="flex items-center justify-between p-4 rounded-lg bg-secondary">
                    <div className="flex items-center gap-3">
                      <Award className="h-5 w-5 text-accent" />
                      <div><p className="text-sm font-medium">{t.name}</p><p className="text-xs text-muted-foreground">{t.specialty} · {t.experience}</p></div>
                    </div>
                    <div className="flex items-center gap-3">
                      <span className="text-sm text-accent font-semibold">₹{t.price_per_session}</span>
                      <span className={`text-xs px-2 py-1 rounded ${t.is_active ? "bg-primary/20 text-primary" : "bg-destructive/20 text-destructive"}`}>{t.is_active ? "Active" : "Inactive"}</span>
                      <button onClick={() => deleteTrainer(t)} className="p-1.5 rounded-lg bg-destructive/10 text-destructive hover:bg-destructive/20 transition-colors">
                        <Trash2 className="h-4 w-4" />
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        )}

        {tab === "bookings" && (
          <div className="stat-card">
            <h3 className="font-display text-lg mb-4 flex items-center gap-2"><Calendar className="h-5 w-5 text-primary" /> ALL BOOKINGS</h3>
            {bookings.length === 0 ? <p className="text-center text-muted-foreground py-8">No bookings.</p> : (
              <div className="space-y-3">
                {bookings.map((b) => (
                  <div key={b.id} className="flex items-center justify-between p-4 rounded-lg bg-secondary">
                    <div className="flex items-center gap-3">
                      <Calendar className="h-5 w-5 text-primary" />
                      <div><p className="text-sm font-medium">#{b.id.slice(0, 8)}</p><p className="text-xs text-muted-foreground">{b.booking_date} · ₹{b.payment_amount}</p></div>
                    </div>
                    <span className={`text-xs px-2 py-1 rounded ${b.status === "approved" ? "bg-primary/20 text-primary" : b.status === "cancelled" ? "bg-destructive/20 text-destructive" : "bg-accent/20 text-accent"}`}>{b.status}</span>
                  </div>
                ))}
              </div>
            )}
          </div>
        )}

        {tab === "payments" && (
          <div className="stat-card">
            <h3 className="font-display text-lg mb-4 flex items-center gap-2"><CreditCard className="h-5 w-5 text-primary" /> ALL PAYMENTS</h3>
            {payments.length === 0 ? <p className="text-center text-muted-foreground py-8">No payments.</p> : (
              <div className="space-y-3">
                {payments.map((p) => (
                  <div key={p.id} className="flex items-center justify-between p-4 rounded-lg bg-secondary">
                    <div className="flex items-center gap-3">
                      <CreditCard className="h-5 w-5 text-primary" />
                      <div><p className="text-sm font-medium">{p.description || p.type}</p><p className="text-xs text-muted-foreground">{new Date(p.created_at).toLocaleDateString()}</p></div>
                    </div>
                    <div className="flex items-center gap-3">
                      <span className="text-accent font-semibold">₹{p.amount}</span>
                      <span className="text-xs px-2 py-1 rounded bg-primary/20 text-primary">{p.status}</span>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        )}

        {tab === "subscriptions" && (
          <div className="stat-card">
            <h3 className="font-display text-lg mb-4 flex items-center gap-2"><CreditCard className="h-5 w-5 text-primary" /> ALL SUBSCRIPTIONS</h3>
            {subs.length === 0 ? <p className="text-center text-muted-foreground py-8">No subscriptions.</p> : (
              <div className="space-y-3">
                {subs.map((s) => (
                  <div key={s.id} className="flex items-center justify-between p-4 rounded-lg bg-secondary">
                    <div className="flex items-center gap-3">
                      <CreditCard className="h-5 w-5 text-primary" />
                      <div><p className="text-sm font-medium capitalize">{s.plan} Plan</p><p className="text-xs text-muted-foreground">{new Date(s.created_at).toLocaleDateString()}</p></div>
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
        )}

        {tab === "settings" && (
          <div className="stat-card">
            <h3 className="font-display text-lg mb-4 flex items-center gap-2"><Settings className="h-5 w-5 text-primary" /> SETTINGS</h3>
            <p className="text-muted-foreground">System settings and configuration.</p>
          </div>
        )}
      </div>
    </DashboardLayout>
  );
}
