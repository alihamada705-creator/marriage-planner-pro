/**
 * tasks.js — The 180-day plan engine.
 * Pure data + pure functions: no DOM, no storage access. This is the single
 * source of truth for what each of the 180 days contains, reused by
 * dashboard.js, calendar.js and day.js.
 * @module tasks
 */

/** @typedef {{id:number,name:string,range:[number,number],note:string}} Phase */

/** @type {Phase[]} */
export const PHASES = [
  { id:1, name:'بناء النفس والانضباط',      range:[1,30],   note:'الهدف: أن تصبح حياتك اليومية مستقرة وواضحة — قبل أي حديث عن الزواج.' },
  { id:2, name:'الاستقرار المالي',           range:[31,60],  note:'الهدف: خطة مالية واضحة — دخل مسجّل، ادخار منتظم، ومتابعة احتياجات الشقة.' },
  { id:3, name:'بناء الثقة مع الأسرة',       range:[61,90],  note:'الهدف ليس إقناعهم الآن، بل أن يروا منك مسؤولية وثباتًا في التعامل اليومي.' },
  { id:4, name:'تجهيز الملف الشخصي',         range:[91,120], note:'رتّب أفكارك: لماذا هذا الاختيار؟ كيف ستُنفق؟ ما خطتك القادمة؟' },
  { id:5, name:'الاستعداد للحوار',           range:[121,150],note:'تأكد أن وضعك المالي والنفسي جاهز، وأنك تقدر تستقبل الاعتراضات بهدوء.' },
  { id:6, name:'الحوار الرسمي',              range:[151,180],note:'اختر وقتًا هادئًا، اعرض أسبابك باحترام، واستمع حتى النهاية قبل أن تُجيب.' },
];

/** @param {number} day 1-180 @returns {Phase} */
export function phaseOf(day){
  return PHASES.find(p => day >= p.range[0] && day <= p.range[1]) || PHASES[0];
}

const BASE_TASKS = [
  { t:'٤:٣٠', label:'صلاة الفجر في وقتها', category:'صلاة' },
  { t:'٤:٤٠', label:'أذكار الصباح (١٠ دقائق)', category:'أذكار' },
  { t:'٥:٠٠', label:'الورد اليومي من القرآن', category:'قرآن' },
  { t:'٦:٠٠', label:'كتابة أهداف اليوم في الدفتر', category:'عادات' },
  { t:'', label:'الالتزام والتركيز في العمل — بلا نقاش شخصي عن الزواج', category:'عمل' },
  { t:'', label:'ساعة لتعلّم مهارة تزيد دخلك', category:'تعلم' },
  { t:'', label:'ساعة لمتابعة مشروعك أو التخطيط المالي', category:'مال' },
  { t:'', label:'صلاة الوتر وتقييم اليوم قبل النوم', category:'صلاة' },
];

function weekInPhase(day, phase){ return Math.floor((day - phase.range[0]) / 7) + 1; }

/** @param {number} day @param {Phase} phase @returns {{label:string,category:string}[]} */
function extraTasksFor(day, phase){
  const dow = (day - phase.range[0]) % 7;
  const extras = [];
  switch(phase.id){
    case 1:
      extras.push({ label:'راجع مصروفات أمس قبل الذهاب للعمل', category:'مال' });
      break;
    case 2:
      extras.push({ label:'سجّل دخل ومصروف اليوم', category:'مال' });
      extras.push({ label:'ادخر المبلغ الثابت المحدد لهذا الأسبوع', category:'مال' });
      if(dow === 0) extras.push({ label:'راجع بندًا جديدًا من احتياجات الشقة هذا الأسبوع', category:'الشقة' });
      break;
    case 3:
      if(dow === 0) extras.push({ label:'اتصل بوالدتك للاطمئنان', category:'الأسرة' });
      extras.push({ label:'إن سُئلت عن العمل، تحدث عن إنجازاتك وخططك بثقة وهدوء', category:'الأسرة' });
      break;
    case 4:
      if(dow === 0){
        const qs = ['لماذا اخترت هذه الزوجة تحديدًا؟','كيف ستنفق دخلك بعد الزواج؟','ما خطتك خلال خمس سنوات القادمة؟','ما الصفات التي تراها أساسية في شريكة الحياة؟'];
        const idx = Math.min(weekInPhase(day, phase) - 1, qs.length - 1);
        extras.push({ label:'اكتب إجابة واضحة عن: ' + qs[idx], category:'تطوير الذات' });
      } else {
        extras.push({ label:'راجع وطوّر ما كتبته من إجابات هذا الأسبوع', category:'تطوير الذات' });
      }
      break;
    case 5:
      if(dow === 0){
        const checks = ['هل وضعي المالي أفضل من الشهر الماضي؟','هل عندي خطة واضحة أقدر أشرحها في دقيقتين؟','هل أقدر أرد بهدوء على أكثر اعتراض متوقع؟'];
        const idx = (weekInPhase(day, phase) - 1) % checks.length;
        extras.push({ label:'تقييم ذاتي أسبوعي: ' + checks[idx], category:'تطوير الذات' });
      }
      extras.push({ label:'تدرّب ذهنيًا على الرد الهادئ لو اعترض أحدهم', category:'تطوير الذات' });
      break;
    case 6:
      if(day < 175) extras.push({ label:'جهّز نقطة واحدة إضافية تدعم كلامك عند الحوار الرسمي', category:'الأسرة' });
      else if(day < 180) extras.push({ label:'راجع أسبابك، ورتّب كيف ستستمع للاعتراضات دون مقاطعة', category:'الأسرة' });
      else extras.push({ label:'اختر وقتًا هادئًا، وابدأ الحوار الرسمي مع والدك باحترام', category:'الأسرة' });
      break;
  }
  return extras;
}

