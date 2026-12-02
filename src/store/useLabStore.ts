import { create } from 'zustand';
import { createDefaultProgress, updateSpacedRepetition, validateImportedProgress } from '../engine/quizEngine';
import {
  AppModuleId,
  CameraPreset,
  CameraProjection,
  DesktopCoolerType,
  GraphicsQuality,
  Language,
  LaptopProfile,
  LearningDepth,
  LearningProgress,
  LightingPreset,
  MotherboardFormFactor,
  QuizAttemptRecord,
  SceneControlState,
  ThemeMode,
  ViewingMode,
} from '../types/hardware';

const STORAGE_KEY = 'hardwarelab3d_progress_v1';
const PREFS_KEY = 'hardwarelab3d_prefs_v1';

interface StoredPrefs {
  language: Language;
  theme: ThemeMode;
  learningDepth: LearningDepth;
  graphicsQuality: GraphicsQuality;
  reducedMotion: boolean;
}

function loadProgress(): LearningProgress {
  if (typeof window === 'undefined') return createDefaultProgress();
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (!raw) return createDefaultProgress();
    const parsed = JSON.parse(raw);
    const validated = validateImportedProgress(parsed);
    return validated.valid && validated.data ? validated.data : createDefaultProgress();
  } catch {
    return createDefaultProgress();
  }
}

function saveProgress(progress: LearningProgress) {
  if (typeof window === 'undefined') return;
  try {
    window.localStorage.setItem(STORAGE_KEY, JSON.stringify(progress));
  } catch {
    // Ignore storage quota errors
  }
}

function normalizeQuality(val: unknown): GraphicsQuality {
  if (val === 'ultra' || val === 'high' || val === 'medium' || val === 'low') return val;
  if (val === 'balanced') return 'medium';
  return 'high';
}

function loadPrefs(): StoredPrefs {
  const defaults: StoredPrefs = {
    language: 'ar',
    theme: 'dark',
    learningDepth: 'beginner',
    graphicsQuality: 'high',
    reducedMotion: false,
  };
  if (typeof window === 'undefined') return defaults;
  try {
    const raw = window.localStorage.getItem(PREFS_KEY);
    if (!raw) return defaults;
    const parsed = JSON.parse(raw) as Partial<StoredPrefs>;
    return {
      language: parsed.language === 'en' ? 'en' : 'ar',
      theme: parsed.theme === 'light' ? 'light' : 'dark',
      learningDepth:
        parsed.learningDepth === 'intermediate' || parsed.learningDepth === 'advanced'
          ? parsed.learningDepth
          : 'beginner',
      graphicsQuality: normalizeQuality(parsed.graphicsQuality),
      reducedMotion: Boolean(parsed.reducedMotion),
    };
  } catch {
    return defaults;
  }
}

function savePrefs(prefs: StoredPrefs) {
  if (typeof window === 'undefined') return;
  try {
    window.localStorage.setItem(PREFS_KEY, JSON.stringify(prefs));
  } catch {
    // Ignore storage quota errors
  }
}

const DEFAULT_SCENE: SceneControlState = {
  viewingMode: 'study',
  cameraProjection: 'perspective',
  exposure: 0.96,
  explodeFactor: 0,
  componentExplodeFactor: 0,
  xrayMode: false,
  showLabels: false,
  showCables: true,
  sidePanelRemoved: true,
  bottomCoverRemoved: false,
  laptopLidAngle: 112,
  laptopProfile: 'business',
  motherboardFormFactor: 'ATX',
  showDataFlow: false,
  showPowerFlow: false,
  showCoolingFlow: false,
  desktopCoolerType: 'air',
  lightingPreset: 'studio',
  isolatedComponentId: null,
  hiddenComponentIds: [],
  tracedComponentId: null,
  cameraPreset: 'iso',
  cameraTrigger: 0,
  workbenchMode: false,
  fansRunning: true,
};

