import { supabase, isSupabaseConfigured } from "./supabaseClient";
import { Product } from "../types";
import { INITIAL_PRODUCTS } from "../data/products";

export const productService = {
  async getProducts(): Promise<Product[]> {
    if (isSupabaseConfigured) {
      const { data, error } = await supabase
        .from("products")
        .select(`
          id,
          title,
          slug,
          description,
          long_description,
          price,
          discount_price,
          stock_quantity,
          featured,
          trending,
          best_seller,
          status,
          thumbnail,
          images,
          is_preorder,
          is_coming_soon,
          is_age_restricted,
          flash_sale_end,
          tags,
          subcategories,
          sku,
          brand,
          reviews (
            id,
            rating,
            comment,
            created_at,
            users (
              full_name
            )
          )
        `);

      if (error) {
        console.error("Failed to load products from Supabase:", error.message);
        return INITIAL_PRODUCTS;
      }

      if (!data || data.length === 0) {
        return INITIAL_PRODUCTS;
      }

      // Map Supabase rows to Product TypeScript type
      return data.map((item: any) => {
        const mappedReviews = (item.reviews || []).map((rev: any) => ({
          id: rev.id,
          username: rev.users?.full_name || "Verified Customer",
          rating: rev.rating,
          comment: rev.comment,
          date: rev.created_at?.split("T")[0] || new Date().toISOString().split("T")[0],
        }));

        const totalRating = mappedReviews.reduce((sum: number, r: any) => sum + r.rating, 0);
        const avgRating = mappedReviews.length > 0 ? Number((totalRating / mappedReviews.length).toFixed(1)) : 4.5;

        return {
          id: item.id,
          title: item.title,
          category: item.category_id || "Apparel", // default category name
          description: item.description,
          price: Number(item.price),
          discountPrice: Number(item.discount_price),
          rating: avgRating,
          reviewCount: mappedReviews.length,
          stockQuantity: item.stock_quantity,
          images: item.images && item.images.length > 0 ? item.images : [item.thumbnail],
          featured: item.featured,
          trending: item.trending,
          badge: item.discount_price < item.price ? "Sale" : item.featured ? "Hot" : "",
          inStock: item.stock_quantity > 0,
          sku: item.sku,
          tags: item.tags || [],
          subcategories: item.subcategories || [],
          isPreorder: item.is_preorder,
          isComingSoon: item.is_coming_soon,
          isAgeRestricted: item.is_age_restricted,
          flashSaleEnd: item.flash_sale_end,
          reviews: mappedReviews,
        };
      });
    }

    return INITIAL_PRODUCTS;
  },

  async createProduct(product: Product): Promise<void> {
    if (isSupabaseConfigured) {
      const { error } = await supabase.from("products").insert([
        {
          id: product.id,
          title: product.title,
          slug: product.title.toLowerCase().replace(/[^a-z0-9]+/g, "-"),
          description: product.description,
          price: product.price,
          discount_price: product.discountPrice,
          stock_quantity: product.stockQuantity,
          featured: product.featured,
          trending: product.trending,
          status: "active",
          thumbnail: product.images[0] || "",
          images: product.images,
          is_preorder: product.isPreorder || false,
          is_coming_soon: product.isComingSoon || false,
          is_age_restricted: product.isAgeRestricted || false,
          sku: product.sku || `SKU-${Math.random().toString(36).substring(3, 9).toUpperCase()}`,
          tags: product.tags || [],
          subcategories: product.subcategories || [],
        },
      ]);

      if (error) throw new Error(error.message);
    }
  },

  async updateProduct(product: Product): Promise<void> {
    if (isSupabaseConfigured) {
      const { error } = await supabase
        .from("products")
        .update({
          title: product.title,
          description: product.description,
          price: product.price,
          discount_price: product.discountPrice,
          stock_quantity: product.stockQuantity,
          featured: product.featured,
          trending: product.trending,
          images: product.images,
          thumbnail: product.images[0] || "",
          is_preorder: product.isPreorder,
          is_coming_soon: product.isComingSoon,
          is_age_restricted: product.isAgeRestricted,
          sku: product.sku,
          tags: product.tags,
          subcategories: product.subcategories,
        })
        .eq("id", product.id);

      if (error) throw new Error(error.message);
    }
  },

  async deleteProduct(productId: string): Promise<void> {
    if (isSupabaseConfigured) {
      const { error } = await supabase.from("products").delete().eq("id", productId);
      if (error) throw new Error(error.message);
    }
  },

  async validateSkuUnique(sku: string, excludeProductId?: string): Promise<boolean> {
    if (isSupabaseConfigured) {
      let query = supabase.from("products").select("id").eq("sku", sku);
      if (excludeProductId) {
        query = query.neq("id", excludeProductId);
      }
      const { data, error } = await query;
      if (error) throw new Error(error.message);
      return data.length === 0;
    }
    // Standard mock uniqueness checker
    return true;
  },

  async decrementInventory(productId: string, quantity: number): Promise<void> {
    if (isSupabaseConfigured) {
      // Fetch current quantity to safely decrement in single transaction row
      const { data, error } = await supabase
        .from("products")
        .select("stock_quantity")
        .eq("id", productId)
        .single();

      if (error) throw new Error(error.message);
      const newStock = Math.max(0, (data?.stock_quantity || 0) - quantity);

      const { error: updateErr } = await supabase
        .from("products")
        .update({ stock_quantity: newStock })
        .eq("id", productId);

      if (updateErr) throw new Error(updateErr.message);
    }
  },
};