/** Full task list for a given plan day (1-180). @param {number} day */
export function tasksForDay(day){
  const phase = phaseOf(day);
  return [...BASE_TASKS, ...extraTasksFor(day, phase)];
}

/** @param {number} day @returns {string|null} milestone text on phase-boundary days */
export function milestoneFor(day){
  const map = {
    30:'نهاية المرحلة الأولى — راجع: هل التزمت بالصلاة، الورد، والادخار كل يوم تقريبًا؟',
    60:'نهاية المرحلة الثانية — يجب أن يكون عندك الآن سجل دخل/مصروف واضح ومبلغ مدخر ثابت.',
    90:'نهاية المرحلة الثالثة — قيّم علاقتك بأسرتك: هل زادت الثقة والهدوء في الحوار؟',
    120:'نهاية المرحلة الرابعة — يجب أن تملك إجابات مكتوبة وواضحة عن أسئلتك الأربعة.',
    150:'نهاية المرحلة الخامسة — أنت الآن جاهز لتحديد موعد الحوار الرسمي مع والدك.',
    180:'اليوم الأخير: الحوار الرسمي. الهدف ليس الفوز بالنقاش، بل عرض موقف ناضج ومحترم والاستماع الكامل لأسرتك.',
  };
  return map[day] || null;
}

const REMINDER_POOLS = {
  1: ['الانضباط اليوم هو ما يجعل الغد أسهل.','التزامك في الخفاء أصدق دليل على جديتك.','خطوة صغيرة ثابتة كل يوم تهزم قفزة كبيرة متقطعة.','من ملك وقته، ملك قراره.'],
  2: ['كل جنيه تدخره اليوم هو حجر في بناء استقرارك.','السجل المالي الواضح أقوى حجة أمام أي سؤال.','الادخار عادة قبل أن يكون مبلغًا.'],
  3: ['الثقة تُبنى بالفعل المتكرر، لا بالكلام المقنع.','الهدوء في الحوار أقوى سلاح تملكه.','دعهم يرون منك رجلًا مسؤولًا، لا رجلًا يحاول أن يبدو كذلك.'],
  4: ['من عرف إجابته لنفسه أولًا، أقنع غيره بسهولة.','اكتب أفكارك، فالكتابة تكشف ما يخفيه التفكير وحده.'],
  5: ['الاستعداد الحقيقي يظهر في هدوئك وقت الاعتراض.','ثقتك في نفسك يجب أن تسبق ثقتك في إقناعهم.'],
  6: ['الاحترام في الحوار أهم من الفوز فيه.','استمع أولًا، فالفهم يسبق الإقناع دائمًا.'],
};
/** @param {number} day @param {Phase} phase */
export function reminderFor(day, phase = phaseOf(day)){
  const pool = REMINDER_POOLS[phase.id];
  return pool[(day - phase.range[0]) % pool.length];
}

/** Standard evening self-check items shown on every day. */
export const EVAL_ITEMS = ['هل صليت الفروض في وقتها؟','هل التزمت بالورد اليومي؟','هل ادخرت / راجعت المصروف؟','هل تعلمت أو طوّرت شيئًا؟'];

/** @param {number} weekNumber 1-26 @returns {[number,number]} inclusive day range */
export function weekRange(weekNumber){
  const start = (weekNumber - 1) * 7 + 1;
  return [start, Math.min(start + 6, 180)];
}
