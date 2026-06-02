import React, { useState } from "react";
import { useNavigate, useLocation } from "react-router-dom";
import { useApp } from "../context/AppContext";
import { Lock, Mail, User, Phone, ShieldCheck, HelpCircle, Eye, EyeOff, Key, RefreshCw, X } from "lucide-react";
import { motion } from "motion/react";

export default function LoginPage() {
  const { loginAdmin, logInCustomer, signUpCustomer, showToast, storeSettings } = useApp();
  const navigate = useNavigate();
  const location = useLocation();

  const [isSignUp, setIsSignUp] = useState((location.state as any)?.isSignUp || false);
  
  // Login fields
  const [username, setUsername] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  
  // Signup fields
  const [signUpName, setSignUpName] = useState("");
  const [signUpEmail, setSignUpEmail] = useState("");
  const [signUpPhone, setSignUpPhone] = useState("");
  const [signUpPassword, setSignUpPassword] = useState("");
  const [signUpConfirmPassword, setSignUpConfirmPassword] = useState("");
  const [showSignUpPassword, setShowSignUpPassword] = useState(false);
  const [showSignUpConfirmPassword, setShowSignUpConfirmPassword] = useState(false);

  // Recovery Engine states
  const [isRecoverOpen, setIsRecoverOpen] = useState(false);
  const [recoveryStage, setRecoveryStage] = useState<"search" | "otp" | "reset">("search");
  const [recoveryKey, setRecoveryKey] = useState("");
  const [recoveryFoundAccount, setRecoveryFoundAccount] = useState<any | null>(null);
  const [recoveryOTP, setRecoveryOTP] = useState("");
  const [recoveryEnteredOTP, setRecoveryEnteredOTP] = useState("");
  const [recoveryNewPassword, setRecoveryNewPassword] = useState("");
  const [recoveryConfirmPassword, setRecoveryConfirmPassword] = useState("");
  const [showRecoveryNewPassword, setShowRecoveryNewPassword] = useState(false);
  const [showRecoveryConfirmPassword, setShowRecoveryConfirmPassword] = useState(false);
  const [recoveryErrorText, setRecoveryErrorText] = useState("");
  const [recoverySuccessText, setRecoverySuccessText] = useState("");

  const [errorText, setErrorText] = useState("");

  const destination = (location.state as any)?.from?.pathname || "/";

  // Split store settings name dynamically 
  const words = (storeSettings?.storeName || "Ehan's World").split(" ");
  const lastWord = words.pop() || "";
  const mainPart = words.join(" ");

  const handleLoginSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setErrorText("");

    if (!username.trim() || !password.trim()) {
      setErrorText("Please fill out all credentials.");
      return;
    }

    // Automatically check for admin credentials first
    const isAdmin = loginAdmin(username, password);
    if (isAdmin) {
      showToast("Signed in securely as Store Owner.", "success");
      navigate("/admin", { replace: true });
      return;
    }

    // Try normal customer login
    const isCustomer = logInCustomer(username, password);
    if (isCustomer) {
      showToast(`Log in successful. Welcome to ${storeSettings?.storeName || "Ehan's World"}!`, "success");
      navigate(destination === "/admin" ? "/" : destination, { replace: true });
    } else {
      setErrorText("Invalid credentials. Please double check and try again.");
    }
  };

  const handleSignUpSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setErrorText("");

    if (!signUpName || !signUpEmail || !signUpPhone || !signUpPassword || !signUpConfirmPassword) {
      setErrorText("Please enter all required information.");
      return;
    }

    if (signUpPassword !== signUpConfirmPassword) {
      setErrorText("Passwords do not match. Please verify both password entries.");
      return;
    }

    const created = signUpCustomer(signUpEmail, signUpName, signUpPhone, signUpPassword);
    if (created) {
      showToast("Account created successfully!", "success");
      navigate("/");
    } else {
      setErrorText("Email address or phone number is already registered.");
    }
  };

  const handleLocateAccount = (e: React.FormEvent) => {
    e.preventDefault();
    setRecoveryErrorText("");
    setRecoverySuccessText("");

    if (!recoveryKey.trim()) {
      setRecoveryErrorText("Please enter your registered email or phone number.");
      return;
    }

    const listSaved: any[] = JSON.parse(localStorage.getItem("ehans_customer_accounts") || "[]");
    const account = listSaved.find(
      a => a.email?.toLowerCase() === recoveryKey.trim().toLowerCase() || a.phone === recoveryKey.trim()
    );

    if (!account) {
      setRecoveryErrorText("No registered account found with this email or phone number.");
      return;
    }

    // Account found! Generate simulated high-security OTP
    const generated = Math.floor(100000 + Math.random() * 900000).toString();
    setRecoveryOTP(generated);
    setRecoveryFoundAccount(account);
    setRecoveryStage("otp");
    setRecoverySuccessText(`A security verification PIN has been transmitted to ${account.email}`);
  };

  const handleVerifyRecoveryOTP = (e: React.FormEvent) => {
    e.preventDefault();
    setRecoveryErrorText("");

    if (recoveryEnteredOTP !== recoveryOTP) {
      setRecoveryErrorText("Invalid verification PIN. Please cross-verify and enter carefully.");
      return;
    }

    setRecoveryStage("reset");
    setRecoverySuccessText("Account verified! You can now specify a fresh active password.");
  };

  const handleUpdateRecoveredPassword = (e: React.FormEvent) => {
    e.preventDefault();
    setRecoveryErrorText("");

    if (!recoveryNewPassword || !recoveryConfirmPassword) {
      setRecoveryErrorText("Please enter your new password twice.");
      return;
    }

    if (recoveryNewPassword !== recoveryConfirmPassword) {
      setRecoveryErrorText("New passwords do not match. Please verify.");
      return;
    }

    // Save back to local storage list
    const listSaved: any[] = JSON.parse(localStorage.getItem("ehans_customer_accounts") || "[]");
    const index = listSaved.findIndex(a => a.id === recoveryFoundAccount.id);

    if (index !== -1) {
      listSaved[index].password = recoveryNewPassword;
      localStorage.setItem("ehans_customer_accounts", JSON.stringify(listSaved));
    }

    setRecoverySuccessText("Successfully reset! Proceeding to recheck active credentials...");
    showToast("Password updated successfully!", "success");

    setTimeout(() => {
      setIsRecoverOpen(false);
      setRecoveryStage("search");
      setRecoveryKey("");
      setRecoveryFoundAccount(null);
      setRecoveryOTP("");
      setRecoveryEnteredOTP("");
      setRecoveryNewPassword("");
      setRecoveryConfirmPassword("");
      setRecoverySuccessText("");
    }, 2200);
  };

  // Helper for dynamic input focus styles
  const handleFocus = (e: React.FocusEvent<HTMLInputElement>) => {
    e.target.style.boxShadow = `0 0 0 2px ${storeSettings?.accentColor || "#E2136E"}`;
  };

  const handleBlur = (e: React.FocusEvent<HTMLInputElement>) => {
    e.target.style.boxShadow = "none";
  };

  return (
    <div id="login-page-root" className="min-h-[75vh] flex items-center justify-center px-4 py-12">
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.5 }}
        className="bg-white dark:bg-slate-900 border border-slate-200/60 dark:border-slate-800/80 p-6 sm:p-8 rounded-3xl w-full max-w-md shadow-xl text-center space-y-6"
      >
        {/* LOGO & SIGN-IN HEADLINE */}
        <div className="space-y-4 flex flex-col items-center">
          <div className="flex items-center gap-2 select-none justify-center">
            <div className="relative flex items-center justify-center shrink-0 w-11 h-11">
               <img 
                 src="/src/assets/images/logo_bag_mascot_1779940252931.png" 
                 alt="Mascot Logo" 
                 className="object-contain max-h-full"
               />
            </div>
            <div className="flex flex-col text-left justify-center">
              <span className="font-display font-black tracking-tight text-base sm:text-lg text-slate-900 dark:text-white uppercase leading-tight">
                {mainPart} <span style={{ color: storeSettings?.accentColor || "#E2136E" }}>{lastWord}</span>
              </span>
              <span className="text-[7.5px] tracking-[0.1em] font-mono text-slate-400 dark:text-white/40 uppercase leading-none mt-0.5 whitespace-nowrap">
                WHERE SMILES MEET SHOPPING
              </span>
            </div>
          </div>

          <div className="space-y-1">
            <h2 className="text-xl sm:text-2xl font-extrabold font-display uppercase tracking-tight text-slate-900 dark:text-white">
              {isSignUp ? `Join ${storeSettings?.storeName || "Ehan's World"}` : "Sign In to Your Account"}
            </h2>
            <p className="text-[10px] tracking-widest font-mono text-slate-400 uppercase leading-none">
              {isSignUp ? "Create a premium collector account" : "Welcome back. Access your history and wishlist."}
            </p>
          </div>
        </div>

        {/* ERROR STATUS ALERT */}
        {errorText && (
          <div className="bg-rose-50 dark:bg-rose-950/25 text-rose-500 text-xs p-3 rounded-xl font-medium border border-rose-200/55 text-left leading-relaxed">
            {errorText}
          </div>
        )}

        {/* DYNAMIC FORM */}
        {!isSignUp ? (
          /* SIGN IN FORM (Clean User-Centric Design) */
          <form onSubmit={handleLoginSubmit} className="space-y-4 text-left">
            <div className="space-y-1.5">
              <label className="text-[10px] uppercase font-bold tracking-wider text-slate-400 block font-mono">
                Email Address or Phone
              </label>
              <div className="relative">
                <input
                  type="text"
                  placeholder="name@example.com or +8801..."
                  value={username}
                  onChange={(e) => setUsername(e.target.value)}
                  onFocus={handleFocus}
                  onBlur={handleBlur}
                  required
                  className="w-full bg-slate-100 dark:bg-slate-950 border-none rounded-xl py-3 pl-4 pr-10 text-xs text-slate-950 dark:text-white focus:outline-none transition-shadow"
                />
                <Mail className="absolute right-3.5 top-1/2 -translate-y-1/2 h-4 w-4 text-slate-400" />
              </div>
            </div>

            <div className="space-y-1.5">
              <div className="flex justify-between items-center">
                <label className="text-[10px] uppercase font-bold tracking-wider text-slate-400 block font-mono">
                  Password
                </label>
                <button
                  type="button"
                  onClick={() => {
                    setRecoveryStage("search");
                    setRecoveryKey("");
                    setRecoveryFoundAccount(null);
                    setRecoveryErrorText("");
                    setRecoverySuccessText("");
                    setIsRecoverOpen(true);
                  }}
                  style={{ color: storeSettings?.accentColor || "#E2136E" }}
                  className="text-[10px] font-bold text-right hover:underline focus:outline-none cursor-pointer"
                >
                  Forgot Password?
                </button>
              </div>
              <div className="relative">
                <input
                  type={showPassword ? "text" : "password"}
                  placeholder="Enter your password..."
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  onFocus={handleFocus}
                  onBlur={handleBlur}
                  required
                  className="w-full bg-slate-100 dark:bg-slate-950 border-none rounded-xl py-3 pl-4 pr-12 text-xs text-slate-950 dark:text-white focus:outline-none transition-shadow"
                />
                <button
                  type="button"
                  onClick={() => setShowPassword(!showPassword)}
                  className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-650 dark:text-slate-500 dark:hover:text-slate-300 cursor-pointer p-1 rounded-md flex items-center justify-center"
                >
                  {showPassword ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
                </button>
              </div>
            </div>

            <button
              type="submit"
              style={{ backgroundColor: storeSettings?.accentColor || "#E2136E" }}
              className="w-full text-white font-extrabold py-3 rounded-xl text-xs uppercase tracking-wider shadow-md hover:opacity-95 transition-all cursor-pointer active:scale-95 text-center"
            >
              Sign In
            </button>
          </form>
        ) : (
          /* SIGN UP FORM */
          <form onSubmit={handleSignUpSubmit} className="space-y-4 text-left">
            <div className="space-y-1.5">
              <label className="text-[10px] uppercase font-bold tracking-wider text-slate-400 block font-mono">
                Full Name
              </label>
              <div className="relative">
                <input
                  type="text"
                  placeholder="e.g. Imtiaz Mahim"
                  value={signUpName}
                  onChange={(e) => setSignUpName(e.target.value)}
                  onFocus={handleFocus}
                  onBlur={handleBlur}
                  required
                  className="w-full bg-slate-100 dark:bg-slate-950 border-none rounded-xl py-3 pl-4 pr-10 text-xs text-slate-950 dark:text-white focus:outline-none transition-shadow"
                />
                <User className="absolute right-3.5 top-1/2 -translate-y-1/2 h-4 w-4 text-slate-400" />
              </div>
            </div>

            <div className="space-y-1.5">
              <label className="text-[10px] uppercase font-bold tracking-wider text-slate-400 block font-mono">
                Email Address
              </label>
              <div className="relative">
                <input
                  type="email"
                  placeholder="name@example.com"
                  value={signUpEmail}
                  onChange={(e) => setSignUpEmail(e.target.value)}
                  onFocus={handleFocus}
                  onBlur={handleBlur}
                  required
                  className="w-full bg-slate-100 dark:bg-slate-950 border-none rounded-xl py-3 pl-4 pr-10 text-xs text-slate-950 dark:text-white focus:outline-none transition-shadow"
                />
                <Mail className="absolute right-3.5 top-1/2 -translate-y-1/2 h-4 w-4 text-slate-400" />
              </div>
            </div>

            <div className="space-y-1.5">
              <label className="text-[10px] uppercase font-bold tracking-wider text-slate-400 block font-mono">
                Mobile Number
              </label>
              <div className="relative">
                <input
                  type="tel"
                  placeholder="+8801XXXXXXXXX"
                  value={signUpPhone}
                  onChange={(e) => setSignUpPhone(e.target.value)}
                  onFocus={handleFocus}
                  onBlur={handleBlur}
                  required
                  className="w-full bg-slate-100 dark:bg-slate-950 border-none rounded-xl py-3 pl-4 pr-10 text-xs text-slate-950 dark:text-white focus:outline-none transition-shadow"
                />
                <Phone className="absolute right-3.5 top-1/2 -translate-y-1/2 h-4 w-4 text-slate-400" />
              </div>
            </div>

            <div className="space-y-1.5">
              <label className="text-[10px] uppercase font-bold tracking-wider text-slate-400 block font-mono">
                Choose Password
              </label>
              <div className="relative">
                <input
                  type={showSignUpPassword ? "text" : "password"}
                  placeholder="Choose password keys..."
                  value={signUpPassword}
                  onChange={(e) => setSignUpPassword(e.target.value)}
                  onFocus={handleFocus}
                  onBlur={handleBlur}
                  required
                  className="w-full bg-slate-100 dark:bg-slate-950 border-none rounded-xl py-3 pl-4 pr-12 text-xs text-slate-950 dark:text-white focus:outline-none transition-shadow"
                />
                <button
                  type="button"
                  onClick={() => setShowSignUpPassword(!showSignUpPassword)}
                  className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-650 dark:text-slate-500 dark:hover:text-slate-300 cursor-pointer p-1 rounded-md flex items-center justify-center"
                >
                  {showSignUpPassword ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
                </button>
              </div>
            </div>

            <div className="space-y-1.5">
              <label className="text-[10px] uppercase font-bold tracking-wider text-slate-400 block font-mono">
                Confirm Password
              </label>
              <div className="relative">
                <input
                  type={showSignUpConfirmPassword ? "text" : "password"}
                  placeholder="Re-enter password..."
                  value={signUpConfirmPassword}
                  onChange={(e) => setSignUpConfirmPassword(e.target.value)}
                  onFocus={handleFocus}
                  onBlur={handleBlur}
                  required
                  className="w-full bg-slate-100 dark:bg-slate-950 border-none rounded-xl py-3 pl-4 pr-12 text-xs text-slate-950 dark:text-white focus:outline-none transition-shadow"
                />
                <button
                  type="button"
                  onClick={() => setShowSignUpConfirmPassword(!showSignUpConfirmPassword)}
                  className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-650 dark:text-slate-500 dark:hover:text-slate-300 cursor-pointer p-1 rounded-md flex items-center justify-center"
                >
                  {showSignUpConfirmPassword ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
                </button>
              </div>
            </div>

            <button
              type="submit"
              style={{ backgroundColor: storeSettings?.accentColor || "#E2136E" }}
              className="w-full text-white font-extrabold py-3 rounded-xl text-xs uppercase tracking-wider shadow-md hover:opacity-95 transition-all cursor-pointer active:scale-95 text-center"
            >
              Register Account
            </button>
          </form>
        )}

        {/* MODE TOGGLER */}
        <div className="pt-4 border-t border-slate-100 dark:border-slate-800 text-center">
          <button
            onClick={() => {
              setIsSignUp(!isSignUp);
              setErrorText("");
            }}
            style={{ color: storeSettings?.accentColor || "#E2136E" }}
            className="text-xs hover:underline font-bold"
          >
            {isSignUp ? "Already have an account? Sign In" : "Don't have an account? Create one"}
          </button>
        </div>
      </motion.div>

      {/* FULLY FUNCTIONAL PASSWORD RECOVERY MODAL */}
      {isRecoverOpen && (
        <div className="fixed inset-0 bg-slate-950/60 backdrop-blur-sm z-50 flex items-center justify-center p-4">
          <motion.div 
            initial={{ opacity: 0, scale: 0.95 }}
            animate={{ opacity: 1, scale: 1 }}
            className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 w-full max-w-sm rounded-[24px] p-6 space-y-5 shadow-2xl relative overflow-hidden text-left animate-fadeIn"
          >
            {/* Modal Header */}
            <div className="flex justify-between items-center pb-2 border-b border-slate-100 dark:border-slate-800">
              <span className="text-xs uppercase tracking-wider font-extrabold text-slate-800 dark:text-slate-200 flex items-center gap-1.5 font-mono">
                <Key className="h-4 w-4" style={{ color: storeSettings?.accentColor || "#E2136E" }} /> 
                Account Recovery
              </span>
              <button
                type="button"
                onClick={() => {
                  setIsRecoverOpen(false);
                  setRecoveryStage("search");
                  setRecoveryKey("");
                  setRecoveryFoundAccount(null);
                  setRecoveryErrorText("");
                  setRecoverySuccessText("");
                }}
                className="text-slate-400 hover:text-slate-600 dark:hover:text-slate-200 cursor-pointer p-1 rounded-lg hover:bg-slate-50 dark:hover:bg-slate-800 transition"
              >
                <X className="h-4 w-4" />
              </button>
            </div>

            {/* Error notifications */}
            {recoveryErrorText && (
              <div className="bg-rose-50 dark:bg-rose-950/20 text-rose-500 p-2.5 rounded-xl text-[10px] font-bold border border-rose-200/20 dark:border-rose-900/30 leading-relaxed">
                ⚠ {recoveryErrorText}
              </div>
            )}

            {/* Success messages */}
            {recoverySuccessText && (
              <div className="bg-emerald-50 dark:bg-emerald-950/20 text-emerald-500 p-2.5 rounded-xl text-[10px] font-bold border border-emerald-250/20 leading-relaxed">
                ✓ {recoverySuccessText}
              </div>
            )}

            {/* Stage 1: LOCATING THE REGISTERED ACCOUNT */}
            {recoveryStage === "search" && (
              <form onSubmit={handleLocateAccount} className="space-y-4">
                <p className="text-[10px] text-slate-405 dark:text-slate-400 leading-normal font-sans">
                  Enter your registered account Email address or Mobile number to secure recovery context:
                </p>
                <div className="space-y-1.5">
                  <label className="text-[9px] uppercase font-bold text-slate-400 tracking-wider font-mono">Registered Identifier</label>
                  <div className="relative">
                    <input 
                      type="text" 
                      value={recoveryKey}
                      onChange={(e) => setRecoveryKey(e.target.value)}
                      placeholder="e.g. name@example.com or +8801..."
                      required
                      className="w-full bg-slate-50 dark:bg-slate-950 border-none rounded-xl py-3 pl-4 pr-10 text-xs text-slate-950 dark:text-white focus:outline-none"
                    />
                    <Mail className="absolute right-3.5 top-1/2 -translate-y-1/2 h-4 w-4 text-slate-400" />
                  </div>
                </div>

                <div className="flex gap-3 pt-2">
                  <button
                    type="button"
                    onClick={() => setIsRecoverOpen(false)}
                    className="flex-1 bg-slate-100 hover:bg-slate-200 dark:bg-slate-800 dark:hover:bg-slate-750 text-slate-700 dark:text-slate-300 py-2.5 rounded-xl text-[10px] font-bold uppercase tracking-wider transition-colors cursor-pointer"
                  >
                    Cancel
                  </button>
                  <button
                    type="submit"
                    style={{ backgroundColor: storeSettings?.accentColor || "#E2136E" }}
                    className="flex-1 text-white py-2.5 rounded-xl text-[10px] font-bold uppercase tracking-wider transition-opacity hover:opacity-95 cursor-pointer"
                  >
                    Locate Account
                  </button>
                </div>
              </form>
            )}

            {/* Stage 2: CONFIRMING SIMULATED Verification Pin */}
            {recoveryStage === "otp" && (
              <form onSubmit={handleVerifyRecoveryOTP} className="space-y-4">
                <p className="text-[10px] text-slate-405 dark:text-slate-400 leading-normal font-sans">
                  To continue securely, type in the generated transaction code we emitted:
                </p>

                <div className="bg-yellow-50 dark:bg-yellow-950/20 text-yellow-600 dark:text-yellow-400 p-3 rounded-xl border border-yellow-250/20 text-[10px] leading-relaxed">
                  <strong>Sandbox Core Simulator:</strong> A high-grade verification PIN has been emitted. Copy the simulated transaction token: <span className="font-mono font-black text-[#E2136E] underline tracking-widest">{recoveryOTP}</span>
                </div>

                <div className="space-y-1.5">
                  <label className="text-[9px] uppercase font-bold text-slate-400 tracking-wider text-center block font-mono">6-Digit Verification Pin</label>
                  <input 
                    type="text" 
                    maxLength={6}
                    value={recoveryEnteredOTP}
                    onChange={(e) => setRecoveryEnteredOTP(e.target.value.replace(/\D/g, ''))}
                    placeholder="------"
                    required
                    className="w-full text-center bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 rounded-xl py-2.5 text-base tracking-widest font-mono font-black text-slate-950 dark:text-white focus:outline-none"
                  />
                </div>

                <div className="flex gap-3 pt-2">
                  <button
                    type="button"
                    onClick={() => {
                      setRecoveryStage("search");
                      setRecoveryErrorText("");
                      setRecoverySuccessText("");
                    }}
                    className="flex-1 bg-slate-50 hover:bg-slate-100 dark:bg-slate-800 dark:hover:bg-slate-750 text-slate-700 dark:text-slate-300 py-2.5 rounded-xl text-[10px] font-bold uppercase tracking-wider transition-colors cursor-pointer"
                  >
                    Go Back
                  </button>
                  <button
                    type="submit"
                    style={{ backgroundColor: storeSettings?.accentColor || "#E2136E" }}
                    className="flex-1 text-white py-2.5 rounded-xl text-[10px] font-bold uppercase tracking-wider transition-opacity hover:opacity-95 cursor-pointer"
                  >
                    Verify PIN
                  </button>
                </div>
              </form>
            )}

            {/* Stage 3: RE-CONFIGURING NEW ACCOUNT PASSCODE */}
            {recoveryStage === "reset" && (
              <form onSubmit={handleUpdateRecoveredPassword} className="space-y-4">
                <p className="text-[10px] text-slate-405 dark:text-slate-400 leading-normal font-sans">
                  Complete authentication confirmation by stating your new active account passkey code:
                </p>

                <div className="space-y-1.5">
                  <label className="text-[9px] uppercase font-bold text-slate-400 tracking-wider font-mono">New Password</label>
                  <div className="relative">
                    <input 
                      type={showRecoveryNewPassword ? "text" : "password"}
                      value={recoveryNewPassword}
                      onChange={(e) => setRecoveryNewPassword(e.target.value)}
                      placeholder="Enter new password keys..."
                      required
                      className="w-full bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 rounded-xl py-3 pl-4 pr-12 text-xs text-slate-950 dark:text-white focus:outline-none"
                    />
                    <button
                      type="button"
                      onClick={() => setShowRecoveryNewPassword(!showRecoveryNewPassword)}
                      className="absolute right-3.5 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-600 dark:text-slate-500 dark:hover:text-slate-300 cursor-pointer p-1 rounded-md flex items-center justify-center animate-fadeIn"
                    >
                      {showRecoveryNewPassword ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
                    </button>
                  </div>
                </div>

                <div className="space-y-1.5">
                  <label className="text-[9px] uppercase font-bold text-slate-400 tracking-wider font-mono">Confirm New Password</label>
                  <div className="relative">
                    <input 
                      type={showRecoveryConfirmPassword ? "text" : "password"}
                      value={recoveryConfirmPassword}
                      onChange={(e) => setRecoveryConfirmPassword(e.target.value)}
                      placeholder="Confirm new password keys..."
                      required
                      className="w-full bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-805 rounded-xl py-3 pl-4 pr-12 text-xs text-slate-950 dark:text-white focus:outline-none"
                    />
                    <button
                      type="button"
                      onClick={() => setShowRecoveryConfirmPassword(!showRecoveryConfirmPassword)}
                      className="absolute right-3.5 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-600 dark:text-slate-500 dark:hover:text-slate-300 cursor-pointer p-1 rounded-md flex items-center justify-center animate-fadeIn"
                    >
                      {showRecoveryConfirmPassword ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
                    </button>
                  </div>
                </div>

                <button
                  type="submit"
                  style={{ backgroundColor: storeSettings?.accentColor || "#E2136E" }}
                  className="w-full text-white font-extrabold py-3 rounded-xl text-xs uppercase tracking-wider shadow-md hover:opacity-95 transition-all cursor-pointer active:scale-95 text-center block mt-2"
                >
                  Save passkey & Sign In
                </button>
              </form>
            )}

            <div className="text-[8.5px] uppercase font-mono tracking-widest text-[#E2136E] text-center font-black">
              🛡 SECURE SANDBOX AUTHENTICATION LAYER
            </div>
          </motion.div>
        </div>
      )}
    </div>
  );
}
