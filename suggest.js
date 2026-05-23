const { EmbedBuilder, ActionRowBuilder, ButtonBuilder, ButtonStyle } = require('discord.js');
const db = require('../database');

async function endGiveaway(client, giveaway) {
  try {
    const guild = await client.guilds.fetch(giveaway.guild_id);
    const channel = await guild.channels.fetch(giveaway.channel_id);
    const message = await channel.messages.fetch(giveaway.message_id);

    const entries = giveaway.entries || [];
    const fakeBoost = giveaway.fake_boost || 0;
    const totalShown = entries.length + fakeBoost;

    let winnerMentions = [];
    if (entries.length > 0) {
      const shuffled = [...entries].sort(() => Math.random() - 0.5);
      const picked = shuffled.slice(0, Math.min(giveaway.winners, entries.length));
      winnerMentions = picked.map(id => `<@${id}>`);
    }

    const embed = new EmbedBuilder()
      .setColor(entries.length > 0 ? '#EB459E' : '#ED4245')
      .setTitle('🎉 GIVEAWAY ENDED 🎉')
      .setDescription(`**Prize:** ${giveaway.prize}`)
      .addFields(
        { name: '🏆 Winners', value: winnerMentions.length > 0 ? winnerMentions.join(', ') : 'No valid entries', inline: true },
        { name: '🎟️ Total Entries', value: `${totalShown}`, inline: true },
        { name: '👤 Host', value: `<@${giveaway.host_id}>`, inline: true }
      )
      .setFooter({ text: 'Giveaway ended' })
      .setTimestamp();
    if (giveaway.image) embed.setImage(giveaway.image);

    await message.edit({ embeds: [embed], components: [] });

    if (winnerMentions.length > 0) {
      await channel.send({
        embeds: [new EmbedBuilder()
          .setColor('#FFD700')
          .setDescription(`🎊 Congratulations ${winnerMentions.join(', ')}! You won **${giveaway.prize}**!\n<@${giveaway.host_id}> please contact the winner(s).`)]
      });
    }

    // Update status
    const giveaways = db.getTable('giveaways');
    const idx = giveaways.findIndex(g => g.message_id === giveaway.message_id);
    if (idx >= 0) {
      giveaways[idx].status = 'ENDED';
      giveaways[idx].winner_ids = winnerMentions;
      db.setTable('giveaways', giveaways);
    }
  } catch (err) {
    console.error('Giveaway end error:', err);
  }
}

module.exports = {
  tick(client) {
    const giveaways = db.getTable('giveaways');
    const now = Date.now();
    for (const g of giveaways) {
      if (g.status === 'ACTIVE' && g.ends_at <= now) {
        endGiveaway(client, g);
      }
    }
  },

  endGiveaway,

  buildControlPanel(giveaway) {
    const entries = giveaway.entries || [];
    const fakeBoost = giveaway.fake_boost || 0;
    const totalShown = entries.length + fakeBoost;

    const embed = new EmbedBuilder()
      .setColor('#5865F2')
      .setTitle('🛠️ Giveaway Control Panel')
      .addFields(
        { name: 'Prize', value: giveaway.prize, inline: false },
        { name: 'Channel', value: `<#${giveaway.channel_id}>`, inline: true },
        { name: 'Host', value: `<@${giveaway.host_id}>`, inline: true },
        { name: 'Min invites', value: `${giveaway.min_invites || 0}`, inline: true },
        { name: 'Status', value: giveaway.status === 'ACTIVE' ? '🟢 ACTIVE' : '🔴 ENDED', inline: true },
        { name: 'Ends', value: giveaway.status === 'ACTIVE' ? `<t:${Math.floor(giveaway.ends_at / 1000)}:R>` : 'Ended', inline: true },
        { name: '\u200b', value: '\u200b', inline: false },
        { name: 'Real entries', value: `${entries.length}`, inline: true },
        { name: 'Fake boost', value: `+${fakeBoost}`, inline: true },
        { name: 'Shown count', value: `${totalShown}`, inline: true },
        { name: 'Current winner(s)', value: giveaway.winner_ids?.join(', ') || '*none picked yet*', inline: false }
      )
      .setFooter({ text: `Giveaway ID: ${giveaway.message_id}` })
      .setTimestamp();

    const row1 = new ActionRowBuilder().addComponents(
      new ButtonBuilder().setCustomId(`gpanel_pick:${giveaway.message_id}`).setLabel('🎲 Pick Random Winner').setStyle(ButtonStyle.Danger),
      new ButtonBuilder().setCustomId(`gpanel_manual:${giveaway.message_id}`).setLabel('👑 Choose Winner Manually').setStyle(ButtonStyle.Primary),
      new ButtonBuilder().setCustomId(`gpanel_fakeset:${giveaway.message_id}`).setLabel('📊 Set Fake Count').setStyle(ButtonStyle.Secondary)
    );
    const row2 = new ActionRowBuilder().addComponents(
      new ButtonBuilder().setCustomId(`gpanel_participants:${giveaway.message_id}`).setLabel('📋 View Participants').setStyle(ButtonStyle.Secondary),
      new ButtonBuilder().setCustomId(`gpanel_end:${giveaway.message_id}`).setLabel('⏹️ End Now').setStyle(ButtonStyle.Danger),
      new ButtonBuilder().setCustomId(`gpanel_reroll:${giveaway.message_id}`).setLabel('🔄 Reroll Random').setStyle(ButtonStyle.Success)
    );

    return { embeds: [embed], components: [row1, row2] };
  }
};
