import React, { useState } from "react";
import { Link } from "react-router-dom";
import { Sparkles, Mail, Send, Phone, MapPin, CreditCard, ShieldCheck, Facebook, MessageCircle } from "lucide-react";
import { useApp } from "../context/AppContext";

export default function Footer() {
  const { storeSettings } = useApp();
  const [subbedEmail, setSubbedEmail] = useState("");
  const [showSubFeedback, setShowSubFeedback] = useState(false);

  const handleSub = (e: React.FormEvent) => {
    e.preventDefault();
    if (subbedEmail.trim()) {
      setShowSubFeedback(true);
      setSubbedEmail("");
      setTimeout(() => setShowSubFeedback(false), 5000);
    }
  };

  return (
    <footer id="premium-footer" className="mt-16 bg-slate-900 text-slate-300 dark:bg-[#0a0a0a] border-t border-slate-800 dark:border-white/5">
      
      {/* Grid Links */}
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-16 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-10">
        
        {/* Brand details */}
        <div className="space-y-4">
          <div className="flex items-center gap-2.5 select-none">
            <div className="relative flex items-center justify-center shrink-0 w-11 h-11">
               <img 
                 src="/src/assets/images/logo_bag_mascot_1779940252931.png" 
                 alt="Mascot Logo" 
                 className="object-contain max-h-full max-w-full"
                 referrerPolicy="no-referrer"
               />
            </div>
            <span className="font-display font-extrabold text-white tracking-widest text-base uppercase">
              {(() => {
                const words = (storeSettings?.storeName || "Ehan's World").split(" ");
                const last = words.pop() || "";
                const main = words.join(" ");
                return (
                  <>
                    {main}{" "}
                    <span style={{ color: storeSettings?.accentColor || "#E2136E" }}>{last}</span>
                  </>
                );
              })()}
            </span>
          </div>
          <p className="text-xs text-slate-400 leading-relaxed">
            The ultimate benchmark for premium living in Bangladesh. Curation of authentic luxury cosmetics, shoes, design-forward gadgets, and celestial beauty products.
          </p>
          <div className="space-y-2.5 pt-1 text-left">
            <div className="flex items-center gap-3 text-xs text-slate-400">
              <MessageCircle className="h-4 w-4 text-[#E2136E] shrink-0" />
              <a 
                href={`https://wa.me/${(storeSettings?.whatsappNumber || "+8801616874083").replace(/[^0-9]/g, "")}`} 
                target="_blank" 
                rel="noopener noreferrer" 
                className="font-mono hover:text-[#E2136E] transition-colors"
              >
                WhatsApp: {storeSettings?.whatsappNumber || "+8801616874083"}
              </a>
            </div>

            <div className="flex items-center gap-3 text-xs text-slate-400">
              <Facebook className="h-4 w-4 text-[#E2136E] shrink-0" />
              <a 
                href={storeSettings?.socialFacebook || "https://www.facebook.com/share/1Eg7zYpDBF/"} 
                target="_blank" 
                rel="noopener noreferrer" 
                className="hover:text-[#E2136E] transition-colors truncate block max-w-[200px]"
              >
                Facebook Page
              </a>
            </div>

            <div className="flex items-start gap-3 text-xs text-slate-400">
              <MapPin className="h-4 w-4 text-[#E2136E] shrink-0 mt-0.5" />
              <span className="leading-tight">{storeSettings?.storeLocation || "Ladies Jhupri, University of Chittagong, Chattogram"}</span>
            </div>
          </div>
        </div>

        {/* Categories */}
        <div className="space-y-4">
          <h4 className="text-xs font-bold text-white uppercase tracking-widest font-mono">
            Catalog Collections
          </h4>
          <ul className="space-y-2.5 text-xs text-slate-400">
            <li>
              <Link to="/category/cosmetics" className="hover:text-[#E2136E] transition-colors">Premium Cosmetics</Link>
            </li>
            <li>
              <Link to="/category/shoes" className="hover:text-[#E2136E] transition-colors">Elite Athletic Shoes</Link>
            </li>
            <li>
              <Link to="/category/electronics" className="hover:text-[#E2136E] transition-colors">Hi-Fi Audio & Electronics</Link>
            </li>
            <li>
              <Link to="/category/beauty-products" className="hover:text-[#E2136E] transition-colors">Organic Beauty Elixirs</Link>
            </li>
            <li>
              <Link to="/category/various-essentials" className="hover:text-[#E2136E] transition-colors">Various Essentials & More</Link>
            </li>
          </ul>
        </div>

        {/* Logistics / Support */}
        <div className="space-y-4">
          <h4 className="text-xs font-bold text-white uppercase tracking-widest font-mono">
            Logistical Polices
          </h4>
          <ul className="space-y-2.5 text-xs text-slate-400">
            <li className="flex items-center gap-2">
              <span className="h-1.5 w-1.5 rounded-full bg-[#E2136E]" />
              <span>Inspection Before Payment Cash on Delivery</span>
            </li>
            <li className="flex items-center gap-2">
              <span className="h-1.5 w-1.5 rounded-full bg-[#E2136E]" />
              <span>100% Genuine Authenticity Promise</span>
            </li>
            <li className="flex items-center gap-2">
              <span className="h-1.5 w-1.5 rounded-full bg-[#E2136E]" />
              <span>Easy Return Within 3 Days</span>
            </li>
            <li className="flex items-center gap-2">
              <span className="h-1.5 w-1.5 rounded-full bg-[#E2136E]" />
              <span>Secure Gateway Checkouts</span>
            </li>
          </ul>
        </div>

        {/* Security / Payment Icons */}
        <div className="space-y-4">
          <h4 className="text-xs font-bold text-white uppercase tracking-widest font-mono">
            Member Security
          </h4>
          <div className="p-4 bg-slate-900 dark:bg-[#050505] border border-slate-700/40 dark:border-white/5 rounded-2xl space-y-3">
            <div className="flex items-center gap-2.5">
              <ShieldCheck className="h-5 w-5 text-[#E2136E] shrink-0" />
              <div className="min-w-0">
                <h5 className="text-[10px] font-bold text-white uppercase tracking-wider">SSL Secure Check</h5>
                <p className="text-[9px] text-slate-400">Enforced 250-bit encryption</p>
              </div>
            </div>
            
            <div className="space-y-1.5 pt-1 border-t border-slate-700/40 dark:border-white/5">
              <p className="text-[9px] text-slate-400 uppercase font-bold tracking-wider font-mono">Accepted Wallets</p>
              <div className="flex gap-2 flex-wrap text-slate-400 text-[10px]">
                <span className="px-1.5 py-0.5 bg-slate-950 dark:bg-[#0a0a0a] rounded text-[9px] font-bold text-[#E2136E]">bKash</span>
                <span className="px-1.5 py-0.5 bg-slate-950 dark:bg-[#0a0a0a] rounded text-[9px] font-bold text-[#EC1C24]">Nagad</span>
                <span className="px-1.5 py-0.5 bg-slate-950 dark:bg-[#0a0a0a] rounded text-[9px] font-bold text-[#8C3494]">Rocket</span>
                <span className="px-1.5 py-0.5 bg-slate-950 dark:bg-[#0a0a0a] rounded text-[9px] font-bold text-neutral-400">COD</span>
              </div>
            </div>
          </div>
        </div>

      </div>

      {/* Copyright */}
      <div className="bg-slate-950 dark:bg-[#050505] py-6 border-t border-slate-800/80 dark:border-white/5">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 flex flex-col sm:flex-row items-center justify-between text-xs text-slate-500 gap-4">
          <div className="flex items-center gap-4 flex-wrap justify-center sm:justify-start">
            <p className="font-mono text-center sm:text-left text-white/30 text-[11px]">
              © 2026 EHAN'S WORLD. All rights reserved.
            </p>
            <div className="text-[11px] text-white/40 flex items-center gap-1">
              <span>Developed by</span>
              <a 
                href="https://www.facebook.com/imtiaz.mahim.999/"
                target="_blank"
                rel="noopener noreferrer"
                onClick={(e) => {
                  const ua = navigator.userAgent.toLowerCase();
                  const isMobile = /iphone|ipad|ipod|android/i.test(ua);
                  
                  if (isMobile) {
                    e.preventDefault();
                    
                    const appUrl = "fb://profile/100033263281098";
                    const webUrl = "https://www.facebook.com/imtiaz.mahim.999/";
                    
                    let hasLaunched = false;
                    const handlePageHideOrBlur = () => {
                      hasLaunched = true;
                    };
                    
                    // Bind visibility/focus change detectors
                    window.addEventListener("blur", handlePageHideOrBlur);
                    window.addEventListener("pagehide", handlePageHideOrBlur);
                    document.addEventListener("visibilitychange", handlePageHideOrBlur);
                    
                    // Attempt deep linking directly
                    window.location.href = appUrl;
                    
                    // Wait to see if app launches and redirects the user
                    setTimeout(() => {
                      window.removeEventListener("blur", handlePageHideOrBlur);
                      window.removeEventListener("pagehide", handlePageHideOrBlur);
                      document.removeEventListener("visibilitychange", handlePageHideOrBlur);
                      
                      if (!hasLaunched && !document.hidden) {
                        // Fallback: Open in web browser cleanly
                        window.open(webUrl, "_blank", "noopener,noreferrer");
                      }
                    }, 1200);
                  }
                  // On desktop, the default anchor action opens web link in new tab automatically
                }}
                className="text-[#E2136E] font-bold hover:underline transition-colors"
              >
                IMTIAZ MAHIM
              </a>
            </div>
            <div className="hidden sm:flex items-center gap-2 border-l border-white/5 pl-4">
              <div className="w-2 h-2 bg-emerald-500 rounded-full animate-pulse" />
              <span className="text-[9px] text-white/40 uppercase font-bold tracking-widest font-mono">System Online</span>
            </div>
          </div>
          <div className="flex gap-6 items-center">
            <Link to="/orders" className="hover:text-[#E2136E] text-white/40">Order Tracking</Link>
            <Link to="/wishlist" className="hover:text-[#E2136E] text-white/40">Wishlist Profile</Link>
          </div>
        </div>
      </div>

    </footer>
  );
}
