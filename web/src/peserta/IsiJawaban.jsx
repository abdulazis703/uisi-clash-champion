import React, { useState, useEffect } from 'react';
import { RotateCcw, History, ChevronDown, ChevronUp, Send, Delete, AlertCircle } from 'lucide-react';
import Avatar from '../components/Avatar';
import PopupHasilBenar from './PopupHasilBenar';
import PopupHasilSalah from './PopupHasilSalah';
import StatusAkhir from './StatusAkhir';
import {
  submitAnswer,
  getActiveRound,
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

  const syncRoundAndEligibility = async () => {
    try {
      const r = await getActiveRound();
      if (r) {
        setRound((prev) => ({ ...prev, ...r }));
        const elig = await getParticipantEligibility(participant.id, r);
        setEligibility(elig);
      }
    } catch (err) {
      console.error(err);
    }
  };

  useEffect(() => {
    syncRoundAndEligibility();
    const unsub = subscribeToArena({
      onRoundUpdate: () => syncRoundAndEligibility(),
      onQualificationUpdate: () => syncRoundAndEligibility(),
    });
    return () => unsub();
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

      const newEntry = {
        id: res.attempt_id || Date.now(),
        jawaban: val,
        waktu: new Date().toLocaleTimeString('id-ID'),
        status: res.status,
      };

      setHistory((prev) => [newEntry, ...prev]);
      setPopupMeta({
        rank: res.rank || 1,
        waktu: res.detik || '12,48',
      });

      setPopupState(res.status);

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
      className="relative min-h-[calc(100dvh-3rem)] w-full flex flex-col overflow-x-hidden text-text bg-cover bg-center bg-fixed"
      style={{ backgroundImage: "url('/assets/bg-mobile.webp')" }}
    >
      {/* Thin Dark Overlay for Keypad & Answer Contrast */}
      <div
        className="fixed inset-0 pointer-events-none z-0"
        style={{ backgroundColor: 'rgba(11, 8, 9, 0.38)' }}
      />

      {/* Main Container */}
      <main className="relative z-10 flex-1 flex flex-col max-w-md mx-auto w-full px-4 pt-3 pb-4 pb-safe gap-3">
        <div className="flex flex-col gap-2.5">
          {/* Header Info */}
          <div className="flex items-center justify-between gap-2">
            <div className="flex items-center gap-3 min-w-0">
              <Avatar
                src={participant.foto_path}
                nama={participant.nama}
                id={participant.id}
                size={42}
              />
              <div className="flex flex-col min-w-0">
                <div className="flex items-center gap-1.5 mb-0.5">
                  <span className="bg-red-700/30 text-red-300 font-headline text-[11px] px-2 py-0.5 rounded border border-red-700/40 truncate">
                    {round.babak_nama || round.nama || 'Babak Aktif'} • {round.nama || 'Ronde 1'}
                  </span>
                  <span className="bg-black-700 text-muted font-headline text-[11px] px-2 py-0.5 rounded border border-line">
                    #{participant.nim || '01'}
                  </span>
                </div>
                <h1 className="font-headline text-base text-text truncate">
                  {participant.nama}
                </h1>
                <p className="text-xs text-muted truncate">
                  {participant.prodi}
                </p>
              </div>
            </div>
          </div>

          {/* Center Answer Display Card */}
          <div className="relative overflow-hidden rounded-2xl bg-black-800/90 border border-line p-4 shadow-xl">
            <div className="absolute -top-12 -right-12 w-32 h-32 bg-red-600/15 rounded-full blur-2xl pointer-events-none" />

            <div className="flex items-center justify-between mb-2 relative z-10">
              <span className="text-xs font-semibold text-red-300">
                Jawabanmu
              </span>
              <span className="text-[11px] text-muted">
                Koma (,) & minus (-) aktif
              </span>
            </div>

            {/* Active Input Display */}
            <div className="flex items-center justify-between py-1 relative z-10">
              <div className="flex items-baseline gap-1 min-h-[48px]">
                <span className="font-headline text-4xl sm:text-5xl text-text tracking-wider tabular-nums select-none">
                  {val || '0'}
                </span>
                <span className="inline-block w-1 h-8 bg-red-500 animate-pulse rounded-full self-center" />
              </div>

              {/* Reset Icon Button */}
              <button
                type="button"
                onClick={() => handleKeyPress('clear')}
                title="Bersihkan input"
                className="w-11 h-11 rounded-xl bg-black-700 hover:bg-black-700/80 active:scale-95 text-muted hover:text-text flex items-center justify-center transition-all border border-line"
              >
                <RotateCcw className="w-5 h-5" />
              </button>
            </div>
          </div>

          {errorMessage && (
            <div className="p-3 rounded-xl bg-red-700/20 border border-red-700/40 text-red-300 text-xs flex items-center gap-2">
              <AlertCircle className="w-4 h-4 shrink-0" />
              <span>{errorMessage}</span>
            </div>
          )}

          {/* History Collapsible Accordion */}
          <div className="rounded-xl bg-black-800/70 border border-line overflow-hidden transition-all">
            <button
              type="button"
              onClick={() => setHistoryOpen(!historyOpen)}
              className="w-full flex items-center justify-between p-3 text-left hover:bg-black-700/50 transition-colors"
            >
              <div className="flex items-center gap-2">
                <History className="w-4 h-4 text-red-500" />
                <span className="text-xs font-semibold text-text">Riwayat jawabanmu</span>
                <span className="bg-black-700 text-muted font-headline text-[10px] px-2 py-0.5 rounded-full border border-line">
                  {history.length}
                </span>
              </div>
              {historyOpen ? (
                <ChevronUp className="w-4 h-4 text-muted" />
              ) : (
                <ChevronDown className="w-4 h-4 text-muted" />
              )}
            </button>

            {historyOpen && (
              <div className="flex flex-col gap-1.5 p-3 pt-0 bg-black-800/40 max-h-36 overflow-y-auto">
                {history.length === 0 ? (
                  <span className="text-xs text-muted p-2 text-center">Belum ada pengiriman jawaban</span>
                ) : (
                  history.map((h) => (
                    <div
                      key={h.id}
                      className="flex items-center justify-between px-3 py-2 rounded-lg bg-black-700/80 border border-line/60"
                    >
                      <div className="flex items-center gap-3">
                        <span className="font-headline text-base text-text tabular-nums">{h.jawaban}</span>
                        <span className="text-[11px] text-muted">Pukul {h.waktu}</span>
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

        {/* Dedicated Numeric Keypad */}
        <div className="flex flex-col gap-2">
          <div className="grid grid-cols-3 gap-2">
            {['1', '2', '3', '4', '5', '6', '7', '8', '9', '-', '0', ','].map((key) => (
              <button
                key={key}
                type="button"
                onClick={() => handleKeyPress(key)}
                className="h-14 rounded-xl bg-black-800 hover:bg-black-700 active:scale-95 border border-line text-text font-headline text-2xl flex items-center justify-center transition-all select-none shadow-sm"
              >
                {key}
              </button>
            ))}
          </div>

          <div className="grid grid-cols-4 gap-2 pt-0.5">
            <button
              type="button"
              onClick={() => handleKeyPress('backspace')}
              className="col-span-1 h-14 rounded-xl bg-black-800 hover:bg-black-700 active:scale-95 border border-line text-muted hover:text-text flex items-center justify-center transition-all"
            >
              <Delete className="w-5 h-5" />
            </button>

            <button
              type="button"
              onClick={handleKirim}
              disabled={isSubmitting || !val}
              className="col-span-3 h-14 rounded-xl bg-red-600 hover:bg-red-500 active:scale-[0.98] disabled:opacity-50 text-white font-headline text-lg tracking-wider uppercase transition-all shadow-[0_0_24px_rgba(200,16,46,0.4)] flex items-center justify-center gap-2"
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
          rank={popupMeta.rank}
          waktu={popupMeta.waktu}
          onClose={() => setPopupState(null)}
        />
      )}
      {popupState === 'salah' && (
        <PopupHasilSalah
          remainingSeconds={null}
          onClose={() => setPopupState(null)}
        />
      )}
    </div>
  );
}
