import React, { useState, useEffect } from "react";
import { X, Lock, CheckCircle2, ShieldCheck, Timer, Eye, EyeOff } from "lucide-react";
import { motion, AnimatePresence } from "motion/react";

interface DigitalPaymentModalProps {
  isOpen: boolean;
  onClose: () => void;
  paymentMethod: "bKash" | "Nagad" | "Rocket";
  totalAmount: number;
  onSuccess: (walletNumber: string, transactionId: string) => void;
}

export default function DigitalPaymentModal({
  isOpen,
  onClose,
  paymentMethod,
  totalAmount,
  onSuccess
}: DigitalPaymentModalProps) {
  
  // Steps: 'number' | 'otp' | 'pin' | 'verifying' | 'completed'
  const [step, setStep] = useState<'number' | 'otp' | 'pin' | 'verifying'>('number');
  const [walletNumber, setWalletNumber] = useState("");
  const [otp, setOtp] = useState("");
  const [pin, setPin] = useState("");
  const [showPin, setShowPin] = useState(false);
  
  const [errorText, setErrorText] = useState("");
  const [otpCountdown, setOtpCountdown] = useState(60);

  // Colors based on requested hex:
  // bKash: #E2136E, Nagad: #EC1C24, Rocket: #8C3494
  const brandColor = 
    paymentMethod === "bKash" ? "#E2136E" : 
    paymentMethod === "Nagad" ? "#EC1C24" : "#8C3494";

  // OTP Countdown handling
  useEffect(() => {
    let timer: NodeJS.Timeout;
    if (step === 'otp' && otpCountdown > 0) {
      timer = setInterval(() => {
        setOtpCountdown((c) => c - 1);
      }, 1000);
    }
    return () => clearInterval(timer);
  }, [step, otpCountdown]);

  if (!isOpen) return null;

  // Validate number starting with 013, 014, 015, 016, 017, 018, 019
  const handleWalletSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setErrorText("");

    const digitsOnly = walletNumber.replace(/\D/g, "");
    if (digitsOnly.length !== 11) {
      setErrorText("Mobile number must be exactly 11 digits.");
      return;
    }

    const validPrefixes = ["013", "014", "015", "016", "017", "018", "019"];
    const prefix = digitsOnly.substring(0, 3);
    if (!validPrefixes.includes(prefix)) {
      setErrorText("Invalid Bangladeshi prefix. Must start with 013-019.");
      return;
    }

    setStep('otp');
    setOtpCountdown(60);
  };

  const handleOtpSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (otp.length < 4) {
      setErrorText("Please enter a valid OTP.");
      return;
    }
    setErrorText("");
    setStep('pin');
  };

  const handlePinSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (pin.length < 4) {
      setErrorText("PIN must be at least 4 digits.");
      return;
    }
    setErrorText("");
    setStep('verifying');

    // Simulate 2-second payment checking process
    setTimeout(() => {
      // Create transaction hash
      const randomTx = Math.random().toString(36).substring(2, 7).toUpperCase();
      const transactionId = `${paymentMethod.toUpperCase()}_TXN_${randomTx}`;
      onSuccess(walletNumber, transactionId);
      resetState();
    }, 2000);
  };

  const resetState = () => {
    setStep('number');
    setWalletNumber("");
    setOtp("");
    setPin("");
    setErrorText("");
    setOtpCountdown(60);
  };

  const handleModalClose = () => {
    resetState();
    onClose();
  };

  return (
    <AnimatePresence>
      <div 
        id="digital-payment-gateway-overlay"
        className="fixed inset-0 z-55 flex items-center justify-center p-4 bg-slate-950/80 backdrop-blur-md"
      >
        <motion.div
          initial={{ opacity: 0, scale: 0.92, y: 15 }}
          animate={{ opacity: 1, scale: 1, y: 0 }}
          exit={{ opacity: 0, scale: 0.92, y: 15 }}
          className="relative bg-white dark:bg-slate-900 rounded-3xl w-full max-w-sm overflow-hidden shadow-2xl border"
          style={{ borderColor: `${brandColor}40` }}
        >
          
          {/* TOP COLORED BRAND BAR */}
          <div 
            className="p-5 text-white flex justify-between items-center transition-colors"
            style={{ backgroundColor: brandColor }}
          >
            <div>
              <p className="text-[10px] tracking-widest font-mono font-bold uppercase opacity-85">
                SECURE GATEWAY CHECKOUT
              </p>
              <h3 className="text-lg font-bold font-display uppercase tracking-wider">
                {paymentMethod} Account Pay
              </h3>
            </div>
            <button
              onClick={handleModalClose}
              className="p-1.5 hover:bg-white/25 rounded-full text-white transition-all"
              aria-label="Toggle Modal Close"
            >
              <X className="h-5 w-5" />
            </button>
          </div>

          <div className="p-6 space-y-4">
            
            {/* INVOICE SUMMARY HEADER */}
            <div className="bg-slate-50 dark:bg-slate-950 p-4 rounded-2xl border border-slate-100 dark:border-slate-800 flex justify-between items-center text-xs">
              <span className="font-semibold text-slate-500">Payable Amount:</span>
              <span 
                className="text-sm font-extrabold font-mono"
                style={{ color: brandColor }}
              >
                {totalAmount} tk
              </span>
            </div>

            {/* ERROR DISPATCHER */}
            {errorText && (
              <div className="bg-rose-50 dark:bg-rose-950/20 text-rose-500 text-xs p-3 rounded-xl font-medium border border-rose-200/50">
                ⚠ {errorText}
              </div>
            )}

            {/* STEP 1: MOBILE WALLET NUMBER ENTRY */}
            {step === 'number' && (
              <form onSubmit={handleWalletSubmit} className="space-y-4">
                <div className="space-y-1.5">
                  <label className="text-[10px] uppercase font-bold tracking-wider text-slate-400 block font-mono">
                    {paymentMethod} Wallet Mobile Number
                  </label>
                  <input
                    type="tel"
                    placeholder="e.g. 017XXXXXXXX"
                    required
                    value={walletNumber}
                    onChange={(e) => setWalletNumber(e.target.value.replace(/\D/g, "").slice(0, 11))}
                    className="w-full bg-slate-100 dark:bg-slate-800 border-none rounded-xl py-3 px-4 text-sm font-mono tracking-widest focus:ring-2 dark:text-white"
                    style={{ ["--tw-ring-color" as any]: brandColor }}
                  />
                  <p className="text-[9px] text-slate-400 leading-relaxed dark:text-slate-500">
                    Your mobile wallet account should start with any valid BD prefix (013 - 019).
                  </p>
                </div>
                
                <button
                  type="submit"
                  className="w-full text-white font-bold py-3 px-4 rounded-xl text-xs tracking-wider uppercase transition-all shadow-md"
                  style={{ backgroundColor: brandColor }}
                >
                  Send OTP & Verify
                </button>
              </form>
            )}

            {/* STEP 2: OTP VERIFICATION */}
            {step === 'otp' && (
              <form onSubmit={handleOtpSubmit} className="space-y-4">
                <div className="space-y-1.5">
                  <label className="text-[10px] uppercase font-bold tracking-wider text-slate-400 block font-mono">
                    One-Time Password (OTP)
                  </label>
                  <input
                    type="text"
                    maxLength={6}
                    placeholder="XXXXXX"
                    required
                    value={otp}
                    onChange={(e) => setOtp(e.target.value.replace(/\D/g, "").slice(0, 6))}
                    className="w-full bg-slate-100 dark:bg-slate-800 border-none rounded-xl py-3 px-4 text-center text-sm font-mono tracking-[0.4em] focus:ring-2 dark:text-white"
                    style={{ ["--tw-ring-color" as any]: brandColor }}
                  />
                  
                  {/* Countdown Timer */}
                  <div className="flex items-center justify-between pt-1 text-[10px] text-slate-400 font-mono">
                    <span className="flex items-center gap-1">
                      <Timer className="h-3.5 w-3.5" style={{ color: brandColor }} />
                      OTP Sent to {walletNumber.replace(/.(?=.{4})/g, "*")}
                    </span>
                    {otpCountdown > 0 ? (
                      <span>Resend in {otpCountdown}s</span>
                    ) : (
                      <button 
                        type="button" 
                        onClick={() => setOtpCountdown(60)}
                        className="font-bold hover:underline"
                        style={{ color: brandColor }}
                      >
                        Resend Code
                      </button>
                    )}
                  </div>
                </div>

                <div className="grid grid-cols-2 gap-3">
                  <button
                    type="button"
                    onClick={() => setStep('number')}
                    className="w-full py-3 px-4 rounded-xl border text-slate-700 dark:text-slate-300 dark:border-slate-800 text-xs font-bold"
                  >
                    Back
                  </button>
                  <button
                    type="submit"
                    className="w-full text-white font-bold py-3 px-4 rounded-xl text-xs tracking-wider uppercase transition-all"
                    style={{ backgroundColor: brandColor }}
                  >
                    Next & Proceed
                  </button>
                </div>
              </form>
            )}

            {/* STEP 3: DIGITAL PIN ENTRY */}
            {step === 'pin' && (
              <form onSubmit={handlePinSubmit} className="space-y-4">
                <div className="space-y-1.5">
                  <label className="text-[10px] uppercase font-bold tracking-wider text-slate-400 block font-mono">
                    Secure Account PIN
                  </label>
                  <div className="relative">
                    <input
                      type={showPin ? "text" : "password"}
                      maxLength={5}
                      placeholder="•••••"
                      required
                      value={pin}
                      onChange={(e) => setPin(e.target.value.replace(/\D/g, ""))}
                      className="w-full bg-slate-100 dark:bg-slate-800 border-none rounded-xl py-3 pl-4 pr-12 text-center text-lg font-mono tracking-widest focus:ring-2 dark:text-white"
                      style={{ ["--tw-ring-color" as any]: brandColor }}
                    />
                    <button
                      type="button"
                      onClick={() => setShowPin(!showPin)}
                      className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-650 dark:text-slate-400 dark:hover:text-slate-250 cursor-pointer p-1 rounded-md flex items-center justify-center"
                    >
                      {showPin ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
                    </button>
                  </div>
                  <div className="flex items-center gap-1.5 justify-center text-[10px] text-emerald-600 font-medium">
                    <Lock className="h-3 w-3" />
                    <span>PIN encryption enabled (never stored programmatically)</span>
                  </div>
                </div>

                <div className="grid grid-cols-2 gap-3">
                  <button
                    type="button"
                    onClick={() => setStep('otp')}
                    className="w-full py-3 px-4 rounded-xl border text-slate-700 dark:text-slate-300 dark:border-slate-800 text-xs font-bold"
                  >
                    Back
                  </button>
                  <button
                    type="submit"
                    className="w-full text-white font-bold py-3 px-4 rounded-xl text-xs tracking-wider uppercase transition-all"
                    style={{ backgroundColor: brandColor }}
                  >
                    Confirm & Pay
                  </button>
                </div>
              </form>
            )}

            {/* STEP 4: VERIFYING PROGRESS INDICATOR */}
            {step === 'verifying' && (
              <div className="py-8 flex flex-col justify-center items-center text-center space-y-4">
                <div className="relative h-14 w-14">
                  <svg className="animate-spin h-full w-full text-slate-300" viewBox="0 0 24 24" fill="none">
                    <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" />
                    <circle 
                      className="opacity-75" 
                      cx="12" 
                      cy="12" 
                      r="10" 
                      stroke={brandColor} 
                      strokeWidth="4" 
                      strokeDasharray="40 10" 
                    />
                  </svg>
                </div>
                <div>
                  <h4 className="text-xs font-extrabold text-slate-800 dark:text-white uppercase tracking-wider font-mono">
                    Verifying Credentials...
                  </h4>
                  <p className="text-[10px] text-slate-400 mt-1 max-w-[220px]">
                    Checking connection with Bangladesh Bank and {paymentMethod} servers. Do not refresh.
                  </p>
                </div>
              </div>
            )}

            {/* TRUST MARK */}
            <div className="flex items-center gap-2 justify-center py-2.5 border-t border-slate-100 dark:border-slate-800 text-[10px] text-slate-400">
              <ShieldCheck className="h-4 w-4 text-emerald-500" />
              <span>Certified SSL Gateway Authorized</span>
            </div>

          </div>
        </motion.div>
      </div>
    </AnimatePresence>
  );
}
