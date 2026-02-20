const { verify } = require('./index'); // Update import to be more explicit if desired, or keep as is.
const { getLoginUrl } = require('./frontend'); // Test frontend helper too
const crypto = require('crypto');
const jwt = require('jsonwebtoken');

// --- SIMULATE SERVER CONFIG ---
const ENCRYPTION_KEY = Buffer.from("12345678901234567890123456789012"); // 32 bytes
const IV = Buffer.from("1234567890123456"); // 16 bytes
const JWT_SECRET = "rahasia_negara_test";

// --- CLIENT CONFIG (Must match server) ---
const clientConfig = {
    encryptionKey: ENCRYPTION_KEY,
    iv: IV,
    jwtSecret: JWT_SECRET
};

// --- SIMULATE SERVER SIDE TOKEN GENERATION ---
function generateToken(payload) {
    // 1. Create JWT
    const token = jwt.sign(payload, JWT_SECRET, { expiresIn: '1h' });
    console.log("Original JWT:", token);

    // 2. Encrypt JWT
    const cipher = crypto.createCipheriv("aes-256-cbc", ENCRYPTION_KEY, IV);
    const encrypted = Buffer.concat([cipher.update(token), cipher.final()]);
    
    const encryptedTokenObj = {
        iv: IV.toString("hex"),
        data: encrypted.toString("hex"),
    };

    return JSON.stringify(encryptedTokenObj);
}

// --- TEST EXECUTION ---
console.log("Starting SSO Client Test...");

try {
    const mockUser = {
        username: "testuser",
        email: "test@bps.go.id",
        role: "admin"
    };

    console.log("Mock User Data:", mockUser);

    // 1. Generate encrypted token (Simulating SSO Server)
    const encryptedToken = generateToken(mockUser);
    console.log("Encrypted Token (from SSO):", encryptedToken);

    // 2. Verify token (Using Client Package)
    console.log("Verifying token with sso-sumut-client...");
    const verifiedData = verify(encryptedToken, clientConfig);

    console.log("Verification Result:", verifiedData);

    // 3. Validation
    if (verifiedData.username === mockUser.username && verifiedData.email === mockUser.email) {
        console.log("SUCCESS: Token verified correctly!");
    } else {
        console.error("FAILED: Decoded data does not match mock data.");
        process.exit(1);
    }

    // 4. Frontend Helper Test
    console.log("Testing Frontend Helper...");
    const loginUrl = getLoginUrl("https://sso.test", "https://myapp.com/cb");
    if (loginUrl === "https://sso.test/?redirect=https%3A%2F%2Fmyapp.com%2Fcb") {
        console.log("SUCCESS: Login URL generated correctly!");
    } else {
        console.error("FAILED: Login URL mismatch:", loginUrl);
        process.exit(1);
    }

} catch (error) {
    console.error("TEST FAILED with error:", error.message);
    process.exit(1);
}
