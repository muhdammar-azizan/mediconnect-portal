const required = ['SESSION_SECRET', 'OIDC_DOMAIN_URL', 'OIDC_CLIENT_ID', 'OIDC_CLIENT_SECRET', 'DB_USER', 'DB_PASSWORD', 'DB_CONNECT_STRING'];
const missing = required.filter((name) => !process.env[name]);

if (missing.length > 0) {
  throw new Error(`Missing environment variables: ${missing.join(', ')}. See .env.example.`);
}

const appUrl = (process.env.APP_URL || 'http://localhost:3000').replace(/\/$/, '');

module.exports = {
  appUrl,
  isHttps: appUrl.startsWith('https://'),
  port: Number(process.env.PORT) || 3000,
  host: process.env.HOST || '127.0.0.1',
  sessionSecret: process.env.SESSION_SECRET,
  oidc: {
    domainUrl: process.env.OIDC_DOMAIN_URL.replace(/\/$/, ''),
    clientId: process.env.OIDC_CLIENT_ID,
    clientSecret: process.env.OIDC_CLIENT_SECRET,
    scopes: process.env.OIDC_SCOPES || 'openid profile email groups',
  },
  aiMode: process.env.AI_MODE === 'oci' ? 'oci' : 'mock',
  compartmentId: process.env.OCI_COMPARTMENT_ID || undefined,
};
