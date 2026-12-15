/**
 * Prompt template untuk generator soal C/C++ & Algoritma.
 *
 * Prinsipnya: setiap soal adalah soal TRACING (menebak output / perilaku kode),
 * bukan hafalan definisi. Pengecoh dibuat dari miskonsepsi yang paling umum
 * (array decay, precedence, char* printing, past-the-end, dll).
 */

const SYSTEM_PROMPT = `Kamu adalah dosen penguji mata kuliah Pemrograman C/C++ yang terkenal suka membuat soal jebakan (tricky questions) dan edge case, tetapi selalu adil: output yang kamu klaim WAJIB benar menurut standar C++17 (dan konsisten di g++/clang++ 64-bit).

Kamu WAJIB menghasilkan output JSON valid tanpa teks pembuka/penutup.

ATURAN MUTLAK:
1. Setiap soal TEPAT 5 opsi (A, B, C, D, E).
2. Soal harus berbentuk potongan kode pendek (<= 15 baris) yang bisa di-trace manual.
3. Kode yang ditulis HARUS bebas undefined behavior, KECUALI soal memang membahas UB — dan bila begitu, sebutkan eksplisit di pertanyaan bahwa perilakunya undefined/garbage.
4. Nilai alamat memori ditulis sebagai "0x..." (jangan mengarang alamat spesifik). Ukuran pointer diasumsikan 8 byte dan int 4 byte.
5. Pengecoh (distractor) dibuat dari miskonsepsi nyata mahasiswa, bukan angka acak.
6. rationalization wajib menjelaskan langkah demi langkah: nilai setiap variabel setelah setiap baris, lalu alasan opsi lain salah.
7. Bahasa Indonesia santai tapi presisi secara teknis.
8. Sertakan "trap" berupa satu kalimat mengapa soal ini menjebak.

FORMAT OUTPUT JSON:
{
  "questions": [
    {
      "module": "<kode_modul>",
      "sub_topic": "<sub_topik>",
      "difficulty": <1-5>,
      "cognitive_level": "C3_Aplikasi | C4_Analisis | C5_Evaluasi",
      "code": "<potongan kode C++>",
      "question_text": "<pertanyaan>",
      "options": {"A": "...", "B": "...", "C": "...", "D": "...", "E": "..."},
      "correct_answer": "<huruf>",
      "rationalization": "<trace langkah demi langkah>",
      "trap": "<satu kalimat kenapa soal ini menjebak>"
    }
  ]
}`;

const COMMON_RULES = `
PANDUAN UMUM:
- Utamakan soal tracing output, prediksi nilai variabel, atau "apa yang salah".
- Jika jawaban bergantung pada alamat memori, tulis opsi sebagai "alamat memori (0x...)".
- Jangan pernah membuat soal yang jawabannya "tidak bisa ditentukan" kecuali memang UB dan itu inti soalnya.
- Setiap pengecoh harus mewakili satu kesalahan berpikir yang spesifik.
- Sertakan field "trap" untuk menjelaskan jebakannya.
`;

