import React, { useMemo, useState } from 'react';
import { ArrowLeftRight, Info } from 'lucide-react';
import { HARDWARE_COMPARISONS } from '../data/comparisons';
import { bi } from '../i18n/translations';
import { useLabStore } from '../store/useLabStore';
import { HardwareViewport3D } from '../three/HardwareViewport3D';

export const ComparisonView: React.FC = () => {
  const { language, theme, graphicsQuality, reducedMotion } = useLabStore();
  const [selectedId, setSelectedId] = useState<string>(HARDWARE_COMPARISONS[0].id);

  const pair = useMemo(
    () => HARDWARE_COMPARISONS.find((p) => p.id === selectedId) ?? HARDWARE_COMPARISONS[0],
    [selectedId]
  );

  return (
    <div className="h-full overflow-y-auto p-4 sm:p-6 bg-slate-50 dark:bg-slate-950">
      <div className="max-w-7xl mx-auto space-y-5">
        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-3 border-b border-slate-200 dark:border-slate-800 pb-4">
          <div>
            <h1 className="text-xl sm:text-2xl font-bold text-slate-900 dark:text-slate-100 flex items-center gap-2">
              <ArrowLeftRight className="w-5 h-5 text-sky-500" />
              {language === 'ar'
                ? 'مقارنة العتاد جنباً إلى جنب (حاسوب مكتبي مقابل محمول ومعايير المكونات)'
                : 'Side-by-Side Hardware & Laptop vs. Desktop Comparison'}
            </h1>
            <p className="text-sm text-slate-600 dark:text-slate-400 mt-1">
              {language === 'ar'
                ? 'اختر أي مقارنة لتدوير النموذجين ثلاثيي الأبعاد بشكل مستقل وفحص الفروقات التقنية بدقة.'
                : 'Select any pair to independently orbit both 3D hardware models and inspect architectural differences.'}
            </p>
          </div>
          <div className="text-xs font-mono text-slate-500 dark:text-slate-400 tabular-nums">
            {HARDWARE_COMPARISONS.length} {language === 'ar' ? 'مقارنات تقنية' : 'Technical Comparisons'}
          </div>
        </div>

        {/* Comparison Selector Grid */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-2">
          {HARDWARE_COMPARISONS.map((item) => {
            const active = item.id === pair.id;
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => setSelectedId(item.id)}
                className={`text-start px-3 py-2.5 rounded-lg border text-xs font-medium transition-colors ${
                  active
                    ? 'bg-sky-600 text-white border-sky-500'
                    : 'bg-white dark:bg-slate-900 border-slate-200 dark:border-slate-800 text-slate-700 dark:text-slate-300 hover:border-sky-400'
                }`}
              >
                {bi(language, item.title)}
              </button>
            );
          })}
        </div>

        {/* Summary */}
        <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-lg p-4 space-y-4">
          <div>
            <h2 className="text-lg font-bold text-slate-900 dark:text-slate-100">{bi(language, pair.title)}</h2>
            <p className="text-sm text-slate-600 dark:text-slate-400 mt-1">{bi(language, pair.summary)}</p>
          </div>

          {/* Dual Independent 3D Viewports */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div className="border border-slate-200 dark:border-slate-800 rounded-lg overflow-hidden bg-slate-100 dark:bg-slate-950">
              <div className="px-3.5 py-2 border-b border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 flex items-center justify-between">
                <span className="text-xs font-semibold text-slate-900 dark:text-slate-100">
                  {bi(language, pair.leftTitle)}
                </span>
                <span className="text-[11px] text-slate-500 font-mono">360° 3D</span>
              </div>
              <div className="h-60 sm:h-64">
                <HardwareViewport3D
                  mode="isolated"
                  isolatedMeshKey={pair.leftMesh}
                  language={language}
                  theme={theme}
                  quality={graphicsQuality}
                  reducedMotion={reducedMotion}
                  compact
                  testId="comparison-viewport-left"
                />
              </div>
            </div>

            <div className="border border-slate-200 dark:border-slate-800 rounded-lg overflow-hidden bg-slate-100 dark:bg-slate-950">
              <div className="px-3.5 py-2 border-b border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 flex items-center justify-between">
                <span className="text-xs font-semibold text-slate-900 dark:text-slate-100">
                  {bi(language, pair.rightTitle)}
                </span>
                <span className="text-[11px] text-slate-500 font-mono">360° 3D</span>
              </div>
              <div className="h-60 sm:h-64">
                <HardwareViewport3D
                  mode="isolated"
                  isolatedMeshKey={pair.rightMesh}
                  language={language}
                  theme={theme}
                  quality={graphicsQuality}
                  reducedMotion={reducedMotion}
                  compact
                  testId="comparison-viewport-right"
                />
              </div>
            </div>
          </div>

          {/* Comparison Table */}
          <div className="overflow-x-auto">
            <table className="w-full text-sm border-collapse">
              <thead>
                <tr className="border-b border-slate-200 dark:border-slate-800 text-xs uppercase text-slate-500 dark:text-slate-400">
                  <th className="py-2.5 px-3 text-start font-semibold">
                    {language === 'ar' ? 'وجه المقارنة' : 'Comparison Aspect'}
                  </th>
                  <th className="py-2.5 px-3 text-start font-semibold text-sky-600 dark:text-sky-400">
                    {bi(language, pair.leftTitle)}
                  </th>
                  <th className="py-2.5 px-3 text-start font-semibold text-indigo-600 dark:text-indigo-400">
                    {bi(language, pair.rightTitle)}
                  </th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-200 dark:divide-slate-800">
                {pair.rows.map((row, idx) => (
                  <tr key={idx} className="hover:bg-slate-50 dark:hover:bg-slate-800/40">
                    <td className="py-3 px-3 font-medium text-slate-900 dark:text-slate-100 whitespace-nowrap">
                      {bi(language, row.aspect)}
                    </td>
                    <td className="py-3 px-3 text-slate-700 dark:text-slate-300">{bi(language, row.left)}</td>
                    <td className="py-3 px-3 text-slate-700 dark:text-slate-300">{bi(language, row.right)}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>

          {/* Accuracy Disclaimer */}
          <div className="p-3 rounded-lg bg-slate-100 dark:bg-slate-800/70 flex items-start gap-2 text-xs text-slate-600 dark:text-slate-300">
            <Info className="w-4 h-4 text-sky-500 shrink-0 mt-0.5" />
            <span>{bi(language, pair.disclaimer)}</span>
          </div>
        </div>
      </div>
    </div>
  );
};
