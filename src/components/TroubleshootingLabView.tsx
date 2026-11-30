import React, { useState } from 'react';
import {
  Activity,
  CheckCircle2,
  ClipboardCheck,
  Cpu,
  Eye,
  HardDrive,
  ShieldAlert,
  ShieldCheck,
  Terminal,
} from 'lucide-react';
import { TROUBLESHOOTING_SCENARIOS } from '../data/troubleshooting';
import { evaluateTroubleshootingAttempt, TroubleshootingEvaluation } from '../engine/troubleshootingEngine';
import { bi, UI_STRINGS } from '../i18n/translations';
import { useLabStore } from '../store/useLabStore';
import { DiagnosticToolId } from '../types/hardware';

const TOOL_LABELS: Record<DiagnosticToolId, { ar: string; en: string }> = {
  visual_inspect: { ar: 'فحص بصري وفيزيائي', en: 'Visual Inspection' },
  post_leds: { ar: 'مؤشرات POST LEDs', en: 'POST Debug LEDs' },
  bios: { ar: 'شاشة BIOS / UEFI', en: 'UEFI / BIOS Setup' },
  hw_monitor: { ar: 'مراقب الحرارة والجهد', en: 'Hardware Monitor' },
  smart: { ar: 'قراءات SMART للأقراص', en: 'SMART Drive Health' },
  memtest: { ar: 'اختبار الذاكرة MemTest', en: 'Memory Diagnostics' },
  windows_diag: { ar: 'أدوات Windows (Event/Disk)', en: 'Windows Diagnostics' },
};

