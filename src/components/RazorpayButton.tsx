import { useState } from "react";
import { useAuth } from "@/contexts/AuthContext";
import { supabase } from "@/integrations/supabase/client";
import { toast } from "sonner";
import { CreditCard } from "lucide-react";
import { RazorpayCheckoutModal } from "./RazorpayCheckoutModal";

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

    try {
      // Record payment
      await supabase.from("payments").insert({
        user_id: user.id,
        trainer_id: trainerId || null,
        amount: amount,
        type: type,
        status: "paid",
        description: `${description} (ID: demo_${Math.random().toString(36).substr(2, 9)})`,
      });

      // Update booking if applicable
      if (bookingId) {
        await supabase
          .from("trainer_bookings")
          .update({ payment_status: "paid", status: "approved" } as any)
          .eq("id", bookingId);
      }

      toast.success("Payment recorded successfully! ✅");
      onSuccess?.();
    } catch (err: any) {
      toast.error("Payment recorded but error updating: " + err.message);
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
