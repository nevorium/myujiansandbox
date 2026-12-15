const { SYLLABUS } = require('../../config/constants');
const { acquireAnswerLock } = require('../../utils/debounce');
const { calculateScore } = require('../../services/quiz/scoring');
const responseModel = require('../../database/models/responseModel');
const userModel = require('../../database/models/userModel');
const leaderboardService = require('../../services/leaderboard');
const redis = require('../../database/redis');

module.exports = {
  execute: async function(interaction) {
    try {
        await interaction.deferReply({ ephemeral: true });

        // Custom ID format: quiz_answer:sessionId:questionId:option
        const [_, sessionId, questionId, selectedOption] = interaction.customId.split(':');
        
        // 1. Race condition guard (Debounce)
        const locked = await acquireAnswerLock(interaction.user.id, questionId);
        if (!locked) {
            return await interaction.editReply({ content: 'Sedang memproses jawaban, harap tunggu.' });
        }

        // 2. Fetch session and question state
        const cache = await redis.hgetall(`session:${sessionId}`);
        if (!cache || cache.status !== 'active') {
             return await interaction.editReply({ content: 'Sesi kuis sudah kadaluarsa atau tidak valid.' });
        }

        const sentAt = parseInt(cache.sentAt, 10);
        const moduleCode = cache.module;
        const moduleGroup = SYLLABUS[moduleCode]?.group || 'TPS';
        
        // Deserialize content to verify answer
        const contentStr = cache.contentStr;
        if (!contentStr) {
             return await interaction.editReply({ content: 'Data kuis tidak ditemukan.' });
        }
        
        // Upstash hgetall automatically parses JSON values. Check type to prevent double parsing crash.
        const parsedContent = typeof contentStr === 'string' ? JSON.parse(contentStr) : contentStr;
        const isCorrect = selectedOption === parsedContent.correct_answer;
        
        // Mocking difficulty for scoring (ideally also in cache, falling back to 3)
        const difficulty = 3; 

        // 3. Score Calculation
        const latencyMs = Date.now() - sentAt;
        const scoreAwarded = calculateScore(latencyMs, difficulty, isCorrect, moduleCode);

        // 4. Persistence
        // A. Ensure User exists
        const user = await userModel.findOrCreate(interaction.user.id, interaction.user.username);
        
        // B. Log Audit Table
        await responseModel.recordResponse({
             session_id: sessionId,
             user_id: user.id,
             question_id: questionId,
             selected_option: selectedOption,
             is_correct: isCorrect,
             latency_ms: latencyMs,
             score_awarded: scoreAwarded
        });

        // C. Update Poin
        await userModel.updateScore(interaction.user.id, scoreAwarded, isCorrect);
        
        // D. Redis Leaderboard
        await leaderboardService.addScore(interaction.user.id, moduleGroup, scoreAwarded);

        // 5. Ephemeral Feedback
        const { EmbedBuilder } = require('discord.js');
        const delayStr = `(${(latencyMs/1000).toFixed(2)} detik)`;

        const feedbackEmbed = new EmbedBuilder()
            .setTitle(isCorrect ? `✅ Benar! ${delayStr}` : `❌ Salah! ${delayStr}`)
            .setColor(isCorrect ? '#4ade80' : '#f87171')
            .setDescription(`**Jawaban Anda:** ${selectedOption}\n**Kunci Jawaban:** ${parsedContent.correct_answer}\n\n**Pembahasan:**\n${parsedContent.rationalization || 'Pembahasan belum tersedia.'}`);

        if (isCorrect) {
             feedbackEmbed.setFooter({ text: `+${scoreAwarded} Poin` });
        } else {
             feedbackEmbed.setFooter({ text: `0 Poin (Tidak ada pengurangan)` });
        }

        await interaction.editReply({ 
            embeds: [feedbackEmbed]
        });
        
    } catch (error) {
        require('../../utils/logger').error(`Quiz Answer Error:`, error);
        if (interaction.deferred || interaction.replied) {
            await interaction.editReply({ content: 'Terjadi kegagalan server dalam memproses jawaban.' });
        } else {
            await interaction.reply({ content: 'Terjadi kegagalan server dalam memproses jawaban.', ephemeral: true });
        }
    }
  }
};
