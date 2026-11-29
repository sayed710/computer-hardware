import React, { useEffect, useMemo, useRef, useState } from 'react';
import {
  Box,
  Cable,
  ChevronDown,
  ChevronUp,
  Crosshair,
  Eye,
  EyeOff,
  Gauge,
  Image as ImageIcon,
  Info,
  Layers,
  Maximize2,
  RotateCcw,
  Search,
  Sun,
  Tag,
  X,
} from 'lucide-react';
import { HARDWARE_COMPONENTS } from '../data/components';
import { bi, UI_STRINGS } from '../i18n/translations';
import { useLabStore } from '../store/useLabStore';
import { HardwareViewport3D, ViewportMode } from '../three/HardwareViewport3D';
import { CameraPreset, GraphicsQuality, LaptopProfile, LightingPreset, MotherboardFormFactor } from '../types/hardware';
import { ComponentInfoPanel } from './ComponentInfoPanel';

const DESKTOP_REF_IMAGE = '/src/assets/images/desktop_internals_ref_1795961637373.jpg';
const LAPTOP_REF_IMAGE = '/src/assets/images/laptop_internals_ref_1795961637183.jpg';

interface ExplorerViewProps {
  mode: 'desktop' | 'laptop' | 'motherboard';
}

const DESKTOP_IDS = ['pc_case', 'motherboard', 'cpu', 'cpu_cooler', 'ram', 'gpu', 'nvme_ssd', 'sata_ssd', 'hdd', 'psu', 'case_fans', 'atx_24pin', 'front_panel'];
const LAPTOP_IDS = ['laptop_display', 'motherboard', 'cpu', 'sodimm', 'nvme_ssd', 'laptop_battery', 'laptop_cooling', 'wifi_card', 'front_panel'];
const MOBO_IDS = ['motherboard', 'cpu', 'vrm', 'ram', 'gpu', 'nvme_ssd', 'chipset', 'cmos_battery', 'bios_chip', 'atx_24pin', 'sata_ssd', 'front_panel'];