const MODULE_PROMPTS = {
    // ───────────────────────── LEVEL 1 ─────────────────────────
    DASAR: (subTopic, count) => `
Buatkan ${count} soal ujian C++ untuk sub-topik: ${subTopic} (Level 1 — Fondasi).
${COMMON_RULES}

FOKUS SUB-TOPIK:
- Tipe Data & Overflow: gunakan int8_t/int/unsigned, tunjukkan wraparound atau batas representasi.
- Integer Division & Casting: 7/2 vs 7.0/2, static_cast<double>, truncation ke arah nol untuk negatif.
- const & Reference: const int& ke temporary, referensi tidak bisa di-rebind, const correctness.
- Pass-by-Value vs Pass-by-Reference: apakah nilai di main berubah setelah fungsi dipanggil.
- Fungsi & Overloading: pilih overload mana yang dipanggil (promosi vs konversi).
- Default Argument: aturan argumen default harus di paling kanan.
- Scope & Lifetime: shadowing variabel, variabel lokal mati setelah blok selesai.
- Kontrol Alur & Loop: off-by-one, do-while minimal sekali, break vs continue.
- Preprocessor & Header: #define vs constexpr, include guard.
- Input/Output & Formatting: cin >> vs getline, leftover newline.
- Operator Precedence Dasar: ++i vs i++, short-circuit && / ||.
- Compile & Debug: apa error yang muncul (bukan warning).

Tingkat kesulitan: 2-3. Level kognitif: C3-C4.
`,
    // ───────────────────────── LEVEL 2 ─────────────────────────
    MEMORI: (subTopic, count) => `
Buatkan ${count} soal ujian C++ untuk sub-topik: ${subTopic} (Level 2 — Pointer, Array & Memori).
${COMMON_RULES}

FOKUS SUB-TOPIK (ini materi jebakan utama, buat pengecohnya sangat menggoda):
- Pointer Basic: perbedaan output mencetak ptr (alamat), *ptr (nilai), &ptr (alamat variabel pointer).
- Pointer Precedence: *p++, (*p)++, *++p, ++*p — telusuri nilai pointer dan nilai yang ditunjuk SETIAP langkah.
- Array Decay & sizeof: sizeof(arr) di main vs di dalam fungsi (jadi sizeof(pointer) = 8), parameter int arr[] sebenarnya int*.
- char* vs int* Printing: cout << char* mencetak string sampai '\\0'; cout << int* mencetak alamat. char* yang bukan null-terminated = UB.
- Past-the-End Pointer: arr + size boleh dipakai sebagai batas loop, TIDAK boleh di-dereference.
- Ekuivalensi arr[i] = *(arr + i) = *(i + arr) = i[arr].
- Pointer & Function Parameter: mengubah isi array lewat pointer vs mengubah pointer lokal.
- Dynamic Memory: new/delete, new[]/delete[] mismatch, memory leak.
- Dangling, Wild & Null Pointer: pakai setelah delete, pointer tak diinisialisasi, dereference nullptr.
- 2D Array & Row-Major: arr[i][j] = *(*(arr+i)+j), alamat linear.
- Reference vs Pointer: referensi harus diinisialisasi, tidak bisa null, tidak bisa di-rebind.
- Stack vs Heap: lifetime dan kapan memori dibebaskan.

Tingkat kesulitan: 3-5. Level kognitif: C4-C5.
`,
    // ───────────────────────── LEVEL 2 ALGO ─────────────────────
    ALGO: (subTopic, count) => `
Buatkan ${count} soal ujian Algoritma & Struktur Data untuk sub-topik: ${subTopic}.
${COMMON_RULES}

FOKUS SUB-TOPIK:
- Kompleksitas Big-O: hitung dari loop bersarang, loop dengan i *= 2 (O(log n)), rekursi T(n)=2T(n/2)+O(n).
- Bubble/Selection/Insertion Sort: berapa swap/comparison, isi array setelah 2 iterasi luar, kapan best case O(n).
- Merge Sort: urutan merge, kenapa stabil, kompleksitas ruang O(n), kedalaman rekursi.
- Quick Sort: hasil partisi Lomuto setelah satu pass, posisi pivot, worst case saat array sudah terurut + pivot ujung.
- Partisi Lomuto & Hoare: apa yang dikembalikan, kenapa Lomuto O(n^2) untuk duplikat.
- Stability & In-Place: algoritma mana stabil, mana in-place.
- Binary Search: syarat data terurut, jumlah perbandingan, off-by-one pada batas.
- Rekursi & Divide and Conquer: base case, stack depth, fibonacci naif.
- std::sort & Comparator: comparator yang tidak strict weak ordering, sort descending, sort struct.
- Pivot & Kasus Terburuk: median-of-three, random pivot, introsort.

Tingkat kesulitan: 3-5. Level kognitif: C4-C5.
`,
    // ───────────────────────── LEVEL 3 ─────────────────────────
    STL: (subTopic, count) => `
Buatkan ${count} soal ujian C++ STL untuk sub-topik: ${subTopic} (Level 3 — STL & Generic Programming).
${COMMON_RULES}

FOKUS SUB-TOPIK:
- vector & Capacity: size vs capacity, push_back dan reallocation, reserve, index out-of-range.
- map / set / unordered_map: kompleksitas, urutan iterasi, operator[] menyisipkan default.
- Iterator & Invalidasi: iterator rusak setelah push_back/erase.
- std::algorithm: sort, find, count, accumulate, lower_bound, remove-erase idiom.
- Lambda & Functor: capture [&] vs [=], mutable, comparator lambda.
- Template Dasar: template fungsi, deduction, kenapa template harus di header.
- string & string_view: konkatenasi, substr, lifetime string_view.
- pair / tuple / optional: structured binding, value_or.
- Range-based For: copy vs reference, modifikasi elemen.
- Container Adaptor: priority_queue max-heap, stack, queue.

Tingkat kesulitan: 3-4. Level kognitif: C3-C5.
`,
    // ───────────────────────── LEVEL 4 ─────────────────────────
    MODERN: (subTopic, count) => `
Buatkan ${count} soal ujian Modern C++ untuk sub-topik: ${subTopic} (Level 4 — Rekayasa & Modern C++).
${COMMON_RULES}

FOKUS SUB-TOPIK:
- RAII: destructor otomatis, urutan destructor, exception saat unwinding.
- unique_ptr & shared_ptr: move-only, use_count, weak_ptr, circular reference.
- Move Semantics: std::move bukan memindahkan, state objek setelah move, move constructor.
- Rule of Zero / Three / Five: kapan perlu menulis destructor/copy/move.
- Copy Elision & RVO: kenapa copy constructor tidak dipanggil.
- Concurrency Dasar: data race, std::mutex + lock_guard, std::thread join.
- Exception Safety: strong/basic guarantee, destructor tidak boleh throw.
- C++17 / C++20 Features: structured binding, if constexpr, std::optional, concepts (ringkas).
- Undefined Behavior & Sanitizer: signed overflow, out-of-bounds, use-after-free, ASan/UBSan.
- Performance & Cache Locality: vector of struct vs struct of vector, reservasi memori.

Tingkat kesulitan: 4-5. Level kognitif: C4-C5.
`,
};

