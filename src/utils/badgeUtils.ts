import { Product } from "../types";

export interface SystemBadges {
  isNew: boolean;
  daysRemaining: number;
  isTrending: boolean;
  isBestSeller: boolean;
  isSale: boolean;
  isFeatured: boolean;
}

/**
 * Calculates a popularity engagement score based on available metrics:
 * Score = Views * 1 + Wishlist * 3 + Cart Additions * 5 + Sales * 10
 */
export function calculatePopularityScore(product: Product): number {
  const views = product.viewsCount ?? (product.trending ? 50 : 5);
  const wishlist = product.wishlistCount ?? (product.trending ? 15 : 1);
  const cartAdditions = product.cartAdditionsCount ?? (product.featured ? 10 : 0);
  const sales = product.salesCount ?? (product.badge === "Best Seller" ? 25 : 0);
  
  return views * 1 + wishlist * 3 + cartAdditions * 5 + sales * 10;
}

/**
 * Checks all active badges for a product.
 * @param product The product to evaluate
 * @param allProducts Optional list of all products to determine rank-based metrics (Trending/Best Seller)
 */
export function getProductBadges(product: Product, allProducts: Product[] = []): SystemBadges {
  // 1. New Arrival Logic
  let isNew = false;
  let daysRemaining = 0;
  
  // If product has a createdAt date, check if it is within 30 days.
  // If not defined, fallback to some mock defaults based on current code context or ID to keep compatibility.
  const createdAtString = product.createdAt || (product.badge === "New" ? new Date(Date.now() - 12 * 24 * 60 * 60 * 1000).toISOString() : undefined);
  
  if (createdAtString) {
    const createdDate = new Date(createdAtString);
    const today = new Date();
    const diffTime = today.getTime() - createdDate.getTime();
    const diffDays = Math.floor(diffTime / (1000 * 60 * 60 * 24));
    isNew = diffDays >= 0 && diffDays < 30;
    daysRemaining = Math.max(0, 30 - diffDays);
  }

  // 2. Trending Logic
  // Check engagement metrics. A product is trending if it passes a threshold or is in the top rank
  let isTrending = false;
  if (product.isTrendingBadge !== undefined) {
    isTrending = !!product.isTrendingBadge;
  } else {
    const currentScore = calculatePopularityScore(product);
    if (allProducts.length > 0) {
      const scores = allProducts.map(p => calculatePopularityScore(p)).sort((a, b) => b - a);
      const thresholdIndex = Math.floor(scores.length * 0.35); // top 35%
      const thresholdWeight = scores[thresholdIndex] || 15;
      isTrending = currentScore >= thresholdWeight && currentScore > 10;
    } else {
      isTrending = currentScore >= 35 || !!product.trending;
    }
  }

  // 3. Best Seller Logic
  let isBestSeller = false;
  if (product.isBestSellerBadge !== undefined) {
    isBestSeller = !!product.isBestSellerBadge;
  } else {
    const salesVal = product.salesCount ?? (product.badge === "Best Seller" ? 25 : 0);
    const orderCount = product.orderCount ?? (product.badge === "Best Seller" ? 12 : 0);
    if (allProducts.length > 0) {
      const allSales = allProducts.map(p => p.salesCount ?? (p.badge === "Best Seller" ? 25 : 0)).filter(s => s > 0);
      if (allSales.length > 0) {
        allSales.sort((a, b) => b - a);
        const topSellerThreshold = allSales[Math.floor(allSales.length * 0.25)] || 5;
        isBestSeller = salesVal >= topSellerThreshold && salesVal >= 3;
      } else {
        isBestSeller = salesVal >= 5 || orderCount >= 3 || product.badge === "Best Seller";
      }
    } else {
      isBestSeller = salesVal >= 5 || orderCount >= 3 || product.badge === "Best Seller";
    }
  }

  // 4. Manual Sale Badge
  // Appears if manually checked. If not explicitly defined, fall back to checking if the badge is "Sale" or if discounted.
  const isSale = product.isSaleBadge !== undefined
    ? !!product.isSaleBadge
    : (product.badge === "Sale" || (product.price > product.discountPrice));

  // 5. Manual Featured Badge
  const isFeatured = !!product.featured;

  return {
    isNew,
    daysRemaining,
    isTrending,
    isBestSeller,
    isSale,
    isFeatured
  };
}

export interface StockStatus {
  message: string;
  type: "high" | "low" | "limited" | "critical" | "out";
  colorClass: string;
}

/**
 * Returns the appropriate description and style for product stock counts.
 * Stock > 20 → No stock message
 * Stock 10–20 → Low Stock
 * Stock 5–9 → Limited Stock
 * Stock 1–4 → Only X Left
 * Stock 0 → Out of Stock
 */
export function getStockStatus(stock: number): StockStatus {
  if (stock === 0) {
    return {
      message: "Out of Stock",
      type: "out",
      colorClass: "bg-slate-100 text-slate-500 border-slate-200 dark:bg-slate-900/60 dark:text-slate-400 dark:border-slate-800"
    };
  }
  if (stock >= 1 && stock <= 4) {
    return {
      message: `Only ${stock} Left`,
      type: "critical",
      colorClass: "bg-rose-50 text-rose-600 border-rose-100 dark:bg-rose-950/20 dark:text-rose-400 dark:border-rose-900/50 animate-pulse font-bold"
    };
  }
  if (stock >= 5 && stock <= 9) {
    return {
      message: "Limited Stock",
      type: "limited",
      colorClass: "bg-amber-50 text-amber-600 border-amber-200 dark:bg-amber-950/20 dark:text-amber-400 dark:border-amber-900/50 font-semibold"
    };
  }
  if (stock >= 10 && stock <= 20) {
    return {
      message: "Low Stock",
      type: "low",
      colorClass: "bg-blue-50 text-blue-600 border-blue-200 dark:bg-blue-950/20 dark:text-blue-450 dark:border-blue-900/50 font-medium"
    };
  }
  
  return {
    message: "",
    type: "high",
    colorClass: ""
  };
}
