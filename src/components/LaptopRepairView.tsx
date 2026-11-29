import React, { useMemo, useState } from 'react';
import { AlertTriangle, CheckCircle2, RotateCcw, ShieldAlert, Wrench } from 'lucide-react';
import { LAPTOP_REPAIR_STEPS } from '../data/simulations';
import { validateLaptopRepairStep } from '../engine/assemblyEngine';
import { bi, UI_STRINGS } from '../i18n/translations';
import { useLabStore } from '../store/useLabStore';
import { HardwareViewport3D } from '../three/HardwareViewport3D';

export const LaptopRepairView: React.FC = () => {
  const language = useLabStore((s) => s.language);
  const theme = useLabStore((s) => s.theme);
  const graphicsQuality = useLabStore((s) => s.graphicsQuality);
  const markLaptopRepairCompleted = useLabStore((s) => s.markLaptopRepairCompleted);

  const [completed, setCompleted] = useState<string[]>([]);
  const [feedback, setFeedback] = useState<{ type: 'ok' | 'err' | 'hazard'; text: string } | null>(null);

  const bottomCoverRemoved = completed.includes('lap-bottom-cover') && !completed.includes('lap-reconnect-battery');
  const nextStep = useMemo(() => LAPTOP_REPAIR_STEPS.find((s) => !completed.includes(s.id)), [completed]);

  const handlePerformStep = (stepId: string) => {
    const res = validateLaptopRepairStep(stepId, completed);
    if (!res.valid) {
      setFeedback({
        type: res.criticalViolation ? 'hazard' : 'err',
        text: bi(language, res.reason),
      });
      return;
    }
    const next = [...completed, stepId];
    setCompleted(next);
    setFeedback({ type: 'ok', text: bi(language, res.reason) });
    if (next.length === LAPTOP_REPAIR_STEPS.length) {
      markLaptopRepairCompleted();
    }
  };

  const handleViewportComponentClick = (componentId: string) => {
    // Map clicked 3D laptop part to its real corresponding step ID in LAPTOP_REPAIR_STEPS
    if (componentId === 'laptop_battery') {
      if (!completed.includes('lap-disconnect-battery')) {
        handlePerformStep('lap-disconnect-battery');
      } else if (!completed.includes('lap-reconnect-battery')) {
        handlePerformStep('lap-reconnect-battery');
      }
      return;
    }
    if (componentId === 'front_panel') {
      if (!completed.includes('lap-shutdown')) {
        handlePerformStep('lap-shutdown');
      } else if (!completed.includes('lap-unplug')) {
        handlePerformStep('lap-unplug');
      } else if (!completed.includes('lap-verify')) {
        handlePerformStep('lap-verify');
      }
      return;
    }
    const map: Record<string, string> = {
      sodimm: 'lap-service-ram',
      nvme_ssd: 'lap-service-ssd',
      wifi_card: 'lap-inspect-wifi',
      laptop_cooling: 'lap-clean-cooling',
      laptop_display: 'lap-shutdown',
      pc_case: 'lap-bottom-cover',
      motherboard: 'lap-bottom-cover',
    };
    const targetStep = map[componentId];
    if (targetStep) {
      handlePerformStep(targetStep);
    }
  };

  return (
    <div className="h-full flex flex-col lg:flex-row overflow-hidden">
      {/* Left 3D Laptop Repair Stage */}
      <div className="flex-1 flex flex-col bg-slate-100 dark:bg-slate-950 min-h-[340px]">
        <div className="px-4 py-3 bg-white dark:bg-slate-900 border-b border-slate-200 dark:border-slate-800 flex flex-wrap items-center justify-between gap-2">
          <div>
            <h1 className="text-base font-bold text-slate-900 dark:text-slate-100">
              {bi(language, UI_STRINGS.modules['laptop-repair'])}
            </h1>
            <p className="text-xs text-slate-500 dark:text-slate-400">
              {language === 'ar'
                ? 'ورشة صيانة آمنة: انقر مباشرة على المكونات في العرض 3D أو استخدم قائمة الخطوات مع احترام فصل البطارية.'
                : 'Guided virtual repair bench: click 3D internal parts directly or use the checklist while enforcing battery disconnect safety.'}
            </p>
          </div>
          <button
            type="button"
            onClick={() => {
              setCompleted([]);
              setFeedback(null);
            }}
            className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs border border-slate-200 dark:border-slate-800 hover:bg-slate-100 dark:hover:bg-slate-800"
          >
            <RotateCcw className="w-3.5 h-3.5" />
            {bi(language, UI_STRINGS.common.reset)}
          </button>
        </div>

        {/* Manufacturer Service Manual & Battery Safety Banner */}
        <div className="px-4 py-2 bg-amber-500/10 border-b border-amber-500/25 text-xs text-amber-900 dark:text-amber-200 flex items-center gap-2">
          <ShieldAlert className="w-4 h-4 shrink-0 text-amber-600 dark:text-amber-400" />
          <span>
            {language === 'ar'
              ? 'إشعار مهني: تختلف خطوات الفك الفعلية حسب كل طراز؛ راجع دائماً دليل الخدمة الرسمي للمصنع (OEM Service Manual). لا تثقب أو تثني بطارية الليثيوم أبداً.'
              : 'Service Notice: Real disassembly procedures depend on the manufacturer’s official service manual. Never puncture, bend, or open a Li-ion battery.'}
          </span>
        </div>

        <div className="relative flex-1">
          <HardwareViewport3D
            mode="laptop"
            language={language}
            theme={theme}
            quality={graphicsQuality}
            laptopProfile="business"
            laptopLidAngle={bottomCoverRemoved ? 15 : 108}
            bottomCoverRemoved={bottomCoverRemoved}
            explodeFactor={bottomCoverRemoved ? 0.32 : 0}
            cameraPreset={bottomCoverRemoved ? 'bottom' : 'iso'}
            cameraTrigger={completed.length}
            showLabels={bottomCoverRemoved}
            onSelectComponent={handleViewportComponentClick}
            testId="laptop-repair-viewport"
          />

          {feedback && (
            <div
              role="status"
              className={`absolute top-3 start-3 end-3 max-w-xl px-3.5 py-2.5 rounded-lg border text-xs font-medium flex items-start gap-2 ${
                feedback.type === 'ok'
                  ? 'bg-emerald-950/95 border-emerald-700 text-emerald-100'
                  : 'bg-rose-950/95 border-rose-600 text-rose-100'
              }`}
            >
              {feedback.type === 'ok' ? (
                <CheckCircle2 className="w-4 h-4 text-emerald-400 shrink-0 mt-0.5" />
              ) : (
                <AlertTriangle className="w-4 h-4 text-rose-400 shrink-0 mt-0.5" />
              )}
              <span>{feedback.text}</span>
            </div>
          )}
        </div>
      </div>

      {/* Right Guided Procedure List */}
      <aside className="w-full lg:w-[410px] shrink-0 border-t lg:border-t-0 lg:border-s border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 flex flex-col max-h-[48vh] lg:max-h-full overflow-hidden">
        <div className="p-4 border-b border-slate-200 dark:border-slate-800 flex items-center justify-between">
          <span className="text-sm font-semibold flex items-center gap-1.5">
            <Wrench className="w-4 h-4 text-sky-500" />
            {language === 'ar' ? 'خطوات الصيانة الآمنة' : 'Safe Repair Checklist'}
          </span>
          <span className="font-mono text-xs text-slate-500 tabular-nums">
            {completed.length} / {LAPTOP_REPAIR_STEPS.length}
          </span>
        </div>

        <div className="flex-1 overflow-y-auto p-3 space-y-2.5">
          {LAPTOP_REPAIR_STEPS.map((step) => {
            const done = completed.includes(step.id);
            const isCurrent = nextStep?.id === step.id;
            return (
              <div
                key={step.id}
                className={`p-3 rounded-lg border space-y-1.5 ${
                  done
                    ? 'bg-emerald-500/5 border-emerald-500/30'
                    : isCurrent
                      ? 'bg-sky-500/10 border-sky-500'
                      : 'bg-slate-50 dark:bg-slate-950/60 border-slate-200 dark:border-slate-800'
                }`}
              >
                <div className="flex items-start justify-between gap-2">
                  <div className="text-xs font-semibold text-slate-900 dark:text-slate-100">
                    {bi(language, step.title)}
                  </div>
                  {done ? (
                    <span className="text-[11px] font-medium text-emerald-600 dark:text-emerald-400 shrink-0">
                      {language === 'ar' ? 'مكتمل' : 'Done'}
                    </span>
                  ) : (
                    <button
                      type="button"
                      onClick={() => handlePerformStep(step.id)}
                      className="px-2.5 py-1 rounded-md text-xs font-medium bg-sky-600 hover:bg-sky-500 text-white shrink-0 whitespace-nowrap"
                    >
                      {language === 'ar' ? 'تنفيذ' : 'Perform'}
                    </button>
                  )}
                </div>
                <p className="text-[11px] text-slate-600 dark:text-slate-300">
                  {bi(language, step.instruction)}
                </p>
                <p
                  className={`text-[11px] ${
                    step.criticalHazard
                      ? 'text-rose-700 dark:text-rose-400 font-medium'
                      : 'text-amber-700 dark:text-amber-300'
                  }`}
                >
                  {bi(language, step.warning)}
                </p>
              </div>
            );
          })}
        </div>
      </aside>
    </div>
  );
};
