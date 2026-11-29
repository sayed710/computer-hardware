import { BilingualText } from '../types/hardware';

export interface MaintenanceLesson {
  id: string;
  category: string;
  title: BilingualText;
  summary: BilingualText;
  keyPoints: BilingualText[];
  checklist: BilingualText[];
  caution: BilingualText;
}

export const MAINTENANCE_LESSONS: MaintenanceLesson[] = [
  {
    id: 'maint-esd',
    category: 'Safety',
    title: { ar: '1. الوقاية من التفريغ الكهروستاتيكي (ESD) والتعامل الآمن', en: '1. ESD Prevention & Safe Component Handling' },
    summary: {
      ar: 'الشحنة الساكنة التي لا يشعر بها الإنسان (~100V) كافية لإتلاف دوائر RAM و CPU الحساسة أو تقصير عمرها بصمت.',
      en: 'Static charges below human perception (~100V) can silently degrade or destroy sensitive CPU and RAM circuitry.',
    },
    keyPoints: [
      { ar: 'استخدم سوار تأريض ESD متصلاً بهيكل معدني مؤرض أو حصيرة ESD مخصصة.', en: 'Wear an ESD wrist strap clipped to an unpainted grounded chassis frame or ESD mat.' },
      { ar: 'أمسك اللوحات وبطاقات التوسعة والذاكرة من الحواف الخارجية فقط ولا تلمس الأسنان الذهبية.', en: 'Hold PCBs, GPUs, and DIMMs strictly by their edges—never touch gold edge pins.' },
      { ar: 'خزّن القطع الاحتياطية داخل أكياس مضادة للكهرباء الساكنة (Anti-static Bags) وليس فوقها.', en: 'Store spare components inside anti-static bags rather than resting them on top of the conductive outer layer.' },
    ],
    checklist: [
      { ar: 'فصل سلك الكهرباء عن الحائط وإغلاق مفتاح PSU.', en: 'Unplug AC cord and switch PSU off.' },
      { ar: 'العمل على سطح صلب غير مغطى بالسجاد.', en: 'Work on a hard, non-carpeted surface.' },
      { ar: 'تفريغ الشحنة المتبقية بالضغط على زر التشغيل 5–10 ثوانٍ.', en: 'Hold power button 5–10s to discharge capacitors.' },
    ],
    caution: { ar: 'لا تضع سوار ESD أبداً عند التعامل مع دوائر الجهد العالي المكشوفة (مثل شاشات CRT أو مزودات الطاقة — والتي يُمنع فتحها أساساً).', en: 'Never wear an ESD strap around exposed high-voltage power circuits—and never open a PSU.' },
  },
  {
    id: 'maint-cleaning',
    category: 'Cleaning',
    title: { ar: '2. التنظيف الآمن للحواسيب المكتبية والمحمولة', en: '2. Safe PC & Laptop Cleaning Procedures' },
    summary: {
      ar: 'الغبار يعزل الحرارة داخل الزعانف ويرفع سرعة المراوح والضوضاء؛ التنظيف الصحيح يحافظ على الأداء دون تلف.',
      en: 'Dust insulates heatsink fins and forces fans louder; safe periodic cleaning preserves thermals without damaging parts.',
    },
    keyPoints: [
      { ar: 'استخدم منفاخ هواء كهربائي مخصص أو هواء مضغوط جاف بوضعية عمودية مع دفعات قصيرة.', en: 'Use an ESD-safe electric duster or upright compressed air in short controlled bursts.' },
      { ar: 'ثبّت ريش المروحة بإصبعك أثناء النفخ حتى لا تدور بعنف فتتلف المحمل أو تولد تياراً عكسياً.', en: 'Hold fan blades stationary while dusting to prevent bearing wear or back-EMF.' },
      { ar: 'تجنب المكانس المنزلية العادية داخل الصندوق لأنها تولد كهرباء ساكنة عالية.', en: 'Avoid standard household vacuum nozzles inside the case due to high static buildup.' },
    ],
    checklist: [
      { ar: 'إزالة وغسل فلاتر الغبار وتجفيفها تماماً قبل إعادتها.', en: 'Remove, clean, and fully dry removable dust filters.' },
      { ar: 'تنظيف زعانف المشتت ومخارج المحمول برفق.', en: 'Clear dust mats from heatsink fins and laptop vents.' },
    ],
    caution: { ar: 'عند استخدام كحول أيزوبروبيل (IPA 90%+) لتنظيف المعجون القديم، اتركه يتبخر تماماً قبل إعادة التشغيل.', en: 'When using 90%+ isopropyl alcohol for old paste removal, allow full evaporation before powering on.' },
  },
  {
    id: 'maint-airflow',
    category: 'Cooling',
    title: { ar: '3. تدفق الهواء والضغط الإيجابي والسلبي وتوجيه المراوح', en: '3. Case Airflow, Positive/Negative Pressure & Fan Orientation' },
    summary: {
      ar: 'التصميم الحراري الجيد يدخل الهواء البارد من الأمام/الأسفل عبر فلاتر، ويطرد الهواء الساخن من الخلف/الأعلى.',
      en: 'Effective chassis airflow draws cool filtered air from front/bottom and exhausts warm air out rear/top.',
    },
    keyPoints: [
      { ar: 'الضغط الإيجابي الطفيف (إدخال > إخراج قليلاً عبر فلاتر): يقلل تراكم الغبار من الشقوق.', en: 'Slight Positive Pressure (intake slightly > exhaust via filters): minimizes dust through seams.' },
      { ar: 'الضغط السلبي (إخراج > إدخال): يطرد الحرارة بسرعة لكنه يسحب الغبار عبر كل فتحة غير مفلترة.', en: 'Negative Pressure (exhaust > intake): pulls unfiltered dust inward through small case gaps.' },
      { ar: 'إدارة الكابلات المنظمة خلف صينية اللوحة الأم تقلل إعاقة التدفق وتسهل الصيانة.', en: 'Routing cables behind the motherboard tray keeps airflow paths clean and simplifies maintenance.' },
    ],
    checklist: [
      { ar: 'التأكد من أسهم التدفق على إطار كل مروحة.', en: 'Verify airflow arrows on every fan frame.' },
      { ar: 'ضبط منحنى المراوح (Fan Curve) في UEFI.', en: 'Tune fan curves in UEFI for quiet idle and safe load.' },
    ],
    caution: { ar: 'تأكد من أن مروحة مبرد المعالج البرجي تدفع الهواء نحو المروحة الخلفية وليس عكسها.', en: 'Ensure tower CPU cooler fans push air toward the rear exhaust fan, never fighting it.' },
  },
  {
    id: 'maint-storage-battery-bios',
    category: 'Preventive',
    title: { ar: '4. صحة التخزين (SMART)، البطارية، النسخ الاحتياطي وتحديث BIOS', en: '4. Storage SMART Health, Battery Care, Backups & BIOS Precautions' },
    summary: {
      ar: 'الصيانة الوقائية تمنع فقدان البيانات والتوقف المفاجئ قبل وقوع الكارثة.',
      en: 'Preventive maintenance detects wear early and prevents catastrophic data loss or firmware bricking.',
    },
    keyPoints: [
      { ar: 'النسخ الاحتياطي دائماً قبل أي صيانة أو ترقية (قاعدة 3-2-1: 3 نسخ، وسيلتان مختلفتان، نسخة خارج الموقع).', en: 'Always back up before hardware servicing (3-2-1 rule: 3 copies, 2 media types, 1 offsite).' },
      { ar: 'مراقبة SMART: راقب Percentage Used لأقراص NVMe و Reallocated Sectors لأقراص HDD.', en: 'Monitor SMART: watch Percentage Used on SSDs and Reallocated/Pending Sectors on HDDs.' },
      { ar: 'صحة البطارية: تجنب الحرارة العالية والتفريغ الكامل المستمر، وفعّل حد شحن 80% عند الاستخدام المكتبي الدائم.', en: 'Battery care: avoid heat exposure and enable 80% charge thresholds when constantly plugged in.' },
      { ar: 'تحديث BIOS/UEFI: فقط عند الحاجة الفعلية (دعم معالج جديد، ثغرة أمنية، إصلاح استقرار) مع طاقة مستقرة تماماً.', en: 'BIOS updates: flash only when needed (CPU support, security, stability fixes) on uninterrupted power.' },
    ],
    checklist: [
      { ar: 'تحقق من نجاح النسخة الاحتياطية قبل فتح الجهاز.', en: 'Verify a recent backup exists before opening any system.' },
      { ar: 'افحص تقرير SMART و powercfg /batteryreport ربع سنوياً.', en: 'Review SMART health and battery wear reports quarterly.' },
    ],
    caution: { ar: 'انقطاع الكهرباء أثناء كتابة شريحة BIOS على لوحة بدون BIOS Flashback قد يعطل اللوحة الأم بالكامل.', en: 'Power loss mid-BIOS flash on boards without BIOS Flashback can brick the motherboard.' },
  },
];

