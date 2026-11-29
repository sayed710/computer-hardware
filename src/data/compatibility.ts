export interface CompatCpu {
  id: string;
  name: string;
  socket: 'AM5' | 'AM4' | 'LGA1700';
  generation: string;
  supportedRamTypes: Array<'DDR4' | 'DDR5'>;
  supportsEcc: boolean;
  tdpWatts: number;
  maxRamGb: number;
  pcieGen: number;
  integratedGraphics: boolean;
}

export interface CompatMotherboard {
  id: string;
  name: string;
  socket: 'AM5' | 'AM4' | 'LGA1700';
  chipset: string;
  supportedCpuGens: string[];
  biosUpdateRequiredFor?: string[];
  formFactor: 'ATX' | 'Micro-ATX' | 'Mini-ITX';
  ramType: 'DDR3' | 'DDR4' | 'DDR5';
  ramFormFactor: 'DIMM';
  ramSlots: number;
  maxRamGb: number;
  supportsEcc: boolean;
  m2Slots: Array<{ key: 'M'; supportsNvme: boolean; supportsSata: boolean; pcieGen: number }>;
  sataPorts: number;
  pcieX16Gen: number;
}

export interface CompatRam {
  id: string;
  name: string;
  type: 'DDR3' | 'DDR4' | 'DDR5';
  formFactor: 'DIMM' | 'SO-DIMM';
  sticks: number;
  totalGb: number;
  speedMt: number;
  isEcc: boolean;
}

export interface CompatGpu {
  id: string;
  name: string;
  lengthMm: number;
  slotsThickness: number;
  tdpWatts: number;
  recommendedPsuWatts: number;
  powerConnector: '8pin-x1' | '8pin-x2' | '12v-2x6';
  pcieGen: number;
}

export interface CompatStorage {
  id: string;
  name: string;
  interfaceType: 'M.2-NVMe' | 'M.2-SATA' | 'SATA-2.5';
  keying?: 'M' | 'B+M';
  pcieGen?: number;
}

export interface CompatPsu {
  id: string;
  name: string;
  wattage: number;
  pcie8PinCount: number;
  has12v2x6: boolean;
  modular: 'Full' | 'Semi' | 'Non-Modular';
}

export interface CompatCooler {
  id: string;
  name: string;
  type: 'Air' | 'AIO';
  heightMm?: number;
  radiatorMm?: number;
  supportedSockets: Array<'AM5' | 'AM4' | 'LGA1700'>;
  maxTdpWatts: number;
}

export interface CompatCase {
  id: string;
  name: string;
  supportedFormFactors: Array<'ATX' | 'Micro-ATX' | 'Mini-ITX'>;
  maxGpuLengthMm: number | null; // null = intentionally unverified/missing spec to test 'unknown' handling
  maxCoolerHeightMm: number;
  supportedRadiatorsMm: number[];
}

export interface CompatLaptopModel {
  id: string;
  name: string;
  category: 'business' | 'gaming' | 'ultrabook';
  ramSoldered: boolean;
  ramType: 'DDR4' | 'DDR5' | 'LPDDR5X';
  ramSlots: number;
  maxRamGb: number;
  storageType: 'M.2-NVMe-2280' | 'M.2-NVMe-2230' | 'Soldered';
  sataBay: boolean;
}

export const COMPAT_CPUS: CompatCpu[] = [
  {
    id: 'cpu-r5-7600',
    name: 'AMD Ryzen 5 7600 (AM5, 65W)',
    socket: 'AM5',
    generation: 'Ryzen 7000',
    supportedRamTypes: ['DDR5'],
    supportsEcc: true,
    tdpWatts: 65,
    maxRamGb: 128,
    pcieGen: 5,
    integratedGraphics: true,
  },
  {
    id: 'cpu-r7-5800x',
    name: 'AMD Ryzen 7 5800X (AM4, 105W)',
    socket: 'AM4',
    generation: 'Ryzen 5000',
    supportedRamTypes: ['DDR4'],
    supportsEcc: false,
    tdpWatts: 105,
    maxRamGb: 128,
    pcieGen: 4,
    integratedGraphics: false,
  },
  {
    id: 'cpu-r5-5500',
    name: 'AMD Ryzen 5 5500 (AM4, 65W, PCIe 3.0)',
    socket: 'AM4',
    generation: 'Ryzen 5000',
    supportedRamTypes: ['DDR4'],
    supportsEcc: false,
    tdpWatts: 65,
    maxRamGb: 128,
    pcieGen: 3,
    integratedGraphics: false,
  },
  {
    id: 'cpu-i5-14600k',
    name: 'Intel Core i5-14600K (LGA1700, 125W–181W)',
    socket: 'LGA1700',
    generation: 'Intel 14th Gen',
    supportedRamTypes: ['DDR4', 'DDR5'],
    supportsEcc: false,
    tdpWatts: 181,
    maxRamGb: 192,
    pcieGen: 5,
    integratedGraphics: true,
  },
];

