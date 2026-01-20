const { run, all, get } = require('../database/db');
const { hashId } = require('../utils/privacy');

async function logBalanceChange(guildId, userId, amount, reason) {
    try {
        await run(`
            INSERT INTO economy_stats (guild_id, user_id_hash, balance_change, reason)
            VALUES (?, ?, ?, ?)
        `, [guildId, hashId(userId), amount, reason]);
    } catch (err) {
        console.error('Balance log failed:', err);
    }

    if (Math.abs(amount) > 10000) {
        return { anomaly: true, type: 'Large Transaction', amount };
    }
    return { anomaly: false };
}

async function getEconomyReport(guildId) {
    try {
        const stats = await get(`
            SELECT 
                SUM(balance_change) as total_inflation,
                AVG(ABS(balance_change)) as avg_transaction,
                COUNT(*) as transaction_count
            FROM economy_stats
            WHERE guild_id = ?
        `, [guildId]);

        const hoarders = await all(`
            SELECT user_id_hash, SUM(balance_change) as total
            FROM economy_stats
            WHERE guild_id = ?
            GROUP BY user_id_hash
            ORDER BY total DESC
            LIMIT 5
        `, [guildId]);

        return { stats: stats || {}, hoarders: hoarders || [] };
    } catch (err) {
        console.error('Economy report failed:', err);
        return { stats: {}, hoarders: [] };
    }
}

module.exports = {
    logBalanceChange,
    getEconomyReport
};
