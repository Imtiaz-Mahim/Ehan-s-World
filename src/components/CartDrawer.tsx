import React, { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import { useApp } from "../context/AppContext";
import { X, Trash2, ShoppingBag, Truck, ArrowRight, Sparkles, Minus, Plus } from "lucide-react";
import { motion, AnimatePresence } from "motion/react";

export default function CartDrawer() {
  const { 
    isCartOpen, setIsCartOpen, cart, updateCartQuantity, removeFromCart 
  } = useApp();
  const navigate = useNavigate();

  // Selected Zone inside the cart drawer for instant preview
  const [shippingZone, setShippingZone] = useState<"Inside Chattogram" | "Outside Chattogram">("Inside Chattogram");
  const [estimatedDatesStr, setEstimatedDatesStr] = useState("");

  const subtotal = cart.reduce((sum, item) => sum + item.product.discountPrice * item.quantity, 0);
  const deliveryCharge = cart.length === 0 ? 0 : (shippingZone === "Inside Chattogram" ? 60 : 120);
  const finalTotal = subtotal + deliveryCharge;

  // Recalculate arrival date estimate instantly
  useEffect(() => {
    const today = new Date();
    const minDays = shippingZone === "Inside Chattogram" ? 1 : 3;
    const maxDays = shippingZone === "Inside Chattogram" ? 2 : 5;

    const minArrival = new Date(today);
    minArrival.setDate(today.getDate() + minDays);

    const maxArrival = new Date(today);
    maxArrival.setDate(today.getDate() + maxDays);

    const options: Intl.DateTimeFormatOptions = { weekday: "long", month: "short", day: "numeric" };
    const formatted = `${minArrival.toLocaleDateString("en-US", options)} – ${maxArrival.toLocaleDateString("en-US", options)}`;
    setEstimatedDatesStr(formatted);
  }, [shippingZone]);

  const handleCheckoutBtn = () => {
    setIsCartOpen(false);
    navigate("/orders", { state: { initiateCheckout: true, selectedZone: shippingZone } });
  };

  return (
    <AnimatePresence>
      {isCartOpen && (
        <div 
          id="cart-drawer-container"
          className="fixed inset-0 z-50 overflow-hidden"
        >
          {/* BACKDROP */}
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={() => setIsCartOpen(false)}
            className="absolute inset-0 bg-slate-950/60 backdrop-blur-sm"
          />

          {/* SLIDEOUT DRAWER */}
          <div 
            onClick={() => setIsCartOpen(false)}
            className="absolute inset-y-0 right-0 max-w-full flex pl-10 cursor-default"
          >
            <motion.div
              initial={{ x: "100%" }}
              animate={{ x: 0 }}
              exit={{ x: "100%" }}
              transition={{ type: "spring", damping: 30, stiffness: 300 }}
              onClick={(e) => e.stopPropagation()}
              className="w-screen max-w-md bg-white dark:bg-slate-900 shadow-2xl flex flex-col justify-between pointer-events-auto"
            >
              
              {/* HEADER */}
              <div className="p-6 border-b border-slate-100 dark:border-slate-800 flex justify-between items-center bg-slate-50/50 dark:bg-slate-950/20">
                <div className="flex items-center gap-2.5">
                  <ShoppingBag className="h-5 w-5 text-[#E2136E]" />
                  <h2 className="text-sm sm:text-base font-extrabold text-slate-900 dark:text-white uppercase tracking-wider font-display">
                    Shopping Bag ({cart.reduce((s, c) => s + c.quantity, 0)})
                  </h2>
                </div>
                <button
                  onClick={() => setIsCartOpen(false)}
                  className="p-2 text-slate-400 hover:bg-slate-100 rounded-full dark:hover:bg-slate-800 transition-colors"
                  aria-label="Close Cart"
                >
                  <X className="h-5 w-5" />
                </button>
              </div>

              {/* LIST ITEMS */}
              <div className="flex-1 overflow-y-auto p-6 space-y-4">
                {cart.length === 0 ? (
                  <div className="h-full flex flex-col items-center justify-center text-center space-y-4">
                    <div className="h-16 w-16 bg-slate-50 dark:bg-slate-950 rounded-full flex items-center justify-center text-slate-400 border border-slate-100 dark:border-slate-800">
                      <ShoppingBag className="h-8 w-8" />
                    </div>
                    <div>
                      <h3 className="text-sm font-bold text-slate-800 dark:text-slate-200">Bag is empty</h3>
                      <p className="text-xs text-slate-400 dark:text-slate-500 max-w-xs mt-1">
                        Explore our high-end luxury cosmetics, Shoes, electronics and Beauty selections.
                      </p>
                    </div>
                    <button
                      onClick={() => setIsCartOpen(false)}
                      className="px-6 py-2 px-4 bg-[#E2136E] text-white text-xs font-bold rounded-xl shadow hover:opacity-90"
                    >
                      Start Shopping
                    </button>
                  </div>
                ) : (
                  cart.map((item) => (
                    <div
                      key={item.product.id}
                      className="flex items-center gap-4 bg-slate-50 dark:bg-slate-950 p-3 rounded-2xl relative border border-slate-100 dark:border-slate-800 shadow-sm"
                    >
                      <img
                        src={item.product.images[0]}
                        alt={item.product.title}
                        className="h-16 w-16 object-cover rounded-xl bg-slate-200 dark:bg-slate-900 flex-shrink-0"
                        referrerPolicy="no-referrer"
                      />
                      <div className="flex-1 min-w-0 pr-6">
                        <span className="text-[9px] font-mono font-bold text-[#E2136E] uppercase">
                          {item.product.category}
                        </span>
                        <h4 className="text-xs font-bold text-slate-800 dark:text-slate-100 truncate">
                          {item.product.title}
                        </h4>
                        <div className="text-xs font-bold text-slate-900 dark:text-white font-mono mt-1">
                          {item.product.discountPrice} tk
                        </div>

                        {/* Quantity control inside cart */}
                        <div className="flex items-center mt-2.5 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 w-24 rounded-lg p-0.5 justify-between">
                          <button
                            onClick={() => updateCartQuantity(item.product.id, item.quantity - 1)}
                            className="h-6 w-6 rounded flex items-center justify-center hover:bg-slate-100 dark:hover:bg-slate-800 text-xs text-slate-600 dark:text-slate-350"
                            aria-label="Decrease"
                          >
                            <Minus className="h-3 w-3" />
                          </button>
                          <span className="text-xs font-bold font-mono dark:text-white">
                            {item.quantity}
                          </span>
                          <button
                            onClick={() => updateCartQuantity(item.product.id, item.quantity + 1)}
                            disabled={item.quantity >= item.product.stockQuantity}
                            className="h-6 w-6 rounded flex items-center justify-center hover:bg-slate-100 dark:hover:bg-slate-800 text-xs text-slate-600 dark:text-slate-350 disabled:opacity-40"
                            aria-label="Increase"
                          >
                            <Plus className="h-3 w-3" />
                          </button>
                        </div>
                      </div>

                      {/* Trash Delete */}
                      <button
                        onClick={() => removeFromCart(item.product.id)}
                        className="absolute top-3 right-3 p-1 text-slate-400 hover:text-rose-500 rounded-lg hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors"
                        aria-label="Remove Product"
                      >
                        <Trash2 className="h-4 w-4" />
                      </button>
                    </div>
                  ))
                )}
              </div>

              {/* ESTIMATIONS & ZONE CHOOSER & PAYABLE SUMMARY */}
              {cart.length > 0 && (
                <div className="p-6 bg-slate-50 dark:bg-slate-950/40 border-t border-slate-200 dark:border-slate-800 space-y-4">
                  <div className="space-y-1">
                    <h4 className="text-[10px] font-mono tracking-wider text-slate-400 dark:text-slate-500">
                      DELIVERY DESTINATION ZONE
                    </h4>
                    <div className="grid grid-cols-2 gap-2">
                      <button
                        onClick={() => setShippingZone("Inside Chattogram")}
                        className={`p-2.5 rounded-xl border text-left flex flex-col transition-all ${
                          shippingZone === "Inside Chattogram"
                            ? "border-[#E2136E] bg-[#E2136E]/5 dark:bg-[#E2136E]/10 text-[#E2136E]"
                            : "border-slate-200 dark:border-slate-800 text-slate-500 hover:border-slate-300 dark:hover:border-slate-700"
                        }`}
                      >
                        <span className="text-xs font-bold">Inside Chattogram</span>
                        <span className="text-[10px] tracking-tight font-mono mt-0.5 opacity-80">+60 tk • 1–2 days</span>
                      </button>
                      <button
                        onClick={() => setShippingZone("Outside Chattogram")}
                        className={`p-2.5 rounded-xl border text-left flex flex-col transition-all ${
                          shippingZone === "Outside Chattogram"
                            ? "border-[#E2136E] bg-[#E2136E]/5 dark:bg-[#E2136E]/10 text-[#E2136E]"
                            : "border-slate-200 dark:border-slate-800 text-slate-500 hover:border-slate-300 dark:hover:border-slate-700"
                        }`}
                      >
                        <span className="text-xs font-bold">Outside Chattogram</span>
                        <span className="text-[10px] tracking-tight font-mono mt-0.5 opacity-80">+120 tk • 3–5 days</span>
                      </button>
                    </div>
                  </div>

                  {/* Date calculations estimate */}
                  <div className="bg-[#E2136E]/5 border border-[#E2136E]/15 p-3 rounded-xl flex items-start gap-2.5">
                    <Truck className="h-4.5 w-4.5 text-[#E2136E] shrink-0 mt-0.5" />
                    <div>
                      <h4 className="text-[10px] uppercase font-bold text-slate-800 dark:text-slate-200 font-display">
                        Ehan's Logistics Arrival Estimate
                      </h4>
                      <p className="text-xs font-mono text-[#E2136E] mt-0.5 font-bold">
                        {estimatedDatesStr}
                      </p>
                    </div>
                  </div>

                  {/* Summary math */}
                  <div className="space-y-2 text-xs pt-1">
                    <div className="flex justify-between text-slate-500">
                      <span>Bag Subtotal</span>
                      <span className="font-mono font-bold dark:text-slate-300">{subtotal} tk</span>
                    </div>
                    <div className="flex justify-between text-slate-500">
                      <span>Shipping Delivery ({shippingZone === "Inside Chattogram" ? "Inside CTG" : "Outside CTG"})</span>
                      <span className="font-mono font-bold dark:text-slate-300">+{deliveryCharge} tk</span>
                    </div>
                    <div className="flex justify-between text-slate-900 dark:text-white font-extrabold text-sm pt-2 border-t border-dashed border-slate-200 dark:border-slate-800">
                      <span className="font-display">Total Payable</span>
                      <span className="font-mono text-[#E2136E]">{finalTotal} tk</span>
                    </div>
                  </div>

                  {/* Checkout Button */}
                  <button
                    onClick={handleCheckoutBtn}
                    className="w-full flex items-center justify-center gap-2 bg-slate-950 dark:bg-gradient-to-r dark:from-[#E2136E] dark:to-[#8C3494] text-white dark:text-white py-3.5 rounded-xl text-xs font-extrabold tracking-wider hover:opacity-90 active:scale-[98%] transition-all shadow-md group mt-3 capitalize"
                  >
                    <span>Proceed To Checkout</span>
                    <ArrowRight className="h-4 w-4 group-hover:translate-x-1 transition-transform" />
                  </button>

                  <div className="flex items-center justify-center gap-1 text-[10px] text-slate-400 font-mono">
                    <Sparkles className="h-3 w-3 text-[#E2136E]" />
                    <span>Free package inspection & instant refunds</span>
                  </div>
                </div>
              )}

            </motion.div>
          </div>

        </div>
      )}
    </AnimatePresence>
  );
}
