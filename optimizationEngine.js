const { getStats } = require('./messageIntelligence');

async function generateSuggestions(guildId) {
    const stats = await getStats(guildId);
    if (!stats || stats.length === 0) return ["Not enough data to generate suggestions yet."];

    const suggestions = [];
    const peakHour = stats[0].hour;
    suggestions.push(`Peak activity detected at ${peakHour}:00. Consider scheduling events or announcements around this time.`);

    const hours = stats.map(s => s.hour);
    const deadZones = [];
    for (let i = 0; i < 24; i++) {
        if (!hours.includes(i)) deadZones.push(i);
    }
    
    if (deadZones.length > 0) {
        suggestions.push(`Dead zones detected at hours: ${deadZones.slice(0, 3).join(', ')}. Consider automated engagement posts or mini-games during these times.`);
    }

    const avgSentiment = stats.reduce((acc, s) => acc + s.avg_sentiment, 0) / stats.length;
    if (avgSentiment < 0) {
        suggestions.push("Overall sentiment is slightly negative. Consider a 'positivity' event or checking in with active members.");
    } else if (avgSentiment > 0.5) {
        suggestions.push("High positive engagement! Great time to launch new features or community initiatives.");
    }

    return suggestions;
}

function predictGrowth(guildId) {
    return {
        trend: 'stable',
        confidence: 'low',
        insight: 'More historical data needed for accurate growth prediction.'
    };
}

module.exports = {
    generateSuggestions,
    predictGrowth
};
