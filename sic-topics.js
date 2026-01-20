const { SlashCommandBuilder, EmbedBuilder, PermissionFlagsBits } = require('discord.js');
const { getTopTopics } = require('../modules/messageIntelligence');

module.exports = {
    data: new SlashCommandBuilder()
        .setName('sic-topics')
        .setDescription('Get top topics and keywords discussed in the server')
        .setDefaultMemberPermissions(PermissionFlagsBits.Administrator),
    async execute(interaction) {
        if (interaction.user.id !== process.env.OWNER_ID) {
            return interaction.reply({ content: 'Owner only command.', ephemeral: true });
        }

        const topics = await getTopTopics(interaction.guild.id);
        
        if (!topics || topics.length === 0) {
            return interaction.reply({ content: 'No topics detected yet.', ephemeral: true });
        }

        const topicList = topics.map(t => `• **${t.keyword}** (${t.count} times)`).join('\n');

        const embed = new EmbedBuilder()
            .setTitle('🗣️ Server Intelligence: Top Topics')
            .setColor(0x3498DB)
            .setDescription(topicList)
            .setFooter({ text: 'Keywords are extracted anonymously without storing raw messages.' })
            .setTimestamp();

        await interaction.reply({ embeds: [embed], ephemeral: true });
    },
};
