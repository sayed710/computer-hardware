import React, { useEffect, useMemo, useRef, useState } from 'react';
import {
  Activity,
  AlertTriangle,
  Box,
  Cable,
  Camera,
  ChevronDown,
  ChevronUp,
  Crosshair,
  Eye,
  EyeOff,
  Fan,
  Gauge,
  Info,
  Layers,
  Maximize2,
  Minimize2,
  RotateCcw,
  Ruler,
  Search,
  ShieldAlert,
  SlidersHorizontal,
  Sun,
  Tag,
  Wind,
  Zap,
} from 'lucide-react';
import { HARDWARE_COMPONENTS } from '../data/components';
import { PHYSICAL_DIMENSION_SPECS } from '../data/referenceGallery';
import { bi, UI_STRINGS } from '../i18n/translations';
import { useLabStore } from '../store/useLabStore';
import { HardwareViewport3D, ViewportMode } from '../three/HardwareViewport3D';
import {
  CameraPreset,
  CpuPackageVariant,
  DeviceAssemblyClassification,
  GraphicsQuality,
  LaptopProfile,
  LightingPreset,
  MotherboardFormFactor,
  RamModuleVariant,
  ViewingMode,
} from '../types/hardware';
import { ComponentInfoPanel } from './ComponentInfoPanel';
import { ReferenceGalleryModal } from './ReferenceGalleryModal';

interface ExplorerViewProps {
  mode: 'desktop' | 'laptop' | 'motherboard';
}

