class ValidationError extends Error {}

function text(body, name, { label, max = 200, required = true } = {}) {
  const value = typeof body[name] === 'string' ? body[name].trim() : '';
  if (required && !value) throw new ValidationError(`${label || name} is required.`);
  if (value.length > max) throw new ValidationError(`${label || name} must be at most ${max} characters.`);
  return value;
}

function email(body, name) {
  const value = text(body, name, { label: 'Email', max: 254 }).toLowerCase();
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(value)) throw new ValidationError('Enter a valid email address.');
  return value;
}

const isDate = (value) =>
  /^\d{4}-\d{2}-\d{2}$/.test(value) && !Number.isNaN(Date.parse(value)) &&
  new Date(value).toISOString().startsWith(value);

function date(body, name, label) {
  const value = text(body, name, { label });
  if (!isDate(value)) throw new ValidationError(`${label} is not a valid date.`);
  return value;
}

const id = (value) => (/^[1-9]\d{0,11}$/.test(String(value)) ? Number(value) : null);

module.exports = { ValidationError, text, email, date, isDate, id };
