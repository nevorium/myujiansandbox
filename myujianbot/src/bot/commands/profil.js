const { SlashCommandBuilder } = require('discord.js');
const userModel = require('../../database/models/userModel');
const { buildProfileEmbed } = require('../../utils/embedBuilder');

module.exports = {
  data: new SlashCommandBuilder()
    .setName('profil')
    .setDescription('Lihat statistik belajar C++ kamu')
    .addUserOption(option => 
        option.setName('target')
        .setDescription('Pilih pengguna lain untuk melihat profilnya')),

  async execute(interaction) {
    const targetUser = interaction.options.getUser('target') || interaction.user;
    await interaction.deferReply();

    try {
        const profile = await userModel.getProfile(targetUser.id);
        
        if (!profile) {
            return await interaction.editReply(`Pengguna <@${targetUser.id}> belum pernah mengikuti simulasi kuis apapun.`);
        }

        const embed = buildProfileEmbed(profile);
        embed.setThumbnail(targetUser.displayAvatarURL());
        
        await interaction.editReply({ embeds: [embed] });
    } catch (error) {
        console.error("Profile view error: ", error);
        await interaction.editReply("Terjadi kesalahan saat mengambil data profil.");
    }
  },
};
