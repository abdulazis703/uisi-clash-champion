import React from 'react';
import { Trophy, Award, Sparkles } from 'lucide-react';
import Avatar from '../components/Avatar';

const TOP3_WINNERS = [
  {
    rank: 1,
    nama: 'Nadia Putri',
    prodi: 'S1 Sistem Informasi',
    waktu: '12,48 detik',
    jawaban: '42,00',
    selisih: '0,00',
    avatar: null,
  },
  {
    rank: 2,
    nama: 'Bagas Pratama',
    prodi: 'S1 Teknik Industri',
    waktu: '13,02 detik',
    jawaban: '42,00',
    selisih: '0,00',
    avatar: null,
  },
  {
    rank: 3,
    nama: 'Salsa Rahma',
    prodi: 'S1 Akuntansi',
    waktu: '13,45 detik',
    jawaban: '42,10',
    selisih: '+0,10',
    avatar: null,
  },
];

export default function Podium({ winners = TOP3_WINNERS }) {
  const rank1 = winners.find((w) => w.rank === 1) || winners[0];
  const rank2 = winners.find((w) => w.rank === 2) || winners[1];
  const rank3 = winners.find((w) => w.rank === 3) || winners[2];

  const renderPodiumPillar = (winner, heightClass, orderClass, glowColor) => {
    if (!winner) return null;
    const isFirst = winner.rank === 1;

    return (
      <div className={`flex flex-col items-center ${orderClass} w-72 sm:w-80 relative`}>
        {/* Profile Card with Podium Frame */}
        <div className="relative mb-4 flex flex-col items-center">
          {/* Frame Podium with mix-blend-screen */}
          <div className="relative flex items-center justify-center">
            <div
              className={`absolute inset-0 rounded-full blur-2xl opacity-60 ${
                isFirst ? 'bg-red-500 scale-125' : 'bg-red-700 scale-110'
              }`}
            />
            {/* Bingkai Foto Podium 3 Besar */}
            <div className={`relative z-10 flex items-center justify-center ${isFirst ? 'w-44 h-52' : 'w-40 h-48'}`}>
              <img
                src="/assets/frame-podium.webp"
                alt="Bingkai Podium"
                className="absolute inset-0 w-full h-full object-contain pointer-events-none z-20 drop-shadow-[0_0_20px_rgba(200,16,46,0.5)]"
              />
              <div className={`${isFirst ? 'w-28 h-28' : 'w-24 h-24'} rounded-full overflow-hidden relative z-10 border-2 border-line`}>
                <Avatar
                  src={winner.avatar}
                  nama={winner.nama}
                  id={winner.rank}
                  size={isFirst ? 112 : 96}
                  className="w-full h-full object-cover"
                />
              </div>
            </div>

            {/* Rank Badge (Metallic Gold / Silver / Bronze) */}
            <div
              className={`absolute -bottom-2 z-30 w-10 h-10 rounded-full flex items-center justify-center font-headline text-lg font-bold border-2 shadow-lg ${
                winner.rank === 1
                  ? 'bg-[#D4AF37] border-[#FFF3B0] text-[#1A1214]'
                  : winner.rank === 2
                  ? 'bg-[#C0C0C0] border-white text-[#1A1214]'
                  : 'bg-[#CD7F32] border-[#F4C490] text-[#1A1214]'
              }`}
            >
              #{winner.rank}
            </div>
          </div>

          {/* Name & Dept */}
          <div className="flex flex-col items-center text-center mt-3">
            <h3 className="font-headline text-xl text-text uppercase tracking-wide">
              {winner.nama}
            </h3>
            <p className="text-xs text-muted">
              {winner.prodi}
            </p>
          </div>
        </div>

        {/* Podium Base Pedestal */}
        <div
          className={`w-full ${heightClass} rounded-t-2xl bg-gradient-to-b from-black-700 via-black-800 to-black-900 border-t-2 border-x border-line p-4 flex flex-col items-center justify-between shadow-2xl relative overflow-hidden`}
        >
          <div className="absolute top-0 inset-x-0 h-1 bg-gradient-to-r from-transparent via-red-500 to-transparent opacity-80" />

          <div className="flex flex-col items-center gap-1 mt-2">
            <div className="px-3 py-0.5 rounded-full bg-red-700/30 border border-red-700/50 flex items-center gap-1.5">
              <Trophy className="w-3.5 h-3.5 text-red-300" />
              <span className="font-headline text-xs text-red-300 tracking-wider uppercase">
                {isFirst ? 'Juara 1 UCC 2027' : `Juara ${winner.rank}`}
              </span>
            </div>
          </div>

          <div className="w-full bg-black-900/80 rounded-xl p-2.5 border border-line flex items-center justify-around text-center mb-2">
            <div>
              <span className="text-[10px] text-muted block uppercase">Jawaban</span>
              <span className="font-headline text-sm text-text tabular-nums font-bold">
                {winner.jawaban}
              </span>
            </div>
            <div className="h-6 w-px bg-line" />
            <div>
              <span className="text-[10px] text-muted block uppercase">Waktu</span>
              <span className="font-headline text-sm text-ok tabular-nums font-bold">
                {winner.waktu}
              </span>
            </div>
          </div>
        </div>
      </div>
    );
  };

  return (
    <div
      className="relative min-h-screen w-full flex flex-col justify-between overflow-hidden text-text p-6 select-none bg-cover bg-center bg-fixed"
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
      <header className="relative z-10 flex items-center justify-between gap-4 pb-4 border-b border-line/60">
        <div className="flex items-center gap-3">
          <div className="h-11 sm:h-12 w-auto flex items-center justify-center shrink-0">
            <img
              src="/assets/logo-horizontal.webp"
              alt="Logo UCC 2027"
              className="h-full w-auto object-contain"
            />
          </div>
          <div className="flex flex-col">
            <span className="font-headline text-xs text-red-300 tracking-widest uppercase">
              UISI CLASH OF CHAMPIONS 2027
            </span>
            <span className="text-[11px] text-muted uppercase tracking-wider font-semibold">
              Podium 3 Besar • Simfoni Juara
            </span>
          </div>
        </div>

        {/* Center Title */}
        <div className="relative flex items-center justify-center">
          <img
            src="/assets/title-symphony-math.webp"
            alt="Judul Babak"
            className="h-16 sm:h-20 w-auto object-contain drop-shadow-[0_0_18px_rgba(200,16,46,0.45)]"
          />
        </div>

        <div className="flex items-center gap-2">
          <div className="h-12 w-auto flex items-center justify-center">
            <img
              src="/assets/logo-emblem.webp"
              alt="Emblem"
              className="h-full w-auto object-contain"
            />
          </div>
        </div>
      </header>

      {/* Main Podium Area */}
      <main className="relative z-10 flex-1 flex items-end justify-center gap-4 sm:gap-8 pb-4 pt-10">
        {/* Rank 2 (Left) */}
        {renderPodiumPillar(rank2, 'h-48 sm:h-56', 'order-1', 'bg-red-700')}

        {/* Rank 1 (Center - Tallest) */}
        {renderPodiumPillar(rank1, 'h-64 sm:h-76', 'order-2', 'bg-red-500')}

        {/* Rank 3 (Right) */}
        {renderPodiumPillar(rank3, 'h-36 sm:h-44', 'order-3', 'bg-red-800')}
      </main>

      {/* Footer */}
      <footer className="relative z-10 flex items-center justify-center pt-4 border-t border-line/60 text-xs text-muted gap-2">
        <Sparkles className="w-4 h-4 text-red-500" />
        <span>Selamat kepada 3 Peserta Terbaik UCC 2027</span>
      </footer>
    </div>
  );
}
