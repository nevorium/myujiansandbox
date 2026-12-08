import React, { useState, useEffect } from 'react';
import { ArrowLeft, Sparkles, RotateCcw, CheckCircle2, HelpCircle, Zap, ShieldAlert } from 'lucide-react';
import confetti from 'canvas-confetti';
import { sfx } from '../utils/sound';

interface TokenState {
  id: string;
  kind: 'var' | 'op' | 'const' | 'paren';
  label: string; // e.g. 'x', '+', '·', '0', '1', '('
  complemented: boolean; // only used for 'var'
}

interface ForgeChallenge {
  id: string;
  mode: 'DUAL' | 'COMPLEMENT' | 'HUNTINGTON';
  title: string;
  subtitle: string;
  originalExpr?: string;
  initialTokens?: TokenState[];
  expectedTokens?: TokenState[];
  // For Huntington quiz rounds mixed in
  question?: string;
  options?: { label: string; isCorrect: boolean; reason: string }[];
  explanation: string;
}

const FORGE_CHALLENGES: ForgeChallenge[] = [
  {
    id: 'df-1',
    mode: 'DUAL',
    title: 'Prinsip Dualitas (S*)',
    subtitle: 'Ubah ekspresi di bawah menjadi bentuk DUAL (f*)-nya! Klik operator/konstanta/variabel untuk mengubahnya.',
    originalExpr: "f(x,y) = x + y' · 0",
    initialTokens: [
      { id: 't1', kind: 'var', label: 'x', complemented: false },
      { id: 't2', kind: 'op', label: '+', complemented: false },
      { id: 't3', kind: 'paren', label: '(', complemented: false },
      { id: 't4', kind: 'var', label: 'y', complemented: true },
      { id: 't5', kind: 'op', label: '·', complemented: false },
      { id: 't6', kind: 'const', label: '0', complemented: false },
      { id: 't7', kind: 'paren', label: ')', complemented: false },
    ],
    expectedTokens: [
      { id: 't1', kind: 'var', label: 'x', complemented: false },
      { id: 't2', kind: 'op', label: '·', complemented: false },
      { id: 't3', kind: 'paren', label: '(', complemented: false },
      { id: 't4', kind: 'var', label: 'y', complemented: true },
      { id: 't5', kind: 'op', label: '+', complemented: false },
      { id: 't6', kind: 'const', label: '1', complemented: false },
      { id: 't7', kind: 'paren', label: ')', complemented: false },
    ],
    explanation: "Ingat aturan emas Dualitas (S*): Tukar '+' ⇄ '·' dan '0' ⇄ '1', tetapi BIARKAN komplemen (y') tetap apa adanya!",
  },
  {
    id: 'df-2',
    mode: 'COMPLEMENT',
    title: "Komplemen Fungsi (f') via Dualitas",
    subtitle: "Gunakan Cara Cepat Dualitas: Cari dualnya, LALU komplemenkan setiap literal variabelnya!",
    originalExpr: "f(x,y,z) = x' · (y + z')",
    initialTokens: [
      { id: 't1', kind: 'var', label: 'x', complemented: true },
      { id: 't2', kind: 'op', label: '·', complemented: false },
      { id: 't3', kind: 'paren', label: '(', complemented: false },
      { id: 't4', kind: 'var', label: 'y', complemented: false },
      { id: 't5', kind: 'op', label: '+', complemented: false },
      { id: 't6', kind: 'var', label: 'z', complemented: true },
      { id: 't7', kind: 'paren', label: ')', complemented: false },
    ],
    expectedTokens: [
      { id: 't1', kind: 'var', label: 'x', complemented: false },
      { id: 't2', kind: 'op', label: '+', complemented: false },
      { id: 't3', kind: 'paren', label: '(', complemented: false },
      { id: 't4', kind: 'var', label: 'y', complemented: true },
      { id: 't5', kind: 'op', label: '·', complemented: false },
      { id: 't6', kind: 'var', label: 'z', complemented: false },
      { id: 't7', kind: 'paren', label: ')', complemented: false },
    ],
    explanation: "Dual dari x' · (y + z') adalah x' + (y · z'). Lalu komplemenkan tiap literal: x'→x, y→y', z'→z. Hasilnya: x + (y' · z)!",
  },
  {
    id: 'df-3',
    mode: 'HUNTINGTON',
    title: '5 Postulat Huntington',
    subtitle: 'Uji ketelitian Postulat Huntington yang menjadi fondasi Aljabar Boolean!',
    question: 'Manakah di bawah ini yang merupakan Postulat Distributif KHAS Aljabar Boolean (yang tidak berlaku pada aljabar biasa)?',
    options: [
      { label: 'a · (b + c) = ab + ac', isCorrect: false, reason: 'Ini distributif perkalian terhadap penjumlahan yang juga berlaku di aljabar biasa.' },
      { label: 'a + (b · c) = (a + b)(a + c)', isCorrect: true, reason: 'Tepat! Penjumlahan bersifat distributif terhadap perkalian adalah ciri khas Postulat Huntington ke-4!' },
      { label: 'a + a · b = a', isCorrect: false, reason: 'Ini adalah Hukum Penyerapan (Absorpsi), turunan dari postulat, bukan Postulat Huntington.' },
      { label: 'a + a = a', isCorrect: false, reason: 'Ini adalah Hukum Idempoten, bukan salah satu dari 5 Postulat Huntington.' },
    ],
    explanation: '5 Postulat Huntington hanya terdiri dari: Closure, Identitas, Komutatif, Distributif (2 bentuk), dan Komplemen. Idempoten & Absorpsi adalah teorema turunan!',
  },
  {
    id: 'df-4',
    mode: 'DUAL',
    title: 'Prinsip Dualitas Jebakan Komplemen!',
    subtitle: 'Hati-hati jebakan ujian! Ubah ekspresi ini menjadi bentuk DUAL (f*)-nya saja (BUKAN f\').',
    originalExpr: "f(a,b,c) = (a' + 1) · (b + c' · 0)",
    initialTokens: [
      { id: 't1', kind: 'paren', label: '(', complemented: false },
      { id: 't2', kind: 'var', label: 'a', complemented: true },
      { id: 't3', kind: 'op', label: '+', complemented: false },
      { id: 't4', kind: 'const', label: '1', complemented: false },
      { id: 't5', kind: 'paren', label: ')', complemented: false },
      { id: 't6', kind: 'op', label: '·', complemented: false },
      { id: 't7', kind: 'paren', label: '(', complemented: false },
      { id: 't8', kind: 'var', label: 'b', complemented: false },
      { id: 't9', kind: 'op', label: '+', complemented: false },
      { id: 't10', kind: 'paren', label: '(', complemented: false },
      { id: 't11', kind: 'var', label: 'c', complemented: true },
      { id: 't12', kind: 'op', label: '·', complemented: false },
      { id: 't13', kind: 'const', label: '0', complemented: false },
      { id: 't14', kind: 'paren', label: ')', complemented: false },
      { id: 't15', kind: 'paren', label: ')', complemented: false },
    ],
    expectedTokens: [
      { id: 't1', kind: 'paren', label: '(', complemented: false },
      { id: 't2', kind: 'var', label: 'a', complemented: true },
      { id: 't3', kind: 'op', label: '·', complemented: false },
      { id: 't4', kind: 'const', label: '0', complemented: false },
      { id: 't5', kind: 'paren', label: ')', complemented: false },
      { id: 't6', kind: 'op', label: '+', complemented: false },
      { id: 't7', kind: 'paren', label: '(', complemented: false },
      { id: 't8', kind: 'var', label: 'b', complemented: false },
      { id: 't9', kind: 'op', label: '·', complemented: false },
      { id: 't10', kind: 'paren', label: '(', complemented: false },
      { id: 't11', kind: 'var', label: 'c', complemented: true },
      { id: 't12', kind: 'op', label: '+', complemented: false },
      { id: 't13', kind: 'const', label: '1', complemented: false },
      { id: 't14', kind: 'paren', label: ')', complemented: false },
      { id: 't15', kind: 'paren', label: ')', complemented: false },
    ],
    explanation: "Mantap! a' dan c' TIDAK ikut berubah saat mencari Dualitas (S*). Hanya '+' ⇄ '·' dan '1' ⇄ '0' yang ditukar.",
  },
  {
    id: 'df-5',
    mode: 'COMPLEMENT',
    title: "Komplemen Fungsi Lengkap (f')",
    subtitle: "Cari komplemen fungsi f'(a,b,c) termasuk konstanta di dalamnya!",
    originalExpr: "f(a,b,c) = (a + b') · (c' + 0)",
    initialTokens: [
      { id: 't1', kind: 'paren', label: '(', complemented: false },
      { id: 't2', kind: 'var', label: 'a', complemented: false },
      { id: 't3', kind: 'op', label: '+', complemented: false },
      { id: 't4', kind: 'var', label: 'b', complemented: true },
      { id: 't5', kind: 'paren', label: ')', complemented: false },
      { id: 't6', kind: 'op', label: '·', complemented: false },
      { id: 't7', kind: 'paren', label: '(', complemented: false },
      { id: 't8', kind: 'var', label: 'c', complemented: true },
      { id: 't9', kind: 'op', label: '+', complemented: false },
      { id: 't10', kind: 'const', label: '0', complemented: false },
      { id: 't11', kind: 'paren', label: ')', complemented: false },
    ],
    expectedTokens: [
      { id: 't1', kind: 'paren', label: '(', complemented: false },
      { id: 't2', kind: 'var', label: 'a', complemented: true },
      { id: 't3', kind: 'op', label: '·', complemented: false },
      { id: 't4', kind: 'var', label: 'b', complemented: false },
      { id: 't5', kind: 'paren', label: ')', complemented: false },
      { id: 't6', kind: 'op', label: '+', complemented: false },
      { id: 't7', kind: 'paren', label: '(', complemented: false },
      { id: 't8', kind: 'var', label: 'c', complemented: false },
      { id: 't9', kind: 'op', label: '·', complemented: false },
      { id: 't10', kind: 'const', label: '1', complemented: false },
      { id: 't11', kind: 'paren', label: ')', complemented: false },
    ],
    explanation: "Dual dari (a + b')·(c' + 0) adalah (a·b') + (c'·1). Setelah tiap literal variabel dikomplemenkan menjadi (a'·b) + (c·1)!",
  },
  {
    id: 'df-6',
    mode: 'HUNTINGTON',
    title: 'Detektor Postulat vs Teorema',
    subtitle: 'Sering ditanyakan di soal pilihan ganda teori Aljabar Boolean!',
    question: 'Manakah pasangan pernyataan berikut yang BUKAN termasuk dalam 5 Postulat Huntington asli?',
    options: [
      { label: 'Identitas: a + 0 = a dan a · 1 = a', isCorrect: false, reason: 'Identitas adalah Postulat Huntington ke-2.' },
      { label: 'Komplemen: a + a\' = 1 dan a · a\' = 0', isCorrect: false, reason: 'Komplemen adalah Postulat Huntington ke-5.' },
      { label: 'Asosiatif & De Morgan', isCorrect: true, reason: 'Benar! Hukum Asosiatif, Idempoten, Dominansi, dan De Morgan dapat dibuktikan dari 5 Postulat Huntington, sehingga tidak masuk daftar 5 postulat dasar.' },
      { label: 'Komutatif: a + b = b + a dan a · b = b · a', isCorrect: false, reason: 'Komutatif adalah Postulat Huntington ke-3.' },
    ],
    explanation: 'Hafalkan 5 jari Postulat Huntington: (1) Closure, (2) Identitas, (3) Komutatif, (4) Distributif, (5) Komplemen!',
  },
];

