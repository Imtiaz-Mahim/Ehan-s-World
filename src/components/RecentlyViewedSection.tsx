import React, { useState, useEffect } from "react";
import { Clock } from "lucide-react";
import ProductCard from "./ProductCard";
import { Product } from "../types";
import { useApp } from "../context/AppContext";

export default function RecentlyViewedSection() {
  const { currentCustomer, products } = useApp();
  const [recentlyViewed, setRecentlyViewed] = useState<Product[]>([]);

  useEffect(() => {
    let ids: string[] = [];
    if (currentCustomer && currentCustomer.viewedProductIds) {
      ids = currentCustomer.viewedProductIds;
    } else {
      try {
        const guestViewsRaw = localStorage.getItem("ehans_guest_views");
        if (guestViewsRaw) {
          ids = JSON.parse(guestViewsRaw);
        }
      } catch (e) {
        console.error("Error reading guest views list", e);
      }
    }
    if (ids && ids.length > 0) {
      const list = ids
        .map((id) => products.find((p) => p.id === id))
        .filter((p): p is Product => !!p);
      setRecentlyViewed(list);
    } else {
      setRecentlyViewed([]);
    }
  }, [currentCustomer, products]);

  const handleClear = () => {
    localStorage.removeItem("ehans_guest_views");
    setRecentlyViewed([]);
  };

  if (recentlyViewed.length === 0) return null;

  return (
    <section key="recentlyViewed" id="recently-viewed-section" className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
      <div className="flex items-end justify-between border-b border-slate-200 dark:border-slate-800/60 pb-4 mb-8">
        <div className="space-y-1">
          <div className="flex items-center gap-1.5 text-[#E2136E]">
            <Clock className="h-4 w-4" />
            <span className="text-xs font-mono font-bold uppercase tracking-wider">Journey Tracker</span>
          </div>
          <h3 className="text-xl sm:text-2xl font-extrabold tracking-wide font-display dark:text-white uppercase">
            RECENTLY VIEWED ITEMS
          </h3>
        </div>
        <button
          onClick={handleClear}
          className="text-[10px] uppercase font-mono font-extrabold tracking-wider text-slate-400 hover:text-[#E2136E]"
        >
          Clear History
        </button>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
        {recentlyViewed.slice(0, 4).map((p) => (
          <ProductCard key={p.id} product={p} />
        ))}
      </div>
    </section>
  );
}
