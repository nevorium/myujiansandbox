import React, { useState } from 'react';
import { ArrowLeft, Swords, Zap, CheckCircle2, ShieldAlert, Sparkles } from 'lucide-react';
import confetti from 'canvas-confetti';
import { sfx } from '../utils/sound';

type LawKey =
  | 'IDEMPOTEN'
  | 'DOMINANSI'
  | 'ABSORPSI'
  | 'TRIK_POPULER'
  | 'KONSENSUS'
  | 'DEMORGAN'
  | 'KOMPLEMEN';

interface LawCard {
  key: LawKey;
  name: string;
  formula: string;
  color: string;
}

const LAW_DECK: LawCard[] = [
  { key: 'ABSORPSI', name: 'Penyerapan (Absorpsi)', formula: 'a + ab = a  |  a(a+b) = a', color: 'from-emerald-500/20 to-teal-500/20 border-emerald-400/50 text-emerald-200' },
  { key: 'TRIK_POPULER', name: 'Trik Populer', formula: "a + a'b = a + b  |  a(a'+b) = ab", color: 'from-cyan-500/20 to-sky-500/20 border-cyan-400/50 text-cyan-200' },
  { key: 'KONSENSUS', name: 'Teorema Konsensus', formula: "xy + x'z + yz = xy + x'z", color: 'from-violet-500/20 to-indigo-500/20 border-violet-400/50 text-violet-200' },
  { key: 'DEMORGAN', name: 'Hukum De Morgan', formula: "(a+b)' = a'b'  |  (ab)' = a'+b'", color: 'from-fuchsia-500/20 to-pink-500/20 border-fuchsia-400/50 text-fuchsia-200' },
  { key: 'DOMINANSI', name: 'Hukum Dominansi', formula: 'a + 1 = 1  |  a · 0 = 0', color: 'from-amber-500/20 to-orange-500/20 border-amber-400/50 text-amber-200' },
  { key: 'KOMPLEMEN', name: 'Hukum Komplemen', formula: "a + a' = 1  |  a · a' = 0", color: 'from-rose-500/20 to-red-500/20 border-rose-400/50 text-rose-200' },
  { key: 'IDEMPOTEN', name: 'Hukum Idempoten', formula: 'a + a = a  |  a · a = a', color: 'from-blue-500/20 to-indigo-500/20 border-blue-400/50 text-blue-200' },
];

interface SlashStep {
  beforeExpr: string;
  highlightPart: string;
  correctLaw: LawKey;
  afterExpr: string;
  note: string;
}

interface SlashBattle {
  id: string;
  monsterName: string;
  targetSimple: string;
  steps: SlashStep[];
}

