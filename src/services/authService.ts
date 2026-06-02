import { supabase, isSupabaseConfigured } from "./supabaseClient";
import { CustomerAccount, SavedAddress } from "../types";

export const authService = {
  async signUp(email: string, name: string, phone: string, passwordString: string): Promise<CustomerAccount> {
    if (isSupabaseConfigured) {
      const { data, error } = await supabase.auth.signUp({
        email,
        password: passwordString,
        options: {
          data: {
            full_name: name,
            phone: phone,
          },
        },
      });

      if (error) throw new Error(error.message);
      if (!data.user) throw new Error("Sign up completed but no user session was generated.");

      // Sync custom public.users table as well
      const { error: profileError } = await supabase.from("users").insert([
        {
          id: data.user.id,
          full_name: name,
          email: email,
          phone: phone,
          role: "customer",
        },
      ]);
      if (profileError) console.error("Profile sync warning:", profileError.message);

      return {
        id: data.user.id,
        email,
        name,
        phone,
        avatar: "https://images.unsplash.com/photo-1544005313-94ddf0286df2?auto=format&fit=crop&q=80&w=200",
        savedAddresses: [],
        loyaltyPoints: 100, // Sign up bonus
        referralCode: `EHAN-${Math.random().toString(36).substring(2, 8).toUpperCase()}`,
        searchHistory: [],
        viewedProductIds: [],
      };
    } else {
      // Local fallback
      return {
        id: `mock-user-${Date.now()}`,
        email,
        name,
        phone,
        avatar: "https://images.unsplash.com/photo-1544005313-94ddf0286df2?auto=format&fit=crop&q=80&w=200",
        savedAddresses: [],
        loyaltyPoints: 100,
        referralCode: `EHAN-${Math.random().toString(36).substring(2, 8).toUpperCase()}`,
        searchHistory: [],
        viewedProductIds: [],
      };
    }
  },

  async login(emailOrPhone: string, passwordString: string): Promise<CustomerAccount> {
    if (isSupabaseConfigured) {
      const { data, error } = await supabase.auth.signInWithPassword({
        email: emailOrPhone,
        password: passwordString,
      });

      if (error) throw new Error(error.message);
      if (!data.user) throw new Error("Incorrect login credentials.");

      // Fetch accompanying public.users details
      const { data: userProfile, error: profileErr } = await supabase
        .from("users")
        .select("*")
        .eq("id", data.user.id)
        .single();

      if (profileErr) {
        console.error("Profile fetch error:", profileErr.message);
      }

      // Fetch saved address lists
      const { data: addresses, error: addrErr } = await supabase
        .from("addresses")
        .select("*")
        .eq("user_id", data.user.id);

      const savedAddresses: SavedAddress[] = (addresses || []).map((addr: any) => ({
        id: addr.id,
        name: addr.name,
        phone: addr.phone,
        district: addr.district,
        area: addr.area,
        postalCode: addr.postal_code || "",
        fullAddress: addr.full_address,
        isDefault: addr.is_default,
      }));

      return {
        id: data.user.id,
        email: data.user.email || emailOrPhone,
        name: userProfile?.full_name || data.user.user_metadata?.full_name || "Customer Account",
        phone: userProfile?.phone || data.user.user_metadata?.phone || "",
        avatar: userProfile?.avatar_url || "https://images.unsplash.com/photo-1544005313-94ddf0286df2?auto=format&fit=crop&q=80&w=200",
        savedAddresses,
        loyaltyPoints: 250,
        referralCode: `EHAN-${data.user.id.substring(0, 5).toUpperCase()}`,
        searchHistory: [],
        viewedProductIds: [],
      };
    } else {
      // Local Fallback triggered matching simulated accounts
      throw new Error("No remote DB key configured. Fallback to Local context accounts.");
    }
  },

  async updateProfile(userId: string, name: string, phone: string, avatarUrl?: string): Promise<void> {
    if (isSupabaseConfigured) {
      const { error } = await supabase
        .from("users")
        .update({
          full_name: name,
          phone: phone,
          avatar_url: avatarUrl,
        })
        .eq("id", userId);

      if (error) throw new Error(error.message);
    }
  },

  async saveAddress(userId: string, address: Omit<SavedAddress, "id"> & { id?: string }): Promise<SavedAddress> {
    if (isSupabaseConfigured) {
      if (address.id) {
        // Update
        const { error } = await supabase
          .from("addresses")
          .update({
            name: address.name,
            phone: address.phone,
            district: address.district,
            area: address.area,
            postal_code: address.postalCode,
            full_address: address.fullAddress,
            is_default: address.isDefault,
          })
          .eq("id", address.id);

        if (error) throw new Error(error.message);
        return address as SavedAddress;
      } else {
        // Insert
        const { data, error } = await supabase
          .from("addresses")
          .insert([
            {
              user_id: userId,
              name: address.name,
              phone: address.phone,
              district: address.district,
              area: address.area,
              postal_code: address.postalCode,
              full_address: address.fullAddress,
              is_default: address.isDefault,
            },
          ])
          .select()
          .single();

        if (error) throw new Error(error.message);
        return {
          id: data.id,
          name: data.name,
          phone: data.phone,
          district: data.district,
          area: data.area,
          postalCode: data.postal_code || "",
          fullAddress: data.full_address,
          isDefault: data.is_default,
        };
      }
    } else {
      return {
        id: address.id || `addr-${Date.now()}`,
        ...address,
      };
    }
  },

  async deleteAddress(addressId: string): Promise<void> {
    if (isSupabaseConfigured) {
      const { error } = await supabase.from("addresses").delete().eq("id", addressId);
      if (error) throw new Error(error.message);
    }
  },
};
