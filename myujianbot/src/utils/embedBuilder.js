const { EmbedBuilder } = require('discord.js');
const { MODULE_COLORS, MODULE_EMOJI, SYLLABUS } = require('../config/constants');

/**
 * Discord membatasi 1024 karakter per field. Potong kode agar embed tetap valid.
 */
function potongKode(code, max = 900) {
    if (!code) return '';
    return code.length > max ? `${code.slice(0, max)}\n...` : code;
}

function buildQuizEmbed(question, pageNum = 1, totalPages = 1, passageText = '') {
    const color = MODULE_COLORS[question.module] || '#808080';
    const emoji = MODULE_EMOJI[question.module] || '❓';
    const moduleName = SYLLABUS[question.module]?.name || question.module;
    const content = question.content || {};

    const embed = new EmbedBuilder()
        .setColor(color)
        .setAuthor({ name: `MyUjianBot · ${moduleName} ${emoji}` })
        .setTitle(`Topik: ${question.sub_topic}`)
        .addFields(
            { name: 'Kesulitan', value: '⭐'.repeat(question.difficulty || 1), inline: true },
            { name: 'Level Kognitif', value: question.cognitive_level || '-', inline: true },
        );

    if (passageText) {
        let desc = passageText;
        if (totalPages > 1) desc += `\n\n*📖 Halaman ${pageNum} dari ${totalPages}*`;
        embed.setDescription(desc);
    }

    if (pageNum === totalPages) {
        if (content.code) {
            embed.addFields({ name: 'Kode', value: `\`\`\`cpp\n${potongKode(content.code)}\n\`\`\`` });
        }

        let qText = `**Pertanyaan:**\n${content.question_text}\n\n`;
        const opts = content.options || {};
        Object.keys(opts).sort().forEach((key) => {
            qText += `**${key}.** ${opts[key]}\n`;
        });
        embed.addFields({ name: 'Soal', value: qText });
    }

    embed.setFooter({ text: 'Tracing output · tekan tombol A–E untuk menjawab' });
    return embed;
}

function buildResultEmbed(question, stats = {}) {
    const color = MODULE_COLORS[question.module] || '#808080';
    const content = question.content || {};

    const embed = new EmbedBuilder()
        .setColor(color)
        .setTitle('Pembahasan')
        .setDescription(`**Jawaban benar: ${content.correct_answer}**\n\n${content.rationalization || '-'}`);

    if (content.trap) {
        embed.addFields({ name: '⚠️ Kenapa menjebak', value: content.trap });
    }

    if (stats.avgLatency !== undefined) {
        embed.addFields({
            name: 'Statistik Sesi',
            value: `Waktu rata-rata: ${stats.avgLatency}ms\nAkurasi: ${stats.accuracy}%`,
        });
    }

    return embed;
}

function buildProfileEmbed(user) {
    return new EmbedBuilder()
        .setColor('#22D3EE')
        .setTitle(`Profil Belajar: ${user.username}`)
        .addFields(
            { name: 'Total Poin', value: `${Number(user.total_score || 0).toFixed(2)} XP`, inline: true },
            { name: 'Akurasi', value: `${user.accuracy_rate || 0}%`, inline: true },
            { name: 'Soal Dijawab', value: `${user.total_answered || 0}`, inline: true },
        );
}

module.exports = { buildQuizEmbed, buildResultEmbed, buildProfileEmbed, potongKode };
