import React, { useState, useEffect, useRef } from 'react';
import { Timer, Award, RotateCcw, Volume2, VolumeX } from 'lucide-react';
import Avatar from '../components/Avatar';
import { LowerThirdBackground } from '../components/LowerThirdRow';
import { getDisplayLeaderboard, getActiveRound, subscribeToArena } from '../lib/api';
import { useFlipList } from '../hooks/useFlip';
import { broadcastAudio } from '../lib/audioCues';

const TOP3_STYLES = {
  1: {
    glow: 'drop-shadow-[0_0_12px_rgba(212,175,55,0.45)]',
    rankText: 'text-[#FFE58F]',
    crown: 'text-[#FFD700]',
  },
  2: {
    glow: 'drop-shadow-[0_0_10px_rgba(226,232,240,0.35)]',
    rankText: 'text-[#E2E8F0]',
    crown: 'text-[#E2E8F0]',
  },
  3: {
    glow: 'drop-shadow-[0_0_10px_rgba(217,119,6,0.35)]',
    rankText: 'text-[#FDBA74]',
    crown: 'text-[#F59E0B]',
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
    const isFlashing = highlightedIds.has(item.participant_id);

    return (
      <div
        key={item.participant_id}
        data-flip-id={item.participant_id}
        className={`relative w-full h-[60px] flex items-center select-none opacity-100 transition-all duration-300 ${
          isFlashing
            ? 'ring-2 ring-red-400/90 rounded-xl brightness-125'
            : topStyle
            ? topStyle.glow
            : ''
        }`}
      >
        <LowerThirdBackground />

        {/* Rank Number inside left gold slot */}
        <div className="relative z-10 w-full h-full flex items-center">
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

          {/* Right Main Bar Content: Name, Prodi, Status Badge, Score, Time */}
          <div className="w-full h-full flex items-center pl-[126px] pr-[26px] gap-2">
            <div className="flex flex-col min-w-0 flex-1">
              <div className="flex items-center gap-1.5 min-w-0">
                <span className="font-headline text-sm sm:text-[15px] font-bold text-white uppercase truncate tracking-wide drop-shadow-[0_1px_2px_rgba(0,0,0,0.85)]">
                  {item.nama}
                </span>
                {item.rank <= 3 && (
                  <Award className={`w-3.5 h-3.5 shrink-0 drop-shadow-[0_1px_2px_rgba(0,0,0,0.85)] ${topStyle?.crown || 'text-amber-300'}`} />
                )}
              </div>
              <span className="text-[11px] sm:text-xs text-amber-200 font-medium truncate drop-shadow-[0_1px_2px_rgba(0,0,0,0.8)]">
                {item.prodi}
              </span>
            </div>

            {/* Status Badge (LOLOS / DEATHMATCH) */}
            {isDeathmatch && (
              <div className="shrink-0 flex items-center pointer-events-none select-none z-10 mr-1">
                <img
                  src="/assets/deathmatch-display.png"
                  alt="DEATHMATCH"
                  className="h-8 w-auto object-contain drop-shadow-[0_2px_6px_rgba(0,0,0,0.75)]"
                />
              </div>
            )}
            {isLolos && (
              <div className="shrink-0 flex items-center pointer-events-none select-none z-10 mr-1">
                <img
                  src="/assets/lolos-display.png"
                  alt="LOLOS"
                  className="h-8 w-auto object-contain drop-shadow-[0_2px_6px_rgba(0,0,0,0.75)]"
                />
              </div>
            )}

            {/* Kotak Skor */}
            <div className="w-16 sm:w-20 shrink-0 flex items-center justify-center border-l border-[#D4AF37]/30 pl-2">
              <span className="font-headline text-sm sm:text-[15px] font-extrabold tabular-nums text-white drop-shadow-[0_1px_2px_rgba(0,0,0,0.9)]">
                {item.skor || '-'}
              </span>
            </div>

            {/* Kotak Waktu Eksekusi */}
            <div className="w-16 sm:w-20 shrink-0 flex items-baseline justify-center gap-0.5 border-l border-[#D4AF37]/30 pl-2">
              <span className="font-headline text-sm sm:text-[15px] font-extrabold tabular-nums text-amber-100 drop-shadow-[0_1px_2px_rgba(0,0,0,0.9)]">
                {item.waktu_detik || '-'}
              </span>
              {item.waktu_detik && (
                <span className="font-headline text-[9px] uppercase font-bold text-amber-200">
                  dtk
                </span>
              )}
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
          <div className="relative flex items-center py-1 pl-[126px] pr-[26px] gap-2 font-headline text-xs text-muted uppercase tracking-wider">
            <span className="absolute left-[22px] w-[44px] text-center font-bold">POS</span>
            <span className="flex-1 truncate">NAMA KONTESAN & PRODI</span>
            <span className="w-16 sm:w-20 text-center pl-2">SKOR</span>
            <span className="w-16 sm:w-20 text-center pl-2">WAKTU</span>
          </div>
          {col1.map(renderRow)}
        </section>

        <section className="flex flex-col gap-1.5 w-full">
          <div className="relative flex items-center py-1 pl-[126px] pr-[26px] gap-2 font-headline text-xs text-muted uppercase tracking-wider">
            <span className="absolute left-[22px] w-[44px] text-center font-bold">POS</span>
            <span className="flex-1 truncate">NAMA KONTESAN & PRODI</span>
            <span className="w-16 sm:w-20 text-center pl-2">SKOR</span>
            <span className="w-16 sm:w-20 text-center pl-2">WAKTU</span>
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
