import { GlossaryEntry, HardwareComponentDoc } from '../types/hardware';

export const HARDWARE_COMPONENTS: HardwareComponentDoc[] = [
  {
    id: 'cpu',
    meshId: 'cpu',
    nameEn: 'Central Processing Unit',
    nameAr: 'وحدة المعالجة المركزية (المعالج)',
    abbreviation: 'CPU',
    category: 'core',
    deviceScope: 'both',
    difficulty: 'beginner',
    physicalLocation: {
      ar: 'مُثبت داخل مقبس المعالج (CPU Socket) في النصف العلوي من اللوحة الأم، وأسفل المبرد مباشرة.',
      en: 'Seated inside the CPU Socket in the upper-center region of the motherboard, directly beneath the CPU cooler.',
    },
    whatItIs: {
      ar: 'دائرة متكاملة فائقة التعقيد تحتوي على مليارات الترانزستورات، تُنفذ تعليمات نظام التشغيل والبرامج وتُنسق عمل بقية مكونات الحاسوب.',
      en: 'A highly complex integrated circuit containing billions of transistors that executes OS and application instructions while orchestrating system components.',
    },
    whatItDoes: {
      ar: 'يقوم بجلب التعليمات من الذاكرة وفك تشفيرها وتنفيذ العمليات الحسابية والمنطقية وإدارة نقل البيانات عبر المسارات الداخلية.',
      en: 'Fetches instructions from memory, decodes them, performs arithmetic/logic operations, and coordinates data transfers across internal buses.',
    },
    howItWorks: {
      ar: 'يعتمد على دورة الجلب-فك التشفير-التنفيذ (Fetch-Decode-Execute) داخل أنوية متعددة (Cores) مع ذاكرة مخبئية هرمية فائقة السرعة (L1/L2/L3 Cache) ومتحكم ذاكرة وخطوط PCIe مدمجة.',
      en: 'Operates via the Fetch-Decode-Execute pipeline across multiple cores, backed by hierarchical L1/L2/L3 caches, an integrated memory controller (IMC), and direct PCIe lanes.',
    },
    whyImportant: {
      ar: 'يحدد سرعة استجابة النظام، والقدرة على تعدد المهام، ويؤثر بشكل مباشر على التوافق مع اللوحة الأم والذاكرة والبطاقة الرسومية.',
      en: 'Determines system responsiveness and multitasking throughput, and dictates platform compatibility with the motherboard, RAM, and PCIe topology.',
    },
    depthContent: {
      beginner: {
        ar: 'المعالج هو عقل الحاسوب. يجلس في مقبس خاص على اللوحة الأم ويجب وضع معجون حراري ومبرد فوقه لأن حرارته ترتفع بسرعة خلال ثوانٍ.',
        en: 'The CPU is the computer’s brain. It sits in a dedicated motherboard socket and always requires thermal paste and a cooler because it heats up within seconds.',
      },
      intermediate: {
        ar: 'تُقاس إمكانات المعالج بعدد الأنوية والخيوط (Cores/Threads)، والتردد (GHz)، وحجم الكاش (L3 Cache)، ومعدل الطاقة الحرارية (TDP)، ومقبس التركيب مثل LGA 1700 أو AM5.',
        en: 'Evaluate CPUs by core/thread count, base/boost clocks (GHz), L3 cache capacity, Thermal Design Power (TDP), memory support (DDR4/DDR5), and socket type (e.g., LGA 1700, AM5).',
      },
      advanced: {
        ar: 'المعالجات الحديثة تعتمد تصميماً معيارياً (Chiplets/Tiles) وأنوية هجينة (P-Cores و E-Cores)، وتوفر عادة 16–24 خط PCIe مباشراً لبطاقة الشاشة وأقراص NVMe مع ارتباط DMI/Infinity Fabric بالشريحة (Chipset).',
        en: 'Modern CPUs use chiplet/tile packaging and hybrid core topologies (P-cores + E-cores), exposing 16–24 direct PCIe lanes for primary GPU and NVMe storage while linking to the chipset via DMI or Infinity Fabric.',
      },
    },
    specs: [
      { label: { ar: 'مقابس سطح المكتب الشائعة', en: 'Common Desktop Sockets' }, value: 'LGA 1700 / LGA 1851 / AM4 / AM5' },
      { label: { ar: 'نطاق الطاقة الحرارية', en: 'Typical TDP Range' }, value: '15W–45W (Laptop) / 65W–170W+ (Desktop)' },
      { label: { ar: 'الذاكرة المخبئية', en: 'Cache Hierarchy' }, value: 'L1 / L2 / L3 (16MB – 128MB+)' },
      { label: { ar: 'التغليف الفيزيائي', en: 'Package Types' }, value: 'LGA / PGA (Desktop), BGA Soldered (Most Laptops)' },
    ],
    typesAndGenerations: [
      { ar: 'LGA (Land Grid Array): الدبابيس على اللوحة الأم (Intel الحديثة و AMD AM5).', en: 'LGA (Land Grid Array): Pins on motherboard socket (modern Intel & AMD AM5).' },
      { ar: 'PGA (Pin Grid Array): الدبابيس على المعالج نفسه (مثل AMD AM4).', en: 'PGA (Pin Grid Array): Pins on the CPU underside (e.g., AMD AM4).' },
      { ar: 'BGA (Ball Grid Array): ملحوم مباشرة باللوحة الأم في معظم الحواسيب المحمولة وغير قابل للاستبدال.', en: 'BGA (Ball Grid Array): Soldered directly onto most laptop motherboards and non-replaceable.' },
    ],
    relevantConnectors: ['CPU Socket (LGA/PGA)', '4-pin / 8-pin EPS 12V Power'],
    compatibilityRequirements: [
      { ar: 'يجب تطابق مقبس المعالج (Socket) حرفياً مع مقبس اللوحة الأم.', en: 'CPU socket must exactly match the motherboard socket.' },
      { ar: 'يجب أن تدعم الشريحة (Chipset) وإصدار BIOS/UEFI جيل المعالج.', en: 'Motherboard chipset and BIOS/UEFI firmware version must support the CPU generation.' },
      { ar: 'يجب أن يتوافق نوع الذاكرة المدعوم (DDR4 أو DDR5) مع اللوحة الأم.', en: 'Supported memory generation (DDR4/DDR5) must align with the motherboard.' },
    ],
    installationSteps: [
      { ar: 'ارفع ذراع التثبيت للمقبس وتجنب لمس الدبابيس أو نقاط التلامس الذهبية.', en: 'Lift the socket retention lever and avoid touching socket pins or gold contact pads.' },
      { ar: 'طابق المثلث الذهبي (Pin-1 Triangle) في زاوية المعالج مع علامة المقبس.', en: 'Align the gold Pin-1 triangle on the CPU corner with the matching socket mark.' },
      { ar: 'أنزل المعالج بلطف دون ضغط (Zero Insertion Force) ثم أغلق الغطاء والذراع.', en: 'Lower the CPU gently without force (ZIF), then close the retention bracket and lever.' },
    ],
    upgradeability: {
      ar: 'مرتفعة في الحواسيب المكتبية ضمن نفس المقبس والشريحة؛ شبه معدومة في معظم الحواسيب المحمولة الحديثة لأنها ملحومة (BGA).',
      en: 'High on desktop platforms within the same socket/chipset family; generally non-upgradeable on modern laptops due to BGA soldering.',
    },
    failureSymptoms: [
      { ar: 'إضاءة مؤشر CPU Debug LED على اللوحة الأم وعدم الإقلاع (No POST).', en: 'CPU Diagnostic LED lit on motherboard with No POST.' },
      { ar: 'إيقاف تشغيل مفاجئ خلال ثوانٍ بسبب الحرارة أو ضعف التلامس.', en: 'Sudden thermal shutdown within seconds of power-on.' },
      { ar: 'شاشات زرقاء متكررة (WHEA_UNCORRECTABLE_ERROR) تحت الضغط.', en: 'Frequent BSODs (WHEA_UNCORRECTABLE_ERROR) under load.' },
    ],
    troubleshootingSteps: [
      { ar: 'تأكد من توصيل كابل 8-pin EPS الخاص بالطاقة بجانب المعالج بإحكام.', en: 'Verify the 4/8-pin EPS CPU power cable is firmly seated.' },
      { ar: 'افحص دبابيس المقبس بحثاً عن أي انحناء وتأكد من توافق إصدار BIOS.', en: 'Inspect socket pins for bends and verify BIOS supports the CPU model.' },
      { ar: 'تأكد من تركيب المبرد وتطبيق المعجون الحراري بشكل صحيح.', en: 'Check cooler mounting pressure and thermal paste coverage.' },
    ],
    maintenanceTips: [
      { ar: 'جدد المعجون الحراري كل 2–4 سنوات أو عند ملاحظة ارتفاع غير طبيعي في درجات الحرارة.', en: 'Replace thermal paste every 2–4 years or whenever temperatures rise abnormally.' },
      { ar: 'تجنب لمس سطح التلامس السفلي واستخدم سوار تأريض ESD عند الفك.', en: 'Avoid touching the underside contact pads and use ESD grounding during handling.' },
    ],
    misconceptions: [
      {
        myth: { ar: 'تردد أعلى (GHz) يعني دائماً معالجاً أسرع.', en: 'Higher clock speed (GHz) always means a faster CPU.' },
        reality: { ar: 'الأداء الفعلي يعتمد على عدد التعليمات لكل دورة (IPC)، والمعمارية، وعدد الأنوية، وحجم الكاش.', en: 'Actual performance depends on IPC (Instructions Per Clock), architecture, core count, and cache.' },
      },
    ],
    realWorldExamples: ['AMD Ryzen 5 7600 (AM5)', 'Intel Core i5-13600K (LGA 1700)', 'Apple M-series / Intel Core Ultra (Laptop BGA)'],
    interviewQuestions: [
      {
        question: { ar: 'ما الفرق بين LGA و PGA وأيهما أكثر عرضة لتلف دبابيس اللوحة الأم؟', en: 'What is the difference between LGA and PGA, and which risks motherboard socket pin damage?' },
        answer: { ar: 'في LGA تكون الدبابيس داخل مقبس اللوحة الأم (مما يجعل اللوحة أكثر حساسية)، بينما في PGA تكون الدبابيس على المعالج نفسه.', en: 'In LGA, pins reside in the motherboard socket (making the board socket fragile); in PGA, pins are on the CPU package itself.' },
      },
    ],
    references: [
      { title: 'CompTIA A+ Core 1 (220-1101) Hardware Objectives', source: 'CompTIA', note: { ar: 'تغطي أنواع المقابس والتبريد والتركيب الآمن.', en: 'Covers CPU sockets, cooling, and safe installation.' } },
      { title: 'Intel & AMD Processor Datasheet Portals', source: 'Intel / AMD', note: { ar: 'المصدر الرسمي لمواصفات المقابس و TDP والذاكرة المدعومة.', en: 'Official source for socket specs, TDP, and supported memory.' } },
    ],
    relatedComponentIds: ['motherboard', 'cpu_cooler', 'ram', 'psu'],
    cableTraceTargets: ['motherboard', 'psu'],
  },
  {
    id: 'motherboard',
    meshId: 'motherboard',
    nameEn: 'Motherboard',
    nameAr: 'اللوحة الأم (اللوحة الرئيسية)',
    abbreviation: 'MOBO / MB',
    category: 'core',
    deviceScope: 'both',
    difficulty: 'beginner',
    physicalLocation: {
      ar: 'مُثبتة على دعائم نحاسية (Standoffs) داخل اللوحة الخلفية لصندوق الحاسوب، أو تشغل المساحة الرئيسية داخل هيكل المحمول.',
      en: 'Mounted on brass standoffs inside the desktop case tray, or forming the central system board inside a laptop chassis.',
    },
    whatItIs: {
      ar: 'لوحة دوائر مطبوعة متعددة الطبقات (Multi-layer PCB) تربط المعالج والذاكرة والتخزين وبطاقات التوسعة والطاقة معاً.',
      en: 'A multi-layer printed circuit board (PCB) that electrically and mechanically interconnects the CPU, RAM, storage, expansion cards, and power delivery.',
    },
    whatItDoes: {
      ar: 'توزع الطاقة المنظمة عبر دوائر VRM، وتوفر مسارات البيانات (Traces) بين المكونات، وتستضيف شريحة BIOS/UEFI ومنافذ الإدخال والإخراج.',
      en: 'Distributes regulated power via VRM stages, routes high-speed signal traces between components, and hosts BIOS/UEFI firmware and I/O ports.',
    },
    howItWorks: {
      ar: 'تتكون من 4 إلى 12 طبقة نحاسية معزولة للأرضي والطاقة والإشارات عالية التردد، وتربط الشريحة (Chipset) المنافذ الطرفية بالمعالج بينما يتصل المعالج مباشرة بفتحات DIMM ومنفذ PCIe الرئيسي.',
      en: 'Constructed from 4–12 copper layers for power planes, ground planes, and impedance-matched traces. The CPU connects directly to DIMM slots and primary PCIe/M.2 lanes while the chipset handles peripheral I/O.',
    },
    whyImportant: {
      ar: 'هي العمود الفقري الذي يحدد قابلية التوسعة، وتوافق المكونات، واستقرار إمداد الطاقة.',
      en: 'Acts as the electrical backbone determining platform compatibility, expansion capacity, and power stability.',
    },
    depthContent: {
      beginner: {
        ar: 'اللوحة الأم هي اللوحة الكبيرة التي يركب عليها كل شيء داخل الحاسوب. تأتي بأحجام قياسية مثل ATX و Micro-ATX و Mini-ITX.',
        en: 'The motherboard is the main circuit board where every internal part connects. Desktop boards follow standard sizes: ATX, Micro-ATX, and Mini-ITX.',
      },
      intermediate: {
        ar: 'يجب مطابقة حجم اللوحة الأم مع الصندوق، والتحقق من عدد فتحات M.2 و DIMM، وجودة دائرة تنظيم الجهد (VRM) وتوافق الشريحة.',
        en: 'Match the motherboard form factor to the case, check DIMM/M.2 slot counts, verify VRM cooling for high-TDP CPUs, and check chipset features.',
      },
      advanced: {
        ar: 'تستخدم اللوحات الحديثة تقنية تقسيم المسارات (PCIe Bifurcation)، وطبقات PCB عالية الكثافة لتقليل التداخل الكهرومغناطيسي لإشارات DDR5 و PCIe 5.0، مع مصابيح POST Debug LEDs أو شاشات كود سداسي عشري.',
        en: 'Modern boards leverage multi-layer low-loss PCB substrates for DDR5/PCIe 5.0 signal integrity, PCIe lane sharing/bifurcation, multi-phase DrMOS VRMs, and onboard POST LEDs or 2-digit hex displays.',
      },
    },
    specs: [
      { label: { ar: 'الأحجام القياسية', en: 'Standard Form Factors' }, value: 'ATX (305×244mm), mATX (244×244mm), Mini-ITX (170×170mm)' },
      { label: { ar: 'موصل الطاقة الرئيسي', en: 'Primary Power Connector' }, value: '24-pin ATX + 4/8-pin EPS' },
      { label: { ar: 'شريحة الإقلاع', en: 'Firmware Chip' }, value: 'SPI Flash UEFI/BIOS + CR2032 CMOS' },
    ],
    typesAndGenerations: [
      { ar: 'ATX: الحجم الكامل بأكبر عدد من فتحات التوسعة (حتى 7 فتحات PCIe).', en: 'ATX: Full-size desktop standard with maximum expansion slots.' },
      { ar: 'Micro-ATX: أصغر ارتفاعاً وأكثر اقتصادية مع 4 فتحات توسعة عادة.', en: 'Micro-ATX: Shorter height, popular mid-range balance.' },
      { ar: 'Mini-ITX: مدمج جداً، فتحة PCIe واحدة وفتحتا RAM للحواسيب الصغيرة.', en: 'Mini-ITX: Compact footprint with 1 PCIe x16 slot and 2 DIMM slots.' },
    ],
    relevantConnectors: ['24-pin ATX', '8-pin EPS', 'DIMM Slots', 'PCIe x16/x1', 'M.2', 'SATA', 'Front Panel Header', 'USB 2.0/3.2 Headers', 'PWM Fan Headers'],
    compatibilityRequirements: [
      { ar: 'تطابق حجم اللوحة مع دعم الصندوق ومواضع الدعائم (Standoffs).', en: 'Form factor must be supported by the chassis with matching standoff positions.' },
      { ar: 'توافق المقبس والذاكرة والشريحة مع المعالج المختار.', en: 'Socket, memory type, and chipset must match the selected CPU and RAM.' },
    ],
    installationSteps: [
      { ar: 'ثبت الدعائم النحاسية (Standoffs) في مواضع حجم اللوحة فقط لتجنب التماس الكهربائي.', en: 'Install brass standoffs ONLY at matching mounting holes to prevent backside shorts.' },
      { ar: 'ركب درع المنافذ الخلفية (I/O Shield) إن لم يكن مدمجاً باللوحة.', en: 'Snap the rear I/O shield into the chassis (if not pre-integrated).' },
      { ar: 'أنزل اللوحة برفق واربط المسامير دون شد مفرط.', en: 'Align mounting holes over standoffs and secure screws evenly without overtightening.' },
    ],
    upgradeability: {
      ar: 'استبدال اللوحة الأم يسمح بالانتقال لجيل معالجات وذاكرة أحدث، لكنه قد يتطلب إعادة تنشيط نظام التشغيل وتغيير المعالج والذاكرة.',
      en: 'Replacing the motherboard enables newer CPU/RAM generations, though it often requires new CPU/RAM and OS reactivation checks.',
    },
    failureSymptoms: [
      { ar: 'عدم استجابة زر التشغيل نهائياً رغم سلامة مزود الطاقة.', en: 'Complete no-power state despite a known-good PSU.' },
      { ar: 'انتفاخ أو تسرب المكثفات أو احتراق مسار طاقة VRM.', en: 'Bulging/leaking capacitors or burnt VRM components.' },
      { ar: 'توقف منافذ USB أو الصوت أو فتحات الذاكرة بشكل متقطع.', en: 'Intermittent dead USB ports, NIC, or memory channels.' },
    ],
    troubleshootingSteps: [
      { ar: 'تأكد من عدم وجود دعامة زائدة تسبب تماساً خلف اللوحة.', en: 'Check for misplaced standoffs shorting the PCB underside.' },
      { ar: 'نفذ اختبار الإقلاع الأدنى (Breadboarding): معالج + شريحة RAM واحدة + مزود طاقة فقط.', en: 'Perform minimal POST isolation: CPU + 1 RAM stick + PSU only.' },
      { ar: 'أعد ضبط CMOS بإزالة بطارية CR2032 أو استخدام دبابيس Clear CMOS.', en: 'Reset CMOS using the Clear CMOS jumper or removing the CR2032 battery.' },
    ],
    maintenanceTips: [
      { ar: 'نظف الغبار بهواء مضغوط جاف وتجنب لمس المكونات السطحية (SMD).', en: 'Remove dust with dry compressed air and avoid brushing delicate SMD components.' },
      { ar: 'لا تحدث BIOS إلا عند الحاجة ومع استقرار مصدر الكهرباء (UPS مفضل).', en: 'Only update BIOS when needed and ensure uninterrupted power.' },
    ],
    misconceptions: [
      {
        myth: { ar: 'اللوحة الأم الأغلى تزيد سرعة الألعاب تلقائياً.', en: 'A more expensive motherboard automatically increases gaming FPS.' },
        reality: { ar: 'اللوحة الأم توفر الثبات والمنافذ وتبريد VRM؛ الأداء الأساسي يحدده المعالج وبطاقة الشاشة.', en: 'Motherboards provide power stability, VRM thermals, and I/O features; primary compute performance comes from CPU and GPU.' },
      },
    ],
    realWorldExamples: ['ASUS TUF Gaming B650-PLUS (ATX)', 'MSI PRO B760M-A (Micro-ATX)', 'Gigabyte B650I AORUS ULTRA (Mini-ITX)'],
    interviewQuestions: [
      {
        question: { ar: 'ماذا يحدث إذا ركبت اللوحة الأم مباشرة على المعدن بدون دعائم (Standoffs)؟', en: 'What happens if you mount a motherboard directly onto a metal case tray without standoffs?' },
        answer: { ar: 'ستحدث دارة قصر (Short Circuit) في المسارات الخلفية للوحة مما يمنع الإقلاع وقد يتلف اللوحة الأم نهائياً.', en: 'Solder joints on the PCB underside will short to the metal chassis, preventing POST and potentially permanently damaging the board.' },
      },
    ],
    references: [
      { title: 'ATX Specification Guide', source: 'Intel Form Factors', note: { ar: 'المواصفة الرسمية لأبعاد اللوحات ومواضع التثبيت.', en: 'Official specification for ATX board dimensions and mounting holes.' } },
    ],
    relatedComponentIds: ['cpu', 'ram', 'gpu', 'psu', 'cmos_battery', 'bios_chip'],
    cableTraceTargets: ['psu', 'sata_ssd', 'case_fans'],
  },
  {
    id: 'ram',
    meshId: 'ram',
    nameEn: 'Random Access Memory (DIMM)',
    nameAr: 'ذاكرة الوصول العشوائي المكتبية',
    abbreviation: 'RAM / DIMM',
    category: 'memory',
    deviceScope: 'desktop',
    difficulty: 'beginner',
    physicalLocation: {
      ar: 'في فتحات الذاكرة الطولية (DIMM Slots) يمين مقبس المعالج على اللوحة الأم.',
      en: 'Installed vertically in the DIMM slots adjacent to the CPU socket on the motherboard.',
    },
    whatItIs: {
      ar: 'ذاكرة متطايرة فائقة السرعة تخزن بيانات وبرامج النظام قيد التشغيل الحالي للوصول المباشر من المعالج.',
      en: 'High-speed volatile memory storing active OS and application working sets for immediate CPU access.',
    },
    whatItDoes: {
      ar: 'تعمل كمساحة عمل مؤقتة سريعة بين وحدة التخزين البطيئة نسبياً والمعالج، وتفقد بياناتها عند انقطاع الكهرباء.',
      en: 'Provides fast working storage between slower persistent drives and the CPU; loses data when power is removed.',
    },
    howItWorks: {
      ar: 'تخزن كل بت كشحنة كهربائية في مكثف صغير مع ترانزستور (DRAM) يتم تنشيطها آلاف المرات في الثانية، وتنقل البيانات عبر قنوات متوازية (Dual Channel).',
      en: 'Stores each bit as an electrical charge in a tiny capacitor-transistor cell (DRAM) refreshed continually, transferring data in parallel across channels (Dual Channel).',
    },
    whyImportant: {
      ar: 'نفاد الذاكرة يجبر النظام على استخدام القرص كذاكرة افتراضية (Paging/Swapping) مما يبطئ الأداء بشكل حاد.',
      en: 'Insufficient RAM forces heavy disk paging/swapping, severely degrading system responsiveness.',
    },
    depthContent: {
      beginner: {
        ar: 'الذاكرة العشوائية مثل طاولة العمل: كلما كبرت مساحتها، استطعت فتح برامج أكثر بسلاسة. تختلف عن القرص الصلب لأنها تُمسح عند إطفاء الجهاز.',
        en: 'RAM is like a workbench: larger capacity lets you run more apps smoothly. Unlike storage, it clears when power turns off.',
      },
      intermediate: {
        ar: 'للاستفادة من القناة المزدوجة (Dual Channel) في لوحة ذات 4 فتحات، تُركب شريحتان عادة في الفتحتين A2 و B2 حسب دليل اللوحة الأم. كل جيل (DDR3/DDR4/DDR5) له موضع شق (Key Notch) مختلف.',
        en: 'For Dual Channel on 4-slot boards, populate slots A2 and B2 per the motherboard manual. DDR3, DDR4, and DDR5 have physically different notch positions.',
      },
      advanced: {
        ar: 'ذاكرة DDR5 تنقل دائرة إدارة الطاقة (PMIC) إلى شريحة الذاكرة نفسها، وتقسم القناة 64-bit إلى قناتين فرعيتين 32-bit مع On-Die ECC لتصحيح أخطاء الخلايا الداخلية (ويختلف ذلك عن Full Side-Band ECC للخوادم).',
        en: 'DDR5 moves the PMIC onto the DIMM itself, splits each module into two 32-bit sub-channels, and adds On-Die ECC (distinct from true end-to-end server ECC).',
      },
    },
    specs: [
      { label: { ar: 'عدد الدبابيس', en: 'Pin Count' }, value: '288-pin (DDR4 & DDR5 DIMM, distinct notch)' },
      { label: { ar: 'الجهد القياسي', en: 'Standard Voltage' }, value: '1.2V (DDR4) / 1.1V (DDR5)' },
      { label: { ar: 'سرعات شائعة', en: 'Common Transfer Rates' }, value: '3200–3600 MT/s (DDR4) / 4800–6400+ MT/s (DDR5)' },
    ],
    typesAndGenerations: [
      { ar: 'DDR4 DIMM: شائعة على منصات AM4 و LGA 1700 (لوحات DDR4).', en: 'DDR4 DIMM: Widely used on AM4 and DDR4 LGA 1700 boards.' },
      { ar: 'DDR5 DIMM: الجيل الأحدث لمنصات AM5 و LGA 1700/1851 (لوحات DDR5).', en: 'DDR5 DIMM: Current generation for AM5 and DDR5 LGA 1700/1851 boards.' },
      { ar: 'ECC RAM: ذاكرة تصحيح الأخطاء للخوادم ومحطات العمل المتوافقة.', en: 'ECC RAM: Error-Correcting Code memory for compatible servers and workstations.' },
    ],
    relevantConnectors: ['288-pin DIMM Slot'],
    compatibilityRequirements: [
      { ar: 'لا يمكن تركيب DDR4 في فتحة DDR5 أو العكس؛ الشق الفيزيائي يمنع ذلك.', en: 'DDR4 and DDR5 are physically and electrically incompatible.' },
      { ar: 'تأكد من عدم تجاوز السعة القصوى المدعومة من المعالج واللوحة الأم.', en: 'Total capacity must remain within CPU and motherboard limits.' },
    ],
    installationSteps: [
      { ar: 'افتح الأقفال الجانبية لفتحات DIMM الموصى بها (غالباً A2 و B2).', en: 'Open the retention latches on recommended DIMM slots (typically A2 & B2).' },
      { ar: 'طابق الشق السفلي في شريحة الذاكرة مع الحاجز داخل الفتحة.', en: 'Align the bottom key notch on the module with the ridge in the slot.' },
      { ar: 'اضغط بقوة متوازنة على الطرفين حتى تسمع صوت إغلاق الأقفال (Click).', en: 'Press firmly and evenly on both ends until the latches snap shut.' },
    ],
    upgradeability: {
      ar: 'سهلة جداً في الحواسيب المكتبية؛ يُنصح بمطابقة السعة والسرعة والتوقيتات للاستقرار.',
      en: 'Very easy on desktops; matching kits of equal capacity, speed, and timings is recommended for stability.',
    },
    failureSymptoms: [
      { ar: 'عدم ظهور صورة مع إضاءة DRAM Debug LED أو صفارات POST متكررة.', en: 'No display with DRAM Debug LED lit or POST memory beep code.' },
      { ar: 'ظهور نصف السعة فقط في نظام التشغيل بسبب عدم تثبيت شريحة بإحكام.', en: 'Only half of installed RAM detected due to an unseated stick.' },
      { ar: 'شاشات زرقاء (MEMORY_MANAGEMENT) وأخطاء في فحص MemTest86.', en: 'BSODs (MEMORY_MANAGEMENT) and errors reported by MemTest86.' },
    ],
    troubleshootingSteps: [
      { ar: 'أعد فك الشريحة وتثبيتها بقوة متساوية (Reseat RAM).', en: 'Remove and firmly reseat each RAM stick.' },
      { ar: 'اختبر كل شريحة بمفردها في الفتحة الرئيسية لتحديد الشريحة أو الفتحة التالفة.', en: 'Test one stick at a time in the primary slot to isolate a faulty stick or slot.' },
      { ar: 'أوقف XMP/EXPO مؤقتاً في BIOS للتأكد من أن المشكلة ليست عدم استقرار تردد.', en: 'Temporarily disable XMP/EXPO in BIOS to test base JEDEC stability.' },
    ],
    maintenanceTips: [
      { ar: 'أمسك الشريحة من الحواف الجانبية وتجنب لمس الأسنان النحاسية الذهبية.', en: 'Handle modules by the edges; avoid touching the gold edge contacts.' },
    ],
    misconceptions: [
      {
        myth: { ar: 'يمكن تركيب ذاكرة DDR4 داخل فتحة DDR5 لأن كلاهما 288 دبوساً.', en: 'DDR4 fits into a DDR5 slot because both have 288 pins.' },
        reality: { ar: 'موضع الشق (Notch) مختلف تماماً وإجبار التركيب يكسر الفتحة والشريحة.', en: 'The key notch is placed differently; forcing it breaks both the slot and module.' },
      },
    ],
    realWorldExamples: ['Corsair Vengeance 32GB (2×16GB) DDR5-6000', 'Kingston FURY Beast 16GB (2×8GB) DDR4-3200'],
    interviewQuestions: [
      {
        question: { ar: 'لماذا يُفضل تركيب شريحتين 8GB بدلاً من شريحة واحدة 16GB؟', en: 'Why are two 8GB sticks generally preferred over a single 16GB stick?' },
        answer: { ar: 'لتفعيل وضع القناة المزدوجة (Dual Channel) مما يضاعف عرض النطاق الترددي للذاكرة ويحسن الأداء خاصة مع الرسوميات المدمجة.', en: 'To enable Dual Channel mode, doubling memory bandwidth and noticeably improving CPU and integrated graphics performance.' },
      },
    ],
    references: [
      { title: 'JEDEC DDR4 & DDR5 SDRAM Standards', source: 'JEDEC', note: { ar: 'المعايير القياسية العالمية لذاكرة الوصول العشوائي.', en: 'Global industry specifications for DDR4/DDR5 memory.' } },
    ],
    relatedComponentIds: ['motherboard', 'cpu', 'sodimm'],
  },
  {
    id: 'gpu',
    meshId: 'gpu',
    nameEn: 'Graphics Processing Unit (Dedicated GPU)',
    nameAr: 'بطاقة الرسوميات المنفصلة',
    abbreviation: 'GPU / dGPU',
    category: 'graphics',
    deviceScope: 'desktop',
    difficulty: 'beginner',
    physicalLocation: {
      ar: 'مُركبة في فتحة PCIe x16 العلوية الأقرب للمعالج، وتُثبت بمسامير في الواجهة الخلفية للصندوق.',
      en: 'Seated in the top-most primary PCIe x16 slot closest to the CPU and bolted to the rear expansion bracket.',
    },
    whatItIs: {
      ar: 'بطاقة توسعة متخصصة تحتوي على معالج رسومي متوازي بآلاف الأنوية وذاكرة فيديو فائقة السرعة (VRAM) ونظام تبريد مستقل.',
      en: 'A dedicated expansion card housing a massively parallel graphics processor, high-bandwidth video memory (VRAM), power VRMs, and its own cooling assembly.',
    },
    whatItDoes: {
      ar: 'تعالج الرسوميات ثلاثية الأبعاد، وفك/ترميز الفيديو، ومهام الحوسبة المتوازية، وترسل إشارة العرض للشاشات عبر HDMI أو DisplayPort.',
      en: 'Renders 3D graphics, accelerates video encode/decode and parallel workloads, and drives monitors via HDMI or DisplayPort outputs.',
    },
    howItWorks: {
      ar: 'تتلقى الأوامر من المعالج عبر 16 خطاً من PCIe، وتوزع العمليات على آلاف وحدات التظليل (Shaders) المتصلة بذاكرة GDDR6/GDDR6X بعرض نطاق هائل.',
      en: 'Receives draw calls over PCIe x16 lanes and executes thousands of parallel shader threads backed by high-bandwidth GDDR6/GDDR6X VRAM.',
    },
    whyImportant: {
      ar: 'أساسية للألعاب ثلاثية الأبعاد، والمونتاج، والتصميم الهندسي (CAD)، والتشغيل متعدد الشاشات عالية الدقة.',
      en: 'Essential for 3D gaming, video editing, CAD engineering, and high-resolution multi-monitor workstations.',
    },
    depthContent: {
      beginner: {
        ar: 'بطاقة الشاشة هي المسؤولة عن رسم كل ما تراه على الشاشة. عند وجود بطاقة منفصلة يجب توصيل كابل الشاشة بها وليس بمنافذ اللوحة الأم.',
        en: 'The GPU renders everything you see on screen. Always plug your monitor cable into the GPU ports, not the motherboard ports.',
      },
      intermediate: {
        ar: 'انتبه لطول البطاقة وسماكتها (عدد الفتحات 2–3.5 Slots) بالنسبة للصندوق، ومتطلبات الطاقة من مزود الطاقة (PCIe 8-pin أو 12V-2x6).',
        en: 'Verify card length and slot thickness clearance inside the chassis, plus PSU wattage and PCIe 8-pin or 12V-2x6 power connectors.',
      },
      advanced: {
        ar: 'تستطيع فتحة PCIe توفير حتى 75W فقط، بينما يأتي باقي الاستهلاك من كابلات الطاقة الإضافية. يجب تجنب استخدام كابل متفرع واحد (Daisy-chain) للبطاقات عالية الاستهلاك، والتأكد من إدخال موصل 12V-2x6 بالكامل دون ثني حاد.',
        en: 'The PCIe slot supplies up to 75W; remaining power comes from supplemental cables. Avoid daisy-chaining high-TDP GPUs and ensure 12V-2x6 connectors are fully seated without sharp bends.',
      },
    },
    specs: [
      { label: { ar: 'واجهة التوصيل', en: 'Host Interface' }, value: 'PCIe 4.0 / 5.0 x16' },
      { label: { ar: 'ذاكرة الفيديو', en: 'Video Memory (VRAM)' }, value: '8GB – 24GB+ GDDR6 / GDDR6X' },
      { label: { ar: 'موصلات الطاقة', en: 'Power Connectors' }, value: '6+2-pin PCIe / 12V-2x6 (16-pin)' },
      { label: { ar: 'مخارج الشاشة', en: 'Display Outputs' }, value: 'HDMI 2.1, DisplayPort 1.4a / 2.1' },
    ],
    typesAndGenerations: [
      { ar: 'بطاقة منفصلة (Dedicated GPU): لوحة كاملة مع VRAM ومبرد مخصص.', en: 'Dedicated GPU: Discrete expansion card with dedicated VRAM and cooling.' },
      { ar: 'رسوميات مدمجة (Integrated GPU / iGPU): مدمجة داخل شريحة المعالج وتشارك ذاكرة النظام RAM.', en: 'Integrated GPU (iGPU): Built into the CPU die, sharing system RAM.' },
    ],
    relevantConnectors: ['PCIe x16 Slot', '6+2-pin PCIe Power', '12V-2x6 (12VHPWR)', 'HDMI', 'DisplayPort'],
    compatibilityRequirements: [
      { ar: 'التحقق من أقصى طول للبطاقة يدعمه صندوق الحاسوب.', en: 'Card length must not exceed the case maximum GPU clearance.' },
      { ar: 'توفر استطاعة وموصلات كافية في مزود الطاقة (PSU).', en: 'PSU must meet recommended wattage and provide required PCIe/12V-2x6 cables.' },
    ],
    installationSteps: [
      { ar: 'أزل أغطية الفتحات الخلفية المناسبة في الصندوق وافتح قفل فتحة PCIe x16.', en: 'Remove corresponding rear chassis slot covers and open the PCIe x16 retention latch.' },
      { ar: 'أدخل البطاقة عمودياً حتى يُغلق القفل، ثم ثبتها بمسامير في الهيكل الخلفي.', en: 'Insert card straight into PCIe x16 until latch clicks, then secure bracket screws.' },
      { ar: 'صل كابلات الطاقة المطلوبة من مزود الطاقة بالكامل.', en: 'Connect all required PCIe / 12V-2x6 power cables firmly.' },
    ],
    upgradeability: {
      ar: 'سهلة الترقية جداً في الحواسيب المكتبية بشرط توافق الصندوق ومزود الطاقة.',
      en: 'Highly upgradeable on desktops provided PSU capacity and chassis clearance allow.',
    },
    failureSymptoms: [
      { ar: 'لا توجد إشارة عرض مع إضاءة VGA Debug LED.', en: 'No video output with VGA Debug LED illuminated.' },
      { ar: 'تشوهات بصرية أو خطوط ملونة (Artifacts) أو توقف تعريف العرض.', en: 'Visual artifacts, colored lines, or display driver crashes.' },
      { ar: 'ارتفاع الحرارة فوق 90°C وانخفاض الأداء (Thermal Throttling).', en: 'Thermal throttling or overheating above safe operating limits.' },
    ],
    troubleshootingSteps: [
      { ar: 'تحقق من توصيل كابل الشاشة ببطاقة الرسوميات وليس باللوحة الأم.', en: 'Confirm monitor cable is plugged into the GPU, not the motherboard I/O.' },
      { ar: 'تحقق من تثبيت البطاقة وكابلات الطاقة PCIe بالكامل.', en: 'Reseat the GPU and verify all power connectors are fully clicked in.' },
      { ar: 'اختبر كابل عرض مختلفاً أو أعد تثبيت التعريف بنظافة (DDU).', en: 'Test another display cable/port or perform a clean driver reinstall.' },
    ],
    maintenanceTips: [
      { ar: 'نظف مراوح وزعانف المشتت دورياً من الغبار باستخدام هواء مضغوط مع تثبيت ريش المروحة.', en: 'Dust heatsink fins regularly while holding fan blades stationary.' },
      { ar: 'استخدم دعامة للبطاقات الثقيلة لمنع ترهل فتحة PCIe (GPU Sag).', en: 'Use an anti-sag bracket for heavy 3-slot GPUs.' },
    ],
    misconceptions: [
      {
        myth: { ar: 'توصيل الشاشة باللوحة الأم يستفيد تلقائياً من بطاقة الشاشة المنفصلة.', en: 'Plugging the monitor into the motherboard still uses the dedicated GPU directly.' },
        reality: { ar: 'في الحاسوب المكتبي يؤدي ذلك لاستخدام الرسوميات المدمجة أو عدم ظهور أي صورة إذا لم يملك المعالج iGPU.', en: 'On desktops this uses the iGPU or outputs no signal at all if the CPU lacks integrated graphics.' },
      },
    ],
    realWorldExamples: ['NVIDIA GeForce RTX 4070 Super', 'AMD Radeon RX 7800 XT', 'Intel Arc B580'],
    interviewQuestions: [
      {
        question: { ar: 'مستخدم اشتكى أن الحاسوب يعمل والمراوح تدور لكن الشاشة سوداء بعد تركيب بطاقة شاشة جديدة. ما أول 3 فحوصات؟', en: 'A user reports fans spin after installing a new GPU, but the screen is black. What are your first 3 checks?' },
        answer: { ar: '1) التأكد أن كابل الشاشة موصول ببطاقة الرسوميات وليس باللوحة الأم، 2) التأكد من توصيل كابلات طاقة PCIe بالكامل، 3) إعادة تثبيت البطاقة في فتحة PCIe وفحص مؤشر VGA LED.', en: '1) Verify monitor cable is in the GPU not motherboard, 2) verify PCIe power cables are fully seated, 3) reseat GPU and check VGA POST LED.' },
      },
    ],
    references: [
      { title: 'PCI-SIG PCI Express Base Specification', source: 'PCI-SIG', note: { ar: 'مواصفة عرض النطاق وتوزيع الطاقة عبر فتحات PCIe.', en: 'Official standard for PCIe lane bandwidth and slot power.' } },
    ],
    relatedComponentIds: ['motherboard', 'psu', 'hdmi_dp', 'pcie_power'],
    cableTraceTargets: ['psu', 'motherboard'],
  },
  {
    id: 'psu',
    meshId: 'psu',
    nameEn: 'Power Supply Unit',
    nameAr: 'مزود الطاقة',
    abbreviation: 'PSU',
    category: 'power',
    deviceScope: 'desktop',
    difficulty: 'beginner',
    physicalLocation: {
      ar: 'في الحجرة السفلية الخلفية لصندوق الحاسوب، وغالباً ما تُواجه مروحته الفتحة السفلية المزودة بفلتر غبار.',
      en: 'Mounted in the bottom-rear shroud compartment of modern desktop cases, typically with its intake fan facing the filtered bottom vent.',
    },
    whatItIs: {
      ar: 'وحدة تحويل طاقة تبديلية (SMPS) تحول التيار المتردد (AC) من مقبس الحائط إلى جهود تيار مستمر (DC) منظمة (+12V و +5V و +3.3V).',
      en: 'A switched-mode power supply (SMPS) converting wall AC mains into tightly regulated DC rails (+12V, +5V, +3.3V) for internal hardware.',
    },
    whatItDoes: {
      ar: 'يمد جميع المكونات بطاقة مستقرة مع دوائر حماية ضد زيادة الجهد (OVP) والتيار (OCP) ودارة القصر (SCP).',
      en: 'Supplies stable DC power to all components with built-in protection circuits (OVP, OCP, OPP, SCP, OTP).',
    },
    howItWorks: {
      ar: 'يعادل التيار المتردد ثم يرفعه لتردد عالٍ ويمرره عبر محولات ومنظمات DC-DC لإنتاج خط +12V الرئيسي الذي يغذي المعالج وبطاقة الشاشة.',
      en: 'Rectifies AC input, applies Active PFC, switches at high frequency through isolation transformers, and regulates DC-DC rails—primarily +12V for CPU and GPU.',
    },
    whyImportant: {
      ar: 'مزود الطاقة الرديء قد يسبب إعادة تشغيل عشوائية أو تلفاً دائماً للوحة الأم والأقراص وبطاقة الشاشة.',
      en: 'A poor or undersized PSU causes random shutdowns and can permanently damage motherboards, drives, and GPUs.',
    },
    depthContent: {
      beginner: {
        ar: 'مزود الطاقة يحول كهرباء المنزل إلى طاقة آمنة لقطع الحاسوب. تحذير أمان صارم: لا تفتح هيكل مزود الطاقة أبداً لأن مكثفاته تحتفظ بشحنة قاتلة حتى بعد فصله.',
        en: 'The PSU converts wall electricity into safe DC rails. Strict safety rule: NEVER open a PSU casing—internal capacitors hold lethal charge even unplugged.',
      },
      intermediate: {
        ar: 'تتوفر مزودات طاقة غير معيارية (Non-Modular)، ونصف معيارية (Semi-Modular)، ومعيارية بالكامل (Full Modular). شهادة 80 PLUS (Bronze/Gold/Platinum) تقيس كفاءة الطاقة وليس الجودة وحدها.',
        en: 'Available in Non-Modular, Semi-Modular, and Fully Modular cabling. 80 PLUS ratings measure energy efficiency, not overall component quality alone.',
      },
      advanced: {
        ar: 'معيار ATX 3.0 / 3.1 يحدد قدرة المزود على تحمل قفزات الطاقة اللحظية (Power Excursions حتى 200% من الاستطاعة الاسمية لمدة مللي ثانية) ويدعم موصل 12V-2x6 المحسن بأرجل استشعار أقصر للأمان.',
        en: 'ATX 3.0/3.1 specifies transient power excursion handling (up to 200% rated power briefly) and introduces the revised 12V-2x6 connector with shorter sense pins for safer mating.',
      },
    },
    specs: [
      { label: { ar: 'الجهود الخارجة', en: 'DC Output Rails' }, value: '+12V, +5V, +3.3V, +5VSB' },
      { label: { ar: 'الاستطاعة الشائعة', en: 'Common Wattages' }, value: '550W / 650W / 750W / 850W / 1000W+' },
      { label: { ar: 'المعايير', en: 'Standards' }, value: 'ATX 2.x / ATX 3.0 / ATX 3.1, 80 PLUS' },
    ],
    typesAndGenerations: [
      { ar: 'Non-Modular: جميع الكابلات ثابتة ولا يمكن فصل الزائد منها.', en: 'Non-Modular: All cables permanently attached.' },
      { ar: 'Semi-Modular: الكابلات الأساسية ثابتة والباقي قابل للفصل.', en: 'Semi-Modular: Essential 24-pin/EPS fixed, auxiliary cables detachable.' },
      { ar: 'Full Modular: جميع الكابلات قابلة للفصل لسهولة التنظيم. تحذير: لا تخلط كابلات مزودات مختلفة!', en: 'Full Modular: All cables detachable. WARNING: Never mix modular cables between different PSU models!' },
    ],
    relevantConnectors: ['24-pin ATX', '4+4-pin EPS CPU', '6+2-pin PCIe', '12V-2x6', 'SATA Power'],
    compatibilityRequirements: [
      { ar: 'استطاعة كافية لمجموع استهلاك المعالج والبطاقة مع هامش أمان 20–30%.', en: 'Adequate wattage headroom (20–30%) above total CPU + GPU + system load.' },
      { ar: 'مراعاة طول مزود الطاقة ونوع الصندوق (ATX مقابل SFX).', en: 'Match PSU form factor (ATX vs SFX) and length to case shroud clearance.' },
    ],
    installationSteps: [
      { ar: 'أطفئ مفتاح I/O على وضع O وافصل سلك الكهرباء.', en: 'Switch rear rocker to O (Off) and keep AC cord disconnected.' },
      { ar: 'أدخل المزود مع توجيه المروحة نحو فتحة التهوية السفلية وثبته بـ 4 مسامير خلفية.', en: 'Position PSU with intake fan toward bottom filtered vent and fasten 4 rear screws.' },
      { ar: 'صل الكابلات باستخدام كابلات نفس المزود فقط.', en: 'Connect required cables using ONLY cables supplied with that exact PSU.' },
    ],
    upgradeability: {
      ar: 'مرتفعة؛ غالباً ما يُرقّى عند الانتقال لبطاقة رسوميات أعلى استهلاكاً. يجب دائماً استبدال جميع الكابلات المعيارية عند تغيير المزود.',
      en: 'High; commonly upgraded alongside stronger GPUs. Always replace all modular cables when swapping PSUs.',
    },
    failureSymptoms: [
      { ar: 'عدم استجابة الجهاز نهائياً أو سماع صوت نقرة حماية (Protection Click) ثم توقف.', en: 'No power at all, or audible protection relay click followed by immediate shutdown.' },
      { ar: 'إعادة تشغيل فجائية أثناء اللعب أو الضغط العالي على GPU.', en: 'Sudden hard reboot specifically under heavy GPU/CPU gaming load.' },
    ],
    troubleshootingSteps: [
      { ar: 'تحقق من مفتاح الطاقة الخلفي ومقبس الحائط وسلك C13.', en: 'Verify wall outlet, C13 power cord, and rear PSU I/O switch.' },
      { ar: 'استخدم جهاز فحص مزود الطاقة (PSU Tester) أو مقياس متعدد الجهد للتحقق من خطوط +12V/+5V/+3.3V.', en: 'Test rail voltages with a dedicated PSU tester or multimeter.' },
    ],
    maintenanceTips: [
      { ar: 'نظف فلتر الغبار السفلي أسفل مروحة مزود الطاقة كل 2–3 أشهر.', en: 'Clean the bottom dust filter under the PSU intake every 2–3 months.' },
      { ar: 'تحذير قاتل: لا تفتح مزود الطاقة للصيانة الداخلية أبداً.', en: 'Lethal hazard warning: NEVER open a PSU enclosure.' },
    ],
    misconceptions: [
      {
        myth: { ar: 'كابلات المزودات المعيارية (Modular) موحدة بين جميع الشركات.', en: 'Modular PSU cables are standardized across brands.' },
        reality: { ar: 'توزيع الدبابيس جهة المزود (PSU-side pinout) يختلف بين الطرازات وخلطها يحرق الأقراص واللوحة الأم فوراً.', en: 'PSU-side pinouts vary even within the same brand; mixing them can instantly destroy drives and motherboards.' },
      },
    ],
    realWorldExamples: ['Seasonic Focus GX-750 (ATX 3.0)', 'Corsair RM850x (Full Modular)', 'be quiet! Pure Power 12 M'],
    interviewQuestions: [
      {
        question: { ar: 'لماذا يُمنع تماماً فتح مزود الطاقة أو خلط الكابلات المعيارية بين مزودين؟', en: 'Why must you never open a PSU or reuse modular cables from another PSU?' },
        answer: { ar: 'المكثفات عالية الجهد داخل المزود تحتفظ بشحنة كهربائية خطيرة حتى بعد فصله، وخلط الكابلات المعيارية قد يرسل +12V إلى خط +5V أو الأرضي مما يحرق المكونات.', en: 'Primary bulk capacitors retain dangerous high-voltage charge even unplugged, and mismatched PSU-side pinouts can send +12V to ground or +5V lines, destroying hardware.' },
      },
    ],
    references: [
      { title: 'Intel ATX Version 3.0/3.1 Power Supply Design Guide', source: 'Intel', note: { ar: 'المواصفة الهندسية الحديثة لمزودات الطاقة وموصل 12V-2x6.', en: 'Engineering standard for modern PSUs and 12V-2x6.' } },
    ],
    relatedComponentIds: ['motherboard', 'gpu', 'cpu', 'atx_24pin', 'pcie_power'],
    cableTraceTargets: ['motherboard', 'gpu', 'cpu', 'sata_ssd', 'hdd'],
  },
  {
    id: 'nvme_ssd',
    meshId: 'nvme_ssd',
    nameEn: 'M.2 NVMe Solid State Drive',
    nameAr: 'قرص الحالة الصلبة M.2 NVMe',
    abbreviation: 'M.2 NVMe SSD',
    category: 'storage',
    deviceScope: 'both',
    difficulty: 'beginner',
    physicalLocation: {
      ar: 'مُثبت أفقياً داخل فتحة M.2 على اللوحة الأم (غالباً بين المعالج وبطاقة الشاشة) أو على لوحة المحمول.',
      en: 'Mounted flat in an M.2 slot on the motherboard (often between CPU and primary PCIe slot) or inside a laptop chassis.',
    },
    whatItIs: {
      ar: 'وحدة تخزين غير متطايرة عالية السرعة تستخدم ذاكرة NAND Flash وتعمل ببروتوكول NVMe مباشرة عبر خطوط PCIe.',
      en: 'High-speed non-volatile solid-state storage using NAND flash memory and communicating via the NVMe protocol directly over PCIe lanes.',
    },
    whatItDoes: {
      ar: 'تخزن نظام التشغيل والبرامج والملفات بسرعات قراءة وكتابة تتفوق بعدة أضعاف على SATA SSD والأقراص الميكانيكية.',
      en: 'Stores the OS, applications, and files with multi-gigabyte/sec throughput and ultra-low latency compared to SATA SSDs and HDDs.',
    },
    howItWorks: {
      ar: 'تتخطى عنق الزجاجة في واجهة SATA القديمة وتستخدم حتى 4 خطوط PCIe مع آلاف صفوف الأوامر المتوازية (64K queues) بقيادة متحكم SSD وذاكرة DRAM/HMB.',
      en: 'Bypasses legacy SATA AHCI bottlenecks by using PCIe x4 lanes and up to 64,000 parallel command queues managed by an onboard controller and DRAM/HMB cache.',
    },
    whyImportant: {
      ar: 'توفر إقلاعاً فورياً للنظام وتحميلاً سريعاً للبرامج والألعاب مع استهلاك منخفض للطاقة وبدون أجزاء متحركة.',
      en: 'Delivers fast OS boot, snappy app loading, silent shock-resistant operation, and compact form factor for both desktops and laptops.',
    },
    depthContent: {
      beginner: {
        ar: 'شريحة تخزين صغيرة بحجم قطعة العلكة (عادة مقاس 2280: عرض 22مم وطول 80مم) تركب مباشرة على اللوحة الأم دون كابلات طاقة أو بيانات.',
        en: 'A gum-stick-sized drive (most commonly 2280: 22mm wide × 80mm long) that plugs directly into the motherboard with zero cables.',
      },
      intermediate: {
        ar: 'انتبه للفرق بين شكل الفتحة (M.2) والبروتوكول (NVMe PCIe مقابل SATA M.2). أقراص NVMe تستخدم شق M-Key بينما بعض أقراص SATA M.2 تستخدم B+M Key.',
        en: 'Distinguish form factor (M.2) from protocol (NVMe PCIe vs SATA). NVMe drives use M-Key; legacy M.2 SATA drives typically use B+M Key.',
      },
      advanced: {
        ar: 'السرعة الفعلية تتأثر بجيل PCIe (Gen3 ~3.5GB/s، Gen4 ~7GB/s، Gen5 ~12–14GB/s)، ونوع الخلايا (TLC مقابل QLC)، ووجود ذاكرة DRAM أو Host Memory Buffer، ومعامل التحمل TBW، وتبريد المتحكم لتجنب Thermal Throttling.',
        en: 'Sustained speed depends on PCIe generation (Gen3/4/5), NAND type (TLC vs QLC), DRAM vs HMB cache, SLC cache exhaustion, TBW endurance rating, and controller heatsink cooling.',
      },
    },
    specs: [
      { label: { ar: 'الأبعاد الشائعة', en: 'Common Sizes' }, value: 'M.2 2280 (Desktop/Laptop), 2230 / 2242 (Compact)' },
      { label: { ar: 'المفتاح الفيزيائي', en: 'Keying' }, value: 'M-Key (PCIe x4 NVMe)' },
      { label: { ar: 'النطاق الترددي التقريبي', en: 'Sequential Throughput' }, value: '~3,500 MB/s (Gen3) / ~7,000 MB/s (Gen4)' },
    ],
    typesAndGenerations: [
      { ar: 'M.2 NVMe (PCIe 3.0 / 4.0 / 5.0): الأسرع والأكثر انتشاراً حالياً.', en: 'M.2 NVMe (PCIe 3.0 / 4.0 / 5.0): Fastest modern standard.' },
      { ar: 'M.2 SATA: نفس الشكل الفيزيائي لكن بسرعة محدودة (~550 MB/s) ولا يعمل في الفتحات التي تدعم NVMe فقط.', en: 'M.2 SATA: Same physical stick shape but capped at ~550 MB/s; incompatible with NVMe-only slots.' },
    ],
    relevantConnectors: ['M.2 M-Key Slot (PCIe x4)'],
    compatibilityRequirements: [
      { ar: 'يجب أن تدعم فتحة M.2 في اللوحة بروتوكول NVMe وطول القرص (مثل 2280).', en: 'Motherboard M.2 slot must support NVMe protocol and physical drive length (e.g., 2280).' },
      { ar: 'بعض اللوحات تعطل منفذي SATA عند استخدام فتحة M.2 ثانية (راجع دليل اللوحة).', en: 'Some motherboards disable specific SATA ports when secondary M.2 slots are populated.' },
    ],
    installationSteps: [
      { ar: 'أزل مشتت M.2 (إن وجد) وانزع الملصق البلاستيكي عن الوسادة الحرارية.', en: 'Remove the motherboard M.2 heatsink (if present) and peel protective plastic off the thermal pad.' },
      { ar: 'أدخل القرص بزاوية 30 درجة في فتحة M.2 حتى يستقر تماماً.', en: 'Insert the drive at a ~30° angle until gold contacts seat fully.' },
      { ar: 'اضغطه بلطف لأسفل وثبته بمسمار M.2 الصغير أو القفل السريع.', en: 'Press down gently onto the standoff and fasten the M.2 screw or tool-less latch.' },
    ],
    upgradeability: {
      ar: 'ممتازة في الحواسيب المكتبية ومعظم المحمولة (باستثناء الأجهزة ذات التخزين الملحوم).',
      en: 'High on desktops and most serviceable laptops (except ultrabooks with soldered storage).',
    },
    failureSymptoms: [
      { ar: 'عدم ظهور القرص في BIOS أو ظهور رسالة No Bootable Device.', en: 'Drive missing in BIOS/UEFI or "No Bootable Device" error.' },
      { ar: 'تحذيرات SMART (Percentage Used / Media Errors) أو بطء شديد مفاجئ.', en: 'SMART warnings (Percentage Used / Media Errors) or sudden severe slowdowns.' },
    ],
    troubleshootingSteps: [
      { ar: 'أعد تركيب القرص وتأكد من وضع التخزين في BIOS (AHCI/NVMe و UEFI Boot).', en: 'Reseat the drive and check BIOS storage mode (NVMe/UEFI).' },
      { ar: 'تحقق في إدارة الأقراص (Disk Management) إن كان القرص جديداً ويحتاج تهيئة (Initialize & Format).', en: 'For new drives, open Disk Management to initialize (GPT) and create a volume.' },
      { ar: 'افحص حالة SMART ودرجة حرارة القرص وتأكد من وجود مساحة فارغة 10–15% على الأقل.', en: 'Check SMART health attributes, controller temps, and keep at least 10–15% free space.' },
    ],
    maintenanceTips: [
      { ar: 'لا تقم بإلغاء التجزئة (Defragment) لأقراص SSD؛ استخدم أمر TRIM فقط.', en: 'Never defragment an SSD; rely on OS TRIM optimization.' },
      { ar: 'احتفظ بنسخ احتياطية منتظمة لأن أعطال SSD قد تحدث فجأة دون أصوات تحذيرية.', en: 'Maintain backups because SSD failures can occur abruptly without mechanical warning sounds.' },
    ],
    misconceptions: [
      {
        myth: { ar: 'كل قرص M.2 هو تلقائياً قرص NVMe فائق السرعة.', en: 'Every M.2 drive is automatically a fast NVMe drive.' },
        reality: { ar: 'M.2 هو مجرد شكل فيزيائي؛ يمكن أن يكون القرص SATA بطيئاً أو NVMe سريعاً.', en: 'M.2 is only a physical form factor; the underlying protocol can be slower SATA or faster NVMe.' },
      },
    ],
    realWorldExamples: ['Samsung 990 PRO 2TB (PCIe 4.0)', 'WD Black SN850X', 'Crucial P3 Plus'],
    interviewQuestions: [
      {
        question: { ar: 'ركّب المستخدم قرص M.2 NVMe جديداً، يظهر في BIOS لكنه لا يظهر في مستكشف ملفات Windows. ما السبب والحل؟', en: 'A newly installed M.2 NVMe SSD appears in BIOS but not in Windows File Explorer. Why and how do you fix it?' },
        answer: { ar: 'الأقراص الجديدة تكون غير مهيأة (Unallocated). الحل هو فتح Disk Management، ثم Initialize Disk (GPT)، ثم إنشاء New Simple Volume وتهيئته بنظام NTFS.', en: 'New drives are uninitialized/unallocated. Open Disk Management, initialize as GPT, and create/format a New Simple Volume (NTFS).' },
      },
    ],
    references: [
      { title: 'NVM Express Base Specification', source: 'NVM Express', note: { ar: 'المعيار الرسمي لبروتوكول NVMe.', en: 'Official NVMe protocol architecture specification.' } },
    ],
    relatedComponentIds: ['motherboard', 'sata_ssd', 'hdd'],
  },
  {
    id: 'cpu_cooler',
    meshId: 'cpu_cooler',
    nameEn: 'CPU Cooler (Air Tower & AIO Liquid)',
    nameAr: 'مبرد المعالج (هوائي ومائي مغلق)',
    abbreviation: 'HSF / AIO',
    category: 'cooling',
    deviceScope: 'desktop',
    difficulty: 'beginner',
    physicalLocation: {
      ar: 'مُثبت مباشرة فوق سطح المعالج (IHS) عبر قاعدة معدنية ومعجون حراري.',
      en: 'Mounted directly onto the CPU Integrated Heat Spreader (IHS) with thermal paste and retention brackets.',
    },
    whatItIs: {
      ar: 'منظومة تبديد حرارة تنقل الطاقة الحرارية من المعالج إلى زعانف معدنية (مبرد هوائي) أو سائل ومشعاع (مبرد مائي AIO) لتطردها المراوح.',
      en: 'A thermal dissipation assembly transferring heat from the CPU IHS into fin stacks (air tower) or a closed liquid loop and radiator (AIO) exhausted by fans.',
    },
    whatItDoes: {
      ar: 'يحافظ على درجة حرارة المعالج ضمن الحدود الآمنة لمنع الاختناق الحراري (Thermal Throttling) أو الإغلاق الوقائي.',
      en: 'Keeps CPU junction temperatures within safe operating thresholds to prevent thermal throttling or emergency shutdown.',
    },
    howItWorks: {
      ar: 'المبرد الهوائي يستخدم أنابيب حرارية نحاسية (Heat Pipes) تعتمد على التبخير والتكثيف الداخلي لنقل الحرارة لزعانف الألومنيوم؛ المبرد المائي يضخ سائلاً من الكتلة المائية إلى مشعاع (Radiator) مثبّت في الصندوق.',
      en: 'Air coolers use phase-change copper heat pipes feeding aluminum fins; AIO liquid coolers pump coolant from a coldplate block through tubes to a case-mounted radiator.',
    },
    whyImportant: {
      ar: 'بدون تبريد كافٍ وتلامس محكم، ترتفع حرارة المعالج إلى 100°C خلال ثوانٍ مما يقلص الأداء والعمر الافتراضي.',
      en: 'Without proper mounting and thermal transfer, a CPU reaches 100°C within seconds, throttling severely or shutting off.',
    },
    depthContent: {
      beginner: {
        ar: 'تأكد دائماً من نزع الملصق البلاستيكي الشفاف أسفل قاعدة المبرد قبل التركيب وتوصيل المروحة بمنفذ CPU_FAN.',
        en: 'Always peel the clear protective plastic film off the cooler coldplate before mounting and plug the fan into CPU_FAN.',
      },
      intermediate: {
        ar: 'يتميز المبرد الهوائي باعتمادية عالية وعدم وجود مضخة؛ بينما يوفر المبرد المائي AIO (240/360mm) مساحة أفضل حول الذاكرة وقدرة حرارية أعلى للمعالجات عالية الاستهلاك.',
        en: 'Air coolers offer high reliability with zero pump failure risk; 240/360mm AIOs offer RAM clearance and high thermal soak capacity for high-TDP CPUs.',
      },
      advanced: {
        ar: 'في المبردات المائية يجب ألا تكون المضخة هي أعلى نقطة في الدائرة حتى لا تتجمع فقاعات الهواء داخلها، ويجب توصيل المضخة بمنفذ AIO_PUMP أو تشغيلها بسرعة ثابتة مناسبة.',
        en: 'In AIO installations, ensure the pump block is never the highest point in the loop to avoid air entrapment and premature pump wear; connect pumps to AIO_PUMP.',
      },
    },
    specs: [
      { label: { ar: 'مقاسات المشعاعات المائية', en: 'AIO Radiator Sizes' }, value: '120mm / 240mm / 280mm / 360mm' },
      { label: { ar: 'موصل المروحة', en: 'Fan Header' }, value: '4-pin PWM (CPU_FAN / AIO_PUMP)' },
      { label: { ar: 'الارتفاع الهوائي الشائع', en: 'Typical Air Tower Height' }, value: '135mm – 165mm' },
    ],
    typesAndGenerations: [
      { ar: 'مبرد هوائي برج (Tower Air Cooler): أنابيب نحاسية + زعانف ألومنيوم + مروحة أو اثنتان.', en: 'Tower Air Cooler: Copper heat pipes, aluminum fin stack, 1–2 PWM fans.' },
      { ar: 'مبرد مائي مغلق (AIO Liquid Cooler): كتلة مضخة + أنابيب + مشعاع + مراوح ضغط ثابت.', en: 'All-in-One (AIO) Liquid Cooler: Pump/coldplate block, tubing, radiator, static-pressure fans.' },
    ],
    relevantConnectors: ['4-pin CPU_FAN', '4-pin AIO_PUMP'],
    compatibilityRequirements: [
      { ar: 'يجب أن يتضمن المبرد قوس تركيب متوافقاً مع مقبس المعالج (مثل AM5 أو LGA 1700).', en: 'Mounting bracket kit must support the target CPU socket.' },
      { ar: 'التحقق من أقصى ارتفاع لمبرد الهواء أو دعم مقاس المشعاع في الصندوق.', en: 'Verify case CPU cooler height clearance or radiator mounting clearance.' },
    ],
    installationSteps: [
      { ar: 'ثبت اللوحة الخلفية وقواعد التثبيت الخاصة بالمقبس.', en: 'Install the socket-specific backplate and standoffs.' },
      { ar: 'انزع الملصق الوقائي عن القاعدة وضع نقطة معجون حراري بحجم حبة البازلاء في منتصف المعالج.', en: 'Peel the coldplate protective film and apply a pea-sized dot of thermal paste on the CPU center.' },
      { ar: 'اربط المسامير بشكل متقاطع تدريجياً (X-pattern) وصل سلك المروحة بمنفذ CPU_FAN.', en: 'Tighten mounting screws evenly in an X-pattern and connect to CPU_FAN.' },
    ],
    upgradeability: {
      ar: 'مرتفعة؛ ترقية المبرد المرفق إلى مبرد برج أو AIO تقلل الضوضاء والحرارة بشكل ملحوظ.',
      en: 'High; upgrading from a stock cooler dramatically reduces noise and operating temperatures.',
    },
    failureSymptoms: [
      { ar: 'ارتفاع حرارة المعالج إلى 95–100°C حتى أثناء الخمول.', en: 'CPU temps spiking to 95–100°C even at idle.' },
      { ar: 'رسالة CPU Fan Error عند الإقلاع أو توقف مروحة/مضخة.', en: 'CPU Fan Error on POST or dead fan/AIO pump.' },
    ],
    troubleshootingSteps: [
      { ar: 'تحقق من دوران المروحة وتوصيلها بمنفذ CPU_FAN.', en: 'Verify fan spins and is plugged into CPU_FAN.' },
      { ar: 'فك المبرد وتأكد من إزالة الملصق البلاستيكي وتوزيع المعجون الحراري بالتساوي.', en: 'Remove cooler to check for forgotten plastic film and proper paste spread.' },
    ],
    maintenanceTips: [
      { ar: 'نظف زعانف المشتت أو المشعاع من الغبار كل 6 أشهر.', en: 'Clear dust from heatsink fins or radiator cores every 6 months.' },
    ],
    misconceptions: [
      {
        myth: { ar: 'وضع كمية كبيرة جداً من المعجون الحراري يبرد المعالج بشكل أفضل.', en: 'Applying a huge amount of thermal paste cools better.' },
        reality: { ar: 'المعجون يملأ الفراغات المجهرية فقط؛ الطبقة السميكة تعزل الحرارة وقد تفيض حول المقبس.', en: 'Paste only fills microscopic surface imperfections; excess thickness reduces heat transfer and makes a mess.' },
      },
    ],
    realWorldExamples: ['Noctua NH-D15 (Air)', 'Thermalright Peerless Assassin 120', 'Arctic Liquid Freezer III 240 (AIO)'],
    interviewQuestions: [
      {
        question: { ar: 'ما السبب الأكثر شيوعاً لوصول حرارة معالج مركب حديثاً إلى 100°C خلال دقائق؟', en: 'What is the most common cause of a newly built PC hitting 100°C CPU temperature within minutes?' },
        answer: { ar: 'عدم إحكام تثبيت المبرد، أو نسيان إزالة الملصق البلاستيكي عن قاعدة المبرد، أو عدم توصيل مضخة AIO/مروحة المعالج.', en: 'Uneven/loose cooler mounting, leaving the protective plastic sticker on the coldplate, or an unplugged AIO pump/CPU fan.' },
      },
    ],
    references: [
      { title: 'Thermal Design & Airflow Engineering Notes', source: 'Noctua / GamersNexus', note: { ar: 'إرشادات تركيب المبردات وتوجيه مشعاعات AIO.', en: 'Mounting guidance and AIO radiator orientation best practices.' } },
    ],
    relatedComponentIds: ['cpu', 'thermal_paste', 'case_fans'],
    cableTraceTargets: ['motherboard'],
  },
  {
    id: 'sata_ssd',
    meshId: 'sata_ssd',
    nameEn: '2.5-inch SATA SSD',
    nameAr: 'قرص الحالة الصلبة SATA مقاس 2.5 بوصة',
    abbreviation: 'SATA SSD',
    category: 'storage',
    deviceScope: 'both',
    difficulty: 'beginner',
    physicalLocation: {
      ar: 'مُثبت في حامل أقراص 2.5 بوصة داخل الصندوق المكتبي (غالباً خلف صينية اللوحة الأم) أو في حجرة 2.5 بوصة ببعض المحمولة الأكبر حجماً.',
      en: 'Mounted in a 2.5-inch drive sled in a desktop case (often behind the motherboard tray) or inside older/larger laptops with a 2.5" bay.',
    },
    whatItIs: {
      ar: 'قرص تخزين صلب بذاكرة فلاش يتصل عبر واجهة SATA III ويوفر ترقية هائلة مقارنة بالأقراص الميكانيكية HDD.',
      en: 'A 2.5-inch NAND flash solid-state drive connecting over SATA III, offering a dramatic speed upgrade over mechanical HDDs.',
    },
    whatItDoes: {
      ar: 'يخزن البيانات والأنظمة بدون أجزاء متحركة بسرعة تصل حتى ~550 MB/s.',
      en: 'Stores OS and data silently with zero moving parts at up to ~550 MB/s sequential throughput.',
    },
    howItWorks: {
      ar: 'يحتاج إلى كابلين: كابل SATA Data (7-pin) متصل باللوحة الأم، وكابل SATA Power (15-pin) قادم من مزود الطاقة.',
      en: 'Requires two separate connections on desktops: a 7-pin SATA Data cable to the motherboard and a 15-pin SATA Power cable from the PSU.',
    },
    whyImportant: {
      ar: 'الخيار الأفضل لترقية الحواسيب القديمة التي لا تملك فتحات M.2 ولإضافة مساحة تخزين ثانوية موثوقة.',
      en: 'The go-to upgrade for older desktops/laptops lacking M.2 slots and a reliable secondary storage tier.',
    },
    depthContent: {
      beginner: {
        ar: 'يبدو كعلبة صغيرة رفيعة ولا يصدر أي صوت. يحتاج كابل بيانات رفيعاً للوحة الأم وكابل طاقة أعرض من مزود الطاقة.',
        en: 'A slim, silent 2.5" enclosure requiring one narrow data cable to the motherboard and one wider power cable from the PSU.',
      },
      intermediate: {
        ar: 'واجهة SATA III تحد السرعة النظرية عند 6 Gbps (~550–560 MB/s فعلياً)، وهي متوافقة خلفياً مع SATA II.',
        en: 'SATA III caps theoretical bandwidth at 6 Gbps (~550 MB/s real-world) and is backward compatible with SATA II.',
      },
      advanced: {
        ar: 'استخدم وضع AHCI في BIOS/UEFI لدعم NCQ و TRIM بشكل سليم، وتجنب ملء القرص بالكامل للحفاظ على كفاءة Wear Leveling.',
        en: 'Ensure AHCI mode is enabled in BIOS/UEFI for NCQ and TRIM support, and preserve over-provisioning headroom for wear leveling.',
      },
    },
    specs: [
      { label: { ar: 'الواجهة', en: 'Interface' }, value: 'SATA III (6 Gbps)' },
      { label: { ar: 'الموصلات', en: 'Connectors' }, value: '7-pin SATA Data + 15-pin SATA Power' },
      { label: { ar: 'السرعة القصوى', en: 'Peak Sequential Speed' }, value: '~500–560 MB/s' },
    ],
    typesAndGenerations: [
      { ar: '2.5-inch SATA SSD (سماكة 7مم القياسية).', en: '2.5-inch SATA SSD (standard 7mm z-height).' },
    ],
    relevantConnectors: ['7-pin SATA Data', '15-pin SATA Power'],
    compatibilityRequirements: [
      { ar: 'توفر منفذ SATA متاح على اللوحة الأم وموصل SATA Power من مزود الطاقة.', en: 'Available SATA port on motherboard and SATA Power lead from PSU.' },
    ],
    installationSteps: [
      { ar: 'ثبت القرص في حامل 2.5 بوصة داخل الصندوق.', en: 'Mount drive onto a 2.5-inch bay or sled.' },
      { ar: 'صل كابل SATA Data باللوحة الأم وكابل SATA Power من مزود الطاقة (انتبه لشكل حرف L).', en: 'Attach the L-keyed SATA Data cable to the motherboard and SATA Power from PSU.' },
    ],
    upgradeability: {
      ar: 'ممتازة وسهلة في الحواسيب المكتبية؛ غير متوفرة في معظم المحمولة فائقة النحافة الحديثة.',
      en: 'Simple on desktops; unavailable on most modern thin-and-light laptops.',
    },
    failureSymptoms: [
      { ar: 'عدم اكتشاف القرص بسبب انفصال كابل SATA أو تعطيل المنفذ بسبب M.2.', en: 'Drive not detected due to loose SATA cable or port disabled by M.2 lane sharing.' },
    ],
    troubleshootingSteps: [
      { ar: 'تحقق من كابلي البيانات والطاقة معاً، وجرب منفذ SATA آخر على اللوحة الأم.', en: 'Check both data and power cables, then try a different SATA port.' },
    ],
    maintenanceTips: [
      { ar: 'راقب قيمة SMART Reallocated Sectors و Wear Leveling Count.', en: 'Monitor SMART health and firmware updates.' },
    ],
    misconceptions: [
      {
        myth: { ar: 'كابل SATA Data يكفي لتشغيل القرص دون كابل طاقة.', en: 'A SATA Data cable also powers a 2.5" SATA SSD.' },
        reality: { ar: 'القرص يحتاج كابلين منفصلين: البيانات للوحة الأم والطاقة من مزود الطاقة.', en: 'Desktop SATA drives always require both a 7-pin data cable and a 15-pin power cable.' },
      },
    ],
    realWorldExamples: ['Samsung 870 EVO', 'Crucial MX500', 'WD Blue SA510'],
    interviewQuestions: [
      {
        question: { ar: 'ما الفرق العملي بين SATA SSD و NVMe SSD؟', en: 'What is the practical difference between a SATA SSD and an NVMe SSD?' },
        answer: { ar: 'كلاهما بدون أجزاء متحركة، لكن SATA محدود بـ ~550 MB/s عبر واجهة SATA، بينما NVMe يتصل بـ PCIe ليصل إلى 3,500–7,000+ MB/s مع زمن استجابة أقل.', en: 'Both are flash-based with no moving parts, but SATA caps at ~550 MB/s over SATA bus while NVMe connects over PCIe for 3,500–7,000+ MB/s and lower latency.' },
      },
    ],
    references: [
      { title: 'Serial ATA Revision 3.x Standard', source: 'SATA-IO', note: { ar: 'مواصفة موصلات وسرعات SATA.', en: 'Official SATA-IO interface specification.' } },
    ],
    relatedComponentIds: ['nvme_ssd', 'hdd', 'psu', 'motherboard'],
    cableTraceTargets: ['motherboard', 'psu'],
  },
  {
    id: 'hdd',
    meshId: 'hdd',
    nameEn: 'Mechanical Hard Disk Drive',
    nameAr: 'القرص الصلب الميكانيكي',
    abbreviation: 'HDD',
    category: 'storage',
    deviceScope: 'desktop',
    difficulty: 'beginner',
    physicalLocation: {
      ar: 'داخل قفص الأقراص مقاس 3.5 بوصة في الجزء السفلي الأمامي من صندوق الحاسوب المكتبي.',
      en: 'Inside the 3.5-inch drive cage in the lower-front bay of a desktop chassis.',
    },
    whatItIs: {
      ar: 'جهاز تخزين مغناطيسي يحتوي على أقراص دوارة (Platters) ورؤوس قراءة وكتابة ميكانيكية متحركة.',
      en: 'A magnetic storage device using spinning metal platters and an actuator arm with read/write heads.',
    },
    whatItDoes: {
      ar: 'يوفر سعات تخزين ضخمة بتكلفة منخفضة لكل تيرابايت للأرشفة والنسخ الاحتياطي والملفات الكبيرة.',
      en: 'Provides high-capacity, cost-effective storage per terabyte for archives, backups, and bulk media.',
    },
    howItWorks: {
      ar: 'يدور القرص بسرعة 5400 أو 7200 دورة في الدقيقة بينما يطير رأس القراءة على مسافة نانومترية لتمغنط القطاعات.',
      en: 'Spins magnetic platters at 5,400 or 7,200 RPM while read/write heads glide nanometers above the surface to magnetize sectors.',
    },
    whyImportant: {
      ar: 'لا يزال أساسياً في خوادم التخزين (NAS) والنسخ الاحتياطي طويل الأمد رغم تفوق SSD في السرعة.',
      en: 'Remains essential for bulk storage, NAS arrays, and cost-efficient backups despite slower random access than SSDs.',
    },
    depthContent: {
      beginner: {
        ar: 'يحتوي على قطع ميكانيكية متحركة لذا هو حساس للصدمات وأبطأ من SSD، لكنه يمنحك سعات ضخمة (4TB–20TB) بسعر اقتصادي.',
        en: 'Contains moving mechanical parts, making it shock-sensitive and slower than SSDs, but economical for multi-terabyte capacity.',
      },
      intermediate: {
        ar: 'المقاس المكتبي 3.5 بوصة يحتاج خطي +12V و +5V؛ بينما 2.5 بوصة يعمل بـ +5V. راقب قراءات SMART مثل Reallocated Sectors و Pending Sectors.',
        en: '3.5" desktop HDDs require +12V and +5V rails. Watch SMART Reallocated Sector Count and Current Pending Sector Count for early failure warning.',
      },
      advanced: {
        ar: 'ميّز بين تقنية CMR (التسجيل التقليدي المفضل لـ RAID و NAS) و SMR (التسجيل المتداخل الأبطأ في الكتابة العشوائية).',
        en: 'Distinguish CMR (Conventional Magnetic Recording, preferred for RAID/NAS) from SMR (Shingled Magnetic Recording, slower under random writes).',
      },
    },
    specs: [
      { label: { ar: 'سرعة الدوران', en: 'Spindle Speed' }, value: '5,400 RPM / 7,200 RPM' },
      { label: { ar: 'الواجهة', en: 'Interface' }, value: 'SATA III (6 Gbps), ~120–250 MB/s real-world' },
      { label: { ar: 'المقاس', en: 'Form Factor' }, value: '3.5-inch (Desktop) / 2.5-inch (Legacy Laptop)' },
    ],
    typesAndGenerations: [
      { ar: 'CMR HDD: أداء كتابة ثابت ومناسب للنسخ الاحتياطي و NAS.', en: 'CMR HDD: Consistent write performance, ideal for NAS/RAID.' },
      { ar: 'SMR HDD: كثافة أعلى لكن كتابة أبطأ عند إعادة الكتابة.', en: 'SMR HDD: Higher track density with slower rewrite throughput.' },
    ],
    relevantConnectors: ['7-pin SATA Data', '15-pin SATA Power'],
    compatibilityRequirements: [
      { ar: 'وجود حجرة 3.5 بوصة في الصندوق ومنفذ SATA متاح.', en: 'Requires a 3.5" drive bay and available SATA data + power connections.' },
    ],
    installationSteps: [
      { ar: 'ركب القرص في درج 3.5 بوصة برفق دون اهتزاز أو صدمة.', en: 'Secure drive gently into a 3.5" drive sled with anti-vibration grommets.' },
      { ar: 'صل كابلي SATA Data و SATA Power.', en: 'Connect SATA Data and SATA Power cables.' },
    ],
    upgradeability: {
      ar: 'مرتفعة في الحواسيب المكتبية؛ غير مستخدمة في الحواسيب المحمولة الحديثة.',
      en: 'High in desktop towers; phased out of modern laptops.',
    },
    failureSymptoms: [
      { ar: 'أصوات طقطقة متكررة (Click of Death) أو صرير ميكانيكي.', en: 'Repetitive clicking ("Click of Death") or grinding noises.' },
      { ar: 'تجمد النظام وبطء شديد وارتفاع أخطاء SMART.', en: 'System freezes, extreme read latency, and SMART bad sector alerts.' },
    ],
    troubleshootingSteps: [
      { ar: 'انسخ البيانات المهمة فوراً عند سماع صوت طقطقة قبل إجراء فحوصات ثقيلة.', en: 'Back up critical data immediately if clicking begins—avoid heavy stress scans.' },
      { ar: 'تحقق من كابلي SATA Power و Data واستمع لدوران المحرك.', en: 'Check SATA power/data cables and verify platter spin-up.' },
    ],
    maintenanceTips: [
      { ar: 'لا تحرك الحاسوب بعنف أثناء تشغيل القرص، وراقب SMART دورياً.', en: 'Avoid jolting the PC while spinning and monitor SMART health.' },
    ],
    misconceptions: [
      {
        myth: { ar: 'يمكن فتح القرص الصلب الميكانيكي وتنظيفه بالمنزل لإصلاحه.', en: 'You can open a clicking HDD at home to clean and fix it.' },
        reality: { ar: 'فتح الغطاء خارج غرفة نظيفة (Cleanroom) يدمر الأطباق المغناطيسية بذرات الغبار المجهرية.', en: 'Opening an HDD outside an ISO cleanroom contaminates the platters with microscopic dust and ruins data recovery.' },
      },
    ],
    realWorldExamples: ['Seagate BarraCuda 4TB', 'WD Red Plus (CMR NAS)', 'Toshiba X300'],
    interviewQuestions: [
      {
        question: { ar: 'سَمِع مستخدم صوت طقطقة متكرراً من القرص الصلب؛ ما الإجراء الأول؟', en: 'A user hears repeated clicking from an HDD. What is your first priority?' },
        answer: { ar: 'إجراء نسخ احتياطي فوري للبيانات الحرجة لأن الطقطقة تدل غالباً على فشل ميكانيكي وشيك في الرؤوس، ثم استبدال القرص.', en: 'Immediately back up critical data because clicking indicates imminent mechanical head/actuator failure, then replace the drive.' },
      },
    ],
    references: [
      { title: 'SMART Attribute Reference (SFF-8035)', source: 'Backblaze / SFF Committee', note: { ar: 'تفسير مؤشرات فشل الأقراص الصلبة.', en: 'Key SMART failure predictors for mechanical drives.' } },
    ],
    relatedComponentIds: ['sata_ssd', 'nvme_ssd', 'psu', 'motherboard'],
    cableTraceTargets: ['motherboard', 'psu'],
  },
  {
    id: 'pc_case',
    meshId: 'pc_case',
    nameEn: 'PC Case & Chassis',
    nameAr: 'صندوق الحاسوب والهيكل',
    abbreviation: 'Chassis / Tower',
    category: 'chassis',
    deviceScope: 'desktop',
    difficulty: 'beginner',
    physicalLocation: {
      ar: 'الهيكل الخارجي المعدني والزجاجي الذي يحتضن ويحمي جميع مكونات الحاسوب المكتبي.',
      en: 'The outer steel/aluminum and tempered glass enclosure housing and protecting all desktop hardware.',
    },
    whatItIs: {
      ar: 'هيكل هندسي يوفر الحماية الفيزيائية، ومسار تدفق الهواء، والتأريض الكهربائي، ومنافذ اللوحة الأمامية (Front Panel I/O).',
      en: 'A structural enclosure providing physical protection, directed airflow pathways, electrical grounding, dust filtration, and Front Panel I/O.',
    },
    whatItDoes: {
      ar: 'يثبت المكونات في مواضع قياسية، ويوجه الهواء البارد من الأمام/الأسفل ويطرد الهواء الساخن من الخلف/الأعلى.',
      en: 'Secures standardized hardware, channels cool intake air across hot components, and exhausts heated air.',
    },
    howItWorks: {
      ar: 'يستخدم مواضع دعائم قياسية (ATX/mATX/ITX)، وممرات خلفية لتنظيم الكابلات، وواجهات شبكية (Mesh) لتقليل مقاومة الهواء.',
      en: 'Uses standardized standoff patterns, rear cable-routing channels, PSU shrouds, and perforated mesh panels to optimize airflow.',
    },
    whyImportant: {
      ar: 'تصميم التهوية في الصندوق يؤثر بشكل مباشر على درجات الحرارة والضوضاء وحدود مقاسات المبرد وبطاقة الشاشة.',
      en: 'Case airflow directly impacts component temperatures, fan acoustics, and physical clearances for GPUs and coolers.',
    },
    depthContent: {
      beginner: {
        ar: 'الصندوق الجيد يملك واجهة شبكية (Mesh) لتدفق الهواء، وفلاتر غبار، ومساحة كافية لبطاقة الشاشة.',
        en: 'A good case features a mesh front panel for airflow, removable dust filters, and sufficient clearance for the GPU and cooler.',
      },
      intermediate: {
        ar: 'قارن بين Mid-Tower (الأكثر شيوعاً ويدعم ATX) و Mini-Tower (mATX/ITX) و Full-Tower، وتحقق من وجود كابلات اللوحة الأمامية (Power SW, Reset, USB 3.2, Audio).',
        en: 'Compare Mid-Tower (most common, ATX), Mini-Tower (mATX/ITX), and Full-Tower; verify front panel headers match your motherboard.',
      },
      advanced: {
        ar: 'تحقيق ضغط هواء إيجابي طفيف (مراوح إدخال أكثر قليلاً من الإخراج عبر فلاتر) يقلل تراكم الغبار داخل الهيكل.',
        en: 'Maintaining slight positive pressure (more filtered intake airflow than exhaust) minimizes dust ingress through unfiltered seams.',
      },
    },
    specs: [
      { label: { ar: 'الأحجام الشائعة', en: 'Common Sizes' }, value: 'Full-Tower / Mid-Tower / Mini-Tower / SFF' },
      { label: { ar: 'اللوحة الأمامية', en: 'Front Panel I/O' }, value: 'Power/Reset, USB-A 3.2, USB-C, 3.5mm Audio' },
    ],
    typesAndGenerations: [
      { ar: 'Airflow Mesh Chassis: واجهة شبكية لأفضل تبريد.', en: 'Airflow Mesh Chassis: Perforated mesh front for optimal cooling.' },
      { ar: 'SFF (Small Form Factor): صناديق مدمجة تتطلب لوحة Mini-ITX ومزود SFX.', en: 'SFF Chassis: Compact enclosures typically requiring Mini-ITX boards and SFX PSUs.' },
    ],
    relevantConnectors: ['Front Panel Header (F_PANEL)', 'USB 3.2 19-pin', 'USB-C Key-A Header', 'HD_AUDIO'],
    compatibilityRequirements: [
      { ar: 'دعم حجم اللوحة الأم، وأقصى طول GPU، وأقصى ارتفاع CPU Cooler، ومقاس المشعاع.', en: 'Must support motherboard form factor, GPU length, cooler height, and radiator size.' },
    ],
    installationSteps: [
      { ar: 'أزل اللوحة الجانبية واللوحة الخلفية لتسهيل تمرير الكابلات.', en: 'Remove both side panels for component access and rear cable routing.' },
    ],
    upgradeability: {
      ar: 'الصندوق الجيد يدوم لعدة ترقيات وأجيال من الحواسيب.',
      en: 'A well-built case often lasts across multiple hardware upgrade cycles.',
    },
    failureSymptoms: [
      { ar: 'عطل زر التشغيل الأمامي أو تلف منفذ USB الأمامي.', en: 'Faulty front power button or dead front USB header port.' },
    ],
    troubleshootingSteps: [
      { ar: 'تحقق من توصيل أسلاك F_PANEL (PWR_SW) في دبابيسها الصحيحة باللوحة الأم.', en: 'Verify F_PANEL PWR_SW pins against the motherboard silkscreen/manual.' },
    ],
    maintenanceTips: [
      { ar: 'نظف فلاتر الغبار الأمامية والسفلية والعلوية كل شهرين.', en: 'Wash or vacuum removable dust filters every 1–2 months.' },
    ],
    misconceptions: [
      {
        myth: { ar: 'الزجاج الأمامي المغلق بالكامل يعطي نفس تبريد الواجهة الشبكية.', en: 'Solid glass front panels cool just as well as mesh fronts.' },
        reality: { ar: 'الواجهة المغلقة تقيد سحب الهواء البارد وترفع حرارة المعالج وبطاقة الشاشة.', en: 'Solid fronts restrict intake airflow and measurably elevate CPU and GPU temperatures.' },
      },
    ],
    realWorldExamples: ['Fractal Design Meshify 2', 'Corsair 4000D Airflow', 'NZXT H5 Flow'],
    interviewQuestions: [
      {
        question: { ar: 'كيف تختبر ما إذا كان زر التشغيل في الصندوق تالفاً أم اللوحة الأم؟', en: 'How can you determine if a PC won’t turn on due to a faulty case power button vs. motherboard?' },
        answer: { ar: 'بفصل سلك PWR_SW وملامسة الدبوسين الخاصين بالتشغيل على اللوحة الأم لحظياً بمفك معزول؛ إذا أقلع الجهاز فالزر الأمامي هو التالف.', en: 'Disconnect PWR_SW and momentarily bridge the two power-switch header pins with a metal screwdriver; if it boots, the case switch is faulty.' },
      },
    ],
    references: [
      { title: 'Chassis Thermal & Mechanical Design Guide', source: 'Intel / ATX Spec', note: { ar: 'قواعد تدفق الهواء ومواضع التثبيت القياسية.', en: 'Standard airflow and mechanical mounting specifications.' } },
    ],
    relatedComponentIds: ['motherboard', 'case_fans', 'psu', 'front_panel'],
  },
  {
    id: 'case_fans',
    meshId: 'case_fans',
    nameEn: 'Case Cooling Fans',
    nameAr: 'مراوح تبريد الصندوق',
    abbreviation: 'PWM Fans',
    category: 'cooling',
    deviceScope: 'desktop',
    difficulty: 'beginner',
    physicalLocation: {
      ar: 'مُثبتة في الواجهة الأمامية (إدخال هواء بارد) والخلفية والعلوية (طرد الهواء الساخن).',
      en: 'Mounted at the front (cool air intake) and rear/top positions (warm air exhaust).',
    },
    whatItIs: {
      ar: 'مراوح كهربائية قياسية (120مم أو 140مم) تنظم حركة الهواء داخل الصندوق.',
      en: 'Standardized 120mm or 140mm axial fans that drive continuous airflow through the chassis.',
    },
    whatItDoes: {
      ar: 'تجلب الهواء المحيط البارد إلى المكونات الساخنة وتطرد الهواء المتسخن خارج الهيكل.',
      en: 'Draws cool ambient air across heat-generating parts and exhausts warm air out.',
    },
    howItWorks: {
      ar: 'تعمل على جهد 12V؛ مراوح 4-pin PWM تتحكم بالسرعة بدقة عبر إشارة نبضية، بينما 3-pin DC تعتمد على تغيير الجهد. قاعدة التوجيه: الهواء يتدفق نحو الجهة التي تحتوي على الإطار الداعم (Struts/Grille) في الخلف.',
      en: 'Operates on 12V; 4-pin PWM fans adjust RPM via pulse-width modulation while 3-pin fans use DC voltage. Orientation rule: air generally flows toward the side with the plastic support struts/hub grille.',
    },
    whyImportant: {
      ar: 'بدون تجديد مستمر للهواء، يحبس الصندوق الحرارة وترتفع درجات حرارة جميع المكونات.',
      en: 'Without air exchange, heat stagnates inside the case and raises all component temperatures.',
    },
    depthContent: {
      beginner: {
        ar: 'المراوح الأمامية تُدخل الهواء البارد، والمروحة الخلفية والعلوية تخرجان الهواء الساخن.',
        en: 'Front fans pull cool air in (intake); rear and top fans push hot air out (exhaust).',
      },
      intermediate: {
        ar: 'مراوح التدفق العالي (High Airflow) تناسب الفتحات الحرة، ومراوح الضغط الثابت (Static Pressure) تناسب المشعاعات والفلاتر الكثيفة.',
        en: 'High-airflow fans suit open vents; high-static-pressure fans push air effectively through dense radiators and filters.',
      },
      advanced: {
        ar: 'ضبط منحنى المراوح (Fan Curve) في BIOS يحقق توازناً بين الهدوء والتبريد، ولا تتجاوز تيار المنفذ (عادة 1A لكل Fan Header) عند استخدام موزعات Y-Splitter.',
        en: 'Custom BIOS fan curves balance acoustics and thermals; keep total fan current under the header rating (commonly 1A) when daisy-chaining.',
      },
    },
    specs: [
      { label: { ar: 'الأحجام القياسية', en: 'Standard Diameters' }, value: '120mm / 140mm' },
      { label: { ar: 'الموصل', en: 'Connector' }, value: '4-pin PWM / 3-pin DC (SYS_FAN / CHA_FAN)' },
    ],
    typesAndGenerations: [
      { ar: '4-pin PWM: تحكم دقيق بسرعة الدوران وتوقف هادئ.', en: '4-pin PWM: Precise pulse-width speed control.' },
      { ar: '3-pin DC: تحكم بالجهد فقط.', en: '3-pin DC: Voltage-controlled RPM.' },
    ],
    relevantConnectors: ['4-pin SYS_FAN / CHA_FAN'],
    compatibilityRequirements: [
      { ar: 'مطابقة مقاس المروحة (120/140mm) مع فتحات الصندوق.', en: 'Match 120mm/140mm mounting holes on the chassis.' },
    ],
    installationSteps: [
      { ar: 'حدد اتجاه التدفق (الأسهم الجانبية أو الإطار الخلفي للمحرك) قبل ربط المسامير.', en: 'Check airflow arrows on the frame before screwing in.' },
      { ar: 'صل الكابل بمنفذ CHA_FAN / SYS_FAN على اللوحة الأم.', en: 'Plug fan lead into a motherboard CHA_FAN / SYS_FAN header.' },
    ],
    upgradeability: { ar: 'سهلة جداً ومباشرة.', en: 'Very easy to add or replace.' },
    failureSymptoms: [
      { ar: 'صوت خشخشة أو أزيز ناتج عن تآكل المحمل (Bearing) أو ارتفاع الحرارة.', en: 'Rattling/grinding bearing noise or elevated case temperatures.' },
    ],
    troubleshootingSteps: [
      { ar: 'تحقق من عدم احتكاك كابل بريش المروحة وافحص سرعة RPM في BIOS.', en: 'Inspect for stray cables hitting blades and verify RPM telemetry in BIOS.' },
    ],
    maintenanceTips: [
      { ar: 'أمسك ريش المروحة بيدك عند تنظيفها بالهواء المضغوط حتى لا تدور بسرعة عكسية وتولد تياراً يضر اللوحة.', en: 'Hold fan blades still when using compressed air to prevent overspinning bearings or inducing back-EMF.' },
    ],
    misconceptions: [
      {
        myth: { ar: 'توجيه كل المراوح للداخل يبرد الجهاز أكثر.', en: 'Setting every fan to intake cools the PC best.' },
        reality: { ar: 'يجب وجود مسار خروج (Exhaust) واضح لتصريف الهواء الساخن.', en: 'A balanced intake-to-exhaust path is required to expel trapped heat.' },
      },
    ],
    realWorldExamples: ['Noctua NF-A12x25 PWM', 'Arctic P12 PWM PST', 'be quiet! Silent Wings 4'],
    interviewQuestions: [
      {
        question: { ar: 'كيف تعرف اتجاه تدفق الهواء في مروحة حاسوب لا تحتوي على أسهم مطبوعة؟', en: 'How do you identify airflow direction on a case fan with no arrows?' },
        answer: { ar: 'يتدفق الهواء عادة من الوجه المفتوح للريش نحو الوجه الخلفي الذي يحتوي على الدعامات البلاستيكية الحاملة للمحرك (باستثناء المراوح المعكوسة Reverse-Blade).', en: 'Airflow normally travels from the open blade face toward the rear side with the motor support struts (except specialized reverse-blade fans).' },
      },
    ],
    references: [
      { title: '4-Wire PWM Controlled Fans Specification', source: 'Intel', note: { ar: 'المواصفة القياسية لمراوح 4-pin PWM.', en: 'Official 4-pin PWM fan control specification.' } },
    ],
    relatedComponentIds: ['pc_case', 'cpu_cooler', 'motherboard'],
    cableTraceTargets: ['motherboard'],
  },
  {
    id: 'cmos_battery',
    meshId: 'cmos_battery',
    nameEn: 'CMOS / RTC Battery (CR2032)',
    nameAr: 'بطارية السيموس (الساعة وإعدادات BIOS)',
    abbreviation: 'CMOS / CR2032',
    category: 'motherboard-sub',
    deviceScope: 'both',
    difficulty: 'beginner',
    physicalLocation: {
      ar: 'خلية دائرية فضية على سطح اللوحة الأم (أحياناً تحت بطاقة الشاشة) أو مغلفة بسلك داخل بعض الحواسيب المحمولة.',
      en: 'A silver coin cell mounted in a holder on the motherboard (sometimes under the GPU) or wired inside certain laptops.',
    },
    whatItIs: {
      ar: 'بطارية ليثيوم 3 فولت من نوع CR2032 تحفظ الساعة الزمنية (RTC) وإعدادات CMOS عند فصل الكهرباء.',
      en: 'A 3V CR2032 lithium coin cell keeping the Real-Time Clock (RTC) and volatile CMOS settings alive when AC power is disconnected.',
    },
    whatItDoes: {
      ar: 'تمنع تصفير التاريخ والوقت وإعدادات BIOS المخصصة عند انقطاع الطاقة عن الجهاز.',
      en: 'Preserves system time/date and custom BIOS/UEFI configuration across power loss.',
    },
    howItWorks: {
      ar: 'تغذي دائرة RTC الصغيرة بتيار ضئيل جداً (ميكروأمبير) فتدوم عادة بين 3 و 7 سنوات.',
      en: 'Supplies microamp-level trickle current to the RTC circuit, typically lasting 3–7 years.',
    },
    whyImportant: {
      ar: 'نفادها يسبب أخطاء في توقيت النظام وفشل شهادات HTTPS وأخطاء CMOS Checksum عند الإقلاع.',
      en: 'A depleted cell causes clock drift, broken HTTPS certificate validation, and CMOS Checksum boot warnings.',
    },
    depthContent: {
      beginner: {
        ar: 'بطارية دائرية تشبه بطارية الساعة، مسؤولة عن حفظ الوقت وإعدادات البايوس عند إطفاء الحاسوب.',
        en: 'A coin-shaped 3V battery that keeps the computer’s clock and BIOS settings when unplugged.',
      },
      intermediate: {
        ar: 'نزع البطارية لبضع دقائق بعد فصل الكهرباء يُستخدم كطريقة كلاسيكية لإعادة ضبط BIOS إلى الإعدادات الافتراضية (Clear CMOS).',
        en: 'Removing the CR2032 cell for a few minutes with AC unplugged is a standard method to reset corrupted BIOS settings (Clear CMOS).',
      },
      advanced: {
        ar: 'في كثير من الحواسيب المحمولة الحديثة تُستغنى عن بطارية CR2032 منفصلة ويتم الاعتماد على البطارية الرئيسية لتغذية دائرة RTC.',
        en: 'Many modern laptops omit a discrete coin cell and power the RTC directly from the main internal Li-ion battery pack.',
      },
    },
    specs: [
      { label: { ar: 'النوع والجهد', en: 'Cell Type & Voltage' }, value: 'CR2032 Lithium, 3.0V nominal' },
    ],
    typesAndGenerations: [
      { ar: 'CR2032 القياسية القابلة للاستبدال المباشر.', en: 'Standard socketed CR2032 coin cell.' },
      { ar: 'بطارية RTC مغلفة بسلك وموصل 2-pin في بعض المحمولة.', en: 'Shrink-wrapped wired 2-pin RTC cell in some laptops.' },
    ],
    relevantConnectors: ['CR2032 Holder / 2-pin RTC Header'],
    compatibilityRequirements: [
      { ar: 'استبدالها ببطارية CR2032 3V فقط ومراعاة القطبية (+ للأعلى عادة).', en: 'Replace only with a 3V CR2032 cell matching polarity (+ side up).' },
    ],
    installationSteps: [
      { ar: 'افصل الكهرباء واضغط المشبك المعدني الصغير لإخراج البطارية القديمة ثم أدخل الجديدة.', en: 'Disconnect power, release the small metal retaining clip, and snap the new cell in.' },
    ],
    upgradeability: { ar: 'سهلة الاستبدال خلال دقيقة.', en: 'Easily replaceable in under a minute.' },
    failureSymptoms: [
      { ar: 'إعادة ضبط الوقت والتاريخ مع كل تشغيل، ورسالة CMOS Checksum Bad.', en: 'System clock resets on every cold boot; CMOS Checksum Bad error.' },
    ],
    troubleshootingSteps: [
      { ar: 'قس جهد البطارية بمقياس متعدد (أقل من 2.7V يعني وجوب الاستبدال).', en: 'Measure voltage with a multimeter; replace if below ~2.7V.' },
    ],
    maintenanceTips: [
      { ar: 'تجنب الإمساك بوجهي البطارية بأصابعك معاً لتفادي تفريغها، وأبعدها عن متناول الأطفال.', en: 'Hold by edges and keep lithium coin cells away from children.' },
    ],
    misconceptions: [
      {
        myth: { ar: 'إزالة بطارية CMOS تمسح نظام التشغيل أو الملفات.', en: 'Removing the CMOS battery deletes Windows or personal files.' },
        reality: { ar: 'تُعيد ضبط إعدادات BIOS والوقت فقط ولا تمس بيانات القرص نهائياً.', en: 'It only resets BIOS/UEFI settings and system clock; storage drives are untouched.' },
      },
    ],
    realWorldExamples: ['Panasonic CR2032 3V', 'Energizer CR2032'],
    interviewQuestions: [
      {
        question: { ar: 'مستخدم يشتكي أن الساعة تعود لعام 2019 كل صباح وتظهر أخطاء أمان في المتصفح. ما السبب؟', en: 'A PC clock resets to 2019 every morning and browsers show SSL errors. What is the cause?' },
        answer: { ar: 'نفاد بطارية CMOS (CR2032) مما يصفر الساعة فيفشل التحقق من صلاحية شهادات TLS/SSL.', en: 'A dead CMOS (CR2032) battery resets the system date, causing TLS/SSL certificate validity checks to fail.' },
      },
    ],
    references: [
      { title: 'CompTIA A+ Core 1 Motherboard Troubleshooting', source: 'CompTIA', note: { ar: 'تشخيص أعطال CMOS و RTC.', en: 'CMOS and RTC diagnostic standards.' } },
    ],
    relatedComponentIds: ['motherboard', 'bios_chip'],
  },
  {
    id: 'bios_chip',
    meshId: 'bios_chip',
    nameEn: 'BIOS / UEFI Flash Chip',
    nameAr: 'شريحة BIOS / UEFI',
    abbreviation: 'UEFI / SPI Flash',
    category: 'motherboard-sub',
    deviceScope: 'both',
    difficulty: 'intermediate',
    physicalLocation: {
      ar: 'شريحة صغيرة ذات 8 أرجل (SOIC-8) ملحومة على اللوحة الأم بالقرب من الشريحة (Chipset) أو بطارية CMOS.',
      en: 'A small 8-pin SPI Flash IC soldered onto the motherboard near the chipset or CMOS battery.',
    },
    whatItIs: {
      ar: 'ذاكرة فلاش غير متطايرة تحتوي على البرنامج الثابت (Firmware) الذي يبدأ تشغيل العتاد ويجري فحص POST قبل تحميل نظام التشغيل.',
      en: 'Non-volatile SPI flash memory storing the system firmware that initializes hardware and executes POST before handing off to the OS bootloader.',
    },
    whatItDoes: {
      ar: 'تتحقق من سلامة المعالج والذاكرة والرسوميات (POST)، وتهيئ جداول ACPI و Secure Boot و TPM 2.0، وتبدأ محمل الإقلاع.',
      en: 'Runs Power-On Self-Test (POST), initializes hardware buses, enforces Secure Boot / TPM 2.0, and launches the OS bootloader.',
    },
    howItWorks: {
      ar: 'عند الضغط على زر التشغيل يقرأ المعالج أولى التعليمات من شريحة SPI Flash لبدء تهيئة الذاكرة ثم واجهة UEFI الرسومية.',
      en: 'At power-on, the CPU executes reset-vector code from the SPI flash chip to train memory, enumerate PCIe devices, and boot UEFI.',
    },
    whyImportant: {
      ar: 'بدون firmware سليم لا يستطيع الحاسوب التعرف على المعالج أو الذاكرة أو الإقلاع.',
      en: 'Without intact firmware, the hardware cannot initialize or boot an operating system.',
    },
    depthContent: {
      beginner: {
        ar: 'شريحة صغيرة تخزن البرنامج الأساسي الذي يوقظ الحاسوب ويفحص قطعه قبل ظهور شعار Windows أو Linux.',
        en: 'A tiny chip storing the built-in startup software that checks hardware before Windows or Linux loads.',
      },
      intermediate: {
        ar: 'UEFI الحديثة تدعم أقراصاً أكبر من 2TB (عبر GPT)، وإقلاعاً أسرع، وواجهة بالفأرة، وميزة Secure Boot.',
        en: 'Modern UEFI replaces legacy BIOS, supporting >2TB GPT boot drives, mouse-driven setup, and Secure Boot.',
      },
      advanced: {
        ar: 'بعض اللوحات تضم ميزة BIOS Flashback التي تسمح بتحديث شريحة SPI من فلاش USB بدون تركيب معالج أو ذاكرة، أو شريحتي Dual BIOS للحماية من التلف أثناء التحديث.',
        en: 'Features like BIOS Flashback allow flashing SPI firmware via USB without a CPU installed, and Dual-BIOS designs provide failover recovery.',
      },
    },
    specs: [
      { label: { ar: 'السعة النمطية', en: 'Typical Flash Size' }, value: '16 MB – 32 MB SPI Flash' },
      { label: { ar: 'الواجهة البرمجية', en: 'Firmware Standard' }, value: 'UEFI 2.x (GPT / Secure Boot)' },
    ],
    typesAndGenerations: [
      { ar: 'Legacy BIOS (MBR): قديم ومحدود بـ 2.2TB.', en: 'Legacy BIOS (MBR): Older 16-bit firmware limited to 2.2TB boot disks.' },
      { ar: 'UEFI (GPT): المعيار الحديث بواجهة رسومية وأمان Secure Boot.', en: 'UEFI (GPT): Modern 64-bit firmware with Secure Boot and GPT support.' },
    ],
    relevantConnectors: ['SPI Bus (Onboard)', 'BIOS Flashback USB (Model-dependent)'],
    compatibilityRequirements: [
      { ar: 'استخدم ملف التحديث المطابق تماماً لطراز اللوحة الأم وإصدار المراجعة (Rev).', en: 'Only flash firmware images matching the exact motherboard model and PCB revision.' },
    ],
    installationSteps: [
      { ar: 'ملحومة بالمصنع؛ التحديث يتم برمجياً عبر أداة BIOS Flash المدمجة.', en: 'Factory-soldered; updated via built-in UEFI flash utility.' },
    ],
    upgradeability: { ar: 'قابلة للتحديث البرمجي (Flashing) لدعم معالجات جديدة وإصلاح الثغرات الأمنية.', en: 'Firmware-upgradable to add newer CPU support and security patches.' },
    failureSymptoms: [
      { ar: 'توقف كامل عن الإقلاع بعد انقطاع الكهرباء أثناء تحديث BIOS.', en: 'Bricked board / No POST following an interrupted BIOS flash.' },
    ],
    troubleshootingSteps: [
      { ar: 'استخدم BIOS Flashback أو زر Dual BIOS إن توفر في اللوحة.', en: 'Use BIOS Flashback or secondary Dual-BIOS switch if supported.' },
    ],
    maintenanceTips: [
      { ar: 'لا تقاطع عملية التحديث أبداً ولا تحدث BIOS بلا داعٍ.', en: 'Never interrupt a firmware update; use a UPS if possible.' },
    ],
    misconceptions: [
      {
        myth: { ar: 'تحديث BIOS يزيد سرعة الحاسوب دائماً.', en: 'Updating BIOS always makes a computer faster.' },
        reality: { ar: 'التحديث مخصص لإصلاح العيوب ودعم العتاد الجديد وسد الثغرات الأمنية.', en: 'Updates target hardware compatibility, stability fixes, and security patches.' },
      },
    ],
    realWorldExamples: ['Winbond 25Q256JV SPI Flash', 'AMI Aptio UEFI', 'InsydeH2O (Laptops)'],
    interviewQuestions: [
      {
        question: { ar: 'ما الفرق الرئيسي بين BIOS التقليدي و UEFI؟', en: 'What are the key differences between Legacy BIOS and UEFI?' },
        answer: { ar: 'UEFI يدعم تقسيم GPT لأقراص أكبر من 2TB، ويوفر Secure Boot، وواجهة رسومية، وإقلاعاً أسرع مقارنة بـ Legacy BIOS المحدود بـ MBR.', en: 'UEFI supports GPT disks >2TB, Secure Boot, faster initialization, and GUI setup, whereas Legacy BIOS is limited to MBR and 16-bit mode.' },
      },
    ],
    references: [
      { title: 'UEFI Forum Specification', source: 'UEFI.org', note: { ar: 'المواصفة القياسية لواجهة UEFI.', en: 'Official UEFI firmware specification.' } },
    ],
    relatedComponentIds: ['motherboard', 'cmos_battery', 'cpu'],
  },
  {
    id: 'vrm',
    meshId: 'vrm',
    nameEn: 'Voltage Regulator Module (VRM)',
    nameAr: 'دائرة تنظيم الجهد (VRM)',
    abbreviation: 'VRM',
    category: 'motherboard-sub',
    deviceScope: 'motherboard',
    difficulty: 'intermediate',
    physicalLocation: {
      ar: 'مُرتبة على شكل صفين أعلى ويسار مقبس المعالج (تضم MOSFETs وملفات Chokes ومكثفات Capacitors ومشتتات ألومنيوم).',
      en: 'Arranged in L-shaped banks above and to the left of the CPU socket (MOSFETs, chokes, solid capacitors, and heatsinks).',
    },
    whatItIs: {
      ar: 'محول خفض جهد متعدد المراحل يحول خط +12V من مزود الطاقة إلى جهد دقيق ومنخفض (~1.0V–1.35V) بتيار عالٍ جداً للمعالج.',
      en: 'A multi-phase buck converter stepping down +12V PSU power to precise ~1.0V–1.35V high-current power for the CPU.',
    },
    whatItDoes: {
      ar: 'يوفر طاقة نظيفة ومستقرة للمعالج ويستجيب فورا لتغيرات الحمل المفاجئة.',
      en: 'Delivers clean, low-ripple power to the CPU while responding instantly to transient load spikes.',
    },
    howItWorks: {
      ar: 'تعمل عدة مراحل (Phases) بالتناوب: تفتح وتغلق ترانزستورات MOSFET بتردد مئات الكيلوهرتز، وتنعم الملفات (Chokes) والمكثفات (Capacitors) التيار الخارج.',
      en: 'Interleaved phases switch MOSFETs at hundreds of kHz, while inductors (chokes) and solid polymer capacitors filter current ripple.',
    },
    whyImportant: {
      ar: 'ضعف أو سخونة VRM يؤدي إلى خفض تردد المعالج (VRM Thermal Throttling) حتى لو كان مبرد المعالج ممتازاً.',
      en: 'Overheating or underbuilt VRMs cause VRM thermal throttling even when the CPU cooler itself is strong.',
    },
    depthContent: {
      beginner: {
        ar: 'هي القطع المربعة والأسطوانية بجانب المعالج، مهمتها تحويل كهرباء 12 فولت إلى الجهد الدقيق الذي يحتاجه المعالج بأمان.',
        en: 'The row of metal cubes (chokes), cylinders (capacitors), and heatsinks around the CPU that convert 12V into safe CPU voltage.',
      },
      intermediate: {
        ar: 'تتكون كل مرحلة من متحكم PWM و MOSFETs (أو DrMOS مدمجة) وملف Choke ومكثف صلب. اللوحات المخصصة للمعالجات القوية تحتاج مشتتات VRM جيدة.',
        en: 'Each phase combines PWM controller, MOSFETs/DrMOS power stages, chokes, and solid capacitors. High-TDP CPUs require well-cooled VRMs.',
      },
      advanced: {
        ar: 'زيادة عدد المراحل الحقيقية أو المزدوجة (Teamed/Doubled) توزع الحمل الحراري وتقلل التموج (Voltage Ripple) وترفع الكفاءة عند التيارات العالية (>150A).',
        en: 'Higher phase counts and high-amperage DrMOS stages distribute heat, minimize Vcore ripple, and sustain efficiency at >150A loads.',
      },
    },
    specs: [
      { label: { ar: 'التحويل الكهربائي', en: 'Conversion' }, value: '12V DC → ~0.8V–1.4V Vcore (50A–250A+)' },
      { label: { ar: 'المكونات الأساسية', en: 'Core Sub-Parts' }, value: 'PWM Controller, MOSFETs/DrMOS, Chokes, Solid Capacitors' },
    ],
    typesAndGenerations: [
      { ar: 'Discrete MOSFETs: شائعة في اللوحات الاقتصادية.', en: 'Discrete MOSFETs: Common on entry-level motherboards.' },
      { ar: 'Integrated Power Stages (DrMOS): كفاءة أعلى وحرارة أقل في اللوحات المتوسطة والعليا.', en: 'Integrated DrMOS Power Stages: Higher efficiency and lower heat on mid/high-end boards.' },
    ],
    relevantConnectors: ['4/8-pin EPS 12V Input'],
    compatibilityRequirements: [
      { ar: 'يجب اختيار لوحة ذات VRM مناسب لاستهلاك المعالج المختار.', en: 'Match motherboard VRM capability to the CPU sustained power draw.' },
    ],
    installationSteps: [{ ar: 'مدمجة على اللوحة الأم؛ تأكد فقط من تدفق هواء كافٍ فوق مشتتات VRM.', en: 'Integrated onto the motherboard; ensure adequate chassis airflow across VRM heatsinks.' }],
    upgradeability: { ar: 'غير قابلة للترقية بشكل منفصل (جزء من اللوحة الأم).', en: 'Non-upgradeable independently (integrated into motherboard).' },
    failureSymptoms: [
      { ar: 'هبوط متذبذب في تردد المعالج تحت الضغط الشديد مع حرارة VRM تفوق 105°C.', en: 'Cyclical CPU clock drops under sustained load with VRM temperatures >105°C.' },
    ],
    troubleshootingSteps: [
      { ar: 'راقب حرارة VRM (MOS) في برنامج المراقبة وحسن تدفق الهواء داخل الصندوق.', en: 'Monitor VRM/MOS sensors and improve top/rear case exhaust airflow.' },
    ],
    maintenanceTips: [{ ar: 'أبقِ مشتتات VRM خالية من تراكم الغبار.', en: 'Keep VRM heatsink fins free of dust.' }],
    misconceptions: [
      {
        myth: { ar: 'كلما زاد عدد الملفات الظاهرة كانت الدائرة بالضرورة أفضل.', en: 'More visible chokes always guarantee a better VRM.' },
        reality: { ar: 'جودة الشرائح (DrMOS Amperage) والمشتت الحراري لا تقل أهمية عن عدد المراحل.', en: 'Power stage quality, efficiency rating, and heatsink design matter just as much as phase count.' },
      },
    ],
    realWorldExamples: ['12+2+1 Phase 60A DrMOS VRM', '16+2 Phase 90A Smart Power Stage'],
    interviewQuestions: [
      {
        question: { ar: 'ما وظيفة دائرة VRM على اللوحة الأم؟', en: 'What is the role of the motherboard VRM?' },
        answer: { ar: 'تحويل جهد +12V القادم من مزود الطاقة إلى الجهد المنخفض والدقيق (~1.1V–1.35V) المطلوب لتشغيل المعالج بثبات.', en: 'Steps down +12V from the PSU into precise, low-ripple ~1.1V–1.35V power required by the CPU.' },
      },
    ],
    references: [
      { title: 'Voltage Regulator-Down (VRD) Design Guidelines', source: 'Intel', note: { ar: 'مرجع تصميم دوائر تنظيم الجهد للمعالجات.', en: 'Reference design guidelines for CPU VRMs.' } },
    ],
    relatedComponentIds: ['motherboard', 'cpu', 'psu'],
  },
  {
    id: 'chipset',
    meshId: 'chipset',
    nameEn: 'Motherboard Chipset (PCH)',
    nameAr: 'شريحة اللوحة الأم (Chipset)',
    abbreviation: 'PCH / Chipset',
    category: 'motherboard-sub',
    deviceScope: 'motherboard',
    difficulty: 'intermediate',
    physicalLocation: {
      ar: 'في الربع السفلي الأيمن من اللوحة الأم، مغطاة بمشتت حراري معدني مسطح.',
      en: 'Located in the lower-right quadrant of the motherboard beneath a low-profile aluminum heatsink.',
    },
    whatItIs: {
      ar: 'شريحة التحكم المسؤولة عن إدارة المنافذ الطرفية وخطوط PCIe الثانوية ومنافذ SATA و USB والصوت والشبكة.',
      en: 'The platform controller hub managing peripheral I/O, secondary PCIe lanes, SATA ports, USB controllers, audio, and networking.',
    },
    whatItDoes: {
      ar: 'تعمل كمركز مرور للبيانات بين الأجهزة الطرفية والمعالج عبر رابط سريع (مثل DMI أو PCIe x4).',
      en: 'Acts as an I/O traffic hub connecting peripheral devices to the CPU over a high-speed uplink (e.g., DMI or PCIe x4).',
    },
    howItWorks: {
      ar: 'تستقبل طلبات USB و SATA و Ethernet والفتحات السفلية وتجمعها لترسلها للمعالج دون إشغال خطوط المعالج المباشرة.',
      en: 'Aggregates peripheral traffic from USB, SATA, NIC, and secondary M.2/PCIe slots and routes it to the CPU uplink.',
    },
    whyImportant: {
      ar: 'تحدد ميزات اللوحة الأم: عدد منافذ USB/SATA، دعم كسر السرعة (مثل Z790 / B650)، وتوافق أجيال المعالجات.',
      en: 'Defines platform features: I/O count, overclocking support (e.g., Intel Z-series, AMD B/X-series), and CPU generation support.',
    },
    depthContent: {
      beginner: {
        ar: 'شريحة مساعدة تحت غطاء معدني أسفل يمين اللوحة، تدير منافذ USB و SATA والشبكة وتوصلها بالمعالج.',
        en: 'A helper chip under a metal heatsink at the bottom-right that manages USB, SATA, and network ports.',
      },
      intermediate: {
        ar: 'تاريخياً كان هناك جسر شمالي (Northbridge) وجسر جنوبي (Southbridge)؛ اليوم انتقلت مهام الجسر الشمالي (الذاكرة و GPU) داخل المعالج وبقيت الشريحة لتؤدي دور الجسر الجنوبي.',
        en: 'Historically split into Northbridge and Southbridge; today the CPU integrates memory and primary PCIe controllers while the single chipset serves the Southbridge role.',
      },
      advanced: {
        ar: 'عند استخدام عدة أقراص NVMe ثانوية وأجهزة USB عالية السرعة في وقت واحد، تتشارك جميعها عرض نطاق رابط الشريحة بالمعالج (Chipset Uplink).',
        en: 'Multiple chipset-attached NVMe drives and high-speed USB devices share the aggregate bandwidth of the CPU-to-chipset uplink.',
      },
    },
    specs: [
      { label: { ar: 'أمثلة شرائح سطح المكتب', en: 'Desktop Examples' }, value: 'AMD B650 / X670E, Intel B760 / Z790' },
      { label: { ar: 'الرابط مع المعالج', en: 'CPU Uplink' }, value: 'DMI 4.0 x8 (Intel) / PCIe 4.0 x4 (AMD)' },
    ],
    typesAndGenerations: [
      { ar: 'فئة اقتصادية (A620 / H610): منافذ أساسية بدون كسر سرعة للمعالج.', en: 'Entry tier (A620 / H610): Essential I/O, no CPU overclocking.' },
      { ar: 'فئة متوسطة (B650 / B760): أفضل توازن للمنافذ والسعر.', en: 'Mainstream tier (B650 / B760): Balanced I/O and value.' },
      { ar: 'فئة عليا (X670E / Z790): أقصى عدد من خطوط PCIe ومنافذ M.2 وكسر السرعة.', en: 'Enthusiast tier (X670E / Z790): Maximum PCIe/M.2 expansion and tuning.' },
    ],
    relevantConnectors: ['SATA Ports', 'USB Headers', 'Secondary PCIe/M.2 Slots'],
    compatibilityRequirements: [
      { ar: 'يجب أن تدعم الشريحة عائلة المعالج المختار.', en: 'Chipset family must support the chosen CPU socket and generation.' },
    ],
    installationSteps: [{ ar: 'مدمجة على اللوحة الأم؛ قم بتثبيت تعريفات الشريحة (Chipset Drivers) بعد تثبيت نظام التشغيل.', en: 'Integrated on the motherboard; install official Chipset Drivers after OS setup.' }],
    upgradeability: { ar: 'جزء ثابت من اللوحة الأم.', en: 'Permanent part of the motherboard.' },
    failureSymptoms: [
      { ar: 'تعطل جميع منافذ USB أو SATA في آن واحد أو عدم تعرف نظام التشغيل على الأجهزة الطرفية.', en: 'Simultaneous loss of USB/SATA controllers or unknown PCI devices in Device Manager.' },
    ],
    troubleshootingSteps: [
      { ar: 'ثبت أحدث تعريفات Chipset من موقع مصنع اللوحة الأم أو AMD/Intel.', en: 'Install the latest official chipset drivers from AMD/Intel or the board vendor.' },
    ],
    maintenanceTips: [{ ar: 'حافظ على تهوية المنطقة السفلية من الصندوق.', en: 'Maintain airflow across the lower motherboard region.' }],
    misconceptions: [
      {
        myth: { ar: 'الشريحة تتولى معالجة الرسوميات والذاكرة الرئيسية.', en: 'The chipset handles RAM and primary GPU lanes.' },
        reality: { ar: 'المعالج الحديث يحتوي على متحكم الذاكرة وخطوط بطاقة الشاشة مباشرة.', en: 'Modern CPUs integrate the memory controller and primary PCIe x16 GPU lanes directly.' },
      },
    ],
    realWorldExamples: ['AMD B650', 'Intel Z790', 'AMD X870E'],
    interviewQuestions: [
      {
        question: { ar: 'أين ذهب الجسر الشمالي (Northbridge) في اللوحات الأم الحديثة؟', en: 'What happened to the traditional Northbridge in modern motherboards?' },
        answer: { ar: 'تم دمج وظائفه (متحكم الذاكرة RAM وخطوط PCIe لبطاقة الشاشة) داخل المعالج نفسه لتقليل زمن الاستجابة، وبقيت شريحة واحدة (PCH/Chipset) للمنافذ الطرفية.', en: 'Its functions (memory controller and primary PCIe lanes) were integrated directly onto the CPU die for lower latency, leaving a single PCH/chipset for peripheral I/O.' },
      },
    ],
    references: [
      { title: 'Platform Controller Hub Architecture', source: 'Intel / AMD', note: { ar: 'بنية الاتصال بين المعالج والشريحة.', en: 'CPU-to-chipset bus topology.' } },
    ],
    relatedComponentIds: ['motherboard', 'cpu', 'bios_chip'],
  },
  {
    id: 'wifi_card',
    meshId: 'wifi_card',
    nameEn: 'Wi-Fi & Bluetooth Adapter (NIC)',
    nameAr: 'بطاقة الشبكة اللاسلكية والبلوتوث',
    abbreviation: 'WLAN / NIC',
    category: 'expansion',
    deviceScope: 'both',
    difficulty: 'beginner',
    physicalLocation: {
      ar: 'شريحة M.2 2230 (E-Key) داخل الحاسوب المحمول متصلة بسلكي هوائي رفيعين، أو بطاقة PCIe x1 / مدمجة في اللوحة الأم بالمكتبي.',
      en: 'An M.2 2230 (E-Key) card with two tiny coax antenna leads in laptops, or a PCIe x1 card / onboard module in desktops.',
    },
    whatItIs: {
      ar: 'محول شبكة لاسلكي يوفر اتصال Wi-Fi (802.11ac/ax/be) و Bluetooth عبر هوائيات مخصصة.',
      en: 'A wireless network interface controller providing Wi-Fi (802.11ac/ax/be) and Bluetooth connectivity via RF antennas.',
    },
    whatItDoes: {
      ar: 'يرسل ويستقبل حزم البيانات لاسلكياً مع الموجه (Router) والأجهزة الطرفية بالبلوتوث.',
      en: 'Transmits and receives wireless network packets and Bluetooth peripheral signals.',
    },
    howItWorks: {
      ar: 'يتصل عبر خطوط PCIe للواي فاي وخط USB داخلي للبلوتوث داخل نفس فتحة M.2 E-Key أو بطاقة PCIe.',
      en: 'Uses PCIe lanes for Wi-Fi and an internal USB interface for Bluetooth over the same M.2 E-Key slot or PCIe card.',
    },
    whyImportant: {
      ar: 'يوفر الاتصال الشبكي اللاسلكي الأساسي خاصة في الحواسيب المحمولة وأجهزة العمل الحديثة.',
      en: 'Essential for wireless networking and Bluetooth peripherals across laptops and modern workstations.',
    },
    depthContent: {
      beginner: {
        ar: 'شريحة صغيرة موصول بها سلكان رفيعان جداً (الهوائي الرئيسي والمساعد) يمتدان خلف شاشة المحمول.',
        en: 'A small card with two ultra-thin coaxial antenna wires routed up into the laptop display bezel.',
      },
      intermediate: {
        ar: 'موصلات الهوائي الدقيقة (MHF4 / IPEX) هشة جداً؛ يجب ضغطها عمودياً برفق حتى تستقر وعدم ثنيها.',
        en: 'MHF4/IPEX antenna snap connectors are fragile; align flat and press straight down gently rather than prying at an angle.',
      },
      advanced: {
        ar: 'انتبه للفرق بين بطاقات PCIe القياسية وبطاقات Intel CNVio/CNVio2 التي تعتمد على جزء من المنطق داخل المعالج/الشريحة ولا تعمل على كل الأجهزة.',
        en: 'Distinguish standard PCIe M.2 Wi-Fi cards from Intel CNVio/CNVio2 modules, which depend on compatible Intel CPU/chipset offload logic.',
      },
    },
    specs: [
      { label: { ar: 'المقاس القياسي للمحمول', en: 'Laptop Form Factor' }, value: 'M.2 2230 (A+E Key)' },
      { label: { ar: 'الأجيال الشائعة', en: 'Standards' }, value: 'Wi-Fi 6 (802.11ax) / Wi-Fi 6E / Wi-Fi 7 (802.11be)' },
    ],
    typesAndGenerations: [
      { ar: 'M.2 2230 القابلة للاستبدال (الأكثر شيوعاً في حواسيب الأعمال والألعاب).', en: 'Socketed M.2 2230 WLAN card (common in business & gaming laptops).' },
      { ar: 'ملحومة على اللوحة (Soldered WLAN) في بعض الحواسيب فائقة النحافة.', en: 'Soldered WLAN module in certain ultrathin laptops.' },
    ],
    relevantConnectors: ['M.2 E-Key / PCIe x1', 'MHF4 Coax Antenna Connectors (Main/Aux)'],
    compatibilityRequirements: [
      { ar: 'بعض الحواسيب المحمولة تطبق قائمة بيضاء في BIOS أو تتطلب CNVio2 مقابل PCIe.', en: 'Check BIOS whitelists (older laptops) and CNVio2 vs standard PCIe interface requirements.' },
    ],
    installationSteps: [
      { ar: 'افصل بطارية المحمول أولاً ثم أدخل الشريحة وثبت المسمار وصل سلكي الهوائي (Main أسود و Aux أبيض عادة) برفق.', en: 'Disconnect laptop battery first, insert card, fasten screw, and snap Main/Aux antenna leads gently.' },
    ],
    upgradeability: { ar: 'قابلة للترقية في كثير من المحمولة (باستثناء الملحومة) وجميع المكتبية.', en: 'Upgradeable in many serviceable laptops and all desktops; non-upgradeable if soldered.' },
    failureSymptoms: [
      { ar: 'اختفاء أيقونة Wi-Fi من نظام التشغيل أو ضعف إشارة شديد بسبب انفصال سلك الهوائي.', en: 'Missing Wi-Fi adapter in OS or extremely weak signal caused by a detached antenna lead.' },
    ],
    troubleshootingSteps: [
      { ar: 'افحص إدارة الأجهزة (Device Manager)، وتأكد من عدم إغلاق مفتاح الطيران/الواي فاي، ثم افحص أسلاك الهوائي وتثبيت الشريحة.', en: 'Check Device Manager, hardware radio toggle, driver state, and physical antenna lead seating.' },
    ],
    maintenanceTips: [{ ar: 'استخدم ملقطاً غير موصل أو أداة بلاستيكية عند فصل أسلاك الهوائي.', en: 'Use a nylon spudger when detaching fragile coax antenna leads.' }],
    misconceptions: [
      {
        myth: { ar: 'يمكن تركيب شريحة Wi-Fi في فتحة M.2 المخصصة للأقراص SSD.', en: 'An M.2 Wi-Fi card fits into an M.2 NVMe SSD slot.' },
        reality: { ar: 'بطاقات Wi-Fi تستخدم E-Key بينما الأقراص تستخدم M-Key ولا يتطابقان.', en: 'Wi-Fi cards use E-Key while NVMe SSDs use M-Key; they are physically incompatible.' },
      },
    ],
    realWorldExamples: ['Intel AX210 (PCIe M.2 2230)', 'Qualcomm FastConnect 7800', 'TP-Link Archer TXE75E (PCIe x1)'],
    interviewQuestions: [
      {
        question: { ar: 'بعد تنظيف حاسوب محمول أصبح الواي فاي يعمل فقط على مسافة متر واحد من الراوتر. ما السبب المرجح؟', en: 'After servicing a laptop, Wi-Fi only works within 1 meter of the router. What is the likely cause?' },
        answer: { ar: 'انفصال أحد سلكي الهوائي (Main/Aux) أو كليهما عن بطاقة الواي فاي أثناء إعادة التجميع.', en: 'One or both coaxial antenna leads (Main/Aux) popped off or were left disconnected from the Wi-Fi card.' },
      },
    ],
    references: [
      { title: 'IEEE 802.11 Wireless LAN Standards', source: 'IEEE / Wi-Fi Alliance', note: { ar: 'معايير أجيال Wi-Fi.', en: 'Official Wi-Fi generation standards.' } },
    ],
    relatedComponentIds: ['motherboard', 'laptop_battery'],
  },
  {
    id: 'sodimm',
    meshId: 'sodimm',
    nameEn: 'Laptop Memory (SO-DIMM & Soldered RAM)',
    nameAr: 'ذاكرة الحاسوب المحمول (SO-DIMM والمدمجة)',
    abbreviation: 'SO-DIMM / LPDDR',
    category: 'laptop-specific',
    deviceScope: 'laptop',
    difficulty: 'beginner',
    physicalLocation: {
      ar: 'مسطحة داخل فتحة أو فتحتي SO-DIMM على لوحة الحاسوب المحمول (أو ملحومة مباشرة بجانب المعالج في الأجهزة النحيفة).',
      en: 'Seated flat in 1–2 SO-DIMM slots on serviceable laptop motherboards, or soldered directly next to the CPU on thin-and-light laptops.',
    },
    whatItIs: {
      ar: 'نسخة مدمجة بنصف طول الذاكرة المكتبية مصممة لمساحة الحواسيب المحمولة وأجهزة Mini-PC.',
      en: 'Small Outline Dual In-line Memory Module—roughly half the length of desktop DIMMs—engineered for laptops and compact PCs.',
    },
    whatItDoes: {
      ar: 'تؤدي نفس وظيفة ذاكرة RAM المكتبية مع استهلاك طاقة أقل وتصميم مسطح.',
      en: 'Performs identical system memory duties as desktop DIMMs in a low-profile, power-efficient footprint.',
    },
    howItWorks: {
      ar: 'تُدخل بزاوية 30 درجة ثم تُضغط للأسفل حتى تمسكها المشابك المعدنية الجانبية. أما ذاكرة LPDDR5/5X فتلحم بالمصنع لتوفير المساحة والطاقة ولا يمكن ترقيتها.',
      en: 'Inserted at a ~30° angle and pressed flat until side retention clips lock. Alternatively, LPDDR5/5X chips are factory-soldered for thinness and battery life and cannot be upgraded.',
    },
    whyImportant: {
      ar: 'معرفة الفرق بين SO-DIMM و Soldered LPDDR أساسية قبل شراء أو اقتراح ترقية حاسوب محمول.',
      en: 'Understanding socketed SO-DIMM vs. soldered LPDDR is crucial when advising on laptop purchases or upgrades.',
    },
    depthContent: {
      beginner: {
        ar: 'ليست كل الحواسيب المحمولة قابلة لترقية الذاكرة! حواسيب الأعمال والألعاب غالباً تملك فتحات SO-DIMM، بينما كثير من الأجهزة النحيفة تأتي بذاكرة ملحومة.',
        en: 'Not every laptop has upgradeable RAM! Business and gaming laptops often have SO-DIMM slots, while many ultrabooks use soldered memory.',
      },
      intermediate: {
        ar: 'DDR4 SO-DIMM لها 260 دبوساً و DDR5 SO-DIMM لها 262 دبوساً، ولا يمكن تركيب DIMM مكتبية في محمول أو العكس.',
        en: 'DDR4 SO-DIMM uses 260 pins and DDR5 SO-DIMM uses 262 pins; desktop DIMMs never fit laptop slots.',
      },
      advanced: {
        ar: 'ظهرت مؤخراً معايير CAMM2 لتقديم ذاكرة محمولة قابلة للاستبدال بسرعة عالية وتصميم مسطح فائق النحافة.',
        en: 'Emerging CAMM2 modules aim to restore user-replaceable memory in thin laptops while achieving LPDDR-class signal integrity.',
      },
    },
    specs: [
      { label: { ar: 'عدد الدبابيس', en: 'Pin Count' }, value: '260-pin (DDR4 SO-DIMM) / 262-pin (DDR5 SO-DIMM)' },
      { label: { ar: 'البديل الملحوم', en: 'Soldered Alternative' }, value: 'LPDDR4X / LPDDR5 / LPDDR5X (Non-upgradeable)' },
    ],
    typesAndGenerations: [
      { ar: 'DDR4 / DDR5 SO-DIMM: قابلة للفك والترقية.', en: 'DDR4 / DDR5 SO-DIMM: User-replaceable modules.' },
      { ar: 'LPDDR5 / LPDDR5X: ملحومة باللوحة لكفاءة البطارية والنحافة.', en: 'LPDDR5 / LPDDR5X: Soldered for efficiency and thinness.' },
    ],
    relevantConnectors: ['260/262-pin SO-DIMM Slot'],
    compatibilityRequirements: [
      { ar: 'تأكد من دليل الشركة المصنعة هل الذاكرة ملحومة أم في فتحات SO-DIMM، وما أقصى سعة مدعومة.', en: 'Check the manufacturer service manual to confirm SO-DIMM slots exist and verify max capacity and DDR generation.' },
    ],
    installationSteps: [
      { ar: 'افصل الشاحن وافصل كابل البطارية الداخلية أولاً.', en: 'Disconnect AC adapter and unplug internal battery connector first.' },
      { ar: 'أدخل شريحة SO-DIMM بزاوية 30 درجة ثم اضغطها لأسفل حتى تقفل المشابك الجانبية.', en: 'Insert SO-DIMM at ~30° and press down gently until both side clips snap shut.' },
    ],
    upgradeability: {
      ar: 'تعتمد على طراز المحمول: قابلة للترقية في فتحات SO-DIMM وغير قابلة للترقية إذا كانت ملحومة.',
      en: 'Model-dependent: upgradeable if socketed SO-DIMM; impossible if fully soldered.',
    },
    failureSymptoms: [
      { ar: 'شاشة سوداء مع وميض ضوء Caps Lock أو LED الطاقة بنمط خطأ ذاكرة.', en: 'Black screen with diagnostic LED blink pattern (Caps Lock / power LED).' },
    ],
    troubleshootingSteps: [
      { ar: 'افصل البطارية ثم أعد تثبيت شرائح SO-DIMM واختبر كل شريحة بمفردها.', en: 'Disconnect battery, reseat SO-DIMM modules, and test one stick at a time.' },
    ],
    maintenanceTips: [{ ar: 'تأكد من تفريغ الطاقة المتبقية بالضغط على زر التشغيل 10 ثوانٍ بعد فصل البطارية قبل لمس الذاكرة.', en: 'Hold the power button 10 seconds after disconnecting the battery to drain residual charge.' }],
    misconceptions: [
      {
        myth: { ar: 'يمكن ترقية الذاكرة في أي حاسوب محمول بسهولة.', en: 'Every laptop’s RAM can be upgraded.' },
        reality: { ar: 'العديد من الأجهزة فائقة النحافة تستخدم LPDDR ملحومة باللوحة الأم ولا تملك فتحات ترقية.', en: 'Many thin-and-light laptops solder LPDDR memory onto the system board with zero SO-DIMM slots.' },
      },
    ],
    realWorldExamples: ['Crucial 32GB (2×16GB) DDR5-5600 SO-DIMM', 'Kingston FURY Impact DDR4-3200 SO-DIMM'],
    interviewQuestions: [
      {
        question: { ar: 'ما أول خطوة إلزامية بعد فتح الغطاء السفلي لحاسوب محمول قبل استبدال RAM أو SSD؟', en: 'What is the mandatory first step after opening a laptop bottom cover before touching RAM or SSD?' },
        answer: { ar: 'فصل موصل البطارية الداخلية عن اللوحة الأم وتفريغ الشحنة المتبقية لمنع دارة القصر وتلف اللوحة.', en: 'Disconnect the internal battery connector from the motherboard and drain residual power to prevent short circuits.' },
      },
    ],
    references: [
      { title: 'JEDEC SO-DIMM & CAMM2 Standards', source: 'JEDEC', note: { ar: 'مواصفات ذاكرة الحواسيب المحمولة.', en: 'Laptop memory form-factor standards.' } },
    ],
    relatedComponentIds: ['ram', 'laptop_battery', 'laptop_cooling'],
  },
  {
    id: 'laptop_battery',
    meshId: 'laptop_battery',
    nameEn: 'Internal Lithium-Ion / Li-Po Battery',
    nameAr: 'بطارية الحاسوب المحمول الداخلية',
    abbreviation: 'Li-Ion / Li-Po Battery',
    category: 'laptop-specific',
    deviceScope: 'laptop',
    difficulty: 'beginner',
    physicalLocation: {
      ar: 'تحتل الجزء الأمامي السفلي داخل هيكل الحاسوب المحمول أسفل لوحة اللمس ومسند المعصمين.',
      en: 'Occupies the lower-front interior cavity beneath the touchpad and palm rest.',
    },
    whatItIs: {
      ar: 'حزمة خلايا ليثيوم بوليمر أو ليثيوم أيون قابلة لإعادة الشحن مزودة بدائرة إدارة بطارية ذكية (BMS).',
      en: 'A rechargeable multi-cell Lithium-Polymer or Lithium-Ion pack equipped with a smart Battery Management System (BMS).',
    },
    whatItDoes: {
      ar: 'تغذي الحاسوب المحمول بالطاقة عند التنقل وتبلغ نظام التشغيل بمستوى الشحن ودورات الشحن وصحة الخلايا.',
      en: 'Powers the laptop off-AC and reports charge level, cycle count, temperature, and health telemetry to the OS.',
    },
    howItWorks: {
      ar: 'تتصل باللوحة الأم عبر موصل متعدد الأرجل (طاقة + خطوط بيانات SMBus/I2C). تتناقص سعتها تدريجياً بزيادة دورات الشحن والحرارة.',
      en: 'Connects via a multi-pin power + SMBus/I2C data harness. Chemical capacity gradually degrades with charge cycles and heat exposure.',
    },
    whyImportant: {
      ar: 'تحدد عمر التشغيل المتنقل، كما تمثل أهم عنصر أمان يجب التعامل معه بحذر شديد أثناء الصيانة.',
      en: 'Dictates mobile runtime and represents the #1 safety component requiring strict precautions during repair.',
    },
    depthContent: {
      beginner: {
        ar: 'تحذير أمان حرج: لا تثقب أو تثني أو تفتح بطارية الليثيوم أبداً، وإذا لاحظت انتفاخاً فيها فأوقف استخدامها وتخلص منها في مركز إعادة تدوير معتمد.',
        en: 'Critical safety warning: NEVER puncture, bend, or open a lithium battery. If swollen, stop using it and recycle via a certified hazardous-waste facility.',
      },
      intermediate: {
        ar: 'تقاس سعة البطارية بالواط-ساعة (Wh)، والحد القانوني المسموح بحمله على الطائرات التجارية عادة < 100Wh. يمكن فحص صحتها في Windows بأمر powercfg /batteryreport.',
        en: 'Rated in Watt-hours (Wh), typically capped at 99.9Wh for airline regulations. Inspect wear in Windows via powercfg /batteryreport.',
      },
      advanced: {
        ar: 'تفعيل حد الشحن (مثل 80% Charge Limit) عند إبقاء المحمول موصولاً بالشاحن لفترات طويلة يقلل الإجهاد الجهدي للخلايا ويضاعف عمر البطارية.',
        en: 'Enabling an 80% charge threshold when mostly docked reduces high-voltage cathode stress and significantly extends battery longevity.',
      },
    },
    specs: [
      { label: { ar: 'السعة النمطية', en: 'Typical Capacity' }, value: '45Wh – 99.9Wh (3-cell to 6-cell)' },
      { label: { ar: 'الجهد الاسمي', en: 'Nominal Voltage' }, value: '11.4V (3S) / 15.4V (4S)' },
    ],
    typesAndGenerations: [
      { ar: 'بطارية داخلية مثبتة بمسامير (الأكثر شيوعاً حديثاً).', en: 'Internal screw-mounted Li-Po pack (most modern laptops).' },
      { ar: 'بطارية مثبتة بلاصق (تتطلب إزالة آمنة دون أدوات معدنية حادة).', en: 'Adhesive-mounted battery (requires plastic tools and pull tabs—never metal prying).' },
    ],
    relevantConnectors: ['Internal Battery Header', 'USB-C PD / DC-in Charging Circuit'],
    compatibilityRequirements: [
      { ar: 'يجب مطابقة رقم القطعة (Part Number) والجهد والموصل مع طراز المحمول بدقة.', en: 'Match exact OEM Part Number, voltage, and connector pinout.' },
    ],
    installationSteps: [
      { ar: 'أطفئ الجهاز، افصل الشاحن، أزل الغطاء السفلي، وافصل موصل البطارية برفق بأداة بلاستيكية (Spudger).', en: 'Power off, unplug charger, open bottom cover, and lift the battery connector gently with a plastic spudger.' },
    ],
    upgradeability: { ar: 'قابلة للاستبدال كقطعة صيانة دورية (وفق دليل المصنع).', en: 'Replaceable wear item (consult OEM service manual).' },
    failureSymptoms: [
      { ar: 'نفاد الشحن خلال دقائق، أو عدم الشحن، أو انتفاخ الهيكل ولوحة اللمس (Swollen Battery).', en: 'Rapid discharge, fails to charge, or bulging touchpad/chassis (swollen cell).' },
    ],
    troubleshootingSteps: [
      { ar: 'تأكد من سلامة الشاحن ومنفذ الشحن (USB-C / DC-in)، ثم شغّل تقرير البطارية وتحقق من إحكام موصل البطارية الداخلي.', en: 'Verify charger/port first, run powercfg /batteryreport, and check internal battery cable seating.' },
    ],
    maintenanceTips: [
      { ar: 'تجنب ترك المحمول في درجات حرارة مرتفعة (مثل داخل سيارة تحت الشمس) وفعل حد الشحن عند العمل المكتبي الدائم.', en: 'Avoid high ambient heat and use charge-limit modes when plugged in continuously.' },
    ],
    misconceptions: [
      {
        myth: { ar: 'يمكن ثقب البطارية المنتفخة لإخراج الهواء منها وإعادة استخدامها.', en: 'You can poke a swollen battery to let gas out.' },
        reality: { ar: 'خطر حريق وانفجار حراري (Thermal Runaway) فوري! يُمنع تماماً ثقب أو ضغط أي بطارية ليثيوم.', en: 'EXTREME FIRE HAZARD (thermal runaway)! Never puncture, press, or open a lithium-ion battery.' },
      },
    ],
    realWorldExamples: ['57Wh 3-Cell Li-Po (Business)', '90Wh 4-Cell Li-Po (Gaming)', '52Wh Compact Li-Po (Thin-and-Light)'],
    interviewQuestions: [
      {
        question: { ar: 'لاحظت انتفاخاً في لوحة اللمس لحاسوب محمول. ما الإجراء الآمن؟', en: 'A laptop touchpad is bulging upward due to a swollen battery. What is the safe procedure?' },
        answer: { ar: 'فصل الشاحن وإيقاف الاستخدام فوراً، وتجنب الضغط على البطارية أو ثقبها، ونقلها بحذر لاستبدالها والتخلص منها في مركز تدوير بطاريات معتمد.', en: 'Disconnect power immediately, stop using the device, never press or puncture the cell, and handle/recycle through certified e-waste channels.' },
      },
    ],
    references: [
      { title: 'Lithium-Ion Battery Repair Safety Guidelines', source: 'iFixit / UL', note: { ar: 'قواعد السلامة عند صيانة البطاريات.', en: 'Safety protocols for lithium battery servicing.' } },
    ],
    relatedComponentIds: ['sodimm', 'laptop_cooling', 'laptop_display'],
  },
  {
    id: 'laptop_cooling',
    meshId: 'laptop_cooling',
    nameEn: 'Laptop Thermal System (Heat Pipes / Vapor Chamber)',
    nameAr: 'نظام تبريد الحاسوب المحمول (الأنابيب والمراوح)',
    abbreviation: 'Heatsink / Vapor Chamber',
    category: 'laptop-specific',
    deviceScope: 'laptop',
    difficulty: 'intermediate',
    physicalLocation: {
      ar: 'يمتد فوق المعالج (والمعالج الرسومي المنفصل إن وجد) متصلاً بمروحة أو مروحتين طاردتين (Blower Fans) عند فتحات التهوية الخلفية/الجانبية.',
      en: 'Spans across the CPU (and dGPU if present), routing heat to 1–2 low-profile blower fans along the rear/side exhaust vents.',
    },
    whatItIs: {
      ar: 'مجموعة أنابيب نحاسية مفلطحة (Heat Pipes) أو غرفة بخار (Vapor Chamber) ومراوح طرد مركزي مدمجة لتبريد هيكل محمول نحيف.',
      en: 'Flattened copper heat pipes or a vapor chamber coupled to centrifugal blower fans engineered for tight laptop z-heights.',
    },
    whatItDoes: {
      ar: 'تنقل الحرارة بعيداً عن الشرائح إلى زعانف نحاسية دقيقة عند الحافة الخلفية ليطردها الهواء.',
      en: 'Conducts heat away from CPU/GPU dies to dense edge fin arrays where blower fans exhaust it.',
    },
    howItWorks: {
      ar: 'تعتمد الأنابيب وغرف البخار على تبخر سائل داخلي عند الشريحة الساخنة وتكثفه عند الزعانف الباردة. تستخدم أيضاً وسادات حرارية (Thermal Pads) لتبريد دوائر VRM و VRAM.',
      en: 'Phase-change vapor carries heat to edge fins while thermal paste covers bare CPU/GPU dies and thermal pads bridge VRM/VRAM components.',
    },
    whyImportant: {
      ar: 'انسداد زعانف المحمول بالوبر والغبار هو السبب الأول لارتفاع الحرارة والضوضاء والبطء المفاجئ.',
      en: 'Lint clogging laptop fin arrays is the #1 cause of laptop overheating, loud fans, and performance throttling.',
    },
    depthContent: {
      beginner: {
        ar: 'الحواسيب النحيفة تملك مروحة واحدة وأنبوباً صغيراً، بينما حواسيب الألعاب تملك مروحتين وأنابيب متعددة أو غرفة بخار لأنها تبدد حرارة أكبر بكثير.',
        en: 'Thin-and-light laptops use a single compact fan; gaming laptops use dual fans, multi-heatpipe networks, or vapor chambers for high wattage.',
      },
      intermediate: {
        ar: 'عند إعادة تركيب المشتت اتبع الأرقام المطبوعة بجانب المسامير (1→2→3→4) لتوزيع الضغط بالتساوي على شريحة السيليكون المكشوفة (Bare Die).',
        en: 'Follow the numbered screw sequence stamped on the heatsink (1→2→3→4) to apply even pressure on fragile bare silicon dies.',
      },
      advanced: {
        ar: 'معظم المعالجات المحمولة لا تملك غطاء IHS معدني (Bare Die)، لذا يجب تغطية كامل سطح الشريحة بمعجون غير موصل للكهرباء أو PTM7950 ومراعاة سماكة الوسادات الحرارية بدقة.',
        en: 'Laptop CPUs/GPUs are bare-die without an IHS; use non-conductive paste or phase-change PTM7950 for full die coverage, and match exact thermal pad thicknesses.',
      },
    },
    specs: [
      { label: { ar: 'قدرة التبديد التقريبية', en: 'Typical Thermal Budget' }, value: '15–28W (Ultrabook) / 35–45W (Business) / 100–200W+ (Gaming)' },
      { label: { ar: 'مواد التوصيل الحراري', en: 'Thermal Interface' }, value: 'Non-conductive Thermal Paste / PTM + VRM Thermal Pads' },
    ],
    typesAndGenerations: [
      { ar: 'Single-Fan Heatpipe: للأجهزة النحيفة وأجهزة الأعمال.', en: 'Single-Fan Heatpipe: Ultrabooks and business laptops.' },
      { ar: 'Dual-Fan Multi-Heatpipe / Vapor Chamber: لأجهزة الألعاب ومحطات العمل المتنقلة.', en: 'Dual-Fan Multi-Heatpipe / Vapor Chamber: Gaming laptops and mobile workstations.' },
    ],
    relevantConnectors: ['4-pin Micro Fan Headers'],
    compatibilityRequirements: [
      { ar: 'قطع التبريد مخصصة تماماً لكل طراز محمول (Custom OEM Part).', en: 'Thermal modules are strictly model-specific OEM assemblies.' },
    ],
    installationSteps: [
      { ar: 'افصل البطارية وموصلات المراوح، وفك المسامير بعكس الترتيب الرقمي، نظف المعجون القديم بكحول أيزوبروبيل 90%+ ثم أعد التركيب بالترتيب الرقمي.', en: 'Unplug battery and fan leads, unscrew in reverse numeric order, clean old paste with 90%+ isopropyl alcohol, repaste, and fasten in numbered order.' },
    ],
    upgradeability: { ar: 'لا تُرقّى عادة؛ تُنظف وتُجدد موادها الحرارية للصيانة.', en: 'Not upgraded; maintained via dusting, fan replacement, and repasting.' },
    failureSymptoms: [
      { ar: 'ضوضاء مروحة مرتفعة باستمرار، وهواء ساخن ضعيف الخروج، وتباطؤ حاد.', en: 'Constantly loud fans, weak vent airflow, and aggressive CPU/GPU throttling.' },
    ],
    troubleshootingSteps: [
      { ar: 'افحص فتحات الزعانف بحثاً عن تكتل الوبر، وتأكد من دوران المراوح، وجدد المعجون إذا جف.', en: 'Inspect fin vents for lint mats, verify fan spin, and repaste if dry.' },
    ],
    maintenanceTips: [{ ar: 'تجنب استخدام المحمول على السرير أو الأسطح القماشية التي تسد مداخل الهواء السفلية.', en: 'Avoid placing laptops on beds or blankets that block underside air intakes.' }],
    misconceptions: [
      {
        myth: { ar: 'الحاسوب المحمول لا يحتاج تنظيفاً داخلياً أبداً.', en: 'Laptops never need cooling maintenance.' },
        reality: { ar: 'زعانف المحمول الدقيقة تسد بالوبر أسرع من المكتبي وتحتاج تنظيفاً دورياً كل 12–18 شهراً.', en: 'Compact laptop fins trap lint quickly and benefit from cleaning every 12–18 months.' },
      },
    ],
    realWorldExamples: ['Dual-Blower Vapor Chamber (Gaming)', 'Single-Heatpipe Low-Profile Module (Business)'],
    interviewQuestions: [
      {
        question: { ar: 'لماذا توجد أرقام (1, 2, 3, 4) مطبوعة بجانب مسامير مشتت الحاسوب المحمول؟', en: 'Why are numbers (1, 2, 3, 4) stamped next to laptop heatsink screws?' },
        answer: { ar: 'لضمان ربط وفك المسامير بترتيب متوازن يمنع تشقق شريحة المعالج المكشوفة (Bare Die) ويوزع المعجون الحراري بالتساوي.', en: 'To ensure even clamping pressure during tightening/loosening so bare silicon dies do not crack and thermal paste spreads evenly.' },
      },
    ],
    references: [
      { title: 'OEM Service Manual Thermal Procedures', source: 'Lenovo / Dell / HP', note: { ar: 'إجراءات فك وإعادة تركيب منظومات التبريد المحمولة.', en: 'Standard OEM thermal servicing procedures.' } },
    ],
    relatedComponentIds: ['cpu_cooler', 'laptop_battery', 'cpu'],
  },
  {
    id: 'laptop_display',
    meshId: 'laptop_display',
    nameEn: 'Laptop Display Assembly, Hinges & eDP Cable',
    nameAr: 'الشاشة والمفصلات وكابل العرض (eDP)',
    abbreviation: 'LCD/OLED & eDP',
    category: 'laptop-specific',
    deviceScope: 'laptop',
    difficulty: 'intermediate',
    physicalLocation: {
      ar: 'الجزء العلوي المتحرك المتصل بالقاعدة عبر مفصلات معدنية، ويمر كابل eDP والويب كام والهوائيات عبر المفصلات إلى اللوحة الأم.',
      en: 'Upper lid hinged to the base; the eDP video cable, webcam/mic harness, and Wi-Fi antennas route through the hinge channels to the motherboard.',
    },
    whatItIs: {
      ar: 'لوحة عرض IPS أو OLED رفيعة مع إضاءة خلفية وكاميرا وميكروفونات ومفصلات ميكانيكية.',
      en: 'Thin IPS/OLED display panel with backlight, integrated webcam/microphones, and torque-calibrated hinges.',
    },
    whatItDoes: {
      ar: 'تعرض الصورة عبر واجهة Embedded DisplayPort (eDP) وتستضيف الكاميرا والميكروفونات وهوائيات الشبكة اللاسلكية.',
      en: 'Displays video via Embedded DisplayPort (eDP) while housing webcam, mic array, and WLAN antennas.',
    },
    howItWorks: {
      ar: 'يمر كابل eDP (30-pin أو 40-pin) من اللوحة الأم عبر المفصلة إلى خلف اللوحة. فتح وإغلاق الشاشة آلاف المرات يجهد المفصلات والكابل مع الزمن.',
      en: 'A 30-pin or 40-pin eDP cable connects motherboard to panel through the hinge. Repeated lid cycling stresses hinge mounts and flex cables.',
    },
    whyImportant: {
      ar: 'تحديد ما إذا كان العطل من الشاشة أو كابل eDP أو بطاقة الرسوميات مهارة دعم فني أساسية.',
      en: 'Isolating panel vs. eDP cable vs. GPU faults is a core IT help-desk diagnostic skill.',
    },
    depthContent: {
      beginner: {
        ar: 'لاختبار شاشة محمول سوداء، وصل شاشة خارجية عبر HDMI/USB-C: إذا عملت الشاشة الخارجية فبطاقة الشاشة سليمة والعطل غالباً في شاشة المحمول أو كابلها.',
        en: 'To diagnose a black laptop screen, connect an external monitor via HDMI/USB-C: if external video works, the GPU is healthy and the fault is the internal panel, backlight, or eDP cable.',
      },
      intermediate: {
        ar: 'تحذير مهم: فصل أو توصيل كابل eDP والبطارية ما زالت موصولة يحرق غالباً فيوز الإضاءة الخلفية (Backlight Fuse) على اللوحة الأم فوراً!',
        en: 'Critical warning: unplugging/plugging an eDP cable while the battery is connected frequently blows the motherboard backlight fuse!',
      },
      advanced: {
        ar: 'لوحات 30-pin eDP تدعم عادة 1080p 60Hz، بينما لوحات 40-pin تدعم الترددات العالية (144Hz–240Hz) أو الدقة العالية (QHD/4K) أو اللمس.',
        en: '30-pin eDP cables commonly drive 1080p 60Hz panels, while 40-pin variants support high refresh rates, QHD/4K, or touch digitizers.',
      },
    },
    specs: [
      { label: { ar: 'واجهة الشاشة الداخلية', en: 'Internal Interface' }, value: 'eDP 30-pin / 40-pin' },
      { label: { ar: 'التقنيات الشائعة', en: 'Panel Types' }, value: 'IPS LCD / Mini-LED / OLED' },
    ],
    typesAndGenerations: [
      { ar: 'IPS LCD: زوايا رؤية ممتازة وعمر طويل.', en: 'IPS LCD: Wide viewing angles and strong durability.' },
      { ar: 'OLED: تباين فائق وأسود حقيقي واستجابة فورية.', en: 'OLED: Infinite contrast, deep blacks, rapid pixel response.' },
    ],
    relevantConnectors: ['30/40-pin eDP Connector', 'Webcam/Mic Flex Cable'],
    compatibilityRequirements: [
      { ar: 'مطابقة المقاس، والدقة، وعدد دبابيس eDP، وموقع الموصل.', en: 'Match exact panel size, pin count (30 vs 40), connector placement, and mounting tabs.' },
    ],
    installationSteps: [
      { ar: 'افصل البطارية أولاً، افتح الإطار بحذر بأداة بلاستيكية، ثم افصل موصل eDP أفقياً دون شد الأسلاك.', en: 'Disconnect battery first, pry bezel gently with plastic pick, and detach eDP connector straight without pulling wires.' },
    ],
    upgradeability: { ar: 'قابلة للاستبدال عند الكسر وفق رقم اللوحة الدقيق.', en: 'Replaceable when cracked using exact panel part numbers.' },
    failureSymptoms: [
      { ar: 'وميض الشاشة عند تحريك الغطاء (تلف كابل eDP)، أو صورة باهتة جداً مرئية بالمصباح (عطل إضاءة خلفية).', en: 'Flickering when tilting lid (worn eDP cable) or faint image visible with a flashlight (dead backlight).' },
    ],
    troubleshootingSteps: [
      { ar: 'وصل شاشة خارجية لعزل العطل، وافحص الشاشة بمصباح يدوي للتحقق من وجود صورة بلا إضاءة خلفية.', en: 'Connect external display to isolate GPU, and shine a flashlight on screen to check for backlight failure.' },
    ],
    maintenanceTips: [{ ar: 'افتح غطاء المحمول دائماً من المنتصف وليس من إحدى الزوايا لتجنب إجهاد المفصلات.', en: 'Always open the laptop lid from the center rather than a corner to avoid uneven hinge torque.' }],
    misconceptions: [
      {
        myth: { ar: 'الشاشة السوداء في المحمول تعني دائماً احتراق اللوحة الأم.', en: 'A black laptop screen always means a dead motherboard.' },
        reality: { ar: 'غالباً ما يكون السبب شاشة معطلة، أو كابل eDP منفصلاً، أو مشكلة ذاكرة RAM، أو إضاءة خلفية.', en: 'Often caused by a loose eDP cable, failed panel/backlight, or unseated RAM—easily isolated with an external monitor.' },
      },
    ],
    realWorldExamples: ['14" FHD+ IPS Anti-Glare (Business)', '16" QHD+ 240Hz IPS (Gaming)', '13.3" 2.8K OLED (Thin-and-Light)'],
    interviewQuestions: [
      {
        question: { ar: 'شاشة المحمول سوداء لكن عند تسليط ضوء مصباح عليها ترى سطح المكتب بوضوح خافت. ما العطل؟', en: 'A laptop screen looks black, but shining a flashlight reveals a faint desktop image. What failed?' },
        answer: { ar: 'عطل في دائرة الإضاءة الخلفية (LED Backlight أو فيوز الإضاءة على اللوحة الأم).', en: 'The display backlight (LED strip, inverter on legacy CCFL, or motherboard backlight fuse) has failed.' },
      },
    ],
    references: [
      { title: 'VESA Embedded DisplayPort (eDP) Standard', source: 'VESA', note: { ar: 'معيار توصيل الشاشات الداخلية للمحمول.', en: 'Standard for internal laptop displays.' } },
    ],
    relatedComponentIds: ['laptop_battery', 'wifi_card', 'gpu'],
  },
  {
    id: 'atx_24pin',
    meshId: 'atx_24pin',
    nameEn: '24-Pin ATX Mainboard Power Connector & Cable',
    nameAr: 'موصل وكابل الطاقة الرئيسي للوحة الأم (24-Pin ATX)',
    abbreviation: '24-Pin ATX',
    category: 'connectors',
    deviceScope: 'desktop',
    difficulty: 'beginner',
    physicalLocation: {
      ar: 'على الحافة اليمنى للوحة الأم (بجوار فتحات الذاكرة DIMM)؛ يمتد من مزود الطاقة عبر فتحة تمرير الكابلات المطاطية.',
      en: 'Along the right edge of the motherboard beside the DIMM slots, routed from the PSU through the mid-tray grommet.',
    },
    whatItIs: {
      ar: 'الموصل الكهربائي الرئيسي الأكبر في الحاسوب المكتبي (20+4 دبابيس مقننة) المسؤول عن تغذية دوائر اللوحة الأم وإشارات التشغيل.',
      en: 'The largest keyed primary desktop power harness (20+4 pins) supplying regulated DC rails and power-good/standby signaling to the motherboard.',
    },
    whatItDoes: {
      ar: 'ينقل خطوط الجهد +12V و +5V و +3.3V و +5VSB وإشارة PS_ON# التي تسمح لزر التشغيل بتشغيل مزود الطاقة وإشارة PWR_OK.',
      en: 'Delivers +12V, +5V, +3.3V, +5VSB standby power, the PS_ON# power-up signal triggered by the case button, and the PWR_OK confirmation signal.',
    },
    howItWorks: {
      ar: 'يحتوي كل مسكن دبوس على شكل مربع أو مشطوف (Keyed) مع لسان قفل جانبي يمنع التركيب العكسي ويضمن تلامساً محكماً لكل خط جهد.',
      en: 'Square and chamfered pin housings plus a side retention clip prevent reversed insertion and maintain low-resistance contact across all 24 pins.',
    },
    whyImportant: {
      ar: 'عدم إحكام إدخال موصل 24-pin ATX بالكامل هو أحد أكثر أسباب عدم استجابة الجهاز عند الضغط على زر التشغيل.',
      en: 'A partially seated 24-pin ATX plug is one of the most common causes of a completely dead or intermittently resetting desktop build.',
    },
    depthContent: {
      beginner: {
        ar: 'ادعم خلف اللوحة الأم بيدك بلطف أثناء دفع موصل 24-pin باستقامة حتى يغلق لسان القفل تماماً دون أي فجوة.',
        en: 'Gently support the motherboard edge while pushing the 24-pin plug straight down until the side latch clicks completely flush.',
      },
      intermediate: {
        ar: 'الدبوس رقم 16 (PS_ON#) يُوصل بالأرضي عند الضغط على زر التشغيل في الصندوق لإيقاظ مزود الطاقة من وضع الاستعداد (+5VSB).',
        en: 'Pin 16 (PS_ON#) is pulled to ground when the case power button is pressed, waking the PSU main rails from +5VSB standby.',
      },
      advanced: {
        ar: 'بعض مزودات الطاقة المعيارية تقسم طرف 24-pin من جهة مزود الطاقة إلى مقبسين (18+10 pin) لاستشعار هبوط الجهد (Sense Wires) — لا تخلط أبداً كابلات مزودات مختلفة.',
        en: 'Many modular PSUs split the PSU-side 24-pin into 18+10 pins for remote voltage sensing—never swap modular cables between different PSU models.',
      },
    },
    specs: [
      { label: { ar: 'الموصل', en: 'Connector Standard' }, value: '24-Pin (20+4) Molex Mini-Fit Jr.' },
      { label: { ar: 'خطوط الجهد', en: 'DC Rails' }, value: '+12V, +5V, +3.3V, +5VSB, -12V' },
      { label: { ar: 'إشارات التحكم', en: 'Control Signals' }, value: 'PS_ON# (Pin 16) & PWR_OK (Pin 8)' },
    ],
    typesAndGenerations: [
      { ar: '20-pin ATX (تاريخي) مقابل 20+4-pin ATX القياسي الحديث.', en: 'Legacy 20-pin ATX vs. modern 20+4-pin ATX 2.x/3.1.' },
      { ar: 'ATX12VO (10-pin): معيار أحادي الجهد 12V مستخدم في بعض أجهزة OEM.', en: 'ATX12VO (10-pin): Single-rail 12V standard used in select OEM systems.' },
    ],
    relevantConnectors: ['24-pin ATX Mainboard Header', 'PSU 18+10 Modular Socket'],
    compatibilityRequirements: [{ ar: 'قياسي في جميع اللوحات الأم ATX و Micro-ATX و Mini-ITX التجارية.', en: 'Standard across retail ATX, Micro-ATX, and Mini-ITX motherboards.' }],
    installationSteps: [{ ar: 'طابق لسان القفل الجانبي مع نتوء مقبس اللوحة الأم وادفع باستقامة حتى يغلق بالكامل.', en: 'Align the side latch with the motherboard header catch and press straight until seated.' }],
    upgradeability: { ar: 'يأتي مدمجاً أو معيارياً مع مزود الطاقة (PSU).', en: 'Included as a primary harness with every ATX power supply.' },
    failureSymptoms: [{ ar: 'لا استجابة نهائياً لزر التشغيل أو إطفاء فجائي عند اهتزاز الصندوق.', en: 'Zero response to the power button or sudden shutdown when the chassis moves.' }],
    troubleshootingSteps: [{ ar: 'تأكد من إغلاق لسان القفل بالكامل من جهتي اللوحة الأم ومزود الطاقة المعياري.', en: 'Verify full latch engagement at both the motherboard header and modular PSU bay.' }],
    maintenanceTips: [{ ar: 'استخدم أمشاط تنظيم الكابلات وتجنب الشد الجانبي العنيف على المقبس.', en: 'Use cable combs and leave gentle slack to avoid lateral stress on the socket.' }],
    misconceptions: [
      {
        myth: { ar: 'توصيل كابل 24-pin ATX وحده يكفي لتشغيل المعالج الحديث.', en: 'Plugging in 24-pin ATX alone is enough to power a modern CPU.' },
        reality: { ar: 'المعالج يتطلب دائماً كابل 8-pin EPS12V المنفصل في أعلى اللوحة الأم؛ بدونه لا يكتمل POST.', en: 'Modern CPUs require the separate 8-pin EPS12V cable at the top-left of the motherboard; without it the system will not POST.' },
      },
    ],
    realWorldExamples: ['ATX 3.1 24-Pin Main Harness', 'Sleeved 24-Pin Braided Extension'],
    interviewQuestions: [
      {
        question: { ar: 'ما وظيفة سلك +5VSB وإشارة PS_ON# في موصل 24-pin ATX؟', en: 'What are +5VSB and PS_ON# used for on the 24-pin ATX connector?' },
        answer: { ar: '+5VSB يمد اللوحة بطاقة استعداد لتشغيل دائرة زر التشغيل والـ Wake-on-LAN، و PS_ON# يرسل أمر التشغيل الفعلي لمزود الطاقة.', en: '+5VSB supplies standby power for the power-button logic and Wake-on-LAN, while PS_ON# signals the PSU to power on its main rails.' },
      },
    ],
    references: [
      { title: 'ATX Version 3.1 Multi-Rail Desktop Platform Power Supply Design Guide', source: 'Intel', note: { ar: 'المواصفة الرسمية لموصل 24-pin ATX.', en: 'Official ATX 24-pin pinout and signaling specification.' } },
    ],
    relatedComponentIds: ['psu', 'motherboard', 'eps_8pin', 'pcie_gpu_power'],
  },
  {
    id: 'eps_8pin',
    meshId: 'eps_8pin',
    nameEn: '8-Pin EPS12V CPU Power Connector & Cable',
    nameAr: 'موصل وكابل طاقة المعالج (8-Pin EPS12V)',
    abbreviation: '8-Pin EPS (4+4)',
    category: 'connectors',
    deviceScope: 'desktop',
    difficulty: 'beginner',
    physicalLocation: {
      ar: 'في الزاوية العلوية اليسرى من اللوحة الأم بجوار مشتت VRM للمعالج (موسوم EATX12V أو CPU_PWR1).',
      en: 'At the top-left corner of the motherboard beside the CPU VRM heatsink (silkscreened EATX12V or CPU_PWR1).',
    },
    whatItIs: {
      ar: 'كابل طاقة مخصص بجهد +12V (ينقسم عادة إلى 4+4 دبابيس) يربط مزود الطاقة مباشرة بدائرة تنظيم جهد المعالج (CPU VRM).',
      en: 'A dedicated +12V power cable (usually split as 4+4 pins) connecting the PSU directly to the motherboard CPU VRM stages.',
    },
    whatItDoes: {
      ar: 'يزوّد المعالج بتيار عالٍ ومستقر (حتى ~300W+ لكل موصل 8-pin EPS) ليقوم الـ VRM بخفضه إلى جهد تشغيل المعالج (~1.1V).',
      en: 'Supplies clean, high-current +12V power (~300W+ per 8-pin EPS connector) directly into the CPU VRM buck converters.',
    },
    howItWorks: {
      ar: 'يحتوي على 4 أسلاك +12V في الصف العلوي و 4 أسلاك أرضي (GND) في الصف السفلي. تنبيه بالغ الأهمية: قطبية 4+4 EPS معاكسة تماماً لقطبية 6+2 PCIe الخاص ببطاقة الشاشة!',
      en: 'Carries four +12V pins on one row and four Ground (GND) pins on the opposing row. CRITICAL RULE: 4+4 EPS polarity is the exact OPPOSITE of 6+2 PCIe GPU power!',
    },
    whyImportant: {
      ar: 'نسيان توصيل 8-pin EPS هو ثاني أشهر سبب لفشل الإقلاع (المراوح تدور لكن الشاشة سوداء ومؤشر CPU LED يضيء أحمر).',
      en: 'Forgetting the 8-pin EPS cable is a classic build failure: fans spin up via 24-pin ATX, yet the CPU receives no power and the CPU EZ-Debug LED stays solid.',
    },
    depthContent: {
      beginner: {
        ar: 'اقرأ الوسم على رأس القابس: ابحث عن كلمة CPU وتأكد أنه ينقسم 4+4 (وليس 6+2). مرره من فتحة الزاوية العلوية الخلفية قبل تثبيت المراوح العلوية.',
        en: 'Check the plug molding for "CPU" and a 4+4 split (never 6+2). Route it through the top-left chassis cutout before mounting top fans or an AIO radiator.',
      },
      intermediate: {
        ar: 'اللوحة الأم ASUS B550-F تملك مقبس 8-pin + 4-pin EATX12V؛ توصيل 8-pin الأساسي يكفي لجميع معالجات AM4 القياسية بينما يضيف الـ 4-pin هامش تيار إضافي لكسر السرعة.',
        en: 'Boards like the ASUS B550-F feature 8-pin + 4-pin EATX12V headers; the primary 8-pin handles all stock AM4 CPUs while the extra 4-pin adds current headroom.',
      },
      advanced: {
        ar: 'على عكس موصل 8-pin PCIe المصنف بـ 150W، يستخدم موصل EPS12V أربعة أزواج كاملة من 12V/GND ما يمنحه قدرة تيار مستمرة أعلى (235W–336W حسب قياس السلك AWG).',
        en: 'Unlike 150W 8-pin PCIe (3×12V + 5×GND/Sense), EPS12V uses four full 12V/GND pairs, enabling 235W–336W continuous delivery depending on wire gauge.',
      },
    },
    specs: [
      { label: { ar: 'التقسيم القياسي', en: 'Connector Split' }, value: '8-Pin EPS12V (4+4 Pin CPU)' },
      { label: { ar: 'القدرة النموذجية', en: 'Power Rating' }, value: 'Up to ~300W+ on +12V Rail' },
      { label: { ar: 'توزيع الدبابيس', en: 'Pin Layout' }, value: '4× +12V / 4× GND (Opposite to PCIe!)' },
    ],
    typesAndGenerations: [
      { ar: '4-pin ATX12V (P4): للمعالجات الاقتصادية القديمة.', en: '4-pin ATX12V (P4): Older or entry-level low-TDP boards.' },
      { ar: '8-pin EPS12V (4+4): المعيار القياسي للمعالجات المكتبية الحديثة.', en: '8-pin EPS12V (4+4): Modern mainstream & workstation CPU power standard.' },
    ],
    relevantConnectors: ['8-pin EATX12V / CPU_PWR1', '4+4-pin Modular PSU CPU Output'],
    compatibilityRequirements: [{ ar: 'تأكد من استخدام كابل CPU (4+4) فقط ولا تحاول أبداً إدخال كابل PCIe (6+2) فيه.', en: 'Use only a CPU-labeled (4+4) EPS cable; never force a 6+2 PCIe cable into the CPU header.' }],
    installationSteps: [{ ar: 'مرر الكابل عبر الفتحة العلوية اليسرى للصندوق، طابق لسان القفل نحو الأعلى، واضغط حتى يغلق بإحكام.', en: 'Route through the upper-left tray cutout, align the locking tab with the header clip, and seat firmly.' }],
    upgradeability: { ar: 'يتبع قدرات مزود الطاقة (PSU) وعدد كابلات EPS المتاحة.', en: 'Determined by PSU wattage and available EPS12V outputs.' },
    failureSymptoms: [{ ar: 'المراوح وإضاءة اللوحة تعمل لكن لا توجد صورة ومؤشر CPU Debug LED يبقى مضاءً.', en: 'Fans and RGB light up, but zero POST/display and the CPU Debug LED stays lit.' }],
    troubleshootingSteps: [{ ar: 'افحص إحكام قابس EATX12V في أعلى يسار اللوحة وتأكد أن الطرف الآخر موصول في مقبس CPU بمزود الطاقة.', en: 'Inspect EATX12V seating at the top-left motherboard corner and verify the PSU-side CPU plug.' }],
    maintenanceTips: [{ ar: 'تحقق من خلو مسار الكابل من ملامسة ريش مروحة الطرد الخلفية أو العلوية.', en: 'Keep excess EPS slack secured away from rear and top exhaust fan blades.' }],
    misconceptions: [
      {
        myth: { ar: 'موصل 8-pin EPS هو نفسه موصل 8-pin PCIe ويمكن تبديلهما.', en: 'An 8-pin EPS cable and an 8-pin PCIe cable are interchangeable.' },
        reality: { ar: 'خطأ خطير: أقطاب +12V والأرضي معكوسة بينهما؛ إجباره يسبب قصر كهربائي فوري وتلف اللوحة أو مزود الطاقة.', en: 'Dangerous myth: +12V and Ground rows are reversed; forcing a swap causes an immediate short circuit.' },
      },
    ],
    realWorldExamples: ['4+4-Pin EPS12V CPU Cable', 'Dual 8-Pin EPS Workstation Harness'],
    interviewQuestions: [
      {
        question: { ar: 'جهاز مكتبي جديد تدور مراوحه وتضيء اللوحة الأم لكنه لا يعرض صورة ويضيء مؤشر CPU LED. ما أول كابل تفحصه؟', en: 'A newly built PC spins fans and lights motherboard RGB, but gives no video with a solid CPU LED. Which power cable do you check first?' },
        answer: { ar: 'كابل طاقة المعالج 8-pin EPS12V (CPU_PWR / EATX12V) في أعلى يسار اللوحة الأم.', en: 'The 8-pin EPS12V CPU power cable (CPU_PWR / EATX12V) at the top-left of the motherboard.' },
      },
    ],
    references: [
      { title: 'SSI EPS12V Power Supply Design Guide', source: 'Server System Infrastructure Forum', note: { ar: 'المعيار الهندسي لكابل 8-pin EPS12V.', en: 'Official EPS12V CPU power specification.' } },
    ],
    relatedComponentIds: ['cpu', 'vrm', 'psu', 'atx_24pin'],
  },
  {
    id: 'pcie_gpu_power',
    meshId: 'pcie_gpu_power',
    nameEn: 'PCIe GPU Power Cable (12-Pin Micro-Fit / 12V-2x6 / 6+2-Pin)',
    nameAr: 'كابل طاقة بطاقة الرسوميات (12-Pin / 12V-2x6 / PCIe)',
    abbreviation: 'GPU PCIe Power',
    category: 'connectors',
    deviceScope: 'desktop',
    difficulty: 'beginner',
    physicalLocation: {
      ar: 'على الحافة الأمامية/العلوية لبطاقة الرسوميات (في بطاقة RTX 3080 FE يكون مقبس 12-Pin Micro-Fit مائلاً في المنتصف)؛ يمتد من مزود الطاقة عبر فتحة حجرة PSU.',
      en: 'Along the outer edge of the graphics card (centered 12-pin Micro-Fit socket on the RTX 3080 FE), routed cleanly up from the PSU shroud cutout.',
    },
    whatItIs: {
      ar: 'كابل طاقة مخصص عالي التيار يزوّد بطاقة الرسوميات المنفصلة بالطاقة الإضافية التي تتجاوز حد فتحة PCIe x16 البالغ 75W.',
      en: 'Dedicated high-current supplemental +12V power harness supplying graphics cards beyond the 75W limit of the motherboard PCIe x16 slot.',
    },
    whatItDoes: {
      ar: 'ينقل ما بين 150W وحتى 600W (حسب المعيار) مباشرة إلى دوائر VRM الخاصة بمعالج الرسوميات وذاكرة VRAM.',
      en: 'Delivers 150W up to 600W directly to the GPU core and VRAM voltage regulator modules.',
    },
    howItWorks: {
      ar: 'في بطاقة RTX 3080 Founders Edition يُستخدم موصل NVIDIA 12-Pin Micro-Fit بقطر أسلاك 16AWG، وتطور لاحقاً إلى معيار PCI-SIG 16-Pin 12V-2x6 (12 دبوس طاقة + 4 دبابيس استشعار). يجب دخوله باستقامة كاملة مع ترك ~35مم قبل أي ثني حاد.',
      en: 'The RTX 3080 Founders Edition uses a compact 12-pin Micro-Fit power plug (later standardized as PCI-SIG 16-pin 12V-2x6 with 4 sideband sense pins). It must enter straight and flush with ~35mm clearance before sharp bends.',
    },
    whyImportant: {
      ar: 'التركيب المائل أو الجزئي لموصل طاقة البطاقة يرفع مقاومة التلامس ويسبب شاشة سوداء، تعطل المراوح عند أقصى سرعة، أو انصهار القابس تحت الحمل العالي.',
      en: 'Tilted or half-seated GPU power plugs increase contact resistance, causing black screens, 100% fan-spin faults, or connector overheating under load.',
    },
    depthContent: {
      beginner: {
        ar: 'استخدم دائماً كابلات PCIe منفصلة من مزود الطاقة (لا تعتمد على سلك واحد متفرع Daisy-Chain للبطاقات القوية) وتأكد من اختفاء أي فراغ بين القابس والبطاقة.',
        en: 'Run dedicated PSU cables rather than a single daisy-chained pigtail on high-wattage GPUs, and visually confirm zero gap between plug and socket.',
      },
      intermediate: {
        ar: 'فتحة PCIe x16 تعطي 75W فقط، وكل موصل 8-pin PCIe (6+2) مصنف لـ 150W، بينما يدعم 12-pin Micro-Fit / 12V-2x6 ما بين 300W و 600W عبر كابل واحد.',
        en: 'The PCIe x16 slot provides 75W; each 6+2-pin PCIe plug is rated for 150W; 12-pin Micro-Fit / 12V-2x6 carries 300W–600W in a single compact housing.',
      },
      advanced: {
        ar: 'معيار ATX 3.1 استبدل 12VHPWR بـ 12V-2x6 عبر تقصير دبابيس الاستشعار (Sense Pins) وتطويل دبابيس الطاقة لضمان قطع التغذية العالية تلقائياً إذا لم يُثبت القابس بالكامل.',
        en: 'ATX 3.1 replaced 12VHPWR with 12V-2x6 by recessing sense pins and lengthening power terminals so high power is blocked unless fully mated.',
      },
    },
    specs: [
      { label: { ar: 'المعايير الشائعة', en: 'Standards' }, value: '6+2-Pin PCIe (150W) · 12-Pin FE · 12V-2x6 (600W)' },
      { label: { ar: 'تغذية الفتحة', en: 'Slot Budget' }, value: '75W from PCIe x16 + Supplemental Cable' },
      { label: { ar: 'خلوص الثني الآمن', en: 'Safe Bend Clearance' }, value: '~35mm straight entry before bending' },
    ],
    typesAndGenerations: [
      { ar: '6-pin PCIe (75W) و 6+2-pin PCIe (150W).', en: '6-pin PCIe (75W) and 6+2-pin PCIe (150W).' },
      { ar: 'NVIDIA 12-pin Micro-Fit (سلسلة RTX 30 FE) و 16-pin 12V-2x6 (ATX 3.1).', en: 'NVIDIA 12-pin Micro-Fit (RTX 30 FE) and 16-pin 12V-2x6 (ATX 3.1).' },
    ],
    relevantConnectors: ['NVIDIA 12-Pin Micro-Fit', 'PCIe 6+2-Pin', 'ATX 3.1 12V-2x6'],
    compatibilityRequirements: [{ ar: 'تأكد من توفر قدرة مزود الطاقة المطلوبة (مثلاً 750W–850W لـ RTX 3080) والمحول أو الكابل الأصلي المتوافق.', en: 'Verify sufficient PSU wattage (750W–850W for RTX 3080) and the native or OEM-supplied GPU cable.' }],
    installationSteps: [{ ar: 'مرر الكابل بسلاسة داخل الصندوق بحيث يدخل القابس أفقياً باستقامة تامة دون ضغط من اللوحة الزجاجية.', en: 'Route cleanly from the PSU shroud so the plug enters straight with zero tension from the glass side panel.' }],
    upgradeability: { ar: 'ترقية مزود الطاقة إلى ATX 3.1 توفر كابلاً أصلياً مباشراً دون محولات.', en: 'Upgrading to an ATX 3.1 PSU eliminates multi-plug adapters.' },
    failureSymptoms: [{ ar: 'رسالة "Please power down and connect the PCIe power cables" أو انطفاء الشاشة تحت ضغط الألعاب.', en: '"Please power down and connect PCIe power cables" message or black-screen crash under 3D load.' }],
    troubleshootingSteps: [{ ar: 'افصل الطاقة وأعد تثبيت القابس من جهتي البطاقة ومزود الطاقة وتأكد من عدم وجود ثني حاد عند الموصل.', en: 'Power off, reseat both GPU and PSU ends, and verify no sharp side-panel pressure on the plug.' }],
    maintenanceTips: [{ ar: 'افحص استقامة الموصل بعد أي نقل للصندوق وتجنب ضغط الزجاج الجانبي عليه.', en: 'Inspect plug alignment after moving the PC and ensure the glass panel never presses sideways against the cable.' }],
    misconceptions: [
      {
        myth: { ar: 'بطاقة RTX 3080 يمكنها العمل بالطاقة القادمة من فتحة PCIe فقط.', en: 'An RTX 3080 can boot and run off the motherboard PCIe slot alone.' },
        reality: { ar: 'فتحة PCIe تزود 75W فقط بينما تستهلك RTX 3080 نحو 320W؛ لن تقلع البطاقة دون توصيل كابل الطاقة الإضافي.', en: 'The PCIe slot delivers only 75W while an RTX 3080 draws ~320W; supplemental GPU power is mandatory to POST.' },
      },
    ],
    realWorldExamples: ['NVIDIA RTX 3080 FE 12-Pin Power Harness', 'ATX 3.1 Native 12V-2x6 600W Cable'],
    interviewQuestions: [
      {
        question: { ar: 'لماذا يُنصح بترك ~35مم مستقيمة قبل ثني كابل 12-pin / 12V-2x6 وتجنب ضغط الغطاء الزجاجي عليه؟', en: 'Why should you leave ~35mm straight entry before bending a 12-pin / 12V-2x6 GPU power cable?' },
        answer: { ar: 'لأن الثني الحاد المباشر يميل الدبابيس الدقيقة داخل القابس ويقلل مساحة التلامس مما يسبب مقاومة عالية وسخونة مفرطة.', en: 'Sharp bends at the plug tilt the miniature terminals, reducing contact area and causing high-resistance overheating.' },
      },
    ],
    references: [
      { title: 'PCIe CEM 5.1 / ATX 3.1 12V-2x6 Power Connector Specification', source: 'PCI-SIG', note: { ar: 'مواصفة كابلات طاقة بطاقات الرسوميات.', en: 'Official PCI-SIG GPU supplemental power specification.' } },
    ],
    relatedComponentIds: ['gpu', 'psu', 'atx_24pin', 'eps_8pin'],
  },
  {
    id: 'sata_data',
    meshId: 'sata_data',
    nameEn: 'SATA III Keyed Data Cable (7-Pin)',
    nameAr: 'كابل بيانات SATA III المقنن (7-Pin)',
    abbreviation: 'SATA III Data',
    category: 'connectors',
    deviceScope: 'desktop',
    difficulty: 'beginner',
    physicalLocation: {
      ar: 'يربط منافذ SATA III على الحافة السفلية اليمنى للوحة الأم (موسومة SATA6G_1..6) بقرص 2.5" SATA SSD أو 3.5" HDD.',
      en: 'Connects the right-angle SATA6G headers along the lower-right edge of the motherboard to a 2.5" SATA SSD or 3.5" HDD.',
    },
    whatItIs: {
      ar: 'كابل بيانات تسلسلي مسطح بـ 7 دبابيس ومقبس على شكل حرف L ينقل البيانات فقط (وليس الطاقة) بين شريحة اللوحة الأم وأقراص SATA.',
      en: 'A flat 7-pin L-keyed serial data cable carrying data only (no power) between the motherboard chipset and SATA drives.',
    },
    whatItDoes: {
      ar: 'ينقل البيانات بسرعة تصل إلى 6 Gbps (نحو 550–600 MB/s فعلياً) مع مشبك معدني مانع للانفصال العرضي.',
      en: 'Transfers storage data at up to 6 Gbps (~550–600 MB/s real-world throughput) with a spring-metal retention clip.',
    },
    howItWorks: {
      ar: 'يحتوي الكابل على زوجين تفاضليين محميين للإرسال والاستقبال (TX+/TX- و RX+/RX-) و 3 أسلاك تأريض؛ ويعمل القرص فقط عند توصيل كابل SATA Data مع كابل 15-pin SATA Power من مزود الطاقة.',
      en: 'Uses shielded differential transmit and receive pairs (TX+/TX-, RX+/RX-) plus 3 grounds. A SATA drive requires BOTH this 7-pin data cable and a separate 15-pin SATA power cable from the PSU.',
    },
    whyImportant: {
      ar: 'تعرف فني الدعم الفني على الفرق بين كابل البيانات (7-pin) وكابل الطاقة (15-pin) وملاحظة تعارض بعض منافذ SATA مع فتحات M.2 الثانية يوفر ساعات من استكشاف الأعطال.',
      en: 'Knowing the difference between 7-pin SATA Data and 15-pin SATA Power—and checking motherboard manuals for SATA ports disabled by M.2_2—solves countless missing-drive tickets.',
    },
    depthContent: {
      beginner: {
        ar: 'شكله يشبه حرف L فلا يمكن تركيبه مقلوباً. اضغط المشبك المعدني الصغير عند سحبه حتى لا تكسر بلاستيك منفذ اللوحة الأم.',
        en: 'Its L-shaped notch prevents upside-down insertion. Always press the metal release latch before unplugging to avoid breaking the motherboard port.',
      },
      intermediate: {
        ar: 'في العديد من لوحات B550 مثل ASUS B550-F، تركيب قرص في فتحة M.2_2 قد يعطل تلقائياً منفذي SATA6G_5 و SATA6G_6 بسبب مشاركة خطوط الشريحة!',
        en: 'On many B550 boards (including the ASUS B550-F), populating M.2_2 automatically disables SATA6G_5 and SATA6G_6 due to shared chipset lanes!',
      },
      advanced: {
        ar: 'تجنب لف كابل SATA بإحكام حول حواف حادة أو ثنيه بزاوية 90° حادة لأن ذلك يسبب أخطاء UltraDMA CRC Count في بيانات SMART.',
        en: 'Sharp kinks or tight bends degrade differential impedance and show up as incrementing UltraDMA CRC Error Counts in SMART diagnostics.',
      },
    },
    specs: [
      { label: { ar: 'الموصل', en: 'Connector' }, value: '7-Pin L-Keyed Locking SATA Data' },
      { label: { ar: 'السرعة القصوى', en: 'Link Speed' }, value: 'SATA III 6.0 Gbps (~600 MB/s)' },
      { label: { ar: 'الطول الأقصى القياسي', en: 'Max Spec Length' }, value: '1.0 meter' },
    ],
    typesAndGenerations: [
      { ar: 'SATA I (1.5 Gbps) · SATA II (3.0 Gbps) · SATA III (6.0 Gbps) — متوافقة عكسياً.', en: 'SATA I (1.5G), II (3G), III (6G) — backward compatible.' },
      { ar: 'مستقيم (Straight) مقابل زاوية قائمة (90° Right-Angle) للأماكن الضيقة.', en: 'Straight vs. 90-degree right-angle plugs for tight chassis clearance.' },
    ],
    relevantConnectors: ['7-Pin SATA Data Header', '15-Pin SATA Power (from PSU)'],
    compatibilityRequirements: [{ ar: 'يتطلب توصيل كابل SATA Power المنفصل (15-pin) لتشغيل القرص.', en: 'Requires a separate 15-pin SATA Power cable from the PSU for the drive to spin up or initialize.' }],
    installationSteps: [{ ar: 'طابق شكل L في المقبس وادفع برفق حتى تسمع نقرة المشبك المعدني.', en: 'Align the L-key notch and push straight in until the metal latch clicks.' }],
    upgradeability: { ar: 'سهل الاستبدال في حال وجود أخطاء CRC في بيانات SMART.', en: 'Cheap and quick to replace whenever SMART CRC errors appear.' },
    failureSymptoms: [{ ar: 'عدم ظهور قرص SATA في UEFI/BIOS أو تجمّد النظام مع ارتفاع أخطاء SMART CRC.', en: 'Drive missing in UEFI/BIOS or intermittent freezes with rising SMART UltraDMA CRC errors.' }],
    troubleshootingSteps: [{ ar: 'جرّب منفذ SATA مختلفاً (تجنب المنافذ المشتركة مع M.2_2) واستبدل الكابل وتأكد من توصيل كابل 15-pin SATA Power.', en: 'Test another SATA port (avoiding M.2_2 shared ports), swap the 7-pin cable, and verify 15-pin SATA power.' }],
    maintenanceTips: [{ ar: 'اضغط دائماً على المشبك المعدني قبل الفك ولا تجذبه بالقوة.', en: 'Always depress the metal locking clip before unplugging.' }],
    misconceptions: [
      {
        myth: { ar: 'كابل SATA الرفيع ينقل الكهرباء والبيانات معاً مثل USB.', en: 'The thin SATA cable carries both power and data like USB.' },
        reality: { ar: 'ينقل البيانات فقط؛ يحتاج القرص حتماً إلى كابل طاقة SATA العريض (15-pin) من مزود الطاقة.', en: 'It carries data only; every SATA drive also needs the wider 15-pin SATA power cable from the PSU.' },
      },
    ],
    realWorldExamples: ['6Gb/s Locking Straight-to-90° SATA III Cable'],
    interviewQuestions: [
      {
        question: { ar: 'قمت بتركيب قرص M.2 NVMe ثانٍ وفجأة اختفى قرص SATA SSD الموصول في المنفذ 5. ما السبب الأكثر احتمالاً؟', en: 'After installing a second M.2 SSD, an existing drive plugged into SATA port 5 disappears. What is the most likely cause?' },
        answer: { ar: 'مشاركة خطوط الشريحة (Chipset Lane Sharing): العديد من اللوحات تعطل منفذي SATA 5/6 عند استخدام فتحة M.2_2؛ الحل نقل كابل SATA إلى المنفذ 1 أو 2.', en: 'Chipset lane sharing: many motherboards disable SATA ports 5/6 when M.2_2 is populated; moving the SATA cable to port 1 or 2 fixes it.' },
      },
    ],
    references: [
      { title: 'Serial ATA Revision 3.5 Specification', source: 'SATA-IO', note: { ar: 'مواصفة كابلات وناقل SATA III.', en: 'Official SATA-IO electrical & mechanical cable specification.' } },
    ],
    relatedComponentIds: ['sata_ssd', 'hdd', 'chipset', 'motherboard'],
  },
  {
    id: 'front_panel',
    meshId: 'front_panel',
    nameEn: 'Front Panel, USB & Rear I/O Connectors',
    nameAr: 'موصلات اللوحة الأمامية ومنافذ الإدخال والإخراج',
    abbreviation: 'F_PANEL / I/O',
    category: 'connectors',
    deviceScope: 'both',
    difficulty: 'beginner',
    physicalLocation: {
      ar: 'موصلات اللوحة الأمامية (F_PANEL و USB و HD_AUDIO) على الحافة السفلية للوحة الأم؛ ومنافذ Rear I/O (USB-A/C, Ethernet, HDMI, DP, Audio) في الخلف.',
      en: 'Internal headers (F_PANEL, USB, HD_AUDIO) along the bottom motherboard edge; Rear I/O ports (USB-A/C, Ethernet, HDMI, DP, Audio) on the rear panel.',
    },
    whatItIs: {
      ar: 'واجهات الربط بين المستخدم والأجهزة الطرفية واللوحة الأم.',
      en: 'Internal and external interfaces connecting chassis controls, displays, networking, audio, and USB peripherals.',
    },
    whatItDoes: {
      ar: 'تربط زر التشغيل وإعادة التشغيل ومنافذ USB والصوت والشبكة السلكية (RJ-45 Ethernet) ومخارج العرض.',
      en: 'Links chassis power/reset switches, front/rear USB, 3.5mm audio, RJ-45 Ethernet, and video outputs.',
    },
    howItWorks: {
      ar: 'أزرار PWR_SW و RESET_SW هي مفاتيح لحظية غير مستقطبة (لا تهم القطبية)، بينما مصابيح PWR_LED و HDD_LED لها قطب موجب (+) وسالب (-).',
      en: 'PWR_SW and RESET_SW are momentary non-polarized switches; PWR_LED and HDD_LED are polarity-sensitive (+ and -).',
    },
    whyImportant: {
      ar: 'الخطأ في توصيل F_PANEL هو أكثر خطأ يواجه المبتدئين عند محاولة تشغيل حاسوب جديد لأول مرة.',
      en: 'Miswiring F_PANEL headers is the single most common reason a freshly assembled PC appears dead when pressing Power.',
    },
    depthContent: {
      beginner: {
        ar: 'تأكد من تطابق الدبابيس مع دليل اللوحة الأم. منفذ USB 3.2 (19-pin) حساس جداً لأن دبابيسه رفيعة وسهلة الانحناء.',
        en: 'Always match F_PANEL pins to the motherboard manual. Handle the 19-pin USB 3.2 header gently—its pins bend easily.',
      },
      intermediate: {
        ar: 'منافذ USB-C الحديثة قد تدعم USB 3.2/USB4 و Power Delivery (شحن المحمول) و DisplayPort Alt Mode (عرض فيديو) حسب مواصفات الجهاز.',
        en: 'Modern USB-C ports may support USB 3.2/USB4, USB Power Delivery (charging), and DisplayPort Alt Mode—features depend on the specific device.',
      },
      advanced: {
        ar: 'DisplayPort 1.4/2.1 يدعم Daisy-Chaining (MST) وترددات عالية جداً، بينما HDMI 2.1 شائع في التلفاز والشاشات بدعم eARC و VRR.',
        en: 'DisplayPort 1.4/2.1 supports MST daisy-chaining and high refresh rates, while HDMI 2.1 adds eARC/VRR and universal TV compatibility.',
      },
    },
    specs: [
      { label: { ar: 'منافذ العرض', en: 'Video Ports' }, value: 'HDMI 2.0/2.1, DisplayPort 1.4/2.1, USB-C DP Alt Mode' },
      { label: { ar: 'الشبكة والطرفيات', en: 'Network & USB' }, value: 'RJ-45 1G/2.5GbE, USB-A, USB-C (5–40 Gbps), 3.5mm Audio' },
    ],
    typesAndGenerations: [
      { ar: 'USB-A (مستطيل أحادي الاتجاه) مقابل USB-C (قابل للعكس ويدعم الشحن السريع والفيديو حسب الطراز).', en: 'USB-A (one-way rectangular) vs. USB-C (reversible, optional PD charging & video).' },
      { ar: 'HDMI مقابل DisplayPort: كلاهما رقمي ينقل الصوت والصورة.', en: 'HDMI vs. DisplayPort: Both digital audio+video standards with distinct locking/features.' },
    ],
    relevantConnectors: ['F_PANEL', 'USB 2.0 9-pin', 'USB 3.2 19-pin', 'USB-C Key-A', 'HD_AUDIO', 'RJ-45', 'HDMI', 'DisplayPort'],
    compatibilityRequirements: [{ ar: 'تأكد من وجود منفذ USB-C الداخلي (Key-A) في اللوحة الأم إذا كان الصندوق يملك منفذ USB-C أمامي.', en: 'Verify the motherboard has an internal USB-C Key-A header if the case has a front USB-C port.' }],
    installationSteps: [{ ar: 'طابق المسميات على أسلاك الصندوق مع مخطط اللوحة الأم وادفع موصل USB 3.2 باستقامة تامة.', en: 'Match chassis plug labels to motherboard header pinout and align keyed USB headers straight.' }],
    upgradeability: { ar: 'يمكن إضافة منافذ إضافية عبر بطاقات PCIe USB أو الشبكة.', en: 'Additional ports can be added via PCIe USB or NIC expansion cards.' },
    failureSymptoms: [{ ar: 'زر التشغيل لا يستجيب أو منفذ USB الأمامي لا يعمل.', en: 'Power button unresponsive or front USB/audio ports dead.' }],
    troubleshootingSteps: [{ ar: 'راجع دبابيس F_PANEL وتأكد من عدم انحناء دبوس داخل موصل USB 3.2.', en: 'Recheck F_PANEL pin alignment and inspect 19-pin USB 3.2 header for bent pins.' }],
    maintenanceTips: [{ ar: 'أبقِ المنافذ الخلفية خالية من الأتربة وتجنب شد الكابلات.', en: 'Keep rear I/O ports dust-free and relieve cable tension.' }],
    misconceptions: [
      {
        myth: { ar: 'كل منفذ USB-C يدعم شحن المحمول وتوصيل شاشة خارجية.', en: 'Every USB-C port supports laptop charging and external monitors.' },
        reality: { ar: 'USB-C هو شكل الموصل فقط؛ دعم الشحن (PD) والفيديو (DP Alt Mode) أو Thunderbolt يعتمد على طراز الجهاز.', en: 'USB-C is only the physical connector; PD charging, DisplayPort Alt Mode, and Thunderbolt depend on the exact model.' },
      },
    ],
    realWorldExamples: ['Intel 2.5GbE RJ-45', 'USB4 / Thunderbolt 4 Type-C', 'DisplayPort 1.4a'],
    interviewQuestions: [
      {
        question: { ar: 'أيهما يهتم بالقطبية (+/-) في موصلات F_PANEL: أزرار التشغيل أم مصابيح LED؟', en: 'Which F_PANEL headers are polarity-sensitive: switches or LEDs?' },
        answer: { ar: 'مصابيح LED (Power LED و HDD LED) فقط هي الحساسة للقطبية، بينما أزرار التشغيل وإعادة التشغيل (Switches) تعمل في أي اتجاه.', en: 'Only LEDs (PWR_LED, HDD_LED) are polarity-sensitive; momentary switches (PWR_SW, RESET_SW) work in either orientation.' },
      },
    ],
    references: [
      { title: 'USB-IF Type-C & Front Panel I/O Guides', source: 'USB-IF / Intel', note: { ar: 'مواصفات منافذ USB واللوحة الأمامية.', en: 'Official USB-C and front-panel specifications.' } },
    ],
    relatedComponentIds: ['motherboard', 'pc_case', 'gpu'],
  },
];