interface Props {
  onBack: () => void;
  onComplete: (score: number, stars: number, bestStreak: number) => void;
}

export const DualityForgeGame: React.FC<Props> = ({ onBack, onComplete }) => {
  const [roundIdx, setRoundIdx] = useState(0);
  const [tokens, setTokens] = useState<TokenState[]>([]);
  const [selectedOpt, setSelectedOpt] = useState<number | null>(null);
  const [feedback, setFeedback] = useState<{ ok: boolean; msg: string } | null>(null);
  const [score, setScore] = useState(0);
  const [streak, setStreak] = useState(0);
  const [bestStreak, setBestStreak] = useState(0);
  const [mistakes, setMistakes] = useState(0);
  const [shake, setShake] = useState(false);
  const [finished, setFinished] = useState(false);

  const challenge = FORGE_CHALLENGES[roundIdx];

  useEffect(() => {
    if (challenge.initialTokens) {
      setTokens(challenge.initialTokens.map((t) => ({ ...t })));
    } else {
      setTokens([]);
    }
    setSelectedOpt(null);
    setFeedback(null);
  }, [roundIdx, challenge]);

  const handleTokenClick = (idx: number) => {
    if (feedback?.ok) return;
    const tok = tokens[idx];
    if (tok.kind === 'paren') return;

    const updated = [...tokens];
    if (tok.kind === 'var') {
      updated[idx] = { ...tok, complemented: !tok.complemented };
      sfx.playToggle(!tok.complemented);
    } else if (tok.kind === 'op') {
      updated[idx] = { ...tok, label: tok.label === '+' ? '·' : '+' };
      sfx.playToggle(tok.label === '+');
    } else if (tok.kind === 'const') {
      updated[idx] = { ...tok, label: tok.label === '0' ? '1' : '0' };
      sfx.playToggle(tok.label === '0');
    }
    setTokens(updated);
    if (feedback && !feedback.ok) setFeedback(null);
  };

  const handleResetTokens = () => {
    if (!challenge.initialTokens || feedback?.ok) return;
    sfx.playClick();
    setTokens(challenge.initialTokens.map((t) => ({ ...t })));
    setFeedback(null);
  };

  const checkForgeAnswer = () => {
    if (!challenge.expectedTokens) return;
    const isMatch = tokens.every((t, i) => {
      const exp = challenge.expectedTokens![i];
      return t.label === exp.label && t.complemented === exp.complemented;
    });

    if (isMatch) {
      const newStreak = streak + 1;
      setStreak(newStreak);
      setBestStreak((b) => Math.max(b, newStreak));
      const gained = 150 + newStreak * 25;
      setScore((s) => s + gained);
      sfx.playCorrect(newStreak);
      setFeedback({ ok: true, msg: challenge.explanation });
    } else {
      setStreak(0);
      setMistakes((m) => m + 1);
      sfx.playWrong();
      setShake(true);
      setTimeout(() => setShake(false), 420);

      // Specific smart diagnostic hint!
      let hint = 'Belum tepat! Periksa kembali setiap operator, konstanta, dan komplemen literalnya.';
      if (challenge.mode === 'DUAL') {
        const flippedVars = tokens.some(
          (t, i) => t.kind === 'var' && t.complemented !== challenge.initialTokens![i].complemented
        );
        if (flippedVars) {
          hint = "AWAS JEBAKAN! Pada Dualitas (S*), komplemen variabel (') TIDAK BOLEH diubah! Hanya '+' ⇄ '·' dan '0' ⇄ '1'.";
        }
      } else if (challenge.mode === 'COMPLEMENT') {
        const unflippedVars = tokens.some(
          (t, i) => t.kind === 'var' && t.complemented === challenge.initialTokens![i].complemented
        );
        if (unflippedVars) {
          hint = "Ingat! Untuk Komplemen Fungsi (f'), selain mencari dualnya, setiap variabel juga wajib dikomplemenkan (x ⇄ x')!";
        }
      }
      setFeedback({ ok: false, msg: hint });
    }
  };

  const handleOptionPick = (idx: number) => {
    if (feedback?.ok || !challenge.options) return;
    setSelectedOpt(idx);
    const opt = challenge.options[idx];
    if (opt.isCorrect) {
      const newStreak = streak + 1;
      setStreak(newStreak);
      setBestStreak((b) => Math.max(b, newStreak));
      setScore((s) => s + 150 + newStreak * 25);
      sfx.playCorrect(newStreak);
      setFeedback({ ok: true, msg: `${opt.reason} ${challenge.explanation}` });
    } else {
      setStreak(0);
      setMistakes((m) => m + 1);
      sfx.playWrong();
      setShake(true);
      setTimeout(() => setShake(false), 420);
      setFeedback({ ok: false, msg: opt.reason });
    }
  };

  const nextRound = () => {
    sfx.playClick();
    if (roundIdx + 1 < FORGE_CHALLENGES.length) {
      setRoundIdx(roundIdx + 1);
    } else {
      const stars = mistakes === 0 ? 3 : mistakes <= 2 ? 2 : 1;
      sfx.playVictory();
      confetti({ particleCount: 90, spread: 70, origin: { y: 0.6 } });
      setFinished(true);
      onComplete(score, stars, bestStreak);
    }
  };

  if (finished) {
    const stars = mistakes === 0 ? 3 : mistakes <= 2 ? 2 : 1;
    return (
      <div className="max-w-xl mx-auto mt-10 p-8 rounded-3xl glass-panel border border-violet-500/40 text-center space-y-6">
        <div className="inline-flex p-4 rounded-2xl bg-violet-500/20 border border-violet-400/40 text-violet-300">
          <Sparkles className="w-10 h-10" />
        </div>
        <h2 className="text-3xl font-extrabold text-white">Duality Forge Selesai!</h2>
        <p className="text-slate-300 text-sm">
          Kamu sudah menguasai perbedaan tajam antara <b>Dualitas (S*)</b>, <b>Komplemen Fungsi (f')</b>, dan <b>5 Postulat Huntington</b>!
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
            <div className="text-xl font-bold text-violet-300">{score}</div>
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
          className="w-full py-3.5 rounded-xl font-bold bg-gradient-to-r from-violet-600 to-cyan-600 hover:from-violet-500 hover:to-cyan-500 text-white shadow-lg shadow-violet-900/40 transition cursor-pointer"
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
          <span className="text-xs font-semibold uppercase tracking-wider text-violet-300 px-2.5 py-1 rounded-full bg-violet-500/15 border border-violet-400/30">
            Bab 1 & 2 • Duality Forge
          </span>
          <span className="text-sm text-slate-400 font-medium">
            Ronde {roundIdx + 1} / {FORGE_CHALLENGES.length}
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

      {/* Main Arena Card */}
      <div className={`p-6 sm:p-8 rounded-3xl glass-panel border border-violet-500/30 space-y-6 ${shake ? 'animate-shake' : ''}`}>
        <div className="flex flex-wrap items-start justify-between gap-4">
          <div>
            <span
              className={`inline-block text-xs font-bold uppercase tracking-wider px-3 py-1 rounded-full mb-2 ${
                challenge.mode === 'DUAL'
                  ? 'bg-cyan-500/20 text-cyan-300 border border-cyan-400/40'
                  : challenge.mode === 'COMPLEMENT'
                  ? 'bg-fuchsia-500/20 text-fuchsia-300 border border-fuchsia-400/40'
                  : 'bg-amber-500/20 text-amber-300 border border-amber-400/40'
              }`}
            >
              {challenge.mode === 'DUAL'
                ? 'TARGET: DUALITAS (f*)'
                : challenge.mode === 'COMPLEMENT'
                ? "TARGET: KOMPLEMEN FUNGSI (f')"
                : 'TARGET: POSTULAT HUNTINGTON'}
            </span>
            <h2 className="text-2xl font-extrabold text-white">{challenge.title}</h2>
            <p className="text-slate-300 text-sm mt-1">{challenge.subtitle}</p>
          </div>
        </div>

        {challenge.mode !== 'HUNTINGTON' ? (
          <>
            {/* Original Expression Reference */}
            <div className="p-4 rounded-2xl bg-slate-950/80 border border-slate-800 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
              <div>
                <div className="text-xs uppercase tracking-wider text-slate-400">Ekspresi Awal</div>
                <div className="text-xl font-mono-math font-bold text-slate-200 mt-0.5">{challenge.originalExpr}</div>
              </div>
              <button
                onClick={handleResetTokens}
                className="self-start sm:self-auto flex items-center gap-1.5 text-xs px-3 py-2 rounded-lg bg-slate-800 hover:bg-slate-700 text-slate-300 transition cursor-pointer"
              >
                <RotateCcw className="w-3.5 h-3.5" /> Reset Token
              </button>
            </div>

            {/* Interactive Token Anvil */}
            <div className="p-6 sm:p-8 rounded-2xl bg-gradient-to-b from-slate-900/90 to-slate-950/95 border border-violet-500/25 shadow-inner">
              <div className="text-xs text-center uppercase tracking-widest text-violet-300/80 mb-5 flex items-center justify-center gap-1.5">
                <HelpCircle className="w-3.5 h-3.5" />
                Klik kepingan di bawah untuk menempa{' '}
                {challenge.mode === 'DUAL' ? 'f* (Dual)' : "f' (Komplemen)"}
              </div>

              <div className="flex flex-wrap items-center justify-center gap-2.5 sm:gap-3">
                <span className="text-xl sm:text-2xl font-mono-math font-bold text-slate-400 mr-2">
                  {challenge.mode === 'DUAL' ? 'f* =' : "f' ="}
                </span>
                {tokens.map((tok, i) => {
                  if (tok.kind === 'paren') {
                    return (
                      <span key={tok.id} className="text-3xl font-mono-math text-slate-500 px-1 select-none">
                        {tok.label}
                      </span>
                    );
                  }

                  const isVar = tok.kind === 'var';
                  const isOp = tok.kind === 'op';

                  return (
                    <button
                      key={tok.id}
                      onClick={() => handleTokenClick(i)}
                      className={`group relative min-w-[54px] h-14 px-3.5 rounded-xl font-mono-math text-2xl font-bold transition-all duration-150 cursor-pointer select-none flex items-center justify-center border ${
                        isVar
                          ? tok.complemented
                            ? 'bg-fuchsia-500/20 border-fuchsia-400 text-fuchsia-200 shadow-[0_0_20px_rgba(217,70,239,0.28)] hover:scale-105'
                            : 'bg-cyan-500/15 border-cyan-400/60 text-cyan-200 shadow-[0_0_15px_rgba(34,211,238,0.18)] hover:scale-105'
                          : isOp
                          ? 'bg-amber-500/20 border-amber-400/70 text-amber-200 shadow-[0_0_18px_rgba(251,191,36,0.22)] hover:scale-110'
                          : 'bg-emerald-500/20 border-emerald-400/70 text-emerald-200 shadow-[0_0_18px_rgba(16,185,129,0.22)] hover:scale-110'
                      }`}
                    >
                      <span>
                        {tok.label}
                        {isVar && tok.complemented ? "'" : ''}
                      </span>
                      <span className="absolute -bottom-5 text-[10px] font-sans font-medium text-slate-500 opacity-0 group-hover:opacity-100 transition">
                        {isVar ? "ubah '" : 'tukar'}
                      </span>
                    </button>
                  );
                })}
              </div>
            </div>

            {!feedback?.ok && (
              <button
                onClick={checkForgeAnswer}
                className="w-full py-3.5 rounded-xl font-bold text-base bg-gradient-to-r from-violet-600 to-fuchsia-600 hover:from-violet-500 hover:to-fuchsia-500 text-white shadow-lg shadow-violet-900/40 transition cursor-pointer"
              >
                Tempa & Periksa Jawaban
              </button>
            )}
          </>
        ) : (
          /* Huntington Postulate Interactive Choice */
          <div className="space-y-4">
            <div className="p-4 rounded-2xl bg-slate-950/80 border border-amber-500/30 text-base font-medium text-amber-100">
              {challenge.question}
            </div>
            <div className="grid gap-3">
              {challenge.options?.map((opt, idx) => {
                const isPicked = selectedOpt === idx;
                return (
                  <button
                    key={idx}
                    onClick={() => handleOptionPick(idx)}
                    className={`p-4 rounded-xl text-left font-mono-math text-sm sm:text-base border transition-all cursor-pointer ${
                      isPicked
                        ? opt.isCorrect
                          ? 'bg-emerald-500/20 border-emerald-400 text-emerald-100'
                          : 'bg-rose-500/20 border-rose-400 text-rose-100'
                        : 'bg-slate-900/80 border-slate-700/80 hover:border-amber-400/60 hover:bg-slate-800/80 text-slate-200'
                    }`}
                  >
                    {opt.label}
                  </button>
                );
              })}
            </div>
          </div>
        )}

        {/* Feedback Banner */}
        {feedback && (
          <div
            className={`p-4 rounded-2xl border flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 ${
              feedback.ok
                ? 'bg-emerald-950/60 border-emerald-500/50 text-emerald-200'
                : 'bg-rose-950/60 border-rose-500/50 text-rose-200'
            }`}
          >
            <div className="flex items-start gap-3">
              {feedback.ok ? (
                <CheckCircle2 className="w-5 h-5 text-emerald-400 shrink-0 mt-0.5" />
              ) : (
                <ShieldAlert className="w-5 h-5 text-rose-400 shrink-0 mt-0.5" />
              )}
              <p className="text-sm leading-relaxed">{feedback.msg}</p>
            </div>
            {feedback.ok && (
              <button
                onClick={nextRound}
                className="shrink-0 px-5 py-2.5 rounded-xl font-bold text-sm bg-emerald-500 hover:bg-emerald-400 text-slate-950 transition cursor-pointer"
              >
                {roundIdx + 1 < FORGE_CHALLENGES.length ? 'Lanjut →' : 'Lihat Hasil ★'}
              </button>
            )}
          </div>
        )}
      </div>
    </div>
  );
};
