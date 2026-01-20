const { SlashCommandBuilder, EmbedBuilder, PermissionFlagsBits } = require('discord.js');
const { getModAnalytics } = require('../modules/silentModeration');

module.exports = {
    data: new SlashCommandBuilder()
        .setName('sic-mod')
        .setDescription('View moderation effectiveness and toxicity analytics')
        .setDefaultMemberPermissions(PermissionFlagsBits.Administrator),
    async execute(interaction) {
        if (interaction.user.id !== process.env.OWNER_ID) {
            return interaction.reply({ content: 'Owner only command.', ephemeral: true });
        }

        const modData = await getModAnalytics(interaction.guild.id);

        const embed = new EmbedBuilder()
            .setTitle('🛡️ Server Intelligence: Silent Moderation')
            .setColor(0xE74C3C)
            .addFields(
                { name: 'Average Toxicity Probability', value: `${(modData.avg_toxicity || 0).toFixed(2)}`, inline: true },
                { name: 'Total Toxicity Flags', value: `${modData.total_flags || 0}`, inline: true }
            )
            .setDescription('Raid detection is active in the background. High-velocity joins will be logged.')
            .setTimestamp();

        await interaction.reply({ embeds: [embed], ephemeral: true });
    },
};
