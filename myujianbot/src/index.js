const client = require('./bot/client');
const logger = require('./utils/logger');
require('dotenv').config();

// Ensure fundamental environmental variables exist
if (!process.env.DISCORD_TOKEN) {
    logger.error('CRITICAL: DISCORD_TOKEN is not mapped in environment variables.');
    process.exit(1);
}

// Global error handlers
process.on('unhandledRejection', error => {
	logger.error('Unhandled Rejection:', error);
});
process.on('uncaughtException', error => {
	logger.error('Uncaught Exception:', error);
});

// Login Bot
logger.info('Initializing Discord connection...');
client.login(process.env.DISCORD_TOKEN)
    .then(() => {
        // Start question pre-warmer cron job (generates AI questions every 6 hours)
        if (process.env.GEMINI_API_KEY) {
            const { startPrewarmer } = require('./jobs/questionPrewarmer');
            startPrewarmer();
            logger.info('Question pre-warmer cron job started.');
        } else {
            logger.warn('GEMINI_API_KEY missing. AI question pre-warmer disabled.');
        }

        // Start web app + JSON import API
        const { startServer } = require('./server/index');
        startServer(3000);
    })
    .catch(error => {
        logger.error(`Login failed: ${error.message}`);
        process.exit(1);
    });
