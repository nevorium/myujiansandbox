import React, { useState, useEffect } from 'react';
import { ArrowLeft, Flame, Heart, Clock, Zap, Trophy } from 'lucide-react';
import confetti from 'canvas-confetti';
import { sfx } from '../utils/sound';

interface BossQuestion {
  topic: string;
  q: string;
  options: string[];
  correctIdx: number;
  tip: string;
}

const BOSS_POOL: BossQuestion[] = [
  {
    topic: 'Dualitas (S*)',
    q: "Apakah bentuk DUAL (f*) dari f(x,y) = x' · 1 + y ?",
    options: ["(x' + 0) · y", "(x + 0) · y'", "x' · 0 + y'", "(x + 1) · y"],
    correctIdx: 0,
    tip: "Dualitas menukar · ⇄ + dan 1 ⇄ 0, tetapi komplemen (x') TETAP!",
  },
  {
    topic: "Komplemen Fungsi (f')",
    q: "Gunakan cara cepat dualitas: apakah komplemen f' dari f(a,b,c) = a · (b' + c) ?",
    options: ["a + (b' · c)", "a' + (b · c')", "a' · (b + c')", "(a' + b) · c'"],
    correctIdx: 1,
    tip: "Dualnya a + (b'·c), lalu komplemenkan setiap literal menjadi a' + (b · c')!",
  },
  {
    topic: 'Trik Populer Aljabar',
    q: "Sederhanakan ekspresi: x + x'y",
    options: ['x', 'y', 'x + y', "x + y'"],
    correctIdx: 2,
    tip: "Trik Populer wajib hafal: a + a'b = a + b!",
  },
  {
    topic: 'Teorema Konsensus',
    q: "Sederhanakan dengan Teorema Konsensus: xy + x'z + yz",
    options: ["xy + yz", "x'z + yz", "xy + x'z", 'x + y + z'],
    correctIdx: 2,
    tip: "Suku konsensus yz langsung hilang: xy + x'z + yz = xy + x'z!",
  },
  {
    topic: 'Kanonik Maxterm (POS)',
    q: 'Pada fungsi 3 peubah f(x,y,z), bagaimanakah penulisan Maxterm M₃ (indeks 011)?',
    options: ["x' · y · z", "x + y' + z'", "x' + y + z", "x · y' · z'"],
    correctIdx: 1,
    tip: "Maxterm (011): bit 0 = biasa (x), bit 1 = komplemen (y', z') dan dijumlahkan: x + y' + z'!",
  },
  {
    topic: 'Konversi Kanonik Cepat',
    q: 'Jika f(x,y,z) = Σ(0, 2, 4, 6, 7), maka bentuk POS-nya adalah...',
    options: ['∏(1, 3, 5)', '∏(0, 2, 4, 6, 7)', '∏(1, 2, 3, 5)', 'Σ(1, 3, 5)'],
    correctIdx: 0,
    tip: 'Ambil indeks dari {0..7} yang tidak ada di Σ, yaitu ∏(1, 3, 5)!',
  },
  {
    topic: 'Gerbang Turunan',
    q: "Ekspresi x'y + xy' merupakan definisi dari gerbang logika...",
    options: ['NAND', 'NOR', 'XOR', 'XNOR'],
    correctIdx: 2,
    tip: "XOR (x ⊕ y) = x'y + xy', sedangkan XNOR = x'y' + xy.",
  },
  {
    topic: 'Aturan Emas K-Map',
    q: 'Urutan pelabelan baris/kolom Gray Code 2-bit yang BENAR pada K-Map adalah...',
    options: ['00, 01, 10, 11', '00, 01, 11, 10', '11, 10, 00, 01', '01, 00, 10, 11'],
    correctIdx: 1,
    tip: 'Wajib 00, 01, 11, 10 agar hanya 1 bit yang berubah setiap perpindahan sel!',
  },
  {
    topic: 'Postulat Huntington',
    q: 'Bentuk distributif manakah yang menjadi salah satu dari 5 Postulat Huntington?',
    options: ['a + bc = (a + b)(a + c)', 'a + ab = a', "a + a'b = a + b", "(ab)' = a' + b'"],
    correctIdx: 0,
    tip: 'a + bc = (a+b)(a+c) adalah Postulat Distributif Huntington ke-4!',
  },
  {
    topic: "K-Map Don't Care (X)",
    q: "Kapan sel Don't Care (X) pada Peta Karnaugh sebaiknya ikut dilingkari sebagai '1'?",
    options: [
      'Wajib dilingkari semuanya tanpa kecuali',
      'Tidak boleh dilingkari sama sekali',
      'Hanya jika membantu memperbesar ukuran kelompok angka 1',
      'Hanya jika berada di keempat sudut K-Map',
    ],
    correctIdx: 2,
    tip: 'Ambil X hanya jika memperbesar grup (misal dari 2 jadi 4 sel) sehingga mengurangi literal!',
  },
];

