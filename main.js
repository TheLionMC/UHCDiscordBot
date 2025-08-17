const { Client, GatewayIntentBits } = require('discord.js');
const Database = require('better-sqlite3');

require('dotenv').config();

const client = new Client({
    intents: [
        GatewayIntentBits.Guilds,
        GatewayIntentBits.GuildMessages,
        GatewayIntentBits.MessageContent
    ]
});

client.once('ready', () => {
    console.log(`Logged in as ${client.user.tag}!`);
});

client.on('messageCreate', message => {
    if (message.author.bot) return;

    if (message.content === '!ping') {
        message.channel.send('Pong!');
    }
});
const db = new Database('uhcdiscordbot.db');

db.prepare(`
    CREATE TABLE IF NOT EXISTS commands (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        name TEXT UNIQUE,
        description TEXT
    )
`).run();

client.on('interactionCreate', async interaction => {
    if (!interaction.isChatInputCommand()) return;

    if (interaction.commandName === 'commands') {
        const rows = db.prepare('SELECT name, description FROM commands').all();
        if (rows.length === 0) {
            await interaction.reply('No commands registered in the database.');
        } else {
            const list = rows.map(cmd => `/${cmd.name}: ${cmd.description}`).join('\n');
            await interaction.reply(`Registered commands:\n${list}`);
        }
    }
});

client.once('ready', async () => {
    const data = [{
        name: 'commands',
        description: 'List all registered commands from the database'
    }];
    await client.application.commands.set(data);
});
client.login(process.env.DISCORD_TOKEN);