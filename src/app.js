const path = require('node:path');
const express = require('express');

const app = express();

app.disable('x-powered-by');
app.set('view engine', 'ejs');
app.set('views', path.join(__dirname, 'views'));

app.use(express.static(path.join(__dirname, 'public')));
app.use(express.urlencoded({ extended: false }));

// Used to confirm the server is running
app.get('/health', (req, res) => {
  res.json({ status: 'ok' });
});

module.exports = app;
