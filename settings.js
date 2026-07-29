/**
 * settings.js — App preferences: plan start date, theme, font family/size.
 * @module settings
 */
import './app.js';
import { getItem, setItem, getSync, setSync } from './storage.js';
import { setFont, toggleTheme, getTheme } from './theme.js';
import { qs, qsa } from './helpers.js';

const DEFAULT_STATE = { startDate:null, checks:{}, dayNotes:{}, finance:{}, juz:{} };

async function init(){
  const state = { ...DEFAULT_STATE, ...(await getItem('state')) };

  const startInput = qs('#startDateInput');
  if(startInput){
    startInput.value = state.startDate || '';
    startInput.addEventListener('change', async () => {
      state.startDate = startInput.value || null;
      await setItem('state', state);
      showToast('تم حفظ تاريخ البدء');
    });
  }

  qsa('.font-option').forEach(btn => {
    btn.classList.toggle('active', btn.dataset.font === (getSync('font') || 'tajawal'));
    btn.addEventListener('click', () => {
      setFont(btn.dataset.font);
      qsa('.font-option').forEach(b => b.classList.remove('active'));
      btn.classList.add('active');
      showToast('تم تغيير الخط');
    });
  });

  const fontSize = qs('#fontSizeRange');
  if(fontSize){
    const saved = getSync('fontScale') || '100';
    fontSize.value = saved;
    document.documentElement.style.fontSize = saved + '%';
    fontSize.addEventListener('input', () => {
      document.documentElement.style.fontSize = fontSize.value + '%';
      setSync('fontScale', fontSize.value);
    });
  }

  const themeSwitch = qs('#themeSwitch');
  if(themeSwitch){
    themeSwitch.checked = getTheme() === 'dark';
    themeSwitch.addEventListener('change', () => toggleTheme());
  }
}

function showToast(msg){
  let toast = qs('#toast');
  if(!toast){
    toast = document.createElement('div');
    toast.id = 'toast'; toast.className = 'toast';
    document.body.appendChild(toast);
  }
  toast.textContent = msg;
  toast.classList.add('show');
  setTimeout(() => toast.classList.remove('show'), 2200);
}

document.addEventListener('DOMContentLoaded', init);
