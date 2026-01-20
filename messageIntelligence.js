const natural = require('natural');
const { run, all, get } = require('../database/db');
const { hashId } = require('../utils/privacy');

const analyzer = new natural.SentimentAnalyzer("English", natural.PorterStemmer, "afinn");
const tokenizer = new natural.WordTokenizer();

// Batching for high performance
let messageBatch = [];
const BATCH_SIZE = 50;
const BATCH_TIMEOUT = 5000;

async function flushBatch() {
    if (messageBatch.length === 0) return;

    const currentBatch = [...messageBatch];
    messageBatch = [];

    try {
        // Use a recursive function to process the batch sequentially in sqlite3
        for (const item of currentBatch) {
            const { guild_id, channel_id, user_id_hash, hour, day_of_week, sentiment, token_length, uniqueKeywords } = item;
            
            await run(`
                INSERT INTO message_stats (guild_id, channel_id, user_id_hash, hour, day_of_week, sentiment_score, word_count)
                VALUES (?, ?, ?, ?, ?, ?, ?)
            `, [guild_id, channel_id, user_id_hash, hour, day_of_week, sentiment, token_length]);
            
            for (const kw of uniqueKeywords) {
                await run(`
                    INSERT INTO topics (guild_id, keyword, count, last_seen)
                    VALUES (?, ?, 1, (strftime('%Y-%m-%d %H:%M:%S', 'now')))
                    ON CONFLICT(guild_id, keyword) DO UPDATE SET
                        count = count + 1,
                        last_seen = (strftime('%Y-%m-%d %H:%M:%S', 'now'))
                `, [guild_id, kw]);
            }
        }
    } catch (err) {
        console.error('Batch flush failed:', err);
    }
}

setInterval(flushBatch, BATCH_TIMEOUT);

function processMessage(message) {
    if (message.author.bot) return;

    setImmediate(() => {
        const content = message.content;
        const tokens = tokenizer.tokenize(content.toLowerCase());
        const sentiment = analyzer.getSentiment(tokens) || 0;
        
        const stopWords = natural.stopwords;
        const keywords = tokens.filter(word => 
            word.length > 3 && !stopWords.includes(word)
        );

        const now = new Date();
        const hour = now.getHours();
        const dayOfWeek = now.getDay();
        const uniqueKeywords = [...new Set(keywords)].slice(0, 3);

        messageBatch.push({
            guild_id: message.guild.id,
            channel_id: message.channel.id,
            user_id_hash: hashId(message.author.id),
            hour,
            day_of_week,
            sentiment,
            token_length: tokens.length,
            uniqueKeywords
        });

        if (messageBatch.length >= BATCH_SIZE) {
            flushBatch();
        }
    });
}

async function getStats(guildId) {
    return await all(`
        SELECT 
            COUNT(*) as total_messages,
            AVG(sentiment_score) as avg_sentiment,
            hour,
            COUNT(*) as count
        FROM message_stats
        WHERE guild_id = ?
        GROUP BY hour
        ORDER BY count DESC
    `, [guildId]);
}

async function getTopTopics(guildId, limit = 10) {
    return await all(`
        SELECT keyword, count
        FROM topics
        WHERE guild_id = ?
        ORDER BY count DESC
        LIMIT ?
    `, [guildId, limit]);
}

module.exports = {
    processMessage,
    getStats,
    getTopTopics
};
