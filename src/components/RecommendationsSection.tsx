import React, { useState, useEffect } from "react";
import { Compass } from "lucide-react";
import ProductCard from "./ProductCard";
import { Product } from "../types";
import { useApp } from "../context/AppContext";

export default function RecommendationsSection() {
  const { currentCustomer, products } = useApp();
  const [recommendations, setRecommendations] = useState<Product[]>([]);

  useEffect(() => {
    // Collect recently viewed IDs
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
        console.error("Error reading guest views", e);
      }
    }

    const recentlyViewed = ids
      .map((id) => products.find((p) => p.id === id))
      .filter((p): p is Product => !!p);

    const viewedCats = recentlyViewed.map((p) => p.category);
    let recList: Product[] = [];
    
    if (viewedCats.length > 0) {
      // Recommend products in the same category, excluding already viewed
      recList = products.filter(
        (p) => viewedCats.includes(p.category) && !recentlyViewed.some((rv) => rv.id === p.id)
      );
    }
    
    // Fill up to 4 items with top rated items not already viewed or recommended
    if (recList.length < 4) {
      const extra = products
        .filter((p) => !recentlyViewed.some((rv) => rv.id === p.id) && !recList.some((rl) => rl.id === p.id))
        .sort((a, b) => b.rating - a.rating);
      recList = [...recList, ...extra];
    }
    
    setRecommendations(recList.slice(0, 4));
  }, [currentCustomer, products]);

  if (recommendations.length === 0) return null;

  return (
    <section key="recommendations" id="recommendations-section" className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
      <div className="flex items-end justify-between border-b border-slate-200 dark:border-slate-800/60 pb-4 mb-8">
        <div className="space-y-1">
          <div className="flex items-center gap-1.5 text-[#E2136E]">
            <Compass className="h-4 w-4" />
            <span className="text-xs font-mono font-bold uppercase tracking-wider">Curated Matches</span>
          </div>
          <h3 className="text-xl sm:text-2xl font-extrabold tracking-wide font-display dark:text-white uppercase">
            RECOMMENDED FOR YOU
          </h3>
        </div>
        <div className="text-[10px] uppercase font-mono tracking-wider font-extrabold text-emerald-500 bg-emerald-500/10 px-2 py-0.5 rounded">
          Personalized
        </div>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
        {recommendations.map((p) => (
          <ProductCard key={p.id} product={p} />
        ))}
      </div>
    </section>
  );
}
