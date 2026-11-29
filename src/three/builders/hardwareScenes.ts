import * as THREE from 'three';
import { DesktopCoolerType, LaptopProfile, MotherboardFormFactor } from '../../types/hardware';
import { loadHardwareGlb } from '../assets/glbAssetLoader';
import { HardwareMaterialLibrary } from '../materials';
import { buildBraidedCableBundle } from './cadPrimitives';
import { tagNodeHierarchy } from './cadHardwareModels';

export interface ScenePartHandle {
  componentId: string;
  labelEn: string;
  labelAr: string;
  group: THREE.Object3D;
  basePosition: THREE.Vector3;
  explodeOffset: THREE.Vector3;
  isChassisShell?: boolean;
  isRemovablePanel?: boolean;
  isCable?: boolean;
  cableEndpoints?: [string, string];
}

export interface TeardownLayerHandle {
  name: string;
  node: THREE.Object3D;
  basePosition: THREE.Vector3;
  explodeOffset: THREE.Vector3;
}

export interface BuiltHardwareScene {
  root: THREE.Group;
  parts: ScenePartHandle[];
  teardownLayers?: TeardownLayerHandle[];
  lidPivot?: THREE.Group;
  dataFlowGroup?: THREE.Group;
  chassisMeshes: THREE.Mesh[];
  cableMeshes: Array<{ mesh: THREE.Mesh; endpoints: [string, string]; isPower: boolean }>;
  loadedAssetIds: string[];
}

function createFlowPipe(
  points: THREE.Vector3[],
  radius: number,
  mat: THREE.Material
): THREE.Mesh {
  const curve = new THREE.CatmullRomCurve3(points);
  const geo = new THREE.TubeGeometry(curve, 22, radius, 10, false);
  const mesh = new THREE.Mesh(geo, mat);
  mesh.castShadow = false;
  return mesh;
}

function collectMeshes(obj: THREE.Object3D, out: THREE.Mesh[]) {
  obj.traverse((child) => {
    if ((child as THREE.Mesh).isMesh) {
      out.push(child as THREE.Mesh);
    }
  });
}

function addCombedCable(
  parent: THREE.Group,
  points: THREE.Vector3[],
  strands: number,
  strandRadius: number,
  spreadAxis: 'x' | 'z',
  mat: THREE.Material,
  combMat: THREE.Material,
  endpoints: [string, string],
  isPower: boolean,
  cableMeshes: BuiltHardwareScene['cableMeshes']
) {
  const bundle = buildBraidedCableBundle(points, strands, strandRadius, spreadAxis, mat, combMat);
  parent.add(bundle);
  bundle.traverse((child) => {
    if ((child as THREE.Mesh).isMesh) {
      const m = child as THREE.Mesh;
      if (m.material === mat) {
        cableMeshes.push({ mesh: m, endpoints, isPower });
      }
    }
  });
}