export const ExplorerView: React.FC<ExplorerViewProps> = ({ mode }) => {
  const language = useLabStore((s) => s.language);
  const theme = useLabStore((s) => s.theme);
  const graphicsQuality = useLabStore((s) => s.graphicsQuality);
  const setGraphicsQuality = useLabStore((s) => s.setGraphicsQuality);
  const reducedMotion = useLabStore((s) => s.reducedMotion);
  const selectedComponentId = useLabStore((s) => s.selectedComponentId);
  const infoPanelOpen = useLabStore((s) => s.infoPanelOpen);
  const selectComponent = useLabStore((s) => s.selectComponent);
  const setInfoPanelOpen = useLabStore((s) => s.setInfoPanelOpen);

  const scene = useLabStore((s) => s.scene);
  const updateScene = useLabStore((s) => s.updateScene);
  const setCameraPreset = useLabStore((s) => s.setCameraPreset);
  const toggleHideComponent = useLabStore((s) => s.toggleHideComponent);
  const showAllComponents = useLabStore((s) => s.showAllComponents);
  const setLaptopProfile = useLabStore((s) => s.setLaptopProfile);
  const setMotherboardFormFactor = useLabStore((s) => s.setMotherboardFormFactor);
  const setDesktopCoolerType = useLabStore((s) => s.setDesktopCoolerType);
  const setLightingPreset = useLabStore((s) => s.setLightingPreset);
  const resetScene = useLabStore((s) => s.resetScene);

  const [dockExpanded, setDockExpanded] = useState(true);
  const [treeOpen, setTreeOpen] = useState(false);
  const [treeQuery, setTreeQuery] = useState('');
  const [refPhotoOpen, setRefPhotoOpen] = useState(false);
  const [focusTrigger, setFocusTrigger] = useState(0);
  const stageRef = useRef<HTMLDivElement | null>(null);

  const modeComponentIds = mode === 'desktop' ? DESKTOP_IDS : mode === 'laptop' ? LAPTOP_IDS : MOBO_IDS;
  const hierarchyItems = useMemo(() => {
    const q = treeQuery.trim().toLowerCase();
    return HARDWARE_COMPONENTS.filter((c) => modeComponentIds.includes(c.id)).filter(
      (c) =>
        !q ||
        c.nameEn.toLowerCase().includes(q) ||
        c.nameAr.toLowerCase().includes(q) ||
        c.abbreviation.toLowerCase().includes(q)
    );
  }, [modeComponentIds, treeQuery]);

  // Keyboard shortcuts for 3D accessibility (R reset, E explode, X x-ray, L labels, H dock)
  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.target instanceof HTMLInputElement || e.target instanceof HTMLTextAreaElement || e.target instanceof HTMLSelectElement) return;
      const k = e.key.toLowerCase();
      if (k === 'r') setCameraPreset('iso');
      else if (k === 'e') updateScene({ explodeFactor: scene.explodeFactor > 0.5 ? 0 : 1 });
      else if (k === 'x') updateScene({ xrayMode: !scene.xrayMode });
      else if (k === 'l') updateScene({ showLabels: !scene.showLabels });
      else if (k === 'h') setDockExpanded((v) => !v);
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [scene.explodeFactor, scene.xrayMode, scene.showLabels, setCameraPreset, updateScene]);

  const handleFullscreen = () => {
    if (!stageRef.current) return;
    if (!document.fullscreenElement) {
      stageRef.current.requestFullscreen?.().catch(() => {});
    } else {
      document.exitFullscreen?.().catch(() => {});
    }
  };

  const handleIsolateToggle = (componentId: string) => {
    if (scene.isolatedComponentId === componentId) {
      updateScene({ isolatedComponentId: null });
    } else {
      updateScene({ isolatedComponentId: componentId });
    }
  };

  const cameraPresets: CameraPreset[] = ['iso', 'macro', 'front', 'back', 'top', 'bottom', 'left', 'right'];
  const effectiveViewportMode: ViewportMode = scene.isolatedComponentId ? 'isolated' : mode;

  return (
    <div className="h-full w-full flex overflow-hidden relative">
      {/* Main 3D Stage */}
      <div ref={stageRef} className="relative flex-1 h-full bg-slate-100 dark:bg-slate-950 overflow-hidden">
        <HardwareViewport3D
          mode={effectiveViewportMode}
          language={language}
          theme={theme}
          quality={graphicsQuality}
          reducedMotion={reducedMotion}
          explodeFactor={scene.explodeFactor}
          xrayMode={scene.xrayMode}
          showLabels={scene.showLabels}
          showCables={scene.showCables}
          sidePanelRemoved={scene.sidePanelRemoved}
          bottomCoverRemoved={scene.bottomCoverRemoved}
          laptopLidAngle={scene.laptopLidAngle}
          laptopProfile={scene.laptopProfile}
          motherboardFormFactor={scene.motherboardFormFactor}
          showDataFlow={scene.showDataFlow}
          desktopCoolerType={scene.desktopCoolerType}
          lightingPreset={scene.lightingPreset}
          isolatedMeshKey={scene.isolatedComponentId}
          selectedComponentId={selectedComponentId}
          hiddenComponentIds={scene.hiddenComponentIds}
          tracedComponentId={scene.tracedComponentId}
          cameraPreset={scene.cameraPreset}
          cameraTrigger={scene.cameraTrigger}
          focusComponentTrigger={focusTrigger}
          onSelectComponent={(cid) => selectComponent(cid, true)}
          testId={`viewport-${mode}`}
        />

        {/* Minimal Top-Start Context Strip (No backdrop-blur over WebGL) */}
        <div className="absolute top-3 start-3 z-10 flex flex-wrap items-center gap-2 max-w-[calc(100%-24px)]">
          <div className="px-3 py-1.5 rounded-lg bg-white/95 dark:bg-slate-900/95 border border-slate-200 dark:border-slate-800 flex items-center gap-2.5 text-xs">
            <span className="font-semibold text-slate-900 dark:text-slate-100 whitespace-nowrap">
              {bi(language, UI_STRINGS.modules[mode])}
            </span>
            <span className="text-slate-400 hidden sm:inline" aria-hidden="true">·</span>
            <span className="text-slate-500 dark:text-slate-400 hidden sm:inline whitespace-nowrap">
              {scene.isolatedComponentId
                ? language === 'ar'
                  ? 'وضع العزل 360° (GLB)'
                  : '360° Isolated GLB Part'
                : language === 'ar'
                  ? 'نموذج GLB ثلاثي الأبعاد PBR'
                  : 'PBR GLB 3D Hardware Model'}
            </span>
          </div>

          {/* Mode-specific configuration selector */}
          {mode === 'desktop' && !scene.isolatedComponentId && (
            <div className="flex items-center p-0.5 rounded-lg bg-white/95 dark:bg-slate-900/95 border border-slate-200 dark:border-slate-800 text-xs">
              {(['air', 'liquid'] as const).map((ct) => (
                <button
                  key={ct}
                  type="button"
                  onClick={() => setDesktopCoolerType(ct)}
                  className={`px-2.5 py-1 rounded-md font-medium transition-colors whitespace-nowrap ${
                    scene.desktopCoolerType === ct
                      ? 'bg-sky-600 text-white'
                      : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white'
                  }`}
                >
                  {ct === 'air'
                    ? language === 'ar'
                      ? 'تبريد هوائي'
                      : 'Air Cooler'
                    : language === 'ar'
                      ? 'تبريد مائي AIO'
                      : 'AIO Liquid'}
                </button>
              ))}
            </div>
          )}

          {mode === 'laptop' && !scene.isolatedComponentId && (
            <div className="flex items-center p-0.5 rounded-lg bg-white/95 dark:bg-slate-900/95 border border-slate-200 dark:border-slate-800 text-xs">
              {(['business', 'gaming', 'ultrabook'] as LaptopProfile[]).map((prof) => (
                <button
                  key={prof}
                  type="button"
                  onClick={() => setLaptopProfile(prof)}
                  className={`px-2.5 py-1 rounded-md font-medium transition-colors whitespace-nowrap ${
                    scene.laptopProfile === prof
                      ? 'bg-sky-600 text-white'
                      : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white'
                  }`}
                >
                  {prof === 'business'
                    ? language === 'ar'
                      ? 'أعمال (قابل للترقية)'
                      : 'Business'
                    : prof === 'gaming'
                      ? language === 'ar'
                        ? 'ألعاب (مروحتان)'
                        : 'Gaming'
                      : language === 'ar'
                        ? 'نحيف (ذاكرة ملحومة)'
                        : 'Thin & Light'}
                </button>
              ))}
            </div>
          )}

          {mode === 'motherboard' && !scene.isolatedComponentId && (
            <div className="flex items-center p-0.5 rounded-lg bg-white/95 dark:bg-slate-900/95 border border-slate-200 dark:border-slate-800 text-xs">
              {(['ATX', 'Micro-ATX', 'Mini-ITX'] as MotherboardFormFactor[]).map((ff) => (
                <button
                  key={ff}
                  type="button"
                  onClick={() => setMotherboardFormFactor(ff)}
                  className={`px-2.5 py-1 rounded-md font-mono font-medium transition-colors whitespace-nowrap ${
                    scene.motherboardFormFactor === ff
                      ? 'bg-sky-600 text-white'
                      : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white'
                  }`}
                >
                  {ff}
                </button>
              ))}
            </div>
          )}

          {/* Component Hierarchy & Info Panel Toggle Buttons */}
          <button
            type="button"
            onClick={() => setTreeOpen((v) => !v)}
            className={`inline-flex items-center gap-1.5 px-2.5 py-1.5 rounded-lg text-xs font-medium border transition-colors whitespace-nowrap ${
              treeOpen
                ? 'bg-sky-600 text-white border-sky-500'
                : 'bg-white/95 dark:bg-slate-900/95 text-slate-700 dark:text-slate-200 border-slate-200 dark:border-slate-800 hover:border-sky-500'
            }`}
          >
            <Layers className="w-3.5 h-3.5" />
            {bi(language, UI_STRINGS.common.components)}
          </button>

          <button
            type="button"
            onClick={() => setInfoPanelOpen(!infoPanelOpen)}
            className={`inline-flex items-center gap-1.5 px-2.5 py-1.5 rounded-lg text-xs font-medium border transition-colors whitespace-nowrap ${
              infoPanelOpen
                ? 'bg-sky-600 text-white border-sky-500'
                : 'bg-white/95 dark:bg-slate-900/95 text-slate-700 dark:text-slate-200 border-slate-200 dark:border-slate-800 hover:border-sky-500'
            }`}
          >
            <Info className="w-3.5 h-3.5" />
            {language === 'ar' ? 'تفاصيل المكون' : 'Inspector'}
          </button>

          {(mode === 'desktop' || mode === 'laptop') && !scene.isolatedComponentId && (
            <button
              type="button"
              data-testid="toggle-reference-photo-btn"
              onClick={() => setRefPhotoOpen((v) => !v)}
              className={`inline-flex items-center gap-1.5 px-2.5 py-1.5 rounded-lg text-xs font-medium border transition-colors whitespace-nowrap ${
                refPhotoOpen
                  ? 'bg-emerald-600 text-white border-emerald-500'
                  : 'bg-white/95 dark:bg-slate-900/95 text-slate-700 dark:text-slate-200 border-slate-200 dark:border-slate-800 hover:border-sky-500'
              }`}
            >
              <ImageIcon className="w-3.5 h-3.5" />
              {language === 'ar' ? 'صورة مرجعية حقيقية' : 'Real Reference Photo'}
            </button>
          )}

          {selectedComponentId && !scene.isolatedComponentId && (
            <button
              type="button"
              onClick={() => setFocusTrigger((n) => n + 1)}
              aria-label={language === 'ar' ? 'تركيز الكاميرا على المكون' : 'Focus Selected Component'}
              title={language === 'ar' ? 'تركيز الكاميرا على المكون' : 'Focus Selected Component'}
              className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg text-xs font-medium border bg-white/95 dark:bg-slate-900/95 text-slate-700 dark:text-slate-200 border-slate-200 dark:border-slate-800 hover:border-sky-500 transition-colors whitespace-nowrap"
            >
              <Crosshair className="w-3.5 h-3.5" />
              {language === 'ar' ? 'تركيز' : 'Focus'}
            </button>
          )}

          {scene.isolatedComponentId && (
            <button
              type="button"
              onClick={() => updateScene({ isolatedComponentId: null })}
              className="inline-flex items-center gap-1.5 px-2.5 py-1.5 rounded-lg text-xs font-medium bg-amber-600 text-white hover:bg-amber-500 transition-colors whitespace-nowrap"
            >
              <Box className="w-3.5 h-3.5" />
              {bi(language, UI_STRINGS.controls.exitIsolate)}
            </button>
          )}
        </div>

        {/* Real Studio Reference Photo Comparison Card (No backdrop-blur over WebGL) */}
        {refPhotoOpen && (mode === 'desktop' || mode === 'laptop') && !scene.isolatedComponentId && (
          <div
            data-testid="reference-photo-card"
            className="absolute top-14 end-3 z-20 w-72 sm:w-80 rounded-xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700 shadow-xl overflow-hidden"
          >
            <div className="px-3 py-2 border-b border-slate-200 dark:border-slate-800 flex items-center justify-between text-xs font-semibold">
              <span>
                {mode === 'desktop'
                  ? language === 'ar'
                    ? 'مرجع فوتوغرافي: داخل الحاسوب المكتبي'
                    : 'Studio Reference: Desktop PC Internals'
                  : language === 'ar'
                    ? 'مرجع فوتوغرافي: داخل الحاسوب المحمول'
                    : 'Studio Reference: Laptop Internals'}
              </span>
              <button
                type="button"
                onClick={() => setRefPhotoOpen(false)}
                aria-label="Close reference photo"
                className="p-1 rounded hover:bg-slate-100 dark:hover:bg-slate-800 text-slate-500"
              >
                <X className="w-3.5 h-3.5" />
              </button>
            </div>
            <img
              src={mode === 'desktop' ? DESKTOP_REF_IMAGE : LAPTOP_REF_IMAGE}
              alt={mode === 'desktop' ? 'Real desktop PC internal hardware reference' : 'Real laptop internal hardware teardown reference'}
              className="w-full h-48 object-cover bg-slate-950"
            />
            <div className="px-3 py-2 text-[11px] text-slate-600 dark:text-slate-400">
              {mode === 'desktop'
                ? language === 'ar'
                  ? 'قارن تموضع المبرد الهوائي، بطاقة GPU ثلاثية المراوح، نافذة PSU وكابلات الطاقة المجدولة مع النموذج 3D.'
                  : 'Compare the dual-tower cooler, triple-fan GPU heatsink, PSU shroud window, and combed cables with the 3D GLB model.'
                : language === 'ar'
                  ? 'اختر زاوية «سفلي» مع فك الغطاء السفلي لمقارنة أنابيب النحاس المسطحة، المروحتين، SO-DIMM والبطارية.'
                  : 'Switch camera to "Bottom" with Bottom Cover removed to compare flattened copper heatpipes, radial blowers, SO-DIMM, and battery.'}
            </div>
          </div>
        )}

        {/* Educational Legend for Motherboard Data-Flow Diagram vs Physical Topology */}
        {mode === 'motherboard' && scene.showDataFlow && (
          <div className="absolute top-14 start-3 z-10 p-3 rounded-lg bg-white/95 dark:bg-slate-900/95 border border-slate-200 dark:border-slate-800 text-xs max-w-xs space-y-1.5">
            <div className="font-semibold text-slate-900 dark:text-slate-100">
              {language === 'ar'
                ? 'مخطط تدفق البيانات التعليمي (مبسط — منفصل عن المسارات الفيزيائية)'
                : 'Conceptual Data-Flow Overlay (Educational Diagram)'}
            </div>
            <div className="space-y-1 text-[11px] text-slate-600 dark:text-slate-300">
              <div className="flex items-center gap-2">
                <span className="w-3 h-1.5 rounded bg-sky-500 inline-block" />
                <span>{language === 'ar' ? 'أزرق: اتصال مباشر CPU ↔ RAM (Dual Channel)' : 'Blue: Direct CPU ↔ RAM (Dual Channel)'}</span>
              </div>
              <div className="flex items-center gap-2">
                <span className="w-3 h-1.5 rounded bg-emerald-500 inline-block" />
                <span>{language === 'ar' ? 'أخضر: خطوط PCIe مباشرة CPU ↔ GPU و M.2 الرئيسي' : 'Green: Direct CPU PCIe ↔ GPU & Primary M.2'}</span>
              </div>
              <div className="flex items-center gap-2">
                <span className="w-3 h-1.5 rounded bg-amber-500 inline-block" />
                <span>{language === 'ar' ? 'كهرماني: رابط الشريحة CPU ↔ Chipset ↔ SATA/USB' : 'Amber: Chipset Uplink ↔ SATA / USB / Peripherals'}</span>
              </div>
            </div>
          </div>
        )}

        {/* Laptop Profile Educational Note */}
        {mode === 'laptop' && !scene.isolatedComponentId && (
          <div className="absolute top-14 start-3 z-10 px-3 py-1.5 rounded-lg bg-white/95 dark:bg-slate-900/95 border border-slate-200 dark:border-slate-800 text-[11px] text-slate-600 dark:text-slate-300 max-w-sm">
            {scene.laptopProfile === 'business'
              ? language === 'ar'
                ? 'محمول أعمال: فتحتا SO-DIMM قابلتان للترقية + M.2 2280 + مروحة واحدة. المعالج ملحوم (BGA).'
                : 'Business Laptop: 2× upgradeable SO-DIMM slots + M.2 2280 + single blower. CPU is BGA soldered.'
              : scene.laptopProfile === 'gaming'
                ? language === 'ar'
                  ? 'محمول ألعاب: مروحتان + غرفة بخار/أنابيب متعددة + dGPU + بطارية كبيرة + SO-DIMM.'
                  : 'Gaming Laptop: Dual blower fans + vapor chamber/heatpipes + dGPU + high-Wh battery + SO-DIMM.'
                : language === 'ar'
                  ? 'محمول نحيف وخفيف: ذاكرة LPDDR5X ملحومة غير قابلة للترقية + قرص M.2 2230 قصير + تبريد مضغوط.'
                  : 'Thin-and-Light: Soldered non-upgradeable LPDDR5X + compact M.2 2230 SSD + slim cooling.'}
          </div>
        )}

        {/* Collapsible Component Hierarchy Panel */}
        {treeOpen && (
          <div className="absolute top-14 start-3 z-20 w-72 max-h-[60%] flex flex-col rounded-xl bg-white/95 dark:bg-slate-900/95 border border-slate-200 dark:border-slate-800 shadow-lg overflow-hidden">
            <div className="p-2.5 border-b border-slate-200 dark:border-slate-800 space-y-2">
              <div className="flex items-center justify-between text-xs font-semibold">
                <span>{bi(language, UI_STRINGS.common.components)}</span>
                {scene.hiddenComponentIds.length > 0 && (
                  <button
                    type="button"
                    onClick={showAllComponents}
                    className="text-sky-600 dark:text-sky-400 hover:underline"
                  >
                    {bi(language, UI_STRINGS.common.showAll)}
                  </button>
                )}
              </div>
              <div className="relative">
                <Search className="w-3.5 h-3.5 absolute top-2.5 start-2.5 text-slate-400" />
                <input
                  type="text"
                  value={treeQuery}
                  onChange={(e) => setTreeQuery(e.target.value)}
                  placeholder={bi(language, UI_STRINGS.common.searchPlaceholder)}
                  className="w-full ps-8 pe-2.5 py-1.5 text-xs rounded-md bg-slate-100 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 focus:outline-none focus:border-sky-500"
                />
              </div>
            </div>
            <div className="overflow-y-auto divide-y divide-slate-100 dark:divide-slate-800/70">
              {hierarchyItems.map((comp) => {
                const isSelected = selectedComponentId === comp.id;
                const isHidden = scene.hiddenComponentIds.includes(comp.id);
                return (
                  <div
                    key={comp.id}
                    className={`flex items-center justify-between px-3 py-2 text-xs ${
                      isSelected ? 'bg-sky-500/10 text-sky-700 dark:text-sky-300 font-semibold' : 'text-slate-700 dark:text-slate-300'
                    }`}
                  >
                    <button
                      type="button"
                      onClick={() => {
                        selectComponent(comp.id, true);
                        setFocusTrigger((n) => n + 1);
                      }}
                      className="flex-1 text-start truncate hover:text-sky-600 dark:hover:text-sky-400"
                    >
                      <span>{language === 'ar' ? comp.nameAr : comp.nameEn}</span>
                      <span className="ms-1.5 font-mono text-[10px] text-slate-400">{comp.abbreviation}</span>
                    </button>
                    <button
                      type="button"
                      onClick={() => toggleHideComponent(comp.id)}
                      aria-label={isHidden ? bi(language, UI_STRINGS.common.show) : bi(language, UI_STRINGS.common.hide)}
                      className="p-1 rounded hover:bg-slate-200 dark:hover:bg-slate-800 text-slate-500"
                    >
                      {isHidden ? <EyeOff className="w-3.5 h-3.5 text-amber-500" /> : <Eye className="w-3.5 h-3.5" />}
                    </button>
                  </div>
                );
              })}
            </div>
          </div>
        )}

        {/* Unified Collapsible Bottom Control Dock (Zero Center Occlusion) */}
        <div className="absolute bottom-3 left-1/2 -translate-x-1/2 z-20 flex flex-col items-center max-w-[96%]">
          <button
            type="button"
            onClick={() => setDockExpanded((v) => !v)}
            className="mb-1 inline-flex items-center gap-1.5 px-3 py-1 rounded-t-lg rounded-b-md bg-white/95 dark:bg-slate-900/95 border border-slate-200 dark:border-slate-800 text-[11px] font-medium text-slate-600 dark:text-slate-300 hover:text-sky-600 dark:hover:text-sky-400 transition-colors"
          >
            {dockExpanded ? <ChevronDown className="w-3.5 h-3.5" /> : <ChevronUp className="w-3.5 h-3.5" />}
            {dockExpanded ? bi(language, UI_STRINGS.controls.hideDock) : bi(language, UI_STRINGS.controls.showDock)}
          </button>

          {dockExpanded && (
            <div className="px-3.5 py-2.5 rounded-xl bg-white/95 dark:bg-slate-900/95 border border-slate-200 dark:border-slate-800 shadow-lg flex flex-wrap items-center justify-center gap-x-4 gap-y-2 text-xs">
              {/* Exploded View Slider */}
              {!scene.isolatedComponentId && (
                <label className="flex items-center gap-2 whitespace-nowrap">
                  <span className="text-slate-600 dark:text-slate-400 font-medium">{bi(language, UI_STRINGS.controls.explode)}</span>
                  <input
                    type="range"
                    min={0}
                    max={100}
                    value={Math.round(scene.explodeFactor * 100)}
                    onChange={(e) => updateScene({ explodeFactor: Number(e.target.value) / 100 })}
                    className="w-20 accent-sky-600"
                    aria-label={bi(language, UI_STRINGS.controls.explode)}
                  />
                  <span className="font-mono text-[11px] w-8 tabular-nums">{Math.round(scene.explodeFactor * 100)}%</span>
                </label>
              )}

              {/* Laptop Hinge Angle Slider */}
              {mode === 'laptop' && !scene.isolatedComponentId && (
                <label className="flex items-center gap-2 whitespace-nowrap">
                  <span className="text-slate-600 dark:text-slate-400 font-medium">{bi(language, UI_STRINGS.controls.lidAngle)}</span>
                  <input
                    type="range"
                    min={0}
                    max={130}
                    value={scene.laptopLidAngle}
                    onChange={(e) => updateScene({ laptopLidAngle: Number(e.target.value) })}
                    className="w-16 accent-sky-600"
                    aria-label={bi(language, UI_STRINGS.controls.lidAngle)}
                  />
                  <span className="font-mono text-[11px] w-7 tabular-nums">{scene.laptopLidAngle}°</span>
                </label>
              )}

              {/* Feature Toggles */}
              <div className="flex items-center gap-1.5 flex-wrap">
                {mode !== 'motherboard' && !scene.isolatedComponentId && (
                  <button
                    type="button"
                    onClick={() => updateScene({ xrayMode: !scene.xrayMode })}
                    className={`px-2.5 py-1 rounded-md font-medium transition-colors whitespace-nowrap ${
                      scene.xrayMode
                        ? 'bg-sky-600 text-white'
                        : 'bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-300 hover:bg-slate-200 dark:hover:bg-slate-700'
                    }`}
                  >
                    {bi(language, UI_STRINGS.controls.xray)}
                  </button>
                )}

                {mode === 'desktop' && !scene.isolatedComponentId && (
                  <>
                    <button
                      type="button"
                      onClick={() => updateScene({ sidePanelRemoved: !scene.sidePanelRemoved })}
                      className={`px-2.5 py-1 rounded-md font-medium transition-colors whitespace-nowrap ${
                        scene.sidePanelRemoved
                          ? 'bg-sky-600 text-white'
                          : 'bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-300'
                      }`}
                    >
                      {bi(language, UI_STRINGS.controls.sidePanel)}
                    </button>
                    <button
                      type="button"
                      onClick={() =>
                        updateScene({
                          tracedComponentId:
                            scene.tracedComponentId ? null : selectedComponentId || 'psu',
                        })
                      }
                      className={`inline-flex items-center gap-1 px-2.5 py-1 rounded-md font-medium transition-colors whitespace-nowrap ${
                        scene.tracedComponentId
                          ? 'bg-sky-600 text-white'
                          : 'bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-300'
                      }`}
                    >
                      <Cable className="w-3.5 h-3.5" />
                      {bi(language, UI_STRINGS.controls.cables)}
                    </button>
                  </>
                )}

                {mode === 'laptop' && !scene.isolatedComponentId && (
                  <button
                    type="button"
                    onClick={() => updateScene({ bottomCoverRemoved: !scene.bottomCoverRemoved })}
                    className={`px-2.5 py-1 rounded-md font-medium transition-colors whitespace-nowrap ${
                      scene.bottomCoverRemoved
                        ? 'bg-sky-600 text-white'
                        : 'bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-300'
                    }`}
                  >
                    {bi(language, UI_STRINGS.controls.bottomCover)}
                  </button>
                )}

                {mode === 'motherboard' && !scene.isolatedComponentId && (
                  <button
                    type="button"
                    onClick={() => updateScene({ showDataFlow: !scene.showDataFlow })}
                    className={`px-2.5 py-1 rounded-md font-medium transition-colors whitespace-nowrap ${
                      scene.showDataFlow
                        ? 'bg-sky-600 text-white'
                        : 'bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-300'
                    }`}
                  >
                    {bi(language, UI_STRINGS.controls.dataFlow)}
                  </button>
                )}

                <button
                  type="button"
                  onClick={() => updateScene({ showLabels: !scene.showLabels })}
                  className={`inline-flex items-center gap-1 px-2.5 py-1 rounded-md font-medium transition-colors whitespace-nowrap ${
                    scene.showLabels
                      ? 'bg-sky-600 text-white'
                      : 'bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-300'
                  }`}
                >
                  <Tag className="w-3.5 h-3.5" />
                  {bi(language, UI_STRINGS.controls.labels)}
                </button>
              </div>

              {/* Camera Presets */}
              <div className="flex items-center gap-1 border-s border-slate-200 dark:border-slate-800 ps-3">
                {cameraPresets.map((preset) => (
                  <button
                    key={preset}
                    type="button"
                    onClick={() => setCameraPreset(preset)}
                    className={`px-2 py-1 rounded text-[11px] font-medium transition-colors whitespace-nowrap ${
                      scene.cameraPreset === preset
                        ? 'bg-slate-800 dark:bg-slate-200 text-white dark:text-slate-900'
                        : 'text-slate-600 dark:text-slate-400 hover:bg-slate-100 dark:hover:bg-slate-800'
                    }`}
                  >
                    {bi(language, UI_STRINGS.controls.cameraPresets[preset])}
                  </button>
                ))}
              </div>

              {/* Fidelity Mode, Lighting, Reset, Fullscreen */}
              <div className="flex items-center gap-1 border-s border-slate-200 dark:border-slate-800 ps-3">
                <button
                  type="button"
                  data-testid="cycle-fidelity-btn"
                  onClick={() => {
                    const order: GraphicsQuality[] = ['high', 'balanced', 'low'];
                    const next = order[(order.indexOf(graphicsQuality) + 1) % order.length];
                    setGraphicsQuality(next);
                  }}
                  title={
                    language === 'ar'
                      ? 'تبديل دقة العرض (عالية / متوازنة / وضع الأجهزة الضعيفة)'
                      : 'Switch Graphics Fidelity (High / Balanced / Low-End Fallback)'
                  }
                  className={`inline-flex items-center gap-1 px-2 py-1 rounded text-[11px] font-medium transition-colors whitespace-nowrap ${
                    graphicsQuality === 'low'
                      ? 'bg-amber-500/15 text-amber-600 dark:text-amber-400'
                      : 'bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-300 hover:bg-slate-200 dark:hover:bg-slate-700'
                  }`}
                >
                  <Gauge className="w-3.5 h-3.5" />
                  <span>
                    {graphicsQuality === 'high'
                      ? language === 'ar'
                        ? 'دقة عالية'
                        : 'High PBR'
                      : graphicsQuality === 'balanced'
                        ? language === 'ar'
                          ? 'متوازن'
                          : 'Balanced'
                        : language === 'ar'
                          ? 'أداء خفيف'
                          : 'Low-End'}
                  </span>
                </button>
                <button
                  type="button"
                  onClick={() => {
                    const order: LightingPreset[] = ['studio', 'bright', 'contrast'];
                    const next = order[(order.indexOf(scene.lightingPreset) + 1) % order.length];
                    setLightingPreset(next);
                  }}
                  aria-label={bi(language, UI_STRINGS.controls.lighting)}
                  title={bi(language, UI_STRINGS.controls.lighting)}
                  className="p-1.5 rounded-md text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800"
                >
                  <Sun className="w-3.5 h-3.5" />
                </button>
                <button
                  type="button"
                  onClick={resetScene}
                  aria-label={bi(language, UI_STRINGS.controls.resetView)}
                  title={bi(language, UI_STRINGS.controls.resetView)}
                  className="p-1.5 rounded-md text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800"
                >
                  <RotateCcw className="w-3.5 h-3.5" />
                </button>
                <button
                  type="button"
                  onClick={handleFullscreen}
                  aria-label={bi(language, UI_STRINGS.controls.fullscreen)}
                  title={bi(language, UI_STRINGS.controls.fullscreen)}
                  className="p-1.5 rounded-md text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800"
                >
                  <Maximize2 className="w-3.5 h-3.5" />
                </button>
              </div>
            </div>
          )}
        </div>
      </div>

      {/* Contextual Component Educational Drawer */}
      {infoPanelOpen && (
        <div className="w-full sm:w-[360px] lg:w-[400px] shrink-0 h-full z-30 absolute inset-y-0 end-0 lg:static">
          <ComponentInfoPanel
            onIsolate={handleIsolateToggle}
            isIsolated={scene.isolatedComponentId === selectedComponentId && Boolean(selectedComponentId)}
          />
        </div>
      )}
    </div>
  );
};
