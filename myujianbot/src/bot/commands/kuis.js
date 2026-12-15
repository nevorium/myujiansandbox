const { SlashCommandBuilder } = require('discord.js');
const { SYLLABUS, MODULE_CHOICES } = require('../../config/constants');
const questionModel = require('../../database/models/questionModel');
const sessionModel = require('../../database/models/sessionModel');
const { buildQuizEmbed } = require('../../utils/embedBuilder');
const logger = require('../../utils/logger');
const { ActionRowBuilder, ButtonBuilder, ButtonStyle } = require('discord.js');
const { paginateText } = require('../../utils/pagination');

// Helper to provide autocomplete choices
module.exports = {
  data: new SlashCommandBuilder()
    .setName('kuis')
    .setDescription('Mulai sesi latihan C++ & algoritma')
    .addStringOption(option => 
        option.setName('modul')
            .setDescription('Pilih modul C++ (DASAR, MEMORI, ALGO, STL, MODERN)')
            .setRequired(true)
            .addChoices(...MODULE_CHOICES))
    .addStringOption(option =>
        option.setName('subtopik')
            .setDescription('Pilih sub-topik spesifik')
            .setAutocomplete(true))
    .addIntegerOption(option =>
        option.setName('kesulitan')
            .setDescription('Tingkat kesulitan (1-5)')
            .setMinValue(1)
            .setMaxValue(5)),
            
  async autocomplete(interaction) {
		const focusedOption = interaction.options.getFocused(true);
        if (focusedOption.name === 'subtopik') {
            const moduleValue = interaction.options.getString('modul');
            if(!moduleValue || !SYLLABUS[moduleValue]) {
                return await interaction.respond([]);
            }
            
            const choices = SYLLABUS[moduleValue].subTopics;
            const filtered = choices.filter(choice => choice.toLowerCase().includes(focusedOption.value.toLowerCase())).slice(0, 25);
            await interaction.respond(
                filtered.map(choice => ({ name: choice, value: choice })),
            );
        }
	},

  async execute(interaction) {
    const module = interaction.options.getString('modul');
    const subTopic = interaction.options.getString('subtopik');
    const difficulty = interaction.options.getInteger('kesulitan');

    await interaction.deferReply();

    try {
      // 1. Ambil soal dari database
      const question = await questionModel.getRandomQuestion(module, subTopic, difficulty);
      
      if (!question) {
          return await interaction.editReply(`Maaf, belum ada soal untuk modul **${module}**${subTopic ? ` dengan topik **${subTopic}**` : ''}.`);
      }

      // 2. Buat sesi (simpan di PostgreSQL)
      const session = await sessionModel.createSession({
          guild_id: interaction.guildId || 'DM',
          channel_id: interaction.channelId,
          initiated_by: interaction.user.id,
          module: module,
          sub_topic: subTopic,
          difficulty: question.difficulty
      });

      // 3. Bangun halaman & Embed
      let pages = [];
      if (question.content.passage_text) {
          pages = paginateText(question.content.passage_text, 1500); // 1500 chars limit per embed desc
      } else {
          pages = ['']; // No passage
      }

      const embed = buildQuizEmbed(question, 1, pages.length > 0 ? pages.length : 1, pages[0]);
      
      // 4. Bangun Komponen (Paginasi + Jawaban)
      const components = [];
      
      // Pagination row (jika ada passage > 1 halaman)
      if (pages.length > 1) {
          const navRow = new ActionRowBuilder().addComponents(
              new ButtonBuilder()
                  .setCustomId(`quiz_page:${session.id}:0`)
                  .setLabel('◀️ Sebelumnya')
                  .setStyle(ButtonStyle.Secondary)
                  .setDisabled(true),
              new ButtonBuilder()
                  .setCustomId(`quiz_page:${session.id}:2`)
                  .setLabel('Halaman Selanjutnya ▶️')
                  .setStyle(ButtonStyle.Primary)
          );
          components.push(navRow);
      }
      
      // Answer row
      const answerRow = new ActionRowBuilder().addComponents(
          ['A', 'B', 'C', 'D', 'E'].map(opt => {
              // Cek opsi ini ada atau tidak
              if(question.content.options[opt]) {
                  return new ButtonBuilder()
                    .setCustomId(`quiz_answer:${session.id}:${question.id}:${opt}`)
                    .setLabel(opt)
                    .setStyle(ButtonStyle.Secondary);
              }
              return null;
          }).filter(Boolean)
      );
      components.push(answerRow);

      // Simpan session info ke Redis untuk navigasi (mockup untuk phase 1, full di phase 3)
      const redis = require('../../database/redis');
      await redis.hmset(`session:${session.id}`, {
          questionId: question.id,
          sentAt: Date.now().toString(),
          module: module,
          status: 'active',
          pages: JSON.stringify(pages), // Cache pages
          contentStr: JSON.stringify(question.content)
      });
      await redis.expire(`session:${session.id}`, 300); // 5 min TTL

      await interaction.editReply({ embeds: [embed], components });

    } catch (error) {
        logger.error(`Quiz command error:`, error);
        await interaction.editReply('Terjadi kesalahan saat memulai kuis.');
    }
  },
};