// ---------------------------------------------------------------------------
// 1. REALISTIC DESKTOP PC SCENE (LAZY GLB ASSEMBLY)
// ---------------------------------------------------------------------------
export async function buildDesktopPcSceneAsync(
  mats: HardwareMaterialLibrary,
  coolerType: DesktopCoolerType,
  visibleOnlyStepComponentIds?: string[] | null
): Promise<BuiltHardwareScene> {
  const root = new THREE.Group();
  const parts: ScenePartHandle[] = [];
  const chassisMeshes: THREE.Mesh[] = [];
  const cableMeshes: BuiltHardwareScene['cableMeshes'] = [];
  const loadedAssetIds: string[] = [];

  const allow = (id: string) =>
    !visibleOnlyStepComponentIds || visibleOnlyStepComponentIds.includes(id);

  // Determine exact GLB assets needed for this view and fetch in parallel
  const jobs: Array<Promise<[string, THREE.Group]>> = [];
  const queue = (key: string, assetId: string) => {
    loadedAssetIds.push(assetId);
    jobs.push(loadHardwareGlb(assetId, mats).then((g) => [key, g]));
  };

  queue('chassis', 'desktop_mid_tower');
  if (allow('motherboard')) queue('motherboard', 'motherboard_atx');
  if (allow('cpu')) queue('cpu', 'cpu_desktop');
  if (allow('cpu_cooler')) queue('cooler', coolerType === 'liquid' ? 'cooler_aio_240' : 'cooler_dual_tower');
  if (allow('ram')) {
    queue('ram1', 'ram_ddr5');
    queue('ram2', 'ram_ddr5');
  }
  if (allow('nvme_ssd')) queue('nvme', 'nvme_m2_2280');
  if (allow('gpu')) queue('gpu', 'gpu_triple_fan');
  if (allow('psu')) queue('psu', 'psu_modular');
  if (allow('sata_ssd')) queue('sata', 'sata_ssd_25');
  if (allow('hdd')) queue('hdd', 'hdd_35');
  if (allow('case_fans')) {
    queue('fanFront1', 'case_fan_120');
    queue('fanFront2', 'case_fan_120');
    queue('fanFront3', 'case_fan_120');
    queue('fanRear', 'case_fan_120');
  }

  const resolved = new Map<string, THREE.Group>(await Promise.all(jobs));

  // 1. Mid-Tower Chassis + Removable Tempered Glass Side Panel
  const chassisRoot = resolved.get('chassis');
  if (chassisRoot) {
    const shell = chassisRoot.getObjectByName('hw_pc_case_shell') || chassisRoot;
    const panel = chassisRoot.getObjectByName('hw_pc_case_panel');

    if (shell !== chassisRoot) {
      root.add(shell);
    } else {
      root.add(chassisRoot);
    }
    collectMeshes(shell, chassisMeshes);
    tagNodeHierarchy(shell, 'pc_case', 'Mid-Tower Airflow Chassis', 'صندوق الحاسوب (Mid-Tower)');
    parts.push({
      componentId: 'pc_case',
      labelEn: 'PC Case',
      labelAr: 'صندوق الحاسوب',
      group: shell,
      basePosition: shell.position.clone(),
      explodeOffset: new THREE.Vector3(0, 0, -0.45),
      isChassisShell: true,
    });

    if (panel) {
      root.add(panel);
      tagNodeHierarchy(panel, 'pc_case', 'Tempered Glass Side Panel', 'الغطاء الزجاجي الجانبي');
      parts.push({
        componentId: 'pc_case_panel',
        labelEn: 'Side Panel',
        labelAr: 'الغطاء الجانبي',
        group: panel,
        basePosition: panel.position.clone(),
        explodeOffset: new THREE.Vector3(0, 0, 2.25),
        isRemovablePanel: true,
      });
    }
  }

  // 2. Full ATX Motherboard (rotated +90° on X so PCB top faces +Z viewer)
  const mb = resolved.get('motherboard');
  if (mb) {
    // Re-tag entire board as 'motherboard' in full-PC context so clicking selects motherboard
    // while keeping individual mounted parts (CPU, RAM, GPU, NVMe) independently clickable
    tagNodeHierarchy(mb, 'motherboard', 'Motherboard (ATX)', 'اللوحة الأم (ATX)');
    mb.rotation.x = Math.PI / 2;
    mb.position.set(-0.55, 2.7, -0.63);
    root.add(mb);
    parts.push({
      componentId: 'motherboard',
      labelEn: 'Motherboard (ATX)',
      labelAr: 'اللوحة الأم (ATX)',
      group: mb,
      basePosition: mb.position.clone(),
      explodeOffset: new THREE.Vector3(0, 0, 0.35),
    });
  }

  // 3. Desktop CPU seated in LGA socket
  const cpu = resolved.get('cpu');
  if (cpu) {
    tagNodeHierarchy(cpu, 'cpu', 'Desktop CPU (LGA)', 'المعالج (CPU)');
    cpu.rotation.x = Math.PI / 2;
    cpu.position.set(-0.75, 3.36, -0.52);
    root.add(cpu);
    parts.push({
      componentId: 'cpu',
      labelEn: 'CPU',
      labelAr: 'المعالج (CPU)',
      group: cpu,
      basePosition: cpu.position.clone(),
      explodeOffset: new THREE.Vector3(0, 0.25, 1.15),
    });
  }

  // 4. Dual-Tower Air Cooler or 240mm AIO Liquid Cooler
  const cooler = resolved.get('cooler');
  if (cooler) {
    tagNodeHierarchy(
      cooler,
      'cpu_cooler',
      coolerType === 'liquid' ? '240mm AIO Liquid Cooler' : 'Dual-Tower CPU Air Cooler',
      coolerType === 'liquid' ? 'مبرد مائي 240mm (AIO)' : 'مبرد المعالج الهوائي المزدوج'
    );
    cooler.rotation.x = Math.PI / 2;
    cooler.position.set(-0.75, 3.36, -0.44);
    root.add(cooler);
    parts.push({
      componentId: 'cpu_cooler',
      labelEn: coolerType === 'liquid' ? 'AIO Liquid Cooler' : 'CPU Air Cooler',
      labelAr: coolerType === 'liquid' ? 'مبرد مائي (AIO)' : 'مبرد المعالج الهوائي',
      group: cooler,
      basePosition: cooler.position.clone(),
      explodeOffset: new THREE.Vector3(0, 0.65, 1.95),
    });
  }

  // 5. Dual-Channel DDR5 RAM (Slots A2 & B2)
  const ram1 = resolved.get('ram1');
  const ram2 = resolved.get('ram2');
  if (ram1 && ram2) {
    const ramGroup = new THREE.Group();
    ram1.rotation.x = Math.PI / 2;
    ram1.position.set(-0.08, 3.28, -0.51);
    ram2.rotation.x = Math.PI / 2;
    ram2.position.set(0.16, 3.28, -0.51);
    ramGroup.add(ram1, ram2);
    tagNodeHierarchy(ramGroup, 'ram', 'DDR5 RAM (Dual Channel)', 'الذاكرة العشوائية DDR5');
    root.add(ramGroup);
    parts.push({
      componentId: 'ram',
      labelEn: 'RAM (DDR5)',
      labelAr: 'ذاكرة RAM',
      group: ramGroup,
      basePosition: new THREE.Vector3(0, 0, 0),
      explodeOffset: new THREE.Vector3(0.48, 0.35, 1.55),
    });
  }

  // 6. M.2 2280 NVMe SSD
  const nvme = resolved.get('nvme');
  if (nvme) {
    tagNodeHierarchy(nvme, 'nvme_ssd', 'M.2 2280 NVMe SSD', 'قرص M.2 NVMe SSD');
    nvme.rotation.x = Math.PI / 2;
    nvme.position.set(-0.85, 2.46, -0.51);
    root.add(nvme);
    parts.push({
      componentId: 'nvme_ssd',
      labelEn: 'M.2 NVMe SSD',
      labelAr: 'قرص M.2 NVMe',
      group: nvme,
      basePosition: nvme.position.clone(),
      explodeOffset: new THREE.Vector3(0, -0.1, 1.45),
    });
  }

  // 7. Dedicated Triple-Fan GPU
  const gpu = resolved.get('gpu');
  if (gpu) {
    tagNodeHierarchy(gpu, 'gpu', 'Dedicated Triple-Fan GPU', 'بطاقة الرسوميات (GPU)');
    gpu.position.set(-0.58, 1.84, 0.12);
    root.add(gpu);
    parts.push({
      componentId: 'gpu',
      labelEn: 'Dedicated GPU',
      labelAr: 'بطاقة الرسوميات (GPU)',
      group: gpu,
      basePosition: gpu.position.clone(),
      explodeOffset: new THREE.Vector3(0.22, -0.22, 1.85),
    });
  }

  // 8. 850W 80+ Gold Modular PSU (aligned directly behind PSU shroud cutout window)
  const psu = resolved.get('psu');
  if (psu) {
    tagNodeHierarchy(psu, 'psu', '850W 80+ Gold Modular PSU', 'مزود الطاقة (PSU)');
    psu.position.set(-1.28, 0.28, -0.02);
    root.add(psu);
    parts.push({
      componentId: 'psu',
      labelEn: 'Power Supply (PSU)',
      labelAr: 'مزود الطاقة (PSU)',
      group: psu,
      basePosition: psu.position.clone(),
      explodeOffset: new THREE.Vector3(-0.95, -0.32, 0.72),
    });
  }

  // 9. 2.5" SATA SSD on front bulkhead tray
  const sata = resolved.get('sata');
  if (sata) {
    tagNodeHierarchy(sata, 'sata_ssd', '2.5" SATA III SSD', 'قرص 2.5" SATA SSD');
    sata.rotation.x = Math.PI / 2;
    sata.position.set(1.24, 2.15, -0.56);
    root.add(sata);
    parts.push({
      componentId: 'sata_ssd',
      labelEn: '2.5" SATA SSD',
      labelAr: 'قرص SATA SSD',
      group: sata,
      basePosition: sata.position.clone(),
      explodeOffset: new THREE.Vector3(0.75, 0.1, 1.1),
    });
  }

  // 10. 3.5" Mechanical HDD in lower front cage
  const hdd = resolved.get('hdd');
  if (hdd) {
    tagNodeHierarchy(hdd, 'hdd', '3.5" Mechanical HDD', 'قرص ميكانيكي (HDD)');
    hdd.rotation.y = Math.PI / 2;
    hdd.position.set(1.2, 0.34, 0.04);
    root.add(hdd);
    parts.push({
      componentId: 'hdd',
      labelEn: 'Mechanical HDD',
      labelAr: 'قرص ميكانيكي (HDD)',
      group: hdd,
      basePosition: hdd.position.clone(),
      explodeOffset: new THREE.Vector3(1.15, -0.25, 0.6),
    });
  }

  // 11. Case Fans (3× Front 120mm Intake matching studio reference + 1× Rear 120mm Exhaust)
  const f1 = resolved.get('fanFront1');
  const f2 = resolved.get('fanFront2');
  const f3 = resolved.get('fanFront3');
  const fR = resolved.get('fanRear');
  if (f1 && f2 && f3 && fR) {
    const fansGrp = new THREE.Group();
    const setupFan = (f: THREE.Group, x: number, y: number, z: number, scale = 1) => {
      f.rotation.y = Math.PI / 2;
      f.scale.setScalar(scale);
      f.position.set(x, y, z);
      fansGrp.add(f);
    };
    setupFan(f1, 1.88, 3.55, 0.04, 0.98);
    setupFan(f2, 1.88, 2.52, 0.04, 0.98);
    setupFan(f3, 1.88, 1.49, 0.04, 0.98);
    setupFan(fR, -1.88, 3.3, 0.02, 0.94);

    tagNodeHierarchy(fansGrp, 'case_fans', '120mm PWM Case Fans (3× Intake + 1× Exhaust)', 'مراوح الصندوق PWM');
    root.add(fansGrp);
    parts.push({
      componentId: 'case_fans',
      labelEn: 'Case Fans',
      labelAr: 'مراوح التبريد',
      group: fansGrp,
      basePosition: new THREE.Vector3(0, 0, 0),
      explodeOffset: new THREE.Vector3(1.1, 0.25, 0.35),
    });
  }

  // 12. Realistic Combed Braided Sleeved Cables (24-pin ATX, 8-pin EPS, 12V-2x6 GPU, SATA Data)
  if (allow('atx_24pin')) {
    const cablesGrp = new THREE.Group();

    // 24-pin ATX (5 combed strands routing through rubber grommet to right edge of motherboard)
    addCombedCable(
      cablesGrp,
      [
        new THREE.Vector3(-0.46, 0.65, -0.35),
        new THREE.Vector3(0.55, 0.95, -0.78),
        new THREE.Vector3(0.84, 2.6, -0.72),
        new THREE.Vector3(0.76, 2.98, -0.58),
        new THREE.Vector3(0.62, 2.98, -0.51),
      ],
      5,
      0.015,
      'z',
      mats.cableBraid,
      mats.mattePolymer,
      ['psu', 'motherboard'],
      true,
      cableMeshes
    );

    // 8-pin EPS CPU Power (3 combed strands routing up top-left corner)
    addCombedCable(
      cablesGrp,
      [
        new THREE.Vector3(-0.48, 0.72, -0.52),
        new THREE.Vector3(-1.38, 2.1, -0.82),
        new THREE.Vector3(-1.54, 3.9, -0.74),
        new THREE.Vector3(-1.35, 4.06, -0.51),
      ],
      3,
      0.014,
      'x',
      mats.cableBraid,
      mats.mattePolymer,
      ['psu', 'cpu'],
      true,
      cableMeshes
    );

    // 12V-2x6 GPU Power (4 combed strands sweeping cleanly from PSU shroud to GPU edge, matching reference!)
    addCombedCable(
      cablesGrp,
      [
        new THREE.Vector3(-0.36, 1.05, 0.45),
        new THREE.Vector3(0.18, 1.4, 0.78),
        new THREE.Vector3(0.14, 1.88, 0.78),
        new THREE.Vector3(-0.08, 2.02, 0.66),
      ],
      4,
      0.014,
      'x',
      mats.cableBraid,
      mats.mattePolymer,
      ['psu', 'gpu'],
      true,
      cableMeshes
    );

    // Flat SATA Data Cable
    const sataCurve = createFlowPipe(
      [
        new THREE.Vector3(0.6, 1.98, -0.52),
        new THREE.Vector3(0.95, 1.94, -0.56),
        new THREE.Vector3(1.18, 1.72, -0.55),
      ],
      0.02,
      mats.cableDataAccent
    );
    cablesGrp.add(sataCurve);
    cableMeshes.push({ mesh: sataCurve, endpoints: ['motherboard', 'sata_ssd'], isPower: false });

    tagNodeHierarchy(cablesGrp, 'atx_24pin', 'Combed Braided Power & Data Cables', 'كابلات الطاقة والبيانات المجدولة');
    root.add(cablesGrp);
    parts.push({
      componentId: 'atx_24pin',
      labelEn: 'Power & Data Cables',
      labelAr: 'كابلات الطاقة والبيانات',
      group: cablesGrp,
      basePosition: new THREE.Vector3(0, 0, 0),
      explodeOffset: new THREE.Vector3(0, 0, 0.68),
      isCable: true,
    });
  }

  return { root, parts, chassisMeshes, cableMeshes, loadedAssetIds };
}

