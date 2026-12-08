import React, { useState } from 'react';
import { ArrowLeft, Cpu, Zap, CheckCircle2, ShieldAlert, Sparkles } from 'lucide-react';
import confetti from 'canvas-confetti';
import { sfx } from '../utils/sound';

type GateType = 'AND' | 'OR' | 'NAND' | 'NOR' | 'XOR' | 'XNOR';

const GATES: GateType[] = ['AND', 'OR', 'NAND', 'NOR', 'XOR', 'XNOR'];

function evalGate(g: GateType, a: number, b: number): number {
  switch (g) {
    case 'AND': return a & b;
    case 'OR': return a | b;
    case 'NAND': return (a & b) ^ 1;
    case 'NOR': return (a | b) ^ 1;
    case 'XOR': return a ^ b;
    case 'XNOR': return (a ^ b) ^ 1;
  }
}

interface CircuitLevel {
  id: string;
  mode: 'SWITCH_QUIZ' | 'GATE_BUILD';
  title: string;
  subtitle: string;
  // For SWITCH_QUIZ: interactive live switch diagram + pick expression
  diagramKind?: 'SERIES_PARALLEL' | 'PARALLEL_SERIES';
  options?: { expr: string; isCorrect: boolean; note: string }[];
  // For GATE_BUILD: 2-stage gate slot puzzle to match target Boolean function f(x,y) or f(x,y,z)
  targetExpr?: string;
  targetFn?: (x: number, y: number, z: number) => number;
  threeVars?: boolean;
  hintFormula?: string;
  explanation: string;
}

const LEVELS: CircuitLevel[] = [
  {
    id: 'ca-1',
    mode: 'SWITCH_QUIZ',
    title: 'Jaringan Pensaklaran Seri-Paralel',
    subtitle: 'Uji saklar x, y, z secara langsung pada diagram arus listrik di bawah, lalu tentukan ekspresi Boolean-nya!',
    diagramKind: 'SERIES_PARALLEL',
    options: [
      { expr: 'x + (y · z)', isCorrect: false, note: 'Saklar x disusun SERI dengan blok cabang (y, z), bukan paralel!' },
      { expr: 'x · (y + z)', isCorrect: true, note: 'Tepat! Saklar x SERI (AND) dengan rangkaian PARALEL (OR) dari y dan z: x · (y + z).' },
      { expr: '(x + y) · z', isCorrect: false, note: 'Perhatikan cabang paralelnya berada pada pasangan y dan z.' },
      { expr: 'x · y · z', isCorrect: false, note: 'Jika x·y·z maka ketiganya harus seri lurus tanpa cabang paralel.' },
    ],
    explanation: 'Aturan Pensaklaran: Saklar SERI = Logika AND (perkalian), Saklar PARALEL = Logika OR (penjumlahan)!',
  },
  {
    id: 'ca-2',
    mode: 'GATE_BUILD',
    title: 'Ekivalensi De Morgan: Gerbang NAND',
    subtitle: "Pasang gerbang logika pada slot agar menghasilkan fungsi f(x,y) = x' + y' untuk SEMUA kombinasi input!",
    targetExpr: "f(x, y) = x' + y'",
    targetFn: (x, y) => ((x ^ 1) | (y ^ 1)),
    threeVars: false,
    hintFormula: "Ingat De Morgan: x' + y' = (xy)'",
    explanation: "Hukum De Morgan pada Gerbang Turunan: x' + y' sama persis dengan (xy)', yaitu satu gerbang NAND!",
  },
  {
    id: 'ca-3',
    mode: 'GATE_BUILD',
    title: 'Ekivalensi De Morgan: Gerbang NOR',
    subtitle: "Rakit gerbang logika yang tepat agar output rangkaian identik dengan f(x,y) = x' · y'!",
    targetExpr: "f(x, y) = x' · y'",
    targetFn: (x, y) => ((x ^ 1) & (y ^ 1)),
    threeVars: false,
    hintFormula: "Ingat De Morgan: x' · y' = (x + y)'",
    explanation: "Mantap! x' · y' ekivalen dengan (x + y)', yang tidak lain adalah gerbang NOR!",
  },
  {
    id: 'ca-4',
    mode: 'GATE_BUILD',
    title: 'Detektor Kesamaan Bit (XNOR)',
    subtitle: "Pilih gerbang tunggal yang memenuhi ekspresi kanonik f(x,y) = x'y' + xy!",
    targetExpr: "f(x, y) = x'y' + xy",
    targetFn: (x, y) => ((x ^ 1) & (y ^ 1)) | (x & y),
    threeVars: false,
    hintFormula: "Bernilai 1 saat kedua input kembar (00 atau 11)!",
    explanation: "Wajib hafal: XOR adalah x'y + xy' (berbeda = 1), sedangkan XNOR adalah (x ⊕ y)' = x'y' + xy (sama = 1)!",
  },
  {
    id: 'ca-5',
    mode: 'SWITCH_QUIZ',
    title: 'Jaringan Pensaklaran Komplemen Paralel',
    subtitle: "Klik saklar x, y', dan z untuk mengamati aliran arus menuju lampu, lalu pilih fungsi transmisinya!",
    diagramKind: 'PARALLEL_SERIES',
    options: [
      { expr: "x + (y' · z)", isCorrect: true, note: "Sempurna! Jalur atas adalah x, diparalelkan (+) dengan jalur bawah yang berisi seri y' dan z (y'·z)." },
      { expr: "x · (y' + z)", isCorrect: false, note: 'Jalur atas dan jalur bawah bertemu secara paralel (+), bukan seri.' },
      { expr: "(x + y)' · z", isCorrect: false, note: 'Hanya saklar y yang dikomplemenkan (normally closed), bukan keseluruhan (x+y).' },
      { expr: 'x + y + z', isCorrect: false, note: "Pada jalur bawah, arus harus melewati y' DAN z sekaligus (seri)." },
    ],
    explanation: "Jalur paralel atas (x) dijumlahkan dengan jalur seri bawah (y' · z) menghasilkan T(x,y,z) = x + y'z!",
  },
];

