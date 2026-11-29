import React, { useMemo, useState } from 'react';
import { AlertCircle, CheckCircle2, HelpCircle, ShieldAlert } from 'lucide-react';
import {
  COMPAT_CASES,
  COMPAT_COOLERS,
  COMPAT_CPUS,
  COMPAT_GPUS,
  COMPAT_LAPTOPS,
  COMPAT_MOTHERBOARDS,
  COMPAT_PSUS,
  COMPAT_RAMS,
  COMPAT_STORAGES,
  LAPTOP_RAM_UPGRADES,
  LAPTOP_STORAGE_UPGRADES,
} from '../data/compatibility';
import { evaluateDesktopCompatibility, evaluateLaptopUpgrade } from '../engine/compatibilityEngine';
import { bi, UI_STRINGS } from '../i18n/translations';
import { useLabStore } from '../store/useLabStore';
import { CompatStatus, DesktopBuildSelection, LaptopUpgradeSelection } from '../types/hardware';

const DEFAULT_DESKTOP: DesktopBuildSelection = {
  cpuId: 'cpu-r5-7600',
  motherboardId: 'mb-b650-atx',
  ramId: 'ram-ddr5-32',
  gpuId: 'gpu-rtx4070s',
  storageId: 'ssd-nvme-gen4',
  psuId: 'psu-750-atx3',
  coolerId: 'cooler-tower-158',
  caseId: 'case-mid-airflow',
};

const DEFAULT_LAPTOP: LaptopUpgradeSelection = {
  laptopModelId: 'lap-business',
  ramUpgradeId: 'lram-ddr5-sodimm',
  storageUpgradeId: 'lssd-2280',
};

