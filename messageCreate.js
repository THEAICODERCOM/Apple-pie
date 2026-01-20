const { Events } = require('discord.js');
const { processMessage } = require('../modules/messageIntelligence');
const { analyzeToxicity } = require('../modules/silentModeration');

module.exports = {
    name: Events.MessageCreate,
    async execute(message) {
        // Ignore bots and DMs
        if (message.author.bot || !message.guild) return;

        // 1. Extract metadata and anonymized insights
        try {
            processMessage(message);
        } catch (error) {
            console.error('Error in message intelligence:', error);
        }

        // 2. Toxicity analysis (silent)
        try {
            analyzeToxicity(message);
        } catch (error) {
            console.error('Error in toxicity analysis:', error);
        }

        // No raw content is stored. Only metadata and keywords are processed in the modules.
    },
};
