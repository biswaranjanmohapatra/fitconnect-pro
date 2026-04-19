import { DashboardLayout } from "@/components/DashboardLayout";
import { Users } from "lucide-react";

export default function Community() {
  return (
    <DashboardLayout>
      <div className="space-y-6 animate-fade-in">
        <h1 className="font-display text-4xl">COMMUNITY</h1>
        <p className="text-muted-foreground">Connect with fellow fitness enthusiasts.</p>
        <div className="stat-card text-center py-16">
          <Users className="h-12 w-12 text-primary mx-auto mb-4" />
          <p className="font-display text-xl">COMING SOON</p>
          <p className="text-sm text-muted-foreground mt-2">Community features are being developed.</p>
        </div>
      </div>
    </DashboardLayout>
  );
}
