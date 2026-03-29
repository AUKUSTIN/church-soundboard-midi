import { createClient } from "@supabase/supabase-js";

// This check prevents the app from crashing if env variables are missing during build
const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL || "";
const supabaseAnonKey = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY || "";

if (!supabaseUrl || !supabaseAnonKey) {
  console.warn("Supabase credentials missing. Check your Environment Variables.");
}

export const supabase = createClient(supabaseUrl, supabaseAnonKey);