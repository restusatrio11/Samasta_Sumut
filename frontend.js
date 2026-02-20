/**
 * Helper to construct the login URL.
 * Safe for use in browsers (no Node.js dependencies).
 * 
 * @param {string} ssoUrl - The base URL of the SSO server (e.g., https://sso.bps.sumut.go.id).
 * @param {string} redirectUrl - The URL to redirect back to after login.
 * @returns {string} The full login URL.
 */
function getLoginUrl(ssoUrl, redirectUrl) {
    if (!ssoUrl) throw new Error('SSO URL is required');
    
    // Ensure ssoUrl does not end with a slash for cleaner concatenation if needed, 
    // though URL constructor handles it well. 
    // We'll use simple string manipulation for maximum compatibility.
    
    const baseUrl = ssoUrl.replace(/\/$/, '');
    const encodedRedirect = encodeURIComponent(redirectUrl);
    
    // Assuming the SSO endpoint uses a query parameter 'redirect' 
    // Adjust this if your SSO uses a specific path like /login?redirect=...
    return `${baseUrl}/?redirect=${encodedRedirect}`;
}

module.exports = {
    getLoginUrl
};
