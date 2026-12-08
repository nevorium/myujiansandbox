import React, { useState, useEffect } from 'react';
import {
  Sparkles,
  Swords,
  Binary,
  Cpu,
  Grid,
  Flame,
  BookOpen,
  Volume2,
  VolumeX,
  Trophy,
  Star,
  Zap,
  RotateCcw,
} from 'lucide-react';
import { INITIAL_PROGRESS } from './types';
import type { GameModeId, GameProgress } from './types';
import { sfx } from './utils/sound';
import { CodexModal } from './components/CodexModal';
import { DualityForgeGame } from './components/DualityForgeGame';
import { AlgebraSlicerGame } from './components/AlgebraSlicerGame';
import { CanonicalDecoderGame } from './components/CanonicalDecoderGame';
import { CircuitArchitectGame } from './components/CircuitArchitectGame';
import { KMapMatrixGame } from './components/KMapMatrixGame';
import { BossRushGame } from './components/BossRushGame';

const STORAGE_KEY = 'boolean_nexus_progress_v1';

interface ArenaCardMeta {
  id: GameModeId;
  chapter: string;
  title: string;
  desc: string;
  skills: string[];
  accent: string;
  badgeBg: string;
  icon: React.ReactNode;
}

const ARENA_MODES: ArenaCardMeta[] = [
  {
    id: 'duality-forge',
    chapter: 'BAB 1 & 2',
    title: 'Duality Forge',
    desc: "Tempa token ekspresi secara langsung! Latih bedanya Dualitas (S*) vs Komplemen Fungsi (f') serta 5 Postulat Huntington.",
    skills: ['Postulat Huntington', 'Dualitas (S*)', "Komplemen (f')"],
    accent: 'hover:border-violet-400/70 shadow-violet-950/30',
    badgeBg: 'bg-violet-500/15 text-violet-300 border-violet-400/30',
    icon: <Sparkles className="w-6 h-6 text-violet-300" />,
  },
  {
    id: 'algebra-slicer',
    chapter: 'BAB 3',
    title: 'Algebra Slicer',
    desc: 'Pertarungan kartu hukum Boolean! Tebas ekspresi panjang memakai Absorpsi, Trik Populer, Teorema Konsensus, dan De Morgan.',
    skills: ['a + ab = a', "a + a'b = a+b", 'Konsensus'],
    accent: 'hover:border-emerald-400/70 shadow-emerald-950/30',
    badgeBg: 'bg-emerald-500/15 text-emerald-300 border-emerald-400/30',
    icon: <Swords className="w-6 h-6 text-emerald-300" />,
  },
  {
    id: 'canonical-decoder',
    chapter: 'BAB 4',
    title: 'Canonical Decoder',
    desc: 'Rakit Minterm (m_j) & Maxterm (M_j) tanpa terbalik! Ekstrak SOP (Σ) dan POS (∏) dari tabel kebenaran & konversi kilat.',
    skills: ['SOP (Σ m_j)', 'POS (∏ M_j)', "m_j' = M_j"],
    accent: 'hover:border-amber-400/70 shadow-amber-950/30',
    badgeBg: 'bg-amber-500/15 text-amber-300 border-amber-400/30',
    icon: <Binary className="w-6 h-6 text-amber-300" />,
  },
  {
    id: 'circuit-architect',
    chapter: 'BAB 5',
    title: 'Circuit Architect',
    desc: 'Simulasi saklar seri-paralel berarus listrik live & osiloskop gerbang turunan (NAND, NOR, XOR, XNOR).',
    skills: ['Seri & Paralel', 'NAND / NOR', 'XOR / XNOR'],
    accent: 'hover:border-rose-400/70 shadow-rose-950/30',
    badgeBg: 'bg-rose-500/15 text-rose-300 border-rose-400/30',
    icon: <Cpu className="w-6 h-6 text-rose-300" />,
  },
  {
    id: 'kmap-matrix',
    chapter: 'BAB 6',
    title: 'K-Map Neon Matrix',
    desc: "Peta Karnaugh 4×4 interaktif! Latih Gray Code, penggulungan tepi & 4 sudut, anti-redundant, dan jebakan Don't Care (X).",
    skills: ['Gray Code', 'Rolling 4 Sudut', "Don't Care (X)"],
    accent: 'hover:border-cyan-400/70 shadow-cyan-950/30',
    badgeBg: 'bg-cyan-500/15 text-cyan-300 border-cyan-400/30',
    icon: <Grid className="w-6 h-6 text-cyan-300" />,
  },
  {
    id: 'boss-rush',
    chapter: 'UJIAN FINAL',
    title: 'Exam Boss Rush',
    desc: 'Tantangan berwaktu 90 detik dengan 3 nyawa melintasi seluruh 6 bab! Uji kesiapan mentalmu sebelum ujian besok.',
    skills: ['90 Detik', 'Semua Bab', 'Combo Multiplier'],
    accent: 'hover:border-fuchsia-400/70 shadow-fuchsia-950/30',
    badgeBg: 'bg-fuchsia-500/15 text-fuchsia-300 border-fuchsia-400/30',
    icon: <Flame className="w-6 h-6 text-fuchsia-300" />,
  },
];

