// ping.js
const { SlashCommandBuilder, EmbedBuilder } = require('discord.js');
module.exports = {
  data: new SlashCommandBuilder().setName('ping').setDescription('Check bot latency'),
  async execute(interaction) {
    const sent = await interaction.reply({ content: '🏓 Pinging...', fetchReply: true });
    const latency = sent.createdTimestamp - interaction.createdTimestamp;
    const embed = new EmbedBuilder()
      .setColor('#5865F2')
      .setTitle('🏓 Pong!')
      .addFields(
        { name: '📡 Bot Latency', value: `\`${latency}ms\``, inline: true },
        { name: '💓 API Latency', value: `\`${Math.round(interaction.client.ws.ping)}ms\``, inline: true }
      )
      .setTimestamp();
    await interaction.editReply({ content: null, embeds: [embed] });
  }
};
