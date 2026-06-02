import React, { useState, useEffect, useRef } from "react";
import { createPortal } from "react-dom";
import { useParams, Link, useNavigate, useLocation } from "react-router-dom";
import { useApp } from "../context/AppContext";
import ProductCard from "../components/ProductCard";
import { 
  Star, Heart, ShoppingCart, Truck, ShieldCheck, ArrowLeft, 
  Sparkles, Calendar, User, MessageSquarePlus, Share2, Check, Info, FileText, X,
  ZoomIn, ZoomOut, Trash2
} from "lucide-react";
import { motion, AnimatePresence } from "motion/react";
import { Product } from "../types";
import { getProductBadges, getStockStatus } from "../utils/badgeUtils";

export default function ProductDetailsPage() {
  const { id } = useParams();
  const navigate = useNavigate();
  const location = useLocation();
  const { 
    products, addToCart, toggleWishlist, isInWishlist, addReview, deleteReview, orders, currentCustomer, showToast, adminToken
  } = useApp();

  const [activeImgIdx, setActiveImgIdx] = useState(0);
  const [isLightboxOpen, setIsLightboxOpen] = useState(false);
  const [lightboxScale, setLightboxScale] = useState(1);
  const [panOffset, setPanOffset] = useState({ x: 0, y: 0 });
  const [isDragging, setIsDragging] = useState(false);

  const dragStart = React.useRef({ x: 0, y: 0 });
  const dragStartPointer = React.useRef({ x: 0, y: 0 });
  const dragDistance = React.useRef(0);
  const initialTouchDistance = React.useRef<number | null>(null);
  const initialTouchScale = React.useRef<number>(1);

  const openLightbox = () => {
    setIsLightboxOpen(true);
    setLightboxScale(1);
    setPanOffset({ x: 0, y: 0 });
  };

  const closeLightbox = () => {
    setIsLightboxOpen(false);
    setLightboxScale(1);
    setPanOffset({ x: 0, y: 0 });
  };

  // Touch handlers for fluid multi-finger pinch to zoom and pan dragging
  const handleTouchStart = (e: React.TouchEvent) => {
    dragDistance.current = 0;
    if (e.touches.length === 2) {
      const touch1 = e.touches[0];
      const touch2 = e.touches[1];
      const distance = Math.hypot(
        touch1.clientX - touch2.clientX,
        touch1.clientY - touch2.clientY
      );
      initialTouchDistance.current = distance;
      initialTouchScale.current = lightboxScale;
    } else if (e.touches.length === 1 && lightboxScale > 1) {
      setIsDragging(true);
      const touch = e.touches[0];
      dragStartPointer.current = { x: touch.clientX, y: touch.clientY };
      dragStart.current = {
        x: touch.clientX - panOffset.x,
        y: touch.clientY - panOffset.y
      };
    }
  };

  const handleTouchMove = (e: React.TouchEvent) => {
    if (e.touches.length === 2 && initialTouchDistance.current !== null) {
      const touch1 = e.touches[0];
      const touch2 = e.touches[1];
      const distance = Math.hypot(
        touch1.clientX - touch2.clientX,
        touch1.clientY - touch2.clientY
      );
      const factor = distance / initialTouchDistance.current;
      const nextScale = Math.min(Math.max(initialTouchScale.current * factor, 1), 6);
      setLightboxScale(nextScale);
      if (nextScale <= 1) {
        setPanOffset({ x: 0, y: 0 });
      }
    } else if (e.touches.length === 1 && isDragging && lightboxScale > 1) {
      const touch = e.touches[0];
      const dx = touch.clientX - dragStartPointer.current.x;
      const dy = touch.clientY - dragStartPointer.current.y;
      dragDistance.current = Math.hypot(dx, dy);

      setPanOffset({
        x: touch.clientX - dragStart.current.x,
        y: touch.clientY - dragStart.current.y
      });
    }
  };

  const handleTouchEnd = () => {
    initialTouchDistance.current = null;
    setIsDragging(false);
  };

  // Mouse handlers for desktop pan and drag
  const handleMouseDown = (e: React.MouseEvent) => {
    if (lightboxScale > 1) {
      dragDistance.current = 0;
      setIsDragging(true);
      dragStartPointer.current = { x: e.clientX, y: e.clientY };
      dragStart.current = {
        x: e.clientX - panOffset.x,
        y: e.clientY - panOffset.y
      };
    }
  };

  const handleMouseMovePan = (e: React.MouseEvent) => {
    if (isDragging && lightboxScale > 1) {
      const dx = e.clientX - dragStartPointer.current.x;
      const dy = e.clientY - dragStartPointer.current.y;
      dragDistance.current = Math.hypot(dx, dy);

      setPanOffset({
        x: e.clientX - dragStart.current.x,
        y: e.clientY - dragStart.current.y
      });
    }
  };

  const handleMouseUp = () => {
    setIsDragging(false);
  };

  const handleWheel = (e: React.WheelEvent) => {
    const zoomFactor = 0.15;
    const direction = e.deltaY < 0 ? 1 : -1;
    const nextScale = Math.min(Math.max(lightboxScale + direction * zoomFactor, 1), 6);
    setLightboxScale(nextScale);
    if (nextScale <= 1) {
      setPanOffset({ x: 0, y: 0 });
    }
  };

  const [qty, setQty] = useState(1);
  const [zoomStyle, setZoomStyle] = useState<React.CSSProperties>({ backgroundPosition: "0% 0%" });
  const [activeTab, setActiveTab] = useState<"description" | "specifications" | "reviews" | "shipping">("description");
  const [showCopied, setShowCopied] = useState(false);
  const [ageConfirmed, setAgeConfirmed] = useState(false);

  // Handle escape key closure & body scroll locking for lightbox
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        closeLightbox();
      }
    };
    if (isLightboxOpen) {
      window.addEventListener("keydown", handleKeyDown);
      document.body.style.overflow = "hidden";
    }
    return () => {
      window.removeEventListener("keydown", handleKeyDown);
      document.body.style.overflow = "unset";
    };
  }, [isLightboxOpen]);

  // Reviews System Feedback States
  const [reviewName, setReviewName] = useState("");
  const [reviewPhone, setReviewPhone] = useState("");
  const [reviewRating, setReviewRating] = useState(5);
  const [reviewComment, setReviewComment] = useState("");
  const [showReviewSuccess, setShowReviewSuccess] = useState(false);
  const [reviewError, setReviewError] = useState("");
  const [reviewToDelete, setReviewToDelete] = useState<{ productId: string; reviewId: string; username: string } | null>(null);
  const [reviewImages, setReviewImages] = useState<string[]>([]);
  const [selectedReviewImg, setSelectedReviewImg] = useState<string | null>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);

  const handleImageChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files) {
      const filesArray = Array.from(e.target.files) as File[];
      const promises = filesArray.map((file: File) => {
        return new Promise<string>((resolve, reject) => {
          const reader = new FileReader();
          reader.onload = () => {
            if (typeof reader.result === "string") {
              resolve(reader.result);
            } else {
              reject(new Error("Failed to read file"));
            }
          };
          reader.onerror = () => reject(reader.error);
          reader.readAsDataURL(file);
        });
      });

      Promise.all(promises)
        .then((base64Strings) => {
          setReviewImages((prev) => [...prev, ...base64Strings]);
        })
        .catch((err) => {
          console.error("Error reading images:", err);
          showToast("Failed to read one or more images.", "error");
        });
    }
  };

  const removeReviewImage = (indexToRemove: number) => {
    setReviewImages((prev) => prev.filter((_, idx) => idx !== indexToRemove));
  };

  // Parse review pre-fill url params
  useEffect(() => {
    const params = new URLSearchParams(location.search);
    const reviewMode = params.get("review") === "true";
    if (reviewMode) {
      setActiveTab("reviews");
      const paramName = params.get("name");
      const paramPhone = params.get("phone");
      if (paramName) setReviewName(paramName);
      if (paramPhone) setReviewPhone(paramPhone);
      
      setTimeout(() => {
        const targetElement = document.getElementById("add-review-form-container") || document.getElementById("product-tabs-section");
        if (targetElement) {
          const yOffset = -140; // Upper margin offset for sticky navbar + comfortable design space
          const y = targetElement.getBoundingClientRect().top + window.scrollY + yOffset;
          window.scrollTo({ top: y, behavior: "smooth" });
        }
      }, 400);
    }
  }, [location.search, products, id]);

  // Pre-fill logged-in customer identity
  useEffect(() => {
    const params = new URLSearchParams(location.search);
    const hasReviewParams = params.get("review") === "true";
    if (currentCustomer && !hasReviewParams) {
      setReviewName(prev => prev || currentCustomer.name || "");
      setReviewPhone(prev => prev || currentCustomer.phone || "");
    }
  }, [currentCustomer, location.search]);

  // Get active product
  const product = products.find((p) => p.id === id) || null;

  // Compute active dynamic/manual badges
  const badges = product ? getProductBadges(product, products) : null;
  const stockStatus = product ? getStockStatus(product.stockQuantity) : null;

  const activeBadgesList: { text: string; icon: string; style: string }[] = [];
  if (badges && product) {
    if (badges.isNew) {
      activeBadgesList.push({
        text: "New Arrival",
        icon: "🆕",
        style: "bg-emerald-50 text-emerald-700 border-emerald-200 dark:bg-emerald-950/40 dark:text-emerald-300 dark:border-emerald-800/85"
      });
    }
    if (badges.isTrending) {
      activeBadgesList.push({
        text: "Trending Choice",
        icon: "🔥",
        style: "bg-amber-50 text-amber-700 border-amber-200 dark:bg-amber-950/40 dark:text-amber-300 dark:border-amber-800/85"
      });
    }
    if (badges.isBestSeller) {
      activeBadgesList.push({
        text: "Best Seller",
        icon: "🏆",
        style: "bg-yellow-50 text-yellow-700 border-yellow-200 dark:bg-yellow-950/40 dark:text-yellow-300 dark:border-yellow-800/85"
      });
    }
    if (badges.isSale) {
      activeBadgesList.push({
        text: "Sale",
        icon: "💸",
        style: "bg-rose-50 text-rose-700 border-rose-200 dark:bg-rose-950/40 dark:text-rose-300 dark:border-rose-900/85 font-bold"
      });
    }
    if (badges.isFeatured) {
      activeBadgesList.push({
        text: "Featured",
        icon: "⭐",
        style: "bg-indigo-50 text-indigo-700 border-indigo-200 dark:bg-indigo-950/40 dark:text-indigo-300 dark:border-indigo-800/85"
      });
    }
  }

  // Handle Dynamic Product Variants
  const getVariants = (prod: Product) => {
    // 1. Color variants added dynamically by staff for any product take precedence
    if (prod.colorVariants && prod.colorVariants.length > 0) {
      return {
        type: "Color Variant",
        options: prod.colorVariants.map((col, idx) => {
          const parts = col.split("|");
          const name = parts[0];
          const hex = parts[1] || parts[0]; // fallback if no hex is provided
          return {
            name: name,
            value: hex,
            extra: 0,
            previewImg: parts[2] || prod.images[idx] || prod.images[0]
          };
        })
      };
    }

    // 2. Cosmetics preset removed (so color variant must be added by staff, not preset)
    if (prod.category === "Cosmetics") {
      return {
        type: "",
        options: []
      };
    }

    if (prod.category === "Shoes") {
      return {
        type: "Size (EU)",
        options: [
          { name: "EU 39", value: "39", extra: 0, previewImg: prod.images[0] },
          { name: "EU 40", value: "40", extra: 0, previewImg: prod.images[1] || prod.images[0] },
          { name: "EU 41", value: "41", extra: 400, previewImg: prod.images[1] || prod.images[0] },
          { name: "EU 42", value: "42", extra: 600, previewImg: prod.images[2] || prod.images[0] }
        ]
      };
    }
    if (prod.category === "Electronics") {
      return {
        type: "Studio Edition",
        options: [
          { name: "Lite Edition", value: "Lite", extra: -1200, previewImg: prod.images[2] || prod.images[0] },
          { name: "Pro Studio", value: "Pro", extra: 0, previewImg: prod.images[0] },
          { name: "Elite Master", value: "Elite", extra: 2500, previewImg: prod.images[1] || prod.images[0] }
        ]
      };
    }
    // Beauty Products default
    return {
      type: "Volume (mL)",
      options: [
        { name: "30mL Trial", value: "30ml", extra: -900, previewImg: prod.images[2] || prod.images[0] },
        { name: "50mL Standard", value: "50ml", extra: 0, previewImg: prod.images[0] },
        { name: "100mL Luxury", value: "100ml", extra: 1900, previewImg: prod.images[1] || prod.images[0] }
      ]
    };
  };

  const variants = product ? getVariants(product) : { type: "", options: [] };
  const [selectedVariant, setSelectedVariant] = useState("");
  const [selectedColor, setSelectedColor] = useState("");
  const [selectedSize, setSelectedSize] = useState("");

  const hasCustomColors = !!(product?.colorVariants && product.colorVariants.length > 0);
  const hasCustomSizes = !!(product?.sizeVariants && product.sizeVariants.length > 0);

  const customColorOptions = React.useMemo(() => {
    if (!product || !product.colorVariants) return [];
    return product.colorVariants.map((col, idx) => {
      const parts = col.split("|");
      return {
        name: parts[0],
        value: parts[1] || parts[0],
        previewImg: parts[2] || product.images[idx] || product.images[0]
      };
    });
  }, [product]);

  const customSizeOptions = React.useMemo(() => {
    if (!product || !product.sizeVariants) return [];
    return product.sizeVariants.map((v) => {
      const parts = v.split("|");
      return {
        name: parts[0],
        extra: Number(parts[1]) || 0
      };
    });
  }, [product]);

  // Initialize variant on product change
  useEffect(() => {
    if (variants.options.length > 0) {
      setSelectedVariant(variants.options[1]?.name || variants.options[0].name);
    } else {
      setSelectedVariant("");
    }
  }, [id, product, variants.options]);

  useEffect(() => {
    if (hasCustomColors && customColorOptions.length > 0) {
      setSelectedColor(customColorOptions[0].name);
    } else {
      setSelectedColor("");
    }

    if (hasCustomSizes && customSizeOptions.length > 0) {
      setSelectedSize(customSizeOptions[0].name);
    } else {
      setSelectedSize("");
    }
  }, [id, product, hasCustomColors, hasCustomSizes, customColorOptions, customSizeOptions]);

  const sizeExtra = customSizeOptions.find(o => o.name === selectedSize)?.extra || 0;
  
  // If the product doesn't use custom colors or sizes, fall back to the default category preset variants extra
  const defaultExtra = (!hasCustomColors && !hasCustomSizes)
    ? (variants.options.find(o => o.name === selectedVariant)?.extra || 0)
    : 0;

  const totalExtra = sizeExtra + defaultExtra;
  const modifiedPrice = product ? Math.max(100, product.price + totalExtra) : 0;
  const modifiedDiscountPrice = product ? Math.max(100, product.discountPrice + totalExtra) : 0;
  
  // Custom SKU generated dynamically based on chosen variation
  const formattedSku = product
    ? `${product.id.toUpperCase()}-${(selectedSize || selectedVariant || "STD").toUpperCase().replace(/\s+/g, "")}`
    : "";

  // Customized Product Object to carry into checkout / cart
  const selectionParts: string[] = [];
  if (selectedColor) selectionParts.push(selectedColor);
  if (selectedSize) selectionParts.push(selectedSize);
  
  if (selectionParts.length === 0 && selectedVariant) {
    selectionParts.push(selectedVariant);
  }

  const selectionString = selectionParts.join(", ");
  const customizedProduct: Product | null = product ? {
    ...product,
    title: selectionString ? `${product.title} (${selectionString})` : product.title,
    price: modifiedPrice,
    discountPrice: modifiedDiscountPrice
  } : null;

  // Track and Persist Recently Viewed inside LocalStorage
  const [recentlyViewed, setRecentlyViewed] = useState<Product[]>([]);

  useEffect(() => {
    if (product) {
      const viewedIdsStr = localStorage.getItem("ehans_recently_viewed");
      let list: string[] = viewedIdsStr ? JSON.parse(viewedIdsStr) : [];
      list = list.filter((idVal) => idVal !== product.id);
      list.unshift(product.id);
      const trimmed = list.slice(0, 5);
      localStorage.setItem("ehans_recently_viewed", JSON.stringify(trimmed));
    }
  }, [product]);

  useEffect(() => {
    const viewedIdsStr = localStorage.getItem("ehans_recently_viewed");
    if (viewedIdsStr && products.length > 0) {
      try {
        const ids: string[] = JSON.parse(viewedIdsStr);
        // Load actual products, excluding current visible product
        const filtered = products.filter((p) => ids.includes(p.id) && p.id !== id);
        setRecentlyViewed(filtered.slice(0, 4));
      } catch (err) {
        console.error("Failed to parse recently viewed items", err);
      }
    }
  }, [id, products]);

  // Reset indices on route change list
  useEffect(() => {
    setActiveImgIdx(0);
    setQty(1);
    
    const params = new URLSearchParams(location.search);
    const isReview = params.get("review") === "true";
    
    if (!isReview) {
      setReviewName("");
      setReviewPhone("");
      setReviewRating(5);
      setReviewComment("");
      setReviewImages([]);
      setActiveTab("description");
      window.scrollTo({ top: 0, behavior: "smooth" });
    } else {
      setActiveTab("reviews");
    }
    setShowReviewSuccess(false);
  }, [id, location.search]);

  if (!product || !customizedProduct) {
    return (
      <div className="max-w-md mx-auto py-24 text-center space-y-6">
        <h2 className="text-xl font-bold dark:text-white uppercase font-display">Product Not Found</h2>
        <p className="text-xs text-slate-500">We are sorry, but the product ID could not be loaded.</p>
        <Link to="/" className="bg-[#E2136E] text-white px-6 py-2.5 rounded-xl font-bold text-xs inline-block hover:opacity-90">
          Return To Home Catalog
        </Link>
      </div>
    );
  }

  const discountPercent = product.price > product.discountPrice
    ? Math.round(((product.price - product.discountPrice) / product.price) * 100)
    : 0;

  const isWish = isInWishlist(product.id);

  // Delivery Estimate Date Calculations
  const today = new Date();
  
  // Chattogram Zone dynamic dates calculation
  const minChit = new Date(today); minChit.setDate(today.getDate() + 1);
  const maxChit = new Date(today); maxChit.setDate(today.getDate() + 2);

  // Outside Zone dynamic dates calculation
  const minOut = new Date(today); minOut.setDate(today.getDate() + 3);
  const maxOut = new Date(today); maxOut.setDate(today.getDate() + 5);

  const df: Intl.DateTimeFormatOptions = { weekday: "long", month: "short", day: "numeric" };
  const arrivalChit = `${minChit.toLocaleDateString("en-US", df)} – ${maxChit.toLocaleDateString("en-US", df)}`;
  const arrivalOut = `${minOut.toLocaleDateString("en-US", df)} – ${maxOut.toLocaleDateString("en-US", df)}`;

  // Related products (same category excluding current product)
  const relatedProducts = products
    .filter((p) => p.category === product.category && p.id !== product.id)
    .slice(0, 4);

  // Mouse Magnify zoom effect
  const handleMouseMove = (e: React.MouseEvent<HTMLDivElement>) => {
    const { left, top, width, height } = e.currentTarget.getBoundingClientRect();
    const x = ((e.clientX - left) / width) * 100;
    const y = ((e.clientY - top) / height) * 100;
    setZoomStyle({
      backgroundImage: `url(${product.images[activeImgIdx]})`,
      backgroundPosition: `${x}% ${y}%`,
      backgroundSize: "220%"
    });
  };

  // Submit interactive customer review
  const handleReviewSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setReviewError("");

    if (!product) return;

    // Verify buyer has a Delivered order containing this product with matching name or phone
    const hasDeliveredOrder = orders.some((o) => {
      const isDelivered = o.status === "Delivered";
      const hasProduct = o.items.some((item) => item.product.id === product.id);
      const phoneMatch = o.customerInfo.phone?.trim() === reviewPhone.trim();
      const nameMatch = o.customerInfo.name?.toLowerCase().trim() === reviewName.toLowerCase().trim();
      return isDelivered && hasProduct && (phoneMatch || nameMatch);
    });

    if (!hasDeliveredOrder) {
      setReviewError(
        "Verification Failed: We could not find a 'Delivered' order for this product matching your Name or Phone Number. Reviews are strictly restricted to customers who have bought and received this product."
      );
      showToast("Verification Failed: Delivered order not found.", "error");
      return;
    }

    // Check if this customer has already submitted a review for this product
    const alreadyReviewed = product.reviews?.some((r) => {
      const nameMatch = r.username.toLowerCase().trim() === reviewName.toLowerCase().trim();
      const phoneMatch = r.phone && reviewPhone && r.phone.trim() === reviewPhone.trim();
      return nameMatch || phoneMatch;
    });

    if (alreadyReviewed) {
      setReviewError(
        "Invalid Submission: You have already submitted a review for this product. One customer can only review a product once."
      );
      showToast("You have already reviewed this product.", "error");
      return;
    }

    if (reviewComment.trim()) {
      addReview(product.id, reviewName, reviewRating, reviewComment, reviewPhone, reviewImages);
      setShowReviewSuccess(true);
      setReviewComment("");
      setReviewRating(5);
      setReviewImages([]);
      setReviewError("");
      setTimeout(() => setShowReviewSuccess(false), 5000);
      showToast("Thank you! Your verified review has been posted successfully.");
    }
  };

  // Copy product link & show share notifications
  const handleShareProduct = () => {
    navigator.clipboard.writeText(window.location.href);
    setShowCopied(true);
    setTimeout(() => setShowCopied(false), 3000);
  };

  // Instant Buy Now Flow bypasses cart
  const handleBuyNow = () => {
    const buyNowItem = {
      product: customizedProduct,
      quantity: qty
    };
    navigate("/orders", { state: { initiateCheckout: true, buyNowItem } });
  };

  // Category Specific Specifications list for Tab 2
  const getSpecificationsList = () => {
    if (product.techSpecs && product.techSpecs.trim()) {
      return product.techSpecs.split("\n").filter(Boolean).map(line => {
        const parts = line.split(":");
        if (parts.length >= 2) {
          return { key: parts[0].trim(), val: parts.slice(1).join(":").trim() };
        }
        return { key: "Specification", val: line.trim() };
      });
    }
    if (product.category === "Cosmetics") {
      return [
        { key: "SKU Ledger", val: formattedSku },
        { key: "Active Shade", val: selectedVariant },
        { key: "Ingredients", val: "Organic Castor Wax, Volatiles, Vit-E and Hyaluronic Moisture Core" },
        { key: "Item Weight", val: "4.5g x 2 Volume Flasks" },
        { key: "Box Dimensions", val: "13cm x 4cm x 4.5cm" },
        { key: "Hypoallergenic", val: "Dermatologist Certified, clinically non-irritant" },
        { key: "Warranty Scope", val: "100% Guaranteed Fresh Authentic Batch Match" }
      ];
    }
    if (product.category === "Shoes") {
      return [
        { key: "SKU Ledger", val: formattedSku },
        { key: "Active Size", val: selectedVariant },
        { key: "Saddle Material", val: "Aero-knit hyper mesh, synthetic breathable fibers" },
        { key: "Propulsion Plate", val: "Rigid lightweight carbon weave composite built-in" },
        { key: "Cushion Core", val: "Nitrogen infused reactive elastomer foam pod structure" },
        { key: "Net Weight", val: "275g (Scale average weight for medium size)" },
        { key: "Warranty Scope", val: "6 Months official manufacturer repair replacement policy" }
      ];
    }
    if (product.category === "Electronics") {
      return [
        { key: "SKU Ledger", val: formattedSku },
        { key: "Active Edition", val: selectedVariant },
        { key: "Driver Core", val: "40mm beryllium diaphragm audio frequency coils" },
        { key: "Bluetooth Spec", val: "Bluetooth v5.3 Class 1 with multipoint profile alignment" },
        { key: "Battery Span", val: "45 continuous hours playback (650mAh safe cell)" },
        { key: "Noise Filter", val: "State-of-the-art hybrid digital Active Noise Cancellation (ANC)" },
        { key: "Warranty Scope", val: "1 Year direct replacement warranty from EHAN'S WORLD" }
      ];
    }
    const catLower = product.category.toLowerCase();
    if (catLower === "various essentials" || catLower === "various essential") {
      return [
        { key: "SKU Ledger", val: formattedSku },
        { key: "Selected Accent", val: selectedVariant },
        { key: "Design Type", val: "Bespoke artisanal design" },
        { key: "Net Weight", val: "450g premium weight profile" },
        { key: "Inspirations", val: "Elegance, wellness, and contemporary lifestyle aesthetics" },
        { key: "Warranty Scope", val: "100% Genuine and authenticated luxury selection" }
      ];
    }
    // Beauty Products defaults
    return [
      { key: "SKU Ledger", val: formattedSku },
      { key: "Active Formula", val: selectedVariant },
      { key: "Active Elixir", val: "Damascus organic cold-pressed rosehips & squalane seed base" },
      { key: "Bottle Capacity", val: selectedVariant },
      { key: "Origin", val: "Sustainably harvested botanical farm products" },
      { key: "Application Period", val: "Best applied during evening hydration cellular renewal cycles" },
      { key: "Warranty Scope", val: "100% Genuine Lab authenticated product" }
    ];
  };

  const specsList = getSpecificationsList();

  return (
    <div id="product-details-root" className="max-w-7xl mx-auto px-2 sm:px-6 lg:px-8 py-6 sm:py-10 space-y-12">
      
      {/* Return button */}
      <div className="flex justify-between items-center bg-slate-100/40 dark:bg-[#0a0a0a] border border-slate-200/50 dark:border-white/5 py-3 px-5 rounded-2xl">
        <button
          onClick={() => navigate(-1)}
          className="flex items-center gap-1.5 text-xs font-bold text-slate-500 hover:text-[#E2136E] transition-colors uppercase font-mono"
        >
          <ArrowLeft className="h-4 w-4" />
          <span>Return to Previous Screen</span>
        </button>
        <span className="text-[10px] font-mono font-bold text-slate-400">STORE ID: {formattedSku}</span>
      </div>

      {/* DETAILED OVERVIEW GRID */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-8 sm:gap-12 bg-transparent sm:bg-white sm:dark:bg-slate-900 border-0 sm:border border-slate-200/40 sm:border-slate-150 dark:border-transparent sm:dark:border-slate-850 p-0 sm:p-10 rounded-none sm:rounded-3xl shadow-none sm:shadow-sm">
        
        {/* Left Side: Dynamic Images selection with thumbnail actions */}
        <div className="space-y-4">
          <div 
            onMouseMove={handleMouseMove}
            onClick={openLightbox}
            className="relative aspect-square bg-slate-50 dark:bg-slate-950 rounded-2xl overflow-hidden border border-slate-100 dark:border-slate-850 group cursor-zoom-in"
          >
            <img
              src={product.images[activeImgIdx]}
              alt={product.title}
              className="w-full h-full object-cover transition-opacity duration-300 group-hover:opacity-0"
              referrerPolicy="no-referrer"
            />
            <div 
              className="absolute inset-0 opacity-0 group-hover:opacity-100 transition-opacity duration-200 bg-no-repeat"
              style={zoomStyle}
            />

            {/* Dynamic Overlapping Badges on Details Page */}
            {activeBadgesList.length > 0 && (
              <div className="absolute top-4 left-4 flex flex-col gap-1.5 items-start z-10">
                {activeBadgesList.map((b, idx) => (
                  <span 
                    key={idx} 
                    className={`text-[9px] font-mono font-bold uppercase tracking-wider py-1 px-2.5 rounded-md shadow-md border flex items-center gap-1.5 ${b.style}`}
                  >
                    <span>{b.icon}</span>
                    <span>{b.text}</span>
                  </span>
                ))}
              </div>
            )}
          </div>

          <div className="flex gap-3 overflow-x-auto pb-1.5 scrollbar-thin">
            {product.images.map((img, idx) => (
              <button
                key={idx}
                onClick={() => {
                  setActiveImgIdx(idx);
                  // Update background image for zoom
                  setZoomStyle(prev => ({ ...prev, backgroundImage: `url(${img})` }));
                }}
                className={`relative aspect-square w-20 rounded-xl overflow-hidden border-2 bg-slate-50 dark:bg-slate-950 transition-all shrink-0 ${
                  idx === activeImgIdx 
                    ? "border-[#E2136E] scale-105 shadow-md font-bold" 
                    : "border-transparent hover:border-slate-350 dark:hover:border-slate-700"
                }`}
              >
                <img src={img} alt="" className="h-full w-full object-cover" referrerPolicy="no-referrer" />
              </button>
            ))}
          </div>
        </div>

        {/* Right Side: details, brand name and variants action controls */}
        <div className="flex flex-col justify-between space-y-6">
          <div className="space-y-4">
            
            {/* Category / Brand indicators */}
            <div className="flex items-center justify-between text-xs border-b pb-3">
              <span className="font-mono font-bold text-[#E2136E] uppercase tracking-widest">
                {product.category} COLLECTION
              </span>
              <span className="font-sans font-bold text-slate-400">
                Brand: <span className="text-slate-800 dark:text-slate-200 font-display">EHANS LUXE</span>
              </span>
            </div>

            <h1 className="text-2xl sm:text-3xl font-extrabold text-slate-900 dark:text-white leading-tight font-display tracking-tight">
              {product.title}
            </h1>

            {/* Stars rating visual indicator */}
            <div className="flex items-center gap-2">
              <div className="flex gap-0.5">
                {[1, 2, 3, 4, 5].map((s) => (
                  <Star
                    key={s}
                    className={`h-4.5 w-4.5 ${
                      s <= Math.round(product.rating)
                        ? "text-[#E2136E] fill-[#E2136E]"
                        : "text-slate-300 dark:text-slate-700"
                    }`}
                  />
                ))}
              </div>
              <span className="text-xs font-semibold text-slate-500 dark:text-slate-400">
                {product.rating} Weighted score ({product.reviewCount} customer reviews)
              </span>
            </div>

            {/* Dynamic Variant-Specific Pricing layout with percentages */}
            <div className="flex items-baseline gap-3 py-3 border-y border-slate-100 dark:border-slate-800">
              <span className="text-3xl font-extrabold text-[#E2136E] font-mono">
                {modifiedDiscountPrice} tk
              </span>
              {modifiedPrice > modifiedDiscountPrice && (
                <>
                  <span className="text-sm line-through text-slate-400 font-mono">
                    {modifiedPrice} tk
                  </span>
                  <span className="text-xs text-rose-500 font-bold font-mono bg-rose-50 dark:bg-rose-950/20 px-2 py-0.5 rounded-full">
                    ({discountPercent}% OVERALL MEMBERS SAVED)
                  </span>
                </>
              )}
            </div>

            {/* Custom Color Variants Panel */}
            {hasCustomColors && customColorOptions.length > 0 && (
              <div className="space-y-3 p-4 bg-slate-50/50 dark:bg-[#0a0a0a] rounded-2xl border border-dashed border-slate-200 dark:border-slate-800">
                <div className="flex justify-between items-baseline text-xs">
                  <span className="font-bold text-slate-500 uppercase tracking-widest font-mono text-[10px]">
                    Select Color Shade:
                  </span>
                  <span className="font-semibold text-[#E2136E]">{selectedColor}</span>
                </div>
                <div className="flex gap-2.5 flex-wrap">
                  {customColorOptions.map((opt) => {
                    const isActive = opt.name === selectedColor;
                    return (
                      <button
                        key={opt.name}
                        onClick={() => {
                          setSelectedColor(opt.name);
                          const imgIndex = product.images.findIndex(img => img === opt.previewImg);
                          if (imgIndex !== -1) setActiveImgIdx(imgIndex);
                        }}
                        className={`px-3 py-2 rounded-xl text-xs font-mono font-bold uppercase transition-all flex items-center gap-2 cursor-pointer border ${
                          isActive
                            ? "border-[#E2136E] bg-[#E2136E]/5 text-[#E2136E] scale-102 shadow-xs"
                            : "border-slate-200 dark:border-slate-800 hover:border-slate-400 text-slate-600 dark:text-slate-350 bg-white dark:bg-slate-950"
                        }`}
                      >
                        <span 
                          className="w-3.5 h-3.5 rounded-full border border-black/10 shrink-0" 
                          style={{ backgroundColor: opt.value }} 
                        />
                        <span>{opt.name}</span>
                      </button>
                    );
                  })}
                </div>
              </div>
            )}

            {/* Custom Size Variants Panel */}
            {hasCustomSizes && customSizeOptions.length > 0 && (
              <div className="space-y-3 p-4 bg-slate-50/50 dark:bg-[#0a0a0a] rounded-2xl border border-dashed border-slate-200 dark:border-slate-800">
                <div className="flex justify-between items-baseline text-xs">
                  <span className="font-bold text-slate-500 uppercase tracking-widest font-mono text-[10px]">
                    Select Size/Dimension:
                  </span>
                  <span className="font-semibold text-[#E2136E]">{selectedSize}</span>
                </div>
                <div className="flex gap-2.5 flex-wrap">
                  {customSizeOptions.map((opt) => {
                    const isActive = opt.name === selectedSize;
                    return (
                      <button
                        key={opt.name}
                        onClick={() => setSelectedSize(opt.name)}
                        className={`px-3 py-2 rounded-xl text-xs font-mono font-bold uppercase transition-all flex items-center gap-2 cursor-pointer border ${
                          isActive
                            ? "border-[#E2136E] bg-[#E2136E]/5 text-[#E2136E] scale-102 shadow-xs"
                            : "border-slate-200 dark:border-slate-800 hover:border-slate-400 text-slate-600 dark:text-slate-350 bg-white dark:bg-slate-950"
                        }`}
                      >
                        <span>{opt.name}</span>
                        {opt.extra !== 0 && (
                          <span className="text-[10px] text-slate-405 dark:text-slate-450">
                            ({opt.extra > 0 ? `+${opt.extra}` : opt.extra} tk)
                          </span>
                        )}
                      </button>
                    );
                  })}
                </div>
              </div>
            )}

            {/* Dynamic Product Variants Interactive Swatches (Fallback Category Presets) */}
            {!hasCustomColors && !hasCustomSizes && variants.type && variants.options.length > 0 && (
              <div className="space-y-3 p-4 bg-slate-50/50 dark:bg-[#0a0a0a] rounded-2xl border border-dashed border-slate-200 dark:border-slate-800">
                <div className="flex justify-between items-baseline text-xs">
                  <span className="font-bold text-slate-500 uppercase tracking-widest font-mono text-[10px]">
                    Select {variants.type}:
                  </span>
                  <span className="font-semibold text-[#E2136E]">{selectedVariant}</span>
                </div>

                {/* Swatch options render */}
                <div className="flex gap-2.5 flex-wrap">
                  {variants.options.map((opt) => {
                    const isActive = opt.name === selectedVariant;
                    const isColor = variants.type.includes("Color");

                    return (
                      <button
                        key={opt.name}
                        onClick={() => {
                          setSelectedVariant(opt.name);
                          const imgIndex = product.images.findIndex(img => img === opt.previewImg);
                          if (imgIndex !== -1) setActiveImgIdx(imgIndex);
                        }}
                        className={`px-3 py-2 rounded-xl text-xs font-mono font-bold uppercase transition-all flex items-center gap-2 cursor-pointer border ${
                          isActive
                            ? "border-[#E2136E] bg-[#E2136E]/5 text-[#E2136E] scale-105 shadow-sm"
                            : "border-slate-200 dark:border-slate-800 hover:border-slate-400 text-slate-600 dark:text-slate-350 bg-white dark:bg-slate-950"
                        }`}
                      >
                        {isColor && (
                          <span 
                            className="w-3.5 h-3.5 rounded-full border border-black/10 shrink-0" 
                            style={{ backgroundColor: opt.value }} 
                          />
                        )}
                        <span>{opt.name}</span>
                        {opt.extra !== 0 && (
                          <span className="text-[10px] text-slate-405 font-medium">
                            ({opt.extra > 0 ? `+${opt.extra}` : opt.extra} tk)
                          </span>
                        )}
                      </button>
                    );
                  })}
                </div>
              </div>
            )}

            {/* Rich Description */}
            <p className="text-xs sm:text-sm text-slate-500 dark:text-slate-300 leading-relaxed font-sans">
              {product.description}
            </p>

            {/* Restricted Product System Notification Panel */}
            {product.isAgeRestricted && (
              <div className="bg-amber-500/10 border border-amber-500/20 text-slate-800 dark:text-amber-200 rounded-2xl p-4 space-y-3.5 shadow-xs">
                <div className="flex items-start gap-3">
                  <span className="bg-amber-500 text-white font-mono font-bold text-[10px] px-2 py-0.5 rounded flex items-center justify-center shrink-0">18+</span>
                  <div className="text-xs space-y-1">
                    <p className="font-extrabold uppercase text-amber-600 dark:text-amber-400 font-mono tracking-wider flex items-center gap-1.5">
                      ⚠️ Age Restricted Product
                    </p>
                    <p className="text-[11px] leading-relaxed text-slate-600 dark:text-slate-300">
                      Pursuant to dynamic regulatory compliance, you must verify you are of legal age (18 years or older) to view catalog items or initiate purchase settlements on this specific unit.
                    </p>
                  </div>
                </div>

                <label className="flex items-center gap-2.5 bg-white/50 dark:bg-black/35 p-2.5 rounded-xl cursor-pointer hover:bg-white/80 dark:hover:bg-black/50 transition-all border border-amber-500/10 selection:bg-transparent">
                  <input
                    type="checkbox"
                    checked={ageConfirmed}
                    onChange={(e) => setAgeConfirmed(e.target.checked)}
                    className="rounded text-[#E2136E] border-amber-500/30 focus:ring-[#E2136E] h-4 w-4 bg-transparent cursor-pointer"
                  />
                  <span className="text-[11px] font-bold text-slate-700 dark:text-neutral-200 uppercase tracking-wide">
                    I confirm I am 18 years of age or older
                  </span>
                </label>
              </div>
            )}

            {/* Inventory indicator */}
            <div className="text-sm flex items-center gap-2 border-t pt-3 border-slate-100 dark:border-slate-800">
              <span className="font-semibold text-slate-500">Inventory Status:</span>
              {stockStatus && stockStatus.message ? (
                <span className={`text-xs font-mono font-bold uppercase py-1 px-3 rounded-full border ${stockStatus.colorClass}`}>
                  {stockStatus.message}
                </span>
              ) : (
                <span className="text-emerald-500 font-extrabold uppercase flex items-center gap-1.5 font-mono text-xs">
                  <span className="w-2 h-2 rounded-full bg-emerald-500 animate-pulse" />
                  ACTIVE ON HAND ({product.stockQuantity} items in Warehouse)
                </span>
              )}
            </div>

            {/* Delivery duration info input by owner */}
            <div className="text-sm flex items-center gap-2 border-t pt-3 border-slate-100 dark:border-slate-800">
              <span className="font-semibold text-slate-500">Shipping Duration:</span>
              <span className="text-slate-800 dark:text-neutral-200 font-extrabold uppercase flex items-center gap-1.5 font-sans text-xs">
                <Truck className="h-4.5 w-4.5 text-[#E2136E]" />
                {product.deliveryDuration || "delivery within 1-2 days"}
              </span>
            </div>

          </div>

          {/* QUANTITY AND SHOP ACTION TRIGGERS */}
          <div className="pt-6 border-t border-slate-100 dark:border-slate-800 space-y-4">
            
            {product.stockQuantity > 0 && (
              <div className="flex gap-4 items-center justify-between">
                <div className="flex items-center gap-2">
                  <span className="text-xs font-semibold text-slate-400 block">Total Qty:</span>
                  <div className="flex items-center border border-slate-300 dark:border-slate-700 rounded-xl overflow-hidden py-1 px-1 bg-slate-50 dark:bg-slate-950">
                    <button
                      onClick={() => setQty((q) => Math.max(1, q - 1))}
                      className="h-8 w-8 rounded-lg flex items-center justify-center hover:bg-slate-200 dark:hover:bg-slate-800 text-sm font-bold dark:text-white"
                      aria-label="Decrease"
                    >
                      -
                    </button>
                    <span className="w-12 text-center text-xs font-bold font-mono dark:text-white">
                      {qty}
                    </span>
                    <button
                      onClick={() => setQty((q) => Math.min(product.stockQuantity, q + 1))}
                      disabled={qty >= product.stockQuantity}
                      className="h-8 w-8 rounded-lg flex items-center justify-center hover:bg-slate-200 dark:hover:bg-slate-800 text-xs text-slate-600 font-bold disabled:opacity-40"
                      aria-label="Increase"
                    >
                      +
                    </button>
                  </div>
                </div>

                {/* SKU ledger reference code */}
                <div className="text-[10px] font-mono font-bold text-slate-500 text-right">
                  SKU Reference: {formattedSku}
                </div>
              </div>
            )}

            {/* Dynamic Buttons Matrix */}
            <div className="flex flex-col sm:flex-row gap-3">
              
              {/* Add to Cart button */}
              <button
                onClick={() => addToCart(customizedProduct, qty)}
                disabled={product.stockQuantity === 0 || (product.isAgeRestricted && !ageConfirmed)}
                className="flex-1 flex items-center justify-center gap-2 bg-slate-100 dark:bg-slate-800 text-slate-900 dark:text-white py-4 rounded-xl text-xs font-extrabold tracking-wider hover:bg-slate-200 dark:hover:bg-slate-700 active:scale-[98%] transition-all disabled:opacity-40 disabled:cursor-not-allowed cursor-pointer border border-transparent hover:border-[#E2136E] shrink-0"
              >
                <ShoppingCart className="h-4.5 w-4.5 text-[#E2136E]" />
                <span>ADD TO SHOPPING BAG</span>
              </button>

              {/* Buy Now button bypasses cart directly */}
              <button
                onClick={handleBuyNow}
                disabled={product.stockQuantity === 0 || (product.isAgeRestricted && !ageConfirmed)}
                className="flex-1 flex items-center justify-center gap-2 bg-[#E2136E] hover:bg-[#c2105c] dark:bg-[#E2136E] dark:hover:bg-[#c2105c] text-white py-4 rounded-xl text-xs font-extrabold tracking-wider hover:opacity-95 active:scale-[98%] transition-all disabled:opacity-40 disabled:cursor-not-allowed cursor-pointer shadow-md shadow-[#E2136E]/20 shrink-0"
              >
                <Sparkles className="h-4.5 w-4.5 animate-pulse text-white" />
                <span className="text-white">BUY NOW INSTANTLY</span>
              </button>

              {/* Actions Matrix Mini Buttons Row */}
              <div className="flex gap-2 justify-end sm:justify-start">
                
                {/* Share Link action button */}
                <button
                  onClick={handleShareProduct}
                  className="p-4 rounded-xl border border-slate-300 dark:border-slate-700 hover:border-[#E2136E] dark:text-white dark:hover:bg-slate-800 transition-all flex items-center justify-center relative cursor-pointer group"
                  title="Share product link"
                >
                  <Share2 className="h-5 w-5" />
                  <AnimatePresence>
                    {showCopied && (
                      <motion.div 
                        initial={{ opacity: 0, y: 10 }}
                        animate={{ opacity: 1, y: 0 }}
                        exit={{ opacity: 0, y: 10 }}
                        className="absolute bottom-full mb-2 bg-[#E2136E] text-white text-[9px] font-bold font-mono uppercase py-1 px-2.5 rounded-lg whitespace-nowrap z-50 shadow"
                      >
                        ✓ Link Copied!
                      </motion.div>
                    )}
                  </AnimatePresence>
                </button>

                {/* Add to wishlist trigger */}
                <button
                  onClick={() => toggleWishlist(product.id)}
                  className={`p-4 rounded-xl border flex items-center justify-center transition-all cursor-pointer ${
                    isWish
                      ? "bg-rose-50 border-rose-220 text-rose-500 fill-current"
                      : "border-slate-300 hover:border-[#E2136E] dark:border-slate-700 dark:text-white dark:hover:bg-slate-800"
                  }`}
                  aria-label="Toggle Heart"
                >
                  <Heart className="h-5 w-5" />
                </button>
              </div>

            </div>

            {/* Product Tags System */}
            {product.tags && product.tags.length > 0 && (
              <div className="pt-4 border-t border-slate-100 dark:border-slate-800/60 flex flex-wrap items-center gap-1.5 select-none">
                <span className="text-[10px] font-mono font-bold text-slate-400 dark:text-slate-500 uppercase tracking-wider block mr-1.5">Product Tags:</span>
                {product.tags.map((tg) => (
                  <span
                    key={tg}
                    className="text-[9px] font-mono font-bold bg-slate-50 dark:bg-[#0c0c0c] text-[#E2136E] border border-[#E2136E]/10 dark:border-[#E2136E]/25 py-1 px-2.5 rounded-full uppercase transition-all hover:bg-[#E2136E]/5 hover:scale-105"
                  >
                    #{tg}
                  </span>
                ))}
              </div>
            )}

          </div>

        </div>

      </div>

      {/* 4-TAB INFORMATION SYSTEM PANEL */}
      <div id="product-tabs-section" className="bg-transparent sm:bg-white sm:dark:bg-slate-900 border-0 sm:border border-slate-200/40 sm:border-slate-150 dark:border-transparent sm:dark:border-slate-850 p-0 sm:p-8 rounded-none sm:rounded-3xl shadow-none sm:shadow-sm">
        
        {/* Tab Headers selector slider */}
        <div className="flex gap-2 border-b border-slate-200 dark:border-slate-300/10 pb-3 h-fit overflow-x-auto scrollbar-thin">
          {[
            { id: "description", label: "Description Overview", icon: Info },
            { id: "specifications", label: "Technical Specifications", icon: FileText },
            { id: "reviews", label: `Reviews (${product.reviews?.length || 0})`, icon: Star },
            { id: "shipping", label: "Shipping & Return Terms", icon: Truck }
          ].map((tabItem) => {
            const ActiveIcon = tabItem.icon;
            const isActive = activeTab === tabItem.id;

            return (
              <button
                key={tabItem.id}
                onClick={() => setActiveTab(tabItem.id as any)}
                className={`flex items-center gap-1.5 py-2 px-4 rounded-xl text-xs font-display font-extrabold uppercase tracking-wider transition-all cursor-pointer whitespace-nowrap shrink-0 ${
                  isActive
                    ? "bg-[#E2136E] text-white shadow shadow-[#E2136E]/10"
                    : "text-slate-500 dark:text-slate-400 hover:text-[#E2136E] hover:bg-slate-100 dark:hover:bg-slate-850"
                }`}
              >
                <ActiveIcon className={`h-4 w-4 ${isActive ? "text-white" : "text-[#E2136E]"}`} />
                <span className={isActive ? "text-white" : ""}>{tabItem.label}</span>
              </button>
            );
          })}
        </div>

        {/* Dynamic content tab selection */}
        <div className="mt-8 font-sans">
          
          {/* TAB 1: DESCRIPTION */}
          {activeTab === "description" && (
            <motion.div 
              initial={{ opacity: 0, y: 15 }} 
              animate={{ opacity: 1, y: 0 }} 
              className="space-y-6 text-xs sm:text-sm text-slate-600 dark:text-slate-320 leading-relaxed font-sans"
            >
              <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
                <div className="space-y-4">
                  <h3 className="text-sm font-extrabold text-slate-800 dark:text-white uppercase tracking-wider font-display">
                    {product.descriptionOverview ? "CUSTOM PRODUCT OVERVIEW" : "CELERITY PLATFORM HIGHLIGHTS"}
                  </h3>
                  <p className="whitespace-pre-line">{product.descriptionOverview || product.description}</p>
                  {!product.descriptionOverview && (
                    <p>
                      Every detail of the {product.title} has been precision engineered and vetted under elite lifestyle laboratories. Designed for discerning shoppers in Bangladesh who value zero compromised performance, exquisite luxury textures, and authenticated pedigree.
                    </p>
                  )}
                </div>
                <div className="bg-slate-50 dark:bg-slate-950 p-5 rounded-2xl border space-y-3.5">
                  <h4 className="text-xs font-bold text-[#E2136E] uppercase tracking-widest font-mono">
                    Premium Feature Index
                  </h4>
                  <ul className="space-y-2.5 text-xs">
                    <li className="flex gap-2 items-start text-slate-500 dark:text-slate-400">
                      <span className="text-[#E2136E] font-bold">●</span>
                      <span>Hypoallergenic & dermatologically audited formulas for absolute safety.</span>
                    </li>
                    <li className="flex gap-2 items-start text-slate-400">
                      <span className="text-[#E2136E] font-bold">●</span>
                      <span>100% genuine guaranteed original products, batch verified matching.</span>
                    </li>
                    <li className="flex gap-2 items-start text-slate-400">
                      <span className="text-[#E2136E] font-bold">●</span>
                      <span>Aesthetic glassmorphic packaging suited for fine dresser collections.</span>
                    </li>
                    <li className="flex gap-2 items-start text-slate-400">
                      <span className="text-[#E2136E] font-bold">●</span>
                      <span>Ethically harvested organic and marine materials curated internationally.</span>
                    </li>
                  </ul>
                </div>
              </div>
            </motion.div>
          )}

          {/* TAB 2: SPECIFICATIONS */}
          {activeTab === "specifications" && (
            <motion.div 
              initial={{ opacity: 0, y: 15 }} 
              animate={{ opacity: 1, y: 0 }} 
              className="space-y-6"
            >
              <div className="max-w-2xl bg-slate-50 dark:bg-[#0a0a0a] border rounded-2xl overflow-hidden">
                <table className="w-full text-xs text-left divide-y border-collapse">
                  <thead className="bg-slate-100 dark:bg-slate-950 text-slate-500 uppercase font-mono tracking-wider">
                    <tr>
                      <th className="py-3 px-5 font-bold">Specification Parameter</th>
                      <th className="py-3 px-5 font-bold">Certified Value</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-150 dark:divide-slate-850 leading-loose">
                    {specsList.map((spec) => (
                      <tr key={spec.key} className="hover:bg-slate-100/50 dark:hover:bg-slate-950/40">
                        <td className="py-3 px-5 font-bold text-slate-500 dark:text-slate-400 uppercase text-[10px] tracking-wide font-mono w-1/3">
                          {spec.key}
                        </td>
                        <td className="py-3 px-5 font-medium text-slate-800 dark:text-slate-200">
                          {spec.val}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </motion.div>
          )}

          {/* TAB 3: REVIEWS (Full reviews system form integrated) */}
          {activeTab === "reviews" && (
            <motion.div 
              initial={{ opacity: 0, y: 15 }} 
              animate={{ opacity: 1, y: 0 }} 
              className="grid grid-cols-1 lg:grid-cols-3 gap-10"
            >
              
              {/* Real Customer Reviews List left (2 cols) */}
              <div className="lg:col-span-2 space-y-6">
                <h3 className="text-xs sm:text-sm font-extrabold font-display uppercase tracking-wide border-b pb-3 flex justify-between items-center dark:text-white">
                  <span>Customer Authentication Logs ({product.reviews?.length || 0})</span>
                  <span className="text-xs text-[#E2136E] font-bold font-mono">{product.rating} Weighted average score</span>
                </h3>

                <div className="space-y-4 max-h-96 overflow-y-auto pr-2 divide-y divide-slate-100 dark:divide-slate-800">
                  {product.reviews && product.reviews.length > 0 ? (
                    product.reviews.map((r) => (
                      <div key={r.id} className="pt-4 first:pt-0 space-y-2">
                        <div className="flex justify-between items-start text-xs">
                          <div className="flex items-center gap-2">
                            <div className="h-7 w-7 rounded-lg bg-[#E2136E] text-white flex items-center justify-center font-bold text-[10px]">
                              {r.username.substring(0, 2).toUpperCase()}
                            </div>
                            <div>
                              <span className="font-bold text-slate-800 dark:text-slate-100">{r.username}</span>
                              <div className="flex gap-0.5 mt-0.5">
                                {[1, 2, 3, 4, 5].map((s) => (
                                  <Star
                                    key={s}
                                    className={`h-2.5 w-2.5 ${
                                      s <= r.rating ? "text-[#E2136E] fill-current" : "text-slate-200 dark:text-slate-700"
                                    }`}
                                  />
                                ))}
                              </div>
                            </div>
                          </div>
                          <div className="flex items-center gap-2">
                            <span className="font-mono text-[9px] text-slate-400 dark:text-slate-500">{r.date}</span>
                            {!!adminToken && (
                              <button
                                onClick={() => {
                                  setReviewToDelete({
                                    productId: product.id,
                                    reviewId: r.id,
                                    username: r.username
                                  });
                                }}
                                className="p-1 text-rose-500 hover:text-rose-750 dark:hover:text-rose-400 rounded transition cursor-pointer hover:bg-rose-50 dark:hover:bg-rose-950/30 border-0"
                                title="Delete Review Record"
                              >
                                <Trash2 className="h-3 w-3" />
                              </button>
                            )}
                          </div>
                        </div>
                        <p className="text-[11px] sm:text-xs text-slate-500 dark:text-slate-350 leading-relaxed font-sans pl-9">
                          {r.comment}
                        </p>
                        {r.images && r.images.length > 0 && (
                          <div className="flex flex-wrap gap-2 pl-9 pt-1.5 pb-2">
                            {r.images.map((img, imgIdx) => (
                              <img
                                key={imgIdx}
                                src={img}
                                alt={`Review attach ${imgIdx + 1}`}
                                className="h-16 w-16 object-cover rounded-xl border border-slate-200/50 dark:border-slate-800 bg-slate-50 dark:bg-slate-950 cursor-pointer hover:opacity-90 hover:scale-[1.03] active:scale-95 transition-all"
                                referrerPolicy="no-referrer"
                                onClick={() => setSelectedReviewImg(img)}
                              />
                            ))}
                          </div>
                        )}
                      </div>
                    ))
                  ) : (
                    <div className="py-6 text-center text-xs text-slate-500 dark:text-slate-400">
                      Let your voice count! Be the first to draft an authentic review log for this product.
                    </div>
                  )}
                </div>
              </div>

              {/* Add interactive review core form Right (1 col) */}
              <div id="add-review-form-container" className="bg-slate-50 dark:bg-slate-950 border border-slate-200/40 dark:border-slate-800 p-6 rounded-2xl space-y-4 h-fit">
                <div className="space-y-1 pb-1.5 border-b">
                  <h3 className="text-xs font-extrabold font-display uppercase tracking-wider dark:text-white flex items-center gap-1.5">
                    <MessageSquarePlus className="h-4 w-4 text-[#E2136E]" />
                    Add Review Log
                  </h3>
                  <div className="text-[9px] text-slate-400 leading-normal flex items-center gap-1">
                    <span className="inline-block h-1.5 w-1.5 rounded-full bg-emerald-500 shrink-0" />
                    <span className="font-medium font-mono">Verification Mode (Delivered Orders Only)</span>
                  </div>
                </div>

                {showReviewSuccess && (
                  <div className="bg-emerald-50 dark:bg-emerald-950/20 text-emerald-600 text-[11px] p-3 rounded-xl border border-emerald-200/55 animate-pulse">
                    ✓ Feedback verified! Your verified rating has been registered successfully.
                  </div>
                )}

                {reviewError && (
                  <div className="bg-rose-50 dark:bg-rose-950/15 text-rose-650 dark:text-rose-400 text-[11px] p-3 rounded-xl border border-rose-200/45 leading-relaxed font-sans">
                    ⚠️ {reviewError}
                  </div>
                )}

                <form onSubmit={handleReviewSubmit} className="space-y-4">
                  
                  {/* Rating select */}
                  <div className="space-y-1.5">
                    <label className="text-[9px] uppercase font-bold tracking-wider text-slate-400 block font-mono">
                      Rating Score
                    </label>
                    <div className="flex gap-1.5">
                      {[1, 2, 3, 4, 5].map((star) => (
                        <button
                          key={star}
                          type="button"
                          onClick={() => setReviewRating(star)}
                          className={`h-8 w-8 rounded-xl border flex items-center justify-center transition-all cursor-pointer ${
                            reviewRating >= star
                              ? "border-[#E2136E] bg-[#E2136E]/5 dark:bg-[#E2136E]/10 text-[#E2136E] fill-current"
                              : "border-slate-200 dark:border-slate-800 text-slate-400 hover:border-[#E2136E]"
                          }`}
                        >
                          <Star className="h-4 w-4" />
                        </button>
                      ))}
                    </div>
                  </div>

                  {/* Username Input */}
                  <div className="space-y-1.5">
                    <label className="text-[9px] uppercase font-bold tracking-wider text-slate-400 block font-mono flex justify-between">
                      <span>Your Full Name</span>
                      <span className="text-[8px] text-[#E2136E]/80 lowercase italic font-sans">(matches order name)</span>
                    </label>
                    <input
                      type="text"
                      placeholder="e.g. Sayeeda Khan"
                      required
                      value={reviewName}
                      onChange={(e) => {
                        setReviewName(e.target.value);
                        setReviewError("");
                      }}
                      className="w-full bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl py-2 px-3 text-xs focus:ring-1 focus:ring-[#E2136E] text-slate-950 dark:text-white"
                    />
                  </div>

                  {/* Verification Phone Number Input */}
                  <div className="space-y-1.5">
                    <label className="text-[9px] uppercase font-bold tracking-wider text-slate-400 block font-mono flex justify-between">
                      <span>Checkout Phone Number</span>
                      <span className="text-[8px] text-[#E2136E]/80 lowercase italic font-sans">(matches order phone)</span>
                    </label>
                    <input
                      type="tel"
                      placeholder="e.g. 01712345678"
                      required
                      value={reviewPhone}
                      onChange={(e) => {
                        setReviewPhone(e.target.value);
                        setReviewError("");
                      }}
                      className="w-full bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl py-2 px-3 text-xs focus:ring-1 focus:ring-[#E2136E] text-slate-950 dark:text-white font-mono"
                    />
                  </div>

                  {/* Comment Area */}
                  <div className="space-y-1.5">
                    <label className="text-[9px] uppercase font-bold tracking-wider text-slate-400 block font-mono">
                      Review Description
                    </label>
                    <textarea
                      rows={3}
                      placeholder="Share your detailed experience..."
                      required
                      value={reviewComment}
                      onChange={(e) => {
                        setReviewComment(e.target.value);
                        setReviewError("");
                      }}
                      className="w-full bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl py-2 px-3 text-xs focus:ring-1 focus:ring-[#E2136E] text-slate-950 dark:text-white font-sans leading-relaxed"
                    />
                  </div>

                  {/* Multi-Image File Selection Uploader */}
                  <div className="space-y-1.5">
                    <label className="text-[9px] uppercase font-bold tracking-wider text-slate-400 block font-mono">
                      Attach Review Images <span className="text-[8px] text-slate-400 font-sans lowercase font-normal italic">(optional)</span>
                    </label>
                    <input
                      type="file"
                      multiple
                      accept="image/*"
                      ref={fileInputRef}
                      onChange={handleImageChange}
                      className="hidden"
                    />
                    <div className="space-y-2">
                      <button
                        type="button"
                        onClick={() => fileInputRef.current?.click()}
                        className="w-full py-2 px-3 border border-dashed border-slate-300 dark:border-slate-800 hover:border-[#E2136E] dark:hover:border-[#E2136E] rounded-xl text-xs font-bold text-slate-650 dark:text-slate-300 bg-white dark:bg-slate-900 transition flex items-center justify-center gap-2 cursor-pointer"
                      >
                        <span className="text-[13px] font-thin text-[#E2136E]">+</span> Select Multiple Images
                      </button>
                      <p className="text-[8px] text-slate-400 text-center italic">
                        Tip: You can select multiple photo attachments at once to upload them.
                      </p>

                      {reviewImages.length > 0 && (
                        <div className="grid grid-cols-4 gap-2 pt-1">
                          {reviewImages.map((img, idx) => (
                            <div key={idx} className="relative aspect-square rounded-xl overflow-hidden border border-slate-200 dark:border-slate-800 bg-slate-100 group">
                              <img
                                src={img}
                                alt={`Selected preview ${idx + 1}`}
                                className="w-full h-full object-cover"
                              />
                              <button
                                type="button"
                                onClick={() => removeReviewImage(idx)}
                                className="absolute top-1 right-1 h-4 w-4 bg-slate-900/85 hover:bg-rose-600 text-white rounded-full flex items-center justify-center text-[9px] border-0 cursor-pointer"
                                title="Remove Image"
                              >
                                &times;
                              </button>
                            </div>
                          ))}
                        </div>
                      )}
                    </div>
                  </div>

                  <button
                    type="submit"
                    className="w-full bg-[#E2136E] hover:bg-[#c2105c] text-white font-bold py-2.5 px-4 rounded-xl text-xs uppercase tracking-wider transition-all shadow-sm cursor-pointer"
                  >
                    Post Verified Review
                  </button>
                </form>
              </div>

            </motion.div>
          )}

          {/* TAB 4: SHIPPING AND RETURN POLICIES */}
          {activeTab === "shipping" && (
            <motion.div 
              initial={{ opacity: 0, y: 15 }} 
              animate={{ opacity: 1, y: 0 }} 
              className="space-y-6 text-xs sm:text-sm text-slate-600 dark:text-slate-320 leading-relaxed font-sans"
            >
              {product.shippingReturns && product.shippingReturns.trim() ? (
                <div className="bg-slate-50 dark:bg-slate-950 p-6 sm:p-8 rounded-2xl border border-slate-200/40 dark:border-slate-800 space-y-4">
                  <h3 className="text-sm font-extrabold text-slate-800 dark:text-white uppercase tracking-wider font-display flex items-center gap-2">
                    <Truck className="h-4.5 w-4.5 text-[#E2136E]" />
                    <span>Product Logistics & Return Terms (Owner Configured)</span>
                  </h3>
                  <p className="whitespace-pre-line text-xs sm:text-sm text-slate-600 dark:text-slate-300 leading-relaxed antialiased">
                    {product.shippingReturns}
                  </p>
                </div>
              ) : (
                <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
                
                <div className="space-y-4">
                  <h3 className="text-sm font-extrabold text-slate-800 dark:text-white uppercase tracking-wider font-display">
                    EHAN'S EXPRESS SHIPPING DEPLOYMENT
                  </h3>
                  <p>
                    We operate a fully temperature-controlled logistical chain based in GEC Circle, Chattogram. This ensures cosmetics and fragile gadgets are stored under clinical criteria, safe from tropical heat and transport vibration.
                  </p>
                  
                  <div className="space-y-2 border-l-2 border-[#E2136E] pl-4 font-mono text-[11px] font-semibold text-[#E2136E]">
                    <div className="flex justify-between">
                      <span>Inside Chattogram Zone:</span>
                      <span>1–2 Days (+60 tk flat field)</span>
                    </div>
                    <div className="flex justify-between text-slate-500">
                      <span>Rest of Bangladesh:</span>
                      <span>3–5 Days (+120 tk flat field)</span>
                    </div>
                  </div>
                </div>

                <div className="bg-slate-50 dark:bg-[#0a0a0a] border rounded-2xl p-5 space-y-4">
                  <h4 className="text-xs font-bold text-slate-800 dark:text-white uppercase tracking-widest font-mono">
                    3-Days Handshake Return / Refunding System
                  </h4>
                  <p className="text-xs">
                    If you are not satisfied with texture match, sizing metrics, or device operation:
                  </p>
                  <ul className="space-y-2.5 text-[11px] text-slate-500">
                    <li className="flex gap-2 items-center">
                      <span className="w-1.5 h-1.5 rounded-full bg-[#E2136E]" />
                      <span>Maintain complete product box packs and holographic warranty stickers.</span>
                    </li>
                    <li className="flex gap-2 items-center">
                      <span className="w-1.5 h-1.5 rounded-full bg-[#E2136E]" />
                      <span>Register a return ticket directly via GEC support portal or email.</span>
                    </li>
                    <li className="flex gap-2 items-center">
                      <span className="w-1.5 h-1.5 rounded-full bg-[#E2136E]" />
                      <span>Fast refunds issued within 24 hours of warehouse verification.</span>
                    </li>
                  </ul>
                </div>
              </div>
              )}
            </motion.div>
          )}

        </div>

      </div>

      {/* RELATED PRODUCTS */}
      {relatedProducts.length > 0 && (
        <section className="space-y-6">
          <div className="border-b border-slate-200 dark:border-slate-800 pb-3">
            <h3 className="text-lg font-extrabold font-display dark:text-white uppercase tracking-wide">
              RELATED CATALOG SELECTION
            </h3>
          </div>

          <div className="grid grid-cols-2 lg:grid-cols-4 gap-3 sm:gap-6">
            {relatedProducts.map((p) => (
              <ProductCard key={p.id} product={p} />
            ))}
          </div>
        </section>
      )}

      {/* RECENTLY VIEWED PRODUCTS (localStorage persistent) */}
      {recentlyViewed.length > 0 && (
        <section className="space-y-6">
          <div className="border-b border-slate-200 dark:border-slate-300/10 pb-3">
            <h3 className="text-lg font-extrabold font-display dark:text-white uppercase tracking-wide flex items-center gap-2">
              <span className="w-2.5 h-2.5 bg-gradient-to-r from-[#E2136E] to-[#8C3494] rounded-full animate-ping" />
              RECENTLY VIEWED LUXURY COLLECTION
            </h3>
          </div>

          <div className="grid grid-cols-2 lg:grid-cols-4 gap-3 sm:gap-6">
            {recentlyViewed.map((p) => (
              <ProductCard key={p.id} product={p} />
            ))}
          </div>
        </section>
      )}

      {/* Dynamic Full Screen Lightbox Modal with Premium Gestures & Infinite Zoom */}
      {createPortal(
        <AnimatePresence>
          {isLightboxOpen && (
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              onClick={closeLightbox}
              className="fixed inset-0 z-[999999] bg-black/98 flex flex-col justify-between p-4 cursor-pointer transition-colors"
            >
              {/* Absolute High-Contrast Top Right Close Action Overlay */}
              <button
                type="button"
                onClick={(e) => {
                  e.stopPropagation();
                  closeLightbox();
                }}
                className="absolute top-4 right-4 sm:top-6 sm:right-6 p-3 bg-white/10 hover:bg-[#E2136E] text-white border border-white/20 rounded-full transition-all cursor-pointer z-[1000000] hover:scale-105 shadow-xl active:scale-95"
                aria-label="Exit Fullscreen Gallery"
              >
                <X className="h-6 w-6" />
              </button>

              {/* Lightbox Header / Controls */}
              <div 
                className="flex flex-col sm:flex-row gap-3 justify-between items-center text-white px-2 sm:px-6 py-4 z-15 shrink-0 select-none bg-black/20"
                onClick={(e) => e.stopPropagation()}
              >
                <div className="flex flex-col gap-0.5 mt-4 sm:mt-0 text-center sm:text-left">
                  <span className="text-xs sm:text-sm font-mono font-bold tracking-wider uppercase text-slate-300">
                    Fullscreen Gallery ({activeImgIdx + 1} / {product.images.length})
                  </span>
                  <span className="text-[10px] text-slate-400 font-sans hidden sm:inline">
                    Use Mouse Wheel or Pinch to Zoom • Drag image to Pan
                  </span>
                </div>
                
                {/* Premium Control Hub */}
                <div className="flex items-center gap-2 sm:gap-3 bg-white/5 border border-white/10 px-3 py-1.5 rounded-2xl shadow-xl mr-12 sm:mr-0">
                  {/* Zoom Out */}
                  <button
                    type="button"
                    title="Zoom Out"
                    onClick={(e) => {
                      e.stopPropagation();
                      setLightboxScale(prev => {
                        const next = Math.max(prev - 0.5, 1);
                        if (next <= 1) setPanOffset({ x: 0, y: 0 });
                        return next;
                      });
                    }}
                    disabled={lightboxScale <= 1}
                    className="p-1.5 bg-white/5 hover:bg-[#E2136E] text-white rounded-lg transition-colors cursor-pointer disabled:opacity-30 disabled:hover:bg-transparent"
                  >
                    <ZoomOut className="h-4 w-4" />
                  </button>

                  {/* Range Value Percentage Indicator */}
                  <span className="text-xs font-mono font-bold w-12 text-center text-slate-200">
                    {Math.round(lightboxScale * 100)}%
                  </span>

                  {/* Zoom In */}
                  <button
                    type="button"
                    title="Zoom In"
                    onClick={(e) => {
                      e.stopPropagation();
                      setLightboxScale(prev => Math.min(prev + 0.5, 6));
                    }}
                    disabled={lightboxScale >= 6}
                    className="p-1.5 bg-white/5 hover:bg-[#E2136E] text-white rounded-lg transition-colors cursor-pointer disabled:opacity-30 disabled:hover:bg-transparent"
                  >
                    <ZoomIn className="h-4 w-4" />
                  </button>

                  <div className="w-[1px] h-4 bg-white/15 my-auto" />

                  {/* Reset */}
                  <button
                    type="button"
                    onClick={(e) => {
                      e.stopPropagation();
                      setLightboxScale(1);
                      setPanOffset({ x: 0, y: 0 });
                    }}
                    disabled={lightboxScale === 1 && panOffset.x === 0 && panOffset.y === 0}
                    className="bg-white/10 hover:bg-white/20 text-white rounded-lg px-2.5 py-1 text-[10px] font-mono font-bold tracking-widest transition-all cursor-pointer disabled:opacity-40 disabled:hover:bg-white/10"
                  >
                    RESET
                  </button>
                </div>
              </div>

              {/* Lightbox Main Click-Away Area */}
              <div 
                className="flex-1 flex items-center justify-center relative overflow-hidden select-none"
                onClick={(e) => {
                  // Clicking on background area closes it
                  closeLightbox();
                }}
              >
                {/* Prev Button */}
                {product.images.length > 1 && (
                  <button
                    type="button"
                    onClick={(e) => {
                      e.stopPropagation();
                      setActiveImgIdx(prevIdx => prevIdx === 0 ? product.images.length - 1 : prevIdx - 1);
                      setLightboxScale(1);
                      setPanOffset({ x: 0, y: 0 });
                    }}
                    className="absolute left-2 sm:left-6 p-3 bg-white/5 hover:bg-white/20 hover:text-[#E2136E] text-white border border-transparent hover:border-white/10 rounded-full transition-all cursor-pointer z-20"
                    aria-label="Previous Image"
                  >
                    <ArrowLeft className="h-5 w-5" />
                  </button>
                )}

                {/* Zoomable Image Interactive Area with custom gestures */}
                <div 
                  className="relative overflow-hidden flex items-center justify-center p-2 max-w-[90vw] max-h-[70vh] sm:max-h-[75vh]"
                  onClick={(e) => {
                    const target = e.target as HTMLElement;
                    if (target && target.tagName === "IMG") {
                      e.stopPropagation(); // Prevents background click-away for actual image clicks
                      // If user is/was swiping or dragging, ignore the click to prevent accidental zooms
                      if (dragDistance.current > 15) {
                        return;
                      }
                      // Interactive click dynamic zoom toggle
                      if (lightboxScale > 1) {
                        setLightboxScale(1);
                        setPanOffset({ x: 0, y: 0 });
                      } else {
                        setLightboxScale(2.5);
                        setPanOffset({ x: 0, y: 0 });
                      }
                    } else {
                      closeLightbox();
                    }
                  }}
                  onMouseDown={handleMouseDown}
                  onMouseMove={handleMouseMovePan}
                  onMouseUp={handleMouseUp}
                  onMouseLeave={handleMouseUp}
                  onTouchStart={handleTouchStart}
                  onTouchMove={handleTouchMove}
                  onTouchEnd={handleTouchEnd}
                  onWheel={handleWheel}
                >
                  <img
                    src={product.images[activeImgIdx]}
                    alt={product.title}
                    draggable={false}
                    className="max-w-full max-h-[65vh] sm:max-h-[72vh] object-contain rounded-lg shadow-2xl select-none transition-transform"
                    style={{ 
                      transform: `translate(${panOffset.x}px, ${panOffset.y}px) scale(${lightboxScale})`,
                      cursor: lightboxScale > 1 ? "grab" : "zoom-in",
                      transition: isDragging ? "none" : "transform 0.2s cubic-bezier(0.16, 1, 0.3, 1)"
                    }}
                    referrerPolicy="no-referrer"
                  />
                </div>

                {/* Next Button */}
                {product.images.length > 1 && (
                  <button
                    type="button"
                    onClick={(e) => {
                      e.stopPropagation();
                      setActiveImgIdx(prevIdx => prevIdx === product.images.length - 1 ? 0 : prevIdx + 1);
                      setLightboxScale(1);
                      setPanOffset({ x: 0, y: 0 });
                    }}
                    className="absolute right-2 sm:right-6 p-3 bg-white/5 hover:bg-white/20 hover:text-[#E2136E] text-white border border-transparent hover:border-white/10 rounded-full transition-all cursor-pointer z-20"
                    aria-label="Next Image"
                  >
                    <span className="rotate-180 inline-block">
                      <ArrowLeft className="h-5 w-5" />
                    </span>
                  </button>
                )}
              </div>

              {/* Bottom thumbnail strip and exit guidelines */}
              <div 
                className="flex flex-col items-center gap-3 py-4 z-10 shrink-0 select-none"
                onClick={(e) => e.stopPropagation()}
              >
                <div className="flex gap-2.5 max-w-full overflow-x-auto pb-1 px-4 scrollbar-thin">
                  {product.images.map((img, idx) => (
                    <button
                      key={idx}
                      type="button"
                      onClick={(e) => {
                        e.stopPropagation();
                        setActiveImgIdx(idx);
                        setLightboxScale(1);
                        setPanOffset({ x: 0, y: 0 });
                      }}
                      className={`h-11 w-11 rounded-lg overflow-hidden border-2 bg-slate-900 transition-all shrink-0 ${
                        idx === activeImgIdx ? "border-[#E2136E] scale-105 shadow-md" : "border-white/15 opacity-50 hover:opacity-100"
                      }`}
                    >
                      <img src={img} alt="" className="h-full w-full object-cover" referrerPolicy="no-referrer" />
                    </button>
                  ))}
                </div>
                <span className="text-[9px] uppercase font-mono font-bold tracking-widest text-slate-500 hidden sm:inline-block">
                  Pinch to zoom / Drag to pan / Click/Double-click image to scale / Click outside image or X to exit.
                </span>
                <span className="text-[9px] uppercase font-mono font-bold tracking-widest text-[#E2136E] inline-block sm:hidden">
                  Tap outside image or tap X to close.
                </span>
              </div>
            </motion.div>
          )}
        </AnimatePresence>,
        document.body
      )}

      {/* CUSTOM CONFIRM REVIEW DELETION MODAL */}
      {reviewToDelete && (
        <div id="delete-review-modal" className="fixed inset-0 z-[100000] flex justify-center items-center p-4 bg-slate-950/85 backdrop-blur-md">
          <motion.div
            initial={{ opacity: 0, scale: 0.95 }}
            animate={{ opacity: 1, scale: 1 }}
            className="bg-white dark:bg-slate-900 p-6 sm:p-8 rounded-3xl w-full max-w-md shadow-2xl border border-slate-200 dark:border-slate-800 space-y-6 text-center select-none"
          >
            <div className="mx-auto h-16 w-16 bg-rose-50 dark:bg-rose-950/30 text-rose-600 dark:text-rose-500 rounded-full flex items-center justify-center shadow-inner">
              <Trash2 className="h-8 w-8" />
            </div>

            <div className="space-y-2">
              <h3 className="text-base font-extrabold font-display uppercase tracking-wide text-slate-900 dark:text-white">
                Confirm Review Deletion
              </h3>
              <p className="text-xs text-slate-500 dark:text-slate-400 leading-relaxed">
                Are you sure you want to permanently delete the customer review from <span className="font-bold text-slate-800 dark:text-[#E2136E]">"{reviewToDelete.username}"</span>? This feedback log will be permanently purged and cannot be undone.
              </p>
            </div>

            <div className="flex gap-3 justify-center pt-2">
              <button
                type="button"
                onClick={() => setReviewToDelete(null)}
                className="flex-1 py-3 px-4 rounded-xl border border-slate-200 dark:border-slate-800 text-slate-700 dark:text-slate-350 text-xs font-bold hover:bg-slate-50 dark:hover:bg-slate-800 transition-all cursor-pointer"
              >
                No, Keep It
              </button>
              <button
                type="button"
                onClick={() => {
                  deleteReview(reviewToDelete.productId, reviewToDelete.reviewId);
                  showToast("Customer review has been successfully pruned.");
                  setReviewToDelete(null);
                }}
                className="flex-1 py-3 px-4 rounded-xl bg-rose-600 hover:bg-rose-500 text-white text-xs font-bold transition-all shadow-md hover:shadow-rose-600/10 cursor-pointer border-0 active:scale-95"
              >
                Yes, Delete It
              </button>
            </div>
          </motion.div>
        </div>
      )}

      {/* CUSTOM REVIEW IMAGE LIGHTBOX */}
      {selectedReviewImg && (
        <div 
          className="fixed inset-0 z-[100000] flex justify-center items-center p-4 bg-slate-950/90 backdrop-blur-md cursor-pointer"
          onClick={() => setSelectedReviewImg(null)}
        >
          <button
            type="button"
            className="absolute top-4 right-4 p-3 text-white hover:text-[#E2136E] transition cursor-pointer z-50 border-0 bg-transparent text-2xl font-bold"
            title="Close Lightbox"
          >
            &times;
          </button>
          <motion.div
            initial={{ opacity: 0, scale: 0.95 }}
            animate={{ opacity: 1, scale: 1 }}
            className="max-w-4xl max-h-[85vh] rounded-3xl overflow-hidden shadow-2xl border dark:border-slate-800 bg-black flex items-center justify-center pointer-events-auto"
            onClick={(e) => e.stopPropagation()}
          >
            <img 
              src={selectedReviewImg} 
              alt="Review Attachment Full View" 
              className="max-w-full max-h-[80vh] object-contain"
              referrerPolicy="no-referrer"
            />
          </motion.div>
        </div>
      )}
    </div>
  );
}
