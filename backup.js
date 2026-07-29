/**
 * backup.js — Export/Import the entire app state as a JSON file.
 * @module backup
 */
import './app.js';
import { getAllItems, setItem } from './storage.js';
import { qs } from './helpers.js';

function download(filename, text){
  const blob = new Blob([text], { type:'application/json' });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url; a.download = filename;
  document.body.appendChild(a); a.click(); a.remove();
  URL.revokeObjectURL(url);
}

async function exportData(){
  const items = await getAllItems();
  const payload = { exportedAt: new Date().toISOString(), items };
  const stamp = new Date().toISOString().slice(0,10);
  download(`marriage-planner-backup-${stamp}.json`, JSON.stringify(payload, null, 2));
}

async function importData(file){
  const text = await file.text();
  let payload;
  try{ payload = JSON.parse(text); }
  catch(e){ alert('الملف غير صالح — تأكد أنه ملف نسخة احتياطية بصيغة JSON'); return; }
  const items = payload.items || [];
  for(const { key, value } of items){ await setItem(key, value); }
  alert('تم استيراد النسخة الاحتياطية بنجاح. سيتم تحديث الصفحة الآن.');
  window.location.reload();
}

function init(){
  qs('#exportBtn')?.addEventListener('click', exportData);
  const fileInput = qs('#importFile');
  qs('#importBtn')?.addEventListener('click', () => fileInput?.click());
  fileInput?.addEventListener('change', () => {
    if(fileInput.files?.[0]) importData(fileInput.files[0]);
  });
}

document.addEventListener('DOMContentLoaded', init);
