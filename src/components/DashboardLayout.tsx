import { ReactNode, useRef } from "react";
import { useAuth } from "@/contexts/AuthContext";
import { useLift } from "@/lib/motion";
import { Navbar } from "./Navbar";
import { PageHero } from "./motion/PageHero";
import { ScrollPlate } from "./motion/ScrollPlate";

interface DashboardLayoutProps {
  title: string;
  subtitle?: string;
  /** Buttons or badges under the title. */
  actions?: ReactNode;
  children: ReactNode;
}

export const DashboardLayout = ({ title, subtitle, actions, children }: DashboardLayoutProps) => {
  const role = useAuth().role ?? "user";
  const mainRef = useRef<HTMLElement>(null);
  useLift(mainRef);

  return (
    <div className="min-h-screen bg-background">
      <Navbar />
      <ScrollPlate role={role} />
      <PageHero title={title} subtitle={subtitle} role={role}>{actions}</PageHero>
      <main ref={mainRef} className="container py-8 lg:py-10">{children}</main>
    </div>
  );
};
