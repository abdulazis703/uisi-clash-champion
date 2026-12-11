import React, { useState, useEffect, useRef } from 'react';
import { Timer, Award, RotateCcw, Volume2, VolumeX } from 'lucide-react';
import Avatar from '../components/Avatar';
import { getDisplayLeaderboard, getActiveRound, subscribeToArena } from '../lib/api';
import { useFlipList } from '../hooks/useFlip';
import { broadcastAudio } from '../lib/audioCues';

const TOP3_STYLES = {
  1: {
    row: 'bg-gradient-to-r from-[#1E1719] via-[#D4AF37]/15 to-[#1E1719] border-2 border-[#D4AF37] shadow-[0_0_20px_rgba(212,175,55,0.2)]',
    strip: 'bg-[#D4AF37]',
    badge: 'bg-[#D4AF37] text-[#1A1214] shadow-md',
    crown: 'text-[#D4AF37]',
  },
  2: {
    row: 'bg-gradient-to-r from-[#1E1719] via-[#C0C0C0]/15 to-[#1E1719] border-2 border-[#C0C0C0] shadow-[0_0_16px_rgba(192,192,192,0.16)]',
    strip: 'bg-[#C0C0C0]',
    badge: 'bg-[#C0C0C0] text-[#1A1214] shadow-md',
    crown: 'text-[#C0C0C0]',
  },
  3: {
    row: 'bg-gradient-to-r from-[#1E1719] via-[#CD7F32]/15 to-[#1E1719] border-2 border-[#CD7F32] shadow-[0_0_16px_rgba(205,127,50,0.16)]',
    strip: 'bg-[#CD7F32]',
    badge: 'bg-[#CD7F32] text-[#1A1214] shadow-md',
    crown: 'text-[#CD7F32]',
  },
};

