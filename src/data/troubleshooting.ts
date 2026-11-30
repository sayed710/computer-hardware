import { TroubleshootingScenario } from '../types/hardware';

export const TROUBLESHOOTING_SCENARIOS: TroubleshootingScenario[] = [
  {
    id: 'ts-no-power',
    device: 'desktop',
    difficulty: 'beginner',
    title: { ar: 'الحاسوب المكتبي لا يعمل نهائياً (No Power)', en: 'Desktop PC Does Not Power On' },
    ticket: {
      ar: 'التذكرة #1041: نقل الموظف حاسوبه المكتبي لمكتب جديد، وعند الضغط على زر التشغيل لا تدور أي مروحة ولا يضيء أي مؤشر.',
      en: 'Ticket #1041: Employee moved their desktop to a new desk. Pressing the power button produces zero fans, lights, or beeps.',
    },
    symptoms: [
      { ar: 'عدم استجابة زر التشغيل الأمامي نهائياً.', en: 'Front power switch gives zero response.' },
      { ar: 'لا يوجد ضوء Standby LED على اللوحة الأم.', en: 'No motherboard standby LED illuminated.' },
    ],
    possibleCauses: [
      { ar: 'مفتاح مزود الطاقة الخلفي (I/O) على وضع الإيقاف أو سلك C13 غير مثبت.', en: 'Rear PSU rocker switch set to OFF (O) or loose C13 AC power cord.' },
      { ar: 'مقبس حائط أو مشترك كهربائي معطل.', en: 'Dead wall outlet or tripped surge protector.' },
      { ar: 'فصل سلك F_PANEL أو تلف مزود الطاقة.', en: 'Disconnected F_PANEL PWR_SW lead or failed PSU.' },
    ],
    relevantTools: ['visual_inspect', 'post_leds'],
    diagnostics: {
      visual_inspect: {
        ar: '[محاكاة] فحص بصري للخلف: سلك الكهرباء موصول جزئياً ومفتاح مزود الطاقة الخلفي على وضع (O) مغلق، بينما شاشة المكتب تعمل من نفس المشترك.',
        en: '[Simulated] Rear visual inspection: AC C13 plug is partially loose and rear PSU rocker switch is in OFF (O) position; monitor on same strip has power.',
      },
      post_leds: {
        ar: '[محاكاة] جميع مصابيح Debug LED مطفأة تماماً (لا يوجد تيار +5VSB).',
        en: '[Simulated] All motherboard Debug LEDs completely dark (no +5VSB rail present).',
      },
      bios: {
        ar: '[محاكاة] غير متاح: النظام لا يتلقى أي طاقة كهربائية فلا يمكن الدخول إلى شاشة BIOS/UEFI.',
        en: '[Simulated] Unavailable: System has zero power and cannot enter BIOS/UEFI.',
      },
      memtest: {
        ar: '[محاكاة] غير متاح: لا يمكن تشغيل اختبار الذاكرة على حاسوب لا يعمل أصلاً.',
        en: '[Simulated] Unavailable: Memory diagnostics cannot run when the PC does not power on.',
      },
    },
    actions: [
      {
        id: 'act-replace-mb',
        label: { ar: 'استبدال اللوحة الأم فوراً', en: 'Immediately replace the motherboard' },
        isCorrect: false,
        isSafe: true,
        feedback: { ar: 'تبديل القطع العشوائي قبل فحص أبسط أسباب الطاقة (Layer 1) خطأ منهجي ومكلف.', en: 'Swapping expensive parts before checking basic power connections violates systematic troubleshooting.' },
      },
      {
        id: 'act-open-psu',
        label: { ar: 'فتح غطاء مزود الطاقة لفحص الفيوز الداخلي', en: 'Open the PSU metal enclosure to inspect internal fuses' },
        isCorrect: false,
        isSafe: false,
        feedback: { ar: 'إجراء خطير جداً! مكثفات مزود الطاقة تحمل شحنة قاتلة ولا يُفتح أبداً.', en: 'UNSAFE! PSU capacitors hold lethal voltage—never open a power supply.' },
      },
      {
        id: 'act-check-ac-switch',
        label: { ar: 'تثبيت سلك الطاقة C13 بإحكام وتحويل مفتاح PSU الخلفي إلى وضع التشغيل (I)', en: 'Firmly seat the C13 AC cord and flip the rear PSU switch to ON (I)' },
        isCorrect: true,
        isSafe: true,
        feedback: { ar: 'صحيح! فحص أبسط الاحتمالات (سلك الطاقة والمفتاح الخلفي) حل المشكلة خلال ثوانٍ دون تكلفة.', en: 'Correct! Verifying basic physical power delivery resolved the issue immediately with zero parts swapped.' },
      },
    ],
    verificationOptions: [
      {
        id: 'ver-power-post-boot',
        label: {
          ar: 'التحقق من إضاءة Standby LED والضغط على زر التشغيل وتأكيد اجتياز POST وإقلاع النظام بثبات',
          en: 'Confirm motherboard standby LED lights up, press power button, and verify clean POST & OS boot',
        },
        isCorrect: true,
        feedback: {
          ar: 'تحقق صحيح! إضاءة +5VSB واجتياز POST يثبتان عودة التغذية الكهربائية بشكل كامل.',
          en: 'Valid verification! Standby +5VSB LED and a clean POST confirm full power restoration.',
        },
      },
      {
        id: 'ver-power-defrag',
        label: {
          ar: 'تشغيل إلغاء تجزئة القرص C: فور توصيل السلك',
          en: 'Run disk defragmentation on drive C: without checking POST',
        },
        isCorrect: false,
        feedback: {
          ar: 'إلغاء تجزئة القرص لا يختبر استقرار الطاقة أو اجتياز POST ولا يُنصح به لأقراص SSD.',
          en: 'Disk defragmentation does not verify power delivery or POST recovery and is unnecessary on SSDs.',
        },
      },
      {
        id: 'ver-power-wallpaper',
        label: {
          ar: 'الاكتفاء بسماع صوت توصيل سلك الكهرباء وإغلاق التذكرة دون تشغيل الحاسوب',
          en: 'Close the ticket immediately after flipping the PSU switch without powering on the PC',
        },
        isCorrect: false,
        feedback: {
          ar: 'إغلاق التذكرة قبل تشغيل الجهاز فعلياً قد يترك عطلاً ثانوياً مخفياً (مثل كابل F_PANEL المفصول).',
          en: 'Closing without powering on misses secondary faults such as a loose F_PANEL lead or bad PSU.',
        },
      },
    ],
    rootCause: { ar: 'أثناء نقل الصندوق تحرك مفتاح مزود الطاقة الخلفي لوضع الإيقاف وارتخى سلك الطاقة.', en: 'During desk relocation, the rear PSU rocker switch was bumped OFF and the AC cord loosened.' },
    verificationResult: { ar: '[محاكاة] أضاء مؤشر اللوحة الأم، أقلع النظام بنجاح واجتاز POST.', en: '[Simulated] Motherboard standby LED lit, fans spun up, and system passed POST into OS.' },
    relatedComponentId: 'psu',
  },
  {
    id: 'ts-no-display-gpu',
    device: 'desktop',
    difficulty: 'beginner',
    title: { ar: 'الحاسوب يعمل والمراوح تدور لكن الشاشة سوداء', en: 'PC Powers On, Fans Spin, No Display Output' },
    ticket: {
      ar: 'التذكرة #1042: بعد إضافة شريحة ذاكرة جديدة وتنظيف الجهاز، تعمل المراوح والإضاءة لكن الشاشة تعرض "No Signal".',
      en: 'Ticket #1042: After upgrading RAM and cleaning dust, fans spin up normally but the monitor says "No Signal".',
    },
    symptoms: [
      { ar: 'دوران مراوح الصندوق والمعالج بشكل طبيعي.', en: 'Case and CPU fans spin normally.' },
      { ar: 'مؤشر DRAM Debug LED البرتقالي ثابت على اللوحة الأم.', en: 'Solid amber DRAM Debug LED stays lit on motherboard.' },
    ],
    possibleCauses: [
      { ar: 'شريحة RAM غير مثبتة بالكامل أو في فتحة خاطئة.', en: 'Unseated RAM module or mismatched channel.' },
      { ar: 'كابل الشاشة موصول باللوحة الأم بدلاً من بطاقة الشاشة.', en: 'Display cable plugged into motherboard instead of GPU.' },
      { ar: 'شريحة ذاكرة تالفة أو إعداد XMP غير مستقر.', en: 'Faulty DIMM stick or unstable XMP profile.' },
    ],
    relevantTools: ['post_leds', 'visual_inspect'],
    diagnostics: {
      post_leds: {
        ar: '[محاكاة] CPU LED: أطفئ (سليم) | DRAM LED: مضاء بالبرتقالي الثابت | VGA: مطفأ | BOOT: مطفأ.',
        en: '[Simulated] CPU LED: Off (OK) | DRAM LED: Solid Amber (HALT) | VGA: Off | BOOT: Off.',
      },
      visual_inspect: {
        ar: '[محاكاة] فحص فتحات DIMM: القفل العلوي للشريحة في الفتحة B2 مفتوح قليلاً والأسنان الذهبية ظاهرة بقدر 2مم.',
        en: '[Simulated] Visual DIMM check: Top latch on slot B2 is slightly ajar with ~2mm of gold contacts exposed.',
      },
      smart: {
        ar: '[محاكاة] غير متاح: النظام توقف عند مرحلة POST قبل تهيئة التخزين أو إقلاع النظام.',
        en: '[Simulated] Unavailable: System halted during POST before storage enumeration or OS boot.',
      },
      windows_diag: {
        ar: '[محاكاة] غير متاح: لا يمكن فتح أدوات Windows لأن الجهاز لم يجتز POST ولم يقلع.',
        en: '[Simulated] Unavailable: Windows tools cannot run because the PC never passed POST.',
      },
    },
    actions: [
      {
        id: 'act-replace-gpu',
        label: { ar: 'طلب بطاقة رسوميات بديلة', en: 'Order a replacement GPU' },
        isCorrect: false,
        isSafe: true,
        feedback: { ar: 'مؤشر POST توقف عند DRAM قبل الوصول لمرحلة VGA، لذا البطاقة ليست المشتبه الأول.', en: 'POST halted at DRAM before reaching VGA—the GPU is not the culprit.' },
      },
      {
        id: 'act-reseat-ram',
        label: { ar: 'إطفاء الجهاز، فصل الكهرباء، وإعادة تثبيت شرائح RAM بقوة متساوية حتى إغلاق الأقفال', en: 'Power off, unplug AC, and firmly reseat RAM modules until both latches snap shut' },
        isCorrect: true,
        isSafe: true,
        feedback: { ar: 'ممتاز! إطفاء الجهاز أولاً ثم إعادة تثبيت شريحة الذاكرة يحل عطل DRAM LED بأمان.', en: 'Spot on! Powering down and firmly reseating the unseated DIMM resolves the DRAM POST halt.' },
      },
      {
        id: 'act-reseat-live',
        label: { ar: 'الضغط على شريحة RAM أثناء تشغيل الحاسوب', en: 'Push the RAM stick down while the PC is powered on' },
        isCorrect: false,
        isSafe: false,
        feedback: { ar: 'خطير! ذاكرة RAM غير قابلة للتبديل الساخن (Not Hot-Swappable) ولمسها والكهرباء متصلة يتلف اللوحة والشريحة.', en: 'UNSAFE! RAM is NOT hot-swappable—seating it live can short-circuit the DIMM and motherboard.' },
      },
    ],
    verificationOptions: [
      {
        id: 'ver-ram-post-capacity',
        label: {
          ar: 'تأكيد انطفاء DRAM Debug LED، ظهور شاشة UEFI، واكتشاف كامل سعة 32GB Dual Channel في BIOS والنظام',
          en: 'Verify DRAM Debug LED clears, display outputs UEFI, and full 32GB Dual Channel capacity is detected',
        },
        isCorrect: true,
        feedback: {
          ar: 'تحقق دقيق! التأكد من سعة الذاكرة كاملة يمنع بقاء إحدى الشريحتين غير مقروءة بعد الإقلاع.',
          en: 'Thorough verification! Checking total detected capacity ensures both DIMMs trained in dual channel.',
        },
      },
      {
        id: 'ver-ram-swap-cable',
        label: {
          ar: 'تبديل كابل DisplayPort بكابل HDMI فقط دون التحقق من سعة الذاكرة المكتشفة',
          en: 'Swap DisplayPort for HDMI without verifying POST LEDs or total detected RAM',
        },
        isCorrect: false,
        feedback: {
          ar: 'تغيير كابل الشاشة لا يتحقق من تثبيت شريحتي RAM أو زوال خطأ DRAM في POST.',
          en: 'Swapping display cables does not verify that both RAM sticks trained cleanly.',
        },
      },
      {
        id: 'ver-ram-fan-spin',
        label: {
          ar: 'التأكد فقط من دوران مراوح الصندوق وإغلاق التذكرة',
          en: 'Confirm case fans spin and close the ticket without checking display output',
        },
        isCorrect: false,
        feedback: {
          ar: 'المراوح كانت تدور بالفعل قبل الإصلاح! يجب التحقق من إخراج الصورة وقراءة الذاكرة.',
          en: 'Case fans were already spinning before the repair—you must verify display output and memory training.',
        },
      },
    ],
    rootCause: { ar: 'عدم تثبيت شريحة RAM الجديدة بالكامل في الفتحة B2 منع إتمام تهيئة الذاكرة أثناء POST.', en: 'Incomplete seating of the newly installed DIMM in slot B2 halted POST during memory training.' },
    verificationResult: { ar: '[محاكاة] انطفأ مؤشر DRAM LED، ظهر شعار UEFI، وتم اكتشاف كامل سعة 32GB Dual Channel.', en: '[Simulated] DRAM LED cleared, UEFI logo appeared, and full 32GB Dual Channel detected.' },
    relatedComponentId: 'ram',
  },
  {
    id: 'ts-cpu-overheat',
    device: 'desktop',
    difficulty: 'intermediate',
    title: { ar: 'ارتفاع شديد في حرارة المعالج وإغلاق مفاجئ', en: 'CPU Overheats & Randomly Shuts Down' },
    ticket: {
      ar: 'التذكرة #1048: محطة عمل جديدة ترتفع فيها حرارة المعالج إلى 99°C وتطفئ نفسها خلال 5 دقائق من العمل.',
      en: 'Ticket #1048: Newly assembled workstation hits 99°C CPU temp and shuts down within 5 minutes of light work.',
    },
    symptoms: [
      { ar: 'بطء شديد ثم إغلاق حراري فجائي.', en: 'Severe lag followed by abrupt thermal shutdown.' },
      { ar: 'مراوح الصندوق تدور بأقصى سرعة (صوت مرتفع).', en: 'Fans ramp to 100% loud RPM immediately.' },
    ],
    possibleCauses: [
      { ar: 'نسيان إزالة الملصق البلاستيكي عن قاعدة المبرد أو ضعف تثبيت المبرد.', en: 'Protective plastic film left on cooler coldplate or loose mounting.' },
      { ar: 'عطل أو عدم توصيل مضخة المبرد المائي AIO أو مروحة CPU_FAN.', en: 'Unplugged/failed AIO pump or CPU_FAN cable.' },
      { ar: 'انسداد كامل بالغبار أو جفاف المعجون الحراري.', en: 'Clogged heatsink fins or dried thermal paste.' },
    ],
    relevantTools: ['hw_monitor', 'visual_inspect'],
    diagnostics: {
      hw_monitor: {
        ar: '[محاكاة] CPU Package Temp: 98°C (Idle!) | CPU Clock: 0.8 GHz (Throttled) | CPU_FAN: 2100 RPM | AIO_PUMP: 0 RPM (N/A).',
        en: '[Simulated] CPU Package Temp: 98°C (Idle!) | CPU Clock: 0.8 GHz (Throttled) | CPU_FAN: 2100 RPM | AIO_PUMP: 0 RPM (Disconnected).',
      },
      visual_inspect: {
        ar: '[محاكاة] فحص كابلات التبريد: كابل مضخة التبريد المائي (AIO Pump) متدلٍ غير موصول بمنفذ AIO_PUMP، وأنبوب واحد ساخن جداً بينما المشعاع بارد.',
        en: '[Simulated] Visual check: AIO pump lead is dangling unplugged from AIO_PUMP header; one tube is scorching hot while the radiator feels cold.',
      },
      smart: {
        ar: '[محاكاة] SMART Health: 100% سليم (34°C) — قرص التخزين طبيعي ولا يفسر وصول حرارة المعالج إلى 98°C.',
        en: '[Simulated] SMART Health: 100% Healthy (34°C) — storage is normal and unrelated to a 98°C idle CPU thermal spike.',
      },
      memtest: {
        ar: '[محاكاة] اجتاز اختبار الذاكرة (0 أخطاء) — لا علاقة للذاكرة بارتفاع حرارة المعالج.',
        en: '[Simulated] Memory test passed (0 errors) — RAM is unrelated to CPU thermal shutdown.',
      },
    },
    actions: [
      {
        id: 'act-connect-pump',
        label: { ar: 'إطفاء الجهاز وتوصيل كابل المضخة بمنفذ AIO_PUMP والتحقق من سرعة المضخة في BIOS', en: 'Power off, connect pump lead to AIO_PUMP header, and verify pump RPM in BIOS' },
        isCorrect: true,
        isSafe: true,
        feedback: { ar: 'تشخيص دقيق! قراءة 0 RPM للمضخة مع برودة المشعاع تثبت توقف تدوير السائل.', en: 'Accurate diagnosis! 0 RPM pump telemetry plus a cold radiator confirms no coolant circulation.' },
      },
      {
        id: 'act-reinstall-os',
        label: { ar: 'إعادة تثبيت نظام Windows', en: 'Reinstall Windows OS' },
        isCorrect: false,
        isSafe: true,
        feedback: { ar: 'درجة حرارة 98°C أثناء الخمول مع 0 RPM للمضخة مشكلة تبريد عتادية وليست برمجية.', en: '98°C idle with 0 RPM pump is a physical cooling fault, not an OS issue.' },
      },
      {
        id: 'act-disable-thermal',
        label: { ar: 'تعطيل الحماية الحرارية في BIOS', en: 'Disable CPU thermal shutdown protection in BIOS' },
        isCorrect: false,
        isSafe: false,
        feedback: { ar: 'غير آمن! تعطيل الحماية الحرارية يؤدي لتلف دائم في المعالج.', en: 'UNSAFE! Bypassing thermal protection risks permanent silicon damage.' },
      },
    ],
    verificationOptions: [
      {
        id: 'ver-aio-rpm-load',
        label: {
          ar: 'فحص قراءة AIO_PUMP (~2600 RPM) في BIOS ثم مراقبة ثبات حرارة المعالج (<75°C) تحت اختبار ضغط',
          en: 'Verify AIO_PUMP telemetry (~2600 RPM) in UEFI and confirm CPU temps hold <75°C under a load test',
        },
        isCorrect: true,
        feedback: {
          ar: 'تحقق احترافي! تأكيد دوران المضخة مع اختبار ضغط حراري يضمن عدم عودة الإغلاق المفاجئ.',
          en: 'Professional verification! Confirming pump RPM plus sustained thermal headroom proves the cooling loop works.',
        },
      },
      {
        id: 'ver-aio-boot-only',
        label: {
          ar: 'التأكد من ظهور سطح المكتب لمدة 10 ثوانٍ فقط دون مراقبة الحرارة أو سرعة المضخة',
          en: 'Verify Windows reaches the desktop for 10 seconds without checking pump RPM or load temps',
        },
        isCorrect: false,
        feedback: {
          ar: 'المعالج قد يظهر سطح المكتب قبل أن يرتفع حرارياً خلال دقائق؛ لا بد من فحص RPM واختبار حمل حراري.',
          en: 'The PC could already boot for a few minutes before overheating—you must check pump RPM and sustained thermals.',
        },
      },
      {
        id: 'ver-aio-smart',
        label: {
          ar: 'فحص حالة SMART للقرص الصلب',
          en: 'Run a storage SMART health check',
        },
        isCorrect: false,
        feedback: {
          ar: 'قراءة SMART للأقراص لا تتحقق من عمل مضخة التبريد المائي أو حرارة المعالج.',
          en: 'Storage SMART telemetry does not verify AIO pump flow or CPU cooling stability.',
        },
      },
    ],
    rootCause: { ar: 'عدم توصيل كابل مضخة التبريد المائي منع دوران سائل التبريد نحو المشعاع.', en: 'Disconnected AIO pump header prevented liquid coolant from circulating to the radiator.' },
    verificationResult: { ar: '[محاكاة] AIO_PUMP: 2650 RPM | استقرت حرارة المعالج عند 36°C بالخمول و 68°C تحت الضغط.', en: '[Simulated] AIO_PUMP: 2650 RPM | CPU temps stabilized at 36°C idle / 68°C under load.' },
    relatedComponentId: 'cpu_cooler',
  },
  {
    id: 'ts-ssd-missing',
    device: 'desktop',
    difficulty: 'beginner',
    title: { ar: 'قرص SSD الجديد لا يظهر في نظام التشغيل', en: 'Newly Installed SSD Not Detected in File Explorer' },
    ticket: {
      ar: 'التذكرة #1055: ركّب فني قرص M.2 NVMe ثانوياً سعة 1TB، لكن المستخدم يقول إنه لا يرى أي قرص جديد في This PC.',
      en: 'Ticket #1055: A technician installed a secondary 1TB M.2 NVMe SSD, but the user sees no new drive letter in File Explorer.',
    },
    symptoms: [
      { ar: 'عدم ظهور القرص في مستكشف ملفات Windows.', en: 'Drive missing from Windows File Explorer.' },
      { ar: 'النظام يقلع بشكل طبيعي من القرص الأساسي.', en: 'OS boots normally from primary drive.' },
    ],
    possibleCauses: [
      { ar: 'القرص غير مهيأ (Uninitialized / Unallocated) في Disk Management.', en: 'Brand-new drive is uninitialized/unallocated in Disk Management.' },
      { ar: 'القرص غير مثبت بإحكام في فتحة M.2 أو بروتوكول M.2 SATA في فتحة NVMe فقط.', en: 'Unseated M.2 drive or M.2 SATA drive in an NVMe-only slot.' },
    ],
    relevantTools: ['bios', 'windows_diag'],
    diagnostics: {
      bios: {
        ar: '[محاكاة] UEFI Storage List: M.2_1: Primary 500GB NVMe | M.2_2: 1000GB NVMe SSD (Detected — Healthy).',
        en: '[Simulated] UEFI Storage List: M.2_1: Primary 500GB NVMe | M.2_2: 1000GB NVMe SSD (Detected — Healthy).',
      },
      windows_diag: {
        ar: '[محاكاة] Disk Management: Disk 1 — 931.5 GB — Unknown, Not Initialized, Unallocated.',
        en: '[Simulated] Disk Management: Disk 1 — 931.5 GB — Unknown, Not Initialized, Unallocated.',
      },
      memtest: {
        ar: '[محاكاة] MemTest: الذاكرة سليمة 100% — اختبار الذاكرة لا يفحص تهيئة الأقراص.',
        en: '[Simulated] MemTest: RAM passed 100% — memory testing does not diagnose missing storage partitions.',
      },
      hw_monitor: {
        ar: '[محاكاة] حرارة المعالج 38°C وجهود التغذية مستقرة — لا توجد مؤشرات مرتبطة بقرص غير مهيأ.',
        en: '[Simulated] CPU 38°C and voltages nominal — unrelated to an uninitialized drive.',
      },
    },
    actions: [
      {
        id: 'act-init-gpt',
        label: { ar: 'تهيئة Disk 1 بنظام GPT وإنشاء قسم جديد (New Simple Volume - NTFS) عبر Disk Management', en: 'Initialize Disk 1 as GPT and create/format a New Simple Volume (NTFS) in Disk Management' },
        isCorrect: true,
        isSafe: true,
        feedback: { ar: 'صحيح تماماً! ظهور القرص في BIOS و Disk Management يثبت سلامة العتاد وأن القرص يحتاج تهيئة فقط.', en: 'Correct! Detection in BIOS and Disk Management confirms healthy hardware—it just needs GPT initialization and formatting.' },
      },
      {
        id: 'act-rma-ssd',
        label: { ar: 'إرجاع القرص للضمان باعتباره تالفاً', en: 'RMA the SSD as dead-on-arrival' },
        isCorrect: false,
        isSafe: true,
        feedback: { ar: 'القرص مقروء في BIOS و Disk Management؛ إرجاعه غير ضروري لأنه جديد وغير مهيأ.', en: 'The drive is clearly detected in BIOS and Disk Management; brand-new drives always ship unformatted.' },
      },
    ],
    verificationOptions: [
      {
        id: 'ver-ssd-explorer-rw',
        label: {
          ar: 'التأكد من ظهور القرص D: بنظام NTFS في File Explorer وإجراء اختبار كتابة/قراءة ملف وإعادة التشغيل',
          en: 'Confirm Drive D: (NTFS) appears in File Explorer, write/read a test file, and verify persistence after reboot',
        },
        isCorrect: true,
        feedback: {
          ar: 'تحقق ممتاز! اختبار الكتابة والقراءة مع إعادة التشغيل يؤكد سلامة القسم وجدول GPT بالكامل.',
          en: 'Solid verification! Confirming read/write access and reboot persistence proves the new volume is ready.',
        },
      },
      {
        id: 'ver-ssd-bios-only',
        label: {
          ar: 'الاكتفاء برؤية القرص داخل BIOS دون فتح File Explorer في Windows',
          en: 'Confirm the drive still shows in UEFI BIOS without checking Windows File Explorer',
        },
        isCorrect: false,
        feedback: {
          ar: 'القرص كان ظاهراً في BIOS قبل الإصلاح أصلاً! التحقق الصحيح هو ظهوره كقرص مهيأ وقابل للكتابة في Windows.',
          en: 'The SSD was already visible in BIOS before initialization—you must verify the formatted drive letter in Windows.',
        },
      },
      {
        id: 'ver-ssd-memtest',
        label: {
          ar: 'تشغيل اختبار الذاكرة MemTest لمدة ساعة',
          en: 'Run MemTest86 for one hour',
        },
        isCorrect: false,
        feedback: {
          ar: 'اختبار RAM لا يتحقق من تهيئة قرص NVMe أو تخصيص حرف القرص.',
          en: 'Memory diagnostics do not verify storage partitioning or drive letter assignment.',
        },
      },
    ],
    rootCause: { ar: 'أقراص التخزين الجديدة تأتي بدون جدول تقسيم (GPT) أو نظام ملفات (NTFS) فلا تظهر في مستكشف الملفات حتى تتم تهيئتها.', en: 'New drives ship raw without a GPT partition table or NTFS filesystem until initialized.' },
    verificationResult: { ar: '[محاكاة] ظهر القرص الجديد D: بسعة 931GB جاهزاً للاستخدام.', en: '[Simulated] New Volume (D:) 931GB NTFS appeared cleanly in File Explorer.' },
    relatedComponentId: 'nvme_ssd',
  },
  {
    id: 'ts-laptop-black-screen',
    device: 'laptop',
    difficulty: 'intermediate',
    title: { ar: 'شاشة الحاسوب المحمول سوداء رغم عمل الجهاز', en: 'Laptop Screen Remains Black While System Runs' },
    ticket: {
      ar: 'التذكرة #1063: حاسوب محمول يضيء زر الطاقة وتدور المروحة وتعمل إضاءة لوحة المفاتيح، لكن الشاشة المدمجة سوداء تماماً.',
      en: 'Ticket #1063: Laptop power LED, fans, and keyboard backlight turn on, but the built-in display stays dark.',
    },
    symptoms: [
      { ar: 'شاشة المحمول سوداء تماماً دون شعار الإقلاع.', en: 'Internal panel shows no visible boot logo.' },
      { ar: 'مصباح Caps Lock يستجيب عند الضغط عليه (نظام التشغيل يعمل).', en: 'Caps Lock LED toggles normally (OS is alive).' },
    ],
    possibleCauses: [
      { ar: 'عطل الإضاءة الخلفية (Backlight) أو تلف/ارتخاء كابل eDP.', en: 'Failed display backlight or loose/damaged eDP ribbon cable.' },
      { ar: 'تلف لوحة العرض نفسها.', en: 'Failed LCD/OLED panel.' },
      { ar: 'توجيه العرض لشاشة خارجية فقط (Win+P) أو عطل GPU.', en: 'Display output set to external-only or GPU failure.' },
    ],
    relevantTools: ['visual_inspect', 'windows_diag'],
    diagnostics: {
      visual_inspect: {
        ar: '[محاكاة] اختبار المصباح اليدوي + الشاشة الخارجية: عند توصيل شاشة HDMI خارجية تظهر شاشة Windows طبيعياً! وعند تسليط مصباح على شاشة المحمول تظهر صورة سطح المكتب خافتة جداً بدون إضاءة.',
        en: '[Simulated] External monitor + flashlight test: External HDMI display outputs Windows perfectly! Shining a flashlight on the laptop screen reveals a very faint desktop image with no backlight.',
      },
      windows_diag: {
        ar: '[محاكاة] Device Manager: بطاقة الرسوميات تعمل بشكل سليم دون أخطاء (Code 0).',
        en: '[Simulated] Device Manager: Graphics adapter reports working properly (No error codes).',
      },
      smart: {
        ar: '[محاكاة] SMART Health: 99% سليم — قرص النظام أقلع بنجاح ولا علاقة له بظلام الشاشة.',
        en: '[Simulated] SMART Health: 99% Healthy — boot storage is unrelated to a missing display backlight.',
      },
      memtest: {
        ar: '[محاكاة] MemTest: الذاكرة سليمة — استجابة Caps Lock تثبت أن النظام أقلع بالفعل.',
        en: '[Simulated] MemTest: RAM healthy — responsive Caps Lock already proved POST and OS boot succeeded.',
      },
    },
    actions: [
      {
        id: 'act-replace-ram-lap',
        label: { ar: 'استبدال الذاكرة العشوائية SO-DIMM', en: 'Replace SO-DIMM memory' },
        isCorrect: false,
        isSafe: true,
        feedback: { ar: 'نجاح الإقلاع على الشاشة الخارجية ينفي وجود مشكلة ذاكرة.', en: 'Successful boot on external HDMI rules out a RAM failure.' },
      },
      {
        id: 'act-diagnose-backlight',
        label: { ar: 'تأكيد سلامة اللوحة والرسوميات، ثم فصل البطارية الداخلية وفحص كابل eDP وإصلاح/استبدال لوحة العرض أو دائرة الإضاءة الخلفية', en: 'Confirm GPU health, disconnect internal battery, and inspect eDP cable / replace display assembly or service backlight circuit' },
        isCorrect: true,
        isSafe: true,
        feedback: { ar: 'منهجية احترافية! اختبار الشاشة الخارجية والمصباح عزل العطل بدقة في الإضاءة الخلفية/كابل eDP، مع فصل البطارية قبل فحص eDP.', en: 'Textbook methodology! External monitor + flashlight isolated the fault to the backlight/eDP path, and disconnecting the battery prevents blowing the backlight fuse.' },
      },
      {
        id: 'act-reseat-edp-live',
        label: { ar: 'فصل وتوصيل كابل eDP أثناء تشغيل المحمول للتحقق من وميض الإضاءة', en: 'Unplug and reseat the eDP cable while the laptop is powered on to watch for flicker' },
        isCorrect: false,
        isSafe: false,
        feedback: { ar: 'خطأ جسيم! فصل كابل eDP والبطارية متصلة يحرق فيوز الإضاءة الخلفية على اللوحة الأم فوراً.', en: 'UNSAFE! Unplugging an eDP cable with battery attached frequently blows the motherboard backlight fuse.' },
      },
    ],
    verificationOptions: [
      {
        id: 'ver-edp-internal-brightness',
        label: {
          ar: 'إعادة توصيل البطارية وتشغيل الجهاز والتحقق من إضاءة الشاشة المدمجة وتدرج السطوع واختبار تحريك المفصلة',
          en: 'Reconnect battery, boot laptop, verify internal panel backlight + brightness control, and flex hinge gently',
        },
        isCorrect: true,
        feedback: {
          ar: 'تحقق مثالي! اختبار تدرج السطوع وحركة المفصلة يضمن ثبات كابل eDP وسلامة دائرة الإضاءة الخلفية.',
          en: 'Complete verification! Testing brightness levels and hinge movement confirms eDP cable integrity and backlight health.',
        },
      },
      {
        id: 'ver-edp-hdmi-only',
        label: {
          ar: 'فحص ظهور الصورة على شاشة HDMI الخارجية فقط',
          en: 'Check video output on an external HDMI monitor only',
        },
        isCorrect: false,
        feedback: {
          ar: 'شاشة HDMI الخارجية كانت تعمل قبل الإصلاح! يجب التحقق من الشاشة المدمجة وإضاءتها الخلفية.',
          en: 'External HDMI already worked before the repair—you must verify the built-in laptop panel and backlight.',
        },
      },
      {
        id: 'ver-edp-capslock',
        label: {
          ar: 'التأكد من استجابة مصباح Caps Lock فقط',
          en: 'Confirm the Caps Lock LED toggles on the keyboard',
        },
        isCorrect: false,
        feedback: {
          ar: 'مصباح Caps Lock يثبت فقط أن النظام يعمل، ولا يثبت عودة الإضاءة الخلفية للشاشة المدمجة.',
          en: 'Caps Lock only proves the OS is alive, not that the internal backlight circuit is working.',
        },
      },
    ],
    rootCause: { ar: 'انقطاع تغذية الإضاءة الخلفية للوحة العرض (تلف لوحة العرض/كابل eDP) بينما اللوحة الأم والمعالج الرسومي سليمان.', en: 'Internal display backlight/eDP failure while motherboard and GPU remain completely functional.' },
    verificationResult: { ar: '[محاكاة] بعد فصل البطارية وإعادة تثبيت/استبدال مجموعة العرض، عادت الإضاءة الخلفية والصورة بوضوح كامل.', en: '[Simulated] After battery disconnect and display/eDP servicing, internal backlight and display returned cleanly.' },
    relatedComponentId: 'laptop_display',
  },
  {
    id: 'ts-laptop-no-charge',
    device: 'laptop',
    difficulty: 'beginner',
    title: { ar: 'بطارية الحاسوب المحمول لا تشحن', en: 'Laptop Battery Does Not Charge' },
    ticket: {
      ar: 'التذكرة #1070: المستخدم يشكو أن المحمول لا يشحن عبر منفذ USB-C ويظهر "Plugged in, not charging" أو لا يستجيب للشاحن.',
      en: 'Ticket #1070: User reports their business laptop won’t charge via USB-C and battery drains steadily.',
    },
    symptoms: [
      { ar: 'انخفاض نسبة الشحن رغم توصيل كابل USB-C.', en: 'Battery percentage drops despite USB-C cable plugged in.' },
      { ar: 'استخدام شاحن هاتف صغير 20W بدلاً من شاحن المحمول الأصلي 65W.', en: 'User is using a 20W phone brick instead of the 65W PD laptop charger.' },
    ],
    possibleCauses: [
      { ar: 'استطاعة شاحن USB-C أقل من الحد الأدنى المطلوب لشحن المحمول (USB-PD Wattage).', en: 'Under-wattage USB-C charger below the laptop’s minimum PD charging profile.' },
      { ar: 'تلف منفذ USB-C أو توصيله بمنفذ بيانات فقط لا يدعم الشحن.', en: 'Plugged into a data-only USB-C port or damaged port.' },
      { ar: 'تلف البطارية الداخلية أو دائرة الشحن.', en: 'Degraded battery pack or charging IC fault.' },
    ],
    relevantTools: ['visual_inspect', 'windows_diag'],
    diagnostics: {
      visual_inspect: {
        ar: '[محاكاة] فحص ملصق الشاحن: الشاحن المستخدم 5V/3A — 20W مخصص للهاتف، بينما يتطلب المحمول 20V/3.25A — 65W USB-PD.',
        en: '[Simulated] Adapter label inspection: Plugged-in adapter is a 20W phone charger (max 9V/12V); laptop requires 20V/3.25A (65W USB-PD).',
      },
      windows_diag: {
        ar: '[محاكاة] powercfg /batteryreport: صحة البطارية 91% (سليمة) — تحذير نظام: "Slow / Unsupported USB Charger".',
        en: '[Simulated] powercfg /batteryreport: Full Charge Capacity 91% (Healthy) — OS Event: "Unsupported/Low-wattage USB-PD charger".',
      },
      post_leds: {
        ar: '[محاكاة] غير ذي صلة: المحمول يعمل ويقلع طبيعياً، ومصابيح POST المكتبية غير موجودة هنا.',
        en: '[Simulated] Irrelevant: Laptop boots normally into OS and desktop POST Debug LEDs do not apply.',
      },
      memtest: {
        ar: '[محاكاة] MemTest: 0 أخطاء — فحص الذاكرة لا يكشف قدرة شاحن USB-C PD.',
        en: '[Simulated] MemTest: 0 errors — RAM diagnostics do not test USB-C Power Delivery negotiation.',
      },
    },
    actions: [
      {
        id: 'act-use-65w-pd',
        label: { ar: 'استبدال شاحن الهاتف بشاحن USB-C PD معتمد بقدرة 65W+ وتوصيله بمنفذ الشحن المخصص', en: 'Use a certified 65W+ USB-C PD adapter in the designated charging port' },
        isCorrect: true,
        isSafe: true,
        feedback: { ar: 'صحيح! التحقق من مواصفات الشاحن وصحة البطارية وفر استبدال بطارية سليمة.', en: 'Correct! Verifying adapter wattage and battery report avoided replacing a healthy battery.' },
      },
      {
        id: 'act-replace-batt',
        label: { ar: 'فك واستبدال البطارية الداخلية فوراً', en: 'Replace the internal battery immediately' },
        isCorrect: false,
        isSafe: true,
        feedback: { ar: 'تقرير البطارية يظهر صحة 91%؛ المشكلة في شاحن 20W غير الكافي.', en: 'Battery report shows 91% health; the root cause is the underpowered 20W phone charger.' },
      },
    ],
    verificationOptions: [
      {
        id: 'ver-pd-charge-rise',
        label: {
          ar: 'التأكد من إضاءة مؤشر الشحن، اختفاء تحذير الشاحن الضعيف، وارتفاع نسبة البطارية فعلياً تحت التشغيل بشاحن 65W',
          en: 'Verify charge LED illuminates, low-wattage warning clears, and battery % climbs steadily on the 65W PD adapter',
        },
        isCorrect: true,
        feedback: {
          ar: 'تحقق صحيح! مراقبة ارتفاع نسبة الشحن الفعلي تثبت تفاوض USB-PD بجهد 20V بنجاح.',
          en: 'Accurate verification! Observing actual charge percentage rise confirms 20V USB-PD negotiation succeeded.',
        },
      },
      {
        id: 'ver-pd-icon-only',
        label: {
          ar: 'الاكتفاء برؤية كابل USB-C موصولاً فيزيائياً وإغلاق التذكرة فوراً',
          en: 'Confirm the USB-C plug fits mechanically and close the ticket immediately',
        },
        isCorrect: false,
        feedback: {
          ar: 'كابل الهاتف كان يركب فيزيائياً أيضاً! يجب التحقق من ارتفاع نسبة الشحن وغياب تحذير القدرة.',
          en: 'The 20W phone cable also fit mechanically—you must verify active charge rate and OS power status.',
        },
      },
      {
        id: 'ver-pd-memtest',
        label: {
          ar: 'تشغيل اختبار الذاكرة للتأكد من استقرار البطارية',
          en: 'Run Windows Memory Diagnostic to test battery charging',
        },
        isCorrect: false,
        feedback: {
          ar: 'اختبار الذاكرة لا يقيس تيار الشحن أو استقرار USB-C PD.',
          en: 'Memory diagnostics cannot verify USB-C Power Delivery charging.',
        },
      },
    ],
    rootCause: { ar: 'استخدام شاحن هاتف بقدرة 20W لا يدعم ملف جهد 20V المطلوب لشحن الحاسوب المحمول.', en: '20W phone charger cannot negotiate the 20V USB-PD power profile required by the laptop.' },
    verificationResult: { ar: '[محاكاة] أضاء مؤشر الشحن وارتفعت البطارية من 18% إلى 45% بثبات.', en: '[Simulated] Charge LED illuminated and battery climbed steadily with 65W USB-PD active.' },
    relatedComponentId: 'laptop_battery',
  },
  {
    id: 'ts-wifi-missing',
    device: 'laptop',
    difficulty: 'intermediate',
    title: { ar: 'اختفاء محول Wi-Fi وضعف شديد في الشبكة', en: 'Wi-Fi Adapter Missing / Extremely Weak Signal' },
    ticket: {
      ar: 'التذكرة #1077: بعد ترقية قرص SSD في حاسوب محمول، أصبحت الشبكة اللاسلكية تنقطع تماماً على بعد خطوتين من الراوتر.',
      en: 'Ticket #1077: After a user upgraded their laptop SSD, Wi-Fi drops completely unless sitting right next to the router.',
    },
    symptoms: [
      { ar: 'بطاقة Wi-Fi موجودة في Device Manager دون أخطاء تعريف.', en: 'Wi-Fi card appears normally in Device Manager with current driver.' },
      { ar: 'إشارة ضعيفة جداً (-88 dBm) رغم قرب الراوتر.', en: 'Extremely weak RSSI (-88 dBm) close to router.' },
    ],
    possibleCauses: [
      { ar: 'انفصال سلكي الهوائي (Main / Aux) عن بطاقة M.2 Wi-Fi أثناء الصيانة.', en: 'Coaxial antenna leads (Main/Aux) detached during SSD upgrade.' },
      { ar: 'تلف تعريف الشبكة أو وضع الطيران.', en: 'Corrupted driver or Airplane Mode.' },
    ],
    relevantTools: ['windows_diag', 'visual_inspect'],
    diagnostics: {
      windows_diag: {
        ar: '[محاكاة] Device Manager: Intel Wi-Fi 6E AX210 — Status: Working properly. Signal: 1 bar (-89 dBm).',
        en: '[Simulated] Device Manager: Intel Wi-Fi 6E AX210 — Working properly. Signal: 1 bar (-89 dBm).',
      },
      visual_inspect: {
        ar: '[محاكاة] فحص داخلي بعد فصل البطارية: سلكا الهوائي الأسود والأبيض منفصلان عن مقبسي MHF4 على بطاقة Wi-Fi.',
        en: '[Simulated] Internal inspection (battery disconnected): Both black/white MHF4 antenna leads are unclipped from the Wi-Fi card.',
      },
      smart: {
        ar: '[محاكاة] قرص SSD الجديد سليم 100% — قراءات SMART لا علاقة لها بقوة إشارة Wi-Fi.',
        en: '[Simulated] New NVMe SSD SMART: 100% Healthy — storage health is unrelated to wireless RSSI drop.',
      },
      memtest: {
        ar: '[محاكاة] الذاكرة سليمة — لا صلة بين RAM وفقدان إشارة الهوائي اللاسلكي.',
        en: '[Simulated] RAM check passed — unrelated to wireless antenna reception.',
      },
    },
    actions: [
      {
        id: 'act-snap-antennas',
        label: { ar: 'مع فصل البطارية، إعادة تثبيت سلكي الهوائي (Main/Aux) عمودياً برفق على بطاقة Wi-Fi', en: 'With battery disconnected, gently snap Main and Aux coax antenna leads onto the Wi-Fi card' },
        isCorrect: true,
        isSafe: true,
        feedback: { ar: 'دقيق جداً! وجود البطاقة بالتعريف مع إشارة ضعيفة جداً هو العلامة الكلاسيكية لانفصال أسلاك الهوائي.', en: 'Spot on! Working adapter + terrible signal range is the classic signature of detached antenna leads.' },
      },
      {
        id: 'act-reset-router',
        label: { ar: 'إعادة ضبط مصنع للراوتر في المكتب', en: 'Factory reset the office router' },
        isCorrect: false,
        isSafe: true,
        feedback: { ar: 'الأجهزة الأخرى تعمل طبيعياً على نفس الراوتر والمشكلة ظهرت فور فتح المحمول.', en: 'Other devices work fine and the issue began right after opening the laptop.' },
      },
    ],
    verificationOptions: [
      {
        id: 'ver-wifi-rssi-distance',
        label: {
          ar: 'إعادة توصيل البطارية وفحص تحسن إشارة RSSI إلى (-40..-55 dBm) على بُعد عدة أمتار مع اختبار اتصال مستقر',
          en: 'Reconnect battery, verify RSSI improves to -40..-55 dBm across the room, and confirm zero packet drops',
        },
        isCorrect: true,
        feedback: {
          ar: 'تحقق سليم! قياس الإشارة على مسافة من الراوتر يثبت توصيل هوائيي Main/Aux بنجاح.',
          en: 'Correct verification! Testing signal strength at distance proves both Main and Aux antennas are properly coupled.',
        },
      },
      {
        id: 'ver-wifi-devmgr-only',
        label: {
          ar: 'التأكد فقط من ظهور بطاقة Intel AX210 في Device Manager دون اختبار قوة الإشارة',
          en: 'Confirm Intel AX210 appears in Device Manager without testing signal strength or range',
        },
        isCorrect: false,
        feedback: {
          ar: 'البطاقة كانت تظهر في Device Manager حتى مع انفصال أسلاك الهوائي! يجب اختبار الإشارة على مسافة.',
          en: 'The card already showed cleanly in Device Manager while antennas were disconnected—test real RSSI range.',
        },
      },
      {
        id: 'ver-wifi-disk',
        label: {
          ar: 'فحص Disk Management للتحقق من القرص المرقّى',
          en: 'Inspect Disk Management to verify the upgraded SSD',
        },
        isCorrect: false,
        feedback: {
          ar: 'إدارة الأقراص لا تتحقق من عودة قوة إشارة الشبكة اللاسلكية.',
          en: 'Disk Management does not validate wireless RF reception.',
        },
      },
    ],
    rootCause: { ar: 'انفصال سلكي الهوائي الداخليين (MHF4) عن بطاقة Wi-Fi أثناء تركيب القرص.', en: 'Internal MHF4 coax antenna leads popped off the WLAN module during previous servicing.' },
    verificationResult: { ar: '[محاكاة] ارتفعت الإشارة إلى -42 dBm (ممتازة) واستقر الاتصال في كل أنحاء الغرفة.', en: '[Simulated] Signal jumped to -42 dBm (Full bars) with stable throughput across the room.' },
    relatedComponentId: 'wifi_card',
  },
  {
    id: 'ts-slow-hdd-smart',
    device: 'desktop',
    difficulty: 'intermediate',
    title: { ar: 'بطء شديد مفاجئ وتجمد متكرر مع صوت طقطقة', en: 'Severe Slowdown, Freezes & Clicking Drive' },
    ticket: {
      ar: 'التذكرة #1084: حاسوب محاسبة مكتبي يستغرق 10 دقائق للإقلاع ويتجمد عند فتح الملفات مع صوت طقطقة خفيف من الصندوق.',
      en: 'Ticket #1084: Accounting desktop takes 10 minutes to boot, freezes opening files, and emits faint clicking sounds.',
    },
    symptoms: [
      { ar: 'استخدام القرص 100% باستمرار في Task Manager.', en: '100% Disk Active Time constantly in Task Manager.' },
      { ar: 'صوت نقر ميكانيكي متكرر من قفص الأقراص.', en: 'Repetitive mechanical clicking from the drive cage.' },
    ],
    possibleCauses: [
      { ar: 'فشل ميكانيكي وشيك في القرص الصلب HDD وقطاعات تالفة (Bad Sectors).', en: 'Imminent HDD mechanical failure with bad/reallocated sectors.' },
      { ar: 'امتلاء مساحة التخزين أو برامج بدء تشغيل زائدة.', en: 'Full storage partition or excessive startup apps.' },
    ],
    relevantTools: ['smart', 'windows_diag'],
    diagnostics: {
      smart: {
        ar: '[محاكاة] SMART Health: CAUTION / FAILING — Reallocated Sectors Count: 1,428 | Current Pending Sectors: 84 | Read Error Rate: Critical.',
        en: '[Simulated] SMART Health: FAILING — Reallocated Sectors Count: 1,428 | Current Pending Sectors: 84 | Uncorrectable Sector Count: High.',
      },
      windows_diag: {
        ar: '[محاكاة] Event Viewer (System): أخطاء متكررة "The device \\Device\\Harddisk0\\DR0 has a bad block."',
        en: '[Simulated] Event Viewer (System): Repeated errors — "The device \\Device\\Harddisk0\\DR0 has a bad block."',
      },
      memtest: {
        ar: '[محاكاة] MemTest: 0 أخطاء في الذاكرة — التجمد متزامن مع طقطقة القرص وليس الذاكرة.',
        en: '[Simulated] MemTest: 0 RAM errors — freezes align with clicking disk I/O rather than memory.',
      },
      post_leds: {
        ar: '[محاكاة] جميع مصابيح POST منطفئة بعد الإقلاع — المشكلة تحدث داخل النظام وليست فشل POST.',
        en: '[Simulated] All POST LEDs off after boot — this is an in-OS storage failure, not a POST halt.',
      },
    },
    actions: [
      {
        id: 'act-backup-replace-ssd',
        label: { ar: 'نسخ بيانات المحاسبة الحرجة احتياطياً فوراً ثم استبدال HDD التالف بقرص SSD جديد', en: 'Immediately back up critical accounting data, then replace the failing HDD with an SSD' },
        isCorrect: true,
        isSafe: true,
        feedback: { ar: 'إجراء مثالي! الأولوية القصوى عند فشل SMART والطقطقة هي إنقاذ البيانات قبل توقف القرص تماماً.', en: 'Ideal response! With failing SMART and clicking heads, immediate data backup before replacement is top priority.' },
      },
      {
        id: 'act-defrag-hdd',
        label: { ar: 'تشغيل إلغاء التجزئة (Defragment) وفحص chkdsk /r لساعات', en: 'Run full disk defragmentation and hours-long chkdsk /r' },
        isCorrect: false,
        isSafe: false,
        feedback: { ar: 'خطر فقدان البيانات! تشغيل Defrag على قرص ميكانيكي يحتضر يسرّع تلف الرؤوس ويدمر البيانات قبل نسخها.', en: 'DATA LOSS RISK! Heavy read/write stress like defragging on a clicking HDD often kills it before data is rescued.' },
      },
    ],
    verificationOptions: [
      {
        id: 'ver-hdd-backup-ssd-smart',
        label: {
          ar: 'التحقق من فتح ملفات المحاسبة المنسوخة احتياطياً، وفحص SMART للقرص الجديد (100%)، وتأكيد الإقلاع السريع بلا تجمد أو أخطاء Event Viewer',
          en: 'Verify rescued accounting files open intact, confirm new SSD SMART health (100%), and check fast boot with zero bad-block events',
        },
        isCorrect: true,
        feedback: {
          ar: 'تحقق متكامل! فحص سلامة النسخة الاحتياطية مع سجل Event Viewer يضمن حماية بيانات العميل واستقرار النظام.',
          en: 'Thorough verification! Confirming backup file integrity plus clean Event Viewer logs protects business data.',
        },
      },
      {
        id: 'ver-hdd-format-old',
        label: {
          ar: 'إعادة تهيئة القرص الميكانيكي القديم واستخدامه كقرص نسخ احتياطي',
          en: 'Quick-format the clicking HDD and reuse it as a backup drive',
        },
        isCorrect: false,
        feedback: {
          ar: 'القرص القديم يعاني من 1,428 قطاعاً معاد التخصيص وتلف ميكانيكي؛ إعادة استخدامه خطر جسيم على البيانات.',
          en: 'A clicking HDD with 1,428 reallocated sectors is mechanically failing and must be retired, never reused.',
        },
      },
      {
        id: 'ver-hdd-cmos',
        label: {
          ar: 'فحص جهد بطارية CMOS في BIOS فقط',
          en: 'Check CMOS battery voltage in UEFI BIOS only',
        },
        isCorrect: false,
        feedback: {
          ar: 'بطارية CMOS لا علاقة لها بالتحقق من سلامة النسخ الاحتياطي أو قرص SSD البديل.',
          en: 'CMOS battery voltage does not verify backup integrity or replacement SSD stability.',
        },
      },
    ],
    rootCause: { ar: 'تآكل ميكانيكي وتراكم قطاعات تالفة في القرص الصلب HDD مما سبب إعادة محاولات قراءة لا نهائية.', en: 'Mechanical degradation and severe bad sector accumulation on the aging HDD.' },
    verificationResult: { ar: '[محاكاة] تم إنقاذ جميع ملفات المحاسبة واستبدال القرص بـ SSD؛ انخفض وقت الإقلاع إلى 14 ثانية.', en: '[Simulated] Critical files backed up safely and migrated to a new SSD; boot time dropped to 14 seconds.' },
    relatedComponentId: 'hdd',
  },
  {
    id: 'ts-random-restarts-psu',
    device: 'desktop',
    difficulty: 'advanced',
    title: { ar: 'إعادة تشغيل مفاجئة فقط أثناء تشغيل الألعاب أو الرندر', en: 'PC Randomly Reboots Under Heavy GPU Load' },
    ticket: {
      ar: 'التذكرة #1092: بعد ترقية بطاقة الشاشة إلى فئة عليا (350W)، يعمل الجهاز طبيعياً في التصفح لكنه ينطفئ ويعيد التشغيل فجأة بعد دقيقتين من أي لعبة ثلاثية الأبعاد.',
      en: 'Ticket #1092: After upgrading to a 350W GPU, web browsing is fine, but the PC instantly hard-reboots 2 minutes into any 3D workload.',
    },
    symptoms: [
      { ar: 'إعادة تشغيل فورية بدون شاشة زرقاء (BSOD) تحت الحمل الرسومي.', en: 'Instant power-off/reboot with no BSOD under 3D load.' },
      { ar: 'Event Viewer يسجل Kernel-Power Event ID 41.', en: 'Windows Event Viewer logs Kernel-Power Event ID 41.' },
    ],
    possibleCauses: [
      { ar: 'استطاعة مزود الطاقة غير كافية (500W قديم) أو استخدام كابل متفرع واحد (Daisy-Chain) يفعّل حماية OCP/OPP.', en: 'Undersized PSU (aging 500W unit) or daisy-chained single PCIe cable tripping OCP/OPP protection.' },
      { ar: 'ارتفاع حرارة GPU أو عطل ذاكرة RAM.', en: 'GPU thermal shutdown or faulty RAM.' },
    ],
    relevantTools: ['hw_monitor', 'visual_inspect'],
    diagnostics: {
      hw_monitor: {
        ar: '[محاكاة] قبل الإطفاء بلحظة: CPU Temp: 64°C | GPU Temp: 71°C (طبيعي) | +12V Rail هبط إلى 11.18V تحت الحمل!',
        en: '[Simulated] Right before reboot: CPU 64°C | GPU 71°C (Normal) | +12V Rail drooped to 11.18V under load (Out of ATX ±5% spec)!',
      },
      visual_inspect: {
        ar: '[محاكاة] مزود الطاقة المركب هو وحدة قديمة 500W وموصول ببطاقة 350W عبر كابل متفرع واحد فقط.',
        en: '[Simulated] Installed PSU is an aging 500W unit feeding a 350W GPU via one daisy-chained cable.',
      },
      smart: {
        ar: '[محاكاة] SMART Health: 100% سليم — التخزين لا يسبب انقطاعاً كهربائياً فورياً تحت حمل 350W.',
        en: '[Simulated] SMART Health: 100% Healthy — storage does not trigger instant hard power-off under 350W GPU load.',
      },
      bios: {
        ar: '[محاكاة] إعدادات UEFI افتراضية وطبيعية — الانطفاء لا يحدث في الخمول بل تحت حمل GPU اللحظي.',
        en: '[Simulated] UEFI settings nominal — shutdown occurs only under heavy 3D GPU transient load.',
      },
    },
    actions: [
      {
        id: 'act-upgrade-psu',
        label: { ar: 'ترقية مزود الطاقة إلى وحدة 850W ATX 3.1 موثوقة مع كابلات مستقلة (واستبدال جميع الكابلات القديمة)', en: 'Upgrade to a quality 850W ATX 3.1 PSU with dedicated cables (replacing all old modular cables)' },
        isCorrect: true,
        isSafe: true,
        feedback: { ar: 'تشخيص خبير! هبوط خط +12V خارج حد ATX (±5% أي 11.4V–12.6V) يثبت عجز مزود الطاقة عن تحمل الحمل.', en: 'Expert diagnosis! +12V drooping below ATX ±5% tolerance (11.4V) under load proves PSU overload.' },
      },
      {
        id: 'act-reuse-old-cables',
        label: { ar: 'تركيب مزود طاقة 850W جديد مع الإبقاء على الكابلات المعيارية القديمة لتوفير الوقت', en: 'Swap in a new 850W PSU while reusing the old PSU’s modular cables to save time' },
        isCorrect: false,
        isSafe: false,
        feedback: { ar: 'خطر تدمير العتاد! الكابلات المعيارية ليست موحدة الدبابيس بين المزودات وخلطها يحرق اللوحة والأقراص.', en: 'HARDWARE DESTRUCTION RISK! Modular cable pinouts are not standardized—reusing old cables can fry components.' },
      },
    ],
    verificationOptions: [
      {
        id: 'ver-psu-load-12v',
        label: {
          ar: 'تشغيل اختبار ضغط 3D GPU مع مراقبة ثبات خط +12V ضمن حد ATX (11.4V–12.6V) والتأكد من غياب Kernel-Power 41',
          en: 'Run a sustained 3D GPU load test confirming +12V stays within ATX ±5% (11.4V–12.6V) with zero Kernel-Power 41 reboots',
        },
        isCorrect: true,
        feedback: {
          ar: 'تحقق هندسي دقيق! اختبار الحمل الرسومي الفعلي ومراقبة جهد +12V هما الاختبار الوحيد الذي يعيد محاكاة ظروف العطل.',
          en: 'Rigorous verification! Reproducing the 3D load while monitoring the +12V rail confirms transient stability.',
        },
      },
      {
        id: 'ver-psu-idle-only',
        label: {
          ar: 'ترك الجهاز على سطح المكتب في وضع الخمول لمدة 5 دقائق فقط وإغلاق التذكرة',
          en: 'Leave the PC idling on the desktop for 5 minutes and close the ticket',
        },
        isCorrect: false,
        feedback: {
          ar: 'الجهاز كان يعمل أصلاً في وضع الخمول والتصفح! يجب التحقق تحت حمل ثلاثي الأبعاد حقيقي.',
          en: 'The PC already worked fine at idle—you must verify stability under full 3D GPU load.',
        },
      },
      {
        id: 'ver-psu-smart',
        label: {
          ar: 'فحص حالة SMART للقرص SSD فقط',
          en: 'Check NVMe SSD SMART health only',
        },
        isCorrect: false,
        feedback: {
          ar: 'قراءات SMART لا تختبر قدرة مزود الطاقة الجديد على تحمل حمل بطاقة 350W.',
          en: 'SMART drive telemetry does not test PSU +12V rail stability under 350W GPU load.',
        },
      },
    ],
    rootCause: { ar: 'مزود الطاقة 500W غير كافٍ لتحمل الحمل المستمر وقفزات الطاقة اللحظية لبطاقة 350W، مما هبط بخط +12V وفعّل حماية OPP.', en: 'Aging 500W PSU could not sustain 350W GPU load and transient spikes, triggering voltage droop and OPP shutdown.' },
    verificationResult: { ar: '[محاكاة] ثبت خط +12V عند 12.04V واجتاز الجهاز اختبار ضغط ثلاثي الأبعاد لساعة دون أي إعادة تشغيل.', en: '[Simulated] +12V rail held steady at 12.04V through a 1-hour 3D stress test with zero reboots.' },
    relatedComponentId: 'psu',
  },
  {
    id: 'ts-bios-clock-cmos',
    device: 'desktop',
    difficulty: 'beginner',
    title: { ar: 'تصفير الساعة وفشل المواقع الآمنة وإعدادات BIOS', en: 'System Clock Resets & BIOS Settings Lost on Cold Boot' },
    ticket: {
      ar: 'التذكرة #1098: حاسوب عمره 6 سنوات يعود تاريخه لعام 2018 كلما فُصل عن الكهرباء، وتظهر رسالة "CMOS Checksum Error — Defaults Loaded".',
      en: 'Ticket #1098: A 6-year-old desktop resets its date to 2018 after every power outage and displays "CMOS Checksum Error".',
    },
    symptoms: [
      { ar: 'أخطاء شهادات SSL/HTTPS في المتصفح كل صباح.', en: 'Browser HTTPS certificate date errors every morning.' },
      { ar: 'فقدان ترتيب الإقلاع المخصص في BIOS.', en: 'Custom BIOS boot order resets to factory defaults.' },
    ],
    possibleCauses: [
      { ar: 'نفاد بطارية اللوحة الأم CMOS (CR2032 3V).', en: 'Depleted CR2032 3V CMOS coin-cell battery.' },
      { ar: 'تلف شريحة BIOS.', en: 'Corrupted BIOS chip.' },
    ],
    relevantTools: ['bios', 'visual_inspect'],
    diagnostics: {
      bios: {
        ar: '[محاكاة] UEFI Sensor: VBAT (CMOS Battery) = 1.82V (الحد السليم ~3.0V).',
        en: '[Simulated] UEFI Sensor: VBAT (CMOS Battery) = 1.82V (Healthy nominal ~3.0V).',
      },
      visual_inspect: {
        ar: '[محاكاة] بطارية CR2032 الأصلية على اللوحة الأم بتاريخ إنتاج قديم منذ 6 سنوات ولا يوجد تلف ظاهري باللوحة.',
        en: '[Simulated] Original CR2032 coin cell on the motherboard is 6 years old with no board damage or loose jumper.',
      },
      smart: {
        ar: '[محاكاة] SMART Health: 98% سليم — القرص لا يحتفظ بساعة RTC عند فصل الكهرباء.',
        en: '[Simulated] SMART Health: 98% Healthy — storage does not maintain RTC time without AC power.',
      },
      memtest: {
        ar: '[محاكاة] MemTest: 0 أخطاء — الذاكرة المتطايرة لا تحفظ إعدادات CMOS عند إيقاف التشغيل.',
        en: '[Simulated] MemTest: 0 errors — volatile DRAM does not retain CMOS NVRAM across power loss.',
      },
    },
    actions: [
      {
        id: 'act-replace-cmos',
        label: { ar: 'فصل الكهرباء، استبدال بطارية CR2032 3V بأخرى جديدة، ثم ضبط الوقت وإعدادات UEFI', en: 'Unplug power, replace the CR2032 3V battery, then reconfigure time and UEFI settings' },
        isCorrect: true,
        isSafe: true,
        feedback: { ar: 'صحيح! هبوط VBAT إلى 1.82V يؤكد نفاد بطارية CR2032.', en: 'Correct! VBAT at 1.82V confirms a dead CR2032 battery.' },
      },
      {
        id: 'act-replace-cpu',
        label: { ar: 'استبدال المعالج', en: 'Replace the CPU' },
        isCorrect: false,
        isSafe: true,
        feedback: { ar: 'المعالج ليس مسؤولاً عن حفظ الوقت عند انقطاع الكهرباء.', en: 'The CPU does not retain RTC clock state when AC power is removed.' },
      },
    ],
    verificationOptions: [
      {
        id: 'ver-cmos-cold-unplug',
        label: {
          ar: 'التحقق من قراءة VBAT (~3.0V) في UEFI ثم فصل سلك الكهرباء كلياً وإعادة التشغيل البارد لتأكيد حفظ التاريخ وترتيب الإقلاع',
          en: 'Confirm VBAT reads ~3.0V in UEFI, completely unplug AC power, and cold-boot to verify date/time and UEFI settings persist',
        },
        isCorrect: true,
        feedback: {
          ar: 'تحقق مثالي! فصل الكهرباء كلياً (Cold Boot) هو الاختبار الحقيقي الذي يثبت قدرة البطارية الجديدة على حفظ CMOS NVRAM.',
          en: 'Spot-on verification! Removing AC power for a true cold boot proves the new CR2032 cell sustains RTC and UEFI NVRAM.',
        },
      },
      {
        id: 'ver-cmos-warm-reboot',
        label: {
          ar: 'إجراء إعادة تشغيل دافئة (Restart) داخل Windows دون فصل الكهرباء',
          en: 'Perform a warm Windows Restart without unplugging AC power',
        },
        isCorrect: false,
        feedback: {
          ar: 'أثناء إعادة التشغيل الدافئة يمد +5VSB اللوحة بالطاقة؛ لا يختبر ذلك بطارية CR2032 فعلياً إلا بفصل الكهرباء.',
          en: 'During a warm restart, standby AC power keeps the RTC alive—only unplugging AC tests the CR2032 cell.',
        },
      },
      {
        id: 'ver-cmos-gpu-bench',
        label: {
          ar: 'تشغيل اختبار أداء للبطاقة الرسومية',
          en: 'Run a 3D GPU benchmark',
        },
        isCorrect: false,
        feedback: {
          ar: 'اختبار الرسوميات لا علاقة له بحفظ ساعة RTC وإعدادات UEFI.',
          en: 'GPU benchmarks do not test CMOS battery voltage or NVRAM retention.',
        },
      },
    ],
    rootCause: { ar: 'انتهاء العمر الافتراضي لبطارية الليثيوم CR2032 (انخفض جهدها إلى 1.82V).', en: 'End-of-life CR2032 lithium cell dropped to 1.82V.' },
    verificationResult: { ar: '[محاكاة] VBAT = 3.12V، احتفظ الحاسوب بالتاريخ الصحيح وإعدادات UEFI بعد فصل الكهرباء.', en: '[Simulated] VBAT = 3.12V; date and UEFI settings persisted after cold power disconnect.' },
    relatedComponentId: 'cmos_battery',
  },
];