interface Props {
  onBack: () => void;
  onComplete: (score: number, stars: number, bestStreak: number) => void;
}

export const CircuitArchitectGame: React.FC<Props> = ({ onBack, onComplete }) => {
  const [lvlIdx, setLvlIdx] = useState(0);
  const [swX, setSwX] = useState(1);
  const [swY, setSwY] = useState(0);
  const [swZ, setSwZ] = useState(1);
  const [selectedGate, setSelectedGate] = useState<GateType>('AND');
  const [pickedOpt, setPickedOpt] = useState<number | null>(null);

  const [score, setScore] = useState(0);
  const [streak, setStreak] = useState(0);
  const [bestStreak, setBestStreak] = useState(0);
  const [mistakes, setMistakes] = useState(0);
  const [feedback, setFeedback] = useState<{ ok: boolean; msg: string } | null>(null);
  const [shake, setShake] = useState(false);
  const [finished, setFinished] = useState(false);

  const level = LEVELS[lvlIdx];

  // Live current calculation for interactive switch diagram
  const yPrime = swY ^ 1;
  const lampOn =
    level.diagramKind === 'SERIES_PARALLEL'
      ? Boolean(swX && (swY || swZ))
      : Boolean(swX || (yPrime && swZ));

  const handleOptionSelect = (idx: number) => {
    if (feedback?.ok || !level.options) return;
    setPickedOpt(idx);
    const opt = level.options[idx];
    if (opt.isCorrect) {
      const nextStreak = streak + 1;
      setStreak(nextStreak);
      setBestStreak((b) => Math.max(b, nextStreak));
      setScore((s) => s + 160 + nextStreak * 25);
      sfx.playCorrect(nextStreak);
      setFeedback({ ok: true, msg: `${opt.note} ${level.explanation}` });
    } else {
      setStreak(0);
      setMistakes((m) => m + 1);
      sfx.playWrong();
      setShake(true);
      setTimeout(() => setShake(false), 400);
      setFeedback({ ok: false, msg: opt.note });
    }
  };

  const verifyGate = () => {
    if (!level.targetFn) return;
    const pairs = [
      [0, 0],
      [0, 1],
      [1, 0],
      [1, 1],
    ];
    const allMatch = pairs.every(([a, b]) => evalGate(selectedGate, a, b) === level.targetFn!(a, b, 0));

    if (allMatch) {
      const nextStreak = streak + 1;
      setStreak(nextStreak);
      setBestStreak((b) => Math.max(b, nextStreak));
      setScore((s) => s + 175 + nextStreak * 25);
      sfx.playCorrect(nextStreak);
      setFeedback({ ok: true, msg: level.explanation });
    } else {
      setStreak(0);
      setMistakes((m) => m + 1);
      sfx.playWrong();
      setShake(true);
      setTimeout(() => setShake(false), 400);
      setFeedback({
        ok: false,
        msg: `Gerbang ${selectedGate} belum menghasilkan tabel kebenaran yang cocok dengan ${level.targetExpr}. Lihat baris merah di tabel simulasi!`,
      });
    }
  };

  const nextLevel = () => {
    sfx.playClick();
    if (lvlIdx + 1 < LEVELS.length) {
      setLvlIdx(lvlIdx + 1);
      setPickedOpt(null);
      setSelectedGate('AND');
      setFeedback(null);
    } else {
      const stars = mistakes === 0 ? 3 : mistakes <= 2 ? 2 : 1;
      sfx.playVictory();
      confetti({ particleCount: 95, spread: 75, origin: { y: 0.6 } });
      setFinished(true);
      onComplete(score, stars, bestStreak);
    }
  };

  if (finished) {
    const stars = mistakes === 0 ? 3 : mistakes <= 2 ? 2 : 1;
    return (
      <div className="max-w-xl mx-auto mt-10 p-8 rounded-3xl glass-panel border border-rose-500/40 text-center space-y-6">
        <div className="inline-flex p-4 rounded-2xl bg-rose-500/20 border border-rose-400/40 text-rose-300">
          <Sparkles className="w-10 h-10" />
        </div>
        <h2 className="text-3xl font-extrabold text-white">Circuit Architect Lulus!</h2>
        <p className="text-slate-300 text-sm">
          Kamu sudah fasih menerjemahkan <b>Rangkaian Saklar Seri-Paralel</b> serta ekivalensi <b>NAND, NOR, XOR, dan XNOR</b>!
        </p>
        <div className="flex justify-center gap-3 text-3xl">
          {[1, 2, 3].map((s) => (
            <span key={s} className={s <= stars ? 'text-amber-400 drop-shadow-[0_0_12px_rgba(251,191,36,0.8)]' : 'text-slate-700'}>
              ★
            </span>
          ))}
        </div>
        <div className="grid grid-cols-3 gap-3 p-4 rounded-2xl bg-slate-950/70 border border-slate-800">
          <div>
            <div className="text-xs text-slate-400">Total Skor</div>
            <div className="text-xl font-bold text-rose-300">{score}</div>
          </div>
          <div>
            <div className="text-xs text-slate-400">Combo Terbaik</div>
            <div className="text-xl font-bold text-cyan-300">{bestStreak}x</div>
          </div>
          <div>
            <div className="text-xs text-slate-400">Kesalahan</div>
            <div className="text-xl font-bold text-rose-300">{mistakes}</div>
          </div>
        </div>
        <button
          onClick={onBack}
          className="w-full py-3.5 rounded-xl font-bold bg-gradient-to-r from-rose-500 to-amber-500 hover:from-rose-400 hover:to-amber-400 text-slate-950 transition cursor-pointer"
        >
          Kembali ke Nexus Hub
        </button>
      </div>
    );
  }

  return (
    <div className="max-w-4xl mx-auto space-y-6">
      {/* Top Bar */}
      <div className="flex flex-wrap items-center justify-between gap-4 p-4 rounded-2xl glass-panel">
        <button
          onClick={() => {
            sfx.playClick();
            onBack();
          }}
          className="flex items-center gap-2 text-sm text-slate-300 hover:text-white px-3 py-1.5 rounded-lg bg-slate-800/70 hover:bg-slate-800 transition cursor-pointer"
        >
          <ArrowLeft className="w-4 h-4" /> Hub
        </button>

        <div className="flex items-center gap-2">
          <span className="text-xs font-semibold uppercase tracking-wider text-rose-300 px-2.5 py-1 rounded-full bg-rose-500/15 border border-rose-400/30">
            Bab 5 • Circuit Architect
          </span>
          <span className="text-sm text-slate-400 font-medium">
            Level {lvlIdx + 1} / {LEVELS.length}
          </span>
        </div>

        <div className="flex items-center gap-4 text-sm">
          <div className="flex items-center gap-1.5 text-amber-300 font-bold">
            <Zap className="w-4 h-4" /> {streak}x
          </div>
          <div className="px-3 py-1 rounded-lg bg-slate-900 border border-slate-700 font-mono font-bold text-cyan-300">
            {score} XP
          </div>
        </div>
      </div>

      {/* Main Card */}
      <div className={`p-6 sm:p-8 rounded-3xl glass-panel border border-rose-500/30 space-y-6 ${shake ? 'animate-shake' : ''}`}>
        <div>
          <span className="inline-flex items-center gap-1.5 text-xs font-bold uppercase tracking-wider px-3 py-1 rounded-full bg-rose-500/20 text-rose-300 border border-rose-400/40 mb-2">
            <Cpu className="w-3.5 h-3.5" /> {level.mode === 'SWITCH_QUIZ' ? 'Simulasi Saklar Interaktif' : 'Sintesis Gerbang Logika'}
          </span>
          <h2 className="text-2xl font-extrabold text-white">{level.title}</h2>
          <p className="text-slate-300 text-sm mt-1">{level.subtitle}</p>
        </div>

        {level.mode === 'SWITCH_QUIZ' ? (
          <div className="space-y-5">
            {/* Crisp Interactive SVG Circuit Diagram */}
            <div className="p-4 sm:p-6 rounded-2xl bg-slate-950/90 border border-slate-800">
              <div className="flex flex-wrap items-center justify-between gap-2 mb-3">
                <span className="text-xs text-slate-400">
                  Klik tombol saklar untuk menguji aliran listrik secara real-time:
                </span>
                <div className="flex gap-2">
                  <button
                    onClick={() => {
                      sfx.playToggle(!swX);
                      setSwX(swX ^ 1);
                    }}
                    className={`px-3 py-1 rounded-lg font-mono text-xs font-bold border cursor-pointer ${
                      swX ? 'bg-cyan-500/20 border-cyan-400 text-cyan-200' : 'bg-slate-900 border-slate-700 text-slate-400'
                    }`}
                  >
                    x = {swX}
                  </button>
                  <button
                    onClick={() => {
                      sfx.playToggle(!swY);
                      setSwY(swY ^ 1);
                    }}
                    className={`px-3 py-1 rounded-lg font-mono text-xs font-bold border cursor-pointer ${
                      swY ? 'bg-cyan-500/20 border-cyan-400 text-cyan-200' : 'bg-slate-900 border-slate-700 text-slate-400'
                    }`}
                  >
                    y = {swY} {level.diagramKind === 'PARALLEL_SERIES' ? `(y'=${yPrime})` : ''}
                  </button>
                  <button
                    onClick={() => {
                      sfx.playToggle(!swZ);
                      setSwZ(swZ ^ 1);
                    }}
                    className={`px-3 py-1 rounded-lg font-mono text-xs font-bold border cursor-pointer ${
                      swZ ? 'bg-cyan-500/20 border-cyan-400 text-cyan-200' : 'bg-slate-900 border-slate-700 text-slate-400'
                    }`}
                  >
                    z = {swZ}
                  </button>
                </div>
              </div>

              {level.diagramKind === 'SERIES_PARALLEL' ? (
                <svg viewBox="0 0 600 200" className="w-full h-44 select-none">
                  {/* Source */}
                  <circle cx="40" cy="100" r="16" fill="#0f172a" stroke="#38bdf8" strokeWidth="2.5" />
                  <text x="40" y="105" textAnchor="middle" fill="#38bdf8" fontSize="13" fontWeight="bold">+V</text>

                  {/* Wire to switch X */}
                  <line x1="56" y1="100" x2="130" y2="100" stroke="#38bdf8" strokeWidth="3" />
                  {/* Switch X */}
                  <line
                    x1="130"
                    y1="100"
                    x2="185"
                    y2={swX ? 100 : 76}
                    stroke={swX ? '#34d399' : '#f43f5e'}
                    strokeWidth="4"
                    strokeLinecap="round"
                  />
                  <circle cx="130" cy="100" r="4" fill="#e2e8f0" />
                  <circle cx="188" cy="100" r="4" fill="#e2e8f0" />
                  <text x="158" y="68" textAnchor="middle" fill="#f8fafc" fontSize="15" fontWeight="bold">x</text>

                  {/* Wire from X to Parallel Split */}
                  <line x1="188" y1="100" x2="255" y2="100" stroke={swX ? '#34d399' : '#475569'} strokeWidth="3" />
                  <line x1="255" y1="55" x2="255" y2="145" stroke={swX ? '#34d399' : '#475569'} strokeWidth="3" />

                  {/* Top branch Y */}
                  <line x1="255" y1="55" x2="310" y2="55" stroke={swX ? '#34d399' : '#475569'} strokeWidth="3" />
                  <line
                    x1="310"
                    y1="55"
                    x2="365"
                    y2={swY ? 55 : 32}
                    stroke={swY ? '#34d399' : '#f43f5e'}
                    strokeWidth="4"
                  />
                  <circle cx="310" cy="55" r="4" fill="#e2e8f0" />
                  <circle cx="368" cy="55" r="4" fill="#e2e8f0" />
                  <text x="338" y="25" textAnchor="middle" fill="#f8fafc" fontSize="15" fontWeight="bold">y</text>
                  <line x1="368" y1="55" x2="430" y2="55" stroke={swX && swY ? '#34d399' : '#475569'} strokeWidth="3" />

                  {/* Bottom branch Z */}
                  <line x1="255" y1="145" x2="310" y2="145" stroke={swX ? '#34d399' : '#475569'} strokeWidth="3" />
                  <line
                    x1="310"
                    y1="145"
                    x2="365"
                    y2={swZ ? 145 : 122}
                    stroke={swZ ? '#34d399' : '#f43f5e'}
                    strokeWidth="4"
                  />
                  <circle cx="310" cy="145" r="4" fill="#e2e8f0" />
                  <circle cx="368" cy="145" r="4" fill="#e2e8f0" />
                  <text x="338" y="175" textAnchor="middle" fill="#f8fafc" fontSize="15" fontWeight="bold">z</text>
                  <line x1="368" y1="145" x2="430" y2="145" stroke={swX && swZ ? '#34d399' : '#475569'} strokeWidth="3" />

                  {/* Rejoin & Lamp */}
                  <line x1="430" y1="55" x2="430" y2="145" stroke={lampOn ? '#34d399' : '#475569'} strokeWidth="3" />
                  <line x1="430" y1="100" x2="515" y2="100" stroke={lampOn ? '#34d399' : '#475569'} strokeWidth="3" className={lampOn ? 'animate-dash-flow' : ''} />

                  <circle
                    cx="540"
                    cy="100"
                    r="24"
                    fill={lampOn ? '#fef08a' : '#1e293b'}
                    stroke={lampOn ? '#facc15' : '#64748b'}
                    strokeWidth="3"
                  />
                  <text x="540" y="105" textAnchor="middle" fill={lampOn ? '#0f172a' : '#94a3b8'} fontSize="13" fontWeight="bold">
                    {lampOn ? 'ON' : 'OFF'}
                  </text>
                </svg>
              ) : (
                <svg viewBox="0 0 600 200" className="w-full h-44 select-none">
                  <circle cx="40" cy="100" r="16" fill="#0f172a" stroke="#38bdf8" strokeWidth="2.5" />
                  <text x="40" y="105" textAnchor="middle" fill="#38bdf8" fontSize="13" fontWeight="bold">+V</text>

                  <line x1="56" y1="100" x2="120" y2="100" stroke="#38bdf8" strokeWidth="3" />
                  <line x1="120" y1="50" x2="120" y2="150" stroke="#38bdf8" strokeWidth="3" />

                  {/* Top Parallel Branch: Switch X */}
                  <line x1="120" y1="50" x2="230" y2="50" stroke="#38bdf8" strokeWidth="3" />
                  <line
                    x1="230"
                    y1="50"
                    x2="290"
                    y2={swX ? 50 : 25}
                    stroke={swX ? '#34d399' : '#f43f5e'}
                    strokeWidth="4"
                  />
                  <circle cx="230" cy="50" r="4" fill="#e2e8f0" />
                  <circle cx="294" cy="50" r="4" fill="#e2e8f0" />
                  <text x="262" y="20" textAnchor="middle" fill="#f8fafc" fontSize="15" fontWeight="bold">x</text>
                  <line x1="294" y1="50" x2="430" y2="50" stroke={swX ? '#34d399' : '#475569'} strokeWidth="3" />

                  {/* Bottom Branch: Series of y' and z */}
                  <line x1="120" y1="150" x2="175" y2="150" stroke="#38bdf8" strokeWidth="3" />
                  <line
                    x1="175"
                    y1="150"
                    x2="230"
                    y2={yPrime ? 150 : 126}
                    stroke={yPrime ? '#34d399' : '#f43f5e'}
                    strokeWidth="4"
                  />
                  <circle cx="175" cy="150" r="4" fill="#e2e8f0" />
                  <circle cx="234" cy="150" r="4" fill="#e2e8f0" />
                  <text x="204" y="182" textAnchor="middle" fill="#f472b6" fontSize="15" fontWeight="bold">y'</text>

                  <line x1="234" y1="150" x2="300" y2="150" stroke={yPrime ? '#34d399' : '#475569'} strokeWidth="3" />
                  <line
                    x1="300"
                    y1="150"
                    x2="355"
                    y2={swZ ? 150 : 126}
                    stroke={swZ ? '#34d399' : '#f43f5e'}
                    strokeWidth="4"
                  />
                  <circle cx="300" cy="150" r="4" fill="#e2e8f0" />
                  <circle cx="358" cy="150" r="4" fill="#e2e8f0" />
                  <text x="328" y="182" textAnchor="middle" fill="#f8fafc" fontSize="15" fontWeight="bold">z</text>

                  <line x1="358" y1="150" x2="430" y2="150" stroke={yPrime && swZ ? '#34d399' : '#475569'} strokeWidth="3" />

                  {/* Join & Lamp */}
                  <line x1="430" y1="50" x2="430" y2="150" stroke={lampOn ? '#34d399' : '#475569'} strokeWidth="3" />
                  <line x1="430" y1="100" x2="515" y2="100" stroke={lampOn ? '#34d399' : '#475569'} strokeWidth="3" className={lampOn ? 'animate-dash-flow' : ''} />

                  <circle
                    cx="540"
                    cy="100"
                    r="24"
                    fill={lampOn ? '#fef08a' : '#1e293b'}
                    stroke={lampOn ? '#facc15' : '#64748b'}
                    strokeWidth="3"
                  />
                  <text x="540" y="105" textAnchor="middle" fill={lampOn ? '#0f172a' : '#94a3b8'} fontSize="13" fontWeight="bold">
                    {lampOn ? 'ON' : 'OFF'}
                  </text>
                </svg>
              )}
            </div>

            {/* Multiple Choice Options */}
            <div className="grid sm:grid-cols-2 gap-3">
              {level.options?.map((opt, idx) => {
                const picked = pickedOpt === idx;
                return (
                  <button
                    key={idx}
                    onClick={() => handleOptionSelect(idx)}
                    className={`p-4 rounded-2xl font-mono-math text-lg font-bold border text-left transition cursor-pointer ${
                      picked
                        ? opt.isCorrect
                          ? 'bg-emerald-500/20 border-emerald-400 text-emerald-200'
                          : 'bg-rose-500/20 border-rose-400 text-rose-200'
                        : 'bg-slate-900/80 border-slate-700 hover:border-rose-400/60 text-slate-100'
                    }`}
                  >
                    T = {opt.expr}
                  </button>
                );
              })}
            </div>
          </div>
        ) : (
          /* Gate Synthesizer Mode */
          <div className="space-y-6">
            <div className="grid md:grid-cols-2 gap-5 items-center">
              {/* Gate Slot & Picker */}
              <div className="p-5 rounded-2xl bg-slate-950/90 border border-slate-800 space-y-4">
                <div className="text-xs uppercase tracking-wider text-slate-400">Target Ekspresi</div>
                <div className="text-2xl font-mono-math font-extrabold text-rose-300">{level.targetExpr}</div>
                <div className="text-xs text-amber-300/90">{level.hintFormula}</div>

                <div className="pt-2">
                  <div className="text-xs text-slate-400 mb-2">Pilih Gerbang Logika Pengganti:</div>
                  <div className="grid grid-cols-3 gap-2">
                    {GATES.map((g) => (
                      <button
                        key={g}
                        onClick={() => {
                          if (feedback?.ok) return;
                          sfx.playClick();
                          setSelectedGate(g);
                          setFeedback(null);
                        }}
                        className={`py-2.5 px-3 rounded-xl font-mono font-bold text-sm border transition cursor-pointer ${
                          selectedGate === g
                            ? 'bg-rose-500 text-white border-rose-300 shadow-[0_0_16px_rgba(244,63,94,0.45)]'
                            : 'bg-slate-900 text-slate-300 border-slate-700 hover:border-rose-400/50'
                        }`}
                      >
                        {g}
                      </button>
                    ))}
                  </div>
                </div>
              </div>

              {/* Live Truth Table Comparator */}
              <div className="p-5 rounded-2xl bg-slate-950/90 border border-slate-800">
                <div className="text-xs uppercase tracking-wider text-slate-400 mb-3">
                  Osiloskop Tabel Kebenaran Live ({selectedGate})
                </div>
                <table className="w-full text-center font-mono text-sm">
                  <thead className="text-xs text-slate-400 border-b border-slate-800">
                    <tr>
                      <th className="pb-2">x</th>
                      <th className="pb-2">y</th>
                      <th className="pb-2 text-cyan-300">Target f</th>
                      <th className="pb-2 text-rose-300">Output {selectedGate}</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-800/70">
                    {[
                      [0, 0],
                      [0, 1],
                      [1, 0],
                      [1, 1],
                    ].map(([a, b], i) => {
                      const targetVal = level.targetFn!(a, b, 0);
                      const gateVal = evalGate(selectedGate, a, b);
                      const match = targetVal === gateVal;
                      return (
                        <tr key={i} className={match ? 'bg-emerald-500/5' : 'bg-rose-500/10'}>
                          <td className="py-2">{a}</td>
                          <td className="py-2">{b}</td>
                          <td className="py-2 font-bold text-cyan-300">{targetVal}</td>
                          <td className={`py-2 font-bold ${match ? 'text-emerald-300' : 'text-rose-400'}`}>
                            {gateVal} {match ? '✓' : '✗'}
                          </td>
                        </tr>
                      );
                    })}
                  </tbody>
                </table>
              </div>
            </div>

            {!feedback?.ok && (
              <button
                onClick={verifyGate}
                className="w-full py-3.5 rounded-xl font-bold bg-gradient-to-r from-rose-500 to-amber-500 hover:from-rose-400 hover:to-amber-400 text-slate-950 transition cursor-pointer"
              >
                Kunci Rangkaian Gerbang {selectedGate}
              </button>
            )}
          </div>
        )}

        {feedback && (
          <div
            className={`p-4 rounded-2xl border flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 ${
              feedback.ok
                ? 'bg-emerald-950/70 border-emerald-500/50 text-emerald-100'
                : 'bg-rose-950/70 border-rose-500/50 text-rose-100'
            }`}
          >
            <div className="flex items-start gap-3">
              {feedback.ok ? (
                <CheckCircle2 className="w-5 h-5 text-emerald-400 shrink-0 mt-0.5" />
              ) : (
                <ShieldAlert className="w-5 h-5 text-rose-400 shrink-0 mt-0.5" />
              )}
              <p className="text-sm">{feedback.msg}</p>
            </div>
            {feedback.ok && (
              <button
                onClick={nextLevel}
                className="shrink-0 px-5 py-2.5 rounded-xl font-bold text-sm bg-emerald-400 hover:bg-emerald-300 text-slate-950 transition cursor-pointer"
              >
                {lvlIdx + 1 < LEVELS.length ? 'Lanjut →' : 'Selesai ★'}
              </button>
            )}
          </div>
        )}
      </div>
    </div>
  );
};
