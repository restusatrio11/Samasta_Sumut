const jwt = require('jsonwebtoken');
const crypto = require('crypto');

/**
 * Decrypts the encrypted JWT token using the shared encryption key and IV.
 * @param {string} encryptedString - The encrypted token string (JSON stringified {iv, data}).
 * @param {Buffer|string} encryptionKey - The 32-byte encryption key.
 * @param {Buffer|string} iv - The 16-byte initialization vector.
 * @returns {string} The decrypted JWT string.
 */
function decrypt(encryptedString, encryptionKey, iv) {
    try {
        let encryptedObj;
        try {
            encryptedObj = JSON.parse(encryptedString);
        } catch (e) {
            // Handle case where input might not be a valid JSON string
            throw new Error('Invalid encrypted token format');
        }

        if (!encryptedObj.iv || !encryptedObj.data) {
            throw new Error('Invalid encrypted token structure');
        }

        const decipher = crypto.createDecipheriv(
            "aes-256-cbc",
            Buffer.from(encryptionKey),
            Buffer.from(encryptedObj.iv, "hex")
        );

        const decrypted = Buffer.concat([
            decipher.update(Buffer.from(encryptedObj.data, "hex")),
            decipher.final(),
        ]);

        return decrypted.toString();
    } catch (error) {
        throw new Error('Decryption failed: ' + error.message);
    }
}

/**
 * Verifies the SSO token.
 * 
 * @param {string} token - The encrypted token received from SSO.
 * @param {object} config - Configuration object.
 * @param {string|Buffer} config.encryptionKey - The 32-byte encryption key.
 * @param {string|Buffer} config.iv - The 16-byte initialization vector.
 * @param {string} config.jwtSecret - The secret key used to sign the JWT.
 * @returns {object} The decoded user data payload if valid.
 * @throws {Error} If verification fails.
 */
function verify(token, config) {
    if (!token) throw new Error('Token is required');
    if (!config || !config.encryptionKey || !config.iv || !config.jwtSecret) {
        throw new Error('Invalid configuration. encryptionKey, iv, and jwtSecret are required.');
    }

    // 1. Decrypt the token
    const decryptedJwt = decrypt(token, config.encryptionKey, config.iv);

    // 2. Verify the JWT
    try {
        const decoded = jwt.verify(decryptedJwt, config.jwtSecret);
        return decoded;
    } catch (err) {
        throw new Error('JWT Verification failed: ' + err.message);
    }
}

module.exports = {
    verify,
    decrypt
};
