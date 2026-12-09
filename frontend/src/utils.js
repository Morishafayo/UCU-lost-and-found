export const API_ORIGIN = import.meta.env.VITE_API_URL || 'http://localhost:5000';

// Where each kind of user lands after logging in
export const homeFor = (user) => (user?.role === 'admin' ? '/admin' : '/dashboard');

export function photoUrl(filename) {
  return filename ? `${API_ORIGIN}/uploads/${filename}` : null;
}

// "2026-12-02" -> "2 Dec 2026" (no time-zone surprises)
export function formatDate(value) {
  if (!value) return '';
  const text = String(value);
  const date = new Date(text.length === 10 ? `${text}T00:00:00` : text);
  return date.toLocaleDateString('en-GB', { day: 'numeric', month: 'short', year: 'numeric' });
}

// Turns a failed request into a message a person can understand
export function errorMessage(err, fallback = 'Something went wrong. Please try again.') {
  if (!err.response) return 'Cannot reach the server. Check your connection and try again.';
  return err.response.data?.message || err.response.data?.error || fallback;
}