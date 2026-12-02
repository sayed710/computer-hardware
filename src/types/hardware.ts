export type Language = 'ar' | 'en';
export type ThemeMode = 'dark' | 'light';
export type LearningDepth = 'beginner' | 'intermediate' | 'advanced';
export type GraphicsQuality = 'ultra' | 'high' | 'medium' | 'low';
export type ViewingMode = 'realistic' | 'study' | 'exploded' | 'xray' | 'macro';
export type CameraProjection = 'perspective' | 'orthographic';
export type CpuPackageVariant = 'lga' | 'pga' | 'bga';
export type RamModuleVariant = 'heatspreader' | 'bare-pcb';
export type AssetQualityClassification =
  | 'verified-manufacturer-reference'
  | 'high-fidelity-reference-based'
  | 'high-quality-external'
  | 'educational-approximation'
  | 'temporary-fallback';
export type DeviceAssemblyClassification =
  | 'verified-manufacturer-device'
  | 'mixed-oem-reference-assembly'
  | 'external-pbr-assembly'
  | 'mixed-educational-assembly'
  | 'educational-approximation'
  | 'temporary-fallback';
export type ComponentSafetyClass =
  | 'user-serviceable'
  | 'technician-caution'
  | 'factory-sealed-cutaway';

export type AppModuleId =
  | 'desktop'
  | 'laptop'
  | 'motherboard'
  | 'library'
  | 'pc-builder'
  | 'laptop-repair'
  | 'compatibility'
  | 'troubleshooting'
  | 'maintenance'
  | 'quizzes'
  | 'comparison'
  | 'dashboard';

export interface BilingualText {
  ar: string;
  en: string;
}

export type HardwareCategory =
  | 'core'
  | 'memory'
  | 'storage'
  | 'graphics'
  | 'power'
  | 'cooling'
  | 'chassis'
  | 'expansion'
  | 'connectors'
  | 'laptop-specific'
  | 'motherboard-sub';

export type DeviceScope = 'desktop' | 'laptop' | 'motherboard' | 'both';

export interface ComponentReference {
  title: string;
  source: string;
  note: BilingualText;
}

export interface InterviewQuestion {
  question: BilingualText;
  answer: BilingualText;
}

export interface HardwareComponentDoc {
  id: string;
  meshId: string;
  nameEn: string;
  nameAr: string;
  abbreviation: string;
  category: HardwareCategory;
  deviceScope: DeviceScope;
  difficulty: LearningDepth;
  physicalLocation: BilingualText;
  whatItIs: BilingualText;
  whatItDoes: BilingualText;
  howItWorks: BilingualText;
  whyImportant: BilingualText;
  depthContent: {
    beginner: BilingualText;
    intermediate: BilingualText;
    advanced: BilingualText;
  };
  specs: Array<{ label: BilingualText; value: string }>;
  typesAndGenerations: BilingualText[];
  relevantConnectors: string[];
  compatibilityRequirements: BilingualText[];
  installationSteps: BilingualText[];
  upgradeability: BilingualText;
  failureSymptoms: BilingualText[];
  troubleshootingSteps: BilingualText[];
  maintenanceTips: BilingualText[];
  misconceptions: Array<{ myth: BilingualText; reality: BilingualText }>;
  realWorldExamples: string[];
  interviewQuestions: InterviewQuestion[];
  references: ComponentReference[];
  relatedComponentIds: string[];
  cableTraceTargets?: string[];
}

export interface GlossaryEntry {
  term: string;
  ar: string;
  definition: BilingualText;
  category: string;
}

export type CameraPreset =
  | 'iso'
  | 'macro'
  | 'internal'
  | 'connectors'
  | 'pcb'
  | 'front'
  | 'back'
  | 'top'
  | 'bottom'
  | 'left'
  | 'right';
export type LightingPreset = 'studio' | 'bright' | 'contrast';
export type LaptopProfile = 'business' | 'gaming' | 'ultrabook';
export type MotherboardFormFactor = 'ATX' | 'Micro-ATX' | 'Mini-ITX';
export type DesktopCoolerType = 'air' | 'liquid';

export interface SceneControlState {
  viewingMode: ViewingMode;
  cameraProjection: CameraProjection;
  exposure: number; // 0.7..1.6
  explodeFactor: number; // 0..1
  componentExplodeFactor: number; // 0..1 for isolated component layer teardown
  xrayMode: boolean;
  showLabels: boolean;
  showCables: boolean;
  sidePanelRemoved: boolean;
  bottomCoverRemoved: boolean;
  laptopLidAngle: number; // degrees 0..130
  laptopProfile: LaptopProfile;
  motherboardFormFactor: MotherboardFormFactor;
  showDataFlow: boolean;
  showPowerFlow: boolean;
  showCoolingFlow: boolean;
  desktopCoolerType: DesktopCoolerType;
  lightingPreset: LightingPreset;
  isolatedComponentId: string | null;
  hiddenComponentIds: string[];
  tracedComponentId: string | null;
  cameraPreset: CameraPreset;
  cameraTrigger: number;
  workbenchMode?: boolean;
  fansRunning?: boolean;
}

