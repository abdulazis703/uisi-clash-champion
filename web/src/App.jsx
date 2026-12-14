import React, { useState, useEffect, useRef } from 'react';
import MasukPeserta from './peserta/MasukPeserta';
import MenungguSoal from './peserta/MenungguSoal';
import PerhatikanLayar from './peserta/PerhatikanLayar';
import IsiJawaban from './peserta/IsiJawaban';
import PopupHasilBenar from './peserta/PopupHasilBenar';
import PopupHasilSalah from './peserta/PopupHasilSalah';
import StatusAkhir from './peserta/StatusAkhir';
import Pembuka from './display/Pembuka';
import TimerDisplay from './display/TimerDisplay';
import LeaderboardLive from './display/LeaderboardLive';
import LeaderboardFinal from './display/LeaderboardFinal';
import PapanProdi from './display/PapanProdi';
import Podium from './display/Podium';
import KontrolLangsung from './admin/KontrolLangsung';
import KunciJawabanSuperadmin from './superadmin/KunciJawabanSuperadmin';
import LoginPanitia from './components/LoginPanitia';
import {
  Layers,
  Smartphone,
  Monitor,
  Shield,
  Settings,
  Trophy,
  Sparkles,
  LayoutGrid,
  Timer,
  Tv,
} from 'lucide-react';

const SCREENS = [
  { id: 'd1', label: 'D1: Pembuka Arena (Key 1)', group: 'display', icon: Tv },
  { id: 'd2', label: 'D2: Hitung Mundur Timer (Key 2)', group: 'display', icon: Timer },
  { id: 'd3', label: 'D3: Leaderboard Live (Key 3)', group: 'display', icon: Monitor },
  { id: 'd4', label: 'D4: Leaderboard Final (Key 4)', group: 'display', icon: Monitor },
  { id: 'd5', label: 'D5: Papan per Prodi (Key 5)', group: 'display', icon: LayoutGrid },
  { id: 'd10', label: 'D10: Podium 3 Besar', group: 'display', icon: Trophy },
  { id: 'p1', label: 'P1: Masuk Peserta (Login)', group: 'peserta', icon: Smartphone },
  { id: 'p2', label: 'P2: Menunggu Soal', group: 'peserta', icon: Smartphone },
  { id: 'p3', label: 'P3: Perhatikan Layar', group: 'peserta', icon: Smartphone },
  { id: 'p4', label: 'P4: Isi Jawaban (Keypad)', group: 'peserta', icon: Smartphone },
  { id: 'p5-ok', label: 'P5: Pop-up Benar', group: 'peserta', icon: Sparkles },
  { id: 'p5-err', label: 'P5: Pop-up Salah', group: 'peserta', icon: Smartphone },
  { id: 'p6', label: 'P6: Status Akhir (Lolos/Deathmatch)', group: 'peserta', icon: Smartphone },
  { id: 'a2', label: 'A2: Kontrol Langsung Admin', group: 'admin', icon: Settings },
  { id: 's1', label: 'S1: Kunci Jawaban Superadmin', group: 'superadmin', icon: Shield },
];

