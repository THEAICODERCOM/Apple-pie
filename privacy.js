const crypto = require('crypto');

/**
 * Anonymizes a Discord ID using HMAC-SHA256 with a salt.
 * This ensures analytics are not reversible to raw IDs without the salt.
 * @param {string} id - The Discord user/guild/channel ID.
 * @returns {string} - The hashed ID.
 */
function hashId(id) {
    const salt = process.env.ID_SALT || 'sic_default_salt_3921';
    return crypto.createHmac('sha256', salt).update(id).digest('hex').substring(0, 16);
}

module.exports = {
    hashId
};
