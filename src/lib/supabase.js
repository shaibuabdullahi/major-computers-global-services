
import { createClient } from "@supabase/supabase-js";

// Read the public Supabase credentials from environment variables.
const supabaseUrl = import.meta.env.VITE_SUPABASE_URL;
const supabasePublishableKey = import.meta.env.VITE_SUPABASE_PUBLISHABLE_KEY;

// Stop execution if the required credentials are missing.
if (!supabaseUrl || !supabasePublishableKey) {
  throw new Error("Supabase environment variables are missing.");
}

// Create one reusable Supabase client.
export const supabase = createClient(
  supabaseUrl,
  supabasePublishableKey
);

// Test communication with the Supabase database.
export async function testSupabaseConnection() {
  const { error } = await supabase
    .from("services")
    .select("id")
    .limit(1);

  if (error) {
    console.error("Supabase connection failed:", error.message);
    return false;
  }

  console.log("Supabase connection successful!");
  return true;
}
