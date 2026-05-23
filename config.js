const { SlashCommandBuilder, PermissionFlagsBits } = require('discord.js');
const db = require('../../database');

module.exports = {
  data: new SlashCommandBuilder()
    .setName('inviterole')
    .setDescription('Manage invite milestone roles')
    .setDefaultMemberPermissions(PermissionFlagsBits.ManageGuild)
    .addSubcommand(sub => sub.setName('add').setDescription('Add a milestone')
      .addIntegerOption(o => o.setName('invites').setDescription('Number of invites needed').setRequired(true))
      .addRoleOption(o => o.setName('role').setDescription('Role to reward').setRequired(true)))
    .addSubcommand(sub => sub.setName('remove').setDescription('Remove a milestone')
      .addIntegerOption(o => o.setName('invites').setDescription('Invite count of milestone to remove').setRequired(true)))
    .addSubcommand(sub => sub.setName('list').setDescription('List milestones')),
  async execute(interaction) {
    const sub = interaction.options.getSubcommand();
    const inviteroles = db.getTable('inviteroles');
    const guildRoles = inviteroles.filter(r => r.guild_id === interaction.guild.id);

    if (sub === 'add') {
      const invites = interaction.options.getInteger('invites');
      const role = interaction.options.getRole('role');
      inviteroles.push({ guild_id: interaction.guild.id, invites, role_id: role.id });
      db.setTable('inviteroles', inviteroles);
      return interaction.reply({ content: `✅ Milestone added: ${invites} invites → ${role}`, ephemeral: true });
    }

    if (sub === 'remove') {
      const invites = interaction.options.getInteger('invites');
      db.setTable('inviteroles', inviteroles.filter(r => !(r.guild_id === interaction.guild.id && r.invites === invites)));
      return interaction.reply({ content: `✅ Removed milestone for ${invites} invites.`, ephemeral: true });
    }

    if (sub === 'list') {
      if (!guildRoles.length) return interaction.reply({ content: '❌ No milestones set.', ephemeral: true });
      const list = guildRoles.sort((a, b) => a.invites - b.invites).map(r => `**${r.invites} invites** → <@&${r.role_id}>`).join('\n');
      return interaction.reply({ content: `**Invite Milestones:**\n${list}`, ephemeral: true });
    }
  }
};
