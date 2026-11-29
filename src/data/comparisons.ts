import { BilingualText } from '../types/hardware';

export interface HardwareComparisonPair {
  id: string;
  title: BilingualText;
  leftTitle: BilingualText;
  rightTitle: BilingualText;
  leftMesh: string;
  rightMesh: string;
  summary: BilingualText;
  rows: Array<{
    aspect: BilingualText;
    left: BilingualText;
    right: BilingualText;
  }>;
  disclaimer: BilingualText;
}

const DEFAULT_DISCLAIMER: BilingualText = {
  ar: 'الأداء الفعلي والتوافق يعتمدان دائماً على الطراز المحدد ومواصفات المصنّع الرسمية، وليس الفئة العامة وحدها.',
  en: 'Actual performance and compatibility always depend on exact product models and manufacturer specifications.',
};

export const HARDWARE_COMPARISONS: HardwareComparisonPair[] = [
  {
    id: 'desktop-vs-laptop-cpu',
    title: { ar: 'معالج مكتبي مقابل معالج محمول', en: 'Desktop CPU vs. Laptop CPU' },
    leftTitle: { ar: 'معالج مكتبي (Socketed LGA/PGA)', en: 'Desktop CPU (Socketed LGA/PGA)' },
    rightTitle: { ar: 'معالج محمول (BGA Soldered)', en: 'Laptop CPU (Soldered BGA)' },
    leftMesh: 'cpu',
    rightMesh: 'laptop_cpu',
    summary: {
      ar: 'المعالج المكتبي يُركب في مقبس ويملك ميزانية طاقة وتبريد عالية، بينما المعالج المحمول ملحوم ومصمم لكفاءة البطارية والمساحة.',
      en: 'Desktop CPUs sit in upgradeable sockets with generous thermal budgets; laptop CPUs are soldered (BGA) and tuned for power efficiency.',
    },
    rows: [
      { aspect: { ar: 'التثبيت والترقية', en: 'Mounting & Upgrade' }, left: { ar: 'مقبس قابل للاستبدال (LGA/PGA)', en: 'Socketed & replaceable' }, right: { ar: 'ملحوم باللوحة الأم (BGA)', en: 'Soldered (BGA), non-upgradeable' } },
      { aspect: { ar: 'الغطاء المعدني (IHS)', en: 'Heat Spreader (IHS)' }, left: { ar: 'يملك غطاء IHS معدني واقٍ', en: 'Integrated metal IHS' }, right: { ar: 'شريحة سيليكون مكشوفة (Bare Die)', en: 'Exposed bare silicon die' } },
      { aspect: { ar: 'نطاق الطاقة (TDP)', en: 'Typical Power Envelope' }, left: { ar: '65W – 170W+', en: '65W – 170W+' }, right: { ar: '15W – 55W (حتى 100W في الألعاب)', en: '15W – 55W (higher bursts in gaming)' } },
    ],
    disclaimer: DEFAULT_DISCLAIMER,
  },
  {
    id: 'desktop-vs-laptop-gpu',
    title: { ar: 'بطاقة رسوميات مكتبية مقابل محمولة', en: 'Desktop GPU vs. Laptop GPU' },
    leftTitle: { ar: 'بطاقة شاشة مكتبية (PCIe Card)', en: 'Desktop GPU (PCIe Expansion Card)' },
    rightTitle: { ar: 'معالج رسومي محمول (Mobile dGPU)', en: 'Laptop Dedicated GPU (Onboard Die)' },
    leftMesh: 'gpu',
    rightMesh: 'laptop_cooling',
    summary: {
      ar: 'حتى عند تشابه الاسم التسويقي، تختلف بطاقة المحمول عن المكتبية في استهلاك الطاقة والتبريد وغالباً في عدد الأنوية وذاكرة VRAM.',
      en: 'Even with similar naming, laptop GPUs differ from desktop cards in power limits (TGP), cooling, and often die/VRAM specs.',
    },
    rows: [
      { aspect: { ar: 'قابلية الاستبدال', en: 'Replaceability' }, left: { ar: 'قابلة للترقية عبر فتحة PCIe x16', en: 'Upgradeable via PCIe x16' }, right: { ar: 'ملحومة على اللوحة الأم', en: 'Soldered onto laptop motherboard' } },
      { aspect: { ar: 'استهلاك الطاقة', en: 'Power Budget' }, left: { ar: '150W – 450W+', en: '150W – 450W+' }, right: { ar: '35W – 175W (حسب التبريد)', en: '35W – 175W (chassis-limited)' } },
      { aspect: { ar: 'التبريد', en: 'Cooling Assembly' }, left: { ar: 'مشتت ضخم بمروحتين أو 3 مراوح', en: 'Large dual/triple-fan heatsink' }, right: { ar: 'أنابيب حرارية مشتركة أو غرفة بخار', en: 'Shared heatpipes or vapor chamber' } },
    ],
    disclaimer: DEFAULT_DISCLAIMER,
  },
  {
    id: 'dimm-vs-sodimm',
    title: { ar: 'ذاكرة DIMM مقابل SO-DIMM', en: 'DIMM vs. SO-DIMM' },
    leftTitle: { ar: 'DIMM (للحاسوب المكتبي)', en: 'Desktop DIMM' },
    rightTitle: { ar: 'SO-DIMM (للمحمول)', en: 'Laptop SO-DIMM' },
    leftMesh: 'ram',
    rightMesh: 'sodimm',
    summary: {
      ar: 'كلاهما يؤدي نفس الوظيفة لكنهما مختلفان في الطول وطريقة التركيب وعدد الدبابيس ولا يتبادلان.',
      en: 'Both serve as system memory but differ in length, mounting angle, and pin count; never interchangeable.',
    },
    rows: [
      { aspect: { ar: 'الطول التقريبي', en: 'Approximate Length' }, left: { ar: '~133.35 مم', en: '~133.35 mm' }, right: { ar: '~69.6 مم (نصف الطول)', en: '~69.6 mm (half length)' } },
      { aspect: { ar: 'طريقة التركيب', en: 'Insertion Angle' }, left: { ar: 'عمودي مباشر داخل الفتحة', en: 'Straight vertical push' }, right: { ar: 'بزاوية 30° ثم ضغط للأسفل', en: '30° angle then press flat' } },
      { aspect: { ar: 'عدد الدبابيس (DDR5)', en: 'Pin Count (DDR5)' }, left: { ar: '288-pin', en: '288-pin' }, right: { ar: '262-pin', en: '262-pin' } },
    ],
    disclaimer: DEFAULT_DISCLAIMER,
  },
  {
    id: 'ddr4-vs-ddr5',
    title: { ar: 'ذاكرة DDR4 مقابل DDR5', en: 'DDR4 vs. DDR5' },
    leftTitle: { ar: 'DDR4 SDRAM', en: 'DDR4 SDRAM' },
    rightTitle: { ar: 'DDR5 SDRAM', en: 'DDR5 SDRAM' },
    leftMesh: 'ram',
    rightMesh: 'ram_ddr5',
    summary: {
      ar: 'DDR5 تقدم عرض نطاق أعلى وإدارة طاقة مدمجة (PMIC) وتصحيحاً داخلياً On-Die ECC، لكنها تتطلب لوحة ومعالجاً داعمين.',
      en: 'DDR5 delivers higher bandwidth, onboard PMIC, and On-Die ECC, requiring a DDR5-compatible platform.',
    },
    rows: [
      { aspect: { ar: 'التردد القياسي', en: 'Typical Speeds' }, left: { ar: '2133 – 3600+ MT/s', en: '2133 – 3600+ MT/s' }, right: { ar: '4800 – 6400+ MT/s', en: '4800 – 6400+ MT/s' } },
      { aspect: { ar: 'الجهد القياسي', en: 'Base Voltage' }, left: { ar: '1.2V', en: '1.2V' }, right: { ar: '1.1V (مع PMIC على الشريحة)', en: '1.1V (with on-DIMM PMIC)' } },
      { aspect: { ar: 'التوافق الفيزيائي', en: 'Physical Keying' }, left: { ar: 'شق خاص بـ DDR4', en: 'DDR4-specific notch' }, right: { ar: 'شق مختلف كلياً عن DDR4', en: 'Incompatible notch position' } },
    ],
    disclaimer: DEFAULT_DISCLAIMER,
  },
  {
    id: 'hdd-vs-sata-vs-nvme',
    title: { ar: 'HDD مقابل SATA SSD مقابل NVMe SSD', en: 'HDD vs. SATA SSD vs. NVMe SSD' },
    leftTitle: { ar: 'القرص الميكانيكي (HDD)', en: 'Mechanical HDD' },
    rightTitle: { ar: 'قرص M.2 NVMe SSD', en: 'M.2 NVMe SSD' },
    leftMesh: 'hdd',
    rightMesh: 'nvme_ssd',
    summary: {
      ar: 'HDD مثالي للأرشفة الضخمة بتكلفة منخفضة، و SATA SSD (~550 MB/s) يحيي الأجهزة القديمة، و NVMe SSD (3,500–7,000+ MB/s) هو الأسرع للنظام والتطبيقات.',
      en: 'HDD excels at cheap bulk archival; SATA SSD (~550 MB/s) revitalizes older PCs; NVMe SSD (3,500–7,000+ MB/s) leads for OS and heavy workloads.',
    },
    rows: [
      { aspect: { ar: 'الأجزاء المتحركة', en: 'Moving Parts' }, left: { ar: 'أقراص مغناطيسية دوارة (حساس للصدمات)', en: 'Spinning platters (shock sensitive)' }, right: { ar: 'شرائح فلاش NAND (صامت ومقاوم للصدمات)', en: 'Solid-state NAND flash (silent, durable)' } },
      { aspect: { ar: 'السرعة التقريبية', en: 'Typical Speed' }, left: { ar: '120–250 MB/s (و SATA SSD: ~550 MB/s)', en: '120–250 MB/s (SATA SSD: ~550 MB/s)' }, right: { ar: '3,500 – 7,000+ MB/s (PCIe 3/4/5)', en: '3,500 – 7,000+ MB/s (PCIe 3/4/5)' } },
      { aspect: { ar: 'التوصيل', en: 'Cabling' }, left: { ar: 'كابل SATA Data + كابل SATA Power', en: 'SATA Data + SATA Power cables' }, right: { ar: 'مباشرة في فتحة M.2 دون كابلات', en: 'Direct M.2 slot, zero cables' } },
    ],
    disclaimer: DEFAULT_DISCLAIMER,
  },
  {
    id: 'sata-m2-vs-nvme-m2',
    title: { ar: 'SATA M.2 مقابل NVMe M.2', en: 'SATA M.2 vs. NVMe M.2' },
    leftTitle: { ar: 'M.2 SATA (B+M Key)', en: 'M.2 SATA (B+M Key)' },
    rightTitle: { ar: 'M.2 NVMe (M-Key)', en: 'M.2 NVMe (M-Key)' },
    leftMesh: 'sata_ssd',
    rightMesh: 'nvme_ssd',
    summary: {
      ar: 'يتشابهان في الحجم والشكل لكنهما يختلفان في البروتوكول والشق الفيزيائي والسرعة.',
      en: 'Same physical gum-stick footprint, but completely different protocols, keying, and speeds.',
    },
    rows: [
      { aspect: { ar: 'البروتوكول', en: 'Protocol' }, left: { ar: 'SATA AHCI (~550 MB/s حد أقصى)', en: 'SATA AHCI (~550 MB/s cap)' }, right: { ar: 'NVMe عبر خطوط PCIe x4', en: 'NVMe over PCIe x4 lanes' } },
      { aspect: { ar: 'المفتاح الفيزيائي', en: 'Edge Keying' }, left: { ar: 'غالباً B+M Key (شقان)', en: 'Usually B+M Key (two notches)' }, right: { ar: 'M-Key (شق واحد)', en: 'M-Key (single notch)' } },
    ],
    disclaimer: DEFAULT_DISCLAIMER,
  },
  {
    id: 'air-vs-liquid',
    title: { ar: 'التبريد الهوائي مقابل التبريد المائي (AIO)', en: 'Air Cooling vs. AIO Liquid Cooling' },
    leftTitle: { ar: 'مبرد هوائي برج (Air Tower)', en: 'Air Tower Cooler' },
    rightTitle: { ar: 'مبرد مائي مغلق (AIO Liquid)', en: 'AIO Liquid Cooler' },
    leftMesh: 'cpu_cooler',
    rightMesh: 'aio_cooler',
    summary: {
      ar: 'الهوائي يتميز بالبساطة والعمر الطويل، بينما AIO يوفر سعة حرارية عالية ومساحة مفتوحة حول الذاكرة.',
      en: 'Air coolers excel in long-term reliability; AIO coolers excel in peak thermal soak and clean RAM clearance.',
    },
    rows: [
      { aspect: { ar: 'نقاط العطل المحتملة', en: 'Failure Points' }, left: { ar: 'المروحة فقط (سهلة الاستبدال)', en: 'Fan only (easily replaced)' }, right: { ar: 'مضخة، تبخر سائل بطيء، مراوح', en: 'Pump wear, permeation, fans' } },
      { aspect: { ar: 'التوافق مع الصندوق', en: 'Clearance Factor' }, left: { ar: 'أقصى ارتفاع لمبرد المعالج (مم)', en: 'Max CPU cooler height (mm)' }, right: { ar: 'دعم مقاس المشعاع 240/360mm', en: 'Radiator mount support (240/360mm)' } },
    ],
    disclaimer: DEFAULT_DISCLAIMER,
  },
  {
    id: 'atx-vs-matx-vs-itx',
    title: { ar: 'مقاسات اللوحة الأم: ATX مقابل Micro-ATX مقابل Mini-ITX', en: 'ATX vs. Micro-ATX vs. Mini-ITX' },
    leftTitle: { ar: 'ATX (305×244mm)', en: 'ATX (Full Size)' },
    rightTitle: { ar: 'Mini-ITX (170×170mm)', en: 'Mini-ITX (Compact)' },
    leftMesh: 'motherboard',
    rightMesh: 'motherboard_itx',
    summary: {
      ar: 'حجم اللوحة يحدد عدد فتحات PCIe و DIMM و M.2 وحجم صندوق الحاسوب المطلوب (Micro-ATX يتوسط بينهما بـ 244×244mm).',
      en: 'Form factor dictates expansion slots, DIMM count, and required case size (Micro-ATX sits in between at 244×244mm).',
    },
    rows: [
      { aspect: { ar: 'فتحات RAM و PCIe', en: 'RAM & PCIe Slots' }, left: { ar: '4 DIMM + حتى 7 فتحات PCIe', en: '4 DIMM + up to 7 PCIe slots' }, right: { ar: '2 DIMM + فتحة PCIe x16 واحدة', en: '2 DIMM + 1 PCIe x16 slot' } },
      { aspect: { ar: 'الاستخدام المثالي', en: 'Best Fit' }, left: { ar: 'محطات عمل وتوسعة متعددة', en: 'Workstations & multi-card builds' }, right: { ar: 'حواسيب صغيرة الحجم (SFF)', en: 'Small Form Factor (SFF) builds' } },
    ],
    disclaimer: DEFAULT_DISCLAIMER,
  },
  {
    id: 'modular-vs-nonmodular-psu',
    title: { ar: 'مزود طاقة معياري مقابل غير معياري', en: 'Modular vs. Non-Modular PSU' },
    leftTitle: { ar: 'معياري بالكامل (Full Modular)', en: 'Fully Modular PSU' },
    rightTitle: { ar: 'غير معياري (Non-Modular)', en: 'Non-Modular PSU' },
    leftMesh: 'psu',
    rightMesh: 'psu',
    summary: {
      ar: 'المعياري يسمح بتوصيل الكابلات المطلوبة فقط لتنظيم أفضل؛ غير المعياري أقل تكلفة لكن جميع كابلاته ثابتة.',
      en: 'Modular PSUs attach only needed cables for cleaner airflow; non-modular units cost less with fixed harnesses.',
    },
    rows: [
      { aspect: { ar: 'إدارة الكابلات', en: 'Cable Management' }, left: { ar: 'ممتازة دون كابلات زائدة', en: 'Clean, zero unused leads' }, right: { ar: 'يجب إخفاء الكابلات غير المستخدمة', en: 'Unused cables must be tucked away' } },
      { aspect: { ar: 'تحذير السلامة', en: 'Safety Rule' }, left: { ar: 'ممنوع خلط كابلات مزودات مختلفة!', en: 'Never mix modular cables across PSUs!' }, right: { ar: 'الكابلات مصممة ومثبتة للمزود فقط', en: 'Cables permanently matched to unit' } },
    ],
    disclaimer: DEFAULT_DISCLAIMER,
  },
  {
    id: 'igpu-vs-dgpu',
    title: { ar: 'رسوميات مدمجة (iGPU) مقابل منفصلة (dGPU)', en: 'Integrated GPU (iGPU) vs. Dedicated GPU (dGPU)' },
    leftTitle: { ar: 'رسوميات مدمجة داخل المعالج', en: 'Integrated GPU (Inside CPU)' },
    rightTitle: { ar: 'بطاقة رسوميات منفصلة', en: 'Dedicated GPU Card' },
    leftMesh: 'cpu',
    rightMesh: 'gpu',
    summary: {
      ar: 'المدمجة تشارك ذاكرة النظام RAM ومثالية للأعمال المكتبية وعمر البطارية، والمنفصلة تملك VRAM مستقلة للألعاب والـ 3D.',
      en: 'iGPUs share system RAM for office efficiency and battery life; dGPUs provide dedicated VRAM and compute for 3D/gaming.',
    },
    rows: [
      { aspect: { ar: 'الذاكرة', en: 'Memory Pool' }, left: { ar: 'تشارك ذاكرة النظام (System RAM)', en: 'Shared system RAM' }, right: { ar: 'ذاكرة فيديو مستقلة (GDDR6/6X)', en: 'Dedicated high-bandwidth VRAM' } },
      { aspect: { ar: 'الاستخدام', en: 'Workload Fit' }, left: { ar: 'العمل المكتبي، التصفح، توفير الطاقة', en: 'Office, media, low power' }, right: { ar: 'الألعاب الحديثة، CAD، تحرير الفيديو 4K', en: '3D gaming, CAD, 4K editing' } },
    ],
    disclaimer: DEFAULT_DISCLAIMER,
  },
  {
    id: 'soldered-vs-replaceable-laptop',
    title: { ar: 'عتاد محمول ملحوم مقابل قابل للاستبدال', en: 'Soldered vs. Replaceable Laptop Hardware' },
    leftTitle: { ar: 'قابل للصيانة (SO-DIMM / M.2)', en: 'Serviceable (SO-DIMM / M.2)' },
    rightTitle: { ar: 'ملحوم بالكامل (Thin-and-Light)', en: 'Soldered (Thin-and-Light)' },
    leftMesh: 'sodimm',
    rightMesh: 'laptop_cpu',
    summary: {
      ar: 'الأجهزة الملحومة أنحف وأخف لكنها تمنع الترقية وترفع تكلفة الإصلاح إذا تلفت الذاكرة.',
      en: 'Soldered designs maximize thinness and efficiency at the cost of zero upgrades and full-board replacements on failure.',
    },
    rows: [
      { aspect: { ar: 'قابلية الترقية', en: 'Upgradeability' }, left: { ar: 'يمكن ترقية RAM و SSD و Wi-Fi', en: 'Upgradeable RAM, SSD, WLAN' }, right: { ar: 'ثابتة من المصنع عند الشراء', en: 'Fixed permanently at purchase' } },
      { aspect: { ar: 'النحافة والوزن', en: 'Thinness & Weight' }, left: { ar: 'أكثر سماكة قليلاً لوجود المقابس', en: 'Slightly thicker for sockets' }, right: { ar: 'فائق النحافة والوزن', en: 'Ultra-thin & lightweight' } },
    ],
    disclaimer: DEFAULT_DISCLAIMER,
  },
  {
    id: 'laptop-vs-desktop-cooling',
    title: { ar: 'تبريد الحاسوب المحمول مقابل المكتبي', en: 'Laptop Cooling vs. Desktop Cooling' },
    leftTitle: { ar: 'تبريد مكتبي (حجم مفتوح)', en: 'Desktop Cooling (Tower/AIO)' },
    rightTitle: { ar: 'تبريد محمول (مراوح طاردة وأنابيب)', en: 'Laptop Cooling (Blowers & Heatpipes)' },
    leftMesh: 'cpu_cooler',
    rightMesh: 'laptop_cooling',
    summary: {
      ar: 'الحجم الكبير للمكتبي يسمح بتبريد هادئ وقدرة تبديد ضخمة، بينما المحمول يعمل بمساحة مليمترات فيحتاج تنظيفاً أكثر.',
      en: 'Desktop volume enables quiet, high-wattage dissipation; laptops compress thermals into millimeters, running warmer and louder under load.',
    },
    rows: [
      { aspect: { ar: 'مستوى الضوضاء والحرارة', en: 'Acoustics & Temps' }, left: { ar: 'أهدأ وأبرد بكثير تحت الحمل المستمر', en: 'Significantly quieter and cooler' }, right: { ar: 'مراوح صغيرة سريعة الدوران وصوت أعلى', en: 'High-RPM compact blowers' } },
      { aspect: { ar: 'حساسية الغبار', en: 'Dust Sensitivity' }, left: { ar: 'فلاتر واسعة وسهلة التنظيف', en: 'Large removable filters' }, right: { ar: 'زعانف ضيقة تنسد بالوبر بسرعة', en: 'Fine fins clog quickly with lint' } },
    ],
    disclaimer: DEFAULT_DISCLAIMER,
  },
  {
    id: 'usba-vs-usbc',
    title: { ar: 'منفذ USB-A مقابل USB-C', en: 'USB-A vs. USB-C' },
    leftTitle: { ar: 'USB Type-A', en: 'USB Type-A' },
    rightTitle: { ar: 'USB Type-C', en: 'USB Type-C' },
    leftMesh: 'front_panel',
    rightMesh: 'front_panel',
    summary: {
      ar: 'USB-C قابل للعكس ويمكنه حمل البيانات السريعة والشحن (PD) والفيديو (DP Alt Mode) حسب مواصفات الجهاز.',
      en: 'USB-C is reversible and can carry high-speed data, Power Delivery charging, and DisplayPort video depending on device implementation.',
    },
    rows: [
      { aspect: { ar: 'اتجاه الإدخال', en: 'Orientation' }, left: { ar: 'اتجاه واحد فقط', en: 'One-way insertion' }, right: { ar: 'قابل للعكس (Reversible)', en: 'Reversible plug' } },
      { aspect: { ar: 'القدرات الاختيارية', en: 'Optional Features' }, left: { ar: 'بيانات وطاقة محدودة', en: 'Data & low power' }, right: { ar: 'USB4 / Thunderbolt / شحن حتى 240W / فيديو (حسب الطراز)', en: 'USB4 / Thunderbolt / up to 240W PD / DP Alt (model-dependent)' } },
    ],
    disclaimer: DEFAULT_DISCLAIMER,
  },
  {
    id: 'hdmi-vs-displayport',
    title: { ar: 'منفذ HDMI مقابل DisplayPort', en: 'HDMI vs. DisplayPort' },
    leftTitle: { ar: 'HDMI (2.0 / 2.1)', en: 'HDMI (2.0 / 2.1)' },
    rightTitle: { ar: 'DisplayPort (1.4a / 2.1)', en: 'DisplayPort (1.4a / 2.1)' },
    leftMesh: 'gpu',
    rightMesh: 'gpu',
    summary: {
      ar: 'كلاهما رقمي عالي الدقة للصوت والصورة؛ HDMI قياسي في الشاشات والتلفاز والعارضات، و DisplayPort مفضل لشاشات الحاسوب عالية التردد وربط الشاشات المتسلسل (MST).',
      en: 'Both carry digital video and audio; HDMI dominates TVs and projectors while DisplayPort excels for high-refresh monitors and MST daisy-chaining.',
    },
    rows: [
      { aspect: { ar: 'التثبيت الميكانيكي', en: 'Latching' }, left: { ar: 'سحب مباشر بدون قفل', en: 'Friction fit (no latch)' }, right: { ar: 'غالباً مزود بزر قفل ميكانيكي', en: 'Often includes mechanical latch' } },
      { aspect: { ar: 'تعدد الشاشات', en: 'Multi-Monitor' }, left: { ar: 'شاشة واحدة لكل كابل', en: 'Single display per port' }, right: { ar: 'يدعم MST Daisy-Chaining', en: 'Supports MST daisy-chaining' } },
    ],
    disclaimer: DEFAULT_DISCLAIMER,
  },
];
