const THEME_KEY = "player_theme";

export function setTheme(theme) {
  const t = theme === "stealth" ? "stealth" : "dark-neon";
  document.body.classList.toggle("theme-stealth", t === "stealth");
  document.body.classList.toggle("theme-dark-neon", t === "dark-neon");
  localStorage.setItem(THEME_KEY, t);
}

export function getInitialTheme() {
  return localStorage.getItem(THEME_KEY) || "dark-neon";
}