export const COMPAT_MOTHERBOARDS: CompatMotherboard[] = [
  {
    id: 'mb-b650-atx',
    name: 'B650 ATX (AM5, DDR5, 4 DIMM)',
    socket: 'AM5',
    chipset: 'AMD B650',
    supportedCpuGens: ['Ryzen 7000', 'Ryzen 9000'],
    formFactor: 'ATX',
    ramType: 'DDR5',
    ramFormFactor: 'DIMM',
    ramSlots: 4,
    maxRamGb: 192,
    supportsEcc: true,
    m2Slots: [
      { key: 'M', supportsNvme: true, supportsSata: false, pcieGen: 4 },
      { key: 'M', supportsNvme: true, supportsSata: false, pcieGen: 4 },
    ],
    sataPorts: 4,
    pcieX16Gen: 4,
  },
  {
    id: 'mb-b550-atx',
    name: 'B550 ATX (AM4, DDR4, 4 DIMM, PCIe 4.0)',
    socket: 'AM4',
    chipset: 'AMD B550',
    supportedCpuGens: ['Ryzen 3000', 'Ryzen 5000'],
    formFactor: 'ATX',
    ramType: 'DDR4',
    ramFormFactor: 'DIMM',
    ramSlots: 4,
    maxRamGb: 128,
    supportsEcc: false,
    m2Slots: [
      { key: 'M', supportsNvme: true, supportsSata: false, pcieGen: 4 },
      { key: 'M', supportsNvme: true, supportsSata: true, pcieGen: 3 },
    ],
    sataPorts: 6,
    pcieX16Gen: 4,
  },
  {
    id: 'mb-b450-matx',
    name: 'B450M Micro-ATX (AM4, DDR4, 2 DIMM)',
    socket: 'AM4',
    chipset: 'AMD B450',
    supportedCpuGens: ['Ryzen 3000', 'Ryzen 5000'],
    biosUpdateRequiredFor: ['Ryzen 5000'],
    formFactor: 'Micro-ATX',
    ramType: 'DDR4',
    ramFormFactor: 'DIMM',
    ramSlots: 2,
    maxRamGb: 64,
    supportsEcc: false,
    m2Slots: [{ key: 'M', supportsNvme: true, supportsSata: true, pcieGen: 3 }],
    sataPorts: 4,
    pcieX16Gen: 3,
  },
  {
    id: 'mb-a320-matx',
    name: 'A320M Micro-ATX (AM4 Legacy, DDR4, Ryzen 1000–3000 Only)',
    socket: 'AM4',
    chipset: 'AMD A320',
    supportedCpuGens: ['Ryzen 1000', 'Ryzen 2000', 'Ryzen 3000'],
    formFactor: 'Micro-ATX',
    ramType: 'DDR4',
    ramFormFactor: 'DIMM',
    ramSlots: 2,
    maxRamGb: 32,
    supportsEcc: false,
    m2Slots: [{ key: 'M', supportsNvme: true, supportsSata: true, pcieGen: 3 }],
    sataPorts: 4,
    pcieX16Gen: 3,
  },
  {
    id: 'mb-b760i-itx',
    name: 'B760I Mini-ITX (LGA1700, DDR5, 2 DIMM)',
    socket: 'LGA1700',
    chipset: 'Intel B760',
    supportedCpuGens: ['Intel 12th Gen', 'Intel 13th Gen', 'Intel 14th Gen'],
    biosUpdateRequiredFor: ['Intel 14th Gen'],
    formFactor: 'Mini-ITX',
    ramType: 'DDR5',
    ramFormFactor: 'DIMM',
    ramSlots: 2,
    maxRamGb: 96,
    supportsEcc: false,
    m2Slots: [{ key: 'M', supportsNvme: true, supportsSata: false, pcieGen: 4 }],
    sataPorts: 2,
    pcieX16Gen: 4,
  },
];

