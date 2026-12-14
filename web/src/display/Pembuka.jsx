import React, { useState, useEffect } from 'react';
import { getActiveRound, subscribeToArena } from '../lib/api';

export default function Pembuka() {
  const [round, setRound] = useState({
    nama: 'Ronde 1',
    babak_nama: 'Babak Kompetisi',
  });

  useEffect(() => {
    const load = async () => {
      try {
        const active = await getActiveRound();
        if (active) setRound(active);
      } catch (err) {
        console.error(err);
      }
    };
    load();
    const unsub = subscribeToArena({ onRoundUpdate: load });
    return () => unsub();
  }, []);

  return (
    <div
      className="relative min-h-screen w-full flex flex-col justify-between overflow-hidden text-text p-8 select-none bg-cover bg-center bg-fixed"
      style={{ backgroundImage: "url('/assets/bg-display.webp')" }}
    >
      <div
        className="fixed inset-0 pointer-events-none z-0"
        style={{
          backdropFilter: 'brightness(1.18)',
          background:
            'radial-gradient(circle at center, rgba(11, 8, 9, 0.06) 0%, rgba(11, 8, 9, 0.34) 100%)',
        }}
      />

      <header className="relative z-10 flex items-center justify-between">
        <img
          src="/assets/logo-horizontal.webp"
          alt="UCC 2027"
          className="h-12 sm:h-14 w-auto object-contain"
        />
        <div className="px-4 py-1.5 rounded-full backdrop-blur-md bg-[#141012]/80 border border-[#3A2A2D] flex items-center gap-2">
          <span className="w-2 h-2 rounded-full bg-red-500 animate-pulse" />
          <span className="font-headline text-xs uppercase tracking-widest text-red-300">
            Official Match System
          </span>
        </div>
      </header>

      <main className="relative z-10 flex-1 flex flex-col items-center justify-center text-center gap-6">
        <div className="relative flex items-center justify-center">
          <div className="absolute inset-0 bg-red-600/25 rounded-full blur-3xl scale-125 pointer-events-none" />
          <img
            src="/assets/logo-emblem.webp"
            alt="UCC 2027 Emblem"
            className="h-44 sm:h-52 w-auto object-contain relative z-10 drop-shadow-[0_0_28px_rgba(200,16,46,0.45)]"
          />
        </div>

        <div className="flex flex-col items-center gap-2">
          <span className="font-headline text-sm sm:text-base uppercase tracking-[0.25em] text-red-300">
            UISI Clash of Champions 2027
          </span>
          <h1 className="font-headline text-5xl sm:text-7xl uppercase tracking-wide text-text drop-shadow-lg">
            {round.babak_nama || 'Babak Kompetisi'}
          </h1>
          <div className="mt-2 px-5 py-2 rounded-xl backdrop-blur-md bg-[#141012]/80 border border-[#3A2A2D]">
            <span className="font-headline text-xl sm:text-2xl uppercase tracking-wider text-muted">
              {round.nama || 'Ronde 1'} • Bersiap di Meja Masing-masing
            </span>
          </div>
        </div>
      </main>

      <footer className="relative z-10 flex items-center justify-between text-xs text-muted border-t border-line/60 pt-4">
        <div className="flex items-center gap-2">
          <span className="w-2 h-2 rounded-full bg-red-600 inline-block" />
          <span>D1 • Layar Pembuka Arena</span>
        </div>
        <span>Auditorium Hall • UISI</span>
      </footer>
    </div>
  );
}