const BATTLES: SlashBattle[] = [
  {
    id: 'sb-1',
    monsterName: 'Sentinel Absorpsi & Trik Populer',
    targetSimple: 'x + y',
    steps: [
      {
        beforeExpr: "(x + x · y) + x' · y",
        highlightPart: '(x + x · y)',
        correctLaw: 'ABSORPSI',
        afterExpr: "x + x' · y",
        note: 'Penyerapan (Absorpsi): x + xy langsung menyusut menjadi x!',
      },
      {
        beforeExpr: "x + x' · y",
        highlightPart: "x + x' · y",
        correctLaw: 'TRIK_POPULER',
        afterExpr: 'x + y',
        note: "Trik Populer: x + x'y = x + y (jangan sampai tertukar dengan absorpsi!).",
      },
    ],
  },
  {
    id: 'sb-2',
    monsterName: 'Hydra Konsensus (Slide 19)',
    targetSimple: "ab + a'c",
    steps: [
      {
        beforeExpr: "ab + a'c + bc + (c · c')",
        highlightPart: "(c · c')",
        correctLaw: 'KOMPLEMEN',
        afterExpr: "ab + a'c + bc",
        note: "Hukum Komplemen: c · c' = 0, sehingga suku terakhir lenyap.",
      },
      {
        beforeExpr: "ab + a'c + bc",
        highlightPart: '+ bc',
        correctLaw: 'KONSENSUS',
        afterExpr: "ab + a'c",
        note: "Teorema Konsensus: xy + x'z + yz = xy + x'z! Suku konsensus 'bc' langsung tereliminasi tanpa mengubah tabel kebenaran!",
      },
    ],
  },
  {
    id: 'sb-3',
    monsterName: 'Golem De Morgan & Dual Trik',
    targetSimple: "x' · y",
    steps: [
      {
        beforeExpr: "(x + x)' · (x + y)",
        highlightPart: 'x + x',
        correctLaw: 'IDEMPOTEN',
        afterExpr: "x' · (x + y)",
        note: "Idempoten: x + x = x, sehingga (x + x)' menjadi x'.",
      },
      {
        beforeExpr: "x' · (x + y)",
        highlightPart: "x' · (x + y)",
        correctLaw: 'TRIK_POPULER',
        afterExpr: "x' · y",
        note: "Dual dari Trik Populer: a(a' + b) = ab! Di sini a = x', sehingga a' = x, menghasilkan x'y!",
      },
    ],
  },
  {
    id: 'sb-4',
    monsterName: 'Overlord Dominansi & De Morgan',
    targetSimple: "a' · b'",
    steps: [
      {
        beforeExpr: "(a + b)' · (1 + c · d)",
        highlightPart: '(1 + c · d)',
        correctLaw: 'DOMINANSI',
        afterExpr: "(a + b)'",
        note: 'Dominansi: Apapun yang di-OR-kan dengan 1 bernilai 1! Lalu dikali 1 tetap dirinya sendiri.',
      },
      {
        beforeExpr: "(a + b)'",
        highlightPart: "(a + b)'",
        correctLaw: 'DEMORGAN',
        afterExpr: "a' · b'",
        note: "De Morgan: Komplemen dari penjumlahan (a + b)' berubah menjadi perkalian komplemen a' · b'!",
      },
    ],
  },
  {
    id: 'sb-5',
    monsterName: 'Titan Absorpsi Bersarang',
    targetSimple: 'p',
    steps: [
      {
        beforeExpr: "p · (p + q) + p · q'",
        highlightPart: 'p · (p + q)',
        correctLaw: 'ABSORPSI',
        afterExpr: "p + p · q'",
        note: 'Bentuk kedua Hukum Penyerapan (Absorpsi): p(p + q) = p!',
      },
      {
        beforeExpr: "p + p · q'",
        highlightPart: "p + p · q'",
        correctLaw: 'ABSORPSI',
        afterExpr: 'p',
        note: "Sekali lagi Penyerapan (Absorpsi): p + p·(sesuatu) = p! Monster tuntas ditebas menjadi 1 literal!",
      },
    ],
  },
];

interface Props {
  onBack: () => void;
  onComplete: (score: number, stars: number, bestStreak: number) => void;
}

