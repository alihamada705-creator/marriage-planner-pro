/**
 * validation.js — دوال التحقق من صحة المدخلات (نماذج المال، التقويم، الإعدادات)
 * @module validation.js
 * Status: مجدول للمرحلة القادمة (المرحلة ٤) من التسليم التدريجي.
 * البنية جاهزة للتوسعة: استورد storage.js و tasks.js وهذا الملف يصبح فعّالًا
 * بنفس نمط dashboard.js دون تغيير أي ملف آخر.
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
      <p>ستُبنى بالكامل في المرحلة ٤ من خطة التسليم المرحلي، بنفس معمارية الوحدات المستخدمة في اللوحة الرئيسية.</p>
    </div>`;
}

document.addEventListener('DOMContentLoaded', renderComingSoon);
