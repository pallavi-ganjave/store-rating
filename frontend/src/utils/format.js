// 4.25 -> "4.3", null -> "No ratings yet"
export function formatRating(rating) {
  return rating === null || rating === undefined ? 'No ratings yet' : Number(rating).toFixed(1);
}

const ROLE_NAMES = { admin: 'Admin', user: 'Normal User', owner: 'Store Owner' };

export function formatRole(role) {
  return ROLE_NAMES[role] || role;
}

export function formatDate(date) {
  return new Date(date).toLocaleDateString(undefined, { day: 'numeric', month: 'short', year: 'numeric' });
}
