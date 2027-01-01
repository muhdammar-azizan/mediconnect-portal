const app = require('./app');
const env = require('./config/env');

// Listen on localhost by default; Nginx forwards public traffic to the app
app.listen(env.port, env.host, (error) => {
  if (error) {
    throw error;
  }
  console.log(`Server running on ${env.appUrl}`);
});
