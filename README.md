# Server Intelligence Core (SIC) 🤖📊

Server Intelligence Core (SIC) is a high-performance Discord bot engineered for server owners who need deep, actionable insights without compromising user privacy. SIC passively monitors server activity to extract metadata, sentiment, and patterns while strictly adhering to a "No Raw Content" storage policy.

## 🌟 Key Features

### 1. Message Intelligence
- **Passive Tracking**: Metadata-only ingestion (counts, timing, channel distribution).
- **Peak Hour Detection**: Identify exactly when your server is most active.
- **Topic Clustering**: Anonymized keyword extraction using Natural Language Processing (NLP).
- **Rolling Sentiment**: Numeric sentiment analysis to gauge community mood.

### 2. Optimization Engine
- **Engagement Patterns**: Analyze how users interact over time.
- **Actionable Suggestions**: AI-driven tips to boost server growth and engagement.
- **Predictive Analytics**: Churn and growth forecasting based on activity trends.

### 3. Silent Moderation
- **Toxicity Scoring**: Probability-based toxicity detection (silent logs).
- **Raid Protection**: High-velocity join detection and pattern recognition.
- **Mod Effectiveness**: Analytics on moderation patterns and server safety.

### 4. Economy Guardian
- **Inflation Modeling**: Track the flow of currency and detect hyperinflation.
- **Anomaly Detection**: Flag abnormal balance changes and suspicious transactions.
- **Hoarder Detection**: Identify users accumulating disproportionate wealth.

## 🛠 Tech Stack
- **Runtime**: Node.js (v16.11.0+)
- **Library**: discord.js v14
- **Database**: SQLite (better-sqlite3)
- **NLP**: Natural

## 🚀 Setup Instructions

1. **Clone & Install**
   ```bash
   npm install
   ```

2. **Configure Environment**
   Rename `.env.example` to `.env` and fill in your credentials:
   ```env
   DISCORD_TOKEN=your_bot_token
   CLIENT_ID=your_bot_client_id
   OWNER_ID=your_discord_id
   DATABASE_PATH=./src/database/sic_database.db
   ```

3. **Deploy Commands**
   Commands are automatically registered on startup.

4. **Run the Bot**
   ```bash
   node index.js
   ```

## 🔒 Privacy & GDPR
SIC is built with a **Privacy-First** architecture:
- **No Raw Messages**: Messages are processed in-memory and discarded. Only numeric scores and keywords are stored.
- **Owner-Only**: All analytics commands are restricted to the bot owner and server administrators.
- **Ephemeral Responses**: Command outputs are ephemeral (visible only to you).

## 📜 Slash Commands
- `/sic-stats`: General server health and engagement statistics.
- `/sic-topics`: Top topics and keywords discussed.
- `/sic-optimize`: Optimization suggestions and growth predictions.
- `/sic-mod`: Moderation effectiveness and toxicity logs.
- `/sic-economy`: Economy health, inflation, and hoarder reports.

---
*Built by Senior Discord Bot Engineer & Data Architect*
