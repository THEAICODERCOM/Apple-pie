const { SlashCommandBuilder, EmbedBuilder, PermissionFlagsBits } = require('discord.js');
const { getStats } = require('../modules/messageIntelligence');

module.exports = {
    data: new SlashCommandBuilder()
        .setName('sic-stats')
        .setDescription('Get general server health and engagement statistics')
        .setDefaultMemberPermissions(PermissionFlagsBits.Administrator),
    async execute(interaction) {
        if (interaction.user.id !== process.env.OWNER_ID) {
            return interaction.reply({ content: 'Owner only command.', ephemeral: true });
        }

        const stats = await getStats(interaction.guild.id);
        
        if (!stats || stats.length === 0) {
            return interaction.reply({ content: 'Not enough data collected yet.', ephemeral: true });
        }

        const totalMessages = stats.reduce((acc, s) => acc + s.count, 0);
        const peakHour = stats[0].hour;

        const embed = new EmbedBuilder()
            .setTitle('📊 Server Intelligence: Stats')
            .setColor(0x00AE86)
            .addFields(
                { name: 'Total Messages Tracked', value: `${totalMessages}`, inline: true },
                { name: 'Peak Activity Hour', value: `${peakHour}:00`, inline: true },
                { name: 'Average Sentiment', value: `${(stats.reduce((acc, s) => acc + s.avg_sentiment, 0) / stats.length).toFixed(2)}`, inline: true }
            )
            .setTimestamp();

        await interaction.reply({ embeds: [embed], ephemeral: true });
    },
};
