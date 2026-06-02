import React, { useState, useEffect } from "react";
import { useApp } from "../context/AppContext";
import { X, Star, ShoppingCart, Heart, ShieldCheck, Truck, RotateCcw } from "lucide-react";
import { motion, AnimatePresence } from "motion/react";
import { getProductBadges, getStockStatus } from "../utils/badgeUtils";

export default function QuickViewModal() {
  const { products, quickViewProductId, setQuickViewProductId, addToCart, toggleWishlist, isInWishlist } = useApp();
  const [activeImageIndex, setActiveImageIndex] = useState(0);
  const [purchaseQuantity, setPurchaseQuantity] = useState(1);
  const [zoomStyle, setZoomStyle] = useState<React.CSSProperties>({ backgroundPosition: "0% 0%" });

  // Get current active product
  const product = products.find((p) => p.id === quickViewProductId) || null;

  // Reset image index and purchase quantities on load
  useEffect(() => {
    setActiveImageIndex(0);
    setPurchaseQuantity(1);
  }, [quickViewProductId]);

  if (!product) return null;

  const discountPercent = product.price > product.discountPrice
    ? Math.round(((product.price - product.discountPrice) / product.price) * 100)
    : 0;

  const isWish = isInWishlist(product.id);

  // Compute active dynamic/manual badges
  const badges = getProductBadges(product, products);
  const stockStatus = getStockStatus(product.stockQuantity);

  const activeBadgesList: { text: string; icon: string; style: string }[] = [];
  if (badges) {
    if (badges.isNew) {
      activeBadgesList.push({
        text: `New Arrival`,
        icon: "🆕",
        style: "bg-emerald-50 text-emerald-700 border-emerald-100 dark:bg-emerald-950/40 dark:text-emerald-300 dark:border-emerald-900/40"
      });
    }
    if (badges.isTrending) {
      activeBadgesList.push({
        text: "Trending",
        icon: "🔥",
        style: "bg-amber-50 text-amber-700 border-amber-100 dark:bg-amber-950/40 dark:text-amber-300 dark:border-amber-900/40"
      });
    }
    if (badges.isBestSeller) {
      activeBadgesList.push({
        text: "Best Seller",
        icon: "🏆",
        style: "bg-yellow-50 text-yellow-700 border-yellow-105 border-yellow-100 dark:bg-yellow-950/40 dark:text-yellow-300 dark:border-yellow-900/40"
      });
    }
    if (badges.isSale) {
      activeBadgesList.push({
        text: "Sale",
        icon: "💸",
        style: "bg-rose-50 text-[#E2136E] border-rose-100 dark:bg-rose-950/40 dark:text-[#E2136E] dark:border-rose-900/40 font-bold"
      });
    }
    if (badges.isFeatured) {
      activeBadgesList.push({
        text: "Featured",
        icon: "⭐",
        style: "bg-indigo-50 text-indigo-700 border-indigo-100 dark:bg-indigo-950/40 dark:text-indigo-300 dark:border-indigo-900/40"
      });
    }
  }

  const incrementQty = () => {
    if (purchaseQuantity < product.stockQuantity) {
      setPurchaseQuantity((q) => q + 1);
    }
  };

  const decrementQty = () => {
    if (purchaseQuantity > 1) {
      setPurchaseQuantity((q) => q - 1);
    }
  };

  // Image Zoom Hover Effect
  const handleMouseMove = (e: React.MouseEvent<HTMLDivElement>) => {
    const { left, top, width, height } = e.currentTarget.getBoundingClientRect();
    const x = ((e.clientX - left) / width) * 100;
    const y = ((e.clientY - top) / height) * 100;
    setZoomStyle({
      backgroundImage: `url(${product.images[activeImageIndex]})`,
      backgroundPosition: `${x}% ${y}%`,
      backgroundSize: "200%"
    });
  };

  return (
    <AnimatePresence>
      <div 
        id="quick-view-modal"
        className="fixed inset-0 z-50 flex items-center justify-center p-4"
      >
        {/* BACKDROP */}
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          onClick={() => setQuickViewProductId(null)}
          className="absolute inset-0 bg-slate-950/70 backdrop-blur-sm"
        />

        {/* CONTAINER */}
        <motion.div
          initial={{ opacity: 0, scale: 0.9, y: 30 }}
          animate={{ opacity: 1, scale: 1, y: 0 }}
          exit={{ opacity: 0, scale: 0.9, y: 30 }}
          transition={{ type: "spring", bounce: 0.15, duration: 0.5 }}
          className="relative bg-white dark:bg-slate-900 w-full max-w-4xl rounded-3xl overflow-hidden shadow-2xl z-10 border border-slate-200/50 dark:border-slate-800/50 grid grid-cols-1 md:grid-cols-2 max-h-[90vh] overflow-y-auto"
        >
          {/* Close button */}
          <button
            onClick={() => setQuickViewProductId(null)}
            className="absolute top-4 right-4 z-20 p-2 bg-slate-100 dark:bg-slate-800 hover:bg-[#E2136E] hover:text-white dark:hover:bg-[#E2136E] dark:text-white dark:hover:text-white rounded-full transition-all hover:rotate-90 duration-300"
            aria-label="Close Modal"
          >
            <X className="h-5 w-5" />
          </button>

          {/* MAIN GALLERY PANEL Left */}
          <div className="p-6 sm:p-8 flex flex-col justify-between border-r border-slate-100 dark:border-slate-800">
            {/* Interactive Zoom Display */}
            <div 
              onMouseMove={handleMouseMove}
              className="relative aspect-square rounded-2xl overflow-hidden bg-slate-50 dark:bg-slate-950 border border-slate-100 dark:border-slate-800 group cursor-zoom-in"
            >
              <img
                src={product.images[activeImageIndex]}
                alt={product.title}
                className="w-full h-full object-cover transition-opacity duration-300 group-hover:opacity-0"
                referrerPolicy="no-referrer"
              />
              <div 
                className="absolute inset-0 opacity-0 group-hover:opacity-100 transition-opacity duration-200 bg-no-repeat"
                style={zoomStyle}
              />

              {/* Dynamic Overlapping Badges on Quick View */}
              {activeBadgesList.length > 0 && (
                <div className="absolute top-4 left-4 flex flex-col gap-1 items-start z-10">
                  {activeBadgesList.map((b, idx) => (
                    <span 
                      key={idx} 
                      className={`text-[8px] sm:text-[9px] font-mono font-bold uppercase tracking-wider py-0.5 px-1.5 rounded border shadow-sm flex items-center gap-1 leading-none ${b.style}`}
                    >
                      <span>{b.icon}</span>
                      <span>{b.text}</span>
                    </span>
                  ))}
                </div>
              )}
            </div>

            {/* Thumbnail Selectors */}
            <div className="flex gap-3 mt-4">
              {product.images.map((img, idx) => (
                <button
                  key={idx}
                  onClick={() => setActiveImageIndex(idx)}
                  className={`relative aspect-square w-16 sm:w-20 rounded-xl overflow-hidden border-2 bg-slate-50 dark:bg-slate-950 shrink-0 transition-all ${
                    idx === activeImageIndex 
                      ? "border-[#E2136E] scale-105 shadow-md" 
                      : "border-transparent hover:border-slate-300 dark:hover:border-slate-700"
                  }`}
                >
                  <img src={img} alt="" className="h-full w-full object-cover" referrerPolicy="no-referrer" />
                </button>
              ))}
            </div>
          </div>

          {/* DETAIL SPECIFICATION PANEL Right */}
          <div className="p-6 sm:p-8 flex flex-col justify-between">
            <div className="space-y-4">
              {/* Category */}
              <span className="text-xs font-mono font-bold text-[#E2136E] uppercase tracking-widest">
                {product.category}
              </span>

              {/* Title */}
              <h2 className="text-xl sm:text-2xl font-extrabold text-slate-900 dark:text-white font-display leading-tight">
                {product.title}
              </h2>

              {/* Rating stars & review status */}
              <div className="flex items-center gap-2">
                <div className="flex gap-0.5">
                  {[1, 2, 3, 4, 5].map((s) => (
                    <Star
                      key={s}
                      className={`h-4 w-4 ${
                        s <= Math.round(product.rating)
                          ? "text-[#E2136E] fill-[#E2136E]"
                          : "text-slate-300 dark:text-slate-700"
                      }`}
                    />
                  ))}
                </div>
                <span className="text-xs font-semibold text-slate-500 dark:text-slate-400">
                  {product.rating} Rating ({product.reviewCount} customer reviews)
                </span>
              </div>

              {/* Price setup */}
              <div className="flex items-baseline gap-3 py-2 border-y border-slate-100 dark:border-slate-800">
                <span className="text-2xl font-extrabold text-[#0c101b] dark:text-[#E2136E] font-mono">
                  {product.discountPrice} tk
                </span>
                {product.price > product.discountPrice && (
                  <>
                    <span className="text-sm line-through text-slate-400 font-mono">
                      {product.price} tk
                    </span>
                    <span className="text-xs text-rose-500 font-bold font-mono">
                      ({discountPercent}% OFF)
                    </span>
                  </>
                )}
              </div>

              {/* Description */}
              <p className="text-xs sm:text-sm text-slate-500 dark:text-slate-300 leading-relaxed max-h-36 overflow-y-auto pr-1">
                {product.description}
              </p>

              {/* Inventory details */}
              <div className="text-xs flex items-center gap-2 border-t pt-2 border-slate-100 dark:border-slate-800">
                <span className="font-semibold text-slate-400">Availability:</span>
                {stockStatus && stockStatus.message ? (
                  <span className={`py-0.5 px-2 rounded-full border text-[10px] font-bold font-mono tracking-wide ${stockStatus.colorClass}`}>
                    {stockStatus.message}
                  </span>
                ) : (
                  <span className="text-emerald-500 font-bold uppercase flex items-center gap-1 font-mono">
                    <span className="w-1.5 h-1.5 rounded-full bg-emerald-500 animate-pulse" />
                    In Stock ({product.stockQuantity} units left)
                  </span>
                )}
              </div>

              {/* Premium logistics badge cards */}
              <div className="grid grid-cols-2 gap-3 pt-2">
                <div className="border border-slate-200/50 dark:border-slate-800 p-2.5 rounded-xl flex items-center gap-2.5 bg-slate-50/50 dark:bg-slate-950/20">
                  <Truck className="h-5 w-5 text-[#E2136E] shrink-0" />
                  <div className="min-w-0">
                    <h5 className="text-[10px] font-bold text-slate-800 dark:text-slate-200 uppercase tracking-wider">Fast Delivery</h5>
                    <p className="text-[9px] text-slate-500 dark:text-slate-400 truncate tracking-wide">{product.deliveryDuration || "1-5 days across BD"}</p>
                  </div>
                </div>
                <div className="border border-slate-200/50 dark:border-slate-800 p-2.5 rounded-xl flex items-center gap-2.5 bg-slate-50/50 dark:bg-slate-950/20">
                  <ShieldCheck className="h-5 w-5 text-[#E2136E] shrink-0" />
                  <div className="min-w-0">
                    <h5 className="text-[10px] font-bold text-slate-800 dark:text-slate-200 uppercase tracking-wider">Authentic</h5>
                    <p className="text-[9px] text-slate-500 dark:text-slate-400">100% genuine elite</p>
                  </div>
                </div>
              </div>
            </div>

            {/* ACTION TRIGGERS */}
            <div className="space-y-4 pt-6 border-t border-slate-100 dark:border-slate-800 mt-6">
              {product.stockQuantity > 0 && (
                <div className="flex items-center gap-4">
                  <span className="text-xs font-semibold text-slate-500 dark:text-slate-400">Quantity</span>
                  <div className="flex items-center border border-slate-300 dark:border-slate-700 rounded-xl overflow-hidden py-1 px-1 shrink-0 bg-slate-50 dark:bg-slate-950">
                    <button
                      onClick={decrementQty}
                      className="h-8 w-8 rounded-lg flex items-center justify-center hover:bg-slate-200 dark:hover:bg-slate-800 text-sm font-bold dark:text-white"
                      aria-label="Decrease Quantity"
                    >
                      -
                    </button>
                    <span className="w-10 text-center text-xs font-bold font-mono dark:text-white">
                      {purchaseQuantity}
                    </span>
                    <button
                      onClick={incrementQty}
                      className="h-8 w-8 rounded-lg flex items-center justify-center hover:bg-slate-200 dark:hover:bg-slate-800 text-sm font-bold dark:text-white"
                      disabled={purchaseQuantity >= product.stockQuantity}
                      aria-label="Increase Quantity"
                    >
                      +
                    </button>
                  </div>
                </div>
              )}

              <div className="flex gap-3">
                {/* Add to Cart button */}
                <button
                  onClick={() => {
                    addToCart(product, purchaseQuantity);
                    setQuickViewProductId(null);
                  }}
                  disabled={product.stockQuantity === 0}
                  className="flex-1 flex items-center justify-center gap-2.5 bg-slate-950 dark:bg-gradient-to-r dark:from-[#E2136E] dark:to-[#8C3494] text-white dark:text-white py-3 rounded-xl text-xs font-extrabold hover:opacity-90 transition-all disabled:bg-slate-100 dark:disabled:bg-slate-800 disabled:text-slate-400 cursor-pointer shadow-lg active:scale-[98%]"
                >
                  <ShoppingCart className="h-4 w-4" />
                  <span>ADD {purchaseQuantity > 1 ? `(${purchaseQuantity}) ITEMS` : ""} TO BAG</span>
                </button>

                {/* Add to wishlist toggle button */}
                <button
                  onClick={() => toggleWishlist(product.id)}
                  className={`p-3 rounded-xl border flex items-center justify-center transition-all ${
                    isWish
                      ? "bg-rose-50 border-rose-200 text-rose-500 fill-current"
                      : "border-slate-300 hover:border-slate-950 dark:border-slate-700 dark:text-white dark:hover:bg-slate-800"
                  }`}
                  aria-label="Toggle Wishlist"
                >
                  <Heart className="h-4.5 w-4.5" />
                </button>
              </div>
            </div>
          </div>
        </motion.div>
      </div>
    </AnimatePresence>
  );
}
