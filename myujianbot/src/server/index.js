const express = require('express');
const cors = require('cors');
const path = require('path');
const crypto = require('crypto');
const logger = require('../utils/logger');
const questionModel = require('../database/models/questionModel');
const { SYLLABUS, LEVELS, MODULE_COLORS, MODULE_EMOJI } = require('../config/constants');

const app = express();

app.use(cors());
app.use(express.json({ limit: '5mb' }));

// Learning app statis (public/index.html) + file materi
app.use(express.static(path.join(__dirname, '../../public')));
app.use('/materi', express.static(path.join(__dirname, '../../materi')));

// Info silabus untuk app / bot lain
app.get('/api/modules', (req, res) => {
    res.json({
        success: true,
        levels: LEVELS,
        modules: Object.entries(SYLLABUS).map(([code, info]) => ({
            code,
            name: info.name,
            level: info.level,
            group: info.group,
            focus: info.focus,
            subTopics: info.subTopics,
            emoji: MODULE_EMOJI[code],
            color: MODULE_COLORS[code],
        })),
    });
});

app.get('/api/health', (req, res) => {
    res.json({ success: true, service: 'myujianbot', time: new Date().toISOString() });
});

// Import soal JSON (hasil /gencp atau panel admin)
app.post('/api/import', async (req, res) => {
    try {
        const { moduleCode, subTopic, questions } = req.body;

        if (!moduleCode || !SYLLABUS[moduleCode]) {
            return res.status(400).json({ success: false, error: 'Module code tidak valid' });
        }
        if (!Array.isArray(questions) || questions.length === 0) {
            return res.status(400).json({ success: false, error: 'Payload questions kosong atau format salah' });
        }

        let inserted = 0;
        const errors = [];

        for (const q of questions) {
            try {
                if (!q.question_text || !q.options || !q.correct_answer || !q.rationalization) {
                    errors.push('Soal tidak lengkap (butuh pertanyaan/opsi/jawaban/pembahasan).');
                    continue;
                }
                if (!q.options[q.correct_answer]) {
                    errors.push('Kunci jawaban tidak ada di dalam opsi.');
                    continue;
                }
                if (Object.keys(q.options).length < 4) {
                    errors.push('Opsi jawaban kurang dari 4.');
                    continue;
                }

                const sourceHash = crypto
                    .createHash('sha256')
                    .update(`${q.code || ''}::${q.question_text}::${q.correct_answer}`)
                    .digest('hex')
                    .substring(0, 16);

                const content = {
                    code: q.code || '',
                    question_text: q.question_text,
                    options: q.options,
                    correct_answer: q.correct_answer,
                    rationalization: q.rationalization,
                    trap: q.trap || '',
                };

                await questionModel.insertQuestion({
                    module: moduleCode,
                    sub_topic: q.sub_topic || subTopic || SYLLABUS[moduleCode].subTopics[0],
                    difficulty: Math.min(5, Math.max(1, q.difficulty || 3)),
                    cognitive_level: q.cognitive_level || 'C4_Analisis',
                    content,
                    source_url: q.source_url || 'Web Import',
                    source_hash: sourceHash,
                    is_ai_generated: true,
                });

                inserted++;
            } catch (err) {
                errors.push(err.message);
            }
        }

        if (inserted === 0) {
            return res.status(400).json({ success: false, error: 'Gagal import satupun soal', details: errors });
        }

        res.json({ success: true, message: `Berhasil mengimpor ${inserted} soal.`, inserted });
    } catch (error) {
        logger.error(`[WebAPI] Import Error: ${error.message}`);
        res.status(500).json({ success: false, error: 'Internal Server Error' });
    }
});

function startServer(port = 3000) {
    app.listen(port, () => {
        logger.info(`MyUjianBot web running on http://localhost:${port}`);
    });
}

module.exports = { app, startServer };
