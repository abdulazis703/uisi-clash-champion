import React from 'react';
import { Lock, Clock } from 'lucide-react';
import Avatar from '../components/Avatar';

export default function StatusAkhir({
  participant = {
    id: 1,
    nama: 'Abdul Azis',
    prodi: 'S1 Sistem Informasi',
    foto_path: '/photos/abdul-azis.jpg',
  },
  status = 'lolos', // 'lolos' | 'deathmatch' | 'gugur' | 'tidak_ikut'
  customMessage = null,
  roundName = 'Babak 1',
}) {
  const isLolos = status === 'lolos';
  const isDeathmatch = status === 'deathmatch';
  const isGugur = status === 'gugur';

  return (
    <div
      className="relative min-h-[calc(100dvh-3rem)] w-full flex flex-col justify-between overflow-hidden text-text bg-cover bg-center bg-fixed"
      style={{ backgroundImage: "url('/assets/bg-mobile.webp')" }}
    >
      <div
        className="fixed inset-0 pointer-events-none z-0"
        style={{ backgroundColor: 'rgba(11, 8, 9, 0.45)' }}
      />

      <main className="relative z-10 flex-1 flex flex-col items-center justify-center px-3 py-5 max-w-md mx-auto w-full text-center">
        {/* Result Card Container (exact 3:4 aspect ratio matching result-card-frame.png 1728x2304) */}
        <div className="relative w-full max-w-[390px] aspect-[3/4] mx-auto flex flex-col items-center">
          {/* Subtle radial crimson-gold ambient glow behind card */}
          <div
            aria-hidden="true"
            className="absolute -inset-4 rounded-3xl pointer-events-none -z-10 blur-2xl opacity-85"
            style={{
              background:
                'radial-gradient(circle at 50% 45%, rgba(200, 16, 46, 0.36) 0%, rgba(212, 175, 55, 0.16) 45%, transparent 72%)',
            }}
          />

          {/* Hexagon Avatar positioned behind the transparent top hexagon cutout (y=7.9%..24.3%) */}
          <div className="absolute top-[7.7%] left-1/2 -translate-x-1/2 w-[22.8%] aspect-square z-0 pointer-events-none flex items-center justify-center">
            <Avatar
              src={participant.foto_path}
              nama={participant.nama}
              id={participant.id}
              size="100%"
              shape="hexagon"
              className="w-full h-full"
            />
          </div>

          {/* Dark Crimson & Brushed Metallic Gold Frame */}
          <img
            src="/assets/result-card-frame.png"
            alt=""
            aria-hidden="true"
            className="absolute inset-0 w-full h-full object-contain pointer-events-none select-none z-10 drop-shadow-[0_12px_28px_rgba(0,0,0,0.75)]"
          />

          {/* Inner Card Content */}
          <div className="relative z-20 w-full h-full flex flex-col items-center justify-between pt-[26.5%] pb-[9.5%] px-[13.5%]">
            {/* Participant Name & Prodi */}
            <div className="flex flex-col items-center gap-0.5 w-full">
              <p className="font-headline text-xl sm:text-2xl font-extrabold uppercase tracking-wider text-[#FFF8E7] drop-shadow-[0_2px_4px_rgba(0,0,0,0.9)] leading-tight line-clamp-2">
                {participant.nama}
              </p>
              <p className="text-xs sm:text-sm font-semibold text-[#F3D08A] drop-shadow-[0_1px_2px_rgba(0,0,0,0.85)] truncate max-w-full">
                {participant.prodi}
              </p>
              <div className="w-20 h-px bg-gradient-to-r from-transparent via-[#D4AF37]/60 to-transparent mt-1.5" />
            </div>

            {/* Center Emblem + Metallic Gradient Headline */}
            <div className="flex flex-col items-center justify-center gap-2 my-auto py-1">
              {isLolos && (
                <>
                  <img
                    src="/assets/emblem-lolos.png"
                    alt="LOLOS"
                    className="h-24 sm:h-28 w-auto object-contain drop-shadow-[0_6px_18px_rgba(16,185,129,0.35)]"
                  />
                  <h1 className="font-headline text-lg sm:text-xl font-extrabold uppercase tracking-wider leading-tight bg-gradient-to-b from-[#FFF8E7] via-[#F3D08A] to-[#D4AF37] bg-clip-text text-transparent drop-shadow-[0_0_14px_rgba(212,175,55,0.45)]">
                    Kamu lolos ke babak berikutnya
                  </h1>
                </>
              )}

              {(isDeathmatch || isGugur) && (
                <>
                  <img
                    src="/assets/emblem-tidak lolos.png"
                    alt="TIDAK LOLOS"
                    className="h-24 sm:h-28 w-auto object-contain drop-shadow-[0_6px_18px_rgba(220,38,38,0.4)]"
                  />
                  <h1 className="font-headline text-lg sm:text-xl font-extrabold uppercase tracking-wider leading-tight bg-gradient-to-b from-[#FFF8E7] via-[#FCA5A5] to-[#EF4444] bg-clip-text text-transparent drop-shadow-[0_0_14px_rgba(239,68,68,0.45)]">
                    {isDeathmatch ? 'Kamu masuk Deathmatch' : 'Kamu belum lolos'}
                  </h1>
                </>
              )}

              {!isLolos && !isDeathmatch && !isGugur && (
                <>
                  <div className="w-16 h-16 rounded-full bg-red-900/40 border border-[#D4AF37]/50 flex items-center justify-center text-[#F3D08A] shadow-lg">
                    <Lock className="w-8 h-8" />
                  </div>
                  <h1 className="font-headline text-lg sm:text-xl font-extrabold uppercase tracking-wider leading-tight bg-gradient-to-b from-[#FFF8E7] via-[#FCA5A5] to-[#EF4444] bg-clip-text text-transparent drop-shadow-[0_0_14px_rgba(239,68,68,0.45)]">
                    {customMessage || 'Kamu tidak ikut babak ini'}
                  </h1>
                </>
              )}

              <p className="text-[11px] sm:text-xs text-[#F3D08A]/85 leading-relaxed max-w-[230px] drop-shadow-[0_1px_2px_rgba(0,0,0,0.85)]">
                {customMessage && (isLolos || isDeathmatch || isGugur)
                  ? customMessage
                  : 'Tunggu pengumuman babak berikutnya'}
              </p>
            </div>

            {/* Bottom Info Pill */}
            <div className="w-full px-3 py-2 rounded-xl bg-black/50 border border-[#D4AF37]/30 flex items-center justify-center gap-1.5 text-[10px] sm:text-[11px] text-[#F3D08A]/90 backdrop-blur-sm">
              <Clock className="w-3.5 h-3.5 text-[#D4AF37] shrink-0" />
              <span className="truncate">{roundName} • Pembaruan otomatis aktif</span>
            </div>
          </div>
        </div>
      </main>
    </div>
  );
}