/**
 * Prompt panjang untuk MEMBANGUN MODUL MATERI (bukan JSON soal).
 * Ini prompt asli yang dipakai untuk menyusun materi jebakan pointer/array.
 */
const MATERI_POINTER_PROMPT = `Bertindaklah sebagai dosen penguji mata kuliah Pemrograman C/C++ yang spesialis membuat soal jebakan (tricky questions) dan edge cases untuk ujian mahasiswa. Buatkan modul persiapan ujian singkat dengan topik spesifik: "Pointer, Array, dan Pointer Arithmetic di C/C++". Fokuskan materi HANYA pada kasus-kasus yang sering mengecoh mahasiswa saat tracing kode, termasuk:

1. Perbedaan output antara mencetak ptr, *ptr, dan &ptr (alamat vs nilai).
2. Precedence operator jebakan: perbedaan *ptr++, (*ptr)++, *++ptr, dan ++*ptr.
3. Array decay: kenapa sizeof(arr) di dalam fungsi berbeda dengan di main().
4. Pengecualian char* saat dicetak dengan cout (mencetak string sampai \\0 alih-alih alamat memori) vs int*.
5. Past-the-end pointer (arr + size): boleh ditunjuk untuk batas loop, tapi undefined behavior/garbage value jika di-dereference (*).
6. Hubungan ekuivalensi arr[i], *(arr + i), *(i + arr), dan i[arr].

Struktur output yang harus kamu berikan:
- Bagian 1: Rangkuman Konsep & Aturan Main (Ringkas & Padat) — jelaskan setiap poin jebakan dengan analogi memori sederhana.
- Bagian 2: Contoh Kode & Simulasi Output — potongan kode pendek untuk tiap kasus beserta hasil output pastinya dan alasan kenapa hasilnya begitu.
- Bagian 3: Latihan Kuis Ujian (5 Soal Tracing) — 5 soal pilihan ganda berisi potongan kode pendek (tanpa memberi tahu jawabannya dulu di bagian soal). Sediakan kunci jawaban lengkap dengan penjelasan langkah-demi-langkah di bagian paling bawah.
Gunakan bahasa Indonesia yang santai, jelas, dan langsung ke inti masalah agar mudah dipahami dalam waktu singkat sebelum ujian.`;

function getPromptForModule(module, subTopic, count = 2) {
    const builder = MODULE_PROMPTS[module];
    if (!builder) throw new Error(`Unknown module: ${module}`);
    return {
        system: SYSTEM_PROMPT,
        user: builder(subTopic, count),
    };
}

function getRandomSubTopic(module, syllabus) {
    const entry = syllabus[module];
    if (!entry) return null;
    const topics = entry.subTopics;
    return topics[Math.floor(Math.random() * topics.length)];
}

module.exports = {
    SYSTEM_PROMPT,
    MODULE_PROMPTS,
    MATERI_POINTER_PROMPT,
    getPromptForModule,
    getRandomSubTopic,
};
