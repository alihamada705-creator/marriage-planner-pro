/**
 * theme.js — Dark/Light theme + font-family preference.
 * Applied synchronously on load (before paint) using getSync so there is no
 * flash of the wrong theme.
 * @module theme
 */
import { getSync, setSync } from './storage.js';

const THEME_KEY = 'theme';
const FONT_KEY = 'font';
const FONTS = {
  cairo: "'Cairo', sans-serif",
  tajawal: "'Tajawal', sans-serif",
  ibm: "'IBM Plex Sans Arabic', sans-serif",
};

/** Apply the saved (or system-preferred) theme to <html data-theme="">. */
export function applyInitialTheme(){
  const saved = getSync(THEME_KEY);
  const theme = saved || (window.matchMedia?.('(prefers-color-scheme: dark)').matches ? 'dark' : 'light');
  document.documentElement.setAttribute('data-theme', theme);

  const font = getSync(FONT_KEY) || 'tajawal';
  document.documentElement.style.setProperty('--font-body', FONTS[font] || FONTS.tajawal);
}

/** @returns {'light'|'dark'} current active theme */
export function getTheme(){
  return document.documentElement.getAttribute('data-theme') === 'dark' ? 'dark' : 'light';
}

/** Toggle between light and dark, persist the choice. */
export function toggleTheme(){
  const next = getTheme() === 'dark' ? 'light' : 'dark';
  document.documentElement.setAttribute('data-theme', next);
  setSync(THEME_KEY, next);
  return next;
}

/** Set the body font family preference. @param {'cairo'|'tajawal'|'ibm'} key */
export function setFont(key){
  document.documentElement.style.setProperty('--font-body', FONTS[key] || FONTS.tajawal);
  setSync(FONT_KEY, key);
}
