const fs = require('fs');
const path = require('path');
const Database = require('better-sqlite3');

const dbFilePath = path.join(__dirname, 'gameDB.sqlite');

function setupDB() {
    const dbExists = fs.existsSync(dbFilePath);
    const db = new Database(dbFilePath);

    if (!dbExists) {
        db.exec(`
            CREATE TABLE IF NOT EXISTS settings (
                key TEXT PRIMARY KEY,
                value TEXT
            );
            CREATE TABLE IF NOT EXISTS players (
                id INTEGER PRIMARY KEY AUTOINCREMENT,
                name TEXT NOT NULL
            );
            CREATE TABLE IF NOT EXISTS game (
                id INTEGER PRIMARY KEY CHECK (id = 1),
                gameStarted INTEGER DEFAULT 0
            );
            INSERT INTO game (id, gameStarted) VALUES (1, 0);
        `);
        console.log('Database initialized.');
    } else {
        console.log('Database already exists.');
    }

    db.close();
}

async function startGame(client) {
    const db = new Database(dbFilePath);

    const row = db.prepare('SELECT value FROM settings WHERE key = ?').get('uhc_channel_id');
    if (!row) {
        console.log('UHC channel not set in the database.');
        db.close();
        return;
    }
    const channelId = row.value;

    const channel = await client.channels.fetch(channelId);
    if (!channel) {
        console.log('Channel not found.');
        db.close();
        return;
    }

    const sentMessage = await channel.send('Game started!');
    db.prepare('INSERT OR REPLACE INTO settings (key, value) VALUES (?, ?)').run('last_game_message_id', sentMessage.id);

    db.close();
    console.log('Game started and message sent!');
}

module.exports = {
    setupDB,
    startGame
};