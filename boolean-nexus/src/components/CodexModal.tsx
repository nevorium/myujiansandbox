import React from 'react';
import { BookOpen, X, Sparkles, AlertTriangle, CheckCircle2 } from 'lucide-react';
import { sfx } from '../utils/sound';

interface CodexModalProps {
  isOpen: boolean;
  onClose: () => void;
}

export const CodexModal: React.FC<CodexModalProps> = ({ isOpen, onClose }) => {
  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/80 backdrop-blur-md animate-fadeIn">
      <div className="relative w-full max-w-4xl max-h-[88vh] overflow-y-auto rounded-2xl glass-panel border border-cyan-500/30 shadow-2xl shadow-cyan-950/50">
        {/* Sticky Header */}
        <div className="sticky top-0 z-10 flex items-center justify-between px-6 py-4 bg-slate-900/95 backdrop-blur-md border-b border-slate-800">
          <div className="flex items-center gap-3">
            <div className="p-2 rounded-xl bg-cyan-500/15 border border-cyan-400/30 text-cyan-300">
              <BookOpen className="w-5 h-5" />
            </div>
            <div>
              <h2 className="text-lg font-bold text-white tracking-tight">
                Codex Ujian: Reviu Cepat Aljabar Boolean
              </h2>
              <p className="text-xs text-slate-400">
                Contekan resmi materi ujian — pelajari polanya, bantai minigamenya!
              </p>
            </div>
          </div>
          <button
            onClick={() => {
              sfx.playClick();
              onClose();
            }}
            className="p-2 rounded-lg text-slate-400 hover:text-white hover:bg-slate-800 transition"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        <div className="p-6 space-y-6 text-sm leading-relaxed text-slate-200">
          {/* Section 1 */}
          <section className="p-4 rounded-xl bg-slate-900/70 border border-slate-800">
            <h3 className="text-base font-bold text-cyan-300 mb-2 flex items-center gap-2">
              <span className="px-2 py-0.5 text-xs rounded bg-cyan-500/20 border border-cyan-400/30">01</span>
              Definisi & 5 Postulat Huntington
            </h3>
            <p className="text-slate-400 mb-3">
              Tupel <code className="text-cyan-200 font-semibold">(B, +, ·, ')</code> disebut Aljabar Boolean jika memenuhi 5 Postulat Huntington:
            </p>
            <div className="grid sm:grid-cols-2 gap-2.5">
              <div className="p-2.5 rounded-lg bg-slate-950/70 border border-slate-800/80">
                <span className="font-semibold text-white">1. Closure:</span>{' '}
                <code className="text-cyan-300">a + b ∈ B</code> dan <code className="text-cyan-300">a · b ∈ B</code>
              </div>
              <div className="p-2.5 rounded-lg bg-slate-950/70 border border-slate-800/80">
                <span className="font-semibold text-white">2. Identitas:</span>{' '}
                <code className="text-cyan-300">a + 0 = a</code> dan <code className="text-cyan-300">a · 1 = a</code>
              </div>
              <div className="p-2.5 rounded-lg bg-slate-950/70 border border-slate-800/80">
                <span className="font-semibold text-white">3. Komutatif:</span>{' '}
                <code className="text-cyan-300">a + b = b + a</code> dan <code className="text-cyan-300">a · b = b · a</code>
              </div>
              <div className="p-2.5 rounded-lg bg-slate-950/70 border border-slate-800/80">
                <span className="font-semibold text-white">5. Komplemen:</span>{' '}
                <code className="text-cyan-300">a + a' = 1</code> dan <code className="text-cyan-300">a · a' = 0</code>
              </div>
              <div className="sm:col-span-2 p-2.5 rounded-lg bg-amber-500/10 border border-amber-400/30">
                <span className="font-semibold text-amber-300">4. Distributif (Khas Boolean!):</span>{' '}
                <code className="text-amber-200">a · (b + c) = ab + ac</code> DAN{' '}
                <code className="text-amber-200 font-bold">a + (bc) = (a + b)(a + c)</code>
              </div>
            </div>
          </section>

          {/* Section 2 */}
          <section className="p-4 rounded-xl bg-slate-900/70 border border-slate-800">
            <h3 className="text-base font-bold text-violet-300 mb-2 flex items-center gap-2">
              <span className="px-2 py-0.5 text-xs rounded bg-violet-500/20 border border-violet-400/30">02</span>
              Prinsip Dualitas (S*) & Komplemen Fungsi (f')
            </h3>
            <div className="grid sm:grid-cols-2 gap-3">
              <div className="p-3 rounded-lg bg-slate-950/70 border border-violet-500/25">
                <div className="font-semibold text-violet-200 mb-1">Prinsip Dualitas (f*)</div>
                <p className="text-xs text-slate-300">
                  Tukar <code className="text-emerald-300">+</code> ⇄ <code className="text-emerald-300">·</code>, tukar{' '}
                  <code className="text-emerald-300">0</code> ⇄ <code className="text-emerald-300">1</code>.
                  <br />
                  <span className="text-rose-300 font-semibold">PENTING: Biarkan komplemen (') tetap apa adanya!</span>
                </p>
              </div>
              <div className="p-3 rounded-lg bg-slate-950/70 border border-fuchsia-500/25">
                <div className="font-semibold text-fuchsia-200 mb-1">Mencari Komplemen Fungsi (f')</div>
                <p className="text-xs text-slate-300">
                  • <b>De Morgan:</b> <code className="text-fuchsia-300">(a + b)' = a'b'</code> & <code className="text-fuchsia-300">(ab)' = a' + b'</code>
                  <br />
                  • <b>Cara Cepat (Dualitas):</b> Cari dual dari <code className="text-fuchsia-300">f</code>, lalu <b>komplemenkan setiap literalnya</b>!
                </p>
              </div>
            </div>
          </section>

          {/* Section 3 */}
          <section className="p-4 rounded-xl bg-slate-900/70 border border-slate-800">
            <h3 className="text-base font-bold text-emerald-300 mb-2 flex items-center gap-2">
              <span className="px-2 py-0.5 text-xs rounded bg-emerald-500/20 border border-emerald-400/30">03</span>
              Hukum Wajib Hafal Penyederhanaan Aljabar
            </h3>
            <div className="grid sm:grid-cols-2 md:grid-cols-3 gap-2.5 text-xs">
              <div className="p-2.5 rounded-lg bg-slate-950/70 border border-slate-800">
                <div className="text-slate-400">Idempoten</div>
                <code className="text-emerald-300 font-semibold">a + a = a  |  a · a = a</code>
              </div>
              <div className="p-2.5 rounded-lg bg-slate-950/70 border border-slate-800">
                <div className="text-slate-400">Dominansi</div>
                <code className="text-emerald-300 font-semibold">a · 0 = 0  |  a + 1 = 1</code>
              </div>
              <div className="p-2.5 rounded-lg bg-slate-950/70 border border-slate-800">
                <div className="text-slate-400">Penyerapan (Absorpsi)</div>
                <code className="text-emerald-300 font-semibold">a + ab = a  |  a(a + b) = a</code>
              </div>
              <div className="p-2.5 rounded-lg bg-emerald-500/10 border border-emerald-500/30 sm:col-span-2">
                <div className="text-emerald-200 font-semibold">Trik Populer (Sering Keluar!)</div>
                <code className="text-white font-bold">a + a'b = a + b</code> &nbsp;dan dualnya&nbsp;{' '}
                <code className="text-white font-bold">a(a' + b) = ab</code>
              </div>
              <div className="p-2.5 rounded-lg bg-cyan-500/10 border border-cyan-500/30">
                <div className="text-cyan-200 font-semibold">Teorema Konsensus</div>
                <code className="text-white font-bold">xy + x'z + yz = xy + x'z</code>
              </div>
            </div>
          </section>

          {/* Section 4 & 5 */}
          <div className="grid md:grid-cols-2 gap-4">
            <section className="p-4 rounded-xl bg-slate-900/70 border border-slate-800">
              <h3 className="text-base font-bold text-amber-300 mb-2 flex items-center gap-2">
                <span className="px-2 py-0.5 text-xs rounded bg-amber-500/20 border border-amber-400/30">04</span>
                Bentuk Kanonik (SOP & POS)
              </h3>
              <ul className="space-y-2 text-xs text-slate-300">
                <li>
                  <span className="text-amber-300 font-bold">SOP (Σ m_j):</span> Ambil baris bernilai <b>1</b>.
                  Minterm: <code className="text-emerald-300">1 → x</code>, <code className="text-rose-300">0 → x'</code> (Perkalian).
                </li>
                <li>
                  <span className="text-sky-300 font-bold">POS (∏ M_j):</span> Ambil baris bernilai <b>0</b>.
                  Maxterm: <code className="text-emerald-300">0 → x</code>, <code className="text-rose-300">1 → x'</code> (Penjumlahan — <i>kebalikan minterm!</i>).
                </li>
                <li>
                  <span className="text-white font-semibold">Konversi Cepat:</span>{' '}
                  <code>Σ(1,4,5,6,7) = ∏(0,2,3)</code> dan <code>m_j' = M_j</code>.
                </li>
              </ul>
            </section>

            <section className="p-4 rounded-xl bg-slate-900/70 border border-slate-800">
              <h3 className="text-base font-bold text-rose-300 mb-2 flex items-center gap-2">
                <span className="px-2 py-0.5 text-xs rounded bg-rose-500/20 border border-rose-400/30">05</span>
                Pensaklaran & Gerbang Logika
              </h3>
              <ul className="space-y-1.5 text-xs text-slate-300">
                <li>• <b>Saklar Seri</b> = AND (<code>xy</code>) &nbsp;|&nbsp; <b>Saklar Paralel</b> = OR (<code>x + y</code>)</li>
                <li>• <b>NAND:</b> <code className="text-rose-300">(xy)' = x' + y'</code></li>
                <li>• <b>NOR:</b> <code className="text-rose-300">(x + y)' = x'y'</code></li>
                <li>• <b>XOR:</b> <code className="text-cyan-300">x ⊕ y = x'y + xy'</code></li>
                <li>• <b>XNOR:</b> <code className="text-cyan-300">(x ⊕ y)' = x'y' + xy</code></li>
              </ul>
            </section>
          </div>

          {/* Section 6 */}
          <section className="p-4 rounded-xl bg-gradient-to-r from-cyan-950/50 to-indigo-950/50 border border-cyan-500/30">
            <h3 className="text-base font-bold text-cyan-300 mb-2 flex items-center gap-2">
              <Sparkles className="w-4 h-4 text-cyan-400" />
              06. Aturan Emas Peta Karnaugh (K-Map)
            </h3>
            <div className="grid sm:grid-cols-2 gap-2 text-xs text-slate-200">
              <div className="flex items-start gap-2">
                <CheckCircle2 className="w-4 h-4 text-emerald-400 shrink-0 mt-0.5" />
                <span><b>Gray Code:</b> Urutan wajib <code>00, 01, 11, 10</code> (hanya 1 bit berubah).</span>
              </div>
              <div className="flex items-start gap-2">
                <CheckCircle2 className="w-4 h-4 text-emerald-400 shrink-0 mt-0.5" />
                <span><b>Ukuran Kelompok:</b> Pangkat 2 (<code>1, 2, 4, 8, 16</code>) — cari sebesar mungkin!</span>
              </div>
              <div className="flex items-start gap-2">
                <CheckCircle2 className="w-4 h-4 text-emerald-400 shrink-0 mt-0.5" />
                <span><b>Rolling / Wrap-Around:</b> Tepi kiri-kanan, atas-bawah, dan 4 sudut saling bertetangga!</span>
              </div>
              <div className="flex items-start gap-2">
                <AlertTriangle className="w-4 h-4 text-amber-400 shrink-0 mt-0.5" />
                <span><b>Anti Redundant & Don't Care (X):</b> Jangan lingkari grup yang semua <code>1</code>-nya sudah tercakup. Ambil <code>X</code> hanya bila memperbesar grup!</span>
              </div>
            </div>
          </section>
        </div>
      </div>
    </div>
  );
};
