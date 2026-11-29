import React, { useMemo, useState } from 'react';
import {
  AlertTriangle,
  CheckCircle2,
  Cpu,
  Crosshair,
  Play,
  Redo2,
  RotateCcw,
  RotateCw,
  ShieldAlert,
  Undo2,
} from 'lucide-react';
import { PC_BUILD_STEPS } from '../data/simulations';
import {
  evaluateSimulatedPost,
  PC_STEP_TARGET_RULES,
  validatePcBuildStep,
  validatePcTargetPlacement,
} from '../engine/assemblyEngine';
import { bi, UI_STRINGS } from '../i18n/translations';
import { useLabStore } from '../store/useLabStore';
import { HardwareViewport3D } from '../three/HardwareViewport3D';
import { PostDiagnosticState } from '../types/hardware';

const PHYSICAL_TARGET_ZONES: Array<{ id: string; ar: string; en: string }> = [
  { id: 'pc_case', ar: 'هيكل الصندوق (Chassis)', en: 'PC Chassis / Bays' },
  { id: 'motherboard', ar: 'اللوحة الأم (Socket / DIMM / M.2 / PCIe)', en: 'Motherboard Slots' },
  { id: 'cpu', ar: 'سطح المعالج (CPU IHS)', en: 'CPU IHS / Mount' },
  { id: 'psu', ar: 'مزود الطاقة (PSU)', en: 'PSU Modular Headers' },
];

