import { Product } from "../types";

export const INITIAL_PRODUCTS: Product[] = [
  {
    id: "cos-01",
    title: "Vivid Velvet Matte Liquid Lipstick Duo",
    category: "Cosmetics",
    description: "Experience hyper-pigmented, transfer-proof elegance that lasts all day. This deluxe lip duo features a hydration-locking hyaluronic core, delivering a rich matte finish with a feather-light feel. Enriched with vitamin E and jojoba oil to nourish while making a bold statement.",
    price: 3500,
    discountPrice: 2000, // Part of sale promotion
    rating: 4.8,
    reviewCount: 4,
    stockQuantity: 25,
    images: [
      "https://images.unsplash.com/photo-1586495777744-4413f21062fa?auto=format&fit=crop&q=80&w=600",
      "https://images.unsplash.com/photo-1625093742435-6fa192b6fb10?auto=format&fit=crop&q=80&w=600",
      "https://images.unsplash.com/photo-1512496015851-a90fb38ba796?auto=format&fit=crop&q=80&w=600"
    ],
    featured: true,
    trending: true,
    badge: "",
    inStock: true,
    isAgeRestricted: true,
    tags: ["premium", "matte", "organic", "longwear"],
    colorVariants: ["Rose Velvet|#E2136E", "Amethyst Glow|#8C3494", "Ruby Bloom|#F43F5E"],
    reviews: [
      { id: "rev-cos-1", username: "Nusrat Jahan", rating: 5, comment: "Absolutely stunning shades! It really has no smudge and lasts from morning to night. Highly recommended!", date: "2026-05-12" },
      { id: "rev-cos-2", username: "Sayeeda Karim", rating: 4, comment: "Very pigment rich and comfortable on lips. Will buy the nude variant next.", date: "2026-05-18" }
    ],
    createdAt: "2026-04-15", // Older (not a New Arrival)
    viewsCount: 180,
    wishlistCount: 45,
    cartAdditionsCount: 18,
    salesCount: 8,
    orderCount: 6,
    isSaleBadge: true
  },
  {
    id: "cos-02",
    title: "Silk Glow Perfecting Powder Shield",
    category: "Cosmetics",
    description: "An ultra-finely milled setting powder designed to blur imperfections and control excess shine without settling into fine lines. It utilizes photo-reflective light-shielding technology to elevate your skin texture to a smooth, filtered finish. Ideal for all skin types and tropical humidity.",
    price: 4200,
    discountPrice: 3700,
    rating: 4.5,
    reviewCount: 3,
    stockQuantity: 12,
    images: [
      "https://images.unsplash.com/photo-1596462502278-27bfdc403348?auto=format&fit=crop&q=80&w=600",
      "https://images.unsplash.com/photo-1522335789203-aabd1fc54bc9?auto=format&fit=crop&q=80&w=600",
      "https://images.unsplash.com/photo-1515688594390-b649af70d282?auto=format&fit=crop&q=80&w=600"
    ],
    featured: false,
    trending: true,
    badge: "",
    inStock: true,
    colorVariants: ["Silk Translucent|#FAF0E6", "Warm Peach|#FFDAB9", "Golden Honey|#DAA520"],
    reviews: [
      { id: "rev-cos-3", username: "Faria Mim", rating: 5, comment: "It works miracles in Dhaka's humid weather. Truly a luxury setting powder.", date: "2026-05-20" }
    ],
    createdAt: "2026-05-18", // 12 days old -> New Arrival (18 days remaining!)
    viewsCount: 110,
    wishlistCount: 22,
    cartAdditionsCount: 11,
    salesCount: 2,
    orderCount: 2,
    isSaleBadge: false
  },
  {
    id: "sh-01",
    title: "Air Run Ultra Responsive Performance Sneakers",
    category: "Shoes",
    description: "Engineered with modern carbon-fiber propulsion plates and aerodynamic responsiveness for elite runners. The breathable knit upper conforms tightly to your foot, while the high-density nitrogen-infused foam midsole delivers extreme shock absorption and comfort on any terrain.",
    price: 12500,
    discountPrice: 9900,
    rating: 4.9,
    reviewCount: 5,
    stockQuantity: 4, // Trigger "Only 4 Left" stock indicator!
    images: [
      "https://images.unsplash.com/photo-1542291026-7eec264c27ff?auto=format&fit=crop&q=80&w=600",
      "https://images.unsplash.com/photo-1606107557195-0e29a4b5b4aa?auto=format&fit=crop&q=80&w=600",
      "https://images.unsplash.com/photo-1595950653106-6c9ebd614d3a?auto=format&fit=crop&q=80&w=600"
    ],
    featured: true,
    trending: false,
    badge: "",
    inStock: true,
    tags: ["sport", "carbon", "outdoor", "running"],
    reviews: [
      { id: "rev-sh-1", username: "Tanvir Ahmed", rating: 5, comment: "Unbelievable comfort and propulsion! Shaved 1 minute off my 5k run.", date: "2026-05-01" },
      { id: "rev-sh-2", username: "Imran Khan", rating: 5, comment: "Very premium build quality. Worth every single taka.", date: "2026-05-15" }
    ],
    createdAt: "2026-04-20", // Older
    viewsCount: 280,
    wishlistCount: 65,
    cartAdditionsCount: 30,
    salesCount: 35, // High sales -> Best Seller!
    orderCount: 24,
    isSaleBadge: true
  },
  {
    id: "sh-02",
    title: "Handcrafted Heritage Italian Calfskin Loafers",
    category: "Shoes",
    description: "Meticulously crafted from full-grain hand-dyed Italian calfskin, these timeless penny loafers feature Blake-stitched leather outsoles and ergonomic cork-bed cushioning. They develop a rich bespoke patina over time, pairing beautifully with smart tailoring and casual premium resort wear.",
    price: 15000,
    discountPrice: 12900,
    rating: 4.7,
    reviewCount: 2,
    stockQuantity: 15, // Stock 15 -> "Low Stock" indicator!
    images: [
      "https://images.unsplash.com/photo-1539185441755-769473a23570?auto=format&fit=crop&q=80&w=600",
      "https://images.unsplash.com/photo-1614252369475-531eba835eb1?auto=format&fit=crop&q=80&w=600",
      "https://images.unsplash.com/photo-1481868764831-72298134fb6c?auto=format&fit=crop&q=80&w=600"
    ],
    featured: false,
    trending: true,
    badge: "",
    inStock: true,
    reviews: [
      { id: "rev-sh-3", username: "Arif Alom", rating: 4, comment: "Very formal and sleek. Leather is incredibly soft and breaks in nicely.", date: "2026-04-28" }
    ],
    createdAt: "2026-05-25", // 5 days old -> New Arrival (25 days remaining!)
    viewsCount: 95,
    wishlistCount: 29,
    cartAdditionsCount: 14,
    salesCount: 3,
    orderCount: 2,
    isSaleBadge: false
  },
  {
    id: "el-01",
    title: "SoundPro ANC Pro Studio Headset",
    category: "Electronics",
    description: "Step into pure cinematic acoustic bliss. Engineered with audiophile-grade 40mm beryllium drivers and state-of-the-art hybrid Active Noise Cancellation (ANC), these headphones deliver high-fidelity spatial audio. Crafted with genuine memory-foam lambskin earcups for 45 hours of elite comfort.",
    price: 19500,
    discountPrice: 16500,
    rating: 4.8,
    reviewCount: 3,
    stockQuantity: 7, // Stock 7 -> "Limited Stock" indicator!
    images: [
      "https://images.unsplash.com/photo-1505740420928-5e560c06d30e?auto=format&fit=crop&q=80&w=600",
      "https://images.unsplash.com/photo-1484704849700-f032a568e944?auto=format&fit=crop&q=80&w=600",
      "https://images.unsplash.com/photo-1546435770-a3e426bf472b?auto=format&fit=crop&q=80&w=600"
    ],
    featured: true,
    trending: true,
    badge: "",
    inStock: true,
    reviews: [
      { id: "rev-el-1", username: "Riyad Hasan", rating: 5, comment: "The noise cancellation is phenomenal, dead silence on flights. Bass response is perfectly balanced.", date: "2026-05-05" }
    ],
    createdAt: "2026-05-02", // 28 days old -> New Arrival (2 days remaining!)
    viewsCount: 240,
    wishlistCount: 55,
    cartAdditionsCount: 26,
    salesCount: 14, // Best Seller!
    orderCount: 11,
    isSaleBadge: true
  },
  {
    id: "el-02",
    title: "Chronos Classic Smartwatch Edition",
    category: "Electronics",
    description: "A luxury timepiece that bridges digital convenience with Swiss-inspired horology. Featuring a gorgeous, high-brightness curved AMOLED screen, aviation-grade titanium housing, and customizable complications. Track real-time heart rate, blood oxygen, sleep quality, and receive cellular alerts.",
    price: 8500,
    discountPrice: 6900,
    rating: 4.6,
    reviewCount: 4,
    stockQuantity: 20, // Stock 20 -> "Low Stock"
    images: [
      "https://images.unsplash.com/photo-1523275335684-37898b6baf30?auto=format&fit=crop&q=80&w=600",
      "https://images.unsplash.com/photo-1508685096489-7aacd43bd3b1?auto=format&fit=crop&q=80&w=600",
      "https://images.unsplash.com/photo-1517502884422-41eaaced0168?auto=format&fit=crop&q=80&w=600"
    ],
    featured: false,
    trending: false,
    badge: "",
    inStock: true,
    reviews: [
      { id: "rev-el-3", username: "Samiur Ahmed", rating: 5, comment: "Love the custom classic watch faces and the AMOLED screen is super sharp under direct sunlight.", date: "2026-05-10" }
    ],
    createdAt: "2026-05-10", // 20 days old -> New Arrival (10 days remaining!)
    viewsCount: 88,
    wishlistCount: 19,
    cartAdditionsCount: 8,
    salesCount: 1,
    orderCount: 1,
    isSaleBadge: false
  },
  {
    id: "bt-01",
    title: "Absolute Rose Glow Botanical Elixir Face Oil",
    category: "Beauty Products",
    description: "An ethereal organic infusion of pure Damascus Rose petals, cold-pressed Chilean organic rosehip seed oil, and plant-derived squalane. It provides an immediate luminous dewiness while intensely restoring moisture and reducing redness. Designed for ultimate skin rejuvenation.",
    price: 4800,
    discountPrice: 3900,
    rating: 4.9,
    reviewCount: 6,
    stockQuantity: 18, // Stock 18 -> "Low Stock"
    images: [
      "https://images.unsplash.com/photo-1608248597279-f99d160bfcbc?auto=format&fit=crop&q=80&w=600",
      "https://images.unsplash.com/photo-1620916566398-39f1143ab7be?auto=format&fit=crop&q=80&w=600",
      "https://images.unsplash.com/photo-1617897903246-719242758050?auto=format&fit=crop&q=80&w=600"
    ],
    featured: true,
    trending: true,
    badge: "",
    inStock: true,
    reviews: [
      { id: "rev-bt-1", username: "Tasnim Chowdhury", rating: 5, comment: "This is pure liquid gold! My dry spots disappeared within 3 days. Scent is heavenly too.", date: "2026-05-14" },
      { id: "rev-bt-2", username: "Anika Tabassum", rating: 5, comment: "Smells so therapeutic. Gives the most radiant morning glow. Will repurchase!", date: "2026-05-19" }
    ],
    createdAt: "2026-05-20", // 10 days old -> New Arrival (20 days remaining!)
    viewsCount: 195,
    wishlistCount: 44,
    cartAdditionsCount: 22,
    salesCount: 18, // High sales -> Best Seller!
    orderCount: 12,
    isSaleBadge: true
  },
  {
    id: "bt-02",
    title: "Youth Rebirth Collagen Retinol Shield Cream",
    category: "Beauty Products",
    description: "A highly concentrated cellular renewal moisturizer blending medical-grade microencapsulated retinol with rich oceanic collagen peptides. Instantly works to plump dehydrated skin, refine cellular texture, and reduce hyperpigmentation, with absolute minimal irritation for sensitive skin.",
    price: 6200,
    discountPrice: 5200,
    rating: 4.7,
    reviewCount: 2,
    stockQuantity: 0, // Stock 0 -> "Out of Stock"
    images: [
      "https://images.unsplash.com/photo-1556228720-195a672e8a03?auto=format&fit=crop&q=80&w=600",
      "https://images.unsplash.com/photo-1570172619644-dfd03ed5d881?auto=format&fit=crop&q=80&w=600",
      "https://images.unsplash.com/photo-1526947425960-945c6e72858f?auto=format&fit=crop&q=80&w=600"
    ],
    featured: false,
    trending: false,
    badge: "",
    inStock: false,
    reviews: [
      { id: "rev-bt-3", username: "Ruponti Rahman", rating: 4, comment: "Very rich texture, ideal night cream. Keeps skin super plump and smooth.", date: "2026-05-11" }
    ],
    createdAt: "2026-04-01", // Older
    viewsCount: 42,
    wishlistCount: 8,
    cartAdditionsCount: 3,
    salesCount: 0,
    orderCount: 0,
    isSaleBadge: false
  },
  {
    id: "var-01",
    title: "Stellar Amber & Gold Leaf Luxury Scented Candle Set",
    category: "Various Essentials",
    description: "An incredibly therapeutic wellness set featuring hand-poured soy wax infused with premium Damascus Amber, sandalwood, and organic essential oils. Decorated with delicate edible gold leafing and dynamic thermal heat absorption properties to keep the release steady and pristine for 75 hours.",
    price: 5500,
    discountPrice: 3500,
    rating: 4.9,
    reviewCount: 3,
    stockQuantity: 18,
    images: [
      "https://images.unsplash.com/photo-1544816155-12df9643f363?auto=format&fit=crop&q=80&w=600",
      "https://images.unsplash.com/photo-1603006905003-be475563bc59?auto=format&fit=crop&q=80&w=600"
    ],
    featured: true,
    trending: true,
    badge: "Sale",
    inStock: true,
    colorVariants: ["Gold Amber|#DAA520", "Midnight Velvet|#1F2937"],
    reviews: [
      { id: "rev-v-1", username: "Tahsin Karim", rating: 5, comment: "This candle smells absolutely divine and luxuriously relaxes the whole living room. Packaging feels standard set of Paris boutique!", date: "2026-05-22" }
    ],
    createdAt: "2026-05-28", // Brand new arrival!
    viewsCount: 120,
    wishlistCount: 35,
    cartAdditionsCount: 15,
    salesCount: 6,
    orderCount: 4,
    isSaleBadge: true
  }
];
