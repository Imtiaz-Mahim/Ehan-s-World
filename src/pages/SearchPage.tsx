import React, { useState, useEffect, useMemo } from "react";
import { useSearchParams, useNavigate, Link } from "react-router-dom";
import { useApp } from "../context/AppContext";
import { Product } from "../types";
import ProductCard from "../components/ProductCard";
import { Search, X, Filter, Sparkles, TrendingUp, History, RefreshCcw } from "lucide-react";
import { motion } from "motion/react";

const TRENDING_SEARCHES = ["Matte Lipsticks", "Luxury Heels", "Tokyo Apparel", "Sport Carbon Sneakers", "Waterproof Longwear"];

export default function SearchPage() {
  const { products, recordSearchHistory, currentCustomer } = useApp();
  const [searchParams, setSearchParams] = useSearchParams();
  const navigate = useNavigate();

  const query = searchParams.get("q") || "";
  const [localQuery, setLocalQuery] = useState(query);

  // States for query filters & sorting
  const [selectedCategory, setSelectedCategory] = useState<string>("all");
  const [minPrice, setMinPrice] = useState<string>("");
  const [maxPrice, setMaxPrice] = useState<string>("");
  const [sortBy, setSortBy] = useState<string>("relevance");
  const [showFilters, setShowFilters] = useState(false);

  // Search History State (Persisted)
  const [recentSearches, setRecentSearches] = useState<string[]>(() => {
    const saved = localStorage.getItem("ehans_recent_searches");
    return saved ? JSON.parse(saved) : ["Heels", "Matte Lip", "Apparel"];
  });

  // Track search term on query run
  useEffect(() => {
    setLocalQuery(query);
    if (query.trim()) {
      // Save unique search history
      setRecentSearches((prev) => {
        const next = [query, ...prev.filter((q) => q.toLowerCase() !== query.toLowerCase())].slice(0, 6);
        localStorage.setItem("ehans_recent_searches", JSON.stringify(next));
        return next;
      });
      recordSearchHistory(query);
    }
  }, [query]);

  // Handle Form Submission
  const handleSearchSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (localQuery.trim()) {
      setSearchParams({ q: localQuery });
    } else {
      setSearchParams({});
    }
  };

  // Clear query helper
  const handleClearAll = () => {
    setLocalQuery("");
    setMinPrice("");
    setMaxPrice("");
    setSelectedCategory("all");
    setSearchParams({});
  };

  // Keyboard escape search list
  useEffect(() => {
    const handleEsc = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        setLocalQuery("");
      }
    };
    window.addEventListener("keydown", handleEsc);
    return () => window.removeEventListener("keydown", handleEsc);
  }, []);

  // Filter & sort computation
  const filteredProducts = useMemo(() => {
    return products.filter((p) => {
      const matchQuery =
        !query ||
        p.title.toLowerCase().includes(query.toLowerCase()) ||
        p.description.toLowerCase().includes(query.toLowerCase()) ||
        p.category.toLowerCase().includes(query.toLowerCase()) ||
        (p.tags || []).some((t) => t.toLowerCase().includes(query.toLowerCase()));

      const matchCategory = selectedCategory === "all" || p.category.toLowerCase() === selectedCategory.toLowerCase();
      
      let matchPrice = true;
      const prodPrice = p.discountPrice || p.price;
      if (minPrice.trim()) {
        const minVal = Number(minPrice);
        if (!isNaN(minVal) && prodPrice < minVal) {
          matchPrice = false;
        }
      }
      if (maxPrice.trim()) {
        const maxVal = Number(maxPrice);
        if (!isNaN(maxVal) && prodPrice > maxVal) {
          matchPrice = false;
        }
      }

      return matchQuery && matchCategory && matchPrice;
    });
  }, [products, query, selectedCategory, minPrice, maxPrice]);

  // Sort computation
  const sortedProducts = useMemo(() => {
    const list = [...filteredProducts];
    if (sortBy === "priceAsc") {
      return list.sort((a, b) => (a.discountPrice || a.price) - (b.discountPrice || b.price));
    }
    if (sortBy === "priceDesc") {
      return list.sort((a, b) => (b.discountPrice || b.price) - (a.discountPrice || a.price));
    }
    if (sortBy === "rating") {
      return list.sort((a, b) => b.rating - a.rating);
    }
    return list; // Relevance
  }, [filteredProducts, sortBy]);

  // Extract Category Filters
  const categories = useMemo(() => {
    const list = new Set(products.map((p) => p.category));
    return ["all", ...Array.from(list)];
  }, [products]);

  // Recommendations helper if empty
  const recommendedProducts = useMemo(() => {
    return products.filter((p) => p.featured || p.trending).slice(0, 4);
  }, [products]);

  return (
    <div className="max-w-7xl mx-auto px-4 py-8 space-y-8 animate-fade-in text-xs select-none">
      
      {/* 1. TOP TITLE BREADCRUMB */}
      <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4">
        <div>
          <span className="font-mono text-[10px] uppercase font-bold text-slate-400 tracking-widest block mb-1">EHAN'S WORLD GLOBAL ARCHIVE</span>
          <h1 className="text-2xl font-black uppercase text-slate-900 dark:text-white tracking-tight flex items-center gap-1.5">
            <Search className="text-[#E2136E]" />
            Search Catalog Portal
          </h1>
        </div>
        <p className="text-[11px] text-slate-400">
          Querying {products.length} registered elite designs with realtime inventory.
        </p>
      </div>

      {/* 2. MAIN SEARCH MECHANISM */}
      <div className="bg-white dark:bg-slate-900 border p-6 rounded-3xl shadow-sm space-y-4">
        <form onSubmit={handleSearchSubmit} className="relative flex items-center">
          <Search className="absolute left-4.5 text-slate-400 h-5 w-5" />
          <input
            type="text"
            placeholder="Search for luxury apparel, lipsticks, heels, premium sneakers..."
            value={localQuery}
            onChange={(e) => setLocalQuery(e.target.value)}
            className="w-full bg-slate-50 dark:bg-slate-950/70 border py-4 pl-12 pr-12 rounded-2xl dark:text-white text-sm focus:ring-1 focus:ring-[#E2136E]/60 outline-none"
          />
          {localQuery && (
            <button
              type="button"
              onClick={() => setLocalQuery("")}
              className="absolute right-4 p-1 rounded-full text-slate-400 hover:text-black dark:hover:text-white cursor-pointer"
            >
              <X className="h-4.5 w-4.5" />
            </button>
          )}
        </form>

        {/* RECENT & TRENDING SEARCH TRACKS */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6 pt-2">
          {/* Recent Searches */}
          <div className="space-y-2">
            <span className="flex items-center gap-1.5 text-[10px] font-mono uppercase font-bold text-slate-400 tracking-wider">
              <History className="h-3.5 w-3.5" />
              Recent Explorations:
            </span>
            <div className="flex flex-wrap gap-1.5">
              {recentSearches.map((term, i) => (
                <button
                  key={`${term}-${i}`}
                  onClick={() => {
                    setLocalQuery(term);
                    setSearchParams({ q: term });
                  }}
                  className="bg-slate-50 hover:bg-slate-100 dark:bg-slate-950 dark:hover:bg-slate-800 text-slate-655 dark:text-slate-300 py-1.5 px-3 rounded-xl border border-transparent hover:border-slate-300 dark:hover:border-slate-700 transition cursor-pointer text-[11px]"
                >
                  {term}
                </button>
              ))}
              {recentSearches.length > 0 && (
                <button
                  onClick={() => {
                    setRecentSearches([]);
                    localStorage.removeItem("ehans_recent_searches");
                  }}
                  className="text-[10px] text-[#E2136E] font-bold underline pl-1 select-none hover:opacity-80 cursor-pointer"
                >
                  Clear History
                </button>
              )}
            </div>
          </div>

          {/* Trending Searches */}
          <div className="space-y-2">
            <span className="flex items-center gap-1.5 text-[10px] font-mono uppercase font-bold text-slate-400 tracking-wider">
              <TrendingUp className="h-3.5 w-3.5 text-rose-500" />
              Trending Queries:
            </span>
            <div className="flex flex-wrap gap-1.5">
              {TRENDING_SEARCHES.map((term) => (
                <button
                  key={term}
                  onClick={() => {
                    setLocalQuery(term);
                    setSearchParams({ q: term });
                  }}
                  className="bg-rose-500/5 hover:bg-rose-500/10 text-[#E2136E] font-bold py-1.5 px-3 rounded-xl border border-[#E2136E]/10 transition cursor-pointer text-[11px]"
                >
                  ⚡ {term}
                </button>
              ))}
            </div>
          </div>
        </div>
      </div>

      {/* 3. FILTER & COUNT PANEL */}
      <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4 border-b pb-4">
        <div className="flex items-center gap-2">
          <button
            onClick={() => setShowFilters(!showFilters)}
            className={`flex items-center gap-2 px-4 py-2 border rounded-xl font-bold cursor-pointer transition ${
              showFilters ? "bg-slate-900 border-slate-900 text-white dark:bg-slate-850" : "bg-white dark:bg-slate-900 text-slate-700 dark:text-white"
            }`}
          >
            <Filter className="h-4 w-4" />
            <span>Filters & Sort Options</span>
          </button>
          
          {query && (
            <button
              onClick={handleClearAll}
              className="text-slate-500 hover:text-black dark:hover:text-white underline cursor-pointer"
            >
              Clear Current Term
            </button>
          )}
        </div>

        <span className="text-[11px] font-mono text-slate-400 font-bold uppercase tracking-wider">
          Results Found: {sortedProducts.length} items
        </span>
      </div>

      {/* FILTER COLLAPSIBLE BAR */}
      {showFilters && (
        <motion.div
          initial={{ height: 0, opacity: 0 }}
          animate={{ height: "auto", opacity: 1 }}
          className="bg-white dark:bg-slate-900 p-6 rounded-3xl border shadow-sm grid grid-cols-1 md:grid-cols-3 gap-6 overflow-hidden"
        >
          {/* Category selection list */}
          <div className="space-y-2">
            <span className="text-[10px] font-mono font-black uppercase text-slate-400 block tracking-wider">Select Category Group</span>
            <div className="flex flex-wrap gap-1.5">
              {categories.map((catString) => (
                <button
                  type="button"
                  key={catString}
                  onClick={() => setSelectedCategory(catString)}
                  className={`py-1.5 px-3 rounded-xl text-[11px] border cursor-pointer font-extrabold uppercase transition-all ${
                    selectedCategory === catString
                      ? "bg-[#E2136E] border-[#E2136E] text-white"
                      : "bg-slate-50 dark:bg-slate-950 dark:text-white hover:bg-slate-100"
                  }`}
                >
                  {catString}
                </button>
              ))}
            </div>
          </div>

          {/* USER PRICE MIN/MAX LIMIT INPUTS */}
          <div className="space-y-2">
            <span className="text-[10px] font-mono font-black uppercase text-slate-400 block tracking-wider">Price Range Limit (tk)</span>
            <div className="grid grid-cols-2 gap-2">
              <div className="relative flex items-center">
                <input
                  type="number"
                  min="0"
                  placeholder="Min amount"
                  value={minPrice}
                  onChange={(e) => setMinPrice(e.target.value)}
                  className="w-full bg-slate-55 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 py-2.5 px-3 rounded-xl text-slate-800 dark:text-slate-100 outline-none focus:ring-1 focus:ring-[#E2136E] text-[11px]"
                />
                {minPrice && (
                  <button
                    type="button"
                    onClick={() => setMinPrice("")}
                    className="absolute right-3 text-slate-400 hover:text-[#E2136E] font-bold"
                  >
                    ×
                  </button>
                )}
              </div>
              <div className="relative flex items-center">
                <input
                  type="number"
                  min="0"
                  placeholder="Max amount"
                  value={maxPrice}
                  onChange={(e) => setMaxPrice(e.target.value)}
                  className="w-full bg-slate-55 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 py-2.5 px-3 rounded-xl text-slate-800 dark:text-slate-100 outline-none focus:ring-1 focus:ring-[#E2136E] text-[11px]"
                />
                {maxPrice && (
                  <button
                    type="button"
                    onClick={() => setMaxPrice("")}
                    className="absolute right-3 text-slate-400 hover:text-[#E2136E] font-bold"
                  >
                    ×
                  </button>
                )}
              </div>
            </div>
          </div>

          {/* Sorting metrics */}
          <div className="space-y-2">
            <span className="text-[10px] font-mono font-black uppercase text-slate-400 block tracking-wider">Sorting Metrics</span>
            <select
              value={sortBy}
              onChange={(e) => setSortBy(e.target.value)}
              className="w-full bg-slate-50 dark:bg-slate-900 border border-slate-200 dark:border-slate-800 py-2.5 px-3 rounded-xl text-slate-800 dark:text-slate-100 outline-none focus:ring-1 focus:ring-[#E2136E]"
            >
              <option value="relevance" className="bg-white dark:bg-slate-900 text-slate-900 dark:text-slate-100">Highly Relevant Sort</option>
              <option value="priceAsc" className="bg-white dark:bg-slate-900 text-slate-900 dark:text-slate-100">Price: Lowest first</option>
              <option value="priceDesc" className="bg-white dark:bg-slate-900 text-slate-900 dark:text-slate-100">Price: Highest first</option>
              <option value="rating" className="bg-white dark:bg-slate-900 text-slate-900 dark:text-slate-100">Review star rating</option>
            </select>
          </div>
        </motion.div>
      )}

      {/* 4. RESULTS GRID VIEWPORT OR EMPTY STATE RECOVERY */}
      {sortedProducts.length > 0 ? (
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-6 animate-fade-in-up">
          {sortedProducts.map((p) => (
            <ProductCard key={p.id} product={p} />
          ))}
        </div>
      ) : (
        /* SEARCH RECOVERY UX & EMPTY STATE RECOVERY WITH RECOMMENDED ITEMS */
        <div className="bg-slate-100/40 dark:bg-slate-950/20 border rounded-3xl p-12 text-center text-xs space-y-8 select-none">
          <div className="w-16 h-16 rounded-full bg-rose-500/10 flex items-center justify-center mx-auto text-rose-500/80">
            <Search className="h-8 w-8" />
          </div>

          <div className="max-w-md mx-auto space-y-2">
            <h3 className="text-sm font-extrabold uppercase tracking-wide dark:text-white">
              No Direct Matches in Archive
            </h3>
            <p className="text-slate-400 leading-relaxed text-[11px] px-4">
              Our system registry has zero direct hits matching "<strong>{query}</strong>". Try clearing your keyword or seek one of our recommended choices below.
            </p>
          </div>

          <div className="flex justify-center gap-3">
            <button
              onClick={handleClearAll}
              className="bg-[#E2136E] text-white font-bold py-3.5 px-6 rounded-2xl shadow-lg hover:opacity-90 transform hover:scale-[102%] transition duration-300 uppercase tracking-widest cursor-pointer"
            >
              Reset Search Filter
            </button>
            <Link
              to="/"
              className="bg-white hover:bg-slate-100 dark:bg-slate-900 border text-slate-700 dark:text-white font-bold py-3.5 px-6 rounded-2xl hover:scale-[102%] transition uppercase tracking-widest flex items-center gap-1.5"
            >
              <span>Continue Shopping</span>
            </Link>
          </div>

          {/* Catalog category quick links suggesting fallback route */}
          <div className="pt-4 max-w-xl mx-auto border-t border-slate-200 dark:border-slate-800 space-y-3.5">
            <span className="text-[10px] font-mono font-extrabold uppercase text-slate-400 block tracking-widest">
              Explore Product Category Groups:
            </span>
            <div className="flex flex-wrap justify-center gap-2">
              {categories.filter(c => c !== "all").map((cat) => (
                <Link
                  key={cat}
                  to={`/category/${cat}`}
                  className="bg-slate-100 dark:bg-slate-900 border hover:border-[#E2136E] hover:text-[#E2136E] dark:text-white py-2 px-4 rounded-xl transition font-extrabold uppercase tracking-wide"
                >
                  {cat}
                </Link>
              ))}
            </div>
          </div>

          {/* Recommended Products Feed */}
          <div className="text-left pt-12 space-y-4">
            <h4 className="text-xs font-black uppercase tracking-wider text-slate-900 dark:text-white flex items-center gap-1.5">
              <Sparkles className="h-4 w-4 text-[#E2136E] animate-pulse" />
              Recommended EHAN'S WORLD Essentials
            </h4>
            <div className="grid grid-cols-2 lg:grid-cols-4 gap-6">
              {recommendedProducts.map((p) => (
                <ProductCard key={p.id} product={p} />
              ))}
            </div>
          </div>
        </div>
      )}

    </div>
  );
}
