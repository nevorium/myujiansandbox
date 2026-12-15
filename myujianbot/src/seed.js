require('dotenv').config();
const supabase = require('./database/supabase');
const fs = require('fs');
const path = require('path');
const logger = require('./utils/logger');

async function seed() {
    const filePath = path.join(__dirname, '..', 'data', 'seed_questions.json');
    const raw = fs.readFileSync(filePath, 'utf-8');
    const questions = JSON.parse(raw);

    logger.info(`Seeding ${questions.length} questions into Supabase...`);

    let success = 0;
    let failed = 0;

    for (const q of questions) {
        const { data, error } = await supabase
            .from('questions')
            .insert([{
                module: q.module,
                sub_topic: q.sub_topic,
                difficulty: q.difficulty,
                cognitive_level: q.cognitive_level,
                content: q.content,
                source_url: q.source_url || null,
                eyd_reference: q.eyd_reference || null,
                is_ai_generated: false
            }]);

        if (error) {
            logger.error(`Failed to seed: ${q.module}/${q.sub_topic} — ${error.message}`);
            failed++;
        } else {
            success++;
        }
    }

    logger.info(`Seeding complete! ✅ ${success} inserted, ❌ ${failed} failed.`);
    process.exit(0);
}

seed().catch(err => {
    logger.error('Seed script crashed:', err);
    process.exit(1);
});
