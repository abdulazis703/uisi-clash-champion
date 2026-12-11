import React from 'react';
import { CheckCircle2, Lock, Clock } from 'lucide-react';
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

  return (
    <div
      className="relative min-h-[calc(100dvh-3rem)] w-full flex flex-col justify-between overflow-hidden text-text bg-cover bg-center bg-fixed"
      style={{ backgroundImage: "url('/assets/bg-mobile.webp')" }}
    >
      <div
        className="fixed inset-0 pointer-events-none z-0"
        style={{ backgroundColor: 'rgba(11, 8, 9, 0.45)' }}
      />

      <main className="relative z-10 flex-1 flex flex-col items-center justify-center px-4 py-8 max-w-md mx-auto w-full text-center">
        <div className="w-full rounded-2xl backdrop-blur-md bg-[#141012]/85 border border-[#3A2A2D] p-6 shadow-2xl flex flex-col items-center gap-4">
          <Avatar
            src={participant.foto_path}
            nama={participant.nama}
            id={participant.id}
            size={64}
          />
          <div>
            <p className="font-headline text-base text-text">{participant.nama}</p>
            <p className="text-xs text-muted">{participant.prodi}</p>
          </div>

          <div className="w-12 h-px bg-line" />

          {isLolos && (
            <>
              <div className="w-16 h-16 rounded-full bg-ok-bg border border-ok/40 flex items-center justify-center text-ok">
                <CheckCircle2 className="w-9 h-9" />
              </div>
              <div className="h-10 flex items-center justify-center">
                <img
                  src="/assets/badge-lolos.webp"
                  alt="Lolos"
                  className="h-full w-auto object-contain"
                />
              </div>
              <h1 className="font-headline text-2xl uppercase tracking-wide text-ok">
                Kamu lolos ke babak berikutnya
              </h1>
            </>
          )}

          {isDeathmatch && (
            <>
              <div className="h-14 flex items-center justify-center my-1">
                <img
                  src="/assets/stamp-deathmatch.webp"
                  alt="DEATHMATCH"
                  className="h-full w-auto object-contain"
                  style={{ transform: 'rotate(-4deg)' }}
                />
              </div>
              <h1 className="font-headline text-2xl uppercase tracking-wide text-red-300">
                Kamu masuk Deathmatch
              </h1>
            </>
          )}

          {!isLolos && !isDeathmatch && (
            <>
              <div className="w-16 h-16 rounded-full bg-red-700/20 border border-red-600/40 flex items-center justify-center text-red-300">
                <Lock className="w-8 h-8" />
              </div>
              <h1 className="font-headline text-2xl uppercase tracking-wide text-red-300">
                {customMessage || 'Kamu tidak ikut babak ini'}
              </h1>
            </>
          )}

          <p className="text-xs text-muted leading-relaxed max-w-xs">
            {customMessage && (isLolos || isDeathmatch)
              ? customMessage
              : 'Tunggu pengumuman babak berikutnya'}
          </p>

          <div className="w-full mt-2 px-3.5 py-2.5 rounded-xl bg-black-700/80 border border-line flex items-center justify-center gap-2 text-xs text-muted">
            <Clock className="w-3.5 h-3.5 text-red-400" />
            <span>{roundName} • Halaman otomatis diperbarui saat babak baru dibuka</span>
          </div>
        </div>
      </main>
    </div>
  );
}
