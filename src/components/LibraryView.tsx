import React, { useEffect, useMemo, useState } from 'react';
import {
  Bookmark,
  BookOpen,
  Camera,
  CheckCircle2,
  ExternalLink,
  Layers,
  Ruler,
  Search,
  ShieldAlert,
} from 'lucide-react';
import { GLOSSARY_ENTRIES, HARDWARE_COMPONENTS } from '../data/components';
import {
  getReferencePhotosForSubject,
  PHYSICAL_DIMENSION_SPECS,
} from '../data/referenceGallery';
import { bi, UI_STRINGS } from '../i18n/translations';
import { useLabStore } from '../store/useLabStore';
import { HardwareViewport3D } from '../three/HardwareViewport3D';
import {
  CpuPackageVariant,
  DeviceScope,
  HardwareCategory,
  LearningDepth,
} from '../types/hardware';
import { ComponentInfoPanel } from './ComponentInfoPanel';

const TEARDOWN_IDS = new Set(['gpu', 'cpu', 'ram', 'nvme_ssd', 'hdd']);

export const LibraryView: React.FC = () => {
  const language = useLabStore((s) => s.language);
  const theme = useLabStore((s) => s.theme);
  const graphicsQuality = useLabStore((s) => s.graphicsQuality);
  const progress = useLabStore((s) => s.progress);
  const selectedComponentId = useLabStore((s) => s.selectedComponentId);
  const selectComponent = useLabStore((s) => s.selectComponent);

  const [tab, setTab] = useState<'components' | 'glossary'>('components');
  const [query, setQuery] = useState('');
  const [category, setCategory] = useState<HardwareCategory | 'all'>('all');
  const [device, setDevice] = useState<DeviceScope | 'all'>('all');
  const [difficulty, setDifficulty] = useState<LearningDepth | 'all'>('all');
  const [bookmarksOnly, setBookmarksOnly] = useState(false);

  // Interactive 3D teardown, variant & real reference photo state
  const [teardownFactor, setTeardownFactor] = useState(0);
  const [cpuVariant, setCpuVariant] = useState<CpuPackageVariant>('lga');
  const [ramVariant, setRamVariant] = useState<'ddr4' | 'ddr5' | 'bare'>('ddr4');
  const [wifiVariant, setWifiVariant] = useState<'pcie' | 'm2'>('pcie');
  const [nvmeVariant, setNvmeVariant] = useState<'m2' | 'fw16_bay'>('m2');
  const [displayVariant, setDisplayVariant] = useState<'display' | 'fw13_webcam' | 'fw13_laptop'>('display');
  const [frontPanelVariant, setFrontPanelVariant] = useState<'io' | 'fw13_card'>('io');
  const [previewMode, setPreviewMode] = useState<'3d' | 'photo'>('3d');

  const filteredComponents = useMemo(() => {
    const q = query.trim().toLowerCase();
    return HARDWARE_COMPONENTS.filter((c) => {
      if (category !== 'all' && c.category !== category) return false;
      if (device !== 'all' && c.deviceScope !== device && c.deviceScope !== 'both') return false;
      if (difficulty !== 'all' && c.difficulty !== difficulty) return false;
      if (bookmarksOnly && !progress.bookmarkedComponents.includes(c.id)) return false;
      if (!q) return true;
      return (
        c.nameEn.toLowerCase().includes(q) ||
        c.nameAr.toLowerCase().includes(q) ||
        c.abbreviation.toLowerCase().includes(q) ||
        c.whatItIs.en.toLowerCase().includes(q) ||
        c.whatItIs.ar.toLowerCase().includes(q)
      );
    });
  }, [query, category, device, difficulty, bookmarksOnly, progress.bookmarkedComponents]);

  const filteredGlossary = useMemo(() => {
    const q = query.trim().toLowerCase();
    return GLOSSARY_ENTRIES.filter(
      (g) =>
        !q ||
        g.term.toLowerCase().includes(q) ||
        g.ar.toLowerCase().includes(q) ||
        g.definition.en.toLowerCase().includes(q) ||
        g.definition.ar.toLowerCase().includes(q)
    );
  }, [query]);

  const activeComp = HARDWARE_COMPONENTS.find((c) => c.id === selectedComponentId) ?? HARDWARE_COMPONENTS[0];

  useEffect(() => {
    setTeardownFactor(0);
  }, [activeComp?.id]);

  const isolatedMeshKey = useMemo(() => {
    if (!activeComp) return 'cpu';
    if (activeComp.id === 'cpu') {
      if (cpuVariant === 'pga') return 'cpu_pga';
      if (cpuVariant === 'bga') return 'cpu_bga';
      return 'cpu';
    }
    if (activeComp.id === 'ram') {
      if (ramVariant === 'bare') return 'ram_ddr5_bare';
      if (ramVariant === 'ddr4') return 'ram_ddr4';
      return 'ram';
    }
    if (activeComp.id === 'wifi_card') {
      return wifiVariant === 'm2' ? 'wifi_m2' : 'wifi_card';
    }
    if (activeComp.id === 'nvme_ssd') {
      return nvmeVariant === 'fw16_bay' ? 'expansion_bay' : 'nvme_ssd';
    }
    if (activeComp.id === 'laptop_display') {
      if (displayVariant === 'fw13_webcam') return 'framework13_webcam';
      if (displayVariant === 'fw13_laptop') return 'framework13_laptop';
      return 'laptop_display';
    }
    if (activeComp.id === 'front_panel') {
      return frontPanelVariant === 'fw13_card' ? 'framework13_expansion_card' : 'front_panel';
    }
    return activeComp.meshId;
  }, [activeComp, cpuVariant, ramVariant, wifiVariant, nvmeVariant, displayVariant, frontPanelVariant]);

  const hasTeardown = Boolean(activeComp && TEARDOWN_IDS.has(activeComp.id));
  const dimSpec = activeComp ? PHYSICAL_DIMENSION_SPECS[activeComp.id] : undefined;
  const refPhoto = useMemo(
    () => getReferencePhotosForSubject(activeComp?.id ?? 'cpu')[0],
    [activeComp?.id]
  );

  return (
    <div className="h-full flex flex-col lg:flex-row overflow-hidden">
      {/* Main Library Area */}
      <div className="flex-1 overflow-y-auto p-6 space-y-6">
        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 border-b border-slate-200 dark:border-slate-800 pb-4">
          <div>
            <h1 className="text-2xl font-bold text-slate-900 dark:text-slate-100">
              {bi(language, UI_STRINGS.modules.library)}
            </h1>
            <p className="text-sm text-slate-600 dark:text-slate-400 mt-1">
              {language === 'ar'
                ? 'موسوعة تقنية ثنائية اللغة لكل مكون مع معاينة 3D تفكيكية للطبقات، صور حقيقية مرخصة، وقاموس مصطلحات IT.'
                : 'Bilingual hardware encyclopedia with interactive 3D layer teardowns, verified real photographs, and IT glossary.'}
            </p>
          </div>

          <div className="flex items-center p-1 rounded-lg bg-slate-100 dark:bg-slate-900 border border-slate-200 dark:border-slate-800 self-start">
            <button
              type="button"
              onClick={() => setTab('components')}
              className={`px-3 py-1.5 text-xs font-medium rounded-md transition-colors whitespace-nowrap ${
                tab === 'components'
                  ? 'bg-white dark:bg-slate-800 text-sky-700 dark:text-sky-300 shadow-xs'
                  : 'text-slate-600 dark:text-slate-400'
              }`}
            >
              {language === 'ar' ? `المكونات (${HARDWARE_COMPONENTS.length})` : `Components (${HARDWARE_COMPONENTS.length})`}
            </button>
            <button
              type="button"
              onClick={() => setTab('glossary')}
              className={`inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium rounded-md transition-colors whitespace-nowrap ${
                tab === 'glossary'
                  ? 'bg-white dark:bg-slate-800 text-sky-700 dark:text-sky-300 shadow-xs'
                  : 'text-slate-600 dark:text-slate-400'
              }`}
            >
              <BookOpen className="w-3.5 h-3.5" />
              {language === 'ar' ? `القاموس (${GLOSSARY_ENTRIES.length})` : `Glossary (${GLOSSARY_ENTRIES.length})`}
            </button>
          </div>
        </div>

        {/* Search & Filter Controls */}
        <div className="flex flex-wrap items-center gap-3">
          <div className="relative flex-1 min-w-[220px]">
            <Search className="w-4 h-4 absolute top-2.5 start-3 text-slate-400" />
            <input
              type="text"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder={bi(language, UI_STRINGS.common.searchPlaceholder)}
              className="w-full ps-9 pe-3 py-2 text-sm rounded-lg bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 focus:outline-none focus:border-sky-500"
            />
          </div>

          {tab === 'components' && (
            <>
              <select
                value={category}
                onChange={(e) => setCategory(e.target.value as HardwareCategory | 'all')}
                aria-label={language === 'ar' ? 'تصفية حسب الفئة' : 'Filter by category'}
                className="px-3 py-2 text-xs rounded-lg bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800"
              >
                <option value="all">{language === 'ar' ? 'جميع الفئات' : 'All Categories'}</option>
                <option value="core">Core (CPU / Motherboard)</option>
                <option value="memory">Memory (RAM)</option>
                <option value="storage">Storage (NVMe / SATA / HDD)</option>
                <option value="graphics">Graphics (GPU)</option>
                <option value="power">Power (PSU)</option>
                <option value="cooling">Cooling</option>
                <option value="laptop-specific">Laptop Hardware</option>
                <option value="motherboard-sub">Motherboard Subsystems</option>
                <option value="connectors">Connectors & Cables</option>
              </select>

              <select
                value={device}
                onChange={(e) => setDevice(e.target.value as DeviceScope | 'all')}
                aria-label={language === 'ar' ? 'تصفية حسب الجهاز' : 'Filter by device'}
                className="px-3 py-2 text-xs rounded-lg bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800"
              >
                <option value="all">{language === 'ar' ? 'كل الأجهزة' : 'All Devices'}</option>
                <option value="desktop">{language === 'ar' ? 'حاسوب مكتبي' : 'Desktop'}</option>
                <option value="laptop">{language === 'ar' ? 'حاسوب محمول' : 'Laptop'}</option>
                <option value="motherboard">{language === 'ar' ? 'اللوحة الأم' : 'Motherboard'}</option>
              </select>

              <select
                value={difficulty}
                onChange={(e) => setDifficulty(e.target.value as LearningDepth | 'all')}
                aria-label={language === 'ar' ? 'تصفية حسب المستوى' : 'Filter by level'}
                className="px-3 py-2 text-xs rounded-lg bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800"
              >
                <option value="all">{language === 'ar' ? 'كل المستويات' : 'All Levels'}</option>
                <option value="beginner">{bi(language, UI_STRINGS.depths.beginner)}</option>
                <option value="intermediate">{bi(language, UI_STRINGS.depths.intermediate)}</option>
                <option value="advanced">{bi(language, UI_STRINGS.depths.advanced)}</option>
              </select>

              <button
                type="button"
                onClick={() => setBookmarksOnly((v) => !v)}
                className={`inline-flex items-center gap-1.5 px-3 py-2 text-xs font-medium rounded-lg border transition-colors whitespace-nowrap ${
                  bookmarksOnly
                    ? 'bg-amber-600 text-white border-amber-500'
                    : 'bg-white dark:bg-slate-900 border-slate-200 dark:border-slate-800 text-slate-700 dark:text-slate-300'
                }`}
              >
                <Bookmark className="w-3.5 h-3.5" />
                {language === 'ar' ? 'المحفوظات فقط' : 'Bookmarks Only'}
              </button>
            </>
          )}
        </div>

        {/* Components Grid or Glossary */}
        {tab === 'components' ? (
          filteredComponents.length === 0 ? (
            <div className="p-8 text-center rounded-xl border border-slate-200 dark:border-slate-800 text-sm text-slate-500">
              {language === 'ar' ? 'لا توجد مكونات مطابقة لمعايير البحث الحالية.' : 'No hardware components match the active filters.'}
            </div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-4">
              {filteredComponents.map((comp) => {
                const isSelected = activeComp?.id === comp.id;
                const isMastered = progress.masteredComponents.includes(comp.id);
                const isBookmarked = progress.bookmarkedComponents.includes(comp.id);
                return (
                  <button
                    key={comp.id}
                    type="button"
                    data-testid={`library-card-${comp.id}`}
                    onClick={() => selectComponent(comp.id, true)}
                    className={`text-start p-4 rounded-xl border transition-colors flex flex-col justify-between gap-3 ${
                      isSelected
                        ? 'bg-sky-500/10 border-sky-500'
                        : 'bg-white dark:bg-slate-900 border-slate-200 dark:border-slate-800 hover:border-slate-400 dark:hover:border-slate-600'
                    }`}
                  >
                    <div className="space-y-1.5">
                      <div className="flex items-start justify-between gap-2">
                        <h3 className="font-semibold text-sm text-slate-900 dark:text-slate-100">
                          {language === 'ar' ? comp.nameAr : comp.nameEn}
                        </h3>
                        <div className="flex items-center gap-1 shrink-0">
                          {TEARDOWN_IDS.has(comp.id) && (
                            <span className="px-1.5 py-0.5 rounded bg-sky-500/15 text-sky-600 dark:text-sky-400 text-[10px] font-mono">
                              3D+
                            </span>
                          )}
                          {isMastered && <CheckCircle2 className="w-4 h-4 text-emerald-500" />}
                          {isBookmarked && <Bookmark className="w-4 h-4 text-amber-500" />}
                        </div>
                      </div>
                      <p className="text-xs font-mono text-slate-500 dark:text-slate-400">
                        {language === 'ar' ? comp.nameEn : comp.nameAr} · {comp.abbreviation}
                      </p>
                      <p className="text-xs text-slate-600 dark:text-slate-300 line-clamp-2 pt-1">
                        {bi(language, comp.whatItIs)}
                      </p>
                    </div>
                    <div className="text-[11px] text-slate-500 dark:text-slate-400 flex items-center gap-1.5 pt-2 border-t border-slate-100 dark:border-slate-800">
                      <span>{comp.category}</span>
                      <span aria-hidden="true">·</span>
                      <span>{comp.deviceScope}</span>
                      <span aria-hidden="true">·</span>
                      <span>{bi(language, UI_STRINGS.depths[comp.difficulty])}</span>
                    </div>
                  </button>
                );
              })}
            </div>
          )
        ) : (
          <div className="divide-y divide-slate-200 dark:divide-slate-800 border border-slate-200 dark:border-slate-800 rounded-xl bg-white dark:bg-slate-900">
            {filteredGlossary.map((entry) => (
              <div key={entry.term} className="p-4 space-y-1">
                <div className="flex flex-wrap items-baseline justify-between gap-2">
                  <h3 className="font-mono text-sm font-semibold text-sky-700 dark:text-sky-400">{entry.term}</h3>
                  <span className="text-xs text-slate-500 dark:text-slate-400">
                    {entry.ar} · {entry.category}
                  </span>
                </div>
                <p className="text-sm text-slate-700 dark:text-slate-300">{bi(language, entry.definition)}</p>
              </div>
            ))}
          </div>
        )}
      </div>

      {/* Right Interactive 3D Teardown Preview + Real Photo Toggle + Inspector Drawer */}
      <div className="w-full lg:w-[420px] xl:w-[460px] shrink-0 border-t lg:border-t-0 lg:border-s border-slate-200 dark:border-slate-800 flex flex-col h-[580px] lg:h-full bg-white dark:bg-slate-900">
        {/* Preview Mode Header */}
        <div className="px-3 py-2 border-b border-slate-200 dark:border-slate-800 flex items-center justify-between gap-2 bg-slate-50 dark:bg-slate-950/60 text-xs">
          <div className="flex items-center p-0.5 rounded-md bg-slate-200/70 dark:bg-slate-900 border border-slate-200 dark:border-slate-800">
            <button
              type="button"
              onClick={() => setPreviewMode('3d')}
              className={`px-2 py-0.5 rounded text-[11px] font-medium transition-colors ${
                previewMode === '3d'
                  ? 'bg-sky-600 text-white'
                  : 'text-slate-600 dark:text-slate-400'
              }`}
            >
              3D GLB
            </button>
            <button
              type="button"
              data-testid="library-real-photo-toggle"
              onClick={() => setPreviewMode('photo')}
              className={`inline-flex items-center gap-1 px-2 py-0.5 rounded text-[11px] font-medium transition-colors ${
                previewMode === 'photo'
                  ? 'bg-emerald-600 text-white'
                  : 'text-slate-600 dark:text-slate-400'
              }`}
            >
              <Camera className="w-3 h-3" />
              {language === 'ar' ? 'صورة حقيقية' : 'Real Photo'}
            </button>
          </div>

          {/* CPU / RAM Architecture Variant Switchers */}
          {previewMode === '3d' && activeComp?.id === 'cpu' && (
            <div className="flex items-center gap-0.5 font-mono text-[10px]">
              {(['lga', 'pga', 'bga'] as CpuPackageVariant[]).map((v) => (
                <button
                  key={v}
                  type="button"
                  data-testid={`cpu-variant-${v}`}
                  onClick={() => setCpuVariant(v)}
                  className={`px-2 py-0.5 rounded uppercase border ${
                    cpuVariant === v
                      ? 'bg-sky-600 text-white border-sky-500'
                      : 'bg-white dark:bg-slate-900 border-slate-200 dark:border-slate-800 text-slate-600 dark:text-slate-400'
                  }`}
                >
                  {v}
                </button>
              ))}
            </div>
          )}

          {previewMode === '3d' && activeComp?.id === 'ram' && (
            <div className="flex items-center gap-0.5 text-[10px]">
              {(
                [
                  { id: 'ddr4', label: 'DDR4' },
                  { id: 'ddr5', label: 'DDR5' },
                  { id: 'bare', label: language === 'ar' ? 'PCB مكشوف' : 'Bare PCB' },
                ] as const
              ).map((v) => (
                <button
                  key={v.id}
                  type="button"
                  data-testid={`ram-variant-${v.id}`}
                  onClick={() => setRamVariant(v.id)}
                  className={`px-2 py-0.5 rounded border ${
                    ramVariant === v.id
                      ? 'bg-sky-600 text-white border-sky-500'
                      : 'bg-white dark:bg-slate-900 border-slate-200 dark:border-slate-800 text-slate-600 dark:text-slate-400'
                  }`}
                >
                  {v.label}
                </button>
              ))}
            </div>
          )}

          {previewMode === '3d' && activeComp?.id === 'wifi_card' && (
            <div className="flex items-center gap-0.5 text-[10px]">
              {(
                [
                  { id: 'pcie', label: 'PCIe x1' },
                  { id: 'm2', label: 'M.2 2230' },
                ] as const
              ).map((v) => (
                <button
                  key={v.id}
                  type="button"
                  data-testid={`wifi-variant-${v.id}`}
                  onClick={() => setWifiVariant(v.id)}
                  className={`px-2 py-0.5 rounded border ${
                    wifiVariant === v.id
                      ? 'bg-sky-600 text-white border-sky-500'
                      : 'bg-white dark:bg-slate-900 border-slate-200 dark:border-slate-800 text-slate-600 dark:text-slate-400'
                  }`}
                >
                  {v.label}
                </button>
              ))}
            </div>
          )}

          {previewMode === '3d' && activeComp?.id === 'nvme_ssd' && (
            <div className="flex items-center gap-0.5 text-[10px]">
              {(
                [
                  { id: 'm2', label: 'M.2 2280' },
                  { id: 'fw16_bay', label: 'FW16 Dual M.2 (OEM)' },
                ] as const
              ).map((v) => (
                <button
                  key={v.id}
                  type="button"
                  data-testid={`nvme-variant-${v.id}`}
                  onClick={() => setNvmeVariant(v.id)}
                  className={`px-2 py-0.5 rounded border ${
                    nvmeVariant === v.id
                      ? 'bg-sky-600 text-white border-sky-500'
                      : 'bg-white dark:bg-slate-900 border-slate-200 dark:border-slate-800 text-slate-600 dark:text-slate-400'
                  }`}
                >
                  {v.label}
                </button>
              ))}
            </div>
          )}

          {previewMode === '3d' && activeComp?.id === 'laptop_display' && (
            <div className="flex items-center gap-0.5 text-[10px]">
              {(
                [
                  { id: 'display', label: language === 'ar' ? 'الشاشة' : 'Panel' },
                  { id: 'fw13_webcam', label: 'FW13 Webcam (OEM)' },
                  { id: 'fw13_laptop', label: 'FW13 CAD' },
                ] as const
              ).map((v) => (
                <button
                  key={v.id}
                  type="button"
                  data-testid={`display-variant-${v.id}`}
                  onClick={() => setDisplayVariant(v.id)}
                  className={`px-1.5 py-0.5 rounded border ${
                    displayVariant === v.id
                      ? 'bg-sky-600 text-white border-sky-500'
                      : 'bg-white dark:bg-slate-900 border-slate-200 dark:border-slate-800 text-slate-600 dark:text-slate-400'
                  }`}
                >
                  {v.label}
                </button>
              ))}
            </div>
          )}

          {previewMode === '3d' && activeComp?.id === 'front_panel' && (
            <div className="flex items-center gap-0.5 text-[10px]">
              {(
                [
                  { id: 'io', label: 'Case I/O' },
                  { id: 'fw13_card', label: 'FW13 Exp Card (OEM)' },
                ] as const
              ).map((v) => (
                <button
                  key={v.id}
                  type="button"
                  data-testid={`frontpanel-variant-${v.id}`}
                  onClick={() => setFrontPanelVariant(v.id)}
                  className={`px-2 py-0.5 rounded border ${
                    frontPanelVariant === v.id
                      ? 'bg-sky-600 text-white border-sky-500'
                      : 'bg-white dark:bg-slate-900 border-slate-200 dark:border-slate-800 text-slate-600 dark:text-slate-400'
                  }`}
                >
                  {v.label}
                </button>
              ))}
            </div>
          )}
        </div>

        {/* 3D Viewport OR Verified Real Wikimedia Photograph */}
        <div className="h-60 border-b border-slate-200 dark:border-slate-800 relative bg-slate-100 dark:bg-slate-950">
          {previewMode === '3d' ? (
            <>
              <HardwareViewport3D
                mode="isolated"
                isolatedMeshKey={isolatedMeshKey}
                componentExplodeFactor={teardownFactor}
                quality={graphicsQuality}
                language={language}
                theme={theme}
                fansRunning={true}
                compact
                testId="library-3d-preview"
              />
              <div className="absolute bottom-2 start-2 px-2 py-0.5 rounded bg-slate-950/85 text-[11px] font-mono text-slate-200">
                360° · {isolatedMeshKey}
              </div>
            </>
          ) : (
            <div className="w-full h-full flex flex-col bg-slate-950">
              <img
                src={refPhoto.localPath}
                alt={bi(language, refPhoto.title)}
                className="w-full flex-1 min-h-0 object-contain"
              />
              <div className="px-3 py-1.5 bg-slate-900 border-t border-slate-800 flex items-center justify-between gap-2 text-[10px] text-slate-300">
                <span className="truncate">
                  {refPhoto.author} · {refPhoto.license}
                </span>
                <a
                  href={refPhoto.sourceUrl}
                  target="_blank"
                  rel="noreferrer"
                  className="inline-flex items-center gap-1 text-sky-400 hover:underline shrink-0"
                >
                  Wikimedia
                  <ExternalLink className="w-2.5 h-2.5" />
                </a>
              </div>
            </div>
          )}
        </div>

        {/* Layer Teardown Slider + Dimensions & Factory-Sealed Cutaway Warning */}
        <div className="px-3.5 py-2.5 border-b border-slate-200 dark:border-slate-800 space-y-2 bg-slate-50/70 dark:bg-slate-950/40">
          {previewMode === '3d' && hasTeardown && (
            <label className="flex items-center justify-between gap-3 text-xs">
              <span className="inline-flex items-center gap-1.5 font-semibold text-sky-700 dark:text-sky-400 whitespace-nowrap">
                <Layers className="w-3.5 h-3.5" />
                {bi(language, UI_STRINGS.controls.teardown)}
              </span>
              <input
                type="range"
                data-testid="library-teardown-slider"
                min={0}
                max={100}
                value={Math.round(teardownFactor * 100)}
                onChange={(e) => setTeardownFactor(Number(e.target.value) / 100)}
                className="flex-1 accent-sky-600"
                aria-label={bi(language, UI_STRINGS.controls.teardown)}
              />
              <span className="font-mono text-[11px] w-8 text-end tabular-nums">
                {Math.round(teardownFactor * 100)}%
              </span>
            </label>
          )}

          {dimSpec && (
            <div className="space-y-1.5">
              <div className="flex items-center justify-between gap-2 text-[11px] text-slate-600 dark:text-slate-300">
                <span className="inline-flex items-center gap-1 font-mono">
                  <Ruler className="w-3 h-3 text-sky-500" />
                  {dimSpec.dimensionsMm}
                </span>
                <span className="text-[10px] text-slate-500">{dimSpec.standardRef}</span>
              </div>
              {dimSpec.safetyClass === 'factory-sealed-cutaway' && (
                <div
                  data-testid="library-safety-warning"
                  className="flex items-start gap-1.5 px-2.5 py-1.5 rounded-md bg-amber-500/10 border border-amber-500/30 text-[11px] text-amber-800 dark:text-amber-200"
                >
                  <ShieldAlert className="w-3.5 h-3.5 text-amber-600 dark:text-amber-400 shrink-0 mt-0.5" />
                  <span>{bi(language, dimSpec.safetyNote)}</span>
                </div>
              )}
            </div>
          )}
        </div>

        <div className="flex-1 min-h-0">
          <ComponentInfoPanel />
        </div>
      </div>
    </div>
  );
};
