import {
  COMPAT_CASES,
  COMPAT_COOLERS,
  COMPAT_CPUS,
  COMPAT_GPUS,
  COMPAT_LAPTOPS,
  COMPAT_MOTHERBOARDS,
  COMPAT_PSUS,
  COMPAT_RAMS,
  COMPAT_STORAGES,
  LAPTOP_RAM_UPGRADES,
  LAPTOP_STORAGE_UPGRADES,
} from '../data/compatibility';
import { CompatCheckResult, CompatStatus, DesktopBuildSelection, LaptopUpgradeSelection } from '../types/hardware';

export interface CompatibilityReport {
  overallStatus: CompatStatus;
  estimatedWatts: number;
  checks: CompatCheckResult[];
}

export function evaluateDesktopCompatibility(sel: DesktopBuildSelection): CompatibilityReport {
  const cpu = COMPAT_CPUS.find((c) => c.id === sel.cpuId);
  const mb = COMPAT_MOTHERBOARDS.find((m) => m.id === sel.motherboardId);
  const ram = COMPAT_RAMS.find((r) => r.id === sel.ramId);
  const gpu = COMPAT_GPUS.find((g) => g.id === sel.gpuId);
  const storage = COMPAT_STORAGES.find((s) => s.id === sel.storageId);
  const psu = COMPAT_PSUS.find((p) => p.id === sel.psuId);
  const cooler = COMPAT_COOLERS.find((c) => c.id === sel.coolerId);
  const pcCase = COMPAT_CASES.find((c) => c.id === sel.caseId);

  const checks: CompatCheckResult[] = [];

  if (!cpu || !mb || !ram || !gpu || !storage || !psu || !cooler || !pcCase) {
    return {
      overallStatus: 'unknown',
      estimatedWatts: 0,
      checks: [
        {
          ruleId: 'missing-selection',
          category: { ar: 'بيانات ناقصة', en: 'Incomplete Data' },
          status: 'unknown',
          summary: { ar: 'تعذر التحقق بسبب نقص اختيار أحد المكونات.', en: 'Cannot verify compatibility because one or more components are missing.' },
          explanation: { ar: 'اختر جميع المكونات الثمانية لإجراء فحص التوافق الكامل.', en: 'Select all 8 components to run full compatibility verification.' },
        },
      ],
    };
  }

  // 1. CPU Socket & Chipset/BIOS
  if (cpu.socket !== mb.socket) {
    checks.push({
      ruleId: 'cpu-socket',
      category: { ar: 'مقبس المعالج والشريحة', en: 'CPU Socket & Chipset' },
      status: 'incompatible',
      summary: {
        ar: `عدم تطابق المقبس: المعالج (${cpu.socket}) لا يركب في اللوحة الأم (${mb.socket}).`,
        en: `Socket mismatch: CPU (${cpu.socket}) cannot be installed in motherboard (${mb.socket}).`,
      },
      explanation: {
        ar: 'مقبس المعالج يحدد الترتيب الفيزيائي والكهربائي للدبابيس؛ لا يمكن أبداً تركيب معالج في مقبس مختلف.',
        en: 'CPU sockets define physical keying and electrical pinouts; mismatched sockets are physically and electrically incompatible.',
      },
    });
  } else if (!mb.supportedCpuGens.includes(cpu.generation)) {
    checks.push({
      ruleId: 'cpu-generation',
      category: { ar: 'دعم جيل المعالج والشريحة', en: 'CPU Generation & Chipset' },
      status: 'incompatible',
      summary: {
        ar: `المقبس متطابق (${cpu.socket}) لكن اللوحة (${mb.chipset}) لا تدعم جيل المعالج ${cpu.generation}.`,
        en: `Socket matches (${cpu.socket}), but motherboard chipset (${mb.chipset}) does not support ${cpu.generation} CPUs.`,
      },
      explanation: {
        ar: `الأجيال المدعومة لهذه اللوحة هي: ${mb.supportedCpuGens.join(', ')} فقط؛ توافق المقبس الفيزيائي لا يعني دائماً دعم الشريحة والـ BIOS.`,
        en: `This motherboard supports only ${mb.supportedCpuGens.join(', ')}; sharing a physical socket does not guarantee chipset or firmware support.`,
      },
    });
  } else if (mb.biosUpdateRequiredFor?.includes(cpu.generation)) {
    checks.push({
      ruleId: 'cpu-bios',
      category: { ar: 'مقبس المعالج والشريحة', en: 'CPU Socket & BIOS' },
      status: 'warning',
      summary: {
        ar: `المقبس متطابق (${cpu.socket}) لكن قد يتطلب تحديث BIOS لدعم ${cpu.generation}.`,
        en: `Socket matches (${cpu.socket}), but a BIOS update may be required for ${cpu.generation}.`,
      },
      explanation: {
        ar: `الشريحة ${mb.chipset} تدعم المعالج ولكن الوحدات المصنعة بإصدار BIOS أقدم تحتاج تحديثاً عبر BIOS Flashback أو معالج أقدم.`,
        en: `The ${mb.chipset} chipset supports this CPU, though boards shipping with older firmware require a BIOS update first.`,
      },
    });
  } else {
    checks.push({
      ruleId: 'cpu-socket',
      category: { ar: 'مقبس المعالج والشريحة', en: 'CPU Socket & Chipset' },
      status: 'compatible',
      summary: { ar: `توافق كامل لمقبس ${cpu.socket} وشريحة ${mb.chipset}.`, en: `Full ${cpu.socket} socket and ${mb.chipset} chipset compatibility.` },
      explanation: { ar: 'اللوحة الأم تدعم جيل المعالج بشكل أصلي.', en: 'Motherboard natively supports the selected CPU generation.' },
    });
  }

  // 2. RAM Form Factor, DDR Gen, Slot Count, Capacity & ECC
  if (ram.formFactor !== mb.ramFormFactor) {
    checks.push({
      ruleId: 'ram-formfactor',
      category: { ar: 'الذاكرة العشوائية (RAM)', en: 'Memory (RAM)' },
      status: 'incompatible',
      summary: { ar: 'عدم توافق الشكل: ذاكرة SO-DIMM للمحمول لا تركب في فتحات DIMM المكتبية.', en: 'Form factor mismatch: laptop SO-DIMM does not fit desktop DIMM slots.' },
      explanation: { ar: 'ذاكرة المحمول أقصر وتملك عدداً مختلفاً من الدبابيس مقارنة بفتحات DIMM المكتبية.', en: 'Laptop SO-DIMM modules are physically shorter with a different pin count than desktop DIMM slots.' },
    });
  } else if (ram.type !== mb.ramType || !cpu.supportedRamTypes.includes(ram.type as 'DDR4' | 'DDR5')) {
    const cpuUnsupported = !cpu.supportedRamTypes.includes(ram.type as 'DDR4' | 'DDR5');
    checks.push({
      ruleId: 'ram-gen',
      category: { ar: 'الذاكرة العشوائية (RAM)', en: 'Memory Generation' },
      status: 'incompatible',
      summary: {
        ar:
          ram.type !== mb.ramType
            ? `عدم توافق جيل الذاكرة: المختار ${ram.type} بينما اللوحة تدعم ${mb.ramType} فقط.`
            : `متحكم الذاكرة داخل المعالج (IMC) لا يدعم ${ram.type} (يدعم فقط: ${cpu.supportedRamTypes.join('/')}).`,
        en:
          ram.type !== mb.ramType
            ? `Memory generation mismatch: selected ${ram.type}, but motherboard requires ${mb.ramType}.`
            : `CPU integrated memory controller does not support ${ram.type} (supports: ${cpu.supportedRamTypes.join('/')}).`,
      },
      explanation: {
        ar: cpuUnsupported
          ? 'يجب أن يدعم كل من اللوحة الأم ومتحكم الذاكرة المدمج في المعالج نفس جيل DDR.'
          : 'أجيال DDR3 و DDR4 و DDR5 لها مواضع شق (Key Notch) وجهود مختلفة ولا يمكن التبديل بينها.',
        en: cpuUnsupported
          ? 'Both the motherboard DIMM slots and the CPU memory controller must support the selected DDR generation.'
          : 'DDR3, DDR4, and DDR5 have incompatible key notches and electrical signaling.',
      },
    });
  } else if (ram.sticks > mb.ramSlots) {
    checks.push({
      ruleId: 'ram-slots',
      category: { ar: 'فتحات الذاكرة', en: 'RAM Slot Count' },
      status: 'incompatible',
      summary: {
        ar: `عدد الشرائح (${ram.sticks}) يتجاوز فتحات اللوحة الأم (${mb.ramSlots}).`,
        en: `Module count (${ram.sticks} sticks) exceeds motherboard DIMM slots (${mb.ramSlots}).`,
      },
      explanation: { ar: 'لا توجد فتحات كافية على اللوحة الأم لتركيب جميع شرائح الطقم.', en: 'Motherboard does not have enough physical DIMM slots for this kit.' },
    });
  } else if (ram.totalGb > mb.maxRamGb || ram.totalGb > cpu.maxRamGb) {
    checks.push({
      ruleId: 'ram-capacity',
      category: { ar: 'سعة الذاكرة القصوى', en: 'Max Memory Capacity' },
      status: 'incompatible',
      summary: {
        ar: `السعة (${ram.totalGb}GB) تتجاوز الحد المدعوم (${Math.min(mb.maxRamGb, cpu.maxRamGb)}GB).`,
        en: `Total RAM (${ram.totalGb}GB) exceeds platform limit (${Math.min(mb.maxRamGb, cpu.maxRamGb)}GB).`,
      },
      explanation: { ar: 'تجاوز السعة القصوى قد يمنع الإقلاع أو يتجاهل النظام السعة الإضافية.', en: 'Exceeding CPU or motherboard RAM limits prevents proper addressing or POST.' },
    });
  } else if (ram.isEcc && (!cpu.supportsEcc || !mb.supportsEcc)) {
    checks.push({
      ruleId: 'ram-ecc',
      category: { ar: 'دعم ذاكرة ECC', en: 'ECC Memory Support' },
      status: 'warning',
      summary: { ar: 'ذاكرة ECC مختارة على منصة لا تدعم تصحيح الأخطاء ECC بالكامل.', en: 'ECC RAM selected on a platform without full ECC support.' },
      explanation: { ar: 'قد تعمل الذاكرة غير المسجلة (UDIMM ECC) بوضع غير ECC أو تفشل في الإقلاع حسب اللوحة والمعالج.', en: 'Unbuffered ECC may fall back to non-ECC mode or fail to POST depending on CPU/board validation.' },
    });
  } else {
    checks.push({
      ruleId: 'ram-ok',
      category: { ar: 'الذاكرة العشوائية (RAM)', en: 'Memory (RAM)' },
      status: 'compatible',
      summary: { ar: `ذاكرة ${ram.type} متوافقة (${ram.sticks} من ${mb.ramSlots} فتحات).`, en: `${ram.type} memory compatible (${ram.sticks}/${mb.ramSlots} slots used).` },
      explanation: { ar: 'النوع والشكل والسعة متوافقة مع المعالج واللوحة الأم.', en: 'Generation, form factor, slot count, and capacity all match platform limits.' },
    });
  }

  // 3. Motherboard & Case Form Factor
  if (!pcCase.supportedFormFactors.includes(mb.formFactor)) {
    checks.push({
      ruleId: 'case-formfactor',
      category: { ar: 'حجم اللوحة والصندوق', en: 'Motherboard & Case Form Factor' },
      status: 'incompatible',
      summary: {
        ar: `اللوحة الأم (${mb.formFactor}) أكبر من المساحة المدعومة في الصندوق (${pcCase.supportedFormFactors.join(', ')}).`,
        en: `Motherboard (${mb.formFactor}) does not fit in this case (supports: ${pcCase.supportedFormFactors.join(', ')}).`,
      },
      explanation: { ar: 'أبعاد اللوحة ومواضع الدعائم (Standoffs) تتجاوز حجم الهيكل الداخلي للصندوق.', en: 'Board dimensions and standoff layout exceed chassis interior.' },
    });
  } else {
    checks.push({
      ruleId: 'case-formfactor',
      category: { ar: 'حجم اللوحة والصندوق', en: 'Motherboard & Case Form Factor' },
      status: 'compatible',
      summary: { ar: `الصندوق يدعم حجم اللوحة الأم ${mb.formFactor}.`, en: `Case supports ${mb.formFactor} motherboards.` },
      explanation: { ar: 'مواضع الدعائم والأبعاد الفيزيائية متوافقة.', en: 'Standoff mounting points and physical clearance align.' },
    });
  }

  // 4. GPU Clearance & PCIe Generation
  if (pcCase.maxGpuLengthMm === null) {
    checks.push({
      ruleId: 'gpu-clearance-unknown',
      category: { ar: 'خلوص بطاقة الرسوميات', en: 'GPU Physical Clearance' },
      status: 'unknown',
      summary: {
        ar: 'غير موثق (Unknown): لم ينشر المصنّع أقصى طول لبطاقة الشاشة لهذا الصندوق.',
        en: 'Unverified (Unknown): Case manufacturer does not list maximum GPU length.',
      },
      explanation: {
        ar: `طول البطاقة المختارة ${gpu.lengthMm}مم؛ يجب القياس الفيزيائي داخل الصندوق قبل الشراء بدلاً من افتراض التوافق.`,
        en: `Selected GPU is ${gpu.lengthMm}mm long; physical measurement is required rather than assuming fit.`,
      },
    });
  } else if (gpu.lengthMm > pcCase.maxGpuLengthMm) {
    checks.push({
      ruleId: 'gpu-clearance',
      category: { ar: 'خلوص بطاقة الرسوميات', en: 'GPU Physical Clearance' },
      status: 'incompatible',
      summary: {
        ar: `طول البطاقة (${gpu.lengthMm}mm) يتجاوز أقصى طول في الصندوق (${pcCase.maxGpuLengthMm}mm).`,
        en: `GPU length (${gpu.lengthMm}mm) exceeds case limit (${pcCase.maxGpuLengthMm}mm).`,
      },
      explanation: { ar: 'ستصطدم بطاقة الشاشة بالواجهة الأمامية أو المراوح ولا يمكن تركيبها.', en: 'GPU will physically collide with front fans or chassis frame.' },
    });
  } else {
    const effectivePcieGen = Math.min(cpu.pcieGen, mb.pcieX16Gen);
    if (gpu.pcieGen > effectivePcieGen) {
      checks.push({
        ruleId: 'gpu-pcie-gen',
        category: { ar: 'بطاقة الرسوميات و PCIe', en: 'GPU Clearance & PCIe Gen' },
        status: 'warning',
        summary: {
          ar: `الطول مناسب (${gpu.lengthMm}mm)، لكن بطاقة PCIe ${gpu.pcieGen}.0 ستعمل بسرعة PCIe ${effectivePcieGen}.0 (الحد الأقصى المشترك بين المعالج واللوحة).`,
          en: `Length fits (${gpu.lengthMm}mm), but PCIe ${gpu.pcieGen}.0 GPU will negotiate at PCIe ${effectivePcieGen}.0 (shared CPU/motherboard ceiling).`,
        },
        explanation: { ar: 'واجهة PCIe متوافقة خلفياً وأمامياً، وتعمل بسرعة الجيل الأقل بين اللوحة والمعالج والبطاقة.', en: 'PCIe is backward-compatible and automatically negotiates to the lower shared generation across CPU, motherboard, and GPU.' },
      });
    } else {
      checks.push({
        ruleId: 'gpu-ok',
        category: { ar: 'بطاقة الرسوميات و PCIe', en: 'GPU Clearance & PCIe' },
        status: 'compatible',
        summary: { ar: `خلوص الطول مناسب (${gpu.lengthMm}mm / ${pcCase.maxGpuLengthMm}mm) وتوافق PCIe ${gpu.pcieGen}.0.`, en: `GPU fits (${gpu.lengthMm}mm / ${pcCase.maxGpuLengthMm}mm) with full PCIe ${gpu.pcieGen}.0 support.` },
        explanation: { ar: 'توجد مساحة كافية داخل الصندوق وتطابق لجيل PCIe.', en: 'Adequate interior clearance and matching PCIe generation.' },
      });
    }
  }

  // 5. Cooler Mounting & Clearance
  if (!cooler.supportedSockets.includes(cpu.socket)) {
    checks.push({
      ruleId: 'cooler-socket',
      category: { ar: 'مبرد المعالج', en: 'CPU Cooler Mounting' },
      status: 'incompatible',
      summary: {
        ar: `المبرد لا يدعم مقبس ${cpu.socket} (يدعم فقط: ${cooler.supportedSockets.join(', ')}).`,
        en: `Cooler bracket does not support ${cpu.socket} (supports: ${cooler.supportedSockets.join(', ')}).`,
      },
      explanation: { ar: 'تباعد فتحات التثبيت وارتفاع المقبس يتطلب قوس تركيب مخصصاً لهذا المقبس.', en: 'Mounting hole pitch and z-height require a compatible socket bracket.' },
    });
  } else if (cooler.type === 'Air' && cooler.heightMm && cooler.heightMm > pcCase.maxCoolerHeightMm) {
    checks.push({
      ruleId: 'cooler-height',
      category: { ar: 'خلوص مبرد المعالج', en: 'CPU Cooler Clearance' },
      status: 'incompatible',
      summary: {
        ar: `ارتفاع المبرد (${cooler.heightMm}mm) يتجاوز عرض الصندوق (${pcCase.maxCoolerHeightMm}mm).`,
        en: `Air cooler height (${cooler.heightMm}mm) exceeds case limit (${pcCase.maxCoolerHeightMm}mm).`,
      },
      explanation: { ar: 'لن يُغلق الغطاء الجانبي للصندوق بسبب اصطدامه بأعلى المبرد.', en: 'The side panel will not close over the top of the tower heatsink.' },
    });
  } else if (cooler.type === 'AIO' && cooler.radiatorMm && !pcCase.supportedRadiatorsMm.includes(cooler.radiatorMm)) {
    checks.push({
      ruleId: 'cooler-rad',
      category: { ar: 'مشعاع التبريد المائي', en: 'AIO Radiator Clearance' },
      status: 'incompatible',
      summary: {
        ar: `الصندوق لا يدعم مشعاع مقاس ${cooler.radiatorMm}mm (المدعوم: ${pcCase.supportedRadiatorsMm.join('/')}mm).`,
        en: `Case does not support a ${cooler.radiatorMm}mm radiator (supports: ${pcCase.supportedRadiatorsMm.join('/')}mm).`,
      },
      explanation: { ar: 'طول المشعاع المائي أكبر من مواضع التثبيت المتوفرة في الصندوق.', en: 'Radiator length exceeds available top/front mounting zones.' },
    });
  } else if (cooler.maxTdpWatts < cpu.tdpWatts) {
    checks.push({
      ruleId: 'cooler-tdp',
      category: { ar: 'كفاءة التبريد', en: 'Cooler Thermal Capacity' },
      status: 'warning',
      summary: { ar: `قدرة المبرد (${cooler.maxTdpWatts}W) أقل من استهلاك المعالج تحت الحمل (${cpu.tdpWatts}W).`, en: `Cooler rating (${cooler.maxTdpWatts}W) is below CPU load TDP (${cpu.tdpWatts}W).` },
      explanation: { ar: 'سيعمل المعالج لكن قد ترتفع حرارته ويحدث اختناق حراري تحت الضغط المستمر.', en: 'System will boot, but CPU may thermal-throttle under sustained load.' },
    });
  } else {
    checks.push({
      ruleId: 'cooler-ok',
      category: { ar: 'مبرد المعالج', en: 'CPU Cooler' },
      status: 'compatible',
      summary: { ar: 'المبرد متوافق مع المقبس والصندوق والقدرة الحرارية للمعالج.', en: 'Cooler matches socket mounting, case clearance, and CPU thermal load.' },
      explanation: { ar: 'توافق كامل للمقاسات والأقواس.', en: 'Full mechanical and thermal compatibility.' },
    });
  }

  // 6. Storage M.2 Protocol / Keying / SATA
  if (storage.interfaceType === 'M.2-SATA') {
    const hasSataM2 = mb.m2Slots.some((s) => s.supportsSata);
    if (!hasSataM2) {
      checks.push({
        ruleId: 'storage-m2-proto',
        category: { ar: 'التخزين وبروتوكول M.2', en: 'Storage & M.2 Protocol' },
        status: 'incompatible',
        summary: {
          ar: 'قرص M.2 SATA غير مدعوم: فتحات M.2 في هذه اللوحة تدعم NVMe (PCIe) فقط.',
          en: 'M.2 SATA drive unsupported: this motherboard’s M.2 slots support NVMe (PCIe) only.',
        },
        explanation: { ar: 'رغم تشابه الشكل الفيزيائي، كثير من اللوحات الحديثة ألغت دعم بروتوكول SATA داخل فتحات M.2.', en: 'Despite similar physical form factor, many modern boards wire M.2 slots exclusively to PCIe NVMe.' },
      });
    } else {
      checks.push({
        ruleId: 'storage-ok',
        category: { ar: 'التخزين وبروتوكول M.2', en: 'Storage' },
        status: 'compatible',
        summary: { ar: 'اللوحة الأم تدعم بروتوكول M.2 SATA المختار.', en: 'Motherboard M.2 slot supports SATA mode.' },
        explanation: { ar: 'قد يتشارك منفذ M.2 SATA المسار مع أحد منافذ SATA التقليدية.', en: 'Note that using M.2 SATA may disable one standard SATA port.' },
      });
    }
  } else if (storage.interfaceType === 'M.2-NVMe') {
    const maxM2Gen = Math.min(cpu.pcieGen, Math.max(...mb.m2Slots.map((s) => s.pcieGen)));
    if (storage.pcieGen && storage.pcieGen > maxM2Gen) {
      checks.push({
        ruleId: 'storage-pcie-gen',
        category: { ar: 'التخزين وبروتوكول M.2', en: 'NVMe Storage & PCIe' },
        status: 'warning',
        summary: {
          ar: `القرص متوافق لكنه سيعمل بسرعة PCIe ${maxM2Gen}.0 بدلاً من PCIe ${storage.pcieGen}.0.`,
          en: `NVMe drive is compatible but capped at platform PCIe ${maxM2Gen}.0 speed instead of PCIe ${storage.pcieGen}.0.`,
        },
        explanation: { ar: 'أقراص NVMe متوافقة خلفياً عبر أجيال PCIe لكنها تلتزم بأقصى سرعة مشتركة للمعالج واللوحة.', en: 'NVMe drives are backward-compatible across PCIe generations at the shared CPU/motherboard link speed.' },
      });
    } else {
      checks.push({
        ruleId: 'storage-ok',
        category: { ar: 'التخزين وبروتوكول M.2', en: 'Storage' },
        status: 'compatible',
        summary: { ar: 'توافق كامل لقرص M.2 NVMe مع فتحة اللوحة الأم.', en: 'Full M.2 NVMe compatibility with motherboard slot.' },
        explanation: { ar: 'الشق M-Key وجيل PCIe متوافقان بالكامل.', en: 'M-Key and PCIe generation match.' },
      });
    }
  } else {
    checks.push({
      ruleId: 'storage-sata-ok',
      category: { ar: 'التخزين (SATA)', en: 'Storage (SATA)' },
      status: 'compatible',
      summary: { ar: `متوافق عبر أحد منافذ SATA (${mb.sataPorts} متوفرة).`, en: `Compatible via standard SATA port (${mb.sataPorts} available).` },
      explanation: { ar: 'يتطلب كابل SATA Data للوحة وكابل SATA Power من مزود الطاقة.', en: 'Requires both SATA Data and PSU SATA Power cables.' },
    });
  }

  // 7. PSU Wattage & GPU Power Connectors
  const estimatedWatts = Math.round(cpu.tdpWatts + gpu.tdpWatts + 75);
  const recommendedMin = Math.max(gpu.recommendedPsuWatts, Math.ceil((estimatedWatts * 1.25) / 50) * 50);

  if (psu.wattage < recommendedMin) {
    checks.push({
      ruleId: 'psu-wattage',
      category: { ar: 'استطاعة مزود الطاقة', en: 'PSU Wattage & Headroom' },
      status: 'incompatible',
      summary: {
        ar: `استطاعة مزود الطاقة (${psu.wattage}W) غير كافية؛ يُوصى بـ ${recommendedMin}W على الأقل.`,
        en: `PSU wattage (${psu.wattage}W) is insufficient; at least ${recommendedMin}W is recommended.`,
      },
      explanation: {
        ar: `الاستهلاك التقديري تحت الحمل ~${estimatedWatts}W مع الحاجة لهامش أمان لقفزات الطاقة اللحظية للبطاقة.`,
        en: `Estimated peak system load is ~${estimatedWatts}W; adequate headroom is essential for transient GPU power spikes.`,
      },
    });
  } else if (gpu.powerConnector === '12v-2x6' && !psu.has12v2x6) {
    checks.push({
      ruleId: 'psu-connector',
      category: { ar: 'موصلات مزود الطاقة', en: 'PSU GPU Connectors' },
      status: 'warning',
      summary: {
        ar: 'مزود الطاقة لا يملك كابل 12V-2x6 أصلياً؛ سيتطلب محول PCIe المرفق مع البطاقة.',
        en: 'PSU lacks a native 12V-2x6 cable; requires GPU-supplied PCIe adapter.',
      },
      explanation: { ar: 'يفضل استخدام مزود ATX 3.0/3.1 بكابل 12V-2x6 مباشر لسلامة التوصيل.', en: 'A native ATX 3.0/3.1 12V-2x6 cable is cleaner and reduces adapter connection points.' },
    });
  } else {
    checks.push({
      ruleId: 'psu-ok',
      category: { ar: 'مزود الطاقة والموصلات', en: 'PSU Wattage & Connectors' },
      status: 'compatible',
      summary: { ar: `مزود الطاقة (${psu.wattage}W) كافٍ ويوفر الموصلات المطلوبة.`, en: `PSU (${psu.wattage}W) provides ample headroom and required connectors.` },
      explanation: { ar: `الاستهلاك المقدر ~${estimatedWatts}W ضمن النطاق المثالي للكفاءة.`, en: `Estimated load ~${estimatedWatts}W sits comfortably in the optimal efficiency band.` },
    });
  }

  const overallStatus: CompatStatus = checks.some((c) => c.status === 'incompatible')
    ? 'incompatible'
    : checks.some((c) => c.status === 'unknown')
      ? 'unknown'
      : checks.some((c) => c.status === 'warning')
        ? 'warning'
        : 'compatible';

  return { overallStatus, estimatedWatts, checks };
}

