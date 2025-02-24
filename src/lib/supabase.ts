import { createClient } from '@supabase/supabase-js';
import type { Database } from '../types/supabase';

const supabaseUrl = import.meta.env.VITE_SUPABASE_URL;
const supabaseAnonKey = import.meta.env.VITE_SUPABASE_ANON_KEY;

if (!supabaseUrl || !supabaseAnonKey) {
  throw new Error('Missing Supabase environment variables');
}

export const supabase = createClient<Database>(supabaseUrl, supabaseAnonKey, {
  auth: {
    persistSession: true,
    autoRefreshToken: true,
  },
  global: {
    headers: {
      'Content-Type': 'application/json',
    },
  },
});

// Add error handling helper
export const handleSupabaseError = (error: unknown) => {
  if (error instanceof Error) {
    return {
      message: error.message,
      details: error.toString(),
      hint: 'Please check your connection and try again',
      code: 'FETCH_ERROR'
    };
  }
  return {
    message: 'An unknown error occurred',
    details: String(error),
    hint: 'Please try again later',
    code: 'UNKNOWN_ERROR'
  };
};