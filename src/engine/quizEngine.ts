import { LearningProgress, QuizQuestion, SpacedRepetitionItem } from '../types/hardware';

export interface QuizScoreResult {
  correctCount: number;
  total: number;
  percentage: number;
  wrongQuestionIds: string[];
  topicStats: Record<string, { correct: number; total: number }>;
}

export function gradeQuizAttempt(
  questions: QuizQuestion[],
  answers: Record<string, number>
): QuizScoreResult {
  let correctCount = 0;
  const wrongQuestionIds: string[] = [];
  const topicStats: Record<string, { correct: number; total: number }> = {};

  for (const q of questions) {
    if (!topicStats[q.topic]) {
      topicStats[q.topic] = { correct: 0, total: 0 };
    }
    topicStats[q.topic].total += 1;
    const chosen = answers[q.id];
    if (chosen === q.correctIndex) {
      correctCount += 1;
      topicStats[q.topic].correct += 1;
    } else {
      wrongQuestionIds.push(q.id);
    }
  }

  const total = questions.length;
  const percentage = total > 0 ? Math.round((correctCount / total) * 100) : 0;

  return { correctCount, total, percentage, wrongQuestionIds, topicStats };
}

export function updateSpacedRepetition(
  current: Record<string, SpacedRepetitionItem>,
  questionId: string,
  wasCorrect: boolean,
  now = Date.now()
): Record<string, SpacedRepetitionItem> {
  const next = { ...current };
  const existing = next[questionId];

  if (!wasCorrect) {
    next[questionId] = {
      questionId,
      box: 1,
      wrongCount: (existing?.wrongCount ?? 0) + 1,
      lastReviewedAt: now,
    };
  } else if (existing) {
    const newBox = Math.min(4, existing.box + 1);
    if (newBox >= 4) {
      delete next[questionId];
    } else {
      next[questionId] = {
        ...existing,
        box: newBox,
        lastReviewedAt: now,
      };
    }
  }

  return next;
}

export function createDefaultProgress(): LearningProgress {
  return {
    version: 1,
    viewedComponents: [],
    masteredComponents: [],
    bookmarkedComponents: [],
    completedModules: [],
    completedBuilderSteps: [],
    pcBuildCompleted: false,
    laptopRepairCompleted: false,
    solvedTroubleshootingIds: [],
    completedMaintenanceLessons: [],
    quizHistory: [],
    spacedRepetition: {},
    topicAccuracy: {},
  };
}

export function validateImportedProgress(raw: unknown): { valid: boolean; data?: LearningProgress; error?: string } {
  if (!raw || typeof raw !== 'object' || Array.isArray(raw)) {
    return { valid: false, error: 'Invalid JSON structure: expected an object.' };
  }

  const obj = raw as Record<string, unknown>;
  if (obj.version !== 1) {
    return { valid: false, error: 'Unsupported or missing progress schema version.' };
  }

  const isStringArray = (val: unknown): val is string[] =>
    Array.isArray(val) && val.every((x) => typeof x === 'string' && x.length <= 80);

  if (
    !isStringArray(obj.viewedComponents) ||
    !isStringArray(obj.masteredComponents) ||
    !isStringArray(obj.bookmarkedComponents) ||
    !isStringArray(obj.solvedTroubleshootingIds) ||
    !isStringArray(obj.completedMaintenanceLessons) ||
    !Array.isArray(obj.quizHistory)
  ) {
    return { valid: false, error: 'Progress file failed schema validation (invalid array fields).' };
  }

  const safeHistory = obj.quizHistory
    .filter(
      (item): item is { id: string; date: number; mode: string; score: number; total: number; percentage: number } =>
        Boolean(item) &&
        typeof item === 'object' &&
        typeof (item as Record<string, unknown>).id === 'string' &&
        typeof (item as Record<string, unknown>).date === 'number' &&
        typeof (item as Record<string, unknown>).score === 'number' &&
        typeof (item as Record<string, unknown>).total === 'number' &&
        typeof (item as Record<string, unknown>).percentage === 'number'
    )
    .slice(0, 100);

  const defaults = createDefaultProgress();
  const sanitized: LearningProgress = {
    ...defaults,
    version: 1,
    viewedComponents: obj.viewedComponents.slice(0, 100),
    masteredComponents: obj.masteredComponents.slice(0, 100),
    bookmarkedComponents: obj.bookmarkedComponents.slice(0, 100),
    completedModules: isStringArray(obj.completedModules)
      ? (obj.completedModules.slice(0, 20) as LearningProgress['completedModules'])
      : [],
    completedBuilderSteps: isStringArray(obj.completedBuilderSteps) ? obj.completedBuilderSteps.slice(0, 30) : [],
    pcBuildCompleted: Boolean(obj.pcBuildCompleted),
    laptopRepairCompleted: Boolean(obj.laptopRepairCompleted),
    solvedTroubleshootingIds: obj.solvedTroubleshootingIds.slice(0, 50),
    completedMaintenanceLessons: obj.completedMaintenanceLessons.slice(0, 50),
    quizHistory: safeHistory,
    spacedRepetition:
      obj.spacedRepetition && typeof obj.spacedRepetition === 'object' && !Array.isArray(obj.spacedRepetition)
        ? (obj.spacedRepetition as LearningProgress['spacedRepetition'])
        : {},
    topicAccuracy:
      obj.topicAccuracy && typeof obj.topicAccuracy === 'object' && !Array.isArray(obj.topicAccuracy)
        ? (obj.topicAccuracy as LearningProgress['topicAccuracy'])
        : {},
  };

  return { valid: true, data: sanitized };
}
