const client = require('openid-client');
const env = require('../config/env');

const redirectUri = `${env.appUrl}/auth/callback`;
let configPromise;

// Metadata is loaded manually because the Oracle issuer differs from the domain URL
async function loadConfig() {
  const response = await fetch(`${env.oidc.domainUrl}/.well-known/openid-configuration`);
  if (!response.ok) {
    throw new Error(`OpenID discovery failed with status ${response.status}`);
  }
  const metadata = await response.json();
  const config = new client.Configuration(
    metadata,
    env.oidc.clientId,
    undefined,
    client.ClientSecretBasic(env.oidc.clientSecret)
  );
  // Verify the ID token signature against the JWKS
  client.enableNonRepudiationChecks(config);
  return config;
}

function getConfig() {
  if (!configPromise) {
    configPromise = loadConfig().catch((error) => {
      configPromise = undefined;
      throw error;
    });
  }
  return configPromise;
}

async function startLogin() {
  const config = await getConfig();
  const checks = {
    verifier: client.randomPKCECodeVerifier(),
    state: client.randomState(),
    nonce: client.randomNonce(),
  };
  const url = client.buildAuthorizationUrl(config, {
    redirect_uri: redirectUri,
    scope: env.oidc.scopes,
    state: checks.state,
    nonce: checks.nonce,
    code_challenge: await client.calculatePKCECodeChallenge(checks.verifier),
    code_challenge_method: 'S256',
  });
  return { url: url.href, checks };
}

async function finishLogin(originalUrl, checks) {
  const config = await getConfig();
  const tokens = await client.authorizationCodeGrant(config, new URL(originalUrl, env.appUrl), {
    pkceCodeVerifier: checks.verifier,
    expectedState: checks.state,
    expectedNonce: checks.nonce,
    idTokenExpected: true,
  });
  const claims = tokens.claims();
  const userInfo = await client.fetchUserInfo(config, tokens.access_token, claims.sub);
  return { claims: { ...claims, ...userInfo }, idToken: tokens.id_token };
}

async function logoutUrl(idToken) {
  const config = await getConfig();
  return client.buildEndSessionUrl(config, {
    id_token_hint: idToken,
    post_logout_redirect_uri: `${env.appUrl}/`,
  }).href;
}

module.exports = { startLogin, finishLogin, logoutUrl };
