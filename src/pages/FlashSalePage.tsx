import React, { useState, useEffect } from "react";
import { Link } from "react-router-dom";
import { useApp } from "../context/AppContext";
import ProductCard from "../components/ProductCard";
import { Flame, ArrowLeft, SlidersHorizontal, Sparkles } from "lucide-react";
import { getProductBadges } from "../utils/badgeUtils";

export default function FlashSalePage() {
  const { products } = useApp();

  // Filter & Search states
  const [searchQuery, setSearchQuery] = useState("");
  const [selectedCategory, setSelectedCategory] = useState("all");
  const [sortBy, setSortBy] = useState("discount-value");

  // Timer: synchronized tracking for limited offer expiring (8:00 AM dynamic reset for 24 hour rotation)
  const [timeLeft, setTimeLeft] = useState(() => {
    const now = new Date();
    const target = new Date(now);
    target.setHours(8, 0, 0, 0);
    if (now.getTime() >= target.getTime()) {
      target.setDate(target.getDate() + 1);
    }
    const diffMs = target.getTime() - now.getTime();
    const totalSeconds = Math.max(0, Math.floor(diffMs / 1000));
    const hours = Math.floor(totalSeconds / 3600);
    const minutes = Math.floor((totalSeconds % 3600) / 60);
    const seconds = totalSeconds % 60;
    return { hours, minutes, seconds };
  });

  useEffect(() => {
    const updateCountdown = () => {
      const now = new Date();
      const target = new Date(now);
      target.setHours(8, 0, 0, 0);
      if (now.getTime() >= target.getTime()) {
        target.setDate(target.getDate() + 1);
      }
      const diffMs = target.getTime() - now.getTime();
      const totalSeconds = Math.max(0, Math.floor(diffMs / 1000));
      const hours = Math.floor(totalSeconds / 3600);
      const minutes = Math.floor((totalSeconds % 3600) / 60);
      const seconds = totalSeconds % 60;
      setTimeLeft({ hours, minutes, seconds });
    };

    const timer = setInterval(updateCountdown, 1000);
    return () => clearInterval(timer);
  }, []);

  // Filter to find only discounted products
  const saleProducts = products.filter((p) => getProductBadges(p, products).isSale);

  // Apply search query, category filters, and sorting
  const filteredProducts = saleProducts.filter((p) => {
    // 1. Search Query
    if (searchQuery.trim() !== "") {
      const query = searchQuery.toLowerCase();
      const matchTitle = p.title.toLowerCase().includes(query);
      const matchCat = p.category.toLowerCase().includes(query);
      const matchDesc = p.description?.toLowerCase().includes(query) || false;
      if (!matchTitle && !matchCat && !matchDesc) return false;
    }

    // 2. Category
    if (selectedCategory !== "all" && p.category.toLowerCase() !== selectedCategory.toLowerCase()) {
      return false;
    }

    return true;
  });

  // Sorting logic
  const sortedProducts = [...filteredProducts].sort((a, b) => {
    switch (sortBy) {
      case "price-low":
        return a.discountPrice - b.discountPrice;
      case "price-high":
        return b.discountPrice - a.discountPrice;
      case "rating":
        return b.rating - a.rating;
      case "discount-percentage":
        const percentA = ((a.price - a.discountPrice) / a.price) * 100;
        const percentB = ((b.price - b.discountPrice) / b.price) * 100;
        return percentB - percentA;
      case "discount-value":
      default:
        const diffA = a.price - a.discountPrice;
        const diffB = b.price - b.discountPrice;
        return diffB - diffA; // biggest Tk discount first
    }
  });

  // Extract available unique categories from actual sale products
  const availableCategories = Array.from(new Set(saleProducts.map((p) => p.category))) as string[];

  return (
    <div id="flash-sale-page-root" className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6 space-y-10">
      
      {/* BREADCRUMBS & NAVIGATION */}
      <div className="flex items-center justify-between">
        <Link
          to="/"
          className="inline-flex items-center gap-2 text-xs font-bold text-slate-500 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white transition-colors uppercase tracking-wider font-mono"
        >
          <ArrowLeft className="h-4 w-4" />
          <span>Back to Home</span>
        </Link>
        <span className="text-[10px] bg-[#E2136E]/10 text-[#E2136E] px-3 py-1 rounded-full font-bold font-mono tracking-widest uppercase">
          Pre-Payment Unlocked
        </span>
      </div>

      {/* HERO COMPONENT FOR CELESTIAL FLASH SALE */}
      <div className="relative overflow-hidden rounded-2xl bg-slate-950 text-white p-6 border border-slate-800 shadow-lg max-w-md mx-auto w-full">
        {/* Glow Spheres */}
        <div className="absolute top-0 right-0 h-48 w-48 bg-[#E2136E]/10 rounded-full blur-2xl pointer-events-none -mr-12 -mt-12" />
        <div className="absolute bottom-0 left-0 h-48 w-48 bg-[#8C3494]/10 rounded-full blur-2xl pointer-events-none -ml-12 -mb-12" />

        <div className="relative z-10 flex flex-col items-center space-y-4">
          <div className="flex items-center gap-1.5 justify-center">
            <span className="h-1.5 w-1.5 rounded-full bg-[#E2136E] animate-ping" />
            <p className="text-[10px] font-mono font-bold tracking-widest text-slate-300 uppercase">
              Flash Sale Ends In
            </p>
          </div>
          
          <div className="flex justify-center items-center gap-4 w-full max-w-[280px]">
            {[
              { val: timeLeft.hours, label: "Hours" },
              { val: timeLeft.minutes, label: "Mins" },
              { val: timeLeft.seconds, label: "Secs" }
            ].map((clock, idx) => (
              <div key={idx} className="flex-1 flex flex-col items-center">
                <div className="w-full bg-slate-900 text-white border border-slate-800 rounded-xl py-2.5 text-center text-xl sm:text-2xl font-black font-mono shadow-sm animate-pulse-slow">
                  {clock.val.toString().padStart(2, "0")}
                </div>
                <span className="text-[9px] font-mono tracking-wider text-slate-500 mt-1 uppercase font-bold">
                  {clock.label}
                </span>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* SEARCH AND CONTROLS */}
      <div className="bg-white dark:bg-slate-900 border border-slate-200/50 dark:border-slate-800/80 rounded-2xl p-4 sm:p-5 shadow-sm">
        <div className="flex flex-col md:flex-row gap-4 justify-between items-center">
          
          {/* Main search block */}
          <div className="relative w-full md:max-w-md">
            <input
              type="text"
              placeholder="Search active markdown items..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="w-full pl-10 pr-4 py-2.5 bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 rounded-xl text-xs dark:text-white outline-none focus:ring-1 focus:ring-[#E2136E] transition-all"
            />
            <span className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400">
              <SlidersHorizontal className="h-4 w-4" />
            </span>
          </div>

          {/* Filtering options */}
          <div className="flex flex-col sm:flex-row gap-2.5 w-full md:w-auto items-stretch sm:items-center justify-end overflow-hidden">
            
            {/* Category tabs selection */}
            <div className="flex gap-1 bg-slate-100 dark:bg-slate-950 p-1 rounded-xl border border-slate-200/40 dark:border-slate-850 overflow-x-auto max-w-full scrollbar-none [scrollbar-width:none] [&::-webkit-scrollbar]:hidden shrink-0">
              <button
                onClick={() => setSelectedCategory("all")}
                className={`px-3 py-1.5 rounded-lg text-xs font-bold font-mono transition-colors shrink-0 ${
                  selectedCategory === "all"
                    ? "bg-white dark:bg-slate-900 text-[#E2136E] shadow-sm"
                    : "text-slate-500 dark:text-slate-400 hover:text-slate-800 dark:hover:text-white"
                }`}
              >
                All
              </button>
              {availableCategories.map((c) => (
                <button
                  key={c}
                  onClick={() => setSelectedCategory(c)}
                  className={`px-3 py-1.5 rounded-lg text-xs font-bold font-mono transition-colors shrink-0 ${
                    selectedCategory.toLowerCase() === c.toLowerCase()
                      ? "bg-white dark:bg-slate-900 text-[#E2136E] shadow-sm"
                      : "text-slate-500 dark:text-slate-400 hover:text-slate-800 dark:hover:text-white"
                  }`}
                >
                  {c}
                </button>
              ))}
            </div>

            {/* In-sale Sorting */}
            <select
              value={sortBy}
              onChange={(e) => setSortBy(e.target.value)}
              className="bg-slate-50 dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl py-2 px-3 text-xs text-slate-800 dark:text-slate-100 outline-none focus:ring-1 focus:ring-[#E2136E] font-medium leading-relaxed shrink-0 cursor-pointer"
            >
              <option value="discount-value" className="bg-white dark:bg-slate-900 text-slate-900 dark:text-slate-100">Biggest Tk Discount First</option>
              <option value="discount-percentage" className="bg-white dark:bg-slate-900 text-slate-900 dark:text-slate-100">Highest % Saved First</option>
              <option value="price-low" className="bg-white dark:bg-slate-900 text-slate-900 dark:text-slate-100">Price: Low to High</option>
              <option value="price-high" className="bg-white dark:bg-slate-900 text-slate-900 dark:text-slate-100">Price: High to Low</option>
              <option value="rating" className="bg-white dark:bg-slate-900 text-slate-900 dark:text-slate-100">Top Customer Rated</option>
            </select>

          </div>
        </div>
      </div>

      {/* SALE PRODUCTS CATALOGUE GRID */}
      {sortedProducts.length > 0 ? (
        <div className="grid grid-cols-2 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-2.5 sm:gap-6">
          {sortedProducts.map((product) => (
            <ProductCard key={product.id} product={product} />
          ))}
        </div>
      ) : (
        <div className="bg-white dark:bg-slate-900 border border-slate-200/50 dark:border-slate-800/80 rounded-3xl p-12 text-center max-w-lg mx-auto space-y-4">
          <div className="h-14 w-14 bg-rose-50 dark:bg-[#E2136E]/10 rounded-full flex items-center justify-center text-rose-500 mx-auto">
            <Flame className="h-6 w-6" />
          </div>
          <div>
            <h3 className="text-sm font-extrabold text-slate-900 dark:text-white uppercase tracking-wider">No sale items match your filter</h3>
            <p className="text-xs text-slate-550 dark:text-slate-400 mt-1 font-medium">
              Try adjusting your search criteria, choosing another category, or viewing the catalog parameters.
            </p>
          </div>
          <button
            onClick={() => {
              setSearchQuery("");
              setSelectedCategory("all");
              setSortBy("discount-value");
            }}
            className="bg-[#E2136E] text-white text-xs font-bold py-3 px-6 rounded-xl inline-flex items-center gap-1.5 shadow"
          >
            <Sparkles className="h-4 w-4" />
            <span>Reset Discount Filters</span>
          </button>
        </div>
      )}

    </div>
  );
}
