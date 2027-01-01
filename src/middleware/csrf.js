const crypto = require('node:crypto');

function matches(a, b) {
  const left = Buffer.from(String(a || ''));
  const right = Buffer.from(String(b || ''));
  return left.length === right.length && left.length > 0 && crypto.timingSafeEqual(left, right);
}

function csrf(req, res, next) {
  // Only signed-in sessions (or a rejected login that can sign out) have forms
  if (req.session.user || req.session.idToken) {
    req.session.csrfToken ||= crypto.randomBytes(32).toString('hex');
    res.locals.csrfToken = req.session.csrfToken;
  }
  if (['GET', 'HEAD', 'OPTIONS'].includes(req.method)) return next();
  if (matches(req.body?._csrf, req.session.csrfToken)) return next();
  res.status(403).render('error', { title: 'Request rejected', message: 'The form expired. Go back, reload and try again.' });
}

module.exports = csrf;
