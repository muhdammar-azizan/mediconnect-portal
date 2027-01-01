const { text, date, ValidationError } = require('./validate');
const { today } = require('./time');

// Shared by the provider's patient form and the patient's own profile
function readPatient(body) {
  const dateOfBirth = date(body, 'dateOfBirth', 'Date of birth');
  if (dateOfBirth > today()) throw new ValidationError('Date of birth cannot be in the future.');
  return {
    fullName: text(body, 'fullName', { label: 'Full name', max: 120 }),
    phone: text(body, 'phone', { label: 'Phone', max: 20 }),
    dateOfBirth,
  };
}

module.exports = readPatient;