export const GLOSSARY_ENTRIES: GlossaryEntry[] = [
  {
    term: 'POST (Power-On Self-Test)',
    ar: 'الفحص الذاتي عند التشغيل',
    category: 'Diagnostics',
    definition: {
      ar: 'سلسلة اختبارات تلقائية يجريها BIOS/UEFI فور تشغيل الجهاز للتأكد من سلامة المعالج والذاكرة والرسوميات قبل تحميل نظام التشغيل.',
      en: 'Automated hardware diagnostic routine executed by BIOS/UEFI at power-on to verify CPU, RAM, and video before OS boot.',
    },
  },
  {
    term: 'ESD (Electrostatic Discharge)',
    ar: 'التفريغ الكهروستاتيكي',
    category: 'Safety',
    definition: {
      ar: 'انتقال مفاجئ للشحنة الساكنة بين جسمين قد يتلف الدوائر الإلكترونية الدقيقة بصمت حتى لو لم يشعر بها الإنسان.',
      en: 'Sudden flow of static electricity between objects that can silently damage sensitive microelectronics even below human perception.',
    },
  },
  {
    term: 'TDP (Thermal Design Power)',
    ar: 'معدل الطاقة الحرارية التصميمي',
    category: 'Cooling',
    definition: {
      ar: 'مؤشر يقيس كمية الحرارة بالواط التي يُتوقع من نظام التبريد تبديدها تحت الحمل القياسي (وليس بالضرورة أقصى استهلاك لحظي).',
      en: 'Thermal metric in watts indicating the heat a cooling system must dissipate under standard sustained load (not always identical to peak power draw).',
    },
  },
  {
    term: 'Dual Channel',
    ar: 'وضع القناة المزدوجة',
    category: 'Memory',
    definition: {
      ar: 'توزيع الذاكرة على قناتين مستقلتين بتركيب شريحتين متطابقتين في الفتحات الموصى بها لمضاعفة عرض النطاق النظري.',
      en: 'Memory architecture utilizing two independent channels via paired modules in designated slots to double theoretical bandwidth.',
    },
  },
  {
    term: 'NVMe (Non-Volatile Memory Express)',
    ar: 'بروتوكول الذاكرة السريعة عبر PCIe',
    category: 'Storage',
    definition: {
      ar: 'بروتوكول تخزين حديث صُمم خصيصاً لأقراص Flash المتصلة بـ PCIe لتقليل زمن الاستجابة ودعم آلاف الطوابير المتوازية.',
      en: 'Modern storage protocol engineered specifically for PCIe-attached flash SSDs with ultra-low latency and deep parallel command queues.',
    },
  },
  {
    term: 'SMART (Self-Monitoring, Analysis, and Reporting Technology)',
    ar: 'تقنية المراقبة الذاتية للأقراص',
    category: 'Storage',
    definition: {
      ar: 'نظام مراقبة مدمج في أقراص HDD و SSD يرصد مؤشرات التآكل والأخطاء والحرارة للتنبؤ بالأعطال قبل فقدان البيانات.',
      en: 'Built-in drive monitoring system tracking wear, bad sectors, media errors, and temperature to warn of impending drive failure.',
    },
  },
  {
    term: 'VRM (Voltage Regulator Module)',
    ar: 'دائرة تنظيم الجهد',
    category: 'Power',
    definition: {
      ar: 'دائرة إلكترونية على اللوحة الأم وبطاقة الشاشة تخفض الجهد من 12V إلى ~1.1V بدقة عالية وتيار مرتفع.',
      en: 'Multi-phase buck converter circuit on motherboards and GPUs stepping +12V down to precise high-current ~1.1V operating voltage.',
    },
  },
  {
    term: 'UEFI (Unified Extensible Firmware Interface)',
    ar: 'واجهة البرنامج الثابت الموسعة الحديثة',
    category: 'Firmware',
    definition: {
      ar: 'خليفة BIOS التقليدي، تدعم أقراص GPT التي تتجاوز 2TB، وميزة Secure Boot، وإقلاعاً أسرع وواجهة رسومية.',
      en: 'Modern replacement for Legacy BIOS supporting >2TB GPT partitions, Secure Boot, faster startup, and graphical setup.',
    },
  },
  {
    term: 'PCIe Lanes',
    ar: 'خطوط ناقل PCIe',
    category: 'Architecture',
    definition: {
      ar: 'مسارات تسلسلية ثنائية الاتجاه عالية السرعة تربط المعالج والشريحة ببطاقة الشاشة (x16) وأقراص NVMe (x4) وبطاقات التوسعة (x1).',
      en: 'High-speed serial point-to-point lanes linking CPU and chipset to GPUs (x16), NVMe SSDs (x4), and expansion cards (x1).',
    },
  },
  {
    term: 'Thermal Throttling',
    ar: 'الاختناق الحراري',
    category: 'Cooling',
    definition: {
      ar: 'آلية حماية تلقائية يخفض فيها المعالج أو بطاقة الشاشة ترددهما لتقليل الحرارة ومنع التلف عند ضعف التبريد.',
      en: 'Automatic safety mechanism reducing CPU/GPU clock speeds and voltage to prevent thermal damage when cooling is insufficient.',
    },
  },
  {
    term: 'BGA vs LGA vs PGA',
    ar: 'تغليف المعالج الملحوم والمقبسي',
    category: 'Core',
    definition: {
      ar: 'LGA: دبابيس في مقبس اللوحة، PGA: دبابيس على المعالج، BGA: لحام كروي دائم على اللوحة كما في معظم الحواسيب المحمولة.',
      en: 'LGA has pins in the motherboard socket; PGA has pins on the CPU; BGA is permanently soldered (most laptops).',
    },
  },
  {
    term: '12V-2x6 (ATX 3.1)',
    ar: 'موصل طاقة البطاقات الحديث 16-pin',
    category: 'Power',
    definition: {
      ar: 'الإصدار المحسن من موصل 12VHPWR يوفر حتى 600W لبطاقات الشاشة بأرجل استشعار أقصر لضمان عدم التغذية إلا عند الإدخال الكامل.',
      en: 'Revised 16-pin GPU power connector delivering up to 600W with shorter sense pins to ensure safe full mating.',
    },
  },
];

export function getComponentById(id: string): HardwareComponentDoc | undefined {
  return HARDWARE_COMPONENTS.find((c) => c.id === id || c.meshId === id);
}
