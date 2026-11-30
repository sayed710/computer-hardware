import { DiagnosticToolId, TroubleshootingScenario } from '../types/hardware';

export interface TroubleshootingMethodologyBreakdown {
  relevantUsed: DiagnosticToolId[];
  relevantTotal: number;
  irrelevantUsed: DiagnosticToolId[];
  precisionPenalty: number;
  retryPenalty: number;
}

export interface TroubleshootingEvaluation {
  solved: boolean;
  safe: boolean;
  score: number; // 0..100
  methodologyGrade: 'systematic' | 'lucky-guess' | 'needs-review' | 'unsafe';
  feedback: { ar: string; en: string };
  breakdown?: TroubleshootingMethodologyBreakdown;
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
  const relevantList: DiagnosticToolId[] =
    scenario.relevantTools && scenario.relevantTools.length > 0
      ? scenario.relevantTools
      : (Object.keys(scenario.diagnostics) as DiagnosticToolId[]);
  const relevantSet = new Set<DiagnosticToolId>(relevantList);

  const uniqueTools = Array.from(new Set(inspectedTools)).filter((t) => Boolean(scenario.diagnostics[t]));
  const relevantUsed = uniqueTools.filter((t) => relevantSet.has(t));
  const irrelevantUsed = uniqueTools.filter((t) => !relevantSet.has(t));

  const wrongPrior = Math.max(0, Math.floor(priorFailedAttempts.incorrectCount ?? 0));
  const unsafePrior = Math.max(0, Math.floor(priorFailedAttempts.unsafeCount ?? 0));
  const retryPenalty = wrongPrior * 15 + unsafePrior * 30;
  const precisionPenalty = Math.min(25, irrelevantUsed.length * 10);

  const breakdown: TroubleshootingMethodologyBreakdown = {
    relevantUsed,
    relevantTotal: relevantList.length,
    irrelevantUsed,
    precisionPenalty,
    retryPenalty,
  };

  if (!action) {
    return {
      solved: false,
      safe: true,
      score: 0,
      methodologyGrade: 'needs-review',
      feedback: { ar: 'لم يتم اختيار إجراء تصحيحي.', en: 'No corrective action selected.' },
      breakdown,
    };
  }

  if (!action.isSafe) {
    return {
      solved: false,
      safe: false,
      score: 0,
      methodologyGrade: 'unsafe',
      feedback: action.feedback,
      breakdown,
    };
  }

  if (!action.isCorrect) {
    const partialCredit = Math.max(
      0,
      Math.min(35, relevantUsed.length * 15) - precisionPenalty - retryPenalty
    );
    return {
      solved: false,
      safe: true,
      score: partialCredit,
      methodologyGrade: 'needs-review',
      feedback: action.feedback,
      breakdown,
    };
  }

  // Correct and safe action — require relevant diagnostic evidence rather than blind clicking
  if (relevantUsed.length === 0 && relevantList.length > 0) {
    const baseScore = Math.max(20, 65 - precisionPenalty - retryPenalty);
    return {
      solved: true,
      safe: true,
      score: baseScore,
      methodologyGrade: wrongPrior + unsafePrior > 0 || irrelevantUsed.length > 0 ? 'needs-review' : 'lucky-guess',
      feedback:
        irrelevantUsed.length > 0
          ? {
              ar: `${action.feedback.ar} (ملاحظة منهجية: الأدوات التي شغّلتها غير مرتبطة بالأعراض المرصودة ولم تجمع الدليل التشخيصي المناسب قبل التنفيذ).`,
              en: `${action.feedback.en} (Methodology note: The tools you ran were irrelevant to the reported symptoms—gather targeted diagnostic evidence before acting.)`,
            }
          : {
              ar: `${action.feedback.ar} (ملاحظة منهجية: قمت بالحل قبل فحص أدوات التشخيص — في الدعم الفني الحقيقي افحص الأدلة أولاً قبل استبدال أو تعديل أي قطعة).`,
              en: `${action.feedback.en} (Methodology note: You acted before running diagnostics—always gather evidence first in real IT support.)`,
            },
      breakdown,
    };
  }

  const relevantRatio = relevantList.length > 0 ? relevantUsed.length / relevantList.length : 1;
  const rawScore = Math.round(78 + relevantRatio * 22);
  const finalScore = Math.max(20, Math.min(100, rawScore - precisionPenalty - retryPenalty));
  const hadPriorMiss = wrongPrior > 0 || unsafePrior > 0;
  const spammedIrrelevant = irrelevantUsed.length >= 2;

  const methodologyGrade: TroubleshootingEvaluation['methodologyGrade'] =
    hadPriorMiss || spammedIrrelevant ? 'needs-review' : 'systematic';

  let feedback = action.feedback;
  if (hadPriorMiss) {
    feedback = {
      ar: `${action.feedback.ar} (تم خصم ${retryPenalty} نقطة بسبب محاولات خاطئة أو غير آمنة سابقة — احرص على التحقق المنهجي من الأدلة قبل التنفيذ).`,
      en: `${action.feedback.en} (${retryPenalty}-point penalty applied for prior incorrect/unsafe guesses — verify evidence systematically before acting.)`,
    };
  } else if (irrelevantUsed.length > 0) {
    feedback = {
      ar: `${action.feedback.ar} (ملاحظة كفاءة: تم خصم ${precisionPenalty} نقطة لتشغيل ${irrelevantUsed.length} أداة تشخيص غير مرتبطة بالأعراض — الفني المحترف يختار الأدوات الموجهة بدقة بدلاً من النقر على كل الأدوات).`,
      en: `${action.feedback.en} (Efficiency note: -${precisionPenalty} pts for running ${irrelevantUsed.length} irrelevant diagnostic tool(s) — target diagnostics to the symptoms instead of clicking every tool.)`,
    };
  }

  return {
    solved: true,
    safe: true,
    score: finalScore,
    methodologyGrade,
    feedback,
    breakdown,
  };
}
