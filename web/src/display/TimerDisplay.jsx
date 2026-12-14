import React, { useState, useEffect } from 'react';
import { Timer, Users } from 'lucide-react';
import { getActiveRound, getDisplayLeaderboard, subscribeToArena } from '../lib/api';

export default function TimerDisplay() {
  const [round, setRound] = useState({
    id: 1,
    nama: 'Ronde 1',
    babak_nama: 'Babak Aktif',
    pengiriman: 'buka',
    batas_detik: 60,
    mulai_at: new Date().toISOString(),
  });
  const [secondsLeft, setSecondsLeft] = useState(60);
  const [answeredCount, setAnsweredCount] = useState(0);
  const [totalCount, setTotalCount] = useState(25);

  const loadData = async () => {
    try {
      const active = await getActiveRound();
      if (active) setRound(active);
      const rows = await getDisplayLeaderboard(active?.id || 1);
      setTotalCount(rows.length);
      setAnsweredCount(rows.filter((r) => r.waktu_detik != null).length);
    } catch (err) {
      console.error(err);
    }
  };

  useEffect(() => {
    loadData();
    const unsub = subscribeToArena({
      onRoundUpdate: loadData,
      onAttemptUpdate: loadData,
    });
    return () => unsub();
  }, []);

  useEffect(() => {
    const updateTimer = () => {
      if (round.pengiriman !== 'buka' || !round.mulai_at) {
        setSecondsLeft(round.batas_detik || 60);
        return;
      }
      const elapsed = Math.floor((Date.now() - new Date(round.mulai_at).getTime()) / 1000);
      const remaining = Math.max(0, (round.batas_detik || 60) - elapsed);
      setSecondsLeft(remaining);
    };

    updateTimer();
    const interval = setInterval(updateTimer, 250);
    return () => clearInterval(interval);
  }, [round]);

  const mins = String(Math.floor(secondsLeft / 60)).padStart(2, '0');
  const secs = String(secondsLeft % 60).padStart(2, '0');
  const isOpen = round.pengiriman === 'buka';
  const progressPct = totalCount > 0 ? Math.round((answeredCount / totalCount) * 100) : 0;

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

      <header className="relative z-10 flex items-center justify-between border-b border-line/60 pb-4">
        <div className="flex items-center gap-4">
          <img
            src="/assets/logo-horizontal.webp"
            alt="UCC 2027"
            className="h-12 w-auto object-contain"
          />
          <div className="flex flex-col">
            <span className="font-headline text-xs text-red-300 tracking-widest uppercase">
              UISI Clash of Champions 2027
            </span>
            <span className="text-xs text-muted uppercase">
              {round.babak_nama || 'Babak Aktif'} • {round.nama}
            </span>
          </div>
        </div>

        <div className="px-4 py-1.5 rounded-full backdrop-blur-md bg-[#141012]/80 border border-[#3A2A2D] flex items-center gap-2">
          <span className={`w-2.5 h-2.5 rounded-full ${isOpen ? 'bg-red-500 animate-ping' : 'bg-muted'}`} />
          <span className="font-headline text-xs uppercase tracking-widest text-text">
            {isOpen ? 'Pengiriman Dibuka' : 'Pengiriman Ditutup'}
          </span>
        </div>
      </header>

      <main className="relative z-10 flex-1 flex flex-col items-center justify-center gap-8">
        <div className="flex items-center gap-3 text-red-300">
          <Timer className="w-7 h-7" />
          <span className="font-headline text-xl uppercase tracking-[0.2em]">Sisa Waktu Pengiriman</span>
        </div>

        <div className="px-14 py-8 rounded-3xl backdrop-blur-md bg-[#141012]/80 border-2 border-[#3A2A2D] shadow-[0_0_48px_rgba(200,16,46,0.22)]">
          <span
            className={`font-headline text-[110px] sm:text-[150px] leading-none font-bold tabular-nums tracking-wider ${
              secondsLeft <= 10 && isOpen ? 'text-red-500' : 'text-text'
            }`}
          >
            {mins}:{secs}
          </span>
        </div>

        <div className="w-full max-w-xl backdrop-blur-md bg-[#141012]/80 border border-[#3A2A2D] rounded-2xl p-5 flex flex-col gap-3">
          <div className="flex items-center justify-between">
            <span className="flex items-center gap-2 text-sm font-semibold text-muted">
              <Users className="w-4 h-4 text-red-400" />
              <span>Peserta Sudah Mengirim</span>
            </span>
            <span className="font-headline text-2xl font-bold text-text tabular-nums">
              {answeredCount} / {totalCount}
            </span>
          </div>
          <div className="w-full h-3 rounded-full bg-black-900/90 overflow-hidden border border-line">
            <div
              className="h-full bg-red-600 transition-all duration-500"
              style={{ width: `${progressPct}%` }}
            />
          </div>
        </div>
      </main>

      <footer className="relative z-10 flex items-center justify-between text-xs text-muted border-t border-line/60 pt-4">
        <div className="flex items-center gap-2">
          <span className="w-2 h-2 rounded-full bg-red-600 inline-block" />
          <span>D2 • Hitung Mundur Jendela Jawab</span>
        </div>
        <span>Jam Server Tersinkronisasi</span>
      </footer>
    </div>
  );
}
