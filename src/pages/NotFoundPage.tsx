import React from "react";
import { Link } from "react-router-dom";
import { ChevronRight, Sparkles, HelpCircle } from "lucide-react";
import { motion } from "motion/react";

export default function NotFoundPage() {
  return (
    <div id="notfound-root" className="min-h-[70vh] flex items-center justify-center px-4 py-16 text-center">
      
      <motion.div
        initial={{ opacity: 0, scale: 0.95 }}
        animate={{ opacity: 1, scale: 1 }}
        className="max-w-md bg-white dark:bg-slate-900 border border-slate-200/80 dark:border-slate-850 p-8 sm:p-10 rounded-3xl shadow-xl space-y-6"
      >
        <span className="text-[10px] tracking-[0.25em] font-mono font-bold text-rose-500 uppercase block">
          ERROR SEVERE: 404
        </span>

        <h1 className="text-4xl sm:text-5xl font-extrabold font-display uppercase tracking-tight text-slate-905 dark:text-white dark:caret-white">
          OUT OF ORBIT
        </h1>

        <p className="text-xs sm:text-xs text-slate-500 leading-relaxed font-sans max-w-sm mx-auto">
          The requested luxury catalog coordinates could not be retrieved. The link path may have expired or was deprecated. Try correcting your URL search parameters.
        </p>

        <div className="pt-2">
          <Link
            to="/category/all"
            className="w-full bg-slate-950 dark:bg-gradient-to-r dark:from-[#E2136E] dark:to-[#8C3494] text-white dark:text-white font-bold py-3.5 px-6 rounded-xl text-xs uppercase tracking-wider transition-all shadow hover:shadow-lg hover:opacity-90 flex items-center justify-center gap-1.5 cursor-pointer"
          >
            <span>Back to active catalog</span>
            <ChevronRight className="h-4 w-4" />
          </Link>
        </div>

        <p className="text-[10px] text-slate-400 font-mono">
          Ehan's Authenticated Guarantee Systems
        </p>
      </motion.div>

    </div>
  );
}
