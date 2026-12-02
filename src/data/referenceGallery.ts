import { BilingualText, ComponentSafetyClass } from '../types/hardware';

export interface AnnotatedHotspot {
  id: string;
  xPct: number; // 0..100
  yPct: number; // 0..100
  label: BilingualText;
  note: BilingualText;
}

export interface ReferencePhotoEntry {
  id: string;
  subject:
    | 'desktop'
    | 'laptop'
    | 'motherboard'
    | 'cpu'
    | 'gpu'
    | 'ram'
    | 'nvme_ssd'
    | 'psu'
    | 'hdd';
  title: BilingualText;
  localPath: string;
  sourceUrl: string;
  author: string;
  license: string;
  licenseUrl: string;
  isRealPhotograph: true;
  description: BilingualText;
  hotspots: AnnotatedHotspot[];
}

export interface PhysicalDimensionSpec {
  id: string;
  label: BilingualText;
  dimensionsMm: string;
  standardRef: string;
  safetyClass: ComponentSafetyClass;
  safetyNote: BilingualText;
}

/**
 * Verified real hardware photographs sourced from Wikimedia Commons under open
 * CC0 / CC BY 4.0 / CC BY-SA 4.0 licenses. Local files reside in /public/reference-photos/.
 */
export const REAL_REFERENCE_PHOTOS: ReferencePhotoEntry[] = [
  {
    id: 'desktop_interior',
    subject: 'desktop',
    title: {
      ar: 'صورة حقيقية: داخل صندوق ATX مكتبي مفتوح',
      en: 'Real Photo: Open ATX Desktop Case Interior',
    },
    localPath: '/reference-photos/desktop_interior.jpg',
    sourceUrl: 'https://commons.wikimedia.org/wiki/File:ATX_computer_case_-_left_-_2018-05-18.jpg',
    author: 'Bretwa',
    license: 'CC BY-SA 4.0',
    licenseUrl: 'https://creativecommons.org/licenses/by-sa/4.0',
    isRealPhotograph: true,
    description: {
      ar: 'تُظهر توزيع حجرة اللوحة الأم ATX، فتحة التركيب الخلفية للمبرد، حاضنة الأقراص الأمامية، وحجرة مزود الطاقة السفلية.',
      en: 'Shows standard ATX motherboard tray standoffs, CPU cooler backplate cutout, front drive cages, and lower PSU compartment.',
    },
    hotspots: [
      {
        id: 'atx-tray',
        xPct: 44,
        yPct: 38,
        label: { ar: 'صينية اللوحة الأم ATX', en: 'ATX Motherboard Tray' },
        note: { ar: 'فتحة خلفية للوصول إلى قاعدة مبرد المعالج + 9 مواضع دعائم نحاسية.', en: 'Rear CPU backplate cutout + 9 brass standoff mounting holes.' },
      },
      {
        id: 'rear-exhaust',
        xPct: 22,
        yPct: 32,
        label: { ar: 'مروحة الطرد الخلفية ودرع I/O', en: 'Rear Exhaust & I/O Cutout' },
        note: { ar: 'مخرج الهواء الساخن بجانب فتحة المنافذ الخلفية للوحة الأم.', en: 'Rear 120mm exhaust mount adjacent to the motherboard I/O cutout.' },
      },
      {
        id: 'psu-bay',
        xPct: 28,
        yPct: 80,
        label: { ar: 'حجرة مزود الطاقة (PSU)', en: 'Bottom PSU Bay' },
        note: { ar: 'سحب هواء مستقل من الأسفل عبر فلتر غبار.', en: 'Dedicated bottom-mounted ATX power supply bay with intake vent.' },
      },
      {
        id: 'drive-cage',
        xPct: 76,
        yPct: 68,
        label: { ar: 'حاضنة الأقراص 3.5" / 2.5"', en: '3.5" / 2.5" Drive Cage' },
        note: { ar: 'موضع أقراص HDD و SATA SSD خلف المراوح الأمامية.', en: 'HDD and SATA SSD drive cage directly behind front intake fans.' },
      },
    ],
  },
  {
    id: 'desktop_rear',
    subject: 'desktop',
    title: {
      ar: 'صورة حقيقية: الواجهة الخلفية لصندوق ATX',
      en: 'Real Photo: ATX Desktop Case Rear Panel',
    },
    localPath: '/reference-photos/desktop_rear.jpg',
    sourceUrl: 'https://commons.wikimedia.org/wiki/File:ATX_computer_case_-_back_-_2018-03-18.jpg',
    author: 'Bretwa',
    license: 'CC BY-SA 4.0',
    licenseUrl: 'https://creativecommons.org/licenses/by-sa/4.0',
    isRealPhotograph: true,
    description: {
      ar: 'الواجهة الخلفية القياسية لصندوق Mid-Tower: فتحة I/O للوحة الأم، 7 فتحات توسعة PCIe، وفتحة مزود الطاقة ATX.',
      en: 'Standard Mid-Tower rear layout showing motherboard I/O shield cutout, 7 PCIe expansion brackets, and bottom PSU mount.',
    },
    hotspots: [
      {
        id: 'io-cutout',
        xPct: 36,
        yPct: 26,
        label: { ar: 'فتحة درع I/O', en: 'Motherboard I/O Cutout' },
        note: { ar: 'مقاس ATX قياسي 158.75 × 44.45 مم.', en: 'Standard ATX rear I/O shield aperture (158.75 × 44.45 mm).' },
      },
      {
        id: 'pcie-slots',
        xPct: 42,
        yPct: 58,
        label: { ar: '7 فتحات توسعة PCIe', en: '7× PCIe Expansion Brackets' },
        note: { ar: 'مخصصة لمخارج بطاقة الرسوميات وبطاقات التوسعة.', en: 'Dedicated brackets for GPU display outputs and expansion cards.' },
      },
      {
        id: 'psu-mount',
        xPct: 50,
        yPct: 84,
        label: { ar: 'فتحة مزود الطاقة الخلفية', en: 'Rear PSU Mounting Frame' },
        note: { ar: 'تثبيت بـ 4 مسامير قياسية ومقبس الطاقة IEC C14.', en: 'Standard 4-screw ATX PSU flange for AC inlet and rocker switch.' },
      },
    ],
  },
  {
    id: 'laptop_teardown',
    subject: 'laptop',
    title: {
      ar: 'صورة حقيقية: تفكيك داخلي لحاسوب محمول (ThinkPad X220)',
      en: 'Real Photo: Disassembled Laptop Internals (ThinkPad X220)',
    },
    localPath: '/reference-photos/laptop_teardown.jpg',
    sourceUrl: 'https://commons.wikimedia.org/wiki/File:Disassembled_Lenovo_ThinkPad_X220_motherboard_without_keyboard_bezel.jpg',
    author: 'Siarhei Besarab',
    license: 'CC BY-SA 4.0',
    licenseUrl: 'https://creativecommons.org/licenses/by-sa/4.0',
    isRealPhotograph: true,
    description: {
      ar: 'تخطيط فعلي للوحة أم حاسوب محمول مكشوفة: مروحة الطرد المركزية، أنبوب النحاس المسطح، بطاقة Wi-Fi بأسلاك الهوائي، وكابلات الشريط المسطح FFC.',
      en: 'Real exposed laptop system board showing radial blower fan, flattened copper heatpipe, wireless card coax leads, and FFC flat ribbons.',
    },
    hotspots: [
      {
        id: 'lap-blower',
        xPct: 24,
        yPct: 30,
        label: { ar: 'مروحة الطرد المركزية والمشتت النحاسي', en: 'Centrifugal Blower & Copper Heatpipe' },
        note: { ar: 'تسحب الهواء وتدفعه جانبياً عبر زعانف النحاس.', en: 'Pulls cool air and exhausts horizontally through copper fin stack.' },
      },
      {
        id: 'lap-pcb',
        xPct: 52,
        yPct: 48,
        label: { ar: 'اللوحة الأم غير المنتظمة للمحمول', en: 'Irregular Stepped Laptop PCB' },
        note: { ar: 'مصممة لتستغل كل مليمتر داخل الهيكل مع أغطية EMI معدنية.', en: 'Custom-cut PCB maximizing chassis volume with EMI shields.' },
      },
      {
        id: 'lap-wireless',
        xPct: 70,
        yPct: 62,
        label: { ar: 'منطقة التوسعة اللاسلكية وكابلات الهوائي', en: 'Wireless Expansion & Coax Antenna Leads' },
        note: { ar: 'أسلاك رفيعة ممتدة عبر المفصلة نحو هوائي الشاشة.', en: 'Micro-coax antenna leads routed through display hinge.' },
      },
    ],
  },
  {
    id: 'laptop_exterior',
    subject: 'laptop',
    title: {
      ar: 'صورة حقيقية: حاسوب محمول للأعمال (ThinkPad T470)',
      en: 'Real Photo: Business Laptop Exterior (ThinkPad T470)',
    },
    localPath: '/reference-photos/laptop_exterior.jpg',
    sourceUrl: 'https://commons.wikimedia.org/wiki/File:Lenovo_ThinkPad_T470.jpg',
    author: 'NickW1129',
    license: 'CC0',
    licenseUrl: 'http://creativecommons.org/publicdomain/zero/1.0/deed.en',
    isRealPhotograph: true,
    description: {
      ar: 'تصميم حاسوب أعمال عملي: لوحة مفاتيح Chiclet كاملة، TrackPoint أحمر، لوحة لمس دقيقة، ومفصلات شاشة معززة.',
      en: 'Enterprise business laptop proportions featuring full-travel chiclet keyboard, TrackPoint nub, precision trackpad, and reinforced display hinges.',
    },
    hotspots: [
      {
        id: 'lap-screen',
        xPct: 50,
        yPct: 28,
        label: { ar: 'شاشة غير لامعة + كاميرا علوية', en: 'Anti-Glare Display & Webcam Bezel' },
        note: { ar: 'موصولة داخلياً بكابل eDP عبر المفصلة.', en: 'Connected internally to the system board via eDP ribbon.' },
      },
      {
        id: 'lap-kb',
        xPct: 50,
        yPct: 68,
        label: { ar: 'لوحة المفاتيح و TrackPoint', en: 'Chiclet Keyboard & TrackPoint' },
        note: { ar: 'مفاتيح منخفضة الارتفاع مع مؤشر مركزي للأعمال.', en: 'Scissor-switch low-profile keycaps with tactile pointing stick.' },
      },
    ],
  },
  {
    id: 'motherboard_atx',
    subject: 'motherboard',
    title: {
      ar: 'صورة حقيقية: لوحة أم ATX كاملة (ASUS ROG Strix Z390-F)',
      en: 'Real Photo: Full ATX Motherboard (ASUS ROG Strix Z390-F)',
    },
    localPath: '/reference-photos/motherboard_atx.jpg',
    sourceUrl: 'https://commons.wikimedia.org/wiki/File:Asus-ROG-Strix-Z390-F-Gaming-Motherboard_20201120_DSC6025.jpg',
    author: 'PantheraLeo1359531',
    license: 'CC BY 4.0',
    licenseUrl: 'https://creativecommons.org/licenses/by/4.0',
    isRealPhotograph: true,
    description: {
      ar: 'منظر علوي عالي الدقة للوحة ATX القياسية (305 × 244 مم): مقبس LGA، دوائر VRM والمشتتات، 4 فتحات DIMM، فتحات PCIe المسلحة، ومشتت الشريحة.',
      en: 'High-resolution top-down view of a real 305 × 244 mm ATX board: LGA socket, VRM heatsinks & chokes, 4× DIMM slots, steel-reinforced PCIe x16, and PCH heatsink.',
    },
    hotspots: [
      {
        id: 'mb-vrm',
        xPct: 30,
        yPct: 22,
        label: { ar: 'مشتتات ودوائر الطاقة VRM', en: 'VRM Heatsinks & Power Phases' },
        note: { ar: 'ملفات Chokes ومكثفات صلبة تحول 12V إلى جهد المعالج.', en: 'Ferrite chokes, DrMOS stages & aluminum heatsinks regulating Vcore.' },
      },
      {
        id: 'mb-socket',
        xPct: 48,
        yPct: 26,
        label: { ar: 'مقبس المعالج (LGA Socket)', en: 'LGA CPU Socket & ILM' },
        note: { ar: 'آلية التثبيت المعدنية وذراع القفل.', en: 'Independent Loading Mechanism (ILM) and retention lever.' },
      },
      {
        id: 'mb-dimm',
        xPct: 72,
        yPct: 28,
        label: { ar: '4 فتحات DDR DIMM', en: '4× DDR DIMM Slots' },
        note: { ar: 'توزيع قناتي الذاكرة (A1/A2/B1/B2).', en: 'Dual-channel memory topology (populate A2/B2 first).' },
      },
      {
        id: 'mb-pcie',
        xPct: 40,
        yPct: 62,
        label: { ar: 'فتحة PCIe x16 المسلحة', en: 'Steel-Armored PCIe x16 Slot' },
        note: { ar: 'تغليف فولاذي لدعم وزن بطاقات الرسوميات الثقيلة.', en: 'Reinforced metal slot housing supporting heavy GPUs.' },
      },
      {
        id: 'mb-pch',
        xPct: 74,
        yPct: 74,
        label: { ar: 'مشتت شريحة اللوحة (Chipset / PCH)', en: 'Chipset (PCH) Heatsink' },
        note: { ar: 'يدير منافذ SATA و USB وخطوط PCIe الإضافية.', en: 'Passive aluminum heatsink cooling the platform controller hub.' },
      },
    ],
  },
  {
    id: 'cpu_lga_top',
    subject: 'cpu',
    title: {
      ar: 'صورة حقيقية: معالج مكتبي LGA 1700 من الأعلى (Core i7-12700K)',
      en: 'Real Photo: Desktop LGA 1700 CPU Top (Core i7-12700K)',
    },
    localPath: '/reference-photos/cpu_lga_top.jpg',
    sourceUrl: 'https://commons.wikimedia.org/wiki/File:Intel_CPU_Core_i7_12700K_Alder_Lake_top.jpg',
    author: 'Eric Gaba (Sting - fr:Sting)',
    license: 'CC BY-SA 4.0',
    licenseUrl: 'https://creativecommons.org/licenses/by-sa/4.0',
    isRealPhotograph: true,
    description: {
      ar: 'غطاء المشتت الحراري المدمج (IHS) المطلي بالنيكل، النقش الليزري، شقوق المحاذاة الجانبية، ومثلث Pin-1 الذهبي.',
      en: 'Nickel-plated copper IHS with laser-etched markings, keying edge notches, substrate SMD pads, and Pin-1 orientation triangle.',
    },
    hotspots: [
      {
        id: 'cpu-ihs',
        xPct: 50,
        yPct: 48,
        label: { ar: 'الموزع الحراري المدمج (IHS)', en: 'Integrated Heat Spreader (IHS)' },
        note: { ar: 'ينقل الحرارة من شريحة السيليكون الداخلية إلى قاعدة المبرد.', en: 'Nickel-plated copper lid protecting and spreading heat from the silicon die.' },
      },
      {
        id: 'cpu-notch',
        xPct: 16,
        yPct: 32,
        label: { ar: 'شق المحاذاة الجانبي', en: 'LGA Alignment Key Notch' },
        note: { ar: 'يمنع تركيب المعالج بزاوية خاطئة داخل المقبس.', en: 'Physical poka-yoke cutout preventing rotated insertion.' },
      },
      {
        id: 'cpu-pin1',
        xPct: 22,
        yPct: 86,
        label: { ar: 'مثلث Pin-1 الذهبي', en: 'Gold Pin-1 Orientation Triangle' },
        note: { ar: 'يُطابق مع العلامة المماثلة في زاوية مقبس اللوحة الأم.', en: 'Aligns directly with the socket Pin-1 corner marker.' },
      },
    ],
  },
  {
    id: 'cpu_lga_bottom',
    subject: 'cpu',
    title: {
      ar: 'صورة حقيقية: أسفل معالج LGA — مصفوفة نقاط التلامس الذهبية',
      en: 'Real Photo: Desktop LGA CPU Underside Gold Contact Pads',
    },
    localPath: '/reference-photos/cpu_lga_bottom.jpg',
    sourceUrl: 'https://commons.wikimedia.org/wiki/File:Intel_CPU_Core_i7_6700K_Skylake_bottom.jpg',
    author: 'Eric Gaba (Sting - fr:Sting)',
    license: 'CC BY-SA 4.0',
    licenseUrl: 'https://creativecommons.org/licenses/by-sa/4.0',
    isRealPhotograph: true,
    description: {
      ar: 'مصفوفة نقاط التلامس المسطحة (Land Grid Array) مع تجويف مركزي مملوء بمكثفات SMD الدقيقة لفصل الضوضاء الكهربائية.',
      en: 'Flat gold LGA contact pad matrix surrounding the central cavity populated with micro-SMD MLCC decoupling capacitors.',
    },
    hotspots: [
      {
        id: 'lga-pads',
        xPct: 26,
        yPct: 50,
        label: { ar: 'نقاط التلامس الذهبية (LGA Pads)', en: 'Gold LGA Contact Pads' },
        note: { ar: 'تلامس دبابيس المقبس الزنبركية في اللوحة الأم بدون دبابيس على المعالج.', en: 'Flat gold lands mating with spring-loaded pins inside the motherboard socket.' },
      },
      {
        id: 'lga-caps',
        xPct: 50,
        yPct: 50,
        label: { ar: 'مكثفات SMD المركزية', en: 'Central MLCC Decoupling Array' },
        note: { ar: 'تُثبّت استقرار جهد المعالج عند الترددات العالية جداً.', en: 'Ultra-low-ESL ceramic capacitors stabilizing high-frequency Vcore delivery.' },
      },
    ],
  },
  {
    id: 'gpu_modern',
    subject: 'gpu',
    title: {
      ar: 'صورة حقيقية: بطاقة رسوميات ثلاثية المراوح (Sapphire RX 7900 XTX)',
      en: 'Real Photo: Dedicated Triple-Fan GPU (Sapphire RX 7900 XTX)',
    },
    localPath: '/reference-photos/gpu_modern.jpg',
    sourceUrl: 'https://commons.wikimedia.org/wiki/File:Sapphire_AMD_Radeon_RX_7900_XTX.jpg',
    author: 'Geni',
    license: 'CC BY-SA 4.0',
    licenseUrl: 'https://creativecommons.org/licenses/by-sa/4.0',
    isRealPhotograph: true,
    description: {
      ar: 'غطاء تبريد صناعي بـ 3 مراوح محورية ذات شفرات منحنية، زعانف مشتت ألمنيوم سميكة، وموصل PCIe x16 قياسي.',
      en: 'Modern triple-axial-fan cooler shroud, dense aluminum fin array underneath, and reinforced PCIe x16 interface.',
    },
    hotspots: [
      {
        id: 'gpu-fans',
        xPct: 50,
        yPct: 50,
        label: { ar: '3 مراوح محورية عالية الضغط الساكن', en: '3× Axial High-Static-Pressure Fans' },
        note: { ar: 'تدفع الهواء عبر زعانف المشتت الأفقية أو العمودية.', en: 'Push airflow across the multi-heatpipe heatsink fin stack.' },
      },
      {
        id: 'gpu-io',
        xPct: 12,
        yPct: 52,
        label: { ar: 'حامل المخارج الخلفية I/O', en: 'Stainless Rear I/O Bracket' },
        note: { ar: 'منافذ DisplayPort و HDMI مع فتحات تهوية.', en: 'DisplayPort / HDMI outputs with stamped exhaust slots.' },
      },
    ],
  },
  {
    id: 'ram_ddr5',
    subject: 'ram',
    title: {
      ar: 'صورة حقيقية: شرائح ذاكرة DDR5 مكشوفة (DIMM و SO-DIMM)',
      en: 'Real Photo: Bare PCB DDR5 Modules (Desktop DIMM & Laptop SO-DIMM)',
    },
    localPath: '/reference-photos/ram_ddr5.jpg',
    sourceUrl: 'https://commons.wikimedia.org/wiki/File:SK_Hynix_DDR5_form_factors.jpg',
    author: '4300streetcar',
    license: 'CC BY 4.0',
    licenseUrl: 'https://creativecommons.org/licenses/by/4.0',
    isRealPhotograph: true,
    description: {
      ar: 'تُظهر لوحة PCB المكشوفة بدون مشتت: شرائح DRAM ICs، شريحة تنظيم الطاقة PMIC المدمجة على DDR5، وشق المحاذاة في الأسنان الذهبية.',
      en: 'Bare PCB DDR5 form factors showing individual DRAM IC packages, onboard PMIC power regulator, SMD resistors, and keyed gold edge fingers.',
    },
    hotspots: [
      {
        id: 'ram-ics',
        xPct: 32,
        yPct: 45,
        label: { ar: 'شرائح الذاكرة DRAM ICs', en: 'BGA DRAM IC Packages' },
        note: { ar: 'تخزن البيانات مؤقتاً بسرعة عالية وتتصل بقناتي DDR5 الفرعيتين.', en: 'High-speed volatile DRAM dies connected to dual 32-bit sub-channels.' },
      },
      {
        id: 'ram-pmic',
        xPct: 50,
        yPct: 45,
        label: { ar: 'منظم الطاقة المدمج (PMIC)', en: 'On-Module PMIC Regulator' },
        note: { ar: 'ميزة أساسية في DDR5 لنقل تنظيم الجهد 1.1V إلى شريحة الذاكرة نفسها.', en: 'DDR5 moves 1.1V power management directly onto the DIMM PCB.' },
      },
    ],
  },
  {
    id: 'nvme_ssd',
    subject: 'nvme_ssd',
    title: {
      ar: 'صورة حقيقية: قرص M.2 2280 NVMe SSD',
      en: 'Real Photo: M.2 2280 NVMe Solid State Drive',
    },
    localPath: '/reference-photos/nvme_ssd.jpg',
    sourceUrl: 'https://commons.wikimedia.org/wiki/File:1TB_2280_NVME_SSD.jpg',
    author: 'User5515',
    license: 'CC0',
    licenseUrl: 'http://creativecommons.org/publicdomain/zero/1.0/deed.en',
    isRealPhotograph: true,
    description: {
      ar: 'قرص M.2 2280 قياسي (22 × 80 مم): موصل M-Key بأسنان ذهبية، شريحة المتحكم، شرائح NAND Flash، ونصف دائرة المسمار الخلفي.',
      en: 'Standard 22 × 80 mm M.2 NVMe drive displaying M-Key gold edge connector, controller/NAND layout, and rear semicircular standoff cutout.',
    },
    hotspots: [
      {
        id: 'nvme-mkey',
        xPct: 14,
        yPct: 50,
        label: { ar: 'موصل M-Key PCIe x4', en: 'M-Key PCIe x4 Edge Connector' },
        note: { ar: 'شق واحد للاتصال المباشر بـ 4 خطوط PCIe.', en: 'Single M-key notch for direct 4-lane PCIe NVMe interface.' },
      },
      {
        id: 'nvme-screw',
        xPct: 90,
        yPct: 50,
        label: { ar: 'ثقب مسمار التثبيت 2280', en: '2280 Standoff Mounting Cutout' },
        note: { ar: 'حلقة تأريض نحاسية لمسمار M2 الصغير.', en: 'Grounded copper semicircle secured by an M2 standoff screw.' },
      },
    ],
  },
  {
    id: 'psu_modular',
    subject: 'psu',
    title: {
      ar: 'صورة حقيقية: مزود طاقة ATX معياري بالكامل (Fully Modular PSU)',
      en: 'Real Photo: Fully Modular ATX Power Supply Unit',
    },
    localPath: '/reference-photos/psu_modular.jpg',
    sourceUrl: 'https://commons.wikimedia.org/wiki/File:Full_modular_ATX_power_supply_unit.jpg',
    author: 'Project Kei',
    license: 'CC BY-SA 4.0',
    licenseUrl: 'https://creativecommons.org/licenses/by-sa/4.0',
    isRealPhotograph: true,
    description: {
      ar: 'واجهة الموصلات المعيارية المطبوعة بوضوح (24-Pin ATX، CPU 8-Pin، PCIe، و SATA/Peripheral) — لا تخلط أبداً كابلات مزودات مختلفة!',
      en: 'Clearly silkscreened modular DC output sockets (24-pin ATX, CPU/PCIe 8-pin, SATA/Peripheral). Never mix modular cables across PSU brands/models.',
    },
    hotspots: [
      {
        id: 'psu-24',
        xPct: 30,
        yPct: 50,
        label: { ar: 'مخرج 24-Pin ATX للوحة الأم', en: '24-Pin Motherboard Socket' },
        note: { ar: 'ينقسم غالباً إلى 18+10 بن من جهة مزود الطاقة.', en: 'Typically split into 18+10 pin PSU-side headers.' },
      },
      {
        id: 'psu-pcie',
        xPct: 68,
        yPct: 45,
        label: { ar: 'مخارج CPU 8-Pin و PCIe', en: 'CPU / PCIe 8-Pin Headers' },
        note: { ar: 'توزيع خط +12V عالي التيار للمعالج والبطاقة.', en: 'High-current +12V rail outputs for EPS CPU & GPU power.' },
      },
    ],
  },
  {
    id: 'hdd_internal',
    subject: 'hdd',
    title: {
      ar: 'صورة حقيقية: داخل قرص ميكانيكي HDD — الأطباق المغناطيسية وذراع القراءة',
      en: 'Real Photo: Opened Mechanical HDD Platters & Actuator Arm',
    },
    localPath: '/reference-photos/hdd_internal.jpg',
    sourceUrl: 'https://commons.wikimedia.org/wiki/File:Actuator_arm_assembly_of_a_hard_disk_drive.jpg',
    author: 'Mk2010',
    license: 'CC BY 4.0',
    licenseUrl: 'https://creativecommons.org/licenses/by/4.0',
    isRealPhotograph: true,
    description: {
      ar: 'مختوم مصنعياً (غرفة نظيفة فقط): تُظهر الصورة الأطباق المغناطيسية المرآوية، محور الدوران، ذراع التحريك الصوتي (Voice Coil Actuator) ورؤوس القراءة/الكتابة.',
      en: 'Factory-sealed cleanroom assembly only: shows mirror magnetic platters, spindle hub, voice-coil actuator arm, and microscopic read/write heads.',
    },
    hotspots: [
      {
        id: 'hdd-platter',
        xPct: 58,
        yPct: 48,
        label: { ar: 'الأطباق المغناطيسية ومحور الدوران', en: 'Magnetic Platters & Spindle Hub' },
        note: { ar: 'تدور بسرعة 5400 إلى 7200 دورة/دقيقة؛ ذرة غبار واحدة تتلف السطح.', en: 'Spin at 5,400–7,200 RPM; microscopic dust causes immediate head crash.' },
      },
      {
        id: 'hdd-arm',
        xPct: 28,
        yPct: 64,
        label: { ar: 'ذراع المحرك ورؤوس القراءة/الكتابة', en: 'Actuator Arm & Read/Write Heads' },
        note: { ar: 'تطفو الرؤوس على مسافة نانومترية فوق الطبق الدوار.', en: 'Voice-coil driven arm floating nanometers above the spinning platter.' },
      },
    ],
  },
];

