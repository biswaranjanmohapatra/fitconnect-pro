import { useAuth } from "@/contexts/AuthContext";
import { supabase } from "@/integrations/supabase/client";
import { toast } from "sonner";
import { CreditCard } from "lucide-react";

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

declare global {
  interface Window {
    Razorpay: any;
  }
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

  const handlePayment = () => {
    if (!user) {
      toast.error("Please log in first");
      return;
    }

    const options = {
      key: "rzp_test_1DP5mmOlF5G5ag", // Valid test key for demo purposes
      amount: amount * 100, // Razorpay uses paise
      currency: "INR",
      name: "EVO Fitness",
      description: description,
      image: "",
      handler: async (response: any) => {
        try {
          // Record payment
          await supabase.from("payments").insert({
            user_id: user.id,
            trainer_id: trainerId || null,
            amount: amount,
            type: type,
            status: "paid",
            description: `${description} (ID: ${response.razorpay_payment_id || "demo"})`,
          });

          // Update booking if applicable
          if (bookingId) {
            await supabase
              .from("trainer_bookings")
              .update({ payment_status: "paid", status: "approved" } as any)
              .eq("id", bookingId);
          }

          toast.success("Payment successful! ✅");
          onSuccess?.();
        } catch (err: any) {
          toast.error("Payment recorded but error updating: " + err.message);
        }
      },
      prefill: {
        email: user.email || "",
      },
      theme: {
        color: "#22c55e",
      },
      modal: {
        ondismiss: () => {
          toast.info("Payment cancelled");
        },
      },
    };

    if (!window.Razorpay) {
      toast.error("Razorpay SDK failed to load. Are you connected to the internet?");
      return;
    }

    try {
      const rzp1 = new window.Razorpay(options);
      rzp1.on("payment.failed", function (response: any) {
        toast.error("Payment failed: " + response.error.description);
      });
      rzp1.open();
    } catch (err: any) {
      toast.error("Could not launch Razorpay popup: " + err.message);
    }
  };

  return (
    <button onClick={handlePayment} className={className || "flex items-center gap-2 rounded-lg bg-primary py-2.5 px-4 text-sm font-semibold text-primary-foreground hover:opacity-90"}>
      {children || (
        <>
          <CreditCard className="h-4 w-4" /> Pay ₹{amount}
        </>
      )}
    </button>
  );
};
