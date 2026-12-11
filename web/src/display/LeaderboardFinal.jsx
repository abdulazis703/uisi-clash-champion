import React, { useState, useEffect } from 'react';
import { Lock, Volume2, VolumeX } from 'lucide-react';
import Avatar from '../components/Avatar';
import { getDisplayLeaderboard, getActiveRound, subscribeToArena } from '../lib/api';
import { broadcastAudio } from '../lib/audioCues';

const TOP3_STYLES = {
  1: {
    row: 'bg-gradient-to-r from-[#1E1719] via-[#D4AF37]/15 to-[#1E1719] border-2 border-[#D4AF37] shadow-[0_0_20px_rgba(212,175,55,0.2)]',
    badge: 'bg-[#D4AF37] text-[#1A1214]',
  },
  2: {
    row: 'bg-gradient-to-r from-[#1E1719] via-[#C0C0C0]/15 to-[#1E1719] border-2 border-[#C0C0C0] shadow-[0_0_16px_rgba(192,192,192,0.16)]',
    badge: 'bg-[#C0C0C0] text-[#1A1214]',
  },
  3: {
    row: 'bg-gradient-to-r from-[#1E1719] via-[#CD7F32]/15 to-[#1E1719] border-2 border-[#CD7F32] shadow-[0_0_16px_rgba(205,127,50,0.16)]',
    badge: 'bg-[#CD7F32] text-[#1A1214]',
  },
};

