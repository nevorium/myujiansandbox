const { GoogleGenerativeAI } = require('@google/generative-ai');
const { GEMINI_API_KEY } = require('../../config');
const logger = require('../../utils/logger');

if (!GEMINI_API_KEY) {
    logger.warn('GEMINI_API_KEY is not set. AI question generation will not work.');
}

const genAI = GEMINI_API_KEY ? new GoogleGenerativeAI(GEMINI_API_KEY) : null;

async function generateContent(systemPrompt, userPrompt, options = {}) {
    if (!genAI) throw new Error('Gemini API key is not configured.');

    const maxRetries = options.maxRetries || 3;

    for (let attempt = 1; attempt <= maxRetries; attempt++) {
        try {
            const model = genAI.getGenerativeModel({ 
                model: options.model || 'gemini-2.5-flash',
                systemInstruction: systemPrompt,
                generationConfig: {
                    temperature: options.temperature || 0.7,
                    topP: options.topP || 0.9,
                    maxOutputTokens: options.maxTokens || 8192,
                    responseMimeType: 'application/json',
                }
            });

            const result = await model.generateContent(userPrompt);
            const response = result.response;
            const text = response.text();

            try {
                return JSON.parse(text);
            } catch (e) {
                logger.error(`Gemini returned non-JSON response: ${text.substring(0, 200)}`);
                throw new Error('Gemini response is not valid JSON.');
            }
        } catch (error) {
            // Check if it's a rate limit error (429)
            if (error.message && error.message.includes('429') && attempt < maxRetries) {
                const waitSec = Math.pow(2, attempt) * 5; // 10s, 20s, 40s
                logger.warn(`[Gemini] Rate limited (attempt ${attempt}/${maxRetries}). Retrying in ${waitSec}s...`);
                await new Promise(r => setTimeout(r, waitSec * 1000));
                continue;
            }
            throw error;
        }
    }
}

module.exports = { generateContent };
