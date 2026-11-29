import React, { useMemo, useState } from 'react';
import {
  AlertTriangle,
  CheckCircle2,
  Fan,
  ShieldAlert,
  Thermometer,
  Wind,
  Wrench,
} from 'lucide-react';
import {
  AirflowSimInputs,
  computeConceptualThermals,
  MAINTENANCE_LESSONS,
} from '../data/maintenance';
import { bi } from '../i18n/translations';
import { useLabStore } from '../store/useLabStore';

export const MaintenanceView: React.FC = () => {
  const { language, progress, markMaintenanceLessonCompleted } = useLabStore();
  const [selectedLessonId, setSelectedLessonId] = useState<string>(MAINTENANCE_LESSONS[0].id);

  const [sim, setSim] = useState<AirflowSimInputs>({
    intakeFans: 2,
    exhaustFans: 1,
    dustLevel: 15,
    pasteAgeYears: 1,
    ambientTempC: 24,
    loadPercent: 75,
  });

  const activeLesson = useMemo(
    () => MAINTENANCE_LESSONS.find((l) => l.id === selectedLessonId) ?? MAINTENANCE_LESSONS[0],
    [selectedLessonId]
  );

  const thermal = useMemo(() => computeConceptualThermals(sim), [sim]);
  const isCompleted = progress.completedMaintenanceLessons.includes(activeLesson.id);

  const pressureText = {
    positive: {
      ar: 'ضغط إيجابي (Positive Pressure) — يقلل تسرب الغبار من الشقوق غير المفلترة',
      en: 'Positive Pressure — minimizes dust ingress through unfiltered case seams',
    },
    balanced: {
      ar: 'ضغط متوازن (Balanced Pressure) — تدفق متعادل بين الإدخال والإخراج',
      en: 'Balanced Pressure — neutral intake and exhaust balance',
    },
    negative: {
      ar: 'ضغط سلبي (Negative Pressure) — يسحب الغبار عبر الفتحات غير المفلترة',
      en: 'Negative Pressure — draws unfiltered dust inward through small case gaps',
    },
  }[thermal.pressureMode];

  const noiseLabel = {
    quiet: { ar: 'هادئ', en: 'Quiet' },
    moderate: { ar: 'متوسط', en: 'Moderate' },
    loud: { ar: 'مرتفع (مراوح سريعة)', en: 'Loud (High RPM)' },
  }[thermal.fanNoiseLevel];

  return (
    <div className="h-full overflow-y-auto p-4 sm:p-6 bg-slate-50 dark:bg-slate-950">
      <div className="max-w-7xl mx-auto space-y-6">
        {/* Header */}
        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-3 border-b border-slate-200 dark:border-slate-800 pb-4">
          <div>
            <h1 className="text-xl sm:text-2xl font-bold text-slate-900 dark:text-slate-100 flex items-center gap-2">
              <Wrench className="w-5 h-5 text-sky-500" />
              {language === 'ar'
                ? 'أكاديمية الصيانة والتبريد والسلامة الكهربائية'
                : 'Maintenance, Airflow & Hardware Safety Academy'}
            </h1>
            <p className="text-sm text-slate-600 dark:text-slate-400 mt-1">
              {language === 'ar'
                ? 'إجراءات الوقاية من التفريغ الكهروستاتيكي (ESD)، التنظيف الآمن، إدارة تدفق الهواء، والصيانة الوقائية.'
                : 'ESD safety procedures, safe PC/laptop cleaning, chassis airflow pressure, and preventive maintenance.'}
            </p>
          </div>
          <div className="text-xs font-mono text-slate-600 dark:text-slate-400 tabular-nums">
            {language === 'ar'
              ? `الدروس المكتملة: ${progress.completedMaintenanceLessons.length} / ${MAINTENANCE_LESSONS.length}`
              : `Completed Lessons: ${progress.completedMaintenanceLessons.length} / ${MAINTENANCE_LESSONS.length}`}
          </div>
        </div>

        {/* Critical Safety Banner */}
        <div className="p-4 rounded-lg border border-amber-300 dark:border-amber-800 bg-amber-50 dark:bg-amber-950/30 flex items-start gap-3">
          <ShieldAlert className="w-5 h-5 text-amber-600 dark:text-amber-400 shrink-0 mt-0.5" />
          <div className="text-xs sm:text-sm text-amber-900 dark:text-amber-200 leading-relaxed">
            <strong className="font-semibold">
              {language === 'ar' ? 'قواعد سلامة إلزامية: ' : 'Mandatory Safety Rules: '}
            </strong>
            {language === 'ar'
              ? 'لا تفتح أبداً غطاء مزود الطاقة (PSU)، ولا تثقب أو تثني بطاريات الليثيوم، وراجع دائماً دليل الخدمة الرسمي (OEM Service Manual) قبل صيانة أي جهاز فعلي.'
              : 'Never open a PSU housing (lethal capacitor charge), never puncture or bend Li-ion batteries, and always consult the official OEM service manual before servicing real hardware.'}
          </div>
        </div>

        {/* Lessons Workspace */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
          <aside className="lg:col-span-4 space-y-2">
            {MAINTENANCE_LESSONS.map((lesson) => {
              const done = progress.completedMaintenanceLessons.includes(lesson.id);
              const active = lesson.id === activeLesson.id;
              return (
                <button
                  key={lesson.id}
                  type="button"
                  onClick={() => setSelectedLessonId(lesson.id)}
                  className={`w-full text-start p-3.5 rounded-lg border transition-colors ${
                    active
                      ? 'bg-sky-600 text-white border-sky-500'
                      : 'bg-white dark:bg-slate-900 border-slate-200 dark:border-slate-800 hover:border-sky-400 text-slate-800 dark:text-slate-200'
                  }`}
                >
                  <div className="flex items-center justify-between gap-2 mb-1">
                    <span
                      className={`text-[11px] font-mono uppercase tracking-wider ${
                        active ? 'text-sky-100' : 'text-slate-500 dark:text-slate-400'
                      }`}
                    >
                      {lesson.category}
                    </span>
                    {done && (
                      <CheckCircle2
                        className={`w-4 h-4 shrink-0 ${active ? 'text-white' : 'text-emerald-500'}`}
                      />
                    )}
                  </div>
                  <div className="text-sm font-semibold leading-snug">{bi(language, lesson.title)}</div>
                </button>
              );
            })}
          </aside>

          <section className="lg:col-span-8 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-lg p-5 space-y-5">
            <div className="flex flex-wrap items-start justify-between gap-3 border-b border-slate-200 dark:border-slate-800 pb-4">
              <div>
                <h2 className="text-lg font-bold text-slate-900 dark:text-slate-100">
                  {bi(language, activeLesson.title)}
                </h2>
                <p className="text-sm text-slate-600 dark:text-slate-400 mt-1">
                  {bi(language, activeLesson.summary)}
                </p>
              </div>
              <button
                type="button"
                onClick={() => markMaintenanceLessonCompleted(activeLesson.id)}
                disabled={isCompleted}
                className={`px-3.5 py-2 rounded-md text-xs font-semibold flex items-center gap-1.5 transition-colors ${
                  isCompleted
                    ? 'bg-emerald-600/15 text-emerald-700 dark:text-emerald-300 border border-emerald-500/30 cursor-default'
                    : 'bg-sky-600 hover:bg-sky-500 text-white'
                }`}
              >
                <CheckCircle2 className="w-4 h-4" />
                {isCompleted
                  ? language === 'ar'
                    ? 'تم إكمال الدرس'
                    : 'Lesson Completed'
                  : language === 'ar'
                    ? 'تحديد الدرس كمكتمل'
                    : 'Mark Lesson Completed'}
              </button>
            </div>

            <div>
              <h3 className="text-xs font-semibold uppercase tracking-wider text-slate-500 dark:text-slate-400 mb-2.5">
                {language === 'ar' ? 'المبادئ العملية الأساسية' : 'Core Practical Guidelines'}
              </h3>
              <ul className="space-y-2 text-sm text-slate-700 dark:text-slate-300">
                {activeLesson.keyPoints.map((pt, i) => (
                  <li key={i} className="flex items-start gap-2">
                    <span className="text-sky-500 font-mono text-xs mt-1">0{i + 1}</span>
                    <span>{bi(language, pt)}</span>
                  </li>
                ))}
              </ul>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div className="p-4 rounded-lg bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800">
                <h3 className="text-xs font-semibold uppercase tracking-wider text-slate-500 dark:text-slate-400 mb-2">
                  {language === 'ar' ? 'قائمة التحقق الميدانية' : 'Field Checklist'}
                </h3>
                <ul className="space-y-1.5 text-sm text-slate-700 dark:text-slate-300">
                  {activeLesson.checklist.map((item, i) => (
                    <li key={i} className="flex items-start gap-2">
                      <CheckCircle2 className="w-4 h-4 text-emerald-500 shrink-0 mt-0.5" />
                      <span>{bi(language, item)}</span>
                    </li>
                  ))}
                </ul>
              </div>

              <div className="p-4 rounded-lg bg-rose-50 dark:bg-rose-950/25 border border-rose-200 dark:border-rose-900">
                <h3 className="text-xs font-semibold uppercase tracking-wider text-rose-700 dark:text-rose-400 mb-2 flex items-center gap-1.5">
                  <AlertTriangle className="w-3.5 h-3.5" />
                  {language === 'ar' ? 'تحذير فني مهم' : 'Important Safety Caution'}
                </h3>
                <p className="text-sm text-rose-900 dark:text-rose-200 leading-relaxed">
                  {bi(language, activeLesson.caution)}
                </p>
              </div>
            </div>
          </section>
        </div>

        {/* Conceptual Airflow & Thermal Interactive Simulator */}
        <section className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-lg p-5 space-y-5">
          <div className="flex flex-col md:flex-row md:items-center justify-between gap-2 border-b border-slate-200 dark:border-slate-800 pb-4">
            <div>
              <h2 className="text-lg font-bold text-slate-900 dark:text-slate-100 flex items-center gap-2">
                <Wind className="w-5 h-5 text-sky-500" />
                {language === 'ar'
                  ? 'مختبر محاكاة تدفق الهواء والحرارة (نموذج تعليمي مفاهيمي)'
                  : 'Airflow & Thermal Behavior Simulator (Conceptual Educational Model)'}
              </h2>
              <p className="text-xs text-slate-600 dark:text-slate-400 mt-1">
                {language === 'ar'
                  ? 'تنبيه للدقة العلمية: القيم التالية هي محاكاة مفاهيمية توضيحية لفهم أثر المراوح والغبار وعمر المعجون الحراري، وليست محاكاة هندسية CFD أو قياساً فعلياً لجهازك.'
                  : 'Technical accuracy notice: Values below are a conceptual educational illustration of fan pressure, dust buildup, and thermal paste aging—not validated CFD engineering output or real sensor readings.'}
              </p>
            </div>
            <span className="text-xs font-mono uppercase text-amber-600 dark:text-amber-400 shrink-0">
              {language === 'ar' ? 'محاكاة تعليمية (Simulated)' : 'Conceptual / Simulated'}
            </span>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
            {/* Controls */}
            <div className="lg:col-span-5 grid grid-cols-1 sm:grid-cols-2 gap-4">
              <label className="block space-y-1.5">
                <div className="flex justify-between text-xs font-medium text-slate-700 dark:text-slate-300">
                  <span>{language === 'ar' ? 'مراوح الإدخال (أمامية)' : 'Intake Fans (Front)'}</span>
                  <span className="font-mono tabular-nums">{sim.intakeFans}</span>
                </div>
                <input
                  type="range"
                  min={0}
                  max={4}
                  step={1}
                  value={sim.intakeFans}
                  onChange={(e) => setSim((s) => ({ ...s, intakeFans: Number(e.target.value) }))}
                  className="w-full accent-sky-500"
                />
              </label>

              <label className="block space-y-1.5">
                <div className="flex justify-between text-xs font-medium text-slate-700 dark:text-slate-300">
                  <span>{language === 'ar' ? 'مراوح الإخراج (خلف/أعلى)' : 'Exhaust Fans (Rear/Top)'}</span>
                  <span className="font-mono tabular-nums">{sim.exhaustFans}</span>
                </div>
                <input
                  type="range"
                  min={0}
                  max={3}
                  step={1}
                  value={sim.exhaustFans}
                  onChange={(e) => setSim((s) => ({ ...s, exhaustFans: Number(e.target.value) }))}
                  className="w-full accent-sky-500"
                />
              </label>

              <label className="block space-y-1.5">
                <div className="flex justify-between text-xs font-medium text-slate-700 dark:text-slate-300">
                  <span>{language === 'ar' ? 'تراكم الغبار على الفلاتر' : 'Filter & Fin Dust Buildup'}</span>
                  <span className="font-mono tabular-nums">{sim.dustLevel}%</span>
                </div>
                <input
                  type="range"
                  min={0}
                  max={100}
                  step={5}
                  value={sim.dustLevel}
                  onChange={(e) => setSim((s) => ({ ...s, dustLevel: Number(e.target.value) }))}
                  className="w-full accent-amber-500"
                />
              </label>

              <label className="block space-y-1.5">
                <div className="flex justify-between text-xs font-medium text-slate-700 dark:text-slate-300">
                  <span>{language === 'ar' ? 'عمر المعجون الحراري (سنوات)' : 'Thermal Paste Age (Years)'}</span>
                  <span className="font-mono tabular-nums">{sim.pasteAgeYears}y</span>
                </div>
                <input
                  type="range"
                  min={0}
                  max={6}
                  step={1}
                  value={sim.pasteAgeYears}
                  onChange={(e) => setSim((s) => ({ ...s, pasteAgeYears: Number(e.target.value) }))}
                  className="w-full accent-amber-500"
                />
              </label>

              <label className="block space-y-1.5">
                <div className="flex justify-between text-xs font-medium text-slate-700 dark:text-slate-300">
                  <span>{language === 'ar' ? 'حرارة الغرفة المحيطة' : 'Ambient Room Temp'}</span>
                  <span className="font-mono tabular-nums">{sim.ambientTempC}°C</span>
                </div>
                <input
                  type="range"
                  min={18}
                  max={38}
                  step={1}
                  value={sim.ambientTempC}
                  onChange={(e) => setSim((s) => ({ ...s, ambientTempC: Number(e.target.value) }))}
                  className="w-full accent-sky-500"
                />
              </label>

              <label className="block space-y-1.5">
                <div className="flex justify-between text-xs font-medium text-slate-700 dark:text-slate-300">
                  <span>{language === 'ar' ? 'نسبة الضغط (Workload)' : 'System Workload'}</span>
                  <span className="font-mono tabular-nums">{sim.loadPercent}%</span>
                </div>
                <input
                  type="range"
                  min={10}
                  max={100}
                  step={5}
                  value={sim.loadPercent}
                  onChange={(e) => setSim((s) => ({ ...s, loadPercent: Number(e.target.value) }))}
                  className="w-full accent-sky-500"
                />
              </label>
            </div>

            {/* Airflow Schematic & Conceptual Readouts */}
            <div className="lg:col-span-7 space-y-4">
              {/* Schematic SVG */}
              <div
                dir="ltr"
                className="p-4 rounded-lg bg-slate-950 border border-slate-800 text-slate-200 overflow-hidden"
              >
                <svg viewBox="0 0 520 190" className="w-full h-44" role="img" aria-label="Conceptual PC Case Airflow Diagram">
                  {/* Case outline */}
                  <rect x="60" y="20" width="400" height="150" rx="8" fill="#0f172a" stroke="#334155" strokeWidth="2" />
                  {/* PSU shroud */}
                  <rect x="68" y="132" width="160" height="32" rx="4" fill="#1e293b" stroke="#475569" />
                  <text x="148" y="152" textAnchor="middle" fill="#94a3b8" fontSize="11" fontFamily="monospace">PSU SHROUD</text>
                  {/* CPU Tower */}
                  <rect x="210" y="48" width="66" height="44" rx="4" fill="#1e293b" stroke="#38bdf8" strokeWidth="1.5" />
                  <text x="243" y="74" textAnchor="middle" fill="#e2e8f0" fontSize="11" fontFamily="monospace">CPU {thermal.conceptualCpuTempC}°C</text>
                  {/* GPU */}
                  <rect x="195" y="102" width="145" height="22" rx="3" fill="#1e293b" stroke="#818cf8" strokeWidth="1.5" />
                  <text x="268" y="117" textAnchor="middle" fill="#e2e8f0" fontSize="11" fontFamily="monospace">GPU {thermal.conceptualGpuTempC}°C</text>

                  {/* Intake Fans (Right side front of case) */}
                  {Array.from({ length: sim.intakeFans }).map((_, idx) => {
                    const y = 32 + idx * 32;
                    return (
                      <g key={`in-${idx}`}>
                        <rect x="444" y={y} width="12" height="24" rx="2" fill="#0284c7" />
                        <line x1="496" y1={y + 12} x2="360" y2={y + 12} stroke="#38bdf8" strokeWidth="2" strokeDasharray="5 4" />
                        <polygon points={`355,${y + 12} 364,${y + 7} 364,${y + 17}`} fill="#38bdf8" />
                      </g>
                    );
                  })}

                  {/* Exhaust Fans (Rear/Top) */}
                  {Array.from({ length: sim.exhaustFans }).map((_, idx) => {
                    if (idx === 0) {
                      return (
                        <g key="ex-0">
                          <rect x="64" y="48" width="12" height="34" rx="2" fill="#ea580c" />
                          <line x1="185" y1="65" x2="26" y2="65" stroke="#fb923c" strokeWidth="2" strokeDasharray="5 4" />
                          <polygon points="20,65 30,60 30,70" fill="#fb923c" />
                        </g>
                      );
                    }
                    const x = 140 + (idx - 1) * 95;
                    return (
                      <g key={`ex-${idx}`}>
                        <rect x={x} y="22" width="44" height="10" rx="2" fill="#ea580c" />
                        <line x1={x + 22} y1="45" x2={x + 22} y2="6" stroke="#fb923c" strokeWidth="2" strokeDasharray="4 3" />
                      </g>
                    );
                  })}

                  <text x="488" y="182" textAnchor="end" fill="#38bdf8" fontSize="10" fontFamily="monospace">COOL INTAKE ({sim.intakeFans})</text>
                  <text x="26" y="182" textAnchor="start" fill="#fb923c" fontSize="10" fontFamily="monospace">WARM EXHAUST ({sim.exhaustFans})</text>
                </svg>
              </div>

              {/* Metrics Grid */}
              <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
                <div className="p-3 rounded-lg bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800">
                  <div className="text-[11px] text-slate-500 dark:text-slate-400 flex items-center gap-1">
                    <Thermometer className="w-3.5 h-3.5 text-sky-500" />
                    {language === 'ar' ? 'حرارة CPU (تقديرية)' : 'Est. CPU Temp'}
                  </div>
                  <div
                    className={`text-xl font-bold font-mono tabular-nums mt-1 ${
                      thermal.conceptualCpuTempC >= 90
                        ? 'text-rose-500'
                        : thermal.conceptualCpuTempC >= 78
                          ? 'text-amber-500'
                          : 'text-emerald-500'
                    }`}
                  >
                    {thermal.conceptualCpuTempC}°C
                  </div>
                </div>

                <div className="p-3 rounded-lg bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800">
                  <div className="text-[11px] text-slate-500 dark:text-slate-400 flex items-center gap-1">
                    <Thermometer className="w-3.5 h-3.5 text-indigo-500" />
                    {language === 'ar' ? 'حرارة GPU (تقديرية)' : 'Est. GPU Temp'}
                  </div>
                  <div
                    className={`text-xl font-bold font-mono tabular-nums mt-1 ${
                      thermal.conceptualGpuTempC >= 86
                        ? 'text-rose-500'
                        : thermal.conceptualGpuTempC >= 75
                          ? 'text-amber-500'
                          : 'text-emerald-500'
                    }`}
                  >
                    {thermal.conceptualGpuTempC}°C
                  </div>
                </div>

                <div className="p-3 rounded-lg bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800">
                  <div className="text-[11px] text-slate-500 dark:text-slate-400 flex items-center gap-1">
                    <Fan className="w-3.5 h-3.5 text-sky-500" />
                    {language === 'ar' ? 'مستوى الضوضاء' : 'Fan Acoustics'}
                  </div>
                  <div className="text-sm font-bold text-slate-900 dark:text-slate-100 mt-1.5">
                    {bi(language, noiseLabel)}
                  </div>
                </div>

                <div className="p-3 rounded-lg bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800">
                  <div className="text-[11px] text-slate-500 dark:text-slate-400">
                    {language === 'ar' ? 'الاختناق الحراري' : 'Thermal Throttle'}
                  </div>
                  <div
                    className={`text-sm font-bold mt-1.5 ${
                      thermal.throttlingWarning ? 'text-rose-500' : 'text-emerald-600 dark:text-emerald-400'
                    }`}
                  >
                    {thermal.throttlingWarning
                      ? language === 'ar'
                        ? 'تحذير اختناق!'
                        : 'Throttling Risk'
                      : language === 'ar'
                        ? 'نطاق آمن'
                        : 'Nominal'}
                  </div>
                </div>
              </div>

              <div className="p-3 rounded-lg bg-slate-100 dark:bg-slate-800/70 text-xs text-slate-700 dark:text-slate-300">
                <strong className="font-semibold text-slate-900 dark:text-slate-100">
                  {language === 'ar' ? 'حالة ضغط الهواء: ' : 'Airflow Pressure State: '}
                </strong>
                {bi(language, pressureText)}
              </div>
            </div>
          </div>
        </section>
      </div>
    </div>
  );
};