// Compatibility Lab Types
export type CompatStatus = 'compatible' | 'incompatible' | 'warning' | 'unknown';

export interface CompatCheckResult {
  ruleId: string;
  category: BilingualText;
  status: CompatStatus;
  summary: BilingualText;
  explanation: BilingualText;
}

export interface DesktopBuildSelection {
  cpuId: string;
  motherboardId: string;
  ramId: string;
  gpuId: string;
  storageId: string;
  psuId: string;
  coolerId: string;
  caseId: string;
}

export interface LaptopUpgradeSelection {
  laptopModelId: string;
  ramUpgradeId: string;
  storageUpgradeId: string;
}

// PC Builder Types
export interface PcBuildStep {
  id: string;
  order: number;
  componentId: string;
  title: BilingualText;
  instruction: BilingualText;
  targetZone: string;
  prerequisites: string[];
  wrongOrderHint: BilingualText;
  safetyNote: BilingualText;
}

export interface PostDiagnosticState {
  passed: boolean;
  bootStage: 'off' | 'post-fail' | 'bios' | 'os-ready';
  errorCode: string;
  ledStatus: { cpu: 'ok' | 'err' | 'off'; dram: 'ok' | 'err' | 'off'; vga: 'ok' | 'err' | 'off'; boot: 'ok' | 'err' | 'off' };
  message: BilingualText;
}

// Laptop Disassembly Types
export interface LaptopRepairStep {
  id: string;
  order: number;
  phase: 'prep' | 'disassembly' | 'service' | 'reassembly' | 'verify';
  title: BilingualText;
  instruction: BilingualText;
  warning: BilingualText;
  prerequisites: string[];
  criticalHazard?: boolean;
  componentId?: string;
}

// Troubleshooting Lab Types
export type DiagnosticToolId = 'post_leds' | 'bios' | 'hw_monitor' | 'smart' | 'memtest' | 'windows_diag' | 'visual_inspect';

export interface TroubleshootingAction {
  id: string;
  label: BilingualText;
  isCorrect: boolean;
  isSafe: boolean;
  feedback: BilingualText;
}

export interface TroubleshootingVerificationOption {
  id: string;
  label: BilingualText;
  isCorrect: boolean;
  feedback: BilingualText;
}

export interface TroubleshootingScenario {
  id: string;
  device: 'desktop' | 'laptop';
  difficulty: LearningDepth;
  title: BilingualText;
  ticket: BilingualText;
  symptoms: BilingualText[];
  possibleCauses: BilingualText[];
  relevantTools?: DiagnosticToolId[];
  diagnostics: Partial<Record<DiagnosticToolId, BilingualText>>;
  actions: TroubleshootingAction[];
  verificationOptions: TroubleshootingVerificationOption[];
  rootCause: BilingualText;
  verificationResult: BilingualText;
  relatedComponentId: string;
}

// Quiz & Learning Types
export type QuizQuestionType = 'mcq' | 'true-false' | 'connector' | 'compatibility' | 'interview' | 'scene-id';

export interface QuizQuestion {
  id: string;
  type: QuizQuestionType;
  difficulty: LearningDepth;
  topic: string;
  relatedComponentId?: string;
  prompt: BilingualText;
  options: BilingualText[];
  correctIndex: number;
  explanation: BilingualText;
}

export interface FlashcardItem {
  id: string;
  front: BilingualText;
  back: BilingualText;
  termEn: string;
  category: string;
}

export interface SpacedRepetitionItem {
  questionId: string;
  box: number; // 1..4
  wrongCount: number;
  lastReviewedAt: number;
}

export interface QuizAttemptRecord {
  id: string;
  date: number;
  mode: string;
  score: number;
  total: number;
  percentage: number;
}

export interface LearningProgress {
  version: number;
  viewedComponents: string[];
  masteredComponents: string[];
  bookmarkedComponents: string[];
  completedModules: AppModuleId[];
  completedBuilderSteps: string[];
  pcBuildCompleted: boolean;
  laptopRepairCompleted: boolean;
  solvedTroubleshootingIds: string[];
  completedMaintenanceLessons: string[];
  quizHistory: QuizAttemptRecord[];
  spacedRepetition: Record<string, SpacedRepetitionItem>;
  topicAccuracy: Record<string, { correct: number; total: number }>;
}
