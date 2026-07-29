/**
 * router.js — This is a classic multi-page app (each section is its own
 * HTML file), so "routing" here means: knowing which page is active for
 * nav highlighting, and reading/writing simple query-string state
 * (e.g. day.html?d=42) without a full SPA router.
 * @module router
 */

/** @returns {string} current page file name, e.g. "dashboard.html" */
export function currentPage(){
  const path = window.location.pathname.split('/').pop();
  return path === '' ? 'index.html' : path;
}

/** Mark the nav link matching the current page with .active. */
export function highlightActiveNav(){
  const page = currentPage();
  document.querySelectorAll('.nav-link').forEach(link => {
    const href = link.getAttribute('href');
    link.classList.toggle('active', href === page);
  });
}

/** @param {string} name @returns {string|null} */
export function getQueryParam(name){
  return new URLSearchParams(window.location.search).get(name);
}

/**
 * Navigate to a page, optionally with query params.
 * @param {string} page e.g. "day.html"
 * @param {Object<string,string|number>} [params]
 */
export function goTo(page, params = {}){
  const qs = new URLSearchParams(params).toString();
  window.location.href = qs ? `${page}?${qs}` : page;
}
