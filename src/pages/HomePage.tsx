import React, { useState, useEffect } from "react";
import { Link, useNavigate } from "react-router-dom";
import { useApp } from "../context/AppContext";
import ProductCard from "../components/ProductCard";
import RecentlyViewedSection from "../components/RecentlyViewedSection";
import RecommendationsSection from "../components/RecommendationsSection";
import { 
  ChevronLeft, ChevronRight, Sparkles, TrendingUp, Award, Clock, Flame, 
  ArrowRight, ShieldCheck, HelpCircle, GraduationCap, CheckCircle, Compass, History
} from "lucide-react";
import { motion, AnimatePresence } from "motion/react";
import { getProductBadges } from "../utils/badgeUtils";

interface BannerItem {
  id: number;
  promo: string;
  title: string;
  subtitle: string;
  bgImage: string;
  categoryLink: string;
  textColor: string;
}

const HERO_BANNERS: BannerItem[] = [
  {
    id: 1,
    promo: "CELESTIAL COGNITION",
    title: "Absolute Botanical Chemistry",
    subtitle: "Unlock eternal radiance. Curated with organic Damascus rose extract and nitrogen retinol shields.",
    bgImage: "https://images.unsplash.com/photo-1522335789203-aabd1fc54bc9?auto=format&fit=crop&q=80&w=1200",
    categoryLink: "/category/beauty-products",
    textColor: "text-white"
  },
  {
    id: 2,
    promo: "STEP INTO ROYALTY",
    title: "Heritage Footwear Elite",
    subtitle: "Meticulously handcrafted Blake-stitched Italian leather penny loafers and carbon running shoes.",
    bgImage: "https://images.unsplash.com/photo-1600185365483-26d7a4cc7519?auto=format&fit=crop&q=80&w=1200",
    categoryLink: "/category/shoes",
    textColor: "text-white"
  },
  {
    id: 3,
    promo: "ACOUSTIC PERFECTION",
    title: "SoundPro Spatial Audios",
    subtitle: "Experience high-fidelity music inside Lambskin leather headsets with hybrid Active Noise Cancellation.",
    bgImage: "https://images.unsplash.com/photo-1484704849700-f032a568e944?auto=format&fit=crop&q=80&w=1200",
    categoryLink: "/category/electronics",
    textColor: "text-white"
  }
];