// ---------------------------------------------------------------------------
// 2. REALISTIC CNC UNIBODY LAPTOP SCENE (LAZY GLB ASSEMBLY)
// ---------------------------------------------------------------------------
export async function buildLaptopSceneAsync(
  mats: HardwareMaterialLibrary,
  profile: LaptopProfile
): Promise<BuiltHardwareScene> {
  const root = new THREE.Group();
  const parts: ScenePartHandle[] = [];
  const chassisMeshes: THREE.Mesh[] = [];
  const cableMeshes: BuiltHardwareScene['cableMeshes'] = [];
  const loadedAssetIds: string[] = [];

  const isGaming = profile === 'gaming';
  const isUltra = profile === 'ultrabook';
  const bodyD = isGaming ? 2.84 : isUltra ? 2.36 : 2.58;

  const laptopAssetId = `laptop_${profile}`;
  const coolingAssetId = isGaming ? 'laptop_cooling_dual' : 'laptop_cooling_single';

  const jobs: Array<Promise<[string, THREE.Group]>> = [];
  const queue = (key: string, assetId: string) => {
    loadedAssetIds.push(assetId);
    jobs.push(loadHardwareGlb(assetId, mats).then((g) => [key, g]));
  };

  queue('chassis', laptopAssetId);
  queue('cpu', 'cpu_mobile_bga');
  queue('cooling', coolingAssetId);
  if (!isUltra) {
    queue('sodimm1', 'ram_sodimm');
    queue('sodimm2', 'ram_sodimm');
  }
  queue('nvme', 'nvme_m2_2280');
  queue('wifi', 'wifi_m2_2230');
  queue('battery', 'laptop_battery');

  const resolved = new Map<string, THREE.Group>(await Promise.all(jobs));

  let lidPivot: THREE.Group | undefined;

  // 1. CNC Deck, Hinged Display Lid, Internal Board, and Bottom Service Cover from GLB
  const laptopRoot = resolved.get('chassis');
  if (laptopRoot) {
    const deck = laptopRoot.getObjectByName('hw_laptop_deck');
    const pivot = laptopRoot.getObjectByName('hw_laptop_lid_pivot') as THREE.Group | undefined;
    const lid = laptopRoot.getObjectByName('hw_laptop_lid');
    const board = laptopRoot.getObjectByName('hw_laptop_board');
    const bottom = laptopRoot.getObjectByName('hw_laptop_bottom');

    if (deck) {
      root.add(deck);
      collectMeshes(deck, chassisMeshes);
      tagNodeHierarchy(deck, 'front_panel', 'CNC Aluminum Deck, Keyboard & I/O', 'هيكل الألومنيوم ولوحة المفاتيح والمنافذ');
      parts.push({
        componentId: 'front_panel',
        labelEn: 'Keyboard & I/O Deck',
        labelAr: 'لوحة المفاتيح والمنافذ',
        group: deck,
        basePosition: deck.position.clone(),
        explodeOffset: new THREE.Vector3(0, 0.58, 0),
        isChassisShell: true,
      });
    }

    if (pivot && lid) {
      root.add(pivot);
      lidPivot = pivot;
      tagNodeHierarchy(lid, 'laptop_display', 'Display Panel, Hinges & eDP', 'الشاشة والمفصلات وكابل eDP');
      parts.push({
        componentId: 'laptop_display',
        labelEn: 'Display & Hinges',
        labelAr: 'الشاشة والمفصلات',
        group: lid,
        basePosition: lid.position.clone(),
        explodeOffset: new THREE.Vector3(0, 0.85, -0.72),
      });
    }

    if (board) {
      root.add(board);
      tagNodeHierarchy(board, 'motherboard', 'Laptop System Board & Ribbons', 'اللوحة الأم للمحمول والكابلات');
      parts.push({
        componentId: 'motherboard',
        labelEn: 'Laptop Motherboard',
        labelAr: 'لوحة المحمول الأم',
        group: board,
        basePosition: board.position.clone(),
        explodeOffset: new THREE.Vector3(0, -0.36, 0),
      });
    }

    if (bottom) {
      root.add(bottom);
      tagNodeHierarchy(bottom, 'pc_case', 'Removable Bottom Cover', 'الغطاء السفلي القابل للفك');
      parts.push({
        componentId: 'laptop_bottom_cover',
        labelEn: 'Bottom Cover',
        labelAr: 'الغطاء السفلي',
        group: bottom,
        basePosition: bottom.position.clone(),
        explodeOffset: new THREE.Vector3(0, -1.78, 0),
        isRemovablePanel: true,
      });
    }
  }

  // 2. Soldered Mobile BGA CPU
  const cpu = resolved.get('cpu');
  if (cpu) {
    tagNodeHierarchy(cpu, 'cpu', 'Mobile CPU (BGA SoC)', 'معالج محمول (BGA)');
    cpu.rotation.z = Math.PI;
    cpu.position.set(0.22, 0.125, -0.44);
    root.add(cpu);
    parts.push({
      componentId: 'cpu',
      labelEn: 'Mobile CPU (BGA)',
      labelAr: 'معالج محمول (BGA)',
      group: cpu,
      basePosition: cpu.position.clone(),
      explodeOffset: new THREE.Vector3(0, -0.58, 0),
    });
  }

  // 3. Flattened Sintered Copper Heatpipes + Centrifugal Blowers
  const cooling = resolved.get('cooling');
  if (cooling) {
    tagNodeHierarchy(
      cooling,
      'laptop_cooling',
      isGaming ? 'Dual-Blower Sintered Copper Cooling' : 'Single-Blower Laptop Cooling',
      isGaming ? 'تبريد نحاسي مزدوج للمحمول' : 'نظام تبريد المحمول'
    );
    cooling.rotation.z = Math.PI;
    cooling.position.set(0, 0.132, -0.46);
    root.add(cooling);
    parts.push({
      componentId: 'laptop_cooling',
      labelEn: isGaming ? 'Dual-Blower Cooling' : 'Laptop Cooling',
      labelAr: isGaming ? 'تبريد مزدوج نحاسي' : 'تبريد المحمول',
      group: cooling,
      basePosition: cooling.position.clone(),
      explodeOffset: new THREE.Vector3(0, -0.96, -0.25),
    });
  }

  // 4. Memory: 2× Upgradeable SO-DIMM vs Soldered LPDDR5X Packages
  const ramGrp = new THREE.Group();
  if (isUltra) {
    for (let i = 0; i < 4; i++) {
      const chip = new THREE.Mesh(new THREE.BoxGeometry(0.18, 0.022, 0.23), mats.siliconDie);
      chip.position.set(0.32 + i * 0.22, 0.118, -0.24);
      ramGrp.add(chip);
    }
    tagNodeHierarchy(ramGrp, 'sodimm', 'Soldered LPDDR5X RAM', 'ذاكرة مدمجة ملحومة (LPDDR5X)');
  } else {
    const s1 = resolved.get('sodimm1');
    const s2 = resolved.get('sodimm2');
    if (s1 && s2) {
      s1.rotation.x = Math.PI;
      s1.position.set(0.68, 0.122, -0.04);
      s2.rotation.x = Math.PI;
      s2.position.set(0.68, 0.078, -0.04);
      ramGrp.add(s1, s2);
    }
    tagNodeHierarchy(ramGrp, 'sodimm', '2× Upgradeable SO-DIMM Slots', 'ذاكرة محمول (SO-DIMM)');
  }
  root.add(ramGrp);
  parts.push({
    componentId: 'sodimm',
    labelEn: isUltra ? 'Soldered LPDDR5X' : 'SO-DIMM RAM',
    labelAr: isUltra ? 'ذاكرة ملحومة (LPDDR)' : 'ذاكرة SO-DIMM',
    group: ramGrp,
    basePosition: new THREE.Vector3(0, 0, 0),
    explodeOffset: new THREE.Vector3(0.45, -0.82, 0.2),
  });

  // 5. M.2 NVMe SSD
  const nvme = resolved.get('nvme');
  if (nvme) {
    tagNodeHierarchy(
      nvme,
      'nvme_ssd',
      isUltra ? 'M.2 2230 NVMe SSD' : 'M.2 2280 NVMe SSD',
      isUltra ? 'قرص M.2 2230 NVMe' : 'قرص M.2 2280 NVMe'
    );
    nvme.rotation.x = Math.PI;
    nvme.position.set(-0.88, 0.116, 0.06);
    if (isUltra) nvme.scale.set(0.48, 1, 1);
    root.add(nvme);
    parts.push({
      componentId: 'nvme_ssd',
      labelEn: isUltra ? 'M.2 2230 NVMe SSD' : 'M.2 2280 NVMe SSD',
      labelAr: isUltra ? 'قرص M.2 2230 NVMe' : 'قرص M.2 2280 NVMe',
      group: nvme,
      basePosition: nvme.position.clone(),
      explodeOffset: new THREE.Vector3(-0.55, -0.82, 0.2),
    });
  }

  // 6. M.2 2230 Wi-Fi 6E / Bluetooth Card
  const wifi = resolved.get('wifi');
  if (wifi) {
    tagNodeHierarchy(wifi, 'wifi_card', 'M.2 2230 Wi-Fi 6E / BT Card', 'بطاقة Wi-Fi والبلوتوث');
    wifi.rotation.x = Math.PI;
    wifi.position.set(-1.35, 0.116, -0.32);
    root.add(wifi);
    parts.push({
      componentId: 'wifi_card',
      labelEn: 'Wi-Fi / BT Card',
      labelAr: 'بطاقة Wi-Fi والبلوتوث',
      group: wifi,
      basePosition: wifi.position.clone(),
      explodeOffset: new THREE.Vector3(-0.85, -0.75, -0.15),
    });
  }

  // 7. Multi-cell Li-Po Battery Pack
  const battery = resolved.get('battery');
  if (battery) {
    tagNodeHierarchy(battery, 'laptop_battery', '72Wh Multi-Cell Li-Po Battery', 'البطارية الداخلية Li-Po');
    battery.rotation.z = Math.PI;
    battery.scale.set(isGaming ? 1.12 : isUltra ? 0.92 : 1.0, 1, 1);
    battery.position.set(0, 0.135, bodyD * 0.25);
    root.add(battery);
    parts.push({
      componentId: 'laptop_battery',
      labelEn: 'Li-Po Battery',
      labelAr: 'البطارية الداخلية',
      group: battery,
      basePosition: battery.position.clone(),
      explodeOffset: new THREE.Vector3(0, -1.16, 0.52),
    });
  }

  root.position.y = 0.025;

  return { root, parts, lidPivot, chassisMeshes, cableMeshes, loadedAssetIds };
}

