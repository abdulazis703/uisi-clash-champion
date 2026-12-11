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
      className="relative min-h-screen w-full flex flex-col justify-between overflow-x-hidden text-text bg-cover bg-center bg-fixed"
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
      <main className="relative z-10 flex-1 flex flex-col justify-center px-4 py-8 max-w-md mx-auto w-full pt-safe pb-safe">
        {/* Header / Brand Section */}
        <section className="flex flex-col items-center text-center mb-6 relative">
          {/* Emblem Anchor with Soft Radial Arena Aura */}
          <div className="relative flex items-center justify-center mb-3">
            <div className="absolute inset-0 bg-red-600/30 rounded-full blur-xl scale-125 pointer-events-none" />
            <div className="relative z-10 h-28 w-auto flex items-center justify-center">
              <img
                src="/assets/logo-emblem.webp"
                alt="UCC 2027 Logo Emblem"
                className="h-full w-auto object-contain drop-shadow-[0_0_20px_rgba(200,16,46,0.45)]"
              />
            </div>
          </div>

          {/* Pill Badge */}
          <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-black-700/90 text-red-300 mb-2 border border-line shadow-sm">
            <Sparkles className="w-3.5 h-3.5 text-red-300" />
            <span className="font-headline text-[13px] tracking-widest uppercase">UISI CLASH OF CHAMPIONS 2027</span>
          </div>

          {/* Main Title */}
          <h1 className="font-headline text-3xl sm:text-4xl tracking-wide text-text uppercase drop-shadow-md">
            {babakNama}
          </h1>
          <p className="text-sm text-muted max-w-xs mt-1">
            Arena Seleksi & Pertandingan Matematika Cepat
          </p>
        </section>

        {/* Card Form Panel */}
        <form
          onSubmit={handleSubmit}
          className="w-full bg-black-800/90 backdrop-blur-xl border border-line rounded-2xl p-5 shadow-2xl flex flex-col gap-4"
        >
          {/* Status Sesi Live Indicator */}
          <div className="flex items-center justify-between px-3.5 py-2.5 rounded-xl bg-black-700 border border-line/60">
            <div className="flex items-center gap-2.5">
              <span className="relative flex h-2.5 w-2.5">
                <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-red-500 opacity-75" />
                <span className="relative inline-flex rounded-full h-2.5 w-2.5 bg-red-600" />
              </span>
              <span className="font-headline text-xs uppercase text-muted tracking-wider">Status Sesi Live</span>
            </div>
            <span className="text-xs font-semibold text-red-300">Siap Masuk</span>
          </div>

          {/* Field: Searchable Participant Selector */}
          <div className="flex flex-col gap-1.5 relative">
            <div className="flex items-center justify-between">
              <label className="text-sm font-semibold text-text flex items-center gap-1" htmlFor="participant-search">
                Pilih namamu
                <span className="text-red-500 text-xs">*</span>
              </label>
              <span className="text-[11px] text-muted">Terdaftar di UCC ({participants.length})</span>
            </div>

            <div className="relative w-full">
              <div className="absolute inset-y-0 left-0 pl-3.5 flex items-center pointer-events-none text-muted">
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
                className="w-full pl-10 pr-10 py-3 rounded-xl bg-black-700 border border-line text-text text-sm placeholder-muted/60 focus:border-red-500 focus:outline-none transition-colors"
              />
              <button
                type="button"
                onClick={() => setDropdownOpen(!dropdownOpen)}
                className="absolute inset-y-0 right-0 pr-3 flex items-center text-muted hover:text-text cursor-pointer"
              >
                <ChevronDown className={`w-4 h-4 transition-transform ${dropdownOpen ? 'rotate-180' : ''}`} />
              </button>
            </div>

            {/* Dropdown Options */}
            {dropdownOpen && (
              <div className="absolute top-full left-0 right-0 mt-1.5 z-30 bg-black-700 border border-line rounded-xl shadow-2xl p-1.5 flex flex-col gap-1 max-h-48 overflow-y-auto">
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
                    className="w-full text-left p-2.5 rounded-lg hover:bg-black-800 flex items-center justify-between transition-colors text-text"
                  >
                    <div className="flex flex-col min-w-0">
                      <span className="text-sm font-semibold text-text truncate">{p.nama}</span>
                      <span className="text-xs text-muted truncate">{p.prodi} • #{p.nim}</span>
                    </div>
                    {selected?.id === p.id && <CheckCircle className="w-4 h-4 text-red-500 shrink-0 ml-2" />}
                  </button>
                ))}
              </div>
            )}

            {/* Selected Participant Preview */}
            {selected && (
              <div className="flex items-center gap-3 p-3 rounded-xl bg-black-700/60 border border-line mt-1">
                <Avatar
                  src={selected.foto_path}
                  nama={selected.nama}
                  id={selected.id}
                  size={38}
                />
                <div className="flex flex-col min-w-0 flex-1">
                  <div className="flex items-center gap-1.5">
                    <span className="text-sm font-semibold text-text truncate">{selected.nama}</span>
                    <CheckCircle className="w-3.5 h-3.5 text-ok shrink-0" />
                  </div>
                  <span className="text-xs text-muted truncate">{selected.prodi} • #{selected.nim}</span>
                </div>
              </div>
            )}
          </div>

          {errorMsg && (
            <div className="text-xs text-red-300 bg-red-700/20 border border-red-700/40 rounded-lg p-2.5">
              {errorMsg}
            </div>
          )}

          {/* Submit Button */}
          <button
            type="submit"
            className="w-full mt-2 py-3.5 rounded-xl bg-red-600 hover:bg-red-500 active:scale-[0.99] text-white font-headline text-lg tracking-wider uppercase transition-all shadow-[0_0_24px_rgba(200,16,46,0.35)] flex items-center justify-center gap-2"
          >
            <LogIn className="w-5 h-5" />
            <span>Masuk ke Arena</span>
          </button>
        </form>
      </main>

      {/* Footer Branding */}
      <footer className="relative z-10 w-full py-4 text-center text-xs text-muted pb-safe">
        Official Match System • UISI Clash of Champions 2027
      </footer>
    </div>
  );
}
