import { supabase, isSupabaseConfigured } from "./supabaseClient";
import { CartItem, Product } from "../types";

export const cartService = {
  async getCartItems(userId: string): Promise<CartItem[]> {
    if (isSupabaseConfigured) {
      const { data, error } = await supabase
        .from("cart_items")
        .select(`
          quantity,
          products (
            id,
            title,
            description,
            price,
            discount_price,
            thumbnail,
            stock_quantity
          )
        `)
        .eq("user_id", userId);

      if (error) {
        console.error("Failed to load user cart:", error.message);
        return [];
      }

      return (data || [])
        .filter((item: any) => item.products)
        .map((item: any) => {
          const dbProduct = item.products;
          const mappedProduct: Product = {
            id: dbProduct.id,
            title: dbProduct.title,
            category: "Apparel",
            description: dbProduct.description,
            price: Number(dbProduct.price),
            discountPrice: Number(dbProduct.discount_price),
            rating: 4.8,
            reviewCount: 30,
            stockQuantity: dbProduct.stock_quantity,
            images: [dbProduct.thumbnail],
            featured: false,
            trending: false,
            badge: dbProduct.discount_price < dbProduct.price ? "Sale" : "",
            inStock: dbProduct.stock_quantity > 0,
          };

          return {
            product: mappedProduct,
            quantity: item.quantity,
          };
        });
    }
    return [];
  },

  async syncCartItem(userId: string, productId: string, qty: number): Promise<void> {
    if (isSupabaseConfigured) {
      if (qty <= 0) {
        await supabase
          .from("cart_items")
          .delete()
          .match({ user_id: userId, product_id: productId });
      } else {
        const { data } = await supabase
          .from("cart_items")
          .select("id")
          .match({ user_id: userId, product_id: productId });

        if (data && data.length > 0) {
          // Update
          await supabase
            .from("cart_items")
            .update({ quantity: qty })
            .match({ user_id: userId, product_id: productId });
        } else {
          // Insert
          await supabase
            .from("cart_items")
            .insert([{ user_id: userId, product_id: productId, quantity: qty }]);
        }
      }
    }
  },

  async clearUserCart(userId: string): Promise<void> {
    if (isSupabaseConfigured) {
      await supabase.from("cart_items").delete().eq("user_id", userId);
    }
  },
};
