import React from "react";
import { motion } from "motion/react";
import { MessageCircle, Phone } from "lucide-react";
import { useApp } from "../context/AppContext";

export default function WhatsAppButton() {
  const { storeSettings } = useApp();

  const rawNumber = storeSettings?.whatsappNumber || "+8801616874083";
  const whatsappUrl = `https://wa.me/${rawNumber.replace(/[^0-9]/g, "")}`;

  return (
    <motion.a
      id="whatsapp-chat-button"
      href={whatsappUrl}
      target="_blank"
      rel="noopener noreferrer"
      initial={{ opacity: 0, scale: 0.5, y: 20 }}
      animate={{ opacity: 1, scale: 1, y: 0 }}
      transition={{ duration: 0.3, delay: 0.5, ease: "easeOut" }}
      className="fixed bottom-[82px] sm:bottom-[92px] right-6 md:right-8 z-[9998] p-3 sm:p-3.5 rounded-full shadow-2xl text-white hover:scale-110 active:scale-95 transition-all outline-hidden border border-white/10 flex items-center justify-center cursor-pointer bg-[#25D366] hover:bg-[#20ba5a]"
      style={{
        boxShadow: "0 10px 25px -5px rgba(37, 211, 102, 0.45), 0 8px 10px -6px rgba(37, 211, 102, 0.45)",
      }}
      aria-label="Chat on WhatsApp"
      title="Chat on WhatsApp"
    >
      {/* Dynamic green glowing pulse ring */}
      <span className="absolute inset-0 rounded-full bg-[#25D366] opacity-35 animate-ping -z-10" />
      
      {/* WhatsApp speech bubble & handset composition styled exactly to match standard button */}
      <div className="relative flex items-center justify-center h-5.5 w-5.5 sm:h-6 sm:w-6 select-none">
        <MessageCircle className="h-5.5 w-5.5 sm:h-6 sm:w-6 text-white stroke-[2.8]" />
        <Phone className="h-2.5 w-2.5 sm:h-3 sm:w-3 absolute text-white fill-white stroke-none -rotate-12 translate-x-[0.5px] -translate-y-[0.3px]" />
      </div>
    </motion.a>
  );
}
