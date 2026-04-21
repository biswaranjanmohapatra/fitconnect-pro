import React, { useState, useEffect } from "react";
import { X, ShieldCheck, CreditCard, Smartphone, CheckCircle, AlertCircle, Loader2, QrCode } from "lucide-react";

interface RazorpayCheckoutModalProps {
  isOpen: boolean;
  onClose: () => void;
  amount: number;
  description: string;
  onSuccess: () => void;
  onFailure?: () => void;
}

type Step = "methods" | "card" | "upi" | "qr" | "processing" | "success" | "failure";

export const RazorpayCheckoutModal = ({
  isOpen,
  onClose,
  amount,
  description,
  onSuccess,
  onFailure,
}: RazorpayCheckoutModalProps) => {
  const [step, setStep] = useState<Step>("methods");
  const [upiId, setUpiId] = useState("7752068710@ybl");

  if (!isOpen) return null;

  const handlePayment = (isSuccessful: boolean = true) => {
    setStep("processing");
    setTimeout(() => {
      if (isSuccessful) {
        setStep("success");
        setTimeout(() => {
          onSuccess();
          onClose();
          setStep("methods"); // Reset for next time
        }, 2000);
      } else {
        setStep("failure");
      }
    }, 2000);
  };

  return (
    <div className="fixed inset-0 z-[999] flex items-center justify-center bg-black/60 backdrop-blur-sm animate-fade-in p-4">
      <div className="w-full max-w-[420px] bg-white rounded-xl shadow-2xl overflow-hidden animate-scale-in flex flex-col min-h-[500px]">
        {/* Header */}
        <div className="bg-[#3397cc] p-6 text-white flex justify-between items-start relative">
          <div>
            <h2 className="font-semibold text-lg flex items-center gap-2">
              <div className="h-8 w-8 bg-white/20 rounded flex items-center justify-center text-xs">EVO</div>
              EVO Fitness
            </h2>
            <p className="text-xs text-white/80 mt-1">{description}</p>
            <div className="mt-4">
              <span className="text-xs font-medium uppercase tracking-wider opacity-70">Amount to pay</span>
              <p className="text-2xl font-bold">₹{amount}.00</p>
            </div>
          </div>
          <button onClick={onClose} className="text-white/70 hover:text-white transition-colors">
            <X className="h-6 w-6" />
          </button>
          <div className="absolute bottom-0 right-0 p-2">
             <span className="bg-yellow-400 text-yellow-900 text-[10px] font-bold px-2 py-0.5 rounded">TEST MODE</span>
          </div>
        </div>

        {/* Body */}
        <div className="flex-1 bg-gray-50 p-6 flex flex-col">
          {step === "methods" && (
            <div className="space-y-4 animate-fade-in">
              <p className="text-[10px] font-bold text-gray-400 uppercase tracking-widest mb-2">Preferred Payment Methods</p>
              
              <button 
                onClick={() => setStep("upi")}
                className="w-full bg-white border border-gray-200 p-4 rounded-lg flex items-center justify-between hover:border-blue-400 hover:shadow-md transition-all group"
              >
                <div className="flex items-center gap-4">
                  <div className="h-10 w-10 bg-blue-50 rounded-full flex items-center justify-center text-blue-500">
                    <Smartphone className="h-5 w-5" />
                  </div>
                  <div className="text-left">
                    <p className="font-semibold text-gray-800">UPI</p>
                    <p className="text-xs text-gray-400">Google Pay, PhonePe, and more</p>
                  </div>
                </div>
                <div className="text-xs font-bold text-blue-500 opacity-0 group-hover:opacity-100 transition-opacity">PAY NOW</div>
              </button>

              <button 
                onClick={() => setStep("qr")}
                className="w-full bg-white border border-gray-200 p-4 rounded-lg flex items-center justify-between hover:border-blue-400 hover:shadow-md transition-all group"
              >
                <div className="flex items-center gap-4">
                  <div className="h-10 w-10 bg-green-50 rounded-full flex items-center justify-center text-green-500">
                    <QrCode className="h-5 w-5" />
                  </div>
                  <div className="text-left">
                    <p className="font-semibold text-gray-800">QR Code / Scanner</p>
                    <p className="text-xs text-gray-400">Scan using any UPI App</p>
                  </div>
                </div>
                <div className="text-xs font-bold text-blue-500 opacity-0 group-hover:opacity-100 transition-opacity">SCAN</div>
              </button>

              <button 
                onClick={() => setStep("card")}
                className="w-full bg-white border border-gray-200 p-4 rounded-lg flex items-center justify-between hover:border-blue-400 hover:shadow-md transition-all group"
              >
                <div className="flex items-center gap-4">
                  <div className="h-10 w-10 bg-purple-50 rounded-full flex items-center justify-center text-purple-500">
                    <CreditCard className="h-5 w-5" />
                  </div>
                  <div className="text-left">
                    <p className="font-semibold text-gray-800">Card</p>
                    <p className="text-xs text-gray-400">Visa, Mastercard, RuPay, and more</p>
                  </div>
                </div>
                <div className="text-xs font-bold text-blue-500 opacity-0 group-hover:opacity-100 transition-opacity">PAY NOW</div>
              </button>
            </div>
          )}

          {step === "qr" && (
            <div className="space-y-4 animate-fade-in flex flex-col items-center">
              <div className="w-full flex items-center gap-2 mb-2">
                <button onClick={() => setStep("methods")} className="text-blue-500 font-semibold text-sm">← Back</button>
              </div>
              <div className="bg-white p-4 rounded-xl border border-gray-200 shadow-inner w-full flex flex-col items-center">
                <p className="text-xs font-bold text-gray-400 uppercase mb-4 tracking-tighter">Scan QR to Pay</p>
                <div className="w-64 h-64 relative bg-gray-100 rounded-lg overflow-hidden border border-gray-100">
                   <img src="/paytm-qr.png" alt="PayTM QR" className="w-full h-full object-contain" />
                </div>
                <p className="mt-4 text-sm font-semibold text-gray-700">BISWA RANJAN MOHAPATRA</p>
                <p className="text-[10px] text-gray-400">Merchant UPI ID: paytmqr...0hc</p>
              </div>
              <div className="w-full pt-4 space-y-3">
                <p className="text-[10px] text-center text-gray-400 py-2 italic">Scanning the QR code using your mobile app will prompt for ₹{amount}</p>
                <button onClick={() => handlePayment(true)} className="w-full bg-[#3397cc] text-white py-4 rounded-lg font-bold shadow-lg shadow-blue-500/20 hover:opacity-90 transition-opacity">
                  I'VE PAID
                </button>
              </div>
            </div>
          )}

          {step === "upi" && (
            <div className="space-y-6 animate-fade-in">
              <div className="flex items-center gap-2 mb-4">
                <button onClick={() => setStep("methods")} className="text-blue-500 font-semibold text-sm">← Back</button>
              </div>
              <div className="space-y-4">
                <div className="bg-white border border-gray-300 rounded-lg p-1.5 focus-within:border-blue-500 flex items-center">
                   <input 
                    type="text" 
                    value={upiId} 
                    onChange={(e) => setUpiId(e.target.value)}
                    className="flex-1 px-3 py-2 text-gray-800 focus:outline-none"
                    placeholder="example@upi"
                   />
                   <button className="bg-blue-500 text-white px-4 py-2 rounded-md text-xs font-bold">VERIFY</button>
                </div>
                <div className="space-y-3 pt-4">
                  <button onClick={() => handlePayment(true)} className="w-full bg-[#3397cc] text-white py-4 rounded-lg font-bold shadow-lg shadow-blue-500/20 hover:opacity-90 transition-opacity">
                    PAY ₹{amount}
                  </button>
                  <button onClick={() => handlePayment(false)} className="w-full bg-red-50 text-red-500 py-3 rounded-lg font-semibold text-sm hover:bg-red-100 transition-colors">
                    Simulate Payment Failure
                  </button>
                </div>
              </div>
            </div>
          )}

          {step === "card" && (
            <div className="space-y-4 animate-fade-in">
              <div className="flex items-center gap-2 mb-4">
                <button onClick={() => setStep("methods")} className="text-blue-500 font-semibold text-sm">← Back</button>
              </div>
              <div className="space-y-4">
                <input type="text" placeholder="Card Number" className="w-full border border-gray-300 rounded-lg p-3 text-sm focus:border-blue-500 focus:outline-none" />
                <div className="grid grid-cols-2 gap-4">
                  <input type="text" placeholder="Expiry (MM/YY)" className="border border-gray-300 rounded-lg p-3 text-sm focus:border-blue-500 focus:outline-none" />
                  <input type="password" placeholder="CVV" className="border border-gray-300 rounded-lg p-3 text-sm focus:border-blue-500 focus:outline-none" />
                </div>
                <input type="text" placeholder="Card Holder Name" className="w-full border border-gray-300 rounded-lg p-3 text-sm focus:border-blue-500 focus:outline-none" />
                
                <div className="pt-4 space-y-3">
                  <button onClick={() => handlePayment(true)} className="w-full bg-[#3397cc] text-white py-4 rounded-lg font-bold shadow-lg shadow-blue-500/20 hover:opacity-90 transition-opacity">
                    PAY ₹{amount}
                  </button>
                  <button onClick={() => handlePayment(false)} className="w-full bg-red-50 text-red-500 py-3 rounded-lg font-semibold text-sm hover:bg-red-100 transition-colors">
                    Simulate Payment Failure
                  </button>
                </div>
              </div>
            </div>
          )}

          {step === "processing" && (
            <div className="flex flex-col items-center justify-center py-20 space-y-4 animate-fade-in text-center">
              <Loader2 className="h-12 w-12 text-blue-500 animate-spin" />
              <p className="font-semibold text-gray-800">Processing Payment...</p>
              <p className="text-xs text-gray-400">Please do not refresh or close this window.</p>
            </div>
          )}

          {step === "success" && (
            <div className="flex flex-col items-center justify-center py-20 space-y-4 animate-bounce-in text-center">
              <CheckCircle className="h-16 w-16 text-green-500" />
              <p className="text-xl font-bold text-gray-800">Payment Successful!</p>
              <p className="text-sm text-gray-500">Redirecting you back to the app...</p>
            </div>
          )}

          {step === "failure" && (
            <div className="flex flex-col items-center justify-center py-20 space-y-4 animate-scale-in text-center">
              <AlertCircle className="h-16 w-16 text-red-500" />
              <p className="text-xl font-bold text-gray-800">Payment Failed</p>
              <p className="text-sm text-gray-500">Something went wrong with the transaction.</p>
              <button 
                onClick={() => setStep("methods")}
                className="mt-4 px-6 py-2 bg-[#3397cc] text-white rounded-lg font-bold hover:opacity-90 transition-opacity"
              >
                TRY AGAIN
              </button>
            </div>
          )}
        </div>

        {/* Footer */}
        <div className="bg-white border-t border-gray-100 p-4 flex flex-col items-center justify-center space-y-2">
          <div className="flex items-center gap-1.5 opacity-50 grayscale">
            <ShieldCheck className="h-4 w-4" />
            <span className="text-[10px] font-bold uppercase tracking-widest">Secured by Razorpay</span>
          </div>
          <p className="text-[10px] text-gray-300">Trusted by 1Cr+ businesses</p>
        </div>
      </div>
    </div>
  );
};
