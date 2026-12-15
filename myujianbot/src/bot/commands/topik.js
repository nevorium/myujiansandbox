const { SlashCommandBuilder, EmbedBuilder } = require('discord.js');
const { SYLLABUS, MODULE_COLORS, MODULE_EMOJI } = require('../../config/constants');
const questionModel = require('../../database/models/questionModel');

module.exports = {
  data: new SlashCommandBuilder()
    .setName('topik')
    .setDescription('Tampilkan daftar modul dan subtes yang tersedia')
    .addStringOption(option => 
        option.setName('grup')
        .setDescription('Filter laporan ketersediaan soal')
        .addChoices(
           { name: 'Tes Potensi Skolastik (TPS)', value: 'TPS' },
           { name: 'Tes Literasi', value: 'Literasi' }
        )),

  async execute(interaction) {
    await interaction.deferReply();
    const filterGroup = interaction.options.getString('grup');

    const embed = new EmbedBuilder()
      .setColor('#9333EA')
      .setTitle('📚 Silabus C++ & Algoritma')
      .setDescription('Daftar modul, level, dan jumlah soal yang tersedia:');

    for (const [code, info] of Object.entries(SYLLABUS)) {
        if (filterGroup && info.group !== filterGroup) continue;

        try {
            // Count total available questions from database
            const count = await questionModel.getQuestionCount(code);
            const emoji = MODULE_EMOJI[code] || '📘';
            
            embed.addFields({
                name: `${emoji} ${info.name} (${code})`,
                value: `Grup: **${info.group}**\nEstimasi waktu: *${info.waktuMenit} menit*\nSoal di bank: **${count || 0}**\nTopik: ${info.subTopics.slice(0,4).join(', ')}...`
            });
        } catch (error) {
             embed.addFields({
                name: `${info.name} (${code})`,
                value: `Grup: ${info.group}\n*Gagal memuat status.*`
            });
        }
    }

    if (!filterGroup) {
         embed.setFooter({ text: 'Ketik /kuis <modul> untuk mulai latihan.' });
    }

    await interaction.editReply({ embeds: [embed] });
  },
};
