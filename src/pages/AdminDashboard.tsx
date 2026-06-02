import React, { useState } from "react";
import { useApp } from "../context/AppContext";
import { Product, Order } from "../types";
import { getNearestColorName } from "../utils/colorNamer";
import { 
  BarChart3, Plus, Edit, Trash2, PackageCheck, AlertCircle, ShoppingCart, 
  Layers, CheckSquare, DollarSign, X, ArrowUpRight, Ban, CheckCircle, Settings,
  Star
} from "lucide-react";
import { motion } from "motion/react";

const compressAndResizeImage = (file: File, maxWidth: number, maxHeight: number, callback: (base64Str: string) => void) => {
  const reader = new FileReader();
  reader.onload = (event) => {
    const img = new Image();
    img.onload = () => {
      let width = img.width;
      let height = img.height;
      
      if (width > maxWidth || height > maxHeight) {
        if (width > height) {
          height = Math.round((height * maxWidth) / width);
          width = maxWidth;
        } else {
          width = Math.round((width * maxHeight) / height);
          height = maxHeight;
        }
      }

      const canvas = document.createElement("canvas");
      canvas.width = width;
      canvas.height = height;
      const ctx = canvas.getContext("2d");
      if (ctx) {
        ctx.drawImage(img, 0, 0, width, height);
        const compressedBase64 = canvas.toDataURL("image/jpeg", 0.75);
        callback(compressedBase64);
      } else {
        callback(event.target?.result as string);
      }
    };
    img.onerror = () => {
      callback(event.target?.result as string);
    };
    img.src = event.target?.result as string;
  };
  reader.readAsDataURL(file);
};

