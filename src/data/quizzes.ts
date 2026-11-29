import { FlashcardItem, LearningDepth, QuizQuestion } from '../types/hardware';

export interface LearningPathItem {
  id: string;
  level: LearningDepth;
  title: { ar: string; en: string };
  description: { ar: string; en: string };
  steps: Array<{ label: { ar: string; en: string }; targetModule: string; componentId?: string }>;
}

export const LEARNING_PATHS: LearningPathItem[] = [
  {
    id: 'path-beginner',
    level: 'beginner',
    title: { ar: 'المسار التأسيسي: التعرف على عتاد الحاسوب', en: 'Beginner Track: Core Hardware Foundations' },
    description: {
      ar: 'مناسب للمبتدئ تماماً: تعرف على المكونات الأساسية داخل الحاسوب المكتبي والمحمول ووظيفة كل منها.',
      en: 'Ideal for newcomers: identify core desktop and laptop hardware components, connectors, and basic safety.',
    },
    steps: [
      { label: { ar: 'استكشف المعالج والذاكرة والقرص في الحاسوب المكتبي', en: 'Inspect CPU, RAM & Storage in Desktop Explorer' }, targetModule: 'desktop', componentId: 'cpu' },
      { label: { ar: 'قارن تخطيط الحاسوب المحمول بالمكتبي', en: 'Explore Laptop Internal Layout' }, targetModule: 'laptop', componentId: 'laptop_battery' },
      { label: { ar: 'أكمل محاكاة التجميع الإرشادي', en: 'Complete Guided PC Assembly' }, targetModule: 'pc-builder' },
      { label: { ar: 'تعلّم الوقاية من ESD والتنظيف الآمن', en: 'Learn ESD Prevention & Safe Cleaning' }, targetModule: 'maintenance' },
    ],
  },
  {
    id: 'path-intermediate',
    level: 'intermediate',
    title: { ar: 'المسار المتوسط: التوافق، الصيانة، ودعم فني (Help Desk)', en: 'Intermediate Track: Compatibility, Repair & Help Desk' },
    description: {
      ar: 'إتقان اللوحة الأم، قواعد التوافق (DDR4/DDR5 و M.2 و PSU)، وفك وصيانة الحواسيب المحمولة.',
      en: 'Master motherboard topology, compatibility rules (DDR/M.2/PSU), and safe laptop servicing.',
    },
    steps: [
      { label: { ar: 'تفحّص VRM و Chipset ومقاسات اللوحة الأم', en: 'Inspect VRM, Chipset & Form Factors' }, targetModule: 'motherboard', componentId: 'vrm' },
      { label: { ar: 'اختبر 3 سيناريوهات في مختبر التوافق', en: 'Evaluate Configurations in Compatibility Lab' }, targetModule: 'compatibility' },
      { label: { ar: 'أكمل ورشة فك الحاسوب المحمول بأمان', en: 'Complete Laptop Disassembly Simulator' }, targetModule: 'laptop-repair' },
      { label: { ar: 'قارن NVMe مقابل SATA و Air مقابل Liquid', en: 'Compare Hardware Technologies Side-by-Side' }, targetModule: 'comparison' },
    ],
  },
  {
    id: 'path-advanced',
    level: 'advanced',
    title: { ar: 'المسار المتقدم: تشخيص الأعطال وإعداد CompTIA A+', en: 'Advanced Track: Diagnostics & CompTIA A+ Readiness' },
    description: {
      ar: 'حل تذاكر الدعم الفني المنهجية، تحليل قراءات SMART و POST و VRM، وأسئلة مقابلات العمل.',
      en: 'Solve systematic IT support tickets, interpret SMART/POST/VRM telemetry, and master interview scenarios.',
    },
    steps: [
      { label: { ar: 'حل تذاكر مختبر استكشاف الأعطال', en: 'Solve IT Support Tickets in Troubleshooting Lab' }, targetModule: 'troubleshooting' },
      { label: { ar: 'اجتز الاختبار الشامل وتحديات المقابلة', en: 'Pass Practical & Interview Quizzes' }, targetModule: 'quizzes' },
      { label: { ar: 'راجع نقاط الضعف والتكرار المتباعد', en: 'Review Weak Topics via Spaced Repetition' }, targetModule: 'dashboard' },
    ],
  },
];