export const PcBuilderView: React.FC = () => {
  const language = useLabStore((s) => s.language);
  const theme = useLabStore((s) => s.theme);
  const graphicsQuality = useLabStore((s) => s.graphicsQuality);
  const savedSteps = useLabStore((s) => s.progress.completedBuilderSteps);
  const setBuilderProgress = useLabStore((s) => s.setBuilderProgress);

  const [mode, setMode] = useState<'guided' | 'independent'>('guided');
  const [coolerChoice, setCoolerChoice] = useState<'air' | 'liquid'>('air');
  const [hasIntegratedGraphics, setHasIntegratedGraphics] = useState<boolean>(false);
  const [completedSteps, setCompletedSteps] = useState<string[]>(savedSteps);
  const [redoStack, setRedoStack] = useState<string[]>([]);
  const [feedback, setFeedback] = useState<{ type: 'ok' | 'err'; text: string } | null>(null);
  const [postState, setPostState] = useState<PostDiagnosticState | null>(null);
  const [biosTab, setBiosTab] = useState<'main' | 'boot' | 'monitor'>('main');
  const [draggedStepId, setDraggedStepId] = useState<string | null>(null);

  // Selected part for physical slot targeting & orientation keying alignment
  const [activePartStepId, setActivePartStepId] = useState<string | null>(null);
  const [orientationDeg, setOrientationDeg] = useState<number>(0);

  const nextGuidedStep = useMemo(
    () => PC_BUILD_STEPS.find((s) => !completedSteps.includes(s.id)),
    [completedSteps]
  );

  const selectedStepId = activePartStepId ?? nextGuidedStep?.id ?? null;
  const selectedStep = PC_BUILD_STEPS.find((s) => s.id === selectedStepId) ?? null;
  const selectedRule = selectedStepId ? PC_STEP_TARGET_RULES[selectedStepId] : null;

  // Map completed build steps to visible 3D component mesh IDs.
  // Keep the motherboard visible during bench-assembly steps (CPU/RAM/NVMe/paste/cooler)
  // so learners can click the motherboard directly in 3D instead of facing an empty chassis.
  const visible3DIds = useMemo(() => {
    const ids: string[] = ['pc_case'];
    const benchActive =
      completedSteps.includes('step-case-prep') ||
      completedSteps.includes('step-motherboard') ||
      ['step-cpu', 'step-ram', 'step-nvme', 'step-paste', 'step-cooler', 'step-motherboard'].includes(
        selectedStepId ?? ''
      );
    if (benchActive) ids.push('motherboard');
    if (completedSteps.includes('step-cpu')) ids.push('cpu');
    if (completedSteps.includes('step-ram')) ids.push('ram');
    if (completedSteps.includes('step-nvme')) ids.push('nvme_ssd');
    if (completedSteps.includes('step-cooler')) ids.push('cpu_cooler');
    if (completedSteps.includes('step-psu')) ids.push('psu');
    if (completedSteps.includes('step-sata')) ids.push('sata_ssd');
    if (completedSteps.includes('step-gpu')) ids.push('gpu');
    if (completedSteps.includes('step-cables')) ids.push('atx_24pin');
    if (completedSteps.includes('step-airflow')) ids.push('case_fans');
    return ids;
  }, [completedSteps, selectedStepId]);

  const commitInstall = (stepId: string, okText: string) => {
    const next = [...completedSteps, stepId];
    setCompletedSteps(next);
    setRedoStack([]);
    setPostState(null);
    setActivePartStepId(null);
    setOrientationDeg(0);
    setFeedback({ type: 'ok', text: okText });
    setBuilderProgress(next, next.length === PC_BUILD_STEPS.length);
  };

  const handleSelectPart = (stepId: string) => {
    setActivePartStepId(stepId);
    const rule = PC_STEP_TARGET_RULES[stepId];
    // Start keyed parts rotated 90° in independent mode so student practices real Pin-1/key notch alignment
    if (mode === 'independent' && rule?.requiresKeyAlignment) {
      setOrientationDeg(90);
    } else {
      setOrientationDeg(0);
    }
  };

  const attemptStepDirect = (stepId: string) => {
    const rule = PC_STEP_TARGET_RULES[stepId];
    // In Independent mode, never bypass physical slot targeting or orientation keying!
    if (mode === 'independent') {
      if (activePartStepId !== stepId) {
        handleSelectPart(stepId);
        setFeedback({
          type: 'err',
          text:
            language === 'ar'
              ? `وضع التدريب المستقل: اضبط زاوية المحاذاة ثم انقر على الموضع الفيزيائي الصحيح في المشهد 3D أو شريط التركيب.`
              : `Independent Mode: Align keying angle and click the physical target slot in 3D or the Mount bar.`,
        });
        return;
      }
      if (rule?.requiresKeyAlignment && orientationDeg !== 0) {
        setFeedback({ type: 'err', text: bi(language, rule.keyingHint) });
        return;
      }
      setFeedback({
        type: 'err',
        text:
          language === 'ar'
            ? `اختر موضع التركيب الصحيح (${rule ? rule.targetLabel.ar : 'المشهد 3D'}) لإتمام التثبيت.`
            : `Click the physical target slot (${rule ? rule.targetLabel.en : 'in 3D'}) to seat this component.`,
      });
      return;
    }

    // Guided mode still validates keying alignment and routes through target placement validator
    const guidedTarget = rule?.allowedTargets[0] ?? 'pc_case';
    const result = validatePcTargetPlacement(stepId, completedSteps, guidedTarget, orientationDeg);
    if (!result.valid) {
      setActivePartStepId(stepId);
      setFeedback({ type: 'err', text: bi(language, result.reason) });
      return;
    }
    commitInstall(stepId, bi(language, result.reason));
  };

  const attemptTargetPlacement = (targetZone: string) => {
    if (!selectedStepId) return;
    const result = validatePcTargetPlacement(selectedStepId, completedSteps, targetZone, orientationDeg);
    if (!result.valid) {
      setFeedback({ type: 'err', text: bi(language, result.reason) });
      return;
    }
    commitInstall(selectedStepId, bi(language, result.reason));
  };

  const handleUndo = () => {
    if (completedSteps.length === 0) return;
    const popped = completedSteps[completedSteps.length - 1];
    const next = completedSteps.slice(0, -1);
    setCompletedSteps(next);
    setRedoStack((r) => [popped, ...r]);
    setPostState(null);
    setBuilderProgress(next, false);
  };

  const handleRedo = () => {
    if (redoStack.length === 0) return;
    const [first, ...rest] = redoStack;
    const next = [...completedSteps, first];
    setCompletedSteps(next);
    setRedoStack(rest);
    setBuilderProgress(next, next.length === PC_BUILD_STEPS.length);
  };

  const handleReset = () => {
    setCompletedSteps([]);
    setRedoStack([]);
    setActivePartStepId(null);
    setOrientationDeg(0);
    setFeedback(null);
    setPostState(null);
    setBuilderProgress([], false);
  };

  const handleTestBoot = () => {
    const res = evaluateSimulatedPost(completedSteps, { hasIntegratedGraphics });
    setPostState(res);
  };

  const progressPct = Math.round((completedSteps.length / PC_BUILD_STEPS.length) * 100);

  return (
    <div className="h-full flex flex-col lg:flex-row overflow-hidden">
      {/* Left/Main 3D Interactive Workshop Stage + Simulated BIOS/POST */}
      <div className="flex-1 flex flex-col min-h-[380px] bg-slate-100 dark:bg-slate-950 overflow-hidden">
        {/* Workshop Header Bar */}
        <div className="px-4 py-3 bg-white dark:bg-slate-900 border-b border-slate-200 dark:border-slate-800 flex flex-wrap items-center justify-between gap-3">
          <div>
            <h1 className="text-base font-bold text-slate-900 dark:text-slate-100">
              {bi(language, UI_STRINGS.modules['pc-builder'])}
            </h1>
            <p className="text-xs text-slate-500 dark:text-slate-400 tabular-nums">
              {completedSteps.length} / {PC_BUILD_STEPS.length} ({progressPct}%) ·{' '}
              {language === 'ar'
                ? 'اختر القطعة واضبط زاوية المحاذاة ثم انقر على موضعها الصحيح في المشهد 3D'
                : 'Select a component, align keying angle, and click its physical target slot in 3D'}
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-2 text-xs">
            {/* Guided vs Independent Mode */}
            <div className="flex p-0.5 rounded-lg bg-slate-100 dark:bg-slate-950 border border-slate-200 dark:border-slate-800">
              <button
                type="button"
                onClick={() => {
                  setMode('guided');
                  setOrientationDeg(0);
                }}
                className={`px-2.5 py-1 rounded-md font-medium whitespace-nowrap ${
                  mode === 'guided' ? 'bg-sky-600 text-white' : 'text-slate-600 dark:text-slate-400'
                }`}
              >
                {language === 'ar' ? 'وضع إرشادي' : 'Guided Mode'}
              </button>
              <button
                type="button"
                onClick={() => setMode('independent')}
                className={`px-2.5 py-1 rounded-md font-medium whitespace-nowrap ${
                  mode === 'independent' ? 'bg-sky-600 text-white' : 'text-slate-600 dark:text-slate-400'
                }`}
              >
                {language === 'ar' ? 'تدريب مستقل' : 'Independent Mode'}
              </button>
            </div>

            {/* Cooler Choice */}
            <select
              value={coolerChoice}
              onChange={(e) => setCoolerChoice(e.target.value as 'air' | 'liquid')}
              aria-label={language === 'ar' ? 'نوع مبرد المعالج' : 'Cooler Type'}
              className="px-2.5 py-1.5 rounded-lg bg-slate-100 dark:bg-slate-950 border border-slate-200 dark:border-slate-800"
            >
              <option value="air">{language === 'ar' ? 'مبرد هوائي برج' : 'Air Tower Cooler'}</option>
              <option value="liquid">{language === 'ar' ? 'مبرد مائي AIO 240mm' : '240mm AIO Liquid'}</option>
            </select>

            <label className="inline-flex items-center gap-1.5 px-2.5 py-1.5 rounded-lg bg-slate-100 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 cursor-pointer whitespace-nowrap">
              <input
                type="checkbox"
                checked={hasIntegratedGraphics}
                onChange={(e) => setHasIntegratedGraphics(e.target.checked)}
                className="accent-sky-600"
              />
              <span>{language === 'ar' ? 'معالج بـ iGPU' : 'CPU w/ iGPU'}</span>
            </label>

            <button
              type="button"
              onClick={handleUndo}
              disabled={completedSteps.length === 0}
              aria-label={bi(language, UI_STRINGS.common.undo)}
              className="p-1.5 rounded-lg border border-slate-200 dark:border-slate-800 disabled:opacity-40 hover:bg-slate-100 dark:hover:bg-slate-800"
            >
              <Undo2 className="w-3.5 h-3.5" />
            </button>
            <button
              type="button"
              onClick={handleRedo}
              disabled={redoStack.length === 0}
              aria-label={bi(language, UI_STRINGS.common.redo)}
              className="p-1.5 rounded-lg border border-slate-200 dark:border-slate-800 disabled:opacity-40 hover:bg-slate-100 dark:hover:bg-slate-800"
            >
              <Redo2 className="w-3.5 h-3.5" />
            </button>
            <button
              type="button"
              onClick={handleReset}
              className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg border border-slate-200 dark:border-slate-800 hover:bg-slate-100 dark:hover:bg-slate-800"
            >
              <RotateCcw className="w-3.5 h-3.5" />
              {bi(language, UI_STRINGS.common.reset)}
            </button>
            <button
              type="button"
              onClick={handleTestBoot}
              className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-emerald-600 hover:bg-emerald-500 text-white font-medium whitespace-nowrap"
            >
              <Play className="w-3.5 h-3.5" />
              {language === 'ar' ? 'اختبار التشغيل و POST' : 'Power On & POST'}
            </button>
          </div>
        </div>

        {/* Physical Slot Placement & Orientation Keying Bar */}
        {selectedStep && !completedSteps.includes(selectedStep.id) && (
          <div className="px-4 py-2 bg-slate-50 dark:bg-slate-900/80 border-b border-slate-200 dark:border-slate-800 flex flex-wrap items-center justify-between gap-2 text-xs">
            <div className="flex flex-wrap items-center gap-2">
              <span className="inline-flex items-center gap-1 font-semibold text-sky-700 dark:text-sky-400">
                <Crosshair className="w-3.5 h-3.5" />
                {language === 'ar' ? 'القطعة المختارة:' : 'Active Part:'}
              </span>
              <span className="font-semibold text-slate-900 dark:text-slate-100">
                {bi(language, selectedStep.title)}
              </span>

              {selectedRule?.requiresKeyAlignment && (
                <button
                  type="button"
                  data-testid="rotate-part-btn"
                  onClick={() => setOrientationDeg((deg) => (deg + 90) % 360)}
                  className={`inline-flex items-center gap-1 px-2.5 py-1 rounded-md border font-mono text-[11px] font-medium transition-colors ${
                    orientationDeg === 0
                      ? 'bg-emerald-500/15 border-emerald-500/40 text-emerald-700 dark:text-emerald-300'
                      : 'bg-amber-500/15 border-amber-500/40 text-amber-700 dark:text-amber-300'
                  }`}
                >
                  <RotateCw className="w-3 h-3" />
                  <span>
                    {language === 'ar' ? `الزاوية: ${orientationDeg}°` : `Keying: ${orientationDeg}°`}
                    {orientationDeg === 0
                      ? language === 'ar'
                        ? ' (متطابق)'
                        : ' (Aligned)'
                      : language === 'ar'
                        ? ' (أدر للمحاذاة)'
                        : ' (Rotate)'}
                  </span>
                </button>
              )}
            </div>

            {/* Accessible Physical Target-Slot Buttons (mirroring direct 3D viewport click) */}
            <div className="flex flex-wrap items-center gap-1">
              <span className="text-[11px] text-slate-500 me-1">
                {language === 'ar' ? 'ركّب في:' : 'Mount on:'}
              </span>
              {PHYSICAL_TARGET_ZONES.map((z) => (
                <button
                  key={z.id}
                  type="button"
                  data-testid={`target-zone-${z.id}`}
                  onClick={() => attemptTargetPlacement(z.id)}
                  className="px-2 py-1 rounded bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 hover:border-sky-500 text-[11px] font-medium text-slate-700 dark:text-slate-200"
                >
                  {language === 'ar' ? z.ar : z.en}
                </button>
              ))}
            </div>
          </div>
        )}

        {/* 3D Build Target Drop & Click Zone */}
        <div
          onDragOver={(e) => e.preventDefault()}
          onDrop={(e) => {
            e.preventDefault();
            const stepId = e.dataTransfer.getData('text/plain') || draggedStepId;
            if (stepId) attemptStepDirect(stepId);
            setDraggedStepId(null);
          }}
          className="relative flex-1 min-h-[260px]"
        >
          <HardwareViewport3D
            mode="desktop"
            language={language}
            theme={theme}
            quality={graphicsQuality}
            desktopCoolerType={coolerChoice}
            sidePanelRemoved={completedSteps.includes('step-case-prep')}
            showLabels={false}
            showCables={completedSteps.includes('step-cables')}
            visibleOnlyComponentIds={visible3DIds}
            onSelectComponent={(cid) => attemptTargetPlacement(cid)}
            testId="pc-builder-viewport"
          />

          {/* Feedback Banner */}
          {feedback && (
            <div
              role="status"
              data-testid="pc-builder-feedback"
              className={`absolute top-3 start-3 end-3 max-w-xl px-3.5 py-2.5 rounded-lg border text-xs font-medium flex items-start gap-2 ${
                feedback.type === 'ok'
                  ? 'bg-emerald-950/95 border-emerald-700 text-emerald-100'
                  : 'bg-rose-950/95 border-rose-700 text-rose-100'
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

        {/* Simulated POST & Interactive UEFI/BIOS Output Drawer */}
        {postState && (
          <div className="border-t border-slate-200 dark:border-slate-800 bg-slate-950 text-slate-100 p-4 space-y-3 max-h-64 overflow-y-auto">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div className="flex items-center gap-3">
                <span className="font-mono text-xs font-semibold text-sky-400">
                  {postState.errorCode}
                </span>
                <span className="text-[11px] text-slate-400">
                  ({language === 'ar' ? 'قراءات محاكاة تعليمية — Simulated' : 'Simulated Diagnostics'})
                </span>
              </div>
              <div className="flex items-center gap-3 font-mono text-[11px]">
                {(['cpu', 'dram', 'vga', 'boot'] as const).map((led) => {
                  const st = postState.ledStatus[led];
                  return (
                    <span
                      key={led}
                      className={
                        st === 'ok'
                          ? 'text-emerald-400'
                          : st === 'err'
                            ? 'text-rose-400 font-bold'
                            : 'text-slate-500'
                      }
                    >
                      {led.toUpperCase()}: {st.toUpperCase()}
                    </span>
                  );
                })}
              </div>
            </div>

            <p className="text-xs text-slate-300">{bi(language, postState.message)}</p>

            {postState.passed && (
              <div className="rounded-lg border border-sky-800/70 bg-slate-900 p-3 space-y-2 font-mono text-xs">
                <div className="flex items-center justify-between border-b border-slate-800 pb-2">
                  <span className="text-sky-400 font-semibold">UEFI BIOS Utility (Simulated)</span>
                  <div className="flex gap-2">
                    {(['main', 'boot', 'monitor'] as const).map((t) => (
                      <button
                        key={t}
                        type="button"
                        onClick={() => setBiosTab(t)}
                        className={`px-2 py-0.5 rounded ${
                          biosTab === t ? 'bg-sky-600 text-white' : 'text-slate-400 hover:text-white'
                        }`}
                      >
                        {t.toUpperCase()}
                      </button>
                    ))}
                  </div>
                </div>
                {biosTab === 'main' && (
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-1.5 text-slate-300">
                    <div>CPU: Desktop 6-Core Processor ({hasIntegratedGraphics ? 'with iGPU' : 'No iGPU'})</div>
                    <div>Memory: 32768 MB DDR5 Dual-Channel (A2/B2)</div>
                    <div>
                      Storage M.2_1:{' '}
                      {completedSteps.includes('step-nvme') ? '1TB NVMe PCIe 4.0 x4' : 'Not Installed'}
                    </div>
                    <div>
                      Storage SATA_1:{' '}
                      {completedSteps.includes('step-sata') ? '1TB 2.5" SATA SSD' : 'Not Installed'}
                    </div>
                  </div>
                )}
                {biosTab === 'boot' && (
                  <div className="space-y-1 text-slate-300">
                    <div>Boot Mode: UEFI Only · Secure Boot: Enabled · TPM 2.0: Ready</div>
                    <div>
                      Boot Option #1:{' '}
                      {completedSteps.includes('step-nvme')
                        ? 'M.2_1 NVMe SSD (GPT)'
                        : completedSteps.includes('step-sata')
                          ? 'SATA_1 2.5" SSD (GPT)'
                          : 'None Detected (UEFI Setup Only)'}
                    </div>
                    <div>XMP / EXPO Memory Profile: Available</div>
                  </div>
                )}
                {biosTab === 'monitor' && (
                  <div className="grid grid-cols-1 sm:grid-cols-3 gap-1.5 text-slate-300">
                    <div>CPU Temp (Simulated): 36°C</div>
                    <div>CPU_FAN: 1,180 RPM (PWM)</div>
                    <div>+12V Rail: 12.02V (Nominal)</div>
                  </div>
                )}
              </div>
            )}
          </div>
        )}
      </div>

      {/* Right Assembly Steps / Parts Workbench */}
      <aside className="w-full lg:w-[390px] shrink-0 border-t lg:border-t-0 lg:border-s border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 flex flex-col max-h-[45vh] lg:max-h-full overflow-hidden">
        {mode === 'guided' && nextGuidedStep && (
          <div className="p-4 border-b border-slate-200 dark:border-slate-800 bg-sky-500/5 space-y-1.5">
            <div className="text-xs font-semibold text-sky-700 dark:text-sky-400 flex items-center gap-1.5">
              <Cpu className="w-3.5 h-3.5" />
              {language === 'ar' ? 'الخطوة الموصى بها الآن' : 'Next Recommended Step'}
            </div>
            <div className="text-sm font-bold text-slate-900 dark:text-slate-100">
              {bi(language, nextGuidedStep.title)}
            </div>
            <p className="text-xs text-slate-600 dark:text-slate-300">
              {bi(language, nextGuidedStep.instruction)}
            </p>
            <p className="text-[11px] text-amber-700 dark:text-amber-300 flex items-start gap-1 pt-1">
              <ShieldAlert className="w-3.5 h-3.5 shrink-0 mt-0.5" />
              <span>{bi(language, nextGuidedStep.safetyNote)}</span>
            </p>
          </div>
        )}

        <div className="flex-1 overflow-y-auto p-3 space-y-2">
          {PC_BUILD_STEPS.map((step) => {
            const done = completedSteps.includes(step.id);
            const isSelected = selectedStepId === step.id && !done;
            return (
              <div
                key={step.id}
                draggable={!done}
                onDragStart={(e) => {
                  setDraggedStepId(step.id);
                  e.dataTransfer.setData('text/plain', step.id);
                }}
                className={`p-3 rounded-lg border transition-colors ${
                  done
                    ? 'bg-emerald-500/5 border-emerald-500/30'
                    : isSelected
                      ? 'bg-sky-500/10 border-sky-500'
                      : 'bg-slate-50 dark:bg-slate-950/60 border-slate-200 dark:border-slate-800'
                }`}
              >
                <div className="flex items-start justify-between gap-2">
                  <button
                    type="button"
                    disabled={done}
                    onClick={() => handleSelectPart(step.id)}
                    className="space-y-0.5 min-w-0 text-start flex-1 disabled:cursor-default"
                  >
                    <div className="text-xs font-semibold text-slate-900 dark:text-slate-100">
                      {bi(language, step.title)}
                    </div>
                    {mode === 'guided' && (
                      <p className="text-[11px] text-slate-500 dark:text-slate-400">
                        {bi(language, step.instruction)}
                      </p>
                    )}
                  </button>
                  {done ? (
                    <span className="inline-flex items-center gap-1 text-[11px] font-medium text-emerald-600 dark:text-emerald-400 shrink-0">
                      <CheckCircle2 className="w-3.5 h-3.5" />
                      {language === 'ar' ? 'مثبّت' : 'Done'}
                    </span>
                  ) : (
                    <button
                      type="button"
                      onClick={() => attemptStepDirect(step.id)}
                      className="px-2.5 py-1 rounded-md text-xs font-medium bg-sky-600 hover:bg-sky-500 text-white shrink-0 whitespace-nowrap"
                    >
                      {mode === 'independent'
                        ? language === 'ar'
                          ? 'اختيار'
                          : 'Select'
                        : language === 'ar'
                          ? 'تركيب'
                          : 'Install'}
                    </button>
                  )}
                </div>
              </div>
            );
          })}
        </div>
      </aside>
    </div>
  );
};
