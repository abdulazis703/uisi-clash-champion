import React, { useState, useEffect, useRef } from 'react';
import { RotateCcw, History, ChevronDown, ChevronUp, Send, Delete, AlertCircle } from 'lucide-react';
import Avatar from '../components/Avatar';
import PopupHasilBenar from './PopupHasilBenar';
import PopupHasilSalah from './PopupHasilSalah';
import StatusAkhir from './StatusAkhir';
import {
  submitAnswer,
  getActiveRound,
  getParticipantAttempts,
  getParticipantEligibility,
  subscribeToArena,
} from '../lib/api';

export default function IsiJawaban({
  participant = {
    id: 1,
    nama: 'Nadia Putri',
    prodi: 'S1 Sistem Informasi',
    kode_akses: 'UCC-01A',
    nim: '230101',
    meja: '01',
  },
  round: propRound,
  onKirim,
}) {
  const [val, setVal] = useState('');
  const [historyOpen, setHistoryOpen] = useState(false);
  const [round, setRound] = useState(
    propRound || {
      id: 1,
      urutan: 1,
      nama: 'Ronde 1',
      babak_nama: 'Babak Aktif',
      batas_detik: 60,
      soalIndex: 1,
      totalSoal: 1,
    }
  );
  const [history, setHistory] = useState([]);
  const [popupState, setPopupState] = useState(null); // 'benar' | 'salah' | null
  const [popupMeta, setPopupMeta] = useState({ rank: 1, waktu: '12,48' });
  const [errorMessage, setErrorMessage] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [eligibility, setEligibility] = useState({ eligible: true, finalStatus: null, message: null });
  const activeRoundIdRef = useRef(null);

  const syncRoundAndEligibility = async () => {
    try {
      const r = await getActiveRound();
      if (r) {
        const roundChanged = activeRoundIdRef.current !== r.id;
        activeRoundIdRef.current = r.id;
        setRound((prev) => ({ ...prev, ...r }));

        if (roundChanged) {
          setVal('');
          setPopupState(null);
          setErrorMessage('');
          const attempts = await getParticipantAttempts(participant.id, r.id).catch(() => []);
          setHistory(attempts);
        }

        const elig = await getParticipantEligibility(participant.id, r);
        setEligibility(elig);
      }
    } catch (err) {
      console.error(err);
    }
  };

  useEffect(() => {
    activeRoundIdRef.current = null;
    syncRoundAndEligibility();
    const unsub = subscribeToArena({
      onRoundUpdate: () => syncRoundAndEligibility(),
      onQualificationUpdate: () => syncRoundAndEligibility(),
    });
    const pollTimer = setInterval(syncRoundAndEligibility, 4000);
    return () => {
      unsub();
      clearInterval(pollTimer);
    };
  }, [participant.id]);

  const handleKeyPress = (char) => {
    setErrorMessage('');
    if (char === 'clear') {
      setVal('');
      return;
    }
    if (char === 'backspace') {
      setVal((prev) => prev.slice(0, -1));
      return;
    }
    if (char === '-') {
      if (val.startsWith('-')) {
        setVal((prev) => prev.slice(1));
      } else {
        setVal((prev) => '-' + prev);
      }
      return;
    }
    if (char === ',') {
      if (!val.includes(',')) {
        setVal((prev) => (prev === '' ? '0,' : prev + ','));
      }
      return;
    }
    // Limit max length to 12 digits
    if (val.replace('-', '').length >= 12) return;
    setVal((prev) => prev + char);
  };

  const handleKirim = async () => {
    if (!val || val === '-' || isSubmitting) return;

    setIsSubmitting(true);
    setErrorMessage('');

    try {
      // Call Supabase RPC submit_answer
      const res = await submitAnswer({
        participantId: participant.id,
        kodeAkses: participant.kode_akses || 'UCC-01A',
        roundId: round.id,
        nilai: val,
        sumber: 'peserta',
      });

      const isCorrect = res?.is_correct === true || res?.benar === true || res?.status === 'benar';
      const newEntry = {
        id: res.attempt_id || Date.now(),
        jawaban: val,
        waktu: new Date().toLocaleTimeString('id-ID'),
        is_correct: isCorrect,
        status: isCorrect ? 'benar' : 'salah',
      };

      setHistory((prev) => [newEntry, ...prev]);
      setPopupMeta({
        rank: res.rank || 1,
        waktu: res.detik || '12,48',
      });

      setPopupState(isCorrect ? 'benar' : 'salah');

      if (onKirim) {
        onKirim(val, res);
      }
    } catch (err) {
      setErrorMessage(err.message || 'Gagal mengirim jawaban');
    } finally {
      setIsSubmitting(false);
    }
  };

  // Lock keypad & show P6 StatusAkhir if participant is not eligible (PRD L-07) or round is finalized
  if (!eligibility.eligible) {
    return (
      <StatusAkhir
        participant={participant}
        status={eligibility.message?.includes('lolos') ? 'lolos' : 'tidak_ikut'}
        customMessage={eligibility.message}
        roundName={`${round.babak_nama || 'Babak'} • ${round.nama || 'Ronde 1'}`}
      />
    );
  }

  if (round.final_at && eligibility.finalStatus) {
    return (
      <StatusAkhir
        participant={participant}
        status={eligibility.finalStatus}
        roundName={`${round.babak_nama || 'Babak'} • ${round.nama || 'Ronde 1'}`}
      />
    );
  }

  return (
    <div
      className="relative min-h-[100dvh] w-full overflow-x-hidden text-text bg-cover bg-center bg-fixed"
      style={{ backgroundImage: "url('/assets/bg-mobile.webp')" }}
    >
      {/* Thin Dark Overlay for Keypad & Answer Contrast */}
      <div
        className="fixed inset-0 pointer-events-none z-0"
        style={{ backgroundColor: 'rgba(11, 8, 9, 0.42)' }}
      />

      {/* Mobile-First Main Container (fits 100dvh cleanly without excess scroll) */}
      <main className="relative z-10 min-h-[100dvh] w-full max-w-md mx-auto flex flex-col justify-between px-3 py-3 gap-2.5">
        <div className="flex flex-col gap-2.5">
          {/* Mini Player Header (Dark Glass + Gold Border + Hexagon Avatar) */}
          <div className="p-2.5 rounded-xl bg-[#141012]/85 backdrop-blur-md border border-amber-500/40 shadow-lg flex items-center justify-between gap-2.5">
            <div className="flex items-center gap-2.5 min-w-0 flex-1">
              <div
                className="shrink-0 p-[2px] bg-gradient-to-b from-[#FFE58F] via-[#D4AF37] to-[#8C6214] shadow-[0_0_10px_rgba(212,175,55,0.35)]"
                style={{
                  clipPath: 'polygon(50% 0%, 95% 25%, 95% 75%, 50% 100%, 5% 75%, 5% 25%)',
                }}
              >
                <Avatar
                  src={participant.foto_path}
                  nama={participant.nama}
                  id={participant.id}
                  size={44}
                  shape="hexagon"
                />
              </div>
              <div className="flex flex-col min-w-0 flex-1">
                <div className="flex items-center gap-1.5 mb-0.5 min-w-0">
                  <span className="bg-red-900/60 text-[#FFF8E7] font-headline text-[10px] uppercase tracking-wider px-2 py-0.5 rounded border border-amber-400/40 truncate">
                    {round.babak_nama || round.nama || 'Babak Aktif'} • {round.nama || 'Ronde 1'}
                  </span>
                  <span className="bg-black/60 text-[#F3D08A] font-headline text-[10px] px-1.5 py-0.5 rounded border border-amber-500/30 shrink-0">
                    #{participant.nim || '01'}
                  </span>
                </div>
                <h1 className="font-headline text-sm sm:text-base font-bold uppercase tracking-wide text-[#FFF8E7] truncate drop-shadow-[0_1px_2px_rgba(0,0,0,0.85)]">
                  {participant.nama}
                </h1>
                <p className="text-[11px] text-[#F3D08A] font-medium truncate">
                  {participant.prodi}
                </p>
              </div>
            </div>
          </div>

          {/* Center Answer Display Console */}
          <div className="relative overflow-hidden rounded-2xl bg-gradient-to-b from-[#1F090D] to-[#0B0406] border border-amber-400/50 p-3.5 shadow-inner">
            <div className="absolute -top-12 -right-12 w-32 h-32 bg-red-600/20 rounded-full blur-2xl pointer-events-none" />

            <div className="flex items-center justify-between mb-1.5 relative z-10">
              <span className="font-headline text-xs uppercase tracking-wider font-bold text-[#F3D08A]">
                Jawabanmu
              </span>
              <span className="text-[10px] text-amber-200/70">
                Koma (,) &amp; minus (-) aktif
              </span>
            </div>

            {/* Active Input Display */}
            <div className="flex items-center justify-between py-0.5 relative z-10">
              <div className="flex items-baseline gap-1 min-h-[44px] min-w-0 overflow-hidden">
                <span className="font-headline text-3xl sm:text-4xl font-extrabold text-[#FFF8E7] tracking-wider tabular-nums select-none drop-shadow-[0_2px_4px_rgba(0,0,0,0.8)] truncate">
                  {val || '0'}
                </span>
                <span className="inline-block w-1 h-7 bg-amber-400 animate-pulse rounded-full self-center shrink-0" />
              </div>

              {/* Reset Icon Button */}
              <button
                type="button"
                onClick={() => handleKeyPress('clear')}
                title="Bersihkan input"
                className="w-11 h-11 rounded-xl bg-gradient-to-b from-[#231418] to-[#11080A] hover:from-[#2E1A1F] hover:to-[#170B0E] active:scale-95 active:border-amber-400 text-[#F3D08A] hover:text-[#FFF8E7] flex items-center justify-center transition-all border border-amber-500/30 border-t-amber-300/30 touch-manipulation select-none shrink-0"
              >
                <RotateCcw className="w-5 h-5" />
              </button>
            </div>
          </div>

          {errorMessage && (
            <div className="p-2.5 rounded-xl bg-red-900/45 border border-red-500/50 text-red-200 text-xs flex items-center gap-2">
              <AlertCircle className="w-4 h-4 shrink-0 text-red-400" />
              <span>{errorMessage}</span>
            </div>
          )}

          {/* History Collapsible Accordion */}
          <div className="rounded-xl bg-[#141012]/80 backdrop-blur-md border border-amber-500/25 overflow-hidden transition-all">
            <button
              type="button"
              onClick={() => setHistoryOpen(!historyOpen)}
              className="w-full flex items-center justify-between px-3 py-2.5 text-left hover:bg-black/40 transition-colors touch-manipulation select-none"
            >
              <div className="flex items-center gap-2">
                <History className="w-4 h-4 text-[#D4AF37]" />
                <span className="text-xs font-semibold text-[#FFF8E7]">Riwayat jawabanmu</span>
                <span className="bg-black/60 text-[#F3D08A] font-headline text-[10px] px-2 py-0.5 rounded-full border border-amber-500/30">
                  {history.length}
                </span>
              </div>
              {historyOpen ? (
                <ChevronUp className="w-4 h-4 text-[#F3D08A]" />
              ) : (
                <ChevronDown className="w-4 h-4 text-[#F3D08A]" />
              )}
            </button>

            {historyOpen && (
              <div className="flex flex-col gap-1.5 p-2.5 pt-0 max-h-32 overflow-y-auto">
                {history.length === 0 ? (
                  <span className="text-xs text-muted p-2 text-center">Belum ada pengiriman jawaban</span>
                ) : (
                  history.map((h) => (
                    <div
                      key={h.id}
                      className="flex items-center justify-between px-3 py-1.5 rounded-lg bg-black/50 border border-amber-500/20"
                    >
                      <div className="flex items-center gap-3">
                        <span className="font-headline text-base text-[#FFF8E7] tabular-nums">{h.jawaban}</span>
                        <span className="text-[11px] text-[#F3D08A]/80">Pukul {h.waktu}</span>
                      </div>
                      <span
                        className={`text-[10px] font-headline uppercase px-2 py-0.5 rounded font-bold ${
                          h.status === 'benar'
                            ? 'bg-ok-bg text-ok border border-ok/30'
                            : 'bg-red-700/30 text-red-300 border border-red-700/40'
                        }`}
                      >
                        {h.status === 'benar' ? 'Benar' : 'Salah'}
                      </span>
                    </div>
                  ))
                )}
              </div>
            )}
          </div>
        </div>

        {/* Dedicated Numeric Keypad (Dark Metallic Glass + Gold Accent) */}
        <div className="flex flex-col gap-2">
          <div className="grid grid-cols-3 gap-2">
            {['1', '2', '3', '4', '5', '6', '7', '8', '9', '-', '0', ','].map((key) => (
              <button
                key={key}
                type="button"
                onClick={() => handleKeyPress(key)}
                className="min-h-[52px] h-14 rounded-xl bg-gradient-to-b from-[#231418] to-[#11080A] hover:from-[#2E1A1F] hover:to-[#170B0E] active:scale-95 active:border-amber-400 border border-amber-500/25 border-t-amber-300/30 text-[#FFF8E7] font-headline text-2xl font-bold flex items-center justify-center transition-all touch-manipulation select-none shadow-md"
              >
                {key}
              </button>
            ))}
          </div>

          <div className="grid grid-cols-4 gap-2 pt-0.5">
            <button
              type="button"
              onClick={() => handleKeyPress('backspace')}
              aria-label="Hapus satu digit"
              className="col-span-1 min-h-[52px] h-14 rounded-xl bg-gradient-to-b from-[#231418] to-[#11080A] hover:from-[#2E1A1F] hover:to-[#170B0E] active:scale-95 active:border-amber-400 border border-amber-500/25 border-t-amber-300/30 text-[#F3D08A] hover:text-[#FFF8E7] flex items-center justify-center transition-all touch-manipulation select-none shadow-md"
            >
              <Delete className="w-5 h-5" />
            </button>

            <button
              type="button"
              onClick={handleKirim}
              disabled={isSubmitting || !val}
              className="col-span-3 min-h-[52px] h-14 rounded-xl bg-gradient-to-r from-red-700 via-red-800 to-red-950 hover:from-red-600 hover:via-red-700 hover:to-red-900 active:scale-[0.98] disabled:opacity-50 border border-amber-400/60 text-[#FFF8E7] font-headline text-base sm:text-lg font-extrabold tracking-wider uppercase transition-all touch-manipulation select-none shadow-[0_0_24px_rgba(200,16,46,0.45),0_0_12px_rgba(212,175,55,0.2)] flex items-center justify-center gap-2"
            >
              <Send className="w-5 h-5" />
              <span>{isSubmitting ? 'Mengirim...' : 'Kirim Jawaban'}</span>
            </button>
          </div>
        </div>
      </main>

      {/* Popups */}
      {popupState === 'benar' && (
        <PopupHasilBenar
          participant={participant}
          rank={popupMeta.rank}
          waktu={popupMeta.waktu}
          onClose={() => setPopupState(null)}
        />
      )}
      {popupState === 'salah' && (
        <PopupHasilSalah
          participant={participant}
          remainingSeconds={null}
          onClose={() => setPopupState(null)}
        />
      )}
    </div>
  );
}
