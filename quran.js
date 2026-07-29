/**
 * quran.js — منطق صفحة القرآن (الورد، الحفظ، المراجعة، الختمة).
 * @module quran
 * Status: مجدول للمرحلة ٢ من التسليم التدريجي.
 */
import './app.js';
import { qs } from './helpers.js';

function renderComingSoon(){
  const mount = qs('[data-page-mount]');
  if(!mount) return;
  mount.innerHTML = `
    <div class="card stub-card animate-in">
      <div class="icon"><i class="fa-solid fa-hammer"></i></div>
      <h2>هذه الصفحة قيد الإنشاء</h2>
      <p>ستُبنى بالكامل في المرحلة ٢ من خطة التسليم المرحلي، وستشمل تتبع الختمة والأجزاء الذي جربناه في النسخة الأولى.</p>
    </div>`;
}
document.addEventListener('DOMContentLoaded', renderComingSoon);
