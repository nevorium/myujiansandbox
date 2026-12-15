const { SlashCommandBuilder } = require('discord.js');
const sessionModel = require('../../database/models/sessionModel');
const { buildQuizEmbed } = require('../../utils/embedBuilder');
const { ActionRowBuilder, ButtonBuilder, ButtonStyle } = require('discord.js');
const logger = require('../../utils/logger');
const redis = require('../../database/redis');

module.exports = {
    execute: async function(interaction) {
        try {
            await interaction.deferUpdate();
            // customId format: quiz_page:sessionId:nextPageNum
            const [_, sessionId, pageStr] = interaction.customId.split(':');
            const targetPageNum = parseInt(pageStr, 10);
            
            // Get session data from redis
            const cache = await redis.hgetall(`session:${sessionId}`);
            if (!cache || !cache.pages || cache.status !== 'active') {
                return await interaction.followUp({ content: 'Sesi kuis sudah kadaluarsa atau tidak valid.', ephemeral: true });
            }
            
            // Upstash auto-parses JSON, check types
            const pages = typeof cache.pages === 'string' ? JSON.parse(cache.pages) : cache.pages;
            const contentStr = typeof cache.contentStr === 'string' ? JSON.parse(cache.contentStr) : cache.contentStr;
            const questionData = {
                 module: cache.module,
                 sub_topic: interaction.message.embeds[0].title.replace('Topik: ', ''), // extract from embed
                 difficulty: interaction.message.embeds[0].fields.find(f => f.name === 'Kesulitan').value.length, // count stars
                 cognitive_level: interaction.message.embeds[0].fields.find(f => f.name === 'Level Kognitif').value,
                 content: contentStr
            };
            
            const totalPages = pages.length;
            const passageText = pages[targetPageNum - 1]; // array is 0-indexed
            
            const embed = buildQuizEmbed(questionData, targetPageNum, totalPages, passageText);
            
            // Rebuild Navigation Row
            const navRow = new ActionRowBuilder().addComponents(
              new ButtonBuilder()
                  .setCustomId(`quiz_page:${sessionId}:${targetPageNum - 1}`)
                  .setLabel('◀️ Sebelumnya')
                  .setStyle(ButtonStyle.Secondary)
                  .setDisabled(targetPageNum <= 1),
              new ButtonBuilder()
                  .setCustomId(`quiz_page:${sessionId}:${targetPageNum + 1}`)
                  .setLabel('Selanjutnya ▶️')
                  .setStyle(ButtonStyle.Primary)
                  .setDisabled(targetPageNum >= totalPages)
            );
            
            const components = [navRow];
            
            // If on the last page, append Answer Row
            if (targetPageNum === totalPages) {
                 const answerRow = new ActionRowBuilder().addComponents(
                      ['A', 'B', 'C', 'D', 'E'].map(opt => {
                          if(questionData.content.options[opt]) {
                              return new ButtonBuilder()
                                .setCustomId(`quiz_answer:${sessionId}:${cache.questionId}:${opt}`)
                                .setLabel(opt)
                                .setStyle(ButtonStyle.Secondary);
                          }
                          return null;
                      }).filter(Boolean)
                 );
                 components.push(answerRow);
            }
            
            await interaction.editReply({ embeds: [embed], components });
            
        } catch (error) {
            logger.error(`Pagination handler error:`, error);
            if(!interaction.replied) {
                 await interaction.followUp({ content: 'Gagal berpindah halaman.', ephemeral: true });
            }
        }
    }
};
