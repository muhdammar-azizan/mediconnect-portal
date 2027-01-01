const accounts = require('../services/accounts');

// The profile is read from the database on every request, so deleted users lose access
async function loadUser(req, res, next) {
  const current = req.session.user;
  if (!current) return next();

  const profile = await accounts.findProfile(current.role, current.id);
  if (!profile) {
    return req.session.destroy(() => res.redirect('/login'));
  }
  req.user = { ...profile, role: current.role };
  res.locals.user = req.user;
  next();
}

function requireAuth(req, res, next) {
  if (!req.user) return res.redirect('/login');
  res.set('Cache-Control', 'no-store');
  next();
}

const requireRole = (role) => [
  requireAuth,
  (req, res, next) => {
    if (req.user.role !== role) {
      return res.status(403).render('error', { title: 'Access denied', message: 'Your role cannot open this page.' });
    }
    next();
  },
];

module.exports = { loadUser, requireAuth, requireRole };