export const AlgebraSlicerGame: React.FC<Props> = ({ onBack, onComplete }) => {
  const [battleIdx, setBattleIdx] = useState(0);
  const [stepIdx, setStepIdx] = useState(0);
  const [score, setScore] = useState(0);
  const [streak, setStreak] = useState(0);
  const [bestStreak, setBestStreak] = useState(0);
  const [mistakes, setMistakes] = useState(0);
  const [slashFeedback, setSlashFeedback] = useState<{ ok: boolean; msg: string; cleared?: boolean } | null>(null);
  const [shake, setShake] = useState(false);
  const [slashAnim, setSlashAnim] = useState(false);
  const [finished, setFinished] = useState(false);

  const battle = BATTLES[battleIdx];
  const currentStep = battle.steps[stepIdx];
  const hpPercent = Math.round(((battle.steps.length - stepIdx - (slashFeedback?.ok ? 1 : 0)) / battle.steps.length) * 100);

  const handleUseCard = (law: LawCard) => {
    if (slashFeedback?.ok) return;

    if (law.key === currentStep.correctLaw) {
      const newStreak = streak + 1;
      setStreak(newStreak);
      setBestStreak((b) => Math.max(b, newStreak));
      setScore((s) => s + 140 + newStreak * 30);
      sfx.playCorrect(newStreak);
      setSlashAnim(true);
      setTimeout(() => setSlashAnim(false), 380);

      const isLastStep = stepIdx + 1 >= battle.steps.length;
      setSlashFeedback({
        ok: true,
        msg: currentStep.note,
        cleared: isLastStep,
      });
    } else {
      setStreak(0);
      setMistakes((m) => m + 1);
      sfx.playWrong();
      setShake(true);
      setTimeout(() => setShake(false), 400);
      setSlashFeedback({
        ok: false,
        msg: `Kartu "${law.name}" belum cocok untuk menebas bagian [ ${currentStep.highlightPart} ]. Perhatikan polanya lagi!`,
      });
    }
  };

  const handleContinue = () => {
    sfx.playClick();
    if (stepIdx + 1 < battle.steps.length) {
      setStepIdx(stepIdx + 1);
      setSlashFeedback(null);
    } else if (battleIdx + 1 < BATTLES.length) {
      setBattleIdx(battleIdx + 1);
      setStepIdx(0);
      setSlashFeedback(null);
    } else {
      const stars = mistakes === 0 ? 3 : mistakes <= 2 ? 2 : 1;
      sfx.playVictory();
      confetti({ particleCount: 100, spread: 75, origin: { y: 0.6 } });
      setFinished(true);
      onComplete(score, stars, bestStreak);
    }
  };

  if (finished) {
    const stars = mistakes === 0 ? 3 : mistakes <= 2 ? 2 : 1;
    return (
      <div className="max-w-xl mx-auto mt-10 p-8 rounded-3xl glass-panel border border-emerald-500/40 text-center space-y-6">
        <div className="inline-flex p-4 rounded-2xl bg-emerald-500/20 border border-emerald-400/40 text-emerald-300">
          <Sparkles className="w-10 h-10" />
        </div>
        <h2 className="text-3xl font-extrabold text-white">Algebra Slicer Mastered!</h2>
        <p className="text-slate-300 text-sm">
          Refleks penyederhanaanmu untuk <b>Absorpsi, Trik Populer, Konsensus, dan De Morgan</b> sudah setajam silet!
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
            <div className="text-xl font-bold text-emerald-300">{score}</div>
          </div>
          <div>
            <div className="text-xs text-slate-400">Combo Tebasan</div>
            <div className="text-xl font-bold text-cyan-300">{bestStreak}x</div>
          </div>
          <div>
            <div className="text-xs text-slate-400">Meleset</div>
            <div className="text-xl font-bold text-rose-300">{mistakes}</div>
          </div>
        </div>
        <button
          onClick={onBack}
          className="w-full py-3.5 rounded-xl font-bold bg-gradient-to-r from-emerald-600 to-cyan-600 hover:from-emerald-500 hover:to-cyan-500 text-white transition cursor-pointer"
        >
          Kembali ke Nexus Hub
        </button>
      </div>
    );
  }

  return (
    <div className="max-w-5xl mx-auto space-y-6">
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
          <span className="text-xs font-semibold uppercase tracking-wider text-emerald-300 px-2.5 py-1 rounded-full bg-emerald-500/15 border border-emerald-400/30">
            Bab 3 • Algebra Slicer
          </span>
          <span className="text-sm text-slate-400 font-medium">
            Boss {battleIdx + 1} / {BATTLES.length}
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

      {/* Monster Expression Arena */}
      <div className={`relative overflow-hidden p-6 sm:p-8 rounded-3xl glass-panel border border-emerald-500/30 space-y-5 ${shake ? 'animate-shake' : ''}`}>
        {/* Slash Laser Effect */}
        {slashAnim && (
          <div className="pointer-events-none absolute inset-0 flex items-center justify-center z-20">
            <div className="w-[120%] h-2 bg-gradient-to-r from-transparent via-emerald-300 to-transparent -rotate-6 shadow-[0_0_35px_#34d399]" />
          </div>
        )}

        <div className="flex flex-wrap items-center justify-between gap-4">
          <div>
            <div className="flex items-center gap-2 text-xs font-bold uppercase tracking-wider text-emerald-400">
              <Swords className="w-4 h-4" /> {battle.monsterName}
            </div>
            <p className="text-xs text-slate-400 mt-0.5">
              Pilih kartu hukum aljabar yang tepat untuk menebas bagian yang disorot!
            </p>
          </div>
          <div className="w-48">
            <div className="flex justify-between text-xs mb-1">
              <span className="text-slate-400">Kompleksitas Ekspresi</span>
              <span className="font-mono text-emerald-300 font-bold">{hpPercent}%</span>
            </div>
            <div className="h-2.5 w-full rounded-full bg-slate-800 overflow-hidden border border-slate-700">
              <div
                className="h-full bg-gradient-to-r from-emerald-400 to-cyan-400 transition-all duration-500"
                style={{ width: `${hpPercent}%` }}
              />
            </div>
          </div>
        </div>

        {/* Expression Display */}
        <div className="p-7 rounded-2xl bg-slate-950/90 border border-slate-800 text-center space-y-3 relative">
          <div className="text-xs uppercase tracking-widest text-slate-500">
            Langkah {stepIdx + 1} dari {battle.steps.length}
          </div>

          <div className="text-2xl sm:text-4xl font-mono-math font-extrabold tracking-wide text-white py-2">
            {slashFeedback?.ok ? (
              <span className="text-emerald-300 drop-shadow-[0_0_16px_rgba(52,211,153,0.45)]">
                {currentStep.afterExpr}
              </span>
            ) : (
              currentStep.beforeExpr
            )}
          </div>

          {!slashFeedback?.ok && (
            <div className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-amber-500/15 border border-amber-400/40 text-xs text-amber-200">
              <span>Fokus Tebasan:</span>
              <code className="font-bold text-amber-300 text-sm">{currentStep.highlightPart}</code>
            </div>
          )}
        </div>

        {/* Feedback Banner */}
        {slashFeedback && (
          <div
            className={`p-4 rounded-2xl border flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 ${
              slashFeedback.ok
                ? 'bg-emerald-950/70 border-emerald-500/50 text-emerald-100'
                : 'bg-rose-950/70 border-rose-500/50 text-rose-100'
            }`}
          >
            <div className="flex items-start gap-3">
              {slashFeedback.ok ? (
                <CheckCircle2 className="w-5 h-5 text-emerald-400 shrink-0 mt-0.5" />
              ) : (
                <ShieldAlert className="w-5 h-5 text-rose-400 shrink-0 mt-0.5" />
              )}
              <div className="text-sm">{slashFeedback.msg}</div>
            </div>
            {slashFeedback.ok && (
              <button
                onClick={handleContinue}
                className="shrink-0 px-5 py-2.5 rounded-xl font-bold text-sm bg-emerald-400 hover:bg-emerald-300 text-slate-950 transition cursor-pointer"
              >
                {slashFeedback.cleared
                  ? battleIdx + 1 < BATTLES.length
                    ? 'Boss Berikutnya →'
                    : 'Selesai ★'
                  : 'Tebasan Lanjut →'}
              </button>
            )}
          </div>
        )}

        {/* Deck of Boolean Law Cards */}
        <div>
          <div className="text-xs font-semibold uppercase tracking-wider text-slate-400 mb-3">
            Dek Jurus Hukum Boolean (Klik untuk Menebas):
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
            {LAW_DECK.map((card) => (
              <button
                key={card.key}
                disabled={Boolean(slashFeedback?.ok)}
                onClick={() => handleUseCard(card)}
                className={`group p-3.5 rounded-2xl bg-gradient-to-br ${card.color} border text-left transition-all duration-150 hover:-translate-y-1 hover:shadow-lg disabled:opacity-50 disabled:hover:translate-y-0 cursor-pointer`}
              >
                <div className="font-bold text-sm text-white group-hover:text-cyan-100">{card.name}</div>
                <div className="font-mono-math text-xs mt-1.5 opacity-90">{card.formula}</div>
              </button>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
};
