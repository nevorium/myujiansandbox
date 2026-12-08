import React, { useState } from 'react';
import { ArrowLeft, Grid, Zap, Plus, Trash2, CheckCircle2, ShieldAlert, Sparkles } from 'lucide-react';
import confetti from 'canvas-confetti';
import { sfx } from '../utils/sound';

// 4x4 K-Map for f(w, x, y, z)
// Row Gray codes (wx): 00, 01, 11, 10
// Col Gray codes (yz): 00, 01, 11, 10
const GRAY = ['00', '01', '11', '10'];

export type CellVal = 0 | 1 | 'X';

interface KMapGroup {
  id: string;
  cells: number[]; // sorted cell indices 0..15 (r*4 + c)
  term: string;
  colorClass: string;
}

const GROUP_COLORS = [
  'ring-2 ring-cyan-400 bg-cyan-500/20',
  'ring-2 ring-fuchsia-400 bg-fuchsia-500/20',
  'ring-2 ring-emerald-400 bg-emerald-500/20',
  'ring-2 ring-amber-400 bg-amber-500/20',
];

function isValidWrappedSpan(indices: number[]): boolean {
  // Valid subsets of {0,1,2,3} on a 4-cell Gray torus:
  // size 1: any single
  // size 2: adjacent {0,1}, {1,2}, {2,3}, or wrapped {0,3}
  // size 4: {0,1,2,3}
  const uniq = Array.from(new Set(indices)).sort((a, b) => a - b);
  if (uniq.length === 1) return true;
  if (uniq.length === 4) return true;
  if (uniq.length === 2) {
    const [a, b] = uniq;
    return b - a === 1 || (a === 0 && b === 3);
  }
  return false;
}

function validateAndDeriveTerm(selectedCells: number[], grid: CellVal[]): { valid: boolean; reason?: string; term?: string } {
  const len = selectedCells.length;
  if (len === 0) {
    return { valid: false, reason: 'Pilih minimal 1 sel terlebih dahulu!' };
  }
  if (![1, 2, 4, 8, 16].includes(len)) {
    return {
      valid: false,
      reason: `Ukuran kelompok (${len} sel) TIDAK SAH! Ukuran kelompok K-Map wajib pangkat 2 (1, 2, 4, 8, atau 16).`,
    };
  }

  // Must not contain any 0
  if (selectedCells.some((idx) => grid[idx] === 0)) {
    return {
      valid: false,
      reason: "Kelompok tidak boleh mencakup sel bernilai '0'! Hanya boleh berisi '1' atau Don't Care 'X'.",
    };
  }

  // Must contain at least one '1' (otherwise pure X group is useless/redundant)
  if (!selectedCells.some((idx) => grid[idx] === 1)) {
    return {
      valid: false,
      reason: "Kelompok yang hanya berisi Don't Care (X) tanpa satupun angka '1' tidak diperlukan!",
    };
  }

  // Check rectangular wrap-around geometry:
  // Cells must equal cartesian product R x C where R and C are valid wrapped spans, and |R|*|C| === len
  const rows = Array.from(new Set(selectedCells.map((i) => Math.floor(i / 4))));
  const cols = Array.from(new Set(selectedCells.map((i) => i % 4)));

  if (rows.length * cols.length !== len || !isValidWrappedSpan(rows) || !isValidWrappedSpan(cols)) {
    return {
      valid: false,
      reason: 'Bentuk kelompok harus berupa persegi/persegi panjang yang bertetangga (termasuk penggulungan tepi/sudut), tidak boleh diagonal atau bentuk L!',
    };
  }

  // Derive simplified Boolean product term for (w, x, y, z)
  if (len === 16) return { valid: true, term: '1' };

  const bitTuples = selectedCells.map((idx) => {
    const r = Math.floor(idx / 4);
    const c = idx % 4;
    return GRAY[r] + GRAY[c]; // 4 chars: w, x, y, z
  });

  const varNames = ['w', 'x', 'y', 'z'];
  let term = '';
  for (let b = 0; b < 4; b++) {
    const allZero = bitTuples.every((t) => t[b] === '0');
    const allOne = bitTuples.every((t) => t[b] === '1');
    if (allOne) term += varNames[b];
    else if (allZero) term += varNames[b] + "'";
  }

  return { valid: true, term };
}

