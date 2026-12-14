import React, { useState, useEffect } from 'react';
import { Search, ChevronDown, CheckCircle, Sparkles, LogIn } from 'lucide-react';
import Avatar from '../components/Avatar';
import { getParticipants, getActiveBabak } from '../lib/api';

export default function MasukPeserta({ onLogin }) {
  const [participants, setParticipants] = useState([]);
  const [search, setSearch] = useState('');
  const [selected, setSelected] = useState(null);
  const [dropdownOpen, setDropdownOpen] = useState(false);
  const [errorMsg, setErrorMsg] = useState('');
  const [babakNama, setBabakNama] = useState('Babak Kompetisi');

  useEffect(() => {
    async function fetchList() {
      try {
        const [list, babak] = await Promise.all([getParticipants(), getActiveBabak()]);
        if (babak?.nama) setBabakNama(babak.nama);
        setParticipants(list);
        if (list.length > 0) {
          setSelected(list[0]);
          setSearch(list[0].nama);
        }
      } catch (err) {
        console.error(err);
      }
    }
    fetchList();
  }, []);

  const filtered = participants.filter((p) =>
    p.nama.toLowerCase().includes(search.toLowerCase()) ||
    (p.prodi && p.prodi.toLowerCase().includes(search.toLowerCase()))
  );

  const handleSubmit = (e) => {
    e.preventDefault();
    if (!selected) {
      setErrorMsg('Pilih nama peserta terlebih dahulu');
      return;
    }

    if (onLogin) {
      onLogin(selected);
    }
  };

  return (
    <div
      className="relative min-h-[100dvh] w-full flex flex-col justify-between overflow-x-hidden text-text bg-cover bg-center bg-fixed"
      style={{ backgroundImage: "url('/assets/bg-mobile.webp')" }}
    >
      {/* Thin Dark Overlay for Mobile Contrast */}
      <div
        className="fixed inset-0 pointer-events-none z-0"
        style={{
          background:
            'linear-gradient(to bottom, rgba(11, 8, 9, 0.30), rgba(11, 8, 9, 0.48))',
        }}
      />

      {/* Main Content */}
      <main className="relative z-10 flex-1 flex flex-col justify-center px-4 py-4 max-w-md mx-auto w-full pt-safe pb-safe">
        {/* Header / Brand Section */}
        <section className="flex flex-col items-center text-center mb-4 relative">
          {/* Emblem Anchor with Subtle Golden Radial Glow */}
          <div className="relative flex items-center justify-center mb-2.5">
            <div
              aria-hidden="true"
              className="absolute inset-0 rounded-full blur-xl scale-125 pointer-events-none"
              style={{
                background:
                  'radial-gradient(circle, rgba(212, 175, 55, 0.38) 0%, rgba(200, 16, 46, 0.22) 50%, transparent 75%)',
              }}
            />
            <div className="relative z-10 h-24 sm:h-28 w-auto flex items-center justify-center">
              <img
                src="/assets/logo-emblem.webp"
                alt="UCC 2027 Logo Emblem"
                className="h-full w-auto object-contain drop-shadow-[0_0_20px_rgba(212,175,55,0.4)]"
              />
            </div>
          </div>

          {/* Pill Badge */}
          <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-amber-950/30 text-amber-200 mb-1.5 border border-amber-500/40 shadow-sm backdrop-blur-sm">
            <Sparkles className="w-3.5 h-3.5 text-amber-300" />
            <span className="font-headline text-xs tracking-widest uppercase">UISI CLASH OF CHAMPIONS 2027</span>
          </div>

          {/* Main Title */}
          <h1 className="font-headline text-3xl sm:text-4xl font-extrabold tracking-wide uppercase bg-gradient-to-b from-white via-[#FFF8E7] to-[#E5B869] bg-clip-text text-transparent drop-shadow-[0_2px_10px_rgba(212,175,55,0.35)]">
            {babakNama}
          </h1>
          <p className="text-xs sm:text-sm text-[#F3D08A]/85 max-w-xs mt-1">
            Arena Seleksi &amp; Pertandingan Matematika Cepat
          </p>
        </section>

        {/* Card Form Panel (Dark Crimson Glass) */}
        <form
          onSubmit={handleSubmit}
          className="w-full bg-gradient-to-b from-[#1A070B]/95 to-[#0D0406]/95 backdrop-blur-md border border-amber-500/40 border-t-amber-300/40 rounded-2xl p-4 sm:p-5 shadow-[0_14px_40px_rgba(0,0,0,0.75),0_0_24px_rgba(200,16,46,0.22),0_0_12px_rgba(212,175,55,0.12)] flex flex-col gap-3.5"
        >
          {/* Status Sesi Live Indicator */}
          <div className="flex items-center justify-between px-3.5 py-2.5 rounded-xl bg-[#120508]/80 border border-amber-500/30">
            <div className="flex items-center gap-2.5">
              <span className="relative flex h-2.5 w-2.5">
                <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-red-500 opacity-75" />
                <span className="relative inline-flex rounded-full h-2.5 w-2.5 bg-red-600" />
              </span>
              <span className="font-headline text-xs uppercase text-[#F3D08A] tracking-wider">Status Sesi Live</span>
            </div>
            <span className="text-xs font-bold text-[#FFF8E7] px-2 py-0.5 rounded bg-red-900/50 border border-amber-500/30">
              Siap Masuk
            </span>
          </div>

          {/* Field: Searchable Participant Selector */}
          <div className="flex flex-col gap-1.5 relative">
            <div className="flex items-center justify-between">
              <label className="text-sm font-semibold text-[#FFF8E7] flex items-center gap-1" htmlFor="participant-search">
                Pilih namamu
                <span className="text-amber-400 text-xs">*</span>
              </label>
              <span className="text-[11px] text-[#F3D08A]/80">Terdaftar di UCC ({participants.length})</span>
            </div>

            <div className="relative w-full">
              <div className="absolute inset-y-0 left-0 pl-3.5 flex items-center pointer-events-none text-[#F3D08A]/70">
                <Search className="w-4 h-4" />
              </div>
              <input
                id="participant-search"
                type="text"
                autoComplete="off"
                value={search}
                onChange={(e) => {
                  setSearch(e.target.value);
                  setDropdownOpen(true);
                }}
                onFocus={() => setDropdownOpen(true)}
                placeholder="Cari nama peserta atau prodi..."
                className="w-full pl-10 pr-10 py-2.5 rounded-xl bg-[#120508]/90 border border-amber-500/30 text-[#FFF8E7] text-sm placeholder-amber-200/40 focus:border-amber-400 focus:outline-none transition-colors"
              />
              <button
                type="button"
                onClick={() => setDropdownOpen(!dropdownOpen)}
                className="absolute inset-y-0 right-0 pr-3 flex items-center text-[#F3D08A]/70 hover:text-[#FFF8E7] cursor-pointer"
              >
                <ChevronDown className={`w-4 h-4 transition-transform ${dropdownOpen ? 'rotate-180' : ''}`} />
              </button>
            </div>

            {/* Dropdown Options */}
            {dropdownOpen && (
              <div className="absolute top-full left-0 right-0 mt-1.5 z-30 bg-[#160609]/95 backdrop-blur-md border border-amber-500/40 rounded-xl shadow-2xl p-1.5 flex flex-col gap-1 max-h-44 overflow-y-auto">
                {filtered.map((p) => (
                  <button
                    key={p.id}
                    type="button"
                    onClick={() => {
                      setSelected(p);
                      setSearch(p.nama);
                      setDropdownOpen(false);
                      setErrorMsg('');
                    }}
                    className="w-full text-left p-2.5 rounded-lg hover:bg-red-900/40 flex items-center justify-between transition-colors text-[#FFF8E7]"
                  >
                    <div className="flex flex-col min-w-0">
                      <span className="text-sm font-semibold text-[#FFF8E7] truncate">{p.nama}</span>
                      <span className="text-xs text-[#F3D08A] truncate">{p.prodi} • #{p.nim}</span>
                    </div>
                    {selected?.id === p.id && <CheckCircle className="w-4 h-4 text-amber-400 shrink-0 ml-2" />}
                  </button>
                ))}
              </div>
            )}

            {/* Selected Participant Preview (Dark Crimson Mini-Banner + Gold Hexagon Avatar) */}
            {selected && (
              <div className="flex items-center gap-3 p-2.5 rounded-xl bg-gradient-to-r from-[#22090E]/90 to-[#130508]/90 border border-amber-500/40 mt-1 shadow-inner">
                <div
                  className="shrink-0 p-[2px] bg-gradient-to-b from-[#FFE58F] via-[#D4AF37] to-[#8C6214] shadow-[0_0_8px_rgba(212,175,55,0.3)]"
                  style={{
                    clipPath: 'polygon(50% 0%, 95% 25%, 95% 75%, 50% 100%, 5% 75%, 5% 25%)',
                  }}
                >
                  <Avatar
                    src={selected.foto_path}
                    nama={selected.nama}
                    id={selected.id}
                    size={40}
                    shape="hexagon"
                  />
                </div>
                <div className="flex flex-col min-w-0 flex-1">
                  <div className="flex items-center gap-1.5">
                    <span className="text-sm font-bold text-[#FFF8E7] truncate">{selected.nama}</span>
                    <CheckCircle className="w-3.5 h-3.5 text-emerald-400 shrink-0" />
                  </div>
                  <span className="text-xs text-[#F3D08A] truncate">{selected.prodi} • #{selected.nim}</span>
                </div>
              </div>
            )}
          </div>

          {errorMsg && (
            <div className="text-xs text-red-200 bg-red-900/45 border border-red-500/50 rounded-lg p-2.5">
              {errorMsg}
            </div>
          )}

          {/* Submit Button */}
          <button
            type="submit"
            className="w-full mt-1 h-12 rounded-xl bg-gradient-to-r from-red-700 via-red-800 to-red-950 hover:from-red-600 hover:via-red-700 hover:to-red-900 active:scale-95 border border-amber-400/60 text-[#FFF8E7] font-headline text-base sm:text-lg font-extrabold tracking-wider uppercase transition-all touch-manipulation select-none shadow-[0_0_22px_rgba(200,16,46,0.45),0_0_10px_rgba(212,175,55,0.2)] flex items-center justify-center gap-2"
          >
            <LogIn className="w-5 h-5" />
            <span>Masuk ke Arena</span>
          </button>
        </form>
      </main>

      {/* Footer Branding */}
      <footer className="relative z-10 w-full py-2.5 text-center text-[11px] text-[#F3D08A]/70 pb-safe">
        Official Match System • UISI Clash of Champions 2027
      </footer>
    </div>
  );
}
