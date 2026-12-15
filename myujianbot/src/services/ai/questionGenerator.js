const { generateContent } = require('./gemini');
const { getPromptForModule, getRandomSubTopic } = require('./promptTemplates');
const questionModel = require('../../database/models/questionModel');
const { SYLLABUS } = require('../../config/constants');
const crypto = require('crypto');
const logger = require('../../utils/logger');

/**
 * Pipeline generasi soal C/C++:
 * 1. Tentukan sub-topik (acak jika tidak diberikan)
 * 2. Bangun prompt sesuai modul (DASAR/MEMORI/ALGO/STL/MODERN)
 * 3. Minta JSON ke Gemini
 * 4. Validasi tiap soal (5 opsi, kunci ada, ada pembahasan)
 * 5. Simpan ke database
 *
 * Catatan: tidak ada scraping artikel. Soal C++ bersifat mandiri,
 * jadi seluruh proses hanya butuh satu panggilan LLM.
 *
 * @param {string} module - kode modul
 * @param {string|null} subTopic - sub-topik spesifik atau null
 * @returns {Promise<number>} jumlah soal yang berhasil disimpan
 */
async function generateQuestions(module, subTopic = null) {
    const syllabusEntry = SYLLABUS[module];
    if (!syllabusEntry) throw new Error(`Invalid module: ${module}`);

    if (!subTopic) subTopic = getRandomSubTopic(module, SYLLABUS);

    logger.info(`[QuestionGen] Generating C++ questions for ${module}/${subTopic}...`);

    const { system, user } = getPromptForModule(module, subTopic, 2);
    const response = await generateContent(system, user, { temperature: 0.6 });

    const questions = Array.isArray(response?.questions) ? response.questions : [];
    if (questions.length === 0) {
        throw new Error('LLM tidak mengembalikan array "questions".');
    }

    let inserted = 0;

    for (const q of questions) {
        try {
            if (!q.question_text || !q.options || !q.correct_answer || !q.rationalization) {
                logger.warn('[QuestionGen] Soal dilewati: field wajib tidak lengkap.');
                continue;
            }

            const optionKeys = Object.keys(q.options);
            if (optionKeys.length !== 5) {
                logger.warn(`[QuestionGen] Soal dilewati: ${optionKeys.length} opsi (harus 5).`);
                continue;
            }
            if (!q.options[q.correct_answer]) {
                logger.warn('[QuestionGen] Soal dilewati: kunci tidak ada di opsi.');
                continue;
            }

            const content = {
                code: q.code || '',
                question_text: q.question_text,
                options: q.options,
                correct_answer: q.correct_answer,
                rationalization: q.rationalization,
                trap: q.trap || '',
            };

            const sourceHash = crypto
                .createHash('sha256')
                .update(`${content.code}::${content.question_text}::${content.correct_answer}`)
                .digest('hex')
                .substring(0, 16);

            await questionModel.insertQuestion({
                module,
                sub_topic: q.sub_topic || subTopic,
                difficulty: Math.min(5, Math.max(1, q.difficulty || 3)),
                cognitive_level: q.cognitive_level || 'C4_Analisis',
                content,
                source_url: 'AI Generated',
                source_hash: sourceHash,
                is_ai_generated: true,
            });

            inserted++;
        } catch (err) {
            logger.error(`[QuestionGen] Gagal menyimpan soal: ${err.message}`);
        }
    }

    logger.info(`[QuestionGen] ${inserted}/${questions.length} soal tersimpan untuk ${module}/${subTopic}.`);
    return inserted;
}

module.exports = { generateQuestions };
