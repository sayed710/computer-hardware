import React, { useEffect, useMemo, useState } from 'react';
import {
  Camera,
  CheckCircle2,
  Columns2,
  ExternalLink,
  MapPin,
  Maximize2,
  X,
} from 'lucide-react';
import {
  getReferencePhotosForSubject,
  REAL_REFERENCE_PHOTOS,
  ReferencePhotoEntry,
} from '../data/referenceGallery';
import { bi } from '../i18n/translations';
import { Language } from '../types/hardware';

interface ReferenceGalleryModalProps {
  subject: string;
  language: Language;
  docked: boolean;
  onToggleDocked: () => void;
  onClose: () => void;
}

export const ReferenceGalleryModal: React.FC<ReferenceGalleryModalProps> = ({
  subject,
  language,
  docked,
  onToggleDocked,
  onClose,
}) => {
  const [showAllPhotos, setShowAllPhotos] = useState(false);
  const [viewMode, setViewMode] = useState<'photo' | 'annotated'>('annotated');
  const [activePhotoId, setActivePhotoId] = useState<string>('');
  const [activeHotspotId, setActiveHotspotId] = useState<string | null>(null);

  const photos = useMemo<ReferencePhotoEntry[]>(() => {
    return showAllPhotos ? REAL_REFERENCE_PHOTOS : getReferencePhotosForSubject(subject);
  }, [subject, showAllPhotos]);

  useEffect(() => {
    if (!photos.some((p) => p.id === activePhotoId)) {
      setActivePhotoId(photos[0]?.id ?? REAL_REFERENCE_PHOTOS[0].id);
      setActiveHotspotId(null);
    }
  }, [photos, activePhotoId]);

  const activePhoto = useMemo(() => {
    return (
      photos.find((p) => p.id === activePhotoId) ??
      photos[0] ??
      REAL_REFERENCE_PHOTOS[0]
    );
  }, [photos, activePhotoId]);

  const activeHotspot = useMemo(() => {
    if (!activePhoto.hotspots.length) return null;
    return (
      activePhoto.hotspots.find((h) => h.id === activeHotspotId) ??
      activePhoto.hotspots[0]
    );
  }, [activePhoto, activeHotspotId]);

  return (
    <div
      data-testid="reference-gallery-panel"
      data-gallery-layout={docked ? 'side-by-side' : 'overlay'}
      data-gallery-mode={viewMode}
      className={
        docked
          ? 'w-full lg:w-[430px] xl:w-[470px] shrink-0 h-full border-t lg:border-t-0 lg:border-s border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 flex flex-col overflow-hidden z-20'
          : 'absolute inset-4 sm:inset-8 z-40 rounded-xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700 shadow-2xl flex flex-col overflow-hidden'
      }
    >
      {/* Header */}
      <div className="px-4 py-3 border-b border-slate-200 dark:border-slate-800 flex flex-wrap items-center justify-between gap-2 bg-slate-50 dark:bg-slate-950/60">
        <div className="min-w-0">
          <div className="flex items-center gap-2">
            <Camera className="w-4 h-4 text-emerald-600 dark:text-emerald-400 shrink-0" />
            <h2 className="text-xs sm:text-sm font-bold text-slate-900 dark:text-slate-100 truncate">
              {language === 'ar'
                ? 'معرض صور العتاد الحقيقي (مرجع Wikimedia)'
                : 'Verified Real Hardware Reference Gallery'}
            </h2>
          </div>
          <p className="text-[11px] text-emerald-700 dark:text-emerald-400 flex items-center gap-1 mt-0.5">
            <CheckCircle2 className="w-3 h-3 shrink-0" />
            <span>
              {language === 'ar'
                ? 'صور فوتوغرافية حقيقية مرخصة مفتوحاً — قارنها مباشرة مع النموذج 3D'
                : 'Real open-licensed hardware photographs — compare directly with the 3D model'}
            </span>
          </p>
        </div>

        <div className="flex items-center gap-1.5">
          <button
            type="button"
            data-testid="gallery-dock-toggle"
            onClick={onToggleDocked}
            className="inline-flex items-center gap-1 px-2.5 py-1 rounded-md text-[11px] font-medium border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-700 dark:text-slate-200 hover:border-sky-500"
            title={
              docked
                ? language === 'ar'
                  ? 'توسيع المعرض'
                  : 'Expand Gallery'
                : language === 'ar'
                  ? 'مقارنة جنباً إلى جنب مع 3D'
                  : 'Dock Side-by-Side with 3D'
            }
          >
            {docked ? <Maximize2 className="w-3.5 h-3.5" /> : <Columns2 className="w-3.5 h-3.5" />}
            <span>
              {docked
                ? language === 'ar'
                  ? 'توسيع'
                  : 'Expand'
                : language === 'ar'
                  ? 'جنباً إلى جنب'
                  : 'Side-by-Side'}
            </span>
          </button>

          <button
            type="button"
            onClick={onClose}
            aria-label={language === 'ar' ? 'إغلاق معرض الصور المرجعية' : 'Close reference gallery'}
            className="p-1.5 rounded-md text-slate-500 hover:bg-slate-200 dark:hover:bg-slate-800 hover:text-slate-900 dark:hover:text-white"
          >
            <X className="w-4 h-4" />
          </button>
        </div>
      </div>

      {/* Mode Switcher: Real Photo vs Annotated Reference + Scope Filter */}
      <div className="px-4 py-2 border-b border-slate-200 dark:border-slate-800 flex flex-wrap items-center justify-between gap-2 text-xs">
        <div className="flex items-center p-0.5 rounded-lg bg-slate-100 dark:bg-slate-950 border border-slate-200 dark:border-slate-800">
          <button
            type="button"
            data-testid="gallery-mode-photo"
            onClick={() => setViewMode('photo')}
            className={`px-2.5 py-1 rounded-md font-medium transition-colors whitespace-nowrap ${
              viewMode === 'photo'
                ? 'bg-sky-600 text-white'
                : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white'
            }`}
          >
            {language === 'ar' ? 'صورة حقيقية' : 'Real Photo'}
          </button>
          <button
            type="button"
            data-testid="gallery-mode-annotated"
            onClick={() => setViewMode('annotated')}
            className={`inline-flex items-center gap-1 px-2.5 py-1 rounded-md font-medium transition-colors whitespace-nowrap ${
              viewMode === 'annotated'
                ? 'bg-sky-600 text-white'
                : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white'
            }`}
          >
            <MapPin className="w-3 h-3" />
            {language === 'ar' ? 'مرجع مُعنْون' : 'Annotated Reference'}
          </button>
        </div>

        <button
          type="button"
          onClick={() => setShowAllPhotos((v) => !v)}
          className="text-[11px] font-medium text-sky-600 dark:text-sky-400 hover:underline whitespace-nowrap"
        >
          {showAllPhotos
            ? language === 'ar'
              ? 'صور المشهد الحالي فقط'
              : 'Current Subject Only'
            : language === 'ar'
              ? `عرض كل الصور (${REAL_REFERENCE_PHOTOS.length})`
              : `Browse All (${REAL_REFERENCE_PHOTOS.length})`}
        </button>
      </div>

      {/* Main Scrollable Content */}
      <div className="flex-1 overflow-y-auto p-4 space-y-4">
        {/* Photo Selector Strip */}
        {photos.length > 1 && (
          <div className="flex gap-2 overflow-x-auto pb-1">
            {photos.map((photo) => {
              const selected = photo.id === activePhoto.id;
              return (
                <button
                  key={photo.id}
                  type="button"
                  onClick={() => {
                    setActivePhotoId(photo.id);
                    setActiveHotspotId(null);
                  }}
                  className={`shrink-0 w-24 rounded-lg border overflow-hidden text-start transition-colors ${
                    selected
                      ? 'border-sky-500 ring-1 ring-sky-500'
                      : 'border-slate-200 dark:border-slate-800 hover:border-slate-400'
                  }`}
                >
                  <img
                    src={photo.localPath}
                    alt={bi(language, photo.title)}
                    className="w-full h-14 object-cover bg-slate-950"
                  />
                  <div className="px-1.5 py-1 text-[10px] font-medium text-slate-700 dark:text-slate-300 truncate bg-slate-50 dark:bg-slate-950">
                    {photo.id.replace(/_/g, ' ')}
                  </div>
                </button>
              );
            })}
          </div>
        )}

        {/* Active Verified Photograph + Interactive Engineering Hotspots */}
        <div className="space-y-2.5">
          <div className="relative rounded-lg overflow-hidden border border-slate-200 dark:border-slate-800 bg-slate-950">
            <img
              src={activePhoto.localPath}
              alt={bi(language, activePhoto.title)}
              className={`w-full object-contain bg-slate-950 ${docked ? 'max-h-72' : 'max-h-[420px]'}`}
            />

            {/* Annotated Numbered Pins */}
            {viewMode === 'annotated' &&
              activePhoto.hotspots.map((spot, idx) => {
                const isSelected = activeHotspot?.id === spot.id;
                return (
                  <button
                    key={spot.id}
                    type="button"
                    onClick={() => setActiveHotspotId(spot.id)}
                    style={{ left: `${spot.xPct}%`, top: `${spot.yPct}%` }}
                    aria-label={bi(language, spot.label)}
                    title={bi(language, spot.label)}
                    className={`absolute -translate-x-1/2 -translate-y-1/2 w-6 h-6 rounded-full text-[11px] font-bold font-mono flex items-center justify-center border-2 transition-transform ${
                      isSelected
                        ? 'bg-sky-500 text-white border-white scale-110 z-20 shadow-md'
                        : 'bg-slate-950/90 text-sky-300 border-sky-400 hover:scale-105 z-10'
                    }`}
                  >
                    {idx + 1}
                  </button>
                );
              })}
          </div>

          <div>
            <h3 className="text-sm font-bold text-slate-900 dark:text-slate-100">
              {bi(language, activePhoto.title)}
            </h3>
            <p className="text-xs text-slate-600 dark:text-slate-300 mt-1 leading-relaxed">
              {bi(language, activePhoto.description)}
            </p>
          </div>
        </div>

        {/* Annotated Callout Inspector */}
        {viewMode === 'annotated' && activePhoto.hotspots.length > 0 && (
          <div className="rounded-lg border border-sky-200 dark:border-sky-900/60 bg-sky-50/70 dark:bg-sky-950/30 p-3 space-y-2">
            <div className="text-[11px] font-semibold uppercase tracking-wider text-sky-700 dark:text-sky-400">
              {language === 'ar' ? 'نقاط التعرف الهندسية على الصورة' : 'Annotated Physical Callouts'}
            </div>
            <div className="space-y-1.5">
              {activePhoto.hotspots.map((spot, idx) => {
                const isSelected = activeHotspot?.id === spot.id;
                return (
                  <button
                    key={spot.id}
                    type="button"
                    onClick={() => setActiveHotspotId(spot.id)}
                    className={`w-full text-start p-2 rounded-md border text-xs transition-colors ${
                      isSelected
                        ? 'bg-white dark:bg-slate-900 border-sky-500'
                        : 'bg-transparent border-transparent hover:bg-white/60 dark:hover:bg-slate-900/50'
                    }`}
                  >
                    <div className="flex items-center gap-2 font-semibold text-slate-900 dark:text-slate-100">
                      <span className="w-5 h-5 rounded-full bg-sky-600 text-white font-mono text-[10px] flex items-center justify-center shrink-0">
                        {idx + 1}
                      </span>
                      <span>{bi(language, spot.label)}</span>
                    </div>
                    <p className="text-[11px] text-slate-600 dark:text-slate-300 mt-1 ps-7">
                      {bi(language, spot.note)}
                    </p>
                  </button>
                );
              })}
            </div>
          </div>
        )}

        {/* Legal Provenance & License Attribution Box */}
        <div className="rounded-lg border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-950/60 p-3 text-[11px] text-slate-600 dark:text-slate-400 space-y-1">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <span>
              <strong className="text-slate-800 dark:text-slate-200">
                {language === 'ar' ? 'المصور / المصدر:' : 'Author:'}
              </strong>{' '}
              {activePhoto.author}
            </span>
            <a
              href={activePhoto.licenseUrl}
              target="_blank"
              rel="noreferrer"
              className="font-mono font-semibold text-emerald-700 dark:text-emerald-400 hover:underline"
            >
              {activePhoto.license}
            </a>
          </div>
          <div className="flex items-center justify-between gap-2 pt-0.5">
            <span className="font-mono text-[10px] text-slate-500 truncate">{activePhoto.localPath}</span>
            <a
              href={activePhoto.sourceUrl}
              target="_blank"
              rel="noreferrer"
              className="inline-flex items-center gap-1 text-sky-600 dark:text-sky-400 hover:underline shrink-0"
            >
              <span>Wikimedia Commons</span>
              <ExternalLink className="w-3 h-3" />
            </a>
          </div>
          <div className="pt-2 mt-2 border-t border-slate-200 dark:border-slate-800 flex flex-wrap items-center justify-between gap-2 text-[10px]">
            <span>
              <strong className="text-slate-800 dark:text-slate-200">
                {language === 'ar' ? 'النماذج ثلاثية الأبعاد والإضاءة:' : '3D Models & HDRI:'}
              </strong>{' '}
              vinish.dev (CC BY 4.0) · Poly Haven (CC0)
            </span>
            <a
              href="https://vinish.dev/free-3d-models/pc-parts"
              target="_blank"
              rel="noreferrer"
              className="inline-flex items-center gap-1 text-sky-600 dark:text-sky-400 hover:underline shrink-0"
            >
              <span>vinish.dev</span>
              <ExternalLink className="w-2.5 h-2.5" />
            </a>
          </div>
        </div>
      </div>
    </div>
  );
};
