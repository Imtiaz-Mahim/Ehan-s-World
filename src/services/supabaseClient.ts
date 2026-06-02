import { createClient } from "@supabase/supabase-js";

// Retrieve environment credentials securely
const supabaseUrl = (import.meta as any).env.VITE_SUPABASE_URL || "";
const supabaseAnonKey = (import.meta as any).env.VITE_SUPABASE_ANON_KEY || "";

export const isSupabaseConfigured = Boolean(supabaseUrl && supabaseAnonKey);

// Safely lazy-initialize Supabase client
export const supabase = isSupabaseConfigured
  ? createClient(supabaseUrl, supabaseAnonKey)
  : (null as any);

if (!isSupabaseConfigured) {
  console.warn(
    "⚠️ EHAN'S WORLD: Supabase configuration keys (VITE_SUPABASE_URL & VITE_SUPABASE_ANON_KEY) are not set. The application is running in fault-tolerant Local Database Storage. Configure setting secrets to mount live PostgreSQL!"
  );
}
