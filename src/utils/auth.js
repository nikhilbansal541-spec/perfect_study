const USERS_KEY = 'studyhub-users';
const CURRENT_USER_KEY = 'studyhub-current-user';
const THEME_KEY = 'studyhub-theme';

export function readJSON(key, fallback) {
  try {
    const value = window.localStorage.getItem(key);
    return value ? JSON.parse(value) : fallback;
  } catch {
    return fallback;
  }
}

export async function hashPassword(password) {
  if (window.crypto?.subtle && typeof window.TextEncoder !== 'undefined') {
    const bytes = new TextEncoder().encode(password);
    const digest = await window.crypto.subtle.digest('SHA-256', bytes);
    return Array.from(new Uint8Array(digest))
      .map((byte) => byte.toString(16).padStart(2, '0'))
      .join('');
  }

  // Fallback for local demo environments without Web Crypto.
  let hash = 0;
  for (let index = 0; index < password.length; index += 1) {
    hash = ((hash << 5) - hash + password.charCodeAt(index)) | 0;
  }
  return `fallback-${Math.abs(hash).toString(16)}`;
}

export function getStoredUsers() {
  return readJSON(USERS_KEY, []);
}

export function saveStoredUsers(users) {
  window.localStorage.setItem(USERS_KEY, JSON.stringify(users));
}

export function getCurrentUser() {
  return readJSON(CURRENT_USER_KEY, null);
}

export function saveCurrentUser(user) {
  if (user) {
    window.localStorage.setItem(CURRENT_USER_KEY, JSON.stringify(user));
  } else {
    window.localStorage.removeItem(CURRENT_USER_KEY);
  }
}

export function getStoredTheme() {
  return window.localStorage.getItem(THEME_KEY) === 'dark' ? 'dark' : 'light';
}

export function saveStoredTheme(theme) {
  window.localStorage.setItem(THEME_KEY, theme);
}
