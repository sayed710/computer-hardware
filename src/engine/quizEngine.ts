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

const ALLOWED_MODULE_IDS = new Set([
  'desktop',
  'laptop',
  'motherboard',
  'library',
  'pc-builder',
  'laptop-repair',
  'compatibility',
  'troubleshooting',
  'maintenance',
  'quizzes',
  'comparison',
  'dashboard',
]);

const FORBIDDEN_KEYS = new Set(['__proto__', 'constructor', 'prototype']);

export function validateImportedProgress(raw: unknown): { valid: boolean; data?: LearningProgress; error?: string } {
  if (!raw || typeof raw !== 'object' || Array.isArray(raw)) {
    return { valid: false, error: 'Invalid JSON structure: expected an object.' };
  }

  const obj = raw as Record<string, unknown>;
  if (obj.version !== 1) {
    return { valid: false, error: 'Unsupported or missing progress schema version.' };
  }

  const isStringArray = (val: unknown): val is string[] =>
    Array.isArray(val) && val.every((x) => typeof x === 'string' && x.length > 0 && x.length <= 80);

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

  if (
    (obj.pcBuildCompleted !== undefined && typeof obj.pcBuildCompleted !== 'boolean') ||
    (obj.laptopRepairCompleted !== undefined && typeof obj.laptopRepairCompleted !== 'boolean')
  ) {
    return { valid: false, error: 'Progress file failed schema validation (invalid boolean flags).' };
  }

  if (obj.completedModules !== undefined) {
    if (!isStringArray(obj.completedModules) || !obj.completedModules.every((m) => ALLOWED_MODULE_IDS.has(m))) {
      return { valid: false, error: 'Progress file contains invalid completedModules entries.' };
    }
  }

  if (obj.completedBuilderSteps !== undefined && !isStringArray(obj.completedBuilderSteps)) {
    return { valid: false, error: 'Progress file contains invalid completedBuilderSteps entries.' };
  }

  const safeHistory: LearningProgress['quizHistory'] = [];
  for (const item of obj.quizHistory.slice(0, 100)) {
    if (!item || typeof item !== 'object' || Array.isArray(item)) {
      return { valid: false, error: 'Progress file contains malformed quizHistory entry.' };
    }
    const rec = item as Record<string, unknown>;
    if (
      typeof rec.id !== 'string' ||
      rec.id.length === 0 ||
      rec.id.length > 80 ||
      typeof rec.mode !== 'string' ||
      rec.mode.length === 0 ||
      rec.mode.length > 60 ||
      typeof rec.date !== 'number' ||
      !Number.isFinite(rec.date) ||
      rec.date < 0 ||
      typeof rec.score !== 'number' ||
      !Number.isInteger(rec.score) ||
      rec.score < 0 ||
      typeof rec.total !== 'number' ||
      !Number.isInteger(rec.total) ||
      rec.total <= 0 ||
      rec.score > rec.total ||
      typeof rec.percentage !== 'number' ||
      !Number.isFinite(rec.percentage) ||
      rec.percentage < 0 ||
      rec.percentage > 100
    ) {
      return { valid: false, error: 'Progress file contains invalid quizHistory values.' };
    }
    safeHistory.push({
      id: rec.id,
      date: rec.date,
      mode: rec.mode,
      score: rec.score,
      total: rec.total,
      percentage: rec.percentage,
    });
  }

  const safeSpacedRepetition: LearningProgress['spacedRepetition'] = {};
  if (obj.spacedRepetition !== undefined) {
    if (!obj.spacedRepetition || typeof obj.spacedRepetition !== 'object' || Array.isArray(obj.spacedRepetition)) {
      return { valid: false, error: 'Progress file contains invalid spacedRepetition map.' };
    }
    for (const [key, val] of Object.entries(obj.spacedRepetition as Record<string, unknown>)) {
      if (FORBIDDEN_KEYS.has(key) || key.length === 0 || key.length > 80) {
        return { valid: false, error: 'Progress file contains unsafe spacedRepetition key.' };
      }
      if (!val || typeof val !== 'object' || Array.isArray(val)) {
        return { valid: false, error: 'Progress file contains malformed spacedRepetition item.' };
      }
      const item = val as Record<string, unknown>;
      if (
        typeof item.questionId !== 'string' ||
        item.questionId.length === 0 ||
        item.questionId.length > 80 ||
        typeof item.box !== 'number' ||
        !Number.isInteger(item.box) ||
        item.box < 1 ||
        item.box > 4 ||
        typeof item.wrongCount !== 'number' ||
        !Number.isInteger(item.wrongCount) ||
        item.wrongCount < 0 ||
        typeof item.lastReviewedAt !== 'number' ||
        !Number.isFinite(item.lastReviewedAt) ||
        item.lastReviewedAt < 0
      ) {
        return { valid: false, error: 'Progress file contains invalid spacedRepetition values.' };
      }
      safeSpacedRepetition[key] = {
        questionId: item.questionId,
        box: item.box,
        wrongCount: item.wrongCount,
        lastReviewedAt: item.lastReviewedAt,
      };
    }
  }

  const safeTopicAccuracy: LearningProgress['topicAccuracy'] = {};
  if (obj.topicAccuracy !== undefined) {
    if (!obj.topicAccuracy || typeof obj.topicAccuracy !== 'object' || Array.isArray(obj.topicAccuracy)) {
      return { valid: false, error: 'Progress file contains invalid topicAccuracy map.' };
    }
    for (const [key, val] of Object.entries(obj.topicAccuracy as Record<string, unknown>)) {
      if (FORBIDDEN_KEYS.has(key) || key.length === 0 || key.length > 80) {
        return { valid: false, error: 'Progress file contains unsafe topicAccuracy key.' };
      }
      if (!val || typeof val !== 'object' || Array.isArray(val)) {
        return { valid: false, error: 'Progress file contains malformed topicAccuracy item.' };
      }
      const item = val as Record<string, unknown>;
      if (
        typeof item.correct !== 'number' ||
        !Number.isInteger(item.correct) ||
        item.correct < 0 ||
        typeof item.total !== 'number' ||
        !Number.isInteger(item.total) ||
        item.total < 0 ||
        item.correct > item.total
      ) {
        return { valid: false, error: 'Progress file contains invalid topicAccuracy counters.' };
      }
      safeTopicAccuracy[key] = {
        correct: item.correct,
        total: item.total,
      };
    }
  }

  const dedup = (arr: string[], limit: number) => Array.from(new Set(arr)).slice(0, limit);

  const defaults = createDefaultProgress();
  const sanitized: LearningProgress = {
    ...defaults,
    version: 1,
    viewedComponents: dedup(obj.viewedComponents, 100),
    masteredComponents: dedup(obj.masteredComponents, 100),
    bookmarkedComponents: dedup(obj.bookmarkedComponents, 100),
    completedModules: obj.completedModules
      ? (dedup(obj.completedModules as string[], 20) as LearningProgress['completedModules'])
      : [],
    completedBuilderSteps: obj.completedBuilderSteps ? dedup(obj.completedBuilderSteps as string[], 30) : [],
    pcBuildCompleted: Boolean(obj.pcBuildCompleted),
    laptopRepairCompleted: Boolean(obj.laptopRepairCompleted),
    solvedTroubleshootingIds: dedup(obj.solvedTroubleshootingIds, 50),
    completedMaintenanceLessons: dedup(obj.completedMaintenanceLessons, 50),
    quizHistory: safeHistory,
    spacedRepetition: safeSpacedRepetition,
    topicAccuracy: safeTopicAccuracy,
  };

  return { valid: true, data: sanitized };
}
