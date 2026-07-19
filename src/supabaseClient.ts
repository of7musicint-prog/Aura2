/// <reference types="vite/client" />
import { createClient } from "@supabase/supabase-js";

const supabaseUrl = (import.meta.env.VITE_SUPABASE_URL || "").trim();
const supabaseAnonKey = (import.meta.env.VITE_SUPABASE_ANON_KEY || "").trim();

export const supabase = (supabaseUrl && supabaseAnonKey)
  ? createClient(supabaseUrl, supabaseAnonKey, {
      auth: {
        persistSession: true,
        autoRefreshToken: true,
        detectSessionInUrl: true
      }
    })
  : null;

if (supabase) {
  console.log("[AURA MINING CLIENT] Supabase Cloud client initialized successfully.");
} else {
  console.log("[AURA MINING CLIENT] Supabase credentials not configured in browser. Operating with robust local secure session fallback.");
}
