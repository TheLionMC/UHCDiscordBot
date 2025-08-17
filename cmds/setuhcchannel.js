const GuildConfig = require('../models/GuildConfig');

module.exports = {
    name: 'setuhcchannel',
    description: 'Sets the UHC channel for this server.',
    async execute(interaction) {
        const channel = interaction.options.getChannel('channel');
        if (!channel) {
            return interaction.reply({ content: 'Please specify a valid channel.', ephemeral: true });
        }
        if (channel.type !== 'GUILD_TEXT') {
            return interaction.reply({ content: 'You can only set a text channel as the UHC channel.', ephemeral: true });
        }
        await GuildConfig.findOneAndUpdate(
            { guildId: interaction.guild.id },
            { uhcChannelId: channel.id },
            { upsert: true, new: true }
        );

        return interaction.reply({ content: `UHC channel set to ${channel}.`, ephemeral: true });
    },

    options: [
        {
            name: 'channel',
            type: 7,
            description: 'The channel to set as UHC channel',
            required: true
        }
    ]
};
