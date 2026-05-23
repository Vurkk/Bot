const { SlashCommandBuilder, EmbedBuilder } = require('discord.js');
const db = require('../../database');

module.exports = {
  data: new SlashCommandBuilder()
    .setName('suggest')
    .setDescription('Post a suggestion to #suggestions')
    .addStringOption(opt => opt.setName('suggestion').setDescription('Your suggestion').setRequired(true)),
  async execute(interaction) {
    const suggestion = interaction.options.getString('suggestion');
    const channel = interaction.guild.channels.cache.find(c => c.name === 'suggestions') || interaction.channel;

    const embed = new EmbedBuilder()
      .setColor('#5865F2')
      .setTitle('💡 New Suggestion')
      .setDescription(suggestion)
      .setAuthor({ name: interaction.user.tag, iconURL: interaction.user.displayAvatarURL() })
      .addFields({ name: 'Status', value: '🟡 Pending' })
      .setTimestamp();

    const msg = await channel.send({ embeds: [embed] });
    await msg.react('✅');
    await msg.react('❌');

    db.prepare('INSERT OR REPLACE INTO suggestions (message_id, user_id, guild_id, text) VALUES (?, ?, ?, ?)').run(msg.id, interaction.user.id, interaction.guild.id, suggestion);

    await interaction.reply({ content: `✅ Suggestion posted in ${channel}!`, ephemeral: true });
  }
};