/**
 * Physical real-world dimensions (millimeters) & serviceability / safety classifications
 * for honest engineering inspection across explorers and the component library.
 */
export const PHYSICAL_DIMENSION_SPECS: Record<string, PhysicalDimensionSpec> = {
  desktop: {
    id: 'desktop',
    label: { ar: 'صندوق ATX Mid-Tower قياسي', en: 'Standard ATX Mid-Tower Desktop' },
    dimensionsMm: '450 × 215 × 465 mm',
    standardRef: 'ATX Form Factor',
    safetyClass: 'user-serviceable',
    safetyNote: {
      ar: 'قابل للصيانة والترقية بالكامل بعد فصل الكهرباء وتفريغ الشحنة (ESD).',
      en: 'Fully user-serviceable & upgradeable after AC disconnect and ESD grounding.',
    },
  },
  laptop: {
    id: 'laptop',
    label: { ar: 'حاسوب محمول 15–16 بوصة', en: '15–16" Laptop Assembly' },
    dimensionsMm: '358 × 248 × 19.5 mm',
    standardRef: 'Notebook Clamshell',
    safetyClass: 'technician-caution',
    safetyNote: {
      ar: 'يتطلب فصل البطارية الداخلية أولاً؛ راجع دليل الخدمة الرسمي للمصنع.',
      en: 'Disconnect internal Li-Po battery first; follow OEM service manual.',
    },
  },
  motherboard: {
    id: 'motherboard',
    label: { ar: 'لوحة أم قياسية (ATX / mATX / ITX)', en: 'Motherboard (ATX / mATX / ITX)' },
    dimensionsMm: '305 × 244 mm (ATX) · 244 × 244 mm (mATX) · 170 × 170 mm (ITX)',
    standardRef: 'Intel ATX 2.2 / Mini-ITX',
    safetyClass: 'user-serviceable',
    safetyNote: {
      ar: 'حساسة للكهرباء الساكنة ودبابيس المقبس؛ أمسكها من الحواف فقط.',
      en: 'ESD-sensitive PCB & fragile LGA socket pins; handle by edges only.',
    },
  },
  cpu: {
    id: 'cpu',
    label: { ar: 'معالج مكتبي LGA 1700 / PGA', en: 'Desktop CPU Package (LGA / PGA)' },
    dimensionsMm: '45.0 × 37.5 × 4.4 mm (LGA1700)',
    standardRef: 'Socket LGA1700 / AM4 PGA',
    safetyClass: 'factory-sealed-cutaway',
    safetyNote: {
      ar: 'مختوم مصنعياً (فتح الغطاء IHS للعرض التعليمي فقط — لا تقم بالـ Delidding في الصيانة العادية).',
      en: 'Factory-Sealed IHS — Layer Teardown is an Educational Cutaway Only (never delid during standard IT service).',
    },
  },
  gpu: {
    id: 'gpu',
    label: { ar: 'بطاقة رسوميات ثلاثية المراوح', en: 'Triple-Fan Dedicated GPU' },
    dimensionsMm: '304 × 137 × 61 mm (2.5–3 Slot)',
    standardRef: 'PCIe 4.0/5.0 x16 CEM',
    safetyClass: 'technician-caution',
    safetyNote: {
      ar: 'فك المشتت واللوحة الخلفية يتطلب مهارة فني واستبدال الوسادات والمعجون الحراري بدقة.',
      en: 'Technician Caution: cooler disassembly requires exact thermal pad thickness & torque balance.',
    },
  },
  ram: {
    id: 'ram',
    label: { ar: 'ذاكرة DDR5 / DDR4 DIMM', en: 'DDR5 / DDR4 Desktop DIMM' },
    dimensionsMm: '133.35 × 31.25–42.0 × 7.5 mm',
    standardRef: 'JEDEC 288-Pin DIMM',
    safetyClass: 'user-serviceable',
    safetyNote: {
      ar: 'قابلة للاستبدال بسهولة؛ نزع المشتت المعدني للعرض التعليمي فقط لأنه قد يتلف شرائح DRAM الملتصقة.',
      en: 'User-replaceable module; heatspreader removal shown for education only (prying glued spreaders risks tearing DRAM ICs).',
    },
  },
  sodimm: {
    id: 'sodimm',
    label: { ar: 'ذاكرة محمول SO-DIMM', en: 'Laptop 262-Pin SO-DIMM' },
    dimensionsMm: '69.6 × 30.0 × 3.8 mm',
    standardRef: 'JEDEC 262-Pin DDR5 SO-DIMM',
    safetyClass: 'user-serviceable',
    safetyNote: {
      ar: 'أدخلها بزاوية 30° واضغط برفق حتى تُغلق المشابك الجانبية بعد فصل البطارية.',
      en: 'Seat at 30° angle and press down until side latches click (battery disconnected).',
    },
  },
  nvme_ssd: {
    id: 'nvme_ssd',
    label: { ar: 'قرص M.2 2280 NVMe SSD', en: 'M.2 2280 NVMe SSD' },
    dimensionsMm: '80.0 × 22.0 × 2.3 mm',
    standardRef: 'PCI-SIG M.2 Type 2280 M-Key',
    safetyClass: 'user-serviceable',
    safetyNote: {
      ar: 'قابل للترقية بسهولة؛ لا تنزع ملصق الجرافين الحراري لأنه يوزع الحرارة ويحفظ الضمان.',
      en: 'User-upgradeable; keep copper-graphene label intact for thermal spreading & warranty.',
    },
  },
  sata_ssd: {
    id: 'sata_ssd',
    label: { ar: 'قرص 2.5" SATA III SSD', en: '2.5" SATA III SSD' },
    dimensionsMm: '100.0 × 69.85 × 7.0 mm',
    standardRef: 'SFF-8223 (2.5" 7mm)',
    safetyClass: 'user-serviceable',
    safetyNote: {
      ar: 'موصل L-Key مزدوج (7-pin بيانات + 15-pin طاقة).',
      en: 'Standard L-keyed 7-pin SATA Data + 15-pin SATA Power connectors.',
    },
  },
  hdd: {
    id: 'hdd',
    label: { ar: 'قرص ميكانيكي 3.5" HDD', en: '3.5" Mechanical Hard Disk Drive' },
    dimensionsMm: '147.0 × 101.6 × 26.1 mm',
    standardRef: 'SFF-8301 (3.5" Desktop HDD)',
    safetyClass: 'factory-sealed-cutaway',
    safetyNote: {
      ar: 'مختوم مصنعياً — عرض الأطباق الداخلية تعليمي فقط! فتح القرص خارج غرفة نظيفة (ISO Class 5) يدمره فوراً.',
      en: 'Factory-Sealed — Educational Cutaway Only! Opening a real HDD outside an ISO Class 5 cleanroom destroys data permanently.',
    },
  },
  psu: {
    id: 'psu',
    label: { ar: 'مزود طاقة ATX 3.1 معياري', en: 'ATX 3.1 Modular Power Supply' },
    dimensionsMm: '160.0 × 150.0 × 86.0 mm',
    standardRef: 'Intel ATX 3.1 PSU',
    safetyClass: 'factory-sealed-cutaway',
    safetyNote: {
      ar: 'خطر صعقة كهربائية قاتلة! لا تفتح غطاء مزود الطاقة أبداً؛ المكثفات الرئيسية تحتفظ بجهد عالٍ حتى بعد الفصل.',
      en: 'LETHAL HIGH-VOLTAGE HAZARD! Never open a PSU enclosure; primary bulk capacitors store lethal charge even when unplugged.',
    },
  },
  cpu_cooler: {
    id: 'cpu_cooler',
    label: { ar: 'مبرد معالج هوائي مزدوج / AIO', en: 'Dual-Tower Air / 240mm AIO Cooler' },
    dimensionsMm: '125 × 135 × 158 mm (Tower)',
    standardRef: 'LGA1700 / AM5 Mount',
    safetyClass: 'user-serviceable',
    safetyNote: {
      ar: 'أزل الشريط البلاستيكي عن القاعدة النحاسية واربط المسامير بنمط متقاطع (X-Pattern).',
      en: 'Remove protective coldplate film and torque mounting screws evenly in an X-pattern.',
    },
  },
  case_fans: {
    id: 'case_fans',
    label: { ar: 'مروحة صندوق 120mm PWM', en: '120mm PWM Case Fan' },
    dimensionsMm: '120.0 × 120.0 × 25.0 mm',
    standardRef: '4-Pin PWM Fan Standard',
    safetyClass: 'user-serviceable',
    safetyNote: {
      ar: 'اتبع أسهم اتجاه تدفق الهواء على الإطار (الأمام إدخال، الخلف والأعلى طرد).',
      en: 'Follow molded airflow arrows on the frame (front intake, rear/top exhaust).',
    },
  },
  wifi_card: {
    id: 'wifi_card',
    label: { ar: 'بطاقة لاسلكية M.2 2230 Wi-Fi 6E', en: 'M.2 2230 Wi-Fi 6E / BT Card' },
    dimensionsMm: '30.0 × 22.0 × 2.4 mm',
    standardRef: 'M.2 Type 2230 A+E Key',
    safetyClass: 'technician-caution',
    safetyNote: {
      ar: 'موصلات الهوائي MHF4 دقيقة جداً؛ اضغط عليها عمودياً برفق ولا تسحب السلك نفسه.',
      en: 'MHF4 micro-coax snaps are fragile; seat straight down and never yank by the cable.',
    },
  },
  laptop_battery: {
    id: 'laptop_battery',
    label: { ar: 'بطارية داخلية Li-Po 72Wh', en: '72Wh Multi-Cell Li-Po Battery' },
    dimensionsMm: '275 × 82 × 7.5 mm',
    standardRef: '4-Cell 15.4V Li-Polymer',
    safetyClass: 'factory-sealed-cutaway',
    safetyNote: {
      ar: 'مختوم مصنعياً — خطر حريق حراري! لا تثقب أو تثني خلايا الليثيوم أبداً وافصل كابلها قبل أي صيانة.',
      en: 'Factory-Sealed — Thermal Runaway Hazard! Never bend, puncture, or open Li-Po cells; always disconnect JST plug first.',
    },
  },
  laptop_cooling: {
    id: 'laptop_cooling',
    label: { ar: 'وحدة تبريد المحمول النحاسية', en: 'Laptop Copper Heatpipe & Blower' },
    dimensionsMm: '235 × 95 × 11.5 mm',
    standardRef: 'OEM Thermal Module',
    safetyClass: 'technician-caution',
    safetyNote: {
      ar: 'اتبع أرقام المسامير المحفورة (1→4) عند الفك والتركيب وجدد المعجون الحراري دائماً.',
      en: 'Follow stamped screw torque sequence (1→4) and always replace dried thermal paste.',
    },
  },
  atx_24pin: {
    id: 'atx_24pin',
    label: { ar: 'موصل الطاقة الرئيسي 24-Pin ATX', en: '24-Pin ATX Mainboard Power Connector' },
    dimensionsMm: '51.6 × 10.0 × 13.0 mm (Plug)',
    standardRef: 'Intel ATX 3.1 / Molex Mini-Fit Jr.',
    safetyClass: 'user-serviceable',
    safetyNote: {
      ar: 'اضغط لسان القفل الجانبي دائماً عند الفصل وتأكد من إيقاف مزود الطاقة وفصل سلك الحائط.',
      en: 'Always depress the side retention clip when unplugging, with PSU switched OFF and AC unplugged.',
    },
  },
  eps_8pin: {
    id: 'eps_8pin',
    label: { ar: 'موصل طاقة المعالج 8-Pin EPS12V', en: '8-Pin EPS12V (4+4) CPU Power Connector' },
    dimensionsMm: '18.0 × 10.0 × 13.0 mm (Plug)',
    standardRef: 'SSI EPS12V 4+4 CPU Power',
    safetyClass: 'user-serviceable',
    safetyNote: {
      ar: 'لا تخلطه أبداً بكابل 6+2 PCIe الخاص ببطاقة الرسوميات لأن القطبية معكوسة!',
      en: 'Never confuse with 6+2-pin PCIe GPU power—their +12V and GND polarities are opposite!',
    },
  },
  pcie_gpu_power: {
    id: 'pcie_gpu_power',
    label: { ar: 'كابل طاقة البطاقة 12-Pin / 12V-2x6', en: 'GPU 12-Pin Micro-Fit / 12V-2x6 Power Cable' },
    dimensionsMm: '19.0 × 9.5 × 14.0 mm (Plug)',
    standardRef: 'PCI-SIG 12V-2x6 / NVIDIA 12-Pin FE',
    safetyClass: 'technician-caution',
    safetyNote: {
      ar: 'أدخله باستقامة كاملة حتى يختفي أي فراغ واترك ~35مم قبل الثني لمنع سخونة التلامس.',
      en: 'Seat straight and completely flush with ~35mm clearance before bending to prevent contact overheating.',
    },
  },
  sata_data: {
    id: 'sata_data',
    label: { ar: 'كابل بيانات SATA III (7-Pin)', en: '7-Pin Keyed SATA III Data Cable' },
    dimensionsMm: '14.5 × 4.2 mm (L-Keyed Plug)',
    standardRef: 'SATA-IO Rev 3.5 (6 Gbps)',
    safetyClass: 'user-serviceable',
    safetyNote: {
      ar: 'ينقل البيانات فقط؛ اضغط المشبك المعدني عند الفك ووصل كابل 15-pin SATA Power لتغذية القرص.',
      en: 'Data only—depress metal latch to remove and connect a separate 15-pin SATA Power cable from the PSU.',
    },
  },
};

export function getReferencePhotosForSubject(subject: string): ReferencePhotoEntry[] {
  const mapped =
    subject === 'sodimm'
      ? 'ram'
      : subject === 'sata_ssd'
        ? 'nvme_ssd'
        : subject === 'atx_24pin' || subject === 'eps_8pin' || subject === 'pcie_gpu_power'
          ? 'psu'
          : subject === 'pc_case' || subject === 'case_fans' || subject === 'sata_data'
            ? 'desktop'
            : subject === 'laptop_battery' || subject === 'laptop_cooling' || subject === 'laptop_display' || subject === 'wifi_card'
              ? 'laptop'
              : subject === 'vrm' || subject === 'chipset' || subject === 'cmos_battery' || subject === 'bios_chip'
                ? 'motherboard'
                : subject;

  const exact = REAL_REFERENCE_PHOTOS.filter((p) => p.subject === mapped);
  return exact.length > 0 ? exact : REAL_REFERENCE_PHOTOS;
}
