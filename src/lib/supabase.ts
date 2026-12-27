import { createClient, type SupabaseClient } from "@supabase/supabase-js"
import type { Database } from "../types/database.types"

let client: SupabaseClient<Database> | undefined

export function getSupabaseClient() {
  if (client) return client

  const url = import.meta.env.VITE_SUPABASE_URL
  const key = import.meta.env.VITE_SUPABASE_ANON_KEY
  if (!url || !key) {
    throw new Error("Configure VITE_SUPABASE_URL and VITE_SUPABASE_ANON_KEY to connect TodoForge.")
  }

  client = createClient<Database>(url, key)
  return client
}
