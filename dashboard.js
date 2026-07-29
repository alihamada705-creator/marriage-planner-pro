/**
 * dashboard.js — Home page: where the person lands every day.
 * Reads the shared app state from storage.js and the plan engine from
 * tasks.js to render the "day X of 180" ring, quick stats, and recent
 * activity. No writes happen here except lazily initializing empty state.
 * @module dashboard
 */
import './app.js';
import { getItem, setItem } from './storage.js';
import { PHASES, phaseOf, tasksForDay, reminderFor } from './tasks.js';
import { toArabicNumber, currentPlanDay, formatArabicDate, el, qs, sumField } from './helpers.js';

const DEFAULT_STATE = { startDate:null, checks:{}, dayNotes:{}, finance:{}, juz:{} };

function isDayDone(state, day){
  const total = tasksForDay(day).length;
  const done = (state.checks[day] || []).filter(Boolean).length;
  return total > 0 && done === total;
}

function overallProgress(state){
  let done = 0;
  for(let d = 1; d <= 180; d++) if(isDayDone(state, d)) done++;
  return { done, pct: Math.round((done / 180) * 100) };
}

function renderRing(day, pct){
  const wrap = qs('#dayRing');
  if(!wrap) return;
  const r = 65, c = 2 * Math.PI * r;
  wrap.innerHTML = `
    <svg viewBox="0 0 150 150">
      <defs>
        <linearGradient id="ringGradient" x1="0" y1="0" x2="1" y2="1">
          <stop offset="0%" stop-color="var(--accent)"/>
          <stop offset="100%" stop-color="var(--primary)"/>
        </linearGradient>
      </defs>
      <circle class="ring-track" cx="75" cy="75" r="${r}"></circle>
      <circle class="ring-fill" cx="75" cy="75" r="${r}"
        stroke-dasharray="${c}" stroke-dashoffset="${c - (pct/100)*c}"></circle>
    </svg>
    <div class="ring-center">
      <div class="num">${toArabicNumber(day)}</div>
      <div class="lbl">من ١٨٠ يومًا</div>
    </div>`;
}

function statCard(icon, val, label){
  return el('div', { class:'stat-card animate-in' }, [
    el('div', { class:'icon' }, [ el('i', { class:icon }) ]),
    el('div', {}, [
      el('div', { class:'val' }, [val]),
      el('div', { class:'lbl' }, [label]),
    ]),
  ]);
}

function renderStats(state, day){
  const grid = qs('#statGrid');
  if(!grid) return;
  grid.innerHTML = '';

  const note = state.dayNotes[day] || { eval:[] };
  const prayerDone = note.eval?.[0] ? 'تمّت' : 'لم تُسجَّل بعد';
  const quranDone = note.eval?.[1] ? 'تمّ' : 'لم يُسجَّل بعد';
  const totalSavings = toArabicNumber(sumField(state.finance, 'savings'));
  const totalIncome = toArabicNumber(sumField(state.finance, 'income'));
  const totalExpense = toArabicNumber(sumField(state.finance, 'expense'));
  const juzDone = Object.values(state.juz || {}).filter(Boolean).length;

  const cards = [
    statCard('fa-solid fa-mosque', prayerDone, 'صلاة اليوم'),
    statCard('fa-solid fa-book-quran', quranDone, 'ورد اليوم'),
    statCard('fa-solid fa-comments', toArabicNumber(juzDone) + '/٣٠', 'أجزاء الختمة الحالية'),
    statCard('fa-solid fa-coins', totalSavings, 'إجمالي الادخار'),
    statCard('fa-solid fa-sack-dollar', totalIncome, 'إجمالي الدخل المسجَّل'),
    statCard('fa-solid fa-receipt', totalExpense, 'إجمالي المصروف المسجَّل'),
    statCard('fa-solid fa-house-chimney', '—', 'تجهيز الشقة (المرحلة القادمة)'),
    statCard('fa-solid fa-heart-pulse', '—', 'الصحة (المرحلة القادمة)'),
  ];
  cards.forEach(c => grid.appendChild(c));
}

function renderTodayTasks(state, day){
  const list = qs('#todayTasks');
  if(!list) return;
  list.innerHTML = '';
  const tasks = tasksForDay(day);
  const checks = state.checks[day] || [];
  tasks.slice(0, 5).forEach((task, idx) => {
    list.appendChild(el('div', { class:'task-row' + (checks[idx] ? ' checked' : '') }, [
      el('input', { type:'checkbox', disabled:'true', ...(checks[idx] ? { checked:'checked' } : {}) }),
      el('div', { class:'txt' }, [
        task.t ? el('span', { class:'time' }, [task.t]) : '',
        task.label,
      ]),
    ]));
  });
  qs('#seeAllTasksLink')?.setAttribute('href', `day.html?d=${day}`);
}

function renderHead(state, day){
  const phase = phaseOf(day);
  qs('#phaseBadge').textContent = `المرحلة ${toArabicNumber(phase.id)} — ${phase.name}`;
  qs('#daysRemaining').textContent = toArabicNumber(180 - day) + ' يومًا متبقيًا';
  qs('#dailyReminder').textContent = '✦ ' + reminderFor(day, phase);
  qs('#dateLine').textContent = state.startDate ? formatArabicDate(state.startDate) : 'حدّد تاريخ البدء من الإعدادات لعرض التاريخ الفعلي';
}

async function init(){
  let state = await getItem('state');
  if(!state){ state = DEFAULT_STATE; await setItem('state', state); }
  state = { ...DEFAULT_STATE, ...state };

  const day = currentPlanDay(state.startDate) || 1;
  const { pct } = overallProgress(state);

  renderHead(state, day);
  renderRing(day, pct);
  renderStats(state, day);
  renderTodayTasks(state, day);

  const track = qs('#overallProgressFill');
  if(track) track.style.width = pct + '%';
  const pctLabel = qs('#overallProgressLabel');
  if(pctLabel) pctLabel.textContent = toArabicNumber(pct) + '٪ من الرحلة مكتملة';
}

document.addEventListener('DOMContentLoaded', init);