export function evaluateLaptopUpgrade(sel: LaptopUpgradeSelection): CompatibilityReport {
  const laptop = COMPAT_LAPTOPS.find((l) => l.id === sel.laptopModelId);
  const ram = LAPTOP_RAM_UPGRADES.find((r) => r.id === sel.ramUpgradeId);
  const ssd = LAPTOP_STORAGE_UPGRADES.find((s) => s.id === sel.storageUpgradeId);

  const checks: CompatCheckResult[] = [];
  if (!laptop || !ram || !ssd) {
    return { overallStatus: 'unknown', estimatedWatts: 0, checks: [] };
  }

  if (laptop.ramSoldered) {
    checks.push({
      ruleId: 'laptop-ram-soldered',
      category: { ar: 'ترقية ذاكرة المحمول', en: 'Laptop RAM Upgrade' },
      status: 'incompatible',
      summary: {
        ar: 'غير قابل للترقية: ذاكرة هذا المحمول ملحومة باللوحة الأم (Soldered LPDDR5X).',
        en: 'Not upgradeable: this laptop uses soldered LPDDR5X memory with zero SO-DIMM slots.',
      },
      explanation: {
        ar: 'الحواسيب فائقة النحافة تلحم الذاكرة لتوفير المساحة والطاقة؛ يجب اختيار السعة المطلوبة عند الشراء.',
        en: 'Thin-and-light designs solder memory for z-height and power efficiency; capacity is fixed at purchase.',
      },
    });
  } else if (ram.formFactor !== 'SO-DIMM') {
    checks.push({
      ruleId: 'laptop-ram-dimm',
      category: { ar: 'شكل الذاكرة', en: 'RAM Form Factor' },
      status: 'incompatible',
      summary: { ar: 'ذاكرة DIMM المكتبية لا تركب أبداً في الحاسوب المحمول.', en: 'Desktop DIMM sticks never fit in laptop SO-DIMM slots.' },
      explanation: { ar: 'الحواسيب المحمولة القابلة للترقية تتطلب شرائح SO-DIMM المدمجة.', en: 'Serviceable laptops require compact SO-DIMM modules.' },
    });
  } else if (ram.type !== laptop.ramType) {
    checks.push({
      ruleId: 'laptop-ram-gen',
      category: { ar: 'جيل الذاكرة', en: 'RAM Generation' },
      status: 'incompatible',
      summary: { ar: `عدم تطابق الجيل: المحمول يدعم ${laptop.ramType} فقط والمختار ${ram.type}.`, en: `Generation mismatch: laptop requires ${laptop.ramType}, selected ${ram.type}.` },
      explanation: { ar: 'DDR4 SO-DIMM و DDR5 SO-DIMM يختلفان في عدد الدبابيس وموضع الشق.', en: 'DDR4 (260-pin) and DDR5 (262-pin) SO-DIMMs are physically incompatible.' },
    });
  } else {
    checks.push({
      ruleId: 'laptop-ram-ok',
      category: { ar: 'ترقية ذاكرة المحمول', en: 'Laptop RAM Upgrade' },
      status: 'compatible',
      summary: { ar: `ترقية متوافقة: ${ram.name} متوافق مع فتحات ${laptop.ramType} SO-DIMM.`, en: `Compatible upgrade: ${ram.name} matches the laptop’s ${laptop.ramType} SO-DIMM slots.` },
      explanation: { ar: 'تذكر فصل البطارية الداخلية قبل تركيب الذاكرة.', en: 'Remember to disconnect the internal battery before installing RAM.' },
    });
  }

  if (ssd.formFactor === 'SATA-2.5' && !laptop.sataBay) {
    checks.push({
      ruleId: 'laptop-ssd-nosata',
      category: { ar: 'ترقية التخزين', en: 'Laptop Storage Upgrade' },
      status: 'incompatible',
      summary: { ar: 'لا توجد حجرة 2.5 بوصة في هذا الحاسوب المحمول.', en: 'This laptop does not include a 2.5-inch SATA drive bay.' },
      explanation: { ar: 'معظم الحواسيب المحمولة الحديثة تعتمد على فتحات M.2 NVMe فقط لتوفير المساحة للبطارية.', en: 'Modern laptops omit 2.5" SATA bays to maximize battery volume.' },
    });
  } else if (ssd.formFactor !== laptop.storageType) {
    checks.push({
      ruleId: 'laptop-ssd-length',
      category: { ar: 'مقاس قرص M.2', en: 'M.2 Physical Length' },
      status: 'incompatible',
      summary: {
        ar: `عدم تطابق المقاس: المحمول يدعم ${laptop.storageType} والمختار ${ssd.formFactor}.`,
        en: `Length mismatch: laptop bay requires ${laptop.storageType}, selected ${ssd.formFactor}.`,
      },
      explanation: { ar: 'أقراص M.2 2280 أطول (80مم) ولا تتسع في فتحات 2230 المدمجة (30مم).', en: '80mm M.2 2280 drives physically cannot fit in compact 30mm M.2 2230 slots.' },
    });
  } else {
    checks.push({
      ruleId: 'laptop-ssd-ok',
      category: { ar: 'ترقية التخزين', en: 'Laptop Storage Upgrade' },
      status: 'compatible',
      summary: { ar: `متوافق: ${ssd.name} يطابق فتحة ${laptop.storageType}.`, en: `Compatible: ${ssd.name} matches the ${laptop.storageType} bay.` },
      explanation: { ar: 'قم بأخذ نسخة احتياطية قبل الاستبدال أو استنساخ النظام.', en: 'Back up data or clone your OS before swapping the drive.' },
    });
  }

  const overallStatus: CompatStatus = checks.some((c) => c.status === 'incompatible')
    ? 'incompatible'
    : checks.some((c) => c.status === 'warning')
      ? 'warning'
      : 'compatible';

  return { overallStatus, estimatedWatts: 0, checks };
}
