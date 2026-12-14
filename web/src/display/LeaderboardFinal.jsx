import React, { useState, useEffect } from 'react';
import { Lock, Volume2, VolumeX } from 'lucide-react';
import Avatar from '../components/Avatar';
import { LowerThirdBackground } from '../components/LowerThirdRow';
import { getDisplayLeaderboard, getActiveRound, subscribeToArena } from '../lib/api';
import { broadcastAudio } from '../lib/audioCues';

const TOP3_STYLES = {
  1: {
    glow: 'drop-shadow-[0_0_12px_rgba(212,175,55,0.45)]',
    rankText: 'text-[#FFE58F]',
  },
  2: {
    glow: 'drop-shadow-[0_0_10px_rgba(226,232,240,0.35)]',
    rankText: 'text-[#E2E8F0]',
  },
  3: {
    glow: 'drop-shadow-[0_0_10px_rgba(217,119,6,0.35)]',
    rankText: 'text-[#FDBA74]',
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
        className={`relative w-full h-[60px] flex items-center select-none opacity-100 transition-all ${
          topStyle ? topStyle.glow : ''
        }`}
      >
        <LowerThirdBackground />

        <div className="relative z-10 w-full h-full flex items-center">
          {/* Pos inside left gold slot */}
          <div className="absolute left-[22px] w-[44px] inset-y-0 flex items-center justify-center pointer-events-none">
            <span
              className={`font-headline text-base sm:text-lg font-extrabold tabular-nums drop-shadow-[0_2px_3px_rgba(0,0,0,0.95)] ${
                topStyle ? topStyle.rankText : 'text-white'
              }`}
            >
              {item.rank}
            </span>
          </div>

          {/* Symmetrical Hexagon Avatar centered inside gold hexagon frame */}
          <div className="absolute left-[90px] top-1/2 -translate-x-1/2 -translate-y-1/2 flex items-center justify-center z-10 pointer-events-none">
            <Avatar
              src={item.foto_path}
              nama={item.nama}
              id={item.participant_id}
              size={42}
              shape="hexagon"
              className="shrink-0"
            />
          </div>

          {/* Right Main Bar Content: Name, Prodi, Stamp/Badge, Score, Time */}
          <div className="w-full h-full flex items-center pl-[126px] pr-[26px] gap-2">
            <div className="flex flex-col min-w-0 flex-1">
              <span className="font-headline text-sm sm:text-[15px] font-bold text-white uppercase truncate tracking-wide drop-shadow-[0_1px_2px_rgba(0,0,0,0.85)]">
                {item.nama}
              </span>
              <span className="text-[11px] sm:text-xs text-amber-200 font-medium truncate drop-shadow-[0_1px_2px_rgba(0,0,0,0.8)]">
                {item.prodi}
              </span>
            </div>

            {/* Stamp DEATHMATCH or Badge LOLOS */}
            {isDeathmatch ? (
              <div className="shrink-0 flex items-center pointer-events-none select-none z-10 mr-1">
                <img
                  src="/assets/deathmatch-display.png"
                  alt="DEATHMATCH"
                  className="h-8 w-auto object-contain drop-shadow-[0_2px_6px_rgba(0,0,0,0.75)]"
                />
              </div>
            ) : (
              <div className="shrink-0 flex items-center pointer-events-none select-none z-10 mr-1">
                <img
                  src="/assets/lolos-display.png"
                  alt="LOLOS"
                  className="h-8 w-auto object-contain opacity-100 drop-shadow-[0_2px_6px_rgba(0,0,0,0.75)]"
                />
              </div>
            )}

            {/* Kotak Skor */}
            <div className="w-16 sm:w-20 shrink-0 flex items-center justify-center border-l border-[#D4AF37]/30 pl-2">
              <span className="font-headline text-sm sm:text-[15px] font-extrabold tabular-nums text-white drop-shadow-[0_1px_2px_rgba(0,0,0,0.9)]">
                {item.skor || '-'}
              </span>
            </div>

            {/* Kotak Waktu */}
            <div className="w-16 sm:w-20 shrink-0 flex items-center justify-center border-l border-[#D4AF37]/30 pl-2">
              <span className="font-headline text-sm sm:text-[15px] font-extrabold tabular-nums text-amber-100 drop-shadow-[0_1px_2px_rgba(0,0,0,0.9)]">
                {item.waktu_detik ? `${item.waktu_detik}s` : '-'}
              </span>
            </div>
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
          backdropFilter: 'brightness(1.18)',
          background:
            'radial-gradient(circle at center, rgba(11, 8, 9, 0.04) 0%, rgba(11, 8, 9, 0.28) 100%)',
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
          <div className="relative flex items-center py-1 pl-[126px] pr-[26px] gap-2 font-headline text-xs text-muted uppercase tracking-wider">
            <span className="absolute left-[22px] w-[44px] text-center font-bold">POS</span>
            <span className="flex-1 truncate">KONTESAN</span>
            <span className="w-16 sm:w-20 text-center pl-2">SKOR</span>
            <span className="w-16 sm:w-20 text-center pl-2">WAKTU</span>
          </div>
          {col1.map(renderRow)}
        </section>

        <section className="flex flex-col gap-1.5 w-full">
          <div className="relative flex items-center py-1 pl-[126px] pr-[26px] gap-2 font-headline text-xs text-muted uppercase tracking-wider">
            <span className="absolute left-[22px] w-[44px] text-center font-bold">POS</span>
            <span className="flex-1 truncate">KONTESAN</span>
            <span className="w-16 sm:w-20 text-center pl-2">SKOR</span>
            <span className="w-16 sm:w-20 text-center pl-2">WAKTU</span>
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
