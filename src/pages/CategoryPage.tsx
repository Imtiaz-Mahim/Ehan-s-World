import React, { useState, useEffect } from "react";
import { useParams, useSearchParams, Link } from "react-router-dom";
import { useApp } from "../context/AppContext";
import ProductCard from "../components/ProductCard";
import { SlidersHorizontal, Search, RotateCcw, Sparkles, AlertCircle, X } from "lucide-react";
import { motion, AnimatePresence } from "motion/react";

export default function CategoryPage() {
  const { categoryName } = useParams();
  const [searchParams, setSearchParams] = useSearchParams();
  const { products, setIsCartOpen, setQuickViewProductId } = useApp();

  // Filter drawer trigger state
  const [isFilterOpen, setIsFilterOpen] = useState(false);
  const [showStickyFilter, setShowStickyFilter] = useState(false);

  useEffect(() => {
    const handleScroll = () => {
      if (window.scrollY > 200) {
        setShowStickyFilter(true);
      } else {
        setShowStickyFilter(false);
      }
    };
    window.addEventListener("scroll", handleScroll, { passive: true });
    return () => window.removeEventListener("scroll", handleScroll);
  }, []);
  
  // Search keyword synced from URL or live typing
  const [searchQuery, setSearchQuery] = useState("");
  
  // Advanced Filter state variables
  const [selectedCategory, setSelectedCategory] = useState("all");
  const [minPrice, setMinPrice] = useState<string>("");
  const [maxPrice, setMaxPrice] = useState<string>("");
  const [minRating, setMinRating] = useState(0);
  const [inStockOnly, setInStockOnly] = useState(false);
  const [discountOnly, setDiscountOnly] = useState(false);
  const [sortBy, setSortBy] = useState("featured");

  // Sync state with URL category parameter & search query
  useEffect(() => {
    if (categoryName) {
      if (categoryName === "all") {
        setSelectedCategory("all");
      } else {
        const readable = categoryName.replace(/-/g, " ");
        // Find existing closest category dynamically from products list
        const dynamicCats = Array.from(new Set(products.map((p) => p.category).filter(Boolean))) as string[];
        const match = dynamicCats.find(
          (c) => c.toLowerCase() === readable.toLowerCase()
        );
        setSelectedCategory(match || readable);
      }
    }

    const q = searchParams.get("search");
    if (q) {
      setSearchQuery(q);
    } else {
      setSearchQuery("");
    }

    const f = searchParams.get("filter");
    if (f === "discount") {
      setDiscountOnly(true);
    }
  }, [categoryName, searchParams, products]);

  // Sync category filter back to URL for clean SPA routing state
  const handleCategoryTab = (cat: string) => {
    setSelectedCategory(cat);
    const slug = cat === "all" ? "all" : cat.toLowerCase().replace(/\s+/g, "-");
    
    // Maintain search query if any
    const q = searchParams.get("search");
    if (q) {
      setSearchParams({ search: q });
    }
  };

  // Reset Filters Utility
  const resetFilters = () => {
    setSelectedCategory("all");
    setMinPrice("");
    setMaxPrice("");
    setMinRating(0);
    setInStockOnly(false);
    setDiscountOnly(false);
    setSortBy("featured");
    setSearchQuery("");
    setSearchParams({});
  };

  // 1. FILTERING SEQUENCES
  const filteredProducts = products.filter((p) => {
    // A. Category Filter
    if (selectedCategory !== "all" && p.category.toLowerCase() !== selectedCategory.toLowerCase()) {
      return false;
    }

    // B. Search Query Filter
    if (searchQuery.trim()) {
      const q = searchQuery.toLowerCase();
      const inTitle = p.title.toLowerCase().includes(q);
      const inCategory = p.category.toLowerCase().includes(q);
      const inDesc = p.description.toLowerCase().includes(q);
      if (!inTitle && !inCategory && !inDesc) {
        return false;
      }
    }

    // C. Price Filter
    const prodPrice = p.discountPrice || p.price;
    if (minPrice.trim()) {
      const minVal = Number(minPrice);
      if (!isNaN(minVal) && prodPrice < minVal) {
        return false;
      }
    }
    if (maxPrice.trim()) {
      const maxVal = Number(maxPrice);
      if (!isNaN(maxVal) && prodPrice > maxVal) {
        return false;
      }
    }

    // D. Rating Filter
    if (p.rating < minRating) {
      return false;
    }

    // E. Stock Filter
    if (inStockOnly && !p.inStock) {
      return false;
    }

    // F. Discount Only Filter
    if (discountOnly && p.price <= (p.discountPrice || p.price)) {
      return false;
    }

    return true;
  });

  // 2. SORTING SEQUENCES
  const sortedProducts = [...filteredProducts].sort((a, b) => {
    switch (sortBy) {
      case "price-low-high":
        return (a.discountPrice || a.price) - (b.discountPrice || b.price);
      case "price-high-low":
        return (b.discountPrice || b.price) - (a.discountPrice || a.price);
      case "highest-rated":
        return b.rating - a.rating;
      case "biggest-discount":
        const discountA = a.price - (a.discountPrice || a.price);
        const discountB = b.price - (b.discountPrice || b.price);
        return discountB - discountA;
      case "newest":
        // Sort by id or mock date index sequence
        return b.id.localeCompare(a.id);
      case "featured":
      default:
        return (b.featured ? 1 : 0) - (a.featured ? 1 : 0);
    }
  });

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
    return ["all", ...sorted];
  }, [products]);

  return (
    <div id="catalog-page-root" className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-5 sm:py-10 space-y-5 sm:space-y-8">
      
      {/* PAGE HEADER */}
      {selectedCategory !== "all" && (
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-3 bg-slate-900 border border-slate-800 p-4 sm:p-8 rounded-2xl sm:rounded-3xl text-white relative overflow-hidden dark:bg-[#0a0a0a] dark:border-white/5">
          <div className="space-y-1 sm:space-y-1.5 relative z-10 w-full">
            <span className="text-[9px] sm:text-[10px] tracking-widest font-mono font-bold text-[#E2136E] uppercase">
              {selectedCategory.toUpperCase()}
            </span>
            <h1 className="text-base sm:text-3xl font-extrabold font-display uppercase tracking-wide">
              {selectedCategory}
            </h1>
            <p className="text-[10px] sm:text-xs text-slate-400 max-w-lg font-sans leading-relaxed">
              Curated from authentic international channels, backed with upfront package inspections and swift refund protection.
            </p>
          </div>

          {/* Dynamic Image backdrop */}
          <div className="absolute top-0 right-0 h-full w-1/3 bg-gradient-to-l from-[#E2136E]/10 to-transparent pointer-events-none hidden md:block" />
        </div>
      )}

      <div className="w-full space-y-4 sm:space-y-6">
        
        {/* SORTING & FILTER CONTROLS BAR */}
        <div className="flex flex-col sm:flex-row justify-between items-center bg-white dark:bg-[#0a0a0a] border border-slate-150 dark:border-white/5 p-3 sm:p-4 rounded-xl sm:rounded-2xl shadow-sm text-[11px] sm:text-xs gap-3">
          <div className="flex items-center gap-2 w-full sm:w-auto">
            {/* THE TRIGGER ACCESS BUTTON */}
            <button
              onClick={() => {
                setIsFilterOpen(true);
                setIsCartOpen(false); // Remove other popups (close cart drawer)
                setQuickViewProductId(null); // Remove quick view overlay
              }}
              className="flex items-center gap-1.5 bg-[#E2136E] text-white text-[10px] sm:text-xs font-bold px-3 py-2 sm:px-4 sm:py-2.5 rounded-lg sm:rounded-xl shadow-md shadow-[#E2136E]/15 hover:opacity-95 transition-all uppercase tracking-wider font-mono cursor-pointer shrink-0"
            >
              <SlidersHorizontal className="h-3.5 w-3.5" />
              <span>Advance Filter</span>
            </button>

            <div className="font-semibold text-slate-500 dark:text-slate-400 truncate">
              Showing <span className="text-[#E2136E] font-bold font-mono text-xs sm:text-sm">{sortedProducts.length}</span> items
            </div>
          </div>

          <div className="flex items-center gap-1.5 shrink-0 w-full sm:w-auto justify-start sm:justify-end">
            <span className="font-bold text-slate-400 font-mono text-[9px] sm:text-[10px] uppercase">SORT BY</span>
            <select
              value={sortBy}
              onChange={(e) => setSortBy(e.target.value)}
              className="bg-slate-100 dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-lg sm:rounded-xl py-1.5 px-2.5 sm:py-2 sm:px-3 text-[11px] sm:text-xs focus:outline-none focus:ring-1 focus:ring-[#E2136E] text-slate-800 dark:text-slate-100"
            >
              <option value="featured" className="bg-white dark:bg-slate-900 text-slate-900 dark:text-slate-100">Featured Priority</option>
              <option value="price-low-high" className="bg-white dark:bg-slate-900 text-slate-900 dark:text-slate-100">Price: Low to High</option>
              <option value="price-high-low" className="bg-white dark:bg-slate-900 text-slate-900 dark:text-slate-100">Price: High to Low</option>
              <option value="highest-rated" className="bg-white dark:bg-slate-900 text-slate-900 dark:text-slate-100">Highest Customer Rated</option>
              <option value="biggest-discount" className="bg-white dark:bg-slate-900 text-slate-900 dark:text-slate-100">Biggest TK Discount</option>
              <option value="newest" className="bg-white dark:bg-slate-900 text-slate-900 dark:text-slate-100">New Releases</option>
            </select>
          </div>
        </div>

        {/* THE CARDS GRID (Sleeker 4-column layout on large viewports because sidebar is floating) */}
        {sortedProducts.length > 0 ? (
          <div className="grid grid-cols-2 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-2.5 sm:gap-6">
            {sortedProducts.map((p) => (
              <ProductCard key={p.id} product={p} />
            ))}
          </div>
        ) : (
          <div className="bg-white dark:bg-slate-900 border border-slate-150 dark:border-white/5 rounded-3xl p-12 text-center max-w-lg mx-auto space-y-4">
            <div className="h-14 w-14 bg-slate-50 dark:bg-slate-950 rounded-full flex items-center justify-center text-slate-400 mx-auto">
              <AlertCircle className="h-6 w-6" />
            </div>
            <div className="space-y-1">
              <h3 className="text-sm font-extrabold text-slate-900 dark:text-white uppercase tracking-wider">No matching products</h3>
              <p className="text-xs text-slate-500 dark:text-slate-400">
                We couldn't locate any products with those custom filter properties. Think about relaxing some filters, raising price margins or resetting all filters below.
              </p>
            </div>
            <button
              onClick={resetFilters}
              className="bg-slate-950 dark:bg-gradient-to-r dark:from-[#E2136E] dark:to-[#8C3494] text-white dark:text-white text-xs font-bold py-2 px-4 rounded-xl shadow inline-flex items-center gap-1.5"
            >
              <RotateCcw className="h-3.5 w-3.5" />
              <span>Reset All Filters</span>
            </button>
          </div>
        )}

      </div>

      {/* SLIDE-OUT LEFT FILTER DRAWER */}
      <AnimatePresence>
        {isFilterOpen && (
          <>
            {/* Backdrop */}
            <motion.div
               initial={{ opacity: 0 }}
               animate={{ opacity: 1 }}
               exit={{ opacity: 0 }}
               onClick={() => setIsFilterOpen(false)}
               className="fixed top-[104px] sm:top-[116px] md:top-[72px] bottom-[-150px] left-0 right-0 bg-black/55 backdrop-blur-xs z-[30]"
            />

            {/* Sliding Panel */}
            <motion.div
               initial={{ x: "-100%" }}
               animate={{ x: 0 }}
               exit={{ x: "-100%" }}
               transition={{ type: "spring", damping: 25, stiffness: 220 }}
               className="fixed top-[104px] sm:top-[116px] md:top-[72px] bottom-0 left-0 w-80 max-w-[90vw] bg-white dark:bg-[#0c101b] border-r border-t border-slate-200/60 dark:border-white/10 shadow-2xl z-[35] flex flex-col p-6 overflow-y-auto"
            >
              <div className="flex items-center justify-between border-b border-slate-100 dark:border-slate-800/80 pb-4 mb-6">
                <h3 className="text-xs font-bold uppercase tracking-wider text-slate-900 dark:text-white flex items-center gap-2">
                  <SlidersHorizontal className="h-4 w-4 text-[#E2136E]" />
                  Advance Filter
                </h3>
                <div className="flex items-center gap-3">
                  <button
                    onClick={resetFilters}
                    className="text-[10px] font-bold text-slate-400 hover:text-[#E2136E] flex items-center gap-1 font-mono transition-colors"
                  >
                    <RotateCcw className="h-3 w-3" />
                    Reset
                  </button>
                  <button
                    onClick={() => setIsFilterOpen(false)}
                    className="flex items-center justify-center p-2.5 bg-slate-100 hover:bg-[#E2136E] hover:text-white dark:bg-slate-800 dark:hover:bg-[#E2136E] text-slate-700 dark:text-slate-200 rounded-full transition-all cursor-pointer shadow-xs min-h-[44px] min-w-[44px] active:scale-95"
                    aria-label="Close Filter"
                  >
                    <X className="h-5 w-5" />
                  </button>
                </div>
              </div>

              {/* FILTER OPTIONS BODY */}
              <div className="space-y-6 flex-grow">
                {/* SEARCH BAR INPUT */}
                <div className="space-y-1.5">
                  <label className="text-[10px] font-bold uppercase tracking-wider text-slate-400 block font-mono">
                    Live Search Keyword
                  </label>
                  <div className="relative">
                    <input
                      type="text"
                      placeholder="Type brand, style, beauty..."
                      value={searchQuery}
                      onChange={(e) => setSearchQuery(e.target.value)}
                      className="w-full bg-slate-100 dark:bg-slate-900 border-none rounded-xl py-2.5 pl-3 pr-10 text-xs focus:ring-1 focus:ring-[#E2136E] dark:text-white dark:caret-white text-slate-900"
                    />
                    <Search className="absolute right-3.5 top-1/2 -translate-y-1/2 h-3.5 w-3.5 text-slate-400" />
                  </div>
                </div>

                {/* CATEGORIES BUTTON TABS */}
                <div className="space-y-1.5">
                  <label className="text-[10px] font-bold uppercase tracking-wider text-slate-400 block font-mono">
                    Category Division
                  </label>
                  <div className="flex flex-col gap-1.5">
                    {categories.map((cat) => (
                      <button
                        key={cat}
                        onClick={() => handleCategoryTab(cat)}
                        className={`text-left text-xs font-semibold px-3 py-2 rounded-xl transition-all ${
                          (cat === "all" && selectedCategory === "all") || (selectedCategory.toLowerCase() === cat.toLowerCase())
                            ? "bg-[#E2136E] text-white font-bold shadow-md shadow-[#E2136E]/15"
                            : "text-slate-600 dark:text-slate-400 hover:bg-slate-50 dark:hover:bg-slate-800/40"
                        }`}
                      >
                        <span className="capitalize">{cat === "all" ? "All Products" : cat}</span>
                      </button>
                    ))}
                  </div>
                </div>

                 {/* MINIMUM & MAXIMUM PRICE FILTER INPUTS */}
                <div className="space-y-1.5">
                  <label className="text-[10px] font-bold uppercase tracking-wider text-slate-400 block font-mono">
                    Price Range (tk)
                  </label>
                  <div className="grid grid-cols-2 gap-2">
                    <div className="relative">
                      <input
                        type="number"
                        min="0"
                        placeholder="Min price"
                        value={minPrice}
                        onChange={(e) => setMinPrice(e.target.value)}
                        className="w-full bg-slate-100 dark:bg-slate-900 border-none rounded-xl py-2 px-2.5 text-xs focus:ring-1 focus:ring-[#E2136E] dark:text-white dark:caret-white text-slate-900"
                      />
                      {minPrice && (
                        <button
                          type="button"
                          onClick={() => setMinPrice("")}
                          className="absolute right-2 top-1/2 -translate-y-1/2 text-[10px] text-slate-400 hover:text-[#E2136E]"
                        >
                          ×
                        </button>
                      )}
                    </div>
                    <div className="relative">
                      <input
                        type="number"
                        min="0"
                        placeholder="Max price"
                        value={maxPrice}
                        onChange={(e) => setMaxPrice(e.target.value)}
                        className="w-full bg-slate-100 dark:bg-slate-900 border-none rounded-xl py-2 px-2.5 text-xs focus:ring-1 focus:ring-[#E2136E] dark:text-white dark:caret-white text-slate-900"
                      />
                      {maxPrice && (
                        <button
                          type="button"
                          onClick={() => setMaxPrice("")}
                          className="absolute right-2 top-1/2 -translate-y-1/2 text-[10px] text-slate-400 hover:text-[#E2136E]"
                        >
                          ×
                        </button>
                      )}
                    </div>
                  </div>
                </div>

                {/* MINIMUM RATING STAR FILTER */}
                <div className="space-y-1.5">
                  <label className="text-[10px] font-bold uppercase tracking-wider text-slate-400 block font-mono">
                    Minimum Rating
                  </label>
                  <div className="flex gap-1.5">
                    {[0, 3, 4, 4.5].map((stars) => (
                      <button
                        key={stars}
                        onClick={() => setMinRating(stars)}
                        className={`flex-1 py-1.5 rounded-xl border text-[10px] font-mono font-bold transition-all ${
                          minRating === stars
                            ? "border-[#E2136E] bg-[#E2136E]/5 dark:bg-[#E2136E]/10 text-[#E2136E]"
                            : "border-slate-200 dark:border-slate-800 text-slate-500 dark:text-slate-400 hover:border-slate-400 dark:hover:border-slate-700"
                        }`}
                      >
                        {stars === 0 ? "All" : `${stars} ★+`}
                      </button>
                    ))}
                  </div>
                </div>

                {/* IN STOCK ONLY / DISCOUNT ONLY OPTION TOGGLES */}
                <div className="space-y-2.5 pt-2 border-t border-slate-100 dark:border-slate-800">
                  <label className="flex items-center gap-2.5 cursor-pointer">
                    <input
                      type="checkbox"
                      checked={inStockOnly}
                      onChange={(e) => setInStockOnly(e.target.checked)}
                      className="rounded border-slate-300 text-[#E2136E] focus:ring-[#E2136E] h-4 w-4 accent-[#E2136E]"
                    />
                    <span className="text-xs font-semibold text-slate-600 dark:text-slate-300">
                      In Stock Only
                    </span>
                  </label>

                  <label className="flex items-center gap-2.5 cursor-pointer">
                    <input
                      type="checkbox"
                      checked={discountOnly}
                      onChange={(e) => setDiscountOnly(e.target.checked)}
                      className="rounded border-slate-300 text-[#E2136E] focus:ring-[#E2136E] h-4 w-4 accent-[#E2136E]"
                    />
                    <span className="text-xs font-semibold text-slate-600 dark:text-slate-300 flex items-center gap-1">
                      Discount Only
                      <span className="text-[9px] bg-rose-500 text-white font-mono rounded px-1 text-center scale-90">SALE</span>
                    </span>
                  </label>
                </div>
              </div>

              <div className="border-t border-slate-100 dark:border-slate-800 pt-4 mt-6">
                <button
                  onClick={() => setIsFilterOpen(false)}
                  className="w-full bg-[#E2136E] text-white py-3 rounded-xl text-xs font-bold uppercase tracking-wider hover:opacity-90 transition-all cursor-pointer font-bold"
                >
                  View Results
                </button>
              </div>

            </motion.div>
          </>
        )}
      </AnimatePresence>

      {/* FLOATING ACTION FILTER BUTTON */}
      <AnimatePresence>
        {showStickyFilter && !isFilterOpen && (
          <motion.div
            initial={{ scale: 0.8, opacity: 0, y: 30 }}
            animate={{ scale: 1, opacity: 1, y: 0 }}
            exit={{ scale: 0.8, opacity: 0, y: 30 }}
            className="fixed bottom-6 left-6 z-40 md:bottom-8 md:left-8"
          >
            <button
              onClick={() => {
                setIsFilterOpen(true);
                setIsCartOpen(false);
                setQuickViewProductId(null);
              }}
              className="flex items-center gap-2 bg-[#E2136E] text-white text-xs font-extrabold px-5 py-3.5 rounded-full shadow-2xl hover:bg-[#c00f5c] transition-all uppercase tracking-wider font-mono cursor-pointer active:scale-95"
              id="sticky-floating-filter-btn"
            >
              <SlidersHorizontal className="h-4 w-4" />
              <span>Advance Filter</span>
            </button>
          </motion.div>
        )}
      </AnimatePresence>

    </div>
  );
}