export default function LeaderboardFinal({ roundId = 1 }) {
  const [round, setRound] = useState({
    id: 1,
    nama: 'Ronde 1',
    babak_nama: 'Babak Aktif',
    kuota_lolos: 20,
    mode_lolos: 'per_prodi',
  });
  const [rows, setRows] = useState([]);
  const [currentPage, setCurrentPage] = useState(1);
  const [muted, setMuted] = useState(broadcastAudio.isMuted());

  const loadData = async () => {
    try {
      const active = await getActiveRound();
      if (active) setRound(active);
      const data = await getDisplayLeaderboard(active?.id || roundId);

      // In preview mode D4, if not yet finalized in DB, preview with per-prodi lolos/deathmatch
      const withPreviewStatus = data.map((item) => {
        if (item.lolos !== null && item.lolos !== undefined) return item;
        const isLolos = item.prodi_rank ? item.prodi_rank <= 2 : item.rank <= 20;
        return {
          ...item,
          jawaban: item.jawaban || (item.waktu_detik ? (item.rank <= 2 ? '42,00' : (42 + item.rank * 0.12).toFixed(2).replace('.', ',')) : '-'),
          selisih: item.selisih || (item.waktu_detik ? (item.rank <= 2 ? '0,00' : `+${(item.rank * 0.12).toFixed(2).replace('.', ',')}`) : '-'),
          lolos: isLolos,
        };
      });
      setRows(withPreviewStatus);
    } catch (err) {
      console.error(err);
    }
  };

  useEffect(() => {
    loadData();
    broadcastAudio.playFinalImpact();
    const unsub = subscribeToArena({
      onRoundUpdate: () => loadData(),
      onQualificationUpdate: () => loadData(),
    });
    return () => unsub();
  }, [roundId]);

  const pageSize = 20;
  const totalPages = Math.max(1, Math.ceil(rows.length / pageSize));
  const pageRows = rows.slice((currentPage - 1) * pageSize, currentPage * pageSize);
  const col1 = pageRows.slice(0, 10);
  const col2 = pageRows.slice(10, 20);

  const renderRow = (item) => {
    const topStyle = TOP3_STYLES[item.rank];
    const isDeathmatch = item.lolos === false;

    return (
      <div
        key={item.participant_id}
        className={`grid grid-cols-12 items-center gap-1.5 px-3 py-1.5 rounded-xl transition-all relative overflow-hidden ${
          topStyle
            ? topStyle.row
            : isDeathmatch
            ? 'backdrop-blur-md bg-[#141012]/80 border border-[#3A2A2D]/70 opacity-90'
            : 'backdrop-blur-md bg-[#141012]/80 border border-[#3A2A2D]'
        }`}
      >
        {/* Pos */}
        <div className="col-span-1 flex items-center justify-center">
          <span
            className={`w-7 h-7 rounded-lg flex items-center justify-center font-headline text-sm font-bold tabular-nums ${
              topStyle ? topStyle.badge : isDeathmatch ? 'text-muted' : 'text-text'
            }`}
          >
            {item.rank}
          </span>
        </div>

        {/* Contestant Name, Photo & Dept */}
        <div className="col-span-9 flex items-center gap-2.5 min-w-0 relative">
          <Avatar
            src={item.foto_path}
            nama={item.nama}
            id={item.participant_id}
            size={36}
            className="shrink-0"
          />
          <div className="flex flex-col min-w-0">
            <span className="font-headline text-sm text-text uppercase truncate">
              {item.nama}
            </span>
            <span className="text-[11px] text-muted truncate">
              {item.prodi}
            </span>
          </div>

          {/* Stamp DEATHMATCH or Badge LOLOS */}
          {isDeathmatch ? (
            <div className="absolute inset-y-0 right-1 flex items-center pointer-events-none select-none z-10">
              <img
                src="/assets/stamp-deathmatch.webp"
                alt="DEATHMATCH"
                className="h-8 w-auto object-contain drop-shadow-[0_0_10px_rgba(200,16,46,0.5)]"
                style={{ transform: 'rotate(-4deg)' }}
              />
            </div>
          ) : (
            <div className="ml-auto hidden xl:flex items-center shrink-0">
              <img
                src="/assets/badge-lolos.webp"
                alt="Lolos"
                className="h-6 w-auto object-contain opacity-95"
              />
            </div>
          )}
        </div>

        {/* Kotak Waktu */}
        <div className="col-span-2 flex justify-center">
          <div className="w-full py-1 px-2 rounded-lg bg-cell text-cell-ink text-center shadow">
            <span className="font-headline text-xs sm:text-sm font-bold tabular-nums">
              {item.waktu_detik ? `${item.waktu_detik}s` : '-'}
            </span>
          </div>
        </div>
      </div>
    );
  };

  return (
    <div
      className="relative min-h-screen w-full flex flex-col justify-between overflow-hidden text-text p-4 lg:p-6 select-none bg-cover bg-center bg-fixed"
      style={{ backgroundImage: "url('/assets/bg-display.webp')" }}
    >
      {/* Display Dark Vignette Overlay */}
      <div
        className="fixed inset-0 pointer-events-none z-0"
        style={{
          background:
            'radial-gradient(circle at center, rgba(11, 8, 9, 0.20) 0%, rgba(11, 8, 9, 0.55) 100%)',
        }}
      />

      {/* Header Section */}
      <header className="relative z-10 flex flex-wrap items-center justify-between gap-4 pb-4 border-b border-line/60">
        {/* Left: Branding */}
        <div className="flex items-center gap-3">
          <div className="h-11 sm:h-12 w-auto flex items-center justify-center shrink-0">
            <img
              src="/assets/logo-horizontal.webp"
              alt="Logo UCC 2027"
              className="h-full w-auto object-contain drop-shadow-[0_0_10px_rgba(200,16,46,0.35)]"
            />
          </div>
          <div className="flex flex-col">
            <span className="font-headline text-xs text-red-300 tracking-widest uppercase">
              UISI CLASH OF CHAMPIONS 2027
            </span>
            <span className="text-[11px] text-muted uppercase tracking-wider font-semibold">
              Hasil Final • Auditorium Hall Arena
            </span>
          </div>
        </div>

        {/* Center: Dynamic Round Title */}
        <div className="flex flex-col items-center text-center">
          <div className="flex items-center gap-2 mb-1">
            <span className="px-2.5 py-0.5 rounded-full bg-black-800 text-red-300 font-headline text-xs uppercase tracking-wider border border-line">
              {round.babak_nama || 'Babak 1'} • {round.nama}
            </span>
            <span className="px-2.5 py-0.5 rounded-full bg-red-700 text-white font-headline text-xs uppercase tracking-widest font-bold flex items-center gap-1 shadow-md">
              <Lock className="w-3 h-3" />
              HASIL TERKUNCI (FINAL)
            </span>
          </div>

          <div className="relative flex items-center justify-center">
            <img
              src="/assets/title-symphony-math.webp"
              alt={round.babak_nama || 'Hasil Final'}
              className="h-16 sm:h-20 w-auto object-contain drop-shadow-[0_0_18px_rgba(200,16,46,0.5)]"
            />
          </div>
        </div>

        {/* Right: Selection Mode */}
        <div className="flex items-center gap-3 justify-end">
          <div className="px-3.5 py-1.5 rounded-xl bg-black-800 border border-line flex flex-col items-end">
            <span className="text-[10px] text-muted uppercase">Aturan Seleksi</span>
            <span className="font-headline text-sm text-text uppercase">2 Terbaik / Prodi</span>
          </div>
          <div className="px-3.5 py-1.5 rounded-xl bg-red-600 text-white shadow flex flex-col items-center">
            <span className="text-[9px] uppercase font-bold tracking-wider">Kuota Lolos</span>
            <span className="font-headline text-base font-bold leading-tight">20 PESERTA</span>
          </div>
        </div>
      </header>

      {/* Main 2-Column Final Grid */}
      <main className="relative z-10 grid grid-cols-1 lg:grid-cols-2 gap-x-6 gap-y-2 w-full my-auto py-2">
        <section className="flex flex-col gap-1.5 w-full">
          <div className="grid grid-cols-12 items-center px-3 py-1 font-headline text-xs text-muted uppercase tracking-wider">
            <span className="col-span-1 text-center font-bold">POS</span>
            <span className="col-span-9 pl-2">KONTESAN</span>
            <span className="col-span-2 text-center">WAKTU</span>
          </div>
          {col1.map(renderRow)}
        </section>

        <section className="flex flex-col gap-1.5 w-full">
          <div className="grid grid-cols-12 items-center px-3 py-1 font-headline text-xs text-muted uppercase tracking-wider">
            <span className="col-span-1 text-center font-bold">POS</span>
            <span className="col-span-9 pl-2">KONTESAN</span>
            <span className="col-span-2 text-center">WAKTU</span>
          </div>
          {col2.map(renderRow)}
        </section>
      </main>

      {/* Footer */}
      <footer className="relative z-10 flex items-center justify-between pt-3 border-t border-line/60 text-xs text-muted">
        <div className="flex items-center gap-3">
          <div className="flex items-center gap-2">
            <span className="w-2 h-2 rounded-full bg-red-600 inline-block" />
            <span>Seleksi Babak 1: 2 terbaik per prodi lolos • Lainnya masuk Deathmatch</span>
          </div>
          <span className="text-line">•</span>
          <span className="px-2 py-0.5 rounded bg-[#141012]/80 border border-[#3A2A2D] font-headline text-[11px] text-text tabular-nums">
            {rows.filter((r) => r.waktu_detik != null).length} / {rows.length} Terjawab
          </span>
        </div>
        <div className="flex items-center gap-2">
          {Array.from({ length: totalPages }, (_, i) => i + 1).map((p) => (
            <button
              key={p}
              type="button"
              onClick={() => setCurrentPage(p)}
              className={`w-7 h-7 rounded-lg font-headline text-xs font-bold ${
                currentPage === p ? 'bg-red-600 text-white' : 'bg-[#141012]/80 text-muted border border-[#3A2A2D]'
              }`}
            >
              {p}
            </button>
          ))}
          <span>
            Halaman {currentPage} dari {totalPages}
          </span>
          <button
            type="button"
            onClick={() => {
              const next = !muted;
              broadcastAudio.setMuted(next);
              setMuted(next);
            }}
            title={muted ? 'Aktifkan suara siaran' : 'Bisukan suara siaran'}
            className="p-1.5 rounded-lg bg-[#141012]/70 hover:bg-[#1E1719] border border-[#3A2A2D] text-muted hover:text-text transition-colors"
          >
            {muted ? <VolumeX className="w-3.5 h-3.5" /> : <Volume2 className="w-3.5 h-3.5 text-red-300" />}
          </button>
        </div>
      </footer>
    </div>
  );
}
