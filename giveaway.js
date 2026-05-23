// This file adds the reaction role event handlers
// Add these handlers in your index.js after the messageCreate handler

module.exports = function setupReactionRoles(client, db) {
  client.on('messageReactionAdd', async (reaction, user) => {
    if (user.bot) return;
    if (reaction.partial) { try { await reaction.fetch(); } catch { return; } }

    const rr = db.getTable('reactionroles').find(r => r.message_id === reaction.message.id && r.emoji === reaction.emoji.name);
    if (!rr) return;

    const guild = await client.guilds.fetch(rr.guild_id);
    const member = await guild.members.fetch(user.id).catch(() => null);
    if (!member) return;
    const role = guild.roles.cache.get(rr.role_id);
    if (role) member.roles.add(role).catch(() => {});
  });

  client.on('messageReactionRemove', async (reaction, user) => {
    if (user.bot) return;
    if (reaction.partial) { try { await reaction.fetch(); } catch { return; } }

    const rr = db.getTable('reactionroles').find(r => r.message_id === reaction.message.id && r.emoji === reaction.emoji.name);
    if (!rr) return;

    const guild = await client.guilds.fetch(rr.guild_id);
    const member = await guild.members.fetch(user.id).catch(() => null);
    if (!member) return;
    const role = guild.roles.cache.get(rr.role_id);
    if (role) member.roles.remove(role).catch(() => {});
  });
};
