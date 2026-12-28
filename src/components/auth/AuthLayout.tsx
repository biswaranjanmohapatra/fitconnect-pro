import { ReactNode } from "react";
import { Link } from "react-router-dom";
import { cn } from "@/lib/utils";
import type { AppRole } from "@/lib/auth";
import { Logo } from "@/components/Logo";
import plate10 from "@/assets/plates/plate-10.webp";
import plate15 from "@/assets/plates/plate-15.webp";
import plate25 from "@/assets/plates/plate-25.webp";

/** Each role signs in under its own competition plate: 10 kg green, 15 kg yellow, 25 kg red. */
const PLATES: Record<AppRole, { image: string; tone: string }> = {
  user: { image: plate10, tone: "tone-green" },
  trainer: { image: plate15, tone: "tone-yellow" },
  admin: { image: plate25, tone: "tone-red" },
};

const TABS: { role: AppRole; label: string; to: string }[] = [
  { role: "user", label: "Member", to: "/user-login" },
  { role: "trainer", label: "Trainer", to: "/trainer-login" },
  { role: "admin", label: "Admin", to: "/admin-login" },
];

interface AuthLayoutProps {
  role: AppRole;
  title: string;
  subtitle: string;
  /** The plate turns while a request is running. */
  busy?: boolean;
  showTabs?: boolean;
  children: ReactNode;
}

export const AuthLayout = ({ role, title, subtitle, busy = false, showTabs = true, children }: AuthLayoutProps) => {
  const plate = PLATES[role];

  return (
    <div className={cn("relative min-h-svh overflow-x-clip bg-background", plate.tone)}>
      <div aria-hidden className="auth-plate">
        <div className={cn("h-full w-full", busy && "auth-plate__busy")}>
          <img key={role} src={plate.image} alt="" width={1200} height={1200} className="auth-plate__img" />
        </div>
      </div>

      <div className="relative flex min-h-svh flex-col px-5 py-6 sm:px-10 lg:w-[52%] lg:px-16 xl:px-24">
        <Logo />

        <main className="flex w-full max-w-[26rem] flex-1 flex-col justify-end pb-6 pt-44 sm:pt-56 lg:justify-center lg:py-12">
          <h1 className="type-wide text-[clamp(2rem,4vw,3rem)]">{title}</h1>
          <p className="mt-3 text-base text-muted-foreground">{subtitle}</p>

          {showTabs && (
            <nav aria-label="Account type" className="mt-8 grid grid-cols-3 gap-1 rounded-full border border-border bg-card p-1">
              {TABS.map((tab) => (
                <Link
                  key={tab.role}
                  to={tab.to}
                  replace
                  aria-current={tab.role === role ? "page" : undefined}
                  className={cn(
                    "focus-ring rounded-full py-2.5 text-center text-sm font-semibold transition-colors duration-200",
                    tab.role === role ? "bg-tone text-tone-foreground" : "text-muted-foreground hover:text-foreground",
                  )}
                >
                  {tab.label}
                </Link>
              ))}
            </nav>
          )}

          <div className="mt-6">{children}</div>
        </main>
      </div>
    </div>
  );
};
