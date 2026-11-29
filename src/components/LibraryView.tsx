import React, { useMemo, useState } from 'react';
import { Bookmark, BookOpen, CheckCircle2, Search } from 'lucide-react';
import { GLOSSARY_ENTRIES, HARDWARE_COMPONENTS } from '../data/components';
import { bi, UI_STRINGS } from '../i18n/translations';
import { useLabStore } from '../store/useLabStore';
import { HardwareViewport3D } from '../three/HardwareViewport3D';
import { DeviceScope, HardwareCategory, LearningDepth } from '../types/hardware';
import { ComponentInfoPanel } from './ComponentInfoPanel';

export const LibraryView: React.FC = () => {
  const language = useLabStore((s) => s.language);
  const theme = useLabStore((s) => s.theme);
  const progress = useLabStore((s) => s.progress);
  const selectedComponentId = useLabStore((s) => s.selectedComponentId);
  const selectComponent = useLabStore((s) => s.selectComponent);

  const [tab, setTab] = useState<'components' | 'glossary'>('components');
  const [query, setQuery] = useState('');
  const [category, setCategory] = useState<HardwareCategory | 'all'>('all');
  const [device, setDevice] = useState<DeviceScope | 'all'>('all');
  const [difficulty, setDifficulty] = useState<LearningDepth | 'all'>('all');
  const [bookmarksOnly, setBookmarksOnly] = useState(false);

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
                ? 'موسوعة تقنية ثنائية اللغة لكل مكون عتادي مع معاينة ثلاثية الأبعاد قابلة للتدوير وقاموس مصطلحات IT.'
                : 'Bilingual hardware encyclopedia with interactive 3D previews, bookmarks, and technical IT glossary.'}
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

      {/* Right Interactive 3D Preview + Inspector Drawer */}
      <div className="w-full lg:w-[400px] xl:w-[430px] shrink-0 border-t lg:border-t-0 lg:border-s border-slate-200 dark:border-slate-800 flex flex-col h-[520px] lg:h-full bg-white dark:bg-slate-900">
        <div className="h-52 border-b border-slate-200 dark:border-slate-800 relative bg-slate-100 dark:bg-slate-950">
          <HardwareViewport3D
            mode="isolated"
            isolatedMeshKey={activeComp?.meshId ?? 'cpu'}
            language={language}
            theme={theme}
            compact
            testId="library-3d-preview"
          />
          <div className="absolute bottom-2 start-2 px-2 py-0.5 rounded bg-slate-950/80 text-[11px] font-mono text-slate-200">
            360° · {activeComp?.abbreviation}
          </div>
        </div>
        <div className="flex-1 min-h-0">
          <ComponentInfoPanel />
        </div>
      </div>
    </div>
  );
};