// ---------------------------------------------------------------------------
// 3. REALISTIC MOTHERBOARD EXPLORER SCENE (LAZY GLB ASSEMBLY)
// ---------------------------------------------------------------------------
export async function buildMotherboardExplorerSceneAsync(
  mats: HardwareMaterialLibrary,
  formFactor: MotherboardFormFactor
): Promise<BuiltHardwareScene> {
  const root = new THREE.Group();
  const parts: ScenePartHandle[] = [];
  const chassisMeshes: THREE.Mesh[] = [];
  const cableMeshes: BuiltHardwareScene['cableMeshes'] = [];

  const assetId =
    formFactor === 'Mini-ITX'
      ? 'motherboard_itx'
      : formFactor === 'Micro-ATX'
        ? 'motherboard_matx'
        : 'motherboard_atx';

  const board = await loadHardwareGlb(assetId, mats);
  board.position.set(0, 0.08, 0);
  root.add(board);

  const explodeMap: Record<string, THREE.Vector3> = {
    cpu: new THREE.Vector3(0, 0.58, 0),
    vrm: new THREE.Vector3(-0.36, 0.44, -0.26),
    ram: new THREE.Vector3(0.42, 0.48, 0),
    gpu: new THREE.Vector3(0, 0.36, 0.3),
    nvme_ssd: new THREE.Vector3(0, 0.52, 0.12),
    chipset: new THREE.Vector3(0.36, 0.46, 0.36),
    cmos_battery: new THREE.Vector3(0.1, 0.68, 0.1),
    bios_chip: new THREE.Vector3(0.26, 0.62, 0.2),
    front_panel: new THREE.Vector3(-0.56, 0.36, 0),
    atx_24pin: new THREE.Vector3(0.56, 0.4, -0.1),
    sata_ssd: new THREE.Vector3(0.56, 0.32, 0.26),
  };

  // Traverse to collect the top-level named hw_* sub-component groups inside the motherboard GLB
  const seen = new Set<string>();
  const registerDirectSubgroups = (node: THREE.Object3D) => {
    for (const child of node.children) {
      const cid = child.userData?.componentId as string | undefined;
      if (child.name && child.name.startsWith('hw_') && cid && !seen.has(cid)) {
        seen.add(cid);
        parts.push({
          componentId: cid,
          labelEn: (child.userData.labelEn as string) || cid,
          labelAr: (child.userData.labelAr as string) || cid,
          group: child,
          basePosition: child.position.clone(),
          explodeOffset: explodeMap[cid] ?? new THREE.Vector3(0, 0, 0),
        });
      } else {
        registerDirectSubgroups(child);
      }
    }
  };
  registerDirectSubgroups(board);

  // Educational Conceptual Data-Flow Bus Overlay
  const dataFlowGroup = new THREE.Group();
  const offX = formFactor === 'Mini-ITX' ? -0.1 : -0.2;
  const offZ = formFactor === 'Mini-ITX' ? 0.15 : -0.35;
  const cpuPos = new THREE.Vector3(offX, 0.36, offZ - 0.35);
  const ramPos = new THREE.Vector3(offX + 0.72, 0.36, offZ - 0.25);
  const pciePos = new THREE.Vector3(-0.38, 0.36, formFactor === 'Mini-ITX' ? 0.64 : 0.48);
  const nvmePos = new THREE.Vector3(-0.32, 0.36, (formFactor === 'Mini-ITX' ? 0.64 : 0.48) - 0.24);
  const chipPos = new THREE.Vector3(formFactor === 'Mini-ITX' ? 0.42 : 0.76, 0.36, formFactor === 'Mini-ITX' ? 0.4 : 0.96);
  const sataPos = new THREE.Vector3(formFactor === 'Mini-ITX' ? 0.8 : 1.15, 0.36, 0.45);

  dataFlowGroup.add(createFlowPipe([cpuPos, new THREE.Vector3((cpuPos.x + ramPos.x) / 2, 0.5, cpuPos.z), ramPos], 0.032, mats.dataFlowCpuRam));
  dataFlowGroup.add(createFlowPipe([cpuPos, new THREE.Vector3(cpuPos.x - 0.1, 0.54, (cpuPos.z + pciePos.z) / 2), pciePos], 0.036, mats.dataFlowCpuGpu));
  dataFlowGroup.add(createFlowPipe([cpuPos, new THREE.Vector3(cpuPos.x, 0.46, nvmePos.z), nvmePos], 0.025, mats.dataFlowCpuGpu));
  dataFlowGroup.add(createFlowPipe([cpuPos, new THREE.Vector3(0.3, 0.58, 0.2), chipPos], 0.03, mats.dataFlowChipset));
  dataFlowGroup.add(createFlowPipe([chipPos, new THREE.Vector3(chipPos.x + 0.2, 0.44, (chipPos.z + sataPos.z) / 2), sataPos], 0.022, mats.dataFlowChipset));

  dataFlowGroup.visible = false;
  root.add(dataFlowGroup);

  return { root, parts, dataFlowGroup, chassisMeshes, cableMeshes, loadedAssetIds: [assetId] };
}

