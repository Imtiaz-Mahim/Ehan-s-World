import React, { useState } from "react";
import { useApp } from "../context/AppContext";
import { useNavigate } from "react-router-dom";
import { Wrench, ShieldAlert, Sparkles, LogIn, ExternalLink, HelpCircle, Eye, EyeOff } from "lucide-react";

export default function MaintenancePage() {
  const { globalAnnouncement } = useApp();
  const navigate = useNavigate();
  const [secretPass, setSecretPass] = useState("");
  const [showBypassPass, setShowBypassPass] = useState(false);
  const [errorText, setErrorText] = useState("");

  const handleBypass = (e: React.FormEvent) => {
    e.preventDefault();
    if (secretPass === "admin123" || secretPass === "ehanadmin") {
      // Set mock token and reload
      sessionStorage.setItem("adminToken", "EHAN_BYPASS_" + Date.now());
      window.location.reload();
    } else {
      setErrorText("Invalid administrative staff bypass password.");
    }
  };

  return (
    <div id="maintenance-mode-viewport" className="min-h-screen bg-slate-950 text-white flex flex-col justify-between p-6 relative overflow-hidden">
      
      {/* Background radial overlays */}
      <div className="absolute inset-0 bg-radial from-[#E2136E]/10 to-transparent opacity-60 pointer-events-none" />
      <div className="absolute -left-20 -top-20 w-80 h-80 bg-[#8C3494]/10 rounded-full blur-3xl" />

      {/* Header bar */}
      <div className="flex justify-between items-center max-w-6xl mx-auto w-full z-10 border-b border-white/5 pb-4">
        <div className="space-y-1">
          <span className="text-sm font-black tracking-wider text-[#E2136E] uppercase font-display">
            EHAN'S E-COMMERCE
          </span>
          <span className="text-[8px] font-mono block tracking-[0.25em] text-slate-500 font-bold">
            BANGLADESH ELITE OUTPOST
          </span>
        </div>

        <button 
          onClick={() => navigate("/login")}
          className="text-[9px] font-bold font-mono text-slate-400 hover:text-white uppercase flex items-center gap-1 cursor-pointer"
        >
          <LogIn className="h-3.5 w-3.5" />
          <span>Staff Login portal</span>
        </button>
      </div>

      {/* Main message */}
      <div className="max-w-xl mx-auto text-center space-y-8 z-10 py-12">
        
        <div className="inline-flex items-center gap-2 bg-[#E2136E]/10 text-[#E2136E] border border-[#E2136E]/20 rounded-full px-4 py-1.5 text-[10px] font-bold font-mono uppercase tracking-wider animate-pulse leading-none">
          <Wrench className="h-4 w-4" />
          <span>STATION TEMPORARILY SECURED</span>
        </div>

        <div className="space-y-3">
          <h2 className="text-3xl sm:text-4xl font-black font-display tracking-tight leading-none text-white">
            Optimizing Warehouse Servers
          </h2>
          <p className="text-xs sm:text-sm text-slate-400 leading-relaxed font-sans">
            Our central GEC hub databases are undergoing active seasonal stock allocations. Front-end shopping operations are suspended while logistics queues are cleared. We will emerge shortly!
          </p>
        </div>

        {/* Announcement tape */}
        <div className="bg-white/5 border border-white/10 rounded-2xl p-4 text-xs font-mono text-slate-300 leading-relaxed space-y-1 text-left">
          <div className="font-bold text-[#E2136E] text-[10px] uppercase tracking-widest block font-mono">
            LOGISTICS BULLETIN:
          </div>
          <p>{globalAnnouncement}</p>
        </div>

        {/* Bypass Form */}
        <form onSubmit={handleBypass} className="bg-white/5 border border-white/5 p-5 rounded-2xl space-y-3.5 max-w-sm mx-auto">
          <div className="space-y-1 text-left">
            <label className="text-[9px] uppercase font-bold text-slate-500 font-mono tracking-wider block">
              Staff Bypass Credentials
            </label>
            <div className="relative">
              <input 
                type={showBypassPass ? "text" : "password"}
                placeholder="Enter administrative passcode"
                value={secretPass}
                onChange={(e) => setSecretPass(e.target.value)}
                className="w-full bg-[#030303] border-none text-xs rounded-xl py-2.5 pl-4 pr-10 focus:ring-1 focus:ring-[#E2136E] text-white"
              />
              <button
                type="button"
                onClick={() => setShowBypassPass(!showBypassPass)}
                className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-400 hover:text-white cursor-pointer p-1 rounded-md flex items-center justify-center"
              >
                {showBypassPass ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
              </button>
            </div>
          </div>
          {errorText && <div className="text-[10px] text-rose-500 font-mono">{errorText}</div>}
          <button 
            type="submit"
            className="w-full bg-[#E2136E] hover:opacity-90 py-2 rounded-xl text-[10px] font-mono tracking-widest uppercase font-bold text-white transition cursor-pointer"
          >
            VALIDATE LOGISTICS ACCESS
          </button>
        </form>

      </div>

      {/* Footer copyright */}
      <div className="text-center z-10 max-w-6xl mx-auto w-full border-t border-white/5 pt-4 text-[9px] font-mono text-slate-600">
        © {new Date().getFullYear()} EHAN'S BANGLADESH. ALL CHANNELS SECURED.
      </div>

    </div>
  );
}
