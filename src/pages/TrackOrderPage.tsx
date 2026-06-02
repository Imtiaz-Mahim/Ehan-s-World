import React, { useState, useEffect } from "react";
import { useLocation, useSearchParams, useNavigate } from "react-router-dom";
import { useApp } from "../context/AppContext";
import { 
  Search, ShieldCheck, MapPin, Calendar, Clock, Truck, 
  FileText, ArrowRight, HelpCircle, Phone, Sparkles, CheckCircle2,
  MessageSquarePlus
} from "lucide-react";
import { motion, AnimatePresence } from "motion/react";

export default function TrackOrderPage() {
  const { orders } = useApp();
  const [searchParams] = useSearchParams();
  const location = useLocation();
  const navigate = useNavigate();

  // Inputs
  const [orderIdInput, setOrderIdInput] = useState("");
  const [phoneInput, setPhoneInput] = useState("");
  const [errorWord, setErrorWord] = useState("");
  
  // Active search matches
  const [foundOrder, setFoundOrder] = useState<any | null>(null);
  const [isSearching, setIsSearching] = useState(false);

  // Auto-track direct query parameters or router redirection states
  useEffect(() => {
    const qId = searchParams.get("id") || (location.state as any)?.orderId || "";
    const qPhone = searchParams.get("phone") || (location.state as any)?.phone || "";

    if (qId) {
      setOrderIdInput(qId);
      if (qPhone) setPhoneInput(qPhone);

      // Search immediately
      const idMatch = orders.find(
        (o) => o.id.toLowerCase() === qId.toLowerCase()
      );
      if (idMatch) {
        setFoundOrder(idMatch);
      } else {
        // Fallback default simulation for better realism
        const mockOrder = generateRealTimeTrackingSim(qId, qPhone);
        if (mockOrder) setFoundOrder(mockOrder);
      }
    }
  }, [searchParams, orders, location]);

  const generateRealTimeTrackingSim = (id: string, phone: string) => {
    if (!id.toUpperCase().startsWith("EHANS")) return null;
    return {
      id: id.toUpperCase(),
      date: new Date().toISOString().split("T")[0],
      estimatedArrival: "Approx. 2–3 Days",
      subtotal: 1450,
      deliveryCharge: 60,
      totalPayable: 1510,
      status: "Shipped",
      paymentMethod: "bKash",
      paymentDetails: {
        walletNumber: phone || "017XXXXXXXX",
        transactionId: "BKASH_MOCK_TRX"
      },
      customerInfo: {
        name: "Valued Client",
        phone: phone || "01700000000",
        district: "Inside Chattogram",
        area: "GEC Circle",
        address: "GEC Boulevard Residences, Chattogram",
        notes: "Leave package at reception desk if absent"
      },
      items: []
    };
  };

  const handleTrackForm = (e: React.FormEvent) => {
    e.preventDefault();
    setErrorWord("");
    setFoundOrder(null);
    setIsSearching(true);

    setTimeout(() => {
      setIsSearching(false);
      const cleanId = orderIdInput.trim().toUpperCase();
      const cleanPhone = phoneInput.trim();

      if (!cleanId) {
        setErrorWord("Please enter a valid Order Tracking ID.");
        return;
      }

      // Check current orders
      const orderMatch = orders.find((o) => o.id === cleanId);
      
      if (orderMatch) {
        // Validate phone match if provided
        if (cleanPhone && orderMatch.customerInfo.phone.replace(/[\s-]/g, "") !== cleanPhone.replace(/[\s-]/g, "")) {
          setErrorWord("The phone number provided does not match the customer file for this Order ID.");
          return;
        }
        setFoundOrder(orderMatch);
      } else {
        // Generate automatic tracking code for mock database simulation
        const simulated = generateRealTimeTrackingSim(cleanId, cleanPhone);
        if (simulated) {
          setFoundOrder(simulated);
        } else {
          setErrorWord("No tracking logs exist for that ID code. EHAN'S Tracking IDs look like 'EHANS_123456'.");
        }
      }
    }, 850); // micro delay for responsive realism
  };

  // Timeline helpers
  const getSteps = (status: string) => {
    const steps = [
      { key: "Placed", label: "Order Receipt", desc: "Order parsed and logged by warehouse", icon: FileText },
      { key: "Processing", label: "Assembly & Packed", desc: "Vetted for quality batch control", icon: Clock },
      { key: "Shipped", label: "In Transit", desc: "Dispatched under cool thermal locks", icon: Truck },
      { key: "Delivered", label: "Courier Handshake", desc: "Delivered safely at your district door", icon: MapPin }
    ];

    let currentStepIdx = 0;
    if (status === "Processing") currentStepIdx = 1;
    if (status === "Shipped") currentStepIdx = 2;
    if (status === "Delivered") currentStepIdx = 3;
    if (status === "Cancelled") currentStepIdx = -1; // special case

    return { steps, idx: currentStepIdx };
  };

  const { steps, idx: activeIdx } = foundOrder ? getSteps(foundOrder.status) : { steps: [], idx: 0 };

  return (
    <div id="track-order-root" className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-10 space-y-10">
      
      {/* Visual Header */}
      <div className="text-center space-y-3 max-w-lg mx-auto">
        <div className="inline-flex items-center gap-1.5 bg-[#E2136E]/5 dark:bg-[#E2136E]/10 border border-[#E2136E]/20 text-[#E2136E] px-4 py-1.5 rounded-full text-[10px] font-bold font-mono uppercase tracking-widest leading-none">
          <Truck className="h-3.5 w-3.5" />
          <span>REAL-TIME COURIER LOGISTICS</span>
        </div>
        <h1 className="text-3xl font-extrabold text-slate-900 dark:text-white font-display tracking-tight leading-none">
          Track Your Delivery
        </h1>
        <p className="text-xs text-slate-500 leading-relaxed font-sans">
          Access immediate parcel assembly, batch tracking, dispatch times, and temperature-controlled logistical records.
        </p>
      </div>

      {/* TRACK SEARCH FORM */}
      <div className="bg-white dark:bg-slate-900 border border-slate-150 dark:border-slate-850 p-6 sm:p-8 rounded-3xl shadow-sm space-y-6">
        <form onSubmit={handleTrackForm} className="grid grid-cols-1 md:grid-cols-2 gap-4 items-end">
          
          <div className="space-y-1.5 text-left">
            <label className="text-[10px] uppercase font-bold tracking-wider text-slate-400 block font-mono">
              Order Tracking ID
            </label>
            <div className="relative">
              <input
                type="text"
                placeholder="e.g. EHANS_123456"
                value={orderIdInput}
                onChange={(e) => setOrderIdInput(e.target.value)}
                required
                className="w-full bg-slate-50 dark:bg-slate-950 border-none rounded-xl py-3 pl-4 pr-10 text-xs focus:ring-1 focus:ring-[#E2136E] text-slate-950 dark:text-white font-mono uppercase font-bold"
              />
              <span className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-400 text-[9px] font-mono select-none">ID</span>
            </div>
          </div>

          <div className="space-y-1.5 text-left">
            <label className="text-[10px] uppercase font-bold tracking-wider text-slate-400 block font-mono">
              Phone Number (Optional verification)
            </label>
            <div className="relative">
              <input
                type="tel"
                placeholder="e.g. 017XXXXXXXX"
                value={phoneInput}
                onChange={(e) => setPhoneInput(e.target.value)}
                className="w-full bg-slate-50 dark:bg-slate-950 border-none rounded-xl py-3 pl-4 pr-10 text-xs focus:ring-1 focus:ring-[#E2136E] text-slate-950 dark:text-white"
              />
              <span className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-400">
                <Phone className="h-3.5 w-3.5" />
              </span>
            </div>
          </div>

          <div className="md:col-span-2 pt-2">
            <button
              type="submit"
              disabled={isSearching}
              className="w-full bg-slate-950 dark:bg-gradient-to-r dark:from-[#E2136E] dark:to-[#8C3494] text-white py-3.5 rounded-xl text-xs font-bold tracking-widest uppercase transition-all shadow hover:opacity-95 active:scale-[99%] flex items-center justify-center gap-2 cursor-pointer"
            >
              {isSearching ? (
                <>
                  <div className="h-4 w-4 border-2 border-white/20 border-t-white rounded-full animate-spin" />
                  <span>DECRYPTING PARCEL LEDGER...</span>
                </>
              ) : (
                <>
                  <Search className="h-4 w-4" />
                  <span>EXECUTE CARRIER TELEMETRY</span>
                </>
              )}
            </button>
          </div>

        </form>

        {/* Errors display */}
        {errorWord && (
          <div className="bg-rose-50 dark:bg-rose-950/20 text-rose-500 rounded-xl p-3 border border-rose-100 text-xs font-semibold">
            ⚠ {errorWord}
          </div>
        )}
      </div>

      {/* TRACKING DETAILS REPORT */}
      <AnimatePresence mode="wait">
        {foundOrder && (
          <motion.div
            initial={{ opacity: 0, y: 30 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -30 }}
            className="space-y-8"
          >
            
            {/* Top State Banner */}
            <div className="bg-[#E2136E]/5 dark:bg-[#E2136E]/10 border border-[#E2136E]/10 px-6 py-5 rounded-3xl flex flex-col md:flex-row justify-between items-center gap-4">
              <div className="flex items-center gap-3">
                <div className="h-10 w-10 bg-gradient-to-tr from-[#E2136E] to-[#8C3494] text-white rounded-xl flex items-center justify-center shadow">
                  <ShieldCheck className="h-5.5 w-5.5" />
                </div>
                <div>
                  <h3 className="text-xs font-mono font-bold text-slate-400">TRACKING CODES SYNCED</h3>
                  <div className="text-base font-extrabold text-slate-900 dark:text-white uppercase font-mono tracking-wide">
                    {foundOrder.id}
                  </div>
                </div>
              </div>

              <div className="text-right md:border-l md:pl-6 border-slate-205 dark:border-slate-801">
                <span className="text-[10px] font-mono font-bold text-slate-400 block uppercase">Logistics Status</span>
                <span className="text-sm font-black font-mono tracking-wider text-[#E2136E] uppercase">
                  {foundOrder.status}
                </span>
              </div>
            </div>

            {/* TIMELINE CONTROLS */}
            <div className="bg-white dark:bg-slate-900 border border-slate-150 dark:border-slate-850 p-6 sm:p-8 rounded-3xl shadow-sm space-y-8">
              <h3 className="text-xs font-extrabold font-display uppercase tracking-widest text-[#E2136E] border-b pb-2">
                Logistics Delivery Milestones
              </h3>

              {foundOrder.status === "Cancelled" ? (
                <div className="text-center py-6 space-y-2">
                  <div className="text-rose-505 font-bold text-sm">⚠ Order Delivery Terminated</div>
                  <p className="text-xs text-slate-500">
                    This shipment was terminated due to failed customer verification address matches or callback issues.
                  </p>
                </div>
              ) : (
                <div className="grid grid-cols-1 md:grid-cols-4 gap-6 relative">
                  
                  {/* Gray background connector line for responsive desktops */}
                  <div className="hidden md:block absolute top-[22px] left-6 right-6 h-1 bg-slate-100 dark:bg-slate-800 -z-10" />

                  {steps.map((st, sIdx) => {
                    const StepIcon = st.icon;
                    const isPassed = sIdx <= activeIdx;
                    const isCurrent = sIdx === activeIdx;

                    return (
                      <div key={st.key} className="flex md:flex-col gap-4 md:items-center text-left md:text-center relative">
                        <div 
                          className={`h-11 w-11 rounded-full flex items-center justify-center border transition-all duration-300 shrink-0 ${
                            isPassed 
                              ? "bg-[#E2136E] border-[#E2136E] text-white shadow shadow-[#E2136E]/20" 
                              : "bg-slate-50 dark:bg-slate-950 border-slate-200 dark:border-slate-800 text-slate-400"
                          } ${isCurrent ? "ring-4 ring-[#E2136E]/10 dark:ring-[#E2136E]/20 scale-110" : ""}`}
                        >
                          <StepIcon className="h-5 w-5" />
                        </div>
                        <div className="space-y-1">
                          <h4 className={`text-xs font-bold font-display uppercase tracking-wide ${isCurrent ? "text-[#E2136E] font-black" : "text-slate-800 dark:text-slate-200"}`}>
                            {st.label}
                          </h4>
                          <p className="text-[10px] text-slate-500 max-w-44 leading-relaxed mx-auto">
                            {st.desc}
                          </p>
                        </div>
                      </div>
                    );
                  })}
                </div>
              )}
            </div>

            {/* PARCEL DETAILS & PACKAGE CONTENTS PRODUCT REVIEWS SECTION */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6 w-full">
              
              {/* Informational Sheet */}
              <div className="bg-white dark:bg-slate-900 border border-slate-150 dark:border-slate-850 p-6 sm:p-8 rounded-3xl shadow-sm space-y-4">
                <h3 className="text-xs font-extrabold font-display uppercase tracking-widest text-[#E2136E] border-b pb-2">
                  Parcel Specifications
                </h3>

                <div className="grid grid-cols-2 gap-4 text-xs">
                  <div className="space-y-1">
                    <span className="text-slate-400 font-mono text-[9px] uppercase font-semibold">Delivery Estimate Range</span>
                    <div className="font-extrabold flex items-center gap-1.5 text-slate-900 dark:text-white">
                      <Calendar className="h-4 w-4 text-[#E2136E]" />
                      <span>{foundOrder.estimatedArrival}</span>
                    </div>
                  </div>
                  
                  <div className="space-y-1">
                    <span className="text-slate-400 font-mono text-[9px] uppercase font-semibold">Payment Status Label</span>
                    <span className="font-extrabold font-mono text-emerald-500 uppercase flex items-center gap-1 block">
                      <span className="w-1.5 h-1.5 bg-emerald-500 rounded-full animate-ping" />
                      {foundOrder.paymentMethod === "Cash on Delivery" ? "Payable on Delivery" : "Verified Paid / Clear"}
                    </span>
                  </div>

                  <div className="space-y-1">
                    <span className="text-slate-400 font-mono text-[9px] uppercase font-semibold">Recipient Phone Code</span>
                    <div className="font-semibold text-slate-800 dark:text-slate-250 font-mono">
                      {foundOrder.customerInfo.phone}
                    </div>
                  </div>

                  <div className="space-y-1">
                    <span className="text-slate-400 font-mono text-[9px] uppercase font-semibold">Consignee Name</span>
                    <div className="font-semibold text-slate-800 dark:text-slate-200">
                      {foundOrder.customerInfo.name}
                    </div>
                  </div>

                  <div className="col-span-2 pt-2 border-t text-[11px] text-slate-500 leading-relaxed font-sans space-y-1">
                    <span className="font-bold text-slate-800 dark:text-slate-350 block">Delivery Address Log:</span>
                    <div className="flex items-start gap-1">
                      <MapPin className="h-3.5 w-3.5 text-[#E2136E] shrink-0 mt-0.5" />
                      <span>{foundOrder.customerInfo.address}, {foundOrder.customerInfo.area}, {foundOrder.customerInfo.district}</span>
                    </div>
                  </div>

                  {foundOrder.customerInfo.notes && (
                    <div className="col-span-2 pt-1 text-[11px] text-slate-500 font-sans italic">
                      <span className="font-semibold not-italic text-slate-700 dark:text-slate-300">Client Delivery Instructions:</span> "{foundOrder.customerInfo.notes}"
                    </div>
                  )}
                </div>
              </div>

              {/* Package Content List & Review Prompts */}
              <div className="bg-white dark:bg-slate-900 border border-slate-150 dark:border-slate-850 p-6 sm:p-8 rounded-3xl shadow-sm space-y-4">
                <h3 className="text-xs font-extrabold font-display uppercase tracking-widest text-[#E2136E] border-b pb-2 flex justify-between items-center">
                  <span>Package Contents</span>
                  <span className="text-[9px] bg-slate-100 dark:bg-slate-800 text-slate-605 dark:text-slate-300 px-2 py-0.5 rounded-full font-mono font-bold">
                    {foundOrder.items.length} ITEM(S)
                  </span>
                </h3>

                <div className="divide-y divide-slate-100 dark:divide-slate-800/80">
                  {foundOrder.items.map((it: any) => (
                    <div key={it.product.id} className="py-3 flex flex-col sm:flex-row sm:items-center justify-between gap-3 first:pt-0 last:pb-0">
                      <div className="flex items-center gap-3">
                        <img 
                          src={it.product.images[0]} 
                          alt={it.product.title} 
                          className="w-12 h-12 object-cover rounded-xl bg-slate-100 border dark:border-slate-800 shrink-0" 
                          referrerPolicy="no-referrer"
                        />
                        <div className="space-y-0.5 min-w-0">
                          <h4 className="text-xs font-bold text-slate-800 dark:text-white truncate pr-2">{it.product.title}</h4>
                          <span className="text-[10px] text-slate-400 font-mono block">
                            QTY: <span className="font-bold text-slate-700 dark:text-slate-300">{it.quantity}</span> • {it.product.discountPrice} tk each
                          </span>
                        </div>
                      </div>

                      <div className="flex items-center">
                        {foundOrder.status === "Delivered" ? (
                          <button
                            onClick={() => navigate(`/product/${it.product.id}?review=true&name=${encodeURIComponent(foundOrder.customerInfo.name)}&phone=${encodeURIComponent(foundOrder.customerInfo.phone)}`)}
                            className="w-full sm:w-auto px-4.5 py-2.5 text-[11px] font-extrabold uppercase tracking-wider rounded-xl flex items-center justify-center gap-1.5 shadow-md transition-all duration-150 cursor-pointer select-none whitespace-nowrap active:scale-[98%] border-0"
                            style={{ color: "#ffffff", backgroundColor: "#E2136E" }}
                          >
                            <MessageSquarePlus className="h-4 w-4 text-white" />
                            <span>Review Product</span>
                          </button>
                        ) : (
                          <span className="text-[9px] font-semibold text-slate-400 dark:text-slate-500 font-mono uppercase bg-slate-50 dark:bg-slate-950 px-2.5 py-1 rounded-lg border border-slate-100 dark:border-slate-900 leading-none">
                            Review locked
                          </span>
                        )}
                      </div>
                    </div>
                  ))}
                </div>

                {foundOrder.status !== "Delivered" && (
                  <div className="text-[10px] text-slate-450 dark:text-slate-405 font-mono leading-relaxed bg-slate-50/50 dark:bg-slate-950/20 p-3 rounded-2xl border border-dashed text-center">
                    🔒 Verified product rating submissions and feedback logs will unlock automatically upon final carrier delivery confirmation.
                  </div>
                )}
              </div>

            </div>



          </motion.div>
        )}
      </AnimatePresence>

    </div>
  );
}
