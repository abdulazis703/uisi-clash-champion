import React, { useState } from 'react';
import { Lock, LogIn, ShieldAlert, Settings, AlertCircle } from 'lucide-react';
import { verifyPin } from '../lib/api';

export default function LoginPanitia({ targetRole = 'admin', onSuccess }) {
  const [pin, setPin] = useState('');
  const [loading, setLoading] = useState(false);
  const [errorMsg, setErrorMsg] = useState('');

  const isSuperadminTarget = targetRole === 'superadmin';

  const handleSubmit = async (e) => {
    e.preventDefault();
    const cleanPin = pin.trim();
    if (!cleanPin) {
      setErrorMsg('Masukkan PIN terlebih dahulu');
      return;
    }

    setLoading(true);
    setErrorMsg('');
    try {
      const res = await verifyPin(cleanPin);
      if (!res?.valid) {
        setErrorMsg(res?.error || 'PIN tidak cocok');
        return;
      }

      if (isSuperadminTarget && res.role !== 'superadmin') {
        setErrorMsg('Akses ditolak: Halaman ini khusus Superadmin');
        return;
      }

      if (onSuccess) {
        onSuccess({
          pin: cleanPin,
          accountId: res.account_id,
          nama: res.nama,
          role: res.role,
        });
      }
    } catch (err) {
      setErrorMsg(err.message || 'Gagal memverifikasi PIN');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div
      className="relative min-h-[calc(100dvh-3rem)] w-full flex flex-col justify-center items-center px-4 py-8 text-text bg-cover bg-center bg-fixed"
      style={{ backgroundImage: "url('/assets/bg-display.webp')" }}
    >
      <div
        className="fixed inset-0 pointer-events-none z-0"
        style={{ backgroundColor: 'rgba(11, 8, 9, 0.62)' }}
      />

      <div className="relative z-10 w-full max-w-md rounded-2xl backdrop-blur-md bg-[#141012]/90 border border-[#3A2A2D] p-6 sm:p-8 shadow-2xl flex flex-col gap-5">
        <div className="flex flex-col items-center text-center gap-2">
          <div className="w-14 h-14 rounded-2xl bg-red-600/20 border border-red-600/40 flex items-center justify-center text-red-400 mb-1">
            {isSuperadminTarget ? (
              <ShieldAlert className="w-7 h-7" />
            ) : (
              <Settings className="w-7 h-7" />
            )}
          </div>
          <span className="font-headline text-xs uppercase tracking-widest text-red-300">
            UCC 2027 · Akses Panitia
          </span>
          <h1 className="font-headline text-2xl sm:text-3xl uppercase tracking-wide text-text">
            {isSuperadminTarget ? 'Masuk Superadmin' : 'Masuk Admin'}
          </h1>
          <p className="text-xs text-muted max-w-xs">
            {isSuperadminTarget
              ? 'Masukkan PIN Superadmin untuk mengatur kunci jawaban, aturan babak, dan finalisasi hasil.'
              : 'Masukkan PIN Admin untuk mengelola ronde, pengiriman, dan memantau hasil peserta.'}
          </p>
        </div>

        <form onSubmit={handleSubmit} className="flex flex-col gap-4">
          <div className="flex flex-col gap-1.5">
            <label htmlFor="panitia-pin" className="text-xs font-semibold text-text">
              PIN {isSuperadminTarget ? 'Superadmin' : 'Admin'}
            </label>
            <div className="relative">
              <div className="absolute inset-y-0 left-0 pl-3.5 flex items-center pointer-events-none text-muted">
                <Lock className="w-4 h-4" />
              </div>
              <input
                id="panitia-pin"
                type="password"
                autoFocus
                value={pin}
                onChange={(e) => {
                  setPin(e.target.value);
                  setErrorMsg('');
                }}
                placeholder="Masukkan PIN..."
                className="w-full pl-10 pr-4 py-3 rounded-xl bg-black-700 border border-line text-text font-headline text-lg tracking-[0.25em] placeholder:tracking-normal placeholder:text-sm placeholder-muted/50 focus:border-red-500 focus:outline-none"
              />
            </div>
          </div>

          {errorMsg && (
            <div className="p-3 rounded-xl bg-red-700/25 border border-red-600/50 text-red-300 text-xs flex items-center gap-2">
              <AlertCircle className="w-4 h-4 shrink-0" />
              <span>{errorMsg}</span>
            </div>
          )}

          <button
            type="submit"
            disabled={loading}
            className="w-full py-3.5 rounded-xl bg-red-600 hover:bg-red-500 active:scale-[0.99] disabled:opacity-50 text-white font-headline text-base tracking-wider uppercase transition-all shadow-[0_0_24px_rgba(200,16,46,0.35)] flex items-center justify-center gap-2"
          >
            <LogIn className="w-4 h-4" />
            <span>{loading ? 'Memverifikasi...' : 'Masuk'}</span>
          </button>
        </form>
      </div>
    </div>
  );
}
