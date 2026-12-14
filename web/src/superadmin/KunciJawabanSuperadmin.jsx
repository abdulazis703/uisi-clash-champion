import React, { useState, useEffect } from 'react';
import {
  ShieldAlert,
  Key,
  Lock,
  Unlock,
  CheckCircle,
  Save,
  FileText,
  RotateCcw,
  Plus,
  Trash2,
  Sliders,
} from 'lucide-react';
import SupabaseStatusBadge from '../components/SupabaseStatusBadge';
import {
  getAllBabak,
  getRoundsByBabak,
  getSuperadminRoundKeys,
  manageRound,
  updateBabakConfig,
  saveRoundKey,
  finalizeRound,
  getAuditLogs,
} from '../lib/api';

export default function KunciJawabanSuperadmin({ authSession = null, onLogout }) {
  const [pin, setPin] = useState(authSession?.pin || '202799');

  useEffect(() => {
    if (authSession?.pin) {
      setPin(authSession.pin);
    }
  }, [authSession?.pin]);
  const [babakList, setBabakList] = useState([]);
  const [selectedBabakId, setSelectedBabakId] = useState(1);
  const [rounds, setRounds] = useState([]);
  const [keyDrafts, setKeyDrafts] = useState({});
  const [savedKeys, setSavedKeys] = useState({});
  const [modeLolos, setModeLolos] = useState('per_prodi');
  const [kuotaLolos, setKuotaLolos] = useState(20);
  const [auditLogs, setAuditLogs] = useState([]);
  const [statusMsg, setStatusMsg] = useState('');
  const [errorMsg, setErrorMsg] = useState('');

  const selectedBabak = babakList.find((b) => b.id === selectedBabakId) || babakList[0];

  const loadData = async (targetBabakId = selectedBabakId) => {
    try {
      setErrorMsg('');
      const allBabak = await getAllBabak();
      setBabakList(allBabak);

      const activeBabak = allBabak.find((b) => b.id === targetBabakId) || allBabak[0];
      if (!activeBabak) return;

      setModeLolos(activeBabak.aturan_seleksi?.mode || 'per_prodi');
      setKuotaLolos(activeBabak.aturan_seleksi?.kuota || 20);

      const roundList = await getRoundsByBabak(activeBabak.id);
      setRounds(roundList);

      try {
        const keys = await getSuperadminRoundKeys(pin, activeBabak.id);
        setSavedKeys(keys);
        setKeyDrafts((prev) => {
          const next = { ...prev };
          for (const r of roundList) {
            if (keys[r.id] !== undefined) {
              next[r.id] = keys[r.id];
            } else if (next[r.id] === undefined) {
              next[r.id] = '';
            }
          }
          return next;
        });
      } catch (keyErr) {
        setSavedKeys({});
        setErrorMsg(keyErr.message);
      }

      const logs = await getAuditLogs();
      setAuditLogs(logs);
    } catch (err) {
      setErrorMsg(err.message);
    }
  };

  useEffect(() => {
    loadData(selectedBabakId);
  }, [selectedBabakId]);

  const showToast = (msg) => {
    setStatusMsg(msg);
    setTimeout(() => setStatusMsg(''), 4000);
  };

  const handleSaveRoundKey = async (round) => {
    const val = (keyDrafts[round.id] ?? '').trim();
    if (!val) {
      alert('Isi kunci jawaban terlebih dahulu sebelum menyimpan');
      return;
    }
    try {
      const res = await saveRoundKey(pin, round.id, val);
      showToast(res.message || `Kunci ${round.nama} berhasil disimpan`);
      await loadData(selectedBabakId);
    } catch (err) {
      alert(`Gagal menyimpan kunci: ${err.message}`);
    }
  };

  const handleAddRound = async () => {
    try {
      const defaultJenis = selectedBabak?.tipe === 'pilihan_ganda' ? 'huruf' : 'angka';
      await manageRound(pin, selectedBabakId, 'tambah', { jenisJawaban: defaultJenis });
      showToast(`Ronde baru ditambahkan ke ${selectedBabak?.nama || 'babak'}`);
      await loadData(selectedBabakId);
    } catch (err) {
      alert(err.message);
    }
  };

  const handleDeleteRound = async (round) => {
    if (rounds.length <= 1) {
      alert('Minimal harus ada 1 ronde di dalam babak');
      return;
    }
    if (!window.confirm(`Hapus ${round.nama}? Seluruh percobaan pada ronde ini ikut terhapus.`)) {
      return;
    }
    try {
      await manageRound(pin, selectedBabakId, 'hapus', { roundId: round.id });
      showToast(`${round.nama} dihapus dan nomor urut dirapikan`);
      await loadData(selectedBabakId);
    } catch (err) {
      alert(err.message);
    }
  };

  const handleSaveConfig = async (e) => {
    e.preventDefault();
    try {
      await updateBabakConfig(pin, selectedBabakId, {
        modeLolos,
        kuotaLolos: Number(kuotaLolos) || 20,
        perProdi: 2,
      });
      showToast(`Pengaturan ${selectedBabak?.nama} disimpan`);
      await loadData(selectedBabakId);
    } catch (err) {
      alert(err.message);
    }
  };

  const handleFinalisasi = async () => {
    const targetRound = rounds.find((r) => r.status === 'aktif') || rounds[rounds.length - 1];
    if (!targetRound) return;

    if (
      !window.confirm(
        `Finalisasi mengunci daftar lolos (${modeLolos === 'per_prodi' ? '2 Terbaik / Prodi' : `Kuota ${kuotaLolos}`}) dan membuka jawaban di layar proyektor. Lanjutkan?`
      )
    ) {
      return;
    }

    try {
      const res = await finalizeRound(pin, targetRound.id);
      showToast(`Finalisasi selesai: ${res.total_lolos} lolos, ${res.total_deathmatch} deathmatch`);
      await loadData(selectedBabakId);
    } catch (err) {
      alert(`Gagal finalisasi: ${err.message}`);
    }
  };

  const activeOrLastRound = rounds.find((r) => r.status === 'aktif') || rounds[rounds.length - 1];
  const isFinalized = Boolean(activeOrLastRound?.final_at);

  return (
    <div
      className="relative min-h-screen text-text p-4 sm:p-6 flex flex-col items-center bg-cover bg-center bg-fixed"
      style={{ backgroundImage: "url('/assets/bg-display.webp')" }}
    >
      {/* Superadmin Dark Vignette Overlay */}
      <div
        className="fixed inset-0 pointer-events-none z-0"
        style={{ backgroundColor: 'rgba(11, 8, 9, 0.52)' }}
      />
      <div className="relative z-10 w-full max-w-5xl flex flex-col gap-5">
        {/* Top Warning Banner: Superadmin Restricted Area */}
        <header className="rounded-2xl bg-gradient-to-r from-red-700/40 via-black-800 to-black-800 border-2 border-red-600/60 p-5 flex flex-wrap items-center justify-between gap-4 shadow-2xl">
          <div className="flex items-center gap-3">
            <div className="w-12 h-12 rounded-xl bg-red-600 flex items-center justify-center text-white shadow-lg shrink-0">
              <ShieldAlert className="w-6 h-6" />
            </div>
            <div className="flex flex-col">
              <div className="flex items-center gap-2">
                <span className="font-headline text-lg uppercase text-text tracking-wide">
                  Panel Superadmin · Kunci Jawaban & Pengaturan Babak
                </span>
                <span className="px-2 py-0.5 rounded bg-red-600 text-white font-headline text-[10px] uppercase font-bold">
                  S1 PRIVAT
                </span>
              </div>
              <p className="text-xs text-muted">
                Siapkan kunci seluruh ronde sebelum acara dimulai. Kunci tersimpan di tabel privat{' '}
                <code className="text-red-300">round_secrets</code> dan terisolasi dari Admin & Peserta.
              </p>
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <SupabaseStatusBadge compact />
            {authSession ? (
              <>
                <span className="px-3 py-1.5 rounded-xl bg-black-700 border border-line text-xs font-headline text-text">
                  {authSession.nama || 'Superadmin'}
                </span>
                {onLogout && (
                  <button
                    type="button"
                    onClick={onLogout}
                    className="px-3 py-1.5 rounded-xl bg-black-700 hover:bg-red-900/50 border border-line text-xs font-headline uppercase text-muted hover:text-text transition-colors"
                  >
                    Keluar
                  </button>
                )}
              </>
            ) : (
              <>
                <span className="text-xs text-muted font-headline uppercase">PIN:</span>
                <input
                  type="password"
                  value={pin}
                  onChange={(e) => setPin(e.target.value)}
                  placeholder="PIN Superadmin"
                  className="w-28 px-3 py-1.5 rounded-xl bg-black-700 border border-line text-xs text-text font-headline text-center tracking-widest"
                  title="PIN Superadmin untuk otorisasi"
                />
                <button
                  type="button"
                  onClick={() => loadData(selectedBabakId)}
                  className="px-3 py-1.5 rounded-xl bg-black-700 hover:bg-black-600 border border-line text-xs font-headline uppercase text-text"
                >
                  Verifikasi
                </button>
              </>
            )}
          </div>
        </header>

        {/* Babak Selector Tabs */}
        <div className="flex flex-wrap items-center gap-2 border-b border-line pb-3">
          {babakList.map((b) => {
            const isSelected = b.id === selectedBabakId;
            return (
              <button
                key={b.id}
                type="button"
                onClick={() => setSelectedBabakId(b.id)}
                className={`px-4 py-2 rounded-xl font-headline text-xs sm:text-sm uppercase tracking-wider transition-all flex items-center gap-2 ${
                  isSelected
                    ? 'bg-red-600 text-white shadow-[0_0_16px_rgba(200,16,46,0.35)]'
                    : 'bg-black-800 text-muted hover:text-text border border-line'
                }`}
              >
                <span>
                  Babak {b.urutan} · {b.nama}
                </span>
                {b.status === 'aktif' && (
                  <span className="w-2 h-2 rounded-full bg-ok inline-block" title="Babak Aktif" />
                )}
              </button>
            );
          })}
        </div>

        {statusMsg && (
          <div className="p-3.5 rounded-xl bg-ok-bg border border-ok/30 text-ok text-xs font-semibold flex items-center gap-2">
            <CheckCircle className="w-4 h-4 shrink-0" />
            <span>{statusMsg}</span>
          </div>
        )}

        {errorMsg && (
          <div className="p-3.5 rounded-xl bg-red-700/20 border border-red-700/40 text-red-300 text-xs font-semibold">
            {errorMsg}
          </div>
        )}

        {/* Babak Config Card: Mode Kelolosan & Kuota Lolos */}
        <form
          onSubmit={handleSaveConfig}
          className="rounded-2xl backdrop-blur-md bg-[#141012]/80 border border-[#3A2A2D] p-5 flex flex-wrap items-end justify-between gap-4 shadow-xl"
        >
          <div className="flex items-center gap-2.5 w-full sm:w-auto">
            <Sliders className="w-4 h-4 text-red-500 shrink-0" />
            <div>
              <h2 className="font-headline text-base uppercase text-text tracking-wide">
                Aturan Seleksi: {selectedBabak?.nama || 'Babak'}
              </h2>
              <p className="text-[11px] text-muted">
                Sesuaikan mode kelolosan & kuota per babak tanpa mengubah kode
              </p>
            </div>
          </div>

          <div className="flex flex-wrap items-end gap-3 flex-1 justify-end">
            <div className="flex flex-col gap-1">
              <label className="text-[11px] text-muted font-semibold">Mode Kelolosan</label>
              <select
                value={modeLolos}
                onChange={(e) => setModeLolos(e.target.value)}
                className="px-3 py-2 rounded-xl bg-black-700 border border-line text-xs text-text font-semibold"
              >
                <option value="per_prodi">2 Terbaik per Prodi (Babak 1)</option>
                <option value="top_n">Top N Global (Death Match / Lanjutan)</option>
                <option value="benar">Hanya yang Benar = Lolos</option>
              </select>
            </div>

            <div className="flex flex-col gap-1 w-28">
              <label className="text-[11px] text-muted font-semibold">Kuota Lolos</label>
              <input
                type="number"
                min="1"
                max="50"
                value={kuotaLolos}
                onChange={(e) => setKuotaLolos(e.target.value)}
                className="px-3 py-2 rounded-xl bg-black-700 border border-line text-xs text-text font-headline tabular-nums"
              />
            </div>

            <button
              type="submit"
              className="px-4 py-2 rounded-xl bg-black-700 hover:bg-black-600 border border-line text-text font-headline text-xs uppercase tracking-wider flex items-center gap-1.5"
            >
              <Save className="w-3.5 h-3.5 text-red-500" />
              <span>Simpan Aturan</span>
            </button>
          </div>
        </form>

        {/* Multi-Ronde Key Management Card */}
        <section className="rounded-2xl backdrop-blur-md bg-[#141012]/80 border border-[#3A2A2D] p-5 flex flex-col gap-4 shadow-xl">
          <div className="flex flex-wrap items-center justify-between gap-3 border-b border-line pb-3">
            <div>
              <h2 className="font-headline text-lg uppercase text-text tracking-wide flex items-center gap-2">
                <Key className="w-4 h-4 text-red-500" />
                <span>Daftar Ronde & Kunci Jawaban ({rounds.length}/30)</span>
              </h2>
              <p className="text-xs text-muted">
                Tipe babak: <strong className="text-text">{selectedBabak?.tipe || 'angka_cepat'}</strong> •
                Mengganti kunci otomatis mengosongkan jawaban ronde tersebut (PRD L-17)
              </p>
            </div>

            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={handleAddRound}
                disabled={rounds.length >= 30}
                className="px-4 py-2 rounded-xl bg-red-600 hover:bg-red-500 disabled:opacity-50 text-white font-headline text-xs uppercase tracking-wider flex items-center gap-1.5 shadow"
              >
                <Plus className="w-4 h-4" />
                <span>Tambah Ronde</span>
              </button>

              <button
                type="button"
                onClick={handleFinalisasi}
                disabled={isFinalized}
                className={`px-4 py-2 rounded-xl font-headline text-xs uppercase tracking-wider flex items-center gap-1.5 ${
                  isFinalized
                    ? 'bg-black-700 text-muted border border-line opacity-60 cursor-not-allowed'
                    : 'bg-black-700 hover:bg-red-700/40 text-red-300 border border-red-600/50'
                }`}
              >
                {isFinalized ? <Lock className="w-3.5 h-3.5" /> : <Unlock className="w-3.5 h-3.5" />}
                <span>{isFinalized ? 'Sudah Difinalisasi' : 'Finalisasi Hasil'}</span>
              </button>
            </div>
          </div>

          {/* Rounds List */}
          <div className="flex flex-col gap-2.5">
            {rounds.map((r) => {
              const hasSaved = savedKeys[r.id] !== undefined && savedKeys[r.id] !== '';
              const draft = keyDrafts[r.id] ?? '';
              const isHuruf = r.jenis_jawaban === 'huruf' || selectedBabak?.tipe === 'pilihan_ganda';
              const isKata = r.jenis_jawaban === 'kata';

              return (
                <div
                  key={r.id}
                  className="p-3.5 rounded-xl bg-black-700/70 border border-line flex flex-wrap items-center justify-between gap-3"
                >
                  {/* Round Identity & Status */}
                  <div className="flex items-center gap-3 min-w-[200px]">
                    <span className="w-7 h-7 rounded-lg bg-black-800 border border-line flex items-center justify-center font-headline text-xs font-bold text-red-300 tabular-nums">
                      {r.urutan}
                    </span>
                    <div className="flex flex-col">
                      <div className="flex items-center gap-2">
                        <span className="font-headline text-sm uppercase text-text">{r.nama}</span>
                        <span
                          className={`px-2 py-0.5 rounded text-[10px] font-headline uppercase font-bold ${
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
                      <span className="text-[11px] text-muted">
                        Format: {isHuruf ? 'Pilihan Ganda (A–E)' : isKata ? 'Teks / Kata' : 'Angka'} •{' '}
                        {hasSaved ? (
                          <span className="text-ok">Kunci tersimpan</span>
                        ) : (
                          <span className="text-warn">Belum ada kunci</span>
                        )}
                      </span>
                    </div>
                  </div>

                  {/* Key Input + Save + Delete */}
                  <div className="flex flex-wrap items-center gap-2 flex-1 justify-end">
                    {isHuruf ? (
                      <div className="flex items-center gap-1">
                        {['A', 'B', 'C', 'D', 'E'].map((opt) => (
                          <button
                            key={opt}
                            type="button"
                            onClick={() => setKeyDrafts((prev) => ({ ...prev, [r.id]: opt }))}
                            className={`w-9 h-9 rounded-lg font-headline text-sm font-bold transition-all ${
                              draft.toUpperCase() === opt
                                ? 'bg-red-600 text-white shadow'
                                : 'bg-black-800 text-muted hover:text-text border border-line'
                            }`}
                          >
                            {opt}
                          </button>
                        ))}
                      </div>
                    ) : (
                      <input
                        type="text"
                        value={draft}
                        onChange={(e) => setKeyDrafts((prev) => ({ ...prev, [r.id]: e.target.value }))}
                        placeholder={isKata ? 'Variasi kata (pisahkan koma)' : 'Kunci angka (misal: 42 atau 12,5)'}
                        className="w-56 sm:w-64 px-3 py-2 rounded-xl bg-black-800 border border-line text-text font-headline text-base tracking-wider placeholder-muted/40 focus:border-red-500 focus:outline-none tabular-nums"
                      />
                    )}

                    <button
                      type="button"
                      onClick={() => handleSaveRoundKey(r)}
                      className="px-4 py-2 rounded-xl bg-red-600 hover:bg-red-500 text-white font-headline text-xs uppercase tracking-wider flex items-center gap-1.5"
                    >
                      <Save className="w-3.5 h-3.5" />
                      <span>Simpan</span>
                    </button>

                    <button
                      type="button"
                      onClick={() => handleDeleteRound(r)}
                      disabled={rounds.length <= 1 || r.status === 'aktif'}
                      title={r.status === 'aktif' ? 'Ronde aktif tidak dapat dihapus' : 'Hapus ronde'}
                      className="p-2 rounded-xl bg-black-800 hover:bg-red-700/40 disabled:opacity-40 text-muted hover:text-red-300 border border-line transition-colors"
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </div>
                </div>
              );
            })}
          </div>
        </section>

        {/* Audit Log Card */}
        <div className="rounded-2xl backdrop-blur-md bg-[#141012]/80 border border-[#3A2A2D] p-5 flex flex-col gap-3 shadow-md">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2">
              <FileText className="w-4 h-4 text-red-500" />
              <h3 className="font-headline text-sm uppercase text-text tracking-wide">
                Log Audit Panitia
              </h3>
            </div>
            <button
              type="button"
              onClick={() => loadData(selectedBabakId)}
              className="text-xs text-muted hover:text-text flex items-center gap-1"
            >
              <RotateCcw className="w-3.5 h-3.5" />
              <span>Segarkan</span>
            </button>
          </div>

          <div className="text-xs text-muted flex flex-col gap-1.5 max-h-52 overflow-y-auto">
            {auditLogs.map((log) => (
              <div
                key={log.id}
                className="p-2.5 rounded-lg bg-black-700/60 flex items-center justify-between border border-line/60"
              >
                <div className="flex items-center gap-2 min-w-0">
                  <span className="font-headline text-[10px] text-red-300 uppercase px-1.5 py-0.5 rounded bg-black-800 border border-line shrink-0">
                    {log.aksi}
                  </span>
                  <span className="text-text truncate">{log.detail}</span>
                  <span className="text-muted text-[11px] shrink-0">({log.pelaku})</span>
                </div>
                <span className="font-headline text-[11px] tabular-nums text-muted shrink-0 ml-2">
                  {new Date(log.waktu).toLocaleString('id-ID')}
                </span>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}