export function App() {
  const [activeMode, setActiveMode] = useState<GameModeId | null>(null);
  const [codexOpen, setCodexOpen] = useState(false);
  const [muted, setMuted] = useState(false);
  const [progress, setProgress] = useState<GameProgress>(() => {
    try {
      const saved = localStorage.getItem(STORAGE_KEY);
      if (saved) return JSON.parse(saved);
    } catch {
      // ignore storage errors
    }
    return INITIAL_PROGRESS;
  });

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(progress));
    } catch {
      // ignore
    }
  }, [progress]);

  const toggleMute = () => {
    const next = !muted;
    sfx.muted = next;
    setMuted(next);
    if (!next) sfx.playClick();
  };

  const handleCompleteMode = (mode: GameModeId, score: number, stars: number, bestStreak: number) => {
    setProgress((prev) => ({
      xp: prev.xp + score,
      streakBest: Math.max(prev.streakBest, bestStreak),
      stars: {
        ...prev.stars,
        [mode]: Math.max(prev.stars[mode] || 0, stars),
      },
      highScores: {
        ...prev.highScores,
        [mode]: Math.max(prev.highScores[mode] || 0, score),
      },
      completedCount: {
        ...prev.completedCount,
        [mode]: (prev.completedCount[mode] || 0) + 1,
      },
    }));
  };

  const handleResetProgress = () => {
    if (window.confirm('Reset seluruh progres bintang dan XP?')) {
      sfx.playClick();
      setProgress(INITIAL_PROGRESS);
    }
  };

  const totalStars = Object.values(progress.stars).reduce((a, b) => a + b, 0);
  const maxStars = ARENA_MODES.length * 3;
  const masteryPct = Math.round((totalStars / maxStars) * 100);

  const rankTitle =
    masteryPct >= 95
      ? 'Grandmaster Aljabar Boolean'
      : masteryPct >= 65
      ? 'Arsitek Logika Senior'
      : masteryPct >= 30
      ? 'Praktisi Gerbang Digital'
      : 'Inisiat Aljabar Boolean';

  return (
    <div className="min-h-screen relative cyber-grid-bg text-slate-100 pb-16">
      {/* Ambient Crisp Radial Glows */}
      <div className="pointer-events-none fixed inset-0 overflow-hidden -z-10">
        <div className="absolute -top-40 left-1/4 w-[520px] h-[520px] bg-cyan-500/12 rounded-full blur-[130px]" />
        <div className="absolute top-1/3 -right-32 w-[460px] h-[460px] bg-violet-600/14 rounded-full blur-[130px]" />
        <div className="absolute -bottom-40 left-10 w-[420px] h-[420px] bg-emerald-500/10 rounded-full blur-[130px]" />
      </div>

      {/* Top Navigation Bar */}
      <header className="sticky top-0 z-30 border-b border-slate-800/80 bg-slate-950/80 backdrop-blur-xl">
        <div className="max-w-6xl mx-auto px-4 sm:px-6 h-16 flex items-center justify-between gap-3">
          <button
            onClick={() => {
              sfx.playClick();
              setActiveMode(null);
            }}
            className="flex items-center gap-3 text-left group cursor-pointer"
          >
            <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-cyan-400 via-sky-500 to-violet-600 p-[1.5px] shadow-lg shadow-cyan-500/20">
              <div className="w-full h-full rounded-[10px] bg-slate-950 flex items-center justify-center font-mono font-black text-cyan-300 text-sm">
                B⊕1
              </div>
            </div>
            <div>
              <div className="font-black tracking-tight text-white text-base sm:text-lg leading-none group-hover:text-cyan-300 transition">
                BOOLEAN <span className="text-cyan-400">NEXUS</span>
              </div>
              <div className="text-[11px] text-slate-400 mt-0.5">Tactical Exam Mastery Suite</div>
            </div>
          </button>

          <div className="flex items-center gap-2.5">
            <button
              onClick={() => {
                sfx.playClick();
                setCodexOpen(true);
              }}
              className="flex items-center gap-2 px-3.5 py-2 rounded-xl text-xs sm:text-sm font-bold bg-cyan-500/15 hover:bg-cyan-500/25 text-cyan-200 border border-cyan-400/35 transition cursor-pointer"
            >
              <BookOpen className="w-4 h-4 text-cyan-300" />
              <span>Codex Materi</span>
            </button>

            <button
              onClick={toggleMute}
              className="p-2.5 rounded-xl bg-slate-900 hover:bg-slate-800 border border-slate-800 text-slate-300 transition cursor-pointer"
              title={muted ? 'Nyalakan Suara' : 'Matikan Suara'}
            >
              {muted ? <VolumeX className="w-4 h-4 text-rose-400" /> : <Volume2 className="w-4 h-4 text-cyan-300" />}
            </button>
          </div>
        </div>
      </header>

      {/* Main Content */}
      <main className="max-w-6xl mx-auto px-4 sm:px-6 pt-8">
        {activeMode === null ? (
          <div className="space-y-8">
            {/* Hero Dashboard */}
            <div className="relative overflow-hidden rounded-3xl glass-panel border border-cyan-500/25 p-6 sm:p-8">
              <div className="grid lg:grid-cols-12 gap-6 items-center">
                <div className="lg:col-span-7 space-y-4">
                  <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-cyan-500/15 border border-cyan-400/30 text-cyan-300 text-xs font-bold uppercase tracking-wider">
                    <Sparkles className="w-3.5 h-3.5" /> 6 Minigame Interaktif Khusus Ujian Aljabar Boolean
                  </div>
                  <h1 className="text-3xl sm:text-4xl font-black tracking-tight text-white leading-tight">
                    Kuasai Seluruh Poin Krusial <span className="text-transparent bg-clip-text bg-gradient-to-r from-cyan-300 via-sky-300 to-violet-300">Aljabar Boolean</span> Lewat Simulasi Taktis.
                  </h1>
                  <p className="text-slate-300 text-sm sm:text-base leading-relaxed">
                    Setiap arena dirancang langsung dari ringkasan reviu ujianmu: mulai dari jebakan{' '}
                    <b className="text-white">Dualitas vs Komplemen</b>, tebasan cepat{' '}
                    <b className="text-white">Konsensus & Absorpsi</b>, rakit{' '}
                    <b className="text-white">Minterm/Maxterm</b>, simulasi{' '}
                    <b className="text-white">Saklar & Gerbang</b>, hingga{' '}
                    <b className="text-white">K-Map 4×4 interaktif</b>!
                  </p>
                </div>

                {/* Mastery Telemetry Card */}
                <div className="lg:col-span-5 p-5 rounded-2xl bg-slate-950/85 border border-slate-800 space-y-4">
                  <div className="flex items-center justify-between">
                    <div>
                      <div className="text-xs uppercase tracking-wider text-slate-400">Pangkat Saat Ini</div>
                      <div className="text-base font-extrabold text-cyan-300">{rankTitle}</div>
                    </div>
                    <div className="p-2.5 rounded-xl bg-amber-500/15 border border-amber-400/30 text-amber-300">
                      <Trophy className="w-5 h-5" />
                    </div>
                  </div>

                  {/* Progress Bar */}
                  <div>
                    <div className="flex justify-between text-xs mb-1.5">
                      <span className="text-slate-400">Penguasaan Materi Ujian</span>
                      <span className="font-mono font-bold text-amber-300">
                        {totalStars} / {maxStars} ★ ({masteryPct}%)
                      </span>
                    </div>
                    <div className="w-full h-2.5 rounded-full bg-slate-900 border border-slate-800 overflow-hidden">
                      <div
                        className="h-full bg-gradient-to-r from-cyan-400 via-violet-400 to-amber-400 transition-all duration-500"
                        style={{ width: `${Math.max(masteryPct, 4)}%` }}
                      />
                    </div>
                  </div>

                  <div className="grid grid-cols-3 gap-2.5 pt-1 text-center">
                    <div className="p-2.5 rounded-xl bg-slate-900/90 border border-slate-800">
                      <div className="text-[11px] text-slate-400">Total XP</div>
                      <div className="font-mono font-bold text-cyan-300 text-base">{progress.xp}</div>
                    </div>
                    <div className="p-2.5 rounded-xl bg-slate-900/90 border border-slate-800">
                      <div className="text-[11px] text-slate-400">Rekor Combo</div>
                      <div className="font-mono font-bold text-emerald-300 text-base flex items-center justify-center gap-0.5">
                        <Zap className="w-3.5 h-3.5 text-amber-300" /> {progress.streakBest}x
                      </div>
                    </div>
                    <button
                      onClick={handleResetProgress}
                      className="p-2.5 rounded-xl bg-slate-900/90 hover:bg-slate-800 border border-slate-800 flex flex-col items-center justify-center text-slate-400 hover:text-rose-300 transition cursor-pointer"
                      title="Reset Progres"
                    >
                      <RotateCcw className="w-4 h-4 mb-0.5" />
                      <span className="text-[10px] font-semibold">Reset</span>
                    </button>
                  </div>
                </div>
              </div>
            </div>

            {/* 6 Minigame Cards Grid */}
            <div>
              <div className="flex items-center justify-between mb-4">
                <h2 className="text-lg font-extrabold text-white tracking-tight">
                  Pilih Arena Latihan Minigame
                </h2>
                <span className="text-xs text-slate-400">
                  Raih 3 Bintang (★★★) tanpa salah di setiap bab!
                </span>
              </div>

              <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-5">
                {ARENA_MODES.map((m) => {
                  const earnedStars = progress.stars[m.id] || 0;
                  const bestScore = progress.highScores[m.id] || 0;

                  return (
                    <button
                      key={m.id}
                      onClick={() => {
                        sfx.playClick();
                        setActiveMode(m.id);
                      }}
                      className={`group text-left p-6 rounded-3xl glass-panel border border-slate-800/90 ${m.accent} transition-all duration-200 hover:-translate-y-1.5 hover:shadow-2xl flex flex-col justify-between cursor-pointer`}
                    >
                      <div className="space-y-4">
                        <div className="flex items-center justify-between">
                          <span className={`text-[11px] font-bold px-2.5 py-1 rounded-full border ${m.badgeBg}`}>
                            {m.chapter}
                          </span>
                          <div className="flex items-center gap-0.5">
                            {[1, 2, 3].map((s) => (
                              <Star
                                key={s}
                                className={`w-4 h-4 ${
                                  s <= earnedStars
                                    ? 'fill-amber-400 text-amber-400 drop-shadow-[0_0_6px_rgba(251,191,36,0.7)]'
                                    : 'text-slate-700'
                                }`}
                              />
                            ))}
                          </div>
                        </div>

                        <div className="flex items-center gap-3.5">
                          <div className="p-3 rounded-2xl bg-slate-900/95 border border-slate-800 group-hover:scale-110 transition-transform">
                            {m.icon}
                          </div>
                          <div>
                            <h3 className="text-xl font-extrabold text-white group-hover:text-cyan-200 transition">
                              {m.title}
                            </h3>
                            {bestScore > 0 && (
                              <div className="text-[11px] font-mono text-slate-400">
                                Skor Terbaik: <span className="text-cyan-300 font-bold">{bestScore}</span>
                              </div>
                            )}
                          </div>
                        </div>

                        <p className="text-xs sm:text-sm text-slate-300 leading-relaxed">{m.desc}</p>
                      </div>

                      <div className="pt-5 mt-5 border-t border-slate-800/80 flex flex-wrap items-center justify-between gap-2">
                        <div className="flex flex-wrap gap-1.5">
                          {m.skills.map((sk) => (
                            <span
                              key={sk}
                              className="text-[10px] font-mono px-2 py-0.5 rounded-md bg-slate-900 text-slate-300 border border-slate-800"
                            >
                              {sk}
                            </span>
                          ))}
                        </div>
                        <span className="text-xs font-bold text-cyan-300 group-hover:translate-x-1 transition-transform">
                          Main →
                        </span>
                      </div>
                    </button>
                  );
                })}
              </div>
            </div>
          </div>
        ) : activeMode === 'duality-forge' ? (
          <DualityForgeGame
            onBack={() => setActiveMode(null)}
            onComplete={(score, stars, streak) => handleCompleteMode('duality-forge', score, stars, streak)}
          />
        ) : activeMode === 'algebra-slicer' ? (
          <AlgebraSlicerGame
            onBack={() => setActiveMode(null)}
            onComplete={(score, stars, streak) => handleCompleteMode('algebra-slicer', score, stars, streak)}
          />
        ) : activeMode === 'canonical-decoder' ? (
          <CanonicalDecoderGame
            onBack={() => setActiveMode(null)}
            onComplete={(score, stars, streak) => handleCompleteMode('canonical-decoder', score, stars, streak)}
          />
        ) : activeMode === 'circuit-architect' ? (
          <CircuitArchitectGame
            onBack={() => setActiveMode(null)}
            onComplete={(score, stars, streak) => handleCompleteMode('circuit-architect', score, stars, streak)}
          />
        ) : activeMode === 'kmap-matrix' ? (
          <KMapMatrixGame
            onBack={() => setActiveMode(null)}
            onComplete={(score, stars, streak) => handleCompleteMode('kmap-matrix', score, stars, streak)}
          />
        ) : (
          <BossRushGame
            onBack={() => setActiveMode(null)}
            onComplete={(score, stars, streak) => handleCompleteMode('boss-rush', score, stars, streak)}
          />
        )}
      </main>

      {/* Reference Codex Modal */}
      <CodexModal isOpen={codexOpen} onClose={() => setCodexOpen(false)} />
    </div>
  );
}

export default App;
