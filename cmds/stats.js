const { SlashCommandBuilder } = require('discord.js');
const { getPlayerStats, getUpcomingGame, getCurrentGame, getLastGame } = require('../uhcApi'); // You need to implement these API functions


module.exports = {
    data: new SlashCommandBuilder()
        .setName('stats')
        .setDescription('Shows a player’s profile with their UHC stats')
        .addStringOption(option =>
            option.setName('player')
                .setDescription('Minecraft username')
                .setRequired(true)
        ),
    async execute(interaction) {
        const player = interaction.options.getString('player');
        const stats = await getPlayerStats(player);
        if (!stats) {
            return interaction.reply({ content: `No stats found for **${player}**.`, ephemeral: true });
        }
        return interaction.reply({
            embeds: [{
                title: `${player}'s UHC Stats`,
                fields: [
                    { name: 'Wins', value: stats.wins.toString(), inline: true },
                    { name: 'Kills', value: stats.kills.toString(), inline: true },
                    { name: 'Games Played', value: stats.gamesPlayed.toString(), inline: true },
                    { name: 'KDR', value: stats.kdr.toFixed(2), inline: true },
                ],
                color: 0xFFD700
            }]
        });
    }
};