// ---------------------------------------------------------------------------
// 4. ISOLATED 360° COMPONENT INSPECTION SCENE (LAZY GLB)
// ---------------------------------------------------------------------------
const ISOLATED_MESH_MAP: Record<string, { assetId: string; scale: number; rotY?: number; rotX?: number }> = {
  cpu: { assetId: 'cpu_desktop', scale: 3.6, rotY: 0 },
  cpu_pga: { assetId: 'cpu_desktop_pga', scale: 3.6, rotY: 0 },
  cpu_bga: { assetId: 'cpu_mobile_bga', scale: 3.6, rotY: 0 },
  laptop_cpu: { assetId: 'cpu_mobile_bga', scale: 3.6, rotY: 0 },
  ram: { assetId: 'ram_ddr5', scale: 1.9, rotY: Math.PI / 2 },
  ram_ddr4: { assetId: 'ram_ddr4', scale: 1.9, rotY: Math.PI / 2 },
  ram_ddr5: { assetId: 'ram_ddr5', scale: 1.9, rotY: Math.PI / 2 },
  ram_ddr5_bare: { assetId: 'ram_ddr5_bare', scale: 1.9, rotY: Math.PI / 2 },
  sodimm: { assetId: 'ram_sodimm', scale: 2.9, rotY: 0 },
  gpu: { assetId: 'gpu_triple_fan', scale: 1.18, rotY: 0 },
  cpu_cooler: { assetId: 'cooler_dual_tower', scale: 1.85, rotY: -0.35 },
  aio_cooler: { assetId: 'cooler_aio_240', scale: 1.15, rotY: 0 },
  psu: { assetId: 'psu_modular', scale: 1.32, rotY: 0 },
  nvme_ssd: { assetId: 'nvme_m2_2280', scale: 2.75, rotY: 0 },
  sata_ssd: { assetId: 'sata_ssd_25', scale: 2.05, rotY: 0 },
  hdd: { assetId: 'hdd_35', scale: 1.48, rotY: 0 },
  case_fans: { assetId: 'case_fan_120', scale: 2.05, rotY: 0 },
  wifi_card: { assetId: 'wifi_m2_2230', scale: 4.3, rotY: 0 },
  laptop_battery: { assetId: 'laptop_battery', scale: 1.02, rotY: 0 },
  laptop_cooling: { assetId: 'laptop_cooling_dual', scale: 1.02, rotY: 0 },
  motherboard_itx: { assetId: 'motherboard_itx', scale: 1.12, rotY: 0 },
  pc_case: { assetId: 'desktop_mid_tower', scale: 0.56, rotY: 0 },
  laptop_display: { assetId: 'laptop_business', scale: 0.74, rotY: 0 },
};

