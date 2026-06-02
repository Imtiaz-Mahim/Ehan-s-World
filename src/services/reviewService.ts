import { supabase, isSupabaseConfigured } from "./supabaseClient";

export const reviewService = {
  async addReview(userId: string, productId: string, rating: number, comment: string): Promise<void> {
    if (isSupabaseConfigured) {
      const { error } = await supabase.from("reviews").insert([
        {
          user_id: userId,
          product_id: productId,
          rating,
          comment,
        },
      ]);
      if (error) throw new Error(error.message);
    }
  },
};