export default function App() {
  const [activeScreen, setActiveScreen] = useState('d3');
  const [navVisible, setNavVisible] = useState(false);
  const [broadcastControlsVisible, setBroadcastControlsVisible] = useState(false);
  const [autoRotate, setAutoRotate] = useState(true);
  const hideTimerRef = useRef(null);

  const [loggedInParticipant, setLoggedInParticipant] = useState({
    id: 1,
    nama: 'Abdul Azis',
    prodi: 'S1 Sistem Informasi',
    kode_akses: 'UCC-01A',
    nim: '230101',
    foto_path: '/photos/abdul-azis.jpg',
    meja: '01',
  });

  const [panitiaSession, setPanitiaSession] = useState(() => {
    try {
      const saved = sessionStorage.getItem('ucc_panitia_session');
      return saved ? JSON.parse(saved) : null;
    } catch {
      return null;
    }
  });

  const handlePanitiaLogin = (session) => {
    setPanitiaSession(session);
    try {
      sessionStorage.setItem('ucc_panitia_session', JSON.stringify(session));
    } catch {
      // Ignore storage quota errors
    }
  };

  const handlePanitiaLogout = () => {
    setPanitiaSession(null);
    try {
      sessionStorage.removeItem('ucc_panitia_session');
    } catch {
      // Ignore storage errors
    }
  };

  const isDisplayMode = activeScreen.startsWith('d');

  // URL hash / pathname routing
  useEffect(() => {
    const handleRoute = () => {
      const path = window.location.pathname.toLowerCase();
      const hash = window.location.hash.toLowerCase().replace('#', '');

      if (path.includes('display') || hash === 'display') {
        setActiveScreen('d3');
      } else if (hash === 'd1') {
        setActiveScreen('d1');
      } else if (hash === 'd2') {
        setActiveScreen('d2');
      } else if (path.includes('prodi') || hash === 'prodi' || hash === 'd5') {
        setActiveScreen('d5');
      } else if (path.includes('podium') || hash === 'podium' || hash === 'd10') {
        setActiveScreen('d10');
      } else if (path.includes('admin') || hash === 'admin') {
        setActiveScreen('a2');
      } else if (path.includes('superadmin') || hash === 'superadmin') {
        setActiveScreen('s1');
      } else if (path.includes('peserta') || hash === 'peserta') {
        setActiveScreen('p1');
      }
    };

    handleRoute();
    window.addEventListener('hashchange', handleRoute);
    return () => window.removeEventListener('hashchange', handleRoute);
  }, []);

  // Clean Broadcast Mode: mouse top-edge reveal + keyboard shortcuts (F, Space, 1-5, Esc)
  useEffect(() => {
    if (!isDisplayMode) {
      setBroadcastControlsVisible(true);
      return;
    }

    setBroadcastControlsVisible(false);

    const handleMouseMove = (e) => {
      if (e.clientY <= 36) {
        setBroadcastControlsVisible(true);
        if (hideTimerRef.current) clearTimeout(hideTimerRef.current);
      } else if (!navVisible && e.clientY > 80) {
        if (hideTimerRef.current) clearTimeout(hideTimerRef.current);
        hideTimerRef.current = setTimeout(() => {
          setBroadcastControlsVisible(false);
        }, 1200);
      }
    };

    const handleKeyDown = (e) => {
      const tag = document.activeElement?.tagName?.toLowerCase();
      if (tag === 'input' || tag === 'textarea' || tag === 'select') return;

      if (e.key === 'Escape') {
        setBroadcastControlsVisible((v) => !v);
      } else if (e.key === 'f' || e.key === 'F') {
        e.preventDefault();
        if (!document.fullscreenElement) {
          document.documentElement.requestFullscreen?.().catch(() => {});
        } else {
          document.exitFullscreen?.().catch(() => {});
        }
      } else if (e.code === 'Space') {
        e.preventDefault();
        setAutoRotate((v) => !v);
      } else if (e.key === '1') {
        setActiveScreen('d1');
      } else if (e.key === '2') {
        setActiveScreen('d2');
      } else if (e.key === '3') {
        setActiveScreen('d3');
      } else if (e.key === '4') {
        setActiveScreen('d4');
      } else if (e.key === '5') {
        setActiveScreen('d5');
      }
    };

    window.addEventListener('mousemove', handleMouseMove);
    window.addEventListener('keydown', handleKeyDown);
    return () => {
      window.removeEventListener('mousemove', handleMouseMove);
      window.removeEventListener('keydown', handleKeyDown);
      if (hideTimerRef.current) clearTimeout(hideTimerRef.current);
    };
  }, [isDisplayMode, navVisible]);

  const handleLogin = (participant) => {
    setLoggedInParticipant(participant);
    setActiveScreen('p4');
  };

  const showChrome = !isDisplayMode || broadcastControlsVisible || navVisible;

  return (
    <div className="relative min-h-screen text-text">
      {/* Top Quick Role Navigation Bar (Hidden in Display Broadcast Mode unless cursor at top or Esc pressed) */}
      <nav
        className={`fixed top-0 left-0 right-0 z-40 bg-black-900/90 backdrop-blur-md border-b border-line/60 px-4 py-2 flex items-center justify-between shadow-lg transition-transform duration-300 ${
          showChrome ? 'translate-y-0' : '-translate-y-full pointer-events-none'
        }`}
      >
        <div className="flex items-center gap-2.5">
          <img src="/assets/logo-emblem.webp" alt="UCC" className="h-7 w-auto object-contain" />
          <span className="font-headline text-sm uppercase text-red-300 tracking-wider hidden sm:inline">
            UCC 2027
          </span>
          {isDisplayMode && (
            <span className="hidden lg:inline text-[10px] text-muted ml-2 px-2 py-0.5 rounded bg-black-800 border border-line">
              Pintasan: [1–5] Layar • [Spasi] Rotasi • [F] Layar Penuh • [Esc] Menu
            </span>
          )}
        </div>

        {/* Quick Role Switcher Pills (4 Role: Display, Peserta, Admin, Superadmin) */}
        <div className="flex items-center gap-1 sm:gap-2">
          <button
            type="button"
            onClick={() => setActiveScreen('d3')}
            className={`px-3 py-1.5 rounded-xl font-headline text-xs uppercase tracking-wider flex items-center gap-1.5 transition-all ${
              activeScreen.startsWith('d')
                ? 'bg-red-600 text-white shadow-[0_0_12px_rgba(200,16,46,0.5)]'
                : 'bg-black-800 text-muted hover:text-text border border-line'
            }`}
          >
            <Monitor className="w-3.5 h-3.5" />
            <span>Display</span>
          </button>

          <button
            type="button"
            onClick={() => setActiveScreen('p1')}
            className={`px-3 py-1.5 rounded-xl font-headline text-xs uppercase tracking-wider flex items-center gap-1.5 transition-all ${
              activeScreen.startsWith('p')
                ? 'bg-red-600 text-white shadow-[0_0_12px_rgba(200,16,46,0.5)]'
                : 'bg-black-800 text-muted hover:text-text border border-line'
            }`}
          >
            <Smartphone className="w-3.5 h-3.5" />
            <span>Peserta</span>
          </button>

          <button
            type="button"
            onClick={() => setActiveScreen('a2')}
            className={`px-3 py-1.5 rounded-xl font-headline text-xs uppercase tracking-wider flex items-center gap-1.5 transition-all ${
              activeScreen === 'a2'
                ? 'bg-red-600 text-white shadow-[0_0_12px_rgba(200,16,46,0.5)]'
                : 'bg-black-800 text-muted hover:text-text border border-line'
            }`}
          >
            <Settings className="w-3.5 h-3.5" />
            <span>Admin</span>
          </button>

          <button
            type="button"
            onClick={() => setActiveScreen('s1')}
            className={`px-3 py-1.5 rounded-xl font-headline text-xs uppercase tracking-wider flex items-center gap-1.5 transition-all ${
              activeScreen === 's1'
                ? 'bg-red-600 text-white shadow-[0_0_12px_rgba(200,16,46,0.5)]'
                : 'bg-black-800 text-muted hover:text-text border border-line'
            }`}
          >
            <Shield className="w-3.5 h-3.5" />
            <span>Superadmin</span>
          </button>
        </div>
      </nav>

      {/* Screen Container (Edge-to-edge full screen in Display Broadcast Mode) */}
      <div className={isDisplayMode ? '' : 'pt-12'}>
        {activeScreen === 'p1' && <MasukPeserta onLogin={handleLogin} />}
        {activeScreen === 'p2' && <MenungguSoal participant={loggedInParticipant} />}
        {activeScreen === 'p3' && <PerhatikanLayar />}
        {activeScreen === 'p4' && <IsiJawaban participant={loggedInParticipant} />}
        {activeScreen === 'p5-ok' && (
          <div className="relative min-h-screen">
            <IsiJawaban participant={loggedInParticipant} />
            <PopupHasilBenar participant={loggedInParticipant} rank={1} waktu="11,40" onClose={() => setActiveScreen('p4')} />
          </div>
        )}
        {activeScreen === 'p5-err' && (
          <div className="relative min-h-screen">
            <IsiJawaban participant={loggedInParticipant} />
            <PopupHasilSalah participant={loggedInParticipant} remainingSeconds={35} onClose={() => setActiveScreen('p4')} />
          </div>
        )}
        {activeScreen === 'p6' && (
          <StatusAkhir participant={loggedInParticipant} status="lolos" roundName="Symphonic Math • Ronde 1" />
        )}
        {activeScreen === 'd1' && <Pembuka />}
        {activeScreen === 'd2' && <TimerDisplay />}
        {activeScreen === 'd3' && (
          <LeaderboardLive
            autoRotate={autoRotate}
            onToggleAutoRotate={() => setAutoRotate((v) => !v)}
          />
        )}
        {activeScreen === 'd4' && <LeaderboardFinal />}
        {activeScreen === 'd5' && <PapanProdi />}
        {activeScreen === 'd10' && <Podium />}
        {activeScreen === 'a2' &&
          (panitiaSession ? (
            <KontrolLangsung authSession={panitiaSession} onLogout={handlePanitiaLogout} />
          ) : (
            <LoginPanitia targetRole="admin" onSuccess={handlePanitiaLogin} />
          ))}
        {activeScreen === 's1' &&
          (panitiaSession && panitiaSession.role === 'superadmin' ? (
            <KunciJawabanSuperadmin authSession={panitiaSession} onLogout={handlePanitiaLogout} />
          ) : (
            <LoginPanitia targetRole="superadmin" onSuccess={handlePanitiaLogin} />
          ))}
      </div>

      {/* Floating Detailed Screen Selector (Also hidden during Clean Broadcast Mode) */}
      <div
        className={`fixed bottom-3 right-3 z-50 flex flex-col items-end gap-2 transition-opacity duration-300 ${
          showChrome ? 'opacity-100' : 'opacity-0 pointer-events-none'
        }`}
      >
        {navVisible && (
          <div className="bg-black-800/95 border border-line p-3 rounded-2xl shadow-2xl backdrop-blur-xl flex flex-col gap-2 max-w-xs max-h-[75vh] overflow-y-auto">
            <div className="text-[11px] font-headline text-red-300 uppercase tracking-wider px-2">
              Pilih Layar Kompetisi:
            </div>
            <div className="grid grid-cols-1 gap-1">
              {SCREENS.map((s) => {
                const Icon = s.icon;
                const isSelected = activeScreen === s.id;
                return (
                  <button
                    key={s.id}
                    type="button"
                    onClick={() => {
                      setActiveScreen(s.id);
                      setNavVisible(false);
                    }}
                    className={`flex items-center gap-2.5 px-3 py-2 rounded-xl text-left text-xs transition-all ${
                      isSelected
                        ? 'bg-red-600 text-white font-bold shadow-md'
                        : 'bg-black-700/60 text-muted hover:text-text hover:bg-black-700'
                    }`}
                  >
                    <Icon className="w-3.5 h-3.5 shrink-0" />
                    <span className="truncate">{s.label}</span>
                  </button>
                );
              })}
            </div>
          </div>
        )}

        <button
          type="button"
          onClick={() => setNavVisible(!navVisible)}
          className="flex items-center gap-2 px-3.5 py-2.5 rounded-full bg-red-600 hover:bg-red-500 text-white font-headline text-xs uppercase tracking-wider shadow-[0_0_20px_rgba(200,16,46,0.6)] transition-all active:scale-95"
        >
          <Layers className="w-4 h-4" />
          <span>Semua Layar ({activeScreen.toUpperCase()})</span>
        </button>
      </div>
    </div>
  );
}