interface Props {
  onBack: () => void;
  onComplete: (score: number, stars: number, bestStreak: number) => void;
}

export const BossRushGame: React.FC<Props> = ({ onBack, onComplete }) => {
  const [qIdx, setQIdx] = useState(0);
  const [lives, setLives] = useState(3);
  const [timeLeft, setTimeLeft] = useState(90);
  const [score, setScore] = useState(0);
  const [streak, setStreak] = useState(0);
  const [bestStreak, setBestStreak] = useState(0);
  const [selected, setSelected] = useState<number | null>(null);
  const [showTip, setShowTip] = useState<string | null>(null);
  const [gameOver, setGameOver] = useState<'WIN' | 'LOSE' | null>(null);

  const cur = BOSS_POOL[qIdx];

  useEffect(() => {
    if (gameOver) return;
    const timer = setInterval(() => {
      setTimeLeft((t) => {
        if (t <= 1) {
          clearInterval(timer);
          setGameOver('LOSE');
          sfx.playWrong();
          return 0;
        }
        return t - 1;
      });
    }, 1000);
    return () => clearInterval(timer);
  }, [gameOver]);

  const handlePick = (idx: number) => {
    if (selected !== null || gameOver) return;
    setSelected(idx);
    const isOk = idx === cur.correctIdx;

    if (isOk) {
      const nextStreak = streak + 1;
      setStreak(nextStreak);
      const nextBest = Math.max(bestStreak, nextStreak);
      setBestStreak(nextBest);
      const pts = 200 + nextStreak * 40;
      const nextScore = score + pts;
      setScore(nextScore);
      sfx.playCorrect(nextStreak);
      setShowTip(`BENAR! +${pts} XP — ${cur.tip}`);

      setTimeout(() => {
        if (qIdx + 1 < BOSS_POOL.length) {
          setQIdx(qIdx + 1);
          setSelected(null);
          setShowTip(null);
        } else {
          const finalBonus = timeLeft * 10;
          const total = nextScore + finalBonus;
          setScore(total);
          const stars = lives === 3 ? 3 : lives === 2 ? 2 : 1;
          sfx.playVictory();
          confetti({ particleCount: 140, spread: 90, origin: { y: 0.55 } });
          setGameOver('WIN');
          onComplete(total, stars, nextBest);
        }
      }, 1500);
    } else {
      const nextLives = lives - 1;
      setLives(nextLives);
      setStreak(0);
      sfx.playWrong();
      setShowTip(`KURANG TEPAT! ${cur.tip}`);

      setTimeout(() => {
        if (nextLives <= 0) {
          setGameOver('LOSE');
        } else if (qIdx + 1 < BOSS_POOL.length) {
          setQIdx(qIdx + 1);
          setSelected(null);
          setShowTip(null);
        } else {
          setGameOver('WIN');
          onComplete(score, 1, bestStreak);
        }
      }, 2100);
    }
  };

  const restart = () => {
    sfx.playClick();
    setQIdx(0);
    setLives(3);
    setTimeLeft(90);
    setScore(0);
    setStreak(0);
    setBestStreak(0);
    setSelected(null);
    setShowTip(null);
    setGameOver(null);
  };

  if (gameOver) {
    const won = gameOver === 'WIN';
    const stars = won ? (lives === 3 ? 3 : lives === 2 ? 2 : 1) : 0;
    return (
      <div className="max-w-xl mx-auto mt-10 p-8 rounded-3xl glass-panel border border-amber-500/40 text-center space-y-6">
        <div className={`inline-flex p-4 rounded-2xl border ${won ? 'bg-amber-500/20 border-amber-400 text-amber-300' : 'bg-rose-500/20 border-rose-400 text-rose-300'}`}>
          <Trophy className="w-10 h-10" />
        </div>
        <h2 className="text-3xl font-extrabold text-white">
          {won ? 'SIMULASI UJIAN BOSS RUSH LULUS!' : 'Perisai Habis — Coba Lagi!'}
        </h2>
        <p className="text-slate-300 text-sm">
          {won
            ? 'Kamu siap tempur menghadapi ujian Aljabar Boolean besok dengan percaya diri penuh!'
            : 'Jangan khawatir, review petunjuk tadi lalu sikat ulang Boss Rush sampai dapat 3 bintang!'}
        </p>
        {won && (
          <div className="flex justify-center gap-3 text-3xl">
            {[1, 2, 3].map((s) => (
              <span key={s} className={s <= stars ? 'text-amber-400 drop-shadow-[0_0_12px_rgba(251,191,36,0.8)]' : 'text-slate-700'}>
                ★
              </span>
            ))}
          </div>
        )}
        <div className="grid grid-cols-3 gap-3 p-4 rounded-2xl bg-slate-950/70 border border-slate-800">
          <div>
            <div className="text-xs text-slate-400">Skor Akhir</div>
            <div className="text-xl font-bold text-amber-300">{score}</div>
          </div>
          <div>
            <div className="text-xs text-slate-400">Combo Tertinggi</div>
            <div className="text-xl font-bold text-cyan-300">{bestStreak}x</div>
          </div>
          <div>
            <div className="text-xs text-slate-400">Sisa Waktu</div>
            <div className="text-xl font-bold text-emerald-300">{timeLeft}s</div>
          </div>
        </div>
        <div className="flex gap-3">
          <button
            onClick={restart}
            className="flex-1 py-3.5 rounded-xl font-bold bg-slate-800 hover:bg-slate-700 text-white transition cursor-pointer"
          >
            Main Ulang
          </button>
          <button
            onClick={onBack}
            className="flex-1 py-3.5 rounded-xl font-bold bg-gradient-to-r from-amber-500 to-rose-500 hover:from-amber-400 hover:to-rose-400 text-slate-950 transition cursor-pointer"
          >
            Ke Nexus Hub
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="max-w-3xl mx-auto space-y-6">
      {/* HUD */}
      <div className="flex flex-wrap items-center justify-between gap-4 p-4 rounded-2xl glass-panel border border-amber-500/30">
        <button
          onClick={() => {
            sfx.playClick();
            onBack();
          }}
          className="flex items-center gap-2 text-sm text-slate-300 hover:text-white px-3 py-1.5 rounded-lg bg-slate-800/70 transition cursor-pointer"
        >
          <ArrowLeft className="w-4 h-4" /> Keluar
        </button>

        <div className="flex items-center gap-4">
          <div className="flex items-center gap-1 text-rose-400">
            {[1, 2, 3].map((h) => (
              <Heart key={h} className={`w-5 h-5 ${h <= lives ? 'fill-rose-500 text-rose-400' : 'text-slate-700'}`} />
            ))}
          </div>
          <div className={`flex items-center gap-1.5 font-mono font-bold text-sm px-3 py-1 rounded-lg border ${timeLeft <= 20 ? 'bg-rose-500/20 border-rose-400 text-rose-200 animate-pulse' : 'bg-slate-900 border-slate-700 text-amber-300'}`}>
            <Clock className="w-4 h-4" /> {timeLeft}s
          </div>
          <div className="flex items-center gap-1 text-cyan-300 font-bold text-sm">
            <Zap className="w-4 h-4" /> {streak}x
          </div>
          <div className="font-mono font-bold text-amber-300 text-sm">{score} XP</div>
        </div>
      </div>

      {/* Boss Question Card */}
      <div className="p-6 sm:p-8 rounded-3xl glass-panel border border-amber-500/35 space-y-6">
        <div className="flex items-center justify-between">
          <span className="inline-flex items-center gap-1.5 text-xs font-bold uppercase tracking-wider px-3 py-1 rounded-full bg-amber-500/20 text-amber-300 border border-amber-400/40">
            <Flame className="w-3.5 h-3.5" /> {cur.topic}
          </span>
          <span className="text-xs font-mono text-slate-400">
            Soal {qIdx + 1} / {BOSS_POOL.length}
          </span>
        </div>

        {/* Progress Bar */}
        <div className="w-full h-1.5 bg-slate-800 rounded-full overflow-hidden">
          <div
            className="h-full bg-gradient-to-r from-amber-400 via-rose-500 to-fuchsia-500 transition-all duration-300"
            style={{ width: `${((qIdx + 1) / BOSS_POOL.length) * 100}%` }}
          />
        </div>

        <h2 className="text-xl sm:text-2xl font-bold text-white leading-snug">{cur.q}</h2>

        <div className="grid sm:grid-cols-2 gap-3.5">
          {cur.options.map((opt, i) => {
            let style = 'bg-slate-900/85 border-slate-700/90 hover:border-amber-400/70 hover:bg-slate-800/80 text-slate-100';
            if (selected !== null) {
              if (i === cur.correctIdx) {
                style = 'bg-emerald-500/25 border-emerald-400 text-emerald-100 shadow-[0_0_20px_rgba(16,185,129,0.3)]';
              } else if (i === selected) {
                style = 'bg-rose-500/25 border-rose-400 text-rose-100';
              } else {
                style = 'bg-slate-950/60 border-slate-800 text-slate-500';
              }
            }

            return (
              <button
                key={i}
                disabled={selected !== null}
                onClick={() => handlePick(i)}
                className={`p-4 rounded-2xl border text-left font-mono-math text-base font-bold transition-all cursor-pointer ${style}`}
              >
                <span className="text-xs font-sans text-slate-400 mr-2">{String.fromCharCode(65 + i)}.</span>
                {opt}
              </button>
            );
          })}
        </div>

        {showTip && (
          <div
            className={`p-4 rounded-2xl text-sm font-medium border ${
              selected === cur.correctIdx
                ? 'bg-emerald-950/70 border-emerald-500/50 text-emerald-200'
                : 'bg-rose-950/70 border-rose-500/50 text-rose-200'
            }`}
          >
            {showTip}
          </div>
        )}
      </div>
    </div>
  );
};