function countLiterals(groups: KMapGroup[]): number {
  return groups.reduce((acc, g) => {
    if (g.term === '1') return acc;
    // count letters w,x,y,z
    const letters = g.term.replace(/'/g, '').length;
    return acc + letters;
  }, 0);
}

interface KMapPuzzle {
  id: string;
  title: string;
  subtitle: string;
  grid: CellVal[]; // 16 cells in visual row-major order (r=0..3, c=0..3 where r,c are Gray order positions)
  optimalGroupCount: number;
  optimalLiteralCount: number;
  optimalExampleExpr: string;
  lesson: string;
}

const PUZZLES: KMapPuzzle[] = [
  {
    id: 'km-1',
    title: 'Level 1: Oktet & Penggulungan Tepi Kiri-Kanan',
    subtitle: 'Ingat Aturan Penggulungan (Rolling): kolom paling kiri (00) bertetangga langsung dengan kolom paling kanan (10)!',
    // Col 0 (yz=00) and Col 3 (yz=10) all 1s -> 8 cells wrap horizontally -> z'!
    grid: [
      1, 0, 0, 1,
      1, 0, 0, 1,
      1, 0, 0, 1,
      1, 0, 0, 1,
    ],
    optimalGroupCount: 1,
    optimalLiteralCount: 1,
    optimalExampleExpr: "z'",
    lesson: "Luar biasa! Kolom kiri (00) dan kolom kanan (10) digulung menjadi 1 kelompok OKTET (8 sel), menyisakan 1 literal saja: z'!",
  },
  {
    id: 'km-2',
    title: 'Level 2: Empat Sudut (Corner Wrap-Around)',
    subtitle: 'Soal favorit dosen! Keempat sudut Peta Karnaugh saling bertetangga membentuk satu Kuad (4 sel)!',
    // 4 corners: (0,0)=0, (0,3)=3, (3,0)=12, (3,3)=15 -> x'z'
    grid: [
      1, 0, 0, 1,
      0, 0, 0, 0,
      0, 0, 0, 0,
      1, 0, 0, 1,
    ],
    optimalGroupCount: 1,
    optimalLiteralCount: 2,
    optimalExampleExpr: "x'z'",
    lesson: "Mantap! Keempat sudut (0000, 0010, 1000, 1010) menyatu menjadi 1 Kuad dengan hasil super ringkas: x'z'!",
  },
  {
    id: 'km-3',
    title: 'Level 3: Jebakan Kelompok Redundant (Berlebihan)',
    subtitle: 'Lingkari semua angka 1 dengan kelompok Kuad terbesar TANPA membuat kelompok ketiga yang berlebihan (redundant)!',
    // Group A: row 1 (wx=01) cols 0,1 (00,01) + row 2 (wx=11) cols 0,1 -> indices 4,5,8,9 (4 cells: xy')
    // Group B: row 2 (wx=11) cols 1,2 (01,11) + row 3 (wx=10) cols 1,2 -> indices 9,10,13,14 (4 cells: wz)
    // Notice overlap at 9, and someone might be tempted to add middle group or extra pair!
    grid: [
      0, 0, 0, 0,
      1, 1, 0, 0,
      1, 1, 1, 0,
      0, 1, 1, 0,
    ],
    optimalGroupCount: 2,
    optimalLiteralCount: 4,
    optimalExampleExpr: "xy' + wz",
    lesson: "Tepat sasaran! Cukup 2 Kuad yang saling beririsan (xy' + wz). Jangan pernah menambah kelompok baru jika semua angka 1 di dalamnya sudah tercakup!",
  },
  {
    id: 'km-4',
    title: "Level 4: Strategi Cerdas Don't Care (X)",
    subtitle: "Gunakan 'X' HANYA jika memperbesar kelompok angka 1! Biarkan 'X' lainnya yang tidak membantu sebagai 0.",
    // Ones at indices 1, 5 (col 1, rows 0,1) and X at indices 2, 6 (col 2, rows 0,1) -> forms Quad {1,2,5,6} = w'z!
    // Distractor X at index 15 (bottom right corner) -> DO NOT group it!
    grid: [
      0, 1, 'X', 0,
      0, 1, 'X', 0,
      0, 0, 0, 0,
      0, 0, 0, 'X',
    ],
    optimalGroupCount: 1,
    optimalLiteralCount: 2,
    optimalExampleExpr: "w'z",
    lesson: "Jenius! Dua sel 'X' di atas diambil untuk memperbesar pasangan menjadi Kuad (w'z), sedangkan 'X' di pojok kanan bawah diabaikan karena tidak membantu!",
  },
  {
    id: 'km-5',
    title: 'Level 5: Grandmaster K-Map (Rolling Atas-Bawah + Don\'t Care)',
    subtitle: 'Gabungkan teknik penggulungan baris atas-bawah dan pemanfaatan X untuk hasil paling minimum!',
    // Top-bottom wrap Quad: (0,1)=1, (0,2)=2, (3,1)=13, (3,2)=14 -> x'z (with 2 as 'X')
    // Plus Center Quad: (1,1)=5, (1,2)=6, (2,1)=9, (2,2)=10 -> wait if all 8 in cols 1,2 are 1/X that would be an Octet!
    // Let's make:
    // Top-bottom wrap Quad on cols 0,1: indices 0, 1, 12, 13 -> x'y' (with index 12 = 'X')
    // Right vertical Quad on col 2 (yz=11): indices 2, 6, 10, 14 -> yz (with index 6 = 'X')
    // Extra distractor X at index 7
    grid: [
      1, 1, 1, 0,
      0, 0, 'X', 'X',
      0, 0, 1, 0,
      'X', 1, 1, 0,
    ],
    optimalGroupCount: 2,
    optimalLiteralCount: 4,
    optimalExampleExpr: "x'y' + yz",
    lesson: "Master K-Map sejati! Kuad gulung atas-bawah menghasilkan x'y' dan Kuad vertikal menghasilkan yz -> total minimum f = x'y' + yz!",
  },
];

interface Props {
  onBack: () => void;
  onComplete: (score: number, stars: number, bestStreak: number) => void;
}

export const KMapMatrixGame: React.FC<Props> = ({ onBack, onComplete }) => {
  const [pIdx, setPIdx] = useState(0);
  const [selectedCells, setSelectedCells] = useState<number[]>([]);
  const [groups, setGroups] = useState<KMapGroup[]>([]);
  const [score, setScore] = useState(0);
  const [streak, setStreak] = useState(0);
  const [bestStreak, setBestStreak] = useState(0);
  const [mistakes, setMistakes] = useState(0);
  const [feedback, setFeedback] = useState<{ ok: boolean; msg: string } | null>(null);
  const [shake, setShake] = useState(false);
  const [finished, setFinished] = useState(false);

  const puzzle = PUZZLES[pIdx];

  const toggleCell = (cellIdx: number) => {
    if (feedback?.ok) return;
    sfx.playClick();
    setSelectedCells((prev) =>
      prev.includes(cellIdx) ? prev.filter((c) => c !== cellIdx) : [...prev, cellIdx].sort((a, b) => a - b)
    );
    if (feedback && !feedback.ok) setFeedback(null);
  };

  const handleAddGroup = () => {
    if (feedback?.ok) return;
    const check = validateAndDeriveTerm(selectedCells, puzzle.grid);
    if (!check.valid || !check.term) {
      sfx.playWrong();
      setMistakes((m) => m + 1);
      setStreak(0);
      setShake(true);
      setTimeout(() => setShake(false), 400);
      setFeedback({ ok: false, msg: check.reason || 'Kelompok tidak valid.' });
      return;
    }

    // Check duplicate exact group
    const key = selectedCells.join(',');
    if (groups.some((g) => g.cells.join(',') === key)) {
      sfx.playWrong();
      setFeedback({ ok: false, msg: 'Kelompok yang sama persis sudah kamu tambahkan!' });
      return;
    }

    sfx.playToggle(true);
    const newGroup: KMapGroup = {
      id: `g-${Date.now()}`,
      cells: [...selectedCells],
      term: check.term,
      colorClass: GROUP_COLORS[groups.length % GROUP_COLORS.length],
    };
    setGroups([...groups, newGroup]);
    setSelectedCells([]);
    setFeedback(null);
  };

  const removeGroup = (id: string) => {
    if (feedback?.ok) return;
    sfx.playClick();
    setGroups(groups.filter((g) => g.id !== id));
    setFeedback(null);
  };

  const handleSubmitKMap = () => {
    // 1. Check all '1' cells in puzzle.grid are covered
    const oneIndices = puzzle.grid
      .map((v, i) => (v === 1 ? i : -1))
      .filter((i) => i !== -1);

    const coveredSet = new Set<number>();
    groups.forEach((g) => g.cells.forEach((c) => coveredSet.add(c)));

    const uncoveredOnes = oneIndices.filter((i) => !coveredSet.has(i));
    if (uncoveredOnes.length > 0) {
      sfx.playWrong();
      setMistakes((m) => m + 1);
      setStreak(0);
      setShake(true);
      setTimeout(() => setShake(false), 400);
      setFeedback({
        ok: false,
        msg: `Masih ada ${uncoveredOnes.length} sel bernilai '1' yang belum dilingkari! Pastikan semua angka '1' tercakup.`,
      });
      return;
    }

    // 2. Check redundant group: is there any group whose '1's are all covered by the OTHER groups?
    for (let i = 0; i < groups.length; i++) {
      const otherCovered = new Set<number>();
      groups.forEach((g, j) => {
        if (i !== j) g.cells.forEach((c) => otherCovered.add(c));
      });
      const onesInThisGroup = groups[i].cells.filter((c) => puzzle.grid[c] === 1);
      if (onesInThisGroup.every((c) => otherCovered.has(c))) {
        sfx.playWrong();
        setMistakes((m) => m + 1);
        setStreak(0);
        setShake(true);
        setTimeout(() => setShake(false), 400);
        setFeedback({
          ok: false,
          msg: `Kelompok "${groups[i].term}" bersifat REDUNDANT (berlebihan) karena semua angka '1' di dalamnya sudah tercakup oleh kelompok lain! Hapus kelompok berlebih tersebut.`,
        });
        return;
      }
    }

    // 3. Check optimality (group count & literal count)
    const totalLiterals = countLiterals(groups);
    if (groups.length > puzzle.optimalGroupCount || totalLiterals > puzzle.optimalLiteralCount) {
      sfx.playWrong();
      setMistakes((m) => m + 1);
      setStreak(0);
      setShake(true);
      setTimeout(() => setShake(false), 400);
      setFeedback({
        ok: false,
        msg: `Semua '1' sudah tercakup, TAPI belum paling minimum! Kamu bisa membuatnya lebih besar (cukup ${puzzle.optimalGroupCount} kelompok dengan total ${puzzle.optimalLiteralCount} literal). Cek penggulungan tepi/sudut atau Don't Care (X)!`,
      });
      return;
    }

    // Optimal!
    const nextStreak = streak + 1;
    setStreak(nextStreak);
    setBestStreak((b) => Math.max(b, nextStreak));
    setScore((s) => s + 220 + nextStreak * 35);
    sfx.playCorrect(nextStreak);
    setFeedback({ ok: true, msg: puzzle.lesson });
  };

  const nextPuzzle = () => {
    sfx.playClick();
    if (pIdx + 1 < PUZZLES.length) {
      setPIdx(pIdx + 1);
      setSelectedCells([]);
      setGroups([]);
      setFeedback(null);
    } else {
      const stars = mistakes === 0 ? 3 : mistakes <= 2 ? 2 : 1;
      sfx.playVictory();
      confetti({ particleCount: 110, spread: 80, origin: { y: 0.6 } });
      setFinished(true);
      onComplete(score, stars, bestStreak);
    }
  };

  if (finished) {
    const stars = mistakes === 0 ? 3 : mistakes <= 2 ? 2 : 1;
    return (
      <div className="max-w-xl mx-auto mt-10 p-8 rounded-3xl glass-panel border border-cyan-500/40 text-center space-y-6">
        <div className="inline-flex p-4 rounded-2xl bg-cyan-500/20 border border-cyan-400/40 text-cyan-300">
          <Sparkles className="w-10 h-10" />
        </div>
        <h2 className="text-3xl font-extrabold text-white">K-Map Neon Matrix Takluk!</h2>
        <p className="text-slate-300 text-sm">
          Gray Code, Rolling Tepi & 4 Sudut, Anti-Redundant, dan Strategi <b>Don't Care (X)</b> sudah di luar kepala!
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
            <div className="text-xl font-bold text-cyan-300">{score}</div>
          </div>
          <div>
            <div className="text-xs text-slate-400">Combo Terbaik</div>
            <div className="text-xl font-bold text-emerald-300">{bestStreak}x</div>
          </div>
          <div>
            <div className="text-xs text-slate-400">Kesalahan</div>
            <div className="text-xl font-bold text-rose-300">{mistakes}</div>
          </div>
        </div>
        <button
          onClick={onBack}
          className="w-full py-3.5 rounded-xl font-bold bg-gradient-to-r from-cyan-500 to-blue-600 hover:from-cyan-400 hover:to-blue-500 text-slate-950 transition cursor-pointer"
        >
          Kembali ke Nexus Hub
        </button>
      </div>
    );
  }

  const currentExpr = groups.length > 0 ? groups.map((g) => g.term).join(' + ') : '0';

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
          <span className="text-xs font-semibold uppercase tracking-wider text-cyan-300 px-2.5 py-1 rounded-full bg-cyan-500/15 border border-cyan-400/30">
            Bab 6 • K-Map Neon Matrix
          </span>
          <span className="text-sm text-slate-400 font-medium">
            Peta {pIdx + 1} / {PUZZLES.length}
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

      {/* Main K-Map Arena */}
      <div className={`p-6 sm:p-8 rounded-3xl glass-panel border border-cyan-500/30 space-y-6 ${shake ? 'animate-shake' : ''}`}>
        <div>
          <span className="inline-flex items-center gap-1.5 text-xs font-bold uppercase tracking-wider px-3 py-1 rounded-full bg-cyan-500/20 text-cyan-300 border border-cyan-400/40 mb-2">
            <Grid className="w-3.5 h-3.5" /> Minimisasi Peta Karnaugh 4 Peubah (w, x, y, z)
          </span>
          <h2 className="text-2xl font-extrabold text-white">{puzzle.title}</h2>
          <p className="text-slate-300 text-sm mt-1">{puzzle.subtitle}</p>
        </div>

        <div className="grid lg:grid-cols-12 gap-6 items-start">
          {/* Left: 4x4 Interactive K-Map Grid */}
          <div className="lg:col-span-7 p-5 rounded-2xl bg-slate-950/90 border border-slate-800">
            <div className="flex items-center justify-between text-xs text-slate-400 mb-3">
              <span>Urutan Gray Code: <code className="text-cyan-300 font-bold">00 • 01 • 11 • 10</code></span>
              <span>Klik sel lalu klik <b>"+ Kunci Kelompok"</b></span>
            </div>

            <div className="max-w-sm mx-auto">
              {/* Column Gray Headers */}
              <div className="grid grid-cols-5 gap-2 mb-2 text-center font-mono text-xs">
                <div className="text-slate-500 font-bold self-end pb-1">wx \ yz</div>
                {GRAY.map((g) => (
                  <div key={g} className="py-1 rounded bg-slate-900 text-cyan-300 font-bold border border-slate-800">
                    {g}
                  </div>
                ))}
              </div>

              {/* Rows */}
              {[0, 1, 2, 3].map((r) => (
                <div key={r} className="grid grid-cols-5 gap-2 mb-2 items-center">
                  <div className="py-3 rounded bg-slate-900 text-center font-mono text-xs text-cyan-300 font-bold border border-slate-800">
                    {GRAY[r]}
                  </div>
                  {[0, 1, 2, 3].map((c) => {
                    const cellIdx = r * 4 + c;
                    const val = puzzle.grid[cellIdx];
                    const isSelected = selectedCells.includes(cellIdx);
                    const matchingGroups = groups.filter((g) => g.cells.includes(cellIdx));

                    return (
                      <button
                        key={c}
                        onClick={() => toggleCell(cellIdx)}
                        className={`relative h-14 sm:h-16 rounded-xl font-mono text-xl font-extrabold border transition-all cursor-pointer flex items-center justify-center ${
                          isSelected
                            ? 'bg-cyan-400 text-slate-950 border-white scale-105 shadow-[0_0_20px_rgba(34,211,238,0.7)] z-10'
                            : matchingGroups.length > 0
                            ? `${matchingGroups[matchingGroups.length - 1].colorClass} text-white border-transparent`
                            : val === 1
                            ? 'bg-slate-900/90 border-slate-700 text-emerald-300 hover:border-cyan-400/60'
                            : val === 'X'
                            ? 'bg-slate-900/60 border-slate-800 text-amber-300 hover:border-amber-400/60'
                            : 'bg-slate-950 border-slate-900 text-slate-600 hover:border-slate-700'
                        }`}
                      >
                        {val}
                        {matchingGroups.length > 1 && !isSelected && (
                          <span className="absolute top-1 right-1.5 text-[10px] font-sans px-1 rounded bg-slate-950/80 text-cyan-200">
                            ×{matchingGroups.length}
                          </span>
                        )}
                      </button>
                    );
                  })}
                </div>
              ))}
            </div>

            {/* Selection Action Bar */}
            <div className="mt-4 flex flex-wrap items-center justify-between gap-2 pt-3 border-t border-slate-800/80">
              <span className="text-xs text-slate-400">
                Sel dipilih: <b className="text-cyan-300">{selectedCells.length} sel</b> (harus 1, 2, 4, 8, 16)
              </span>
              <div className="flex gap-2">
                {selectedCells.length > 0 && (
                  <button
                    onClick={() => setSelectedCells([])}
                    className="px-3 py-2 rounded-xl text-xs font-semibold bg-slate-800 hover:bg-slate-700 text-slate-300 transition cursor-pointer"
                  >
                    Batal Pilih
                  </button>
                )}
                <button
                  onClick={handleAddGroup}
                  disabled={Boolean(feedback?.ok)}
                  className="flex items-center gap-1.5 px-4 py-2 rounded-xl text-xs font-bold bg-cyan-500 hover:bg-cyan-400 text-slate-950 shadow-md shadow-cyan-950/50 transition disabled:opacity-40 cursor-pointer"
                >
                  <Plus className="w-4 h-4" /> Kunci Kelompok ({selectedCells.length})
                </button>
              </div>
            </div>
          </div>

          {/* Right: Active Groups & Expression Result */}
          <div className="lg:col-span-5 space-y-4">
            <div className="p-5 rounded-2xl bg-slate-950/90 border border-slate-800 space-y-4">
              <div>
                <div className="text-xs uppercase tracking-wider text-slate-400">Ekspresi SOP Minimum Saat Ini</div>
                <div className="text-2xl font-mono-math font-extrabold text-cyan-300 mt-1 break-words">
                  f = {currentExpr}
                </div>
              </div>

              <div className="space-y-2">
                <div className="text-xs font-semibold text-slate-400">
                  Daftar Kelompok Terkunci ({groups.length}):
                </div>
                {groups.length === 0 ? (
                  <div className="p-4 rounded-xl bg-slate-900/50 border border-dashed border-slate-800 text-xs text-slate-500 text-center">
                    Belum ada kelompok. Klik sel-sel bernilai 1 yang bertetangga di K-Map, lalu tekan <b>"+ Kunci Kelompok"</b>!
                  </div>
                ) : (
                  groups.map((g, idx) => (
                    <div
                      key={g.id}
                      className="flex items-center justify-between p-3 rounded-xl bg-slate-900 border border-slate-800"
                    >
                      <div>
                        <span className="text-xs text-slate-400 mr-2">Grup #{idx + 1} ({g.cells.length} sel):</span>
                        <code className="font-mono-math font-bold text-emerald-300 text-base">{g.term}</code>
                      </div>
                      <button
                        onClick={() => removeGroup(g.id)}
                        className="p-1.5 rounded-lg text-slate-400 hover:text-rose-400 hover:bg-slate-800 transition cursor-pointer"
                        title="Hapus kelompok"
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    </div>
                  ))
                )}
              </div>

              {!feedback?.ok && (
                <button
                  onClick={handleSubmitKMap}
                  className="w-full py-3.5 rounded-xl font-bold text-sm bg-gradient-to-r from-emerald-500 to-cyan-500 hover:from-emerald-400 hover:to-cyan-400 text-slate-950 shadow-lg shadow-cyan-950/50 transition cursor-pointer"
                >
                  Verifikasi Solusi K-Map Minimum
                </button>
              )}
            </div>

            {/* Golden Rules Quick Reminder */}
            <div className="p-4 rounded-2xl bg-slate-900/60 border border-slate-800 text-xs text-slate-400 space-y-1.5">
              <div className="font-bold text-slate-200">Checklist Anti Hilang Poin:</div>
              <div>• Lingkari kelompok pangkat 2 <b>sebesar mungkin</b> (8 → 4 → 2 → 1).</div>
              <div>• Cek <b>penggulungan</b> kiri-kanan, atas-bawah, dan 4 sudut!</div>
              <div>• Jangan buat kelompok yang semua angka <code>1</code>-nya sudah tercakup.</div>
            </div>
          </div>
        </div>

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
                onClick={nextPuzzle}
                className="shrink-0 px-5 py-2.5 rounded-xl font-bold text-sm bg-emerald-400 hover:bg-emerald-300 text-slate-950 transition cursor-pointer"
              >
                {pIdx + 1 < PUZZLES.length ? 'Peta Berikutnya →' : 'Selesai ★'}
              </button>
            )}
          </div>
        )}
      </div>
    </div>
  );
};
