import React from "react";
import { Link } from "react-router-dom";
import { useApp } from "../context/AppContext";
import ProductCard from "../components/ProductCard";
import { Heart, ShoppingBag, ArrowRight } from "lucide-react";
import { motion } from "motion/react";

export default function WishlistPage() {
  const { wishlist, products } = useApp();

  // Find products that match wishlist IDs
  const wishlistProducts = products.filter((p) => wishlist.includes(p.id));

  return (
    <div id="wishlist-page-root" className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10 space-y-8">
      
      {/* HEADER SECTION */}
      <div className="flex flex-col items-center text-center space-y-2 mb-10">
        <span className="text-xs font-mono font-bold tracking-widest text-[#E2136E] uppercase">
          Your Private Cabinet
        </span>
        <h2 className="text-2xl sm:text-3xl font-extrabold text-slate-900 dark:text-white font-display uppercase tracking-wide">
          MY WISHLIST ({wishlistProducts.length} ITEMS)
        </h2>
        <div className="h-1 w-12 bg-gradient-to-r from-[#E2136E] to-[#8C3494] rounded" />
      </div>

      {wishlistProducts.length > 0 ? (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6 animate-fade-in">
          {wishlistProducts.map((p) => (
            <ProductCard key={p.id} product={p} />
          ))}
        </div>
      ) : (
        <div className="bg-white dark:bg-slate-900 border rounded-3xl p-12 text-center max-w-lg mx-auto space-y-5 shadow-sm">
          <div className="h-16 w-16 bg-slate-50 dark:bg-slate-950 rounded-full flex items-center justify-center text-slate-400 mx-auto border border-dashed border-slate-200">
            <Heart className="h-6 w-6 text-slate-400" />
          </div>
          <div>
            <h3 className="text-sm font-extrabold text-slate-900 dark:text-white uppercase tracking-wider">Wishlist is entirely empty</h3>
            <p className="text-xs text-slate-450 dark:text-slate-500 mt-1 max-w-sm mx-auto">
              You haven't pinned any premium products to your wish cupboard yet. Begin browsing our collections.
            </p>
          </div>
          <Link
            to="/category/all"
            className="bg-slate-950 dark:bg-gradient-to-r dark:from-[#E2136E] dark:to-[#8C3494] text-white dark:text-white text-xs font-extrabold py-3.5 px-6 rounded-xl inline-flex items-center gap-2 shadow-lg hover:opacity-90 transition-all"
          >
            <span>Start Exploring Collections</span>
            <ArrowRight className="h-4 w-4" />
          </Link>
        </div>
      )}

    </div>
  );
}