export default function AdminDashboard() {
  const { 
    products, orders, addProduct, updateProduct, deleteProduct, updateOrderStatus, logoutAdmin,
    storeSettings, updateStoreSettings, maintenanceMode, setMaintenanceMode, storeStatus, setStoreStatus,
    globalAnnouncement, setGlobalAnnouncement, deleteReview, showToast
  } = useApp();

  // Tab: 'overview' | 'catalog' | 'orders' | 'settings'
  const [activeTab, setActiveTab ] = useState<'overview' | 'catalog' | 'orders' | 'settings'>('overview');

  // Local state mappings for Settings Editor
  const [setsStoreName, setSetsStoreName] = useState(storeSettings.storeName);
  const [setsEmail, setSetsEmail] = useState(storeSettings.contactEmail);
  const [setsPhone, setSetsPhone] = useState(storeSettings.contactPhone);
  const [setsFeeIn, setSetsFeeIn] = useState(storeSettings.deliveryFeeInside);
  const [setsFeeOut, setSetsFeeOut] = useState(storeSettings.deliveryFeeOutside);
  const [setsFeeCU, setSetsFeeCU] = useState(storeSettings.deliveryFeeCU !== undefined ? storeSettings.deliveryFeeCU : 0);
  const [setsThreshold, setSetsThreshold] = useState(storeSettings.freeShippingThreshold);
  const [setsBkash, setSetsBkash] = useState(storeSettings.enableBkash);
  const [setsNagad, setSetsNagad] = useState(storeSettings.enableNagad);
  const [setsRocket, setSetsRocket] = useState(storeSettings.enableRocket);
  const [setsCod, setSetsCod] = useState(storeSettings.enableCod);
  const [setsFacebook, setSetsFacebook] = useState(storeSettings.socialFacebook);
  const [setsInstagram, setSetsInstagram] = useState(storeSettings.socialInstagram);
  const [setsYoutube, setSetsYoutube] = useState(storeSettings.socialYoutube);
  const [setsBannerTitle, setSetsBannerTitle] = useState(storeSettings.bannerTitle);
  const [setsBannerSub, setSetsBannerSub] = useState(storeSettings.bannerSubtitle);
  const [setsBannerImg, setSetsBannerImg] = useState(storeSettings.bannerImage);
  const [setsAccentColor, setSetsAccentColor] = useState(storeSettings.accentColor);

  // Secure customized owner settings state configurations
  const [setsAdminUsername, setSetsAdminUsername] = useState(storeSettings.adminUsername || "imtiaz mahim");
  const [setsAdminPassword, setSetsAdminPassword] = useState(storeSettings.adminPassword || "imtiazmahim");
  const [setsSlideshowTimer, setSetsSlideshowTimer] = useState(storeSettings.slideshowTimer || 7);
  const [setsWhatsappNumber, setSetsWhatsappNumber] = useState(storeSettings.whatsappNumber || "+8801616874083");
  const [setsStoreLocation, setSetsStoreLocation] = useState(storeSettings.storeLocation || "Ladies Jhupri, University of Chittagong, Chattogram");

  const [setsBannerPromo, setSetsBannerPromo] = useState(storeSettings.bannerPromo || "CELESTIAL COGNITION");
  const [setsBannerPromo2, setSetsBannerPromo2] = useState(storeSettings.bannerPromo2 || "STEP INTO ROYALTY");
  const [setsBannerTitle2, setSetsBannerTitle2] = useState(storeSettings.bannerTitle2 || "Heritage Footwear Elite");
  const [setsBannerSub2, setSetsBannerSub2] = useState(storeSettings.bannerSubtitle2 || "Meticulously handcrafted Blake-stitched Italian leather penny loafers and carbon running shoes.");
  const [setsBannerImg2, setSetsBannerImg2] = useState(storeSettings.bannerImage2 || "https://images.unsplash.com/photo-1600185365483-26d7a4cc7519?auto=format&fit=crop&q=80&w=1200");

  const [setsBannerPromo3, setSetsBannerPromo3] = useState(storeSettings.bannerPromo3 || "ACOUSTIC PERFECTION");
  const [setsBannerTitle3, setSetsBannerTitle3] = useState(storeSettings.bannerTitle3 || "SoundPro Spatial Audios");
  const [setsBannerSub3, setSetsBannerSub3] = useState(storeSettings.bannerSubtitle3 || "Experience high-fidelity music inside Lambskin leather headsets with hybrid Active Noise Cancellation.");
  const [setsBannerImg3, setSetsBannerImg3] = useState(storeSettings.bannerImage3 || "https://images.unsplash.com/photo-1484704849700-f032a568e944?auto=format&fit=crop&q=80&w=1200");

  const [setsCustomBanners, setSetsCustomBanners] = useState<any[]>(() => {
    return storeSettings.customBanners || [
      {
        id: 1,
        promo: storeSettings.bannerPromo || "CELESTIAL COGNITION",
        title: storeSettings.bannerTitle || "Absolute Botanical Chemistry",
        subtitle: storeSettings.bannerSubtitle || "Unlock eternal radiance. Curated with organic Damascus rose extract and nitrogen retinol shields.",
        bgImage: storeSettings.bannerImage || "https://images.unsplash.com/photo-1522335789252-aabd1fc54bc9?auto=format&fit=crop&q=80&w=1200",
        categoryLink: "/category/beauty-products",
        textColor: "text-white"
      },
      {
        id: 2,
        promo: storeSettings.bannerPromo2 || "STEP INTO ROYALTY",
        title: storeSettings.bannerTitle2 || "Heritage Footwear Elite",
        subtitle: storeSettings.bannerSubtitle2 || "Meticulously handcrafted Blake-stitched Italian leather penny loafers and carbon running shoes.",
        bgImage: storeSettings.bannerImage2 || "https://images.unsplash.com/photo-1600185365483-26d7a4cc7519?auto=format&fit=crop&q=80&w=1200",
        categoryLink: "/category/shoes",
        textColor: "text-white"
      },
      {
        id: 3,
        promo: storeSettings.bannerPromo3 || "ACOUSTIC PERFECTION",
        title: storeSettings.bannerTitle3 || "SoundPro Spatial Audios",
        subtitle: storeSettings.bannerSubtitle3 || "Experience high-fidelity music inside Lambskin leather headsets with hybrid Active Noise Cancellation.",
        bgImage: storeSettings.bannerImage3 || "https://images.unsplash.com/photo-1484704849700-f032a568e944?auto=format&fit=crop&q=80&w=1200",
        categoryLink: "/category/electronics",
        textColor: "text-white"
      }
    ];
  });

  // Keep locally configured custom banners state in sync with changes to central settings (e.g. from adding product)
  React.useEffect(() => {
    if (storeSettings.customBanners) {
      setSetsCustomBanners(storeSettings.customBanners);
    }
  }, [storeSettings.customBanners]);

  const handleAddNewBannerSlide = (isImageOnly: boolean = false) => {
    const newId = setsCustomBanners.length > 0 ? Math.max(...setsCustomBanners.map((b: any) => b.id)) + 1 : 1;
    setSetsCustomBanners([
      ...setsCustomBanners,
      {
        id: newId,
        isImageOnly,
        sizingMode: isImageOnly ? "contain" : "cover",
        promo: isImageOnly ? "" : "NEW IN EHAN",
        title: isImageOnly ? "" : "Dynamic Promo Title",
        subtitle: isImageOnly ? "" : "Add customizable subtitle descriptions for the interactive slideshow loop.",
        bgImage: "https://images.unsplash.com/photo-1522335789252-aabd1fc54bc9?auto=format&fit=crop&q=80&w=1200",
        categoryLink: "/category/all",
        textColor: "text-white"
      }
    ]);
  };

  const handleUpdateBannerField = (index: number, field: string, value: string) => {
    const nextBanners = [...setsCustomBanners];
    nextBanners[index] = {
      ...nextBanners[index],
      [field]: value
    };
    setSetsCustomBanners(nextBanners);
  };

  const handleDeleteBannerSlide = (index: number) => {
    const nextBanners = setsCustomBanners.filter((_, idx) => idx !== index);
    setSetsCustomBanners(nextBanners);
  };

  const [settingsFeedback, setSettingsFeedback] = useState("");

  const handleSettingsSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    updateStoreSettings({
      storeName: setsStoreName,
      contactEmail: setsEmail,
      contactPhone: setsPhone,
      deliveryFeeInside: Number(setsFeeIn),
      deliveryFeeOutside: Number(setsFeeOut),
      deliveryFeeCU: Number(setsFeeCU),
      freeShippingThreshold: Number(setsThreshold),
      enableBkash: setsBkash,
      enableNagad: setsNagad,
      enableRocket: setsRocket,
      enableCod: setsCod,
      socialFacebook: setsFacebook,
      socialInstagram: setsInstagram,
      socialYoutube: setsYoutube,
      bannerTitle: setsBannerTitle,
      bannerSubtitle: setsBannerSub,
      bannerImage: setsBannerImg,
      accentColor: setsAccentColor,
      adminUsername: setsAdminUsername,
      adminPassword: setsAdminPassword,
      slideshowTimer: Number(setsSlideshowTimer),
      whatsappNumber: setsWhatsappNumber,
      storeLocation: setsStoreLocation,
      bannerPromo: setsBannerPromo,
      bannerPromo2: setsBannerPromo2,
      bannerTitle2: setsBannerTitle2,
      bannerSubtitle2: setsBannerSub2,
      bannerImage2: setsBannerImg2,
      bannerPromo3: setsBannerPromo3,
      bannerTitle3: setsBannerTitle3,
      bannerSubtitle3: setsBannerSub3,
      bannerImage3: setsBannerImg3,
      customBanners: setsCustomBanners
    });
    setSettingsFeedback("✓ Professional store configuration successfully saved and synchronized!");
    setTimeout(() => setSettingsFeedback(""), 4500);
  };

  // Product Form State modal
  const [isFormOpen, setIsFormOpen] = useState(false);
  const [editingProduct, setEditingProduct] = useState<Product | null>(null);
  const [productToDelete, setProductToDelete] = useState<Product | null>(null);

  // Form Fields
  const [formId, setFormId] = useState("");
  const [formTitle, setFormTitle] = useState("");
  const [formCategory, setFormCategory] = useState("Cosmetics");
  const [formDescription, setFormDescription] = useState("");
  const [formPrice, setFormPrice] = useState(1);
  const [formDiscountPrice, setFormDiscountPrice] = useState(1);
  const [formStock, setFormStock] = useState(1);
  const [formImage, setFormImage] = useState("");
  const [formImagesList, setFormImagesList] = useState<string[]>([]);
  const [newImageInput, setNewImageInput] = useState("");
  const [formBadge, setFormBadge] = useState<Product["badge"]>("");
  const [formFeatured, setFormFeatured] = useState(false);
  const [formTrending, setFormTrending] = useState(false);
  const [formColorVariants, setFormColorVariants] = useState("");
  const [colorVariantsList, setColorVariantsList] = useState<{ name: string; hex: string; imageUrl?: string }[]>([]);
  const [pickerColorImage, setPickerColorImage] = useState("");
  const [sizeVariantsList, setSizeVariantsList] = useState<{ name: string; extra: number }[]>([]);
  const [pickerSizeName, setPickerSizeName] = useState("");
  const [pickerSizeExtra, setPickerSizeExtra] = useState(0);
  const [pickerHex, setPickerHex] = useState("#E2136E");
  const [pickerName, setPickerName] = useState("Rose Velvet");

  // Dynamic automatic and manual badging states
  const [formCreatedAt, setFormCreatedAt] = useState("2026-05-30");
  const [formViewsCount, setFormViewsCount] = useState(0);
  const [formWishlistCount, setFormWishlistCount] = useState(0);
  const [formSalesCount, setFormSalesCount] = useState(0);
  const [formIsSaleBadge, setFormIsSaleBadge] = useState(false);
  const [formIsTrendingBadge, setFormIsTrendingBadge] = useState(false);
  const [formIsBestSellerBadge, setFormIsBestSellerBadge] = useState(false);

  const handlePickerHexChange = (hex: string) => {
    setPickerHex(hex);
    setPickerName(getNearestColorName(hex));
  };

  // Dynamic Banner promotions configurations from Catalog Form
  const [formAddToBanner, setFormAddToBanner] = useState(false);
  const [formBannerIndex, setFormBannerIndex] = useState(0);
  const [formBannerStyle, setFormBannerStyle] = useState<"auto" | "custom">("auto");
  const [formBannerPromo, setFormBannerPromo] = useState("EXCLUSIVE DEAL");
  const [formBannerTitle, setFormBannerTitle] = useState("");
  const [formBannerSubtitle, setFormBannerSubtitle] = useState("");
  const [formBannerImage, setFormBannerImage] = useState("");
  const [formDeliveryDuration, setFormDeliveryDuration] = useState("delivery within 1-2 days");
  const [formDescriptionOverview, setFormDescriptionOverview] = useState("");
  const [formTechSpecs, setFormTechSpecs] = useState("");
  const [formShippingReturns, setFormShippingReturns] = useState("");
  const [reviewSearch, setReviewSearch] = useState("");

  // Open Form modal
  const handleOpenAdd = () => {
    setEditingProduct(null);
    setFormId(`prod-${Date.now().toString().slice(-4)}`);
    setFormTitle("");
    setFormCategory("Cosmetics");
    setFormDescription("");
    setFormDescriptionOverview("");
    setFormTechSpecs("");
    setFormShippingReturns("");
    setFormPrice(2000);
    setFormDiscountPrice(1800);
    setFormStock(15);
    setFormImage("https://images.unsplash.com/photo-1596462502278-27bfdc403348?auto=format&fit=crop&q=80&w=400");
    setFormImagesList(["https://images.unsplash.com/photo-1596462502278-27bfdc403348?auto=format&fit=crop&q=80&w=400"]);
    setNewImageInput("");
    setPickerColorImage("");
    setFormBadge("");
    setFormFeatured(false);
    setFormTrending(false);
    setFormColorVariants("");
    setColorVariantsList([]);
    setSizeVariantsList([]);
    setPickerSizeName("");
    setPickerSizeExtra(0);
    setPickerHex("#E11361");
    setPickerName("Rose Velvet");

    // Dynamic and manual defaults
    setFormCreatedAt(new Date().toISOString().split("T")[0]);
    setFormViewsCount(0);
    setFormWishlistCount(0);
    setFormSalesCount(0);
    setFormIsSaleBadge(false);
    setFormIsTrendingBadge(false);
    setFormIsBestSellerBadge(false);

    // Initialized empty resets
    setFormAddToBanner(false);
    setFormBannerIndex(0);
    setFormBannerStyle("auto");
    setFormBannerPromo("EXCLUSIVE DEAL");
    setFormBannerTitle("");
    setFormBannerSubtitle("");
    setFormBannerImage("");
    setFormDeliveryDuration("delivery within 1-2 days");
    setIsFormOpen(true);
  };

  const handleOpenEdit = (p: Product) => {
    setEditingProduct(p);
    setFormId(p.id);
    setFormTitle(p.title);
    setFormCategory(p.category);
    setFormDescription(p.description);
    setFormPrice(p.price);
    setFormDiscountPrice(p.discountPrice);
    setFormStock(p.stockQuantity);
    setFormImage(p.images[0] || "");
    setFormImagesList(p.images && p.images.length > 0 ? [...p.images] : (p.images[0] ? [p.images[0]] : ["https://images.unsplash.com/photo-1596462502278-27bfdc403348?auto=format&fit=crop&q=80&w=400"]));
    setNewImageInput("");
    setPickerColorImage("");
    setFormBadge(p.badge);
    setFormDeliveryDuration(p.deliveryDuration || "delivery within 1-2 days");
    setFormDescriptionOverview(p.descriptionOverview || "");
    setFormTechSpecs(p.techSpecs || "");
    setFormShippingReturns(p.shippingReturns || "");
    setFormFeatured(p.featured || false);
    setFormTrending(p.trending || false);
    setFormColorVariants(p.colorVariants ? p.colorVariants.join(", ") : "");

    // Dynamic and manual load states
    setFormCreatedAt(p.createdAt ? p.createdAt.split("T")[0] : new Date().toISOString().split("T")[0]);
    setFormViewsCount(p.viewsCount || 0);
    setFormWishlistCount(p.wishlistCount || 0);
    setFormSalesCount(p.salesCount || 0);
    setFormIsSaleBadge(p.isSaleBadge !== undefined ? !!p.isSaleBadge : p.badge === "Sale");
    setFormIsTrendingBadge(p.isTrendingBadge !== undefined ? !!p.isTrendingBadge : !!p.trending);
    setFormIsBestSellerBadge(p.isBestSellerBadge !== undefined ? !!p.isBestSellerBadge : p.badge === "Best Seller");
    
    if (p.colorVariants) {
      setColorVariantsList(p.colorVariants.map(v => {
        const parts = v.split('|');
        return { name: parts[0], hex: parts[1] || parts[0], imageUrl: parts[2] };
      }));
    } else {
      setColorVariantsList([]);
    }

    if (p.sizeVariants) {
      setSizeVariantsList(p.sizeVariants.map(v => {
        const parts = v.split('|');
        return { name: parts[0], extra: Number(parts[1]) || 0 };
      }));
    } else {
      setSizeVariantsList([]);
    }
    setPickerSizeName("");
    setPickerSizeExtra(0);
    setPickerHex("#E11361");
    setPickerName("Rose Velvet");

    // Initialized edit preset values
    setFormAddToBanner(false);
    setFormBannerIndex(0);
    setFormBannerStyle("auto");
    setFormBannerPromo("EXCLUSIVE DEAL");
    setFormBannerTitle(p.title);
    setFormBannerSubtitle(`Only for ${p.discountPrice} tk instead of ${p.price} tk! Get luxury ${p.category} now.`);
    setFormBannerImage(p.images[0] || "");
    setIsFormOpen(true);
  };

  const handleFormSubmit = (e: React.FormEvent) => {
    e.preventDefault();

    // Ensure all color variant images are also inside the main product images if specified
    const finalImagesSet = new Set<string>(formImagesList.length > 0 ? formImagesList : [formImage || "https://images.unsplash.com/photo-1596462502278-27bfdc403348?auto=format&fit=crop&q=80&w=400"]);
    colorVariantsList.forEach(item => {
      if (item.imageUrl && item.imageUrl.trim()) {
        finalImagesSet.add(item.imageUrl);
      }
    });
    const finalImages = Array.from(finalImagesSet);

    const productData: Product = {
      id: formId,
      title: formTitle || "New Premium Product",
      category: formCategory,
      description: formDescription || "Elite lifestyle specification.",
      price: Number(formPrice),
      discountPrice: Number(formDiscountPrice),
      stockQuantity: Number(formStock),
      rating: editingProduct ? editingProduct.rating : 4.8,
      reviewCount: editingProduct ? editingProduct.reviewCount : 1,
      images: finalImages,
      badge: formIsBestSellerBadge ? "Best Seller" : (formIsSaleBadge ? "Sale" : ""),
      featured: formFeatured,
      trending: formIsTrendingBadge, // controlled by owner checkbox
      createdAt: formCreatedAt,
      viewsCount: Number(formViewsCount),
      wishlistCount: Number(formWishlistCount),
      salesCount: Number(formSalesCount),
      isSaleBadge: formIsSaleBadge,
      isTrendingBadge: formIsTrendingBadge,
      isBestSellerBadge: formIsBestSellerBadge,
      deliveryDuration: formDeliveryDuration,
      descriptionOverview: formDescriptionOverview || undefined,
      techSpecs: formTechSpecs || undefined,
      shippingReturns: formShippingReturns || undefined,
      colorVariants: colorVariantsList.length > 0 ? colorVariantsList.map(item => `${item.name}|${item.hex}|${item.imageUrl || ""}`) : undefined,
      sizeVariants: sizeVariantsList.length > 0 ? sizeVariantsList.map(item => `${item.name}|${item.extra}`) : undefined,
      inStock: Number(formStock) > 0,
      reviews: editingProduct ? editingProduct.reviews : [
        { id: "rev-seed", username: "Ehan Curation Team", rating: 5, comment: "Authentic laboratory grade catalog addition.", date: "2026-05-25" }
      ]
    };

    if (editingProduct) {
      updateProduct(productData);
    } else {
      addProduct(productData);
    }

    // Process Home banner additions
    if (formAddToBanner) {
      const bannerPromoText = formBannerStyle === "auto" ? "EXCLUSIVE DEAL" : formBannerPromo;
      const bannerTitleText = formBannerStyle === "auto" ? productData.title : formBannerTitle;
      const bannerSubtitleText = formBannerStyle === "auto"
        ? `Only for ${productData.discountPrice} tk instead of ${productData.price} tk! Get luxury ${productData.category} now.`
        : formBannerSubtitle;
      const bannerImageSrc = formBannerStyle === "auto"
        ? productData.images[0]
        : (formBannerImage || productData.images[0]);

      const updatedSettings = { ...storeSettings };
      
      // Keep legacy keys updated for backwards compatibility
      if (formBannerIndex === 0) {
        updatedSettings.bannerPromo = bannerPromoText;
        updatedSettings.bannerTitle = bannerTitleText;
        updatedSettings.bannerSubtitle = bannerSubtitleText;
        updatedSettings.bannerImage = bannerImageSrc;
      } else if (formBannerIndex === 1) {
        updatedSettings.bannerPromo2 = bannerPromoText;
        updatedSettings.bannerTitle2 = bannerTitleText;
        updatedSettings.bannerSubtitle2 = bannerSubtitleText;
        updatedSettings.bannerImage2 = bannerImageSrc;
      } else if (formBannerIndex === 2) {
        updatedSettings.bannerPromo3 = bannerPromoText;
        updatedSettings.bannerTitle3 = bannerTitleText;
        updatedSettings.bannerSubtitle3 = bannerSubtitleText;
        updatedSettings.bannerImage3 = bannerImageSrc;
      }

      // Read or build current customBanners list
      const nextCustomBanners = storeSettings.customBanners ? [...storeSettings.customBanners] : [
        {
          id: 1,
          promo: storeSettings.bannerPromo || "CELESTIAL COGNITION",
          title: storeSettings.bannerTitle || "Absolute Botanical Chemistry",
          subtitle: storeSettings.bannerSubtitle || "Unlock eternal radiance. Curated with organic Damascus rose extract and nitrogen retinol shields.",
          bgImage: storeSettings.bannerImage || "https://images.unsplash.com/photo-1522335789252-aabd1fc54bc9?auto=format&fit=crop&q=80&w=1200",
          categoryLink: "/category/beauty-products",
          textColor: "text-white"
        },
        {
          id: 2,
          promo: storeSettings.bannerPromo2 || "STEP INTO ROYALTY",
          title: storeSettings.bannerTitle2 || "Heritage Footwear Elite",
          subtitle: storeSettings.bannerSubtitle2 || "Meticulously handcrafted Blake-stitched Italian leather penny loafers and carbon running shoes.",
          bgImage: storeSettings.bannerImage2 || "https://images.unsplash.com/photo-1600185365483-26d7a4cc7519?auto=format&fit=crop&q=80&w=1200",
          categoryLink: "/category/shoes",
          textColor: "text-white"
        },
        {
          id: 3,
          promo: storeSettings.bannerPromo3 || "ACOUSTIC PERFECTION",
          title: storeSettings.bannerTitle3 || "SoundPro Spatial Audios",
          subtitle: storeSettings.bannerSubtitle3 || "Experience high-fidelity music inside Lambskin leather headsets with hybrid Active Noise Cancellation.",
          bgImage: storeSettings.bannerImage3 || "https://images.unsplash.com/photo-1484704849700-f032a568e944?auto=format&fit=crop&q=80&w=1200",
          categoryLink: "/category/electronics",
          textColor: "text-white"
        }
      ];

      // Update specific index or append a new item
      const itemToSave = {
        id: formBannerIndex < nextCustomBanners.length ? (nextCustomBanners[formBannerIndex]?.id || formBannerIndex + 1) : (nextCustomBanners.length > 0 ? Math.max(...nextCustomBanners.map(b => b.id), 0) + 1 : 1),
        promo: bannerPromoText,
        title: bannerTitleText,
        subtitle: bannerSubtitleText,
        bgImage: bannerImageSrc,
        categoryLink: `/product/${productData.id}`,
        textColor: "text-white"
      };

      if (formBannerIndex < nextCustomBanners.length) {
        nextCustomBanners[formBannerIndex] = itemToSave;
      } else {
        nextCustomBanners.push(itemToSave);
      }

      updatedSettings.customBanners = nextCustomBanners;
      updateStoreSettings(updatedSettings);

      // Instantly trigger staff panel state sync
      setSetsCustomBanners(nextCustomBanners);
    }

    setIsFormOpen(false);
    setEditingProduct(null);
  };

  const handleDelete = (id: string) => {
    const product = products.find((prod) => prod.id === id);
    if (product) {
      setProductToDelete(product);
    }
  };

  const confirmDelete = () => {
    if (productToDelete) {
      deleteProduct(productToDelete.id);
      setProductToDelete(null);
    }
  };

  // Calculations for Admin Analytics OVERVIEW
  const completedOrdersCount = orders.filter((o) => o.status === "Delivered").length;
  const totalRevenue = orders
    .filter((o) => o.status !== "Cancelled")
    .reduce((sum, o) => sum + o.totalPayable, 0);

  const pendingOrders = orders.filter((o) => o.status === "Processing" || o.status === "Shipped");

  return (
    <div id="admin-panel-root" className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10 space-y-10">
      
      {/* ADMIN UPPER TITLE BAR */}
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center bg-slate-900 border border-slate-800 p-8 rounded-3xl text-white gap-4 dark:bg-[#070b13]">
        <div className="space-y-1">
          <span className="text-[10px] tracking-widest font-mono font-bold text-[#E2136E] uppercase flex items-center gap-1.5">
            <span className="h-2 w-2 rounded-full bg-emerald-500 animate-pulse" />
            SECURED HEADQUARTERS
          </span>
          <h1 className="text-2xl sm:text-3xl font-extrabold font-display uppercase tracking-wide">
            EHAN'S WORLD CONTROL CENTER
          </h1>
          <p className="text-xs text-slate-400 font-sans">
            Adjust store inventory databases, monitor incoming customer invoice records, and process logistics shipping status.
          </p>
        </div>

        <button
          onClick={logoutAdmin}
          className="bg-rose-600 hover:bg-rose-500 text-white font-bold text-xs px-5 py-2.5 rounded-xl transition"
        >
          Disconnect Admin Dashboard
        </button>
      </div>

      {/* ADMIN TABS CONTROLS SELECTORS */}
      <div className="flex bg-white dark:bg-slate-900 border border-slate-200/50 dark:border-slate-800/80 p-1 rounded-2xl w-fit gap-1 shadow-sm selection:bg-transparent overflow-x-auto max-w-full">
        {[
          { tab: "overview", label: "Desk Overview", icon: BarChart3 },
          { tab: "catalog", label: "Manage Catalog", icon: Layers },
          { tab: "orders", label: "Shipment Orders Desk", icon: PackageCheck },
          { tab: "settings", label: "Store Portal Settings", icon: Settings }
        ].map((item) => {
          const Icon = item.icon;
          return (
            <button
              key={item.tab}
              onClick={() => setActiveTab(item.tab as any)}
              className={`flex items-center gap-2 px-4 py-2.5 text-xs font-semibold rounded-xl transition-all shrink-0 cursor-pointer ${
                activeTab === item.tab
                  ? "bg-[#E2136E] text-white font-bold"
                  : "text-slate-500 dark:text-slate-400 hover:text-slate-950 dark:hover:text-white"
              }`}
            >
              <Icon className="h-4 w-4" />
              <span>{item.label}</span>
            </button>
          );
        })}
      </div>

      {/* TAB 1: OVERVIEW STATISTICS MODULE */}
      {activeTab === "overview" && (
        <div className="space-y-8 animate-fade-in">
          
          {/* ANALYTICS SUMMARY CARDS GRID */}
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
            
            {/* Dollar Revenues */}
            <div className="bg-white dark:bg-slate-900 p-6 rounded-2xl shadow-sm flex items-center justify-between border border-slate-200/50 dark:border-slate-800/80">
              <div className="space-y-1">
                <span className="text-[10px] font-mono font-bold text-slate-400 uppercase tracking-wider block">
                  Total Revenues (Active)
                </span>
                <span className="text-xl sm:text-2xl font-extrabold text-slate-900 dark:text-[#E2136E] font-mono block">
                  {totalRevenue} tk
                </span>
                <span className="text-[9px] text-emerald-500 block">Excluding Cancelled invoices</span>
              </div>
              <div className="h-12 w-12 bg-emerald-50 dark:bg-emerald-950/20 text-emerald-600 rounded-xl flex items-center justify-center font-bold text-sm shrink-0">
                <DollarSign className="h-6 w-6" />
              </div>
            </div>

            {/* Total Orders count */}
            <div className="bg-white dark:bg-slate-900 p-6 rounded-2xl shadow-sm flex items-center justify-between border border-slate-200/50 dark:border-slate-800/80">
              <div className="space-y-1">
                <span className="text-[10px] font-mono font-bold text-slate-400 uppercase tracking-wider block">
                  Total Orders Placed
                </span>
                <span className="text-xl sm:text-2xl font-extrabold text-slate-900 dark:text-white font-mono block">
                  {orders.length} Invoices
                </span>
                <span className="text-[9px] text-slate-400 dark:text-slate-400 block">{completedOrdersCount} successfully delivered</span>
              </div>
              <div className="h-12 w-12 bg-[#E2136E]/10 dark:bg-[#E2136E]/20 text-[#E2136E] rounded-xl flex items-center justify-center font-bold text-sm shrink-0">
                <ShoppingCart className="h-6 w-6" />
              </div>
            </div>

            {/* Pending processing orders */}
            <div className="bg-white dark:bg-slate-900 p-6 rounded-2xl shadow-sm flex items-center justify-between border border-slate-200/50 dark:border-slate-800/80">
              <div className="space-y-1">
                <span className="text-[10px] font-mono font-bold text-slate-400 uppercase tracking-wider block">
                  Open Shipments pending
                </span>
                <span className="text-xl sm:text-2xl font-extrabold text-slate-900 dark:text-white font-mono block">
                  {pendingOrders.length} Shipments
                </span>
                <span className="text-[9px] text-[#E2136E] block">In route to customers porches</span>
              </div>
              <div className="h-12 w-12 bg-blue-50 dark:bg-blue-950/20 text-blue-500 rounded-xl flex items-center justify-center font-bold text-sm shrink-0">
                <PackageCheck className="h-6 w-6" />
              </div>
            </div>

            {/* Catalog SKUs count */}
            <div className="bg-white dark:bg-slate-900 p-6 rounded-2xl shadow-sm flex items-center justify-between border border-slate-200/50 dark:border-slate-800/80">
              <div className="space-y-1">
                <span className="text-[10px] font-mono font-bold text-slate-400 uppercase tracking-wider block">
                  Active Catalogue SKUs
                </span>
                <span className="text-xl sm:text-2xl font-extrabold text-slate-900 dark:text-white font-mono block">
                  {products.length} Products
                </span>
                <span className="text-[9px] text-slate-405 dark:text-slate-400 block">Seeded + Admin custom inventory</span>
              </div>
              <div className="h-12 w-12 bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-400 rounded-xl flex items-center justify-center font-bold text-sm shrink-0">
                <Layers className="h-6 w-6" />
              </div>
            </div>

          </div>

          {/* ACTIVE RECENT TIMELINE INVOICES */}
          <div className="bg-white dark:bg-slate-900 p-6 rounded-2xl shadow-sm space-y-4 border border-slate-200/50 dark:border-slate-800/80">
            <h3 className="text-xs sm:text-sm font-extrabold font-display uppercase tracking-wider text-slate-900 dark:text-white border-b border-slate-100 dark:border-slate-800 pb-3 flex justify-between items-center">
              <span>Open Pending Shipments ({pendingOrders.length})</span>
              <span className="text-[10px] font-mono text-slate-400 dark:text-slate-400">Awaiting dispatch logistics</span>
            </h3>

            {pendingOrders.length > 0 ? (
              <div className="divide-y divide-slate-100 dark:divide-slate-850">
                {pendingOrders.slice(0, 5).map((order) => (
                  <div key={order.id} className="py-4 flex flex-col sm:flex-row justify-between sm:items-center gap-3 first:pt-0">
                    <div className="space-y-1">
                      <div className="flex items-center gap-2.5">
                        <span className="font-mono text-xs font-extrabold tracking-tight dark:text-white">{order.id}</span>
                        <span className="text-[10px] bg-[#E2136E]/10 text-[#E2136E] py-0.5 px-2 rounded-full font-bold uppercase">
                          {order.status}
                        </span>
                      </div>
                      <p className="text-xs text-slate-500 dark:text-slate-400">
                        Placed by <span className="font-semibold text-slate-800 dark:text-slate-200">{order.customerInfo.name}</span> ({order.customerInfo.phone})
                      </p>
                    </div>

                    <div className="flex sm:flex-col items-start sm:items-end justify-between items-center shrink-0">
                      <span className="font-mono text-xs font-bold text-slate-900 dark:text-white">{order.totalPayable} tk</span>
                      <span className="text-[10px] text-slate-500 dark:text-slate-400 font-mono">{order.date} • {order.paymentMethod}</span>
                    </div>
                  </div>
                ))}
              </div>
            ) : (
              <div className="py-12 text-center text-xs text-slate-500 dark:text-slate-300 font-medium">
                ⭐ Zero pending orders! All custom purchases successfully processed and shipped.
              </div>
            )}
          </div>

        </div>
      )}

      {/* TAB 2: MANAGE PRODUCTS CATALOG */}
      {activeTab === "catalog" && (
        <div className="space-y-6 animate-fade-in">
          
          <div className="flex justify-between items-center">
            <h3 className="text-xs sm:text-sm font-extrabold font-display uppercase tracking-wider dark:text-white">
              Inventory Database Products ({products.length} SKUs)
            </h3>
            <button
              onClick={handleOpenAdd}
              className="bg-[#E2136E] text-white font-bold text-xs py-2 px-4 rounded-xl flex items-center gap-1.5 shadow cursor-pointer hover:opacity-90 transition-all"
            >
              <Plus className="h-4 w-4" />
              <span>Add Custom Product SKU</span>
            </button>
          </div>

          {/* DYNAMIC PRODUCTS TABLE GRID */}
          <div className="bg-white dark:bg-slate-900 rounded-2xl shadow-sm overflow-hidden border border-slate-200/50 dark:border-slate-800/80">
            <div className="overflow-x-auto">
              <table className="w-full text-left text-xs selection:bg-transparent">
                <thead className="bg-slate-50 dark:bg-slate-950 text-[10px] text-slate-500 dark:text-slate-400 uppercase font-mono tracking-widest border-b border-slate-100 dark:border-slate-800">
                  <tr>
                    <th className="p-4 font-bold">Product</th>
                    <th className="p-4 font-bold">Category</th>
                    <th className="p-4 font-bold">Original price</th>
                    <th className="p-4 font-bold">Discount Price</th>
                    <th className="p-4 font-bold">Stock</th>
                    <th className="p-4 font-bold">Badging</th>
                    <th className="p-4 font-bold text-right">Actions</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100 dark:divide-slate-850">
                  {products.map((p) => (
                    <tr key={p.id} className="hover:bg-slate-50/50 dark:hover:bg-slate-800/20 transition-all">
                      {/* Image + Title */}
                      <td className="p-4 flex items-center gap-3">
                        <img 
                          src={p.images[0]} 
                          alt="" 
                          className="h-10 w-10 object-cover rounded-lg bg-slate-100" 
                          referrerPolicy="no-referrer"
                        />
                        <div className="min-w-0 max-w-xs">
                          <h4 className="font-bold text-slate-900 dark:text-slate-100 truncate">{p.title}</h4>
                          <span className="text-[10px] font-mono text-slate-400">{p.id}</span>
                        </div>
                      </td>

                      {/* Category */}
                      <td className="p-4">
                        <span className="text-[11px] font-semibold text-[#E2136E] dark:text-[#E2136E] uppercase tracking-wider">
                          {p.category}
                        </span>
                      </td>

                      {/* Regular Price */}
                      <td className="p-4 font-mono text-slate-500 dark:text-slate-400 font-medium">{p.price} tk</td>

                      {/* Sale Price */}
                      <td className="p-4 font-bold font-mono text-slate-900 dark:text-slate-100 font-extrabold">{p.discountPrice} tk</td>

                      {/* Stock qty */}
                      <td className="p-4">
                        {p.stockQuantity === 0 ? (
                           <span className="text-rose-500 font-bold uppercase text-[10px]">Sold Out</span>
                        ) : p.stockQuantity <= 5 ? (
                          <span className="text-[#E2136E] font-bold text-[11px] font-mono">{p.stockQuantity} Left!</span>
                        ) : (
                          <span className="font-mono text-slate-700 dark:text-slate-300 font-semibold">{p.stockQuantity} units</span>
                        )}
                      </td>

                      {/* Badge info */}
                      <td className="p-4">
                        {p.badge ? (
                          <span className="bg-slate-950 dark:bg-[#E2136E] dark:text-white text-white text-[9px] font-bold font-mono py-0.5 px-2 rounded-full uppercase">
                            {p.badge}
                          </span>
                        ) : (
                          <span className="text-slate-400 dark:text-slate-500 text-[10px]">—</span>
                        )}
                      </td>

                      {/* Actions */}
                      <td className="p-4 text-right">
                        <div className="flex justify-end gap-1.5">
                          <button
                            onClick={() => handleOpenEdit(p)}
                            className="p-1.5 text-blue-500 hover:bg-blue-50 dark:hover:bg-blue-950/20 rounded-lg"
                            title="Edit Product"
                          >
                            <Edit className="h-4.5 w-4.5" />
                          </button>
                          <button
                            onClick={() => handleDelete(p.id)}
                            className="p-1.5 text-rose-500 hover:bg-rose-50 dark:hover:bg-rose-950/20 rounded-lg"
                            title="Delete Product SKU"
                          >
                            <Trash2 className="h-4.5 w-4.5" />
                          </button>
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>

        </div>
      )}

      {/* TAB 3: CUSTOMERS ORDERS LOGISTIC MANAGEMENT */}
      {activeTab === "orders" && (
        <div className="space-y-6 animate-fade-in">
          
          <h3 className="text-xs sm:text-sm font-extrabold font-display uppercase tracking-wider dark:text-white mb-4">
            Customer Invoices & Orders Logistics ({orders.length} orders total)
          </h3>

          {orders.length > 0 ? (
            <div className="space-y-4">
              {orders.map((order) => (
                <div
                  key={order.id}
                  className="bg-white dark:bg-slate-900 p-6 rounded-2xl shadow-sm space-y-4 hover:shadow border border-slate-200/50 dark:border-slate-800/80"
                >
                  {/* Banner Info */}
                  <div className="flex flex-col sm:flex-row justify-between sm:items-center gap-3 border-b border-slate-100 dark:border-slate-800 pb-3">
                    <div className="space-y-1">
                      <div className="flex items-center gap-2.5 flex-wrap">
                        <span className="font-mono text-sm font-extrabold text-slate-900 dark:text-[#E2136E]">{order.id}</span>
                        <span className="text-[10px] text-slate-400 font-mono">{order.date} Placed</span>
                        <span className="text-[10px] bg-indigo-50 dark:bg-indigo-950/30 text-indigo-500 font-bold uppercase py-0.5 px-2 rounded-full font-mono">
                          {order.paymentMethod}
                        </span>
                      </div>
                      <p className="text-xs text-slate-500 dark:text-slate-400 leading-relaxed font-sans mt-0.5">
                        Shipping: <span className="font-semibold text-slate-700 dark:text-slate-200">{order.shippingMethod.zone}</span> • Estimated Delivery: <span className="text-[#E2136E] font-mono font-bold">{order.estimatedArrival}</span>
                      </p>
                    </div>

                    {/* Order Status Controller Dropdown */}
                    <div className="flex flex-col items-end gap-1 shrink-0">
                      <div className="flex items-center gap-2">
                        <span className="text-[10px] font-bold text-slate-400 font-mono uppercase">LIVELOCK STATUS:</span>
                        <select
                          value={order.status}
                          onChange={(e) => updateOrderStatus(order.id, e.target.value as any)}
                          className={`text-xs font-bold py-1.5 px-3 rounded-xl focus:outline-none border border-slate-200 dark:border-slate-800 ${
                            order.status === "Processing" ? "bg-rose-50 text-rose-600 dark:bg-[#E2136E]/20 dark:text-[#E2136E]" :
                            order.status === "Shipped" ? "bg-blue-105 bg-blue-100 text-blue-800 dark:bg-blue-950/40 dark:text-blue-400" :
                            order.status === "Delivered" ? "bg-emerald-100 text-emerald-800 dark:bg-emerald-950/40 dark:text-emerald-400" :
                            "bg-rose-105 text-rose-800 dark:bg-rose-950/40 dark:text-rose-400"
                          }`}
                        >
                          <option value="Processing" className="dark:bg-slate-900 dark:text-white">Processing</option>
                          <option value="Shipped" className="dark:bg-slate-900 dark:text-white">Shipped</option>
                          <option value="Delivered" className="dark:bg-slate-900 dark:text-white">Delivered</option>
                          <option value="Cancelled" className="dark:bg-slate-900 dark:text-white">Cancelled</option>
                        </select>
                      </div>
                      <span className="text-[9px] text-[#E2136E]/80 dark:text-[#E2136E] font-mono tracking-wide">
                        Maintains delivery milestones live
                      </span>
                    </div>
                  </div>

                  {/* Customer info & transaction details */}
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4 text-xs">
                    <div className="space-y-1.5 bg-slate-50 dark:bg-slate-900 p-3 rounded-xl border border-slate-200/50 dark:border-slate-800/80">
                      <h4 className="text-[10px] font-mono font-bold text-slate-400 dark:text-slate-400 uppercase">Customer Information</h4>
                      <p className="font-semibold dark:text-white">{order.customerInfo.name} ({order.customerInfo.phone})</p>
                      <p className="text-slate-500 leading-relaxed dark:text-slate-400">
                        Address: {order.customerInfo.address}, {order.customerInfo.area}, {order.customerInfo.district}
                      </p>
                      {order.customerInfo.notes && (
                        <p className="text-[11px] text-[#E2136E] dark:text-[#E2136E] italic">Notes: "{order.customerInfo.notes}"</p>
                      )}
                    </div>

                    <div className="space-y-1.5 bg-slate-50 dark:bg-slate-900 p-3 rounded-xl border flex flex-col justify-between">
                      <div>
                        <h4 className="text-[10px] font-mono font-bold text-slate-400 uppercase">Transaction Information Ledger</h4>
                        <p className="font-semibold text-slate-700 dark:text-slate-300">
                          Gateway Reference ID: <code className="bg-slate-200 dark:bg-slate-950 text-[11px] px-1 rounded font-mono font-bold text-slate-800 dark:text-[#E2136E] select-all">{order.paymentDetails?.transactionId || "COD_AWAIT_CHECK"}</code>
                        </p>
                        {order.paymentDetails?.walletNumber && (
                          <p className="text-slate-500 dark:text-slate-400 text-[11px] font-mono mt-0.5">Wallet Mobile: {order.paymentDetails.walletNumber}</p>
                        )}
                      </div>
                      
                      <div className="flex justify-between items-baseline font-bold pt-2 border-t border-slate-100 dark:border-slate-800 font-mono">
                        <span className="text-slate-500 dark:text-slate-400 uppercase text-[10px]">Total Payable TK:</span>
                        <span className="text-sm text-slate-900 dark:text-[#E2136E] font-extrabold">{order.totalPayable} tk</span>
                      </div>
                    </div>
                  </div>

                  {/* Items bought line indicators */}
                  <div className="space-y-2.5">
                    <h4 className="text-[10px] font-mono font-bold text-slate-500 dark:text-slate-400 uppercase tracking-widest">Cart Items Details Ledger</h4>
                    <div className="flex gap-4 overflow-x-auto pb-2">
                      {order.items.map((item) => (
                        <div key={item.product.id} className="flex gap-2.5 items-center p-2 rounded-xl border border-slate-150 dark:border-slate-800 bg-slate-100/50 dark:bg-slate-900 shrink-0 min-w-[200px]">
                          <img src={item.product.images[0]} alt="" className="h-10 w-10 object-cover rounded bg-slate-200" referrerPolicy="no-referrer" />
                          <div className="min-w-0 flex-1">
                            <h5 className="text-[11px] font-bold truncate text-slate-900 dark:text-white">{item.product.title}</h5>
                            <span className="text-[10px] font-mono text-slate-500 dark:text-slate-300 block font-semibold">{item.product.discountPrice} tk • Qty: {item.quantity}</span>
                          </div>
                        </div>
                      ))}
                    </div>
                  </div>

                </div>
              ))}
            </div>
          ) : (
            <div className="bg-white dark:bg-slate-900 border border-slate-200/50 dark:border-slate-800/80 rounded-3xl p-12 text-center max-w-lg mx-auto space-y-3">
              <div className="h-12 w-12 bg-slate-100 dark:bg-slate-950/60 rounded-full flex items-center justify-center text-slate-400 dark:text-slate-300 mx-auto">
                <AlertCircle className="h-6 w-6" />
              </div>
              <div>
                <h4 className="text-xs font-extrabold uppercase tracking-wider text-slate-900 dark:text-white">Invoices archive empty</h4>
                <p className="text-xs text-slate-500 dark:text-slate-300 mt-1 font-medium">No invoices have been recorded yet inside Ehan's local storage.</p>
              </div>
            </div>
          )}

        </div>
      )}

      {/* TAB 4: STORE PORTAL SETTINGS */}
      {activeTab === "settings" && (
        <form onSubmit={handleSettingsSubmit} className="space-y-8 animate-fade-in text-xs text-slate-700 dark:text-slate-350 select-none">
          
          <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4 bg-white dark:bg-slate-900 border p-6 rounded-3xl shadow-sm">
            <div>
              <h3 className="text-sm font-black uppercase tracking-wider dark:text-white">Central Operations Configuration</h3>
              <p className="text-[11px] text-slate-400 mt-1">Configure delivery guidelines, select accent themes, activate maintenance lockouts, or modify banners.</p>
            </div>
            <button
              type="button"
              onClick={handleSettingsSubmit}
              className="bg-[#E2136E] text-white font-bold px-6 py-3 rounded-2xl tracking-widest uppercase hover:opacity-90 shadow-lg cursor-pointer transition"
            >
              Commit All Port Changes
            </button>
          </div>

          {settingsFeedback && (
            <div className="bg-emerald-500/10 border border-emerald-500/20 text-emerald-500 font-bold p-4 rounded-2xl tracking-wide">
              {settingsFeedback}
            </div>
          )}

          <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
            
            {/* COLUMN 1: SYSTEM CONTROLS & LOGISTICS */}
            <div className="bg-white dark:bg-slate-900 p-6 rounded-3xl border shadow-sm space-y-6">
              <div className="border-b pb-3">
                <h4 className="font-extrabold text-xs uppercase tracking-wider text-slate-900 dark:text-white flex items-center gap-1.5">
                  <span className="h-2 w-2 rounded-full bg-[#E2136E]" />
                  Operations & Safety
                </h4>
              </div>

              {/* Maintenance Mode */}
              <div className="space-y-2 bg-slate-50 dark:bg-slate-950 p-4 rounded-2xl border">
                <label className="flex items-center gap-2.5 cursor-pointer">
                  <input 
                    type="checkbox"
                    checked={maintenanceMode}
                    onChange={(e) => setMaintenanceMode(e.target.checked)}
                    className="h-4.5 w-4.5 accent-[#E2136E] text-white rounded border-slate-300"
                  />
                  <span className="font-bold text-slate-800 dark:text-white">Lock Maintenance Gate</span>
                </label>
                <p className="text-[10px] text-slate-400 leading-normal">
                  Locking the gate will temporarily reroute standard public checkout streams to the Secure Secured Bulletin board. Administrators retain bypass access.
                </p>
              </div>

              {/* Store Status */}
              <div className="space-y-1.5">
                <label className="text-[10px] font-mono font-bold uppercase text-slate-400 tracking-wider">Store Scheduling Mode</label>
                <select
                  value={storeStatus}
                  onChange={(e) => setStoreStatus(e.target.value as any)}
                  className="w-full bg-slate-50 dark:bg-slate-950 border py-2.5 px-3.5 rounded-xl dark:text-white focus:ring-1 focus:ring-[#E2136E]/60 outline-none"
                >
                  <option value="Open">Operational & Open</option>
                  <option value="Closed">Closed For Dispatch</option>
                  <option value="Holiday">Holiday Vacation mode</option>
                </select>
              </div>

              {/* Global Announcement */}
              <div className="space-y-1.5">
                <label className="text-[10px] font-mono font-bold uppercase text-slate-400 tracking-wider">Top Banner Announcement Message</label>
                <textarea
                  rows={4}
                  value={globalAnnouncement}
                  onChange={(e) => setGlobalAnnouncement(e.target.value)}
                  className="w-full bg-slate-50 dark:bg-slate-950 border py-2 px-3 rounded-xl dark:text-white leading-relaxed focus:ring-1 focus:ring-[#E2136E]/60 outline-none"
                  placeholder="e.g. Free dynamic delivery on cart items above 2500 tk..."
                />
              </div>

              {/* Core Admin Credentials */}
              <div className="space-y-4 bg-[#E2136E]/5 dark:bg-[#E2136E]/5 p-4 rounded-2xl border border-dashed border-[#E2136E]/30 text-left">
                <h5 className="font-extrabold text-[11px] uppercase tracking-wider text-slate-800 dark:text-neutral-200">Secure Owner Authentication Keys</h5>
                <p className="text-[10px] text-slate-400 leading-normal">
                  Override owner authentication credentials confidentiality controls.
                </p>
                <div className="space-y-2">
                  <div className="space-y-1">
                    <label className="text-[9px] font-mono font-bold uppercase text-slate-400 block">Admin Username</label>
                    <input 
                      type="text"
                      value={setsAdminUsername}
                      onChange={(e) => setSetsAdminUsername(e.target.value)}
                      className="w-full bg-white dark:bg-slate-950 border py-2 px-3 rounded-xl dark:text-white text-xs focus:ring-1 focus:ring-[#E2136E]/60 outline-none"
                      placeholder="e.g. imtiaz mahim"
                    />
                  </div>
                  <div className="space-y-1">
                    <label className="text-[9px] font-mono font-bold uppercase text-slate-400 block">Admin Password</label>
                    <input 
                      type="text"
                      value={setsAdminPassword}
                      onChange={(e) => setSetsAdminPassword(e.target.value)}
                      className="w-full bg-white dark:bg-slate-950 border py-2 px-3 rounded-xl dark:text-white text-xs focus:ring-1 focus:ring-[#E2136E]/60 outline-none"
                      placeholder="e.g. imtiazmahim"
                    />
                  </div>
                </div>
              </div>
            </div>

            {/* COLUMN 2: STORE DETAILS & DELIVERIES */}
            <div className="bg-white dark:bg-slate-900 p-6 rounded-3xl border shadow-sm space-y-5">
              <div className="border-b pb-3">
                <h4 className="font-extrabold text-xs uppercase tracking-wider text-slate-900 dark:text-white flex items-center gap-1.5">
                  <span className="h-2 w-2 rounded-full bg-[#E2136E]" />
                  Store Identity & Shipping
                </h4>
              </div>

              {/* Store Name */}
              <div className="space-y-1.5">
                <label className="text-[10px] font-mono font-bold uppercase text-slate-400 tracking-wider">Public Store Name</label>
                <input 
                  type="text"
                  required
                  value={setsStoreName}
                  onChange={(e) => setSetsStoreName(e.target.value)}
                  className="w-full bg-slate-50 dark:bg-slate-950 border py-2.5 px-3.5 rounded-xl dark:text-white focus:ring-1 focus:ring-[#E2136E]/60 outline-none"
                />
              </div>

              {/* Contact Email */}
              <div className="space-y-1.5">
                <label className="text-[10px] font-mono font-bold uppercase text-slate-400 tracking-wider">Contact Administration Email</label>
                <input 
                  type="email"
                  required
                  value={setsEmail}
                  onChange={(e) => setSetsEmail(e.target.value)}
                  className="w-full bg-slate-50 dark:bg-slate-950 border py-2.5 px-3.5 rounded-xl dark:text-white"
                />
              </div>

              {/* Contact Phone */}
              <div className="space-y-1.5">
                <label className="text-[10px] font-mono font-bold uppercase text-slate-400 tracking-wider">Logistics Contact Phone</label>
                <input 
                  type="text"
                  required
                  value={setsPhone}
                  onChange={(e) => setSetsPhone(e.target.value)}
                  className="w-full bg-slate-50 dark:bg-slate-950 border py-2.5 px-3.5 rounded-xl dark:text-white"
                />
              </div>

              {/* Delivery Fee Inside */}
              <div className="grid grid-cols-3 gap-3">
                <div className="space-y-1.5">
                  <label className="text-[9px] font-mono font-bold uppercase text-slate-400 tracking-wider">CU Campus Fee</label>
                  <input 
                    type="number"
                    min={0}
                    required
                    value={setsFeeCU}
                    onChange={(e) => setSetsFeeCU(Number(e.target.value))}
                    className="w-full bg-slate-50 dark:bg-slate-950 border py-2.5 px-2 rounded-xl dark:text-white text-center font-bold font-mono"
                  />
                </div>
                <div className="space-y-1.5">
                  <label className="text-[9px] font-mono font-bold uppercase text-slate-400 tracking-wider">Inside CTG Fee</label>
                  <input 
                    type="number"
                    min={0}
                    required
                    value={setsFeeIn}
                    onChange={(e) => setSetsFeeIn(Number(e.target.value))}
                    className="w-full bg-slate-50 dark:bg-slate-950 border py-2.5 px-2 rounded-xl dark:text-white text-center font-bold font-mono"
                  />
                </div>
                <div className="space-y-1.5">
                  <label className="text-[9px] font-mono font-bold uppercase text-slate-400 tracking-wider">Outside CTG Fee</label>
                  <input 
                    type="number"
                    min={0}
                    required
                    value={setsFeeOut}
                    onChange={(e) => setSetsFeeOut(Number(e.target.value))}
                    className="w-full bg-slate-50 dark:bg-slate-950 border py-2.5 px-2 rounded-xl dark:text-white text-center font-bold font-mono"
                  />
                </div>
              </div>

              {/* Threshold */}
              <div className="space-y-1.5">
                <label className="text-[10px] font-mono font-bold uppercase text-slate-400 tracking-wider">Free Shipping Threshold Coupon (tk)</label>
                <input 
                  type="number"
                  min={0}
                  required
                  value={setsThreshold}
                  onChange={(e) => setSetsThreshold(Number(e.target.value))}
                  className="w-full bg-slate-50 dark:bg-slate-950 border py-2.5 px-3.5 rounded-xl dark:text-white focus:ring-1 focus:ring-[#E2136E]/60 outline-none"
                />
              </div>

              {/* WhatsApp & Store Location Address */}
              <div className="space-y-3 bg-slate-50 dark:bg-slate-950 p-4 rounded-2xl border text-left">
                <h5 className="font-bold text-[11px] uppercase text-slate-700 dark:text-slate-300">WhatsApp & Physical Store Details</h5>
                <div className="space-y-2">
                  <div className="space-y-1">
                    <label className="text-[9px] font-mono font-bold uppercase text-slate-500 block">Owner WhatsApp number</label>
                    <input 
                      type="text"
                      value={setsWhatsappNumber}
                      onChange={(e) => setSetsWhatsappNumber(e.target.value)}
                      className="w-full bg-white dark:bg-slate-950 border py-2 px-3 rounded-xl dark:text-white text-xs focus:ring-1 focus:ring-[#E2136E]/60 outline-none"
                      placeholder="e.g. +8801616874083"
                    />
                  </div>
                  <div className="space-y-1">
                    <label className="text-[9px] font-mono font-bold uppercase text-slate-500 block">Physical Location Address</label>
                    <textarea 
                      rows={2}
                      value={setsStoreLocation}
                      onChange={(e) => setSetsStoreLocation(e.target.value)}
                      className="w-full bg-white dark:bg-slate-950 border py-2 px-3 rounded-xl dark:text-white text-xs focus:ring-1 focus:ring-[#E2136E]/60 outline-none leading-relaxed"
                      placeholder="Ladies Jhupri, University of Chittagong, Chattogram"
                    />
                  </div>
                </div>
              </div>
            </div>

            {/* COLUMN 3: GATEWAYS & ACCENTS */}
            <div className="bg-white dark:bg-slate-900 p-6 rounded-3xl border shadow-sm space-y-6">
              <div className="border-b pb-3">
                <h4 className="font-extrabold text-xs uppercase tracking-wider text-slate-900 dark:text-white flex items-center gap-1.5">
                  <span className="h-2 w-2 rounded-full bg-[#E2136E]" />
                  Gateways & Design layout
                </h4>
              </div>

              {/* Payment Gateways Activators */}
              <div className="space-y-3">
                <label className="text-[10px] font-mono font-bold uppercase text-slate-400 tracking-wider block">Authorized Gateway Sockets</label>
                <div className="grid grid-cols-2 gap-3">
                  <label className="flex items-center gap-2 p-3 bg-slate-50 dark:bg-slate-950 border rounded-xl cursor-pointer">
                    <input type="checkbox" checked={setsBkash} onChange={(e) => setSetsBkash(e.target.checked)} className="accent-[#E2136E]" />
                    <span className="font-bold text-slate-700 dark:text-slate-300">bKash wallet</span>
                  </label>
                  <label className="flex items-center gap-2 p-3 bg-slate-50 dark:bg-slate-950 border rounded-xl cursor-pointer">
                    <input type="checkbox" checked={setsNagad} onChange={(e) => setSetsNagad(e.target.checked)} className="accent-[#E2136E]" />
                    <span className="font-bold text-[#EC1C24]">Nagad pay</span>
                  </label>
                  <label className="flex items-center gap-2 p-3 bg-slate-50 dark:bg-slate-950 border rounded-xl cursor-pointer">
                    <input type="checkbox" checked={setsRocket} onChange={(e) => setSetsRocket(e.target.checked)} className="accent-[#E2136E]" />
                    <span className="font-bold text-[#8C3494]">Rocket API</span>
                  </label>
                  <label className="flex items-center gap-2 p-3 bg-slate-50 dark:bg-slate-950 border rounded-xl cursor-pointer">
                    <input type="checkbox" checked={setsCod} onChange={(e) => setSetsCod(e.target.checked)} className="accent-[#E2136E]" />
                    <span className="font-bold text-slate-700 dark:text-slate-300">COD courier</span>
                  </label>
                </div>
              </div>

              {/* Social Channels */}
              <div className="space-y-2">
                <label className="text-[10px] font-mono font-bold uppercase text-slate-400 tracking-wider block">Social Network URLs</label>
                <div className="space-y-2">
                  <input type="url" placeholder="Facebook URL" value={setsFacebook} onChange={(e) => setSetsFacebook(e.target.value)} className="w-full bg-slate-50 dark:bg-slate-950 border py-2 px-3 rounded-xl dark:text-white" />
                  <input type="url" placeholder="Instagram URL" value={setsInstagram} onChange={(e) => setSetsInstagram(e.target.value)} className="w-full bg-slate-50 dark:bg-slate-950 border py-2 px-3 rounded-xl dark:text-white" />
                  <input type="url" placeholder="YouTube URL" value={setsYoutube} onChange={(e) => setSetsYoutube(e.target.value)} className="w-full bg-slate-50 dark:bg-slate-950 border py-2 px-3 rounded-xl dark:text-white" />
                </div>
              </div>

              {/* Accent Color picker */}
              <div className="space-y-1.5 pb-2">
                <label className="text-[10px] font-mono font-bold uppercase text-slate-400 tracking-wider">Catalog Prime Accent Color</label>
                <p className="text-[10px] text-slate-400 leading-relaxed max-w-md">
                  <strong>Instruction:</strong> Select the master branding color of the catalogue. Once committed, buttons, badges, navigation highlights, progress strips, checkmarks, and focus rings will instantly adapt to this selected shade.
                </p>
                <div className="flex items-center gap-3">
                  <input 
                    type="color"
                    value={setsAccentColor}
                    onChange={(e) => setSetsAccentColor(e.target.value)}
                    className="w-12 h-10 border rounded cursor-pointer"
                  />
                  <span className="font-mono text-xs dark:text-white uppercase font-bold tracking-wider">{setsAccentColor}</span>
                </div>
              </div>
            </div>

            {/* HERO BANNER GRAPHICAL CONFIGURATION SECTION */}
            <div className="lg:col-span-3 bg-white dark:bg-slate-900 border rounded-3xl p-6 shadow-sm space-y-6">
              <div className="border-b pb-3 flex flex-col sm:flex-row justify-between items-start sm:items-center gap-2 text-left">
                <div>
                  <h4 className="font-extrabold text-xs uppercase tracking-wider text-slate-900 dark:text-white flex items-center gap-1.5">
                    <span className="h-2 w-2 rounded-full bg-[#E2136E]" />
                    Interactive Carousel Slideshow Banners
                  </h4>
                  <p className="text-[10px] text-slate-400 mt-1">Configure and design all 3 slideshow banners with customizable auto-intervals</p>
                </div>
                
                <div className="flex items-center gap-3 bg-slate-50 dark:bg-slate-950 p-2 rounded-xl border">
                  <label className="text-[9px] font-mono font-bold uppercase text-slate-500">Auto-loop Timer (Seconds)</label>
                  <input 
                    type="number"
                    min={1}
                    max={60}
                    required
                    value={setsSlideshowTimer}
                    onChange={(e) => setSetsSlideshowTimer(Number(e.target.value))}
                    className="w-16 bg-white dark:bg-slate-900 border py-1 px-2 rounded text-xs text-center font-bold dark:text-white"
                  />
                </div>
              </div>

              {/* Dynamic Grid of Unlimited Banners */}
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6 text-left">
                {setsCustomBanners.map((banner, idx) => {
                  const isImageOnly = !!banner.isImageOnly;
                  return (
                    <div key={banner.id || idx} className="space-y-4 p-4 bg-slate-50/70 dark:bg-slate-950/45 rounded-2xl border flex flex-col justify-between relative">
                      <div className="space-y-3">
                        <div className="border-b pb-2 flex justify-between items-center gap-2">
                          <div className="flex flex-col">
                            <h5 className="font-extrabold text-xs text-[#E2136E]">Slide Banner {idx + 1}</h5>
                            <span className="text-[9px] font-mono font-bold tracking-wide uppercase text-slate-400">
                              {isImageOnly ? "Type: Just Image" : "Type: Custom Content"}
                            </span>
                          </div>
                          {setsCustomBanners.length > 1 && (
                            <button
                              type="button"
                              onClick={() => handleDeleteBannerSlide(idx)}
                              className="text-xs text-rose-500 hover:text-rose-600 font-bold flex items-center gap-1 active:scale-95 transition-all select-none"
                              title="Remove layout slide"
                            >
                              <span>Delete</span>
                            </button>
                          )}
                        </div>
                        
                        <div className="space-y-3 text-xs">
                          {/* ONLY render text fields if NOT isImageOnly */}
                          {!isImageOnly ? (
                            <>
                              <div className="space-y-1">
                                <label className="text-[9px] font-mono uppercase text-slate-400 block font-bold">Promo Text Badge</label>
                                <input 
                                  type="text"
                                  required
                                  value={banner.promo || ""}
                                  onChange={(e) => handleUpdateBannerField(idx, "promo", e.target.value)}
                                  className="w-full bg-white dark:bg-slate-950 border py-1.5 px-3 rounded-lg text-xs dark:text-white"
                                />
                              </div>
                              <div className="space-y-1">
                                <label className="text-[9px] font-mono uppercase text-slate-400 block font-bold">Title Heading</label>
                                <input 
                                  type="text"
                                  required
                                  value={banner.title || ""}
                                  onChange={(e) => handleUpdateBannerField(idx, "title", e.target.value)}
                                  className="w-full bg-white dark:bg-slate-950 border py-1.5 px-3 rounded-lg text-xs dark:text-white font-bold"
                                />
                              </div>
                            </>
                          ) : null}

                          {/* Dual background selector */}
                          <div className="space-y-1 bg-slate-100/60 dark:bg-slate-900/40 p-2.5 rounded-xl border dark:border-slate-800">
                            <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-1">
                              <label className="text-[9px] font-mono uppercase text-slate-400 block font-bold">Image Background</label>
                              <span className="text-[9px] font-mono font-bold text-[#E2136E]">Rec size: 16:9 (e.g. 1920x1080px or 1200x500px)</span>
                            </div>
                            <div className="space-y-1.5 pt-0.5">
                              <input
                                type="text"
                                required
                                placeholder="Image URL link..."
                                value={banner.bgImage && !banner.bgImage.startsWith("data:") ? banner.bgImage : ""}
                                onChange={(e) => handleUpdateBannerField(idx, "bgImage", e.target.value)}
                                className="w-full bg-white dark:bg-slate-950 border py-1 px-2 rounded-lg text-[11px] dark:text-white"
                              />
                              <div className="flex items-center gap-2">
                                <label className="text-[9px] text-[#E2136E] font-bold bg-[#E2136E]/10 px-2 py-1 rounded cursor-pointer hover:bg-[#E2136E]/20 select-none transition-all block text-center uppercase tracking-wider flex-grow">
                                  Upload File
                                  <input
                                    type="file"
                                    accept="image/*"
                                    className="hidden"
                                    onChange={(e) => {
                                      const file = e.target.files?.[0];
                                      if (file) {
                                        compressAndResizeImage(file, 1920, 1080, (compressedBase64) => {
                                          handleUpdateBannerField(idx, "bgImage", compressedBase64);
                                        });
                                      }
                                    }}
                                  />
                                </label>
                                {banner.bgImage && (
                                  <div className="w-10 h-6 border rounded overflow-hidden flex items-center justify-center shrink-0">
                                    <img src={banner.bgImage} className="w-full h-full object-cover" />
                                  </div>
                                )}
                              </div>
                            </div>
                          </div>

                          {!isImageOnly ? (
                            <div className="space-y-1">
                              <label className="text-[9px] font-mono uppercase text-slate-400 block font-bold">Subtitle Description</label>
                              <textarea 
                                rows={2}
                                required
                                value={banner.subtitle || ""}
                                onChange={(e) => handleUpdateBannerField(idx, "subtitle", e.target.value)}
                                className="w-full bg-white dark:bg-slate-950 border py-1.5 px-3 rounded-lg text-xs dark:text-white leading-relaxed font-sans"
                              />
                            </div>
                          ) : null}

                          <div className="space-y-1">
                            <label className="text-[9px] font-mono uppercase text-slate-400 block font-bold">Target Category Link</label>
                            <input 
                              type="text"
                              required
                              placeholder="e.g. /category/electronics"
                              value={banner.categoryLink || ""}
                              onChange={(e) => handleUpdateBannerField(idx, "categoryLink", e.target.value)}
                              className="w-full bg-white dark:bg-slate-950 border py-1 px-2 rounded-lg text-xs dark:text-white"
                            />
                          </div>

                          <div className="space-y-1">
                            <label className="text-[9px] font-mono uppercase text-slate-400 block font-bold">Image Sizing Style</label>
                            <select
                              value={banner.sizingMode || "cover"}
                              onChange={(e) => handleUpdateBannerField(idx, "sizingMode", e.target.value)}
                              className="w-full bg-white dark:bg-slate-950 border py-1.5 px-2 rounded-lg text-xs dark:text-white cursor-pointer"
                            >
                              <option value="cover">Cover (Fits container, may crop sides/verticals)</option>
                              <option value="contain">Contain (Full Image - never chops any part)</option>
                            </select>
                          </div>
                        </div>
                      </div>
                    </div>
                  );
                })}

                {/* ADD NEW BANNER SLIDE TRIGGER CONTAINER CARD */}
                <div className="p-6 border-2 border-dashed border-slate-300 dark:border-slate-800 rounded-2xl flex flex-col items-center justify-center gap-4 text-center min-h-[350px] bg-slate-50/20 dark:bg-slate-900/10">
                  <div className="space-y-1">
                    <span className="font-extrabold text-xs text-slate-700 dark:text-slate-300 uppercase tracking-wider block">Add Slideshow Banner</span>
                    <p className="text-[10px] text-slate-400 max-w-[200px] mx-auto leading-relaxed">Select your preferred banner layout type to append to your slide rotation loop.</p>
                  </div>
                  
                  <div className="flex flex-col gap-2 w-full max-w-[220px]">
                    <button
                      type="button"
                      onClick={() => handleAddNewBannerSlide(true)}
                      className="w-full bg-[#E2136E]/10 hover:bg-[#E2136E]/20 text-[#E2136E] border border-[#E2136E]/25 py-2.5 px-3 rounded-xl text-[10px] font-mono font-bold tracking-wider uppercase active:scale-[97%] transition-all cursor-pointer"
                    >
                      + 1st: Just Banner Image
                    </button>
                    
                    <button
                      type="button"
                      onClick={() => handleAddNewBannerSlide(false)}
                      className="w-full bg-slate-950/5 hover:bg-slate-950/10 dark:bg-white/5 dark:hover:bg-white/10 text-slate-800 dark:text-slate-200 border border-slate-200 dark:border-slate-800 py-2.5 px-3 rounded-xl text-[10px] font-mono font-bold tracking-wider uppercase active:scale-[97%] transition-all cursor-pointer"
                    >
                      + 2nd: Custom Everything
                    </button>
                  </div>
                </div>
              </div>
            </div>

          </div>

          <div className="bg-slate-50 dark:bg-slate-950/40 p-5 rounded-3xl border flex flex-col sm:flex-row gap-4 justify-between items-start sm:items-center selection:bg-transparent">
            <span className="text-[11px] text-slate-400 leading-normal">
              Any changes made here take absolute priority and refresh live databases in Ehan's secure cache buffers instantly. Keep information accurate for secure checkouts.
            </span>
            <button
              type="button"
              onClick={handleSettingsSubmit}
              className="bg-[#E2136E] text-white font-bold text-xs px-6 py-3 rounded-2xl tracking-widest uppercase hover:opacity-90 transition shrink-0 cursor-pointer w-full sm:w-auto text-center"
            >
              Commit All Port Changes
            </button>
          </div>

        </form>
      )}



      {/* CUSTOM CONFIRM DELETION MODAL */}
      {productToDelete && (
        <div id="delete-confirmation-modal" className="fixed inset-0 z-[100000] flex justify-center items-center p-4 bg-slate-950/80 backdrop-blur-md">
          <motion.div
            initial={{ opacity: 0, scale: 0.95 }}
            animate={{ opacity: 1, scale: 1 }}
            exit={{ opacity: 0, scale: 0.95 }}
            className="bg-white dark:bg-slate-900 p-6 sm:p-8 rounded-3xl w-full max-w-md shadow-2xl border border-slate-200 dark:border-slate-800 space-y-6 text-center"
          >
            {/* Warning Icon */}
            <div className="mx-auto h-16 w-16 bg-rose-50 dark:bg-rose-950/30 text-rose-600 dark:text-rose-500 rounded-full flex items-center justify-center shadow-inner">
              <Trash2 className="h-8 w-8" />
            </div>

            {/* Content text */}
            <div className="space-y-2">
              <h3 className="text-base font-extrabold font-display uppercase tracking-wide text-slate-900 dark:text-white">
                Confirm Product Deletion
              </h3>
              <p className="text-xs text-slate-500 dark:text-slate-400 leading-relaxed">
                Are you sure you want to delete <span className="font-bold text-slate-800 dark:text-[#E2136E]">"{productToDelete.title}"</span>? This operations catalog index record will be permanently purged and cannot be undone.
              </p>
            </div>

            {/* Action Buttons */}
            <div className="flex gap-3 justify-center pt-2">
              <button
                type="button"
                onClick={() => setProductToDelete(null)}
                className="flex-1 py-3 px-4 rounded-xl border border-slate-200 dark:border-slate-800 text-slate-700 dark:text-slate-350 text-xs font-bold hover:bg-slate-50 dark:hover:bg-slate-800 transition-all cursor-pointer"
              >
                No, Keep It
              </button>
              <button
                type="button"
                onClick={confirmDelete}
                className="flex-1 py-3 px-4 rounded-xl bg-rose-600 hover:bg-rose-500 text-white text-xs font-bold transition-all shadow-md hover:shadow-rose-600/10 cursor-pointer active:scale-95"
              >
                Yes, Delete It
              </button>
            </div>
          </motion.div>
        </div>
      )}

      {/* SLIDING PRODUCT EDIT / ADD DIALOG MODAL */}
      {isFormOpen && (
        <div id="product-crud-form-modal" className="fixed inset-0 z-[99999] flex justify-center items-start overflow-y-auto p-4 sm:p-6 bg-slate-950/75 backdrop-blur-md pt-28 sm:pt-36 pb-8">
          <motion.div
            initial={{ opacity: 0, scale: 0.95 }}
            animate={{ opacity: 1, scale: 1 }}
            exit={{ opacity: 0, scale: 0.95 }}
            className="bg-white dark:bg-slate-900 p-6 sm:p-8 rounded-3xl w-full max-w-2xl shadow-2xl border dark:border-slate-800 space-y-6 my-4"
          >
            {/* Header */}
            <div className="flex justify-between items-center pb-3 border-b border-slate-100 dark:border-slate-800">
              <h3 className="text-xs sm:text-sm font-extrabold font-display uppercase tracking-wider dark:text-white">
                {editingProduct ? "Modify Product Specification SKU" : "Register Custom Product SKU"}
              </h3>
              <button
                onClick={() => setIsFormOpen(false)}
                className="p-1.5 hover:bg-slate-100 rounded-full dark:hover:bg-slate-800 transition"
              >
                <X className="h-5 w-5 dark:text-white" />
              </button>
            </div>

            {/* Form */}
            <form onSubmit={handleFormSubmit} className="grid grid-cols-1 md:grid-cols-2 gap-4 text-xs">
              
              {/* ID (locked in edit) */}
              <div className="space-y-1">
                <label className="text-[10px] uppercase font-bold text-slate-400 font-mono">Product ID SKU (Read Only)</label>
                <input
                  type="text"
                  value={formId}
                  disabled
                  className="w-full bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 py-2.5 px-3 rounded-lg font-mono tracking-wider text-slate-400"
                />
              </div>

              {/* Title */}
              <div className="space-y-1">
                <label className="text-[10px] uppercase font-bold text-slate-400 font-mono">Product Title</label>
                <input
                  type="text"
                  required
                  placeholder="e.g. Matte Finish Liquid Foundation"
                   value={formTitle}
                  onChange={(e) => setFormTitle(e.target.value)}
                  className="w-full bg-slate-50 dark:bg-slate-950 border border-slate-200 py-2.5 px-3 rounded-lg font-sans text-slate-900 dark:text-white"
                />
              </div>

              {/* Category */}
              <div className="space-y-1">
                <label className="text-[10px] uppercase font-bold text-[#E2136E] font-mono">Category Division</label>
                <select
                  required
                  value={formCategory}
                  onChange={(e) => setFormCategory(e.target.value)}
                  className="w-full bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 py-2.5 px-3 rounded-lg dark:text-white dark:bg-opacity-50 font-sans cursor-pointer focus:outline-hidden focus:ring-1 focus:ring-[#E2136E]"
                >
                  <option value="Cosmetics">Cosmetics</option>
                  <option value="Shoes">Shoes</option>
                  <option value="Beauty Products">Beauty Products</option>
                  <option value="Electronics">Electronics</option>
                  <option value="Various Essentials">Various Essentials</option>
                  {/* Dynamic fallback for other custom categories */}
                  {Array.from(new Set(products.map((p) => p.category as string).filter(Boolean)))
                    .filter((cat: string) => !["Cosmetics", "Shoes", "Beauty Products", "Electronics", "Various Essentials"].includes(cat))
                    .map((cat: string) => (
                      <option key={cat} value={cat}>{cat}</option>
                    ))}
                </select>
              </div>

              {/* Stock Quantity */}
              <div className="space-y-1">
                <label className="text-[10px] uppercase font-bold text-slate-400 font-mono">Stock Quantity</label>
                <input
                  type="number"
                  min={0}
                  required
                  value={formStock}
                  onChange={(e) => setFormStock(Number(e.target.value))}
                  className="w-full bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 py-2.5 px-3 rounded-lg font-mono dark:text-white"
                />
              </div>

              {/* Delivery Duration */}
              <div className="space-y-1">
                <label className="text-[10px] uppercase font-bold text-[#E2136E] font-mono">Delivery Duration (Input by Owner)</label>
                <input
                  type="text"
                  required
                  placeholder="e.g. delivery within 1-2 days"
                  value={formDeliveryDuration}
                  onChange={(e) => setFormDeliveryDuration(e.target.value)}
                  className="w-full bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 py-2.5 px-3 rounded-lg font-sans dark:text-white focus:outline-hidden focus:ring-1 focus:ring-[#E2136E]"
                />
              </div>

              {/* Regular Price */}
              <div className="space-y-1">
                <label className="text-[10px] uppercase font-bold text-slate-400 font-mono">Original Price (tk)</label>
                <input
                  type="number"
                  min={1}
                  required
                  value={formPrice}
                  onChange={(e) => setFormPrice(Number(e.target.value))}
                  className="w-full bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 py-2.5 px-3 rounded-lg font-mono dark:text-white"
                />
              </div>

              {/* Discount price */}
              <div className="space-y-1">
                <label className="text-[10px] uppercase font-bold text-slate-400 font-mono">Discounted Sale Price (tk)</label>
                <input
                  type="number"
                  min={1}
                  required
                  value={formDiscountPrice}
                  onChange={(e) => setFormDiscountPrice(Number(e.target.value))}
                  className="w-full bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 py-2.5 px-3 rounded-lg font-mono dark:text-white"
                />
              </div>

              {/* Product Multi-Image Representation Source */}
              <div className="space-y-4 md:col-span-2 bg-slate-50 dark:bg-slate-950/40 p-4 rounded-2xl border border-slate-100 dark:border-slate-800">
                <div className="flex justify-between items-center border-b border-slate-200/50 dark:border-slate-850 pb-2">
                  <div className="flex flex-col">
                    <span className="text-[10px] uppercase font-bold text-slate-450 font-mono">Product Gallery Images ({formImagesList.length})</span>
                    <span className="text-[9px] text-slate-400">Add multiple images. The first image will be the primary cover image.</span>
                  </div>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div className="space-y-1.5">
                    <label className="text-[9px] uppercase font-bold text-slate-400 font-mono block">Add via URL / Link</label>
                    <div className="flex gap-2">
                      <input
                        type="url"
                        placeholder="https://images.unsplash.com/..."
                        value={newImageInput}
                        onChange={(e) => setNewImageInput(e.target.value)}
                        className="w-full bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 py-2 px-3 rounded-xl text-xs font-mono dark:text-white"
                      />
                      <button
                        type="button"
                        onClick={() => {
                          if (newImageInput.trim()) {
                            setFormImagesList(prev => [...prev, newImageInput.trim()]);
                            setNewImageInput("");
                          }
                        }}
                        className="bg-slate-900 dark:bg-slate-800 hover:bg-[#E2136E] text-white text-xs font-bold px-4 py-2 rounded-xl transition-colors shrink-0 cursor-pointer"
                      >
                        Add URL
                      </button>
                    </div>
                  </div>

                  <div className="space-y-1.5">
                    <label className="text-[9px] uppercase font-bold text-slate-400 font-mono block">Upload Local Device Image</label>
                    <input
                      type="file"
                      accept="image/*"
                      onChange={(e) => {
                        const file = e.target.files?.[0];
                        if (file) {
                          compressAndResizeImage(file, 500, 500, (compressedBase64) => {
                            setFormImagesList(prev => [...prev, compressedBase64]);
                          });
                        }
                      }}
                      className="w-full text-xs text-slate-500 dark:text-slate-400 font-mono file:mr-2 file:py-1.5 file:px-3 file:rounded-xl file:border-0 file:text-[9px] file:font-bold file:bg-[#E2136E]/10 file:text-[#E2136E] hover:file:bg-[#E2136E]/20 cursor-pointer"
                    />
                  </div>
                </div>

                {/* Thumbnails grid */}
                {formImagesList.length > 0 && (
                  <div className="space-y-2 pt-2 border-t border-slate-100 dark:border-slate-800/60">
                    <span className="text-[9px] uppercase font-bold text-slate-400 font-mono block">Configured Images</span>
                    <div className="grid grid-cols-2 sm:grid-cols-4 md:grid-cols-5 gap-3">
                      {formImagesList.map((img, idx) => (
                        <div 
                          key={idx} 
                          className={`relative group bg-white dark:bg-slate-900 rounded-xl overflow-hidden border p-1.5 flex flex-col justify-between transition-all ${idx === 0 ? "border-[#E2136E] scale-102 shadow-xs" : "border-slate-200 dark:border-slate-800"}`}
                        >
                          <img 
                            src={img} 
                            alt={`Product value ${idx}`} 
                            className="h-16 w-full object-cover rounded-lg border dark:border-slate-800" 
                            referrerPolicy="no-referrer"
                          />
                          
                          {/* Image controls overlay */}
                          <div className="absolute top-2 right-2 flex gap-1">
                            <button
                              type="button"
                              onClick={() => {
                                setFormImagesList(prev => prev.filter((_, i) => i !== idx));
                              }}
                              className="p-1 bg-rose-650 hover:bg-rose-700 text-white rounded-md shrink-0 shadow-sm cursor-pointer transition-colors"
                              title="Delete Image"
                            >
                              <X className="h-3 w-3" />
                            </button>
                          </div>

                          <div className="mt-1.5 flex flex-col gap-1 items-stretch">
                            {idx === 0 ? (
                              <span className="text-[8px] bg-rose-50 text-[#E2136E] dark:bg-rose-955/40 dark:text-rose-400 text-center font-bold font-mono py-0.5 rounded-md leading-none">
                                COVER
                              </span>
                            ) : (
                              <button
                                type="button"
                                onClick={() => {
                                  // move this index to index 0
                                  setFormImagesList(prev => {
                                    const copy = [...prev];
                                    const item = copy.splice(idx, 1)[0];
                                    return [item, ...copy];
                                  });
                                }}
                                className="text-[8px] bg-slate-50 border hover:bg-slate-100 border-slate-205 dark:bg-slate-800 dark:border-slate-705 dark:text-slate-300 text-center font-bold font-mono py-0.5 rounded-md leading-none cursor-pointer"
                              >
                                Set Cover
                              </button>
                            )}
                          </div>
                        </div>
                      ))}
                    </div>
                  </div>
                )}
              </div>

              {/* Premium Product Labels Section */}
              <div className="bg-slate-100/30 dark:bg-[#070707] p-5 rounded-2xl border border-slate-200 dark:border-slate-800 md:col-span-2 space-y-4">
                <div className="border-b border-slate-200/50 dark:border-slate-850 pb-2.5">
                  <h3 className="text-sm font-extrabold text-[#E2136E] uppercase tracking-wider font-mono flex items-center gap-2">
                    🏷️ Product Labels & Badging System
                  </h3>
                  <p className="text-[10px] text-slate-400 mt-1">
                    Manage manual administrative promotion labels and configure metrics that automatically trigger smart machine labels.
                  </p>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
                  
                  {/* LEFT COLUMN: MANUAL ADMINISTRATIVE LABELS */}
                  <div className="space-y-3.5 bg-white dark:bg-[#0a0a0a] p-4 rounded-xl border border-slate-200/50 dark:border-slate-800/80">
                    <div>
                      <h4 className="text-[11px] font-extrabold text-[#E2136E] uppercase tracking-wider font-display">
                        Manual Labels (Admin Controlled Checkboxes)
                      </h4>
                      <p className="text-[9px] text-slate-400">
                        Check to assign these badges instantly to the product.
                      </p>
                    </div>

                    <div className="grid grid-cols-1 gap-2.5 pt-1">
                      {/* Sale Label Checkbox */}
                      <label className="flex items-center gap-2.5 cursor-pointer select-none bg-slate-50 dark:bg-slate-900/50 p-2.5 rounded-xl border border-slate-200/40 dark:border-slate-800 hover:border-rose-300 dark:hover:border-rose-950 transition-all">
                        <input
                          type="checkbox"
                          checked={formIsSaleBadge}
                          onChange={(e) => setFormIsSaleBadge(e.target.checked)}
                          className="rounded border-slate-300 text-[#E2136E] h-4.5 w-4.5 accent-[#E2136E]"
                        />
                        <div className="flex flex-col">
                          <span className="text-xs font-bold text-slate-755 dark:text-slate-200">💸 Sale Badge</span>
                          <span className="text-[9px] text-slate-405">Applies discounted price label</span>
                        </div>
                      </label>

                      {/* Featured Choice Checkbox */}
                      <label className="flex items-center gap-2.5 cursor-pointer select-none bg-slate-50 dark:bg-slate-900/50 p-2.5 rounded-xl border border-slate-200/40 dark:border-slate-800 hover:border-[#E2136E]/40 dark:hover:border-[#E2136E]/20 transition-all">
                        <input
                          type="checkbox"
                          checked={formFeatured}
                          onChange={(e) => setFormFeatured(e.target.checked)}
                          className="rounded border-slate-300 text-[#E2136E] h-4.5 w-4.5 accent-[#E2136E]"
                        />
                        <div className="flex flex-col">
                          <span className="text-xs font-bold text-slate-755 dark:text-slate-200">⭐ Featured Choice</span>
                          <span className="text-[9px] text-slate-405">Shows in home slider banner lists</span>
                        </div>
                      </label>

                      {/* Trending Item Checkbox */}
                      <label className="flex items-center gap-2.5 cursor-pointer select-none bg-slate-50 dark:bg-slate-900/50 p-2.5 rounded-xl border border-slate-200/40 dark:border-slate-800 hover:border-amber-300 dark:hover:border-amber-950 transition-all">
                        <input
                          type="checkbox"
                          checked={formIsTrendingBadge}
                          onChange={(e) => setFormIsTrendingBadge(e.target.checked)}
                          className="rounded border-slate-300 text-[#E2136E] h-4.5 w-4.5 accent-[#E2136E]"
                        />
                        <div className="flex flex-col">
                          <span className="text-xs font-bold text-slate-755 dark:text-slate-200">🔥 Trending Item Badge</span>
                          <span className="text-[9px] text-slate-405">Owner-designated trending product</span>
                        </div>
                      </label>

                      {/* Best Seller Checkbox */}
                      <label className="flex items-center gap-2.5 cursor-pointer select-none bg-slate-50 dark:bg-slate-900/50 p-2.5 rounded-xl border border-slate-200/40 dark:border-slate-800 hover:border-yellow-350 dark:hover:border-yellow-950 transition-all">
                        <input
                          type="checkbox"
                          checked={formIsBestSellerBadge}
                          onChange={(e) => setFormIsBestSellerBadge(e.target.checked)}
                          className="rounded border-slate-300 text-[#E2136E] h-4.5 w-4.5 accent-[#E2136E]"
                        />
                        <div className="flex flex-col">
                          <span className="text-xs font-bold text-slate-755 dark:text-slate-200">🏆 Best Seller Badge</span>
                          <span className="text-[9px] text-slate-405">Owner-designated top selling item</span>
                        </div>
                      </label>
                    </div>
                  </div>

                  {/* RIGHT COLUMN: SYSTEM-CONTROLLED AUTOMATED LABELS */}
                  <div className="space-y-4 bg-white dark:bg-[#0a0a0a] p-4 rounded-xl border border-slate-200/50 dark:border-slate-800/80">
                    <div>
                      <h4 className="text-[11px] font-extrabold text-slate-700 dark:text-slate-300 uppercase tracking-wider font-display">
                        Automatic Labels (System Controlled)
                      </h4>
                      <p className="text-[9px] text-slate-400">
                        Determined by machine learning parameters and timeline logic. Non-editable manually.
                      </p>
                    </div>

                    <div className="space-y-3 pt-1">
                      {/* 1. New Arrival Indicator with date picker */}
                      <div className="space-y-1">
                        <div className="flex justify-between text-[10px] items-center">
                          <span className="font-bold text-slate-500 font-mono flex items-center gap-1">
                            🆕 New Arrival
                          </span>
                          {/* Live calculation banner inside Admin dashboard! */}
                          {(() => {
                            const today = new Date();
                            const createdDate = new Date(formCreatedAt);
                            const diffTime = today.getTime() - createdDate.getTime();
                            const diffDays = Math.floor(diffTime / (1000 * 60 * 60 * 24));
                            const isActive = diffDays >= 0 && diffDays < 30;
                            return isActive ? (
                              <span className="bg-emerald-500/10 text-emerald-500 text-[9px] font-bold px-1.5 py-0.5 rounded-md border border-emerald-500/10">
                                ACTIVE ({30 - diffDays} days left)
                              </span>
                            ) : (
                              <span className="bg-slate-100 text-slate-400 text-[9px] font-bold px-1.5 py-0.5 rounded-md border dark:bg-slate-900 dark:text-slate-600">
                                EXPIRED (Created {Math.max(0, diffDays)} days ago)
                              </span>
                            );
                          })()}
                        </div>
                        <input
                          type="date"
                          value={formCreatedAt}
                          onChange={(e) => setFormCreatedAt(e.target.value)}
                          className="w-full bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 py-1.5 px-3 rounded-lg text-xs dark:text-white"
                        />
                      </div>

                    </div>
                  </div>

                </div>
              </div>

              {/* Color Variants (Interactive Staff Creator) */}
              <div className="space-y-2.5 bg-slate-100/50 dark:bg-[#070707] p-4.5 rounded-2xl border border-slate-205 dark:border-slate-800 md:col-span-2">
                <div className="flex justify-between items-center border-b border-slate-205 dark:border-slate-850 pb-2">
                  <div className="flex flex-col">
                    <span className="text-[11px] font-extrabold text-[#E2136E] uppercase tracking-wider font-mono">
                      Color Variant Palette
                    </span>
                    <span className="text-[10px] text-slate-400">
                      Add custom product shades using picker/hex. Name auto-generates magically.
                    </span>
                  </div>
                  <span className="bg-[#E2136E]/10 text-[#E2136E] text-[10px] font-mono font-bold px-2 py-0.5 rounded-full">
                    {colorVariantsList.length} defined
                  </span>
                </div>

                {/* Sub-Form for picking color */}
                <div className="space-y-4 border-t border-slate-200/40 dark:border-slate-800/40 pt-3.5">
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    {/* Choose Hex/Picker */}
                    <div className="space-y-1">
                      <label className="text-[9px] uppercase font-bold text-slate-400 font-mono block">Choose Hex/Picker Color</label>
                      <div className="flex items-center gap-2">
                        <div className="relative w-10 h-10 rounded-xl overflow-hidden border border-slate-200 dark:border-slate-800 shrink-0 cursor-pointer">
                          <input
                            type="color"
                            value={pickerHex}
                            onChange={(e) => handlePickerHexChange(e.target.value)}
                            className="absolute inset-0 w-[150%] h-[150%] -translate-x-[15%] -translate-y-[15%] cursor-pointer border-0 outline-hidden p-0"
                          />
                        </div>
                        <input
                          type="text"
                          maxLength={7}
                          placeholder="#ffffff"
                          value={pickerHex}
                          onChange={(e) => {
                            const val = e.target.value;
                            setPickerHex(val);
                            if (val.length === 7 && val.startsWith("#")) {
                              setPickerName(getNearestColorName(val));
                            }
                          }}
                          className="w-full bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 py-2.5 px-3 rounded-xl font-mono text-xs text-slate-800 dark:text-white"
                        />
                      </div>
                    </div>

                    {/* Variant Name Input */}
                    <div className="space-y-1">
                      <label className="text-[9px] uppercase font-bold text-slate-400 font-mono block">Variant Name</label>
                      <input
                        type="text"
                        placeholder="e.g. Royal Ocean"
                        value={pickerName}
                        onChange={(e) => setPickerName(e.target.value)}
                        className="w-full bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 py-2.5 px-3 rounded-xl text-xs font-semibold text-slate-800 dark:text-white"
                      />
                    </div>
                  </div>

                  {/* Dedicated variant image option */}
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4 bg-slate-50 dark:bg-[#030303] p-3.5 rounded-xl border border-slate-200/50 dark:border-slate-850">
                    <div className="space-y-1">
                      <label className="text-[9px] uppercase font-bold text-slate-400 font-mono block">Variant Image Option A: Paste URL</label>
                      <input
                        type="url"
                        placeholder="https://images.unsplash.com/... (Color-specific image)"
                        value={pickerColorImage}
                        onChange={(e) => setPickerColorImage(e.target.value)}
                        className="w-full bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 py-2 px-3 rounded-xl text-xs font-mono dark:text-white"
                      />
                    </div>

                    <div className="space-y-1">
                      <label className="text-[9px] uppercase font-bold text-slate-400 font-mono block">Variant Image Option B: Device Upload</label>
                      <input
                        type="file"
                        accept="image/*"
                        onChange={(e) => {
                          const file = e.target.files?.[0];
                          if (file) {
                            compressAndResizeImage(file, 500, 500, (compressedBase64) => {
                              setPickerColorImage(compressedBase64);
                            });
                          }
                        }}
                        className="w-full text-xs text-slate-500 font-mono file:mr-2 file:py-1 file:px-2.5 file:rounded-lg file:border-0 file:text-[9px] file:font-semibold file:bg-[#E2136E]/10 file:text-[#E2136E]"
                      />
                    </div>

                    {pickerColorImage && (
                      <div className="md:col-span-2 flex items-center gap-2 bg-white dark:bg-slate-950 p-1.5 rounded-lg border dark:border-slate-800">
                        <img 
                          src={pickerColorImage} 
                          alt="Variant preview" 
                          className="h-10 w-10 object-cover rounded-md border dark:border-slate-800" 
                          referrerPolicy="no-referrer"
                        />
                        <span className="text-[9px] text-slate-400 font-mono truncate max-w-sm sm:max-w-md">
                          Dedicated image configured successfully
                        </span>
                        <button 
                          type="button" 
                          onClick={() => setPickerColorImage("")}
                          className="ml-auto text-[9px] text-rose-500 hover:underline px-2"
                        >
                          Clear
                        </button>
                      </div>
                    )}
                  </div>

                  {/* Trigger addition */}
                  <div className="flex justify-end">
                    <button
                      type="button"
                      onClick={() => {
                        if (!pickerHex.startsWith("#") || pickerHex.length < 4) return;
                        const finalName = pickerName.trim() || getNearestColorName(pickerHex);
                        // Prevent duplicates
                        const isExist = colorVariantsList.some(item => item.hex.toLowerCase() === pickerHex.toLowerCase());
                        if (isExist) return; 
                        
                        setColorVariantsList(prev => [...prev, { name: finalName, hex: pickerHex, imageUrl: pickerColorImage }]);
                        setPickerColorImage("");
                      }}
                      className="bg-slate-900 dark:bg-slate-800 hover:bg-[#E2136E] text-white py-2 px-5 rounded-xl text-xs font-bold transition-all cursor-pointer shadow-sm flex items-center gap-1.5 active:scale-95 duration-100"
                    >
                      <Plus className="h-4 w-4" />
                      Add Color Variant
                    </button>
                  </div>
                </div>

                {/* Sub-Section: Visualized Tag swatches of added colors */}
                {colorVariantsList.length > 0 ? (
                  <div className="flex gap-2.5 flex-wrap border-t border-slate-100 dark:border-slate-800 pt-3">
                    {colorVariantsList.map((item, idx) => (
                      <div
                        key={idx}
                        className="flex items-center gap-2 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 px-3 py-1.5 rounded-xl shadow-xs"
                      >
                        <span
                          className="w-3.5 h-3.5 rounded-full border border-black/15 shrink-0"
                          style={{ backgroundColor: item.hex }}
                        />
                        {item.imageUrl && (
                          <img 
                            src={item.imageUrl} 
                            alt="" 
                            className="w-5 h-5 rounded-md object-cover border border-slate-150 dark:border-slate-850 shrink-0" 
                            referrerPolicy="no-referrer"
                          />
                        )}
                        <div className="flex flex-col text-[10px]">
                          <span className="font-bold text-slate-800 dark:text-slate-150 leading-tight">
                            {item.name}
                          </span>
                          <span className="font-mono text-[8px] text-slate-400 lowercase leading-none">
                            {item.hex}
                          </span>
                        </div>
                        <button
                          type="button"
                          onClick={() => {
                            setColorVariantsList(prev => prev.filter((_, i) => i !== idx));
                          }}
                          className="p-1 hover:bg-rose-50 dark:hover:bg-rose-950/20 text-slate-400 hover:text-rose-500 rounded-lg transition-colors shrink-0 cursor-pointer"
                        >
                          <X className="h-3 w-3" />
                        </button>
                      </div>
                    ))}
                  </div>
                ) : (
                  <div className="text-center py-4 bg-white/20 dark:bg-black/10 rounded-xl border border-dashed border-slate-200 dark:border-slate-800">
                    <span className="text-[10px] text-slate-400 font-mono">
                      No custom color variants defined for this item yet.
                    </span>
                  </div>
                )}
              </div>

              {/* Size & Dimension Options (Interactive UI Creator) */}
              <div className="space-y-2.5 bg-slate-100/50 dark:bg-[#070707] p-4.5 rounded-2xl border border-slate-205 dark:border-slate-800 md:col-span-2">
                <div className="flex justify-between items-center border-b border-slate-205 dark:border-slate-850 pb-2">
                  <div className="flex flex-col">
                    <span className="text-[11px] font-extrabold text-[#E2136E] uppercase tracking-wider font-mono">
                      Size & Dimension Options
                    </span>
                    <span className="text-[10px] text-slate-405 dark:text-slate-400">
                      Define multi-size ranges (e.g. "S", "M", "L" or "32 oz" or "EU 42") and optional extra surcharges.
                    </span>
                  </div>
                  <span className="bg-[#E2136E]/10 text-[#E2136E] text-[10px] font-mono font-bold px-2 py-0.5 rounded-full">
                    {sizeVariantsList.length} defined
                  </span>
                </div>

                {/* Sub-Form for picking sizes */}
                <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 items-end">
                  {/* Left Column: Size / Sizing Name input */}
                  <div className="space-y-1 sm:col-span-1">
                    <label className="text-[9px] uppercase font-bold text-slate-400 font-mono block">Size / Option Name</label>
                    <input
                      type="text"
                      placeholder="e.g. EU 41, Large, 50ml"
                      value={pickerSizeName}
                      onChange={(e) => setPickerSizeName(e.target.value)}
                      className="w-full bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 py-2.5 px-3 rounded-xl text-xs font-semibold text-slate-800 dark:text-white"
                    />
                  </div>

                  {/* Middle Column: Extra price surcharge */}
                  <div className="space-y-1 sm:col-span-1">
                    <label className="text-[9px] uppercase font-bold text-slate-400 font-mono block">Price Surcharge (tk)</label>
                    <input
                      type="number"
                      placeholder="0 (e.g. +300 or -150)"
                      value={pickerSizeExtra === 0 ? "" : pickerSizeExtra}
                      onChange={(e) => setPickerSizeExtra(Number(e.target.value))}
                      className="w-full bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 py-2.5 px-3 rounded-xl text-xs font-mono text-slate-800 dark:text-white"
                    />
                  </div>

                  {/* Right Column: Add button */}
                  <div className="sm:col-span-1">
                    <button
                      type="button"
                      onClick={() => {
                        const sName = pickerSizeName.trim();
                        if (!sName) return;
                        // Prevent duplicates
                        const isExist = sizeVariantsList.some(item => item.name.toLowerCase() === sName.toLowerCase());
                        if (isExist) return;

                        setSizeVariantsList(prev => [...prev, { name: sName, extra: Number(pickerSizeExtra) || 0 }]);
                        setPickerSizeName("");
                        setPickerSizeExtra(0);
                      }}
                      className="w-full bg-slate-900 dark:bg-slate-800 hover:bg-[#E2136E] text-white py-2.5 px-4 rounded-xl text-xs font-bold transition-all cursor-pointer shadow-sm flex items-center justify-center gap-1.5 active:scale-95 duration-100"
                    >
                      <Plus className="h-4 w-4" />
                      Add Size
                    </button>
                  </div>
                </div>

                {/* Sub-Section: Visualized Tag swatches of added sizes */}
                {sizeVariantsList.length > 0 ? (
                  <div className="flex gap-2.5 flex-wrap border-t border-slate-100 dark:border-slate-800 pt-3">
                    {sizeVariantsList.map((item, idx) => (
                      <div
                        key={idx}
                        className="flex items-center gap-2 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 px-3 py-1.5 rounded-xl shadow-xs"
                      >
                        <div className="flex flex-col text-[10px]">
                          <span className="font-bold text-slate-800 dark:text-slate-150 leading-tight">
                            {item.name}
                          </span>
                          <span className="font-mono text-[8px] text-slate-400 leading-none">
                            {item.extra === 0 ? "No extra charge" : `${item.extra > 0 ? `+${item.extra}` : item.extra} tk`}
                          </span>
                        </div>
                        <button
                          type="button"
                          onClick={() => {
                            setSizeVariantsList(prev => prev.filter((_, i) => i !== idx));
                          }}
                          className="p-1 hover:bg-rose-50 dark:hover:bg-rose-950/20 text-slate-400 hover:text-rose-500 rounded-lg transition-colors shrink-0 cursor-pointer"
                        >
                          <X className="h-3 w-3" />
                        </button>
                      </div>
                    ))}
                  </div>
                ) : (
                  <div className="text-center py-4 bg-white/20 dark:bg-black/10 rounded-xl border border-dashed border-slate-200 dark:border-slate-800">
                    <span className="text-[10px] text-slate-400 font-mono">
                      No custom size variants defined for this item yet.
                    </span>
                  </div>
                )}
              </div>



              {/* Description */}
              <div className="space-y-1 md:col-span-2">
                <label className="text-[10px] uppercase font-bold text-slate-400 font-mono">Detailed Product Description</label>
                <textarea
                  rows={3}
                  required
                  placeholder="Experience high-end premium quality specifications..."
                  value={formDescription}
                  onChange={(e) => setFormDescription(e.target.value)}
                  className="w-full bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 py-2.5 px-3 rounded-lg font-sans dark:text-white leading-relaxed"
                />
              </div>

              {/* Description Overview Tab Input */}
              <div className="space-y-1 md:col-span-2">
                <label className="text-[10px] uppercase font-bold text-[#E2136E] font-mono tracking-wider flex items-center gap-1">
                  <span>ℹ️ Tab: Description Overview</span>
                  <span className="text-[9px] text-slate-460 font-mono font-medium lowercase italic">(optional - defaults to system highlights if empty)</span>
                </label>
                <textarea
                  rows={2}
                  placeholder="Input custom highlights or extra details for this product. If kept empty, a standard certified highlight card will be rendered."
                  value={formDescriptionOverview}
                  onChange={(e) => setFormDescriptionOverview(e.target.value)}
                  className="w-full bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 py-2.5 px-3 rounded-lg font-sans dark:text-white leading-relaxed"
                />
              </div>

              {/* Technical Specifications Tab Input */}
              <div className="space-y-1 md:col-span-2">
                <label className="text-[10px] uppercase font-bold text-[#E2136E] font-mono tracking-wider flex items-center gap-1">
                  <span>📄 Tab: Technical Specifications</span>
                  <span className="text-[9px] text-slate-460 font-mono font-medium lowercase italic">(optional - defaults to professional category specs if empty)</span>
                </label>
                <textarea
                  rows={2}
                  placeholder={`Input spec items line by line, e.g.\nMaterial: Authentic Raw Premium Elements\nOrigin: Internationally Sourced`}
                  value={formTechSpecs}
                  onChange={(e) => setFormTechSpecs(e.target.value)}
                  className="w-full bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 py-2.5 px-3 rounded-lg font-sans dark:text-white leading-relaxed"
                />
              </div>

              {/* Shipping & Return Terms Tab Input */}
              <div className="space-y-1 md:col-span-2">
                <label className="text-[10px] uppercase font-bold text-[#E2136E] font-mono tracking-wider flex items-center gap-1">
                  <span>🚚 Tab: Shipping & Return Terms</span>
                  <span className="text-[9px] text-slate-460 font-mono font-medium lowercase italic">(optional - defaults to standard express terms if empty)</span>
                </label>
                <textarea
                  rows={2}
                  placeholder="Input custom logistics, return window schedules or parameters. If kept empty, standard global store terms will remain."
                  value={formShippingReturns}
                  onChange={(e) => setFormShippingReturns(e.target.value)}
                  className="w-full bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 py-2.5 px-3 rounded-lg font-sans dark:text-white leading-relaxed"
                />
              </div>

              {/* HOME BANNER PROMOTIONAL UPDATE SETTINGS PANEL */}
              <div className="md:col-span-2 space-y-4 bg-[#E2136E]/5 dark:bg-[#E2136E]/10 p-5 rounded-3xl border border-[#E2136E]/20">
                <div className="flex items-center justify-between">
                  <label className="flex items-center gap-2.5 cursor-pointer select-none">
                    <input
                      type="checkbox"
                      checked={formAddToBanner}
                      onChange={(e) => setFormAddToBanner(e.target.checked)}
                      className="rounded border-slate-300 text-[#E2136E] h-4 w-4 accent-[#E2136E]"
                    />
                    <span className="font-extrabold text-[#E2136E] uppercase tracking-wider text-xs">Add/Set Product in Homepage Hero Banner Slider</span>
                  </label>
                </div>

                {formAddToBanner && (
                  <div className="space-y-4 pt-3 border-t border-[#E2136E]/15 animate-fade-in text-xs">
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                      {/* Banner slot index selector */}
                      <div className="space-y-1">
                        <label className="text-[10px] uppercase font-bold text-slate-500 block font-mono">Select Carousel Banner Slide Number</label>
                        <select
                          value={formBannerIndex}
                          onChange={(e) => setFormBannerIndex(Number(e.target.value))}
                          className="w-full bg-white dark:bg-slate-900 border py-2 px-3 rounded-lg dark:text-white"
                        >
                          {setsCustomBanners.map((cb, idx) => (
                            <option key={idx} value={idx}>Slide {idx + 1} ({cb.title || "Untitled Slide"})</option>
                          ))}
                          <option value={setsCustomBanners.length}>+ Append as a brand new Carousel Slide</option>
                        </select>
                      </div>

                      {/* Banner layout choice */}
                      <div className="space-y-1">
                        <label className="text-[10px] uppercase font-bold text-slate-500 block font-mono">Banner Layout style design</label>
                        <select
                          value={formBannerStyle}
                          onChange={(e) => setFormBannerStyle(e.target.value as any)}
                          className="w-full bg-white dark:bg-slate-900 border py-2 px-3 rounded-lg dark:text-white"
                        >
                          <option value="auto">Auto-generate with Ehan's Default Design Layout</option>
                          <option value="custom">Create Custom Edited Banner Style</option>
                        </select>
                      </div>
                    </div>

                    {formBannerStyle === "custom" && (
                      <div className="space-y-3 p-3 bg-white dark:bg-slate-900 rounded-2xl border border-slate-200 dark:border-slate-800">
                        <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                          {/* Custom promo */}
                          <div className="space-y-1">
                            <label className="text-[9px] uppercase font-bold text-slate-400 font-mono">Custom Slide Promo Badge</label>
                            <input 
                              type="text" 
                              placeholder="e.g. CELESTIAL BECOMINGS"
                              value={formBannerPromo}
                              onChange={(e) => setFormBannerPromo(e.target.value)}
                              className="w-full bg-slate-50 dark:bg-slate-950 border border-slate-200 py-1.5 px-3 rounded-lg dark:text-white"
                            />
                          </div>
                          {/* Custom title */}
                          <div className="space-y-1">
                            <label className="text-[9px] uppercase font-bold text-slate-400 font-mono font-sans">Custom Slide Hero Title</label>
                            <input 
                              type="text" 
                              placeholder="e.g. Damascus RETINOL SHIELD"
                              value={formBannerTitle}
                              onChange={(e) => setFormBannerTitle(e.target.value)}
                              className="w-full bg-slate-50 dark:bg-slate-950 border border-slate-200 py-1.5 px-3 rounded-lg dark:text-white font-bold"
                            />
                          </div>
                        </div>

                        {/* Custom subtitle */}
                        <div className="space-y-1">
                          <label className="text-[9px] uppercase font-bold text-slate-400 font-mono block">Custom Subtitle Description Slogan</label>
                          <textarea
                            rows={2}
                            placeholder="Unlock premium Damascus face polish skin structures..."
                            value={formBannerSubtitle}
                            onChange={(e) => setFormBannerSubtitle(e.target.value)}
                            className="w-full bg-slate-50 dark:bg-slate-950 border border-slate-200 py-1.5 px-3 rounded-lg dark:text-white font-sans"
                          />
                        </div>

                        {/* Custom Banner Background Source Choice */}
                        <div className="space-y-2 bg-slate-50 dark:bg-slate-950/40 p-3 rounded-xl border border-slate-200 dark:border-slate-800">
                          <span className="text-[9px] uppercase font-mono font-bold text-slate-400 block">Custom Banner Image Resource</span>
                          <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                            {/* URL Source */}
                            <div className="space-y-1">
                              <label className="text-[9px] text-slate-400 font-sans block">Link / Image URL</label>
                              <input
                                type="url"
                                placeholder="https://images.unsplash.com/..."
                                value={formBannerImage && !formBannerImage.startsWith("data:") ? formBannerImage : ""}
                                onChange={(e) => setFormBannerImage(e.target.value)}
                                className="w-full bg-white dark:bg-slate-900 border py-1.5 px-3 rounded-lg text-xs dark:text-white font-mono"
                              />
                            </div>
                            {/* File source uploader */}
                            <div className="space-y-1">
                              <label className="text-[9px] text-slate-400 font-sans block">Or Choose from Device Storage</label>
                              <input
                                type="file"
                                accept="image/*"
                                onChange={(e) => {
                                  const file = e.target.files?.[0];
                                  if (file) {
                                    compressAndResizeImage(file, 800, 800, (compressedBase64) => {
                                      setFormBannerImage(compressedBase64);
                                    });
                                  }
                                }}
                                className="w-full text-[11px] text-slate-500 dark:text-slate-400 font-mono cursor-pointer"
                              />
                            </div>
                          </div>
                        </div>
                      </div>
                    )}
                  </div>
                )}
              </div>

              {/* Bottom Buttons */}
              <div className="md:col-span-2 pt-4 border-t border-slate-100 dark:border-slate-800 flex gap-3">
                <button
                  type="button"
                  onClick={() => setIsFormOpen(false)}
                  className="w-full py-3 px-4 rounded-xl border text-slate-700 dark:text-slate-300 text-xs font-bold dark:border-slate-800 hover:bg-slate-50 dark:hover:bg-slate-800"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="w-full bg-[#E2136E] text-white py-3 px-4 rounded-xl text-xs font-extrabold uppercase tracking-widest transition shadow cursor-pointer hover:opacity-90"
                >
                  Save Specification SKU
                </button>
              </div>

            </form>
          </motion.div>
        </div>
      )}

    </div>
  );
}
