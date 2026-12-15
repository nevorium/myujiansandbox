#!/usr/bin/env node
/**
 * Membangun data/seed_questions.json dari bank soal di public/data-quiz.js
 * dan modul ujian di public/data.js.
 *
 * Satu sumber kebenaran: app web dan database bot memakai soal yang sama.
 * Jalankan: node scripts/build-seed.js
 */
const fs = require('fs');
const path = require('path');
const vm = require('vm');

const ROOT = path.resolve(__dirname, '..');
const PUBLIC = path.join(ROOT, 'public');

const sandbox = { window: {} };
vm.createContext(sandbox);
for (const file of ['data.js', 'data-dasar.js', 'data-memori.js', 'data-algo.js', 'data-stl.js', 'data-modern.js', 'data-quiz.js']) {
    vm.runInContext(fs.readFileSync(path.join(PUBLIC, file), 'utf8'), sandbox, { filename: file });
}

const { QUIZ, EXAM } = sandbox.window;

const SUB_TOPIC = {
    'q-div': 'Integer Division & Casting',
    'q-ref': 'Pass-by-Value vs Pass-by-Reference',
    'q-unsigned-loop': 'Kontrol Alur & Loop',
    'q-static': 'Scope & Lifetime',
    'q-ptr-param': 'Pointer & Function Parameter',
    'q-star-plus': 'Ekuivalensi arr[i] & i[arr]',
    'q-oob': 'Past-the-End Pointer',
    'q-sizeof-str': 'Array Decay & sizeof',
    'q-ptr-arith': 'Pointer Basic (ptr, *ptr, &ptr)',
    'q-delete': 'Dynamic Memory (new/delete)',
    'q-bubble-best': 'Bubble Sort',
    'q-merge-space': 'Merge Sort',
    'q-quick-worst': 'Quick Sort',
    'q-stable': 'Stability & In-Place',
    'q-log-loop': 'Kompleksitas Big-O',
    'q-map-size': 'map / set / unordered_map',
    'q-vector-cap': 'vector & Capacity',
    'q-remove-erase': 'std::algorithm',
    'q-unique-copy': 'unique_ptr & shared_ptr',
    'q-shared-cycle': 'unique_ptr & shared_ptr',
    exam1: 'Pointer Basic (ptr, *ptr, &ptr)',
    exam2: 'Pointer Precedence (*p++, (*p)++, *++p, ++*p)',
    exam3: 'Array Decay & sizeof',
    exam4: 'char* vs int* Printing',
    exam5: 'Ekuivalensi arr[i] & i[arr]',
};

const cognitive = (d) => (d <= 2 ? 'C3_Aplikasi' : d === 3 ? 'C4_Analisis' : 'C5_Evaluasi');

const fromQuiz = QUIZ.map((q) => ({
    module: q.module,
    sub_topic: SUB_TOPIC[q.id] || 'Umum',
    difficulty: q.difficulty,
    cognitive_level: cognitive(q.difficulty),
    content: {
        code: q.code || '',
        question_text: q.q,
        options: q.options,
        correct_answer: q.answer,
        rationalization: (q.explain || []).join('\n'),
        trap: q.trap || '',
    },
}));

const fromExam = EXAM.questions.map((q) => ({
    module: 'MEMORI',
    sub_topic: SUB_TOPIC[q.id] || 'Pointer',
    difficulty: 4,
    cognitive_level: 'C5_Evaluasi',
    content: {
        code: q.code,
        question_text: q.q,
        options: q.options,
        correct_answer: q.answer,
        rationalization: q.steps.join('\n'),
        trap: q.trap || '',
    },
}));

const all = [...fromExam, ...fromQuiz];
const outPath = path.join(ROOT, 'data', 'seed_questions.json');
fs.writeFileSync(outPath, JSON.stringify(all, null, 2) + '\n');

console.log(`✓ ${all.length} soal ditulis ke ${path.relative(ROOT, outPath)}`);
