const { SlashCommandBuilder, PermissionFlagsBits, EmbedBuilder } = require('discord.js');

const say = {
  data: new SlashCommandBuilder()
    .setName('say')
    .setDescription('Make the bot say something (Manage Messages)')
    .setDefaultMemberPermissions(PermissionFlagsBits.ManageMessages)
    .addStringOption(opt => opt.setName('message').setDescription('What to say').setRequired(true))
    .addChannelOption(opt => opt.setName('channel').setDescription('Channel to send in').setRequired(false)),
  async execute(interaction) {
    const msg = interaction.options.getString('message');
    const channel = interaction.options.getChannel('channel') || interaction.channel;
    await channel.send(msg);
    await interaction.reply({ content: '✅ Sent!', ephemeral: true });
  }
};

module.exports = say;
