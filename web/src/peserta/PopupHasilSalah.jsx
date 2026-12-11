import React from 'react';
import { Clock, RotateCcw } from 'lucide-react';

export default function PopupHasilSalah({
  remainingSeconds = 32,
  onClose,
}) {
  return (
    <div className="fixed inset-0 z-50 bg-black-900/85 backdrop-blur-md flex items-center justify-center p-4">
      {/* Modal Card */}
      <div className="w-full max-w-sm rounded-2xl p-6 bg-black-800/95 border border-line relative overflow-hidden flex flex-col items-center text-center shadow-2xl">
        {/* Subtle Decorative Top Ambient Glow Strip */}
        <div className="absolute top-0 left-0 right-0 h-1 bg-gradient-to-r from-transparent via-red-600 to-transparent opacity-80" />

        {/* Pulse Alert Icon */}
        <div className="relative mb-3 flex items-center justify-center w-24 h-24">
          <div className="absolute inset-0 rounded-full bg-red-600/20 blur-xl animate-pulse" />
          <img
            src="/assets/icon-salah.webp"
            alt="Jawaban Salah"
            className="w-full h-full object-contain relative z-10 drop-shadow-[0_0_16px_rgba(200,16,46,0.45)]"
          />
        </div>

        {/* Headline */}
        <h2 className="font-headline text-2xl uppercase text-text font-bold tracking-wide mb-1.5">
          Belum Tepat
        </h2>

        {/* Explanatory Hint (Answer & Delta completely hidden per strict specs) */}
        <p className="text-xs text-muted mb-5 px-3 leading-relaxed">
          Coba lagi selagi waktu masih ada. Periksa kembali integrasi dan evaluasi batas limit nilai.
        </p>

        {/* Mini Timer Reminder (only shown if remainingSeconds is provided) */}
        {remainingSeconds != null && (
          <div className="w-full bg-black-700 rounded-xl py-2.5 px-4 mb-6 flex items-center justify-between border border-line">
            <div className="flex items-center gap-2">
              <Clock className="w-4 h-4 text-red-500 animate-spin" style={{ animationDuration: '4s' }} />
              <span className="text-xs text-muted font-medium">Sisa Jendela Waktu</span>
            </div>
            <div className="flex items-baseline gap-1">
              <span className="font-headline text-lg font-bold text-red-300 tabular-nums">
                00:{remainingSeconds < 10 ? `0${remainingSeconds}` : remainingSeconds}
              </span>
              <span className="text-[10px] text-muted">dtk</span>
            </div>
          </div>
        )}

        {/* Retry Button */}
        <button
          type="button"
          onClick={onClose}
          className="w-full py-3.5 rounded-xl bg-red-600 hover:bg-red-500 active:scale-[0.98] text-white font-headline text-base tracking-wider uppercase transition-all shadow-[0_0_20px_rgba(200,16,46,0.35)] flex items-center justify-center gap-2"
        >
          <RotateCcw className="w-4 h-4" />
          <span>Coba Hitung Ulang</span>
        </button>
      </div>
    </div>
  );
}
