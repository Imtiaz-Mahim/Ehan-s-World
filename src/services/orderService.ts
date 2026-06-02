import { supabase, isSupabaseConfigured } from "./supabaseClient";
import { Order, CartItem, CustomerInfo } from "../types";

export const orderService = {
  async getOrders(userId?: string): Promise<Order[]> {
    if (isSupabaseConfigured && userId) {
      const { data, error } = await supabase
        .from("orders")
        .select(`
          *,
          order_items (
            *,
            products (
              id,
              title,
              price,
              discount_price,
              thumbnail
            )
          )
        `)
        .eq("user_id", userId);

      if (error) {
        console.error("Failed to load user orders:", error.message);
        return [];
      }

      return (data || []).map((ord: any) => this.mapRowToOrder(ord));
    }
    return [];
  },

  async placeOrder(
    userId: string | null,
    customerInfo: CustomerInfo,
    shippingZone: "Inside Chattogram" | "Outside Chattogram",
    shippingCost: number,
    subtotal: number,
    totalPayable: number,
    paymentMethod: "Cash on Delivery" | "bKash" | "Nagad" | "Rocket",
    walletNumber: string | undefined,
    transactionId: string | undefined,
    items: CartItem[],
    couponCode?: string,
    discountValue?: number
  ): Promise<Order> {
    const trackingId = `EHAN-ORD-${Math.floor(10000 + Math.random() * 90000)}`;
    const estimatedArrival =
      shippingZone === "Inside Chattogram"
        ? new Date(Date.now() + 48 * 3600 * 1000).toISOString().split("T")[0]
        : new Date(Date.now() + 96 * 3600 * 1000).toISOString().split("T")[0];

    const orderData: Omit<Order, "items"> & { items?: CartItem[] } = {
      id: `remote-ord-${Math.random().toString(36).substring(3, 11)}`,
      customerInfo,
      shippingMethod: {
        zone: shippingZone,
        cost: shippingCost,
        days: shippingZone === "Inside Chattogram" ? "1-2 days" : "3-5 days",
      },
      subtotal,
      deliveryCharge: shippingCost,
      totalPayable,
      paymentMethod,
      paymentDetails: {
        walletNumber,
        transactionId,
      },
      status: "Processing" as const,
      date: new Date().toISOString().split("T")[0],
      estimatedArrival,
      couponApplied: couponCode,
      discountValue,
    };

    if (isSupabaseConfigured) {
      // 1. Save main order row
      const { data: dbOrder, error: orderErr } = await supabase
        .from("orders")
        .insert([
          {
            user_id: userId,
            tracking_id: trackingId,
            payment_method: paymentMethod,
            payment_status: paymentMethod === "Cash on Delivery" ? "Pending" : "Paid",
            delivery_status: "Processing",
            subtotal,
            delivery_fee: shippingCost,
            discount_amount: discountValue || 0,
            total_amount: totalPayable,
            shipping_address: customerInfo,
            estimated_delivery: estimatedArrival,
            coupon_applied: couponCode || null,
          },
        ])
        .select()
        .single();

      if (orderErr) throw new Error(orderErr.message);

      // 2. Save detailed order items
      const orderItems = items.map((cartItem) => ({
        order_id: dbOrder.id,
        product_id: cartItem.product.id,
        quantity: cartItem.quantity,
        unit_price: cartItem.product.discountPrice,
        variant_data: { title: cartItem.product.title },
      }));

      const { error: itemsErr } = await supabase.from("order_items").insert(orderItems);
      if (itemsErr) console.error("Order items save error:", itemsErr.message);

      return {
        ...orderData,
        id: dbOrder.id,
        items,
        date: dbOrder.created_at?.split("T")[0] || orderData.date,
      };
    }

    return {
      ...orderData,
      id: `ord-${Date.now()}`,
      items,
    };
  },

  async updateOrderStatus(orderId: string, status: Order["status"]): Promise<void> {
    if (isSupabaseConfigured) {
      const { error } = await supabase
        .from("orders")
        .update({ delivery_status: status })
        .eq("id", orderId);

      if (error) throw new Error(error.message);
    }
  },

  mapRowToOrder(row: any): Order {
    const mappedItems: CartItem[] = (row.order_items || []).map((itm: any) => {
      const dbProduct = itm.products;
      return {
        product: {
          id: dbProduct?.id || itm.product_id,
          title: dbProduct?.title || itm.variant_data?.title || "Product item",
          price: Number(dbProduct?.price || itm.unit_price),
          discountPrice: Number(dbProduct?.discount_price || itm.unit_price),
          rating: 4.5,
          reviewCount: 1,
          stockQuantity: 10,
          images: [dbProduct?.thumbnail || ""],
          featured: false,
          trending: false,
          badge: "",
          inStock: true,
        },
        quantity: itm.quantity,
      };
    });

    return {
      id: row.id,
      items: mappedItems,
      customerInfo: row.shipping_address as CustomerInfo,
      shippingMethod: {
        zone: row.delivery_fee === 60 ? "Inside Chattogram" : "Outside Chattogram",
        cost: Number(row.delivery_fee),
        days: row.delivery_fee === 60 ? "1-2 days" : "3-5 days",
      },
      subtotal: Number(row.subtotal),
      deliveryCharge: Number(row.delivery_fee),
      totalPayable: Number(row.total_amount),
      paymentMethod: row.payment_method as any,
      status: row.delivery_status as any,
      date: row.created_at?.split("T")[0] || new Date().toISOString().split("T")[0],
      estimatedArrival: row.estimated_delivery || "",
    };
  },
};
