import { useRef } from "react";
import { Link } from "react-router-dom";
import { Check, Mail, MapPin, Phone } from "lucide-react";
import { useAuth } from "@/contexts/AuthContext";
import { Navbar } from "@/components/Navbar";
import { Logo } from "@/components/Logo";
import { BarbellStage } from "@/components/landing/BarbellStage";
import { CountUp } from "@/components/motion/CountUp";
import { Rack } from "@/components/motion/Rack";
import { ScrubText } from "@/components/motion/ScrubText";
import { cn } from "@/lib/utils";
import { useLift } from "@/lib/motion";
import { homeForRole } from "@/lib/auth";
import { DAILY_PLANS } from "@/content/dailyPlans";
import { coaches, contact, hero, members, PLAN_PLATES, pricing, week } from "@/content/landing";

/** Monday first; DAILY_PLANS is indexed from Sunday. */
const WEEK = [...DAILY_PLANS.slice(1), DAILY_PLANS[0]];

const sectionTitle = "type-wide text-[clamp(2rem,4.4vw,4rem)]";

export default function Index() {
  const { user, role } = useAuth();
  const mainRef = useRef<HTMLElement>(null);
  useLift(mainRef);
  const today = DAILY_PLANS[new Date().getDay()].day;
  const isMember = !role || role === "user";
  const action = user
    ? { label: "Open your dashboard", to: homeForRole(role) }
    : { label: hero.primary, to: "/user-login", state: { mode: "register" } };

  return (
    <div className="min-h-screen bg-background">
      <Navbar overlay />
      <main ref={mainRef}>
        <BarbellStage action={action} signedIn={!!user} />

        <section id="week" className="container scroll-mt-20 py-24 lg:py-36">
          <div className="grid gap-5 lg:grid-cols-[1.2fr_1fr] lg:items-end">
            <h2 data-lift className={sectionTitle}>{week.title}</h2>
            <p className="max-w-[46ch] text-lg leading-relaxed text-muted-foreground lg:justify-self-end">{week.text}</p>
          </div>

          <ol className="mt-12 border-t border-border lg:mt-16">
            {WEEK.map((plan) => {
              const [session, moves] = plan.workout.split(": ");
              const isToday = plan.day === today;
              return (
                <li
                  key={plan.day}
                  data-lift
                  aria-current={isToday ? "date" : undefined}
                  className={cn(
                    "grid gap-x-8 gap-y-2 border-b border-border py-5 lg:grid-cols-[8rem_1fr_1.7fr] lg:items-baseline",
                    isToday && "bg-primary/[0.09] px-4 lg:-mx-6 lg:px-6",
                  )}
                >
                  <p className={cn("text-sm font-semibold", isToday ? "text-primary" : "text-muted-foreground")}>
                    {isToday ? `Today, ${plan.day}` : plan.day}
                  </p>
                  <div>
                    <h3 className="text-xl normal-case leading-tight [font-stretch:100%] [font-weight:700]">{session}</h3>
                    <p className="mt-1 text-sm text-muted-foreground">{moves}</p>
                  </div>
                  <ul className="mt-1 grid gap-x-6 gap-y-1 text-sm leading-relaxed text-foreground/80 sm:grid-cols-3 lg:mt-0">
                    {[plan.breakfast, plan.lunch, plan.dinner].map((meal) => <li key={meal}>{meal}</li>)}
                  </ul>
                </li>
              );
            })}
          </ol>
        </section>

        {isMember && (
          <section id="plans" className="scroll-mt-20 border-y border-border bg-card">
            <div className="container py-24 lg:py-32">
              <h2 data-lift className={sectionTitle}>{pricing.title}</h2>
              <p className="mt-4 text-lg text-muted-foreground">{pricing.text}</p>

              <div className="mt-12 grid gap-px overflow-hidden rounded-3xl border border-border bg-border lg:mt-16 lg:grid-cols-3">
                {pricing.plans.map((plan) => (
                  <article key={plan.name} className={cn("flex flex-col bg-background p-7 sm:p-9", `tone-${plan.tone}`)}>
                    <div className="flex items-start justify-between gap-4">
                      <Rack tones={PLAN_PLATES[plan.name]} />
                      {plan.popular && <span className="rounded bg-tone px-2 py-1 text-xs font-semibold text-tone-foreground">Most popular</span>}
                    </div>
                    <h3 className="type-wide mt-8 text-2xl">{plan.name}</h3>
                    <p className="mt-2 text-muted-foreground">{plan.summary}</p>
                    <p className="mt-6 flex items-baseline gap-2">
                      <span className="type-wide text-5xl tabular-nums"><CountUp value={plan.price} prefix="₹" /></span>
                      <span className="text-sm text-muted-foreground">a month</span>
                    </p>
                    <ul className="mb-9 mt-7 space-y-2.5">
                      {plan.features.map((feature) => (
                        <li key={feature} className="flex gap-3 text-sm">
                          <Check className="mt-0.5 h-4 w-4 shrink-0 text-foreground/60" aria-hidden />
                          {feature}
                        </li>
                      ))}
                    </ul>
                    <Link
                      to="/subscriptions"
                      className={cn(
                        "focus-ring mt-auto flex h-12 items-center justify-center rounded-full font-semibold transition-colors duration-200",
                        plan.popular ? "bg-foreground text-background hover:bg-foreground/85" : "border border-foreground/30 hover:border-foreground/70",
                      )}
                    >
                      Choose {plan.name}
                    </Link>
                  </article>
                ))}
              </div>
            </div>
          </section>
        )}

        <section className="container py-24 lg:py-32">
          <h2 data-lift className={sectionTitle}>{members.title}</h2>
          <div className="mt-12 grid gap-12 lg:grid-cols-3 lg:gap-10">
            {members.quotes.map((member) => (
              <figure key={member.name}>
                <blockquote className="text-xl leading-snug"><ScrubText>{`“${member.quote}”`}</ScrubText></blockquote>
                <figcaption className="mt-5 text-sm font-semibold text-muted-foreground">{member.name}</figcaption>
              </figure>
            ))}
          </div>
        </section>

        {!user && (
          <section id="coaches" className="tone-yellow scroll-mt-20 bg-tone text-tone-foreground">
            <div className="container grid gap-8 py-16 lg:grid-cols-[1fr_1.1fr] lg:items-end lg:py-24">
              <h2 data-lift className="type-wide text-[clamp(2.75rem,8vw,7rem)]">{coaches.title}</h2>
              <div>
                <p className="max-w-[44ch] text-lg leading-relaxed">{coaches.text}</p>
                <Link
                  to="/trainer-login"
                  state={{ mode: "register" }}
                  className="mt-7 inline-flex h-12 items-center rounded-full bg-background px-7 font-semibold text-foreground transition-colors duration-200 hover:bg-background/85 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-background"
                >
                  {coaches.action}
                </Link>
              </div>
            </div>
          </section>
        )}
      </main>

      <footer id="contact" className="container py-14">
        <div className="flex flex-col gap-10 md:flex-row md:items-start md:justify-between">
          <Logo />
          <ul className="space-y-1 text-sm text-muted-foreground">
            {[
              { icon: Mail, label: contact.email, href: `mailto:${contact.email}` },
              { icon: Phone, label: contact.phone, href: `tel:${contact.phone.replace(/\s/g, "")}` },
            ].map(({ icon: Icon, label, href }) => (
              <li key={href}>
                <a href={href} className="focus-ring inline-flex items-center gap-3 rounded py-1.5 hover:text-foreground"><Icon className="h-4 w-4" aria-hidden />{label}</a>
              </li>
            ))}
            <li className="flex items-center gap-3 py-1.5"><MapPin className="h-4 w-4" aria-hidden />{contact.place}</li>
          </ul>
          <ul className="space-y-1 text-sm text-muted-foreground">
            {[["Member sign in", "/user-login"], ["Trainer sign in", "/trainer-login"], ["Admin sign in", "/admin-login"]].map(([label, to]) => (
              <li key={to}><Link to={to} className="focus-ring inline-block rounded py-1.5 hover:text-foreground">{label}</Link></li>
            ))}
          </ul>
        </div>
        <p className="mt-12 text-sm text-muted-foreground">© {new Date().getFullYear()} EVO Fitness</p>
      </footer>
    </div>
  );
}
