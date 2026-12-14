import React, { useState, useEffect } from 'react';
import { Search, ChevronDown, CheckCircle, LogIn } from 'lucide-react';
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
      <main className="relative z-10 flex-1 flex flex-col justify-center px-4 py-6 max-w-sm mx-auto w-full pt-safe pb-safe">
        {/* Header / Brand Section */}
        <section className="flex flex-col items-center text-center mb-6">
          <div className="h-24 sm:h-28 w-auto flex items-center justify-center mb-3">
            <img
              src="/assets/logo-emblem.webp"
              alt="UCC 2027 Logo Emblem"
              className="h-full w-auto object-contain"
            />
          </div>

          <span className="font-headline text-[11px] tracking-[0.25em] uppercase text-amber-400/80 mb-1.5">
            UISI CLASH OF CHAMPIONS 2027
          </span>

          <h1 className="font-headline text-3xl sm:text-4xl font-black tracking-tight text-white uppercase">
            {babakNama}
          </h1>
          <p className="text-xs text-white/60 max-w-xs mt-1">
            Arena Seleksi &amp; Pertandingan Matematika Cepat
          </p>
        </section>

        {/* Flat Form Area directly over Arena Background */}
        <form onSubmit={handleSubmit} className="w-full flex flex-col gap-4">
          {/* Thin Live Session Row */}
          <div className="flex items-center justify-between border-b border-white/10 pb-3">
            <div className="flex items-center gap-2">
              <span className="relative flex h-2 w-2">
                <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-red-500 opacity-75" />
                <span className="relative inline-flex rounded-full h-2 w-2 bg-red-600" />
              </span>
              <span className="font-headline text-xs uppercase text-white/80 tracking-wider">Sesi Live</span>
            </div>
            <span className="text-xs font-semibold text-red-400">Siap Masuk</span>
          </div>

          {/* Field: Searchable Participant Selector */}
          <div className="flex flex-col gap-1.5 relative">
            <div className="flex items-center justify-between">
              <label className="text-xs font-semibold text-white/90 uppercase tracking-wider" htmlFor="participant-search">
                Pilih Namamu <span className="text-red-500">*</span>
              </label>
              <span className="text-[11px] text-white/50">Terdaftar ({participants.length})</span>
            </div>

            <div className="relative w-full">
              <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none text-white/50">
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
                className="w-full pl-9 pr-9 py-2.5 rounded-[3px] bg-black/60 border border-white/15 text-white text-sm placeholder-white/40 focus:border-red-500 focus:outline-none transition-colors"
              />
              <button
                type="button"
                onClick={() => setDropdownOpen(!dropdownOpen)}
                className="absolute inset-y-0 right-0 pr-3 flex items-center text-white/50 hover:text-white cursor-pointer"
              >
                <ChevronDown className={`w-4 h-4 transition-transform ${dropdownOpen ? 'rotate-180' : ''}`} />
              </button>
            </div>

            {/* Dropdown Options */}
            {dropdownOpen && (
              <div className="absolute top-full left-0 right-0 mt-1 z-30 bg-[#140B0D] border border-white/15 rounded-[3px] shadow-2xl p-1 flex flex-col gap-0.5 max-h-44 overflow-y-auto">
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
                    className="w-full text-left px-2.5 py-2 rounded-[3px] hover:bg-white/10 flex items-center justify-between transition-colors text-white"
                  >
                    <div className="flex flex-col min-w-0">
                      <span className="text-sm font-semibold text-white truncate">{p.nama}</span>
                      <span className="text-xs text-[#F3D08A] truncate">{p.prodi} • #{p.nim}</span>
                    </div>
                    {selected?.id === p.id && <CheckCircle className="w-4 h-4 text-red-500 shrink-0 ml-2" />}
                  </button>
                ))}
              </div>
            )}

            {/* Selected Participant Preview (Flat with thin left border & 1px hexagon frame) */}
            {selected && (
              <div className="flex items-center gap-3 border-l-2 border-amber-500/60 pl-3 py-1 mt-1.5">
                <div
                  className="shrink-0 p-[1px] bg-amber-500/60"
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
                    <span className="text-sm font-bold text-white truncate">{selected.nama}</span>
                    <CheckCircle className="w-3.5 h-3.5 text-emerald-400 shrink-0" />
                  </div>
                  <span className="text-xs text-[#F3D08A] truncate">{selected.prodi} • #{selected.nim}</span>
                </div>
              </div>
            )}
          </div>

          {errorMsg && (
            <div className="text-xs text-red-200 bg-red-900/50 border border-red-500/50 rounded-[3px] p-2.5">
              {errorMsg}
            </div>
          )}

          {/* Submit Button */}
          <button
            type="submit"
            className="w-full mt-1 h-12 rounded-[3px] bg-[#B91C1C] hover:bg-[#991B1B] active:scale-[0.99] text-white font-headline text-base font-bold tracking-wider uppercase transition-colors touch-manipulation select-none flex items-center justify-center gap-2"
          >
            <LogIn className="w-4 h-4" />
            <span>Masuk ke Arena</span>
          </button>
        </form>
      </main>

      {/* Footer Branding */}
      <footer className="relative z-10 w-full py-3 text-center text-[11px] text-white/45 pb-safe">
        Official Match System • UISI Clash of Champions 2027
      </footer>
    </div>
  );
}
