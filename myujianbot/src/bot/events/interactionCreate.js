const { Events } = require('discord.js');
const logger = require('../../utils/logger');
// Dynamic requirement inside execute to avoid circular deps with handlers
let quizAnswerHandler, quizNavigationHandler, importCpHandler;

module.exports = {
  name: Events.InteractionCreate,
  async execute(interaction) {
    // Lazy load handlers
    if (!quizAnswerHandler) {
      quizAnswerHandler = require('../handlers/quizAnswer');
      quizNavigationHandler = require('../handlers/quizNavigation');
      importCpHandler = require('../handlers/importCp');
    }

    if (interaction.isChatInputCommand()) {
      const command = interaction.client.commands.get(interaction.commandName);
      if (!command) return;

      try {
        await command.execute(interaction);
      } catch (error) {
        logger.error(`Error executing command ${interaction.commandName}:`, error);
        if (interaction.replied || interaction.deferred) {
          await interaction.followUp({ content: 'Terjadi kesalahan saat mengeksekusi perintah ini!', ephemeral: true });
        } else {
          await interaction.reply({ content: 'Terjadi kesalahan saat mengeksekusi perintah ini!', ephemeral: true });
        }
      }
    } else if (interaction.isButton()) {
      try {
        if (interaction.customId.startsWith('quiz_answer:')) {
          await quizAnswerHandler.execute(interaction);
        } else if (interaction.customId.startsWith('quiz_page:')) {
          await quizNavigationHandler.execute(interaction);
        } else if (interaction.customId.startsWith('import_json:')) {
          await importCpHandler.handleButton(interaction);
        }
      } catch (error) {
         logger.error(`Error handling button ${interaction.customId}:`, error);
         try {
             if (interaction.replied || interaction.deferred) {
                 await interaction.followUp({ content: 'Gagal memproses interaksi.', ephemeral: true });
             } else {
                 await interaction.reply({ content: 'Gagal memproses interaksi.', ephemeral: true });
             }
         } catch (replyError) {
             logger.error(`Secondary error while sending fallback reply for button:`, replyError.message);
         }
      }
    } else if (interaction.isModalSubmit()) {
        if (interaction.customId.startsWith('modal_import:')) {
            await importCpHandler.handleModalSubmit(interaction);
        }
    } else if (interaction.isStringSelectMenu()) {
       // Topic select handler
    } else if (interaction.isAutocomplete()) {
        const command = interaction.client.commands.get(interaction.commandName);
        if(!command || !command.autocomplete) return;
        try {
            await command.autocomplete(interaction);
        } catch (error) {
             logger.error(`Error handling autocomplete for ${interaction.commandName}:`, error);
        }
    }
  },
};
