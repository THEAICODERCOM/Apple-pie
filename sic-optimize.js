const { SlashCommandBuilder, EmbedBuilder, PermissionFlagsBits } = require('discord.js');
const { generateSuggestions, predictGrowth } = require('../modules/optimizationEngine');

module.exports = {
    data: new SlashCommandBuilder()
        .setName('sic-optimize')
        .setDescription('Generate actionable suggestions to optimize engagement')
        .setDefaultMemberPermissions(PermissionFlagsBits.Administrator),
    async execute(interaction) {
        if (interaction.user.id !== process.env.OWNER_ID) {
            return interaction.reply({ content: 'Owner only command.', ephemeral: true });
        }

        const suggestions = await generateSuggestions(interaction.guild.id);
        const growth = predictGrowth(interaction.guild.id);

        const embed = new EmbedBuilder()
            .setTitle('🚀 Server Intelligence: Optimization Engine')
            .setColor(0xF1C40F)
            .addFields(
                { name: 'Actionable Suggestions', value: suggestions.map(s => `✅ ${s}`).join('\n') },
                { name: 'Growth Prediction', value: `Trend: ${growth.trend}\nInsight: ${growth.insight}` }
            )
            .setTimestamp();

        await interaction.reply({ embeds: [embed], ephemeral: true });
    },
};
