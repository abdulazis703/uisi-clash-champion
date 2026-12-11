import { createClient, SupabaseClient } from '@supabase/supabase-js';

const supabaseUrl = import.meta.env.VITE_SUPABASE_URL || '';
const supabaseAnonKey = import.meta.env.VITE_SUPABASE_ANON_KEY || '';

export const isConfigured = Boolean(supabaseUrl && supabaseAnonKey);

export const supabase: SupabaseClient = createClient(
  supabaseUrl || 'https://placeholder.supabase.co',
  supabaseAnonKey || 'placeholder-key',
  {
    auth: {
      persistSession: true,
      autoRefreshToken: true,
    },
    realtime: {
      params: {
        eventsPerSecond: 10,
      },
    },
  }
);

export interface ConnectionCheckResult {
  connected: boolean;
  latencyMs?: number;
  error?: string;
}

/**
 * Verifies live connectivity to Supabase PostgreSQL by running a lightweight read query.
 */
export async function checkSupabaseConnection(): Promise<ConnectionCheckResult> {
  if (!isConfigured) {
    return {
      connected: false,
      error: 'VITE_SUPABASE_URL atau VITE_SUPABASE_ANON_KEY belum diatur di web/.env',
    };
  }

  const start = performance.now();
  try {
    const { error } = await supabase.from('prodi').select('id').limit(1);
    const latencyMs = Math.round(performance.now() - start);
    if (error) {
      return {
        connected: false,
        latencyMs,
        error: error.message,
      };
    }
    return {
      connected: true,
      latencyMs,
    };
  } catch (err) {
    return {
      connected: false,
      error: err instanceof Error ? err.message : 'Gagal terhubung ke Supabase',
    };
  }
}
