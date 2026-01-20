const sqlite3 = require('sqlite3').verbose();
const path = require('path');
require('dotenv').config();

const dbPath = process.env.DATABASE_PATH || path.join(__dirname, 'sic_database.db');
const db = new sqlite3.Database(dbPath);

// Performance: Enable WAL mode and other optimizations
db.serialize(() => {
    db.run('PRAGMA journal_mode = WAL');
    db.run('PRAGMA synchronous = NORMAL');
});

// Helper to run queries with promises
const run = (sql, params = []) => {
    return new Promise((resolve, reject) => {
        db.run(sql, params, function (err) {
            if (err) reject(err);
            else resolve(this);
        });
    });
};

const get = (sql, params = []) => {
    return new Promise((resolve, reject) => {
        db.get(sql, params, (err, row) => {
            if (err) reject(err);
            else resolve(row);
        });
    });
};

const all = (sql, params = []) => {
    return new Promise((resolve, reject) => {
        db.all(sql, params, (err, rows) => {
            if (err) reject(err);
            else resolve(rows);
        });
    });
};

// Initialize tables
async function initDB() {
    try {
        await run(`
            CREATE TABLE IF NOT EXISTS message_stats (
                id INTEGER PRIMARY KEY AUTOINCREMENT,
                guild_id TEXT NOT NULL,
                channel_id TEXT NOT NULL,
                user_id_hash TEXT NOT NULL,
                timestamp DATETIME DEFAULT (strftime('%Y-%m-%d %H:%M:%S', 'now')),
                hour INTEGER,
                day_of_week INTEGER,
                sentiment_score REAL,
                word_count INTEGER
            )
        `);

        await run(`CREATE INDEX IF NOT EXISTS idx_message_stats_guild ON message_stats(guild_id)`);
        await run(`CREATE INDEX IF NOT EXISTS idx_message_stats_timestamp ON message_stats(timestamp)`);

        await run(`
            CREATE TABLE IF NOT EXISTS topics (
                id INTEGER PRIMARY KEY AUTOINCREMENT,
                guild_id TEXT NOT NULL,
                keyword TEXT NOT NULL,
                count INTEGER DEFAULT 1,
                last_seen DATETIME DEFAULT (strftime('%Y-%m-%d %H:%M:%S', 'now')),
                UNIQUE(guild_id, keyword)
            )
        `);

        await run(`CREATE INDEX IF NOT EXISTS idx_topics_guild_count ON topics(guild_id, count DESC)`);

        await run(`
            CREATE TABLE IF NOT EXISTS moderation_logs (
                id INTEGER PRIMARY KEY AUTOINCREMENT,
                guild_id TEXT NOT NULL,
                user_id_hash TEXT NOT NULL,
                toxicity_score REAL,
                timestamp DATETIME DEFAULT (strftime('%Y-%m-%d %H:%M:%S', 'now'))
            )
        `);

        await run(`
            CREATE TABLE IF NOT EXISTS economy_stats (
                id INTEGER PRIMARY KEY AUTOINCREMENT,
                guild_id TEXT NOT NULL,
                user_id_hash TEXT NOT NULL,
                balance_change REAL,
                reason TEXT,
                timestamp DATETIME DEFAULT (strftime('%Y-%m-%d %H:%M:%S', 'now'))
            )
        `);

        await run(`
            CREATE TABLE IF NOT EXISTS join_logs (
                id INTEGER PRIMARY KEY AUTOINCREMENT,
                guild_id TEXT NOT NULL,
                user_id_hash TEXT NOT NULL,
                timestamp DATETIME DEFAULT (strftime('%Y-%m-%d %H:%M:%S', 'now'))
            )
        `);

        console.log('Database initialized successfully with sqlite3.');
    } catch (err) {
        console.error('Database initialization failed:', err);
    }
}

// Data Retention Policy: Cleanup old records
async function cleanupOldData() {
    const thirtyDaysAgo = "datetime('now', '-30 days')";
    try {
        await run(`DELETE FROM message_stats WHERE timestamp < ${thirtyDaysAgo}`);
        await run(`DELETE FROM moderation_logs WHERE timestamp < ${thirtyDaysAgo}`);
        await run(`DELETE FROM join_logs WHERE timestamp < ${thirtyDaysAgo}`);
        await run(`DELETE FROM topics WHERE last_seen < datetime('now', '-90 days')`);
        console.log('Data retention policy applied.');
    } catch (err) {
        console.error('Cleanup failed:', err);
    }
}

// Run cleanup every 24 hours
setInterval(cleanupOldData, 24 * 60 * 60 * 1000);

module.exports = {
    db,
    initDB,
    run,
    get,
    all,
    cleanupOldData
};
