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
  isInternalLaptopBay?: boolean;
  isLaptopDeck?: boolean;
  cableEndpoints?: [string, string];
}

export interface SceneLoadOptions {
  maxAnisotropy?: number;
  isSoftwareGl?: boolean;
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

function createSemanticHitZone(
  name: string,
  componentId: string,
  labelEn: string,
  labelAr: string,
  size: [number, number, number],
  pos: [number, number, number]
): THREE.Group {
  const grp = new THREE.Group();
  grp.name = name;
  grp.position.set(pos[0], pos[1], pos[2]);
  const hitMat = new THREE.MeshBasicMaterial({
    color: 0x38bdf8,
    transparent: true,
    opacity: 0.0,
    depthWrite: false,
    colorWrite: false,
  });
  const hitMesh = new THREE.Mesh(new THREE.BoxGeometry(size[0], size[1], size[2]), hitMat);
  hitMesh.castShadow = false;
  hitMesh.receiveShadow = false;
  grp.add(hitMesh);
  tagNodeHierarchy(grp, componentId, labelEn, labelAr);
  return grp;
}

// ---------------------------------------------------------------------------
// 1. REALISTIC DESKTOP PC SCENE (EXTERNAL PBR GLB ASSEMBLY)
// ---------------------------------------------------------------------------
export async function buildDesktopPcSceneAsync(
  mats: HardwareMaterialLibrary,
  coolerType: DesktopCoolerType,
  visibleOnlyStepComponentIds?: string[] | null,
  loadOptions?: SceneLoadOptions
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
    jobs.push(loadHardwareGlb(assetId, mats, loadOptions).then((g) => [key, g]));
  };

  queue('chassis', 'desktop_mid_tower');
  if (allow('motherboard')) queue('motherboard', 'motherboard_atx');
  if (allow('cpu')) queue('cpu', 'cpu_desktop');
  if (allow('cpu_cooler')) queue('cooler', coolerType === 'liquid' ? 'cooler_aio_240' : 'cooler_dual_tower');
  if (allow('ram')) queue('ram', 'ram_ddr5');
  if (allow('nvme_ssd')) queue('nvme', 'nvme_m2_2280');
  if (allow('gpu')) queue('gpu', 'gpu_triple_fan');
  if (allow('psu')) queue('psu', 'psu_modular');
  if (allow('sata_ssd')) queue('sata', 'sata_ssd_25');
  if (allow('hdd')) queue('hdd', 'hdd_35');

  const resolved = new Map<string, THREE.Group>(await Promise.all(jobs));

  // 1. Mid-Tower Airflow Chassis + Tempered Glass Side Panel + Factory-Mounted Case Fans
  const chassisRoot = resolved.get('chassis');
  if (chassisRoot) {
    const shell = chassisRoot.getObjectByName('hw_pc_case_shell') || chassisRoot;
    const panel = chassisRoot.getObjectByName('hw_pc_case_panel');
    const builtInFans = chassisRoot.getObjectByName('hw_pc_case_fans');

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
      explodeOffset: new THREE.Vector3(0, 0, -0.48),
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

    if (builtInFans && allow('case_fans')) {
      root.add(builtInFans);
      tagNodeHierarchy(builtInFans, 'case_fans', '120mm PWM Case Fans (3× Intake + 1× Exhaust)', 'مراوح الصندوق PWM');
      parts.push({
        componentId: 'case_fans',
        labelEn: 'Case Fans',
        labelAr: 'مراوح التبريد',
        group: builtInFans,
        basePosition: builtInFans.position.clone(),
        explodeOffset: new THREE.Vector3(1.05, 0.2, 0.35),
      });
    }
  }