export const CompatibilityLabView: React.FC = () => {
  const language = useLabStore((s) => s.language);
  const [labMode, setLabMode] = useState<'desktop' | 'laptop'>('desktop');
  const [desktopSel, setDesktopSel] = useState<DesktopBuildSelection>(DEFAULT_DESKTOP);
  const [laptopSel, setLaptopSel] = useState<LaptopUpgradeSelection>(DEFAULT_LAPTOP);

  const report = useMemo(
    () =>
      labMode === 'desktop'
        ? evaluateDesktopCompatibility(desktopSel)
        : evaluateLaptopUpgrade(laptopSel),
    [labMode, desktopSel, laptopSel]
  );

  const statusMeta = (st: CompatStatus) => {
    if (st === 'compatible')
      return {
        label: language === 'ar' ? 'متوافق (Compatible)' : 'Compatible',
        cls: 'text-emerald-700 dark:text-emerald-400 border-emerald-500/30 bg-emerald-500/10',
        Icon: CheckCircle2,
      };
    if (st === 'incompatible')
      return {
        label: language === 'ar' ? 'غير متوافق (Incompatible)' : 'Incompatible',
        cls: 'text-rose-700 dark:text-rose-400 border-rose-500/30 bg-rose-500/10',
        Icon: ShieldAlert,
      };
    if (st === 'warning')
      return {
        label: language === 'ar' ? 'تحذير توافق (Warning)' : 'Warning / Note',
        cls: 'text-amber-700 dark:text-amber-300 border-amber-500/30 bg-amber-500/10',
        Icon: AlertCircle,
      };
    return {
      label: language === 'ar' ? 'غير موثق (Unknown / Unverified)' : 'Unknown / Unverified',
      cls: 'text-slate-700 dark:text-slate-300 border-slate-500/30 bg-slate-500/10',
      Icon: HelpCircle,
    };
  };

  const overall = statusMeta(report.overallStatus);
  const OverallIcon = overall.Icon;

  return (
    <div className="h-full overflow-y-auto p-6">
      <div className="max-w-6xl mx-auto space-y-6">
        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 border-b border-slate-200 dark:border-slate-800 pb-4">
          <div>
            <h1 className="text-2xl font-bold text-slate-900 dark:text-slate-100">
              {bi(language, UI_STRINGS.modules.compatibility)}
            </h1>
            <p className="text-sm text-slate-600 dark:text-slate-400 mt-1">
              {language === 'ar'
                ? 'اختبر التوافق الفعلي بين المعالج واللوحة والذاكرة والبطاقة والصندوق ومزود الطاقة أو ترقيات المحمول. عند نقص بيانات المصنع يعرض النظام (غير موثق) بدلاً من التخمين.'
                : 'Verify real hardware rules across sockets, DDR generations, M.2 protocols, clearances, PSU wattage, and laptop soldered limits. Incomplete specs explicitly return Unknown/Unverified.'}
            </p>
          </div>

          <div className="flex p-1 rounded-lg bg-slate-100 dark:bg-slate-900 border border-slate-200 dark:border-slate-800 self-start">
            <button
              type="button"
              onClick={() => setLabMode('desktop')}
              className={`px-3 py-1.5 text-xs font-medium rounded-md whitespace-nowrap ${
                labMode === 'desktop' ? 'bg-sky-600 text-white' : 'text-slate-600 dark:text-slate-400'
              }`}
            >
              {language === 'ar' ? 'تجميعة مكتبية' : 'Desktop Build'}
            </button>
            <button
              type="button"
              onClick={() => setLabMode('laptop')}
              className={`px-3 py-1.5 text-xs font-medium rounded-md whitespace-nowrap ${
                labMode === 'laptop' ? 'bg-sky-600 text-white' : 'text-slate-600 dark:text-slate-400'
              }`}
            >
              {language === 'ar' ? 'ترقية حاسوب محمول' : 'Laptop Upgrade'}
            </button>
          </div>
        </div>

        {/* Preset Challenge Scenarios */}
        {labMode === 'desktop' && (
          <div className="flex flex-wrap items-center gap-2 text-xs">
            <span className="text-slate-500 dark:text-slate-400 font-medium">
              {language === 'ar' ? 'تجارب سريعة:' : 'Quick Test Scenarios:'}
            </span>
            <button
              type="button"
              onClick={() => setDesktopSel(DEFAULT_DESKTOP)}
              className="px-2.5 py-1 rounded-md border border-slate-200 dark:border-slate-800 hover:border-sky-500"
            >
              {language === 'ar' ? 'تجميعة AM5 متوافقة' : 'Valid AM5 Build'}
            </button>
            <button
              type="button"
              onClick={() =>
                setDesktopSel({
                  ...DEFAULT_DESKTOP,
                  cpuId: 'cpu-i5-14600k',
                  ramId: 'ram-ddr4-16',
                  storageId: 'ssd-m2-sata',
                  psuId: 'psu-450-basic',
                })
              }
              className="px-2.5 py-1 rounded-md border border-slate-200 dark:border-slate-800 hover:border-rose-500"
            >
              {language === 'ar' ? 'تعارضات متعددة (Socket/DDR4/M.2/PSU)' : 'Multi-Conflict Challenge'}
            </button>
            <button
              type="button"
              onClick={() =>
                setDesktopSel({
                  ...DEFAULT_DESKTOP,
                  caseId: 'case-unverified-oem',
                })
              }
              className="px-2.5 py-1 rounded-md border border-slate-200 dark:border-slate-800 hover:border-amber-500"
            >
              {language === 'ar' ? 'اختبار بيانات غير موثقة (Unknown)' : 'Unverified Case Spec'}
            </button>
          </div>
        )}

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
          {/* Component Pickers */}
          <div className="lg:col-span-5 p-5 rounded-xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 space-y-4">
            <h2 className="text-sm font-bold text-slate-900 dark:text-slate-100">
              {labMode === 'desktop'
                ? language === 'ar'
                  ? 'اختر مكونات التجميعة المكتبية'
                  : 'Select Desktop Components'
                : language === 'ar'
                  ? 'اختر طراز المحمول والترقية المطلوبة'
                  : 'Select Laptop Model & Upgrade Parts'}
            </h2>

            {labMode === 'desktop' ? (
              <div className="space-y-3 text-xs">
                {[
                  { label: { ar: 'المعالج (CPU)', en: 'CPU' }, key: 'cpuId' as const, opts: COMPAT_CPUS },
                  { label: { ar: 'اللوحة الأم (Motherboard)', en: 'Motherboard' }, key: 'motherboardId' as const, opts: COMPAT_MOTHERBOARDS },
                  { label: { ar: 'الذاكرة العشوائية (RAM)', en: 'RAM' }, key: 'ramId' as const, opts: COMPAT_RAMS },
                  { label: { ar: 'بطاقة الرسوميات (GPU)', en: 'GPU' }, key: 'gpuId' as const, opts: COMPAT_GPUS },
                  { label: { ar: 'التخزين (Storage)', en: 'Storage' }, key: 'storageId' as const, opts: COMPAT_STORAGES },
                  { label: { ar: 'مبرد المعالج (Cooler)', en: 'CPU Cooler' }, key: 'coolerId' as const, opts: COMPAT_COOLERS },
                  { label: { ar: 'مزود الطاقة (PSU)', en: 'Power Supply (PSU)' }, key: 'psuId' as const, opts: COMPAT_PSUS },
                  { label: { ar: 'صندوق الحاسوب (Case)', en: 'PC Case' }, key: 'caseId' as const, opts: COMPAT_CASES },
                ].map((field) => (
                  <label key={field.key} className="block space-y-1">
                    <span className="font-medium text-slate-700 dark:text-slate-300">
                      {bi(language, field.label)}
                    </span>
                    <select
                      value={desktopSel[field.key]}
                      onChange={(e) => setDesktopSel((s) => ({ ...s, [field.key]: e.target.value }))}
                      className="w-full px-3 py-2 rounded-lg bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 text-slate-900 dark:text-slate-100"
                    >
                      {field.opts.map((o) => (
                        <option key={o.id} value={o.id}>
                          {o.name}
                        </option>
                      ))}
                    </select>
                  </label>
                ))}
              </div>
            ) : (
              <div className="space-y-3 text-xs">
                <label className="block space-y-1">
                  <span className="font-medium text-slate-700 dark:text-slate-300">
                    {language === 'ar' ? 'طراز الحاسوب المحمول' : 'Laptop Model'}
                  </span>
                  <select
                    value={laptopSel.laptopModelId}
                    onChange={(e) => setLaptopSel((s) => ({ ...s, laptopModelId: e.target.value }))}
                    className="w-full px-3 py-2 rounded-lg bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800"
                  >
                    {COMPAT_LAPTOPS.map((l) => (
                      <option key={l.id} value={l.id}>
                        {l.name}
                      </option>
                    ))}
                  </select>
                </label>

                <label className="block space-y-1">
                  <span className="font-medium text-slate-700 dark:text-slate-300">
                    {language === 'ar' ? 'شريحة الذاكرة للترقية' : 'RAM Upgrade Module'}
                  </span>
                  <select
                    value={laptopSel.ramUpgradeId}
                    onChange={(e) => setLaptopSel((s) => ({ ...s, ramUpgradeId: e.target.value }))}
                    className="w-full px-3 py-2 rounded-lg bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800"
                  >
                    {LAPTOP_RAM_UPGRADES.map((r) => (
                      <option key={r.id} value={r.id}>
                        {r.name}
                      </option>
                    ))}
                  </select>
                </label>

                <label className="block space-y-1">
                  <span className="font-medium text-slate-700 dark:text-slate-300">
                    {language === 'ar' ? 'قرص التخزين للترقية' : 'Storage Upgrade Drive'}
                  </span>
                  <select
                    value={laptopSel.storageUpgradeId}
                    onChange={(e) => setLaptopSel((s) => ({ ...s, storageUpgradeId: e.target.value }))}
                    className="w-full px-3 py-2 rounded-lg bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800"
                  >
                    {LAPTOP_STORAGE_UPGRADES.map((st) => (
                      <option key={st.id} value={st.id}>
                        {st.name}
                      </option>
                    ))}
                  </select>
                </label>
              </div>
            )}
          </div>

          {/* Live Compatibility Report */}
          <div className="lg:col-span-7 space-y-4">
            <div className={`p-4 rounded-xl border flex flex-wrap items-center justify-between gap-3 ${overall.cls}`}>
              <div className="flex items-center gap-2.5">
                <OverallIcon className="w-5 h-5 shrink-0" />
                <div>
                  <div className="text-sm font-bold">{overall.label}</div>
                  <div className="text-xs opacity-85">
                    {language === 'ar'
                      ? `تم فحص ${report.checks.length} قواعد هندسية للتوافق.`
                      : `Evaluated ${report.checks.length} engineering compatibility rules.`}
                  </div>
                </div>
              </div>
              {labMode === 'desktop' && (
                <div className="text-end font-mono">
                  <div className="text-[11px] opacity-80">
                    {language === 'ar' ? 'الاستهلاك التقديري' : 'Estimated Peak Load'}
                  </div>
                  <div className="text-base font-bold tabular-nums">~{report.estimatedWatts}W</div>
                </div>
              )}
            </div>

            <div className="divide-y divide-slate-200 dark:divide-slate-800 rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900">
              {report.checks.map((chk) => {
                const meta = statusMeta(chk.status);
                const Icon = meta.Icon;
                return (
                  <div key={chk.ruleId} className="p-4 space-y-1.5">
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <span className="text-xs font-semibold text-slate-900 dark:text-slate-100">
                        {bi(language, chk.category)}
                      </span>
                      <span className={`inline-flex items-center gap-1 text-xs font-semibold ${meta.cls.split(' ')[0]} ${meta.cls.split(' ')[1]}`}>
                        <Icon className="w-3.5 h-3.5" />
                        {meta.label}
                      </span>
                    </div>
                    <p className="text-sm font-medium text-slate-800 dark:text-slate-200">
                      {bi(language, chk.summary)}
                    </p>
                    <p className="text-xs text-slate-600 dark:text-slate-400">
                      {bi(language, chk.explanation)}
                    </p>
                  </div>
                );
              })}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
