#!/usr/bin/env node
/**
 * Validasi cepat untuk konten belajar:
 * - setiap modul punya minimal satu topik
 * - setiap topik punya poin + kode atau tabel
 * - semua kunci jawaban benar-benar ada di opsi
 * - id topik unik (dipakai untuk progres & routing)
 *
 * Jalankan: npm run check
 */
const fs = require('fs');
const path = require('path');
const vm = require('vm');

const PUBLIC = path.join(__dirname, '..', 'public');
const files = [
    'data.js', 'data-dasar.js', 'data-memori.js', 'data-algo.js',
    'data-stl.js', 'data-modern.js', 'data-quiz.js',
];

const sandbox = { window: {} };
sandbox.globalThis = sandbox;
vm.createContext(sandbox);

for (const f of files) {
    const full = path.join(PUBLIC, f);
    vm.runInContext(fs.readFileSync(full, 'utf8'), sandbox, { filename: f });
}

const { MODULES, QUIZ, EXAM, LEVELS, GLOSSARY } = sandbox.window;
const errors = [];
const ids = new Set();

if (!LEVELS || LEVELS.length !== 4) errors.push('LEVELS harus berisi 4 level');

for (const [code, mod] of Object.entries(MODULES)) {
    if (!mod.topics || !mod.topics.length) errors.push(`${code}: tidak punya topik`);
    if (!LEVELS.some((l) => l.modules.includes(code))) errors.push(`${code}: tidak terdaftar di LEVELS`);
    for (const t of mod.topics) {
        if (ids.has(t.id)) errors.push(`${code}: id topik duplikat "${t.id}"`);
        ids.add(t.id);
        if (!t.points || !t.points.length) errors.push(`${code}/${t.id}: poin kosong`);
        if (!t.code && !t.table) errors.push(`${code}/${t.id}: tidak ada kode maupun tabel`);
    }
}

const checkMc = (q, label) => {
    if (!q.options || !q.options[q.answer]) errors.push(`${label}: kunci "${q.answer}" tidak ada di opsi`);
    if (Object.keys(q.options || {}).length < 2) errors.push(`${label}: opsi kurang dari 2`);
    if (!q.explain && !q.steps) errors.push(`${label}: tidak ada pembahasan`);
};

QUIZ.forEach((q, i) => checkMc(q, `QUIZ[${i}] ${q.id}`));
EXAM.questions.forEach((q, i) => checkMc(q, `EXAM[${i}] ${q.id}`));

if (!GLOSSARY || GLOSSARY.length < 5) errors.push('GLOSSARY terlalu sedikit');

const totalTopics = Object.values(MODULES).reduce((a, m) => a + m.topics.length, 0);
const totalQuestions = QUIZ.length + EXAM.questions.length;

if (errors.length) {
    console.error(`✗ ${errors.length} masalah ditemukan:\n- ${errors.join('\n- ')}`);
    process.exit(1);
}

console.log('✓ Konten valid');
console.log(`  modul   : ${Object.keys(MODULES).join(', ')}`);
console.log(`  topik   : ${totalTopics}`);
console.log(`  soal    : ${totalQuestions} (${QUIZ.length} kuis + ${EXAM.questions.length} ujian)`);
