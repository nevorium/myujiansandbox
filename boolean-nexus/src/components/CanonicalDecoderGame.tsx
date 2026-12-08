import React, { useState } from 'react';
import { ArrowLeft, Binary, Zap, CheckCircle2, ShieldAlert, Sparkles } from 'lucide-react';
import confetti from 'canvas-confetti';
import { sfx } from '../utils/sound';

interface CanonicalMission {
  id: string;
  kind: 'TERM_BUILD' | 'TABLE_SELECT' | 'CONVERT';
  badge: string;
  title: string;
  prompt: string;
  // For TERM_BUILD: user toggles x, y, z literal polarity & operator (+ vs ·)
  targetType?: 'MINTERM' | 'MAXTERM';
  rowIndex?: number; // 0..7
  expectedLiterals?: { varName: string; complemented: boolean }[];
  expectedJoinOp?: '·' | '+';
  // For TABLE_SELECT or CONVERT: user clicks indices 0..7
  truthOutputs?: number[]; // length 8 for indices 0..7
  givenExpression?: string;
  targetNotation?: 'Σ (SOP)' | '∏ (POS)';
  expectedIndices?: number[];
  explanation: string;
}

const MISSIONS: CanonicalMission[] = [
  {
    id: 'cd-1',
    kind: 'TERM_BUILD',
    badge: 'Minterm Builder (SOP)',
    title: 'Rakit Minterm m₅ (Baris 101)',
    prompt: 'Susun ekspresi literal untuk MINTERM m₅ (x=1, y=0, z=1)! Ingat aturan minterm: 1 = biasa, 0 = komplemen, dihubungkan dengan perkalian (·).',
    targetType: 'MINTERM',
    rowIndex: 5,
    expectedLiterals: [
      { varName: 'x', complemented: false },
      { varName: 'y', complemented: true },
      { varName: 'z', complemented: false },
    ],
    expectedJoinOp: '·',
    explanation: "Pada Minterm (SOP): nilai bit 1 menjadi variabel biasa (x, z) dan nilai bit 0 menjadi komplemen (y'), dikalikan menjadi x · y' · z!",
  },
  {
    id: 'cd-2',
    kind: 'TERM_BUILD',
    badge: 'Maxterm Builder (POS) — Awas Terbalik!',
    title: 'Rakit Maxterm M₅ (Baris 101)',
    prompt: 'Sekarang susun MAXTERM M₅ untuk baris yang sama (x=1, y=0, z=1)! Hati-hati: aturan Maxterm KEBALIKAN dari Minterm!',
    targetType: 'MAXTERM',
    rowIndex: 5,
    expectedLiterals: [
      { varName: 'x', complemented: true },
      { varName: 'y', complemented: false },
      { varName: 'z', complemented: true },
    ],
    expectedJoinOp: '+',
    explanation: "Tepat sekali! Pada Maxterm (POS): nilai 0 = variabel biasa (y), nilai 1 = komplemen (x', z'), dan dijumlahkan: (x' + y + z'). Terbukti m₅' = M₅!",
  },
  {
    id: 'cd-3',
    kind: 'TABLE_SELECT',
    badge: 'Tabel Kebenaran → SOP (Σ)',
    title: 'Ekstrak Bentuk Kanonik SOP',
    prompt: 'Dari tabel kebenaran di bawah, pilih SEMUA indeks baris yang membentuk notasi SOP f(x,y,z) = Σ(...)',
    truthOutputs: [0, 1, 0, 1, 1, 0, 0, 1],
    targetNotation: 'Σ (SOP)',
    expectedIndices: [1, 3, 4, 7],
    explanation: 'SOP (Sum of Products) adalah penjumlahan minterm dari semua baris tabel kebenaran yang bernilai output 1: Σ(1, 3, 4, 7).',
  },
  {
    id: 'cd-4',
    kind: 'TABLE_SELECT',
    badge: 'Tabel Kebenaran → POS (∏)',
    title: 'Ekstrak Bentuk Kanonik POS',
    prompt: 'Dari tabel kebenaran berikut, pilih SEMUA indeks baris yang membentuk notasi POS f(x,y,z) = ∏(...)',
    truthOutputs: [0, 1, 1, 0, 1, 1, 0, 1],
    targetNotation: '∏ (POS)',
    expectedIndices: [0, 3, 6],
    explanation: 'POS (Product of Sums) diambil dari semua baris tabel kebenaran yang bernilai output 0! Maka f(x,y,z) = ∏(0, 3, 6).',
  },
  {
    id: 'cd-5',
    kind: 'CONVERT',
    badge: 'Konversi Kilat Σ ⇄ ∏',
    title: 'Konversi Cepat SOP ke POS',
    prompt: 'Diketahui fungsi 3 peubah f(x,y,z) = Σ(1, 4, 5, 6, 7). Pilih indeks untuk bentuk POS-nya: f(x,y,z) = ∏(...)',
    givenExpression: 'f(x, y, z) = Σ(1, 4, 5, 6, 7)',
    targetNotation: '∏ (POS)',
    expectedIndices: [0, 2, 3],
    explanation: 'Trik cepat ujian: Indeks POS adalah indeks yang tersisa dari {0..7}! Karena Σ(1,4,5,6,7), sisanya langsung ∏(0, 2, 3)!',
  },
  {
    id: 'cd-6',
    kind: 'TERM_BUILD',
    badge: 'Uji Ketelitian Maxterm M₂',
    title: 'Rakit Maxterm M₂ (Baris 010)',
    prompt: 'Tentukan Maxterm M₂ untuk x=0, y=1, z=0! Pastikan operator dan komplemennya akurat.',
    targetType: 'MAXTERM',
    rowIndex: 2,
    expectedLiterals: [
      { varName: 'x', complemented: false },
      { varName: 'y', complemented: true },
      { varName: 'z', complemented: false },
    ],
    expectedJoinOp: '+',
    explanation: "Luar biasa! Karena 010 pada Maxterm berarti x=biasa, y=komplemen (y'), z=biasa dengan tanda '+', hasilnya adalah x + y' + z.",
  },
];

