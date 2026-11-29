import { LAPTOP_REPAIR_STEPS, PC_BUILD_STEPS } from '../data/simulations';
import { BilingualText, PostDiagnosticState } from '../types/hardware';

export interface StepValidationResult {
  valid: boolean;
  reason: BilingualText;
  missingPrerequisites: string[];
  criticalViolation?: boolean;
}

export function validatePcBuildStep(stepId: string, completedStepIds: string[]): StepValidationResult {
  const step = PC_BUILD_STEPS.find((s) => s.id === stepId);
  if (!step) {
    return {
      valid: false,
      reason: { ar: 'خطوة غير معروفة.', en: 'Unknown assembly step.' },
      missingPrerequisites: [],
    };
  }
  if (completedStepIds.includes(stepId)) {
    return {
      valid: false,
      reason: { ar: 'تم إكمال هذه الخطوة مسبقاً.', en: 'This step is already completed.' },
      missingPrerequisites: [],
    };
  }

  const missing = step.prerequisites.filter((req) => !completedStepIds.includes(req));
  if (missing.length > 0) {
    return {
      valid: false,
      reason: step.wrongOrderHint,
      missingPrerequisites: missing,
    };
  }

  return {
    valid: true,
    reason: {
      ar: `تم بنجاح: ${step.title.ar}`,
      en: `Installed successfully: ${step.title.en}`,
    },
    missingPrerequisites: [],
  };
}

export function validateLaptopRepairStep(stepId: string, completedStepIds: string[]): StepValidationResult {
  const step = LAPTOP_REPAIR_STEPS.find((s) => s.id === stepId);
  if (!step) {
    return {
      valid: false,
      reason: { ar: 'خطوة غير معروفة.', en: 'Unknown repair step.' },
      missingPrerequisites: [],
    };
  }
  if (completedStepIds.includes(stepId)) {
    return {
      valid: false,
      reason: { ar: 'تم إكمال هذه الخطوة مسبقاً.', en: 'This step is already completed.' },
      missingPrerequisites: [],
    };
  }

  const missing = step.prerequisites.filter((req) => !completedStepIds.includes(req));
  if (missing.length > 0) {
    const batteryViolation = missing.includes('lap-disconnect-battery') && completedStepIds.includes('lap-bottom-cover');
    return {
      valid: false,
      criticalViolation: batteryViolation,
      reason: batteryViolation
        ? {
            ar: 'خطر كهربائي حرج! يجب فصل البطارية الداخلية وتفريغ الشحنة قبل لمس RAM أو SSD أو Wi-Fi أو التبريد لمنع حرق اللوحة الأم.',
            en: 'CRITICAL SAFETY VIOLATION! You must disconnect the internal battery and drain residual power before touching RAM, SSD, Wi-Fi, or cooling.',
          }
        : {
            ar: `لا يمكن تنفيذ هذه الخطوة الآن؛ أكمل الخطوات السابقة المطلوبة أولاً.`,
            en: `Cannot perform this step yet; complete the required prerequisite steps first.`,
          },
      missingPrerequisites: missing,
    };
  }

  return {
    valid: true,
    reason: {
      ar: `اكتملت الخطوة بأمان: ${step.title.ar}`,
      en: `Step completed safely: ${step.title.en}`,
    },
    missingPrerequisites: [],
  };
}

export function evaluateSimulatedPost(completedStepIds: string[]): PostDiagnosticState {
  const has = (id: string) => completedStepIds.includes(id);

  if (!has('step-psu') || !has('step-cables')) {
    return {
      passed: false,
      bootStage: 'off',
      errorCode: 'NO_POWER',
      ledStatus: { cpu: 'off', dram: 'off', vga: 'off', boot: 'off' },
      message: {
        ar: 'لا توجد طاقة: تأكد من تركيب مزود الطاقة (PSU) وتوصيل 24-pin ATX و 8-pin EPS وكابلات اللوحة الأمامية (F_PANEL).',
        en: 'No Power: Verify PSU installation and 24-pin ATX, 8-pin EPS, and F_PANEL power switch cables.',
      },
    };
  }

  if (!has('step-cpu') || !has('step-cooler') || !has('step-paste')) {
    return {
      passed: false,
      bootStage: 'post-fail',
      errorCode: 'POST 00 — CPU / THERMAL FAULT',
      ledStatus: { cpu: 'err', dram: 'off', vga: 'off', boot: 'off' },
      message: {
        ar: 'فشل POST عند المعالج (CPU LED): المعالج أو المعجون الحراري أو مبرد المعالج غير مكتمل.',
        en: 'POST failed at CPU stage (CPU LED): CPU, thermal paste, or CPU cooler mounting is incomplete.',
      },
    };
  }

  if (!has('step-ram')) {
    return {
      passed: false,
      bootStage: 'post-fail',
      errorCode: 'POST C5 — DRAM NOT DETECTED',
      ledStatus: { cpu: 'ok', dram: 'err', vga: 'off', boot: 'off' },
      message: {
        ar: 'فشل POST عند الذاكرة (DRAM LED): لم يتم اكتشاف ذاكرة وصول عشوائي مثبتة في الفتحات.',
        en: 'POST failed at memory check (DRAM LED): No seated RAM detected.',
      },
    };
  }

  if (!has('step-gpu')) {
    return {
      passed: false,
      bootStage: 'post-fail',
      errorCode: 'POST d6 — NO CONSOLE OUTPUT (VGA)',
      ledStatus: { cpu: 'ok', dram: 'ok', vga: 'err', boot: 'off' },
      message: {
        ar: 'فشل POST عند الرسوميات (VGA LED): بطاقة الرسوميات غير مركبة أو بدون تغذية.',
        en: 'POST failed at graphics check (VGA LED): Dedicated GPU not installed or unpowered.',
      },
    };
  }

  if (!has('step-nvme')) {
    return {
      passed: false,
      bootStage: 'post-fail',
      errorCode: 'POST A2 — NO BOOT DEVICE',
      ledStatus: { cpu: 'ok', dram: 'ok', vga: 'ok', boot: 'err' },
      message: {
        ar: 'توقف عند مؤشر الإقلاع (BOOT LED): لا يوجد قرص M.2 NVMe مكتشف.',
        en: 'Halted at BOOT LED: No bootable M.2 NVMe storage device detected.',
      },
    };
  }

  return {
    passed: true,
    bootStage: 'bios',
    errorCode: 'POST A0 — PASS (UEFI READY)',
    ledStatus: { cpu: 'ok', dram: 'ok', vga: 'ok', boot: 'ok' },
    message: {
      ar: 'نجح فحص POST بالكامل (Simulated)! جميع المكونات مقروءة بنجاح ويمكنك استعراض شاشة UEFI/BIOS المحاكاة.',
      en: 'POST passed completely (Simulated)! All hardware initialized cleanly; simulated UEFI/BIOS is ready.',
    },
  };
}