export default function LeaderboardLive({
  roundId = 1,
  autoRotate: propAutoRotate,
  onToggleAutoRotate,
}) {
  const [round, setRound] = useState({
    id: 1,
    urutan: 1,
    nama: 'Ronde 1',
    babak_nama: 'Babak Aktif',
    status: 'aktif',
    pengiriman: 'buka',
    final_at: null,
    kuota_lolos: 20,
    mode_lolos: 'per_prodi',
  });
  const [allRows, setAllRows] = useState([]);
  const [currentPage, setCurrentPage] = useState(1);
  const [localAutoRotate, setLocalAutoRotate] = useState(true);
  const [highlightedIds, setHighlightedIds] = useState(new Set());
  const [muted, setMuted] = useState(broadcastAudio.isMuted());

  const prevTimesRef = useRef(new Map());
  const prevFinalRef = useRef(false);

  const autoRotate = propAutoRotate !== undefined ? propAutoRotate : localAutoRotate;
  const toggleRotate = onToggleAutoRotate || (() => setLocalAutoRotate((v) => !v));

  const loadData = async (isInitial = false) => {
    try {
      const active = await getActiveRound();
      if (active) setRound(active);
      const rows = await getDisplayLeaderboard(active?.id || roundId);

      // Detect newly submitted/updated answers for 1.5s highlight + tick audio
      if (!isInitial && rows.length > 0) {
        const updated = [];
        for (const r of rows) {
          const prevTime = prevTimesRef.current.get(r.participant_id);
          if (r.waktu_detik && r.waktu_detik !== prevTime) {
            updated.push(r.participant_id);
          }
        }
        if (updated.length > 0) {
          broadcastAudio.playTick();
          setHighlightedIds((prev) => {
            const next = new Set(prev);
            updated.forEach((id) => next.add(id));
            return next;
          });
          setTimeout(() => {
            setHighlightedIds((prev) => {
              const next = new Set(prev);
              updated.forEach((id) => next.delete(id));
              return next;
            });
          }, 1500);
        }
      }

      // Detect transition to Finalized for bass impact audio
      const nowFinal = Boolean(active?.final_at);
      if (!isInitial && nowFinal && !prevFinalRef.current) {
        broadcastAudio.playFinalImpact();
      }
      prevFinalRef.current = nowFinal;

      const timeMap = new Map();
      for (const r of rows) {
        if (r.waktu_detik) timeMap.set(r.participant_id, r.waktu_detik);
      }
      prevTimesRef.current = timeMap;

      setAllRows(rows);
    } catch (err) {
      console.error('Gagal memuat data leaderboard:', err);
    }
  };

  useEffect(() => {
    loadData(true);

    const unsubscribe = subscribeToArena({
      onRoundUpdate: (updatedRound) => {
        setRound((prev) => ({ ...prev, ...updatedRound }));
        loadData(false);
      },
      onAttemptUpdate: () => {
        loadData(false);
      },
      onQualificationUpdate: () => {
        loadData(false);
      },
    });

    return () => unsubscribe();
  }, [roundId]);

  // Auto-rotate 20 contestants per screen every 10 seconds (PRD 9.1)
  const totalPages = Math.max(1, Math.ceil(allRows.length / 20));
  useEffect(() => {
    if (!autoRotate || totalPages <= 1) return;
    const interval = setInterval(() => {
      setCurrentPage((prev) => (prev >= totalPages ? 1 : prev + 1));
    }, 10000);

    return () => clearInterval(interval);
  }, [autoRotate, totalPages]);

  const handleToggleMute = () => {
    const next = !muted;
    broadcastAudio.setMuted(next);
    setMuted(next);
  };

  const pageSize = 20;
  const startIndex = (currentPage - 1) * pageSize;
  const pageRows = allRows.slice(startIndex, startIndex + pageSize);

  const col1 = pageRows.slice(0, 10);
  const col2 = pageRows.slice(10, 20);

  const isFinal = Boolean(round.final_at);
  const answeredCount = allRows.filter((r) => r.waktu_detik != null).length;

  // FLIP animation container ref
  const flipRef = useFlipList([pageRows.map((r) => `${r.participant_id}:${r.rank}`).join(',')]);

  const renderRow = (item) => {
    const topStyle = TOP3_STYLES[item.rank];
    const isDeathmatch = isFinal && item.lolos === false;
    const isLolos = isFinal && item.lolos === true;
    const hasAttempt = item.waktu_detik != null;
    const isFlashing = highlightedIds.has(item.participant_id);

    return (
      <div
        key={item.participant_id}
        data-flip-id={item.participant_id}
        className={`grid grid-cols-12 items-center gap-2 px-3 py-1.5 rounded-xl transition-colors duration-300 relative overflow-hidden ${
          isFlashing
            ? 'ring-2 ring-red-400 bg-red-600/30 border border-red-400'
            : topStyle
            ? topStyle.row
            : isDeathmatch
            ? 'backdrop-blur-md bg-[#141012]/80 border border-[#3A2A2D]/70 opacity-90'
            : hasAttempt
            ? 'backdrop-blur-md bg-[#141012]/80 border border-[#3A2A2D]'
            : 'bg-[#141012]/45 border border-[#3A2A2D]/40 opacity-50'
        }`}
      >
        {/* Accent strip */}
        <div className={`absolute inset-y-0 left-0 w-1 ${topStyle ? topStyle.strip : 'bg-transparent'}`} />

        {/* Rank Number */}
        <div className="col-span-1 flex items-center justify-center">
          <div
            className={`flex items-center justify-center w-8 h-8 rounded-lg font-headline text-lg font-bold tabular-nums ${
              topStyle ? topStyle.badge : 'text-muted'
            }`}
          >
            {item.rank}
          </div>
        </div>

        {/* Contestant Photo & Info */}
        <div className="col-span-9 flex items-center gap-3 pl-1 min-w-0 relative">
          <Avatar
            src={item.foto_path}
            nama={item.nama}
            id={item.participant_id}
            size={38}
            className="shrink-0"
          />
          <div className="flex flex-col min-w-0">
            <div className="flex items-center gap-1.5">
              <span className="font-headline text-sm sm:text-base text-text uppercase truncate tracking-wide">
                {item.nama}
              </span>
              {item.rank <= 3 && (
                <Award className={`w-4 h-4 shrink-0 ${topStyle?.crown || 'text-red-400'}`} />
              )}
            </div>
            <span className="text-xs text-muted truncate">{item.prodi}</span>
          </div>

          {isDeathmatch && (
            <div className="absolute inset-y-0 right-1 flex items-center pointer-events-none select-none z-10">
              <img
                src="/assets/stamp-deathmatch.webp"
                alt="DEATHMATCH"
                className="h-7 sm:h-8 w-auto object-contain drop-shadow-[0_0_10px_rgba(200,16,46,0.5)]"
                style={{ transform: 'rotate(-4deg)' }}
              />
            </div>
          )}
          {isLolos && (
            <div className="ml-auto shrink-0">
              <span className="px-2 py-0.5 rounded bg-ok-bg text-ok border border-ok/30 font-headline text-[10px] uppercase tracking-wider font-bold">
                Lolos
              </span>
            </div>
          )}
        </div>

        {/* Kotak Waktu Eksekusi */}
        <div className="col-span-2 flex justify-end">
          <div className="w-full py-1 px-2 rounded-lg bg-cell text-cell-ink shadow flex items-baseline justify-center gap-1">
            <span className="font-headline text-xs sm:text-sm font-bold tabular-nums">
              {item.waktu_detik || '-'}
            </span>
            {item.waktu_detik && (
              <span className="font-headline text-[9px] uppercase font-bold text-black-800">
                dtk
              </span>
            )}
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
      <header className="relative z-10 flex flex-wrap items-center justify-between gap-4 pb-3 border-b border-line/60">
        <div className="flex items-center gap-3 min-w-[260px]">
          <div className="h-11 sm:h-12 w-auto flex items-center justify-center shrink-0">
            <img
              src="/assets/logo-horizontal.webp"
              alt="Logo UCC 2027"
              className="h-full w-auto object-contain drop-shadow-[0_0_10px_rgba(200,16,46,0.35)]"
            />
          </div>
          <div className="flex flex-col">
            <div className="flex items-center gap-2">
              <span className="font-headline text-xs text-red-300 tracking-widest uppercase">
                UISI CLASH OF CHAMPIONS 2027
              </span>
              <span className="inline-block w-1.5 h-1.5 rounded-full bg-red-500" />
            </div>
            <p className="text-[11px] text-muted uppercase tracking-wider font-semibold">
              Auditorium Hall Arena • Official Scoreboard
            </p>
          </div>
        </div>

        <div className="flex flex-col items-center text-center">
          <div className="inline-flex items-center gap-2 px-3 py-0.5 rounded-full bg-red-700/20 border border-red-700/40 mb-1">
            <span className="relative flex h-2 w-2">
              <span className={`animate-ping absolute inline-flex h-full w-full rounded-full ${isFinal ? 'bg-red-400' : 'bg-red-500'} opacity-75`} />
              <span className={`relative inline-flex rounded-full h-2 w-2 ${isFinal ? 'bg-red-400' : 'bg-red-500'}`} />
            </span>
            <span className="font-headline text-xs text-red-300 tracking-widest font-bold">
              {isFinal ? 'HASIL FINAL TERKUNCI' : 'LIVE PANGGUNG ARENA'}
            </span>
          </div>

          <div className="relative flex items-center justify-center">
            <img
              src={isFinal ? '/assets/title-symphony-math.webp' : '/assets/title-leaderboard.webp'}
              alt={`Leaderboard ${round.babak_nama || round.nama || ''}`}
              className={`w-auto object-contain drop-shadow-[0_0_18px_rgba(200,16,46,0.5)] ${
                isFinal ? 'h-14 sm:h-16' : 'h-9 sm:h-11 max-w-[460px]'
              }`}
            />
          </div>
        </div>

        <div className="flex items-center gap-3 min-w-[260px] justify-end">
          <div className="flex flex-col items-end">
            <span className="font-headline text-[10px] text-muted uppercase tracking-widest">
              Babak Aktif
            </span>
            <span className="font-headline text-sm text-text tracking-wide uppercase">
              {round.babak_nama || 'Babak 1'}
            </span>
          </div>
          <div className="px-3.5 py-1.5 rounded-xl backdrop-blur-md bg-[#141012]/80 border border-[#3A2A2D] shadow-md flex items-center gap-2">
            <Timer className="w-5 h-5 text-red-500" />
            <div className="flex flex-col leading-none">
              <span className="font-headline text-[9px] text-red-300 uppercase">RONDE</span>
              <span className="font-headline text-sm text-text uppercase">
                {round.nama || 'Ronde 1'}
              </span>
            </div>
          </div>
        </div>
      </header>

      {/* Main 2-Column High Legibility Stage Grid with FLIP */}
      <main
        ref={flipRef}
        className="relative z-10 grid grid-cols-1 lg:grid-cols-2 gap-x-6 gap-y-2 w-full my-auto py-2"
      >
        <section className="flex flex-col gap-1.5 w-full">
          <div className="grid grid-cols-12 items-center px-3 py-1 font-headline text-xs text-muted uppercase tracking-wider">
            <span className="col-span-1 text-center font-bold">POS</span>
            <span className="col-span-9 pl-3">NAMA KONTESAN & PRODI</span>
            <span className="col-span-2 text-center">WAKTU</span>
          </div>
          {col1.map(renderRow)}
        </section>

        <section className="flex flex-col gap-1.5 w-full">
          <div className="grid grid-cols-12 items-center px-3 py-1 font-headline text-xs text-muted uppercase tracking-wider">
            <span className="col-span-1 text-center font-bold">POS</span>
            <span className="col-span-9 pl-3">NAMA KONTESAN & PRODI</span>
            <span className="col-span-2 text-center">WAKTU</span>
          </div>
          {col2.map(renderRow)}
        </section>
      </main>

      {/* Footer: Live Counter, Signature Red Dot, Auto-Rotate, & Subtle Audio Mute */}
      <footer className="relative z-10 flex flex-wrap items-center justify-between pt-3 border-t border-line/60 text-xs text-muted gap-2">
        <div className="flex items-center gap-3">
          <div className="flex items-center gap-2">
            <span className="w-2 h-2 rounded-full bg-red-600 inline-block" />
            <span>Jika selisih sama, peringkat ditentukan dari waktu tercepat</span>
          </div>
          <span className="text-line">•</span>
          <span className="px-2 py-0.5 rounded bg-[#141012]/80 border border-[#3A2A2D] font-headline text-[11px] text-text tabular-nums">
            {answeredCount} / {allRows.length} Terjawab
          </span>
        </div>

        <div className="flex items-center gap-2.5">
          <button
            type="button"
            onClick={toggleRotate}
            className={`px-2.5 py-1 rounded-lg text-[11px] font-headline uppercase border transition-all flex items-center gap-1.5 ${
              autoRotate
                ? 'bg-red-700/30 text-red-300 border-red-700/50'
                : 'bg-[#141012]/80 text-muted border-[#3A2A2D]'
            }`}
            title="Spasi untuk pause/resume rotasi 10 detik"
          >
            <RotateCcw className={`w-3 h-3 ${autoRotate ? 'animate-spin' : ''}`} style={{ animationDuration: '10s' }} />
            <span>Rotasi 10 Detik: {autoRotate ? 'Aktif' : 'Jeda'}</span>
          </button>

          <div className="flex items-center gap-1">
            {Array.from({ length: totalPages }, (_, i) => i + 1).map((page) => (
              <button
                key={page}
                type="button"
                onClick={() => setCurrentPage(page)}
                className={`w-7 h-7 rounded-lg font-headline text-xs font-bold transition-all ${
                  currentPage === page
                    ? 'bg-red-600 text-white shadow'
                    : 'bg-[#141012]/80 text-muted hover:text-text border border-[#3A2A2D]'
                }`}
              >
                {page}
              </button>
            ))}
          </div>

          <span className="text-[11px] text-muted hidden sm:inline">
            Layar {currentPage} dari {totalPages}
          </span>

          <button
            type="button"
            onClick={handleToggleMute}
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