export interface AirflowSimInputs {
  intakeFans: number; // 0..4
  exhaustFans: number; // 0..3
  dustLevel: number; // 0..100%
  pasteAgeYears: number; // 0..6
  ambientTempC: number; // 18..38
  loadPercent: number; // 10..100
}

export interface AirflowSimResult {
  pressureMode: 'positive' | 'balanced' | 'negative';
  conceptualCpuTempC: number;
  conceptualGpuTempC: number;
  throttlingWarning: boolean;
  fanNoiseLevel: 'quiet' | 'moderate' | 'loud';
}

/**
 * Conceptual, illustrative educational thermal model.
 * Explicitly NOT a validated CFD or engineering measurement.
 */
export function computeConceptualThermals(input: AirflowSimInputs): AirflowSimResult {
  const effectiveIntake = input.intakeFans * (1 - input.dustLevel * 0.0055);
  const effectiveExhaust = input.exhaustFans * (1 - input.dustLevel * 0.003);

  const pressureDiff = effectiveIntake - effectiveExhaust;
  const pressureMode: AirflowSimResult['pressureMode'] =
    pressureDiff > 0.35 ? 'positive' : pressureDiff < -0.35 ? 'negative' : 'balanced';

  const totalAirflow = Math.max(0.4, effectiveIntake + effectiveExhaust);
  const airflowBonus = Math.min(20, totalAirflow * 4.2);
  const dustPenalty = input.dustLevel * 0.22;
  const pastePenalty = Math.max(0, input.pasteAgeYears - 1) * 2.4;
  const loadHeat = input.loadPercent * 0.44;

  const conceptualCpuTempC = Math.round(
    Math.min(102, Math.max(input.ambientTempC + 6, input.ambientTempC + 18 + loadHeat + dustPenalty + pastePenalty - airflowBonus))
  );
  const conceptualGpuTempC = Math.round(
    Math.min(96, Math.max(input.ambientTempC + 8, input.ambientTempC + 16 + loadHeat * 0.92 + dustPenalty * 0.9 + pastePenalty * 0.6 - airflowBonus * 0.95))
  );

  const throttlingWarning = conceptualCpuTempC >= 90 || conceptualGpuTempC >= 86;
  const fanNoiseLevel: AirflowSimResult['fanNoiseLevel'] =
    conceptualCpuTempC >= 82 || input.intakeFans + input.exhaustFans >= 6
      ? 'loud'
      : conceptualCpuTempC >= 65
        ? 'moderate'
        : 'quiet';

  return {
    pressureMode,
    conceptualCpuTempC,
    conceptualGpuTempC,
    throttlingWarning,
    fanNoiseLevel,
  };
}
