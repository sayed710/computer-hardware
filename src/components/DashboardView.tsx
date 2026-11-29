import React, { useRef, useState } from 'react';
import {
  BarChart3,
  CheckCircle2,
  Download,
  RotateCcw,
  Settings,
  Upload,
} from 'lucide-react';
import { HARDWARE_COMPONENTS } from '../data/components';
import { MAINTENANCE_LESSONS } from '../data/maintenance';
import { TROUBLESHOOTING_SCENARIOS } from '../data/troubleshooting';
import { useLabStore } from '../store/useLabStore';
import { GraphicsQuality } from '../types/hardware';

export const DashboardView: React.FC = () => {
  const {
    language,
    graphicsQuality,
    reducedMotion,
    progress,
    setGraphicsQuality,
    setReducedMotion,
    exportProgressJson,
    importProgressJson,
    resetProgress,
    setActiveModule,
  } = useLabStore();

  const fileInputRef = useRef<HTMLInputElement | null>(null);
  const [importStatus, setImportStatus] = useState<{ ok: boolean; msg: string } | null>(null);
  const [confirmReset, setConfirmReset] = useState(false);

  const totalComponents = HARDWARE_COMPONENTS.length;
  const dueReviewCount = Object.keys(progress.spacedRepetition).length;

  const topicRows = Object.entries(progress.topicAccuracy)
    .map(([topic, stat]) => ({
      topic,
      correct: stat.correct,
      total: stat.total,
      pct: stat.total > 0 ? Math.round((stat.correct / stat.total) * 100) : 0,
    }))
    .sort((a, b) => a.pct - b.pct);

  const handleDownloadJson = () => {
    const json = exportProgressJson();
    const blob = new Blob([json], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `hardwarelab3d-progress-${new Date().toISOString().slice(0, 10)}.json`;
    a.click();
    URL.revokeObjectURL(url);
  };

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => {
      const text = typeof reader.result === 'string' ? reader.result : '';
      const res = importProgressJson(text);
      if (res.ok) {
        setImportStatus({
          ok: true,
          msg: language === 'ar' ? 'تم استيراد ملف التقدم بنجاح.' : 'Progress imported successfully.',
        });
      } else {
        setImportStatus({
          ok: false,
          msg: res.error ?? (language === 'ar' ? 'فشل التحقق من الملف.' : 'Invalid progress file.'),
        });
      }
    };
    reader.readAsText(file);
    e.target.value = '';
  };

  return (
    <div className="h-full overflow-y-auto p-4 sm:p-6 bg-slate-50 dark:bg-slate-950">
      <div className="max-w-6xl mx-auto space-y-6">
        {/* Header */}
        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-3 border-b border-slate-200 dark:border-slate-800 pb-4">
          <div>
            <h1 className="text-xl sm:text-2xl font-bold text-slate-900 dark:text-slate-100 flex items-center gap-2">
              <BarChart3 className="w-5 h-5 text-sky-500" />
              {language === 'ar'
                ? 'لوحة التقدم والإعدادات المحلية'
                : 'Learning Progress Dashboard & Lab Preferences'}
            </h1>
            <p className="text-sm text-slate-600 dark:text-slate-400 mt-1">
              {language === 'ar'
                ? 'تُحفظ جميع إنجازاتك محلياً على جهازك (LocalStorage) مع إمكانية التصدير والاستيراد بصيغة JSON دون الحاجة لحساب.'
                : 'All progress is stored locally in your browser (LocalStorage) with schema-validated JSON export and import.'}
            </p>
          </div>
        </div>

        {/* Core Progress Metrics */}
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
          <div className="p-4 rounded-lg bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800">
            <div className="text-xs text-slate-500 dark:text-slate-400">
              {language === 'ar' ? 'المكونات المستكشفة / المُتقَنة' : 'Components Viewed / Mastered'}
            </div>
            <div className="text-2xl font-bold font-mono text-slate-900 dark:text-slate-100 mt-1 tabular-nums">
              {progress.viewedComponents.length} / {totalComponents}
            </div>
            <div className="text-xs text-emerald-600 dark:text-emerald-400 mt-1 font-mono">
              {language === 'ar'
                ? `مُتقَن: ${progress.masteredComponents.length}`
                : `Mastered: ${progress.masteredComponents.length}`}
            </div>
          </div>

          <div className="p-4 rounded-lg bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800">
            <div className="text-xs text-slate-500 dark:text-slate-400">
              {language === 'ar' ? 'محاكاة التجميع وفك المحمول' : 'PC Build & Laptop Repair Labs'}
            </div>
            <div className="mt-2 space-y-1 text-xs font-medium">
              <div className="flex items-center gap-1.5 text-slate-800 dark:text-slate-200">
                <CheckCircle2
                  className={`w-4 h-4 ${progress.pcBuildCompleted ? 'text-emerald-500' : 'text-slate-400'}`}
                />
                {language === 'ar' ? 'تجميع الحاسوب المكتبي' : 'Desktop PC Assembly'}
              </div>
              <div className="flex items-center gap-1.5 text-slate-800 dark:text-slate-200">
                <CheckCircle2
                  className={`w-4 h-4 ${progress.laptopRepairCompleted ? 'text-emerald-500' : 'text-slate-400'}`}
                />
                {language === 'ar' ? 'فك وصيانة المحمول' : 'Laptop Disassembly'}
              </div>
            </div>
          </div>

          <div className="p-4 rounded-lg bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800">
            <div className="text-xs text-slate-500 dark:text-slate-400">
              {language === 'ar' ? 'تذاكر الأعطال المحلولة' : 'Troubleshooting Tickets Solved'}
            </div>
            <div className="text-2xl font-bold font-mono text-slate-900 dark:text-slate-100 mt-1 tabular-nums">
              {progress.solvedTroubleshootingIds.length} / {TROUBLESHOOTING_SCENARIOS.length}
            </div>
            <div className="text-xs text-slate-500 dark:text-slate-400 mt-1 font-mono">
              {language === 'ar'
                ? `دروس الصيانة: ${progress.completedMaintenanceLessons.length}/${MAINTENANCE_LESSONS.length}`
                : `Maintenance: ${progress.completedMaintenanceLessons.length}/${MAINTENANCE_LESSONS.length}`}
            </div>
          </div>

          <div className="p-4 rounded-lg bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800">
            <div className="text-xs text-slate-500 dark:text-slate-400">
              {language === 'ar' ? 'مراجعة التكرار المتباعد' : 'Spaced Repetition Queue'}
            </div>
            <div className="text-2xl font-bold font-mono text-slate-900 dark:text-slate-100 mt-1 tabular-nums">
              {dueReviewCount}
            </div>
            <button
              type="button"
              onClick={() => setActiveModule('quizzes')}
              className="text-xs font-semibold text-sky-600 dark:text-sky-400 hover:underline mt-1"
            >
              {language === 'ar' ? 'الذهاب للاختبارات ←' : 'Open Quizzes →'}
            </button>
          </div>
        </div>

        {/* Topic Accuracy & Quiz History */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          <section className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-lg p-5 space-y-4">
            <h2 className="text-sm font-bold text-slate-900 dark:text-slate-100">
              {language === 'ar' ? 'الدقة حسب الموضوع (نقاط الضعف أولاً)' : 'Accuracy by Topic (Weakest First)'}
            </h2>
            {topicRows.length === 0 ? (
              <p className="text-xs text-slate-500 dark:text-slate-400">
                {language === 'ar'
                  ? 'أكمل اختباراً عملياً واحداً على الأقل لعرض تحليل نقاط القوة والضعف.'
                  : 'Complete at least one quiz to populate topic mastery analytics.'}
              </p>
            ) : (
              <div className="space-y-3">
                {topicRows.map((row) => (
                  <div key={row.topic} className="space-y-1">
                    <div className="flex justify-between text-xs">
                      <span className="font-medium text-slate-800 dark:text-slate-200">{row.topic}</span>
                      <span className="font-mono text-slate-500 tabular-nums">
                        {row.correct}/{row.total} ({row.pct}%)
                      </span>
                    </div>
                    <div className="h-2 rounded bg-slate-200 dark:bg-slate-800 overflow-hidden">
                      <div
                        className={`h-full ${
                          row.pct >= 80 ? 'bg-emerald-500' : row.pct >= 50 ? 'bg-amber-500' : 'bg-rose-500'
                        }`}
                        style={{ width: `${row.pct}%` }}
                      />
                    </div>
                  </div>
                ))}
              </div>
            )}
          </section>

          <section className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-lg p-5 space-y-4">
            <h2 className="text-sm font-bold text-slate-900 dark:text-slate-100">
              {language === 'ar' ? 'سجل الاختبارات الأخيرة' : 'Recent Quiz History'}
            </h2>
            {progress.quizHistory.length === 0 ? (
              <p className="text-xs text-slate-500 dark:text-slate-400">
                {language === 'ar' ? 'لا توجد محاولات مسجلة بعد.' : 'No graded quiz attempts recorded yet.'}
              </p>
            ) : (
              <div className="divide-y divide-slate-200 dark:divide-slate-800">
                {progress.quizHistory.slice(0, 6).map((attempt) => (
                  <div key={attempt.id} className="py-2.5 flex items-center justify-between text-xs">
                    <div>
                      <span className="font-semibold text-slate-900 dark:text-slate-100 uppercase">
                        {attempt.mode}
                      </span>
                      <span className="text-slate-500 mx-2 font-mono">
                        {new Date(attempt.date).toLocaleDateString()}
                      </span>
                    </div>
                    <span className="font-mono font-bold text-sky-600 dark:text-sky-400 tabular-nums">
                      {attempt.score}/{attempt.total} ({attempt.percentage}%)
                    </span>
                  </div>
                ))}
              </div>
            )}
          </section>
        </div>

        {/* Graphics Quality, Accessibility & Backup Controls */}
        <section className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-lg p-5 space-y-5">
          <h2 className="text-sm font-bold text-slate-900 dark:text-slate-100 flex items-center gap-2">
            <Settings className="w-4 h-4 text-sky-500" />
            {language === 'ar' ? 'إعدادات الأداء والوصول والنسخ الاحتياطي' : 'Graphics, Accessibility & Progress Backup'}
          </h2>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <div className="space-y-3">
              <div className="text-xs font-medium text-slate-700 dark:text-slate-300">
                {language === 'ar' ? 'جودة الرسوميات ثلاثية الأبعاد (3D DPR)' : '3D Graphics Quality Preset'}
              </div>
              <div className="flex flex-wrap gap-2">
                {(['ultra', 'high', 'medium', 'low'] as GraphicsQuality[]).map((q) => (
                  <button
                    key={q}
                    type="button"
                    onClick={() => setGraphicsQuality(q)}
                    className={`px-3 py-1.5 rounded-md text-xs font-semibold border transition-colors ${
                      graphicsQuality === q
                        ? 'bg-sky-600 text-white border-sky-500'
                        : 'bg-slate-50 dark:bg-slate-950 border-slate-200 dark:border-slate-800 text-slate-700 dark:text-slate-300'
                    }`}
                  >
                    {q === 'ultra'
                      ? language === 'ar'
                        ? 'فائقة (Ultra)'
                        : 'Ultra'
                      : q === 'high'
                        ? language === 'ar'
                          ? 'عالية (High)'
                          : 'High'
                        : q === 'medium'
                          ? language === 'ar'
                            ? 'متوسطة (Medium)'
                            : 'Medium'
                          : language === 'ar'
                            ? 'اقتصادية (Low)'
                            : 'Low'}
                  </button>
                ))}
              </div>

              <label className="flex items-center gap-2.5 text-xs text-slate-700 dark:text-slate-300 pt-2 cursor-pointer">
                <input
                  type="checkbox"
                  checked={reducedMotion}
                  onChange={(e) => setReducedMotion(e.target.checked)}
                  className="rounded accent-sky-500"
                />
                <span>
                  {language === 'ar'
                    ? 'تفعيل وضع تقليل الحركة (انتقالات فورية للكاميرا والتفكيك)'
                    : 'Enable Reduced Motion (instant camera & explode transitions)'}
                </span>
              </label>
            </div>

            <div className="space-y-3">
              <div className="text-xs font-medium text-slate-700 dark:text-slate-300">
                {language === 'ar' ? 'إدارة ملف التقدم (JSON Local-First)' : 'Manage Local Progress (JSON)'}
              </div>
              <div className="flex flex-wrap gap-2">
                <button
                  type="button"
                  onClick={handleDownloadJson}
                  className="px-3 py-2 rounded-md bg-slate-900 dark:bg-slate-100 text-white dark:text-slate-900 text-xs font-semibold flex items-center gap-1.5 hover:opacity-90"
                >
                  <Download className="w-3.5 h-3.5" />
                  {language === 'ar' ? 'تصدير JSON' : 'Export JSON'}
                </button>

                <button
                  type="button"
                  onClick={() => fileInputRef.current?.click()}
                  className="px-3 py-2 rounded-md border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 text-slate-800 dark:text-slate-200 text-xs font-semibold flex items-center gap-1.5 hover:border-sky-400"
                >
                  <Upload className="w-3.5 h-3.5" />
                  {language === 'ar' ? 'استيراد JSON' : 'Import JSON'}
                </button>
                <input
                  ref={fileInputRef}
                  type="file"
                  accept="application/json"
                  onChange={handleFileChange}
                  className="hidden"
                />

                {!confirmReset ? (
                  <button
                    type="button"
                    onClick={() => setConfirmReset(true)}
                    className="px-3 py-2 rounded-md border border-rose-300 dark:border-rose-900 text-rose-600 dark:text-rose-400 text-xs font-semibold flex items-center gap-1.5 hover:bg-rose-50 dark:hover:bg-rose-950/30"
                  >
                    <RotateCcw className="w-3.5 h-3.5" />
                    {language === 'ar' ? 'إعادة تعيين التقدم' : 'Reset Progress'}
                  </button>
                ) : (
                  <div className="flex items-center gap-1.5">
                    <button
                      type="button"
                      onClick={() => {
                        resetProgress();
                        setConfirmReset(false);
                      }}
                      className="px-3 py-2 rounded-md bg-rose-600 text-white text-xs font-semibold"
                    >
                      {language === 'ar' ? 'تأكيد المسح' : 'Confirm Reset'}
                    </button>
                    <button
                      type="button"
                      onClick={() => setConfirmReset(false)}
                      className="px-2.5 py-2 rounded-md border border-slate-300 dark:border-slate-700 text-xs"
                    >
                      {language === 'ar' ? 'إلغاء' : 'Cancel'}
                    </button>
                  </div>
                )}
              </div>

              {importStatus && (
                <p
                  className={`text-xs font-medium ${
                    importStatus.ok ? 'text-emerald-600 dark:text-emerald-400' : 'text-rose-600 dark:text-rose-400'
                  }`}
                >
                  {importStatus.msg}
                </p>
              )}
            </div>
          </div>
        </section>
      </div>
    </div>
  );
};
