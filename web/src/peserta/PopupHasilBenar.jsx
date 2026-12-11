import React from 'react';
import { Trophy, Timer, Check, ArrowRight } from 'lucide-react';

export default function PopupHasilBenar({
  rank = 4,
  waktu = '12,48',
  onClose,
}) {
  return (
    <div className="fixed inset-0 z-50 bg-black-900/85 backdrop-blur-md flex items-center justify-center p-4">
      {/* Success Celebration Card */}
      <div className="relative w-full max-w-sm bg-black-800/95 border border-line rounded-2xl p-6 flex flex-col items-center text-center shadow-[0_16px_40px_-8px_rgba(0,0,0,0.8),0_0_32px_-4px_rgba(200,16,46,0.25)] overflow-hidden">
        {/* Subtle Decorative Top Red Glow Arc */}
        <div className="absolute -top-16 left-1/2 -translate-x-1/2 w-48 h-24 bg-red-600/30 rounded-full blur-2xl pointer-events-none" />

        {/* Celebration Icon */}
        <div className="relative mb-2 flex items-center justify-center w-24 h-24">
          <div className="absolute inset-0 rounded-full bg-emerald-500/20 blur-xl scale-110" />
          <img
            src="/assets/icon-benar.webp"
            alt="Jawaban Benar"
            className="w-full h-full object-contain relative z-10 drop-shadow-[0_0_16px_rgba(74,222,128,0.35)]"
          />
        </div>

        {/* Badge Lolos Status Preview */}
        <div className="h-10 w-auto relative flex items-center justify-center mb-3">
          <img
            src="/assets/badge-lolos.webp"
            alt="Lencana Status Lolos"
            className="h-full w-auto object-contain"
          />
        </div>

        {/* Title */}
        <h2 className="font-headline text-2xl sm:text-3xl uppercase tracking-wide text-text mb-1">
          Jawaban Tepat
        </h2>
        <p className="text-xs text-muted mb-5">
          Jawaban Anda berhasil diverifikasi oleh server arena
        </p>

        {/* Highlight Score & Rank Container */}
        <div className="grid grid-cols-2 gap-3 w-full mb-6">
          <div className="flex flex-col items-center p-3 rounded-xl bg-black-700/80 border border-line">
            <span className="text-[11px] font-headline uppercase text-muted tracking-wider flex items-center gap-1 mb-1">
              <Trophy className="w-3.5 h-3.5 text-ok" />
              Peringkat
            </span>
            <span className="font-headline text-3xl font-bold text-ok tabular-nums">
              #{rank < 10 ? `0${rank}` : rank}
            </span>
            <span className="text-[10px] text-muted">Sementara</span>
          </div>

          <div className="flex flex-col items-center p-3 rounded-xl bg-black-700/80 border border-line">
            <span className="text-[11px] font-headline uppercase text-muted tracking-wider flex items-center gap-1 mb-1">
              <Timer className="w-3.5 h-3.5 text-red-300" />
              Waktu
            </span>
            <span className="font-headline text-3xl font-bold text-text tabular-nums">
              {waktu}
            </span>
            <span className="text-[10px] text-muted">Detik</span>
          </div>
        </div>

        {/* Action Button */}
        <button
          type="button"
          onClick={onClose}
          className="w-full py-3.5 rounded-xl bg-red-600 hover:bg-red-500 active:scale-[0.98] text-white font-headline text-base tracking-wider uppercase transition-all shadow-[0_0_20px_rgba(200,16,46,0.35)] flex items-center justify-center gap-2"
        >
          <span>Lanjutkan Memantau</span>
          <ArrowRight className="w-4 h-4" />
        </button>
      </div>
    </div>
  );
}
