import React, { useMemo, useState } from 'react';
import {
  AlertTriangle,
  Box,
  CheckCircle2,
  Eye,
  RotateCcw,
  ShieldAlert,
  Wrench,
  X,
} from 'lucide-react';
import { HARDWARE_COMPONENTS } from '../data/components';
import { LAPTOP_REPAIR_STEPS } from '../data/simulations';
import { validateLaptopRepairStep } from '../engine/assemblyEngine';
import { bi, UI_STRINGS } from '../i18n/translations';
import { useLabStore } from '../store/useLabStore';
import { HardwareViewport3D } from '../three/HardwareViewport3D';

const STEP_TO_REMOVABLE_PART: Record<string, string> = {
  'lap-bottom-cover': 'laptop_bottom_cover',
  'lap-service-ram': 'sodimm',
  'lap-service-ssd': 'nvme_ssd',
  'lap-inspect-wifi': 'wifi_card',
  'lap-clean-cooling': 'laptop_cooling',
};

export const LaptopRepairView: React.FC = () => {
  const language = useLabStore((s) => s.language);
  const theme = useLabStore((s) => s.theme);
  const graphicsQuality = useLabStore((s) => s.graphicsQuality);
  const markLaptopRepairCompleted = useLabStore((s) => s.markLaptopRepairCompleted);

  const [completed, setCompleted] = useState<string[]>([]);
  const [reinstalledParts, setReinstalledParts] = useState<string[]>([]);
  const [inspectedPartId, setInspectedPartId] = useState<string | null>(null);
  const [feedback, setFeedback] = useState<{ type: 'ok' | 'err' | 'hazard'; text: string } | null>(null);

  const bottomCoverRemoved = completed.includes('lap-bottom-cover') && !completed.includes('lap-reconnect-battery');
  const disconnectedBattery =
    completed.includes('lap-disconnect-battery') && !completed.includes('lap-reconnect-battery');
  const verifiedPoweredOn = completed.includes('lap-verify');
  const nextStep = useMemo(() => LAPTOP_REPAIR_STEPS.find((s) => !completed.includes(s.id)), [completed]);

  const removedComponentIds = useMemo(() => {
    if (completed.includes('lap-reconnect-battery')) return [];
    const removed: string[] = [];
    for (const [stepId, partId] of Object.entries(STEP_TO_REMOVABLE_PART)) {
      if (completed.includes(stepId) && !reinstalledParts.includes(partId)) {
        removed.push(partId);
      }
    }
    return removed;
  }, [completed, reinstalledParts]);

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
    if (stepId === 'lap-reconnect-battery') {
      setReinstalledParts([]);
      setInspectedPartId(null);
    }
    setFeedback({ type: 'ok', text: bi(language, res.reason) });
    if (next.length === LAPTOP_REPAIR_STEPS.length) {
      markLaptopRepairCompleted();
    }
  };

  const handleViewportComponentClick = (componentId: string) => {
    // Clicking a part already resting on the ESD mat opens 360° isolated inspection
    if (removedComponentIds.includes(componentId) && componentId !== 'laptop_bottom_cover') {
      setInspectedPartId(componentId);
      return;
    }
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

  const togglePartSeat = (partId: string) => {
    setReinstalledParts((prev) =>
      prev.includes(partId) ? prev.filter((id) => id !== partId) : [...prev, partId]
    );
  };

  const getPartLabel = (partId: string): string => {
    if (partId === 'laptop_bottom_cover') {
      return language === 'ar' ? 'الغطاء السفلي (D-Cover)' : 'Bottom Cover (D-Cover)';
    }
    const comp = HARDWARE_COMPONENTS.find((c) => c.id === partId);
    if (!comp) return partId;
    return language === 'ar' ? comp.nameAr : comp.nameEn;
  };

  const inspectedComp = inspectedPartId
    ? HARDWARE_COMPONENTS.find((c) => c.id === inspectedPartId)
    : null;

  return (
    <div className="h-full flex flex-col lg:flex-row overflow-hidden">
      {/* Left 3D Laptop Repair ESD Workbench Stage */}
      <div className="flex-1 flex flex-col bg-slate-100 dark:bg-slate-950 min-h-[340px]">
        <div className="px-4 py-3 bg-white dark:bg-slate-900 border-b border-slate-200 dark:border-slate-800 flex flex-wrap items-center justify-between gap-2">
          <div>
            <h1 className="text-base font-bold text-slate-900 dark:text-slate-100">
              {bi(language, UI_STRINGS.modules['laptop-repair'])}
            </h1>
            <p className="text-xs text-slate-500 dark:text-slate-400">
              {language === 'ar'
                ? 'طاولة صيانة ESD تفاعلية: فك الأجزاء لتنتقل فعلياً إلى فرش ESD وافحصها 360° مع احترام فصل البطارية.'
                : 'Interactive ESD workbench: removed parts rest physically on the anti-static mat for 360° inspection while enforcing battery safety.'}
            </p>
          </div>
          <div className="flex items-center gap-2">
            {inspectedPartId && (
              <button
                type="button"
                onClick={() => setInspectedPartId(null)}
                className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-medium bg-amber-600 hover:bg-amber-500 text-white"
              >
                <Box className="w-3.5 h-3.5" />
                {language === 'ar' ? 'العودة لطاولة الصيانة' : 'Back to Workbench'}
              </button>
            )}
            <button
              type="button"
              data-testid="laptop-repair-reset-btn"
              onClick={() => {
                setCompleted([]);
                setReinstalledParts([]);
                setInspectedPartId(null);
                setFeedback(null);
              }}
              className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs border border-slate-200 dark:border-slate-800 hover:bg-slate-100 dark:hover:bg-slate-800"
            >
              <RotateCcw className="w-3.5 h-3.5" />
              {bi(language, UI_STRINGS.common.reset)}
            </button>
          </div>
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
          {inspectedPartId ? (
            <HardwareViewport3D
              mode="isolated"
              isolatedMeshKey={inspectedPartId}
              selectedComponentId={inspectedPartId}
              language={language}
              theme={theme}
              quality={graphicsQuality}
              workbenchMode={true}
              fansRunning={false}
              cameraPreset="iso"
              testId="laptop-repair-isolated-viewport"
            />
          ) : (
            <HardwareViewport3D
              mode="laptop"
              language={language}
              theme={theme}
              quality={graphicsQuality}
              laptopProfile="business"
              laptopLidAngle={bottomCoverRemoved ? 15 : 108}
              bottomCoverRemoved={bottomCoverRemoved}
              disconnectedBattery={disconnectedBattery}
              removedComponentIds={removedComponentIds}
              workbenchMode={true}
              fansRunning={verifiedPoweredOn}
              explodeFactor={0}
              cameraPreset={bottomCoverRemoved ? 'bottom' : 'iso'}
              cameraTrigger={completed.length}
              showLabels={bottomCoverRemoved}
              onSelectComponent={handleViewportComponentClick}
              testId="laptop-repair-viewport"
            />
          )}

          {/* Inspected Component Overlay Card */}
          {inspectedComp && (
            <div className="absolute bottom-3 start-3 end-3 max-w-lg p-3 rounded-xl bg-white/95 dark:bg-slate-900/95 border border-slate-200 dark:border-slate-800 shadow-lg text-xs space-y-1">
              <div className="flex items-center justify-between gap-2">
                <span className="font-bold text-slate-900 dark:text-slate-100">
                  {language === 'ar' ? inspectedComp.nameAr : inspectedComp.nameEn}
                </span>
                <button
                  type="button"
                  onClick={() => setInspectedPartId(null)}
                  aria-label={bi(language, UI_STRINGS.common.close)}
                  className="p-1 rounded hover:bg-slate-100 dark:hover:bg-slate-800"
                >
                  <X className="w-3.5 h-3.5" />
                </button>
              </div>
              <p className="text-[11px] text-slate-600 dark:text-slate-300">
                {bi(language, inspectedComp.whatItIs)}
              </p>
            </div>
          )}

          {/* ESD Mat Removed Parts Tray */}
          {!inspectedPartId && removedComponentIds.length > 0 && (
            <div
              data-testid="laptop-removed-tray"
              className="absolute bottom-3 start-3 end-3 z-10 p-2.5 rounded-xl bg-white/95 dark:bg-slate-900/95 border border-slate-200 dark:border-slate-800 shadow-md flex flex-wrap items-center gap-2 text-xs"
            >
              <span className="font-semibold text-slate-700 dark:text-slate-200 text-[11px] whitespace-nowrap">
                {language === 'ar' ? 'قطع مفكوكة على فرش ESD:' : 'Removed Parts on ESD Mat:'}
              </span>
              {removedComponentIds.map((partId) => (
                <div
                  key={partId}
                  className="inline-flex items-center gap-1 px-2 py-1 rounded-md bg-slate-100 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 text-[11px]"
                >
                  <span className="font-medium text-slate-800 dark:text-slate-200">{getPartLabel(partId)}</span>
                  {partId !== 'laptop_bottom_cover' && (
                    <>
                      <button
                        type="button"
                        onClick={() => setInspectedPartId(partId)}
                        className="p-0.5 rounded hover:bg-sky-500/20 text-sky-600 dark:text-sky-400"
                        title={language === 'ar' ? 'فحص 360°' : 'Inspect 360°'}
                      >
                        <Eye className="w-3.5 h-3.5" />
                      </button>
                      <button
                        type="button"
                        onClick={() => togglePartSeat(partId)}
                        className="px-1.5 py-0.5 rounded bg-emerald-600/15 text-emerald-700 dark:text-emerald-300 hover:bg-emerald-600/25 font-medium"
                      >
                        {language === 'ar' ? 'إعادة التركيب' : 'Reinstall'}
                      </button>
                    </>
                  )}
                </div>
              ))}
            </div>
          )}

          {feedback && (
            <div
              role="status"
              data-testid="laptop-repair-feedback"
              data-feedback-type={feedback.type}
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
          <span
            data-testid="laptop-repair-status"
            className="font-mono text-xs text-slate-500 tabular-nums"
          >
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
                      data-testid={`laptop-repair-step-${step.id}`}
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
