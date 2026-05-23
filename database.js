# 🤖 Lifesteal Rewards Bot

A full-featured Discord bot with giveaways, tickets, welcome messages, auto-role, reaction roles, and more.

## 📋 Commands

| Command | Description | Permission |
|---|---|---|
| `/ping` | Check bot latency | Everyone |
| `/afk [reason]` | Mark yourself AFK | Everyone |
| `/avatar [user]` | Show a user's avatar | Everyone |
| `/serverinfo` | Show server info | Everyone |
| `/say <message>` | Make bot say something | Manage Messages |
| `/suggest <text>` | Post a suggestion | Everyone |
| `/embed <title> <desc>` | Post custom embed | Manage Messages |
| `/giveaway` | Start a giveaway | Manage Server |
| `/ticketpanel` | Post ticket panel | Administrator |
| `/add <user>` | Add user to ticket | Manage Channels |
| `/close` | Close current ticket | Everyone |
| `/welcome set/clear/test` | Manage welcome messages | Manage Server |
| `/autorole set/clear/view` | Manage auto-role | Manage Roles |
| `/inviterole add/remove/list` | Manage invite milestones | Manage Server |
| `/reactionrole add/remove/list` | Manage reaction roles | Manage Roles |

## 🚀 Setup

### 1. Install Node.js
Download and install Node.js 18+ from https://nodejs.org

### 2. Set your bot token
**Option A:** Set environment variable:
```bash
# Windows
set BOT_TOKEN=your_token_here

# Mac/Linux
export BOT_TOKEN=your_token_here
```

**Option B:** Edit `config.js` and paste your token there.

### 3. Install dependencies
```bash
npm install
```

### 4. Run the bot
```bash
node index.js
```

### 5. Required Bot Permissions
When inviting the bot, make sure it has:
- Send Messages
- Embed Links
- Add Reactions
- Manage Channels (for tickets)
- Manage Roles (for auto-role / reaction roles)
- Read Message History
- Use Application Commands

Enable these **Privileged Gateway Intents** in the Discord Developer Portal:
- ✅ SERVER MEMBERS INTENT
- ✅ MESSAGE CONTENT INTENT

## 🎉 Giveaway Control Panel

When a giveaway is active, click **⚙️ Control Panel** (staff only) to:
- Pick a random winner
- Choose a winner manually
- Set a fake entry count
- View all participants
- End the giveaway early
- Reroll the winner

## 📁 Data Storage
All data is stored in `data/db.json` — no external database required!

## 🔒 Security
- **NEVER share your bot token publicly!**
- Regenerate it at https://discord.com/developers/applications if compromised
