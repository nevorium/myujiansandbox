const { SlashCommandBuilder, EmbedBuilder } = require('discord.js');
const { SYLLABUS, MODULE_EMOJI } = require('../../config/constants');

module.exports = {
  data: new SlashCommandBuilder()
    .setName('bantuan')
    .setDescription('Panduan penggunaan MyUjianBot (C++ & algoritma)'),

  async execute(interaction) {
    const daftarModul = Object.entries(SYLLABUS)
      .map(([code, info]) => `${MODULE_EMOJI[code] || '•'} **${code}** — ${info.name} (Level ${info.level})`)
      .join('\n');

    const embed = new EmbedBuilder()
      .setColor('#22D3EE')
      .setTitle('ℹ️ Panduan MyUjianBot — C++ & Algoritma')
      .setDescription(
        'Latihan menebak output kode C++ (tracing), bukan hafalan definisi. ' +
        'Skor memakai *time-decay*: **semakin cepat menjawab benar, semakin besar poinnya**.'
      )
      .addFields(
        {
          name: '🚀 Mulai kuis',
          value: '`/kuis [modul] [subtopik] [kesulitan]`\nContoh: `/kuis MEMORI`\n\n' + daftarModul,
        },
        {
          name: '📚 Materi & bank soal',
          value: '`/topik [level]` — daftar modul, level, dan jumlah soal.\nMateri lengkap + lab sorting ada di web app (`npm run web`).',
        },
        {
          name: '🏆 Progres',
          value: '`/profil` — akurasi & total poin.\n`/leaderboard` — peringkat 10 besar.',
        },
        {
          name: '⚖️ Aturan skor',
          value: 'Dasar **+10 XP**, bonus kecepatan hingga **+15 XP**.\nBonus meluruh eksponensial; soal sulit meluruh lebih lambat (lebih toleran waktu).',
        },
      )
      .setFooter({ text: 'Node.js · Supabase · Redis · opsional Gemini' });

    await interaction.reply({ embeds: [embed] });
  },
};
