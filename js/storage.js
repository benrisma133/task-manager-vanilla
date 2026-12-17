const THEME_KEY = "task-manager-theme";
const SESSION_KEY = "task-manager-session-active";

export function getSavedTheme() {
  const theme = localStorage.getItem(THEME_KEY);
  return theme === "light" ? "light" : "dark";
}

export function saveTheme(theme) {
  localStorage.setItem(THEME_KEY, theme);
}

export function hasActiveSession() {
  return sessionStorage.getItem(SESSION_KEY) === "1";
}

export function markSessionActive() {
  sessionStorage.setItem(SESSION_KEY, "1");
}
