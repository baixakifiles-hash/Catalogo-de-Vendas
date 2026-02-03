import { createClient } from '@supabase/supabase-js';
import type { Database } from './database.types';

const supabaseUrl = import.meta.env.VITE_SUPABASE_URL;
const supabaseAnonKey = import.meta.env.VITE_SUPABASE_ANON_KEY;
export const storeId = import.meta.env.VITE_STORE_ID || 'default';

if (!supabaseUrl || !supabaseAnonKey) {
  throw new Error('Missing Supabase environment variables');
}

export const supabase = createClient<Database>(supabaseUrl, supabaseAnonKey, {
  global: {
    headers: {
      'x-store-id': storeId,
    },
  },
});

export async function setStoreContext() {
  try {
    await supabase.rpc('set_store_context' as any, { p_store_id: storeId });
  } catch (error) {
    console.warn('Could not set store context:', error);
  }
}

export function getStoreId() {
  return storeId;
}
