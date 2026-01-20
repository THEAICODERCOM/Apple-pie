const { run, get } = require('../database/db');
const { hashId } = require('../utils/privacy');

const toxicKeywords = ['spam', 'raid', 'attack', 'scam', 'nuke'];

async function analyzeToxicity(message) {
    if (message.author.bot) return 0;

    const content = message.content.toLowerCase();
    let score = 0;

    toxicKeywords.forEach(word => {
        if (content.includes(word)) score += 0.2;
    });

    if (content.length > 1000) score += 0.3;

    if (score > 0) {
        try {
            await run(`
                INSERT INTO moderation_logs (guild_id, user_id_hash, toxicity_score)
                VALUES (?, ?, ?)
            `, [message.guild.id, hashId(message.author.id), score]);
        } catch (err) {
            console.error('Toxicity log failed:', err);
        }
    }

    return score;
}

async function detectRaid(guildId, userId) {
    try {
        await run(`
            INSERT INTO join_logs (guild_id, user_id_hash)
            VALUES (?, ?)
        `, [guildId, hashId(userId)]);

        const recentJoins = await get(`
            SELECT COUNT(*) as count
            FROM join_logs
            WHERE guild_id = ? AND timestamp > datetime('now', '-1 minute')
        `, [guildId]);

        return recentJoins.count > 5;
    } catch (err) {
        console.error('Raid detection failed:', err);
        return false;
    }
}

async function getModAnalytics(guildId) {
    try {
        return await get(`
            SELECT 
                AVG(toxicity_score) as avg_toxicity,
                COUNT(*) as total_flags
            FROM moderation_logs
            WHERE guild_id = ?
        `, [guildId]);
    } catch (err) {
        console.error('Mod analytics failed:', err);
        return { avg_toxicity: 0, total_flags: 0 };
    }
}

module.exports = {
    analyzeToxicity,
    detectRaid,
    getModAnalytics
};
