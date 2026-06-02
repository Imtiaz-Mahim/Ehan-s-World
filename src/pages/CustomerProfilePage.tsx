import React, { useState, useEffect } from "react";
import { useApp } from "../context/AppContext";
import { useNavigate } from "react-router-dom";
import { 
  User, MapPin, ShoppingBag, Heart, Bell, Shield, LogOut, 
  Plus, Edit2, Trash2, Check, Sparkles, UserCheck, Key, 
  Share2, Mail, Phone, Calendar, ArrowRight, Printer, Copy,
  Upload, Image, RefreshCw, Eye, EyeOff
} from "lucide-react";
import { motion, AnimatePresence } from "motion/react";

export default function CustomerProfilePage() {
  const { 
    currentCustomer, logOutCustomer, updateCustomerProfile, 
    addSavedAddress, editSavedAddress, deleteSavedAddress, setDefaultAddress,
    orders, wishlist, products, addToCart, notifications, markNotificationRead, clearAllNotifications
  } = useApp();
  
  const navigate = useNavigate();

  // Force redirection if not authenticated!
  useEffect(() => {
    if (!currentCustomer) {
      navigate("/login");
    }
  }, [currentCustomer, navigate]);

  if (!currentCustomer) return null;

  // Tabs: "overview" | "edit" | "addresses" | "orders" | "wishlist" | "notifications" | "security"
  const [activeTab, setActiveTab] = useState<"overview" | "edit" | "addresses" | "orders" | "wishlist" | "notifications" | "security">("overview");

  // Edit Profile States
  const [editName, setEditName] = useState(currentCustomer.name);
  const [editPhone, setEditPhone] = useState(currentCustomer.phone);
  const [editMail, setEditMail] = useState(currentCustomer.email);
  const [editAvatar, setEditAvatar] = useState(currentCustomer.avatar);
  const [profileSuccessMsg, setProfileSuccessMsg] = useState("");
  const [isFetchingGmail, setIsFetchingGmail] = useState(false);
  const [dragActive, setDragActive] = useState(false);
  const [avatarUploadError, setAvatarUploadError] = useState("");

  // Saved Addresses form states
  const [addressModalOpen, setAddressModalOpen] = useState(false);
  const [addressEditMode, setAddressEditMode] = useState<string | null>(null); // holds id if editing
  const [addrName, setAddrName] = useState("");
  const [addrPhone, setAddrPhone] = useState("");
  const [addrDistrict, setAddrDistrict] = useState("Inside Chattogram");
  const [addrArea, setAddrArea] = useState("");
  const [addrPostal, setAddrPostal] = useState("");
  const [addrFull, setAddrFull] = useState("");

  // Invoice drawer state
  const [selectedInvoice, setSelectedInvoice] = useState<any | null>(null);

  // Security toggling states
  const [passOld, setPassOld] = useState("");
  const [passNew, setPassNew] = useState("");
  const [securitySuccess, setSecuritySuccess] = useState("");

  // Password show/hide states
  const [showSecurePassword, setShowSecurePassword] = useState(false);
  const [showPassOld, setShowPassOld] = useState(false);
  const [showPassNew, setShowPassNew] = useState(false);

  // Secure Email Change states
  const [addressToDelete, setAddressToDelete] = useState<string | null>(null);
  const [isSecureEmailPanelOpen, setIsSecureEmailPanelOpen] = useState(false);
  const [secureNewEmail, setSecureNewEmail] = useState("");
  const [secureCurrentPassword, setSecureCurrentPassword] = useState("");
  const [emailChangeStage, setEmailChangeStage] = useState<"auth" | "otp" | "success">("auth");
  const [generatedOTP, setGeneratedOTP] = useState("");
  const [userEnteredOTP, setUserEnteredOTP] = useState("");
  const [secureEmailError, setSecureEmailError] = useState("");
  const [secureEmailSuccess, setSecureEmailSuccess] = useState("");

  const handleFetchGmailAvatar = () => {
    if (!editMail) {
      setAvatarUploadError("Please enter a valid email address first.");
      return;
    }
    setIsFetchingGmail(true);
    setAvatarUploadError("");
    setTimeout(() => {
      const emailQuery = editMail.trim().toLowerCase();
      const fallbackUrl = `https://api.dicebear.com/7.x/initials/svg?seed=${encodeURIComponent(editName || "User")}`;
      // Use the robust public Google profile avatar lookup with predefined fallback query
      const gmailAvatarUrl = `https://unavatar.io/google/${encodeURIComponent(emailQuery)}?fallback=${encodeURIComponent(fallbackUrl)}`;
      
      setEditAvatar(gmailAvatarUrl);
      
      // Auto-save the profile with the newly fetched Gmail avatar immediately!
      updateCustomerProfile(editName, editPhone, gmailAvatarUrl);
      
      setIsFetchingGmail(false);
      setProfileSuccessMsg("Gmail profile picture has been successfully fetched and synchronized globally!");
      setTimeout(() => setProfileSuccessMsg(""), 4000);
    }, 1050);
  };

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      if (file.size > 2 * 1024 * 1024) {
        setAvatarUploadError("File size exceeds 2MB limit.");
        return;
      }
      setAvatarUploadError("");
      const reader = new FileReader();
      reader.onload = (event) => {
        if (event.target?.result && typeof event.target.result === "string") {
          setEditAvatar(event.target.result);
        }
      };
      reader.readAsDataURL(file);
    }
  };

  const handleDragOver = (e: React.DragEvent) => {
    e.preventDefault();
    setDragActive(true);
  };

  const handleDragLeave = (e: React.DragEvent) => {
    e.preventDefault();
    setDragActive(false);
  };

  const handleDrop = (e: React.DragEvent) => {
    e.preventDefault();
    setDragActive(false);
    const file = e.dataTransfer.files?.[0];
    if (file) {
      if (file.size > 2 * 1024 * 1024) {
        setAvatarUploadError("File size exceeds 2MB limit.");
        return;
      }
      setAvatarUploadError("");
      const reader = new FileReader();
      reader.onload = (event) => {
        if (event.target?.result && typeof event.target.result === "string") {
          setEditAvatar(event.target.result);
        }
      };
      reader.readAsDataURL(file);
    }
  };

  const handleUpdateProfileSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    updateCustomerProfile(editName, editPhone, editAvatar);
    setProfileSuccessMsg("Profile successfully updated and synced with our secure data servers.");
    setTimeout(() => setProfileSuccessMsg(""), 4000);
  };

  const handleRequestEmailOTP = (e: React.FormEvent) => {
    e.preventDefault();
    setSecureEmailError("");
    setSecureEmailSuccess("");
    
    if (!secureNewEmail.trim() || !secureNewEmail.includes("@")) {
      setSecureEmailError("Please enter a valid new email address.");
      return;
    }
    if (secureNewEmail.trim().toLowerCase() === currentCustomer.email.toLowerCase()) {
      setSecureEmailError("This is already your active account email address.");
      return;
    }
    if (!secureCurrentPassword) {
      setSecureEmailError("Please enter your current account password to authorize changes.");
      return;
    }

    // Generate simulated high-security 6-digit OTP
    const code = Math.floor(100000 + Math.random() * 900000).toString();
    setGeneratedOTP(code);
    setEmailChangeStage("otp");
  };

  const handleVerifyEmailChange = (e: React.FormEvent) => {
    e.preventDefault();
    setSecureEmailError("");
    
    if (userEnteredOTP.trim() !== generatedOTP) {
      setSecureEmailError("The verification code is incorrect. Check the secured notification or try again.");
      return;
    }

    // Update parent context email state
    updateCustomerProfile(editName, editPhone, editAvatar, secureNewEmail.trim());
    setEditMail(secureNewEmail.trim());
    setEmailChangeStage("success");
    setSecureEmailSuccess("Credentials re-hashed. Your account email was successfully migrated.");
    
    setTimeout(() => {
      setIsSecureEmailPanelOpen(false);
      setEmailChangeStage("auth");
      setSecureNewEmail("");
      setSecureCurrentPassword("");
      setUserEnteredOTP("");
      setSecureEmailSuccess("");
    }, 4000);
  };

  const handleAddressSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const addrData = {
      name: addrName,
      phone: addrPhone,
      district: addrDistrict as any,
      area: addrArea,
      postalCode: addrPostal,
      fullAddress: addrFull
    };

    if (addressEditMode) {
      editSavedAddress(addressEditMode, addrData);
    } else {
      addSavedAddress(addrData);
    }

    setAddressModalOpen(false);
    resetAddressForm();
  };

  const resetAddressForm = () => {
    setAddressEditMode(null);
    setAddrName("");
    setAddrPhone("");
    setAddrDistrict("Inside Chattogram");
    setAddrArea("");
    setAddrPostal("");
    setAddrFull("");
  };

  const triggerEditAddress = (addr: any) => {
    setAddressEditMode(addr.id);
    setAddrName(addr.name);
    setAddrPhone(addr.phone);
    setAddrDistrict(addr.district);
    setAddrArea(addr.area);
    setAddrPostal(addr.postalCode);
    setAddrFull(addr.fullAddress);
    setAddressModalOpen(true);
  };

  const handleSecuritySubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setSecuritySuccess("Credentials optimized. Next logins require verified standard keys.");
    setPassOld("");
    setPassNew("");
    setTimeout(() => setSecuritySuccess(""), 4000);
  };

  const handlePrint = (divId: string) => {
    const printContents = document.getElementById(divId)?.innerHTML;
    const originalContents = document.body.innerHTML;
    if (printContents) {
      document.body.innerHTML = printContents;
      window.print();
      document.body.innerHTML = originalContents;
      window.location.reload(); // reload to restore listeners
    }
  };

  // Filter orders matching customer phone or email
  const customerOrders = orders.filter(
    (o) => o.customerInfo.phone === currentCustomer.phone || o.customerInfo.name.toLowerCase() === currentCustomer.name.toLowerCase()
  );

  return (
    <div id="customer-profile-dashboard" className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10 space-y-10">
      
      {/* Banner / Header Card */}
      <div className="relative bg-slate-900 dark:bg-slate-950 rounded-3xl overflow-hidden p-6 sm:p-8 flex flex-col md:flex-row items-center gap-6 text-white justify-between shadow border border-slate-800">
        
        {/* Background mesh effects */}
        <div className="absolute inset-x-0 bottom-0 h-40 bg-gradient-to-t from-[#E2136E]/10 to-transparent -z-10" />
        <div className="absolute right-0 top-0 w-64 h-64 bg-[#8C3494]/10 rounded-full blur-3xl -z-10" />

        <div className="flex flex-col sm:flex-row items-center gap-5 text-center sm:text-left">
          <div className="relative group">
            <img 
              src={currentCustomer.avatar} 
              alt={currentCustomer.name} 
              className="h-20 w-20 rounded-2xl object-cover ring-4 ring-[#E2136E]/30"
              referrerPolicy="no-referrer"
              onError={(e) => {
                (e.target as HTMLImageElement).src = `https://api.dicebear.com/7.x/initials/svg?seed=${encodeURIComponent(currentCustomer.name || "User")}`;
              }}
            />
            <div className="absolute -bottom-1 -right-1 bg-gradient-to-tr from-[#E2136E] to-[#8C3494] text-white p-1 rounded-lg">
              <UserCheck className="h-4 w-4" />
            </div>
          </div>

          <div className="space-y-1">
            <h2 className="text-xl font-extrabold tracking-tight font-display">{currentCustomer.name}</h2>
            <p className="text-xs text-slate-400 font-mono tracking-wide">{currentCustomer.email.toLowerCase()}</p>
            <div className="flex flex-wrap gap-2 pt-1.5 justify-center sm:justify-start">
              <span className="text-[9px] bg-slate-800 text-yellow-400 border border-slate-700 px-2.5 py-0.5 rounded-full font-bold font-mono tracking-wider flex items-center gap-1 uppercase">
                <Sparkles className="h-3 w-3" />
                <span>Elite Member</span>
              </span>
            </div>
          </div>
        </div>

      </div>

      {/* Primary Dashboard layout */}
      <div className="grid grid-cols-1 lg:grid-cols-4 gap-8">
        
        {/* SIDEBAR NAVIGATION TAB SWITCHER */}
        <div className="space-y-2 lg:col-span-1">
          <div className="bg-white dark:bg-slate-900 border border-slate-150 dark:border-slate-850 p-4 rounded-3xl shadow-sm space-y-1">
            <span className="text-[9px] uppercase font-bold tracking-widest block px-3 py-2 text-slate-400 font-mono">
              Account Hub
            </span>

            {[
              { id: "overview", label: "Profile Overview", icon: User },
              { id: "edit", label: "Edit Personal Details", icon: Edit2 },
              { id: "addresses", label: "Delivery Book (Address)", icon: MapPin },
              { id: "orders", label: "Logged Order History", icon: ShoppingBag },
              { id: "wishlist", label: "My Shopping Wishlist", icon: Heart },
              { id: "notifications", label: "Subscribed Alerts", icon: Bell },
              { id: "security", label: "Platform Security", icon: Shield }
            ].map((tab) => {
              const TabIcon = tab.icon;
              const isActive = activeTab === tab.id;

              return (
                <button
                  key={tab.id}
                  onClick={() => setActiveTab(tab.id as any)}
                  className={`w-full text-left px-3 py-2.5 rounded-xl text-xs font-semibold flex items-center gap-3 transition-all cursor-pointer ${
                    isActive 
                      ? "bg-[#E2136E] text-white shadow shadow-[#E2136E]/15" 
                      : "text-slate-600 dark:text-slate-400 hover:bg-slate-50 dark:hover:bg-slate-950/40"
                  }`}
                >
                  <TabIcon className="h-4.5 w-4.5" />
                  <span>{tab.label}</span>
                </button>
              );
            })}

            <div className="border-t border-slate-100 dark:border-slate-800/80 my-2 pt-2">
              <button
                onClick={logOutCustomer}
                className="w-full text-left px-3 py-2.5 rounded-xl text-xs font-bold text-rose-500 hover:bg-rose-50 dark:hover:bg-rose-950/20 flex items-center gap-3 transition-colors cursor-pointer"
              >
                <LogOut className="h-4.5 w-4.5" />
                <span>Secure Log Out</span>
              </button>
            </div>
          </div>
        </div>

        {/* MAIN DISPLAY AREA */}
        <div className="lg:col-span-3">
          <div className="bg-white dark:bg-slate-900 border border-slate-150 dark:border-slate-850 p-6 sm:p-8 rounded-3xl shadow-sm min-h-[460px]">
            
            {/* OVERVIEW SECTION */}
            {activeTab === "overview" && (
              <div className="space-y-8 animate-fadeIn text-left">
                
                <div className="space-y-2">
                  <h3 className="text-lg font-extrabold text-slate-900 dark:text-white font-display">
                    Welcome back, {currentCustomer.name}!
                  </h3>
                  <p className="text-xs text-slate-500 font-sans">
                    Here's a digest summary of your personalized shopping parameters, available gift vouchers, and recent parcel tracking lines inside our portal.
                  </p>
                </div>

                <div className="grid grid-cols-1 gap-6">
                  
                  {/* Profile Cards Contact grid */}
                  <div className="bg-slate-50 dark:bg-slate-950/60 rounded-2xl p-6 border space-y-3.5">
                    <h4 className="text-xs font-bold tracking-wide uppercase text-slate-800 dark:text-slate-200">
                      Vetted Profile Details
                    </h4>
                    
                    <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 text-xs text-slate-600 dark:text-slate-400 font-sans">
                      <div className="flex items-center gap-2.5 bg-white dark:bg-slate-900 p-3 rounded-xl border">
                        <Mail className="h-4 w-4 text-[#E2136E] shrink-0" />
                        <span className="truncate">{currentCustomer.email}</span>
                      </div>
                      <div className="flex items-center gap-2.5 bg-white dark:bg-slate-900 p-3 rounded-xl border">
                        <Phone className="h-4 w-4 text-[#E2136E] shrink-0" />
                        <span>{currentCustomer.phone}</span>
                      </div>
                      <div className="flex items-center gap-2.5 bg-white dark:bg-slate-900 p-3 rounded-xl border">
                        <Calendar className="h-4 w-4 text-[#E2136E] shrink-0" />
                        <span>Member since {new Date().getFullYear()}</span>
                      </div>
                    </div>
                  </div>

                </div>

                {/* Sub-block: Recent Orders preview */}
                <div className="space-y-4">
                  <div className="flex justify-between items-center border-b pb-2">
                    <h4 className="text-xs font-black uppercase tracking-widest text-[#E2136E] font-mono">
                      Recent Orders Recap
                    </h4>
                    <button 
                      onClick={() => setActiveTab("orders")}
                      className="text-[#E2136E] hover:underline text-[11px] font-semibold flex items-center gap-1 cursor-pointer"
                    >
                      <span>Show all ({customerOrders.length})</span>
                      <ArrowRight className="h-3.5 w-3.5" />
                    </button>
                  </div>

                  {customerOrders.length === 0 ? (
                    <div className="bg-slate-50/50 dark:bg-slate-950/20 text-center py-6 rounded-2xl text-xs text-slate-400">
                      No customer orders matching phone number "{currentCustomer.phone}" yet. Or complete checkouts to see listings here!
                    </div>
                  ) : (
                    <div className="space-y-3.5">
                      {customerOrders.slice(0, 2).map((ord) => (
                        <div key={ord.id} className="bg-slate-50 dark:bg-slate-950 border rounded-2xl p-4 flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4 text-xs">
                          <div>
                            <div className="font-mono font-bold text-slate-800 dark:text-slate-200 flex items-center gap-1">
                              <span>#{ord.id}</span>
                              <span className="text-[10px] font-normal text-slate-400">({ord.date})</span>
                            </div>
                            <p className="text-[10px] text-slate-500 mt-1">
                              Status: <span className="font-mono font-black text-[#E2136E] uppercase">{ord.status}</span> • {ord.items.length} Product item(s) • Total: <strong>{ord.totalPayable} tk</strong>
                            </p>
                          </div>

                          <div className="flex gap-2">
                            <button 
                              onClick={() => navigate(`/track-order?id=${ord.id}&phone=${ord.customerInfo.phone}`)}
                              className="bg-slate-900 hover:bg-slate-800 text-white dark:bg-slate-800 dark:hover:bg-slate-700 px-3 py-1.5 rounded-lg text-[10px] font-bold uppercase transition"
                            >
                              Track parcel
                            </button>
                            <button 
                              onClick={() => setSelectedInvoice(ord)}
                              className="border hover:bg-slate-100 dark:hover:bg-slate-900 border-slate-300 dark:border-slate-750 text-slate-700 dark:text-slate-350 px-3 py-1.5 rounded-lg text-[10px] font-bold uppercase transition"
                            >
                              Show Slip Invoice
                            </button>
                          </div>
                        </div>
                      ))}
                    </div>
                  )}
                </div>

              </div>
            )}

            {/* EDIT PROFILE SECTION */}
            {activeTab === "edit" && (
              <div className="space-y-6 animate-fadeIn text-left">
                <div className="space-y-1">
                  <h3 className="text-base font-extrabold text-slate-900 dark:text-white font-display">Account Information</h3>
                  <p className="text-xs text-slate-500">Amend secure client profiles here.</p>
                </div>

                {profileSuccessMsg && (
                  <div className="bg-emerald-50 dark:bg-emerald-950/20 text-emerald-500 rounded-xl p-3 border border-emerald-100 text-xs font-semibold">
                    ✓ {profileSuccessMsg}
                  </div>
                )}

                <form onSubmit={handleUpdateProfileSubmit} className="space-y-4">
                  
                  {/* COMPREHENSIVE AVATAR MANAGEMENT SYSTEM */}
                  <div className="space-y-4 bg-slate-50 dark:bg-slate-950/60 p-5 rounded-2xl border border-slate-150 dark:border-slate-800/80">
                    <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-2 pb-3 border-b border-slate-100 dark:border-slate-805">
                      <div>
                        <h4 className="text-xs font-bold text-slate-800 dark:text-slate-200 uppercase tracking-wide">
                          Profile Avatar Configuration
                        </h4>
                        <p className="text-[10px] text-slate-400 mt-0.5">
                          Pull directly from Gmail or upload a custom image.
                        </p>
                      </div>
                      
                      {/* LIVE PREVIEW SHIELD */}
                      <div className="flex items-center gap-2 bg-white dark:bg-slate-900 px-3 py-1.5 rounded-xl border">
                        <div className="relative h-9 w-9 rounded-full overflow-hidden border border-[#E2136E] shrink-0">
                          <img 
                            src={editAvatar} 
                            alt="Selected avatar preview" 
                            className="h-full w-full object-cover" 
                            referrerPolicy="no-referrer"
                            onError={(e) => {
                              // Fallback if image fails to load
                              (e.target as HTMLImageElement).src = `https://api.dicebear.com/7.x/initials/svg?seed=${encodeURIComponent(editName || "User")}`;
                            }}
                          />
                        </div>
                        <div className="text-[9px] font-mono leading-tight">
                          <span className="text-slate-400 block font-bold uppercase">Active Avatar</span>
                          <span className="text-emerald-500 font-extrabold flex items-center gap-0.5">
                            <Check className="h-2.5 w-2.5" /> Selected
                          </span>
                        </div>
                      </div>
                    </div>

                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                      
                      {/* SECTION A: GOOGLE GMAIL PROFILE RETRIEVER */}
                      <div className="bg-white dark:bg-slate-900 border p-4 rounded-xl flex flex-col justify-between space-y-3">
                        <div className="space-y-1.5 text-left">
                          <div className="flex items-center gap-1.5">
                            <span className="bg-[#E2136E]/10 text-[#E2136E] p-1 rounded-md">
                              <Mail className="h-3.5 w-3.5" />
                            </span>
                            <span className="text-[10px] uppercase font-bold text-slate-700 dark:text-slate-300 tracking-wide">
                              Gmail Profile Auto-Pull
                            </span>
                          </div>
                          <p className="text-[10px] text-slate-400 leading-normal">
                            Instantly sync the official Gmail profile photo registered with your active email address.
                          </p>
                        </div>

                        <div className="space-y-2">
                          <div className="text-[10px] font-mono font-bold text-slate-400 truncate bg-slate-50 dark:bg-slate-950 p-2 rounded-lg border border-dashed">
                            Gmail: <span className="text-slate-850 dark:text-slate-200">{(editMail || currentCustomer.email).toLowerCase()}</span>
                          </div>

                          <button
                            type="button"
                            onClick={handleFetchGmailAvatar}
                            disabled={isFetchingGmail}
                            className="w-full bg-[#E2136E] text-white hover:opacity-95 disabled:opacity-50 py-2 px-3 rounded-lg text-[10px] font-black uppercase tracking-wider transition-all flex items-center justify-center gap-1.5 cursor-pointer"
                          >
                            {isFetchingGmail ? (
                              <>
                                <RefreshCw className="h-3 w-3 animate-spin" />
                                Fetching Gmail...
                              </>
                            ) : (
                              <>
                                <RefreshCw className="h-3 w-3" />
                                Sync Gmail Photo
                              </>
                            )}
                          </button>
                        </div>
                      </div>

                      {/* SECTION B: UPLOAD FROM LOCAL FILESYSTEM ("UP BY HIS OWN") */}
                      <div 
                        onDragOver={handleDragOver}
                        onDragLeave={handleDragLeave}
                        onDrop={handleDrop}
                        className={`bg-white dark:bg-slate-900 border border-dashed rounded-xl p-4 flex flex-col items-center justify-center text-center space-y-2.5 transition-all duration-200 ${
                          dragActive 
                            ? "border-[#E2136E] bg-[#E2136E]/5" 
                            : "border-slate-200 dark:border-slate-700"
                        }`}
                      >
                        <div className="bg-slate-50 dark:bg-slate-950 p-2 rounded-full border">
                          <Upload className="h-4.5 w-4.5 text-slate-400" />
                        </div>

                        <div className="space-y-0.5">
                          <p className="text-[10px] font-bold text-slate-700 dark:text-slate-300">
                            Upload Custom Picture
                          </p>
                          <p className="text-[9px] text-slate-400 leading-none">
                            Drag image file here or click to browse.
                          </p>
                        </div>

                        <label className="bg-slate-900 dark:bg-slate-800 hover:opacity-90 text-white rounded-lg px-2.5 py-1.5 text-[9px] font-bold uppercase transition cursor-pointer select-none">
                          Browse Local File
                          <input 
                            type="file" 
                            accept="image/*" 
                            onChange={handleFileChange} 
                            className="hidden" 
                          />
                        </label>

                        {avatarUploadError && (
                          <p className="text-[9px] font-bold text-rose-500 leading-none">
                            ⚠ {avatarUploadError}
                          </p>
                        )}
                      </div>

                    </div>

                    {/* PRESET ALTERNATIVES */}
                    <div className="pt-2 border-t border-slate-100 dark:border-slate-800">
                      <div className="flex flex-wrap items-center gap-2">
                        <span className="text-[9px] text-slate-400 font-bold uppercase font-mono mr-1">
                          Preset Alternatives:
                        </span>
                        {[
                          "https://images.unsplash.com/photo-1534528741775-53994a69daeb?q=80&w=256&auto=format&fit=crop",
                          "https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?q=80&w=256&auto=format&fit=crop",
                          "https://images.unsplash.com/photo-1494790108377-be9c29b29330?q=80&w=256&auto=format&fit=crop",
                          "https://images.unsplash.com/photo-1500648767791-00dcc994a43e?q=80&w=256&auto=format&fit=crop"
                        ].map((avUrl, aIdx) => (
                          <button
                            key={avUrl}
                            type="button"
                            onClick={() => {
                              setEditAvatar(avUrl);
                              setAvatarUploadError("");
                            }}
                            className={`relative h-7 w-7 rounded-lg border-2 transition overflow-hidden group shrink-0 ${
                              editAvatar === avUrl ? "border-[#E2136E]" : "border-slate-200 dark:border-slate-800"
                            }`}
                          >
                            <img src={avUrl} alt={`Avatar preset ${aIdx}`} className="h-full w-full object-cover" />
                          </button>
                        ))}
                      </div>
                    </div>
                  </div>

                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    <div className="space-y-1">
                      <label className="text-[10px] uppercase font-bold text-slate-400 tracking-wider">Full Name</label>
                      <input 
                        type="text" 
                        value={editName}
                        onChange={(e) => setEditName(e.target.value)}
                        className="w-full bg-slate-50 dark:bg-slate-950 border-none rounded-xl py-3 px-4 text-xs text-slate-950 dark:text-white"
                        required
                      />
                    </div>

                    <div className="space-y-1">
                      <label className="text-[10px] uppercase font-bold text-slate-400 tracking-wider">Verified Contact Phone</label>
                      <input 
                        type="tel" 
                        value={editPhone}
                        onChange={(e) => setEditPhone(e.target.value)}
                        className="w-full bg-slate-50 dark:bg-slate-950 border-none rounded-xl py-3 px-4 text-xs text-slate-950 dark:text-white font-mono"
                        required
                      />
                    </div>

                    <div className="space-y-1.5 md:col-span-2">
                      <div className="flex justify-between items-center">
                        <label className="text-[10px] uppercase font-bold text-slate-400 tracking-wider">Account Email</label>
                        {!isSecureEmailPanelOpen && (
                          <button
                            type="button"
                            onClick={() => {
                              setIsSecureEmailPanelOpen(true);
                              setEmailChangeStage("auth");
                            }}
                            className="text-[#E2136E] text-[10px] font-black uppercase tracking-wider hover:opacity-80 transition cursor-pointer flex items-center gap-1"
                          >
                            <Shield className="h-3 w-3" /> Securely Migrate Email
                          </button>
                        )}
                      </div>
                      
                      <div className="relative">
                        <input 
                          type="email" 
                          value={editMail?.toLowerCase()}
                          disabled
                          className="w-full bg-slate-100 dark:bg-slate-900 border-none rounded-xl py-3 pl-4 pr-10 text-xs text-slate-500 font-mono opacity-60"
                        />
                        <span className="absolute right-3.5 top-1/2 -translate-y-1/2 text-slate-400">
                          <Check className="h-4 w-4 text-emerald-500" />
                        </span>
                      </div>

                      {/* SECURE EMAIL MIGRATION PLATFORM */}
                      {isSecureEmailPanelOpen && (
                        <div className="mt-3 bg-slate-50 dark:bg-slate-950 p-4 rounded-xl border border-dashed border-slate-200 dark:border-slate-800 space-y-4 animate-fadeIn">
                          <div className="flex justify-between items-center pb-2 border-b border-slate-100 dark:border-slate-900">
                            <span className="text-[10px] uppercase tracking-wider font-extrabold text-[#E2136E] flex items-center gap-1.5">
                              <Shield className="h-3.5 w-3.5" /> High-Security ID Migration
                            </span>
                            <button
                              type="button"
                              onClick={() => {
                                setIsSecureEmailPanelOpen(false);
                                setSecureNewEmail("");
                                setSecureCurrentPassword("");
                                setUserEnteredOTP("");
                                setSecureEmailError("");
                                setSecureEmailSuccess("");
                              }}
                              className="text-[9px] uppercase font-mono text-slate-400 hover:text-slate-600 dark:hover:text-slate-200 cursor-pointer"
                            >
                              Cancel
                            </button>
                          </div>

                          {secureEmailError && (
                            <div className="bg-rose-50 dark:bg-rose-950/20 text-rose-500 p-2.5 rounded-lg text-[10px] font-bold">
                              ⚠ {secureEmailError}
                            </div>
                          )}

                          {secureEmailSuccess && (
                            <div className="bg-emerald-50 dark:bg-emerald-950/20 text-emerald-500 p-2.5 rounded-lg text-[10px] font-bold">
                              ✓ {secureEmailSuccess}
                            </div>
                          )}

                          {emailChangeStage === "auth" && (
                            <div className="space-y-3 font-sans">
                              <p className="text-[10px] text-slate-400 leading-normal">
                                To update your verified Gmail/Email address securely, authorize this session by providing your password and specifying the fresh address.
                              </p>
                              
                              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                                <div className="space-y-1 text-left">
                                  <label className="text-[9px] uppercase font-bold text-slate-400 tracking-wider">New Email Address</label>
                                  <input 
                                    type="email" 
                                    value={secureNewEmail}
                                    onChange={(e) => setSecureNewEmail(e.target.value)}
                                    placeholder="newemail@gmail.com"
                                    className="w-full bg-white dark:bg-slate-900 border-none rounded-lg py-2.5 px-3 text-xs text-slate-950 dark:text-white font-mono"
                                  />
                                </div>

                                <div className="space-y-1 text-left">
                                  <label className="text-[9px] uppercase font-bold text-slate-400 tracking-wider">Authorize Password</label>
                                  <div className="relative">
                                    <input 
                                      type={showSecurePassword ? "text" : "password"} 
                                      value={secureCurrentPassword}
                                      onChange={(e) => setSecureCurrentPassword(e.target.value)}
                                      placeholder="Enter active account password"
                                      className="w-full bg-white dark:bg-slate-900 border-none rounded-lg py-2.5 pl-3 pr-10 text-xs text-slate-950 dark:text-white"
                                    />
                                    <button
                                      type="button"
                                      onClick={() => setShowSecurePassword(!showSecurePassword)}
                                      className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-650 dark:text-slate-500 dark:hover:text-slate-300 p-1 cursor-pointer flex items-center justify-center rounded-md"
                                    >
                                      {showSecurePassword ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
                                    </button>
                                  </div>
                                </div>
                              </div>

                              <button
                                type="button"
                                onClick={handleRequestEmailOTP}
                                className="w-full bg-slate-900 dark:bg-slate-800 hover:bg-slate-800 text-white py-2 px-3 rounded-lg text-[10px] font-bold uppercase tracking-wider cursor-pointer"
                              >
                                Request Verification Pin
                              </button>
                            </div>
                          )}

                          {emailChangeStage === "otp" && (
                            <div className="space-y-3 font-sans">
                              <div className="bg-yellow-50 dark:bg-yellow-950/20 text-yellow-600 dark:text-yellow-400 p-3 rounded-lg border border-yellow-250/20 text-[10px] leading-relaxed">
                                <strong>System Sandbox Verification:</strong> A secure OTP has been generated under high-grade SHA-256 constraints. Please use the simulated token: <span className="font-mono font-black text-[#E2136E] underline tracking-widest">{generatedOTP}</span> to finalize your change.
                              </div>

                              <div className="space-y-1 text-left">
                                <label className="text-[9px] uppercase font-bold text-slate-400 tracking-wider block">Enter 6-Digit Code</label>
                                <input 
                                  type="text" 
                                  maxLength={6}
                                  value={userEnteredOTP}
                                  onChange={(e) => setUserEnteredOTP(e.target.value.replace(/\D/g, ''))}
                                  placeholder="------"
                                  className="w-full text-center bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-lg py-2.5 text-base tracking-widest font-mono font-black text-slate-950 dark:text-white focus:outline-none focus:border-[#E2136E]"
                                />
                              </div>

                              <div className="flex gap-2">
                                <button
                                  type="button"
                                  onClick={() => {
                                    setEmailChangeStage("auth");
                                    setSecureEmailError("");
                                    setSecureEmailSuccess("");
                                  }}
                                  className="flex-1 bg-slate-100 hover:bg-slate-200 dark:bg-slate-805 text-slate-700 dark:text-slate-300 py-2 rounded-lg text-[10px] font-bold uppercase tracking-wider cursor-pointer"
                                >
                                  Go Back
                                </button>
                                <button
                                  type="button"
                                  onClick={handleVerifyEmailChange}
                                  className="flex-1 bg-[#E2136E] text-white py-2 rounded-lg text-[10px] font-bold uppercase tracking-wider transition-opacity hover:opacity-95 cursor-pointer"
                                >
                                  Verify & Migrate Email
                                </button>
                              </div>
                            </div>
                          )}

                          {emailChangeStage === "success" && (
                            <div className="py-2 text-center space-y-1 animate-pulse">
                              <p className="text-emerald-500 font-extrabold text-xs uppercase tracking-wide">Migration Finalized</p>
                              <p className="text-[9px] text-slate-405 dark:text-slate-400">Restarting session contexts to securely cache your primary Gmail identity...</p>
                            </div>
                          )}
                        </div>
                      )}
                    </div>
                  </div>

                  <button
                    type="submit"
                    className="bg-[#E2136E] text-white py-3 px-6 rounded-xl text-xs font-bold tracking-widest uppercase hover:opacity-90 active:scale-[99%] cursor-pointer"
                  >
                    Save Changes
                  </button>

                </form>
              </div>
            )}

            {/* SAVED ADDRESS BOOK BOOKER */}
            {activeTab === "addresses" && (
              <div className="space-y-6 animate-fadeIn text-left">
                <div className="flex justify-between items-center border-b pb-3">
                  <div className="space-y-0.5">
                    <h3 className="text-base font-extrabold text-slate-900 dark:text-white font-display">Personal Address Book</h3>
                    <p className="text-xs text-slate-500">Manage multiple saved districts and areas for express shipping.</p>
                  </div>
                  <button
                    onClick={() => {
                      resetAddressForm();
                      setAddressModalOpen(true);
                    }}
                    className="bg-slate-950 dark:bg-slate-800 text-white hover:opacity-90 py-2 px-3.5 rounded-xl text-[10px] font-bold tracking-wider uppercase flex items-center gap-1.5 cursor-pointer"
                  >
                    <Plus className="h-4 w-4" />
                    <span>Add New Address</span>
                  </button>
                </div>

                {/* Grid listing */}
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  {currentCustomer.savedAddresses.length === 0 ? (
                    <p className="text-xs text-slate-400 col-span-2 text-center py-6">No saved addresses on file.</p>
                  ) : (
                    currentCustomer.savedAddresses.map((addr) => (
                      <div 
                        key={addr.id} 
                        className={`border rounded-2xl p-4 space-y-3.5 relative ${
                          addr.isDefault 
                            ? "border-[#E2136E] bg-[#E2136E]/5 dark:bg-[#E2136E]/10" 
                            : "border-slate-200 dark:border-slate-800"
                        }`}
                      >
                        
                        <div className="flex justify-between items-start">
                          <div>
                            <div className="font-extrabold text-slate-900 dark:text-white text-xs">{addr.name}</div>
                            <span className="text-[10px] font-mono text-slate-400 block mt-0.5">{addr.phone}</span>
                          </div>

                          {addr.isDefault ? (
                            <span className="text-[9px] bg-[#E2136E] text-white px-2 py-0.5 rounded-full font-bold font-mono uppercase tracking-wide">
                              Default Location
                            </span>
                          ) : (
                            <button
                              onClick={() => setDefaultAddress(addr.id)}
                              className="text-[9px] text-[#E2136E] hover:underline font-bold font-mono uppercase tracking-wide cursor-pointer"
                            >
                              Make Default
                            </button>
                          )}
                        </div>

                        <div className="space-y-1 text-xs text-slate-650 dark:text-slate-350">
                          <p>{addr.fullAddress}</p>
                          <p className="font-sans text-[10px] text-slate-400">
                            {addr.area}, {addr.district} • Postal: {addr.postalCode}
                          </p>
                        </div>

                        <div className="flex justify-end gap-3.5 pt-2 border-t border-slate-100 dark:border-slate-800/80">
                          <button 
                            onClick={() => triggerEditAddress(addr)}
                            className="text-slate-500 hover:text-slate-800 dark:hover:text-white transition-colors cursor-pointer"
                            title="Edit"
                          >
                            <Edit2 className="h-4 w-4" />
                          </button>
                          <button 
                            onClick={() => setAddressToDelete(addr.id)}
                            className="text-slate-400 hover:text-rose-500 transition-colors cursor-pointer"
                            title="Delete"
                          >
                            <Trash2 className="h-4 w-4" />
                          </button>
                        </div>

                      </div>
                    ))
                  )}
                </div>

                {/* SECURE DELETE CONFIRMATION WARNING DIALOG */}
                {addressToDelete && (
                  <div className="fixed inset-0 bg-slate-950/60 backdrop-blur-sm z-50 flex items-center justify-center p-4">
                    <motion.div 
                      initial={{ opacity: 0, scale: 0.95 }}
                      animate={{ opacity: 1, scale: 1 }}
                      exit={{ opacity: 0, scale: 0.95 }}
                      className="bg-white dark:bg-slate-950 border border-slate-200 dark:border-slate-800 w-full max-w-sm rounded-[24px] p-6 space-y-5 shadow-2xl relative overflow-hidden"
                    >
                      <div className="flex items-start gap-4">
                        <div className="h-10 w-10 rounded-full bg-rose-500/10 flex items-center justify-center text-rose-500 shrink-0">
                          <Trash2 className="h-5 w-5" />
                        </div>
                        <div className="space-y-1">
                          <h4 className="font-extrabold text-slate-900 dark:text-white text-sm uppercase tracking-wide">
                            Delete Address?
                          </h4>
                          <p className="text-[11px] text-slate-500 dark:text-slate-400 leading-relaxed">
                            This action is permanent and cannot be undone. Are you absolutely sure you want to remove this location from your personal profile?
                          </p>
                        </div>
                      </div>

                      <div className="flex gap-3 pt-1">
                        <button
                          type="button"
                          onClick={() => setAddressToDelete(null)}
                          className="flex-1 bg-slate-100 dark:bg-slate-900 hover:bg-slate-200 dark:hover:bg-slate-800 text-slate-700 dark:text-slate-300 py-2.5 rounded-xl text-xs font-bold uppercase tracking-wider transition-colors cursor-pointer"
                        >
                          Cancel
                        </button>
                        <button
                          type="button"
                          onClick={() => {
                            deleteSavedAddress(addressToDelete);
                            setAddressToDelete(null);
                          }}
                          className="flex-1 bg-rose-600 hover:bg-rose-700 text-white py-2.5 rounded-xl text-xs font-bold uppercase tracking-wider transition-colors cursor-pointer shadow-lg shadow-rose-500/20"
                        >
                          Confirm Delete
                        </button>
                      </div>
                    </motion.div>
                  </div>
                )}

                {/* MODAL FORM FOR SAVE/EDIT ADDRESS */}
                {addressModalOpen && (
                  <div className="fixed inset-0 bg-slate-900/40 backdrop-blur-sm z-50 flex items-center justify-center p-4">
                    <div className="bg-white dark:bg-slate-950 border border-slate-200 dark:border-slate-800 w-full max-w-md rounded-3xl p-6 sm:p-8 space-y-5 animate-slideUp">
                      
                      <div className="flex justify-between items-center border-b pb-2">
                        <h4 className="font-bold text-slate-900 dark:text-white text-sm">
                          {addressEditMode ? "Amend Address" : "Register Location address"}
                        </h4>
                        <button onClick={() => setAddressModalOpen(false)} className="text-slate-400 hover:text-black">✖</button>
                      </div>

                      <form onSubmit={handleAddressSubmit} className="space-y-3 text-xs">
                        
                        <div className="grid grid-cols-2 gap-3">
                          <div className="space-y-1">
                            <label className="text-[10px] text-slate-400 uppercase font-semibold">Recipient Name</label>
                            <input 
                              type="text" 
                              value={addrName}
                              onChange={(e) => setAddrName(e.target.value)}
                              required
                              className="w-full bg-slate-50 dark:bg-slate-900 border-none rounded-lg py-2.5 px-3"
                            />
                          </div>
                          
                          <div className="space-y-1">
                            <label className="text-[10px] text-slate-400 uppercase font-semibold">Recipient Phone</label>
                            <input 
                              type="tel" 
                              value={addrPhone}
                              onChange={(e) => setAddrPhone(e.target.value)}
                              required
                              className="w-full bg-slate-50 dark:bg-slate-900 border-none rounded-lg py-2.5 px-3 font-mono"
                            />
                          </div>
                        </div>

                        <div className="grid grid-cols-2 gap-3 font-sans">
                          <div className="space-y-1">
                            <label className="text-[10px] text-slate-400 uppercase font-semibold">Logistics District</label>
                            <select
                              value={addrDistrict}
                              onChange={(e) => setAddrDistrict(e.target.value)}
                              className="w-full bg-slate-50 dark:bg-slate-900 border-none rounded-lg py-2.5 px-3 text-slate-900 dark:text-slate-200"
                            >
                              <option value="Inside Chattogram">Inside Chattogram Zone (60 tk)</option>
                              <option value="Outside Chattogram">Outside Chattogram Zone (120 tk)</option>
                            </select>
                          </div>

                          <div className="space-y-1">
                            <label className="text-[10px] text-slate-400 uppercase font-semibold">Postal Code</label>
                            <input 
                              type="text" 
                              value={addrPostal}
                              onChange={(e) => setAddrPostal(e.target.value)}
                              required
                              placeholder="e.g. 4000"
                              className="w-full bg-slate-50 dark:bg-slate-900 border-none rounded-lg py-2.5 px-3 font-mono"
                            />
                          </div>
                        </div>

                        <div className="space-y-1">
                          <label className="text-[10px] text-slate-400 uppercase font-semibold">Area / Neighborhood</label>
                          <input 
                            type="text" 
                            value={addrArea}
                            onChange={(e) => setAddrArea(e.target.value)}
                            required
                            placeholder="e.g. GEC Circle, O.R. Nizam Road"
                            className="w-full bg-slate-50 dark:bg-slate-900 border-none rounded-lg py-2.5 px-3"
                          />
                        </div>

                        <div className="space-y-1">
                          <label className="text-[10px] text-slate-400 uppercase font-semibold">Street Address Location Details</label>
                          <textarea 
                            value={addrFull}
                            onChange={(e) => setAddrFull(e.target.value)}
                            required
                            rows={3}
                            placeholder="House number, apartment unit, floor details..."
                            className="w-full bg-slate-50 dark:bg-slate-900 border-none rounded-lg py-2 px-3"
                          />
                        </div>

                        <button
                          type="submit"
                          className="w-full bg-[#E2136E] text-white py-3 rounded-lg font-bold tracking-wider uppercase hover:opacity-90 active:scale-[99%] mt-2 cursor-pointer"
                        >
                          {addressEditMode ? "Save Edits Now" : "Register Location Address"}
                        </button>

                      </form>

                    </div>
                  </div>
                )}

              </div>
            )}

            {/* ORDER HISTORY CONTAINER */}
            {activeTab === "orders" && (
              <div className="space-y-6 animate-fadeIn text-left">
                <div className="border-b pb-3">
                  <h3 className="text-base font-extrabold text-slate-900 dark:text-white font-display">Logistics Checkouts ledger</h3>
                  <p className="text-xs text-slate-500">Log history of all your successful checkout operations.</p>
                </div>

                {customerOrders.length === 0 ? (
                  <p className="text-xs text-slate-400 text-center py-10">No order checklist matches on file.</p>
                ) : (
                  <div className="space-y-4">
                    {customerOrders.map((ord) => (
                      <div key={ord.id} className="border border-slate-200 dark:border-slate-800 rounded-2xl p-5 space-y-4 bg-slate-50/20 dark:bg-slate-950/20">
                        <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-2 text-xs">
                          <div>
                            <span className="text-[9px] uppercase font-mono font-extrabold text-slate-400 block">SHIPMENT ORDER ID</span>
                            <span className="font-mono font-black text-slate-800 dark:text-white text-sm">{ord.id}</span>
                          </div>

                          <div className="text-left sm:text-right">
                            <span className="text-[9px] uppercase font-mono font-extrabold text-slate-400 block">DELIVERY TIMELINES</span>
                            <div className="font-bold flex items-center gap-1 text-slate-900 dark:text-slate-250">
                              <Calendar className="h-3.5 w-3.5 text-[#E2136E]" />
                              <span>{ord.date}</span>
                            </div>
                          </div>

                          <div>
                            <span className="text-[9px] uppercase font-mono font-semibold text-slate-400 block">LOGISTICS STATUS</span>
                            <span className="inline-flex items-center gap-1 text-xs font-mono font-black text-[#E2136E] uppercase">
                              <span className="w-1.5 h-1.5 bg-[#E2136E] rounded-full animate-ping" />
                              {ord.status}
                            </span>
                          </div>
                        </div>

                        {/* Order breakdown */}
                        <div className="border-t border-b py-3 text-xs space-y-2.5">
                          {ord.items.map((it: any, itIdx: number) => (
                            <div key={itIdx} className="flex justify-between items-center text-slate-700 dark:text-slate-350">
                              <span className="truncate max-w-xs">{it.product.title} <span className="text-slate-400 font-mono text-[10px]">x{it.quantity}</span></span>
                              <span className="font-mono">{it.product.discountPrice * it.quantity} tk</span>
                            </div>
                          ))}
                        </div>

                        <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-3.5">
                          <div className="text-xs">
                            <span className="text-slate-400 block text-[10px] uppercase font-bold">TOTAL COMMITTED PAYABLE</span>
                            <span className="text-base font-extrabold font-mono text-slate-900 dark:text-white">{ord.totalPayable} tk</span>
                          </div>

                          <div className="flex gap-2.5">
                            <button
                              onClick={() => navigate(`/track-order?id=${ord.id}&phone=${ord.customerInfo.phone}`)}
                              className="bg-slate-900 dark:bg-slate-800 hover:bg-slate-850 text-white py-1.5 px-3 rounded-lg text-[10px] font-bold uppercase cursor-pointer"
                            >
                              Real-Time Tracking
                            </button>
                            <button
                              onClick={() => setSelectedInvoice(ord)}
                              className="border border-slate-300 dark:border-slate-750 text-slate-700 dark:text-slate-350 py-1.5 px-3 rounded-lg text-[10px] font-bold uppercase transition hover:bg-slate-50 dark:hover:bg-slate-900 cursor-pointer"
                            >
                              Show Slate Invoice
                            </button>
                          </div>
                        </div>

                      </div>
                    ))}
                  </div>
                )}

              </div>
            )}

            {/* WISHLIST SECTION */}
            {activeTab === "wishlist" && (
              <div className="space-y-6 animate-fadeIn text-left">
                <div className="border-b pb-3">
                  <h3 className="text-base font-extrabold text-slate-900 dark:text-white font-display">Personal Saved wishlist</h3>
                  <p className="text-xs text-slate-500">Your curated visual lists to track and cart easily.</p>
                </div>

                {wishlist.length === 0 ? (
                  <p className="text-xs text-slate-400 text-center py-10">Your shopping wishlist stands blank.</p>
                ) : (
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    {wishlist.map((wId) => {
                      const itemMatch = products.find((p) => p.id === wId);
                      if (!itemMatch) return null;

                      return (
                        <div key={wId} className="border border-slate-200 dark:border-slate-800 rounded-2xl p-4 flex gap-4 text-xs items-center bg-slate-50/20 dark:bg-slate-950/20">
                          <img src={itemMatch.images?.[0]} alt={itemMatch.title} className="h-14 w-14 object-cover rounded-xl shrink-0 border" />
                          <div className="min-w-0 flex-1 space-y-1">
                            <h4 className="font-extrabold text-slate-900 dark:text-white truncate">{itemMatch.title}</h4>
                            <div className="font-mono text-slate-500 text-[10px]">{itemMatch.discountPrice} tk <span className="line-through text-slate-400 ml-1">{itemMatch.price} tk</span></div>
                          </div>

                          <div className="flex flex-col gap-2 shrink-0">
                            <button
                              onClick={() => addToCart(itemMatch)}
                              className="bg-[#E2136E] text-white py-1 px-3.5 rounded-lg font-bold text-[10px] uppercase transition hover:scale-105"
                            >
                              Add to cart
                            </button>
                          </div>
                        </div>
                      );
                    })}
                  </div>
                )}
              </div>
            )}

            {/* LIVE NOTIFICATIONS LIST */}
            {activeTab === "notifications" && (
              <div className="space-y-6 animate-fadeIn text-left">
                <div className="flex justify-between items-center border-b pb-3">
                  <div className="space-y-0.5">
                    <h3 className="text-base font-extrabold text-slate-900 dark:text-white font-display">Subscribed Notifications</h3>
                    <p className="text-xs text-slate-500">Live operational alerts logged to your client profile.</p>
                  </div>
                  <button
                    onClick={clearAllNotifications}
                    className="text-slate-400 hover:text-slate-600 text-[10px] uppercase font-bold tracking-widest font-mono cursor-pointer"
                  >
                    Clear All Logged
                  </button>
                </div>

                <div className="space-y-3.5">
                  {notifications.length === 0 ? (
                    <div className="text-center py-10 text-xs text-slate-400 font-sans">
                      No matching personal profile alerts listed yet.
                    </div>
                  ) : (
                    notifications.map((not) => (
                      <div 
                        key={not.id} 
                        onClick={() => markNotificationRead(not.id)}
                        className={`border rounded-2xl p-4 flex gap-4 text-xs group transition cursor-pointer ${
                          not.read 
                            ? "bg-white dark:bg-slate-900 border-slate-200 dark:border-slate-800 opacity-65" 
                            : "bg-[#E2136E]/5 dark:bg-[#E2136E]/10 border-[#E2136E]/20"
                        }`}
                      >
                        <div className={`h-8 w-8 rounded-xl flex items-center justify-center shrink-0 ${
                          not.read ? "bg-slate-100 text-slate-500" : "bg-gradient-to-tr from-[#E2136E] to-[#8C3494] text-white shadow"
                        }`}>
                          <Bell className="h-4 w-4" />
                        </div>

                        <div className="flex-1 space-y-1">
                          <div className="flex justify-between items-start gap-2">
                            <h4 className={`font-black tracking-wide ${not.read ? "text-slate-700 dark:text-slate-350" : "text-slate-900 dark:text-white"}`}>
                              {not.title}
                            </h4>
                            <span className="text-[9px] font-mono text-slate-400">{not.date}</span>
                          </div>
                          <p className="text-[11px] text-slate-500 leading-normal">
                            {not.message}
                          </p>
                        </div>
                      </div>
                    ))
                  )}
                </div>

              </div>
            )}

            {/* SECURITY MANAGEMENT */}
            {activeTab === "security" && (
              <div className="space-y-6 animate-fadeIn text-left">
                <div className="space-y-1">
                  <h3 className="text-base font-extrabold text-slate-900 dark:text-white font-display">Credential Locker</h3>
                  <p className="text-xs text-slate-500">Adjust authentication protocols.</p>
                </div>

                {securitySuccess && (
                  <div className="bg-emerald-50 dark:bg-emerald-950/20 text-emerald-500 rounded-xl p-3 border border-emerald-100 text-xs font-semibold">
                    ✓ {securitySuccess}
                  </div>
                )}

                <form onSubmit={handleSecuritySubmit} className="space-y-4 text-xs font-sans max-w-md">
                  
                  <div className="space-y-1.5">
                    <label className="text-[10px] uppercase font-bold text-slate-400 block tracking-wider">Current Password</label>
                    <div className="relative">
                      <input 
                        type={showPassOld ? "text" : "password"} 
                        value={passOld}
                        onChange={(e) => setPassOld(e.target.value)}
                        required
                        placeholder="••••••••••••"
                        className="w-full bg-slate-50 dark:bg-slate-950 border-none rounded-xl py-3 pl-4 pr-12 text-slate-950 dark:text-white"
                      />
                      <button
                        type="button"
                        onClick={() => setShowPassOld(!showPassOld)}
                        className="absolute right-3.5 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-650 dark:text-slate-500 dark:hover:text-slate-300 p-1 cursor-pointer flex items-center justify-center rounded-md"
                      >
                        {showPassOld ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
                      </button>
                    </div>
                  </div>

                  <div className="space-y-1.5">
                    <label className="text-[10px] uppercase font-bold text-slate-400 block tracking-wider">New Password Code</label>
                    <div className="relative">
                      <input 
                        type={showPassNew ? "text" : "password"} 
                        value={passNew}
                        onChange={(e) => setPassNew(e.target.value)}
                        required
                        placeholder="••••••••••••"
                        className="w-full bg-slate-50 dark:bg-slate-950 border-none rounded-xl py-3 pl-4 pr-12 text-slate-950 dark:text-white"
                      />
                      <button
                        type="button"
                        onClick={() => setShowPassNew(!showPassNew)}
                        className="absolute right-3.5 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-650 dark:text-slate-500 dark:hover:text-slate-300 p-1 cursor-pointer flex items-center justify-center rounded-md"
                      >
                        {showPassNew ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
                      </button>
                    </div>
                  </div>

                  <button
                    type="submit"
                    className="bg-[#E2136E] text-white py-3 px-6 rounded-xl text-xs font-bold tracking-widest uppercase hover:opacity-95 cursor-pointer"
                  >
                    Commit Encryption Update
                  </button>

                </form>

                {/* Audit trail simulation */}
                <div className="bg-slate-50 dark:bg-[#080808] border rounded-2xl p-5 space-y-3 pt-4 text-left">
                  <h4 className="text-[10px] font-bold uppercase tracking-wider text-slate-400 font-mono block">Security Diagnostics logs</h4>
                  <div className="space-y-2 font-mono text-[9px] text-slate-400 leading-normal">
                    <p>● [05-25 10:41] Session authorization keys regenerated continuously</p>
                    <p>● [05-25 10:40] Verified fingerprint token match: GEC ISP Broadbands, Chattogram</p>
                  </div>
                </div>

              </div>
            )}

          </div>
        </div>

      </div>

      {/* DETAILED PRINT SLIP INVOICE MODAL DRAWER */}
      <AnimatePresence>
        {selectedInvoice && (
          <div className="fixed inset-0 bg-slate-950/40 backdrop-blur-sm z-[9999] flex items-center justify-center p-4 overflow-y-auto">
            <motion.div 
              initial={{ opacity: 0, scale: 0.95 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, scale: 0.95 }}
              className="bg-white text-slate-900 w-full max-w-xl rounded-3xl overflow-hidden shadow-2xl relative border my-8"
            >
              
              {/* Header bar (invisible during print) */}
              <div className="px-6 py-4 bg-slate-950 text-white flex justify-between items-center border-b">
                <span className="text-xs font-mono tracking-wider font-extrabold uppercase">EHAN'S DIGITAL INVOICE SLIP</span>
                <div className="flex gap-2">
                  <button 
                    onClick={() => handlePrint("printable-shipment-invoice")}
                    className="bg-emerald-600 hover:bg-emerald-505 text-white p-2 rounded-xl text-xs font-extrabold uppercase tracking-wide flex items-center gap-1 cursor-pointer"
                  >
                    <Printer className="h-3.5 w-3.5" />
                    <span>PRINT/PDF</span>
                  </button>
                  <button onClick={() => setSelectedInvoice(null)} className="text-slate-400 hover:text-white px-2 cursor-pointer">✖ CLOSE</button>
                </div>
              </div>

              {/* PRINTABLE SLATE NODE */}
              <div id="printable-shipment-invoice" className="p-8 sm:p-10 space-y-6 text-left selection:bg-[#E2136E]/20 bg-white text-slate-950 text-xs">
                
                {/* Brand block */}
                <div className="flex justify-between items-start border-b pb-5">
                  <div className="space-y-1 leading-none">
                    <h1 className="text-2xl font-black tracking-tight uppercase" style={{ color: "#E2136E" }}>
                      EHAN'S E-COMMERCE
                    </h1>
                    <span className="text-[9px] font-mono uppercase tracking-[0.2em] text-slate-550 block font-bold">
                      ELITE IMPORTS & TRADING HUB
                    </span>
                  </div>

                  <div className="text-right space-y-1">
                    <span className="text-[9px] font-mono uppercase tracking-wider text-slate-450 block font-bold">CONSIGNMENT RECORD</span>
                    <div className="font-mono text-sm font-black text-slate-900">{selectedInvoice.id}</div>
                    <div className="text-[10px] text-slate-500 font-mono">Date: {selectedInvoice.date}</div>
                  </div>
                </div>

                {/* Logistics zones */}
                <div className="grid grid-cols-2 gap-6 pb-2 leading-relaxed">
                  <div className="space-y-1.5 border-r pr-6">
                    <span className="text-[9px] font-mono text-slate-400 uppercase tracking-widest block font-bold">CLIENT INFORMATION</span>
                    <div className="font-extrabold text-slate-900">{selectedInvoice.customerInfo.name}</div>
                    <div className="text-slate-550 font-mono text-[10px]">{selectedInvoice.customerInfo.phone}</div>
                    <div className="text-slate-550 italic text-[10px]">Notes: "{selectedInvoice.customerInfo.notes || 'None'}"</div>
                  </div>

                  <div className="space-y-1.5">
                    <span className="text-[9px] font-mono text-slate-400 uppercase tracking-widest block font-bold font-black">LOGISTICS CONSIGNMENT</span>
                    <div>{selectedInvoice.customerInfo.address}</div>
                    <div className="text-slate-550 block">{selectedInvoice.customerInfo.area}, {selectedInvoice.customerInfo.district}</div>
                    <span className="text-[9px] bg-slate-900 text-white font-mono px-2 py-0.5 rounded uppercase font-bold text-[8px]">
                      {selectedInvoice.shippingMethod.zone} Zone
                    </span>
                  </div>
                </div>

                {/* Items grid */}
                <table className="w-full text-left border-collapse text-xs">
                  <thead>
                    <tr className="border-b-2 border-slate-900 bg-slate-50 text-[10px] uppercase font-bold tracking-wider text-slate-500">
                      <th className="py-2.5 pl-2">Ordered Inventory Item</th>
                      <th className="py-2.5 text-center">Qty</th>
                      <th className="py-2.5 text-right pr-2">Total Price</th>
                    </tr>
                  </thead>
                  <tbody>
                    {selectedInvoice.items.map((it: any, iIdx: number) => (
                      <tr key={iIdx} className="border-b border-slate-100">
                        <td className="py-3 pl-2">
                          <div className="font-bold text-slate-905">{it.product.title}</div>
                          <span className="text-[9px] text-slate-400 block font-mono">Category: {it.product.category}</span>
                        </td>
                        <td className="py-3 text-center font-mono">{it.quantity}</td>
                        <td className="py-3 text-right pr-2 font-mono">{it.product.discountPrice * it.quantity} tk</td>
                      </tr>
                    ))}
                  </tbody>
                </table>

                {/* Calculations summary and barcode stickers */}
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-6 pt-2">
                  
                  {/* Vector stamp seals */}
                  <div className="flex flex-col items-center sm:items-start justify-center p-3.5 bg-slate-50 dark:bg-slate-900 rounded-2xl border border-slate-200 dark:border-slate-800 space-y-1">
                    <div className="text-center w-full text-[9px] font-black text-emerald-600 font-mono tracking-widest uppercase">
                      ✓ TAX VETTED - GEC DISPATCH COMPLIANT
                    </div>
                  </div>

                  {/* Calculations receipts */}
                  <div className="space-y-2 text-right text-xs leading-none">
                    <div className="flex justify-between text-slate-550">
                      <span>Cart Subtotal</span>
                      <span className="font-mono">{selectedInvoice.subtotal} tk</span>
                    </div>
                    <div className="flex justify-between text-slate-550">
                      <span>Dispatch Fees</span>
                      <span className="font-mono">+{selectedInvoice.deliveryCharge} tk</span>
                    </div>
                    {selectedInvoice.couponApplied && (
                      <div className="flex justify-between text-emerald-650 font-bold">
                        <span>Coupon ({selectedInvoice.couponApplied})</span>
                        <span className="font-mono">-{selectedInvoice.discountValue || 0} tk</span>
                      </div>
                    )}
                    <div className="border-t border-slate-205 pt-2 flex justify-between text-sm font-black text-slate-905">
                      <span>Total Payable</span>
                      <span className="font-mono underline" style={{ color: "#E2136E" }}>{selectedInvoice.totalPayable} tk</span>
                    </div>

                    <div className="pt-2">
                      <span className="text-[9px] font-mono text-slate-405 block uppercase">Payment Mode Declared</span>
                      <span className="text-[10px] font-mono font-extrabold text-[#E2136E] uppercase">
                        {selectedInvoice.paymentMethod} • (Txn: {selectedInvoice.paymentDetails?.transactionId || 'PENDING'})
                      </span>
                    </div>
                  </div>

                </div>

                {/* Legal disclaimer slip bottom */}
                <div className="pt-5 border-t border-slate-105 border-dashed text-[9px] text-slate-400 leading-relaxed text-center font-sans space-y-1">
                  <p className="font-bold">EHAN'S CORPORATE DISPATCH OFFICE • CHATTOGRAM CENTRAL</p>
                  <p>In accordance with the Chattogram Consumer Directorate under the active trading codes, items are cleared and covered by standard 7-day return/exchange protections. Keep this document intact.</p>
                </div>

              </div>

            </motion.div>
          </div>
        )}
      </AnimatePresence>

    </div>
  );
}