interface Props {
  onBack: () => void;
  onComplete: (score: number, stars: number, bestStreak: number) => void;
}

export const CanonicalDecoderGame: React.FC<Props> = ({ onBack, onComplete }) => {
  const [idx, setIdx] = useState(0);
  const [literals, setLiterals] = useState([
    { varName: 'x', complemented: false },
    { varName: 'y', complemented: false },
    { varName: 'z', complemented: false },
  ]);
  const [joinOp, setJoinOp] = useState<'·' | '+'>('·');
  const [pickedIndices, setPickedIndices] = useState<number[]>([]);

  const [score, setScore] = useState(0);
  const [streak, setStreak] = useState(0);
  const [bestStreak, setBestStreak] = useState(0);
  const [mistakes, setMistakes] = useState(0);
  const [feedback, setFeedback] = useState<{ ok: boolean; msg: string } | null>(null);
  const [shake, setShake] = useState(false);
  const [finished, setFinished] = useState(false);

  const mission = MISSIONS[idx];

  const resetMissionState = () => {
    setLiterals([
      { varName: 'x', complemented: false },
      { varName: 'y', complemented: false },
      { varName: 'z', complemented: false },
    ]);
    setJoinOp('·');
    setPickedIndices([]);
    setFeedback(null);
  };

  const toggleLiteral = (i: number) => {
    if (feedback?.ok) return;
    const next = [...literals];
    next[i] = { ...next[i], complemented: !next[i].complemented };
    sfx.playToggle(next[i].complemented);
    setLiterals(next);
    setFeedback(null);
  };

  const toggleOp = () => {
    if (feedback?.ok) return;
    const nextOp = joinOp === '·' ? '+' : '·';
    sfx.playToggle(nextOp === '+');
    setJoinOp(nextOp);
    setFeedback(null);
  };

  const toggleIndexPick = (n: number) => {
    if (feedback?.ok) return;
    sfx.playClick();
    setPickedIndices((prev) =>
      prev.includes(n) ? prev.filter((x) => x !== n) : [...prev, n].sort((a, b) => a - b)
    );
    setFeedback(null);
  };

  const checkAnswer = () => {
    let ok = false;
    let customErr = '';

    if (mission.kind === 'TERM_BUILD') {
      const opMatch = joinOp === mission.expectedJoinOp;
      const litMatch = literals.every(
        (l, i) => l.complemented === mission.expectedLiterals![i].complemented
      );
      ok = opMatch && litMatch;
      if (!ok) {
        if (!opMatch) {
          customErr =
            mission.targetType === 'MINTERM'
              ? "Ingat! Minterm adalah hasil KALI (gunakan operator '·', bukan '+')."
              : "Ingat! Maxterm adalah hasil JUMLAH (gunakan operator '+', bukan '·').";
        } else {
          customErr =
            mission.targetType === 'MINTERM'
              ? "Cek lagi komplemennya! Pada Minterm: bit 1 → variabel biasa, bit 0 → komplemen (')."
              : "Awas terbalik! Pada Maxterm: bit 0 → variabel biasa, bit 1 → komplemen (')!";
        }
      }
    } else {
      const exp = mission.expectedIndices!;
      ok =
        pickedIndices.length === exp.length &&
        pickedIndices.every((val, i) => val === exp[i]);
      if (!ok) {
        customErr =
          mission.targetNotation === 'Σ (SOP)'
            ? 'Belum pas! Untuk Σ (SOP), pilih semua indeks di mana nilai f = 1.'
            : 'Belum pas! Untuk ∏ (POS), pilih semua indeks di mana nilai f = 0 (indeks sisanya).';
      }
    }

    if (ok) {
      const newStreak = streak + 1;
      setStreak(newStreak);
      setBestStreak((b) => Math.max(b, newStreak));
      setScore((s) => s + 160 + newStreak * 25);
      sfx.playCorrect(newStreak);
      setFeedback({ ok: true, msg: mission.explanation });
    } else {
      setStreak(0);
      setMistakes((m) => m + 1);
      sfx.playWrong();
      setShake(true);
      setTimeout(() => setShake(false), 400);
      setFeedback({ ok: false, msg: customErr });
    }
  };

  const nextMission = () => {
    sfx.playClick();
    if (idx + 1 < MISSIONS.length) {
      setIdx(idx + 1);
      resetMissionState();
    } else {
      const stars = mistakes === 0 ? 3 : mistakes <= 2 ? 2 : 1;
      sfx.playVictory();
      confetti({ particleCount: 95, spread: 70, origin: { y: 0.6 } });
      setFinished(true);
      onComplete(score, stars, bestStreak);
    }
  };

  if (finished) {
    const stars = mistakes === 0 ? 3 : mistakes <= 2 ? 2 : 1;
    return (
      <div className="max-w-xl mx-auto mt-10 p-8 rounded-3xl glass-panel border border-amber-500/40 text-center space-y-6">
        <div className="inline-flex p-4 rounded-2xl bg-amber-500/20 border border-amber-400/40 text-amber-300">
          <Sparkles className="w-10 h-10" />
        </div>
        <h2 className="text-3xl font-extrabold text-white">Canonical Decoder Tuntas!</h2>
        <p className="text-slate-300 text-sm">
          Kamu tidak akan terjebak lagi antara <b>Minterm (SOP Σ)</b> dan <b>Maxterm (POS ∏)</b> saat ujian besok!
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
            <div className="text-xl font-bold text-amber-300">{score}</div>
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
          className="w-full py-3.5 rounded-xl font-bold bg-gradient-to-r from-amber-500 to-orange-500 hover:from-amber-400 hover:to-orange-400 text-slate-950 transition cursor-pointer"
        >
          Kembali ke Nexus Hub
        </button>
      </div>
    );
  }

  const bitsStr = mission.rowIndex !== undefined ? mission.rowIndex.toString(2).padStart(3, '0') : '';

  return (
    <div className="max-w-4xl mx-auto space-y-6">
      {/* Header */}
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
          <span className="text-xs font-semibold uppercase tracking-wider text-amber-300 px-2.5 py-1 rounded-full bg-amber-500/15 border border-amber-400/30">
            Bab 4 • Canonical Decoder
          </span>
          <span className="text-sm text-slate-400 font-medium">
            Misi {idx + 1} / {MISSIONS.length}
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

      {/* Main Decoder Panel */}
      <div className={`p-6 sm:p-8 rounded-3xl glass-panel border border-amber-500/30 space-y-6 ${shake ? 'animate-shake' : ''}`}>
        <div>
          <span className="inline-flex items-center gap-1.5 text-xs font-bold uppercase tracking-wider px-3 py-1 rounded-full bg-amber-500/20 text-amber-300 border border-amber-400/40 mb-2">
            <Binary className="w-3.5 h-3.5" /> {mission.badge}
          </span>
          <h2 className="text-2xl font-extrabold text-white">{mission.title}</h2>
          <p className="text-slate-300 text-sm mt-1">{mission.prompt}</p>
        </div>

        {mission.kind === 'TERM_BUILD' ? (
          <div className="space-y-6">
            {/* Binary Input Display */}
            <div className="grid grid-cols-3 gap-3 max-w-md mx-auto p-4 rounded-2xl bg-slate-950/80 border border-slate-800 text-center">
              {['x', 'y', 'z'].map((v, i) => (
                <div key={v} className="p-2 rounded-xl bg-slate-900 border border-slate-800">
                  <div className="text-xs text-slate-400 font-mono">{v}</div>
                  <div className={`text-2xl font-mono font-bold ${bitsStr[i] === '1' ? 'text-cyan-300' : 'text-rose-300'}`}>
                    {bitsStr[i]}
                  </div>
                </div>
              ))}
            </div>

            {/* Interactive Builder */}
            <div className="p-6 rounded-2xl bg-slate-950/90 border border-amber-500/25 flex flex-wrap items-center justify-center gap-3">
              <span className="text-xl font-mono-math font-bold text-amber-300 mr-2">
                {mission.targetType === 'MINTERM' ? `m_${mission.rowIndex} =` : `M_${mission.rowIndex} =`}
              </span>

              {literals.map((lit, i) => (
                <React.Fragment key={lit.varName}>
                  <button
                    onClick={() => toggleLiteral(i)}
                    className={`w-16 h-16 rounded-2xl font-mono-math text-2xl font-bold border transition-all cursor-pointer ${
                      lit.complemented
                        ? 'bg-fuchsia-500/20 border-fuchsia-400 text-fuchsia-200 shadow-[0_0_18px_rgba(217,70,239,0.28)]'
                        : 'bg-cyan-500/15 border-cyan-400/70 text-cyan-200 shadow-[0_0_15px_rgba(34,211,238,0.2)]'
                    }`}
                  >
                    {lit.varName}
                    {lit.complemented ? "'" : ''}
                  </button>
                  {i < 2 && (
                    <button
                      onClick={toggleOp}
                      className="w-12 h-12 rounded-xl font-mono-math text-2xl font-extrabold bg-amber-500/20 border border-amber-400 text-amber-200 hover:scale-110 transition cursor-pointer"
                      title="Klik untuk menukar operator · dan +"
                    >
                      {joinOp}
                    </button>
                  )}
                </React.Fragment>
              ))}
            </div>
            <p className="text-xs text-center text-slate-400">
              Klik kotak huruf untuk toggle komplemen (<code>'</code>), dan klik tombol tengah untuk menukar operator (<code>·</code> / <code>+</code>).
            </p>
          </div>
        ) : (
          <div className="space-y-5">
            {mission.truthOutputs && (
              <div className="overflow-x-auto rounded-2xl border border-slate-800 bg-slate-950/80">
                <table className="w-full text-sm text-center font-mono">
                  <thead className="bg-slate-900 text-slate-400 text-xs uppercase">
                    <tr>
                      <th className="py-2.5 px-3">Indeks (j)</th>
                      <th className="py-2.5 px-3">x y z</th>
                      <th className="py-2.5 px-3">Output f</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-800/80">
                    {mission.truthOutputs.map((out, rIdx) => {
                      const picked = pickedIndices.includes(rIdx);
                      return (
                        <tr
                          key={rIdx}
                          onClick={() => toggleIndexPick(rIdx)}
                          className={`cursor-pointer transition ${
                            picked ? 'bg-amber-500/20' : 'hover:bg-slate-900/70'
                          }`}
                        >
                          <td className="py-2 px-3 font-bold text-slate-300">{rIdx}</td>
                          <td className="py-2 px-3 text-slate-400">{rIdx.toString(2).padStart(3, '0')}</td>
                          <td className="py-2 px-3">
                            <span
                              className={`inline-block w-7 py-0.5 rounded font-bold ${
                                out === 1
                                  ? 'bg-emerald-500/20 text-emerald-300 border border-emerald-500/30'
                                  : 'bg-rose-500/20 text-rose-300 border border-rose-500/30'
                              }`}
                            >
                              {out}
                            </span>
                          </td>
                        </tr>
                      );
                    })}
                  </tbody>
                </table>
              </div>
            )}

            {mission.givenExpression && (
              <div className="p-5 rounded-2xl bg-slate-950/90 border border-slate-800 text-center">
                <div className="text-xs text-slate-400 uppercase mb-1">Diketahui</div>
                <div className="text-2xl font-mono-math font-extrabold text-cyan-300">
                  {mission.givenExpression}
                </div>
              </div>
            )}

            {/* Index Selector */}
            <div className="p-5 rounded-2xl bg-slate-900/80 border border-slate-800 space-y-4">
              <div className="flex items-center justify-between">
                <span className="text-xs uppercase tracking-wider text-slate-400">
                  Pilih Indeks untuk {mission.targetNotation}:
                </span>
                <span className="font-mono-math text-base font-bold text-amber-300">
                  {mission.targetNotation?.startsWith('Σ') ? 'Σ' : '∏'}({pickedIndices.join(', ')})
                </span>
              </div>
              <div className="grid grid-cols-4 sm:grid-cols-8 gap-2.5">
                {[0, 1, 2, 3, 4, 5, 6, 7].map((num) => {
                  const active = pickedIndices.includes(num);
                  return (
                    <button
                      key={num}
                      onClick={() => toggleIndexPick(num)}
                      className={`h-12 rounded-xl font-mono text-lg font-bold border transition cursor-pointer ${
                        active
                          ? 'bg-amber-500 text-slate-950 border-amber-300 shadow-[0_0_16px_rgba(245,158,11,0.45)]'
                          : 'bg-slate-950 text-slate-300 border-slate-700 hover:border-amber-400/60'
                      }`}
                    >
                      {num}
                    </button>
                  );
                })}
              </div>
            </div>
          </div>
        )}

        {!feedback?.ok && (
          <button
            onClick={checkAnswer}
            className="w-full py-3.5 rounded-xl font-bold bg-gradient-to-r from-amber-500 to-orange-500 hover:from-amber-400 hover:to-orange-400 text-slate-950 shadow-lg shadow-amber-950/50 transition cursor-pointer"
          >
            Dekode & Verifikasi
          </button>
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
                onClick={nextMission}
                className="shrink-0 px-5 py-2.5 rounded-xl font-bold text-sm bg-emerald-400 hover:bg-emerald-300 text-slate-950 transition cursor-pointer"
              >
                {idx + 1 < MISSIONS.length ? 'Lanjut →' : 'Selesai ★'}
              </button>
            )}
          </div>
        )}
      </div>
    </div>
  );
};