export default function HomePage() {
  const { products, storeSettings } = useApp();
  const navigate = useNavigate();

  // Dynamically map admin setting banner modifications to our homepage hero
  const dynamicBanners = React.useMemo(() => {
    if (storeSettings && storeSettings.customBanners && storeSettings.customBanners.length > 0) {
      return storeSettings.customBanners;
    }
    return HERO_BANNERS.map((banner, index) => {
      if (!storeSettings) return banner;
      if (index === 0) {
        return {
          ...banner,
          promo: storeSettings.bannerPromo || banner.promo,
          title: storeSettings.bannerTitle || banner.title,
          subtitle: storeSettings.bannerSubtitle || banner.subtitle,
          bgImage: storeSettings.bannerImage || banner.bgImage,
        };
      }
      if (index === 1) {
        return {
          ...banner,
          promo: storeSettings.bannerPromo2 || banner.promo,
          title: storeSettings.bannerTitle2 || banner.title,
          subtitle: storeSettings.bannerSubtitle2 || banner.subtitle,
          bgImage: storeSettings.bannerImage2 || banner.bgImage,
        };
      }
      if (index === 2) {
        return {
          ...banner,
          promo: storeSettings.bannerPromo3 || banner.promo,
          title: storeSettings.bannerTitle3 || banner.title,
          subtitle: storeSettings.bannerSubtitle3 || banner.subtitle,
          bgImage: storeSettings.bannerImage3 || banner.bgImage,
        };
      }
      return banner;
    });
  }, [storeSettings]);

  // Carousel controls
  const [currentSlide, setCurrentSlide] = useState(0);
  const [isPaused, setIsPaused] = useState(false);

  // Flash Sale Timer calculations: Target is 8:00 AM next day (starts morning 8:00 AM for 24 hours)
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

  // Slide Auto Loop Control
  useEffect(() => {
    if (isPaused) return;
    const slideSeconds = Number(storeSettings?.slideshowTimer) || 7;
    const loop = setInterval(() => {
      setCurrentSlide((prev) => (prev + 1) % dynamicBanners.length);
    }, slideSeconds * 1000);
    return () => clearInterval(loop);
  }, [dynamicBanners.length, storeSettings?.slideshowTimer, isPaused]);

  const nextSlide = () => {
    setCurrentSlide((prev) => (prev + 1) % dynamicBanners.length);
  };

  const prevSlide = () => {
    setCurrentSlide((prev) => (prev - 1 + dynamicBanners.length) % dynamicBanners.length);
  };

  // Touch Swipe Handlers for Hero Banner swiping
  const [touchStart, setTouchStart] = useState<number | null>(null);
  const [touchEnd, setTouchEnd] = useState<number | null>(null);

  const handleTouchStart = (e: React.TouchEvent) => {
    setTouchEnd(null);
    setTouchStart(e.targetTouches[0].clientX);
    setIsPaused(true);
  };

  const handleTouchMove = (e: React.TouchEvent) => {
    setTouchEnd(e.targetTouches[0].clientX);
  };

  const handleTouchEnd = () => {
    setIsPaused(false);
    if (!touchStart || !touchEnd) return;
    const distance = touchStart - touchEnd;
    const minSwipeDistance = 50;

    if (distance > minSwipeDistance) {
      nextSlide();
    } else if (distance < -minSwipeDistance) {
      prevSlide();
    }
  };

  const handleTouchCancel = () => {
    setIsPaused(false);
  };

  // Curate grids based on parameters using badgeUtils
  const trendingProducts = products.filter((p) => getProductBadges(p, products).isTrending).slice(0, 4);
  const bestSellers = products.filter((p) => getProductBadges(p, products).isBestSeller).slice(0, 4);
  const newArrivals = products.filter((p) => getProductBadges(p, products).isNew).slice(0, 4);
  const newlyAddedProducts = products.filter((p) => getProductBadges(p, products).isNew).slice(0, 8);
  const totalSaleCount = products.filter((p) => getProductBadges(p, products).isSale).length;
  const flashSaleProducts = products.filter((p) => getProductBadges(p, products).isSale).slice(0, 2);

  const testies = [
    {
      name: "Sabrina Chowdhury",
      role: "Luxury Skincare Collector",
      comment: "The Damascus Rose Oil is out of this world. Ehan's team coordinates delivery with absolute surgical precision. Inside Chattogram package reached my porch in under 20 hours!",
      rating: 5,
      avatar: "https://images.unsplash.com/photo-1534528741775-53994a69daeb?auto=format&fit=crop&q=80&w=150"
    },
    {
      name: "Imtiaz Mahmud",
      role: "Acoustic Enthusiast",
      comment: "Spent months searching for authentic SoundPro ANC headphones. Checked code credentials upon delivery—100% genuine. Customer support and packaging is hyper-premium.",
      rating: 5,
      avatar: "https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?auto=format&fit=crop&q=80&w=150"
    },
    {
      name: "Farhana Islam",
      role: "Premium Sneakerhead",
      comment: "Absolutely thrilled with the Blake-stitched Italian calfskin loafers. Fits exactly as described. The bKash OTP gateway payment flow is super fast. Five stars to EHAN'S WORLD!",
      rating: 5,
      avatar: "https://images.unsplash.com/photo-1494790108377-be9c29b29330?auto=format&fit=crop&q=80&w=150"
    }
  ];

  return (
    <div id="homepage-root" className="space-y-8 sm:space-y-12 md:space-y-16">
      
      {/* 1. HERO CAROUSEL */}
      <section 
        onTouchStart={handleTouchStart}
        onTouchMove={handleTouchMove}
        onTouchEnd={handleTouchEnd}
        onTouchCancel={handleTouchCancel}
        onPointerDown={() => setIsPaused(true)}
        onPointerUp={() => setIsPaused(false)}
        onPointerLeave={() => setIsPaused(false)}
        onContextMenu={(e) => e.preventDefault()}
        style={{ WebkitTouchCallout: "none", WebkitUserSelect: "none", userSelect: "none" }}
        className="relative h-[38vh] sm:h-[50vh] md:h-[65vh] lg:h-[80vh] min-h-[220px] sm:min-h-[350px] md:min-h-[450px] lg:min-h-[500px] overflow-hidden bg-slate-950 select-none cursor-grab active:cursor-grabbing"
      >
        <AnimatePresence mode="wait">
          {dynamicBanners.map((banner, index) => {
            if (index !== currentSlide) return null;
            const isImageOnly = !!banner.isImageOnly;
            return (
              <motion.div
                key={banner.id}
                initial={{ opacity: 0, scale: 1.05 }}
                animate={{ opacity: 1, scale: 1 }}
                exit={{ opacity: 0 }}
                transition={{ duration: 0.8 }}
                className="absolute inset-0 flex items-center pr-4"
              >
                {/* Background image with scaling modes */}
                {banner.sizingMode === "contain" ? (
                  <>
                    {/* Ambient backing layer to prevent empty margins */}
                    <div 
                      className="absolute inset-0 bg-cover bg-center blur-2xl scale-110 opacity-30 select-none pointer-events-none"
                      style={{ backgroundImage: `url(${banner.bgImage})` }}
                    />
                    <div 
                      className="absolute inset-0 bg-contain bg-center bg-no-repeat"
                      style={{ backgroundImage: `url(${banner.bgImage})` }}
                      referrerPolicy="no-referrer"
                    />
                  </>
                ) : (
                  <div 
                    className="absolute inset-0 bg-cover bg-center bg-no-repeat"
                    style={{ backgroundImage: `url(${banner.bgImage})` }}
                    referrerPolicy="no-referrer"
                  />
                )}

                {/* Transparent shade overlay covering the background image to prevent native browser context callouts / menu popups on hold */}
                <div 
                  className="absolute inset-0 bg-black/[0.01] select-none z-[1] cursor-pointer" 
                  style={{ WebkitTouchCallout: "none", WebkitUserSelect: "none", userSelect: "none" }}
                />
                
                {/* Only render overlays if NOT image-only */}
                {!isImageOnly && (
                  <>
                    <div className="absolute inset-0 bg-gradient-to-r from-slate-950/85 via-slate-950/60 to-slate-950/20 z-[2]" />
                    <div className="absolute inset-0 bg-gradient-to-t from-slate-950/40 via-transparent to-transparent z-[2]" />
                  </>
                )}

                {isImageOnly ? (
                  <Link
                    to={banner.categoryLink || "/category/all"}
                    className="absolute inset-0 z-10 w-full h-full cursor-pointer bg-black/[0.01] select-none"
                    style={{ WebkitTouchCallout: "none", WebkitUserSelect: "none", userSelect: "none" }}
                    onContextMenu={(e) => e.preventDefault()}
                    title="Click to view collection"
                  />
                ) : (
                  /* Content */
                  <div className="relative max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 w-full z-10">
                    <div className="max-w-2xl space-y-1.5 sm:space-y-4 md:space-y-6">
                      <motion.div 
                        initial={{ y: 20, opacity: 0 }}
                        animate={{ y: 0, opacity: 1 }}
                        transition={{ delay: 0.2 }}
                        className="inline-flex items-center gap-1 bg-[#E2136E] text-white text-[8px] sm:text-[10px] font-mono font-bold uppercase tracking-widest px-2 py-0.5 sm:px-3 sm:py-1 rounded-full shadow-sm"
                      >
                        <Sparkles className="h-2.5 w-2.5 sm:h-3 sm:w-3" />
                        <span>{banner.promo}</span>
                      </motion.div>

                      <motion.h1
                        initial={{ y: 30, opacity: 0 }}
                        animate={{ y: 0, opacity: 1 }}
                        transition={{ delay: 0.3 }}
                        className="text-base sm:text-4xl md:text-5xl lg:text-6xl font-extrabold text-white font-display tracking-tight leading-[1.1] uppercase"
                      >
                        {banner.title}
                      </motion.h1>

                      <motion.p
                        initial={{ y: 30, opacity: 0 }}
                        animate={{ y: 0, opacity: 1 }}
                        transition={{ delay: 0.4 }}
                        className="text-[10px] sm:text-xs md:text-sm lg:text-base text-slate-300 max-w-lg leading-relaxed line-clamp-2 xs:line-clamp-3 sm:line-clamp-none"
                      >
                        {banner.subtitle}
                      </motion.p>

                      <motion.div
                        initial={{ y: 35, opacity: 0 }}
                        animate={{ y: 0, opacity: 1 }}
                        transition={{ delay: 0.5 }}
                        className="pt-1.5 sm:pt-2 flex items-center gap-2 sm:gap-4"
                      >
                        <Link
                          to={banner.categoryLink}
                          className="bg-gradient-to-r from-[#E2136E] to-[#8C3494] text-white font-extrabold text-[9px] sm:text-xs md:text-sm px-3.5 py-1.5 sm:px-6 sm:py-3.5 rounded-lg sm:rounded-xl block shadow-lg hover:opacity-90 transform transition active:scale-95 text-center whitespace-nowrap"
                        >
                          Explore Collection &rarr;
                        </Link>
                        <Link
                          to="/category/all"
                          className="border border-white/25 hover:border-white text-white font-bold text-[9px] sm:text-xs md:text-sm px-3.5 py-1.5 sm:px-6 sm:py-3.5 rounded-lg sm:rounded-xl block transform transition active:scale-95 text-center bg-white/5 backdrop-blur-sm whitespace-nowrap"
                        >
                          View All
                        </Link>
                      </motion.div>
                    </div>
                  </div>
                )}
              </motion.div>
            );
          })}
        </AnimatePresence>

        {/* Carousel Bottom Controls (Left-to-Right layout) */}
        <div className="absolute bottom-3 sm:bottom-5 md:bottom-7 left-0 right-0 z-20 flex justify-center items-center gap-3.5 sm:gap-6">
          <button
            onClick={prevSlide}
            className="p-1.5 sm:p-2 bg-white/10 dark:bg-slate-900/40 hover:bg-[#E2136E] dark:hover:bg-[#E2136E] rounded-full text-white backdrop-blur-sm transition-all shadow hover:scale-105 active:scale-95 cursor-pointer"
            aria-label="Previous Slide Banner"
          >
            <ChevronLeft className="h-3.5 w-3.5 sm:h-5 sm:w-5" />
          </button>

          {/* Carousel Dots navigation */}
          <div className="flex gap-1.5 sm:gap-2.5">
            {dynamicBanners.map((_, idx) => (
              <button
                key={idx}
                onClick={() => setCurrentSlide(idx)}
                className={`h-1.5 sm:h-2 rounded-full transition-all duration-300 ${
                  idx === currentSlide ? "w-6 sm:w-8 bg-[#E2136E]" : "w-1.5 sm:w-2 bg-white/30 hover:bg-white/50"
                }`}
                aria-label={`Show Slide ${idx + 1}`}
              />
            ))}
          </div>

          <button
            onClick={nextSlide}
            className="p-1.5 sm:p-2 bg-white/10 dark:bg-slate-900/40 hover:bg-[#E2136E] dark:hover:bg-[#E2136E] rounded-full text-white backdrop-blur-sm transition-all shadow hover:scale-105 active:scale-95 cursor-pointer"
            aria-label="Next Slide Banner"
          >
            <ChevronRight className="h-3.5 w-3.5 sm:h-5 sm:w-5" />
          </button>
        </div>
      </section>      {/* REORGANIZED SECTIONS FOR CLEAN SIMPLE HOMEPAGE VISUAL FLOW */}
      {["mainCategories", "flashSale", "newlyAdded", "recentlyViewed", "benefits"].map((sectionKey) => {
        switch (sectionKey) {
          case "mainCategories":
            return (
              <section key="mainCategories" className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 bg-white dark:bg-slate-900/40 border border-slate-200/50 dark:border-slate-800/80 p-4 sm:p-8 md:p-10 rounded-2xl sm:rounded-3xl shadow-sm">
                <div className="flex flex-col items-center text-center space-y-1 sm:space-y-2 mb-6 sm:mb-10">
                  <span className="text-[10px] sm:text-xs font-mono font-bold tracking-widest text-[#E2136E] uppercase">
                    Premium Selection
                  </span>
                  <h2 className="text-sm sm:text-2xl md:text-3xl font-extrabold text-slate-900 dark:text-white font-display uppercase tracking-wide">
                    MAIN CATEGORIES
                  </h2>
                  <div className="h-0.5 sm:h-1 w-8 sm:w-12 bg-[#E2136E] rounded" />
                </div>

                <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-5 gap-3.5 sm:gap-6">
                  {[
                    {
                      name: "Cosmetics",
                      img: "https://images.unsplash.com/photo-1596462502278-27bfdc403348?auto=format&fit=crop&q=80&w=400",
                      count: "Vivid Glows & Shadows",
                      link: "/category/cosmetics",
                    },
                    {
                      name: "Beauty",
                      img: "https://images.unsplash.com/photo-1608248597279-f99d160bfcbc?auto=format&fit=crop&q=80&w=400",
                      count: "Damascus Organic Oils",
                      link: "/category/beauty-products",
                    },
                    {
                      name: "Electronics",
                      img: "https://images.unsplash.com/photo-1505740420928-5e560c06d30e?auto=format&fit=crop&q=80&w=400",
                      count: "Hi-Fi Studio & Sports",
                      link: "/category/electronics",
                    },
                    {
                      name: "Shoes",
                      img: "https://images.unsplash.com/photo-1542291026-7eec264c27ff?auto=format&fit=crop&q=80&w=400",
                      count: "Elite Italian & Runners",
                      link: "/category/shoes",
                    },
                    {
                      name: "Various Essentials",
                      img: "https://images.unsplash.com/photo-1544816155-12df9643f363?auto=format&fit=crop&q=80&w=400",
                      count: "Everyday Masterpieces",
                      link: "/category/various-essentials",
                    }
                  ].map((cat) => (
                    <Link
                      key={cat.name}
                      to={cat.link}
                      className="group relative aspect-[3/4] rounded-xl sm:rounded-2xl overflow-hidden bg-slate-150 dark:bg-slate-900/40 border border-slate-200/50 dark:border-slate-800/80 shadow-sm hover:shadow-lg hover:scale-[102%] transition-all duration-300"
                    >
                      <img
                        src={cat.img}
                        alt={cat.name}
                        className="h-full w-full object-cover group-hover:scale-105 transition-transform duration-500"
                        referrerPolicy="no-referrer"
                      />
                      <div className="absolute inset-0 bg-gradient-to-t from-slate-950 via-slate-950/35 to-transparent" />
                      <div className="absolute bottom-2.5 sm:bottom-4 left-2.5 sm:left-4 right-2.5 sm:right-4 text-white z-10 w-[calc(100%-20px)] sm:w-[calc(100%-32px)]">
                        <h3 className="font-display font-extrabold text-white text-[11px] sm:text-base uppercase tracking-wider line-clamp-1">
                          {cat.name}
                        </h3>
                        <p className="text-[8px] sm:text-[10px] text-slate-300 mt-0.5 tracking-wide font-mono font-medium line-clamp-1">
                          {cat.count}
                        </p>
                      </div>
                    </Link>
                  ))}
                </div>
              </section>
            );

          case "flashSale":
            return (
              <section key="flashSale" className="bg-slate-900 text-white py-6 sm:py-12 rounded-2xl sm:rounded-3xl max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 relative overflow-hidden dark:bg-[#0a0a0a] border dark:border-white/5">
                <div className="absolute top-0 right-0 h-96 w-96 bg-[#E2136E]/5 rounded-full blur-3xl pointer-events-none -mr-32 -mt-32" />
                <div className="absolute bottom-0 left-0 h-96 w-96 bg-[#8C3494]/5 rounded-full blur-3xl pointer-events-none -ml-32 -mb-32" />

                <div className="grid grid-cols-1 lg:grid-cols-5 gap-6 sm:gap-10 items-center relative z-10">
                  <div className="lg:col-span-2 space-y-4 sm:space-y-6">
                    <div className="inline-flex items-center gap-1 bg-[#E2136E] text-white text-[8px] sm:text-[10px] font-mono font-bold uppercase tracking-widest px-2.5 py-0.5 sm:px-3 sm:py-1 rounded-full">
                      <Flame className="h-2.5 w-2.5 sm:h-3 sm:w-3 text-red-155 animate-pulse" />
                      <span>LIMITED TIMED OFFERS</span>
                    </div>
                    
                    <div className="space-y-1.5 sm:space-y-2">
                      <h3 className="text-lg sm:text-3xl font-extrabold font-display leading-tight uppercase tracking-wider">
                        Celestial Flash <span className="text-[#E2136E]">Sale!</span>
                      </h3>
                      <p className="text-[10px] sm:text-sm text-slate-400 leading-relaxed">
                        Unprecedented markdown coefficients on superclass Cosmetics and Shoes. Guaranteed authentic packages with pre-payment uncheck.
                      </p>
                    </div>

                    <div className="space-y-1.5 sm:space-y-2 pt-1 sm:pt-2">
                      <p className="text-[8px] sm:text-[10px] font-mono tracking-widest text-[#F5F5F5] opacity-50">OFFER EXPIRES IN:</p>
                      <div className="flex gap-2.5 sm:gap-3">
                        {[
                          { val: timeLeft.hours, label: "HOURS" },
                          { val: timeLeft.minutes, label: "MINS" },
                          { val: timeLeft.seconds, label: "SECS" }
                        ].map((clock, id) => (
                          <div key={id} className="flex flex-col items-center">
                            <div className="bg-slate-800 text-white border border-slate-700/60 rounded-lg sm:rounded-xl px-2 py-1.5 sm:px-4 sm:py-3 min-w-[50px] sm:min-w-[65px] text-center text-xs sm:text-sm font-extrabold font-mono shadow">
                              {clock.val.toString().padStart(2, "0")}
                            </div>
                            <span className="text-[8px] sm:text-[9px] font-mono tracking-widest text-slate-500 mt-1 sm:mt-1.5 font-bold">
                              {clock.label}
                            </span>
                          </div>
                        ))}
                      </div>
                    </div>

                    <button
                      onClick={() => navigate("/flash-sale")}
                      className="bg-gradient-to-r from-[#E2136E] to-[#8C3494] text-white hover:opacity-90 font-extrabold text-[10px] sm:text-xs px-4 py-2.5 sm:px-6 sm:py-3.5 rounded-lg sm:rounded-xl block transform transition active:scale-95 shadow-md uppercase tracking-wider"
                    >
                      Grab Deals Now
                    </button>
                  </div>

                  <div className="lg:col-span-3 grid grid-cols-2 sm:grid-cols-2 md:grid-cols-3 gap-2.5 sm:gap-6">
                    {flashSaleProducts.map((p) => (
                      <ProductCard key={p.id} product={p} />
                    ))}
                    {totalSaleCount > 2 && (
                      <Link
                        to="/flash-sale"
                        className="flex flex-col items-center justify-center bg-white border border-slate-200/60 hover:border-[#E2136E]/40 dark:bg-slate-900 dark:border-slate-800/80 p-3 sm:p-6 rounded-2xl hover:shadow-xl transition-all group max-w-full text-center relative pointer-events-auto h-full min-h-[180px] sm:min-h-[285px]"
                      >
                        <div className="h-8 w-8 sm:h-10 sm:w-10 rounded-full bg-[#E2136E]/10 flex items-center justify-center text-[#E2136E] group-hover:scale-110 transition-transform mb-2 sm:mb-3">
                          <Flame className="h-4 w-4 sm:h-5 sm:w-5" />
                        </div>
                        <h4 className="text-[10px] sm:text-xs font-bold text-slate-800 dark:text-slate-100 uppercase tracking-wider block">
                          View {totalSaleCount - 2} More Deals
                        </h4>
                        <p className="text-[8px] sm:text-[10px] text-slate-500 dark:text-slate-400 mt-0.5 sm:mt-1">
                          Explore whole markdown cabinet
                        </p>
                        <span className="text-[8px] sm:text-[10px] uppercase tracking-widest font-extrabold text-[#E2136E] mt-2 sm:mt-4 flex items-center gap-1 group-hover:gap-1.5 transition-all">
                          See Cabinet →
                        </span>
                      </Link>
                    )}
                  </div>
                </div>
              </section>
            );

          case "newlyAdded":
            return (
              <section key="newlyAdded" className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
                <div className="flex items-end justify-between border-b border-slate-200 dark:border-slate-800/60 pb-2 sm:pb-4 mb-4 sm:mb-8">
                  <div className="space-y-0.5 sm:space-y-1">
                    <div className="flex items-center gap-1 sm:gap-1.5 text-[#E2136E]">
                      <Sparkles className="h-3.5 w-3.5 sm:h-4 sm:w-4" />
                      <span className="text-[10px] sm:text-xs font-mono font-bold uppercase tracking-wider">Fresh Release</span>
                    </div>
                    <h3 className="text-sm sm:text-xl md:text-2xl font-extrabold tracking-wide font-display dark:text-white uppercase font-sans">
                      NEWLY ADDED
                    </h3>
                  </div>
                  <Link
                    to="/category/all"
                    className="text-[11px] sm:text-xs font-bold text-[#E2136E] hover:underline flex items-center gap-0.5 sm:gap-1"
                  >
                    <span>View All</span>
                    <ArrowRight className="h-3 w-3 sm:h-3.5 sm:w-3.5" />
                  </Link>
                </div>

                <div className="grid grid-cols-2 sm:grid-cols-2 lg:grid-cols-4 gap-2.5 sm:gap-6">
                  {newlyAddedProducts.map((p) => (
                    <ProductCard key={p.id} product={p} />
                  ))}
                </div>
              </section>
            );

          case "recentlyViewed":
            return <RecentlyViewedSection key="recentlyViewed" />;

          case "benefits":
            return (
              <section key="benefits" className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 grid grid-cols-1 sm:grid-cols-3 gap-3.5 sm:gap-6 font-sans">
                {[
                  {
                    title: "Open Package In-Hand Check",
                    desc: "For absolute peace of mind: inspect your cosmetics, audio products, or calfskin loafers before finishing payments Cash on Delivery."
                  },
                  {
                    title: "Guaranteed Authentic Products",
                    desc: "We stand strictly against fake or grey market items. Every product on EHAN'S WORLD is directly imported from authorized global laboratories."
                  },
                  {
                    title: "Chancery Customer Desk",
                    desc: "Ehan's private support line assists you with product recommendations, instant replacements, order status updates, and digital payment security."
                  }
                ].map((item, id) => (
                  <div 
                    key={id} 
                    className="p-4 sm:p-6 border border-slate-200/50 dark:border-slate-800/80 rounded-xl sm:rounded-2xl bg-white dark:bg-slate-900/65 flex flex-col justify-between space-y-3 sm:space-y-4 shadow-sm hover:shadow-lg dark:hover:bg-slate-900/90 hover:border-[#E2136E]/30 hover:-translate-y-0.5 transition-all duration-300 cursor-default"
                  >
                    <div className="flex items-center gap-2.5 sm:gap-3">
                      <CheckCircle className="h-4 w-4 sm:h-5 sm:w-5 text-[#E2136E] shrink-0" />
                      <h4 className="text-[11px] sm:text-xs md:text-sm font-extrabold font-display uppercase tracking-wider text-slate-900 dark:text-white">
                        {item.title}
                      </h4>
                    </div>
                    <p className="text-[10px] sm:text-xs text-slate-600 dark:text-slate-300 leading-relaxed font-sans mt-1.5 sm:mt-2">
                       {item.desc}
                    </p>
                  </div>
                ))}
              </section>
            );

          default:
            return null;
        }
      })}

    </div>
  );
}
