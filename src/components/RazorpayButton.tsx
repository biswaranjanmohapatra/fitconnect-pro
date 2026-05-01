import { useState } from "react";
import { useAuth } from "@/contexts/AuthContext";
import { supabase } from "@/integrations/supabase/client";
import { toast } from "sonner";
import { CreditCard } from "lucide-react";
import { RazorpayCheckoutModal } from "./RazorpayCheckoutModal";
import { generateOrderId } from "@/utils/receiptGenerator";
import { awardBookingPoints, awardSubscriptionPoints } from "@/utils/rewardPoints";

interface RazorpayButtonProps {
  amount: number;
  description: string;
  onSuccess?: () => void;
  trainerId?: string;
  type?: "trainer" | "subscription";
  bookingId?: string;
  className?: string;
  children?: React.ReactNode;
}

export const RazorpayButton = ({
  amount,
  description,
  onSuccess,
  trainerId,
  type = "trainer",
  bookingId,
  className = "",
  children,
}: RazorpayButtonProps) => {
  const { user } = useAuth();
  const [showCheckout, setShowCheckout] = useState(false);

  const handlePaymentSuccessful = async () => {
    if (!user) return;
    const loadingToast = toast.loading("Confirming payment with database...");

    try {
      // Record payment with generated Order ID
      const orderId = generateOrderId();
      await supabase.from("payments").insert({
        user_id: user.id,
        trainer_id: trainerId || null,
        amount: amount,
        type: type,
        status: "paid",
        description: `${description} | Order: ${orderId}`,
      });

      // Update booking if applicable
      if (bookingId) {
        const { error } = await supabase
          .from("trainer_bookings")
          .update({ 
            payment_status: "paid", 
            status: "approved" 
          } as any)
          .eq("id", bookingId);
        
        if (error) throw error;
      }

      // Award reward points
      const pts = type === "subscription"
        ? awardSubscriptionPoints(user.id)
        : awardBookingPoints(user.id);

      toast.dismiss(loadingToast);
      toast.success(`Payment successful & Booking confirmed! ✅ (+${pts} reward points)`);
      onSuccess?.();
    } catch (err: any) {
      toast.dismiss(loadingToast);
      toast.error("Payment recorded but booking update failed: " + err.message);
      console.error("Payment Success Update Error:", err);
    }
  };

  const handleOpenCheckout = () => {
    if (!user) {
      toast.error("Please log in first");
      return;
    }
    setShowCheckout(true);
  };

  return (
    <>
      <button onClick={handleOpenCheckout} className={className || "flex items-center gap-2 rounded-lg bg-primary py-2.5 px-4 text-sm font-semibold text-primary-foreground hover:opacity-90"}>
        {children || (
          <>
            <CreditCard className="h-4 w-4" /> Pay ₹{amount}
          </>
        )}
      </button>

      <RazorpayCheckoutModal 
        isOpen={showCheckout}
        onClose={() => setShowCheckout(false)}
        amount={amount}
        description={description}
        onSuccess={handlePaymentSuccessful}
      />
    </>
  );
};
