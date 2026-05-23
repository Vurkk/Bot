const { SlashCommandBuilder, EmbedBuilder } = require('discord.js');

module.exports = {
  data: new SlashCommandBuilder()
    .setName('avatar')
    .setDescription("Show a user's avatar")
    .addUserOption(opt => opt.setName('user').setDescription('The user').setRequired(false)),
  async execute(interaction) {
    const target = interaction.options.getUser('user') || interaction.user;
    const url = target.displayAvatarURL({ dynamic: true, size: 1024 });
    const embed = new EmbedBuilder()
      .setColor('#5865F2')
      .setTitle(`${target.username}'s Avatar`)
      .setImage(url)
      .addFields({ name: 'Download', value: `[PNG](${target.displayAvatarURL({ format: 'png', size: 1024 })}) | [WebP](${url})` })
      .setTimestamp();
    await interaction.reply({ embeds: [embed] });
  }
};