interface LabStoreState {
  // Preferences
  language: Language;
  theme: ThemeMode;
  learningDepth: LearningDepth;
  graphicsQuality: GraphicsQuality;
  reducedMotion: boolean;

  // Navigation & Inspector
  activeModule: AppModuleId;
  sidebarOpen: boolean;
  selectedComponentId: string | null;
  infoPanelOpen: boolean;

  // 3D Scene Controls
  scene: SceneControlState;

  // Progress
  progress: LearningProgress;

  // Actions
  setLanguage: (lang: Language) => void;
  toggleLanguage: () => void;
  setTheme: (theme: ThemeMode) => void;
  toggleTheme: () => void;
  setLearningDepth: (depth: LearningDepth) => void;
  setGraphicsQuality: (q: GraphicsQuality) => void;
  setReducedMotion: (val: boolean) => void;
  setActiveModule: (mod: AppModuleId) => void;
  setSidebarOpen: (open: boolean) => void;
  selectComponent: (componentId: string | null, openPanel?: boolean) => void;
  setInfoPanelOpen: (open: boolean) => void;

  // Scene mutations
  updateScene: (patch: Partial<SceneControlState>) => void;
  setViewingMode: (mode: ViewingMode) => void;
  setCameraProjection: (proj: CameraProjection) => void;
  setCameraPreset: (preset: CameraPreset) => void;
  toggleHideComponent: (componentId: string) => void;
  showAllComponents: () => void;
  setLaptopProfile: (profile: LaptopProfile) => void;
  setMotherboardFormFactor: (ff: MotherboardFormFactor) => void;
  setDesktopCoolerType: (cooler: DesktopCoolerType) => void;
  setLightingPreset: (preset: LightingPreset) => void;
  resetScene: () => void;

  // Progress mutations
  markComponentViewed: (id: string) => void;
  toggleMasteredComponent: (id: string) => void;
  toggleBookmarkComponent: (id: string) => void;
  setBuilderProgress: (stepIds: string[], completed: boolean) => void;
  markLaptopRepairCompleted: () => void;
  markTroubleshootingSolved: (scenarioId: string) => void;
  markMaintenanceLessonCompleted: (lessonId: string) => void;
  recordQuizAttempt: (
    attempt: QuizAttemptRecord,
    questionResults: Array<{ questionId: string; topic: string; correct: boolean }>
  ) => void;
  importProgressJson: (jsonText: string) => { ok: boolean; error?: string };
  exportProgressJson: () => string;
  resetProgress: () => void;
}

const initialPrefs = loadPrefs();

