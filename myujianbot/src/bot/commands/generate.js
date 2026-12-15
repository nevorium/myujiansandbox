const { SlashCommandBuilder, PermissionFlagsBits } = require('discord.js');
const { generateQuestions } = require('../../services/ai/questionGenerator');
const { SYLLABUS, MODULE_CHOICES } = require('../../config/constants');
const logger = require('../../utils/logger');

module.exports = {
  data: new SlashCommandBuilder()
    .setName('generate')
    .setDescription('🔧 [Admin] Generate soal C++ baru menggunakan AI')
    .setDefaultMemberPermissions(PermissionFlagsBits.Administrator)
    .addStringOption(option =>
        option.setName('modul')
            .setDescription('Modul yang ingin di-generate soalnya')
            .setRequired(true)
            .addChoices(...MODULE_CHOICES))
    .addStringOption(option =>
        option.setName('subtopik')
            .setDescription('Sub-topik spesifik (opsional)')
            .setAutocomplete(true)),

  async autocomplete(interaction) {
    const focusedOption = interaction.options.getFocused(true);
    if (focusedOption.name === 'subtopik') {
        const moduleValue = interaction.options.getString('modul');
        if (!moduleValue || !SYLLABUS[moduleValue]) {
            return await interaction.respond([]);
        }
        const choices = SYLLABUS[moduleValue].subTopics;
        const filtered = choices.filter(c => c.toLowerCase().includes(focusedOption.value.toLowerCase())).slice(0, 25);
        await interaction.respond(filtered.map(c => ({ name: c, value: c })));
    }
  },

  async execute(interaction) {
    const module = interaction.options.getString('modul');
    const subTopic = interaction.options.getString('subtopik');

    await interaction.reply({
        content: `⏳ Memulai generasi soal AI untuk **${module}**${subTopic ? `/${subTopic}` : ''}...\nProses ini memakan waktu 15-30 detik (scraping + AI).`,
    });

    try {
        const count = await generateQuestions(module, subTopic);

        await interaction.editReply({
            content: `✅ Generasi selesai! **${count} soal baru** berhasil dibuat untuk **${module}**${subTopic ? `/${subTopic}` : ''}.`
        });
    } catch (error) {
        logger.error(`[GenerateCmd] Error: ${error.message}`);
        await interaction.editReply({
            content: `❌ Gagal generate: ${error.message}`
        });
    }
  },
};
