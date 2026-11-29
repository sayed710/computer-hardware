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

export interface PcStepTargetRule {
  allowedTargets: string[];
  targetLabel: BilingualText;
  requiresKeyAlignment: boolean;
  keyingHint: BilingualText;
}

export const PC_STEP_TARGET_RULES: Record<string, PcStepTargetRule> = {
  'step-case-prep': {
    allowedTargets: ['pc_case'],
    targetLabel: { ar: 'صندوق الحاسوب (الغطاء الجانبي)', en: 'PC Chassis Side Panel' },
    requiresKeyAlignment: false,
    keyingHint: { ar: 'افتح اللوحة الجانبية وتأكد من تركيب الدعائم النحاسية.', en: 'Open the side panel and verify brass standoffs.' },
  },
  'step-standoffs': {
    allowedTargets: ['pc_case'],
    targetLabel: { ar: 'صينية اللوحة الأم داخل الصندوق', en: 'PC Chassis Motherboard Tray' },
    requiresKeyAlignment: false,
    keyingHint: { ar: 'ثبّت الدعائم النحاسية التسع في مواضع ATX فقط.', en: 'Install the 9 brass standoffs in ATX positions only.' },
  },
  'step-motherboard': {
    allowedTargets: ['pc_case', 'motherboard'],
    targetLabel: { ar: 'صينية اللوحة الأم ATX', en: 'ATX Motherboard Tray' },
    requiresKeyAlignment: false,
    keyingHint: { ar: 'طابق فتحات اللوحة الأم مع الدعائم ودرع I/O الخلفي.', en: 'Align mounting holes with standoffs and rear I/O shield.' },
  },
  'step-cpu': {
    allowedTargets: ['motherboard', 'cpu'],
    targetLabel: { ar: 'مقبس المعالج (LGA Socket)', en: 'Motherboard LGA CPU Socket' },
    requiresKeyAlignment: true,
    keyingHint: {
      ar: 'زاوية المعالج غير متطابقة! طابق مثلث Pin-1 الذهبي وشقوق المحاذاة على الزاوية 0° قبل إنزال الذراع.',
      en: 'CPU orientation misaligned! Rotate to 0° so the gold Pin-1 triangle and keying notches align with the LGA socket.',
    },
  },
  'step-nvme': {
    allowedTargets: ['motherboard', 'nvme_ssd'],
    targetLabel: { ar: 'فتحة M.2_1 NVMe على اللوحة الأم', en: 'Motherboard M.2_1 Slot' },
    requiresKeyAlignment: true,
    keyingHint: {
      ar: 'شق M-Key غير محاذٍ! أدر القرص إلى 0° بحيث يدخل الموصل الذهبي في فتحة M.2 بزاوية 30°.',
      en: 'NVMe M-Key misaligned! Rotate to 0° so the 5-pin M-Key edge seats into the M.2 slot.',
    },
  },
  'step-ram': {
    allowedTargets: ['motherboard', 'ram'],
    targetLabel: { ar: 'فتحات الذاكرة DIMM A2 / B2', en: 'Motherboard DIMM A2 / B2 Slots' },
    requiresKeyAlignment: true,
    keyingHint: {
      ar: 'شق محاذاة DDR5 معكوس! أدر الشريحة إلى 0° لتطابق الشق غير المركزي في فتحة DIMM.',
      en: 'DDR5 key notch reversed! Rotate to 0° so the off-center notch aligns with the DIMM slot bridge.',
    },
  },
  'step-paste': {
    allowedTargets: ['cpu', 'motherboard'],
    targetLabel: { ar: 'سطح غطاء المعالج (CPU IHS)', en: 'CPU Integrated Heat Spreader (IHS)' },
    requiresKeyAlignment: false,
    keyingHint: { ar: 'ضع نقطة بحجم حبة البازلاء في منتصف سطح المعالج.', en: 'Apply a pea-sized dot at the center of the CPU IHS.' },
  },
  'step-cooler': {
    allowedTargets: ['cpu', 'motherboard', 'cpu_cooler'],
    targetLabel: { ar: 'قاعدة تثبيت مبرد المعالج', en: 'CPU Cooler Mounting Bracket' },
    requiresKeyAlignment: false,
    keyingHint: { ar: 'ثبت المبرد فوق المعالج واربط المسامير بنمط متقاطع.', en: 'Seat cooler coldplate onto the CPU IHS and torque evenly.' },
  },
  'step-psu': {
    allowedTargets: ['pc_case', 'psu'],
    targetLabel: { ar: 'حجرة مزود الطاقة السفلية (PSU Bay)', en: 'Lower Chassis PSU Bay' },
    requiresKeyAlignment: false,
    keyingHint: { ar: 'ثبّت مزود الطاقة في الحجرة السفلية بمروحة متجهة لأسفل.', en: 'Seat PSU into bottom bay with intake facing filtered vent.' },
  },
  'step-sata': {
    allowedTargets: ['pc_case', 'sata_ssd'],
    targetLabel: { ar: 'حاضنة الأقراص 2.5" في الصندوق', en: 'Chassis 2.5" Drive Bay' },
    requiresKeyAlignment: false,
    keyingHint: { ar: 'ثبت قرص SATA SSD في الحاضنة الجانبية أو حاضنة الأقراص.', en: 'Mount 2.5" SATA SSD into the chassis drive bay.' },
  },
  'step-gpu': {
    allowedTargets: ['motherboard', 'gpu'],
    targetLabel: { ar: 'فتحة PCIe x16 العلوية المسلحة', en: 'Primary Reinforced PCIe x16 Slot' },
    requiresKeyAlignment: true,
    keyingHint: {
      ar: 'اتجاه بطاقة الرسوميات خاطئ! أدر البطاقة إلى 0° بحيث تواجه المخارج الخلفية الفتحة الخلفية للصندوق.',
      en: 'GPU orientation misaligned! Rotate to 0° so the PCIe x16 key notch and rear I/O bracket align.',
    },
  },
  'step-cables': {
    allowedTargets: ['psu', 'motherboard', 'atx_24pin', 'gpu'],
    targetLabel: { ar: 'مقابس 24-Pin ATX و 8-Pin EPS و PCIe', en: '24-Pin ATX / 8-Pin EPS / GPU Power Headers' },
    requiresKeyAlignment: false,
    keyingHint: { ar: 'وصّل كابلات الطاقة الرئيسية من PSU إلى اللوحة الأم والبطاقة.', en: 'Route 24-pin ATX, 8-pin EPS, and PCIe power cables.' },
  },
  'step-airflow': {
    allowedTargets: ['pc_case', 'case_fans'],
    targetLabel: { ar: 'حوامل المراوح الأمامية والخلفية', en: 'Chassis Intake & Exhaust Fan Mounts' },
    requiresKeyAlignment: false,
    keyingHint: { ar: 'ركّب مراوح الإدخال الأمامية ومروحة الطرد الخلفية.', en: 'Install front intake fans and rear exhaust fan.' },
  },
};

