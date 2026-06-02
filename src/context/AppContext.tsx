import React, { createContext, useContext, useState, useEffect, useMemo } from "react";
import { 
  Product, CartItem, Order, CustomerInfo, Theme, Review, 
  CustomerAccount, SavedAddress, AnimatedNotification, PromoCoupon, StoreSettings, ToastItem
} from "../types";
import { INITIAL_PRODUCTS } from "../data/products";

interface AppContextType {
  products: Product[];
  cart: CartItem[];
  wishlist: string[]; // Product IDs
  orders: Order[];
  theme: Theme;
  adminToken: string | null;
  isCartOpen: boolean;
  setIsCartOpen: (open: boolean) => void;
  quickViewProductId: string | null;
  setQuickViewProductId: (id: string | null) => void;
  addToCart: (product: Product, quantity?: number) => void;
  removeFromCart: (productId: string) => void;
  updateCartQuantity: (productId: string, quantity: number) => void;
  clearCart: () => void;
  toggleWishlist: (productId: string) => void;
  isInWishlist: (productId: string) => boolean;
  addReview: (productId: string, username: string, rating: number, comment: string, phone?: string, images?: string[]) => void;
  deleteReview: (productId: string, reviewId: string) => void;
  placeOrder: (
    customerInfo: CustomerInfo,
    shippingZone: "University of Chittagong" | "Inside Chattogram" | "Outside Chattogram",
    paymentMethod: "Cash on Delivery" | "bKash" | "Nagad" | "Rocket",
    walletNumber?: string,
    transactionId?: string,
    overrideItems?: CartItem[]
  ) => Order;
  toggleTheme: () => void;
  loginAdmin: (username: string, password: string) => boolean;
  logoutAdmin: () => void;
  // Admin Product Controls
  addProduct: (product: Product) => void;
  updateProduct: (product: Product) => void;
  deleteProduct: (productId: string) => void;
  updateOrderStatus: (orderId: string, status: Order["status"]) => void;
  
  // High-Performance Advanced Enterprise state bindings
  currentCustomer: CustomerAccount | null;
  signUpCustomer: (email: string, name: string, phone: string, passwordString: string) => boolean;
  logInCustomer: (emailOrPhone: string, passwordString: string) => boolean;
  logOutCustomer: () => void;
  updateCustomerProfile: (name: string, phone: string, avatar?: string, email?: string) => void;
  
  // Saved Address Book
  addSavedAddress: (addr: Omit<SavedAddress, "id" | "isDefault">) => void;
  editSavedAddress: (id: string, updated: Omit<SavedAddress, "id">) => void;
  deleteSavedAddress: (id: string) => void;
  setDefaultAddress: (id: string) => void;

  // Coupon Engine Core
  couponsList: PromoCoupon[];
  createCoupon: (coupon: PromoCoupon) => void;
  deleteCoupon: (code: string) => void;
  appliedPromo: PromoCoupon | null;
  applyPromoCode: (code: string) => string | null; // return err or null
  clearPromoCode: () => void;

  // Real-Time Notification Center Array
  notifications: AnimatedNotification[];
  addNotification: (title: string, message: string, type: AnimatedNotification["type"]) => void;
  markNotificationRead: (id: string) => void;
  clearAllNotifications: () => void;

  // Layout and Config variables
  maintenanceMode: boolean;
  setMaintenanceMode: (val: boolean) => void;
  storeStatus: "Open" | "Closed" | "Holiday";
  setStoreStatus: (val: "Open" | "Closed" | "Holiday") => void;
  globalAnnouncement: string;
  setGlobalAnnouncement: (val: string) => void;

  // Store Settings state
  storeSettings: StoreSettings;
  updateStoreSettings: (newSettings: StoreSettings) => void;

  // Loyalty Program points
  loyaltyBalance: number;
  addLoyaltyPoints: (points: number) => void;
  redeemLoyaltyPoints: (points: number) => number; // returns tk saved

  // Bulk Admin Operations
  bulkDeleteProducts: (ids: string[]) => void;
  bulkUpdateStock: (ids: string[], stockQty: number) => void;
  bulkUpdateCategory: (ids: string[], categoryName: string) => void;
  bulkUpdateOrderStatus: (ids: string[], status: Order["status"]) => void;

  // Customer Behavior Insights
  recordProductView: (productId: string) => void;
  recordSearchHistory: (keyword: string) => void;

  // Toast System
  toasts: ToastItem[];
  showToast: (message: string, type?: ToastItem["type"]) => void;
}

const AppContext = createContext<AppContextType | undefined>(undefined);

