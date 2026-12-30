const app = require('./app');

const port = Number(process.env.PORT) || 3000;
// Listen on localhost by default; Nginx forwards public traffic to the app
const host = process.env.HOST || '127.0.0.1';

app.listen(port, host, (error) => {
  if (error) {
    throw error;
  }
  console.log(`Server running on http://${host}:${port}`);
});
