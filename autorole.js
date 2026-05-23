const { SlashCommandBuilder, EmbedBuilder } = require('discord.js');
const db = require('../../database');

module.exports = {
  data: new SlashCommandBuilder()
    .setName('afk')
    .setDescription('Mark yourself as AFK; auto-clears on next message')
    .addStringOption(opt => opt.setName('reason').setDescription('Reason for AFK').setRequired(false)),
  async execute(interaction) {
    const reason = interaction.options.getString('reason') || 'AFK';
    db.prepare('INSERT OR REPLACE INTO afk (user_id, reason, timestamp) VALUES (?, ?, ?)').run(interaction.user.id, reason, Date.now());
    const embed = new EmbedBuilder()
      .setColor('#FEE75C')
      .setDescription(`💤 **${interaction.user.username}** is now AFK: **${reason}**`);
    await interaction.reply({ embeds: [embed] });
  }
};
