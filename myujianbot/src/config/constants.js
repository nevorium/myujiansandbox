/**
 * Silabus MyUjianBot — Jalur belajar C/C++ & Algoritma.
 *
 * Struktur dibuat bertingkat (level 1 → 4) supaya bot, panel admin, dan
 * materi statis memakai satu sumber kebenaran yang sama.
 *
 * level 1 : fondasi bahasa (syntax, tipe data, fungsi, scope)
 * level 2 : memori (pointer, array, alokasi dinamis) + algoritma dasar
 * level 3 : STL, generic programming, dan alat standar
 * level 4 : rekayasa modern (RAII, ownership, move), performa, UB
 */

const LEVELS = [
    {
        id: 1,
        slug: 'fondasi',
        name: 'Level 1 · Fondasi',
        tagline: 'Bisa menulis program C++ yang benar sebelum menulis yang pintar.',
        modules: ['DASAR'],
    },
    {
        id: 2,
        slug: 'memori',
        name: 'Level 2 · Memori & Algoritma',
        tagline: 'Pointer, array, dan cara komputer benar-benar mengurutkan data.',
        modules: ['MEMORI', 'ALGO'],
    },
    {
        id: 3,
        slug: 'stl',
        name: 'Level 3 · STL & Generic',
        tagline: 'Berhenti menulis ulang roda: container, iterator, algorithm, template.',
        modules: ['STL'],
    },
    {
        id: 4,
        slug: 'modern',
        name: 'Level 4 · Modern C++',
        tagline: 'RAII, ownership, move semantics, concurrency, dan UB.',
        modules: ['MODERN'],
    },
];

const SYLLABUS = {
    // ======================= LEVEL 1 =======================
    DASAR: {
        name: 'Fundamental C++',
        group: 'Level 1 · Fondasi',
        level: 1,
        soal: 20,
        waktuMenit: 25,
        focus: 'Syntax, tipe data, ekspresi, kontrol alur, fungsi, scope, dan cara compile yang benar.',
        subTopics: [
            'Tipe Data & Overflow', 'Integer Division & Casting', 'const & Reference',
            'Pass-by-Value vs Pass-by-Reference', 'Fungsi & Overloading', 'Default Argument',
            'Scope & Lifetime', 'Kontrol Alur & Loop', 'Preprocessor & Header',
            'Input/Output & Formatting', 'Operator Precedence Dasar', 'Compile & Debug',
        ],
    },

    // ======================= LEVEL 2 =======================
    MEMORI: {
        name: 'Pointer, Array & Memori',
        group: 'Level 2 · Memori',
        level: 2,
        soal: 25,
        waktuMenit: 40,
        focus: 'Model memori, pointer arithmetic, array decay, alamat vs nilai, alokasi dinamis, dan undefined behavior.',
        subTopics: [
            'Pointer Basic (ptr, *ptr, &ptr)', 'Pointer Precedence (*p++, (*p)++, *++p, ++*p)',
            'Array Decay & sizeof', 'char* vs int* Printing', 'Past-the-End Pointer',
            'Ekuivalensi arr[i] & i[arr]', 'Pointer & Function Parameter',
            'Dynamic Memory (new/delete)', 'Dangling, Wild & Null Pointer',
            '2D Array & Row-Major', 'Reference vs Pointer', 'Stack vs Heap',
        ],
    },
    ALGO: {
        name: 'Algoritma & Sorting',
        group: 'Level 2 · Algoritma',
        level: 2,
        soal: 20,
        waktuMenit: 35,
        focus: 'Kompleksitas waktu, sorting sederhana vs divide-and-conquer, stabilitas, dan pemilihan algoritma.',
        subTopics: [
            'Kompleksitas Big-O', 'Bubble Sort', 'Selection Sort', 'Insertion Sort',
            'Merge Sort', 'Quick Sort', 'Partisi Lomuto & Hoare',
            'Stability & In-Place', 'Binary Search', 'Rekursi & Divide and Conquer',
            'std::sort & Comparator', 'Pivot & Kasus Terburuk',
        ],
    },

    // ======================= LEVEL 3 =======================
    STL: {
        name: 'STL & Generic Programming',
        group: 'Level 3 · STL',
        level: 3,
        soal: 20,
        waktuMenit: 30,
        focus: 'Container, iterator, algorithm, lambda, dan template supaya kode lebih pendek serta lebih sulit salah.',
        subTopics: [
            'vector & Capacity', 'map / set / unordered_map', 'Iterator & Invalidasi',
            'std::algorithm', 'Lambda & Functor', 'Template Dasar',
            'string & string_view', 'pair / tuple / optional', 'Range-based For',
            'Container Adaptor (stack/queue/priority_queue)',
        ],
    },

    // ======================= LEVEL 4 =======================
    MODERN: {
        name: 'Modern C++ & Rekayasa',
        group: 'Level 4 · Modern C++',
        level: 4,
        soal: 15,
        waktuMenit: 25,
        focus: 'Ownership, RAII, move semantics, concurrency, dan kebiasaan yang membedakan kode "jalan" dengan kode produksi.',
        subTopics: [
            'RAII', 'unique_ptr & shared_ptr', 'Move Semantics',
            'Rule of Zero / Three / Five', 'Copy Elision & RVO',
            'Concurrency Dasar', 'Exception Safety', 'C++17 / C++20 Features',
            'Undefined Behavior & Sanitizer', 'Performance & Cache Locality',
        ],
    },
};

// Estimasi waktu per soal (detik) — dipakai untuk sesi kuis berwaktu.
const TIME_PER_QUESTION = {
    DASAR: 75,
    MEMORI: 90,
    ALGO: 100,
    STL: 90,
    MODERN: 120,
};

// Warna aksen per modul (dipakai embed Discord & UI web).
const MODULE_COLORS = {
    DASAR: '#22D3EE',   // cyan
    MEMORI: '#F59E0B',  // amber
    ALGO: '#8B5CF6',    // violet
    STL: '#10B981',     // emerald
    MODERN: '#EF4444',  // red
};

const MODULE_EMOJI = {
    DASAR: '🧱',
    MEMORI: '🧠',
    ALGO: '📊',
    STL: '🧰',
    MODERN: '🚀',
};

// Skor kuis: base + bonus kecepatan dengan decay per tingkat kesulitan.
const SCORING = {
    P_BASE: 10,
    P_BONUS_MAX: 15,
    LAMBDA: {
        1: 0.08,
        2: 0.06,
        3: 0.04,
        4: 0.025,
        5: 0.015,
    },
};

// Pilihan slash command Discord (dibangun dari silabus, jangan hardcode ulang).
const MODULE_CHOICES = Object.entries(SYLLABUS).map(([code, info]) => ({
    name: `${info.name} (${code})`,
    value: code,
}));

function getModuleByLevel(levelId) {
    return Object.entries(SYLLABUS)
        .filter(([, info]) => info.level === levelId)
        .map(([code]) => code);
}

module.exports = {
    LEVELS,
    SYLLABUS,
    TIME_PER_QUESTION,
    MODULE_COLORS,
    MODULE_EMOJI,
    MODULE_CHOICES,
    SCORING,
    getModuleByLevel,
};
