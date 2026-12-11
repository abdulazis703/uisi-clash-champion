import React, { useState, useEffect } from 'react';
import { RefreshCw } from 'lucide-react';
import { checkSupabaseConnection } from '../lib/supabase';

export default function SupabaseStatusBadge({ compact = false }) {
  const [status, setStatus] = useState({
    checking: true,
    connected: false,
    latencyMs: null,
    error: null,
  });

  const runCheck = async () => {
    setStatus((prev) => ({ ...prev, checking: true }));
    const res = await checkSupabaseConnection();
    setStatus({
      checking: false,
      connected: res.connected,
      latencyMs: res.latencyMs ?? null,
      error: res.error ?? null,
    });
  };

  useEffect(() => {
    runCheck();
  }, []);

  if (status.checking) {
    return (
      <div className="inline-flex items-center gap-2 px-3 py-1 rounded-lg bg-black-700 border border-line text-xs text-muted">
        <span className="w-2 h-2 rounded-full bg-warn animate-pulse" />
        <span>Memeriksa Supabase...</span>
      </div>
    );
  }

  if (status.connected) {
    return (
      <button
        type="button"
        onClick={runCheck}
        title="Klik untuk uji ulang koneksi Supabase"
        className="inline-flex items-center gap-2 px-3 py-1 rounded-lg bg-ok-bg border border-ok/30 text-xs text-ok font-medium hover:bg-ok/20 transition-colors"
      >
        <span className="w-2 h-2 rounded-full bg-ok" />
        <span>
          {compact
            ? `Supabase OK (${status.latencyMs}ms)`
            : `Supabase Terhubung · ${status.latencyMs}ms`}
        </span>
      </button>
    );
  }

  return (
    <button
      type="button"
      onClick={runCheck}
      title={status.error || 'Koneksi Supabase gagal. Klik untuk coba lagi'}
      className="inline-flex items-center gap-2 px-3 py-1 rounded-lg bg-red-700/25 border border-red-600/50 text-xs text-red-300 font-medium hover:bg-red-700/40 transition-colors max-w-xs"
    >
      <span className="w-2 h-2 rounded-full bg-red-500 shrink-0" />
      <span className="truncate">
        Supabase Gagal{status.error ? `: ${status.error}` : ''}
      </span>
      <RefreshCw className="w-3 h-3 shrink-0" />
    </button>
  );
}
