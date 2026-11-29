import { DiagnosticToolId, TroubleshootingScenario } from '../types/hardware';

export interface TroubleshootingEvaluation {
  solved: boolean;
  safe: boolean;
  score: number; // 0..100
  methodologyGrade: 'systematic' | 'lucky-guess' | 'needs-review' | 'unsafe';
  feedback: { ar: string; en: string };
}

export function evaluateTroubleshootingAttempt(
  scenario: TroubleshootingScenario,
  inspectedTools: DiagnosticToolId[],
  selectedActionId: string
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
  const usedValidTools = inspectedTools.filter((t) => Boolean(scenario.diagnostics[t])).length;

  if (!action.isCorrect) {
    const partialCredit = Math.min(35, usedValidTools * 15);
    return {
      solved: false,
      safe: true,
      score: partialCredit,
      methodologyGrade: 'needs-review',
      feedback: action.feedback,
    };
  }

  // Correct and safe action — reward systematic diagnostics before acting!
  if (usedValidTools === 0 && availableToolsCount > 0) {
    return {
      solved: true,
      safe: true,
      score: 65,
      methodologyGrade: 'lucky-guess',
      feedback: {
        ar: `${action.feedback.ar} (ملاحظة منهجية: قمت بالحل قبل فحص أدوات التشخيص — في الدعم الفني الحقيقي افحص الأدلة أولاً قبل استبدال أو تعديل أي قطعة).`,
        en: `${action.feedback.en} (Methodology note: You acted before running diagnostics—always gather evidence first in real IT support.)`,
      },
    };
  }

  const diagRatio = availableToolsCount > 0 ? usedValidTools / availableToolsCount : 1;
  const score = Math.round(80 + diagRatio * 20);

  return {
    solved: true,
    safe: true,
    score: Math.min(100, score),
    methodologyGrade: 'systematic',
    feedback: action.feedback,
  };
}
