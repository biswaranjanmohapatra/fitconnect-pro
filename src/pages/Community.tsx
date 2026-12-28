import { DashboardLayout } from "@/components/DashboardLayout";
import { Users } from "lucide-react";

export default function Community() {
  return (
    <DashboardLayout title="Community" subtitle="Connect with fellow fitness enthusiasts.">
      <div className="space-y-6">
        <div className="stat-card text-center py-16">
          <Users className="h-12 w-12 text-primary mx-auto mb-4" />
          <p className="font-display text-xl">COMING SOON</p>
          <p className="text-sm text-muted-foreground mt-2">Community features are being developed.</p>
        </div>
      </div>
    </DashboardLayout>
  );
}
