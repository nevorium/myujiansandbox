const { SlashCommandBuilder } = require('discord.js');
const leaderboardService = require('../../services/leaderboard');
const { EmbedBuilder } = require('discord.js');

module.exports = {
  data: new SlashCommandBuilder()
    .setName('leaderboard')
    .setDescription('Tampilkan peringkat 10 besar latihan C++')
    .addStringOption(option =>
      option.setName('grup')
        .setDescription('Tampilkan leaderboard spesifik untuk grup tes tertentu')
        .addChoices(
           { name: 'Global (Semua Tes)', value: 'global' },
           { name: 'Tes Potensi Skolastik (TPS)', value: 'TPS' },
           { name: 'Tes Literasi', value: 'Literasi' }
        )),

  async execute(interaction) {
    await interaction.deferReply();
    const targetGroup = interaction.options.getString('grup') || 'global';
    
    let entries = [];
    if(targetGroup === 'global') {
        entries = await leaderboardService.getTopGlobal(10);
    } else {
        entries = await leaderboardService.getTopGroup(targetGroup, 10);
    }

    const embed = new EmbedBuilder()
      .setColor('#FFD700') // Gold
      .setTitle(`🏆 Leaderboard ${targetGroup === 'global' ? 'Global' : targetGroup}`)
      .setDescription(entries.length === 0 ? '*Belum ada data nilai tercatat.*' : 'Top 10 pejuang C++:');

    let boardStr = '';
    for (let i = 0; i < entries.length; i++) {
        const memberId = entries[i].member;
        
        // Optionally fetch display name, but fetching N users individually from discord can be slow
        // We will just use mentioning feature to let discord render the name asynchronously
        let rankIcon = '';
        if (i===0) rankIcon = '🥇';
        else if (i===1) rankIcon = '🥈';
        else if (i===2) rankIcon = '🥉';
        else rankIcon = `**#${i+1}**`;
        
        boardStr += `${rankIcon} <@${memberId}> — **${entries[i].score} XP**\n`;
    }
    
    if (boardStr) {
        embed.addFields({name: '\u200b', value: boardStr});
    }

    // Attempt to show user's own global rank
    const userRank = await leaderboardService.getUserRank(interaction.user.id);
    embed.setFooter({ text: `Peringkat Anda: ${userRank.rank} (${userRank.score} XP)` });

    await interaction.editReply({ embeds: [embed] });
  },
};