export function validatePcTargetPlacement(
  stepId: string,
  completedStepIds: string[],
  targetZone: string,
  orientationDeg = 0
): StepValidationResult {
  const base = validatePcBuildStep(stepId, completedStepIds);
  if (!base.valid) return base;

  const rule = PC_STEP_TARGET_RULES[stepId];
  if (!rule) return base;

  if (!rule.allowedTargets.includes(targetZone)) {
    return {
      valid: false,
      reason: {
        ar: `موضع تركيب خاطئ! هذا المكون لا يُركّب هنا؛ انقر على الموضع الصحيح: ${rule.targetLabel.ar}.`,
        en: `Wrong physical target slot! This component mounts at: ${rule.targetLabel.en}.`,
      },
      missingPrerequisites: [],
    };
  }

  const normalizedAngle = ((orientationDeg % 360) + 360) % 360;
  if (rule.requiresKeyAlignment && normalizedAngle !== 0) {
    return {
      valid: false,
      reason: rule.keyingHint,
      missingPrerequisites: [],
    };
  }

  return base;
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

export interface PostSimulationOptions {
  hasIntegratedGraphics?: boolean;
}

export function evaluateSimulatedPost(
  completedStepIds: string[],
  options: PostSimulationOptions = {}
): PostDiagnosticState {
  const has = (id: string) => completedStepIds.includes(id);
  const hasIntegratedGraphics = Boolean(options.hasIntegratedGraphics);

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

  if (!has('step-gpu') && !hasIntegratedGraphics) {
    return {
      passed: false,
      bootStage: 'post-fail',
      errorCode: 'POST d6 — NO CONSOLE OUTPUT (VGA)',
      ledStatus: { cpu: 'ok', dram: 'ok', vga: 'err', boot: 'off' },
      message: {
        ar: 'فشل POST عند الرسوميات (VGA LED): لا توجد بطاقة رسوميات منفصلة ولا معالج برسوميات مدمجة (iGPU).',
        en: 'POST failed at graphics check (VGA LED): No dedicated GPU installed and CPU has no integrated graphics (iGPU).',
      },
    };
  }

  const hasBootStorage = has('step-nvme') || has('step-sata');
  if (!hasBootStorage) {
    return {
      passed: true,
      bootStage: 'bios',
      errorCode: 'POST A2 — UEFI READY (NO BOOTABLE STORAGE)',
      ledStatus: { cpu: 'ok', dram: 'ok', vga: 'ok', boot: 'err' },
      message: {
        ar: 'اكتمل POST ودخل الجهاز شاشة UEFI/BIOS بنجاح، لكن مؤشر BOOT يضيء لعدم وجود قرص تخزين NVMe أو SATA لإقلاع نظام التشغيل.',
        en: 'POST succeeded and entered UEFI/BIOS Setup, while the BOOT LED warns that no NVMe or SATA storage drive is connected for an OS.',
      },
    };
  }

  return {
    passed: true,
    bootStage: 'bios',
    errorCode: 'POST A0 — PASS (UEFI READY)',
    ledStatus: { cpu: 'ok', dram: 'ok', vga: 'ok', boot: 'ok' },
    message: {
      ar: has('step-gpu')
        ? 'نجح فحص POST بالكامل (Simulated)! جميع المكونات مقروءة بنجاح ويمكنك استعراض شاشة UEFI/BIOS المحاكاة.'
        : 'نجح فحص POST عبر الرسوميات المدمجة iGPU (Simulated)! جميع المكونات الأساسية مقروءة وشاشة UEFI/BIOS جاهزة.',
      en: has('step-gpu')
        ? 'POST passed completely (Simulated)! All hardware initialized cleanly; simulated UEFI/BIOS is ready.'
        : 'POST passed via integrated graphics (iGPU) (Simulated)! Core hardware initialized cleanly; simulated UEFI/BIOS is ready.',
    },
  };
}
