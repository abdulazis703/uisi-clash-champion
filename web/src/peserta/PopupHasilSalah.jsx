import React from 'react';
import { Clock, RotateCcw } from 'lucide-react';
import Avatar from '../components/Avatar';

export default function PopupHasilSalah({
  participant = {
    id: 1,
    nama: 'Peserta',
    prodi: 'UISI',
    foto_path: null,
  },
  remainingSeconds = 32,
  onClose,
}) {
  return (
    <div className="fixed inset-0 z-50 bg-black/80 backdrop-blur-md flex items-center justify-center p-3 min-h-[100dvh] overflow-y-auto">
      {/* Result Card Container (3:4 matching result-card-frame.png, fits 100dvh cleanly) */}
      <div className="relative w-full max-w-[360px] sm:max-w-sm aspect-[3/4] mx-auto flex flex-col items-center">
        {/* Subtle Radial Crimson-Gold Glow behind Card */}
        <div
          aria-hidden="true"
          className="absolute -inset-4 rounded-3xl pointer-events-none -z-10 blur-2xl opacity-85"
          style={{
            background:
              'radial-gradient(circle at 50% 45%, rgba(200, 16, 46, 0.4) 0%, rgba(212, 175, 55, 0.14) 45%, transparent 72%)',
          }}
        />

        {/* Hexagon Avatar in Top Gold Cutout */}
        <div className="absolute top-[7.7%] left-1/2 -translate-x-1/2 w-[22.8%] aspect-square z-0 pointer-events-none flex items-center justify-center">
          <Avatar
            src={participant?.foto_path}
            nama={participant?.nama || 'Peserta'}
            id={participant?.id || 1}
            size="100%"
            shape="hexagon"
            className="w-full h-full"
          />
        </div>

        {/* Result Card Frame */}
        <img
          src="/assets/result-card-frame.png"
          alt=""
          aria-hidden="true"
          className="absolute inset-0 w-full h-full object-contain pointer-events-none select-none z-10 drop-shadow-[0_12px_28px_rgba(0,0,0,0.75)]"
        />

        {/* Inner Content */}
        <div className="relative z-20 w-full h-full flex flex-col items-center justify-between pt-[25.5%] pb-[9%] px-[13%] text-center">
          {/* Emblem + Headline */}
          <div className="flex flex-col items-center gap-1.5">
            <img
              src="/assets/emblem-tidak lolos.png"
              alt="Belum Tepat"
              className="h-24 sm:h-28 w-auto object-contain drop-shadow-[0_6px_18px_rgba(220,38,38,0.4)]"
            />
            <h2 className="font-headline text-xl sm:text-2xl font-extrabold uppercase tracking-wider leading-tight bg-gradient-to-b from-[#FFF8E7] via-[#FCA5A5] to-[#EF4444] bg-clip-text text-transparent drop-shadow-[0_0_14px_rgba(239,68,68,0.45)]">
              Jawaban Kurang Tepat
            </h2>
            <p className="text-[11px] sm:text-xs text-[#F3D08A]/85 leading-relaxed max-w-[235px]">
              Coba lagi selagi waktu masih ada. Periksa kembali perhitunganmu sebelum mengirim ulang.
            </p>
          </div>

          {/* Mini Timer Reminder (only shown if remainingSeconds is provided) */}
          {remainingSeconds != null ? (
            <div className="w-full bg-[#18070A]/80 border border-amber-500/40 rounded-xl py-2.5 px-3.5 flex items-center justify-between shadow-inner my-auto">
              <div className="flex items-center gap-2">
                <Clock className="w-4 h-4 text-amber-400 animate-spin" style={{ animationDuration: '4s' }} />
                <span className="text-[11px] text-[#F3D08A] font-medium">Sisa Jendela Waktu</span>
              </div>
              <div className="flex items-baseline gap-1">
                <span className="font-headline text-lg font-extrabold text-[#FFF8E7] tabular-nums">
                  00:{remainingSeconds < 10 ? `0${remainingSeconds}` : remainingSeconds}
                </span>
                <span className="text-[10px] text-amber-200/75">dtk</span>
              </div>
            </div>
          ) : (
            <div className="my-auto" />
          )}

          {/* Retry Button */}
          <button
            type="button"
            onClick={onClose}
            className="w-full h-12 rounded-xl bg-gradient-to-r from-red-700 via-red-800 to-red-950 hover:from-red-600 hover:via-red-700 hover:to-red-900 active:scale-95 border border-amber-400/60 text-[#FFF8E7] font-headline text-sm sm:text-base font-extrabold tracking-wider uppercase transition-all touch-manipulation select-none shadow-[0_0_20px_rgba(200,16,46,0.45),0_0_10px_rgba(212,175,55,0.2)] flex items-center justify-center gap-2"
          >
            <RotateCcw className="w-4 h-4" />
            <span>Coba Hitung Ulang</span>
          </button>
        </div>
      </div>
    </div>
  );
}
