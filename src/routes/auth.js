const router = require('express').Router();
const oidc = require('../services/oidc');
const accounts = require('../services/accounts');

router.get('/login', (req, res) => {
  if (req.user) return res.redirect('/dashboard');
  res.render('login', { title: 'Log in' });
});

router.get('/auth/login', async (req, res) => {
  const { url, checks } = await oidc.startLogin();
  req.session.oidc = checks;
  res.redirect(url);
});

const regenerate = (req) =>
  new Promise((resolve, reject) => req.session.regenerate((error) => (error ? reject(error) : resolve())));

router.get('/auth/callback', async (req, res) => {
  const checks = req.session.oidc;
  if (!checks) return res.redirect('/login');
  delete req.session.oidc;

  let result;
  try {
    result = await oidc.finishLogin(req.originalUrl, checks);
  } catch (error) {
    console.error('Login failed:', error.message, error.cause?.message || '');
    return res.status(401).render('error', { title: 'Login failed', message: 'We could not sign you in. Please try again.' });
  }

  const role = accounts.roleFromClaims(result.claims);
  const id = role ? await accounts.linkAccount(role, result.claims) : null;

  await regenerate(req);
  req.session.idToken = result.idToken;

  if (!id) {
    req.session.csrfToken = require('node:crypto').randomBytes(32).toString('hex');
    res.locals.csrfToken = req.session.csrfToken;
    return res.status(403).render('error', {
      title: 'Access denied',
      message: role
        ? 'Your account is not linked to a portal record. Ask your clinic to add your email.'
        : 'Your account must belong to exactly one role group.',
      showSignOut: true,
    });
  }
  req.session.user = { role, id };
  res.redirect('/dashboard');
});

router.post('/auth/logout', async (req, res) => {
  const { idToken } = req.session;
  let target = '/';
  try {
    if (idToken) target = await oidc.logoutUrl(idToken);
  } catch (error) {
    console.error('Could not build the logout URL:', error.message);
  }
  req.session.destroy(() => {
    res.clearCookie('mediconnect.sid');
    res.redirect(target);
  });
});

module.exports = router;
