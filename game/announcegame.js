const { getUHCChannelId } = require('../settings');
const { Client, ChannelType } = require('discord.js');
const client = new Client({ intents: [] });

let announcementMessageId = null;

async function postOrUpdateGameAnnouncement(state) {
    const channelId = await getUHCChannelId();
    if (!channelId) return;
    const channel = await client.channels.fetch(channelId);
    if (!channel || channel.type !== ChannelType.GuildText) return;

    let content = '';
    if (state === 'before') {
        const game = await getUpcomingGame();
        content = `@UHC Competitive
        **A new competitive UHC match is scheduled!**
**Competitive Match #${game.number} (${game.mode})**

Starting Time: <t:${Math.floor(game.startTime/1000)}:R>
Online Players: ${game.playerCount}`;
    } else if (state === 'during') {
        const game = await getCurrentGame();
        content = `@UHC Competitive

**Competitive Match #${game.number} (${game.mode})**

Match In Progress (${game.remainingPlayers}/${game.totalPlayers} Remaining)

Kills:
1. ${game.topKills[0]}
2. ${game.topKills[1]}
3. ${game.topKills[2]}`;
    } else if (state === 'after') {
        const game = await getLastGame();
        content = `@UHC Competitive

**Competitive Match #${game.number} (${game.mode})**

Match Ended (${game.totalPlayers} Players)

Results:
1. ${game.results[0]}
2. ${game.results[1]}
3. ${game.results[2]}

Top Kills:
1. ${game.topKills[0]}
2. ${game.topKills[1]}
3. ${game.topKills[2]}

Top Damager:
1. ${game.topDamagers[0]}
2. ${game.topDamagers[1]}
3. ${game.topDamagers[2]}

Top Miners:
1. ${game.topMiners[0]}
2. ${game.topMiners[1]}
3. ${game.topMiners[2]}`;
    }

    if (announcementMessageId) {
        try {
            const msg = await channel.messages.fetch(announcementMessageId);
            await msg.edit(content);
        } catch {
            const msg = await channel.send(content);
            announcementMessageId = msg.id;
        }
    } else {
        const msg = await channel.send(content);
        announcementMessageId = msg.id;
    }
}

module.exports.postOrUpdateGameAnnouncement = postOrUpdateGameAnnouncement;