export const TroubleshootingLabView: React.FC = () => {
  const language = useLabStore((s) => s.language);
  const solvedIds = useLabStore((s) => s.progress.solvedTroubleshootingIds);
  const markSolved = useLabStore((s) => s.markTroubleshootingSolved);

  const [selectedId, setSelectedId] = useState<string>(TROUBLESHOOTING_SCENARIOS[0].id);
  const [inspectedTools, setInspectedTools] = useState<DiagnosticToolId[]>([]);
  const [chosenActionId, setChosenActionId] = useState<string | null>(null);
  const [chosenVerificationId, setChosenVerificationId] = useState<string | null>(null);
  const [evaluation, setEvaluation] = useState<TroubleshootingEvaluation | null>(null);
  const [failedAttempts, setFailedAttempts] = useState<{
    incorrectCount: number;
    unsafeCount: number;
    wrongVerificationCount: number;
  }>({
    incorrectCount: 0,
    unsafeCount: 0,
    wrongVerificationCount: 0,
  });

  const scenario = TROUBLESHOOTING_SCENARIOS.find((s) => s.id === selectedId) ?? TROUBLESHOOTING_SCENARIOS[0];

  const handleSelectScenario = (id: string) => {
    setSelectedId(id);
    setInspectedTools([]);
    setChosenActionId(null);
    setChosenVerificationId(null);
    setEvaluation(null);
    setFailedAttempts({ incorrectCount: 0, unsafeCount: 0, wrongVerificationCount: 0 });
  };

  const runTool = (toolId: DiagnosticToolId) => {
    if (!inspectedTools.includes(toolId)) {
      setInspectedTools((prev) => [...prev, toolId]);
    }
  };

  const submitAction = () => {
    if (!chosenActionId) return;
    const res = evaluateTroubleshootingAttempt(
      scenario,
      inspectedTools,
      chosenActionId,
      failedAttempts,
      chosenVerificationId
    );
    setEvaluation(res);
    if (res.solved) {
      markSolved(scenario.id);
    } else if (!res.safe) {
      setFailedAttempts((prev) => ({ ...prev, unsafeCount: prev.unsafeCount + 1 }));
    } else if (!res.actionCorrect) {
      setFailedAttempts((prev) => ({ ...prev, incorrectCount: prev.incorrectCount + 1 }));
    } else if (chosenVerificationId && !res.verified) {
      setFailedAttempts((prev) => ({
        ...prev,
        wrongVerificationCount: prev.wrongVerificationCount + 1,
      }));
    }
  };

  const availableTools = Object.keys(scenario.diagnostics) as DiagnosticToolId[];

  return (
    <div className="h-full flex flex-col lg:flex-row overflow-hidden">
      {/* Left Ticket Queue */}
      <aside className="w-full lg:w-80 shrink-0 border-b lg:border-b-0 lg:border-e border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 overflow-y-auto max-h-56 lg:max-h-full">
        <div className="p-4 border-b border-slate-200 dark:border-slate-800">
          <h1 className="text-base font-bold text-slate-900 dark:text-slate-100">
            {bi(language, UI_STRINGS.modules.troubleshooting)}
          </h1>
          <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5 tabular-nums">
            {language === 'ar'
              ? `تم حل ${solvedIds.length} من ${TROUBLESHOOTING_SCENARIOS.length} تذاكر`
              : `${solvedIds.length} of ${TROUBLESHOOTING_SCENARIOS.length} tickets resolved`}
          </p>
        </div>

        <div className="divide-y divide-slate-100 dark:divide-slate-800">
          {TROUBLESHOOTING_SCENARIOS.map((sc) => {
            const isSolved = solvedIds.includes(sc.id);
            const active = sc.id === scenario.id;
            return (
              <button
                key={sc.id}
                type="button"
                data-testid={`ts-scenario-${sc.id}`}
                onClick={() => handleSelectScenario(sc.id)}
                className={`w-full text-start p-3.5 transition-colors space-y-1 ${
                  active
                    ? 'bg-sky-500/10 text-sky-700 dark:text-sky-300'
                    : 'hover:bg-slate-50 dark:hover:bg-slate-800/50 text-slate-800 dark:text-slate-200'
                }`}
              >
                <div className="flex items-start justify-between gap-2">
                  <span className="text-xs font-semibold leading-snug">{bi(language, sc.title)}</span>
                  {isSolved && <CheckCircle2 className="w-4 h-4 text-emerald-500 shrink-0" />}
                </div>
                <div className="text-[11px] text-slate-500 dark:text-slate-400">
                  {sc.device === 'desktop' ? (language === 'ar' ? 'مكتبي' : 'Desktop') : language === 'ar' ? 'محمول' : 'Laptop'} ·{' '}
                  {bi(language, UI_STRINGS.depths[sc.difficulty])}
                </div>
              </button>
            );
          })}
        </div>
      </aside>

      {/* Main Ticket Investigation Workbench */}
      <div className="flex-1 overflow-y-auto p-6">
        <div className="max-w-4xl mx-auto space-y-6">
          {/* Simulated Readings Disclosure */}
          <div className="px-3.5 py-2 rounded-lg bg-slate-100 dark:bg-slate-900 border border-slate-200 dark:border-slate-800 text-xs text-slate-600 dark:text-slate-400">
            {bi(language, UI_STRINGS.info.simulatedNotice)}
          </div>

          {/* Ticket & Symptoms */}
          <section className="p-5 rounded-xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 space-y-4">
            <div>
              <h2 className="text-lg font-bold text-slate-900 dark:text-slate-100">
                {bi(language, scenario.title)}
              </h2>
              <p className="text-sm text-slate-700 dark:text-slate-300 mt-1.5">
                {bi(language, scenario.ticket)}
              </p>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4 pt-2 border-t border-slate-100 dark:border-slate-800 text-xs">
              <div>
                <h3 className="font-semibold text-slate-900 dark:text-slate-100 mb-1.5">
                  {language === 'ar' ? 'الأعراض المرصودة' : 'Observable Symptoms'}
                </h3>
                <ul className="list-disc ps-5 space-y-1 text-slate-600 dark:text-slate-300">
                  {scenario.symptoms.map((sym, i) => (
                    <li key={i}>{bi(language, sym)}</li>
                  ))}
                </ul>
              </div>
              <div>
                <h3 className="font-semibold text-slate-900 dark:text-slate-100 mb-1.5">
                  {language === 'ar' ? 'الفرضيات المحتملة' : 'Possible Causes'}
                </h3>
                <ul className="list-disc ps-5 space-y-1 text-slate-600 dark:text-slate-300">
                  {scenario.possibleCauses.map((c, i) => (
                    <li key={i}>{bi(language, c)}</li>
                  ))}
                </ul>
              </div>
            </div>
          </section>

          {/* Step 1: Run Simulated Diagnostic Tools */}
          <section className="p-5 rounded-xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 space-y-4">
            <div>
              <h3 className="text-sm font-bold text-slate-900 dark:text-slate-100 flex items-center gap-2">
                <Activity className="w-4 h-4 text-sky-500" />
                {language === 'ar'
                  ? 'الخطوة 1: تشغيل أدوات التشخيص وجمع الأدلة (Simulated)'
                  : 'Step 1: Run Diagnostic Tools & Gather Evidence (Simulated)'}
              </h3>
              <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
                {language === 'ar'
                  ? 'اختر أدوات التشخيص المرتبطة بالأعراض بدقة (تشغيل أدوات غير ذات صلة يخفض درجة الكفاءة المنهجية).'
                  : 'Select only the diagnostic tools relevant to the symptoms—running irrelevant tools lowers your methodology precision score.'}
              </p>
            </div>

            <div className="flex flex-wrap gap-2">
              {availableTools.map((toolId) => {
                const ran = inspectedTools.includes(toolId);
                return (
                  <button
                    key={toolId}
                    type="button"
                    data-testid={`ts-tool-${toolId}`}
                    onClick={() => runTool(toolId)}
                    className={`inline-flex items-center gap-1.5 px-3 py-2 rounded-lg text-xs font-medium border transition-colors ${
                      ran
                        ? 'bg-sky-600 text-white border-sky-500'
                        : 'bg-slate-50 dark:bg-slate-950 border-slate-200 dark:border-slate-800 hover:border-sky-500'
                    }`}
                  >
                    {toolId === 'visual_inspect' ? (
                      <Eye className="w-3.5 h-3.5" />
                    ) : toolId === 'smart' ? (
                      <HardDrive className="w-3.5 h-3.5" />
                    ) : toolId === 'bios' ? (
                      <Cpu className="w-3.5 h-3.5" />
                    ) : (
                      <Terminal className="w-3.5 h-3.5" />
                    )}
                    {bi(language, TOOL_LABELS[toolId])}
                  </button>
                );
              })}
            </div>

            {inspectedTools.length > 0 && (
              <div className="space-y-2 pt-2">
                {inspectedTools.map((toolId) => {
                  const output = scenario.diagnostics[toolId];
                  if (!output) return null;
                  return (
                    <div
                      key={toolId}
                      className="p-3 rounded-lg bg-slate-950 text-slate-100 border border-slate-800 font-mono text-xs space-y-1"
                    >
                      <div className="text-sky-400 font-semibold">{bi(language, TOOL_LABELS[toolId])}</div>
                      <p className="text-slate-200 leading-relaxed">{bi(language, output)}</p>
                    </div>
                  );
                })}
              </div>
            )}
          </section>

          {/* Step 2: Select Safe Corrective Action */}
          <section className="p-5 rounded-xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 space-y-4">
            <h3 className="text-sm font-bold text-slate-900 dark:text-slate-100 flex items-center gap-2">
              <ClipboardCheck className="w-4 h-4 text-sky-500" />
              {language === 'ar' ? 'الخطوة 2: اختيار الإجراء التصحيحي الآمن' : 'Step 2: Select Safe Corrective Action'}
            </h3>

            <div className="space-y-2">
              {scenario.actions.map((act) => (
                <label
                  key={act.id}
                  data-testid={`ts-action-${act.id}`}
                  className={`flex items-start gap-3 p-3.5 rounded-lg border cursor-pointer transition-colors ${
                    chosenActionId === act.id
                      ? 'bg-sky-500/10 border-sky-500'
                      : 'bg-slate-50 dark:bg-slate-950/60 border-slate-200 dark:border-slate-800 hover:border-slate-400'
                  }`}
                >
                  <input
                    type="radio"
                    name="ts-action"
                    checked={chosenActionId === act.id}
                    onChange={() => setChosenActionId(act.id)}
                    className="mt-1 accent-sky-600"
                  />
                  <span className="text-sm text-slate-800 dark:text-slate-200">{bi(language, act.label)}</span>
                </label>
              ))}
            </div>
          </section>

          {/* Step 3: Post-Repair Verification Stage */}
          <section
            data-testid="ts-verification-section"
            className="p-5 rounded-xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 space-y-4"
          >
            <div>
              <h3 className="text-sm font-bold text-slate-900 dark:text-slate-100 flex items-center gap-2">
                <ShieldCheck className="w-4 h-4 text-emerald-500" />
                {language === 'ar'
                  ? 'الخطوة 3: اختيار اختبار التحقق بعد الإصلاح (Post-Repair Verification)'
                  : 'Step 3: Select Post-Repair Verification Test'}
              </h3>
              <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
                {language === 'ar'
                  ? 'لا تُغلق أي تذكرة دعم فني قبل تنفيذ فحص عملي يثبت زوال السبب الجذري واستقرار النظام.'
                  : 'Never close a hardware support ticket before running a targeted check that confirms the root fault is resolved.'}
              </p>
            </div>

            <div className="space-y-2">
              {scenario.verificationOptions.map((ver) => (
                <label
                  key={ver.id}
                  data-testid={`ts-verify-${ver.id}`}
                  className={`flex items-start gap-3 p-3.5 rounded-lg border cursor-pointer transition-colors ${
                    chosenVerificationId === ver.id
                      ? 'bg-emerald-500/10 border-emerald-500'
                      : 'bg-slate-50 dark:bg-slate-950/60 border-slate-200 dark:border-slate-800 hover:border-slate-400'
                  }`}
                >
                  <input
                    type="radio"
                    name="ts-verify"
                    checked={chosenVerificationId === ver.id}
                    onChange={() => setChosenVerificationId(ver.id)}
                    className="mt-1 accent-emerald-600"
                  />
                  <span className="text-sm text-slate-800 dark:text-slate-200">{bi(language, ver.label)}</span>
                </label>
              ))}
            </div>

            <button
              type="button"
              data-testid="ts-submit-btn"
              onClick={submitAction}
              disabled={!chosenActionId}
              className="px-4 py-2 rounded-lg bg-sky-600 hover:bg-sky-500 disabled:opacity-40 text-white text-sm font-medium transition-colors"
            >
              {language === 'ar' ? 'تنفيذ الإجراء والتحقق النهائي' : 'Apply Repair & Run Verification'}
            </button>
          </section>

          {/* Evaluation & Root Cause Feedback */}
          {evaluation && (
            <section
              data-testid="ts-evaluation-result"
              data-solved={String(evaluation.solved)}
              data-verified={String(evaluation.verified)}
              className={`p-5 rounded-xl border space-y-3 ${
                evaluation.solved
                  ? 'bg-emerald-500/10 border-emerald-500/40'
                  : evaluation.awaitingVerification
                    ? 'bg-amber-500/10 border-amber-500/40'
                    : 'bg-rose-500/10 border-rose-500/40'
              }`}
            >
              <div className="flex flex-wrap items-center justify-between gap-2">
                <div className="flex items-center gap-2 font-bold text-sm">
                  {evaluation.solved ? (
                    <CheckCircle2 className="w-5 h-5 text-emerald-500" />
                  ) : (
                    <ShieldAlert
                      className={`w-5 h-5 ${evaluation.awaitingVerification ? 'text-amber-500' : 'text-rose-500'}`}
                    />
                  )}
                  <span>
                    {evaluation.solved
                      ? language === 'ar'
                        ? 'تم حل التذكرة والتحقق بنجاح'
                        : 'Ticket Resolved & Verified'
                      : !evaluation.safe
                        ? language === 'ar'
                          ? 'إجراء غير آمن — مرفوض'
                          : 'Unsafe Procedure Rejected'
                        : evaluation.awaitingVerification
                          ? language === 'ar'
                            ? 'الإصلاح صحيح — بانتظار التحقق العملي المناسب (الخطوة 3)'
                            : 'Repair Correct — Post-Repair Verification Required (Step 3)'
                          : language === 'ar'
                            ? 'تشخيص غير دقيق — أعد فحص الأدلة'
                            : 'Incorrect Diagnosis — Review Telemetry'}
                  </span>
                </div>
                <span className="font-mono text-sm font-bold tabular-nums">
                  {language === 'ar' ? 'الدرجة:' : 'Score:'} {evaluation.score}/100
                </span>
              </div>

              <p className="text-sm text-slate-800 dark:text-slate-200">{bi(language, evaluation.feedback)}</p>

              {evaluation.verificationFeedback && (
                <div className="px-3 py-2 rounded-lg bg-white/70 dark:bg-slate-950/60 border border-slate-200 dark:border-slate-800 text-xs text-slate-700 dark:text-slate-200">
                  <strong className="me-1.5">
                    {language === 'ar' ? 'تقييم التحقق:' : 'Verification Check:'}
                  </strong>
                  {bi(language, evaluation.verificationFeedback)}
                </div>
              )}

              {evaluation.breakdown && (
                <div className="flex flex-wrap gap-3 text-[11px] font-mono text-slate-600 dark:text-slate-300 pt-1">
                  <span>
                    {language === 'ar' ? 'أدلة موجهة:' : 'Relevant Evidence:'}{' '}
                    <strong>
                      {evaluation.breakdown.relevantUsed.length}/{evaluation.breakdown.relevantTotal}
                    </strong>
                  </span>
                  <span>
                    {language === 'ar' ? 'أدوات غير مرتبطة:' : 'Irrelevant Tools:'}{' '}
                    <strong className={evaluation.breakdown.irrelevantUsed.length > 0 ? 'text-amber-500' : 'text-emerald-500'}>
                      {evaluation.breakdown.irrelevantUsed.length}
                    </strong>
                  </span>
                  <span>
                    {language === 'ar' ? 'التحقق بعد الإصلاح:' : 'Post-Repair Verification:'}{' '}
                    <strong className={evaluation.breakdown.verificationPassed ? 'text-emerald-500' : 'text-amber-500'}>
                      {evaluation.breakdown.verificationPassed ? 'PASS' : 'PENDING'}
                    </strong>
                  </span>
                  <span>
                    {language === 'ar' ? 'التقييم المنهجي:' : 'Methodology:'}{' '}
                    <strong>{evaluation.methodologyGrade}</strong>
                  </span>
                </div>
              )}

              {evaluation.solved && (
                <div className="pt-3 border-t border-emerald-500/20 space-y-2 text-xs text-slate-700 dark:text-slate-300">
                  <div>
                    <strong className="text-slate-900 dark:text-slate-100">
                      {language === 'ar' ? 'السبب الجذري (Root Cause): ' : 'Root Cause: '}
                    </strong>
                    {bi(language, scenario.rootCause)}
                  </div>
                  <div>
                    <strong className="text-slate-900 dark:text-slate-100">
                      {language === 'ar' ? 'نتيجة التحقق: ' : 'Verification: '}
                    </strong>
                    {bi(language, scenario.verificationResult)}
                  </div>
                </div>
              )}
            </section>
          )}
        </div>
      </div>
    </div>
  );
};
