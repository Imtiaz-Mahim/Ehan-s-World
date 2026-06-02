import { supabase, isSupabaseConfigured } from "./supabaseClient";

export const wishlistService = {
  async getWishlistProductIds(userId: string): Promise<string[]> {
    if (isSupabaseConfigured) {
      const { data, error } = await supabase
        .from("wishlist_items")
        .select("product_id")
        .eq("user_id", userId);

      if (error) {
        console.error("Failed to load wishlist:", error.message);
        return [];
      }
      return (data || []).map((w: any) => w.product_id);
    }
    return [];
  },

  async toggleWishlist(userId: string, productId: string, isNowWishlisted: boolean): Promise<void> {
    if (isSupabaseConfigured) {
      if (isNowWishlisted) {
        await supabase
          .from("wishlist_items")
          .insert([{ user_id: userId, product_id: productId }]);
      } else {
        await supabase
          .from("wishlist_items")
          .delete()
          .match({ user_id: userId, product_id: productId });
      }
    }
  },
};
