import React, { useState, useEffect, useRef } from 'react';
import {
  PlayCircle,
  Users,
  Download,
  Lock,
  Unlock,
  CheckCircle,
  AlertCircle,
  Terminal,
  FileSpreadsheet,
  Radio,
  BarChart3,
  CheckCircle2,
  XCircle,
} from 'lucide-react';
import Avatar from '../components/Avatar';
import SupabaseStatusBadge from '../components/SupabaseStatusBadge';
import {
  getAllBabak,
  getActiveRound,
  getRoundsByBabak,
  getParticipants,
  getPanitiaLeaderboard,
  adminControlRound,
  adminManualSubmit,
  adminReleaseParticipant,
  togglePracticeMode,
  subscribeToArena,
} from '../lib/api';
import { generateRekapCsv, generateRiwayatCsv, downloadCsv } from '../lib/csvService';

export default function KontrolLangsung({ authSession = null, onLogout }) {
  const [pin, setPin] = useState(authSession?.pin || '202711'); // Default Admin PIN

  useEffect(() => {
    if (authSession?.pin) {
      setPin(authSession.pin);
    }
  }, [authSession?.pin]);
  const [round, setRound] = useState({
    id: 1,
    babak_id: 1,
    urutan: 1,
    nama: 'Ronde 1',
    babak_nama: 'Babak Aktif',
    status: 'aktif',
    pengiriman: 'buka',
    mulai_at: new Date().toISOString(),
    batas_detik: 60,
    kuota_lolos: 20,
    mode_lolos: 'per_prodi',
    final_at: null,
  });
  const [babakList, setBabakList] = useState([]);
  const [selectedBabakId, setSelectedBabakId] = useState(1);
  const [babakRounds, setBabakRounds] = useState([]);
  const [participants, setParticipants] = useState([]);
  const [panitiaRows, setPanitiaRows] = useState([]);
  const [activeTab, setActiveTab] = useState('display-panitia'); // 'kontrol' | 'display-panitia'
  const [isPractice, setIsPractice] = useState(false);
  const [actionMsg, setActionMsg] = useState('');
  const [errorMsg, setErrorMsg] = useState('');
  const [activatingRoundId, setActivatingRoundId] = useState(null);
  const selectedBabakIdRef = useRef(1);
  const [showManualModal, setShowManualModal] = useState(false);
  const [manualPartId, setManualPartId] = useState('');
  const [manualNilai, setManualNilai] = useState('');

  const loadData = async (targetBabakId = null) => {
    try {
      const [allBabak, active, parts] = await Promise.all([
        getAllBabak(),
        getActiveRound(),
        getParticipants(),
      ]);
      setBabakList(allBabak);
      setParticipants(parts);

      if (active) {
        setRound(active);
      }
      const bId = targetBabakId ?? active?.babak_id ?? 1;
      setSelectedBabakId(bId);
      selectedBabakIdRef.current = bId;
      const [rList, pRows] = await Promise.all([
        getRoundsByBabak(bId),
        getPanitiaLeaderboard(pin, active?.id || round.id).catch(() => []),
      ]);
      setBabakRounds(rList);
      setPanitiaRows(pRows);
    } catch (err) {
      console.error(err);
    }
  };

  useEffect(() => {
    loadData();

    const unsubscribe = subscribeToArena({
      onRoundUpdate: () => {
        loadData(selectedBabakIdRef.current);
      },
      onAttemptUpdate: () => loadData(selectedBabakIdRef.current),
      onQualificationUpdate: () => loadData(selectedBabakIdRef.current),
    });

    return () => unsubscribe();
  }, []);

  const handleSelectBabak = async (babakId) => {
    setSelectedBabakId(babakId);
    selectedBabakIdRef.current = babakId;
    try {
      const rList = await getRoundsByBabak(babakId);
      setBabakRounds(rList);
    } catch (err) {
      console.error(err);
    }
  };

  const handleRoundAction = async (action, targetRoundId = round.id) => {
    setErrorMsg('');
    if (action === 'aktifkan') {
      setActivatingRoundId(targetRoundId);
    }
    try {
      if (action === 'tutup' && !window.confirm('Tutup pengiriman untuk semua peserta?')) {
        return;
      }
      const res = await adminControlRound(pin, targetRoundId, action);
      if (res.round) {
        setRound((prev) => ({ ...prev, ...res.round }));
      }
      setActionMsg(
        action === 'aktifkan'
          ? `Ronde ${res.round?.nama || targetRoundId} diaktifkan (pengiriman ronde sebelumnya otomatis ditutup)`
          : `Aksi ${action} berhasil dilakukan`
      );
      setTimeout(() => setActionMsg(''), 3500);
      await loadData(action === 'aktifkan' ? res.round?.babak_id : selectedBabakIdRef.current);
    } catch (err) {
      const msg = err?.message || 'Gagal memperbarui status ronde';
      console.error('Gagal kontrol ronde:', err);
      setErrorMsg(msg);
      alert(`Gagal memperbarui ronde: ${msg}`);
    } finally {
      if (action === 'aktifkan') {
        setActivatingRoundId(null);
      }
    }
  };

  const handleTogglePractice = async () => {
    try {
      const nextMode = !isPractice;
      await togglePracticeMode(pin, nextMode);
      setIsPractice(nextMode);
      setActionMsg(`Mode dialihkan ke: ${nextMode ? 'Mode Latihan' : 'Mode Acara'}`);
      setTimeout(() => setActionMsg(''), 3000);
    } catch (err) {
      alert(err.message);
    }
  };

  const handleManualSubmit = async (e) => {
    e.preventDefault();
    try {
      await adminManualSubmit(pin, Number(manualPartId), round.id, manualNilai);
      alert('Tercatat');
      setShowManualModal(false);
      setManualNilai('');
      loadData();
    } catch (err) {
      alert(err.message);
    }
  };

  const handleRelease = async (partId) => {
    try {
      await adminReleaseParticipant(pin, partId);
      alert('Perangkat peserta berhasil dilepas');
      loadData();
    } catch (err) {
      alert(err.message);
    }
  };

  const handleExportRekap = () => {
    const csv = generateRekapCsv(participants, [], round.babak_nama || round.nama);
    downloadCsv(csv, `Rekap_UCC_2027_${Date.now()}.csv`);
  };

  const handleExportRiwayat = () => {
    const isFinal = Boolean(round.final_at);
    const mockAttempts = participants.slice(0, 15).map((p, i) => ({
      round_nama: round.babak_nama || round.nama,
      participant_nama: p.nama,
      prodi: p.prodi,
      submitted_at: new Date(Date.now() - (i * 2000)).toISOString(),
      ms_sejak_buka: 12000 + (i * 500),
      nilai: '42,00',
      selisih_e6: i === 0 ? 0 : i * 150000,
      benar: i === 0,
      sumber: 'peserta',
    }));
    const csv = generateRiwayatCsv(mockAttempts, isFinal);
    downloadCsv(csv, `Riwayat_Kiriman_UCC_2027_${Date.now()}.csv`);
  };

  const isOpen = round.pengiriman === 'buka';

  return (
    <div
      className="relative min-h-screen text-text flex bg-cover bg-center bg-fixed"
      style={{ backgroundImage: "url('/assets/bg-display.webp')" }}
    >
      {/* Admin Dark Vignette Overlay */}
      <div
        className="fixed inset-0 pointer-events-none z-0"
        style={{ backgroundColor: 'rgba(11, 8, 9, 0.52)' }}
      />

      {/* Sidebar */}
      <aside className="relative z-10 w-64 backdrop-blur-md bg-[#141012]/80 border-r border-[#3A2A2D] hidden md:flex flex-col justify-between shrink-0">
        <div>
          {/* Header */}
          <div className="h-16 px-5 flex items-center gap-3 border-b border-line bg-black-800/80">
            <div className="w-8 h-8 rounded-lg bg-red-600 flex items-center justify-center font-headline text-lg font-bold text-white shadow-md">
              U
            </div>
            <div className="flex flex-col">
              <span className="font-headline text-sm uppercase text-text tracking-wider leading-none">
                UCC 2027
              </span>
              <span className="font-headline text-[10px] text-muted uppercase tracking-widest mt-0.5">
                Konsol Admin
              </span>
            </div>
          </div>

          {/* Navigation */}
          <div className="p-4">
            <div className="font-headline text-[10px] text-muted uppercase tracking-wider px-3 mb-2">
              Menu Utama
            </div>
            <nav className="flex flex-col gap-1">
              <button
                type="button"
                onClick={() => setActiveTab('kontrol')}
                className={`flex items-center gap-3 px-3.5 py-2.5 rounded-xl text-xs transition-all text-left ${
                  activeTab === 'kontrol'
                    ? 'bg-red-600 text-white font-semibold shadow-[0_0_20px_rgba(200,16,46,0.35)]'
                    : 'text-muted hover:text-text hover:bg-black-700 font-medium'
                }`}
              >
                <PlayCircle className="w-4 h-4" />
                <span>Kontrol Langsung</span>
              </button>
              <button
                type="button"
                onClick={() => setActiveTab('display-panitia')}
                className={`flex items-center gap-3 px-3.5 py-2.5 rounded-xl text-xs transition-all text-left ${
                  activeTab === 'display-panitia'
                    ? 'bg-red-600 text-white font-semibold shadow-[0_0_20px_rgba(200,16,46,0.35)]'
                    : 'text-muted hover:text-text hover:bg-black-700 font-medium'
                }`}
              >
                <BarChart3 className="w-4 h-4" />
                <span>Display Panitia (Selisih & Lulus)</span>
              </button>
              <button
                type="button"
                onClick={() => setShowManualModal(true)}
                className="flex items-center gap-3 px-3.5 py-2.5 rounded-xl text-muted hover:text-text hover:bg-black-700 font-medium text-xs transition-all text-left"
              >
                <Users className="w-4 h-4" />
                <span>Input Manual Peserta</span>
              </button>
              <button
                type="button"
                onClick={handleExportRekap}
                className="flex items-center gap-3 px-3.5 py-2.5 rounded-xl text-muted hover:text-text hover:bg-black-700 font-medium text-xs transition-all text-left"
              >
                <FileSpreadsheet className="w-4 h-4" />
                <span>Unduh Rekap CSV</span>
              </button>
              <button
                type="button"
                onClick={handleExportRiwayat}
                className="flex items-center gap-3 px-3.5 py-2.5 rounded-xl text-muted hover:text-text hover:bg-black-700 font-medium text-xs transition-all text-left"
              >
                <Download className="w-4 h-4" />
                <span>Unduh Riwayat CSV</span>
              </button>
            </nav>
          </div>
        </div>

        {/* Engine status & Mode Switcher */}
        <div className="p-4 border-t border-line bg-black-800 flex flex-col gap-2">
          {/* Practice mode toggle button (PRD N-12) */}
          <button
            type="button"
            onClick={handleTogglePractice}
            className={`w-full p-2.5 rounded-xl text-xs font-headline uppercase tracking-wider flex items-center justify-between border transition-all ${
              isPractice
                ? 'bg-amber-500/20 text-amber-300 border-amber-500/40'
                : 'bg-black-700 text-muted border-line'
            }`}
          >
            <div className="flex items-center gap-2">
              <span className={`w-2 h-2 rounded-full ${isPractice ? 'bg-amber-400 animate-pulse' : 'bg-ok'}`} />
              <span>{isPractice ? 'Mode Latihan' : 'Mode Acara'}</span>
            </div>
            <span className="text-[10px]">Ubah</span>
          </button>

          <div className="flex justify-center">
            <SupabaseStatusBadge compact />
          </div>
        </div>
      </aside>

      {/* Main Content */}
      <div className="relative z-10 flex-1 flex flex-col min-w-0">
        {/* Top Header */}
        <header className="h-16 backdrop-blur-md bg-[#141012]/80 border-b border-[#3A2A2D] flex items-center justify-between px-6 shrink-0">
          <div className="flex items-center gap-4">
            <span className="font-headline text-base uppercase text-text tracking-wide">
              UCC 2027 · Admin
            </span>
            <div className="px-2.5 py-1 bg-red-600/20 border border-red-600/40 rounded-full flex items-center gap-2">
              <span className={`w-2 h-2 rounded-full ${isOpen ? 'bg-red-500 animate-pulse' : 'bg-muted'}`} />
              <span className="font-headline text-[10px] text-red-300 tracking-wider uppercase">
                {round.babak_nama || round.nama || 'RONDE 1'}
              </span>
            </div>
            {isPractice && (
              <span className="px-2.5 py-0.5 rounded-full bg-amber-500/20 border border-amber-500/40 text-amber-300 text-[10px] font-headline uppercase font-bold">
                ⚠️ PERINGATAN: MODE LATIHAN AKTIF
              </span>
            )}
          </div>

          <div className="flex items-center gap-4">
            <SupabaseStatusBadge />
            {authSession ? (
              <div className="flex items-center gap-2">
                <span className="px-2.5 py-1 rounded bg-black-700 border border-line text-xs text-text font-headline">
                  {authSession.nama || 'Admin'}
                </span>
                {onLogout && (
                  <button
                    type="button"
                    onClick={onLogout}
                    className="px-2.5 py-1 rounded bg-black-700 hover:bg-red-900/50 border border-line text-xs text-muted hover:text-text font-headline uppercase transition-colors"
                  >
                    Keluar
                  </button>
                )}
              </div>
            ) : (
              <div className="flex items-center gap-2">
                <input
                  type="password"
                  value={pin}
                  onChange={(e) => setPin(e.target.value)}
                  placeholder="PIN Admin"
                  className="w-24 px-2 py-1 rounded bg-black-700 border border-line text-xs text-text font-headline text-center"
                  title="PIN Admin untuk otorisasi aksi"
                />
              </div>
            )}
          </div>
        </header>

        {/* Content Body */}
        <main className="flex-1 p-6 flex flex-col gap-6 overflow-y-auto">
          {actionMsg && (
            <div className="p-3 rounded-xl bg-ok-bg border border-ok/30 text-ok text-xs font-semibold flex items-center gap-2">
              <CheckCircle className="w-4 h-4 shrink-0" />
              <span>{actionMsg}</span>
            </div>
          )}

          {errorMsg && (
            <div className="p-3 rounded-xl bg-red-900/40 border border-red-500/60 text-red-200 text-xs font-semibold flex items-center justify-between gap-2">
              <div className="flex items-center gap-2">
                <AlertCircle className="w-4 h-4 shrink-0 text-red-400" />
                <span>{errorMsg}</span>
              </div>
              <button
                type="button"
                onClick={() => setErrorMsg('')}
                className="text-[11px] underline text-red-300 hover:text-white shrink-0"
              >
                Tutup
              </button>
            </div>
          )}

          {/* Status Bar & Masked Answer Key Pill */}
          <section className="flex flex-wrap items-center justify-between gap-4 backdrop-blur-md bg-[#141012]/80 p-4 rounded-xl border border-[#3A2A2D]">
            <div className="flex items-center gap-3">
              <div className="flex items-center gap-1 bg-black-700 p-1 rounded-xl border border-line">
                <button
                  type="button"
                  onClick={() => setActiveTab('kontrol')}
                  className={`px-3 py-1 rounded-lg font-headline text-xs uppercase transition-all ${
                    activeTab === 'kontrol' ? 'bg-red-600 text-white' : 'text-muted hover:text-text'
                  }`}
                >
                  Kontrol Ronde
                </button>
                <button
                  type="button"
                  onClick={() => setActiveTab('display-panitia')}
                  className={`px-3 py-1 rounded-lg font-headline text-xs uppercase transition-all ${
                    activeTab === 'display-panitia' ? 'bg-red-600 text-white' : 'text-muted hover:text-text'
                  }`}
                >
                  Display Panitia
                </button>
              </div>
              <span className="text-line hidden sm:inline">•</span>
              <div className="hidden sm:flex items-center gap-2 px-2.5 py-1 rounded bg-black-700">
                <span className="w-2 h-2 rounded-full bg-ok" />
                <span className="text-xs text-text font-medium">Jam Server (now())</span>
              </div>
            </div>

            {/* Masked Answer Key Pill (Admin sees masked key per PRD N-16 & ASSUMPTIONS K3!) */}
            <div className="flex items-center gap-2 px-3 py-1.5 rounded-xl bg-black-700 border border-line">
              <Lock className="w-4 h-4 text-red-500" />
              <span className="font-headline text-xs text-muted uppercase tracking-wider">
                Kunci Jawaban:
              </span>
              <span className="font-headline tracking-widest text-red-300 font-bold text-sm">
                ••••••
              </span>
              <span className="text-[10px] text-muted italic ml-1">(Hanya Superadmin)</span>
            </div>
          </section>

          {/* Hero Control Status Card */}
          <div className="rounded-2xl backdrop-blur-md bg-[#141012]/80 border border-[#3A2A2D] p-6 flex flex-col gap-4 shadow-xl">
            <div className="flex flex-wrap items-start justify-between gap-4">
              <div className="flex flex-col gap-1">
                <div className="flex items-center gap-3">
                  <h1 className="font-headline text-2xl uppercase text-text tracking-wide">
                    {round.babak_nama || 'Babak Aktif'} · {round.nama}
                  </h1>
                  <span
                    className={`inline-flex items-center gap-1.5 px-3 py-0.5 rounded-full text-xs font-headline tracking-widest uppercase border ${
                      isOpen
                        ? 'bg-red-600/20 text-red-300 border-red-600/40'
                        : 'bg-black-700 text-muted border-line'
                    }`}
                  >
                    <span className={`w-1.5 h-1.5 rounded-full ${isOpen ? 'bg-red-500 animate-ping' : 'bg-muted'}`} />
                    <span>{isOpen ? 'Pengiriman Dibuka' : 'Pengiriman Ditutup'}</span>
                  </span>
                </div>
                <p className="text-xs text-muted">
                  Batas Waktu: <strong className="text-text">{round.batas_detik || 60} Detik</strong> • Seleksi:{' '}
                  <strong className="text-text">2 Terbaik / Prodi (20 Lolos)</strong>
                </p>
              </div>

              {/* Action Buttons */}
              <div className="flex flex-wrap items-center gap-3">
                <button
                  type="button"
                  onClick={() => handleRoundAction('buka')}
                  disabled={isOpen}
                  className={`inline-flex items-center gap-2 px-5 py-3 rounded-xl font-headline text-sm uppercase tracking-wider transition-all ${
                    isOpen
                      ? 'bg-black-700 text-muted opacity-50 cursor-not-allowed border border-line'
                      : 'bg-red-600 hover:bg-red-500 text-white shadow-[0_0_24px_rgba(200,16,46,0.45)]'
                  }`}
                >
                  <Unlock className="w-4 h-4" />
                  <span>Buka Pengiriman</span>
                </button>

                <button
                  type="button"
                  onClick={() => handleRoundAction('tutup')}
                  disabled={!isOpen}
                  className={`inline-flex items-center gap-2 px-5 py-3 rounded-xl font-headline text-sm uppercase tracking-wider transition-all ${
                    !isOpen
                      ? 'bg-black-700 text-muted opacity-50 cursor-not-allowed border border-line'
                      : 'bg-black-700 hover:bg-black-600 text-text border border-line'
                  }`}
                >
                  <Lock className="w-4 h-4 text-red-400" />
                  <span>Tutup Pengiriman</span>
                </button>

                <button
                  type="button"
                  onClick={() => handleRoundAction('+15s')}
                  className="inline-flex items-center gap-1.5 px-4 py-3 rounded-xl bg-black-700 hover:bg-black-600 border border-line text-red-300 font-headline text-sm uppercase transition-colors"
                >
                  <span>+15s Waktu</span>
                </button>
              </div>
            </div>
          </div>

          {/* Quick Babak & Round Switcher Card (PRD L-12) */}
          <div className="rounded-2xl backdrop-blur-md bg-[#141012]/80 border border-[#3A2A2D] p-5 flex flex-col gap-3 shadow-xl">
            <div className="flex flex-wrap items-center justify-between gap-2 border-b border-line pb-3">
              <div>
                <h2 className="font-headline text-base uppercase text-text tracking-wide">
                  Pindah Babak & Daftar Ronde
                </h2>
                <p className="text-[11px] text-muted">
                  Pilih babak lalu klik <strong className="text-text">Jadikan Aktif</strong> untuk memindahkan seluruh peserta & proyektor ke ronde tersebut (L-12).
                </p>
              </div>
              <span className="text-[11px] text-muted font-headline uppercase">
                Total: {babakRounds.length} Ronde
              </span>
            </div>

            {/* Babak Tabs */}
            <div className="flex flex-wrap items-center gap-2 pb-1">
              {babakList.map((b) => {
                const isSelected = b.id === selectedBabakId;
                const isBabakAktif = b.id === round.babak_id;
                return (
                  <button
                    key={b.id}
                    type="button"
                    onClick={() => handleSelectBabak(b.id)}
                    className={`px-3.5 py-2 rounded-xl font-headline text-xs uppercase tracking-wider transition-all flex items-center gap-2 ${
                      isSelected
                        ? 'bg-red-600 text-white shadow-[0_0_14px_rgba(200,16,46,0.35)]'
                        : 'bg-black-700/70 text-muted hover:text-text border border-line'
                    }`}
                  >
                    <span>
                      Babak {b.urutan} · {b.nama}
                    </span>
                    {isBabakAktif && (
                      <span className="w-2 h-2 rounded-full bg-ok inline-block" title="Babak Sedang Aktif" />
                    )}
                  </button>
                );
              })}
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-2.5">
              {babakRounds.map((r) => {
                const isCurrent = r.id === round.id;
                return (
                  <div
                    key={r.id}
                    className={`p-3 rounded-xl border flex items-center justify-between gap-2 transition-all ${
                      isCurrent
                        ? 'bg-red-700/20 border-red-500 shadow-[0_0_16px_rgba(229,32,47,0.18)]'
                        : 'bg-black-700/60 border-line'
                    }`}
                  >
                    <div className="flex flex-col min-w-0">
                      <div className="flex items-center gap-2">
                        <span className="font-headline text-sm uppercase text-text truncate">
                          {r.nama}
                        </span>
                        <span
                          className={`px-1.5 py-0.5 rounded text-[9px] font-headline uppercase font-bold ${
                            r.status === 'aktif'
                              ? 'bg-ok-bg text-ok border border-ok/30'
                              : r.status === 'selesai'
                              ? 'bg-black-800 text-muted border border-line'
                              : 'bg-warn-bg text-warn border border-warn/30'
                          }`}
                        >
                          {r.status}
                        </span>
                      </div>
                      <span className="text-[10px] text-muted">
                        Kunci: <strong className="text-red-300 tracking-widest">••••••</strong>
                      </span>
                    </div>

                    {isCurrent ? (
                      <span className="px-2.5 py-1 rounded-lg bg-red-600 text-white font-headline text-[10px] uppercase flex items-center gap-1 shrink-0">
                        <Radio className="w-3 h-3 animate-pulse" />
                        Aktif
                      </span>
                    ) : (
                      <button
                        type="button"
                        disabled={activatingRoundId === r.id}
                        onClick={() => handleRoundAction('aktifkan', r.id)}
                        className="px-2.5 py-1.5 rounded-lg bg-black-800 hover:bg-red-600 disabled:opacity-60 disabled:cursor-wait text-text border border-line font-headline text-[10px] uppercase transition-colors shrink-0 cursor-pointer"
                      >
                        {activatingRoundId === r.id ? 'Mengaktifkan...' : 'Jadikan Aktif'}
                      </button>
                    )}
                  </div>
                );
              })}
            </div>
          </div>

          {/* Quick Metrics */}
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            <div className="p-4 rounded-xl bg-black-800 border border-line flex flex-col gap-1">
              <span className="text-xs text-muted">Total Peserta Terdaftar</span>
              <span className="font-headline text-3xl font-bold text-text tabular-nums">{participants.length} / 50</span>
              <span className="text-[11px] text-muted">10 Program Studi UISI</span>
            </div>

            <div className="p-4 rounded-xl bg-black-800 border border-line flex flex-col gap-1">
              <span className="text-xs text-muted">Status Kelolosan</span>
              <span className="font-headline text-3xl font-bold text-red-300 tabular-nums">
                {round.final_at ? 'Final Terkunci' : 'Live Sedang Berjalan'}
              </span>
              <span className="text-[11px] text-muted">Kuota Lolos: 20 Peserta</span>
            </div>

            <div className="p-4 rounded-xl bg-black-800 border border-line flex flex-col gap-1">
              <span className="text-xs text-muted">Ekspor Cepat</span>
              <div className="flex items-center gap-2 mt-1">
                <button
                  type="button"
                  onClick={handleExportRekap}
                  className="flex-1 py-1.5 rounded-lg bg-black-700 hover:bg-black-600 text-text font-headline text-xs uppercase border border-line flex items-center justify-center gap-1.5"
                >
                  <FileSpreadsheet className="w-3.5 h-3.5 text-ok" />
                  <span>Rekap</span>
                </button>
                <button
                  type="button"
                  onClick={handleExportRiwayat}
                  className="flex-1 py-1.5 rounded-lg bg-black-700 hover:bg-black-600 text-text font-headline text-xs uppercase border border-line flex items-center justify-center gap-1.5"
                >
                  <Download className="w-3.5 h-3.5 text-red-400" />
                  <span>Riwayat</span>
                </button>
              </div>
            </div>
          </div>

          {/* Display Panitia: Hasil Inputan, Selisih, Skor, dan Status Lulus / Tidak Lulus */}
          {activeTab === 'display-panitia' && (
            <div className="rounded-2xl backdrop-blur-md bg-[#141012]/80 border border-[#3A2A2D] overflow-hidden shadow-xl">
              <div className="p-4 border-b border-line flex flex-wrap items-center justify-between gap-3">
                <div>
                  <h2 className="font-headline text-lg uppercase text-text tracking-wide">
                    Display Panitia · Hasil Inputan, Selisih & Kelulusan
                  </h2>
                  <p className="text-xs text-muted">
                    {round.babak_nama || 'Babak Aktif'} ({round.nama}) • Menampilkan angka inputan peserta, selisih terhadap kunci, skor, dan status lulus.
                  </p>
                </div>
                <div className="flex items-center gap-2 text-xs font-headline uppercase">
                  <span className="px-2.5 py-1 rounded-lg bg-ok-bg text-ok border border-ok/30">
                    Lulus: {panitiaRows.filter((r) => r.lulus).length}
                  </span>
                  <span className="px-2.5 py-1 rounded-lg bg-red-700/25 text-red-300 border border-red-600/40">
                    Tidak Lulus: {panitiaRows.filter((r) => !r.lulus).length}
                  </span>
                </div>
              </div>

              <div className="overflow-x-auto">
                <table className="w-full text-left border-collapse">
                  <thead>
                    <tr className="border-b border-line bg-black-800/80 font-headline text-xs uppercase text-muted tracking-wider">
                      <th className="py-3 px-4 text-center w-14">Pos</th>
                      <th className="py-3 px-4">Peserta & Prodi</th>
                      <th className="py-3 px-4 text-center">Inputan Peserta</th>
                      <th className="py-3 px-4 text-center">Selisih</th>
                      <th className="py-3 px-4 text-center">Skor</th>
                      <th className="py-3 px-4 text-center">Waktu</th>
                      <th className="py-3 px-4 text-center">Status Kelulusan</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-line/60 text-sm">
                    {panitiaRows.map((r) => (
                      <tr key={r.participant_id} className="hover:bg-black-700/50 transition-colors">
                        <td className="py-2.5 px-4 text-center font-headline text-base font-bold tabular-nums text-text">
                          {r.rank}
                        </td>
                        <td className="py-2.5 px-4">
                          <div className="flex items-center gap-3">
                            <Avatar src={r.foto_path} nama={r.nama} id={r.participant_id} size={34} />
                            <div className="flex flex-col min-w-0">
                              <span className="font-semibold text-text truncate">{r.nama}</span>
                              <span className="text-xs text-muted truncate">{r.prodi}</span>
                            </div>
                          </div>
                        </td>
                        <td className="py-2.5 px-4 text-center">
                          <span className="inline-block px-2.5 py-1 rounded-lg bg-cell text-cell-ink font-headline text-sm font-bold tabular-nums min-w-[64px]">
                            {r.jawaban || '-'}
                          </span>
                        </td>
                        <td className="py-2.5 px-4 text-center">
                          <span
                            className={`font-headline text-sm font-bold tabular-nums ${
                              r.selisih === '0,00' ? 'text-ok' : r.selisih ? 'text-red-300' : 'text-muted'
                            }`}
                          >
                            {r.selisih || '-'}
                          </span>
                        </td>
                        <td className="py-2.5 px-4 text-center font-headline text-sm font-bold tabular-nums text-text">
                          {r.skor || '-'}
                        </td>
                        <td className="py-2.5 px-4 text-center font-headline text-xs tabular-nums text-muted">
                          {r.waktu_detik ? `${r.waktu_detik} dtk` : '-'}
                        </td>
                        <td className="py-2.5 px-4 text-center">
                          {r.lulus ? (
                            <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full bg-ok-bg text-ok border border-ok/30 font-headline text-xs uppercase font-bold">
                              <CheckCircle2 className="w-3.5 h-3.5" />
                              Lulus
                            </span>
                          ) : (
                            <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full bg-red-700/25 text-red-300 border border-red-600/40 font-headline text-xs uppercase font-bold">
                              <XCircle className="w-3.5 h-3.5" />
                              Tidak Lulus
                            </span>
                          )}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          )}

          {/* Participant Table with Device Release */}
          <div className="rounded-2xl backdrop-blur-md bg-[#141012]/80 border border-[#3A2A2D] overflow-hidden shadow-xl">
            <div className="p-4 border-b border-line flex items-center justify-between">
              <div className="flex items-center gap-2">
                <span className="font-headline text-base uppercase text-text">
                  Daftar Kontestan ({participants.length})
                </span>
                <span className="text-xs text-muted">• Akses Lepas Nama Perangkat</span>
              </div>
            </div>

            <div className="divide-y divide-line/60 max-h-96 overflow-y-auto">
              {participants.map((p, idx) => (
                <div
                  key={p.id}
                  className="p-3 flex items-center justify-between hover:bg-black-700/50 transition-colors"
                >
                  <div className="flex items-center gap-3">
                    <span className="font-headline text-xs text-muted w-6 text-center tabular-nums">
                      {idx + 1}
                    </span>
                    <Avatar src={p.foto_path} nama={p.nama} id={p.id} size={32} />
                    <div className="flex flex-col">
                      <span className="text-sm font-semibold text-text">{p.nama}</span>
                      <span className="text-xs text-muted">{p.prodi} • #{p.nim}</span>
                    </div>
                  </div>

                  <div className="flex items-center gap-3">
                    <span className="px-2 py-0.5 rounded bg-black-700 font-headline text-xs text-red-300 border border-line tracking-wider">
                      {p.kode_akses}
                    </span>
                    <button
                      type="button"
                      onClick={() => handleRelease(p.id)}
                      title="Lepas nama peserta bila ganti perangkat HP (PRD L-01)"
                      className="px-2.5 py-1 rounded bg-black-700 hover:bg-red-700/40 text-muted hover:text-red-300 border border-line text-xs font-headline uppercase transition-colors"
                    >
                      Lepas Nama
                    </button>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </main>
      </div>

      {/* Input Manual Modal (PRD N-08) */}
      {showManualModal && (
        <div className="fixed inset-0 z-50 bg-black-900/80 backdrop-blur-md flex items-center justify-center p-4">
          <form
            onSubmit={handleManualSubmit}
            className="w-full max-w-md bg-black-800 border border-line rounded-2xl p-6 shadow-2xl flex flex-col gap-4"
          >
            <h2 className="font-headline text-xl uppercase text-text">
              Input Jawaban Manual oleh Admin
            </h2>
            <p className="text-xs text-muted">
              Gunakan saat HP peserta bermasalah atau koneksi jaringan terputus (PRD N-08).
            </p>

            <div className="flex flex-col gap-1.5">
              <label className="text-xs font-semibold text-text">Pilih Peserta</label>
              <select
                value={manualPartId}
                onChange={(e) => setManualPartId(e.target.value)}
                required
                className="w-full p-2.5 rounded-xl bg-black-700 border border-line text-sm text-text"
              >
                <option value="">-- Pilih Peserta --</option>
                {participants.map((p) => (
                  <option key={p.id} value={p.id}>
                    {p.nama} ({p.prodi})
                  </option>
                ))}
              </select>
            </div>

            <div className="flex flex-col gap-1.5">
              <label className="text-xs font-semibold text-text">Jawaban Peserta</label>
              <input
                type="text"
                value={manualNilai}
                onChange={(e) => setManualNilai(e.target.value)}
                placeholder="Misal: 42 atau 12,5"
                required
                className="w-full p-2.5 rounded-xl bg-black-700 border border-line font-headline text-lg text-text tabular-nums"
              />
            </div>

            <div className="flex items-center justify-end gap-2 pt-2">
              <button
                type="button"
                onClick={() => setShowManualModal(false)}
                className="px-4 py-2 rounded-xl bg-black-700 border border-line text-xs font-headline uppercase text-muted hover:text-text"
              >
                Batal
              </button>
              <button
                type="submit"
                className="px-5 py-2 rounded-xl bg-red-600 hover:bg-red-500 text-white font-headline text-xs uppercase shadow"
              >
                Simpan Input Manual
              </button>
            </div>
          </form>
        </div>
      )}
    </div>
  );
}
