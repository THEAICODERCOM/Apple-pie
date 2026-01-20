const { SlashCommandBuilder, EmbedBuilder, PermissionFlagsBits } = require('discord.js');
const { getEconomyReport } = require('../modules/economyGuardian');

module.exports = {
    data: new SlashCommandBuilder()
        .setName('sic-economy')
        .setDescription('Analyze economy health, inflation, and hoarding')
        .setDefaultMemberPermissions(PermissionFlagsBits.Administrator),
    async execute(interaction) {
        if (interaction.user.id !== process.env.OWNER_ID) {
            return interaction.reply({ content: 'Owner only command.', ephemeral: true });
        }

        const economy = await getEconomyReport(interaction.guild.id);

        const hoarderList = economy.hoarders.length > 0 
            ? economy.hoarders.map(h => `User Hash \`${h.user_id_hash}\`: ${h.total.toLocaleString()}`).join('\n')
            : 'No data available';

        const embed = new EmbedBuilder()
            .setTitle('💰 Server Intelligence: Economy Guardian')
            .setColor(0x2ECC71)
            .addFields(
                { name: 'Total Inflation/Deflation', value: `${(economy.stats.total_inflation || 0).toLocaleString()}`, inline: true },
                { name: 'Avg Transaction Size', value: `${(economy.stats.avg_transaction || 0).toFixed(2)}`, inline: true },
                { name: 'Top Hoarders', value: hoarderList }
            )
            .setTimestamp();

        await interaction.reply({ embeds: [embed], ephemeral: true });
    },
};
