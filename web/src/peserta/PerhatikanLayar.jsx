import React from 'react';
import { Tv } from 'lucide-react';

export default function PerhatikanLayar() {
  return (
    <div
      className="relative min-h-screen w-full flex flex-col justify-between overflow-hidden text-text bg-cover bg-center bg-fixed"
      style={{ backgroundImage: "url('/assets/bg-mobile.webp')" }}
    >
      {/* Thin Dark Overlay */}
      <div
        className="fixed inset-0 pointer-events-none z-0"
        style={{ backgroundColor: 'rgba(11, 8, 9, 0.38)' }}
      />

      {/* Main Container */}
      <main className="z-10 flex-1 flex flex-col items-center justify-center relative w-full px-4 pt-safe pb-safe">
        <div className="flex flex-col w-full items-center justify-center text-center px-4 max-w-sm">
          {/* TV / Screen Icon Graphic with Arena Halo */}
          <div className="relative flex items-center justify-center mb-8">
            <div className="absolute w-44 h-44 rounded-full bg-red-600/25 blur-3xl animate-pulse" />
            <div className="relative flex items-center justify-center w-32 h-32 rounded-2xl bg-black-800 border border-line shadow-2xl">
              <Tv className="w-16 h-16 text-red-500 drop-shadow-[0_0_16px_rgba(200,16,46,0.5)]" />
            </div>
          </div>

          <h1 className="font-headline text-3xl sm:text-4xl text-text uppercase tracking-wide mb-3 leading-tight">
            Perhatikan layar di depan
          </h1>
          <p className="text-base text-muted max-w-xs leading-relaxed">
            Hitung di kepala. HP jangan dibuka dulu sampai instruksi panitia panggung
          </p>

          <div className="mt-8 px-4 py-2 rounded-full bg-black-800 border border-line flex items-center gap-2">
            <span className="w-2 h-2 rounded-full bg-red-500 animate-ping" />
            <span className="font-headline text-xs tracking-widest uppercase text-muted">Sinkronisasi Panggung Aktif</span>
          </div>
        </div>
      </main>

      <footer className="relative z-10 w-full py-4 text-center text-xs text-muted/60 pb-safe">
        UCC 2027
      </footer>
    </div>
  );
}