export const QUIZ_QUESTIONS: QuizQuestion[] = [
  {
    id: 'q-cpu-eps',
    type: 'connector',
    difficulty: 'beginner',
    topic: 'Power & Connectors',
    relatedComponentId: 'atx_24pin',
    prompt: {
      ar: 'أي موصل طاقة يُركب في الزاوية العلوية اليسرى من اللوحة الأم لتغذية المعالج (CPU)؟',
      en: 'Which power connector plugs into the upper-left corner of the motherboard to power the CPU?',
    },
    options: [
      { ar: '4+4-pin EPS (CPU)', en: '4+4-pin EPS (CPU)' },
      { ar: '6+2-pin PCIe (VGA)', en: '6+2-pin PCIe (VGA)' },
      { ar: '15-pin SATA Power', en: '15-pin SATA Power' },
      { ar: '9-pin USB 2.0 Header', en: '9-pin USB 2.0 Header' },
    ],
    correctIndex: 0,
    explanation: {
      ar: 'موصل 4+4-pin EPS مخصص لتغذية دائرة VRM الخاصة بالمعالج، بينما 6+2-pin PCIe مخصص لبطاقة الرسوميات بقطبية مختلفة.',
      en: '4+4-pin EPS feeds the motherboard CPU VRM; 6+2-pin PCIe is wired with opposite polarity exclusively for GPUs.',
    },
  },
  {
    id: 'q-ddr-compat',
    type: 'compatibility',
    difficulty: 'beginner',
    topic: 'Memory (RAM)',
    relatedComponentId: 'ram',
    prompt: {
      ar: 'هل يمكن تركيب شريحة ذاكرة DDR4 DIMM في لوحة أم تدعم DDR5 لأن كليهما يملك 288 دبوساً؟',
      en: 'Can a DDR4 DIMM module be installed in a DDR5 motherboard because both have 288 pins?',
    },
    options: [
      { ar: 'نعم، وستعمل بسرعة DDR4', en: 'Yes, it automatically downclocks to DDR4' },
      { ar: 'لا، موضع الشق الفيزيائي (Key Notch) والجهد مختلفان تماماً', en: 'No, the physical key notch and electrical signaling are incompatible' },
      { ar: 'نعم، بعد تحديث BIOS فقط', en: 'Yes, after a BIOS update' },
      { ar: 'نعم، إذا تم تركيب شريحة واحدة فقط', en: 'Yes, if only one stick is used' },
    ],
    correctIndex: 1,
    explanation: {
      ar: 'أجيال DDR غير متوافقة فيزيائياً ولا كهربائياً؛ الشق السفلي يقع في موضع مختلف لمنع التركيب الخاطئ.',
      en: 'DDR generations are physically keyed at different notch positions and electrically incompatible.',
    },
  },
  {
    id: 'q-tf-psu-open',
    type: 'true-false',
    difficulty: 'beginner',
    topic: 'Safety & Power',
    relatedComponentId: 'psu',
    prompt: {
      ar: 'صح أم خطأ: بمجرد فصل سلك الكهرباء عن مزود الطاقة (PSU)، يصبح فتح غطائه المعدني وتنظيفه من الداخل آمناً تماماً.',
      en: 'True or False: Once the AC power cord is unplugged from a desktop PSU, opening its metal housing to clean inside is completely safe.',
    },
    options: [
      { ar: 'صح (True)', en: 'True' },
      { ar: 'خطأ (False) — المكثفات الداخلية تحتفظ بشحنة عالية خطيرة حتى بعد الفصل', en: 'False — Internal capacitors retain hazardous high-voltage charge even unplugged' },
    ],
    correctIndex: 1,
    explanation: {
      ar: 'لا يجوز أبداً فتح هيكل مزود الطاقة؛ المكثفات الأولية تحتفظ بشحنة كهربائية قاتلة لفترات بعد فصل السلك.',
      en: 'Never open a PSU enclosure—primary bulk capacitors can retain dangerous voltage long after disconnection.',
    },
  },
  {
    id: 'q-laptop-batt-first',
    type: 'mcq',
    difficulty: 'beginner',
    topic: 'Laptop Repair',
    relatedComponentId: 'laptop_battery',
    prompt: {
      ar: 'بعد إطفاء الحاسوب المحمول وفصل الشاحن وفتح الغطاء السفلي، ما أول خطوة إلزامية قبل لمس RAM أو SSD؟',
      en: 'After shutting down a laptop, unplugging AC, and removing the bottom cover, what is the mandatory first step before touching RAM or SSD?',
    },
    options: [
      { ar: 'فصل موصل البطارية الداخلية والضغط على زر التشغيل 10 ثوانٍ لتفريغ الشحنة', en: 'Disconnect the internal battery connector and hold power 10s to drain residual charge' },
      { ar: 'إزالة مروحة التبريد أولاً', en: 'Remove the cooling fan first' },
      { ar: 'تشغيل الجهاز للتحقق من دوران المراوح', en: 'Power on the laptop to check fan spin' },
      { ar: 'فصل كابل الشاشة eDP أولاً', en: 'Unplug the eDP display cable first' },
    ],
    correctIndex: 0,
    explanation: {
      ar: 'بقاء البطارية الداخلية موصولة يبقي مسارات الطاقة نشطة؛ سقوط مسمار أو لمس موصل eDP قد يحرق اللوحة الأم فوراً.',
      en: 'An attached battery keeps rails energized; dropping a screw or pulling an eDP cable can instantly short the motherboard.',
    },
  },
  {
    id: 'q-m2-proto',
    type: 'compatibility',
    difficulty: 'intermediate',
    topic: 'Storage',
    relatedComponentId: 'nvme_ssd',
    prompt: {
      ar: 'اشترى عميل قرص M.2 SATA (B+M Key) لكنه لا يُكتشف عند تركيبه في فتحة M.2 بلوحة أم حديثة. ما السبب المرجح؟',
      en: 'A customer installs an M.2 SATA (B+M Key) SSD into a modern motherboard M.2 slot, but BIOS does not detect it. What is the likely reason?',
    },
    options: [
      { ar: 'فتحة M.2 في اللوحة تدعم بروتوكول PCIe NVMe فقط ولا تدعم بروتوكول SATA', en: 'The motherboard M.2 slot supports PCIe NVMe only and lacks SATA mode wiring' },
      { ar: 'أقراص M.2 تحتاج دائماً كابل SATA Power إضافياً', en: 'M.2 drives always require an extra SATA Power cable' },
      { ar: 'قرص M.2 لا يعمل بدون بطاقة شاشة منفصلة', en: 'M.2 drives require a dedicated GPU' },
      { ar: 'يجب إلغاء تجزئة القرص أولاً', en: 'The SSD must be defragmented first' },
    ],
    correctIndex: 0,
    explanation: {
      ar: 'M.2 هو شكل فيزيائي فقط؛ العديد من اللوحات الحديثة تربط فتحات M.2 بخطوط PCIe NVMe حصراً ولا تدعم M.2 SATA.',
      en: 'M.2 is only a physical form factor; many modern boards wire M.2 slots exclusively to PCIe NVMe.',
    },
  },
  {
    id: 'q-interview-no-signal',
    type: 'interview',
    difficulty: 'intermediate',
    topic: 'Troubleshooting',
    relatedComponentId: 'gpu',
    prompt: {
      ar: 'سؤال مقابلة دعم فني: ركّب مستخدم حاسوبه المكتبي الجديد ببطاقة شاشة منفصلة، المراوح تدور لكن الشاشة تعرض "No Signal". أين تفحص أولاً؟',
      en: 'IT Interview Scenario: A user built a desktop with a dedicated GPU; fans spin but monitor shows "No Signal". What is your first check?',
    },
    options: [
      { ar: 'التأكد أن كابل HDMI/DisplayPort موصول بمخارج بطاقة الرسوميات وليس بمخارج اللوحة الأم + فحص مصابيح POST Debug LEDs', en: 'Verify HDMI/DisplayPort cable is plugged into the dedicated GPU (not motherboard) and check POST Debug LEDs' },
      { ar: 'تغيير القرص الصلب فوراً', en: 'Immediately swap the storage drive' },
      { ar: 'إعادة تثبيت نظام التشغيل من فلاش USB', en: 'Reinstall the OS from a USB drive' },
      { ar: 'استبدال المعالج', en: 'Replace the CPU' },
    ],
    correctIndex: 0,
    explanation: {
      ar: 'توصيل الشاشة بمنفذ اللوحة الأم بدلاً من بطاقة الشاشة خطأ شائع جداً؛ ومصابيح POST توجهك مباشرة للمكون المتوقف.',
      en: 'Plugging the monitor into motherboard video ports instead of the discrete GPU is a classic mistake, and POST LEDs quickly isolate the halting stage.',
    },
  },
  {
    id: 'q-scene-vrm',
    type: 'scene-id',
    difficulty: 'intermediate',
    topic: 'Motherboard Architecture',
    relatedComponentId: 'vrm',
    prompt: {
      ar: 'تحديد مكون على اللوحة الأم: ما اسم الصف المكوّن من MOSFETs وملفات Chokes ومكثفات Capacitors المحيط بمقبس المعالج؟',
      en: '3D Board Identification: What is the bank of MOSFETs, chokes, and solid capacitors flanking the CPU socket?',
    },
    options: [
      { ar: 'دائرة تنظيم الجهد (VRM — Voltage Regulator Module)', en: 'VRM (Voltage Regulator Module)' },
      { ar: 'الشريحة الجنوبية (Chipset / PCH)', en: 'Chipset (PCH)' },
      { ar: 'شريحة CMOS', en: 'CMOS Battery Holder' },
      { ar: 'بطاقة الشبكة (NIC)', en: 'Network Interface Controller (NIC)' },
    ],
    correctIndex: 0,
    explanation: {
      ar: 'دائرة VRM تخفض جهد +12V من مزود الطاقة إلى الجهد المنخفض والدقيق (~1.1V–1.35V) الذي يغذي المعالج.',
      en: 'The VRM steps +12V down to the tightly regulated ~1.1V–1.35V high-current voltage the CPU requires.',
    },
  },
  {
    id: 'q-scene-cmos',
    type: 'scene-id',
    difficulty: 'beginner',
    topic: 'Motherboard Architecture',
    relatedComponentId: 'cmos_battery',
    prompt: {
      ar: 'تحديد مكون: الخلية الدائرية الفضية (3V CR2032) المثبتة على اللوحة الأم مسؤولة عن:',
      en: '3D Component ID: The silver coin cell (3V CR2032) mounted on the motherboard is responsible for:',
    },
    options: [
      { ar: 'تشغيل بطاقة الرسوميات في وضع الطوارئ', en: 'Powering the GPU in safe mode' },
      { ar: 'حفظ الساعة الزمنية (RTC) وإعدادات BIOS/CMOS عند انقطاع الكهرباء', en: 'Maintaining the Real-Time Clock (RTC) and BIOS/CMOS settings without AC power' },
      { ar: 'تبريد المعالج عند إيقاف التشغيل', en: 'Cooling the CPU after shutdown' },
      { ar: 'تخزين ملفات نظام التشغيل', en: 'Storing operating system files' },
    ],
    correctIndex: 1,
    explanation: {
      ar: 'بطارية CR2032 تغذي دائرة RTC وذاكرة CMOS للحفاظ على الوقت وإعدادات UEFI عند فصل الكهرباء.',
      en: 'The 3V CR2032 cell powers the RTC and CMOS memory across cold power disconnects.',
    },
  },
  {
    id: 'q-laptop-soldered',
    type: 'true-false',
    difficulty: 'beginner',
    topic: 'Laptop Hardware',
    relatedComponentId: 'sodimm',
    prompt: {
      ar: 'صح أم خطأ: جميع الحواسيب المحمولة الحديثة تسمح بترقية الذاكرة (RAM) واستبدال المعالج (CPU) بسهولة.',
      en: 'True or False: All modern laptops allow easy RAM upgrades and socketed CPU replacement.',
    },
    options: [
      { ar: 'صح (True)', en: 'True' },
      { ar: 'خطأ (False) — معظم معالجات المحمول ملحومة (BGA)، وكثير من الأجهزة النحيفة تلحم الذاكرة أيضاً', en: 'False — Nearly all laptop CPUs are soldered (BGA), and many thin laptops solder LPDDR RAM too' },
    ],
    correctIndex: 1,
    explanation: {
      ar: 'قابلية الترقية تعتمد على الطراز: حواسيب الأعمال والألعاب غالباً تملك فتحات SO-DIMM و M.2، بينما الأجهزة فائقة النحافة غالباً ما تلحم الذاكرة LPDDR.',
      en: 'Upgradeability is strictly model-dependent: many business/gaming laptops offer SO-DIMM and M.2 slots, whereas thin ultrabooks commonly solder LPDDR memory.',
    },
  },
  {
    id: 'q-modular-cables',
    type: 'interview',
    difficulty: 'advanced',
    topic: 'Power & Safety',
    relatedComponentId: 'psu',
    prompt: {
      ar: 'سؤال مقابلة: عند ترقية مزود طاقة معياري (Full Modular) من 650W إلى 850W من شركة أخرى، هل يجوز إعادة استخدام الكابلات القديمة المثبتة داخل الصندوق لتوفير الوقت؟',
      en: 'Interview Question: When upgrading a Fully Modular 650W PSU to an 850W PSU from another brand, can you reuse the existing routed modular cables to save time?',
    },
    options: [
      { ar: 'نعم، جميع الكابلات المعيارية لها نفس التوزيع الكهربائي', en: 'Yes, all modular PSU cables use identical pinouts' },
      { ar: 'لا أبداً! توزيع الدبابيس جهة مزود الطاقة غير موحد، وخلطها قد يحرق اللوحة الأم والأقراص فوراً', en: 'NEVER! PSU-side pinouts are not standardized; mixing cables can instantly destroy drives and motherboards' },
      { ar: 'نعم، بشرط أن تكون شهادة الكفاءة 80+ Gold', en: 'Yes, if both PSUs are 80+ Gold' },
      { ar: 'نعم، لكابلات SATA فقط', en: 'Yes, for SATA cables only' },
    ],
    correctIndex: 1,
    explanation: {
      ar: 'الطرف الموصول باللوحة والأقراص موحد قياسياً، لكن الطرف الموصول بمزود الطاقة يختلف بين الشركات وحتى بين سلاسل نفس الشركة!',
      en: 'Only the component-side connectors are standardized; PSU-side pinouts vary widely across brands and even model lines.',
    },
  },
  {
    id: 'q-dual-channel',
    type: 'mcq',
    difficulty: 'intermediate',
    topic: 'Memory (RAM)',
    relatedComponentId: 'ram',
    prompt: {
      ar: 'في لوحة أم بأربع فتحات ذاكرة (A1, A2, B1, B2)، ما الموضع الأكثر شيوعاً لتركيب شريحتين لتفعيل Dual Channel (وفق أغلب الأدلة)؟',
      en: 'On a 4-DIMM motherboard (A1, A2, B1, B2), which pair of slots is most commonly recommended for 2 sticks to run Dual Channel?',
    },
    options: [
      { ar: 'A1 و A2 متجاورتان', en: 'A1 and A2 (adjacent)' },
      { ar: 'A2 و B2 (مع مراجعة دليل اللوحة الأم للتأكيد)', en: 'A2 and B2 (confirming in the motherboard manual)' },
      { ar: 'B1 و B2 متجاورتان', en: 'B1 and B2 (adjacent)' },
      { ar: 'أي فتحتين تعطيان نفس النتيجة دائماً', en: 'Any two slots always yield Dual Channel' },
    ],
    correctIndex: 1,
    explanation: {
      ar: 'اللوحات الحديثة ذات تخطيط Daisy-Chain تفضل A2 و B2 لتشغيل قناتين مستقلتين واستقرار تردد أفضل.',
      en: 'Modern daisy-chain motherboards typically recommend A2 and B2 for Dual Channel operation and cleaner signal termination.',
    },
  },
  {
    id: 'q-airflow-pressure',
    type: 'mcq',
    difficulty: 'intermediate',
    topic: 'Cooling & Maintenance',
    relatedComponentId: 'case_fans',
    prompt: {
      ar: 'ما الفائدة الأساسية من تحقيق ضغط هواء إيجابي طفيف (Slightly Positive Pressure) داخل صندوق حاسوب مزود بفلاتر غبار؟',
      en: 'What is the primary benefit of maintaining slight positive air pressure in a PC case equipped with intake dust filters?',
    },
    options: [
      { ar: 'يقلل دخول الغبار من الشقوق غير المفلترة لأن الهواء الزائد يخرج منها للخارج', en: 'Reduces dust ingress through unfiltered seams by gently pushing air outward' },
      { ar: 'يلغي الحاجة لمبرد المعالج', en: 'Eliminates the need for a CPU cooler' },
      { ar: 'يزيد سرعة قرص NVMe', en: 'Increases NVMe read speed' },
      { ar: 'يخفض استهلاك مزود الطاقة إلى النصف', en: 'Cuts PSU power draw in half' },
    ],
    correctIndex: 0,
    explanation: {
      ar: 'عندما تتجاوز كمية الهواء الداخل عبر الفلاتر كمية الهواء المطرد قليلاً، يخرج الفائض عبر الفتحات الصغيرة بدلاً من سحب الغبار عبرها.',
      en: 'When filtered intake slightly exceeds exhaust, air gently exits unfiltered gaps instead of pulling unfiltered dust inward.',
    },
  },
];

