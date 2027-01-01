const path = require('node:path');
const express = require('express');
const helmet = require('helmet');
const session = require('express-session');
const env = require('./config/env');
const OracleSessionStore = require('./config/session-store');
const csrf = require('./middleware/csrf');
const { loadUser, requireAuth, requireRole } = require('./middleware/auth');
const { notFound, errorHandler } = require('./middleware/errors');
const { formatDateTime } = require('./utils/time');

const app = express();

app.disable('x-powered-by');
app.set('view engine', 'ejs');
app.set('views', path.join(__dirname, 'views'));
// Nginx terminates HTTPS in front of the app
app.set('trust proxy', 1);

app.use(
  helmet({
    contentSecurityPolicy: {
      directives: {
        // Logout posts to the portal and is then redirected to OCI
        formAction: ["'self'", 'https://*.oraclecloud.com'],
        upgradeInsecureRequests: env.isHttps ? [] : null,
      },
    },
  })
);
app.use(express.static(path.join(__dirname, 'public')));
app.use('/fonts', express.static(path.join(path.dirname(require.resolve('@fontsource/noto-sans/package.json')), 'files')));

// Used to confirm the server is running
app.get('/health', (req, res) => {
  res.json({ status: 'ok' });
});

app.use(express.urlencoded({ extended: false, limit: '20kb' }));
app.use(
  session({
    name: 'mediconnect.sid',
    secret: env.sessionSecret,
    store: new OracleSessionStore(),
    resave: false,
    saveUninitialized: false,
    cookie: { httpOnly: true, sameSite: 'lax', secure: env.isHttps, maxAge: 60 * 60 * 1000 },
  })
);

// The browser follows a redirect at once, so the session must be stored before it is sent
app.use((req, res, next) => {
  const redirect = res.redirect.bind(res);
  res.redirect = (url) => {
    const { session } = req;
    if (!session || !(session.flash || session.user || session.oidc)) return redirect(url);
    session.save((error) => (error ? next(error) : redirect(url)));
  };
  next();
});

app.use((req, res, next) => {
  res.locals.user = null;
  res.locals.csrfToken = '';
  res.locals.search = '';
  res.locals.path = req.path;
  res.locals.formatDateTime = formatDateTime;
  res.locals.flash = req.session.flash || null;
  delete req.session.flash;
  next();
});
app.use(loadUser);
app.use(csrf);

app.use(require('./routes/public'));
app.use(require('./routes/auth'));
app.use('/appointments', requireAuth, require('./routes/appointments'));
app.use('/patients', requireRole('PROVIDER'), require('./routes/patients'));
app.use('/providers', requireRole('PROVIDER'), require('./routes/providers'));
app.use('/schedule', requireRole('PROVIDER'), require('./routes/schedule'));
app.use('/profile', requireRole('PATIENT'), require('./routes/profile'));

app.use(notFound);
app.use(errorHandler);

module.exports = app;
