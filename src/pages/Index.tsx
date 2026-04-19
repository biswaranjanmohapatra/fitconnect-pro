import { Link } from "react-router-dom";
import { useAuth } from "@/contexts/AuthContext";
import { Navbar } from "@/components/Navbar";
import {
  Dumbbell, ArrowRight, Users, Trophy, Flame, Star,
  Brain, Grip, Target, Apple, CalendarDays, BarChart3,
  PersonStanding, Award, Mail, Phone, MapPin,
  Instagram, Twitter, Linkedin, Check, Zap, Crown
} from "lucide-react";
import heroImg from "@/assets/hero-gym.jpg";
import pricingBg from "@/assets/pricing-bg.jpg";

const features = [
  { icon: Brain, title: "AI FITNESS COACH", desc: "Get personalized workout and diet recommendations powered by AI.", link: "/dashboard" },
  { icon: Grip, title: "CUSTOM WORKOUTS", desc: "Beginner to advanced plans targeting every muscle group.", link: "/workouts" },
  { icon: Target, title: "EXERCISE LIBRARY", desc: "100+ exercises with instructions, muscle targeting, and difficulty levels.", link: "/exercises" },
  { icon: Apple, title: "DIET & NUTRITION", desc: "AI-generated meal plans, calorie tracking, and macro monitoring.", link: "/diet-plans" },
  { icon: CalendarDays, title: "WORKOUT CALENDAR", desc: "Track your schedule, streaks, and rest days with a visual calendar.", link: "/dashboard" },
  { icon: BarChart3, title: "PROGRESS DASHBOARD", desc: "Track BMI, calories, body measurements with beautiful charts.", link: "/dashboard" },
  { icon: PersonStanding, title: "PERSONAL TRAINERS", desc: "Browse expert trainers, book sessions, and get 1-on-1 coaching.", link: "/trainers" },
  { icon: Award, title: "ACHIEVEMENTS", desc: "Earn badges, maintain streaks, and track your fitness milestones.", link: "/rewards" },
];

const testimonials = [
  { name: "Rahul", emoji: "💪", quote: "IronForge completely transformed my fitness journey. The AI recommendations are incredibly accurate!" },
  { name: "Muskan", emoji: "🏆", quote: "Lost 30 pounds in 4 months following the AI diet plan. The tracking dashboard kept me motivated." },
  { name: "Biswa", emoji: "⚡", quote: "As a beginner, the structured workout plans made it easy to get started without feeling overwhelmed." },
];

const plans = [
  { 
    name: "BASIC", 
    price: "199", 
    period: "/ month", 
    description: "Perfect to explore EVO Fitness and track your basic workouts.",
    features: ["Access to trainer profiles", "Basic workout tracking", "Community access", "1 trainer booking/month"], 
    popular: false,
    icon: Star,
    buttonText: "Subscribe to Basic",
    theme: "basic",
    colors: {
      border: "border-border",
      bg: "bg-card",
      iconBg: "bg-secondary",
      iconText: "text-foreground",
      check: "text-muted-foreground",
      buttonBg: "bg-secondary hover:bg-secondary/80 text-foreground"
    }
  },
  { 
    name: "PRO", 
    price: "499", 
    period: "/ month", 
    description: "Unlock advanced workouts, analytics, and unlimited trainer bookings.",
    features: ["Everything in Basic", "Unlimited trainer bookings", "Advanced workout plans", "Diet & nutrition tracking", "Priority support"], 
    popular: true,
    icon: Zap,
    buttonText: "Subscribe to Pro",
    theme: "pro",
    colors: {
      border: "border-primary",
      bg: "bg-card",
      iconBg: "bg-primary/20",
      iconText: "text-primary",
      check: "text-primary",
      buttonBg: "bg-primary hover:bg-primary/90 text-primary-foreground"
    }
  },
  { 
    name: "ELITE", 
    price: "999", 
    period: "/ month", 
    description: "Everything in Pro plus priority trainer access and exclusive programs.",
    features: ["Everything in Pro", "Priority trainer access", "Exclusive training programs", "Monthly 1-on-1 consultation", "Dedicated support", "Custom meal plans"], 
    popular: false,
    icon: Crown,
    buttonText: "Subscribe to Elite",
    theme: "elite",
    colors: {
      border: "border-yellow-500",
      bg: "bg-card",
      iconBg: "bg-yellow-500/20",
      iconText: "text-yellow-500",
      check: "text-yellow-500",
      buttonBg: "bg-yellow-500 hover:bg-yellow-400 text-yellow-950"
    }
  },
];

