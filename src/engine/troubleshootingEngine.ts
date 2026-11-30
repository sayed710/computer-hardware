import { DiagnosticToolId, TroubleshootingScenario } from '../types/hardware';

export interface TroubleshootingMethodologyBreakdown {
  relevantUsed: DiagnosticToolId[];
  relevantTotal: number;
  irrelevantUsed: DiagnosticToolId[];
  precisionPenalty: number;
  retryPenalty: number;
  verificationPenalty: number;
  verificationPassed: boolean;
}

export interface TroubleshootingEvaluation {
  solved: boolean;
  safe: boolean;
  actionCorrect: boolean;
  verified: boolean;
  awaitingVerification: boolean;
  score: number; // 0..100
  methodologyGrade: 'systematic' | 'lucky-guess' | 'needs-review' | 'unsafe';
  feedback: { ar: string; en: string };
  verificationFeedback?: { ar: string; en: string };
  breakdown?: TroubleshootingMethodologyBreakdown;
}

export interface TroubleshootingAttemptHistory {
  incorrectCount?: number;
  unsafeCount?: number;
  wrongVerificationCount?: number;
}

export function evaluateTroubleshootingAttempt(
  scenario: TroubleshootingScenario,
  inspectedTools: DiagnosticToolId[],
  selectedActionId: string,
  priorFailedAttempts: TroubleshootingAttemptHistory = {},
  selectedVerificationId?: string | null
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
  const wrongVerifPrior = Math.max(0, Math.floor(priorFailedAttempts.wrongVerificationCount ?? 0));
  const retryPenalty = wrongPrior * 15 + unsafePrior * 30;
  const precisionPenalty = Math.min(25, irrelevantUsed.length * 10);
  const verificationPenalty = Math.min(20, wrongVerifPrior * 10);

  const makeBreakdown = (verificationPassed: boolean, extraVerifPenalty = 0): TroubleshootingMethodologyBreakdown => ({
    relevantUsed,
    relevantTotal: relevantList.length,
    irrelevantUsed,
    precisionPenalty,
    retryPenalty,
    verificationPenalty: Math.min(25, verificationPenalty + extraVerifPenalty),
    verificationPassed,
  });

  if (!action) {
    return {
      solved: false,
      safe: true,
      actionCorrect: false,
      verified: false,
      awaitingVerification: false,
      score: 0,
      methodologyGrade: 'needs-review',
      feedback: { ar: 'لم يتم اختيار إجراء تصحيحي.', en: 'No corrective action selected.' },
      breakdown: makeBreakdown(false),
    };
  }

  if (!action.isSafe) {
    return {
      solved: false,
      safe: false,
      actionCorrect: false,
      verified: false,
      awaitingVerification: false,
      score: 0,
      methodologyGrade: 'unsafe',
      feedback: action.feedback,
      breakdown: makeBreakdown(false),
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
      actionCorrect: false,
      verified: false,
      awaitingVerification: false,
      score: partialCredit,
      methodologyGrade: 'needs-review',
      feedback: action.feedback,
      breakdown: makeBreakdown(false),
    };
  }

  // Correct and safe corrective action — now enforce Step 3: Post-Repair Verification when defined
  const verifOptions = scenario.verificationOptions ?? [];
  const requiresVerification = verifOptions.length > 0;
  if (requiresVerification) {
    if (!selectedVerificationId) {
      const preVerifyScore = Math.max(20, Math.min(75, 75 - precisionPenalty - retryPenalty));
      return {
        solved: false,
        safe: true,
        actionCorrect: true,
        verified: false,
        awaitingVerification: true,
        score: preVerifyScore,
        methodologyGrade: 'needs-review',
        feedback: {
          ar: `${action.feedback.ar} — أكمل الخطوة 3: اختر اختبار التحقق بعد الإصلاح لتأكيد عودة النظام للعمل بثبات قبل إغلاق التذكرة.`,
          en: `${action.feedback.en} — Complete Step 3: select the appropriate post-repair verification test to confirm full system recovery before closing the ticket.`,
        },
        verificationFeedback: {
          ar: 'لم يتم التحقق من الإصلاح بعد — لا تُغلق تذكرة دعم فني قبل التأكد العملي من اختفاء العطل.',
          en: 'Post-repair verification skipped — never close a hardware ticket without confirming the fault is resolved.',
        },
        breakdown: makeBreakdown(false),
      };
    }

    const verifChoice = verifOptions.find((v) => v.id === selectedVerificationId);
    if (!verifChoice || !verifChoice.isCorrect) {
      const failVerifScore = Math.max(20, Math.min(70, 65 - precisionPenalty - retryPenalty - verificationPenalty));
      return {
        solved: false,
        safe: true,
        actionCorrect: true,
        verified: false,
        awaitingVerification: true,
        score: failVerifScore,
        methodologyGrade: 'needs-review',
        feedback: action.feedback,
        verificationFeedback: verifChoice?.feedback ?? {
          ar: 'اختبار التحقق المختار لا يثبت حل المشكلة الأساسية. اختر فحصاً يتحقق مباشرة من العطل الذي أصلحته.',
          en: 'The chosen verification check does not confirm the root fault was fixed. Pick a test that directly validates the repaired subsystem.',
        },
        breakdown: makeBreakdown(false, 10),
      };
    }
  }

  // Both safe/correct repair AND valid post-repair verification passed!
  const matchedVerif = verifOptions.find((v) => v.id === selectedVerificationId);
  const hadPriorMiss = wrongPrior > 0 || unsafePrior > 0 || wrongVerifPrior > 0;

  if (relevantUsed.length === 0 && relevantList.length > 0) {
    const baseScore = Math.max(20, 65 - precisionPenalty - retryPenalty - verificationPenalty);
    return {
      solved: true,
      safe: true,
      actionCorrect: true,
      verified: true,
      awaitingVerification: false,
      score: baseScore,
      methodologyGrade: hadPriorMiss || irrelevantUsed.length > 0 ? 'needs-review' : 'lucky-guess',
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
      verificationFeedback: matchedVerif?.feedback,
      breakdown: makeBreakdown(true),
    };
  }

  const relevantRatio = relevantList.length > 0 ? relevantUsed.length / relevantList.length : 1;
  const rawScore = Math.round(78 + relevantRatio * 22);
  const finalScore = Math.max(20, Math.min(100, rawScore - precisionPenalty - retryPenalty - verificationPenalty));
  const spammedIrrelevant = irrelevantUsed.length >= 2;

  const methodologyGrade: TroubleshootingEvaluation['methodologyGrade'] =
    hadPriorMiss || spammedIrrelevant ? 'needs-review' : 'systematic';

  let feedback = action.feedback;
  if (hadPriorMiss) {
    feedback = {
      ar: `${action.feedback.ar} (تم خصم ${retryPenalty + verificationPenalty} نقطة بسبب محاولات خاطئة أو تحقق غير دقيق سابق — احرص على المنهجية الدقيقة من أول محاولة).`,
      en: `${action.feedback.en} (${retryPenalty + verificationPenalty}-point penalty applied for prior incorrect/unsafe guesses or weak verification attempts.)`,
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
    actionCorrect: true,
    verified: true,
    awaitingVerification: false,
    score: finalScore,
    methodologyGrade,
    feedback,
    verificationFeedback: matchedVerif?.feedback,
    breakdown: makeBreakdown(true),
  };
}
