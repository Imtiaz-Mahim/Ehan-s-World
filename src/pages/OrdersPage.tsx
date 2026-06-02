import React, { useState, useEffect } from "react";
import { useLocation, useNavigate, Link } from "react-router-dom";
import { useApp } from "../context/AppContext";
import { CustomerInfo, Order, CartItem } from "../types";
import DigitalPaymentModal from "../components/DigitalPaymentModal";
import { 
  ClipboardCheck, MapPin, Truck, CreditCard, ShieldCheck, ShoppingCart, 
  Trash2, Sparkles, CheckCircle2, Ticket, FileSpreadsheet, Download, RefreshCw, ArrowRight, X
} from "lucide-react";
import { motion, AnimatePresence } from "motion/react";

export default function OrdersPage() {
  const { cart, placeOrder, orders, products, storeSettings, currentCustomer, updateOrderStatus } = useApp();
  const location = useLocation();
  const navigate = useNavigate();

  // Redirected state from Cart Drawer or Buy Now
  const initiateCheckoutState = (location.state as any)?.initiateCheckout || false;
  const initialZone = (location.state as any)?.selectedZone || "Inside Chattogram";
  const buyNowItem = (location.state as any)?.buyNowItem || null;

  const checkoutItems = buyNowItem ? [buyNowItem] : cart;

  // Check if we are actively checking out or viewing order history
  const [isCheckingOut, setIsCheckingOut] = useState(initiateCheckoutState && (cart.length > 0 || !!buyNowItem));

  // checkout progress steps: 1 | 2 | 3 | 4 | 5
  const [checkoutStep, setCheckoutStep] = useState(1);

  // FORM CONTROLS

  // Step 1: Customer Details
  const [name, setName] = useState("");
  const [phone, setPhone] = useState("");
  const [district, setDistrict] = useState("Chattogram");
  const [area, setArea] = useState("");
  const [address, setAddress] = useState("");
  const [notes, setNotes] = useState("");

  const [phoneError, setPhoneError] = useState("");

  // Step 2: Shipping Destination
  const [shippingZone, setShippingZone] = useState<"University of Chittagong" | "Inside Chattogram" | "Outside Chattogram">(
    initialZone === "University of Chittagong" || initialZone === "Inside Chattogram" || initialZone === "Outside Chattogram"
      ? initialZone
      : "Inside Chattogram"
  );

  // Step 3: Payment selection
  const [paymentMethod, setPaymentMethod] = useState<"Cash on Delivery" | "bKash" | "Nagad" | "Rocket">("Cash on Delivery");

  // Step 3.5: Gateway verification statuses
  const [isGatewayPaid, setIsGatewayPaid] = useState(false);
  const [verifiedWalletNumber, setVerifiedWalletNumber] = useState("");
  const [verifiedTransactionId, setVerifiedTransactionId] = useState("");
  const [isDigitalModalOpen, setIsDigitalModalOpen] = useState(false);

  // Step 5: Success Receipt Order reference
  const [placedOrderReceipt, setPlacedOrderReceipt] = useState<Order | null>(null);

  // Interaction confirmation states
  const [orderToCancel, setOrderToCancel] = useState<Order | null>(null);

  // Dynamic calculations
  const subtotal = checkoutItems.reduce((sum, item) => sum + item.product.discountPrice * item.quantity, 0);
  const shippingCost = shippingZone === "University of Chittagong"
    ? (storeSettings?.deliveryFeeCU !== undefined ? storeSettings.deliveryFeeCU : 0)
    : shippingZone === "Inside Chattogram"
    ? (storeSettings?.deliveryFeeInside !== undefined ? storeSettings.deliveryFeeInside : 60)
    : (storeSettings?.deliveryFeeOutside !== undefined ? storeSettings.deliveryFeeOutside : 120);
  const totalPayable = subtotal + shippingCost;

  // Track if page was loaded without cart items but checkout requested
  useEffect(() => {
    if (checkoutItems.length === 0 && isCheckingOut && checkoutStep < 5) {
      setIsCheckingOut(false);
    }
  }, [cart, isCheckingOut, buyNowItem]);

  // Checkout Autosave: Load drafts on mount
  useEffect(() => {
    const saved = localStorage.getItem("ehans_checkout_draft");
    if (saved) {
      try {
        const draft = JSON.parse(saved);
        if (draft.name) setName(draft.name);
        if (draft.phone) setPhone(draft.phone);
        if (draft.district) setDistrict(draft.district);
        if (draft.area) setArea(draft.area);
        if (draft.address) setAddress(draft.address);
        if (draft.notes) setNotes(draft.notes);
        if (draft.shippingZone) setShippingZone(draft.shippingZone);
        if (draft.paymentMethod) setPaymentMethod(draft.paymentMethod);
      } catch (err) {
        console.error("Failed to parse checkout autosave draft", err);
      }
    }
  }, []);

  // Pre-populate with logged in customer details
  useEffect(() => {
    if (currentCustomer) {
      setName(prev => prev || currentCustomer.name || "");
      setPhone(prev => prev || currentCustomer.phone || "");
    }
  }, [currentCustomer]);

  // Checkout Autosave: Write to storage on changes
  useEffect(() => {
    // Only save if we are filled in some data representation
    if (name || phone || area || address || notes) {
      const draft = { name, phone, district, area, address, notes, shippingZone, paymentMethod };
      localStorage.setItem("ehans_checkout_draft", JSON.stringify(draft));
    }
  }, [name, phone, district, area, address, notes, shippingZone, paymentMethod]);

  // Auto-detect & set shipping zone based on 'Customer Information Details' input (eg district, area, address)
  useEffect(() => {
    if (district !== "Chattogram") {
      setShippingZone("Outside Chattogram");
    } else {
      const cuKeywords = [
        "university of chittagong", 
        "chittagong university", 
        "cu campus", 
        "cu", 
        "shuttle", 
        "jhupri", 
        "ladies jhupri", 
        "zaman", 
        "chobi", 
        "চবি", 
        "চট্টগ্রাম বিশ্ববিদ্যালয়", 
        "চট্টগ্রাম ইউ",
        "শাটল", 
        "ঝুপরি", 
        "ঝুপড়ি", 
        "হল", 
        "hall"
      ];
      const textToSearch = `${area} ${address}`.toLowerCase();
      const matchesCU = cuKeywords.some(keyword => {
        if (keyword === "cu" || keyword === "চবি") {
          return new RegExp(`\\b${keyword}\\b`, 'i').test(textToSearch);
        }
        return textToSearch.includes(keyword);
      });
      
      if (matchesCU) {
        setShippingZone("University of Chittagong");
      } else {
        setShippingZone("Inside Chattogram");
      }
    }
  }, [district, area, address]);

  // Handle step validations
  const validatePhoneNum = (num: string) => {
    const digits = num.replace(/\D/g, "");
    if (digits.length !== 11) {
      return "Phone number must be exactly 11 digits.";
    }
    const prefixes = ["013", "014", "015", "016", "017", "018", "019"];
    const pre = digits.substring(0, 3);
    if (!prefixes.includes(pre)) {
      return "Must start with a valid prefix: 013, 014, 015, 016, 017, 018, 019.";
    }
    return "";
  };

  const handleStep1Submit = (e: React.FormEvent) => {
    e.preventDefault();
    setPhoneError("");

    const error = validatePhoneNum(phone);
    if (error) {
      setPhoneError(error);
      return;
    }

    setCheckoutStep(3);
  };

  const handleStep2Submit = (e: React.FormEvent) => {
    e.preventDefault();
    setCheckoutStep(3);
  };

  const handleStep3Submit = (e: React.FormEvent) => {
    e.preventDefault();
    if (paymentMethod !== "Cash on Delivery" && !isGatewayPaid) {
      setIsDigitalModalOpen(true);
      return;
    }
    setCheckoutStep(4);
  };

  const handleGatewaySuccess = (walletNo: string, txnId: string) => {
    setVerifiedWalletNumber(walletNo);
    setVerifiedTransactionId(txnId);
    setIsGatewayPaid(true);
    setIsDigitalModalOpen(false);
    // Proceed to Review step
    setCheckoutStep(4);
  };

  const executePlaceOrder = () => {
    const customerInfo: CustomerInfo = {
      name,
      phone,
      district,
      area,
      address,
      notes
    };

    const newOrder = placeOrder(
      customerInfo,
      shippingZone,
      paymentMethod,
      verifiedWalletNumber,
      verifiedTransactionId,
      buyNowItem ? [buyNowItem] : undefined
    );

    localStorage.removeItem("ehans_checkout_draft");
    setPlacedOrderReceipt(newOrder);
    setCheckoutStep(5);
  };

  // Reset standard values is important
  const handleResetCheckout = () => {
    setIsCheckingOut(false);
    setCheckoutStep(1);
    setName("");
    setPhone("");
    setArea("");
    setAddress("");
    setNotes("");
    setIsGatewayPaid(false);
    setVerifiedWalletNumber("");
    setVerifiedTransactionId("");
  };

  const categories = ["Inside Chattogram", "Outside Chattogram"];

  return (
    <div id="orders-checkout-root" className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10 space-y-8">
      
      {/* ----------------- PART A: ACTIVE MULTI-STEP CHECKOUT ----------------- */}
      {isCheckingOut ? (
        <div className="max-w-4xl mx-auto space-y-8 animate-fade-in">
          
          {/* STEP CONTROLLER BULLETS HEADER */}
          <div className="flex justify-between items-center bg-slate-900 border border-slate-800 p-6 rounded-3xl text-white dark:bg-[#070b13]">
            <div className="space-y-1">
              <span className="text-[10px] tracking-widest font-mono font-bold text-[#E2136E] uppercase">
                Step {checkoutStep === 1 ? 1 : checkoutStep === 3 ? 2 : checkoutStep === 4 ? 3 : 4} of 4
              </span>
              <h1 className="text-sm sm:text-lg font-extrabold font-display uppercase tracking-wider">
                Ehan's Secure multi-step Checkout
              </h1>
            </div>

            {/* Stepper indicators */}
            <div className="flex gap-1.5 sm:gap-2">
              {[1, 3, 4, 5].map((st, idx) => (
                <div
                  key={st}
                  className={`h-2.5 w-2.5 sm:h-3 sm:w-3 rounded-full transition-all duration-300 ${
                    st <= checkoutStep ? "bg-[#E2136E]" : "bg-slate-700"
                  }`}
                  title={`Step ${idx + 1}`}
                />
              ))}
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
            
            {/* LARGE SPECIFICATION PANEL (2 cols) */}
            <div className="md:col-span-2 bg-white dark:bg-slate-900 border border-slate-150 dark:border-slate-850 p-6 sm:p-8 rounded-3xl shadow-sm text-xs space-y-6">
              
              {!currentCustomer ? (
                <div className="text-center py-12 px-4 space-y-6 max-w-sm mx-auto">
                  <div className="mx-auto w-16 h-16 rounded-full bg-[#E2136E]/10 flex items-center justify-center text-[#E2136E] border border-[#E2136E]/20">
                    <ShieldCheck className="h-8 w-8 animate-pulse" />
                  </div>
                  <div className="space-y-2">
                    <h3 className="text-sm sm:text-base font-extrabold font-display uppercase tracking-wider text-slate-900 dark:text-white">
                      Login Required
                    </h3>
                    <p className="text-slate-500 dark:text-slate-400 text-[11px] leading-relaxed">
                      To place secure orders in Ehan's World, you must have an active customer account and be logged inside your profile. Guest orders are deactivated.
                    </p>
                  </div>
                  <div className="pt-2 flex flex-col gap-2.5">
                    <button
                      type="button"
                      onClick={() => navigate("/login", { state: { from: { pathname: "/orders" } } })}
                      className="w-full bg-slate-950 dark:bg-gradient-to-r dark:from-[#E2136E] dark:to-[#8C3494] text-white font-extrabold py-3 px-4 rounded-xl text-xs uppercase tracking-wider transition shadow cursor-pointer text-center"
                    >
                      Log In to Secure Account &rarr;
                    </button>
                    <button
                      type="button"
                      onClick={() => navigate("/login", { state: { from: { pathname: "/orders" }, isSignUp: true } })}
                      className="w-full bg-transparent border border-slate-200 dark:border-slate-800 hover:bg-slate-50 dark:hover:bg-slate-850 text-slate-800 dark:text-white font-extrabold py-3 px-4 rounded-xl text-xs uppercase tracking-wider transition cursor-pointer text-center"
                    >
                      Register New Account
                    </button>
                  </div>
                </div>
              ) : (
                <>
                  {/* STEP 1: CUSTOMER INFORMATION FORM */}
                  {checkoutStep === 1 && (
                <form onSubmit={handleStep1Submit} className="space-y-4">
                  <h3 className="text-xs sm:text-sm font-extrabold font-display uppercase tracking-wider dark:text-white border-b pb-2 flex items-center gap-2">
                    <ClipboardCheck className="h-4 w-4 text-[#E2136E]" />
                    Customer Information Details
                  </h3>

                  {phoneError && (
                    <div className="bg-rose-50 dark:bg-rose-950/20 text-rose-505 text-rose-500 p-3 rounded-xl border border-rose-200/50 font-medium">
                      ⚠ {phoneError}
                    </div>
                  )}

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    <div className="space-y-1">
                      <label className="text-[10px] uppercase font-bold text-slate-400 font-mono">Full Name</label>
                      <input
                        type="text"
                        required
                        placeholder="e.g. Tanvir Karim"
                        value={name}
                        onChange={(e) => setName(e.target.value)}
                        className="w-full bg-slate-50 dark:bg-slate-950 border py-2.5 px-3 rounded-lg text-slate-900 dark:text-white"
                      />
                    </div>

                    <div className="space-y-1">
                      <label className="text-[10px] uppercase font-bold text-slate-400 font-mono">Phone (Bangladeshi starts 013-019)</label>
                      <input
                        type="tel"
                        required
                        placeholder="e.g. 018XXXXXXXX"
                        value={phone}
                        onChange={(e) => setPhone(e.target.value.replace(/\D/g, "").slice(0, 11))}
                        className="w-full bg-slate-50 dark:bg-slate-950 border py-2.5 px-3 rounded-lg font-mono text-slate-900 dark:text-white text-xs tracking-wider"
                      />
                    </div>

                    <div className="space-y-1">
                      <label className="text-[10px] uppercase font-bold text-slate-400 font-mono">District Name</label>
                      <select
                        value={district}
                        onChange={(e) => setDistrict(e.target.value)}
                        className="w-full bg-slate-50 dark:bg-slate-950 border py-2.5 px-3 rounded-lg text-slate-900 dark:text-white"
                      >
                        <option value="Chattogram">Chattogram</option>
                        <option value="Dhaka">Dhaka</option>
                        <option value="Sylhet">Sylhet</option>
                        <option value="Rajshahi">Rajshahi</option>
                        <option value="Khulna">Khulna</option>
                        <option value="Barishal">Barishal</option>
                        <option value="Rangpur">Rangpur</option>
                        <option value="Mymensingh">Mymensingh</option>
                      </select>
                    </div>

                    <div className="space-y-1">
                      <label className="text-[10px] uppercase font-bold text-slate-400 font-mono">Area / Thana name</label>
                      <input
                        type="text"
                        required
                        placeholder="e.g. GEC Circle / Panchlaish"
                        value={area}
                        onChange={(e) => setArea(e.target.value)}
                        className="w-full bg-slate-50 dark:bg-slate-950 border py-2.5 px-3 rounded-lg text-slate-900 dark:text-white"
                      />
                    </div>

                    <div className="space-y-1 sm:col-span-2">
                      <label className="text-[10px] uppercase font-bold text-slate-400 font-mono">Full Street Address details</label>
                      <input
                        type="text"
                        required
                        placeholder="e.g. House 45, Road 2, Nasirabad R/A"
                        value={address}
                        onChange={(e) => setAddress(e.target.value)}
                        className="w-full bg-slate-50 dark:bg-slate-950 border py-2.5 px-3 rounded-lg text-slate-900 dark:text-white"
                      />
                    </div>

                    <div className="space-y-1 sm:col-span-2">
                      <label className="text-[10px] uppercase font-bold text-slate-400 font-mono">Order delivery notes (Optional)</label>
                      <textarea
                        rows={2}
                        placeholder="e.g. Call before delivery, deliver in raw cardboard packaging..."
                        value={notes}
                        onChange={(e) => setNotes(e.target.value)}
                        className="w-full bg-slate-50 dark:bg-slate-950 border py-2.5 px-3 rounded-lg text-slate-900 dark:text-white leading-relaxed"
                      />
                    </div>
                  </div>

                  {/* AUTO DETECTED SHIPPING COST INDICATOR */}
                  <div className="bg-slate-50 dark:bg-slate-950 p-4 rounded-2xl border border-slate-150 dark:border-slate-850 flex items-center justify-between gap-4 mt-4 transition-all duration-300">
                    <div className="flex gap-3 items-center">
                      <div className="p-2 bg-gradient-to-br from-[#E2136E]/10 to-[#8C3494]/10 text-[#E2136E] rounded-xl border border-[#E2136E]/20">
                        <Truck className="h-5 w-5" />
                      </div>
                      <div>
                        <p className="text-[10px] font-mono font-bold uppercase text-slate-400 tracking-wider">Detected Logistics Zone</p>
                        <h4 className="text-xs font-extrabold text-slate-800 dark:text-white mt-0.5">
                          {shippingZone === "University of Chittagong" 
                            ? "University of Chittagong Campus" 
                            : shippingZone === "Inside Chattogram" 
                            ? "Inside Chattogram Region" 
                            : "Outside Chattogram (National BD Shipping)"}
                        </h4>
                        <p className="text-[10px] text-slate-400 mt-0.5">
                          Detected from your input district & area details.
                        </p>
                      </div>
                    </div>
                    <div className="text-right">
                      <span className="text-[10px] font-mono font-bold uppercase text-slate-400 block">Delivery Charge</span>
                      <span className="text-sm font-extrabold text-[#E2136E] font-mono block mt-0.5">
                        {shippingCost === 0 ? "FREE" : `${shippingCost} tk`}
                      </span>
                    </div>
                  </div>

                  <button
                    type="submit"
                    className="w-full bg-slate-950 dark:bg-gradient-to-r dark:from-[#E2136E] dark:to-[#8C3494] text-white dark:text-white font-extrabold py-3.5 px-4 rounded-xl text-xs uppercase tracking-wider transition shadow cursor-pointer animate-pulse-once"
                  >
                    Proceed to Payment Selection &rarr;
                  </button>
                </form>
              )}

              {/* STEP 3: PAYMENT METHOD LIST */}
              {checkoutStep === 3 && (
                <form onSubmit={handleStep3Submit} className="space-y-6">
                  <h3 className="text-xs sm:text-sm font-extrabold font-display uppercase tracking-wider dark:text-white border-b pb-2 flex items-center gap-2">
                    <CreditCard className="h-4 w-4 text-[#E2136E]" />
                    Secure Gateway Selection
                  </h3>

                  {/* Payment Methods Check boxes */}
                  <div className="space-y-3">
                    
                    {/* Cash on Delivery */}
                    <div
                      onClick={() => {
                        setPaymentMethod("Cash on Delivery");
                        setIsGatewayPaid(false);
                      }}
                      className={`p-4 rounded-2xl border text-left flex items-start gap-4 cursor-pointer transition-all ${
                        paymentMethod === "Cash on Delivery"
                          ? "border-slate-950 bg-slate-50 dark:border-[#E2136E] dark:bg-[#E2136E]/5"
                          : "border-slate-150 dark:border-slate-800"
                      }`}
                    >
                      <input
                        type="radio"
                        checked={paymentMethod === "Cash on Delivery"}
                        onChange={() => {
                          setPaymentMethod("Cash on Delivery");
                          setIsGatewayPaid(false);
                        }}
                        className="mt-1 accent-[#E2136E]"
                      />
                      <div>
                        <span className="font-bold text-slate-900 dark:text-white text-xs block">Cash on Delivery (COD)</span>
                        <p className="text-[11px] text-slate-550 dark:text-slate-405 leading-relaxed">
                          Zero pre-payment bounds. Open and verify item authenticity with the courier agent on-hand before releasing cash.
                        </p>
                      </div>
                    </div>

                    {/* bKash */}
                    <div
                      onClick={() => setPaymentMethod("bKash")}
                      className={`p-4 rounded-2xl border text-left flex items-start gap-4 cursor-pointer transition-all ${
                        paymentMethod === "bKash"
                          ? "border-[#E2136E] bg-[#E2136E]/5"
                          : "border-slate-150 dark:border-slate-800"
                      }`}
                    >
                      <input
                        type="radio"
                        checked={paymentMethod === "bKash"}
                        onChange={() => setPaymentMethod("bKash")}
                        className="mt-1 accent-[#E2136E]"
                      />
                      <div className="flex-1">
                        <div className="flex justify-between items-center">
                          <span className="font-bold text-slate-900 dark:text-white text-xs block">bKash Secure Mobile Wallet</span>
                          <span className="text-[9px] font-bold font-mono text-[#E2136E] bg-[#E2136E]/10 rounded px-1.5 py-0.5">INSTANT</span>
                        </div>
                        <p className="text-[11px] text-slate-550 dark:text-slate-400 mt-1">
                          Authorize instantly using bKash un-locks. OTP dynamic verification with 5-digit encrypted security PIN interface.
                        </p>
                        
                        {isGatewayPaid && paymentMethod === "bKash" && (
                          <div className="text-emerald-500 font-bold font-mono text-[10px] mt-1 bg-emerald-50 dark:bg-emerald-950/20 p-2 rounded border">
                            ✓ Verified! Wallet: {verifiedWalletNumber} • Txn ID: {verifiedTransactionId}
                          </div>
                        )}
                      </div>
                    </div>

                    {/* Nagad */}
                    <div
                      onClick={() => setPaymentMethod("Nagad")}
                      className={`p-4 rounded-2xl border text-left flex items-start gap-4 cursor-pointer transition-all ${
                        paymentMethod === "Nagad"
                          ? "border-[#EC1C24] bg-[#EC1C24]/5"
                          : "border-slate-150 dark:border-slate-800"
                      }`}
                    >
                      <input
                        type="radio"
                        checked={paymentMethod === "Nagad"}
                        onChange={() => setPaymentMethod("Nagad")}
                        className="mt-1 accent-[#EC1C24]"
                      />
                      <div className="flex-1">
                        <div className="flex justify-between items-center">
                          <span className="font-bold text-slate-900 dark:text-white text-xs block">Nagad Account Check</span>
                          <span className="text-[9px] font-bold font-mono text-[#EC1C24] bg-[#EC1C24]/10 rounded px-1.5 py-0.5">SECURE</span>
                        </div>
                        <p className="text-[11px] text-slate-550 dark:text-slate-400 mt-1">
                          Seamless checkout using Nagad Bank. Complete phone validation, OTP secure locks, and transaction hash calculation.
                        </p>

                        {isGatewayPaid && paymentMethod === "Nagad" && (
                          <div className="text-emerald-500 font-bold font-mono text-[10px] mt-1 bg-emerald-50 dark:bg-emerald-950/20 p-2 rounded border">
                            ✓ Verified! Wallet: {verifiedWalletNumber} • Txn ID: {verifiedTransactionId}
                          </div>
                        )}
                      </div>
                    </div>

                    {/* Rocket */}
                    <div
                      onClick={() => setPaymentMethod("Rocket")}
                      className={`p-4 rounded-2xl border text-left flex items-start gap-4 cursor-pointer transition-all ${
                        paymentMethod === "Rocket"
                          ? "border-[#8C3494] bg-[#8C3494]/5"
                          : "border-slate-150 dark:border-slate-800"
                      }`}
                    >
                      <input
                        type="radio"
                        checked={paymentMethod === "Rocket"}
                        onChange={() => setPaymentMethod("Rocket")}
                        className="mt-1 accent-[#8C3494]"
                      />
                      <div className="flex-1">
                        <div className="flex justify-between items-center">
                          <span className="font-bold text-slate-900 dark:text-white text-xs block">Rocket Mobile Banking</span>
                          <span className="text-[9px] font-bold font-mono text-[#8C3494] bg-[#8C3494]/10 rounded px-1.5 py-0.5">SSL CHECK</span>
                        </div>
                        <p className="text-[11px] text-slate-555 dark:text-slate-400 mt-1">
                          Authorize Rocket wallet directly. Complies with 256-bit encryption checks.
                        </p>

                        {isGatewayPaid && paymentMethod === "Rocket" && (
                          <div className="text-emerald-500 font-bold font-mono text-[10px] mt-1 bg-emerald-50 dark:bg-emerald-950/20 p-2 rounded border">
                            ✓ Verified! Wallet: {verifiedWalletNumber} • Txn ID: {verifiedTransactionId}
                          </div>
                        )}
                      </div>
                    </div>

                  </div>

                  <div className="grid grid-cols-2 gap-3">
                    <button
                      type="button"
                      onClick={() => setCheckoutStep(1)}
                      className="w-full py-3.5 px-4 rounded-xl border text-slate-700 dark:text-slate-303 dark:border-slate-850 text-xs font-bold"
                    >
                      Back
                    </button>
                    
                    {/* Dynamic checkout/pay button */}
                    <button
                      type="submit"
                      className="w-full bg-slate-950 dark:bg-gradient-to-r dark:from-[#E2136E] dark:to-[#8C3494] text-white dark:text-white font-extrabold py-3.5 px-4 rounded-xl text-xs uppercase tracking-wider transition shadow cursor-pointer"
                    >
                      {paymentMethod === "Cash on Delivery" ? "Proceed to review" : isGatewayPaid ? "Check details" : "Trigger secure wallet pay"}
                    </button>
                  </div>
                </form>
              )}

              {/* STEP 4: ORDER REVIEW PRIOR TO CONFIRMATION */}
              {checkoutStep === 4 && (
                <div className="space-y-6">
                  <h3 className="text-xs sm:text-sm font-extrabold font-display uppercase tracking-wider dark:text-white border-b pb-2 flex items-center gap-2">
                    <ShieldCheck className="h-4.5 w-4.5 text-[#E2136E]" />
                    Review Your Luxury Order Invoice
                  </h3>

                  <div className="space-y-4">
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 text-xs font-sans">
                      {/* Customer info receipt */}
                      <div className="border p-4 rounded-2xl bg-slate-50 dark:bg-slate-950 space-y-1">
                        <h4 className="text-[10px] font-bold text-slate-400 tracking-wider font-mono">CUSTOMER INFO</h4>
                        <p className="font-extrabold dark:text-white">{name}</p>
                        <p className="text-slate-505 dark:text-slate-400">{phone}</p>
                        <p className="text-slate-505 dark:text-slate-400">{address}, {area}, {district}</p>
                      </div>

                      {/* Shipping logistics receipt */}
                      <div className="border p-4 rounded-2xl bg-slate-50 dark:bg-slate-950 space-y-1.5 flex flex-col justify-between">
                        <div>
                          <h4 className="text-[10px] font-bold text-slate-400 tracking-wider font-mono">DELIVERY / ZONE</h4>
                          <p className="font-extrabold dark:text-white">{shippingZone}</p>
                        </div>
                        <div className="flex justify-between items-baseline text-[10px] font-mono border-t pt-1 border-slate-201 text-slate-450">
                          <span>SHIPPING COST:</span>
                          <span className="font-bold text-slate-900 dark:text-slate-200">+{shippingCost} tk</span>
                        </div>
                      </div>

                      {/* Payment gateway receipt */}
                      <div className="border p-4 rounded-2xl bg-slate-50 dark:bg-slate-950 space-y-1 sm:col-span-2">
                        <h4 className="text-[10px] font-bold text-slate-400 tracking-wider font-mono">SECURE WALLET / METHOD</h4>
                        <div className="flex justify-between items-center text-xs">
                          <span className="font-extrabold text-slate-800 dark:text-white">{paymentMethod}</span>
                          {paymentMethod !== "Cash on Delivery" && (
                            <span className="bg-emerald-55 text-emerald-600 bg-emerald-500/10 font-bold font-mono px-2 py-0.5 rounded text-[10px]">VERIFIED</span>
                          )}
                        </div>
                        {paymentMethod !== "Cash on Delivery" && (
                          <p className="font-mono text-[10px] text-slate-400 dark:text-slate-500 pt-1 border-t mt-1 border-dashed">
                            Ref: {verifiedTransactionId} (Mobile: {verifiedWalletNumber})
                          </p>
                        )}
                        {paymentMethod === "Cash on Delivery" && (
                          <p className="text-[10px] text-slate-450 dark:text-slate-500 pt-1 border-t mt-1 border-dashed">
                            Inspect physical package inside Chattogram / Rest of BD. Ensure code matches catalog.
                          </p>
                        )}
                      </div>
                    </div>

                    <div className="bg-[#E2136E]/5 dark:bg-[#E2136E]/5 border border-[#E2136E]/20 p-4 rounded-2xl text-[11px] leading-relaxed dark:text-slate-300 flex items-start gap-2">
                      <Sparkles className="h-4.5 w-4.5 text-[#E2136E] shrink-0 mt-0.5" />
                      <div>
                        By clicking "Place Secure Order", we queue your package inside the Chattogram logistics terminal. Your uncheck CoD guarantees unhindered returns. No credit risk, 100% authentic promise.
                      </div>
                    </div>
                  </div>

                  <div className="grid grid-cols-2 gap-3">
                    <button
                      type="button"
                      onClick={() => setCheckoutStep(3)}
                      className="w-full py-3.5 px-4 rounded-xl border text-slate-700 dark:text-slate-303 dark:border-slate-850 text-xs font-bold"
                    >
                      Back
                    </button>
                    <button
                      onClick={executePlaceOrder}
                      className="w-full bg-[#E2136E] hover:opacity-90 text-white font-extrabold py-3.5 px-4 rounded-xl text-xs uppercase tracking-wider transition shadow-lg active:scale-95 cursor-pointer"
                    >
                      Place Secure Order
                    </button>
                  </div>
                </div>
              )}
                </>
              )}

              {/* STEP 5: SUCCESS & RECEIPT INVOICE SCREEN */}
              {checkoutStep === 5 && placedOrderReceipt && (
                <div className="space-y-6 text-center py-6 animate-scale-in">
                  
                  <div className="h-16 w-16 bg-emerald-50 dark:bg-emerald-950/30 text-emerald-500 rounded-full flex items-center justify-center mx-auto border border-dashed border-emerald-400">
                    <CheckCircle2 className="h-10 w-10" />
                  </div>

                  <div className="space-y-2">
                    <span className="text-[10px] tracking-[0.25em] font-mono font-bold text-emerald-600 block">
                      TRANSACTION VERIFIED
                    </span>
                    <h2 className="text-xl sm:text-2xl font-extrabold font-display uppercase tracking-wide text-slate-900 dark:text-white leading-tight">
                      YOUR ORDER HAS BEEN PLACED!
                    </h2>
                    <p className="text-xs text-slate-450 dark:text-slate-400 max-w-sm mx-auto">
                      Thank you for choosing EHAN'S WORLD. Your receipt and invoice has been generated below.
                    </p>
                  </div>

                  {/* HIGH END RECEIPT FRAME */}
                  <div className="border border-slate-200/80 dark:border-slate-800 p-6 rounded-2xl bg-slate-50 dark:bg-slate-955 text-left text-xs font-sans space-y-4 shadow">
                    
                    <div className="flex justify-between items-center pb-2.5 border-b border-dashed">
                      <div>
                        <h4 className="font-extrabold text-[#0c101b] dark:text-white font-display text-sm">INVOICE RECEIPT</h4>
                        <span className="text-[10px] text-slate-450 dark:text-slate-500 font-mono mt-0.5 block">{placedOrderReceipt.date}</span>
                      </div>
                      <div className="text-right">
                        <span className="font-mono text-xs font-bold bg-[#E2136E] text-white px-2 py-0.5 rounded block">
                          {placedOrderReceipt.id}
                        </span>
                        <span className="text-[9px] text-slate-450 tracking-wider">Awaiting Dispatch</span>
                      </div>
                    </div>

                    {/* Customer */}
                    <div className="text-[11px] leading-relaxed text-slate-600 dark:text-slate-300">
                      <p className="font-bold text-slate-800 dark:text-slate-150">Shipped To:</p>
                      <p>{placedOrderReceipt.customerInfo.name} ({placedOrderReceipt.customerInfo.phone})</p>
                      <p>{placedOrderReceipt.customerInfo.address}, {placedOrderReceipt.customerInfo.area}, {placedOrderReceipt.customerInfo.district}</p>
                    </div>

                    {/* Ledger summary */}
                    <div className="space-y-1 pt-2 border-t text-[11px]">
                      <h5 className="font-bold text-slate-800 dark:text-slate-150 uppercase tracking-widest text-[9px] font-mono mb-1.5">Purchased Collections</h5>
                      {placedOrderReceipt.items.map((it) => (
                        <div key={it.product.id} className="flex justify-between text-slate-500 dark:text-slate-400">
                          <span className="truncate max-w-[200px]">{it.product.title} (x{it.quantity})</span>
                          <span className="font-mono">{it.product.discountPrice * it.quantity} tk</span>
                        </div>
                      ))}
                      
                      <div className="flex justify-between text-slate-500 dark:text-slate-400 pt-1">
                        <span>Courier Fee ({placedOrderReceipt.shippingMethod.zone})</span>
                        <span className="font-mono">+{placedOrderReceipt.deliveryCharge} tk</span>
                      </div>

                      <div className="flex justify-between text-slate-900 dark:text-white font-extrabold border-t pt-2 mt-2 leading-none">
                        <span>TOTAL PAYABLE</span>
                        <span className="text-[#E2136E] font-mono text-xs">{placedOrderReceipt.totalPayable} tk</span>
                      </div>
                    </div>

                    {/* Ref details */}
                    <div className="pt-2 border-t border-dashed text-[10px] text-slate-450 dark:text-slate-400 font-mono">
                      <p>Gateway verification receipt: {placedOrderReceipt.paymentDetails?.transactionId}</p>
                      <p className="text-[9px] text-slate-400 mt-1 dark:text-slate-500">Live Logistics delivery schedule estimation: {placedOrderReceipt.estimatedArrival}</p>
                    </div>

                  </div>

                  {/* Actions buttons */}
                  <div className="flex gap-3 justify-center">
                    <button
                      onClick={handleResetCheckout}
                      className="bg-[#E2136E] text-white font-bold text-xs py-2.5 px-6 rounded-xl shadow select-none hover:opacity-90 transition-all cursor-pointer"
                    >
                      Track History & orders
                    </button>
                    <Link
                      to="/category/all"
                      className="bg-slate-100 hover:bg-slate-200 border text-slate-700 dark:bg-slate-900 dark:border-slate-800 dark:text-white font-bold text-xs py-2.5 px-6 rounded-xl block shadow select-none"
                    >
                      Return to Showcase
                    </Link>
                  </div>
                </div>
              )}

            </div>

            {/* PRODUCT BASKET SIDE SUMMARY (1 col) */}
            {checkoutStep < 5 && (
              <div className="bg-slate-50 dark:bg-slate-900 border border-slate-200 dark:border-slate-800 p-6 rounded-3xl h-fit space-y-4">
                <h3 className="text-xs sm:text-sm font-extrabold font-display uppercase tracking-wider dark:text-white flex items-center gap-1.5 pb-2 border-b">
                  <ShoppingCart className="h-4 w-4 text-[#E2136E]" />
                  Your Shopping Bag
                </h3>

                <div className="divide-y divide-slate-150 dark:divide-slate-850 overflow-y-auto max-h-56 pr-1 space-y-2.5">
                  {checkoutItems.map((item) => (
                    <div key={item.product.id} className="flex gap-3 items-center pt-2.5 first:pt-0">
                      <img
                        src={item.product.images[0]}
                        alt=""
                        className="h-10 w-10 object-cover rounded bg-slate-150 shrink-0"
                        referrerPolicy="no-referrer"
                      />
                      <div className="flex-1 min-w-0">
                        <h4 className="font-bold text-slate-800 dark:text-slate-100 truncate text-[11px] font-display">
                          {item.product.title}
                        </h4>
                        <span className="text-[10px] text-slate-450 block font-mono">
                          {item.product.discountPrice} tk x {item.quantity}
                        </span>
                      </div>
                      <span className="text-[11px] font-bold text-slate-900 dark:text-white font-mono">
                        {item.product.discountPrice * item.quantity} tk
                      </span>
                    </div>
                  ))}
                </div>

                {/* Math values */}
                <div className="space-y-2 text-[11px] pt-3 border-t font-sans">
                  <div className="flex justify-between text-slate-500">
                    <span>Bag Subtotal</span>
                    <span className="font-mono font-bold dark:text-slate-300">{subtotal} tk</span>
                  </div>
                  <div className="flex justify-between text-slate-500">
                    <span>Shipping delivery ({shippingZone === "University of Chittagong" ? "CU Campus" : shippingZone === "Inside Chattogram" ? "Inside CTG" : "Outside CTG"})</span>
                    <span className="font-mono font-bold dark:text-slate-300">+{shippingCost} tk</span>
                  </div>
                  <div className="flex justify-between text-slate-900 dark:text-white font-extrabold pt-2 border-t border-dashed">
                    <span>Total Payable</span>
                    <span className="font-mono text-[#E2136E]">{totalPayable} tk</span>
                  </div>
                </div>

                <div className="bg-slate-100/40 dark:bg-slate-950 p-2.5 rounded-xl border border-dashed text-[10px] text-slate-400 dark:text-slate-500 font-mono text-center">
                  Secure checkout processed inside Bangladesh • Ehan Guarantee Enabled
                </div>
              </div>
            )}

          </div>

        </div>
      ) : (
        /* ----------------- PART B: PASSIVE HISTORIC LIST TRACKING ----------------- */
        <div className="space-y-8 animate-fade-in">
          
          <div className="flex flex-col items-center text-center space-y-2 mb-10">
            <span className="text-xs font-mono font-bold tracking-widest text-[#E2136E] uppercase">
              Member Invoices ledger
            </span>
            <h2 className="text-2xl sm:text-3xl font-extrabold text-slate-900 dark:text-white font-display uppercase tracking-wide">
              MY ORDER HISTORY & STATUS
            </h2>
            <div className="h-1 w-12 bg-gradient-to-r from-[#E2136E] to-[#8C3494] rounded" />
          </div>

          {orders.length > 0 ? (
            <div className="space-y-6 max-w-4xl mx-auto">
              {orders.map((ord) => (
                <div
                  key={ord.id}
                  className="bg-white dark:bg-slate-900 border border-slate-150 dark:border-slate-850 p-6 rounded-2xl shadow-sm space-y-4"
                >
                  <div className="flex flex-col sm:flex-row justify-between sm:items-center border-b border-slate-100 dark:border-slate-850 pb-3 gap-3">
                    <div className="space-y-1">
                      <div className="flex items-center gap-2 flex-wrap">
                        <span className="font-mono text-xs sm:text-sm font-extrabold dark:text-white">{ord.id}</span>
                        <span className="text-[10px] text-slate-400 font-mono">{ord.date} Placed</span>
                        <span className="text-[9px] font-bold font-mono bg-[#E2136E] text-white px-2 rounded">
                          {ord.paymentMethod}
                        </span>
                      </div>
                      <p className="text-xs text-slate-450 dark:text-slate-400">
                        Arrival estimate bracket: <span className="text-[#E2136E] font-mono font-bold">{ord.estimatedArrival}</span>
                      </p>
                    </div>

                    <div className="flex items-center gap-3 self-start sm:self-auto">
                      <span className="text-[10px] font-bold text-slate-400 font-mono uppercase">LIVELOCK:</span>
                      <span className={`text-[10px] font-mono font-bold uppercase py-1 px-3 rounded-full ${
                        ord.status === "Processing" ? "bg-[#E2136E]/10 text-[#E2136E]" :
                        ord.status === "Shipped" ? "bg-blue-50 text-blue-500 dark:bg-blue-950/20" :
                        ord.status === "Delivered" ? "bg-emerald-50 text-emerald-500 dark:bg-emerald-950/20" :
                        "bg-rose-50 text-rose-510 dark:bg-rose-950/20"
                      }`}>
                        {ord.status}
                      </span>
                    </div>
                  </div>

                  {/* Customer logistics card */}
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 text-xs font-sans">
                    <div className="space-y-1.5 p-3.5 rounded-xl border border-dashed">
                      <h4 className="text-[10px] font-mono text-slate-400 font-bold uppercase">Port Address Details</h4>
                      <p className="font-bold dark:text-white">{ord.customerInfo.name}</p>
                      <p className="text-slate-500 dark:text-slate-405 leading-relaxed">
                        Address: {ord.customerInfo.address}, {ord.customerInfo.area}, {ord.customerInfo.district}
                      </p>
                    </div>

                    <div className="space-y-1.5 p-3.5 rounded-xl border border-dashed flex flex-col justify-between">
                      <div>
                        <h4 className="text-[10px] font-mono text-slate-400 font-bold uppercase">Transaction receipt Details</h4>
                        <p className="font-mono text-[11px] font-bold dark:text-[#E2136E] mt-1 select-all">
                          Gateway ID: {ord.paymentDetails?.transactionId || "COD_AWAIT"}
                        </p>
                        {ord.paymentDetails?.walletNumber && (
                          <p className="font-mono text-[10px] text-slate-450">Wallet Phone: {ord.paymentDetails.walletNumber}</p>
                        )}
                      </div>

                      <div className="flex justify-between border-t pt-1 font-bold font-mono">
                        <span className="text-[10px] text-slate-450 uppercase">Final Paid tk:</span>
                        <span className="text-slate-900 dark:text-white">{ord.totalPayable} tk</span>
                      </div>
                    </div>
                  </div>

                  {/* Bought items lists */}
                  <div className="space-y-2">
                    <h5 className="text-[10px] font-bold text-slate-400 tracking-wider uppercase font-mono">Bought items list</h5>
                    <div className="divide-y divide-slate-100 dark:divide-slate-850">
                      {ord.items.map((it) => (
                        <div key={it.product.id} className="py-2.5 flex justify-between items-center text-xs first:pt-0">
                          <div className="flex gap-2.5 items-center">
                            <img src={it.product.images[0]} alt="" className="h-6 w-6 object-cover rounded bg-slate-200" referrerPolicy="no-referrer" />
                            <span className="font-semibold text-slate-700 dark:text-slate-300 truncate max-w-xs">{it.product.title} (x{it.quantity})</span>
                          </div>
                          <span className="font-mono text-slate-900 dark:text-white font-bold">{it.product.discountPrice * it.quantity} tk</span>
                        </div>
                      ))}
                    </div>
                  </div>

                  {/* Dynamic Interactive Order Tracking & Cancel actions button row */}
                  <div className="flex items-center justify-between pt-4 border-t border-slate-100 dark:border-slate-800/80 gap-3">
                    <div>
                      {ord.status === "Processing" ? (
                        <button
                          onClick={() => setOrderToCancel(ord)}
                          className="px-4 py-2.5 bg-rose-50 hover:bg-rose-100 text-rose-600 dark:bg-rose-950/10 dark:hover:bg-rose-950/20 rounded-xl text-[11px] font-bold uppercase flex items-center gap-1.5 cursor-pointer select-none border border-rose-100 dark:border-rose-950/30 transition-all duration-200"
                        >
                          <X className="h-3.5 w-3.5" />
                          <span>Cancel Order</span>
                        </button>
                      ) : (
                        <span className="text-[10px] font-mono font-semibold text-slate-450">
                          {ord.status === "Cancelled" ? "This order was cancelled" : "Logistics route status live"}
                        </span>
                      )}
                    </div>

                    <button
                      onClick={() => navigate(`/track-order?id=${ord.id}&phone=${ord.customerInfo.phone}`)}
                      className="px-4 py-2.5 bg-[#E2136E] text-white rounded-xl text-[11px] font-bold uppercase flex items-center gap-1.5 hover:opacity-90 transition-all duration-200 shadow-sm cursor-pointer select-none"
                    >
                      <Truck className="h-3.5 w-3.5 text-white" />
                      <span>Track This Order</span>
                    </button>
                  </div>


                </div>
              ))}
            </div>
          ) : (
            <div className="bg-white dark:bg-slate-900 border rounded-3xl p-12 text-center max-w-lg mx-auto space-y-5 shadow-sm">
              <div className="h-16 w-16 bg-slate-50 dark:bg-slate-950 rounded-full flex items-center justify-center text-slate-400 mx-auto border border-dashed border-slate-200">
                <FileSpreadsheet className="h-6 w-6 text-slate-400" />
              </div>
              <div>
                <h3 className="text-sm font-extrabold text-slate-900 dark:text-white uppercase tracking-wider animate-bounce">No previous orders</h3>
                <p className="text-xs text-slate-450 dark:text-slate-500 mt-1 max-w-sm mx-auto leading-relaxed">
                  You haven't recorded any historic order transactions inside localStorage yet. Pack some gorgeous items in your bag and proceed to place secure orders.
                </p>
              </div>
              <Link
                to="/category/all"
                className="bg-slate-950 dark:bg-gradient-to-r dark:from-[#E2136E] dark:to-[#8C3494] text-white font-extrabold py-3.5 px-6 rounded-xl inline-flex items-center gap-2 shadow-lg hover:shadow-xl transition-all hover:opacity-90 cursor-pointer"
              >
                <span>Browse Luxury Outlets</span>
                <ArrowRight className="h-4 w-4" />
              </Link>
            </div>
          )}

        </div>
      )}

      {/* SECURED GATEWAY PAY POPUP */}
      <DigitalPaymentModal
        isOpen={isDigitalModalOpen}
        onClose={() => setIsDigitalModalOpen(false)}
        paymentMethod={paymentMethod as any}
        totalAmount={totalPayable}
        onSuccess={handleGatewaySuccess}
      />

      {/* CUSTOM POPUP CONFIRMED DELETE/CANCEL ORDER ALERT DIALOG */}
      <AnimatePresence>
        {orderToCancel && (
          <div className="fixed inset-0 z-[9999] flex items-center justify-center p-4">
            {/* Dark overlay backdrop */}
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              onClick={() => setOrderToCancel(null)}
              className="absolute inset-0 bg-slate-950/60 backdrop-blur-sm"
            />
            
            {/* Dialog box card */}
            <motion.div
              initial={{ scale: 0.95, opacity: 0, y: 15 }}
              animate={{ scale: 1, opacity: 1, y: 0 }}
              exit={{ scale: 0.95, opacity: 0, y: 15 }}
              className="relative bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-3xl p-6 sm:p-8 max-w-sm w-full shadow-2xl space-y-6 text-center"
            >
              <div className="mx-auto w-14 h-14 bg-rose-50 dark:bg-rose-950/25 text-rose-500 rounded-full flex items-center justify-center border border-rose-100 dark:border-rose-900/40">
                <X className="h-7 w-7 stroke-[2.5]" />
              </div>
              
              <div className="space-y-2">
                <h3 className="text-sm font-extrabold font-display uppercase tracking-wider text-slate-900 dark:text-white">
                  Confirm Cancel Order
                </h3>
                <p className="text-slate-500 dark:text-slate-400 text-xs leading-relaxed">
                  Are you absolutely sure you want to cancel Order <span className="font-mono font-bold text-[#E2136E]">{orderToCancel.id}</span>? 
                  This action is permanent and will stop scheduled dispatch parcel runs.
                </p>
              </div>

              <div className="grid grid-cols-2 gap-3 pt-2">
                <button
                  type="button"
                  onClick={() => setOrderToCancel(null)}
                  className="w-full py-3 bg-slate-100 hover:bg-slate-200 dark:bg-slate-800 dark:hover:bg-slate-700 text-slate-700 dark:text-slate-300 font-bold text-xs uppercase tracking-wider rounded-xl transition cursor-pointer select-none"
                >
                  No, Keep It
                </button>
                <button
                  type="button"
                  onClick={() => {
                    updateOrderStatus(orderToCancel.id, "Cancelled");
                    setOrderToCancel(null);
                  }}
                  className="w-full py-3 bg-rose-600 hover:bg-rose-700 text-white font-extrabold text-xs uppercase tracking-wider rounded-xl transition shadow-md shadow-rose-500/10 cursor-pointer select-none"
                >
                  Yes, Cancel
                </button>
              </div>
            </motion.div>
          </div>
        )}
      </AnimatePresence>

    </div>
  );
}
