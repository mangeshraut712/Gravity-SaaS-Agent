import { createBrowserClient } from '@supabase/ssr';

// Fallback values keep the build from failing if env vars are missing.
// In real deployments you must set the proper Supabase URL and anon key.
const supabaseUrl =
  process.env.NEXT_PUBLIC_SUPABASE_URL || 'http://localhost:54321';
const supabaseAnonKey =
  process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY || 'public-anon-key';

// Cookie storage, matching createSupabaseServerClient. The plain supabase-js
// client keeps the session in localStorage, which the server auth gate cannot see.
export const supabaseClient = createBrowserClient(supabaseUrl, supabaseAnonKey);
