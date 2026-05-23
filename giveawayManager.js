const { PermissionFlagsBits, EmbedBuilder, ActionRowBuilder, ButtonBuilder, ButtonStyle, ModalBuilder, TextInputBuilder, TextInputStyle } = require('discord.js');
const db = require('../database');
const gm = require('./giveawayManager');

module.exports = async function handleButton(interaction, action, args, client) {
  // ---- GIVEAWAY ENTER ----
  if (action === 'giveaway_enter') {
    const msgId = args[0];
    const giveaways = db.getTable('giveaways');
    const idx = giveaways.findIndex(g => g.message_id === msgId);
    if (idx < 0) return interaction.reply({ content: '❌ Giveaway not found.', ephemeral: true });
    const g = giveaways[idx];
    if (g.status !== 'ACTIVE') return interaction.reply({ content: '❌ This giveaway has ended.', ephemeral: true });

    if (g.entries.includes(interaction.user.id)) {
      // Remove entry (toggle)
      giveaways[idx].entries = g.entries.filter(id => id !== interaction.user.id);
      db.setTable('giveaways', giveaways);
      await interaction.reply({ content: '🚪 You have left the giveaway.', ephemeral: true });
    } else {
      giveaways[idx].entries.push(interaction.user.id);
      db.setTable('giveaways', giveaways);
      await interaction.reply({ content: `🎉 You have entered the giveaway for **${g.prize}**! Good luck!`, ephemeral: true });
    }

    // Update entry count on embed
    try {
      const channel = await interaction.guild.channels.fetch(g.channel_id);
      const msg = await channel.messages.fetch(msgId);
      const embed = msg.embeds[0];
      if (embed) {
        const { EmbedBuilder } = require('discord.js');
        const updated = EmbedBuilder.from(embed);
        const fields = embed.fields.map(f => f.name === '🎟️ Entries' ? { ...f, value: `${giveaways[idx].entries.length + (g.fake_boost || 0)}` } : f);
        updated.setFields(fields);
        await msg.edit({ embeds: [updated] });
      }
    } catch {}
    return;
  }

  // ---- GIVEAWAY CONTROL PANEL ----
  if (action === 'giveaway_panel') {
    if (!interaction.member.permissions.has(PermissionFlagsBits.ManageGuild)) {
      return interaction.reply({ content: '❌ You need Manage Server permission.', ephemeral: true });
    }
    const msgId = args[0];
    const giveaway = db.getTable('giveaways').find(g => g.message_id === msgId);
    if (!giveaway) return interaction.reply({ content: '❌ Giveaway not found.', ephemeral: true });
    return interaction.reply({ ...gm.buildControlPanel(giveaway), ephemeral: true });
  }

  // ---- PANEL: PICK RANDOM ----
  if (action === 'gpanel_pick') {
    if (!interaction.member.permissions.has(PermissionFlagsBits.ManageGuild)) return interaction.reply({ content: '❌ No permission.', ephemeral: true });
    const g = db.getTable('giveaways').find(g => g.message_id === args[0]);
    if (!g || !g.entries.length) return interaction.reply({ content: '❌ No entries yet.', ephemeral: true });
    const winner = g.entries[Math.floor(Math.random() * g.entries.length)];
    return interaction.reply({ content: `🎲 Random winner picked: <@${winner}>`, ephemeral: true });
  }

  // ---- PANEL: END NOW ----
  if (action === 'gpanel_end') {
    if (!interaction.member.permissions.has(PermissionFlagsBits.ManageGuild)) return interaction.reply({ content: '❌ No permission.', ephemeral: true });
    const giveaways = db.getTable('giveaways');
    const g = giveaways.find(g => g.message_id === args[0]);
    if (!g) return interaction.reply({ content: '❌ Not found.', ephemeral: true });
    g.ends_at = Date.now() - 1;
    db.setTable('giveaways', giveaways);
    await gm.endGiveaway(client, g);
    return interaction.reply({ content: '✅ Giveaway ended!', ephemeral: true });
  }

  // ---- PANEL: REROLL ----
  if (action === 'gpanel_reroll') {
    if (!interaction.member.permissions.has(PermissionFlagsBits.ManageGuild)) return interaction.reply({ content: '❌ No permission.', ephemeral: true });
    const g = db.getTable('giveaways').find(g => g.message_id === args[0]);
    if (!g || !g.entries.length) return interaction.reply({ content: '❌ No entries.', ephemeral: true });
    const winner = g.entries[Math.floor(Math.random() * g.entries.length)];
    return interaction.reply({ content: `🔄 Rerolled! New winner: <@${winner}>`, ephemeral: true });
  }

  // ---- PANEL: PARTICIPANTS ----
  if (action === 'gpanel_participants') {
    if (!interaction.member.permissions.has(PermissionFlagsBits.ManageGuild)) return interaction.reply({ content: '❌ No permission.', ephemeral: true });
    const g = db.getTable('giveaways').find(g => g.message_id === args[0]);
    if (!g) return interaction.reply({ content: '❌ Not found.', ephemeral: true });
    const list = g.entries.length ? g.entries.map((id, i) => `${i + 1}. <@${id}>`).join('\n') : '*No participants yet*';
    return interaction.reply({ content: `**Participants (${g.entries.length}):**\n${list}`, ephemeral: true });
  }

  // ---- PANEL: SET FAKE COUNT ----
  if (action === 'gpanel_fakeset') {
    if (!interaction.member.permissions.has(PermissionFlagsBits.ManageGuild)) return interaction.reply({ content: '❌ No permission.', ephemeral: true });
    const modal = new ModalBuilder()
      .setCustomId(`modal_fakeset:${args[0]}`)
      .setTitle('Set Fake Entry Count');
    const input = new TextInputBuilder()
      .setCustomId('fake_count')
      .setLabel('Fake boost count (added to shown count)')
      .setStyle(TextInputStyle.Short)
      .setPlaceholder('e.g. 50')
      .setRequired(true);
    modal.addComponents(new ActionRowBuilder().addComponents(input));
    return interaction.showModal(modal);
  }

  // ---- TICKET CLOSE ----
  if (action === 'ticket_close') {
    const tickets = db.getTable('tickets');
    const ticket = tickets.find(t => t.channel_id === interaction.channel.id);
    if (!ticket) return interaction.reply({ content: '❌ Not a ticket channel.', ephemeral: true });

    const row = new ActionRowBuilder().addComponents(
      new ButtonBuilder().setCustomId(`ticket_confirm_close:${interaction.channel.id}`).setLabel('✅ Confirm Close').setStyle(ButtonStyle.Danger),
      new ButtonBuilder().setCustomId('ticket_cancel_close').setLabel('❌ Cancel').setStyle(ButtonStyle.Secondary)
    );
    return interaction.reply({ content: '⚠️ Are you sure you want to close this ticket?', components: [row], ephemeral: true });
  }

  if (action === 'ticket_confirm_close') {
    await interaction.reply({ content: '🔒 Closing ticket...', ephemeral: true });
    setTimeout(() => interaction.channel.delete().catch(() => {}), 3000);
    const tickets = db.getTable('tickets');
    const idx = tickets.findIndex(t => t.channel_id === interaction.channel.id);
    if (idx >= 0) { tickets[idx].status = 'closed'; db.setTable('tickets', tickets); }
    return;
  }

  if (action === 'ticket_cancel_close') return interaction.reply({ content: '❌ Cancelled.', ephemeral: true });

  // ---- OPEN TICKET ----
  if (action === 'open_ticket') {
    const existing = db.getTable('tickets').find(t => t.user_id === interaction.user.id && t.guild_id === interaction.guild.id && t.status === 'open');
    if (existing) return interaction.reply({ content: `❌ You already have an open ticket: <#${existing.channel_id}>`, ephemeral: true });

    const category = interaction.channel.parent;
    const ticketCh = await interaction.guild.channels.create({
      name: `ticket-${interaction.user.username}`,
      parent: category || null,
      permissionOverwrites: [
        { id: interaction.guild.id, deny: [PermissionFlagsBits.ViewChannel] },
        { id: interaction.user.id, allow: [PermissionFlagsBits.ViewChannel, PermissionFlagsBits.SendMessages] },
      ]
    });

    const embed = new EmbedBuilder()
      .setColor('#5865F2')
      .setTitle('🎫 Support Ticket')
      .setDescription(`Hello <@${interaction.user.id}>! Staff will be with you shortly.\n\nDescribe your issue and we'll get back to you.`)
      .setTimestamp();

    const row = new ActionRowBuilder().addComponents(
      new ButtonBuilder().setCustomId('ticket_close').setLabel('🔒 Close Ticket').setStyle(ButtonStyle.Danger)
    );
    await ticketCh.send({ embeds: [embed], components: [row] });

    const tickets = db.getTable('tickets');
    tickets.push({ channel_id: ticketCh.id, user_id: interaction.user.id, guild_id: interaction.guild.id, status: 'open', created_at: Date.now() });
    db.setTable('tickets', tickets);

    return interaction.reply({ content: `✅ Ticket created: ${ticketCh}`, ephemeral: true });
  }
};
