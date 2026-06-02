import React, { useState, useEffect } from "react";
import { motion, AnimatePresence } from "motion/react";
import { ChevronUp } from "lucide-react";
import { useApp } from "../context/AppContext";

export default function ScrollToTopButton() {
  const { storeSettings } = useApp();
  const [isVisible, setIsVisible] = useState(false);

  useEffect(() => {
    const toggleVisibility = () => {
      // Show button if page is scrolled beyond 400px
      if (window.scrollY > 400) {
        setIsVisible(true);
      } else {
        setIsVisible(false);
      }
    };

    window.addEventListener("scroll", toggleVisibility);
    return () => window.removeEventListener("scroll", toggleVisibility);
  }, []);

  const scrollToTop = () => {
    window.scrollTo({
      top: 0,
      behavior: "smooth",
    });
  };

  const accentColor = storeSettings?.accentColor || "#E2136E";

  return (
    <AnimatePresence>
      {isVisible && (
        <motion.button
          id="scroll-to-top-btn"
          initial={{ opacity: 0, scale: 0.5, y: 20 }}
          animate={{ opacity: 1, scale: 1, y: 0 }}
          exit={{ opacity: 0, scale: 0.5, y: 20 }}
          transition={{ duration: 0.2, ease: "easeOut" }}
          onClick={scrollToTop}
          className="fixed bottom-6 right-6 md:right-8 z-[9999] p-3 sm:p-3.5 rounded-full shadow-2xl text-white backdrop-blur-md hover:scale-110 active:scale-95 transition-all outline-hidden border border-white/10 flex items-center justify-center cursor-pointer"
          style={{
            backgroundColor: accentColor,
            boxShadow: `0 10px 25px -5px ${accentColor}40, 0 8px 10px -6px ${accentColor}40`,
          }}
          aria-label="Scroll to top"
        >
          <ChevronUp className="h-5.5 w-5.5 sm:h-6 sm:w-6 stroke-[2.5]" />
        </motion.button>
      )}
    </AnimatePresence>
  );
}
