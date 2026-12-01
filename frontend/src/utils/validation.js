// Same rules as the backend (backend/src/validators/rules.js)

export function checkName(name) {
  const length = name.trim().length;
  if (length < 20 || length > 60) return 'Name must be between 20 and 60 characters';
  return '';
}

export function checkEmail(email) {
  const looksLikeEmail = /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.trim());
  if (!looksLikeEmail) return 'Please enter a valid email';
  return '';
}

export function checkAddress(address) {
  if (!address.trim()) return 'Address is required';
  if (address.trim().length > 400) return 'Address can be at most 400 characters';
  return '';
}

export function checkPassword(password) {
  if (password.length < 8 || password.length > 16) return 'Password must be 8 to 16 characters';
  if (!/[A-Z]/.test(password)) return 'Password must have at least one uppercase letter';
  if (!/[^A-Za-z0-9]/.test(password)) return 'Password must have at least one special character';
  return '';
}

// Runs the given checks and returns only the fields that have errors,
// e.g. checkForm(values, { name: checkName })  ->  { name: 'Name must be...' }
export function checkForm(values, checks) {
  const errors = {};
  for (const [field, check] of Object.entries(checks)) {
    const message = check(values[field] || '');
    if (message) errors[field] = message;
  }
  return errors;
}
