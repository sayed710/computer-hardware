import { DiagnosticToolId, TroubleshootingScenario } from '../types/hardware';

export interface TroubleshootingEvaluation {
  solved: boolean;
  safe: boolean;
  score: number; // 0..100
  methodologyGrade: 'systematic' | 'lucky-guess' | 'needs-review' | 'unsafe';
  feedback: { ar: string; en: string };
}

export interface TroubleshootingAttemptHistory {
  incorrectCount?: number;
  unsafeCount?: number;
}

export function evaluateTroubleshootingAttempt(
  scenario: TroubleshootingScenario,
  inspectedTools: DiagnosticToolId[],
  selectedActionId: string,
  priorFailedAttempts: TroubleshootingAttemptHistory = {}
): TroubleshootingEvaluation {
  const action = scenario.actions.find((a) => a.id === selectedActionId);
  if (!action) {
    return {
      solved: false,
      safe: true,
      score: 0,
      methodologyGrade: 'needs-review',
      feedback: { ar: 'لم يتم اختيار إجراء تصحيحي.', en: 'No corrective action selected.' },
    };
  }

  if (!action.isSafe) {
    return {
      solved: false,
      safe: false,
      score: 0,
      methodologyGrade: 'unsafe',
      feedback: action.feedback,
    };
  }

  const availableToolsCount = Object.keys(scenario.diagnostics).length;
  const uniqueTools = Array.from(new Set(inspectedTools));
  const usedValidTools = uniqueTools.filter((t) => Boolean(scenario.diagnostics[t])).length;

  const wrongPrior = Math.max(0, Math.floor(priorFailedAttempts.incorrectCount ?? 0));
  const unsafePrior = Math.max(0, Math.floor(priorFailedAttempts.unsafeCount ?? 0));
  const retryPenalty = wrongPrior * 15 + unsafePrior * 30;

  if (!action.isCorrect) {
    const partialCredit = Math.max(0, Math.min(35, usedValidTools * 15) - retryPenalty);
    return {
      solved: false,
      safe: true,
      score: partialCredit,
      methodologyGrade: 'needs-review',
      feedback: action.feedback,
    };
  }

  // Correct and safe action — reward systematic diagnostics before acting, and penalize brute-force retries
  if (usedValidTools === 0 && availableToolsCount > 0) {
    return {
      solved: true,
      safe: true,
      score: Math.max(20, 65 - retryPenalty),
      methodologyGrade: wrongPrior + unsafePrior > 0 ? 'needs-review' : 'lucky-guess',
      feedback: {
        ar: `${action.feedback.ar} (ملاحظة منهجية: قمت بالحل قبل فحص أدوات التشخيص — في الدعم الفني الحقيقي افحص الأدلة أولاً قبل استبدال أو تعديل أي قطعة).`,
        en: `${action.feedback.en} (Methodology note: You acted before running diagnostics—always gather evidence first in real IT support.)`,
      },
    };
  }

  const diagRatio = availableToolsCount > 0 ? usedValidTools / availableToolsCount : 1;
  const rawScore = Math.round(80 + diagRatio * 20);
  const finalScore = Math.max(20, Math.min(100, rawScore - retryPenalty));
  const hadPriorMiss = wrongPrior > 0 || unsafePrior > 0;

  return {
    solved: true,
    safe: true,
    score: finalScore,
    methodologyGrade: hadPriorMiss ? 'needs-review' : 'systematic',
    feedback: hadPriorMiss
      ? {
          ar: `${action.feedback.ar} (تم خصم ${retryPenalty} نقطة بسبب محاولات خاطئة أو غير آمنة سابقة — احرص على التحقق المنهجي من الأدلة قبل التنفيذ).`,
          en: `${action.feedback.en} (${retryPenalty}-point penalty applied for prior incorrect/unsafe guesses — verify evidence systematically before acting.)`,
        }
      : action.feedback,
  };
}
