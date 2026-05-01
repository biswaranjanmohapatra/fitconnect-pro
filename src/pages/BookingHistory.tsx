import { useEffect, useState } from "react";
import { DashboardLayout } from "@/components/DashboardLayout";
import { supabase } from "@/integrations/supabase/client";
import { useAuth } from "@/contexts/AuthContext";
import { Calendar, Download, Hash } from "lucide-react";
import { downloadReceipt, type ReceiptData } from "@/utils/receiptGenerator";
import { OrderDetailModal } from "@/components/OrderDetailModal";
import { toast } from "sonner";

export default function BookingHistory() {
  const { user, role, profile } = useAuth();
  const [bookings, setBookings] = useState<any[]>([]);
  const [selectedOrder, setSelectedOrder] = useState<any>(null);

  useEffect(() => {
    if (!user) return;
    const col = role === "trainer" ? "trainer_id" : "user_id";
    supabase.from("trainer_bookings").select("*").eq(col, user.id).order("created_at", { ascending: false })
      .then(({ data }) => setBookings(data || []));
  }, [user, role]);

  const isPaid = (b: any) =>
    b.status === "approved" || b.status === "success" || b.status === "paid" || b.payment_status === "paid";

  const getStatusLabel = (b: any) =>
    isPaid(b) ? "SUCCESS" : b.status.toUpperCase();

  const getOrderId = (b: any) =>
    `EVO-${b.id.slice(0, 4).toUpperCase()}${b.id.slice(4, 8).toUpperCase()}-BK`;

  const handleDownloadReceipt = (b: any) => {
    const receiptData: ReceiptData = {
      orderId: getOrderId(b),
      customerName: profile?.full_name || "Customer",
      customerEmail: user?.email || "",
      description: `Trainer Session Booking — ${b.booking_date}`,
      amount: b.payment_amount,
      date: b.created_at,
      status: b.payment_status || b.status,
      type: "trainer",
    };
    downloadReceipt(receiptData);
    toast.success("Receipt opened in new tab!");
  };

  const handleOrderClick = (b: any) => {
    setSelectedOrder({
      orderId: getOrderId(b),
      description: `Trainer Session Booking`,
      amount: b.payment_amount,
      date: b.created_at,
      status: b.payment_status || b.status,
      type: "trainer" as const,
      customerName: profile?.full_name || "Customer",
      customerEmail: user?.email || "",
      bookingDate: b.booking_date,
    });
  };

  return (
    <DashboardLayout>
      <div className="space-y-6 animate-fade-in">
        <h1 className="font-display text-4xl">BOOKING HISTORY</h1>
        <div className="stat-card">
          {bookings.length === 0 ? (
            <p className="text-center text-muted-foreground py-12">No bookings yet.</p>
          ) : (
            <div className="space-y-3">
              {bookings.map((b) => {
                const orderId = getOrderId(b);
                const paid = isPaid(b);

                return (
                  <div key={b.id} className="flex flex-col sm:flex-row sm:items-center justify-between p-4 rounded-lg bg-secondary gap-3">
                    <div className="flex items-center gap-3 flex-1 min-w-0">
                      <Calendar className="h-5 w-5 text-primary shrink-0" />
                      <div className="min-w-0">
                        <p className="text-sm font-medium">Trainer Session</p>
                        <div className="flex flex-wrap items-center gap-x-3 gap-y-1 mt-1">
                          <p className="text-xs text-muted-foreground">{b.booking_date}</p>
                          <button
                            onClick={() => handleOrderClick(b)}
                            className="inline-flex items-center gap-1 text-[10px] font-mono font-semibold text-accent bg-accent/10 px-2 py-0.5 rounded-md border border-accent/20 hover:bg-accent/20 hover:border-accent/40 transition-all cursor-pointer"
                            title="Click to view order details"
                          >
                            <Hash className="h-2.5 w-2.5" />{orderId}
                          </button>
                        </div>
                      </div>
                    </div>
                    <div className="flex items-center gap-3 shrink-0">
                      <span className="text-sm font-medium text-accent font-display">₹{b.payment_amount}</span>
                      <span className={`text-[10px] font-bold uppercase tracking-wider px-3 py-1 rounded-full border ${
                        paid
                          ? "bg-primary/20 text-primary border-primary/30 shadow-[0_0_10px_-3px_rgba(34,197,94,0.3)]" 
                          : b.status === "cancelled" || b.status === "rejected"
                            ? "bg-destructive/20 text-destructive border-destructive/30" 
                            : "bg-accent/20 text-accent border-accent/20"
                      }`}>
                        {getStatusLabel(b)}
                      </span>
                      {paid && (
                        <button
                          onClick={() => handleDownloadReceipt(b)}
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
