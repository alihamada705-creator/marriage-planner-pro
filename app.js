/**
 * app.js — Runs on every page. Injects the shared navigation shell,
 * wires up theme/menu controls, and registers the service worker.
 * Import this once, at the top of each page's own module script.
 * @module app
 */
import { applyInitialTheme, toggleTheme, getTheme } from './theme.js';
import { highlightActiveNav } from './router.js';
import { el } from './helpers.js';

const NAV_ITEMS = [
  { href:'dashboard.html', icon:'fa-solid fa-gauge-high', label:'اللوحة الرئيسية' },
  { href:'calendar.html',  icon:'fa-solid fa-calendar-days', label:'التقويم' },
  { href:'day.html',       icon:'fa-solid fa-list-check', label:'خطة اليوم' },
  { href:'prayer.html',    icon:'fa-solid fa-mosque', label:'الصلاة' },
  { href:'quran.html',     icon:'fa-solid fa-book-quran', label:'القرآن' },
  { href:'finance.html',   icon:'fa-solid fa-sack-dollar', label:'المال' },
  { href:'goals.html',     icon:'fa-solid fa-bullseye', label:'الأهداف' },
  { href:'reports.html',   icon:'fa-solid fa-chart-pie', label:'التقارير' },
  { href:'backup.html',    icon:'fa-solid fa-cloud-arrow-up', label:'النسخ الاحتياطي' },
  { href:'settings.html',  icon:'fa-solid fa-gear', label:'الإعدادات' },
];

function renderNav(){
  const slot = document.getElementById('app-nav-slot');
  if(!slot) return;

  const nav = el('nav', { class:'app-nav', id:'appNav' }, [
    el('a', { href:'dashboard.html', class:'brand' }, [
      el('div', { class:'mark' }, ['١٨٠']),
      el('div', {}, [
        el('div', { class:'name' }, ['مخطط الزواج']),
        el('div', { class:'tag' }, ['Marriage Planner Pro']),
      ]),
    ]),
    el('ul', { class:'nav-links' }, NAV_ITEMS.map(item =>
      el('li', {}, [
        el('a', { href:item.href, class:'nav-link' }, [
          el('i', { class:item.icon }), el('span', {}, [item.label]),
        ]),
      ])
    )),
    el('div', { class:'nav-footer' }, [
      el('button', { class:'btn btn-ghost', id:'themeToggleBtn', type:'button' }, [
        el('i', { class:'fa-solid fa-circle-half-stroke' }), ' الوضع الليلي/النهاري',
      ]),
    ]),
  ]);

  slot.appendChild(nav);
  slot.appendChild(el('div', { class:'nav-scrim', id:'navScrim' }));
  highlightActiveNav();
}

function renderMobileBar(){
  const slot = document.getElementById('mobile-bar-slot');
  if(!slot) return;
  slot.appendChild(el('div', { class:'mobile-bar' }, [
    el('button', { id:'menuBtn', 'aria-label':'القائمة', type:'button' }, [ el('i', { class:'fa-solid fa-bars' }) ]),
    el('div', { class:'brand' }, [ el('div', { class:'mark' }, ['١٨٠']) ]),
    el('button', { id:'themeToggleBtnMobile', 'aria-label':'الوضع الليلي', type:'button' }, [ el('i', { class:'fa-solid fa-circle-half-stroke' }) ]),
  ]));
}

function wireInteractions(){
  const menuBtn = document.getElementById('menuBtn');
  const nav = document.getElementById('appNav');
  const scrim = document.getElementById('navScrim');
  function closeMenu(){ nav?.classList.remove('open'); scrim?.classList.remove('show'); }
  function openMenu(){ nav?.classList.add('open'); scrim?.classList.add('show'); }
  menuBtn?.addEventListener('click', openMenu);
  scrim?.addEventListener('click', closeMenu);

  function syncThemeIcon(){
    const dark = getTheme() === 'dark';
    document.querySelectorAll('#themeToggleBtn i, #themeToggleBtnMobile i').forEach(i => {
      i.className = dark ? 'fa-solid fa-sun' : 'fa-solid fa-moon';
    });
  }
  document.getElementById('themeToggleBtn')?.addEventListener('click', () => { toggleTheme(); syncThemeIcon(); });
  document.getElementById('themeToggleBtnMobile')?.addEventListener('click', () => { toggleTheme(); syncThemeIcon(); });
  syncThemeIcon();
}

function registerServiceWorker(){
  if('serviceWorker' in navigator){
    window.addEventListener('load', () => {
      navigator.serviceWorker.register('service-worker.js').catch(() => {
        /* offline support degrades gracefully if registration fails */
      });
    });
  }
}

/** Call once per page, before other page-specific modules run. */
export function bootstrapApp(){
  applyInitialTheme(); // sync — avoids theme flash
  document.addEventListener('DOMContentLoaded', () => {
    renderNav();
    renderMobileBar();
    wireInteractions();
  });
  registerServiceWorker();
}

bootstrapApp();