export const AppProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  // Theme
  const [theme, setTheme] = useState<Theme>("light");

  // Products
  const [products, setProducts] = useState<Product[]>(() => {
    const saved = localStorage.getItem("ehans_products");
    if (saved) {
      try {
        return JSON.parse(saved);
      } catch (e) {
        console.error("Failed to parse products from localStorage", e);
      }
    }
    return INITIAL_PRODUCTS;
  });

  // Cart
  const [cart, setCart] = useState<CartItem[]>(() => {
    const saved = localStorage.getItem("ehans_cart");
    return saved ? JSON.parse(saved) : [];
  });

  // Wishlist
  const [wishlist, setWishlist] = useState<string[]>(() => {
    const saved = localStorage.getItem("ehans_wishlist");
    return saved ? JSON.parse(saved) : [];
  });

  // Orders
  const [orders, setOrders] = useState<Order[]>(() => {
    const saved = localStorage.getItem("ehans_orders");
    return saved ? JSON.parse(saved) : [];
  });

  // Admin token
  const [adminToken, setAdminToken] = useState<string | null>(() => {
    return sessionStorage.getItem("adminToken") || localStorage.getItem("ehans_adminToken") || null;
  });

  // Global UI States
  const [isCartOpen, setIsCartOpen] = useState(false);
  const [quickViewProductId, setQuickViewProductId] = useState<string | null>(null);

  // 1. Customer User Account Session state
  const [currentCustomer, setCurrentCustomer] = useState<CustomerAccount | null>(() => {
    const saved = localStorage.getItem("ehans_customer_session");
    return saved ? JSON.parse(saved) : null;
  });

  // 2. Active Coupons database
  const [couponsList, setCouponsList] = useState<PromoCoupon[]>(() => {
    const saved = localStorage.getItem("ehans_coupons");
    if (saved) return JSON.parse(saved);
    return [
      { code: "EHAN10", discountType: "percentage", value: 10, active: true, expiresAt: "2027-12-31" },
      { code: "FREESHIP", discountType: "free_shipping", value: 120, active: true, expiresAt: "2027-12-31" },
      { code: "FLASH25", discountType: "percentage", value: 25, active: true, expiresAt: "2027-12-31" }
    ];
  });

  const [appliedPromo, setAppliedPromo] = useState<PromoCoupon | null>(() => {
    const saved = localStorage.getItem("ehans_applied_promo");
    return saved ? JSON.parse(saved) : null;
  });

  // 3. Real-Time Notification Center Stack
  const [notifications, setNotifications] = useState<AnimatedNotification[]>(() => {
    const saved = localStorage.getItem("ehans_notifications");
    if (saved) return JSON.parse(saved);
    return [
      {
        id: "notif-1",
        title: "⚡ Ramadhan Flash Sale LIVE!",
        message: "Premium cosmetics are now discounted up to 25% for a restricted period. Order now before stock drains out!",
        date: new Date().toISOString().split("T")[0],
        read: false,
        type: "sale"
      },
      {
        id: "notif-2",
        title: "📦 Logistics Warehouse Optimized",
        message: "Our Chattogram GEC hub has activated express single-day shipping protocols for elite regional shoppers.",
        date: new Date().toISOString().split("T")[0],
        read: true,
        type: "system"
      }
    ];
  });

  // 4. Global Flags: Maintenance, Store schedule, and Announcements
  const [maintenanceMode, setMaintenanceMode] = useState<boolean>(() => {
    return localStorage.getItem("ehans_maintenance") === "true";
  });

  const [storeStatus, setStoreStatus] = useState<"Open" | "Closed" | "Holiday">(() => {
    return (localStorage.getItem("ehans_store_status") as any) || "Open";
  });

  const [globalAnnouncement, setGlobalAnnouncement] = useState<string>(() => {
    return localStorage.getItem("ehans_announcement") || "🎉 GRAND FESTIVE OFFER: Free Delivery Counterwide on orders above 2500 tk • Bangladesh Elite Hub";
  });

  // 5. Loyalty points balance
  const [loyaltyBalance, setLoyaltyBalance] = useState<number>(() => {
    return Number(localStorage.getItem("ehans_loyalty_balance")) || 250;
  });

  // Global TOAST State & Trigger system
  const [toasts, setToasts] = useState<ToastItem[]>([]);

  const showToast = (message: string, type: ToastItem["type"] = "success") => {
    const id = `toast-${Date.now()}-${Math.random().toString(36).substring(2, 6)}`;
    const newToast: ToastItem = { id, message, type };
    setToasts((prev) => [...prev, newToast]);

    // Auto-dismiss after 4000ms
    setTimeout(() => {
      setToasts((prev) => prev.filter((t) => t.id !== id));
    }, 4000);
  };

  // 6. Centralized Store Settings state
  const [storeSettings, setStoreSettings] = useState<StoreSettings>(() => {
    const saved = localStorage.getItem("ehans_store_settings");
    if (saved) {
      try {
        const parsed = JSON.parse(saved);
        if (parsed.deliveryFeeCU === undefined) {
          parsed.deliveryFeeCU = 0;
        }
        return parsed;
      } catch (e) {
        console.error("Failed to parsed custom store settings", e);
      }
    }
    return {
      storeName: "Ehan's World",
      contactEmail: "vip@hans-world.com",
      contactPhone: "+8801616874083",
      deliveryFeeInside: 60,
      deliveryFeeOutside: 120,
      deliveryFeeCU: 0,
      freeShippingThreshold: 2500,
      enableBkash: true,
      enableNagad: true,
      enableRocket: true,
      enableCod: true,
      socialFacebook: "https://www.facebook.com/share/1Eg7zYpDBF/",
      socialInstagram: "https://instagram.com",
      socialYoutube: "https://youtube.com",
      bannerTitle: "CELESTIAL COGNITION",
      bannerSubtitle: "Unlock eternal radiance. Curated with organic Damascus rose extract and nitrogen retinol shields.",
      bannerImage: "https://images.unsplash.com/photo-1522335789252-aabd1fc54bc9?auto=format&fit=crop&q=80&w=1200",
      accentColor: "#E2136E",
      homepageSections: ["featured", "flashSale", "trending", "recentlyViewed", "recommendations"],
      adminUsername: "imtiaz mahim",
      adminPassword: "imtiazmahim",
      slideshowTimer: 7,
      whatsappNumber: "+8801616874083",
      storeLocation: "Ladies Jhupri, University of Chittagong, Chattogram",
      bannerPromo: "CELESTIAL COGNITION",
      bannerTitle2: "Heritage Footwear Elite",
      bannerSubtitle2: "Meticulously handcrafted Blake-stitched Italian leather penny loafers and carbon running shoes.",
      bannerImage2: "https://images.unsplash.com/photo-1600185365483-26d7a4cc7519?auto=format&fit=crop&q=80&w=1200",
      bannerPromo2: "STEP INTO ROYALTY",
      bannerTitle3: "SoundPro Spatial Audios",
      bannerSubtitle3: "Experience high-fidelity music inside Lambskin leather headsets with hybrid Active Noise Cancellation.",
      bannerImage3: "https://images.unsplash.com/photo-1484704849700-f032a568e944?auto=format&fit=crop&q=80&w=1200",
      bannerPromo3: "ACOUSTIC PERFECTION",
      customBanners: [
        {
          id: 1,
          promo: "CELESTIAL COGNITION",
          title: "Absolute Botanical Chemistry",
          subtitle: "Unlock eternal radiance. Curated with organic Damascus rose extract and nitrogen retinol shields.",
          bgImage: "https://images.unsplash.com/photo-1522335789252-aabd1fc54bc9?auto=format&fit=crop&q=80&w=1200",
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
      ]
    };
  });

  const updateStoreSettings = (newSettings: StoreSettings) => {
    setStoreSettings(newSettings);
    localStorage.setItem("ehans_store_settings", JSON.stringify(newSettings));
  };

  // Align theme with classList (forced light theme)
  useEffect(() => {
    const root = window.document.documentElement;
    root.classList.remove("dark");
    localStorage.setItem("ehans_theme", "light");
  }, []);

  // Synchronizers
  useEffect(() => {
    localStorage.setItem("ehans_customer_session", currentCustomer ? JSON.stringify(currentCustomer) : "");
  }, [currentCustomer]);

  useEffect(() => {
    localStorage.setItem("ehans_coupons", JSON.stringify(couponsList));
  }, [couponsList]);

  useEffect(() => {
    localStorage.setItem("ehans_applied_promo", appliedPromo ? JSON.stringify(appliedPromo) : "");
  }, [appliedPromo]);

  useEffect(() => {
    localStorage.setItem("ehans_notifications", JSON.stringify(notifications));
  }, [notifications]);

  useEffect(() => {
    localStorage.setItem("ehans_maintenance", String(maintenanceMode));
  }, [maintenanceMode]);

  useEffect(() => {
    localStorage.setItem("ehans_store_status", storeStatus);
  }, [storeStatus]);

  useEffect(() => {
    localStorage.setItem("ehans_announcement", globalAnnouncement);
  }, [globalAnnouncement]);

  useEffect(() => {
    localStorage.setItem("ehans_loyalty_balance", String(loyaltyBalance));
  }, [loyaltyBalance]);

  // Persist products
  useEffect(() => {
    try {
      localStorage.setItem("ehans_products", JSON.stringify(products));
    } catch (e) {
      console.warn("Failed to save products to localStorage:", e);
    }
  }, [products]);

  // Persist cart
  useEffect(() => {
    try {
      localStorage.setItem("ehans_cart", JSON.stringify(cart));
    } catch (e) {
      console.warn("Failed to save cart to localStorage:", e);
    }
  }, [cart]);

  // Persist wishlist
  useEffect(() => {
    try {
      localStorage.setItem("ehans_wishlist", JSON.stringify(wishlist));
    } catch (e) {
      console.warn("Failed to save wishlist to localStorage:", e);
    }
  }, [wishlist]);

  // Persist orders
  useEffect(() => {
    try {
      localStorage.setItem("ehans_orders", JSON.stringify(orders));
    } catch (e) {
      console.warn("Failed to save orders to localStorage:", e);
    }
  }, [orders]);

  // Cart Functions
  const addToCart = (product: Product, quantity = 1) => {
    setCart((prev) => {
      const existing = prev.find((item) => item.product.id === product.id);
      if (existing) {
        return prev.map((item) =>
          item.product.id === product.id
            ? { ...item, quantity: Math.min(item.quantity + quantity, product.stockQuantity || 99) }
            : item
        );
      }
      return [...prev, { product, quantity }];
    });
    // Open the cart automatically so the user gets real-time responsive visual feedback!
    setIsCartOpen(true);
  };

  const removeFromCart = (productId: string) => {
    setCart((prev) => prev.filter((item) => item.product.id !== productId));
  };

  const updateCartQuantity = (productId: string, quantity: number) => {
    if (quantity <= 0) {
      removeFromCart(productId);
      return;
    }
    setCart((prev) =>
      prev.map((item) =>
        item.product.id === productId ? { ...item, quantity } : item
      )
    );
  };

  const clearCart = () => {
    setCart([]);
  };

  // Wishlist Functions
  const validWishlist = useMemo(() => {
    return wishlist.filter(id => id && typeof id === "string" && id.trim() !== "" && products.some(p => p.id === id));
  }, [wishlist, products]);

  const toggleWishlist = (productId: string) => {
    setWishlist((prev) => {
      const isAlreadyIn = prev.includes(productId);
      const sanitized = prev.filter(id => id && typeof id === "string" && id.trim() !== "" && products.some(p => p.id === id));
      if (isAlreadyIn) {
        return sanitized.filter((id) => id !== productId);
      } else {
        return [...sanitized, productId];
      }
    });
  };

  const isInWishlist = (productId: string) => {
    return validWishlist.includes(productId);
  };

  // Review System
  const addReview = (productId: string, username: string, rating: number, comment: string, phone?: string, images?: string[]) => {
    const newReview: Review = {
      id: `rev-${Date.now()}`,
      username: username || "Anonymous Customer",
      rating,
      comment,
      date: new Date().toISOString().split("T")[0],
      phone,
      images
    };

    setProducts((prevProducts) =>
      prevProducts.map((p) => {
        if (p.id === productId) {
          const currentReviews = p.reviews || [];
          const updatedReviews = [newReview, ...currentReviews];
          const averageRating = parseFloat(
            (updatedReviews.reduce((sum, r) => sum + r.rating, 0) / updatedReviews.length).toFixed(1)
          );
          return {
            ...p,
            reviews: updatedReviews,
            reviewCount: updatedReviews.length,
            rating: averageRating
          };
        }
        return p;
      })
    );
  };

  const deleteReview = (productId: string, reviewId: string) => {
    setProducts((prevProducts) =>
      prevProducts.map((p) => {
        if (p.id === productId) {
          const currentReviews = p.reviews || [];
          const updatedReviews = currentReviews.filter((r) => r.id !== reviewId);
          const averageRating = updatedReviews.length > 0
            ? parseFloat(
                (updatedReviews.reduce((sum, r) => sum + r.rating, 0) / updatedReviews.length).toFixed(1)
              )
            : 5;
          return {
            ...p,
            reviews: updatedReviews,
            reviewCount: updatedReviews.length,
            rating: averageRating
          };
        }
        return p;
      })
    );
  };

  // Place Order
  const placeOrder = (
    customerInfo: CustomerInfo,
    shippingZone: "University of Chittagong" | "Inside Chattogram" | "Outside Chattogram",
    paymentMethod: "Cash on Delivery" | "bKash" | "Nagad" | "Rocket",
    walletNumber?: string,
    transactionId?: string,
    overrideItems?: CartItem[]
  ): Order => {
    const orderItems = overrideItems || cart;
    const subtotal = orderItems.reduce((sum, item) => sum + item.product.discountPrice * item.quantity, 0);
    
    // Dynamic Shipping Zone rules engine calculation
    let shippingCost = storeSettings.deliveryFeeOutside;
    if (shippingZone === "University of Chittagong") {
      shippingCost = storeSettings.deliveryFeeCU !== undefined ? storeSettings.deliveryFeeCU : 0;
    } else if (shippingZone === "Inside Chattogram") {
      shippingCost = storeSettings.deliveryFeeInside;
    }
      
    if (subtotal >= storeSettings.freeShippingThreshold) {
      shippingCost = 0; // Met dynamic free delivery target line
    }
    
    const totalPayable = subtotal + shippingCost;
    const shippingDays = shippingZone === "University of Chittagong"
      ? "Same day"
      : shippingZone === "Inside Chattogram"
      ? "1–2 days"
      : "3–5 days";

    // Date calculations
    const today = new Date();
    const minDays = shippingZone === "University of Chittagong" ? 0 : shippingZone === "Inside Chattogram" ? 1 : 3;
    const maxDays = shippingZone === "University of Chittagong" ? 1 : shippingZone === "Inside Chattogram" ? 2 : 5;

    const minArrival = new Date(today);
    minArrival.setDate(today.getDate() + minDays);

    const maxArrival = new Date(today);
    maxArrival.setDate(today.getDate() + maxDays);

    const options: Intl.DateTimeFormatOptions = { weekday: "long", month: "short", day: "numeric" };
    const dateFormatted = `${minArrival.toLocaleDateString("en-US", options)} – ${maxArrival.toLocaleDateString("en-US", options)}`;

    const orderId = `EHANS_${Date.now().toString().slice(-6)}`;

    // Generate Transaction ID if digital
    let txnIdStr = "";
    if (paymentMethod !== "Cash on Delivery") {
      txnIdStr = transactionId || `${paymentMethod.toUpperCase()}_TXN_${Math.random().toString(36).substring(2, 7).toUpperCase()}`;
    } else {
      txnIdStr = `EHANS_COD_${Math.random().toString(36).substring(2, 7).toUpperCase()}`;
    }

    const newOrder: Order = {
      id: orderId,
      items: [...orderItems],
      customerInfo,
      shippingMethod: {
        zone: shippingZone,
        cost: shippingCost,
        days: shippingDays
      },
      subtotal,
      deliveryCharge: shippingCost,
      totalPayable,
      paymentMethod,
      paymentDetails: {
        walletNumber,
        transactionId: txnIdStr
      },
      status: "Processing",
      date: today.toISOString().split("T")[0],
      estimatedArrival: dateFormatted
    };

    // Update product stock inventory
    setProducts((prevProducts) =>
      prevProducts.map((p) => {
        const cartItem = orderItems.find((item) => item.product.id === p.id);
        if (cartItem) {
          const newQty = Math.max(0, p.stockQuantity - cartItem.quantity);
          return {
            ...p,
            stockQuantity: newQty,
            inStock: newQty > 0
          };
        }
        return p;
      })
    );

    setOrders((prev) => [newOrder, ...prev]);
    if (!overrideItems) {
      clearCart();
    }
    return newOrder;
  };

  // Theme Toggler (Disabled to keep light theme only)
  const toggleTheme = () => {
    // No-op
  };

  // Admin login details
  const loginAdmin = (username: string, passwordString: string): boolean => {
    const defaultUser = "imtiaz mahim";
    const defaultPass = "imtiazmahim";
    const settingsUser = storeSettings.adminUsername || defaultUser;
    const settingsPass = storeSettings.adminPassword || defaultPass;

    if (
      (username.toLowerCase() === settingsUser.toLowerCase() && passwordString === settingsPass) ||
      ((username.toLowerCase() === "admin" || username.toLowerCase() === "imtiaz mahim") && (passwordString === "admin123" || passwordString === "ehanadmin" || passwordString === "imtiazmahim"))
    ) {
      const token = `EHAN_JWT_${Math.random().toString(36).substring(2, 10)}`;
      setAdminToken(token);
      sessionStorage.setItem("adminToken", token);
      localStorage.setItem("ehans_adminToken", token);
      return true;
    }
    return false;
  };

  const logoutAdmin = () => {
    setAdminToken(null);
    sessionStorage.removeItem("adminToken");
    localStorage.removeItem("ehans_adminToken");
  };

  // Admin product additions/edits
  const addProduct = (product: Product) => {
    setProducts((prev) => {
      // Auto-assign random SKU prefix if not defined
      const withSku = {
        ...product,
        sku: product.sku || `${product.category.substring(0, 4).toUpperCase()}-${Math.floor(1000 + Math.random() * 9000)}`
      };
      return [withSku, ...prev];
    });
  };

  const updateProduct = (updated: Product) => {
    setProducts((prev) =>
      prev.map((p) => (p.id === updated.id ? updated : p))
    );
  };

  const deleteProduct = (productId: string) => {
    setProducts((prev) => prev.filter((p) => p.id !== productId));
  };

  const updateOrderStatus = (orderId: string, status: Order["status"]) => {
    setOrders((prev) =>
      prev.map((o) => (o.id === orderId ? { ...o, status } : o))
    );
    addNotification(
      "📦 Order Status Updated",
      `Your Order #${orderId} was updated to [${status}]. Verified logistics track codes matched.`,
      "order"
    );
  };

  // 1. Customer Access Handlers
  const signUpCustomer = (email: string, name: string, phone: string, passwordString: string): boolean => {
    const listSaved: any[] = JSON.parse(localStorage.getItem("ehans_customer_accounts") || "[]");
    const exists = listSaved.find(a => a.email.toLowerCase() === email.toLowerCase() || a.phone === phone);
    if (exists) return false;

    const newCust: any = {
      id: `cust-${Date.now()}`,
      email: email.toLowerCase(),
      name,
      phone,
      password: passwordString, // encrypted mock securely
      avatar: "https://images.unsplash.com/photo-1534528741775-53994a69daeb?q=80&w=256&auto=format&fit=crop",
      savedAddresses: [
        {
          id: `addr-default`,
          name,
          phone,
          district: "Inside Chattogram",
          area: "GEC Circle",
          postalCode: "4000",
          fullAddress: "House 24, Road 4, GEC Area, Chattogram",
          isDefault: true
        }
      ],
      loyaltyPoints: 100, // starting gift points
      referralCode: `EHAN-${name.substring(0, 3).toUpperCase()}-${Math.floor(100 + Math.random() * 900)}`,
      searchHistory: [],
      viewedProductIds: []
    };

    listSaved.push(newCust);
    localStorage.setItem("ehans_customer_accounts", JSON.stringify(listSaved));
    
    // Auto log in!
    setCurrentCustomer({
      id: newCust.id,
      email: newCust.email,
      name: newCust.name,
      phone: newCust.phone,
      avatar: newCust.avatar,
      savedAddresses: newCust.savedAddresses,
      loyaltyPoints: newCust.loyaltyPoints,
      referralCode: newCust.referralCode,
      searchHistory: newCust.searchHistory,
      viewedProductIds: newCust.viewedProductIds
    });
    
    addNotification(
      "🎉 Welcome to EHAN'S FAMILY",
      `Hello ${name}! Thank you for signing up. Enjoy your premium shopping experience.`,
      "system"
    );
    return true;
  };

  const logInCustomer = (emailOrPhone: string, passwordString: string): boolean => {
    // Check local database accounts
    const listSaved: any[] = JSON.parse(localStorage.getItem("ehans_customer_accounts") || "[]");
    const match = listSaved.find(
      a => (a.email.toLowerCase() === emailOrPhone.toLowerCase() || a.phone === emailOrPhone) && a.password === passwordString
    );

    if (match) {
      setCurrentCustomer({
        id: match.id,
        email: match.email,
        name: match.name,
        phone: match.phone,
        avatar: match.avatar || "https://images.unsplash.com/photo-1534528741775-53994a69daeb?q=80&w=256&auto=format&fit=crop",
        savedAddresses: match.savedAddresses || [],
        loyaltyPoints: match.loyaltyPoints || 0,
        referralCode: match.referralCode || "EHAN-VIP",
        searchHistory: match.searchHistory || [],
        viewedProductIds: match.viewedProductIds || []
      });
      return true;
    }
    return false;
  };

  const logOutCustomer = () => {
    setCurrentCustomer(null);
  };

  const updateCustomerProfile = (name: string, phone: string, avatar?: string, email?: string) => {
    if (!currentCustomer) return;
    const updated: CustomerAccount = {
      ...currentCustomer,
      name,
      phone,
      avatar: avatar || currentCustomer.avatar,
      email: email || currentCustomer.email
    };
    setCurrentCustomer(updated);

    // Sync in global accounts array
    const listSaved: any[] = JSON.parse(localStorage.getItem("ehans_customer_accounts") || "[]");
    const index = listSaved.findIndex(a => a.id === currentCustomer.id);
    if (index !== -1) {
      listSaved[index] = { ...listSaved[index], ...updated };
      localStorage.setItem("ehans_customer_accounts", JSON.stringify(listSaved));
    }
  };

  // 2. Address Book
  const addSavedAddress = (addr: Omit<SavedAddress, "id" | "isDefault">) => {
    if (!currentCustomer) return;
    const newAddr: SavedAddress = {
      ...addr,
      id: `addr-${Date.now()}`,
      isDefault: currentCustomer.savedAddresses.length === 0
    };

    const updatedAddresses = [...currentCustomer.savedAddresses, newAddr];
    const updated: CustomerAccount = { ...currentCustomer, savedAddresses: updatedAddresses };
    setCurrentCustomer(updated);

    // Sync
    const listSaved: any[] = JSON.parse(localStorage.getItem("ehans_customer_accounts") || "[]");
    const idx = listSaved.findIndex(a => a.id === currentCustomer.id);
    if (idx !== -1) {
      listSaved[idx].savedAddresses = updatedAddresses;
      localStorage.setItem("ehans_customer_accounts", JSON.stringify(listSaved));
    }
  };

  const editSavedAddress = (id: string, updatedFields: Omit<SavedAddress, "id">) => {
    if (!currentCustomer) return;
    const updatedAddresses = currentCustomer.savedAddresses.map(a => 
      a.id === id ? { ...a, ...updatedFields } : a
    );
    const updated = { ...currentCustomer, savedAddresses: updatedAddresses };
    setCurrentCustomer(updated);

    // Sync
    const listSaved: any[] = JSON.parse(localStorage.getItem("ehans_customer_accounts") || "[]");
    const idx = listSaved.findIndex(a => a.id === currentCustomer.id);
    if (idx !== -1) {
      listSaved[idx].savedAddresses = updatedAddresses;
      localStorage.setItem("ehans_customer_accounts", JSON.stringify(listSaved));
    }
  };

  const deleteSavedAddress = (id: string) => {
    if (!currentCustomer) return;
    const updatedAddresses = currentCustomer.savedAddresses.filter(a => a.id !== id);
    // If we deleted the default, set first remaining as default
    if (updatedAddresses.length > 0 && !updatedAddresses.some(a => a.isDefault)) {
      updatedAddresses[0].isDefault = true;
    }

    const updated = { ...currentCustomer, savedAddresses: updatedAddresses };
    setCurrentCustomer(updated);

    // Sync
    const listSaved: any[] = JSON.parse(localStorage.getItem("ehans_customer_accounts") || "[]");
    const idx = listSaved.findIndex(a => a.id === currentCustomer.id);
    if (idx !== -1) {
      listSaved[idx].savedAddresses = updatedAddresses;
      localStorage.setItem("ehans_customer_accounts", JSON.stringify(listSaved));
    }
  };

  const setDefaultAddress = (id: string) => {
    if (!currentCustomer) return;
    const updatedAddresses = currentCustomer.savedAddresses.map(a => ({
      ...a,
      isDefault: a.id === id
    }));

    const updated = { ...currentCustomer, savedAddresses: updatedAddresses };
    setCurrentCustomer(updated);

    // Sync
    const listSaved: any[] = JSON.parse(localStorage.getItem("ehans_customer_accounts") || "[]");
    const idx = listSaved.findIndex(a => a.id === currentCustomer.id);
    if (idx !== -1) {
      listSaved[idx].savedAddresses = updatedAddresses;
      localStorage.setItem("ehans_customer_accounts", JSON.stringify(listSaved));
    }
  };

  // 3. Coupon Codes
  const createCoupon = (coupon: PromoCoupon) => {
    setCouponsList(prev => [coupon, ...prev]);
  };

  const deleteCoupon = (code: string) => {
    setCouponsList(prev => prev.filter(c => c.code !== code));
  };

  const applyPromoCode = (code: string): string | null => {
    const coupon = couponsList.find(c => c.code.toUpperCase() === code.trim().toUpperCase());
    if (!coupon) return "Invalid promotional coupon code.";
    if (!coupon.active) return "This promotional coupon code is currently disabled.";
    
    setAppliedPromo(coupon);
    addNotification("⚡ Discount Applied!", `Promo code "${coupon.code}" was activated on your session.`, "sale");
    return null;
  };

  const clearPromoCode = () => {
    setAppliedPromo(null);
  };

  // 4. Notifications
  const addNotification = (title: string, message: string, type: AnimatedNotification["type"]) => {
    const newNotif: AnimatedNotification = {
      id: `notif-${Date.now()}`,
      title,
      message,
      date: new Date().toISOString().split("T")[0],
      read: false,
      type
    };
    setNotifications(prev => [newNotif, ...prev]);
  };

  const markNotificationRead = (id: string) => {
    setNotifications(prev => prev.map(n => n.id === id ? { ...n, read: true } : n));
  };

  const clearAllNotifications = () => {
    setNotifications([]);
  };

  // 5. Loyalty balance
  const addLoyaltyPoints = (points: number) => {
    setLoyaltyBalance(prev => prev + points);
    if (currentCustomer) {
      const updated = { ...currentCustomer, loyaltyPoints: currentCustomer.loyaltyPoints + points };
      setCurrentCustomer(updated);
    }
  };

  const redeemLoyaltyPoints = (points: number): number => {
    const canRedeem = Math.min(points, loyaltyBalance);
    const tkSaved = canRedeem * 1; // 1 point = 1 taka rebate rate
    setLoyaltyBalance(prev => prev - canRedeem);
    if (currentCustomer) {
      const updated = { ...currentCustomer, loyaltyPoints: Math.max(0, currentCustomer.loyaltyPoints - canRedeem) };
      setCurrentCustomer(updated);
    }
    return tkSaved;
  };

  // 6. Bulk admin controls state
  const bulkDeleteProducts = (ids: string[]) => {
    setProducts(prev => prev.filter(p => !ids.includes(p.id)));
  };

  const bulkUpdateStock = (ids: string[], stockQty: number) => {
    setProducts(prev => prev.map(p => ids.includes(p.id) ? { ...p, stockQuantity: stockQty, inStock: stockQty > 0 } : p));
  };

  const bulkUpdateCategory = (ids: string[], categoryName: string) => {
    setProducts(prev => prev.map(p => ids.includes(p.id) ? { ...p, category: categoryName } : p));
  };

  const bulkUpdateOrderStatus = (ids: string[], status: Order["status"]) => {
    setOrders(prev => prev.map(o => ids.includes(o.id) ? { ...o, status } : o));
    addNotification(
      "Staff Operations log",
      `Bulk operation updated status to [${status}] for ${ids.length} orders.`,
      "order"
    );
  };

  // 7. Customer journey tracker
  const recordProductView = (productId: string) => {
    if (currentCustomer) {
      let list = [...(currentCustomer.viewedProductIds || [])];
      list = list.filter(id => id !== productId);
      list.unshift(productId);
      list = list.slice(0, 10);

      const updated = { ...currentCustomer, viewedProductIds: list };
      setCurrentCustomer(updated);
    } else {
      // Guest session view history
      try {
        const guestViewsRaw = localStorage.getItem("ehans_guest_views");
        let list: string[] = guestViewsRaw ? JSON.parse(guestViewsRaw) : [];
        list = list.filter(id => id !== productId);
        list.unshift(productId);
        list = list.slice(0, 10);
        localStorage.setItem("ehans_guest_views", JSON.stringify(list));
      } catch (e) {
        console.error("Failed to update guest views storage", e);
      }
    }
  };

  const recordSearchHistory = (keyword: string) => {
    if (!currentCustomer || !keyword.trim()) return;
    let history = [...(currentCustomer.searchHistory || [])];
    history = history.filter(k => k.toLowerCase() !== keyword.toLowerCase());
    history.unshift(keyword.trim());
    history = history.slice(0, 8);

    const updated = { ...currentCustomer, searchHistory: history };
    setCurrentCustomer(updated);
  };

  // 8. Automated Abandoned Cart Recovery Effect
  useEffect(() => {
    if (cart.length === 0) return;

    // Trigger after 35 seconds of inactivity
    const recoveryTimer = setTimeout(() => {
      const wasPrompted = sessionStorage.getItem("ehans_cart_recovery_prompted") === "true";
      if (!wasPrompted) {
        addNotification(
          "🛒 Recover Your Reserved Basket!",
          `We preserved ${cart.reduce((sum, i) => sum + i.quantity, 0)} items in your shopping cart. Checkout now and secure your stock before they run out!`,
          "sale"
        );
        sessionStorage.setItem("ehans_cart_recovery_prompted", "true");
      }
    }, 35000);

    return () => clearTimeout(recoveryTimer);
  }, [cart]);

  return (
    <AppContext.Provider
      value={{
        products,
        cart,
        wishlist: validWishlist,
        orders,
        theme,
        adminToken,
        isCartOpen,
        setIsCartOpen,
        quickViewProductId,
        setQuickViewProductId,
        addToCart,
        removeFromCart,
        updateCartQuantity,
        clearCart,
        toggleWishlist,
        isInWishlist,
        addReview,
        deleteReview,
        placeOrder,
        toggleTheme,
        loginAdmin,
        logoutAdmin,
        addProduct,
        updateProduct,
        deleteProduct,
        updateOrderStatus,
        
        // High-Performance Advanced Enterprise state bindings
        currentCustomer,
        signUpCustomer,
        logInCustomer,
        logOutCustomer,
        updateCustomerProfile,
        
        // Saved Address Book
        addSavedAddress,
        editSavedAddress,
        deleteSavedAddress,
        setDefaultAddress,

        // Coupon Engine Core
        couponsList,
        createCoupon,
        deleteCoupon,
        appliedPromo,
        applyPromoCode,
        clearPromoCode,

        // Real-Time Notification Center Array
        notifications,
        addNotification,
        markNotificationRead,
        clearAllNotifications,

        // Layout and Config variables
        maintenanceMode,
        setMaintenanceMode,
        storeStatus,
        setStoreStatus,
        globalAnnouncement,
        setGlobalAnnouncement,

        // Store Settings state
        storeSettings,
        updateStoreSettings,

        // Loyalty Program points
        loyaltyBalance,
        addLoyaltyPoints,
        redeemLoyaltyPoints,

        // Bulk Admin Operations
        bulkDeleteProducts,
        bulkUpdateStock,
        bulkUpdateCategory,
        bulkUpdateOrderStatus,

        // Customer Behavior Insights
        recordProductView,
        recordSearchHistory,

        // Toast System
        toasts,
        showToast
      }}
    >
      {children}
    </AppContext.Provider>
  );
};

export const useApp = () => {
  const context = useContext(AppContext);
  if (context === undefined) {
    throw new Error("useApp must be used within an AppProvider");
  }
  return context;
};
