const { Events } = require('discord.js');
const { detectRaid } = require('../modules/silentModeration');

module.exports = {
    name: Events.GuildMemberAdd,
    async execute(member) {
        const isRaid = detectRaid(member.guild.id, member.user.id);
        
        if (isRaid) {
            console.log(`[RAID ALERT] Rapid join detected in guild: ${member.guild.name}`);
            // In a real scenario, this might trigger an owner-only alert or auto-lockdown
        }
    },
};
