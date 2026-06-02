import React, { useState, useEffect, useRef } from "react";
import { Link, useNavigate, useLocation } from "react-router-dom";
import { useApp } from "../context/AppContext";
import logo from "../assets/images/logo_bag_mascot_1779940252931.png";
import { motion, AnimatePresence } from "motion/react";
import { 
  Search, Heart, ShoppingBag, Sun, Moon, Menu, X, 
  ChevronRight, Sparkles, User, Package, LogOut, ChevronDown 
} from "lucide-react";

export default function Navbar() {
  const { 
    cart, wishlist, theme, toggleTheme, products, setIsCartOpen, adminToken, logoutAdmin,
    currentCustomer, logOutCustomer, storeSettings
  } = useApp();

  // Split store settings name dynamically
  const words = (storeSettings?.storeName || "Ehan's World").split(" ");
  const lastWord = words.pop() || "";
  const mainPart = words.join(" ");

  const navigate = useNavigate();
  const location = useLocation();

  const [searchQuery, setSearchQuery] = useState("");
  const [isSearchOpen, setIsSearchOpen] = useState(false);
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);
  const [isScrolled, setIsScrolled] = useState(false);
  const [showSearchDropdown, setShowSearchDropdown] = useState(false);
  
  // Custom Account Dropdown States
  const [showUserDropdown, setShowUserDropdown] = useState(false);
  const [showAdminDropdown, setShowAdminDropdown] = useState(false);
  const [showCategoriesDropdown, setShowCategoriesDropdown] = useState(false);
  const [isHoverSupported, setIsHoverSupported] = useState(false);

  // Detect hover availability dynamically
  useEffect(() => {
    const mediaQuery = window.matchMedia("(hover: hover)");
    setIsHoverSupported(mediaQuery.matches);
    const listener = (e: MediaQueryListEvent) => {
      setIsHoverSupported(e.matches);
    };
    mediaQuery.addEventListener("change", listener);
    return () => mediaQuery.removeEventListener("change", listener);
  }, []);

  // Logo multi clicks trigger
  const [logoClicks, setLogoClicks] = useState(0);

  const searchRef = useRef<HTMLDivElement>(null);
  const userMenuRef = useRef<HTMLDivElement>(null);
  const adminMenuRef = useRef<HTMLDivElement>(null);
  const mobileMenuRef = useRef<HTMLDivElement>(null);
  const categoriesMenuRef = useRef<HTMLDivElement>(null);
  const hamburgerBtnRef = useRef<HTMLButtonElement>(null);
  const mobileSearchRef = useRef<HTMLDivElement>(null);
  const mobileSearchBtnRef = useRef<HTMLButtonElement>(null);

  // Secret admin shortcut listeners
  useEffect(() => {
    const handleAdminKeyCombo = (e: KeyboardEvent) => {
      if (e.ctrlKey && e.shiftKey && e.key.toUpperCase() === "A") {
        e.preventDefault();
        navigate("/login");
      }
    };
    window.addEventListener("keydown", handleAdminKeyCombo);
    return () => window.removeEventListener("keydown", handleAdminKeyCombo);
  }, [navigate]);

  const handleLogoSeqClick = () => {
    navigate("/");
    const next = logoClicks + 1;
    if (next >= 5) {
      setLogoClicks(0);
      navigate("/login");
    } else {
      setLogoClicks(next);
    }
  };

  // Close dropdowns on clicks outside
  useEffect(() => {
    const handleClickOutsideDropdowns = (e: MouseEvent) => {
      if (userMenuRef.current && !userMenuRef.current.contains(e.target as Node)) {
        setShowUserDropdown(false);
      }
      if (adminMenuRef.current && !adminMenuRef.current.contains(e.target as Node)) {
        setShowAdminDropdown(false);
      }
      if (categoriesMenuRef.current && !categoriesMenuRef.current.contains(e.target as Node)) {
        setShowCategoriesDropdown(false);
      }
    };
    document.addEventListener("mousedown", handleClickOutsideDropdowns);
    return () => document.removeEventListener("mousedown", handleClickOutsideDropdowns);
  }, []);

  // Close mobile menu on click outside anywhere in full screen
  useEffect(() => {
    const handleOutsideClick = (e: MouseEvent) => {
      if (
        isMobileMenuOpen &&
        mobileMenuRef.current &&
        !mobileMenuRef.current.contains(e.target as Node) &&
        hamburgerBtnRef.current &&
        !hamburgerBtnRef.current.contains(e.target as Node)
      ) {
        setIsMobileMenuOpen(false);
      }
    };
    document.addEventListener("mousedown", handleOutsideClick);
    return () => document.removeEventListener("mousedown", handleOutsideClick);
  }, [isMobileMenuOpen]);

  // Close mobile search box on click outside anywhere in full screen
  useEffect(() => {
    const handleOutsideSearchClick = (e: MouseEvent) => {
      if (
        isSearchOpen &&
        mobileSearchRef.current &&
        !mobileSearchRef.current.contains(e.target as Node) &&
        mobileSearchBtnRef.current &&
        !mobileSearchBtnRef.current.contains(e.target as Node)
      ) {
        setIsSearchOpen(false);
      }
    };
    document.addEventListener("mousedown", handleOutsideSearchClick);
    return () => document.removeEventListener("mousedown", handleOutsideSearchClick);
  }, [isSearchOpen]);

  // Cart total items count
  const cartItemCount = cart.reduce((total, item) => total + item.quantity, 0);

  // Filter products for instant search suggestions
  const matchedSuggestions = searchQuery.trim()
    ? products.filter(p => 
        p.title.toLowerCase().includes(searchQuery.toLowerCase()) ||
        p.category.toLowerCase().includes(searchQuery.toLowerCase())
      ).slice(0, 5)
    : [];

  // Sticky navbar listener
  useEffect(() => {
    const handleScroll = () => {
      if (window.scrollY > 20) {
        setIsScrolled(true);
      } else {
        setIsScrolled(false);
      }
    };
    window.addEventListener("scroll", handleScroll);
    return () => window.removeEventListener("scroll", handleScroll);
  }, []);

  // Close search dropdown on click outside
  useEffect(() => {
    const handleClickOutside = (e: MouseEvent) => {
      if (searchRef.current && !searchRef.current.contains(e.target as Node)) {
        setShowSearchDropdown(false);
      }
    };
    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, []);

  // Handle Search submit
  const handleSearchSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (searchQuery.trim()) {
      navigate(`/category/all?search=${encodeURIComponent(searchQuery)}`);
      setShowSearchDropdown(false);
      setIsMobileMenuOpen(false);
    }
  };

  const selectSuggestion = (prodId: string) => {
    navigate(`/product/${prodId}`);
    setSearchQuery("");
    setShowSearchDropdown(false);
    setIsMobileMenuOpen(false);
  };

  const categories = React.useMemo(() => {
    const list = products.map((p) => p.category).filter(Boolean);
    const unique = Array.from(
      new Set([
        ...list,
        "Cosmetics",
        "Shoes",
        "Electronics",
        "Beauty Products",
        "Various Essentials"
      ])
    ) as string[];
    const defaultOrder = ["Cosmetics", "Shoes", "Electronics", "Beauty Products", "Various Essentials"];
    const sorted = unique.sort((a, b) => {
      const indexA = defaultOrder.findIndex((c) => c.toLowerCase() === a.toLowerCase());
      const indexB = defaultOrder.findIndex((c) => c.toLowerCase() === b.toLowerCase());
      if (indexA !== -1 && indexB !== -1) return indexA - indexB;
      if (indexA !== -1) return -1;
      if (indexB !== -1) return 1;
      return a.localeCompare(b);
    });
    return sorted;
  }, [products]);

  return (
    <nav
      id="main-navbar"
      className="fixed top-0 left-0 right-0 z-40 transition-all duration-300 flex flex-col"
    >
      <div
        className={`w-full h-[60px] sm:h-[72px] flex items-center relative z-20 transition-all duration-300 ${
          isScrolled
            ? "bg-white/95 dark:bg-[#0a0a0a]/90 backdrop-blur-md shadow-lg border-b border-slate-200/50 dark:border-white/10"
            : "bg-white/95 dark:bg-[#0a0a0a]/90 backdrop-blur-sm border-b border-slate-100 dark:border-white/5"
        }`}
      >
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 w-full h-full flex items-center">
          <div className="flex items-center justify-between gap-4 w-full h-full">
            {/* LOGO */}
            <div className="flex items-center gap-2 sm:gap-3 shrink-0">
              <div
                onClick={handleLogoSeqClick}
                className="flex items-center gap-1 sm:gap-1.5 focus:outline-none cursor-pointer"
              >
                <div className="relative flex items-center justify-center shrink-0 w-[48px] h-[48px] sm:w-[60px] sm:h-[60px]">
                  <img
                    src={logo}
                    alt="Ehan's World Mascot"
                    className="max-h-full max-w-full object-contain"
                    referrerPolicy="no-referrer"
                  />
                </div>
                <div className="flex flex-col text-left justify-center">
                  <span className="font-display font-extrabold tracking-tight text-base xs:text-lg sm:text-xl md:text-2xl text-slate-900 dark:text-white uppercase leading-tight">
                    {mainPart}{" "}
                    <span
                      style={{ color: storeSettings?.accentColor || "#E2136E" }}
                    >
                      {lastWord}
                    </span>
                  </span>
                  <span className="text-[8px] sm:text-[9.5px] tracking-[0.1em] sm:tracking-[0.12em] font-mono text-slate-400 dark:text-white/40 uppercase leading-none mt-0.5 whitespace-nowrap">
                    WHERE SMILES MEET SHOPPING
                  </span>
                </div>
              </div>
            </div>

            {/* DESKTOP CATEGORY NAV - consolidated under a single DROPDOWN menu labeled CATEGORIES */}
            <div
              className="hidden md:block relative font-sans md:ml-6 lg:ml-10"
              ref={categoriesMenuRef}
              onMouseEnter={
                isHoverSupported
                  ? () => setShowCategoriesDropdown(true)
                  : undefined
              }
              onMouseLeave={
                isHoverSupported
                  ? () => setShowCategoriesDropdown(false)
                  : undefined
              }
            >
              <button
                type="button"
                onClick={() =>
                  setShowCategoriesDropdown(!showCategoriesDropdown)
                }
                style={{ borderColor: storeSettings?.accentColor || "#E2136E" }}
                className="flex items-center gap-1.5 font-extrabold text-[10px] lg:text-[11px] tracking-wider uppercase transition-all px-4 py-2 rounded-xl border bg-slate-100 hover:bg-slate-200 dark:bg-slate-900 dark:hover:bg-slate-800 text-slate-700 dark:text-slate-350 cursor-pointer select-none"
              >
                <span>CATEGORIES</span>
                <ChevronDown
                  className={`h-3.5 w-3.5 transition-transform duration-200 ${showCategoriesDropdown ? "rotate-180" : ""}`}
                />
              </button>

              <AnimatePresence>
                {showCategoriesDropdown && (
                  <motion.div
                    initial={{ opacity: 0, scale: 0.95, y: 10 }}
                    animate={{ opacity: 1, scale: 1, y: 0 }}
                    exit={{ opacity: 0, scale: 0.95, y: 10 }}
                    className="absolute left-0 top-full mt-2 bg-white dark:bg-slate-950 text-[#0c101b] dark:text-white border border-slate-200 dark:border-slate-800 w-56 rounded-2xl shadow-2xl p-2 z-50 text-left text-xs font-sans space-y-1 block before:content-[''] before:absolute before:-top-3 before:left-0 before:right-0 before:h-3"
                  >
                    <div className="px-3 py-1.5 border-b border-slate-100 dark:border-slate-800/80 mb-1">
                      <span className="text-[9px] font-mono font-bold tracking-widest text-[#E2136E] uppercase">
                        Select category
                      </span>
                    </div>

                    <Link
                      to="/category/all"
                      onClick={() => setShowCategoriesDropdown(false)}
                      className={`w-full flex items-center justify-between px-3 py-2 rounded-xl transition font-extrabold uppercase text-[10px] tracking-wider ${
                        location.pathname === "/category/all"
                          ? "text-white"
                          : "hover:bg-slate-50 dark:hover:bg-slate-800 text-slate-700 dark:text-slate-300"
                      }`}
                      style={{
                        backgroundColor:
                          location.pathname === "/category/all"
                            ? storeSettings?.accentColor || "#E2136E"
                            : undefined,
                      }}
                    >
                      <span>All Products</span>
                      {location.pathname === "/category/all" && (
                        <span className="h-1.5 w-1.5 rounded-full bg-white animate-pulse" />
                      )}
                    </Link>

                    {categories.map((cat) => {
                      const catPath = cat.toLowerCase().replace(/\s+/g, "-");
                      const isActive = location.pathname.includes(catPath);
                      return (
                        <Link
                          key={cat}
                          to={`/category/${catPath}`}
                          onClick={() => setShowCategoriesDropdown(false)}
                          className={`w-full flex items-center justify-between px-3 py-2 rounded-xl transition font-extrabold uppercase text-[10px] tracking-wider ${
                            isActive
                              ? "text-white"
                              : "hover:bg-slate-50 dark:hover:bg-slate-800 text-slate-700 dark:text-slate-300"
                          }`}
                          style={{
                            backgroundColor: isActive
                              ? storeSettings?.accentColor || "#E2136E"
                              : undefined,
                          }}
                        >
                          <span>{cat}</span>
                          {isActive && (
                            <span className="h-1.5 w-1.5 rounded-full bg-white animate-pulse" />
                          )}
                        </Link>
                      );
                    })}
                  </motion.div>
                )}
              </AnimatePresence>
            </div>

            {/* DESKTOP SEARCH BAR */}
            <div
              className="hidden md:flex flex-1 max-w-xl lg:max-w-2xl relative"
              ref={searchRef}
            >
              <form onSubmit={handleSearchSubmit} className="w-full relative">
                <input
                  type="text"
                  placeholder="Search products, brands, luxury beauty..."
                  value={searchQuery}
                  onChange={(e) => {
                    setSearchQuery(e.target.value);
                    setShowSearchDropdown(true);
                  }}
                  onFocus={() => setShowSearchDropdown(true)}
                  className="w-full bg-slate-100 dark:bg-slate-900 border-none rounded-full py-2 pl-4 pr-10 text-sm focus:outline-none focus:ring-2 focus:ring-[#E2136E]/50 dark:text-slate-100 text-slate-900 transition-all font-sans"
                />
                <button
                  type="submit"
                  className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-400 hover:text-[#E2136E] transition-colors"
                  aria-label="Search Submit"
                >
                  <Search className="h-4 w-4" />
                </button>
              </form>

              <AnimatePresence>
                {showSearchDropdown && searchQuery.trim().length > 0 && (
                  <motion.div
                    initial={{ opacity: 0, y: 15 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={{ opacity: 0, y: 15 }}
                    className="absolute left-0 right-0 top-full mt-2 bg-white dark:bg-slate-900 border border-slate-200/60 dark:border-slate-800/60 rounded-2xl shadow-xl z-50 overflow-hidden max-h-96 overflow-y-auto"
                  >
                    <div className="p-3 border-b border-slate-100 dark:border-slate-800 text-[10px] font-mono tracking-wider text-slate-400 dark:text-slate-505 flex justify-between items-center">
                      <span>SUGGESTED RESULTS</span>
                      <Sparkles className="h-3 w-3 text-[#E2136E] animate-pulse" />
                    </div>

                    {matchedSuggestions.length > 0 ? (
                      <div className="divide-y divide-slate-100 dark:divide-slate-800">
                        {matchedSuggestions.map((prod) => (
                          <div
                            key={prod.id}
                            onClick={() => selectSuggestion(prod.id)}
                            className="flex items-center gap-3 p-3 hover:bg-slate-50 dark:hover:bg-slate-800/50 cursor-pointer transition-colors"
                          >
                            <img
                              src={prod.images[0]}
                              alt={prod.title}
                              className="h-10 w-10 object-cover rounded-lg bg-slate-100 shrink-0"
                              referrerPolicy="no-referrer"
                            />
                            <div className="flex-1 min-w-0">
                              <h4 className="text-xs font-semibold text-slate-800 dark:text-slate-100 truncate">
                                {prod.title}
                              </h4>
                              <span className="text-[10px] text-[#E2136E] font-medium">
                                {prod.category}
                              </span>
                            </div>
                            <div className="text-right shrink-0">
                              <span className="text-xs font-bold text-slate-900 dark:text-white">
                                {prod.discountPrice} tk
                              </span>
                              {prod.price > prod.discountPrice && (
                                <p className="text-[10px] text-slate-400 dark:text-slate-550 line-through">
                                  {prod.price} tk
                                </p>
                              )}
                            </div>
                          </div>
                        ))}
                      </div>
                    ) : (
                      <div className="p-4 text-center text-xs text-slate-500 dark:text-slate-400">
                        No matching products found. Try "Shoes" or "Cosmetics".
                      </div>
                    )}

                    <div
                      onClick={handleSearchSubmit}
                      className="p-3 text-center text-xs bg-slate-50/50 dark:bg-slate-950/20 text-[#E2136E] hover:underline cursor-pointer border-t border-slate-100 dark:border-slate-800"
                    >
                      View all results for "{searchQuery}" →
                    </div>
                  </motion.div>
                )}
              </AnimatePresence>
            </div>

            {/* RIGHT ACTIONS */}
            <div className="flex items-center gap-1.5 sm:gap-2 shrink-0">
              {/* Search Icon for Mobile - Tactile & Responsive */}
              <button
                ref={mobileSearchBtnRef}
                onClick={() => setIsSearchOpen(!isSearchOpen)}
                className="md:hidden p-2.5 text-slate-600 dark:text-slate-350 hover:text-[#E2136E] rounded-full hover:bg-slate-100 dark:hover:bg-slate-800 transition-all active:scale-95 cursor-pointer"
                aria-label="Toggle Search Box"
              >
                <Search className="h-6 w-6 text-slate-700 dark:text-slate-200" />
              </button>

              {/* Dark Mode toggle removed */}

              {/* Wishlist Icon - Hidden on mobile view, moved to 3-bar menu */}
              <Link
                to="/wishlist"
                className="hidden md:inline-flex p-2 text-slate-600 dark:text-slate-300 hover:text-[#E2136E] rounded-full hover:bg-slate-100 dark:hover:bg-slate-800 transition-all duration-150 relative"
                aria-label="Wishlist"
              >
                <Heart className="h-5 w-5" />
                {wishlist.length > 0 && (
                  <span className="absolute top-0.5 right-0.5 bg-[#E2136E] text-white text-[9px] font-bold h-4 w-4 rounded-full flex items-center justify-center animate-bounce">
                    {wishlist.length}
                  </span>
                )}
              </Link>

              {/* Cart Icon - Interactive & Larger Touch Target on Mobile */}
              <button
                onClick={() => setIsCartOpen(true)}
                className="p-2.5 md:p-2 text-slate-600 dark:text-slate-300 hover:text-[#E2136E] rounded-full hover:bg-slate-100 dark:hover:bg-slate-800 transition-all relative active:scale-95 cursor-pointer"
                aria-label="Cart Drawer"
              >
                <ShoppingBag className="h-6 w-6 md:h-5 md:w-5 text-slate-700 dark:text-slate-200 md:text-slate-600 md:dark:text-slate-300" />
                {cartItemCount > 0 && (
                  <span className="absolute top-1 right-1 md:top-0.5 md:right-0.5 bg-[#E2136E] text-white text-[9px] md:text-[8px] font-bold h-4.5 w-4.5 md:h-3.5 md:w-3.5 rounded-full flex items-center justify-center border font-mono border-white dark:border-slate-900 shadow">
                    {cartItemCount}
                  </span>
                )}
              </button>

              {/* User Dropdown / Staff Admin Panel trigger - Hidden on mobile view, moved to 3-bar menu */}
              <div className="hidden md:flex items-center gap-1 border-l border-slate-300/40 dark:border-slate-800/40 pl-2">
                {adminToken ? (
                  <div className="relative font-sans" ref={adminMenuRef}>
                    <Link
                      to="/admin"
                      className="flex items-center gap-1 text-[10px] uppercase font-bold bg-slate-900 border border-[#E2136E]/40 hover:border-[#E2136E] text-white pl-2.5 pr-3 py-1.5 rounded-full shadow-md hover:bg-slate-950 dark:bg-slate-800 dark:hover:bg-slate-700 transition-all select-none cursor-pointer"
                    >
                      <span>Staff</span>
                      <div className="w-1.5 h-1.5 bg-green-400 rounded-full animate-pulse" />
                    </Link>
                  </div>
                ) : currentCustomer ? (
                  <div className="relative" ref={userMenuRef}>
                    <button
                      onClick={() => setShowUserDropdown(!showUserDropdown)}
                      className="flex items-center gap-2 text-left shrink-0 select-none cursor-pointer hover:opacity-85"
                    >
                      <img
                        src={currentCustomer.avatar}
                        alt={currentCustomer.name}
                        className="h-8 w-8 rounded-full border border-slate-300 dark:border-[#E2136E]/40 object-cover"
                        referrerPolicy="no-referrer"
                      />
                    </button>

                    <AnimatePresence>
                      {showUserDropdown && (
                        <motion.div
                          initial={{ opacity: 0, scale: 0.95, y: 10 }}
                          animate={{ opacity: 1, scale: 1, y: 0 }}
                          exit={{ opacity: 0, scale: 0.95, y: 10 }}
                          className="absolute right-0 top-full mt-2 bg-white dark:bg-slate-950 text-[#0c101b] dark:text-white border border-slate-200 dark:border-slate-800 w-52 rounded-2xl shadow-2xl p-2 z-50 text-left text-xs font-sans space-y-1 block"
                        >
                          <div className="px-3 py-1.5 border-b border-slate-100 dark:border-slate-800/80">
                            <div className="font-extrabold text-slate-800 dark:text-white truncate">
                              {currentCustomer.name}
                            </div>
                          </div>

                          <button
                            onClick={() => {
                              navigate("/profile");
                              setShowUserDropdown(false);
                            }}
                            className="w-full text-left px-3 py-2 rounded-xl hover:bg-slate-50 dark:hover:bg-slate-805 transition font-semibold text-slate-700 dark:text-slate-350"
                          >
                            My Profile Hub
                          </button>

                          <button
                            onClick={() => {
                              navigate("/wishlist");
                              setShowUserDropdown(false);
                            }}
                            className="w-full text-left px-3 py-2 rounded-xl hover:bg-slate-50 dark:hover:bg-slate-805 transition font-semibold text-slate-700 dark:text-slate-350"
                          >
                            Saved Wishlist
                          </button>
                          <button
                            onClick={() => {
                              navigate("/orders");
                              setShowUserDropdown(false);
                            }}
                            className="w-full text-left px-3 py-2 rounded-xl hover:bg-slate-50 dark:hover:bg-slate-805 transition font-semibold text-slate-700 dark:text-slate-350"
                          >
                            Checkout History
                          </button>
                          <div className="border-t border-slate-100 dark:border-slate-800/80 my-1 pt-1" />
                          <button
                            onClick={() => {
                              logOutCustomer();
                              setShowUserDropdown(false);
                              navigate("/login");
                            }}
                            className="w-full text-left px-3 py-2 text-rose-500 rounded-xl hover:bg-rose-50 dark:hover:bg-rose-955/25 transition font-bold"
                          >
                            Log Out Account
                          </button>
                        </motion.div>
                      )}
                    </AnimatePresence>
                  </div>
                ) : (
                  <Link
                    to="/login"
                    className="p-2 text-slate-600 dark:text-slate-300 hover:text-[#E2136E] rounded-full hover:bg-slate-100 dark:hover:bg-slate-800 transition-all font-sans inline-flex items-center gap-1.5"
                    title="Customer Sign In / Staff Entrance"
                  >
                    <User className="h-5 w-5" />
                  </Link>
                )}
              </div>

              {/* Mobile menu trigger - Enriched Touch Area dropdown */}
              <div className="relative md:hidden" ref={mobileMenuRef}>
                <button
                  ref={hamburgerBtnRef}
                  onClick={() => setIsMobileMenuOpen(!isMobileMenuOpen)}
                  className="p-2.5 text-slate-600 dark:text-slate-350 hover:text-[#E2136E] rounded-full hover:bg-slate-100 dark:hover:bg-slate-800 transition-all active:scale-95 cursor-pointer"
                  aria-label="Mobile Menu Toggle"
                >
                  {isMobileMenuOpen ? (
                    <X className="h-6 w-6 text-slate-700 dark:text-slate-200" />
                  ) : (
                    <Menu className="h-6 w-6 text-slate-700 dark:text-slate-200" />
                  )}
                </button>

                <AnimatePresence>
                  {isMobileMenuOpen && (
                    <motion.div
                      initial={{ opacity: 0, scale: 0.95, y: 10 }}
                      animate={{ opacity: 1, scale: 1, y: 0 }}
                      exit={{ opacity: 0, scale: 0.95, y: 10 }}
                      transition={{ duration: 0.15, ease: "easeOut" }}
                      className="absolute right-0 top-full mt-2 z-[1001] bg-white dark:bg-[#0c101b] border border-slate-200/90 dark:border-slate-800/90 w-[290px] sm:w-[310px] rounded-2xl shadow-2xl p-4 flex flex-col justify-between max-h-[calc(100vh-100px)] overflow-y-auto text-[#0c101b] dark:text-white"
                    >
                      <div className="space-y-4 font-sans text-xs text-left">
                        {/* Important utility and user tracking center tools */}
                        <div className="space-y-1.5">
                          <h3 className="text-[10px] font-mono tracking-widest text-[#E2136E] uppercase font-bold pl-1">
                            TRACKING & RECORDS
                          </h3>
                          <div className="grid grid-cols-1">
                            <Link
                              to="/orders"
                              onClick={() => setIsMobileMenuOpen(false)}
                              className="p-3 bg-slate-50 dark:bg-slate-900/40 border border-slate-105 dark:border-slate-800 rounded-xl flex flex-col gap-1 items-center justify-center text-center hover:bg-slate-100 dark:hover:bg-slate-800/80 transition-colors"
                            >
                              <ShoppingBag
                                className="h-4.5 w-4.5 text-[#E2136E]"
                                style={{
                                  color:
                                    storeSettings?.accentColor || "#E2136E",
                                }}
                              />
                              <span className="text-[10px] font-bold text-slate-700 dark:text-slate-200">
                                My Checkouts & Order Status
                              </span>
                              <span className="text-[8px] text-slate-400 font-mono">
                                History & Tracking →
                              </span>
                            </Link>
                          </div>
                        </div>

                        {/* Display Preferences and Favorites control options */}
                        <div className="space-y-1.5">
                          <h3 className="text-[10px] font-mono tracking-widest text-[#E2136E] uppercase font-bold pl-1">
                            PREFERENCES
                          </h3>
                          <div className="flex flex-col gap-1.5">
                            {/* Highly responsive Wishlist/Favourite Link Option */}
                            <Link
                              to="/wishlist"
                              onClick={() => setIsMobileMenuOpen(false)}
                              className="p-2.5 bg-slate-50 dark:bg-slate-900/40 border border-slate-105 dark:border-slate-800 rounded-xl flex flex-row gap-3 items-center justify-center text-center hover:bg-slate-105 dark:hover:bg-slate-850 transition-colors"
                            >
                              <Heart className="h-4 w-4 text-rose-500 fill-rose-500/10" />
                              <span className="text-[10px] font-bold text-slate-700 dark:text-slate-200">
                                Favorites ({wishlist.length} saved)
                              </span>
                            </Link>
                          </div>
                        </div>
                      </div>

                      {/* Bottom Actions, Account and credentials panel */}
                      <div className="mt-4 pt-3.5 border-t border-slate-100 dark:border-slate-800/80 flex flex-col gap-2">
                        <span className="text-[9px] font-mono font-bold tracking-widest text-slate-400 dark:text-slate-500 uppercase block pl-1 text-left">
                          MY ACCOUNT CENTER
                        </span>
                        {adminToken ? (
                          <Link
                            to="/admin"
                            onClick={() => setIsMobileMenuOpen(false)}
                            className="flex items-center justify-center gap-1.5 text-xs uppercase font-extrabold bg-slate-950 text-emerald-400 py-2.5 rounded-xl border border-emerald-500/20 shadow-md"
                          >
                            <span>GO TO STAFF DASHBOARD</span>
                            <div className="w-1.5 h-1.5 bg-green-400 rounded-full" />
                          </Link>
                        ) : currentCustomer ? (
                          <div className="space-y-1.5 font-sans">
                            <div className="flex items-center gap-2 p-2 bg-[#E2136E]/5 rounded-xl border border-[#E2136E]/10">
                              <img
                                src={currentCustomer.avatar}
                                alt="Avatar"
                                className="h-7 w-7 rounded-full object-cover shrink-0"
                                referrerPolicy="no-referrer"
                              />
                              <div className="min-w-0 flex-1 text-left">
                                <p className="text-[11px] font-bold dark:text-white truncate uppercase">
                                  {currentCustomer.name}
                                </p>
                              </div>
                            </div>
                            <Link
                              to="/profile"
                              onClick={() => setIsMobileMenuOpen(false)}
                              className="w-full flex items-center justify-center bg-slate-900 hover:bg-slate-950 dark:bg-slate-800 dark:hover:bg-slate-700 text-white font-extrabold py-2.5 rounded-xl text-center text-xs tracking-wider uppercase"
                            >
                              <span>GO TO PROFILE HUB</span>
                            </Link>
                            <button
                              onClick={() => {
                                logOutCustomer();
                                setIsMobileMenuOpen(false);
                                navigate("/login");
                              }}
                              className="w-full text-rose-500 hover:bg-rose-50/20 font-bold py-2 border border-rose-500/10 rounded-xl text-[10px] text-center cursor-pointer transition-colors"
                            >
                              Log Out Account
                            </button>
                          </div>
                        ) : (
                          <div className="space-y-1 font-sans">
                            <p className="text-[10px] text-slate-500 dark:text-slate-400 text-center font-medium">
                              Join us to unlock premium dispatches.
                            </p>
                            <Link
                              to="/login"
                              onClick={() => setIsMobileMenuOpen(false)}
                              className="w-full flex items-center justify-center gap-1.5 font-extrabold py-2.5 rounded-xl text-center text-xs tracking-wider uppercase shadow-md transition-all duration-200 active:scale-[0.98] hover:brightness-105 cursor-pointer"
                              style={{
                                backgroundColor:
                                  storeSettings?.accentColor || "#E2136E",
                                color: "#FFFFFF",
                              }}
                            >
                              <User
                                className="h-4 w-4"
                                style={{ color: "#FFFFFF" }}
                              />
                              <span
                                className="font-extrabold text-white"
                                style={{ color: "#FFFFFF" }}
                              >
                                Log In / Sign Up
                              </span>
                            </Link>
                          </div>
                        )}
                        <p className="text-center text-[9px] text-slate-400/80 font-mono font-bold uppercase mt-1">
                          EHAN'S WORLD © 2026
                        </p>
                      </div>
                    </motion.div>
                  )}
                </AnimatePresence>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* MOBILE SECONDARY CATEGORY NAVBAR */}
      <div
        className="md:hidden w-full bg-transparent overflow-x-auto [&::-webkit-scrollbar]:hidden flex items-center h-[52px] select-none relative z-10"
        style={{ msOverflowStyle: "none", scrollbarWidth: "none" }}
      >
        <div className="flex items-center gap-2 px-4 text-[10px] sm:text-xs font-bold uppercase tracking-wider whitespace-nowrap min-w-max h-full">
          <Link
            to="/category/all"
            className={`transition-all px-3 py-1.5 rounded-full border text-[10px] font-extrabold uppercase tracking-wide shrink-0 ${
              isScrolled
                ? location.pathname === "/category/all"
                  ? "text-white"
                  : "bg-white dark:bg-slate-900 border-slate-200 dark:border-slate-800 text-slate-600 dark:text-slate-350 hover:bg-slate-50 dark:hover:bg-slate-800/80"
                : location.pathname === "/category/all"
                  ? "bg-transparent hover:bg-slate-100/5 dark:hover:bg-white/5"
                  : "bg-transparent border-slate-300 dark:border-slate-700 text-slate-800 dark:text-slate-200 hover:border-slate-400 dark:hover:border-slate-500"
            }`}
            style={{
              backgroundColor:
                location.pathname === "/category/all" && isScrolled
                  ? storeSettings?.accentColor || "#E2136E"
                  : undefined,
              borderColor:
                location.pathname === "/category/all"
                  ? storeSettings?.accentColor || "#E2136E"
                  : undefined,
              color:
                location.pathname === "/category/all" && !isScrolled
                  ? storeSettings?.accentColor || "#E2136E"
                  : undefined,
            }}
          >
            All Products
          </Link>

          <Link
            to="/flash-sale"
            className={`transition-all px-3 py-1.5 rounded-full border text-[10px] font-extrabold uppercase tracking-wide shrink-0 flex items-center gap-1.5 ${
              isScrolled
                ? location.pathname === "/flash-sale"
                  ? "text-white"
                  : "bg-white dark:bg-slate-900 border-slate-200 dark:border-slate-800 text-slate-600 dark:text-slate-350 hover:bg-slate-50 dark:hover:bg-slate-800/80"
                : location.pathname === "/flash-sale"
                  ? "bg-transparent hover:bg-slate-100/5 dark:hover:bg-white/5"
                  : "bg-transparent border-slate-300/65 dark:border-slate-700/65 text-slate-800 dark:text-slate-200 hover:border-slate-400 dark:hover:border-slate-500"
            }`}
            style={{
              backgroundColor:
                location.pathname === "/flash-sale" && isScrolled
                  ? storeSettings?.accentColor || "#E2136E"
                  : undefined,
              borderColor:
                location.pathname === "/flash-sale"
                  ? storeSettings?.accentColor || "#E2136E"
                  : undefined,
              color:
                location.pathname === "/flash-sale" && !isScrolled
                  ? storeSettings?.accentColor || "#E2136E"
                  : undefined,
            }}
          >
            {location.pathname !== "/flash-sale" && (
              <span className="relative flex h-1.5 w-1.5">
                <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-red-400 opacity-75"></span>
                <span className="relative inline-flex rounded-full h-1.5 w-1.5 bg-red-500"></span>
              </span>
            )}
            Flash Sale
          </Link>

          {categories.map((cat) => {
            const catPath = cat.toLowerCase().replace(/\s+/g, "-");
            const isActive = location.pathname.includes(catPath);
            return (
              <Link
                key={cat}
                to={`/category/${catPath}`}
                className={`transition-all px-3 py-1.5 rounded-full border text-[10px] font-extrabold uppercase tracking-wide shrink-0 ${
                  isScrolled
                    ? isActive
                      ? "text-white"
                      : "bg-white dark:bg-slate-900 border-slate-200 dark:border-slate-800 text-slate-600 dark:text-slate-350 hover:bg-slate-50 dark:hover:bg-slate-800/80"
                    : isActive
                      ? "bg-transparent hover:bg-slate-100/5 dark:hover:bg-white/5"
                      : "bg-transparent border-slate-300 dark:border-slate-700 text-slate-800 dark:text-slate-200 hover:border-slate-400 dark:hover:border-slate-500"
                }`}
                style={{
                  backgroundColor:
                    isActive && isScrolled
                      ? storeSettings?.accentColor || "#E2136E"
                      : undefined,
                  borderColor: isActive
                    ? storeSettings?.accentColor || "#E2136E"
                    : undefined,
                  color:
                    isActive && !isScrolled
                      ? storeSettings?.accentColor || "#E2136E"
                      : undefined,
                }}
              >
                {cat}
              </Link>
            );
          })}
        </div>
      </div>

      {/* MOBILE EXPANSIVE SEARCH BAR */}
      <AnimatePresence>
        {isSearchOpen && (
          <motion.div
            ref={mobileSearchRef}
            initial={{ opacity: 0, height: 0 }}
            animate={{ opacity: 1, height: "auto" }}
            exit={{ opacity: 0, height: 0 }}
            className="md:hidden bg-white dark:bg-slate-900 border-b border-slate-200 dark:border-slate-800 px-4 py-3 w-full"
          >
            <form onSubmit={handleSearchSubmit} className="relative">
              <input
                type="text"
                placeholder="Search premium product..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                autoFocus
                className="w-full bg-slate-100 dark:bg-slate-800 border-none rounded-full py-2.5 pl-4 pr-10 text-sm focus:outline-none dark:text-white dark:caret-white text-slate-950 font-sans"
              />
              <button
                type="submit"
                className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-400 hover:text-[#E2136E] transition-colors"
                aria-label="Search"
              >
                <Search className="h-4 w-4" />
              </button>
            </form>

            {/* Show suggestions for mobile */}
            {searchQuery.trim().length > 0 && (
              <div className="mt-2 bg-white dark:bg-slate-900 border border-slate-200/60 dark:border-slate-800/60 rounded-xl overflow-hidden shadow-md max-h-60 overflow-y-auto">
                {matchedSuggestions.map((prod) => (
                  <div
                    key={prod.id}
                    onClick={() => selectSuggestion(prod.id)}
                    className="flex items-center gap-3 p-2 border-b border-slate-100 dark:border-slate-800 hover:bg-slate-50 dark:hover:bg-slate-800 cursor-pointer"
                  >
                    <img
                      src={prod.images[0]}
                      alt={prod.title}
                      className="h-8 w-8 object-cover rounded-lg shrink-0"
                      referrerPolicy="no-referrer"
                    />
                    <span className="text-xs font-semibold truncate flex-1 text-slate-800 dark:text-white">
                      {prod.title}
                    </span>
                    <span className="text-xs text-[#E2136E] font-bold shrink-0">
                      {prod.discountPrice} tk
                    </span>
                  </div>
                ))}
              </div>
            )}
          </motion.div>
        )}
      </AnimatePresence>
    </nav>
  );
}
