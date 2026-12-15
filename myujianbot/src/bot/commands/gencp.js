const { SlashCommandBuilder, PermissionFlagsBits, ModalBuilder, TextInputBuilder, TextInputStyle, ActionRowBuilder, ButtonBuilder, ButtonStyle } = require('discord.js');
const { getPromptForModule } = require('../../services/ai/promptTemplates');
const { SYLLABUS, MODULE_CHOICES } = require('../../config/constants');
const logger = require('../../utils/logger');

module.exports = {
  data: new SlashCommandBuilder()
    .setName('gencp')
    .setDescription('🔧 [Admin] Buat prompt untuk copy-paste ke ChatGPT/Claude, lalu import hasilnya.')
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
    let subTopic = interaction.options.getString('subtopik');

    const syllabusEntry = SYLLABUS[module];
    if (!subTopic) {
        const topics = syllabusEntry.subTopics;
        subTopic = topics[Math.floor(Math.random() * topics.length)];
    }

    // Minta 1 soal saja agar hasil JSON-nya tidak melampaui limit 4000 karakter pada Modal input di Discord
    const prompts = getPromptForModule(module, subTopic, 1);
    
    // Gabungkan System Prompt dan User Prompt
    const fullPrompt = `${prompts.system}\n\n======================\n\n${prompts.user}`;

    const { EmbedBuilder, ActionRowBuilder, ButtonBuilder, ButtonStyle } = require('discord.js');
    
    const row = new ActionRowBuilder()
      .addComponents(
        new ButtonBuilder()
          .setCustomId(`import_json:${module}:${subTopic}`)
          .setLabel('Import Jawaban JSON')
          .setStyle(ButtonStyle.Success),
      );

    const embed = new EmbedBuilder()
        .setTitle('📋 Prompt GENERATOR')
        .setDescription(`Copy teks di bawah ini ke ChatGPT/Claude:\n\n\`\`\`text\n${fullPrompt.substring(0, 3900)}\n\`\`\``)
        .setColor('#34d399')
        .setFooter({ text: 'Setelah LLM membalas dengan JSON yang valid, klik tombol di bawah ini untuk mengimpor soal.' });

    await interaction.reply({
        embeds: [embed],
        components: [row],
        ephemeral: true
    });
  },
};
