export interface Review {
  id: string;
  username: string;
  rating: number;
  comment: string;
  date: string;
  phone?: string;
  images?: string[];
}

export interface Product {
  id: string;
  title: string;
  category: string;
  description: string;
  price: number;
  discountPrice: number;
  rating: number;
  reviewCount: number;
  stockQuantity: number;
  images: string[];
  featured: boolean;
  trending: boolean;
  badge: "New" | "Hot" | "Sale" | "Limited" | "Best Seller" | "";
  inStock: boolean;
  reviews?: Review[];
  // Automated & Manual Badge properties
  createdAt?: string;
  viewsCount?: number;
  wishlistCount?: number;
  cartAdditionsCount?: number;
  salesCount?: number;
  orderCount?: number;
  isSaleBadge?: boolean;
  isTrendingBadge?: boolean;
  isBestSellerBadge?: boolean;
  deliveryDuration?: string; // e.g. "delivery within 1-2 days"
  descriptionOverview?: string;
  techSpecs?: string;
  shippingReturns?: string;
  // Extra fields for Advanced Enterprise details
  sku?: string;
  tags?: string[];
  subcategories?: string[];
  isPreorder?: boolean;
  isComingSoon?: boolean;
  isAgeRestricted?: boolean;
  flashSaleEnd?: string; // ISO string or timestamp
  colorVariants?: string[];
  sizeVariants?: string[];
}

export interface CartItem {
  product: Product;
  quantity: number;
}

export interface CustomerInfo {
  name: string;
  phone: string;
  district: string;
  area: string;
  address: string;
  notes: string;
}

export interface SavedAddress {
  id: string;
  name: string;
  phone: string;
  district: string;
  area: string;
  postalCode: string;
  fullAddress: string;
  isDefault: boolean;
}

export interface CustomerAccount {
  id: string;
  email: string;
  name: string;
  phone: string;
  avatar: string;
  savedAddresses: SavedAddress[];
  loyaltyPoints: number;
  referralCode: string;
  referredBy?: string;
  searchHistory: string[];
  viewedProductIds: string[];
  notificationPreferences?: {
    promotions: boolean;
    shippingUpdates: boolean;
    stockAlerts: boolean;
    orderNotifications: boolean;
  };
}

export interface AnimatedNotification {
  id: string;
  title: string;
  message: string;
  date: string;
  read: boolean;
  type: "order" | "payment" | "stock" | "sale" | "system";
}

export interface PromoCoupon {
  code: string;
  discountType: "percentage" | "fixed" | "free_shipping";
  value: number;
  active: boolean;
  expiresAt: string;
}

export interface Order {
  id: string;
  items: CartItem[];
  customerInfo: CustomerInfo;
  shippingMethod: {
    zone: "University of Chittagong" | "Inside Chattogram" | "Outside Chattogram";
    cost: number;
    days: string;
  };
  subtotal: number;
  deliveryCharge: number;
  totalPayable: number;
  paymentMethod: "Cash on Delivery" | "bKash" | "Nagad" | "Rocket";
  paymentDetails?: {
    walletNumber?: string;
    transactionId?: string;
  };
  status: "Processing" | "Shipped" | "Delivered" | "Cancelled";
  date: string;
  estimatedArrival: string;
  internalNotes?: string;
  couponApplied?: string;
  discountValue?: number;
}

export type Theme = "light" | "dark" | "system";

export interface StoreSettings {
  storeName: string;
  contactEmail: string;
  contactPhone: string;
  deliveryFeeInside: number;
  deliveryFeeOutside: number;
  deliveryFeeCU: number;
  freeShippingThreshold: number;
  enableBkash: boolean;
  enableNagad: boolean;
  enableRocket: boolean;
  enableCod: boolean;
  socialFacebook: string;
  socialInstagram: string;
  socialYoutube: string;
  bannerTitle: string;
  bannerSubtitle: string;
  bannerImage: string;
  accentColor: string;
  homepageSections?: string[];
  adminUsername?: string;
  adminPassword?: string;
  slideshowTimer?: number;
  whatsappNumber?: string;
  storeLocation?: string;
  bannerPromo?: string;
  bannerTitle2?: string;
  bannerSubtitle2?: string;
  bannerImage2?: string;
  bannerPromo2?: string;
  bannerTitle3?: string;
  bannerSubtitle3?: string;
  bannerImage3?: string;
  bannerPromo3?: string;
  customBanners?: any[];
}

export interface ToastItem {
  id: string;
  message: string;
  type: "success" | "warning" | "info" | "error";
  duration?: number;
}

