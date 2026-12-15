const cron = require('node-cron');
const { generateQuestions } = require('../services/ai/questionGenerator');
const questionModel = require('../database/models/questionModel');
const { SYLLABUS } = require('../config/constants');
const logger = require('../utils/logger');

const MINIMUM_POOL_SIZE = 15; // Minimum questions per module before triggering generation

/**
 * Check all modules and generate questions for any that fall below threshold.
 */
async function prewarmQuestions() {
    logger.info('[Prewarmer] Starting question pool check...');

    for (const [module, info] of Object.entries(SYLLABUS)) {
        try {
            const count = await questionModel.getQuestionCount(module);
            
            if (count < MINIMUM_POOL_SIZE) {
                const deficit = MINIMUM_POOL_SIZE - count;
                logger.info(`[Prewarmer] ${module} has ${count}/${MINIMUM_POOL_SIZE} questions. Generating more...`);

                // Generate for a random sub-topic each cycle
                const subTopic = info.subTopics[Math.floor(Math.random() * info.subTopics.length)];
                await generateQuestions(module, subTopic);

                // Delay between generation calls to avoid rate limits
                await new Promise(r => setTimeout(r, 15000));
            } else {
                logger.info(`[Prewarmer] ${module}: ${count} questions (OK)`);
            }
        } catch (error) {
            logger.error(`[Prewarmer] Error checking ${module}: ${error.message}`);
            // Wait before trying next module even on error
            await new Promise(r => setTimeout(r, 10000));
        }
    }

    logger.info('[Prewarmer] Pool check complete.');
}

/**
 * Start the pre-warming cron job.
 * Default: Every 6 hours.
 */
function startPrewarmer() {
    logger.info('[Prewarmer] Scheduling question generation (every 6 hours)...');

    // Defer initial run by 10 seconds to let bot fully initialize
    setTimeout(() => {
        prewarmQuestions().catch(err => logger.error('[Prewarmer] Initial run failed:', err));
    }, 10000);

    // Then schedule every 6 hours
    cron.schedule('0 */6 * * *', () => {
        prewarmQuestions().catch(err => logger.error('[Prewarmer] Scheduled run failed:', err));
    });
}

module.exports = { startPrewarmer, prewarmQuestions };