export default function Index() {
  const { user, role } = useAuth();
  const dashboardLink = role === "admin" ? "/admin-dashboard" : role === "trainer" ? "/trainer-dashboard" : "/dashboard";

  return (
    <div className="min-h-screen bg-background">
      {/* Nav */}
      <Navbar />

      {/* Hero */}
      <div className="relative flex min-h-[85vh] items-center justify-center overflow-hidden">
        <img src={"/hero-bg.png"} alt="Boy and girl working out at the gym" className="absolute inset-0 h-full w-full object-cover opacity-40" width={1920} height={1080} />
        <div className="absolute inset-0 bg-gradient-to-t from-background via-background/60 to-transparent" />
        <div className="relative z-10 text-center px-4">
          <p className="mb-4 text-sm font-semibold tracking-widest text-primary uppercase">Welcome to EVO Fitness</p>
          <h1 className="font-display text-6xl md:text-8xl leading-none">
            TRANSFORM YOUR<br /><span className="text-primary">BODY & LIFE</span>
          </h1>
          <p className="mx-auto mt-6 max-w-xl text-muted-foreground">
            AI-powered workouts, personalized diet plans, and real-time progress tracking. Your journey to peak fitness starts here.
          </p>
          <div className="mt-8 flex items-center justify-center gap-4">
            <Link to="/user-login" className="flex items-center gap-2 rounded-lg bg-primary px-8 py-3 font-semibold text-primary-foreground transition-opacity hover:opacity-90">
              Start Free Trial <ArrowRight className="h-4 w-4" />
            </Link>
            <Link to="/workouts" className="rounded-lg border border-border px-8 py-3 font-semibold text-foreground transition-colors hover:bg-secondary">
              Browse Workouts
            </Link>
          </div>
        </div>
      </div>

      {/* Stats */}
      <div className="container -mt-16 relative z-20">
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          {[
            { icon: Users, label: "Active Members", value: "15,000+" },
            { icon: Trophy, label: "Workouts Completed", value: "2,50,000+" },
            { icon: Flame, label: "Calories Burned", value: "50,00,000+" },
          ].map((s) => (
            <div key={s.label} className="stat-card flex items-center gap-4 bg-card/80 backdrop-blur">
              <s.icon className="h-8 w-8 text-primary" />
              <div>
                <p className="font-display text-2xl">{s.value}</p>
                <p className="text-xs text-muted-foreground">{s.label}</p>
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* Features Grid */}
      {(!role || role === "user") && (
        <section className="container py-24">
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
            {features.map((f) => (
              <Link to={f.link} key={f.title} className="group rounded-2xl border border-border bg-card p-6 transition-all duration-300 hover:border-primary/50 hover:scale-[1.02] hover:shadow-[0_0_30px_-10px_hsl(var(--primary)/0.3)] block text-left">
                <div className="mb-4 flex h-12 w-12 items-center justify-center rounded-xl border border-primary/30 bg-primary/10">
                  <f.icon className="h-6 w-6 text-primary" />
                </div>
                <h3 className="font-display text-lg mb-2 group-hover:text-primary transition-colors">{f.title}</h3>
                <p className="text-sm text-muted-foreground leading-relaxed">{f.desc}</p>
              </Link>
            ))}
          </div>
        </section>
      )}

      {/* Testimonials */}
      <section className="container py-20">
        <p className="text-center text-sm font-semibold tracking-widest text-primary uppercase mb-2">Testimonials</p>
        <h2 className="font-display text-4xl md:text-5xl text-center mb-12">WHAT OUR MEMBERS SAY</h2>
        <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
          {testimonials.map((t) => (
            <div key={t.name} className="rounded-2xl border border-border bg-card p-6 transition-all duration-300 hover:scale-[1.02] hover:border-primary/40">
              <div className="flex gap-1 mb-4">
                {[...Array(5)].map((_, i) => (
                  <Star key={i} className="h-5 w-5 fill-primary text-primary" />
                ))}
              </div>
              <p className="text-sm text-muted-foreground leading-relaxed mb-6">"{t.quote}"</p>
              <div className="flex items-center gap-3">
                <div className="flex h-10 w-10 items-center justify-center rounded-full bg-primary/20 text-lg">{t.emoji}</div>
                <span className="font-semibold text-foreground">{t.name}</span>
              </div>
            </div>
          ))}
        </div>
      </section>

      {/* Pricing */}
      {(!role || role === "user") && (
        <section className="relative py-24 overflow-hidden">
          <img src={pricingBg} alt="" className="absolute inset-0 h-full w-full object-cover opacity-20" loading="lazy" width={1920} height={1080} />
          <div className="absolute inset-0 bg-gradient-to-b from-background via-background/80 to-background" />
          <div className="container relative z-10">
            <p className="text-center text-sm font-semibold tracking-widest text-primary mb-12">Unlock your fitness potential with the right plan.</p>
            <div className="grid grid-cols-1 md:grid-cols-3 gap-8 max-w-6xl mx-auto">
              {plans.map((p) => (
                <div key={p.name} className={`relative rounded-2xl border p-8 transition-all duration-300 hover:scale-[1.02] flex flex-col ${p.colors.border} ${p.colors.bg} ${p.popular ? "shadow-[0_0_30px_-15px_hsl(var(--primary))]" : ""}`}>
                  {p.popular && (
                    <div className="absolute -top-3 left-1/2 -translate-x-1/2">
                      <span className="rounded-full bg-primary px-3 py-1 text-xs font-bold text-primary-foreground">Most Popular</span>
                    </div>
                  )}
                  
                  {/* Header */}
                  <div className="flex items-center gap-4 mb-4">
                    <div className={`flex h-12 w-12 shrink-0 items-center justify-center rounded-xl ${p.colors.iconBg}`}>
                      <p.icon className={`h-6 w-6 ${p.colors.iconText}`} />
                    </div>
                    <div>
                      <h3 className="font-display text-xl">{p.name}</h3>
                      <p className="text-sm font-semibold">₹{p.price} <span className="text-xs font-normal text-muted-foreground">{p.period}</span></p>
                    </div>
                  </div>
                  
                  <p className="text-sm text-muted-foreground mb-6 leading-relaxed">
                    {p.description}
                  </p>
                  
                  <ul className="space-y-3 mb-8 flex-1">
                    {p.features.map((feat) => (
                      <li key={feat} className="flex items-center gap-3 text-sm">
                        <Check className={`h-4 w-4 shrink-0 ${p.colors.check}`} /> 
                        <span className="text-muted-foreground">{feat}</span>
                      </li>
                    ))}
                  </ul>

                  <div className="mt-auto pt-6 border-t border-border/50">
                     <div className="text-center mb-6">
                       <span className="text-lg text-muted-foreground">₹</span>
                       <span className="font-display text-4xl mx-1">{p.price}</span>
                       <span className="text-sm text-muted-foreground">{p.period}</span>
                     </div>
                    <Link to={user ? "/subscriptions" : "/user-login"} className={`block w-full text-center rounded-xl py-3 font-semibold transition-all ${p.colors.buttonBg}`}>
                      {p.buttonText}
                    </Link>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </section>
      )}

      {/* Footer */}
      <footer className="border-t border-border bg-card/50">
        <div className="container py-16">
          <div className="grid grid-cols-1 md:grid-cols-3 gap-12">
            {/* Left */}
            <div>
              <div className="flex items-center gap-2 mb-4">
                <Dumbbell className="h-6 w-6 text-primary" />
                <span className="font-display text-xl text-primary">EVO</span>
                <span className="font-display text-xl">FITNESS</span>
              </div>
              <p className="text-sm text-muted-foreground leading-relaxed">
                Transform your body with AI-powered workouts and expert trainers. Your fitness journey starts here.
              </p>
              <div className="flex gap-3 mt-6">
                <a href="#" className="flex h-9 w-9 items-center justify-center rounded-lg border border-border text-muted-foreground hover:text-primary hover:border-primary/50 transition-colors"><Instagram className="h-4 w-4" /></a>
                <a href="#" className="flex h-9 w-9 items-center justify-center rounded-lg border border-border text-muted-foreground hover:text-primary hover:border-primary/50 transition-colors"><Twitter className="h-4 w-4" /></a>
                <a href="#" className="flex h-9 w-9 items-center justify-center rounded-lg border border-border text-muted-foreground hover:text-primary hover:border-primary/50 transition-colors"><Linkedin className="h-4 w-4" /></a>
              </div>
            </div>

            {/* Center - Quick Links */}
            <div>
              <h4 className="font-display text-lg mb-4">QUICK LINKS</h4>
              <ul className="space-y-2">
                {["Home", "Workouts", "Trainers", "Subscriptions", "Contact"].map((link) => (
                  <li key={link}>
                    <Link to={link === "Home" ? "/" : `/${link.toLowerCase()}`} className="text-sm text-muted-foreground hover:text-primary transition-colors">{link}</Link>
                  </li>
                ))}
              </ul>
            </div>

            {/* Right - Contact */}
            <div>
              <h4 className="font-display text-lg mb-4">CONTACT INFO</h4>
              <ul className="space-y-3">
                <li className="flex items-center gap-3 text-sm text-muted-foreground">
                  <Mail className="h-4 w-4 text-primary shrink-0" /> support@evofitness.com
                </li>
                <li className="flex items-center gap-3 text-sm text-muted-foreground">
                  <Phone className="h-4 w-4 text-primary shrink-0" /> +91 9876543210
                </li>
                <li className="flex items-center gap-3 text-sm text-muted-foreground">
                  <MapPin className="h-4 w-4 text-primary shrink-0" /> India
                </li>
              </ul>
            </div>
          </div>
        </div>
        <div className="border-t border-border py-6 text-center">
          <p className="text-sm text-muted-foreground">© 2026 EVO Fitness. All rights reserved.</p>
        </div>
      </footer>
    </div>
  );
}
