export function timeAgo(timestamp) {
  if (!timestamp) return 'just now';
  const minutes = Math.floor((Date.now() - timestamp.toMillis()) / 60000);
  if (minutes < 1) return 'just now';
  if (minutes < 60) return `${minutes}m ago`;
  const hours = Math.floor(minutes / 60);
  return hours < 24 ? `${hours}h ago` : `${Math.floor(hours / 24)}d ago`;
}

export const STALE_AFTER_MS = 3 * 60 * 60 * 1000;
export const isStale = (checkIn) =>
  Boolean(checkIn.updatedAt) && Date.now() - checkIn.updatedAt.toMillis() > STALE_AFTER_MS;

export function errorMessage(error) {
  const messages = {
    'auth/invalid-credential': 'Wrong email or password.',
    'auth/email-already-in-use': 'That email already has an account.',
    'auth/weak-password': 'Use at least 6 characters.',
    'auth/invalid-email': 'That email address is not valid.',
    'auth/too-many-requests': 'Too many attempts. Wait a moment and try again.',
    'permission-denied': 'You do not have permission to do that.',
    'storage/unauthorized': 'Upload rejected. Use a PNG, JPG, WEBP or GIF under 3 MB.',
  };
  return messages[error?.code] ?? error?.message ?? 'Something went wrong.';
}
