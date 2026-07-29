/**
 * helpers.js — small, pure, reusable utility functions.
 * No side effects, no DOM globals besides explicit params.
 * @module helpers
 */

const ARABIC_DIGITS = ['٠','١','٢','٣','٤','٥','٦','٧','٨','٩'];

/**
 * Convert a number/string to Eastern Arabic numerals for display.
 * @param {number|string} n
 * @returns {string}
 */
export function toArabicNumber(n){
  return String(n).replace(/\d/g, d => ARABIC_DIGITS[+d]);
}

/**
 * Clamp a number between min and max.
 * @param {number} n @param {number} min @param {number} max
 */
export function clamp(n, min, max){ return Math.max(min, Math.min(max, n)); }

/**
 * Format an ISO date string as a full Arabic date.
 * @param {string} isoDate e.g. "2026-08-01"
 */
export function formatArabicDate(isoDate){
  if(!isoDate) return '';
  const d = new Date(isoDate + 'T00:00:00');
  return d.toLocaleDateString('ar-EG', { weekday:'long', year:'numeric', month:'long', day:'numeric' });
}

/**
 * Add N days to an ISO date string and return a new ISO date string.
 * @param {string} isoDate @param {number} days
 */
export function addDays(isoDate, days){
  const d = new Date(isoDate + 'T00:00:00');
  d.setDate(d.getDate() + days);
  return d.toISOString().slice(0,10);
}

/**
 * Compute which plan-day number (1-180) corresponds to "today", given a start date.
 * @param {string|null} startDate
 * @returns {number|null} 1-180, or null if not started / no start date set
 */
export function currentPlanDay(startDate){
  if(!startDate) return null;
  const start = new Date(startDate + 'T00:00:00');
  const diff = Math.floor((Date.now() - start.getTime()) / 86400000) + 1;
  if(diff < 1) return null;
  return clamp(diff, 1, 180);
}

/** Debounce a function call. @param {Function} fn @param {number} ms */
export function debounce(fn, ms = 300){
  let t;
  return (...args) => {
    clearTimeout(t);
    t = setTimeout(() => fn(...args), ms);
  };
}

/** Shorthand querySelector. @param {string} sel @param {ParentNode} [root] */
export function qs(sel, root = document){ return root.querySelector(sel); }
/** Shorthand querySelectorAll → real array. @param {string} sel @param {ParentNode} [root] */
export function qsa(sel, root = document){ return Array.from(root.querySelectorAll(sel)); }

/**
 * Create a DOM element with attributes/children in one call.
 * @param {string} tag
 * @param {Object} [attrs]
 * @param {Array<Node|string>} [children]
 */
export function el(tag, attrs = {}, children = []){
  const node = document.createElement(tag);
  for(const [k,v] of Object.entries(attrs)){
    if(k === 'class') node.className = v;
    else if(k === 'html') node.innerHTML = v;
    else if(k.startsWith('on') && typeof v === 'function') node.addEventListener(k.slice(2), v);
    else node.setAttribute(k, v);
  }
  for(const child of children){
    node.appendChild(typeof child === 'string' ? document.createTextNode(child) : child);
  }
  return node;
}

/** Sum numeric field of an object map. @param {Object} map @param {string} field */
export function sumField(map, field){
  return Object.values(map || {}).reduce((acc, row) => acc + (Number(row?.[field]) || 0), 0);
}