export const FLASHCARDS: FlashcardItem[] = [
  {
    id: 'fc-1',
    termEn: 'POST (Power-On Self-Test)',
    category: 'Diagnostics',
    front: { ar: 'ما هي عملية POST ومتى تحدث؟', en: 'What is POST and when does it run?' },
    back: {
      ar: 'اختبار ذاتي للعتاد ينفذه BIOS/UEFI فور التشغيل للتحقق من CPU و DRAM و VGA و Boot قبل تحميل نظام التشغيل.',
      en: 'Hardware self-check run by BIOS/UEFI immediately at power-on verifying CPU, DRAM, VGA, and Boot before loading the OS.',
    },
  },
  {
    id: 'fc-2',
    termEn: 'DIMM vs. SO-DIMM',
    category: 'Memory',
    front: { ar: 'ما الفرق بين DIMM و SO-DIMM؟', en: 'What is the difference between DIMM and SO-DIMM?' },
    back: {
      ar: 'DIMM هي الذاكرة الطويلة للحواسيب المكتبية (288-pin لـ DDR4/DDR5)، بينما SO-DIMM أقصر بنحو النصف ومخصصة للمحمولة و Mini-PC.',
      en: 'DIMMs are full-length desktop modules (288-pin for DDR4/5); SO-DIMMs are half-length compact modules for laptops and Mini-PCs.',
    },
  },
  {
    id: 'fc-3',
    termEn: '4+4-pin EPS vs. 6+2-pin PCIe',
    category: 'Power',
    front: { ar: 'كيف تفرق بين كابل 8-pin للمعالج وكابل 8-pin للبطاقة الرسومية؟', en: 'How do 8-pin CPU and 8-pin GPU power cables differ?' },
    back: {
      ar: 'كابل المعالج EPS ينقسم 4+4 ويغذي اللوحة الأم أعلى اليسار، وكابل البطاقة PCIe ينقسم 6+2 وبقطبية مختلفة تماماً.',
      en: 'EPS CPU splits 4+4 for the upper-left motherboard header; PCIe GPU splits 6+2 with reversed polarity.',
    },
  },
  {
    id: 'fc-4',
    termEn: 'M.2 NVMe vs. M.2 SATA',
    category: 'Storage',
    front: { ar: 'هل كل قرص M.2 يعمل ببروتوكول NVMe؟', en: 'Do all M.2 SSDs use the NVMe protocol?' },
    back: {
      ar: 'لا! M.2 هو الشكل الفيزيائي فقط. M.2 NVMe يستخدم PCIe (3,500–7,000+ MB/s)، بينما M.2 SATA محدود بـ ~550 MB/s.',
      en: 'No! M.2 is only the physical form factor. M.2 NVMe runs over PCIe (3,500–7,000+ MB/s), while M.2 SATA caps at ~550 MB/s.',
    },
  },
  {
    id: 'fc-5',
    termEn: 'VRM (Voltage Regulator Module)',
    category: 'Motherboard',
    front: { ar: 'ما وظيفة دائرة VRM حول مقبس المعالج؟', en: 'What does the VRM around the CPU socket do?' },
    back: {
      ar: 'تحول جهد +12V إلى جهد منخفض ودقيق (~1.1V–1.35V) بتيار عالٍ لتغذية المعالج بثبات.',
      en: 'Converts +12V PSU rail into tightly regulated high-current ~1.1V–1.35V power for the CPU.',
    },
  },
  {
    id: 'fc-6',
    termEn: 'eDP Backlight Safety',
    category: 'Laptop Repair',
    front: { ar: 'لماذا يجب فصل بطارية المحمول قبل لمس كابل الشاشة eDP؟', en: 'Why must the laptop battery be unplugged before touching the eDP display cable?' },
    back: {
      ar: 'لأن خط إضاءة الشاشة يظل موصولاً بالجهد حتى والمحمول مطفأ؛ فصل eDP والبطارية متصلة يحرق فيوز الإضاءة الخلفية على اللوحة الأم.',
      en: 'Backlight power stays live while the battery is connected; detaching eDP live often blows the motherboard backlight fuse.',
    },
  },
  {
    id: 'fc-7',
    termEn: 'SMART Diagnostics',
    category: 'Troubleshooting',
    front: { ar: 'ما المؤشران الأخطر في قراءات SMART لقرص صلب ميكانيكي HDD؟', en: 'Which SMART attributes warn strongly of impending HDD failure?' },
    back: {
      ar: 'ارتفاع Reallocated Sectors Count و Current Pending Sectors Count يشير لتلف سطحي وشيك ويتطلب نسخاً احتياطياً فورياً.',
      en: 'Rising Reallocated Sector Count and Current Pending Sector Count signal impending failure—back up data immediately.',
    },
  },
  {
    id: 'fc-8',
    termEn: 'ATX vs. Micro-ATX vs. Mini-ITX',
    category: 'Form Factors',
    front: { ar: 'رتب مقاسات اللوحات الأم القياسية من الأكبر للأصغر.', en: 'Order standard motherboard form factors from largest to smallest.' },
    back: {
      ar: 'ATX (305×244mm) ثم Micro-ATX (244×244mm) ثم Mini-ITX (170×170mm بفتحة PCIe واحدة وفتحتي RAM).',
      en: 'ATX (305×244mm) > Micro-ATX (244×244mm) > Mini-ITX (170×170mm, 1 PCIe slot, 2 DIMM slots).',
    },
  },
];
