import { useEffect, useState } from "react";
import { DashboardLayout } from "@/components/DashboardLayout";
import { CountUp } from "@/components/motion/CountUp";
import { supabase } from "@/integrations/supabase/client";
import { useAuth } from "@/contexts/AuthContext";
import { CreditCard, TrendingUp, Download, Hash } from "lucide-react";
import { downloadReceipt, type ReceiptData } from "@/utils/receiptGenerator";
import { OrderDetailModal } from "@/components/OrderDetailModal";
import { toast } from "sonner";

export default function PaymentHistory() {
  const { user, role, profile } = useAuth();
  const [payments, setPayments] = useState<any[]>([]);
  const [selectedOrder, setSelectedOrder] = useState<any>(null);

  useEffect(() => {
    if (!user) return;
    let query = supabase.from("payments").select("*").order("created_at", { ascending: false });
    if (role === "trainer") query = query.eq("trainer_id", user.id);
    else if (role !== "admin") query = query.eq("user_id", user.id);
    query.then(({ data }) => setPayments(data || []));
  }, [user, role]);

  const total = payments.reduce((sum, p) => sum + p.amount, 0);

  /** Extract order ID from description string like "Session ... | Order: EVO-XXXXX-YYYY" */
  const extractOrderId = (description: string | null): string | null => {
    if (!description) return null;
    const match = description.match(/Order:\s*(EVO-[A-Z0-9-]+)/);
    return match ? match[1] : null;
  };

  const buildReceiptData = (p: any): ReceiptData => {
    const orderId = extractOrderId(p.description) || `EVO-${p.id.slice(0, 8).toUpperCase()}`;
    const desc = p.description?.split(" | Order:")[0] || (p.type === "subscription" ? "Subscription Plan" : "Trainer Session");
    return {
      orderId,
      customerName: profile?.full_name || "Customer",
      customerEmail: user?.email || "",
      description: desc,
      amount: p.amount,
      date: p.created_at,
      status: p.status,
      type: p.type as "trainer" | "subscription",
    };
  };

  const handleDownloadReceipt = (p: any) => {
    downloadReceipt(buildReceiptData(p));
    toast.success("Receipt opened in new tab!");
  };

  const handleOrderClick = (p: any) => {
    const orderId = extractOrderId(p.description) || `EVO-${p.id.slice(0, 8).toUpperCase()}`;
    const desc = p.description?.split(" | Order:")[0] || (p.type === "subscription" ? "Subscription Plan" : "Trainer Session");
    setSelectedOrder({
      orderId,
      description: desc,
      amount: p.amount,
      date: p.created_at,
      status: p.status,
      type: p.type,
      customerName: profile?.full_name || "Customer",
      customerEmail: user?.email || "",
    });
  };

  return (
    <DashboardLayout title="Payment history">
      <div className="space-y-6">
        <div className="stat-card-green">
          <div className="flex items-center gap-2 mb-1"><TrendingUp className="h-4 w-4 text-primary" /><span className="text-xs text-muted-foreground">Total Spent</span></div>
          <p className="font-display text-3xl text-primary"><CountUp value={total} prefix="₹" /></p>
        </div>
        <div className="stat-card">
          {payments.length === 0 ? (
            <p className="text-center text-muted-foreground py-12">No payments yet.</p>
          ) : (
            <div className="space-y-3">
              {payments.map((p) => {
                const orderId = extractOrderId(p.description);
                const cleanDesc = p.description?.split(" | Order:")[0] || (p.type === "subscription" ? "Subscription" : "Trainer Session");
                const isPaid = p.status === "paid" || p.status === "success";

                return (
                  <div key={p.id} data-lift className="flex flex-col sm:flex-row sm:items-center justify-between p-4 rounded-lg bg-secondary gap-3">
                    <div className="flex items-center gap-3 flex-1 min-w-0">
                      <CreditCard className="h-5 w-5 text-primary shrink-0" />
                      <div className="min-w-0">
                        <p className="text-sm font-medium truncate">{cleanDesc}</p>
                        <div className="flex flex-wrap items-center gap-x-3 gap-y-1 mt-1">
                          <p className="text-xs text-muted-foreground">{new Date(p.created_at).toLocaleDateString()}</p>
                          {orderId && (
                            <button
                              onClick={() => handleOrderClick(p)}
                              className="inline-flex items-center gap-1 text-[10px] font-mono font-semibold text-accent bg-accent/10 px-2 py-0.5 rounded-md border border-accent/20 hover:bg-accent/20 hover:border-accent/40 transition-all cursor-pointer"
                              title="Click to view order details"
                            >
                              <Hash className="h-2.5 w-2.5" />{orderId}
                            </button>
                          )}
                        </div>
                      </div>
                    </div>
                    <div className="flex items-center gap-3 shrink-0">
                      <span className="text-sm font-semibold text-accent">₹{p.amount}</span>
                      <span className={`text-[10px] font-bold uppercase tracking-wider px-3 py-1 rounded-full border ${
                        isPaid
                          ? "bg-primary/20 text-primary border-primary/30" 
                          : p.status === "failed" 
                            ? "bg-destructive/20 text-destructive border-destructive/30" 
                            : "bg-accent/20 text-accent border-accent/30"
                      }`}>
                        {isPaid ? "SUCCESS" : p.status.toUpperCase()}
                      </span>
                      <span className="text-xs px-2 py-1 rounded bg-secondary text-muted-foreground">{p.type}</span>
                      {isPaid && (
                        <button
                          onClick={() => handleDownloadReceipt(p)}
                          title="Download Receipt"
                          className="flex items-center gap-1.5 text-[10px] font-bold uppercase tracking-wider px-3 py-1.5 rounded-lg border border-primary/30 bg-primary/10 text-primary hover:bg-primary/20 hover:border-primary/50 transition-all duration-200 hover:shadow-md hover:shadow-primary/10"
                        >
                          <Download className="h-3 w-3" />
                          Receipt
                        </button>
                      )}
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </div>
      </div>

      <OrderDetailModal
        isOpen={!!selectedOrder}
        onClose={() => setSelectedOrder(null)}
        order={selectedOrder}
      />
    </DashboardLayout>
  );
}
