const { ValidationError } = require('./validate');

// Turns expected errors into a message for the user; anything else is re-thrown
function friendlyError(error, messages = {}) {
  if (error instanceof ValidationError) return error.message;
  if (error.errorNum === 1) return messages.duplicate || 'This record already exists.';
  if (error.errorNum === 2292) return messages.inUse || 'This record is still in use.';
  throw error;
}

function flash(req, type, message) {
  req.session.flash = { type, message };
}

module.exports = { friendlyError, flash };
