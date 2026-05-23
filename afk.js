const { SlashCommandBuilder, PermissionFlagsBits, EmbedBuilder, ActionRowBuilder, ButtonBuilder, ButtonStyle } = require('discord.js');
const db = require('../../database');

function parseTime(str) {
  const match = str.match(/^(\d+)(s|m|h|d)$/i);
  if (!match) return null;
  const val = parseInt(match[1]);
  const unit = match[2].toLowerCase();
  const map = { s: 1000, m: 60000, h: 3600000, d: 86400000 };
  return val * map[unit];
}

module.exports = {
  data: new SlashCommandBuilder()
    .setName('giveaway')
    .setDescription('Start a giveaway in this channel')
    .setDefaultMemberPermissions(PermissionFlagsBits.ManageGuild)
    .addStringOption(opt => opt.setName('prize').setDescription('What are you giving away?').setRequired(true))
    .addStringOption(opt => opt.setName('duration').setDescription('Duration e.g. 1d, 2h, 30m').setRequired(true))
    .addIntegerOption(opt => opt.setName('winners').setDescription('Number of winners').setRequired(false))
    .addIntegerOption(opt => opt.setName('min_invites').setDescription('Minimum invites required').setRequired(false))
    .addStringOption(opt => opt.setName('image').setDescription('Image URL for the giveaway').setRequired(false)),
  async execute(interaction) {
    const prize = interaction.options.getString('prize');
    const durationStr = interaction.options.getString('duration');
    const winners = interaction.options.getInteger('winners') || 1;
    const minInvites = interaction.options.getInteger('min_invites') || 0;
    const image = interaction.options.getString('image');

    const duration = parseTime(durationStr);
    if (!duration) return interaction.reply({ content: '❌ Invalid duration! Use format like `1d`, `2h`, `30m`', ephemeral: true });

    const endsAt = Date.now() + duration;

    const embed = new EmbedBuilder()
      .setColor('#FFD700')
      .setTitle('🎉 GIVEAWAY 🎉')
      .setDescription(`**Prize:** ${prize}\n\n🖱️ Click **Enter Giveaway** to participate!`)
      .addFields(
        { name: '🏆 Winners', value: `${winners}`, inline: true },
        { name: '⏱️ Ends', value: `<t:${Math.floor(endsAt / 1000)}:R>`, inline: true },
        { name: '🎟️ Entries', value: '0', inline: true },
        { name: '📨 Min Invites', value: `${minInvites}`, inline: true },
        { name: '👤 Host', value: `<@${interaction.user.id}>`, inline: true }
      )
      .setFooter({ text: 'Click the button below to enter!' })
      .setTimestamp(endsAt);
    if (image) embed.setImage(image);

    const row = new ActionRowBuilder().addComponents(
      new ButtonBuilder().setCustomId('giveaway_enter:PLACEHOLDER').setLabel('🎉 Enter Giveaway').setStyle(ButtonStyle.Success),
      new ButtonBuilder().setCustomId('giveaway_panel:PLACEHOLDER').setLabel('⚙️ Control Panel').setStyle(ButtonStyle.Secondary)
    );

    await interaction.deferReply({ ephemeral: true });
    const msg = await interaction.channel.send({ embeds: [embed], components: [row] });

    // Update button IDs with real message ID
    const row2 = new ActionRowBuilder().addComponents(
      new ButtonBuilder().setCustomId(`giveaway_enter:${msg.id}`).setLabel('🎉 Enter Giveaway').setStyle(ButtonStyle.Success),
      new ButtonBuilder().setCustomId(`giveaway_panel:${msg.id}`).setLabel('⚙️ Control Panel').setStyle(ButtonStyle.Secondary)
    );
    await msg.edit({ components: [row2] });

    const giveaways = db.getTable('giveaways');
    giveaways.push({
      message_id: msg.id,
      channel_id: interaction.channel.id,
      guild_id: interaction.guild.id,
      prize,
      winners,
      min_invites: minInvites,
      host_id: interaction.user.id,
      ends_at: endsAt,
      status: 'ACTIVE',
      entries: [],
      fake_boost: 0,
      image: image || null
    });
    db.setTable('giveaways', giveaways);

    await interaction.editReply({ content: `✅ Giveaway started! [Jump to giveaway](${msg.url})` });
  }
};
