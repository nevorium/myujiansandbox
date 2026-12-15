const { ActionRowBuilder, ModalBuilder, TextInputBuilder, TextInputStyle } = require('discord.js');
const questionModel = require('../../database/models/questionModel');
const crypto = require('crypto');
const logger = require('../../utils/logger');

module.exports = {
  // Dipanggil saat admin mengklik tombol "Import Jawaban JSON"
  async handleButton(interaction) {
    const [_, moduleCode, subTopic] = interaction.customId.split(':');
    
    // Buat Modal
    const modal = new ModalBuilder()
      .setCustomId(`modal_import:${moduleCode}:${subTopic}`)
      .setTitle(`Import JSON: ${moduleCode}`);

    // Input Text area untuk JSON
    const jsonInput = new TextInputBuilder()
      .setCustomId('jsonResponse')
      .setLabel("Paste respon JSON di sini")
      .setStyle(TextInputStyle.Paragraph)
      .setRequired(true)
      .setPlaceholder('{"questions": [...]}');

    const actionRow = new ActionRowBuilder().addComponents(jsonInput);
    modal.addComponents(actionRow);

    // Tampilkan modal ke user
    await interaction.showModal(modal);
  },

  // Dipanggil saat modal disubmit
  async handleModalSubmit(interaction) {
    await interaction.deferReply({ ephemeral: true });

    const [_, moduleCode, subTopic] = interaction.customId.split(':');
    const jsonText = interaction.fields.getTextInputValue('jsonResponse');

    let aiResponse;
    try {
        // Strip markdown backticks if user copied them
        let cleanJson = jsonText.trim();
        if (cleanJson.startsWith('```json')) cleanJson = cleanJson.substring(7);
        else if (cleanJson.startsWith('```')) cleanJson = cleanJson.substring(3);
        if (cleanJson.endsWith('```')) cleanJson = cleanJson.slice(0, -3);

        aiResponse = JSON.parse(cleanJson);
    } catch(err) {
        return await interaction.editReply({ content: '❌ Terjadi kesalahan saat mem-parsing JSON: ' + err.message });
    }

    const questions = aiResponse?.questions;
    if (!Array.isArray(questions) || questions.length === 0) {
        return await interaction.editReply('❌ JSON tidak valid. Pastikan objek memiliki struktur `{"questions": [...]}`');
    }

    let inserted = 0;
    for (const q of questions) {
        try {
            if (!q.question_text || !q.options || !q.correct_answer || !q.rationalization) {
                logger.warn(`[ImportCP] Missing required fields`);
                continue;
            }

            if (!q.options[q.correct_answer]) continue;
            
            const optionKeys = Object.keys(q.options);
            if (optionKeys.length < 4) continue;

            const hashContent = q.question_text + q.correct_answer;
            const sourceHash = crypto.createHash('sha256').update(hashContent).digest('hex').substring(0, 16);

            const content = {
                question_text: q.question_text,
                options: q.options,
                correct_answer: q.correct_answer,
                rationalization: q.rationalization,
            };

            if (q.passage_text) {
                content.passage_text = q.passage_text;
            }

            await questionModel.insertQuestion({
                module: moduleCode,
                sub_topic: q.sub_topic || subTopic,
                difficulty: Math.min(5, Math.max(1, q.difficulty || 3)),
                cognitive_level: q.cognitive_level || 'C3_Aplikasi',
                content: content,
                source_url: q.source_url || 'Copypaste Manual',
                source_hash: sourceHash,
                is_ai_generated: true,
            });

            inserted++;
        } catch (error) {
            logger.error(`[ImportCP] Failed to insert question: ${error.message}`);
        }
    }

    await interaction.editReply({
        content: `✅ Import Selesai! Berhasil memasukkan **${inserted} soal** untuk modul **${moduleCode}**.`
    });
  }
};