const DESKTOP_IDS = [
  'pc_case',
  'motherboard',
  'cpu',
  'cpu_cooler',
  'ram',
  'gpu',
  'nvme_ssd',
  'sata_ssd',
  'hdd',
  'psu',
  'case_fans',
  'atx_24pin',
  'eps_8pin',
  'pcie_gpu_power',
  'sata_data',
  'front_panel',
];
const LAPTOP_IDS = ['laptop_display', 'motherboard', 'cpu', 'sodimm', 'nvme_ssd', 'laptop_battery', 'laptop_cooling', 'wifi_card', 'front_panel'];
const MOBO_IDS = [
  'motherboard',
  'cpu',
  'vrm',
  'ram',
  'gpu',
  'nvme_ssd',
  'chipset',
  'cmos_battery',
  'bios_chip',
  'atx_24pin',
  'eps_8pin',
  'sata_data',
  'sata_ssd',
  'front_panel',
];
const TEARDOWN_CAPABLE_IDS = new Set(['gpu', 'cpu', 'ram', 'nvme_ssd', 'hdd']);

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
  const setViewingMode = useLabStore((s) => s.setViewingMode);
  const setCameraProjection = useLabStore((s) => s.setCameraProjection);
  const toggleHideComponent = useLabStore((s) => s.toggleHideComponent);
  const showAllComponents = useLabStore((s) => s.showAllComponents);
  const setLaptopProfile = useLabStore((s) => s.setLaptopProfile);
  const setMotherboardFormFactor = useLabStore((s) => s.setMotherboardFormFactor);
  const setDesktopCoolerType = useLabStore((s) => s.setDesktopCoolerType);
  const setLightingPreset = useLabStore((s) => s.setLightingPreset);
  const resetScene = useLabStore((s) => s.resetScene);

  const [dockExpanded, setDockExpanded] = useState(true);
  const [zenMode, setZenMode] = useState(false);
  const [treeOpen, setTreeOpen] = useState(false);
  const [treeQuery, setTreeQuery] = useState('');
  const [refGalleryOpen, setRefGalleryOpen] = useState(false);
  const [refGalleryDocked, setRefGalleryDocked] = useState(true);
  const [focusTrigger, setFocusTrigger] = useState(0);
  const [cpuVariant, setCpuVariant] = useState<CpuPackageVariant>('lga');
  const [ramVariant, setRamVariant] = useState<RamModuleVariant>('heatspreader');
  const [viewportTel, setViewportTel] = useState<{
    hdriLoaded: boolean;
    fallbackCount: number;
    loadedGlbCount: number;
    externalGlbCount: number;
    verifiedOemGlbCount: number;
    qualityClassification: string;
    assemblyClassification: DeviceAssemblyClassification;
  }>({
    hdriLoaded: false,
    fallbackCount: 0,
    loadedGlbCount: 0,
    externalGlbCount: 0,
    verifiedOemGlbCount: 0,
    qualityClassification: 'high-quality-external',
    assemblyClassification: 'mixed-educational-assembly',
  });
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

  // Keyboard shortcuts for 3D accessibility (R reset, E explode, X x-ray, L labels, H dock, O ortho, F zen)
  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.target instanceof HTMLInputElement || e.target instanceof HTMLTextAreaElement || e.target instanceof HTMLSelectElement) return;
      const k = e.key.toLowerCase();
      if (k === 'r') setCameraPreset('iso');
      else if (k === 'e') updateScene({ explodeFactor: scene.explodeFactor > 0.5 ? 0 : 1 });
      else if (k === 'x') updateScene({ xrayMode: !scene.xrayMode });
      else if (k === 'l') updateScene({ showLabels: !scene.showLabels });
      else if (k === 'h') setDockExpanded((v) => !v);
      else if (k === 'f') setZenMode((v) => !v);
      else if (k === 'escape') setZenMode(false);
      else if (k === 'o') setCameraProjection(scene.cameraProjection === 'perspective' ? 'orthographic' : 'perspective');
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [scene.explodeFactor, scene.xrayMode, scene.showLabels, scene.cameraProjection, setCameraPreset, setCameraProjection, updateScene]);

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
      updateScene({ isolatedComponentId: null, componentExplodeFactor: 0 });
    } else {
      updateScene({ isolatedComponentId: componentId, componentExplodeFactor: 0 });
    }
  };

  const resolvedIsolatedMeshKey = useMemo(() => {
    if (!scene.isolatedComponentId) return null;
    if (scene.isolatedComponentId === 'cpu') {
      if (cpuVariant === 'pga') return 'cpu_pga';
      if (cpuVariant === 'bga') return 'cpu_bga';
      return 'cpu';
    }
    if (scene.isolatedComponentId === 'ram') {
      return ramVariant === 'bare-pcb' ? 'ram_ddr5_bare' : 'ram';
    }
    return scene.isolatedComponentId;
  }, [scene.isolatedComponentId, cpuVariant, ramVariant]);

  const activeSpecKey = scene.isolatedComponentId ?? selectedComponentId ?? mode;
  const activeDimSpec = PHYSICAL_DIMENSION_SPECS[activeSpecKey] ?? PHYSICAL_DIMENSION_SPECS[mode];
  const supportsTeardown = Boolean(scene.isolatedComponentId && TEARDOWN_CAPABLE_IDS.has(scene.isolatedComponentId));

  const viewingModes: ViewingMode[] = ['realistic', 'study', 'exploded', 'xray', 'macro'];
  const cameraPresets: CameraPreset[] = [
    'iso',
    'macro',
    'internal',
    'connectors',
    'pcb',
    'front',
    'back',
    'top',
    'bottom',
    'left',
    'right',
  ];
  const effectiveViewportMode: ViewportMode = scene.isolatedComponentId ? 'isolated' : mode;
  const refSubject = scene.isolatedComponentId ?? mode;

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
          viewingMode={scene.viewingMode}
          cameraProjection={scene.cameraProjection}
          exposure={scene.exposure}
          explodeFactor={scene.explodeFactor}
          componentExplodeFactor={scene.componentExplodeFactor}
          xrayMode={scene.xrayMode}
          showLabels={scene.showLabels}
          showCables={scene.showCables}
          sidePanelRemoved={scene.sidePanelRemoved}
          bottomCoverRemoved={scene.bottomCoverRemoved}
          laptopLidAngle={scene.laptopLidAngle}
          laptopProfile={scene.laptopProfile}
          motherboardFormFactor={scene.motherboardFormFactor}
          showDataFlow={scene.showDataFlow}
          showPowerFlow={scene.showPowerFlow}
          showCoolingFlow={scene.showCoolingFlow}
          desktopCoolerType={scene.desktopCoolerType}
          lightingPreset={scene.lightingPreset}
          isolatedMeshKey={resolvedIsolatedMeshKey}
          selectedComponentId={selectedComponentId}
          hiddenComponentIds={scene.hiddenComponentIds}
          tracedComponentId={scene.tracedComponentId}
          cameraPreset={scene.cameraPreset}
          cameraTrigger={scene.cameraTrigger}
          focusComponentTrigger={focusTrigger}
          workbenchMode={Boolean(scene.workbenchMode)}
          fansRunning={scene.fansRunning ?? true}
          onSelectComponent={(cid) => selectComponent(cid, !zenMode)}
          onTelemetryUpdate={setViewportTel}
          testId={`viewport-${mode}`}
        />

        {/* Zen / Unobstructed Inspection Floating Exit Control */}
        {zenMode && (
          <div className="absolute top-3 end-3 z-30 flex items-center gap-1.5">
            <button
              type="button"
              data-testid="toggle-zen-mode-btn"
              onClick={() => setZenMode(false)}
              className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-medium bg-slate-900/90 text-white border border-slate-700 hover:bg-sky-600 transition-colors"
            >
              <Minimize2 className="w-3.5 h-3.5" />
              {bi(language, UI_STRINGS.controls.exitZenMode)}
            </button>
            <button
              type="button"
              onClick={handleFullscreen}
              aria-label={bi(language, UI_STRINGS.controls.fullscreen)}
              className="p-1.5 rounded-lg bg-slate-900/90 text-white border border-slate-700 hover:bg-sky-600 transition-colors"
            >
              <Maximize2 className="w-3.5 h-3.5" />
            </button>
          </div>
        )}

        {/* Minimal Top-Start Context Stack (Hidden in Zen Mode for 100% unobstructed view) */}
        {!zenMode && (
        <div className="absolute top-3 start-3 z-10 flex flex-col items-start gap-1.5 max-w-[calc(100%-24px)] pointer-events-none">
          <div className="pointer-events-auto flex flex-wrap items-center gap-1.5">
          <div className="px-3 py-1.5 rounded-lg bg-white/95 dark:bg-slate-900/95 border border-slate-200 dark:border-slate-800 flex items-center gap-2 text-xs">
            <span className="font-semibold text-slate-900 dark:text-slate-100 whitespace-nowrap">
              {bi(language, UI_STRINGS.modules[mode])}
            </span>
            <span className="text-slate-400 hidden sm:inline" aria-hidden="true">·</span>
            <span
              data-testid="asset-quality-status"
              className={`hidden sm:inline whitespace-nowrap font-mono text-[11px] ${
                viewportTel.fallbackCount > 0
                  ? 'text-amber-600 dark:text-amber-400'
                  : 'text-slate-500 dark:text-slate-400'
              }`}
              title={
                language === 'ar'
                  ? 'تصنيف صريح لمصدر المشهد: تجميع Framework 13 CAD الرسمي (CC BY 4.0) مع لوحة داخلية مرجعية، أو نماذج PBR GLB خارجية (vinish.dev) مع مكونات تعليمية.'
                  : 'Honest scene provenance: Framework 13 official CC BY 4.0 CAD chassis/battery + reference internals, or External PBR GLB + educational CAD parts.'
              }
            >
              {viewportTel.fallbackCount > 0
                ? language === 'ar'
                  ? `وضع احتياطي (${viewportTel.fallbackCount})`
                  : `Fallback (${viewportTel.fallbackCount})`
                : (() => {
                    const envTag = viewportTel.hdriLoaded ? 'CC0 HDRI' : 'Studio IBL';
                    switch (viewportTel.assemblyClassification) {
                      case 'verified-manufacturer-device':
                        return `Framework OEM CAD (CC BY 4.0) · ${envTag}`;
                      case 'mixed-oem-reference-assembly':
                        return `Framework 13 OEM CAD + Ref Internals · ${envTag}`;
                      case 'external-pbr-assembly':
                        return `External PBR GLB (CC BY 4.0) · ${envTag}`;
                      case 'mixed-educational-assembly':
                        return `Mixed Educational Assembly · ${envTag}`;
                      case 'educational-approximation':
                      default:
                        return `Educational CAD GLB · ${envTag}`;
                    }
                  })()}
            </span>
          </div>

          {/* 5 Viewing Modes Segmented Control */}
          {!scene.isolatedComponentId && (
            <div
              role="group"
              aria-label={language === 'ar' ? 'أوضاع العرض' : 'Viewing Modes'}
              className="flex items-center p-0.5 rounded-lg bg-white/95 dark:bg-slate-900/95 border border-slate-200 dark:border-slate-800 text-xs"
            >
              {viewingModes.map((vm) => (
                <button
                  key={vm}
                  type="button"
                  data-testid={`viewing-mode-${vm}`}
                  onClick={() => setViewingMode(vm)}
                  className={`px-2 py-1 rounded-md font-medium transition-colors whitespace-nowrap ${
                    scene.viewingMode === vm
                      ? 'bg-sky-600 text-white'
                      : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white'
                  }`}
                >
                  {bi(language, UI_STRINGS.controls.viewingModes[vm])}
                </button>
              ))}
            </div>
          )}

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
                  data-testid={`laptop-profile-${prof}`}
                  onClick={() => setLaptopProfile(prof)}
                  className={`px-2.5 py-1 rounded-md font-medium transition-colors whitespace-nowrap ${
                    scene.laptopProfile === prof
                      ? 'bg-sky-600 text-white'
                      : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white'
                  }`}
                >
                  {prof === 'business'
                    ? 'Framework 13'
                    : prof === 'gaming'
                      ? language === 'ar'
                        ? 'ألعاب'
                        : 'Gaming'
                      : language === 'ar'
                        ? 'نحيف'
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
                  data-testid={`mobo-ff-${ff}`}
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

          {/* Isolated CPU / RAM Architecture Variant Switchers */}
          {scene.isolatedComponentId === 'cpu' && (
            <div className="flex items-center p-0.5 rounded-lg bg-white/95 dark:bg-slate-900/95 border border-slate-200 dark:border-slate-800 text-xs">
              {(['lga', 'pga', 'bga'] as CpuPackageVariant[]).map((v) => (
                <button
                  key={v}
                  type="button"
                  onClick={() => setCpuVariant(v)}
                  className={`px-2.5 py-1 rounded-md font-mono uppercase font-medium transition-colors ${
                    cpuVariant === v
                      ? 'bg-sky-600 text-white'
                      : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white'
                  }`}
                >
                  {v}
                </button>
              ))}
            </div>
          )}

          {scene.isolatedComponentId === 'ram' && (
            <div className="flex items-center p-0.5 rounded-lg bg-white/95 dark:bg-slate-900/95 border border-slate-200 dark:border-slate-800 text-xs">
              {(['heatspreader', 'bare-pcb'] as RamModuleVariant[]).map((v) => (
                <button
                  key={v}
                  type="button"
                  onClick={() => setRamVariant(v)}
                  className={`px-2.5 py-1 rounded-md font-medium transition-colors whitespace-nowrap ${
                    ramVariant === v
                      ? 'bg-sky-600 text-white'
                      : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white'
                  }`}
                >
                  {v === 'heatspreader'
                    ? language === 'ar'
                      ? 'بمشتت حراري'
                      : 'Heatspreader'
                    : language === 'ar'
                      ? 'لوحة PCB مكشوفة'
                      : 'Bare PCB'}
                </button>
              ))}
            </div>
          )}

          {/* Component Hierarchy, Inspector & Verified Real Reference Gallery Buttons */}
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

          <button
            type="button"
            data-testid="toggle-reference-photo-btn"
            onClick={() => setRefGalleryOpen((v) => !v)}
            className={`inline-flex items-center gap-1.5 px-2.5 py-1.5 rounded-lg text-xs font-medium border transition-colors whitespace-nowrap ${
              refGalleryOpen
                ? 'bg-emerald-600 text-white border-emerald-500'
                : 'bg-white/95 dark:bg-slate-900/95 text-slate-700 dark:text-slate-200 border-slate-200 dark:border-slate-800 hover:border-sky-500'
            }`}
          >
            <Camera className="w-3.5 h-3.5" />
            {language === 'ar' ? 'صور العتاد الحقيقية' : 'Real Reference Photos'}
          </button>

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

            <button
              type="button"
              data-testid="toggle-zen-mode-btn"
              onClick={() => setZenMode(true)}
              title={language === 'ar' ? 'إخفاء جميع الأشرطة لفحص العتاد بلا عوائق [F]' : 'Hide all panels for unobstructed 3D inspection [F]'}
              className="inline-flex items-center gap-1.5 px-2.5 py-1.5 rounded-lg text-xs font-medium border bg-white/95 dark:bg-slate-900/95 text-slate-700 dark:text-slate-200 border-slate-200 dark:border-slate-800 hover:border-sky-500 transition-colors whitespace-nowrap"
            >
              <Maximize2 className="w-3.5 h-3.5" />
              {bi(language, UI_STRINGS.controls.zenMode)}
            </button>

            {scene.isolatedComponentId && (
              <button
                type="button"
                onClick={() => updateScene({ isolatedComponentId: null, componentExplodeFactor: 0 })}
                className="inline-flex items-center gap-1.5 px-2.5 py-1.5 rounded-lg text-xs font-medium bg-amber-600 text-white hover:bg-amber-500 transition-colors whitespace-nowrap"
              >
                <Box className="w-3.5 h-3.5" />
                {bi(language, UI_STRINGS.controls.exitIsolate)}
              </button>
            )}
          </div>

          {/* Physical Real-World Dimensions + Safety Classification Strip (Never overlaps wrapped controls) */}
          {scene.viewingMode !== 'realistic' && activeDimSpec && (
            <div className="flex flex-col items-start gap-1.5 max-w-md">
              <div className="pointer-events-auto inline-flex items-center gap-2 px-2.5 py-1 rounded-lg bg-white/95 dark:bg-slate-900/95 border border-slate-200 dark:border-slate-800 text-[11px] text-slate-700 dark:text-slate-300 w-fit">
                <Ruler className="w-3.5 h-3.5 text-sky-500 shrink-0" />
                <span className="font-mono font-medium">{activeDimSpec.dimensionsMm}</span>
                <span className="text-slate-400" aria-hidden="true">·</span>
                <span className="text-slate-500 dark:text-slate-400">{activeDimSpec.standardRef}</span>
              </div>

              {scene.isolatedComponentId && activeDimSpec.safetyClass === 'factory-sealed-cutaway' && (
                <div
                  data-testid="factory-sealed-banner"
                  className="pointer-events-auto flex items-start gap-2 px-3 py-1.5 rounded-lg bg-amber-950/95 border border-amber-700 text-amber-100 text-[11px]"
                >
                  <ShieldAlert className="w-4 h-4 text-amber-400 shrink-0 mt-0.5" />
                  <span>{bi(language, activeDimSpec.safetyNote)}</span>
                </div>
              )}
            </div>
          )}

          {/* Educational Legend for Conceptual Data / Power / Cooling Flow Overlays */}
          {!scene.isolatedComponentId && (scene.showDataFlow || scene.showPowerFlow || scene.showCoolingFlow) && (
            <div
              data-testid="flow-overlay-legend"
              className="pointer-events-auto p-2.5 rounded-lg bg-white/95 dark:bg-slate-900/95 border border-slate-200 dark:border-slate-800 text-xs max-w-sm space-y-1.5"
            >
              <div className="font-semibold text-slate-900 dark:text-slate-100 text-[11px]">
                {language === 'ar'
                  ? 'مخططات التدفق المفاهيمية (تصور تعليمي — ليست محاكاة CFD أو قياساً كهربائياً)'
                  : 'Conceptual Flow Overlays (Educational diagram — not CFD or live telemetry)'}
              </div>
              <div className="space-y-1 text-[11px] text-slate-600 dark:text-slate-300">
                {scene.showDataFlow && (
                  <>
                    <div className="flex items-center gap-2">
                      <span className="w-3 h-1.5 rounded bg-sky-500 inline-block shrink-0" />
                      <span>{language === 'ar' ? 'بيانات CPU ↔ RAM (Dual-Channel Memory Bus)' : 'Data: CPU ↔ RAM (Dual-Channel Memory Bus)'}</span>
                    </div>
                    <div className="flex items-center gap-2">
                      <span className="w-3 h-1.5 rounded bg-emerald-500 inline-block shrink-0" />
                      <span>{language === 'ar' ? 'بيانات PCIe مباشرة: CPU ↔ GPU و NVMe M.2' : 'Data: Direct PCIe CPU ↔ GPU & Primary NVMe'}</span>
                    </div>
                    <div className="flex items-center gap-2">
                      <span className="w-3 h-1.5 rounded bg-amber-500 inline-block shrink-0" />
                      <span>{language === 'ar' ? 'بيانات الشريحة: Chipset ↔ SATA / Wi-Fi / I/O' : 'Data: Chipset Uplink ↔ SATA / Wi-Fi / I/O'}</span>
                    </div>
                  </>
                )}
                {scene.showPowerFlow && (
                  <>
                    <div className="flex items-center gap-2">
                      <span className="w-3 h-1.5 rounded bg-amber-400 inline-block shrink-0" />
                      <span>{language === 'ar' ? 'طاقة رئيسية: PSU/البطارية ← ATX 24-Pin ← منظمات الجهد' : 'Power: PSU/Battery → 24-Pin / Rail → Board Regulators'}</span>
                    </div>
                    <div className="flex items-center gap-2">
                      <span className="w-3 h-1.5 rounded bg-rose-500 inline-block shrink-0" />
                      <span>{language === 'ar' ? 'تيار عالي 12V: EPS 8-Pin ← VRM ← CPU، وكابل GPU 12-Pin' : 'High-Current 12V: 8-Pin EPS → VRM → CPU & GPU Power'}</span>
                    </div>
                  </>
                )}
                {scene.showCoolingFlow && (
                  <>
                    <div className="flex items-center gap-2">
                      <span className="w-3 h-1.5 rounded bg-cyan-400 inline-block shrink-0" />
                      <span>{language === 'ar' ? 'سحب هواء بارد: المراوح الأمامية / فتحات السفلية' : 'Cool Intake Air: Front Mesh Fans / Bottom Vents'}</span>
                    </div>
                    <div className="flex items-center gap-2">
                      <span className="w-3 h-1.5 rounded bg-orange-500 inline-block shrink-0" />
                      <span>{language === 'ar' ? 'طرد هواء ساخن: عبر المشتت والأنابيب الحرارية ← المخرج الخلفي/العلوي' : 'Hot Exhaust: Heatpipes/Fin Stack → Rear & Top Exhaust'}</span>
                    </div>
                  </>
                )}
              </div>
            </div>
          )}
        </div>
        )}

        {/* Fallback Warning Banner if any GLB fell back to procedural */}
        {viewportTel.fallbackCount > 0 && (
          <div className="absolute top-3 end-3 z-20 px-3 py-1.5 rounded-lg bg-amber-950/95 border border-amber-700 text-amber-100 text-[11px] flex items-center gap-1.5">
            <AlertTriangle className="w-3.5 h-3.5 text-amber-400 shrink-0" />
            <span>
              {language === 'ar'
                ? 'تم استخدام نموذج إجرائي احتياطي لبعض الأجزاء لتعذر تحميل ملف GLB.'
                : 'Procedural fallback active for assets that failed to load via GLB.'}
            </span>
          </div>
        )}

        {/* Collapsible Component Hierarchy Panel */}
        {!zenMode && treeOpen && (
          <div className="absolute top-24 start-3 z-20 w-72 max-h-[55%] flex flex-col rounded-xl bg-white/95 dark:bg-slate-900/95 border border-slate-200 dark:border-slate-800 shadow-lg overflow-hidden">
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

        {/* Expanded Overlay Reference Gallery (when undocked) */}
        {refGalleryOpen && !refGalleryDocked && (
          <ReferenceGalleryModal
            subject={refSubject}
            language={language}
            docked={false}
            onToggleDocked={() => setRefGalleryDocked(true)}
            onClose={() => setRefGalleryOpen(false)}
          />
        )}

        {/* Unified Collapsible Bottom Control Dock (Zero Center Occlusion) */}
        {!zenMode && (
        <div className="absolute bottom-3 left-1/2 -translate-x-1/2 z-20 flex flex-col items-center max-w-[96%]">
          <button
            type="button"
            data-testid="toggle-dock-btn"
            onClick={() => setDockExpanded((v) => !v)}
            className="mb-1 inline-flex items-center gap-1.5 px-3 py-1 rounded-t-lg rounded-b-md bg-white/95 dark:bg-slate-900/95 border border-slate-200 dark:border-slate-800 text-[11px] font-medium text-slate-600 dark:text-slate-300 hover:text-sky-600 dark:hover:text-sky-400 transition-colors"
          >
            {dockExpanded ? <ChevronDown className="w-3.5 h-3.5" /> : <ChevronUp className="w-3.5 h-3.5" />}
            {dockExpanded ? bi(language, UI_STRINGS.controls.hideDock) : bi(language, UI_STRINGS.controls.showDock)}
          </button>

          {dockExpanded && (
            <div className="px-3.5 py-2.5 rounded-xl bg-white/95 dark:bg-slate-900/95 border border-slate-200 dark:border-slate-800 shadow-lg flex flex-wrap items-center justify-center gap-x-3.5 gap-y-2 text-xs">
              {/* Exploded View Slider (Assembly) OR Layer Teardown Slider (Isolated Part) */}
              {!scene.isolatedComponentId ? (
                <label className="flex items-center gap-2 whitespace-nowrap">
                  <span className="text-slate-600 dark:text-slate-400 font-medium">{bi(language, UI_STRINGS.controls.explode)}</span>
                  <input
                    type="range"
                    data-testid="explode-slider"
                    min={0}
                    max={100}
                    value={Math.round(scene.explodeFactor * 100)}
                    onChange={(e) => updateScene({ explodeFactor: Number(e.target.value) / 100 })}
                    className="w-20 accent-sky-600"
                    aria-label={bi(language, UI_STRINGS.controls.explode)}
                  />
                  <span className="font-mono text-[11px] w-8 tabular-nums">{Math.round(scene.explodeFactor * 100)}%</span>
                </label>
              ) : supportsTeardown ? (
                <label className="flex items-center gap-2 whitespace-nowrap">
                  <span className="text-sky-600 dark:text-sky-400 font-semibold">{bi(language, UI_STRINGS.controls.teardown)}</span>
                  <input
                    type="range"
                    data-testid="teardown-slider"
                    min={0}
                    max={100}
                    value={Math.round(scene.componentExplodeFactor * 100)}
                    onChange={(e) => updateScene({ componentExplodeFactor: Number(e.target.value) / 100 })}
                    className="w-24 accent-sky-600"
                    aria-label={bi(language, UI_STRINGS.controls.teardown)}
                  />
                  <span className="font-mono text-[11px] w-8 tabular-nums">
                    {Math.round(scene.componentExplodeFactor * 100)}%
                  </span>
                </label>
              ) : null}

              {/* Laptop Hinge Angle Slider */}
              {mode === 'laptop' && !scene.isolatedComponentId && (
                <label className="flex items-center gap-2 whitespace-nowrap">
                  <span className="text-slate-600 dark:text-slate-400 font-medium">{bi(language, UI_STRINGS.controls.lidAngle)}</span>
                  <input
                    type="range"
                    data-testid="lid-angle-slider"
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
                    data-testid="toggle-xray-btn"
                    onClick={() => updateScene({ xrayMode: !scene.xrayMode })}
                    className={`px-2 py-1 rounded-md font-medium transition-colors whitespace-nowrap ${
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
                      data-testid="toggle-side-panel-btn"
                      onClick={() => updateScene({ sidePanelRemoved: !scene.sidePanelRemoved })}
                      className={`px-2 py-1 rounded-md font-medium transition-colors whitespace-nowrap ${
                        scene.sidePanelRemoved
                          ? 'bg-sky-600 text-white'
                          : 'bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-300'
                      }`}
                    >
                      {bi(language, UI_STRINGS.controls.sidePanel)}
                    </button>
                    <button
                      type="button"
                      data-testid="toggle-cables-btn"
                      onClick={() =>
                        updateScene({
                          tracedComponentId:
                            scene.tracedComponentId ? null : selectedComponentId || 'psu',
                        })
                      }
                      className={`inline-flex items-center gap-1 px-2 py-1 rounded-md font-medium transition-colors whitespace-nowrap ${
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

                {(mode === 'desktop' ||
                  mode === 'laptop' ||
                  (scene.isolatedComponentId &&
                    ['gpu', 'case_fans', 'cpu_cooler', 'psu', 'laptop_cooling'].includes(
                      scene.isolatedComponentId
                    ))) && (
                  <button
                    type="button"
                    data-testid="toggle-fans-btn"
                    onClick={() => updateScene({ fansRunning: !(scene.fansRunning ?? true) })}
                    className={`inline-flex items-center gap-1 px-2 py-1 rounded-md font-medium transition-colors whitespace-nowrap ${
                      scene.fansRunning !== false
                        ? 'bg-emerald-600 text-white'
                        : 'bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-300 hover:bg-slate-200 dark:hover:bg-slate-700'
                    }`}
                    title={
                      language === 'ar'
                        ? 'تشغيل أو إيقاف دوران مراوح الصندوق وبطاقة الرسوميات والمعالج'
                        : 'Start or stop case, GPU, CPU cooler, and PSU cooling fans'
                    }
                  >
                    <Fan className="w-3.5 h-3.5" />
                    {bi(language, UI_STRINGS.controls.fans)}
                  </button>
                )}

                {mode === 'laptop' && !scene.isolatedComponentId && (
                  <button
                    type="button"
                    data-testid="toggle-bottom-cover-btn"
                    onClick={() => updateScene({ bottomCoverRemoved: !scene.bottomCoverRemoved })}
                    className={`px-2 py-1 rounded-md font-medium transition-colors whitespace-nowrap ${
                      scene.bottomCoverRemoved
                        ? 'bg-sky-600 text-white'
                        : 'bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-300'
                    }`}
                  >
                    {bi(language, UI_STRINGS.controls.bottomCover)}
                  </button>
                )}

                {!scene.isolatedComponentId && (
                  <>
                    <button
                      type="button"
                      data-testid="toggle-data-flow-btn"
                      onClick={() => updateScene({ showDataFlow: !scene.showDataFlow })}
                      className={`inline-flex items-center gap-1 px-2 py-1 rounded-md font-medium transition-colors whitespace-nowrap ${
                        scene.showDataFlow
                          ? 'bg-sky-600 text-white'
                          : 'bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-300 hover:bg-slate-200 dark:hover:bg-slate-700'
                      }`}
                    >
                      <Activity className="w-3.5 h-3.5" />
                      {bi(language, UI_STRINGS.controls.dataFlow)}
                    </button>
                    <button
                      type="button"
                      data-testid="toggle-power-flow-btn"
                      onClick={() => updateScene({ showPowerFlow: !scene.showPowerFlow })}
                      className={`inline-flex items-center gap-1 px-2 py-1 rounded-md font-medium transition-colors whitespace-nowrap ${
                        scene.showPowerFlow
                          ? 'bg-amber-600 text-white'
                          : 'bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-300 hover:bg-slate-200 dark:hover:bg-slate-700'
                      }`}
                    >
                      <Zap className="w-3.5 h-3.5" />
                      {bi(language, UI_STRINGS.controls.powerFlow)}
                    </button>
                    {(mode === 'desktop' || mode === 'laptop') && (
                      <button
                        type="button"
                        data-testid="toggle-cooling-flow-btn"
                        onClick={() => updateScene({ showCoolingFlow: !scene.showCoolingFlow })}
                        className={`inline-flex items-center gap-1 px-2 py-1 rounded-md font-medium transition-colors whitespace-nowrap ${
                          scene.showCoolingFlow
                            ? 'bg-cyan-600 text-white'
                            : 'bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-300 hover:bg-slate-200 dark:hover:bg-slate-700'
                        }`}
                      >
                        <Wind className="w-3.5 h-3.5" />
                        {bi(language, UI_STRINGS.controls.coolingFlow)}
                      </button>
                    )}
                  </>
                )}

                <button
                  type="button"
                  onClick={() => updateScene({ showLabels: !scene.showLabels })}
                  className={`inline-flex items-center gap-1 px-2 py-1 rounded-md font-medium transition-colors whitespace-nowrap ${
                    scene.showLabels
                      ? 'bg-sky-600 text-white'
                      : 'bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-300'
                  }`}
                >
                  <Tag className="w-3.5 h-3.5" />
                  {bi(language, UI_STRINGS.controls.labels)}
                </button>

                <button
                  type="button"
                  data-testid="toggle-workbench-btn"
                  onClick={() => updateScene({ workbenchMode: !scene.workbenchMode })}
                  className={`inline-flex items-center gap-1 px-2 py-1 rounded-md font-medium transition-colors whitespace-nowrap ${
                    scene.workbenchMode
                      ? 'bg-amber-600 text-white'
                      : 'bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-300 hover:bg-slate-200 dark:hover:bg-slate-700'
                  }`}
                  title={
                    language === 'ar'
                      ? 'تبديل طاولة الصيانة الخشبية وفرش ESD المضاد للكهرباء الساكنة'
                      : 'Toggle Virtual Walnut Workbench & Anti-Static ESD Mat'
                  }
                >
                  {bi(language, UI_STRINGS.controls.workbench)}
                </button>
              </div>

              {/* Camera Presets */}
              <div className="flex items-center gap-0.5 border-s border-slate-200 dark:border-slate-800 ps-2.5 flex-wrap">
                {cameraPresets.map((preset) => (
                  <button
                    key={preset}
                    type="button"
                    data-testid={`camera-preset-${preset}`}
                    onClick={() => {
                      if (
                        mode === 'laptop' &&
                        (preset === 'internal' || preset === 'bottom' || preset === 'pcb')
                      ) {
                        updateScene({ bottomCoverRemoved: true });
                      }
                      setCameraPreset(preset);
                    }}
                    className={`px-1.5 py-1 rounded text-[11px] font-medium transition-colors whitespace-nowrap ${
                      scene.cameraPreset === preset
                        ? 'bg-slate-800 dark:bg-slate-200 text-white dark:text-slate-900'
                        : 'text-slate-600 dark:text-slate-400 hover:bg-slate-100 dark:hover:bg-slate-800'
                    }`}
                  >
                    {bi(language, UI_STRINGS.controls.cameraPresets[preset])}
                  </button>
                ))}
              </div>

              {/* Projection Toggle (Persp/Ortho), Exposure, 4-Tier Quality, Lighting, Reset, Fullscreen */}
              <div className="flex items-center gap-1.5 border-s border-slate-200 dark:border-slate-800 ps-2.5 flex-wrap">
                <button
                  type="button"
                  data-testid="toggle-projection-btn"
                  onClick={() =>
                    setCameraProjection(scene.cameraProjection === 'perspective' ? 'orthographic' : 'perspective')
                  }
                  className={`px-2 py-1 rounded text-[11px] font-mono font-medium transition-colors whitespace-nowrap ${
                    scene.cameraProjection === 'orthographic'
                      ? 'bg-sky-600 text-white'
                      : 'bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-300 hover:bg-slate-200 dark:hover:bg-slate-700'
                  }`}
                  title={
                    language === 'ar'
                      ? 'تبديل الكاميرا (منظوري ↔ هندسي متعامد) [O]'
                      : 'Toggle Perspective / Orthographic Camera [O]'
                  }
                >
                  {bi(language, UI_STRINGS.controls.projection[scene.cameraProjection])}
                </button>

                <label
                  className="inline-flex items-center gap-1 text-[11px] text-slate-600 dark:text-slate-400 whitespace-nowrap"
                  title={bi(language, UI_STRINGS.controls.exposure)}
                >
                  <SlidersHorizontal className="w-3 h-3" />
                  <input
                    type="range"
                    min={70}
                    max={160}
                    value={Math.round(scene.exposure * 100)}
                    onChange={(e) => updateScene({ exposure: Number(e.target.value) / 100 })}
                    className="w-14 accent-sky-600"
                    aria-label={bi(language, UI_STRINGS.controls.exposure)}
                  />
                </label>

                <button
                  type="button"
                  data-testid="cycle-fidelity-btn"
                  onClick={() => {
                    const order: GraphicsQuality[] = ['ultra', 'high', 'medium', 'low'];
                    const next = order[(order.indexOf(graphicsQuality) + 1) % order.length];
                    setGraphicsQuality(next);
                  }}
                  title={
                    language === 'ar'
                      ? 'تبديل دقة الرسوميات (فائقة / عالية / متوسطة / اقتصادية)'
                      : 'Switch 4-Tier Graphics Quality (Ultra / High / Medium / Low)'
                  }
                  className={`inline-flex items-center gap-1 px-2 py-1 rounded text-[11px] font-medium transition-colors whitespace-nowrap ${
                    graphicsQuality === 'low'
                      ? 'bg-amber-500/15 text-amber-600 dark:text-amber-400'
                      : 'bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-300 hover:bg-slate-200 dark:hover:bg-slate-700'
                  }`}
                >
                  <Gauge className="w-3.5 h-3.5" />
                  <span>{bi(language, UI_STRINGS.controls.quality[graphicsQuality])}</span>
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
        )}
      </div>

      {/* Side-by-Side Docked Real Hardware Reference Gallery */}
      {!zenMode && refGalleryOpen && refGalleryDocked && (
        <ReferenceGalleryModal
          subject={refSubject}
          language={language}
          docked
          onToggleDocked={() => setRefGalleryDocked(false)}
          onClose={() => setRefGalleryOpen(false)}
        />
      )}

      {/* Contextual Component Educational Drawer */}
      {!zenMode && infoPanelOpen && (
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