export const COMPAT_RAMS: CompatRam[] = [
  { id: 'ram-ddr5-32', name: '32GB (2×16GB) DDR5-6000 DIMM', type: 'DDR5', formFactor: 'DIMM', sticks: 2, totalGb: 32, speedMt: 6000, isEcc: false },
  { id: 'ram-ddr4-16', name: '16GB (2×8GB) DDR4-3200 DIMM', type: 'DDR4', formFactor: 'DIMM', sticks: 2, totalGb: 16, speedMt: 3200, isEcc: false },
  { id: 'ram-ddr5-128-4x', name: '128GB (4×32GB) DDR5-5200 ECC DIMM', type: 'DDR5', formFactor: 'DIMM', sticks: 4, totalGb: 128, speedMt: 5200, isEcc: true },
  { id: 'ram-ddr4-sodimm', name: '16GB (1×16GB) DDR4-3200 SO-DIMM (Laptop)', type: 'DDR4', formFactor: 'SO-DIMM', sticks: 1, totalGb: 16, speedMt: 3200, isEcc: false },
  { id: 'ram-ddr3-8', name: '8GB (2×4GB) DDR3-1600 DIMM (Legacy)', type: 'DDR3', formFactor: 'DIMM', sticks: 2, totalGb: 8, speedMt: 1600, isEcc: false },
];

export const COMPAT_GPUS: CompatGpu[] = [
  { id: 'gpu-rtx4070s', name: 'Mid-High Dual-Fan GPU (267mm, 220W, 12V-2x6)', lengthMm: 267, slotsThickness: 2, tdpWatts: 220, recommendedPsuWatts: 650, powerConnector: '12v-2x6', pcieGen: 4 },
  { id: 'gpu-rtx4090-class', name: 'Flagship Triple-Fan GPU (355mm, 450W, 12V-2x6)', lengthMm: 355, slotsThickness: 3.5, tdpWatts: 450, recommendedPsuWatts: 850, powerConnector: '12v-2x6', pcieGen: 4 },
  { id: 'gpu-rx7600', name: 'Mainstream Dual-Fan GPU (240mm, 165W, 8-pin)', lengthMm: 240, slotsThickness: 2, tdpWatts: 165, recommendedPsuWatts: 550, powerConnector: '8pin-x1', pcieGen: 4 },
];

export const COMPAT_STORAGES: CompatStorage[] = [
  { id: 'ssd-nvme-gen4', name: '1TB M.2 NVMe PCIe 4.0 x4 (M-Key)', interfaceType: 'M.2-NVMe', keying: 'M', pcieGen: 4 },
  { id: 'ssd-m2-sata', name: '500GB M.2 SATA SSD (B+M Key)', interfaceType: 'M.2-SATA', keying: 'B+M' },
  { id: 'ssd-sata-25', name: '1TB 2.5-inch SATA III SSD', interfaceType: 'SATA-2.5' },
];

export const COMPAT_PSUS: CompatPsu[] = [
  { id: 'psu-750-atx3', name: '750W 80+ Gold Full Modular (ATX 3.1, 12V-2x6)', wattage: 750, pcie8PinCount: 3, has12v2x6: true, modular: 'Full' },
  { id: 'psu-1000-atx3', name: '1000W 80+ Gold Full Modular (ATX 3.1, 12V-2x6)', wattage: 1000, pcie8PinCount: 4, has12v2x6: true, modular: 'Full' },
  { id: 'psu-450-basic', name: '450W 80+ Bronze Non-Modular (1× 8-pin PCIe)', wattage: 450, pcie8PinCount: 1, has12v2x6: false, modular: 'Non-Modular' },
];