const TEARDOWN_OFFSETS: Record<string, THREE.Vector3> = {
  // GPU 4-layer vertical teardown (framed cleanly at 100%)
  td_gpu_backplate: new THREE.Vector3(0, 0.36, 0),
  td_gpu_pcb: new THREE.Vector3(0, 0.11, 0),
  td_gpu_heatsink: new THREE.Vector3(0, -0.14, 0),
  td_gpu_shroud: new THREE.Vector3(0, -0.4, 0),
  // CPU Educational IHS delid cutaway
  td_cpu_ihs: new THREE.Vector3(0, 0.16, 0),
  td_cpu_die: new THREE.Vector3(0, 0.04, 0),
  // RAM Heatspreader lateral separation
  td_ram_spreader_l: new THREE.Vector3(-0.2, 0, 0),
  td_ram_spreader_r: new THREE.Vector3(0.2, 0, 0),
  td_ram_spine: new THREE.Vector3(0, 0.15, 0),
  // NVMe Thermal label shield lift
  td_nvme_shield: new THREE.Vector3(0, 0.14, 0),
  // HDD Internal Platter / Actuator Educational Cutaway (cover clearly visible above platters)
  td_hdd_cover: new THREE.Vector3(0, 0.42, 0),
  td_hdd_platters: new THREE.Vector3(0, 0.1, 0),
  td_hdd_actuator: new THREE.Vector3(-0.1, 0.16, 0.06),
  td_hdd_pcb: new THREE.Vector3(0, -0.18, 0),
};