  // 2. Full ATX Motherboard (mounted on brass standoffs at Z=-0.78, Rear I/O flush at X=-2.20)
  const mb = resolved.get('motherboard');
  if (mb) {
    tagNodeHierarchy(mb, 'motherboard', 'Motherboard (ATX)', 'اللوحة الأم (ATX)');
    mb.rotation.x = Math.PI / 2;
    mb.position.set(-0.84, 2.94, -0.78);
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

  // 3. Desktop LGA CPU seated directly over the ATX socket landmark
  const cpu = resolved.get('cpu');
  if (cpu) {
    tagNodeHierarchy(cpu, 'cpu', 'Desktop CPU (LGA)', 'المعالج (CPU)');
    cpu.rotation.x = Math.PI / 2;
    cpu.position.set(-0.88, 3.635, -0.66);
    root.add(cpu);
    parts.push({
      componentId: 'cpu',
      labelEn: 'CPU',
      labelAr: 'المعالج (CPU)',
      group: cpu,
      basePosition: cpu.position.clone(),
      explodeOffset: new THREE.Vector3(0, 0.24, 1.15),
    });
  }

  // 4. Tower CPU Air Cooler or 240mm AIO Liquid Cooler
  const cooler = resolved.get('cooler');
  if (cooler) {
    tagNodeHierarchy(
      cooler,
      'cpu_cooler',
      coolerType === 'liquid' ? '240mm AIO Liquid Cooler' : 'Tower CPU Air Cooler',
      coolerType === 'liquid' ? 'مبرد مائي 240mm (AIO)' : 'مبرد المعالج الهوائي البرجي'
    );
    if (coolerType === 'liquid') {
      // Mount 240mm AIO radiator flush along top interior roof with tubing curving neatly onto CPU socket above GPU
      cooler.rotation.set(Math.PI / 2, 0, 0);
      cooler.scale.setScalar(0.58);
      cooler.position.set(-0.94, 4.30, -0.54);
    } else {
      // XYZ Euler (PI/2, PI/2, 0) maps local +Y (copper heatpipe tips) -> +Z (toward glass) & local +Z (fan) -> +X (front intake)
      cooler.rotation.order = 'XYZ';
      cooler.rotation.set(Math.PI / 2, Math.PI / 2, 0);
      cooler.scale.setScalar(0.92);
      cooler.position.set(-0.88, 3.635, -0.62);
    }
    root.add(cooler);
    parts.push({
      componentId: 'cpu_cooler',
      labelEn: coolerType === 'liquid' ? 'AIO Liquid Cooler' : 'CPU Air Cooler',
      labelAr: coolerType === 'liquid' ? 'مبرد مائي (AIO)' : 'مبرد المعالج الهوائي',
      group: cooler,
      basePosition: cooler.position.clone(),
      explodeOffset: new THREE.Vector3(0, 0.62, 1.85),
    });
  }

  // 5. Dual-Channel DDR5 RAM Kit (2 matched sticks seated in DIMM A2 & B2)
  const ram = resolved.get('ram');
  if (ram) {
    tagNodeHierarchy(ram, 'ram', 'DDR5 RAM (Dual Channel)', 'الذاكرة العشوائية DDR5');
    ram.rotation.x = Math.PI / 2;
    ram.position.set(-0.1, 3.64, -0.62);
    root.add(ram);
    parts.push({
      componentId: 'ram',
      labelEn: 'RAM (DDR5)',
      labelAr: 'ذاكرة RAM',
      group: ram,
      basePosition: ram.position.clone(),
      explodeOffset: new THREE.Vector3(0.45, 0.32, 1.5),
    });
  }

  // 6. M.2 2280 NVMe SSD (seated in primary M.2_1 slot directly above PCIe x16)
  const nvme = resolved.get('nvme');
  if (nvme) {
    tagNodeHierarchy(nvme, 'nvme_ssd', 'M.2 2280 NVMe SSD', 'قرص M.2 NVMe SSD');
    nvme.rotation.x = Math.PI / 2;
    nvme.position.set(-1.14, 2.9, -0.63);
    root.add(nvme);
    parts.push({
      componentId: 'nvme_ssd',
      labelEn: 'M.2 NVMe SSD',
      labelAr: 'قرص M.2 NVMe',
      group: nvme,
      basePosition: nvme.position.clone(),
      explodeOffset: new THREE.Vector3(0, -0.05, 1.45),
    });
  }

  // 7. Dedicated Triple-Fan GPU (PCIe fingers at Z=-0.67, rear bracket flush at X=-2.15)
  const gpu = resolved.get('gpu');
  if (gpu) {
    tagNodeHierarchy(gpu, 'gpu', 'Dedicated Triple-Fan GPU', 'بطاقة الرسوميات (GPU)');
    gpu.position.set(-0.56, 2.38, -0.05);
    root.add(gpu);
    parts.push({
      componentId: 'gpu',
      labelEn: 'Dedicated GPU',
      labelAr: 'بطاقة الرسوميات (GPU)',
      group: gpu,
      basePosition: gpu.position.clone(),
      explodeOffset: new THREE.Vector3(0.2, -0.22, 1.8),
    });
  }

  // 8. Modular ATX PSU (rotated inside lower PSU shroud, cables tucking toward +X)
  const psu = resolved.get('psu');
  if (psu) {
    tagNodeHierarchy(psu, 'psu', '850W 80+ Gold Modular PSU', 'مزود الطاقة (PSU)');
    psu.rotation.y = Math.PI / 2;
    psu.scale.setScalar(0.88);
    psu.position.set(-1.32, 0.14, -0.04);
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

  // 9. 2.5" SATA SSD mounted on right motherboard-tray bulkhead
  const sata = resolved.get('sata');
  if (sata) {
    tagNodeHierarchy(sata, 'sata_ssd', '2.5" SATA III SSD', 'قرص 2.5" SATA SSD');
    sata.rotation.x = Math.PI / 2;
    sata.position.set(1.06, 2.28, -0.78);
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

  // 10. 3.5" Mechanical HDD in lower front drive cage
  const hdd = resolved.get('hdd');
  if (hdd) {
    tagNodeHierarchy(hdd, 'hdd', '3.5" Mechanical HDD', 'قرص ميكانيكي (HDD)');
    hdd.rotation.y = Math.PI / 2;
    hdd.scale.setScalar(0.92);
    hdd.position.set(1.16, 0.22, 0.02);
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

  // 11. Combed Braided Sleeved Cables (24-pin ATX, 8-pin EPS, GPU Power, SATA Data)
  if (allow('atx_24pin')) {
    const cablesGrp = new THREE.Group();

    // 24-pin ATX routing from PSU shroud through cable grommet to ATX board right edge (X=+0.36)
    addCombedCable(
      cablesGrp,
      [
        new THREE.Vector3(-0.4, 0.65, -0.35),
        new THREE.Vector3(0.45, 0.98, -0.78),
        new THREE.Vector3(0.62, 2.75, -0.76),
        new THREE.Vector3(0.54, 3.25, -0.66),
        new THREE.Vector3(0.34, 3.25, -0.62),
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

    // 8-pin EPS CPU Power routing up top-left corner of ATX board
    addCombedCable(
      cablesGrp,
      [
        new THREE.Vector3(-0.48, 0.72, -0.55),
        new THREE.Vector3(-1.45, 2.25, -0.84),
        new THREE.Vector3(-1.68, 4.18, -0.78),
        new THREE.Vector3(-1.54, 4.32, -0.64),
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

    // 12V-2x6 GPU Power sweeping cleanly from PSU shroud to GPU edge
    addCombedCable(
      cablesGrp,
      [
        new THREE.Vector3(-0.18, 1.12, 0.36),
        new THREE.Vector3(0.18, 1.65, 0.72),
        new THREE.Vector3(0.16, 2.28, 0.74),
        new THREE.Vector3(0.06, 2.48, 0.64),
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

    // Flat SATA Data Cable connecting chipset SATA ports to bulkhead 2.5" SSD
    const sataCurve = createFlowPipe(
      [
        new THREE.Vector3(0.36, 2.02, -0.66),
        new THREE.Vector3(0.74, 2.04, -0.74),
        new THREE.Vector3(0.98, 1.98, -0.74),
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
// 2. REALISTIC LAPTOP SCENE (EXTERNAL CLAMSHELL GLB + SERVICEABLE INTERNAL BAY)
// ---------------------------------------------------------------------------
export async function buildLaptopSceneAsync(
  mats: HardwareMaterialLibrary,
  profile: LaptopProfile,
  loadOptions?: SceneLoadOptions
): Promise<BuiltHardwareScene> {
  const root = new THREE.Group();
  const parts: ScenePartHandle[] = [];
  const chassisMeshes: THREE.Mesh[] = [];
  const cableMeshes: BuiltHardwareScene['cableMeshes'] = [];
  const loadedAssetIds: string[] = [];

  const isGaming = profile === 'gaming';
  const isUltra = profile === 'ultrabook';

  const laptopAssetId = `laptop_${profile}`;
  const boardAssetId = `laptop_board_${profile}`;
  const coolingAssetId = isGaming ? 'laptop_cooling_dual' : 'laptop_cooling_single';

  const jobs: Array<Promise<[string, THREE.Group]>> = [];
  const queue = (key: string, assetId: string) => {
    loadedAssetIds.push(assetId);
    jobs.push(loadHardwareGlb(assetId, mats, loadOptions).then((g) => [key, g]));
  };

  queue('chassis', laptopAssetId);
  queue('internalBay', 'laptop_internal_bay');
  queue('profileBoard', boardAssetId);
  queue('cpu', 'cpu_mobile_bga');
  queue('cooling', coolingAssetId);
  if (!isUltra) {
    queue('sodimm1', 'ram_sodimm');
    queue('sodimm2', 'ram_sodimm');
  }
  queue('nvme', 'nvme_m2_2280');
  queue('wifi', 'wifi_m2_2230');
  queue('battery', 'framework13_battery');
  if (isGaming) {
    queue('expansionBay', 'framework16_expansion_bay');
  }

  const resolved = new Map<string, THREE.Group>(await Promise.all(jobs));

  let lidPivot: THREE.Group | undefined;

  // Scale internal service bay to nest cleanly inside each external laptop profile
  const bayScaleX = isGaming ? 1.02 : isUltra ? 0.78 : 0.84;
  const bayScaleZ = isGaming ? 1.04 : isUltra ? 0.8 : 0.85;
  const bayYOffset = isGaming ? 0.04 : isUltra ? 0.0 : 0.02;

  // 1. Externally Authored Laptop Deck & Hinged Display Lid
  const laptopRoot = resolved.get('chassis');
  if (laptopRoot) {
    const deck = laptopRoot.getObjectByName('hw_laptop_deck');
    const pivot = laptopRoot.getObjectByName('hw_laptop_lid_pivot') as THREE.Group | undefined;
    const lid = laptopRoot.getObjectByName('hw_laptop_lid');

    if (deck) {
      root.add(deck);
      collectMeshes(deck, chassisMeshes);
      tagNodeHierarchy(deck, 'front_panel', 'Laptop Deck, Keyboard & I/O Ports', 'هيكل المحمول ولوحة المفاتيح والمنافذ');
      parts.push({
        componentId: 'front_panel',
        labelEn: 'Keyboard & I/O Deck',
        labelAr: 'لوحة المفاتيح والمنافذ',
        group: deck,
        basePosition: deck.position.clone(),
        explodeOffset: new THREE.Vector3(0, 0.58, 0),
        isChassisShell: true,
        isLaptopDeck: true,
      });
    }

    if (pivot && lid) {
      // External vinish.dev lid geometry stands upright (+Y) at rotation.x = 0 (90 deg open),
      // so offsetDeg = 90 maps lidAngle 0 -> closed flat, 90 -> upright, 112 -> open ergonomic angle
      pivot.userData.lidAngleOffsetDeg = 90;
      pivot.userData.baseY = pivot.position.y;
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
  }

  // 2. Serviceable Internal Bay (Profile-Specific Irregular OEM-Reference Mainboard + Removable Bottom Service Cover)
  const profileBoard = resolved.get('profileBoard');
  const bayRoot = resolved.get('internalBay');
  const boardObj = profileBoard || bayRoot?.getObjectByName('hw_laptop_board');
  const bottom = bayRoot?.getObjectByName('hw_laptop_bottom');

  if (boardObj) {
    // Profile boards are authored to profile-accurate footprints; gently fit inside the external shell cavity
    const boardFitX = isGaming ? 1.02 : isUltra ? 0.96 : 0.98;
    const boardFitZ = isGaming ? 1.04 : isUltra ? 0.96 : 0.98;
    boardObj.scale.set(boardFitX, 1, boardFitZ);
    boardObj.position.y += bayYOffset;
    root.add(boardObj);
    const boardLabelEn = isGaming
      ? '16" Gaming Mainboard (Dual-Fan Cutout + dGPU)'
      : isUltra
        ? '13.5" Ultrabook L-Shaped HDI Logic Board'
        : '14" Modular Business Mainboard (Framework-Class)';
    const boardLabelAr = isGaming
      ? 'اللوحة الأم للمحمول (ألعاب — تبريد مزدوج + dGPU)'
      : isUltra
        ? 'لوحة منطق Ultrabook المدمجة (حرف L)'
        : 'اللوحة الأم للمحمول (أعمال معيارية)';
    tagNodeHierarchy(boardObj, 'motherboard', boardLabelEn, boardLabelAr);
    parts.push({
      componentId: 'motherboard',
      labelEn: isGaming ? 'Gaming Mainboard + dGPU' : isUltra ? 'Ultrabook HDI Board' : 'Modular Laptop Mainboard',
      labelAr: isGaming ? 'لوحة الألعاب + معالج رسومي' : isUltra ? 'لوحة Ultrabook المدمجة' : 'لوحة المحمول المعيارية',
      group: boardObj,
      basePosition: boardObj.position.clone(),
      explodeOffset: new THREE.Vector3(0, -0.36, 0),
      isInternalLaptopBay: true,
    });
  }

  if (bottom) {
    bottom.scale.set(bayScaleX, 1, bayScaleZ);
    bottom.position.y += bayYOffset - 0.008;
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
      isInternalLaptopBay: true,
    });
  }

  // 3. Soldered Mobile BGA CPU
  const cpu = resolved.get('cpu');
  if (cpu) {
    tagNodeHierarchy(cpu, 'cpu', 'Mobile CPU (BGA SoC)', 'معالج محمول (BGA)');
    cpu.rotation.z = Math.PI;
    cpu.scale.setScalar(Math.min(bayScaleX, bayScaleZ));
    cpu.position.set(0.22 * bayScaleX, 0.12 + bayYOffset, -0.44 * bayScaleZ);
    root.add(cpu);
    parts.push({
      componentId: 'cpu',
      labelEn: 'Mobile CPU (BGA)',
      labelAr: 'معالج محمول (BGA)',
      group: cpu,
      basePosition: cpu.position.clone(),
      explodeOffset: new THREE.Vector3(0, -0.58, 0),
      isInternalLaptopBay: true,
    });
  }

  // 4. Flattened Sintered Copper Heatpipes + Centrifugal Blowers
  const cooling = resolved.get('cooling');
  if (cooling) {
    tagNodeHierarchy(
      cooling,
      'laptop_cooling',
      isGaming ? 'Dual-Blower Sintered Copper Cooling' : 'Single-Blower Laptop Cooling',
      isGaming ? 'تبريد نحاسي مزدوج للمحمول' : 'نظام تبريد المحمول'
    );
    cooling.rotation.z = Math.PI;
    cooling.scale.set(bayScaleX, 1, bayScaleZ);
    cooling.position.set(0, 0.128 + bayYOffset, -0.46 * bayScaleZ);
    root.add(cooling);
    parts.push({
      componentId: 'laptop_cooling',
      labelEn: isGaming ? 'Dual-Blower Cooling' : 'Laptop Cooling',
      labelAr: isGaming ? 'تبريد مزدوج نحاسي' : 'تبريد المحمول',
      group: cooling,
      basePosition: cooling.position.clone(),
      explodeOffset: new THREE.Vector3(0, -0.96, -0.25),
      isInternalLaptopBay: true,
    });
  }

  // 5. Memory: 2× Upgradeable SO-DIMM vs Soldered LPDDR5X Packages
  const ramGrp = new THREE.Group();
  if (isUltra) {
    for (let i = 0; i < 4; i++) {
      const chip = new THREE.Mesh(new THREE.BoxGeometry(0.15, 0.022, 0.19), mats.siliconDie);
      chip.position.set((0.32 + i * 0.21) * bayScaleX, 0.115 + bayYOffset, -0.22 * bayScaleZ);
      ramGrp.add(chip);
    }
    tagNodeHierarchy(ramGrp, 'sodimm', 'Soldered LPDDR5X RAM', 'ذاكرة مدمجة ملحومة (LPDDR5X)');
  } else {
    const s1 = resolved.get('sodimm1');
    const s2 = resolved.get('sodimm2');
    if (s1 && s2) {
      s1.rotation.x = Math.PI;
      s1.scale.setScalar(bayScaleX);
      s1.position.set(0.68 * bayScaleX, 0.118 + bayYOffset, -0.04 * bayScaleZ);
      s2.rotation.x = Math.PI;
      s2.scale.setScalar(bayScaleX);
      s2.position.set(0.68 * bayScaleX, 0.076 + bayYOffset, -0.04 * bayScaleZ);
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
    isInternalLaptopBay: true,
  });

  // 6. M.2 NVMe SSD (external vinish.dev M.2 2280 asset scaled to laptop M.2 bay)
  const nvme = resolved.get('nvme');
  if (nvme) {
    tagNodeHierarchy(
      nvme,
      'nvme_ssd',
      isUltra ? 'M.2 2230 NVMe SSD' : 'M.2 2280 NVMe SSD',
      isUltra ? 'قرص M.2 2230 NVMe' : 'قرص M.2 2280 NVMe'
    );
    nvme.rotation.x = Math.PI;
    nvme.position.set(-0.84 * bayScaleX, 0.115 + bayYOffset, 0.06 * bayScaleZ);
    nvme.scale.set(isUltra ? 0.44 : 0.92 * bayScaleX, 0.72, 0.92 * bayScaleZ);
    root.add(nvme);
    parts.push({
      componentId: 'nvme_ssd',
      labelEn: isUltra ? 'M.2 2230 NVMe SSD' : 'M.2 2280 NVMe SSD',
      labelAr: isUltra ? 'قرص M.2 2230 NVMe' : 'قرص M.2 2280 NVMe',
      group: nvme,
      basePosition: nvme.position.clone(),
      explodeOffset: new THREE.Vector3(-0.55, -0.82, 0.2),
      isInternalLaptopBay: true,
    });
  }

  // 7. M.2 2230 Wi-Fi 6E / Bluetooth Card
  const wifi = resolved.get('wifi');
  if (wifi) {
    tagNodeHierarchy(wifi, 'wifi_card', 'M.2 2230 Wi-Fi 6E / BT Card', 'بطاقة Wi-Fi والبلوتوث');
    wifi.rotation.x = Math.PI;
    wifi.scale.setScalar(bayScaleX * 0.94);
    wifi.position.set(-1.18 * bayScaleX, 0.115 + bayYOffset, -0.30 * bayScaleZ);
    root.add(wifi);
    parts.push({
      componentId: 'wifi_card',
      labelEn: 'Wi-Fi / BT Card',
      labelAr: 'بطاقة Wi-Fi والبلوتوث',
      group: wifi,
      basePosition: wifi.position.clone(),
      explodeOffset: new THREE.Vector3(-0.85, -0.75, -0.15),
      isInternalLaptopBay: true,
    });
  }

  // 8. Official Framework Laptop 13 Multi-Cell Li-Po Battery Pack (Verified OEM CAD — CC BY 4.0)
  const battery = resolved.get('battery');
  if (battery) {
    tagNodeHierarchy(
      battery,
      'laptop_battery',
      'Framework 13 Li-Po Battery Pack (Verified OEM CAD)',
      'بطارية Li-Po أصلية (مرجع Framework CAD)'
    );
    battery.rotation.z = Math.PI;
    // Official Framework 13 battery is 240 x 7.6 x 100.6 mm (2.40 x 0.076 x 1.006 units)
    const battScaleX = isGaming ? 1.05 : isUltra ? 0.84 : 0.94;
    const battScaleZ = isGaming ? 0.92 : isUltra ? 0.72 : 0.82;
    battery.scale.set(battScaleX, isUltra ? 0.76 : 1.0, battScaleZ);
    battery.position.set(0, 0.132 + bayYOffset, (isUltra ? 0.56 : 0.65) * bayScaleZ);
    root.add(battery);
    parts.push({
      componentId: 'laptop_battery',
      labelEn: 'Li-Po Battery (OEM CAD)',
      labelAr: 'البطارية الداخلية (CAD أصلي)',
      group: battery,
      basePosition: battery.position.clone(),
      explodeOffset: new THREE.Vector3(0, -1.16, 0.52),
      isInternalLaptopBay: true,
    });
  }

  // 9. Gaming Profile Exclusive: Official Framework Laptop 16 Expansion Bay Dual M.2 SSD Module (Verified OEM CAD — CC BY 4.0)
  const expansionBay = resolved.get('expansionBay');
  if (expansionBay && isGaming) {
    tagNodeHierarchy(
      expansionBay,
      'nvme_ssd',
      'Framework 16 Expansion Bay Dual-SSD Module (Verified OEM CAD)',
      'وحدة توسعة Framework 16 ثنائية M.2 SSD (CAD أصلي)'
    );
    // Flip underside-facing (-Y) and seat neatly in rear Expansion Bay interposer cavity
    expansionBay.rotation.z = Math.PI;
    expansionBay.scale.set(0.84, 1.0, 0.76);
    expansionBay.position.set(0.0, 0.124 + bayYOffset, -0.87 * bayScaleZ);
    root.add(expansionBay);
    parts.push({
      componentId: 'nvme_ssd',
      labelEn: 'Expansion Bay Dual-SSD (OEM CAD)',
      labelAr: 'وحدة توسعة M.2 المزدوجة (CAD أصلي)',
      group: expansionBay,
      basePosition: expansionBay.position.clone(),
      explodeOffset: new THREE.Vector3(0, -0.78, -0.64),
      isInternalLaptopBay: true,
    });
  }

  root.position.y = 0.02;

  return { root, parts, lidPivot, chassisMeshes, cableMeshes, loadedAssetIds };
}

// ---------------------------------------------------------------------------
// 3. REALISTIC MOTHERBOARD EXPLORER SCENE (EXTERNAL ATX GLB + INTERACTIVE ZONES)
// ---------------------------------------------------------------------------
export async function buildMotherboardExplorerSceneAsync(
  mats: HardwareMaterialLibrary,
  formFactor: MotherboardFormFactor,
  loadOptions?: SceneLoadOptions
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

  const board = await loadHardwareGlb(assetId, mats, loadOptions);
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

  // Traverse to collect top-level named hw_* sub-component groups inside CAD boards (Micro-ATX / Mini-ITX)
  const seen = new Set<string>();
  const registerDirectSubgroups = (node: THREE.Object3D) => {
    for (const child of node.children) {
      const cid = child.userData?.componentId as string | undefined;
      if (
        child.name &&
        child.name.startsWith('hw_') &&
        child.name !== 'hw_motherboard_root' &&
        cid &&
        !seen.has(cid)
      ) {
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

  // For the externally authored ATX motherboard (single multi-material mesh), attach
  // calibrated semantic interactive zones at the verified physical ATX landmarks.
  if (parts.length === 0) {
    tagNodeHierarchy(board, 'motherboard', 'ATX Motherboard PCB', 'اللوحة الأم (ATX)');
    const atxZones: Array<{
      name: string;
      cid: string;
      en: string;
      ar: string;
      size: [number, number, number];
      pos: [number, number, number];
    }> = [
      { name: 'hw_mb_cpu', cid: 'cpu', en: 'CPU Socket (LGA)', ar: 'مقبس المعالج (CPU Socket)', size: [0.58, 0.22, 0.62], pos: [-0.04, 0.2, -0.69] },
      { name: 'hw_mb_vrm', cid: 'vrm', en: 'VRM Power Delivery & Heatsinks', ar: 'دائرة تنظيم الجهد (VRM)', size: [0.42, 0.38, 1.05], pos: [-0.62, 0.28, -0.78] },
      { name: 'hw_mb_ram', cid: 'ram', en: '4× DDR5 DIMM Slots', ar: 'فتحات الذاكرة DIMM', size: [0.64, 0.42, 1.44], pos: [0.74, 0.28, -0.7] },
      { name: 'hw_mb_pcie', cid: 'gpu', en: 'PCIe x16 Primary Slot', ar: 'فتحة PCIe x16 الرئيسية', size: [1.18, 0.2, 0.26], pos: [-0.46, 0.19, 0.28] },
      { name: 'hw_mb_nvme', cid: 'nvme_ssd', en: 'M.2 NVMe Slot & Shield', ar: 'فتحة M.2 NVMe', size: [0.95, 0.16, 0.28], pos: [-0.42, 0.18, 0.68] },
      { name: 'hw_mb_chipset', cid: 'chipset', en: 'Chipset (PCH) Heatsink', ar: 'شريحة اللوحة الأم (Chipset)', size: [0.72, 0.22, 0.68], pos: [0.58, 0.2, 0.96] },
      { name: 'hw_mb_cmos', cid: 'cmos_battery', en: 'CR2032 CMOS Battery', ar: 'بطارية CMOS (CR2032)', size: [0.28, 0.16, 0.28], pos: [-0.85, 0.17, -0.06] },
      { name: 'hw_mb_io', cid: 'front_panel', en: 'Rear I/O Shield & Ports', ar: 'منافذ الإدخال والإخراج الخلفية', size: [0.36, 0.48, 1.46], pos: [-1.18, 0.3, -0.68] },
      { name: 'hw_mb_atx24', cid: 'atx_24pin', en: '24-Pin ATX Power Header', ar: 'مقبس طاقة 24-Pin ATX', size: [0.24, 0.26, 0.62], pos: [1.12, 0.22, -0.58] },
      { name: 'hw_mb_sata', cid: 'sata_ssd', en: 'SATA III Data Ports', ar: 'منافذ SATA III', size: [0.26, 0.22, 0.48], pos: [1.12, 0.2, 0.84] },
    ];

    for (const z of atxZones) {
      const zoneGrp = createSemanticHitZone(z.name, z.cid, z.en, z.ar, z.size, z.pos);
      root.add(zoneGrp);
      parts.push({
        componentId: z.cid,
        labelEn: z.en,
        labelAr: z.ar,
        group: zoneGrp,
        basePosition: zoneGrp.position.clone(),
        explodeOffset: new THREE.Vector3(0, 0, 0),
      });
    }

    parts.push({
      componentId: 'motherboard',
      labelEn: 'Motherboard (ATX)',
      labelAr: 'اللوحة الأم (ATX)',
      group: board,
      basePosition: board.position.clone(),
      explodeOffset: new THREE.Vector3(0, 0, 0),
    });
  }

  // Educational Conceptual Data-Flow Bus Overlay
  const dataFlowGroup = new THREE.Group();
  const isAtx = formFactor === 'ATX';
  const cpuPos = isAtx
    ? new THREE.Vector3(-0.04, 0.38, -0.69)
    : new THREE.Vector3(formFactor === 'Mini-ITX' ? -0.1 : -0.2, 0.36, formFactor === 'Mini-ITX' ? -0.2 : -0.7);
  const ramPos = isAtx
    ? new THREE.Vector3(0.74, 0.38, -0.7)
    : new THREE.Vector3(cpuPos.x + 0.72, 0.36, cpuPos.z + 0.1);
  const pciePos = isAtx
    ? new THREE.Vector3(-0.46, 0.38, 0.28)
    : new THREE.Vector3(-0.38, 0.36, formFactor === 'Mini-ITX' ? 0.64 : 0.48);
  const nvmePos = isAtx
    ? new THREE.Vector3(-0.42, 0.38, 0.68)
    : new THREE.Vector3(-0.32, 0.36, (formFactor === 'Mini-ITX' ? 0.64 : 0.48) - 0.24);
  const chipPos = isAtx
    ? new THREE.Vector3(0.58, 0.38, 0.96)
    : new THREE.Vector3(formFactor === 'Mini-ITX' ? 0.42 : 0.76, 0.36, formFactor === 'Mini-ITX' ? 0.4 : 0.96);
  const sataPos = isAtx
    ? new THREE.Vector3(1.12, 0.38, 0.84)
    : new THREE.Vector3(formFactor === 'Mini-ITX' ? 0.8 : 1.15, 0.36, 0.45);

  dataFlowGroup.add(createFlowPipe([cpuPos, new THREE.Vector3((cpuPos.x + ramPos.x) / 2, 0.52, cpuPos.z), ramPos], 0.032, mats.dataFlowCpuRam));
  dataFlowGroup.add(createFlowPipe([cpuPos, new THREE.Vector3(cpuPos.x - 0.1, 0.56, (cpuPos.z + pciePos.z) / 2), pciePos], 0.036, mats.dataFlowCpuGpu));
  dataFlowGroup.add(createFlowPipe([cpuPos, new THREE.Vector3(cpuPos.x, 0.48, nvmePos.z), nvmePos], 0.025, mats.dataFlowCpuGpu));
  dataFlowGroup.add(createFlowPipe([cpuPos, new THREE.Vector3(0.28, 0.58, 0.15), chipPos], 0.03, mats.dataFlowChipset));
  dataFlowGroup.add(createFlowPipe([chipPos, new THREE.Vector3((chipPos.x + sataPos.x) / 2, 0.46, (chipPos.z + sataPos.z) / 2), sataPos], 0.022, mats.dataFlowChipset));

  dataFlowGroup.visible = false;
  root.add(dataFlowGroup);

  return { root, parts, dataFlowGroup, chassisMeshes, cableMeshes, loadedAssetIds: [assetId] };
}

// ---------------------------------------------------------------------------
// 4. ISOLATED 360° COMPONENT INSPECTION SCENE (LAZY GLB + AUTO-FRAMED TURNTABLE)
// ---------------------------------------------------------------------------
const ISOLATED_MESH_MAP: Record<string, { assetId: string; targetExtent: number; rotY?: number; rotX?: number }> = {
  cpu: { assetId: 'cpu_desktop', targetExtent: 1.75, rotY: 0 },
  cpu_pga: { assetId: 'cpu_desktop_pga', targetExtent: 1.75, rotY: 0 },
  cpu_bga: { assetId: 'cpu_mobile_bga', targetExtent: 1.75, rotY: 0 },
  laptop_cpu: { assetId: 'cpu_mobile_bga', targetExtent: 1.75, rotY: 0 },
  ram: { assetId: 'ram_ddr5', targetExtent: 2.35, rotY: Math.PI / 2 },
  ram_ddr4: { assetId: 'ram_ddr4', targetExtent: 2.35, rotY: Math.PI / 2 },
  ram_ddr5: { assetId: 'ram_ddr5', targetExtent: 2.35, rotY: Math.PI / 2 },
  ram_ddr5_bare: { assetId: 'ram_ddr5_bare', targetExtent: 2.35, rotY: Math.PI / 2 },
  sodimm: { assetId: 'ram_sodimm', targetExtent: 2.15, rotY: 0 },
  gpu: { assetId: 'gpu_triple_fan', targetExtent: 2.85, rotY: -0.25, rotX: -2.15 },
  cpu_cooler: { assetId: 'cooler_dual_tower', targetExtent: 2.35, rotY: -0.35 },
  aio_cooler: { assetId: 'cooler_aio_240', targetExtent: 2.75, rotY: 0 },
  psu: { assetId: 'psu_modular', targetExtent: 2.5, rotY: 0.35 },
  nvme_ssd: { assetId: 'nvme_m2_2280', targetExtent: 2.25, rotY: 0 },
  sata_ssd: { assetId: 'sata_ssd_25', targetExtent: 2.1, rotY: 0 },
  hdd: { assetId: 'hdd_35', targetExtent: 2.35, rotY: 0 },
  case_fans: { assetId: 'case_fan_120', targetExtent: 2.2, rotY: 0 },
  wifi_card: { assetId: 'wifi_pcie', targetExtent: 2.35, rotY: 0.35 },
  wifi_m2: { assetId: 'wifi_m2_2230', targetExtent: 1.85, rotY: 0 },
  laptop_battery: { assetId: 'framework13_battery', targetExtent: 2.55, rotY: 0 },
  expansion_bay: { assetId: 'framework16_expansion_bay', targetExtent: 2.45, rotY: 0 },
  laptop_cooling: { assetId: 'laptop_cooling_dual', targetExtent: 2.45, rotY: 0 },
  motherboard: { assetId: 'motherboard_atx', targetExtent: 2.6, rotY: 0 },
  motherboard_matx: { assetId: 'motherboard_matx', targetExtent: 2.45, rotY: 0 },
  motherboard_itx: { assetId: 'motherboard_itx', targetExtent: 2.25, rotY: 0 },
  pc_case: { assetId: 'desktop_mid_tower', targetExtent: 2.65, rotY: 0 },
  laptop_display: { assetId: 'laptop_business', targetExtent: 2.55, rotY: 0 },
  front_panel: { assetId: 'laptop_business', targetExtent: 2.55, rotY: 0 },
  vrm: { assetId: 'motherboard_atx', targetExtent: 2.6, rotY: 0 },
  chipset: { assetId: 'motherboard_atx', targetExtent: 2.6, rotY: 0 },
  cmos_battery: { assetId: 'motherboard_atx', targetExtent: 2.6, rotY: 0 },
  bios_chip: { assetId: 'motherboard_atx', targetExtent: 2.6, rotY: 0 },
  atx_24pin: { assetId: 'psu_modular', targetExtent: 2.5, rotY: 0.35 },
};

const TEARDOWN_OFFSETS: Record<string, THREE.Vector3> = {
  // GPU axial fan separation (external vinish.dev GPU) + internal CAD layers
  Fan_1: new THREE.Vector3(0, 0, 0.055),
  Fan_2: new THREE.Vector3(0, 0, 0.065),
  Fan_3: new THREE.Vector3(0, 0, 0.055),
  td_gpu_backplate: new THREE.Vector3(0, 0.36, 0),
  td_gpu_pcb: new THREE.Vector3(0, 0.11, 0),
  td_gpu_heatsink: new THREE.Vector3(0, -0.14, 0),
  td_gpu_shroud: new THREE.Vector3(0, -0.4, 0),
  // CPU Educational IHS delid cutaway (internal PGA/BGA models)
  td_cpu_ihs: new THREE.Vector3(0, 0.16, 0),
  td_cpu_die: new THREE.Vector3(0, 0.04, 0),
  // RAM Dual-Stick separation (external vinish.dev kit) + internal heatspreader layers
  Ram_Stick_1: new THREE.Vector3(-0.025, 0, 0),
  Ram_Stick_2: new THREE.Vector3(0.025, 0, 0),
  td_ram_spreader_l: new THREE.Vector3(-0.2, 0, 0),
  td_ram_spreader_r: new THREE.Vector3(0.2, 0, 0),
  td_ram_spine: new THREE.Vector3(0, 0.15, 0),
  // NVMe Ribbed Aluminum Heatsink lift (external vinish.dev NVMe)
  td_nvme_shield: new THREE.Vector3(0, 0.028, 0),
  // HDD Internal Platter / Actuator Educational Cutaway (external vinish.dev HDD)
  td_hdd_cover: new THREE.Vector3(0, 0.052, 0),
  td_hdd_platters: new THREE.Vector3(0, 0.015, 0),
  td_hdd_actuator: new THREE.Vector3(-0.012, 0.022, 0.008),
  td_hdd_pcb: new THREE.Vector3(0, -0.18, 0),
};

export async function buildIsolatedComponentSceneAsync(
  mats: HardwareMaterialLibrary,
  meshKey: string,
  loadOptions?: SceneLoadOptions
): Promise<BuiltHardwareScene> {
  const root = new THREE.Group();
  const cfg = ISOLATED_MESH_MAP[meshKey] ?? { assetId: 'motherboard_atx', targetExtent: 2.5 };
  const model = await loadHardwareGlb(cfg.assetId, mats, loadOptions);

  if (cfg.rotY) model.rotation.y = cfg.rotY;
  if (cfg.rotX) model.rotation.x = cfg.rotX;

  // Auto-normalize scale cleanly to targetExtent so every external/internal GLB fills the studio turntable
  const rawBox = new THREE.Box3().setFromObject(model);
  const rawSize = new THREE.Vector3();
  rawBox.getSize(rawSize);
  const maxDim = Math.max(rawSize.x, rawSize.y, rawSize.z, 0.01);
  const fitScale = cfg.targetExtent / maxDim;
  model.scale.setScalar(fitScale);

  // Center bounding box cleanly above studio turntable plane
  const box = new THREE.Box3().setFromObject(model);
  const center = new THREE.Vector3();
  box.getCenter(center);
  model.position.x -= center.x;
  model.position.z -= center.z;
  model.position.y -= box.min.y - 0.34;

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
