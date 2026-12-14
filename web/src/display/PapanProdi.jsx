import React, { useState, useEffect } from 'react';
import { CheckCircle2, Lock } from 'lucide-react';
import Avatar from '../components/Avatar';
import { getDisplayLeaderboard, getActiveRound, subscribeToArena } from '../lib/api';

const PRODI_LIST = [
  { id: 1, nama: 'S1 Teknik Informatika' },
  { id: 2, nama: 'S1 Sistem Informasi' },
  { id: 3, nama: 'S1 Teknik Industri' },
  { id: 4, nama: 'S1 Teknik Logistik' },
  { id: 5, nama: 'S1 Teknik Kimia' },
  { id: 6, nama: 'S1 Manajemen Rekayasa' },
  { id: 7, nama: 'S1 Manajemen' },
  { id: 8, nama: 'S1 Akuntansi' },
  { id: 9, nama: 'S1 Ekonomi Syariah' },
  { id: 10, nama: 'S1 Desain Komunikasi Visual' },
];

export default function PapanProdi({ roundId = 1 }) {
  const [round, setRound] = useState({
    id: 1,
    nama: 'Ronde 1',
    babak_nama: 'Babak Aktif',
    final_at: null,
  });
  const [rows, setRows] = useState([]);

  const loadData = async () => {
    try {
      const active = await getActiveRound();
      if (active) setRound(active);
      const data = await getDisplayLeaderboard(active?.id || roundId);
      setRows(data);
    } catch (err) {
      console.error(err);
    }
  };

  useEffect(() => {
    loadData();
    const unsub = subscribeToArena({
      onRoundUpdate: () => loadData(),
      onAttemptUpdate: () => loadData(),
      onQualificationUpdate: () => loadData(),
    });
    return () => unsub();
  }, [roundId]);

  const isFinal = Boolean(round.final_at);

  return (
    <div
      className="relative min-h-screen w-full flex flex-col justify-between overflow-x-hidden text-text p-4 lg:p-6 select-none bg-cover bg-center bg-fixed"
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

      {/* Header */}
      <header className="relative z-10 flex flex-wrap items-center justify-between gap-4 pb-4 border-b border-line/60">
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
              Papan Per Prodi • 2 Terbaik per Prodi Lolos
            </span>
          </div>
        </div>

        <div className="flex flex-col items-center text-center">
          <div className="flex items-center gap-2 mb-1">
            <span className="px-2.5 py-0.5 rounded-full bg-black-800 text-red-300 font-headline text-xs uppercase tracking-wider border border-line">
              {round.babak_nama || 'Babak 1'} • {round.nama}
            </span>
            {isFinal && (
              <span className="px-2.5 py-0.5 rounded-full bg-red-700 text-white font-headline text-xs uppercase tracking-widest font-bold flex items-center gap-1">
                <Lock className="w-3 h-3" />
                FINAL
              </span>
            )}
          </div>
          <h1 className="font-headline text-2xl sm:text-3xl uppercase tracking-wider text-text">
            Peringkat per Program Studi
          </h1>
        </div>

        <div className="px-3.5 py-1.5 rounded-xl bg-black-800 border border-line flex flex-col items-end">
          <span className="text-[10px] text-muted uppercase">Kuota Lolos</span>
          <span className="font-headline text-sm text-ok uppercase">2 Terbaik / Prodi</span>
        </div>
      </header>

      {/* 10 Prodi Cards Grid */}
      <main className="relative z-10 grid grid-cols-1 md:grid-cols-2 xl:grid-cols-5 gap-3 my-auto py-4">
        {PRODI_LIST.map((prodi) => {
          const prodiRows = rows
            .filter((r) => r.prodi_id === prodi.id || r.prodi === prodi.nama)
            .slice(0, 5);

          return (
            <section
              key={prodi.id}
              className="rounded-2xl backdrop-blur-md bg-[#141012]/80 border border-[#3A2A2D] p-3 flex flex-col gap-2 shadow-xl"
            >
              <div className="flex items-center justify-between border-b border-line pb-2">
                <h2 className="font-headline text-xs sm:text-sm uppercase text-red-300 tracking-wide truncate">
                  {prodi.nama}
                </h2>
                <span className="font-headline text-[10px] text-muted bg-black-700 px-1.5 py-0.5 rounded">
                  {prodiRows.length}
                </span>
              </div>

              {prodiRows.length === 0 ? (
                <div className="py-6 text-center text-xs text-muted/60">
                  Belum ada peserta
                </div>
              ) : (
                <div className="flex flex-col gap-1.5">
                  {prodiRows.map((p, idx) => {
                    const isTop2 = idx < 2;
                    return (
                      <div
                        key={p.participant_id}
                        className={`flex items-center gap-2 p-1.5 rounded-xl border transition-all ${
                          isTop2
                            ? 'bg-gradient-to-r from-black-700 via-red-700/20 to-black-700 border-red-500/70'
                            : 'bg-black-700/50 border-line/60 opacity-80'
                        }`}
                      >
                        <span
                          className={`font-headline text-xs font-bold w-4 text-center tabular-nums ${
                            isTop2 ? 'text-red-300' : 'text-muted'
                          }`}
                        >
                          {idx + 1}
                        </span>
                        <Avatar
                          src={p.foto_path}
                          nama={p.nama}
                          id={p.participant_id}
                          size={30}
                          className="shrink-0"
                        />
                        <div className="flex flex-col min-w-0 flex-1">
                          <span className="text-xs font-semibold text-text truncate">
                            {p.nama}
                          </span>
                          <span className="text-[10px] text-muted tabular-nums">
                            {p.waktu_detik ? `${p.waktu_detik} dtk` : 'Belum kirim'}
                          </span>
                        </div>
                        {isTop2 && (
                          <span className="px-1.5 py-0.5 rounded bg-ok-bg text-ok border border-ok/30 font-headline text-[9px] uppercase font-bold flex items-center gap-0.5 shrink-0">
                            <CheckCircle2 className="w-2.5 h-2.5" />
                            Lolos
                          </span>
                        )}
                      </div>
                    );
                  })}
                </div>
              )}
            </section>
          );
        })}
      </main>

      {/* Footer */}
      <footer className="relative z-10 flex items-center justify-between pt-3 border-t border-line/60 text-xs text-muted">
        <div className="flex items-center gap-2">
          <span className="w-2 h-2 rounded-full bg-red-600 inline-block" />
          <span>Jika selisih sama, peringkat ditentukan dari waktu tercepat</span>
        </div>
        <span>D5 • Papan Per Prodi</span>
      </footer>
    </div>
  );
}