export async function buildIsolatedComponentSceneAsync(
  mats: HardwareMaterialLibrary,
  meshKey: string
): Promise<BuiltHardwareScene> {
  const root = new THREE.Group();
  const cfg = ISOLATED_MESH_MAP[meshKey] ?? { assetId: 'motherboard_atx', scale: 0.78 };
  const model = await loadHardwareGlb(cfg.assetId, mats);
  model.scale.setScalar(cfg.scale);
  if (cfg.rotY) model.rotation.y = cfg.rotY;
  if (cfg.rotX) model.rotation.x = cfg.rotX;

  // Center bounding box cleanly above studio turntable plane
  const box = new THREE.Box3().setFromObject(model);
  const center = new THREE.Vector3();
  box.getCenter(center);
  model.position.x -= center.x;
  model.position.z -= center.z;
  model.position.y -= box.min.y - 0.42;

  root.add(model);

  const teardownLayers: TeardownLayerHandle[] = [];
  model.traverse((obj) => {
    if (obj.name && TEARDOWN_OFFSETS[obj.name]) {
      teardownLayers.push({
        name: obj.name,
        node: obj,
        basePosition: obj.position.clone(),
        explodeOffset: TEARDOWN_OFFSETS[obj.name].clone(),
      });
    }
  });

  const parts: ScenePartHandle[] = [
    {
      componentId: meshKey,
      labelEn: (model.userData.labelEn as string) || meshKey,
      labelAr: (model.userData.labelAr as string) || meshKey,
      group: model,
      basePosition: model.position.clone(),
      explodeOffset: new THREE.Vector3(0, 0, 0),
    },
  ];

  return {
    root,
    parts,
    teardownLayers,
    chassisMeshes: [],
    cableMeshes: [],
    loadedAssetIds: [cfg.assetId],
  };
}