export const useLabStore = create<LabStoreState>((set, get) => ({
  ...initialPrefs,
  activeModule: 'desktop',
  sidebarOpen: true,
  selectedComponentId: 'cpu',
  infoPanelOpen: false,
  scene: { ...DEFAULT_SCENE },
  progress: loadProgress(),

  setLanguage: (language) => {
    set({ language });
    const s = get();
    savePrefs({
      language,
      theme: s.theme,
      learningDepth: s.learningDepth,
      graphicsQuality: s.graphicsQuality,
      reducedMotion: s.reducedMotion,
    });
  },
  toggleLanguage: () => {
    const next = get().language === 'ar' ? 'en' : 'ar';
    get().setLanguage(next);
  },
  setTheme: (theme) => {
    set({ theme });
    const s = get();
    savePrefs({
      language: s.language,
      theme,
      learningDepth: s.learningDepth,
      graphicsQuality: s.graphicsQuality,
      reducedMotion: s.reducedMotion,
    });
  },
  toggleTheme: () => {
    const next = get().theme === 'dark' ? 'light' : 'dark';
    get().setTheme(next);
  },
  setLearningDepth: (learningDepth) => {
    set({ learningDepth });
    const s = get();
    savePrefs({
      language: s.language,
      theme: s.theme,
      learningDepth,
      graphicsQuality: s.graphicsQuality,
      reducedMotion: s.reducedMotion,
    });
  },
  setGraphicsQuality: (graphicsQuality) => {
    set({ graphicsQuality });
    const s = get();
    savePrefs({
      language: s.language,
      theme: s.theme,
      learningDepth: s.learningDepth,
      graphicsQuality,
      reducedMotion: s.reducedMotion,
    });
  },
  setReducedMotion: (reducedMotion) => {
    set({ reducedMotion });
    const s = get();
    savePrefs({
      language: s.language,
      theme: s.theme,
      learningDepth: s.learningDepth,
      graphicsQuality: s.graphicsQuality,
      reducedMotion,
    });
  },
  setActiveModule: (activeModule) => {
    set((state) => ({
      activeModule,
      scene: {
        ...state.scene,
        isolatedComponentId: null,
        tracedComponentId: null,
        explodeFactor: 0,
        componentExplodeFactor: 0,
        viewingMode: state.scene.viewingMode === 'exploded' ? 'study' : state.scene.viewingMode,
        cameraPreset: 'iso',
        cameraTrigger: state.scene.cameraTrigger + 1,
      },
    }));
  },
  setSidebarOpen: (sidebarOpen) => set({ sidebarOpen }),
  selectComponent: (componentId, openPanel = true) => {
    set({ selectedComponentId: componentId, infoPanelOpen: componentId ? openPanel : false });
    if (componentId) {
      get().markComponentViewed(componentId);
    }
  },
  setInfoPanelOpen: (infoPanelOpen) => set({ infoPanelOpen }),

  updateScene: (patch) => set((state) => ({ scene: { ...state.scene, ...patch } })),
  setViewingMode: (viewingMode) =>
    set((state) => {
      const next = { ...state.scene, viewingMode };
      if (viewingMode === 'realistic') {
        next.showLabels = false;
        next.xrayMode = false;
        next.explodeFactor = 0;
        next.componentExplodeFactor = 0;
      } else if (viewingMode === 'study') {
        next.showLabels = true;
        next.xrayMode = false;
        next.explodeFactor = 0;
      } else if (viewingMode === 'exploded') {
        next.xrayMode = false;
        if (state.scene.isolatedComponentId) {
          next.componentExplodeFactor = 0.85;
        } else {
          next.explodeFactor = 0.72;
        }
      } else if (viewingMode === 'xray') {
        next.xrayMode = true;
        next.explodeFactor = 0;
      } else if (viewingMode === 'macro') {
        next.xrayMode = false;
        next.cameraPreset = 'macro';
        next.cameraTrigger = state.scene.cameraTrigger + 1;
      }
      return { scene: next };
    }),
  setCameraProjection: (cameraProjection) =>
    set((state) => ({ scene: { ...state.scene, cameraProjection } })),
  setCameraPreset: (cameraPreset) =>
    set((state) => ({
      scene: { ...state.scene, cameraPreset, cameraTrigger: state.scene.cameraTrigger + 1 },
    })),
  toggleHideComponent: (componentId) =>
    set((state) => {
      const exists = state.scene.hiddenComponentIds.includes(componentId);
      const hiddenComponentIds = exists
        ? state.scene.hiddenComponentIds.filter((id) => id !== componentId)
        : [...state.scene.hiddenComponentIds, componentId];
      return { scene: { ...state.scene, hiddenComponentIds } };
    }),
  showAllComponents: () =>
    set((state) => ({ scene: { ...state.scene, hiddenComponentIds: [] } })),
  setLaptopProfile: (laptopProfile) =>
    set((state) => ({ scene: { ...state.scene, laptopProfile } })),
  setMotherboardFormFactor: (motherboardFormFactor) =>
    set((state) => ({ scene: { ...state.scene, motherboardFormFactor } })),
  setDesktopCoolerType: (desktopCoolerType) =>
    set((state) => ({ scene: { ...state.scene, desktopCoolerType } })),
  setLightingPreset: (lightingPreset) =>
    set((state) => ({ scene: { ...state.scene, lightingPreset } })),
  resetScene: () =>
    set((state) => ({
      scene: { ...DEFAULT_SCENE, cameraTrigger: state.scene.cameraTrigger + 1 },
    })),

  markComponentViewed: (id) => {
    const { progress } = get();
    if (progress.viewedComponents.includes(id)) return;
    const next: LearningProgress = {
      ...progress,
      viewedComponents: [...progress.viewedComponents, id],
    };
    saveProgress(next);
    set({ progress: next });
  },
  toggleMasteredComponent: (id) => {
    const { progress } = get();
    const exists = progress.masteredComponents.includes(id);
    const next: LearningProgress = {
      ...progress,
      masteredComponents: exists
        ? progress.masteredComponents.filter((x) => x !== id)
        : [...progress.masteredComponents, id],
    };
    saveProgress(next);
    set({ progress: next });
  },
  toggleBookmarkComponent: (id) => {
    const { progress } = get();
    const exists = progress.bookmarkedComponents.includes(id);
    const next: LearningProgress = {
      ...progress,
      bookmarkedComponents: exists
        ? progress.bookmarkedComponents.filter((x) => x !== id)
        : [...progress.bookmarkedComponents, id],
    };
    saveProgress(next);
    set({ progress: next });
  },
  setBuilderProgress: (stepIds, completed) => {
    const { progress } = get();
    const next: LearningProgress = {
      ...progress,
      completedBuilderSteps: stepIds,
      pcBuildCompleted: progress.pcBuildCompleted || completed,
    };
    saveProgress(next);
    set({ progress: next });
  },
  markLaptopRepairCompleted: () => {
    const { progress } = get();
    if (progress.laptopRepairCompleted) return;
    const next: LearningProgress = { ...progress, laptopRepairCompleted: true };
    saveProgress(next);
    set({ progress: next });
  },
  markTroubleshootingSolved: (scenarioId) => {
    const { progress } = get();
    if (progress.solvedTroubleshootingIds.includes(scenarioId)) return;
    const next: LearningProgress = {
      ...progress,
      solvedTroubleshootingIds: [...progress.solvedTroubleshootingIds, scenarioId],
    };
    saveProgress(next);
    set({ progress: next });
  },
  markMaintenanceLessonCompleted: (lessonId) => {
    const { progress } = get();
    if (progress.completedMaintenanceLessons.includes(lessonId)) return;
    const next: LearningProgress = {
      ...progress,
      completedMaintenanceLessons: [...progress.completedMaintenanceLessons, lessonId],
    };
    saveProgress(next);
    set({ progress: next });
  },
  recordQuizAttempt: (attempt, questionResults) => {
    const { progress } = get();
    let sr = { ...progress.spacedRepetition };
    const topicAccuracy = { ...progress.topicAccuracy };

    for (const res of questionResults) {
      sr = updateSpacedRepetition(sr, res.questionId, res.correct, attempt.date);
      const prev = topicAccuracy[res.topic] ?? { correct: 0, total: 0 };
      topicAccuracy[res.topic] = {
        correct: prev.correct + (res.correct ? 1 : 0),
        total: prev.total + 1,
      };
    }

    const next: LearningProgress = {
      ...progress,
      quizHistory: [attempt, ...progress.quizHistory].slice(0, 50),
      spacedRepetition: sr,
      topicAccuracy,
    };
    saveProgress(next);
    set({ progress: next });
  },
  importProgressJson: (jsonText) => {
    try {
      const parsed = JSON.parse(jsonText);
      const res = validateImportedProgress(parsed);
      if (!res.valid || !res.data) {
        return { ok: false, error: res.error ?? 'Invalid progress file.' };
      }
      saveProgress(res.data);
      set({ progress: res.data });
      return { ok: true };
    } catch {
      return { ok: false, error: 'Malformed JSON file.' };
    }
  },
  exportProgressJson: () => JSON.stringify(get().progress, null, 2),
  resetProgress: () => {
    const fresh = createDefaultProgress();
    saveProgress(fresh);
    set({ progress: fresh });
  },
}));
