import { X, Hash, Calendar, CreditCard, User, Mail, FileText, IndianRupee, Receipt, Tag } from "lucide-react";

interface OrderDetailModalProps {
  isOpen: boolean;
  onClose: () => void;
  order: {
    orderId: string;
    description: string;
    amount: number;
    date: string;
    status: string;
    type: "trainer" | "subscription";
    customerName?: string;
    customerEmail?: string;
    bookingDate?: string;
  } | null;
}

function calculateTax(amount: number) {
  const baseAmount = +(amount / 1.18).toFixed(2);
  const cgst = +((baseAmount * 9) / 100).toFixed(2);
  const sgst = +((baseAmount * 9) / 100).toFixed(2);
  const totalTax = +(cgst + sgst).toFixed(2);
  const grandTotal = +(baseAmount + totalTax).toFixed(2);
  return { baseAmount, cgst, sgst, totalTax, grandTotal };
}

export const OrderDetailModal = ({ isOpen, onClose, order }: OrderDetailModalProps) => {
  if (!isOpen || !order) return null;

  const tax = calculateTax(order.amount);
  const isPaid = order.status === "paid" || order.status === "success" || order.status === "approved";
  const formattedDate = new Date(order.date).toLocaleDateString("en-IN", {
    year: "numeric", month: "long", day: "numeric",
  });
  const formattedTime = new Date(order.date).toLocaleTimeString("en-IN", {
    hour: "2-digit", minute: "2-digit",
  });

  return (
    <div className="fixed inset-0 z-[999] flex items-center justify-center bg-black/60 backdrop-blur-sm animate-fade-in p-4" onClick={onClose}>
      <div
        className="w-full max-w-lg bg-card border border-border rounded-2xl shadow-2xl overflow-hidden animate-scale-in"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Header */}
        <div className="bg-gradient-to-r from-primary/10 via-primary/5 to-transparent border-b border-border p-6 flex items-start justify-between">
          <div>
            <div className="flex items-center gap-2 mb-1">
              <Receipt className="h-5 w-5 text-primary" />
              <h2 className="font-display text-xl">ORDER DETAILS</h2>
            </div>
            <div className="flex items-center gap-2 mt-2">
              <span className="inline-flex items-center gap-1.5 text-xs font-mono font-bold text-accent bg-accent/10 px-3 py-1 rounded-lg border border-accent/20">
                <Hash className="h-3 w-3" />{order.orderId}
              </span>
              <span className={`text-[10px] font-bold uppercase tracking-wider px-3 py-1 rounded-full border ${
                isPaid
                  ? "bg-primary/20 text-primary border-primary/30"
                  : order.status === "cancelled" || order.status === "rejected" || order.status === "failed"
                    ? "bg-destructive/20 text-destructive border-destructive/30"
                    : "bg-accent/20 text-accent border-accent/20"
              }`}>
                {isPaid ? "PAID" : order.status.toUpperCase()}
              </span>
            </div>
          </div>
          <button onClick={onClose} className="text-muted-foreground hover:text-foreground transition-colors p-1 rounded-lg hover:bg-secondary">
            <X className="h-5 w-5" />
          </button>
        </div>

        {/* Body */}
        <div className="p-6 space-y-5 max-h-[60vh] overflow-y-auto">
          {/* Customer Section */}
          <div>
            <p className="text-[10px] font-bold text-muted-foreground uppercase tracking-widest mb-3">Customer Information</p>
            <div className="grid grid-cols-2 gap-3">
              <div className="flex items-center gap-3 p-3 rounded-lg bg-secondary">
                <User className="h-4 w-4 text-primary shrink-0" />
                <div>
                  <p className="text-[10px] text-muted-foreground uppercase">Name</p>
                  <p className="text-sm font-semibold">{order.customerName || "—"}</p>
                </div>
              </div>
              <div className="flex items-center gap-3 p-3 rounded-lg bg-secondary">
                <Mail className="h-4 w-4 text-primary shrink-0" />
                <div>
                  <p className="text-[10px] text-muted-foreground uppercase">Email</p>
                  <p className="text-sm font-semibold truncate">{order.customerEmail || "—"}</p>
                </div>
              </div>
            </div>
          </div>

          {/* Order Info Section */}
          <div>
            <p className="text-[10px] font-bold text-muted-foreground uppercase tracking-widest mb-3">Order Information</p>
            <div className="space-y-2">
              <div className="flex items-center justify-between p-3 rounded-lg bg-secondary">
                <div className="flex items-center gap-3">
                  <FileText className="h-4 w-4 text-primary" />
                  <span className="text-sm text-muted-foreground">Description</span>
                </div>
                <span className="text-sm font-semibold text-right max-w-[200px] truncate">{order.description}</span>
              </div>
              <div className="flex items-center justify-between p-3 rounded-lg bg-secondary">
                <div className="flex items-center gap-3">
                  <Tag className="h-4 w-4 text-primary" />
                  <span className="text-sm text-muted-foreground">Type</span>
                </div>
                <span className="text-sm font-semibold capitalize">{order.type === "subscription" ? "Subscription" : "Trainer Session"}</span>
              </div>
              <div className="flex items-center justify-between p-3 rounded-lg bg-secondary">
                <div className="flex items-center gap-3">
                  <Calendar className="h-4 w-4 text-primary" />
                  <span className="text-sm text-muted-foreground">Date & Time</span>
                </div>
                <span className="text-sm font-semibold">{formattedDate} · {formattedTime}</span>
              </div>
              {order.bookingDate && (
                <div className="flex items-center justify-between p-3 rounded-lg bg-secondary">
                  <div className="flex items-center gap-3">
                    <Calendar className="h-4 w-4 text-accent" />
                    <span className="text-sm text-muted-foreground">Session Date</span>
                  </div>
                  <span className="text-sm font-semibold">{order.bookingDate}</span>
                </div>
              )}
            </div>
          </div>

          {/* Tax Breakdown */}
          <div>
            <p className="text-[10px] font-bold text-muted-foreground uppercase tracking-widest mb-3">Price Breakdown (GST Inclusive)</p>
            <div className="rounded-xl border border-border overflow-hidden">
              <div className="flex items-center justify-between p-3 border-b border-border">
                <span className="text-sm">Base Amount</span>
                <span className="text-sm font-semibold">₹{tax.baseAmount.toFixed(2)}</span>
              </div>
              <div className="flex items-center justify-between p-3 border-b border-border bg-secondary/50">
                <span className="text-sm text-muted-foreground">CGST @ 9%</span>
                <span className="text-sm text-muted-foreground">₹{tax.cgst.toFixed(2)}</span>
              </div>
              <div className="flex items-center justify-between p-3 border-b border-border bg-secondary/50">
                <span className="text-sm text-muted-foreground">SGST @ 9%</span>
                <span className="text-sm text-muted-foreground">₹{tax.sgst.toFixed(2)}</span>
              </div>
              <div className="flex items-center justify-between p-4 bg-primary/5">
                <span className="text-sm font-bold">Grand Total</span>
                <span className="text-lg font-display font-bold text-primary">₹{tax.grandTotal.toFixed(2)}</span>
              </div>
            </div>
          </div>

          {/* GSTIN */}
          <div className="flex items-center justify-center gap-2 py-2">
            <IndianRupee className="h-3 w-3 text-muted-foreground" />
            <span className="text-[10px] text-muted-foreground tracking-wider">GSTIN: 21AABCE1234F1Z5 | EVO FITNESS PVT. LTD.</span>
          </div>
        </div>

        {/* Footer */}
        <div className="border-t border-border p-4 flex justify-end gap-3 bg-secondary/30">
          <button
            onClick={onClose}
            className="px-5 py-2.5 rounded-lg text-sm font-semibold text-muted-foreground hover:text-foreground hover:bg-secondary transition-all"
          >
            Close
          </button>
        </div>
      </div>
    </div>
  );
};