export const COMPAT_COOLERS: CompatCooler[] = [
  { id: 'cooler-tower-158', name: 'Dual-Tower Air Cooler (158mm, AM5/AM4/LGA1700, 220W)', type: 'Air', heightMm: 158, supportedSockets: ['AM5', 'AM4', 'LGA1700'], maxTdpWatts: 220 },
  { id: 'cooler-am4-legacy', name: 'Legacy AM4-Only Air Cooler (145mm, 120W)', type: 'Air', heightMm: 145, supportedSockets: ['AM4'], maxTdpWatts: 120 },
  { id: 'cooler-aio-360', name: '360mm AIO Liquid Cooler (AM5/AM4/LGA1700, 300W)', type: 'AIO', radiatorMm: 360, supportedSockets: ['AM5', 'AM4', 'LGA1700'], maxTdpWatts: 300 },
];

export const COMPAT_CASES: CompatCase[] = [
  { id: 'case-mid-airflow', name: 'Mid-Tower Airflow Case (ATX/mATX/ITX, GPU 380mm, Cooler 170mm, 360mm Rad)', supportedFormFactors: ['ATX', 'Micro-ATX', 'Mini-ITX'], maxGpuLengthMm: 380, maxCoolerHeightMm: 170, supportedRadiatorsMm: [240, 280, 360] },
  { id: 'case-mini-itx', name: 'Compact Mini-ITX Case (ITX Only, GPU 300mm, Cooler 150mm, 240mm Rad)', supportedFormFactors: ['Mini-ITX'], maxGpuLengthMm: 300, maxCoolerHeightMm: 150, supportedRadiatorsMm: [120, 240] },
  { id: 'case-unverified-oem', name: 'Generic OEM Mid-Tower (ATX/mATX, GPU Clearance Unlisted)', supportedFormFactors: ['ATX', 'Micro-ATX'], maxGpuLengthMm: null, maxCoolerHeightMm: 155, supportedRadiatorsMm: [120, 240] },
];

export const COMPAT_LAPTOPS: CompatLaptopModel[] = [
  { id: 'lap-business', name: 'Business Laptop 14" (2× DDR5 SO-DIMM, M.2 2280 NVMe)', category: 'business', ramSoldered: false, ramType: 'DDR5', ramSlots: 2, maxRamGb: 64, storageType: 'M.2-NVMe-2280', sataBay: false },
  { id: 'lap-gaming', name: 'Gaming Laptop 16" (2× DDR5 SO-DIMM, 2× M.2 2280 NVMe)', category: 'gaming', ramSoldered: false, ramType: 'DDR5', ramSlots: 2, maxRamGb: 64, storageType: 'M.2-NVMe-2280', sataBay: false },
  { id: 'lap-ultrabook', name: 'Thin-and-Light Ultrabook 13" (Soldered LPDDR5X, M.2 2230 NVMe)', category: 'ultrabook', ramSoldered: true, ramType: 'LPDDR5X', ramSlots: 0, maxRamGb: 16, storageType: 'M.2-NVMe-2230', sataBay: false },
];

export const LAPTOP_RAM_UPGRADES = [
  { id: 'lram-ddr5-sodimm', name: '32GB DDR5-5600 SO-DIMM', type: 'DDR5' as const, formFactor: 'SO-DIMM' as const, totalGb: 32 },
  { id: 'lram-ddr4-sodimm', name: '16GB DDR4-3200 SO-DIMM', type: 'DDR4' as const, formFactor: 'SO-DIMM' as const, totalGb: 16 },
  { id: 'lram-desktop-dimm', name: '32GB DDR5 Desktop DIMM', type: 'DDR5' as const, formFactor: 'DIMM' as const, totalGb: 32 },
];

export const LAPTOP_STORAGE_UPGRADES = [
  { id: 'lssd-2280', name: '1TB M.2 2280 NVMe SSD', formFactor: 'M.2-NVMe-2280' as const },
  { id: 'lssd-2230', name: '1TB M.2 2230 NVMe SSD', formFactor: 'M.2-NVMe-2230' as const },
  { id: 'lssd-sata25', name: '1TB 2.5-inch SATA SSD', formFactor: 'SATA-2.5' as const },
];
