import React from 'react';
import Avatar from '../components/Avatar';

export default function MenungguSoal({ participant }) {
  const p = participant || {
    nama: 'Ahmad Zaki Pratama',
    prodi: 'S1 Teknik Informatika',
    id: 42,
  };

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
        <div className="flex flex-col w-full items-center justify-center py-10 max-w-sm">
          {/* Animated Arena Radar */}
          <div className="relative flex items-center justify-center w-36 h-36 mb-6">
            <div className="absolute inset-0 rounded-full bg-red-600/25 blur-2xl animate-pulse" />
            <div className="absolute inset-3 rounded-full bg-red-700/20 blur-xl" />
            <svg
              aria-hidden="true"
              className="absolute inset-0 w-full h-full text-red-700/40 animate-ping"
              fill="none"
              viewBox="0 0 100 100"
            >
              <circle cx="50" cy="50" r="38" stroke="currentColor" strokeWidth="1.5" />
            </svg>
            <svg
              aria-hidden="true"
              className="relative w-28 h-28 text-red-600 animate-pulse drop-shadow-[0_0_16px_rgba(200,16,46,0.5)]"
              fill="none"
              viewBox="0 0 100 100"
            >
              <circle cx="50" cy="50" r="40" stroke="currentColor" strokeWidth="3" />
              <circle cx="50" cy="50" r="30" stroke="currentColor" strokeOpacity="0.35" strokeWidth="1" />
              <circle cx="50" cy="50" fill="currentColor" r="4" />
            </svg>
          </div>

          {/* Heading */}
          <h2 className="font-headline text-2xl tracking-wide text-text text-center uppercase">
            Menunggu soal dibuka
          </h2>
          <p className="text-xs text-muted text-center mt-1">
            Tetap di halaman ini, server akan membuka pengiriman otomatis
          </p>

          <div className="w-12 h-px bg-line my-6" />

          {/* Contestant Identity */}
          <div className="flex flex-col items-center text-center gap-2">
            <Avatar nama={p.nama} id={p.id} size={48} />
            <p className="text-sm font-semibold text-text mt-1">{p.nama}</p>
            <p className="text-xs text-muted">{p.prodi}</p>
          </div>
        </div>
      </main>

      <footer className="relative z-10 w-full py-4 text-center text-xs text-muted/60 pb-safe">
        UCC 2027
      </footer>
    </div>
  );
}
