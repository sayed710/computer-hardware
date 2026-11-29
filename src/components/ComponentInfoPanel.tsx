import React, { useState } from 'react';
import { Bookmark, Box, CheckCircle2, ChevronDown, ChevronUp, X } from 'lucide-react';
import { getComponentById } from '../data/components';
import { bi, UI_STRINGS } from '../i18n/translations';
import { useLabStore } from '../store/useLabStore';
import { LearningDepth } from '../types/hardware';

interface ComponentInfoPanelProps {
  onIsolate?: (componentId: string) => void;
  isIsolated?: boolean;
}

export const ComponentInfoPanel: React.FC<ComponentInfoPanelProps> = ({ onIsolate, isIsolated }) => {
  const language = useLabStore((s) => s.language);
  const learningDepth = useLabStore((s) => s.learningDepth);
  const setLearningDepth = useLabStore((s) => s.setLearningDepth);
  const selectedComponentId = useLabStore((s) => s.selectedComponentId);
  const setInfoPanelOpen = useLabStore((s) => s.setInfoPanelOpen);
  const selectComponent = useLabStore((s) => s.selectComponent);
  const progress = useLabStore((s) => s.progress);
  const toggleMastered = useLabStore((s) => s.toggleMasteredComponent);
  const toggleBookmark = useLabStore((s) => s.toggleBookmarkComponent);

  const [expandedSection, setExpandedSection] = useState<'overview' | 'specs' | 'install' | 'troubleshoot' | 'interview'>('overview');

  const doc = selectedComponentId ? getComponentById(selectedComponentId) : undefined;
  if (!doc) {
    return (
      <div className="p-5 text-sm text-slate-600 dark:text-slate-400">
        {bi(language, UI_STRINGS.info.selectPrompt)}
      </div>
    );
  }

  const isMastered = progress.masteredComponents.includes(doc.id);
  const isBookmarked = progress.bookmarkedComponents.includes(doc.id);

  const depths: LearningDepth[] = ['beginner', 'intermediate', 'advanced'];

  return (
    <aside
      aria-label={language === 'ar' ? 'لوحة معلومات المكون' : 'Component Information Panel'}
      className="h-full flex flex-col bg-white dark:bg-slate-900 border-s border-slate-200 dark:border-slate-800 text-slate-900 dark:text-slate-100 overflow-hidden"
    >
      {/* Header */}
      <div className="p-4 border-b border-slate-200 dark:border-slate-800 space-y-3">
        <div className="flex items-start justify-between gap-2">
          <div className="min-w-0">
            <h2 className="text-base font-bold leading-snug">
              {language === 'ar' ? doc.nameAr : doc.nameEn}
            </h2>
            <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5 font-mono">
              {language === 'ar' ? doc.nameEn : doc.nameAr} · {doc.abbreviation}
            </p>
          </div>
          <button
            type="button"
            onClick={() => setInfoPanelOpen(false)}
            aria-label={bi(language, UI_STRINGS.common.close)}
            className="p-1.5 rounded-md text-slate-500 hover:text-slate-900 dark:hover:text-white hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors shrink-0"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* Clean unboxed metadata line */}
        <div className="flex flex-wrap items-center gap-1.5 text-xs text-slate-500 dark:text-slate-400">
          <span>{doc.category}</span>
          <span aria-hidden="true">·</span>
          <span>{doc.deviceScope}</span>
          <span aria-hidden="true">·</span>
          <span>{bi(language, UI_STRINGS.depths[doc.difficulty])}</span>
        </div>

        {/* Action buttons */}
        <div className="flex flex-wrap items-center gap-2">
          {onIsolate && (
            <button
              type="button"
              onClick={() => onIsolate(doc.id)}
              className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-md text-xs font-medium transition-colors whitespace-nowrap ${
                isIsolated
                  ? 'bg-sky-600 text-white hover:bg-sky-500'
                  : 'bg-slate-100 dark:bg-slate-800 text-slate-800 dark:text-slate-200 hover:bg-slate-200 dark:hover:bg-slate-700'
              }`}
            >
              <Box className="w-3.5 h-3.5" />
              {isIsolated ? bi(language, UI_STRINGS.controls.exitIsolate) : bi(language, UI_STRINGS.controls.isolate)}
            </button>
          )}
          <button
            type="button"
            onClick={() => toggleMastered(doc.id)}
            className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-md text-xs font-medium transition-colors whitespace-nowrap ${
              isMastered
                ? 'bg-emerald-600 text-white hover:bg-emerald-500'
                : 'bg-slate-100 dark:bg-slate-800 text-slate-800 dark:text-slate-200 hover:bg-slate-200 dark:hover:bg-slate-700'
            }`}
          >
            <CheckCircle2 className="w-3.5 h-3.5" />
            {isMastered ? bi(language, UI_STRINGS.info.mastered) : bi(language, UI_STRINGS.info.markMastered)}
          </button>
          <button
            type="button"
            onClick={() => toggleBookmark(doc.id)}
            aria-label={bi(language, UI_STRINGS.info.bookmark)}
            className={`inline-flex items-center gap-1.5 px-2.5 py-1.5 rounded-md text-xs font-medium transition-colors whitespace-nowrap ${
              isBookmarked
                ? 'bg-amber-600 text-white hover:bg-amber-500'
                : 'bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-300 hover:bg-slate-200 dark:hover:bg-slate-700'
            }`}
          >
            <Bookmark className="w-3.5 h-3.5" />
            {isBookmarked ? bi(language, UI_STRINGS.info.bookmarked) : bi(language, UI_STRINGS.info.bookmark)}
          </button>
        </div>

        {/* Learning Depth Selector */}
        <div className="grid grid-cols-3 gap-1 p-1 rounded-lg bg-slate-100 dark:bg-slate-950 border border-slate-200 dark:border-slate-800">
          {depths.map((d) => (
            <button
              key={d}
              type="button"
              onClick={() => setLearningDepth(d)}
              className={`py-1.5 text-xs font-medium rounded-md transition-colors whitespace-nowrap ${
                learningDepth === d
                  ? 'bg-white dark:bg-slate-800 text-sky-700 dark:text-sky-300 shadow-xs'
                  : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-slate-100'
              }`}
            >
              {bi(language, UI_STRINGS.depths[d])}
            </button>
          ))}
        </div>
      </div>

      {/* Scrollable Educational Body */}
      <div className="flex-1 overflow-y-auto p-4 space-y-5 text-sm leading-relaxed">
        {/* Depth-Tailored Explanation */}
        <div className="p-3.5 rounded-lg bg-slate-50 dark:bg-slate-950/70 border border-slate-200 dark:border-slate-800 space-y-1.5">
          <div className="text-xs font-semibold text-sky-700 dark:text-sky-400">
            {bi(language, UI_STRINGS.depths[learningDepth])}
          </div>
          <p className="text-slate-800 dark:text-slate-200 text-sm">
            {bi(language, doc.depthContent[learningDepth])}
          </p>
        </div>

        {/* Section 1: Overview */}
        <div className="border-b border-slate-200 dark:border-slate-800 pb-4 space-y-3">
          <button
            type="button"
            onClick={() => setExpandedSection(expandedSection === 'overview' ? 'specs' : 'overview')}
            className="w-full flex items-center justify-between text-start font-semibold text-slate-900 dark:text-slate-100"
          >
            <span>{language === 'ar' ? 'الموقع والوظيفة وآلية العمل' : 'Location, Function & Operation'}</span>
            {expandedSection === 'overview' ? <ChevronUp className="w-4 h-4" /> : <ChevronDown className="w-4 h-4" />}
          </button>
          {expandedSection === 'overview' && (
            <div className="space-y-3 text-slate-700 dark:text-slate-300 text-[13px]">
              <div>
                <h4 className="font-semibold text-slate-900 dark:text-slate-100">{bi(language, UI_STRINGS.info.location)}</h4>
                <p>{bi(language, doc.physicalLocation)}</p>
              </div>
              <div>
                <h4 className="font-semibold text-slate-900 dark:text-slate-100">{bi(language, UI_STRINGS.info.whatItIs)}</h4>
                <p>{bi(language, doc.whatItIs)}</p>
              </div>
              <div>
                <h4 className="font-semibold text-slate-900 dark:text-slate-100">{bi(language, UI_STRINGS.info.whatItDoes)}</h4>
                <p>{bi(language, doc.whatItDoes)}</p>
              </div>
              <div>
                <h4 className="font-semibold text-slate-900 dark:text-slate-100">{bi(language, UI_STRINGS.info.howItWorks)}</h4>
                <p>{bi(language, doc.howItWorks)}</p>
              </div>
              <div>
                <h4 className="font-semibold text-slate-900 dark:text-slate-100">{bi(language, UI_STRINGS.info.whyImportant)}</h4>
                <p>{bi(language, doc.whyImportant)}</p>
              </div>
            </div>
          )}
        </div>

        {/* Section 2: Specs, Types & Connectors */}
        <div className="border-b border-slate-200 dark:border-slate-800 pb-4 space-y-3">
          <button
            type="button"
            onClick={() => setExpandedSection(expandedSection === 'specs' ? 'install' : 'specs')}
            className="w-full flex items-center justify-between text-start font-semibold text-slate-900 dark:text-slate-100"
          >
            <span>{language === 'ar' ? 'المواصفات والأنواع والموصلات' : 'Specifications, Types & Connectors'}</span>
            {expandedSection === 'specs' ? <ChevronUp className="w-4 h-4" /> : <ChevronDown className="w-4 h-4" />}
          </button>
          {expandedSection === 'specs' && (
            <div className="space-y-3 text-[13px]">
              <div className="divide-y divide-slate-200 dark:divide-slate-800 border border-slate-200 dark:border-slate-800 rounded-lg">
                {doc.specs.map((sp, i) => (
                  <div key={i} className="p-2.5 flex flex-col gap-0.5">
                    <span className="text-xs text-slate-500 dark:text-slate-400">{bi(language, sp.label)}</span>
                    <span className="font-mono text-xs text-slate-900 dark:text-slate-100">{sp.value}</span>
                  </div>
                ))}
              </div>
              <div>
                <h4 className="font-semibold text-slate-900 dark:text-slate-100 mb-1">{bi(language, UI_STRINGS.info.types)}</h4>
                <ul className="list-disc ps-5 space-y-1 text-slate-700 dark:text-slate-300">
                  {doc.typesAndGenerations.map((t, i) => (
                    <li key={i}>{bi(language, t)}</li>
                  ))}
                </ul>
              </div>
              <div>
                <h4 className="font-semibold text-slate-900 dark:text-slate-100 mb-1">{bi(language, UI_STRINGS.info.connectors)}</h4>
                <p className="font-mono text-xs text-slate-600 dark:text-slate-300">{doc.relevantConnectors.join(' · ')}</p>
              </div>
              <div>
                <h4 className="font-semibold text-slate-900 dark:text-slate-100 mb-1">{bi(language, UI_STRINGS.info.examples)}</h4>
                <p className="text-xs text-slate-600 dark:text-slate-400">{doc.realWorldExamples.join(' · ')}</p>
              </div>
            </div>
          )}
        </div>

        {/* Section 3: Compatibility, Installation & Upgradeability */}
        <div className="border-b border-slate-200 dark:border-slate-800 pb-4 space-y-3">
          <button
            type="button"
            onClick={() => setExpandedSection(expandedSection === 'install' ? 'troubleshoot' : 'install')}
            className="w-full flex items-center justify-between text-start font-semibold text-slate-900 dark:text-slate-100"
          >
            <span>{language === 'ar' ? 'التوافق والتركيب والترقية' : 'Compatibility, Installation & Upgradeability'}</span>
            {expandedSection === 'install' ? <ChevronUp className="w-4 h-4" /> : <ChevronDown className="w-4 h-4" />}
          </button>
          {expandedSection === 'install' && (
            <div className="space-y-3 text-[13px] text-slate-700 dark:text-slate-300">
              <div>
                <h4 className="font-semibold text-slate-900 dark:text-slate-100 mb-1">{bi(language, UI_STRINGS.info.compatibility)}</h4>
                <ul className="list-disc ps-5 space-y-1">
                  {doc.compatibilityRequirements.map((c, i) => (
                    <li key={i}>{bi(language, c)}</li>
                  ))}
                </ul>
              </div>
              <div>
                <h4 className="font-semibold text-slate-900 dark:text-slate-100 mb-1">{bi(language, UI_STRINGS.info.installation)}</h4>
                <ol className="list-decimal ps-5 space-y-1">
                  {doc.installationSteps.map((s, i) => (
                    <li key={i}>{bi(language, s)}</li>
                  ))}
                </ol>
              </div>
              <div>
                <h4 className="font-semibold text-slate-900 dark:text-slate-100 mb-1">{bi(language, UI_STRINGS.info.upgradeability)}</h4>
                <p>{bi(language, doc.upgradeability)}</p>
              </div>
            </div>
          )}
        </div>

        {/* Section 4: Failure Symptoms, Troubleshooting & Maintenance */}
        <div className="border-b border-slate-200 dark:border-slate-800 pb-4 space-y-3">
          <button
            type="button"
            onClick={() => setExpandedSection(expandedSection === 'troubleshoot' ? 'interview' : 'troubleshoot')}
            className="w-full flex items-center justify-between text-start font-semibold text-slate-900 dark:text-slate-100"
          >
            <span>{language === 'ar' ? 'الأعطال والتشخيص والصيانة' : 'Failures, Diagnostics & Maintenance'}</span>
            {expandedSection === 'troubleshoot' ? <ChevronUp className="w-4 h-4" /> : <ChevronDown className="w-4 h-4" />}
          </button>
          {expandedSection === 'troubleshoot' && (
            <div className="space-y-3 text-[13px] text-slate-700 dark:text-slate-300">
              <div>
                <h4 className="font-semibold text-slate-900 dark:text-slate-100 mb-1">{bi(language, UI_STRINGS.info.failureSymptoms)}</h4>
                <ul className="list-disc ps-5 space-y-1">
                  {doc.failureSymptoms.map((f, i) => (
                    <li key={i}>{bi(language, f)}</li>
                  ))}
                </ul>
              </div>
              <div>
                <h4 className="font-semibold text-slate-900 dark:text-slate-100 mb-1">{bi(language, UI_STRINGS.info.troubleshooting)}</h4>
                <ol className="list-decimal ps-5 space-y-1">
                  {doc.troubleshootingSteps.map((t, i) => (
                    <li key={i}>{bi(language, t)}</li>
                  ))}
                </ol>
              </div>
              <div>
                <h4 className="font-semibold text-slate-900 dark:text-slate-100 mb-1">{bi(language, UI_STRINGS.info.maintenance)}</h4>
                <ul className="list-disc ps-5 space-y-1">
                  {doc.maintenanceTips.map((m, i) => (
                    <li key={i}>{bi(language, m)}</li>
                  ))}
                </ul>
              </div>
              {doc.misconceptions.length > 0 && (
                <div className="p-3 rounded-lg bg-amber-500/10 border border-amber-500/30 space-y-1">
                  <h4 className="font-semibold text-amber-800 dark:text-amber-300">{bi(language, UI_STRINGS.info.misconceptions)}</h4>
                  {doc.misconceptions.map((mc, i) => (
                    <div key={i} className="text-xs space-y-1">
                      <p className="font-medium">{bi(language, mc.myth)}</p>
                      <p className="text-slate-700 dark:text-slate-300">{bi(language, mc.reality)}</p>
                    </div>
                  ))}
                </div>
              )}
            </div>
          )}
        </div>

        {/* Section 5: IT Interview Questions & Trusted References */}
        <div className="space-y-3 pb-4">
          <button
            type="button"
            onClick={() => setExpandedSection(expandedSection === 'interview' ? 'overview' : 'interview')}
            className="w-full flex items-center justify-between text-start font-semibold text-slate-900 dark:text-slate-100"
          >
            <span>{language === 'ar' ? 'أسئلة المقابلات والمراجع التقنية' : 'IT Interview Q&A & References'}</span>
            {expandedSection === 'interview' ? <ChevronUp className="w-4 h-4" /> : <ChevronDown className="w-4 h-4" />}
          </button>
          {expandedSection === 'interview' && (
            <div className="space-y-3 text-[13px]">
              {doc.interviewQuestions.map((iq, i) => (
                <div key={i} className="p-3 rounded-lg bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 space-y-1.5">
                  <p className="font-semibold text-slate-900 dark:text-slate-100">{bi(language, iq.question)}</p>
                  <p className="text-slate-700 dark:text-slate-300">{bi(language, iq.answer)}</p>
                </div>
              ))}
              <div>
                <h4 className="font-semibold text-slate-900 dark:text-slate-100 mb-1.5">{bi(language, UI_STRINGS.info.references)}</h4>
                <ul className="space-y-1.5 text-xs text-slate-600 dark:text-slate-400">
                  {doc.references.map((ref, i) => (
                    <li key={i}>
                      <span className="font-medium text-slate-800 dark:text-slate-200">{ref.title}</span> — {ref.source}: {bi(language, ref.note)}
                    </li>
                  ))}
                </ul>
              </div>
              {doc.relatedComponentIds.length > 0 && (
                <div className="pt-2">
                  <h4 className="text-xs font-semibold text-slate-500 dark:text-slate-400 mb-1.5">
                    {language === 'ar' ? 'مكونات مرتبطة' : 'Related Components'}
                  </h4>
                  <div className="flex flex-wrap gap-1.5">
                    {doc.relatedComponentIds.map((rid) => {
                      const rel = getComponentById(rid);
                      if (!rel) return null;
                      return (
                        <button
                          key={rid}
                          type="button"
                          onClick={() => selectComponent(rid, true)}
                          className="px-2.5 py-1 text-xs rounded border border-slate-200 dark:border-slate-700 hover:border-sky-500 text-slate-700 dark:text-slate-300 transition-colors"
                        >
                          {language === 'ar' ? rel.nameAr : rel.nameEn}
                        </button>
                      );
                    })}
                  </div>
                </div>
              )}
            </div>
          )}
        </div>
      </div>
    </aside>
  );
};
