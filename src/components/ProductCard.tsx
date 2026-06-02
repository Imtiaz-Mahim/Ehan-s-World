import React from "react";
import { Link, useNavigate } from "react-router-dom";
import { useApp } from "../context/AppContext";
import { Product } from "../types";
import { Star, Heart, Eye, ShoppingCart, Sparkles } from "lucide-react";
import { motion } from "motion/react";
import { getProductBadges, getStockStatus } from "../utils/badgeUtils";

interface ProductCardProps {
  product: Product;
  key?: string | number;
}

export default function ProductCard({ product }: ProductCardProps) {
  const { addToCart, toggleWishlist, isInWishlist, setQuickViewProductId, products } = useApp();
  const navigate = useNavigate();
  
  const isWish = isInWishlist(product.id);
  const discountPercent = product.price > product.discountPrice
    ? Math.round(((product.price - product.discountPrice) / product.price) * 100)
    : 0;

  // Compute active dynamic/manual badges
  const badges = getProductBadges(product, products);
  const stockStatus = getStockStatus(product.stockQuantity);

  const activeBadgesList: { text: string; icon: string; style: string }[] = [];
  if (badges.isNew) {
    activeBadgesList.push({
      text: "New",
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
      style: "bg-yellow-50 text-yellow-700 border-yellow-100 dark:bg-yellow-950/40 dark:text-yellow-300 dark:border-yellow-900/40"
    });
  }
  if (badges.isSale) {
    activeBadgesList.push({
      text: "Sale",
      icon: "💸",
      style: "bg-rose-50 text-rose-700 border-rose-100 dark:bg-rose-950/40 dark:text-rose-300 dark:border-rose-900/40 font-bold"
    });
  }
  if (badges.isFeatured) {
    activeBadgesList.push({
      text: "Featured",
      icon: "⭐",
      style: "bg-indigo-50 text-indigo-700 border-indigo-10 border-indigo-100 dark:bg-indigo-950/40 dark:text-indigo-300 dark:border-indigo-900/40"
    });
  }

  // Countdown Timer state for "Sale" products with rotation (target 8:00 AM daily reset)
  const [timeLeft, setTimeLeft] = React.useState(() => {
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

  React.useEffect(() => {
    if (!badges.isSale || product.price <= product.discountPrice) return;
    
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

    const interval = setInterval(updateCountdown, 1000);
    return () => clearInterval(interval);
  }, [badges.isSale, product.id, product.price, product.discountPrice]);

  // Rating Stars Creator
  const renderStars = (rating: number) => {
    return (
      <div className="flex items-center gap-0.5">
        {[1, 2, 3, 4, 5].map((star) => (
          <Star
            key={star}
            className={`h-3 w-3 ${
              star <= Math.round(rating)
                ? "text-[#E2136E] fill-[#E2136E]"
                : "text-slate-300 dark:text-neutral-800"
            }`}
          />
        ))}
      </div>
    );
  };

  const handleCardClick = (e: React.MouseEvent) => {
    const target = e.target as HTMLElement;
    // Check if click was inside a button or clickable icon
    if (target.closest("button") || target.closest("a") === null && target.closest("button") !== null) {
      return;
    }
    // Prevent navigating if clicking directly inside standard browser elements that already have interactions
    if (target.closest("a")) {
      return;
    }
    navigate(`/product/${product.id}`);
  };

  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, margin: "-50px" }}
      onClick={handleCardClick}
      className="group relative bg-white dark:bg-[#0a0a0a] border border-slate-200/50 dark:border-white/5 rounded-2xl overflow-hidden transition-all duration-300 shadow-sm hover:shadow-xl hover:border-[#E2136E]/40 flex flex-col justify-between cursor-pointer"
    >
      
      {/* BADGES & WISHLIST OVERLAY */}
      <div className="absolute top-2 left-2 right-2 sm:top-3 sm:left-3 sm:right-3 z-10 flex items-start justify-between gap-1">
        
        {/* Dynamic Marketing Badges Queue */}
        <div className="flex flex-col gap-1 items-start max-w-[70%]">
          {activeBadgesList.map((b, idx) => (
            <span 
              key={idx} 
              className={`text-[8px] sm:text-[9px] font-mono font-bold uppercase tracking-wider py-0.5 px-1.5 sm:px-2 rounded-md shadow-xs border flex items-center gap-1 leading-none ${b.style}`}
            >
              <span>{b.icon}</span>
              <span>{b.text}</span>
            </span>
          ))}

          {/* Discount Percentage block if no Sale text badge acts as cover fallback */}
          {discountPercent > 0 && !badges.isSale && (
            <span className="bg-[#E2136E] text-white text-[8px] sm:text-[9px] font-mono font-bold py-0.5 px-1.5 rounded-md shadow-xs">
              -{discountPercent}%
            </span>
          )}
        </div>

        {/* Wishlist Trigger */}
        <button
          onClick={() => toggleWishlist(product.id)}
          className={`p-1.5 sm:p-2 rounded-full shadow-md backdrop-blur-md transition-all hover:scale-110 shrink-0 ${
            isWish 
              ? "bg-[#E2136E] text-white" 
              : "bg-white/80 dark:bg-[#0a0a0a]/80 text-slate-500 dark:text-slate-400 hover:text-[#E2136E]"
          }`}
          aria-label="Add to Wishlist"
        >
          <Heart className={`h-3 w-3 sm:h-4 sm:w-4 ${isWish ? "fill-current" : ""}`} />
        </button>
      </div>

      {/* PRODUCT IMAGE & HOVER INTERACTIVITY */}
      <div className="relative aspect-square overflow-hidden bg-slate-50 dark:bg-[#050505] shrink-0">
        <Link to={`/product/${product.id}`} className="block h-full w-full">
          <img
            src={product.images[0]}
            alt={product.title}
            className="h-full w-full object-cover transition-transform duration-700 ease-out group-hover:scale-110"
            referrerPolicy="no-referrer"
          />
        </Link>

        {/* Flash Sale Countdown Overlay BAR */}
        {badges.isSale && product.price > product.discountPrice && (
          <div className="absolute bottom-0 inset-x-0 bg-slate-950/70 backdrop-blur-xs text-white text-[8px] sm:text-[9px] py-1 sm:py-2 px-2 sm:px-3 flex items-center justify-between font-mono z-10">
            <span className="flex items-center gap-1 sm:gap-1.5 text-rose-500 font-bold">
              <span className="h-1 sm:h-1.5 w-1 sm:w-1.5 rounded-full bg-rose-500 animate-ping" />
              FLASH
            </span>
            <span className="font-extrabold text-[9px] sm:text-[10px] tracking-wider text-[#E2136E] dark:text-[#E2136E]">
              {String(timeLeft.hours).padStart(2, "0")}h:{String(timeLeft.minutes).padStart(2, "0")}m:{String(timeLeft.seconds).padStart(2, "0")}s
            </span>
          </div>
        )}

        {/* Quick View and Shop hover bar */}
        <div className="absolute inset-0 bg-slate-950/20 opacity-0 group-hover:opacity-100 transition-opacity duration-300 flex items-end justify-center pb-4 gap-2">
          <button
            onClick={() => setQuickViewProductId(product.id)}
            className="p-2 bg-white dark:bg-[#0a0a0a] rounded-full text-slate-800 dark:text-white shadow-lg hover:bg-[#E2136E] hover:text-white hover:scale-105 transition-all duration-200"
            title="Premium Quick View"
            aria-label="Instant Quick View"
          >
            <Eye className="h-4 w-4" />
          </button>
        </div>
      </div>

      {/* PRODUCT META AND TEXT DESCRIPTION INFO */}
      <div className="p-2 sm:p-4 flex-1 flex flex-col justify-between">
        <div>
          {/* Category & Status */}
          <div className="flex items-center justify-between mb-1 sm:mb-1.5">
            <span className="text-[9px] sm:text-[10px] font-semibold text-rose-600 dark:text-[#E2136E] tracking-wider uppercase font-mono">
              {product.category}
            </span>

            {/* Dynamic Stock Indicator */}
            {stockStatus.message ? (
              <span className={`text-[8px] sm:text-[9px] py-0.5 px-1.5 sm:px-2 rounded-full border ${stockStatus.colorClass}`}>
                {stockStatus.message}
              </span>
            ) : (
              <span className="text-[8px] sm:text-[9px] bg-emerald-50 text-emerald-600 border-emerald-100 dark:bg-emerald-950/20 dark:text-emerald-450 dark:border-emerald-900/40 py-0.5 px-1.5 sm:px-2 rounded-full font-medium border">
                In Stock
              </span>
            )}
          </div>

          {/* Product Title */}
          <Link 
            to={`/product/${product.id}`}
            className="block text-sm sm:text-base font-semibold text-slate-800 dark:text-[#F5F5F5] hover:text-[#E2136E] transition-colors line-clamp-1 mb-1 sm:mb-1.5 font-display"
          >
            {product.title}
          </Link>

          {/* Rating Stars & Reviews count */}
          <div className="flex items-center gap-1 mb-1 sm:mb-1.5">
            {renderStars(product.rating)}
            <span className="text-[9px] sm:text-[10px] text-slate-400 dark:text-slate-500 font-medium">
              ({product.reviewCount})
            </span>
          </div>

          {/* Delivery Duration */}
          <div className="text-[9px] sm:text-[10px] font-mono font-medium text-slate-500 dark:text-neutral-400 flex items-center gap-1 mb-2">
            <span>🚚</span>
            <span className="truncate">{product.deliveryDuration || "delivery within 1-2 days"}</span>
          </div>
        </div>

        {/* Pricing & Add to Cart button */}
        <div className="flex items-center justify-between gap-1 mt-auto pt-2.5 sm:pt-3 border-t border-slate-100 dark:border-white/5">
          <div className="flex flex-col">
            <span className="text-xs sm:text-base font-extrabold text-slate-900 dark:text-white font-mono leading-none">
              {product.discountPrice} tk
            </span>
            {product.price > product.discountPrice && (
              <span className="text-[9px] sm:text-xs text-slate-400 dark:text-white/40 line-through font-mono mt-0.5">
                {product.price} tk
              </span>
            )}
          </div>

          {/* Add to Cart Trigger */}
          <button
            onClick={() => addToCart(product, 1)}
            disabled={product.stockQuantity === 0}
            className={`flex items-center gap-1 py-1.5 px-2 sm:py-2 sm:px-4 rounded-xl text-[10px] sm:text-xs font-bold transition-all ${
              product.stockQuantity === 0
                ? "bg-slate-100 dark:bg-[#0c101b] text-slate-400 dark:text-slate-500 cursor-not-allowed"
                : "bg-slate-950 dark:bg-gradient-to-r dark:from-[#E2136E] dark:to-[#8C3494] text-white dark:text-white hover:opacity-90 active:scale-95 shadow-md shadow-[#E2136E]/10"
            }`}
            aria-label="Add to Cart"
          >
            <ShoppingCart className="h-3 w-3 sm:h-3.5 sm:w-3.5" />
            <span className="hidden sm:inline">Add</span>
          </button>
        </div>
      </div>

    </motion.div>
  );
}
