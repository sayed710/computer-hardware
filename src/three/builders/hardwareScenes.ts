import * as THREE from 'three';
import { DesktopCoolerType, LaptopProfile, MotherboardFormFactor } from '../../types/hardware';
import { loadHardwareGlb } from '../assets/glbAssetLoader';
import { HardwareMaterialLibrary } from '../materials';
import { FW13_KEYBOARD_BOUNDS } from '../data/framework13GeometryData';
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

export interface FanRotorHandle {
  node: THREE.Object3D;
  axis: 'x' | 'y' | 'z';
  speed: number;
}

export interface BuiltHardwareScene {
  root: THREE.Group;
  parts: ScenePartHandle[];
  teardownLayers?: TeardownLayerHandle[];
  fanRotors?: FanRotorHandle[];
  lidPivot?: THREE.Group;
  dataFlowGroup?: THREE.Group;
  powerFlowGroup?: THREE.Group;
  coolingFlowGroup?: THREE.Group;
  chassisMeshes: THREE.Mesh[];
  cableMeshes: Array<{ mesh: THREE.Mesh; endpoints: [string, string]; isPower: boolean }>;
  loadedAssetIds: string[];
}

function collectFanRotors(
  root: THREE.Object3D,
  assetId: string,
  out: FanRotorHandle[]
): void {
  const seen = new Set(out.map((r) => r.node));
  const push = (node: THREE.Object3D, axis: 'x' | 'y' | 'z', speed: number) => {
    if (seen.has(node)) return;
    seen.add(node);
    out.push({ node, axis, speed });
  };

  root.traverse((obj) => {
    const nm = obj.name || '';
    if (assetId === 'desktop_mid_tower') {
      if (nm === 'Front_Fan_1_Rotor' || nm === 'Front_Fan_2_Rotor') {
        push(obj, 'x', 9.5);
        return;
      }
      if (nm === 'Rear_Fan_Rotor') {
        push(obj, 'x', -10.2);
        return;
      }
    } else if (assetId === 'gpu_triple_fan') {
      if (nm === 'Fan_1') {
        push(obj, 'y', 13.5);
        return;
      }
      if (nm === 'Fan_2') {
        push(obj, 'y', -13.5);
        return;
      }
    } else if (assetId === 'case_fan_120') {
      if (nm === 'Rotor') {
        push(obj, 'z', 10.5);
        return;
      }
    } else if (assetId === 'cooler_dual_tower') {
      if (nm === 'Fan') {
        push(obj, 'z', 12.5);
        return;
      }
    } else if (assetId === 'cooler_aio_240') {
      if (nm === 'Fan_1' || nm === 'Fan_2') {
        push(obj, 'z', 11.5);
        return;
      }
    } else if (assetId === 'psu_modular') {
      if (nm === 'Fan') {
        push(obj, 'z', 8.0);
        return;
      }
    } else if (assetId === 'laptop_cooling_single') {
      if (nm === 'fw13_blower_impeller') {
        push(obj, 'y', 16.0);
        return;
      }
    } else if (assetId === 'laptop_cooling_dual') {
      if (
        nm === 'baked_instanced_array' &&
        obj.parent &&
        Math.abs(obj.parent.position.x) > 0.8 &&
        Math.abs(obj.parent.position.z) < 0.2
      ) {
        push(obj, 'y', obj.parent.position.x > 0 ? 15.5 : -15.5);
        return;
      }
    }
    if (obj.userData?.isFanRotor) {
      push(obj, 'z', 10.0);
    }
  });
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

function addDirectionalFlowStream(
  parent: THREE.Group,
  points: THREE.Vector3[],
  radius: number,
  mat: THREE.Material,
  arrowCount = 2
): void {
  const curve = new THREE.CatmullRomCurve3(points);
  const pipe = new THREE.Mesh(new THREE.TubeGeometry(curve, 24, radius, 10, false), mat);
  pipe.castShadow = false;
  pipe.renderOrder = 14;
  parent.add(pipe);

  const up = new THREE.Vector3(0, 1, 0);
  const coneGeo = new THREE.ConeGeometry(radius * 2.55, radius * 5.6, 10);
  for (let i = 1; i <= arrowCount; i++) {
    const t = i / (arrowCount + 1);
    const pt = curve.getPointAt(t);
    const tangent = curve.getTangentAt(t).normalize();
    const arrow = new THREE.Mesh(coneGeo, mat);
    arrow.position.copy(pt);
    arrow.quaternion.setFromUnitVectors(up, tangent);
    arrow.castShadow = false;
    arrow.renderOrder = 15;
    arrow.userData.flowPulsePhase = t * Math.PI * 2;
    parent.add(arrow);
  }
}

function collectMeshes(obj: THREE.Object3D, out: THREE.Mesh[]) {
  obj.traverse((child) => {
    if ((child as THREE.Mesh).isMesh) {
      out.push(child as THREE.Mesh);
    }
  });
}

function createConnectorPlugHousing(
  w: number,
  h: number,
  d: number,
  housingMat: THREE.Material,
  latchMat: THREE.Material
): THREE.Group {
  const plug = new THREE.Group();
  const body = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), housingMat);
  body.castShadow = true;
  body.receiveShadow = true;
  plug.add(body);
  // Locking clip latch on outer side of Molex / ATX / EPS / PCIe plug housing
  const latch = new THREE.Mesh(new THREE.BoxGeometry(w * 0.48, h * 0.28, d * 0.65), latchMat);
  latch.position.set(0, h * 0.56, 0);
  plug.add(latch);
  return plug;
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
  cableMeshes: BuiltHardwareScene['cableMeshes'],
  plugSize?: [number, number, number],
  hideStartPlug = false
) {
  const bundle = buildBraidedCableBundle(points, strands, strandRadius, spreadAxis, mat, combMat);
  // Add realistic molded connector plug housings so cables visibly seat flush into headers & PSU
  if (points.length >= 2) {
    const [pw, ph, pd] = plugSize ?? [0.11, 0.08, 0.16];
    if (!hideStartPlug) {
      const startPlug = createConnectorPlugHousing(pw, ph, pd, combMat, mat);
      startPlug.position.copy(points[0]);
      startPlug.lookAt(points[1]);
      bundle.add(startPlug);
    }

    const endPlug = createConnectorPlugHousing(pw, ph, pd, combMat, mat);
    endPlug.position.copy(points[points.length - 1]);
    endPlug.lookAt(points[points.length - 2]);
    bundle.add(endPlug);
  }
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
  const fanRotors: FanRotorHandle[] = [];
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

  // Coherent AM4 + DDR4 Desktop PC Platform:
  // Fractal Design Meshify C + ASUS ROG Strix B550-F Gaming (AM4/DDR4) + AM4 PGA CPU +
  // Corsair Vengeance RGB Pro DDR4 + Samsung 990 Pro 1TB NVMe + NVIDIA GeForce RTX 3080 FE
  queue('chassis', 'desktop_mid_tower');
  if (allow('motherboard')) queue('motherboard', 'motherboard_atx');
  if (allow('cpu')) queue('cpu', 'cpu_desktop_pga');
  if (allow('cpu_cooler')) queue('cooler', coolerType === 'liquid' ? 'cooler_aio_240' : 'cooler_dual_tower');
  if (allow('ram')) queue('ram', 'ram_ddr4');
  if (allow('nvme_ssd')) queue('nvme', 'nvme_m2_2280');
  if (allow('gpu')) queue('gpu', 'gpu_triple_fan');
  if (allow('psu')) queue('psu', 'psu_modular');
  if (allow('sata_ssd')) queue('sata', 'sata_ssd_25');
  if (allow('hdd')) queue('hdd', 'hdd_35');

  const resolved = new Map<string, THREE.Group>(await Promise.all(jobs));

  // 1. Fractal Design Meshify C Mid-Tower Chassis + Tempered Glass Side Panel + 3× 120mm Fans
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
    tagNodeHierarchy(shell, 'pc_case', 'Fractal Design Meshify C Mid-Tower Chassis', 'صندوق الحاسوب Meshify C');
    parts.push({
      componentId: 'pc_case',
      labelEn: 'PC Case (Meshify C)',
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
      collectFanRotors(builtInFans, 'desktop_mid_tower', fanRotors);
      tagNodeHierarchy(builtInFans, 'case_fans', '120mm Axial Case Fans (2× Front Intake + 1× Rear Exhaust)', 'مراوح الصندوق 120mm');
      parts.push({
        componentId: 'case_fans',
        labelEn: 'Case Fans',
        labelAr: 'مراوح التبريد',
        group: builtInFans,
        basePosition: builtInFans.position.clone(),
        explodeOffset: new THREE.Vector3(0.95, 0.2, 0.35),
      });
    }
  }

  // 2. ASUS ROG Strix B550-F Gaming ATX Motherboard (AM4 / DDR4) mounted on standoffs at Z=-0.68
  const mb = resolved.get('motherboard');
  if (mb) {
    // Reveal primary M.2_1 bay cleanly when Samsung 990 Pro NVMe is installed so there is zero heatsink clipping
    if (allow('nvme_ssd')) {
      const m2Shield = mb.getObjectByName('hw_mb_m2_shield');
      if (m2Shield) m2Shield.visible = false;
    }
    tagNodeHierarchy(mb, 'motherboard', 'ASUS ROG Strix B550-F Gaming (ATX AM4)', 'اللوحة الأم ASUS B550-F (ATX AM4)');
    mb.rotation.x = Math.PI / 2;
    mb.position.set(-0.56, 2.82, -0.68);
    root.add(mb);
    parts.push({
      componentId: 'motherboard',
      labelEn: 'Motherboard (ATX AM4)',
      labelAr: 'اللوحة الأم (ATX AM4)',
      group: mb,
      basePosition: mb.position.clone(),
      explodeOffset: new THREE.Vector3(0, 0, 0.35),
    });
  }

  // 3. Compatible AM4 PGA Desktop CPU seated directly in ASUS B550-F AM4 Socket
  const cpu = resolved.get('cpu');
  if (cpu) {
    tagNodeHierarchy(cpu, 'cpu', 'Desktop CPU (AM4 PGA)', 'المعالج (AM4 PGA)');
    cpu.rotation.x = Math.PI / 2;
    cpu.position.set(-0.415, 3.466, -0.58);
    root.add(cpu);
    parts.push({
      componentId: 'cpu',
      labelEn: 'CPU (AM4 PGA)',
      labelAr: 'المعالج (AM4 PGA)',
      group: cpu,
      basePosition: cpu.position.clone(),
      explodeOffset: new THREE.Vector3(0, 0.24, 1.15),
    });
  }

  // 4. Tower CPU Air Cooler or 240mm AIO Liquid Cooler centered on AM4 Socket
  const cooler = resolved.get('cooler');
  if (cooler) {
    tagNodeHierarchy(
      cooler,
      'cpu_cooler',
      coolerType === 'liquid' ? '240mm AIO Liquid Cooler' : 'Tower CPU Air Cooler',
      coolerType === 'liquid' ? 'مبرد مائي 240mm (AIO)' : 'مبرد المعالج الهوائي البرجي'
    );
    if (coolerType === 'liquid') {
      cooler.rotation.set(Math.PI / 2, 0, 0);
      cooler.scale.setScalar(0.54);
      cooler.position.set(-0.45, 4.26, -0.48);
    } else {
      cooler.rotation.order = 'XYZ';
      cooler.rotation.set(Math.PI / 2, Math.PI / 2, 0);
      cooler.scale.setScalar(0.84);
      cooler.position.set(-0.415, 3.466, -0.52);
    }
    root.add(cooler);
    collectFanRotors(cooler, coolerType === 'liquid' ? 'cooler_aio_240' : 'cooler_dual_tower', fanRotors);
    parts.push({
      componentId: 'cpu_cooler',
      labelEn: coolerType === 'liquid' ? 'AIO Liquid Cooler' : 'CPU Air Cooler',
      labelAr: coolerType === 'liquid' ? 'مبرد مائي (AIO)' : 'مبرد المعالج الهوائي',
      group: cooler,
      basePosition: cooler.position.clone(),
      explodeOffset: new THREE.Vector3(0, 0.62, 1.85),
    });
  }

  // 5. Corsair Vengeance RGB Pro DDR4 Dual-Channel Kit seated in ASUS B550-F DIMM A2 & B2
  const ram = resolved.get('ram');
  if (ram) {
    tagNodeHierarchy(ram, 'ram', 'Corsair Vengeance RGB Pro (DDR4 Dual Channel)', 'ذاكرة Corsair Vengeance DDR4');
    ram.rotation.x = Math.PI / 2;
    ram.position.set(0.34, 3.485, -0.56);
    root.add(ram);
    parts.push({
      componentId: 'ram',
      labelEn: 'RAM (DDR4)',
      labelAr: 'ذاكرة RAM (DDR4)',
      group: ram,
      basePosition: ram.position.clone(),
      explodeOffset: new THREE.Vector3(0.45, 0.32, 1.5),
    });
  }

  // 6. Samsung 990 Pro 1TB M.2 2280 NVMe SSD seated in primary B550-F M.2_1 slot
  const nvme = resolved.get('nvme');
  if (nvme) {
    tagNodeHierarchy(nvme, 'nvme_ssd', 'Samsung 990 Pro 1TB M.2 2280 NVMe SSD', 'قرص Samsung 990 Pro NVMe SSD');
    nvme.rotation.x = Math.PI / 2;
    nvme.position.set(-0.88, 2.72, -0.59);
    root.add(nvme);
    parts.push({
      componentId: 'nvme_ssd',
      labelEn: 'M.2 NVMe SSD (990 Pro)',
      labelAr: 'قرص M.2 NVMe',
      group: nvme,
      basePosition: nvme.position.clone(),
      explodeOffset: new THREE.Vector3(0, -0.05, 1.45),
    });
  }

  // 7. NVIDIA GeForce RTX 3080 Founders Edition (PCIe fingers seated in B550-F PCIe x16 slot, rear I/O flush at Meshify C rear wall)
  const gpu = resolved.get('gpu');
  if (gpu) {
    tagNodeHierarchy(gpu, 'gpu', 'NVIDIA GeForce RTX 3080 Founders Edition', 'بطاقة الرسوميات RTX 3080 FE');
    gpu.position.set(-0.40, 2.365, 0.08);
    root.add(gpu);
    collectFanRotors(gpu, 'gpu_triple_fan', fanRotors);
    parts.push({
      componentId: 'gpu',
      labelEn: 'GPU (RTX 3080 FE)',
      labelAr: 'بطاقة الرسوميات (GPU)',
      group: gpu,
      basePosition: gpu.position.clone(),
      explodeOffset: new THREE.Vector3(0.2, -0.22, 1.8),
    });
  }

  // 8. Modular ATX PSU seated inside Meshify C lower PSU shroud
  const psu = resolved.get('psu');
  if (psu) {
    tagNodeHierarchy(psu, 'psu', '850W 80+ Gold Modular PSU', 'مزود الطاقة (PSU)');
    psu.rotation.y = Math.PI / 2;
    psu.scale.setScalar(0.86);
    psu.position.set(-1.08, 0.16, -0.04);
    root.add(psu);
    collectFanRotors(psu, 'psu_modular', fanRotors);
    parts.push({
      componentId: 'psu',
      labelEn: 'Power Supply (PSU)',
      labelAr: 'مزود الطاقة (PSU)',
      group: psu,
      basePosition: psu.position.clone(),
      explodeOffset: new THREE.Vector3(-0.95, -0.32, 0.72),
    });
  }

  // 9. 2.5" SATA SSD mounted on Meshify C right tray bulkhead
  const sata = resolved.get('sata');
  if (sata) {
    tagNodeHierarchy(sata, 'sata_ssd', '2.5" SATA III SSD', 'قرص 2.5" SATA SSD');
    sata.rotation.x = Math.PI / 2;
    sata.position.set(1.06, 2.25, -0.68);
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

  // 10. 3.5" Mechanical HDD in Meshify C lower front drive cage
  const hdd = resolved.get('hdd');
  if (hdd) {
    tagNodeHierarchy(hdd, 'hdd', '3.5" Mechanical HDD', 'قرص ميكانيكي (HDD)');
    hdd.rotation.y = Math.PI / 2;
    hdd.scale.setScalar(0.88);
    hdd.position.set(0.92, 0.24, 0.02);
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

  // 11. Combed Braided Sleeved Cables routed through Meshify C rubber grommets to exact ASUS B550-F & RTX 3080 FE headers
  // Each cable carries its own accurate semantic componentId (atx_24pin, eps_8pin, pcie_gpu_power, sata_data) for distinct inspection!
  if (allow('atx_24pin')) {
    // 24-pin ATX Power Cable: PSU shroud -> Meshify C rubber grommet (X=+0.74) -> B550-F 24-pin header (+0.62, 3.32, -0.54)
    const atx24Grp = new THREE.Group();
    atx24Grp.name = 'hw_cable_atx24';
    addCombedCable(
      atx24Grp,
      [
        new THREE.Vector3(-0.24, 0.72, -0.34),
        new THREE.Vector3(0.68, 1.08, -0.76),
        new THREE.Vector3(0.78, 2.86, -0.72),
        new THREE.Vector3(0.74, 3.32, -0.58),
        new THREE.Vector3(0.62, 3.32, -0.54),
      ],
      6,
      0.013,
      'z',
      mats.cableBraid,
      mats.mattePolymer,
      ['psu', 'motherboard'],
      true,
      cableMeshes,
      [0.09, 0.11, 0.34],
      true
    );
    tagNodeHierarchy(atx24Grp, 'atx_24pin', '24-Pin ATX Mainboard Power Cable', 'كابل الطاقة الرئيسي 24-Pin ATX');
    root.add(atx24Grp);
    parts.push({
      componentId: 'atx_24pin',
      labelEn: '24-Pin ATX Power Cable',
      labelAr: 'كابل الطاقة 24-Pin ATX',
      group: atx24Grp,
      basePosition: new THREE.Vector3(0, 0, 0),
      explodeOffset: new THREE.Vector3(0.32, 0.06, 0.56),
      isCable: true,
      cableEndpoints: ['psu', 'motherboard'],
    });

    // 8-pin EPS CPU Power Cable: PSU -> rear tray channel -> B550-F top-left EPS12V header (-1.22, 4.26, -0.54)
    const eps8Grp = new THREE.Group();
    eps8Grp.name = 'hw_cable_eps8';
    addCombedCable(
      eps8Grp,
      [
        new THREE.Vector3(-0.38, 0.74, -0.52),
        new THREE.Vector3(-1.26, 2.25, -0.82),
        new THREE.Vector3(-1.34, 4.18, -0.74),
        new THREE.Vector3(-1.22, 4.26, -0.54),
      ],
      4,
      0.012,
      'x',
      mats.cableBraid,
      mats.mattePolymer,
      ['psu', 'cpu'],
      true,
      cableMeshes,
      [0.13, 0.08, 0.10],
      true
    );
    tagNodeHierarchy(eps8Grp, 'eps_8pin', '8-Pin EPS12V CPU Power Cable', 'كابل طاقة المعالج 8-Pin EPS');
    root.add(eps8Grp);
    parts.push({
      componentId: 'eps_8pin',
      labelEn: '8-Pin EPS CPU Power',
      labelAr: 'كابل طاقة المعالج 8-Pin EPS',
      group: eps8Grp,
      basePosition: new THREE.Vector3(0, 0, 0),
      explodeOffset: new THREE.Vector3(-0.42, 0.28, 0.48),
      isCable: true,
      cableEndpoints: ['psu', 'cpu'],
    });

    // NVIDIA 12-Pin Micro-Fit PCIe GPU Power Cable:
    // Routes cleanly from PSU shroud cutout, arcs inside the tempered glass (Z<=0.77 < 0.98),
    // then enters strictly horizontally (Y=2.394, Z=0.685 -> 0.545) dead-flush into RTX 3080 FE 12-pin receptacle (-0.206, 2.394, 0.545).
    const gpuPwrGrp = new THREE.Group();
    gpuPwrGrp.name = 'hw_cable_pcie_gpu';
    addCombedCable(
      gpuPwrGrp,
      [
        new THREE.Vector3(-0.206, 0.78, 0.14),
        new THREE.Vector3(-0.206, 1.08, 0.44),
        new THREE.Vector3(-0.206, 1.66, 0.72),
        new THREE.Vector3(-0.206, 2.24, 0.77),
        new THREE.Vector3(-0.206, 2.394, 0.685),
        new THREE.Vector3(-0.206, 2.394, 0.545),
      ],
      6,
      0.0074,
      'x',
      mats.cableBraid,
      mats.mattePolymer,
      ['psu', 'gpu'],
      true,
      cableMeshes,
      [0.098, 0.068, 0.105],
      true
    );
    tagNodeHierarchy(gpuPwrGrp, 'pcie_gpu_power', '12-Pin PCIe GPU Power Cable', 'كابل طاقة بطاقة الرسوميات 12-Pin');
    root.add(gpuPwrGrp);
    parts.push({
      componentId: 'pcie_gpu_power',
      labelEn: '12-Pin GPU Power Cable',
      labelAr: 'كابل طاقة GPU 12-Pin',
      group: gpuPwrGrp,
      basePosition: new THREE.Vector3(0, 0, 0),
      explodeOffset: new THREE.Vector3(0.05, -0.18, 0.95),
      isCable: true,
      cableEndpoints: ['psu', 'gpu'],
    });

    // Flat Keyed SATA III Data Cable: B550-F SATA ports (+0.60, 2.06, -0.54) -> right tray SATA SSD (+1.02, 2.02, -0.64)
    const sataGrp = new THREE.Group();
    sataGrp.name = 'hw_cable_sata';
    const sataPts = [
      new THREE.Vector3(0.60, 2.06, -0.54),
      new THREE.Vector3(0.82, 2.05, -0.64),
      new THREE.Vector3(1.02, 2.02, -0.64),
    ];
    const sataCurve = createFlowPipe(sataPts, 0.016, mats.cableDataAccent);
    const sataPlugA = createConnectorPlugHousing(0.08, 0.042, 0.10, mats.mattePolymer, mats.cableDataAccent);
    sataPlugA.position.copy(sataPts[0]);
    const sataPlugB = createConnectorPlugHousing(0.08, 0.042, 0.10, mats.mattePolymer, mats.cableDataAccent);
    sataPlugB.position.copy(sataPts[sataPts.length - 1]);
    sataGrp.add(sataCurve, sataPlugA, sataPlugB);
    cableMeshes.push({ mesh: sataCurve, endpoints: ['motherboard', 'sata_ssd'], isPower: false });
    tagNodeHierarchy(sataGrp, 'sata_data', 'SATA III Keyed Data Cable', 'كابل بيانات SATA III');
    root.add(sataGrp);
    parts.push({
      componentId: 'sata_data',
      labelEn: 'SATA III Data Cable',
      labelAr: 'كابل بيانات SATA III',
      group: sataGrp,
      basePosition: new THREE.Vector3(0, 0, 0),
      explodeOffset: new THREE.Vector3(0.55, -0.05, 0.72),
      isCable: true,
      cableEndpoints: ['motherboard', 'sata_ssd'],
    });
  }

  // 12. Conceptual Educational Visualizations (Data Flow, Power Flow, Cooling Airflow — toggled independently)
  const dataFlowGroup = new THREE.Group();
  dataFlowGroup.name = 'hw_desktop_data_flow';
  // CPU <-> DDR4 RAM (Memory Controller Bus)
  addDirectionalFlowStream(
    dataFlowGroup,
    [new THREE.Vector3(-0.36, 3.44, -0.34), new THREE.Vector3(-0.04, 3.52, -0.20), new THREE.Vector3(0.28, 3.46, -0.34)],
    0.026,
    mats.dataFlowCpuRam,
    2
  );
  // CPU <-> RTX 3080 FE GPU (PCIe 4.0 x16 Direct Lanes)
  addDirectionalFlowStream(
    dataFlowGroup,
    [new THREE.Vector3(-0.36, 3.44, -0.32), new THREE.Vector3(-0.40, 2.95, 0.02), new THREE.Vector3(-0.40, 2.48, 0.14)],
    0.030,
    mats.dataFlowCpuGpu,
    2
  );
  // CPU <-> Samsung 990 Pro M.2 NVMe (PCIe 4.0 x4 Direct Lanes)
  addDirectionalFlowStream(
    dataFlowGroup,
    [new THREE.Vector3(-0.36, 3.36, -0.38), new THREE.Vector3(-0.48, 3.04, -0.44), new THREE.Vector3(-0.76, 2.74, -0.48)],
    0.022,
    mats.dataFlowCpuGpu,
    2
  );
  // CPU -> B550 Chipset -> SATA SSD / HDD (Chipset Uplink & Storage)
  addDirectionalFlowStream(
    dataFlowGroup,
    [
      new THREE.Vector3(-0.32, 3.30, -0.38),
      new THREE.Vector3(0.14, 2.68, -0.36),
      new THREE.Vector3(0.45, 2.18, -0.44),
      new THREE.Vector3(1.00, 2.18, -0.58),
    ],
    0.022,
    mats.dataFlowChipset,
    3
  );
  dataFlowGroup.visible = false;
  root.add(dataFlowGroup);

  const powerFlowGroup = new THREE.Group();
  powerFlowGroup.name = 'hw_desktop_power_flow';
  // PSU -> 24-Pin ATX -> Motherboard Logic
  addDirectionalFlowStream(
    powerFlowGroup,
    [
      new THREE.Vector3(-0.88, 0.52, 0.06),
      new THREE.Vector3(0.26, 0.88, -0.22),
      new THREE.Vector3(0.76, 2.20, -0.40),
      new THREE.Vector3(0.64, 3.32, -0.48),
    ],
    0.026,
    mats.powerFlowMain,
    3
  );
  // PSU -> 8-Pin EPS12V -> CPU VRM -> CPU
  addDirectionalFlowStream(
    powerFlowGroup,
    [
      new THREE.Vector3(-0.98, 0.62, -0.32),
      new THREE.Vector3(-1.26, 2.38, -0.56),
      new THREE.Vector3(-1.20, 4.22, -0.44),
      new THREE.Vector3(-0.46, 3.60, -0.34),
    ],
    0.024,
    mats.powerFlowHighCurrent,
    3
  );
  // PSU -> 12-Pin GPU Power -> RTX 3080 FE
  addDirectionalFlowStream(
    powerFlowGroup,
    [
      new THREE.Vector3(-0.56, 0.64, 0.22),
      new THREE.Vector3(-0.20, 1.48, 0.68),
      new THREE.Vector3(-0.20, 2.36, 0.60),
    ],
    0.026,
    mats.powerFlowHighCurrent,
    2
  );
  // PSU -> SATA Power -> HDD & 2.5" SSD
  addDirectionalFlowStream(
    powerFlowGroup,
    [
      new THREE.Vector3(-0.48, 0.44, 0.06),
      new THREE.Vector3(0.45, 0.40, 0.14),
      new THREE.Vector3(0.95, 0.64, -0.02),
      new THREE.Vector3(1.04, 1.98, -0.56),
    ],
    0.020,
    mats.powerFlowMain,
    3
  );
  powerFlowGroup.visible = false;
  root.add(powerFlowGroup);

  const coolingFlowGroup = new THREE.Group();
  coolingFlowGroup.name = 'hw_desktop_cooling_flow';
  // Cool Front Mesh Intake Streamlines (Upper -> CPU Cooler, Lower -> GPU)
  addDirectionalFlowStream(
    coolingFlowGroup,
    [
      new THREE.Vector3(2.05, 3.32, 0.04),
      new THREE.Vector3(1.18, 3.36, 0.04),
      new THREE.Vector3(0.24, 3.44, 0.02),
    ],
    0.032,
    mats.coolingFlowIntake,
    2
  );
  addDirectionalFlowStream(
    coolingFlowGroup,
    [
      new THREE.Vector3(2.05, 1.88, 0.08),
      new THREE.Vector3(1.05, 1.92, 0.12),
      new THREE.Vector3(0.05, 2.04, 0.14),
    ],
    0.032,
    mats.coolingFlowIntake,
    2
  );
  // Warm Exhaust Streamlines (CPU Cooler -> Rear 120mm Exhaust Fan & GPU Flow-Through -> Top Exhaust)
  addDirectionalFlowStream(
    coolingFlowGroup,
    [
      new THREE.Vector3(-0.56, 3.48, 0.02),
      new THREE.Vector3(-1.38, 3.46, 0.02),
      new THREE.Vector3(-2.12, 3.44, 0.02),
    ],
    0.032,
    mats.coolingFlowExhaust,
    2
  );
  addDirectionalFlowStream(
    coolingFlowGroup,
    [
      new THREE.Vector3(-0.18, 2.52, 0.12),
      new THREE.Vector3(-0.34, 3.68, 0.16),
      new THREE.Vector3(-0.46, 4.78, 0.12),
    ],
    0.030,
    mats.coolingFlowExhaust,
    2
  );
  coolingFlowGroup.visible = false;
  root.add(coolingFlowGroup);

  return {
    root,
    parts,
    fanRotors,
    dataFlowGroup,
    powerFlowGroup,
    coolingFlowGroup,
    chassisMeshes,
    cableMeshes,
    loadedAssetIds,
  };
}

// ---------------------------------------------------------------------------
// 2. REALISTIC LAPTOP SCENE (COHERENT FRAMEWORK 13 REFERENCE + GAMING / ULTRABOOK)
// ---------------------------------------------------------------------------
export async function buildLaptopSceneAsync(
  mats: HardwareMaterialLibrary,
  profile: LaptopProfile,
  loadOptions?: SceneLoadOptions
): Promise<BuiltHardwareScene> {
  const root = new THREE.Group();
  const parts: ScenePartHandle[] = [];
  const fanRotors: FanRotorHandle[] = [];
  const chassisMeshes: THREE.Mesh[] = [];
  const cableMeshes: BuiltHardwareScene['cableMeshes'] = [];
  const loadedAssetIds: string[] = [];

  const isFramework13 = profile === 'business';
  const isGaming = profile === 'gaming';
  const isUltra = profile === 'ultrabook';

  // Coherent device policy (Sections 9-13, 26):
  // - 'business' = Coherent Framework Laptop 13 Reference (official Framework 13 CNC chassis/lid/keyboard/expansion cards/D-cover
  //   + 1:1 official Framework 13 Li-Po battery + Framework 13 cavity-matched mainboard)
  // - 'gaming'   = 16" Gaming Laptop (external gaming clamshell + gaming mainboard + dual-M.2 + gaming battery — NO Framework 16 grafting!)
  // - 'ultrabook'= 13.5" Ultrabook (external ultrabook clamshell + compact L-board + soldered LPDDR5X + slim battery — NO Framework 13 battery!)
  const laptopAssetId = isFramework13 ? 'framework13_laptop' : `laptop_${profile}`;
  const boardAssetId = `laptop_board_${profile}`;
  const coolingAssetId = isGaming ? 'laptop_cooling_dual' : 'laptop_cooling_single';
  const batteryAssetId = isFramework13 ? 'framework13_battery' : 'laptop_battery';

  const jobs: Array<Promise<[string, THREE.Group]>> = [];
  const queue = (key: string, assetId: string) => {
    loadedAssetIds.push(assetId);
    jobs.push(loadHardwareGlb(assetId, mats, loadOptions).then((g) => [key, g]));
  };

  queue('chassis', laptopAssetId);
  if (!isFramework13) {
    queue('internalBay', 'laptop_internal_bay');
  }
  queue('profileBoard', boardAssetId);
  queue('cpu', 'cpu_mobile_bga');
  queue('cooling', coolingAssetId);
  if (!isUltra) {
    queue('sodimm1', 'ram_sodimm');
    queue('sodimm2', 'ram_sodimm');
  }
  queue('nvme', 'nvme_m2_2280');
  if (isGaming) {
    queue('nvme2', 'nvme_m2_2280');
  }
  queue('wifi', 'wifi_m2_2230');
  queue('battery', batteryAssetId);

  const resolved = new Map<string, THREE.Group>(await Promise.all(jobs));

  let lidPivot: THREE.Group | undefined;

  // Cavity fit parameters tailored per chassis envelope
  const bayScaleX = isGaming ? 1.02 : isUltra ? 0.78 : 0.78;
  const bayScaleZ = isGaming ? 1.04 : isUltra ? 0.80 : 0.84;
  const bayYOffset = isGaming ? 0.04 : isUltra ? 0.0 : -0.036;

  // 1. Laptop Clamshell Deck, Hinged Display Lid & Removable Bottom D-Cover
  const laptopRoot = resolved.get('chassis');
  const bayRoot = resolved.get('internalBay');
  if (laptopRoot) {
    const deck = laptopRoot.getObjectByName('hw_laptop_deck');
    const pivot = laptopRoot.getObjectByName('hw_laptop_lid_pivot') as THREE.Group | undefined;
    const lid = laptopRoot.getObjectByName('hw_laptop_lid');
    const oemBottom = laptopRoot.getObjectByName('hw_laptop_bottom');

    if (deck) {
      if (isFramework13) {
        // Mount exact 78-key CAD-aligned ANSI QWERTY keyboard legend plane flush on keycap tops (Y=0.1356)
        const kbW = FW13_KEYBOARD_BOUNDS.maxX - FW13_KEYBOARD_BOUNDS.minX;
        const kbD = FW13_KEYBOARD_BOUNDS.maxZ - FW13_KEYBOARD_BOUNDS.minZ;
        const kbPlane = new THREE.Mesh(new THREE.PlaneGeometry(kbW, kbD), mats.fw13KeyboardLegend);
        kbPlane.name = 'fw13_keyboard_legend_overlay';
        kbPlane.rotation.x = -Math.PI / 2;
        kbPlane.position.set(
          (FW13_KEYBOARD_BOUNDS.minX + FW13_KEYBOARD_BOUNDS.maxX) * 0.5,
          FW13_KEYBOARD_BOUNDS.topY,
          (FW13_KEYBOARD_BOUNDS.minZ + FW13_KEYBOARD_BOUNDS.maxZ) * 0.5
        );
        kbPlane.renderOrder = 6;
        kbPlane.castShadow = false;
        kbPlane.receiveShadow = false;
        deck.add(kbPlane);
      }
      root.add(deck);
      collectMeshes(deck, chassisMeshes);
      tagNodeHierarchy(
        deck,
        'front_panel',
        isFramework13
          ? 'Framework 13 CNC Input Deck, ANSI Keyboard & 4× Expansion Cards (OEM CAD)'
          : 'Laptop Deck, Keyboard & I/O Ports',
        isFramework13
          ? 'هيكل Framework 13 المعدني، لوحة المفاتيح وبطاقات التوسعة (CAD أصلي)'
          : 'هيكل المحمول ولوحة المفاتيح والمنافذ'
      );
      parts.push({
        componentId: 'front_panel',
        labelEn: isFramework13 ? 'Framework 13 Deck & Expansion Cards' : 'Keyboard & I/O Deck',
        labelAr: isFramework13 ? 'لوحة مفاتيح Framework 13 والمنافذ' : 'لوحة المفاتيح والمنافذ',
        group: deck,
        basePosition: deck.position.clone(),
        explodeOffset: new THREE.Vector3(0, 0.58, 0),
        isChassisShell: true,
        // Framework 13 has a real removable D-cover shell underneath; no artificial deck lift needed
        isLaptopDeck: !isFramework13,
      });
    }

    if (pivot && lid) {
      // Framework 13 CAD lid lies closed flat at rotation.x = 0 (offsetDeg = 0),
      // while external vinish.dev lids stand upright at rotation.x = 0 (offsetDeg = 90)
      pivot.userData.lidAngleOffsetDeg = isFramework13 ? 0 : 90;
      pivot.userData.baseY = pivot.position.y;
      pivot.userData.noDeckLift = isFramework13;
      root.add(pivot);
      lidPivot = pivot;
      tagNodeHierarchy(
        lid,
        'laptop_display',
        isFramework13
          ? 'Framework 13 Display Lid, 3:2 LCD & Hardware Privacy Switches (OEM CAD)'
          : 'Display Panel, Hinges & eDP',
        isFramework13
          ? 'شاشة Framework 13 بنسبة 3:2 ومفاتيح الخصوصية الفيزيائية (CAD أصلي)'
          : 'الشاشة والمفصلات وكابل eDP'
      );
      parts.push({
        componentId: 'laptop_display',
        labelEn: isFramework13 ? '13.5" 3:2 Display & Hinges' : 'Display & Hinges',
        labelAr: isFramework13 ? 'شاشة 3:2 والمفصلات' : 'الشاشة والمفصلات',
        group: lid,
        basePosition: lid.position.clone(),
        explodeOffset: new THREE.Vector3(0, 0.85, -0.72),
      });
    }

    // Removable Bottom Cover: official CNC D-Cover on Framework 13 vs service cover on Gaming/Ultrabook
    const bottom = oemBottom || bayRoot?.getObjectByName('hw_laptop_bottom');
    if (bottom) {
      if (!oemBottom) {
        bottom.scale.set(bayScaleX, 1, bayScaleZ);
        bottom.position.y += bayYOffset - 0.008;
      }
      root.add(bottom);
      tagNodeHierarchy(
        bottom,
        'pc_case',
        isFramework13 ? 'Framework 13 CNC Aluminum D-Cover (OEM CAD)' : 'Removable Bottom Cover',
        isFramework13 ? 'الغطاء السفلي CNC لـ Framework 13 (CAD أصلي)' : 'الغطاء السفلي القابل للفك'
      );
      parts.push({
        componentId: 'laptop_bottom_cover',
        labelEn: isFramework13 ? 'CNC Bottom Cover (D-Cover)' : 'Bottom Cover',
        labelAr: isFramework13 ? 'الغطاء السفلي CNC' : 'الغطاء السفلي',
        group: bottom,
        basePosition: bottom.position.clone(),
        explodeOffset: new THREE.Vector3(0, -1.65, 0),
        isRemovablePanel: true,
        // Keep Framework 13 D-cover visible when closed (just like desktop side panel!)
        isInternalLaptopBay: !isFramework13,
      });
    }
  }

  // 2. Profile-Specific Irregular-Contour System Board
  const profileBoard = resolved.get('profileBoard');
  const boardObj = profileBoard || bayRoot?.getObjectByName('hw_laptop_board');
  if (boardObj) {
    if (isFramework13) {
      // Built directly from official 129-vertex DXF contour (233.30 x 105.83 mm) already seated at boardY=0.072, centerZ=-0.50
      boardObj.scale.set(1, 1, 1);
      boardObj.position.set(0, 0, 0);
    } else {
      const boardFitX = isGaming ? 1.02 : 0.96;
      const boardFitZ = isGaming ? 1.04 : 0.96;
      boardObj.scale.set(boardFitX, 1, boardFitZ);
      boardObj.position.y += bayYOffset;
    }
    root.add(boardObj);
    const boardLabelEn = isGaming
      ? '16" Gaming Mainboard (Dual-Fan Cutout + dGPU)'
      : isUltra
        ? '13.5" Ultrabook L-Shaped HDI Logic Board'
        : 'Framework 13 DXF-Derived Mainboard (233.3 × 105.8 mm)';
    const boardLabelAr = isGaming
      ? 'اللوحة الأم للمحمول (ألعاب — تبريد مزدوج + dGPU)'
      : isUltra
        ? 'لوحة منطق Ultrabook المدمجة (حرف L)'
        : 'اللوحة الأم لـ Framework 13 (محيط DXF الرسمي)';
    tagNodeHierarchy(boardObj, 'motherboard', boardLabelEn, boardLabelAr);
    parts.push({
      componentId: 'motherboard',
      labelEn: isGaming ? 'Gaming Mainboard + dGPU' : isUltra ? 'Ultrabook HDI Board' : 'Framework 13 Mainboard',
      labelAr: isGaming ? 'لوحة الألعاب + معالج رسومي' : isUltra ? 'لوحة Ultrabook المدمجة' : 'لوحة Framework 13 الأم',
      group: boardObj,
      basePosition: boardObj.position.clone(),
      explodeOffset: new THREE.Vector3(0, -0.36, 0),
      isInternalLaptopBay: true,
    });
  }

  // 3. Soldered Mobile BGA CPU
  const cpu = resolved.get('cpu');
  if (cpu) {
    tagNodeHierarchy(cpu, 'cpu', 'Mobile CPU (BGA SoC)', 'معالج محمول (BGA)');
    cpu.rotation.z = Math.PI;
    if (isFramework13) {
      cpu.scale.set(0.62, 0.20, 0.62);
      cpu.position.set(0.15, 0.068, -0.54);
    } else {
      cpu.scale.setScalar(Math.min(bayScaleX, bayScaleZ));
      cpu.position.set(0.22 * bayScaleX, 0.12 + bayYOffset, -0.44 * bayScaleZ);
    }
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
      isGaming
        ? 'Dual-Blower Sintered Copper Cooling'
        : isFramework13
          ? 'Framework 13 Centrifugal Blower & Black Heatpipe Assembly'
          : 'Single-Blower Laptop Cooling',
      isGaming
        ? 'تبريد نحاسي مزدوج للمحمول'
        : isFramework13
          ? 'مروحة الطرد المركزي والأنبوب الحراري لـ Framework 13'
          : 'نظام تبريد المحمول'
    );
    if (isFramework13) {
      // Native Framework 13 DXF orientation: 64.8mm blower nests cleanly in exact DXF cutout (X=-0.55, Z=-0.56)
      cooling.rotation.set(0, 0, 0);
      cooling.scale.set(1, 1, 1);
      cooling.position.set(0, 0.048, 0);
    } else {
      cooling.rotation.z = Math.PI;
      cooling.scale.set(bayScaleX, 1, bayScaleZ);
      cooling.position.set(0, 0.128 + bayYOffset, -0.46 * bayScaleZ);
    }
    root.add(cooling);
    collectFanRotors(cooling, coolingAssetId, fanRotors);
    parts.push({
      componentId: 'laptop_cooling',
      labelEn: isGaming ? 'Dual-Blower Cooling' : isFramework13 ? 'Blower & Heatpipe Cooling' : 'Laptop Cooling',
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
      if (isFramework13) {
        // Seated cleanly inside the right-hand brushed-steel DDR5 SO-DIMM retention frame (X=+0.56, Z=-0.64..-0.54)
        s1.rotation.x = Math.PI;
        s1.scale.setScalar(0.92);
        s1.position.set(0.56, 0.056, -0.64);
        s2.rotation.x = Math.PI;
        s2.scale.setScalar(0.92);
        s2.position.set(0.56, 0.036, -0.58);
      } else {
        const rx = 0.68 * bayScaleX;
        const rz = -0.04 * bayScaleZ;
        s1.rotation.x = Math.PI;
        s1.scale.setScalar(bayScaleX);
        s1.position.set(rx, 0.118 + bayYOffset, rz);
        s2.rotation.x = Math.PI;
        s2.scale.setScalar(bayScaleX);
        s2.position.set(rx, 0.076 + bayYOffset, rz);
      }
      ramGrp.add(s1, s2);
    }
    tagNodeHierarchy(ramGrp, 'sodimm', '2× Upgradeable DDR5 SO-DIMM Slots', 'ذاكرة محمول (DDR5 SO-DIMM)');
  }
  root.add(ramGrp);
  parts.push({
    componentId: 'sodimm',
    labelEn: isUltra ? 'Soldered LPDDR5X' : 'DDR5 SO-DIMM RAM',
    labelAr: isUltra ? 'ذاكرة ملحومة (LPDDR)' : 'ذاكرة SO-DIMM',
    group: ramGrp,
    basePosition: new THREE.Vector3(0, 0, 0),
    explodeOffset: new THREE.Vector3(0.45, -0.82, 0.2),
    isInternalLaptopBay: true,
  });

  // 6. Primary M.2 NVMe SSD (+ Secondary M.2 2280 Slot on Gaming Laptop)
  const nvme = resolved.get('nvme');
  if (nvme) {
    const nvmeGrp = new THREE.Group();
    nvme.rotation.x = Math.PI;
    if (isFramework13) {
      // Horizontal right below the blower fan (mating into M.2 Key-M socket at X=+0.08 and standoff at X=-0.74!)
      nvme.position.set(-0.33, 0.056, -0.10);
      nvme.scale.set(0.96, 0.60, 0.96);
    } else {
      nvme.position.set(-0.84 * bayScaleX, 0.115 + bayYOffset, 0.06 * bayScaleZ);
      nvme.scale.set(isUltra ? 0.44 : 0.92 * bayScaleX, 0.72, 0.92 * bayScaleZ);
    }
    nvmeGrp.add(nvme);

    const nvme2 = resolved.get('nvme2');
    if (nvme2 && isGaming) {
      nvme2.rotation.x = Math.PI;
      nvme2.position.set(-0.18, 0.115 + bayYOffset, 0.08 * bayScaleZ);
      nvme2.scale.set(0.88, 0.72, 0.88);
      nvmeGrp.add(nvme2);
    }

    tagNodeHierarchy(
      nvmeGrp,
      'nvme_ssd',
      isGaming
        ? 'Dual M.2 2280 NVMe SSD Bays'
        : isUltra
          ? 'M.2 2230 NVMe SSD'
          : 'M.2 2280 NVMe SSD',
      isGaming
        ? 'مقصورتا M.2 2280 NVMe المزدوجتان'
        : isUltra
          ? 'قرص M.2 2230 NVMe'
          : 'قرص M.2 2280 NVMe'
    );
    root.add(nvmeGrp);
    parts.push({
      componentId: 'nvme_ssd',
      labelEn: isGaming ? 'Dual M.2 NVMe SSDs' : isUltra ? 'M.2 2230 NVMe SSD' : 'M.2 2280 NVMe SSD',
      labelAr: isGaming ? 'أقراص M.2 NVMe مزدوجة' : isUltra ? 'قرص M.2 2230 NVMe' : 'قرص M.2 2280 NVMe',
      group: nvmeGrp,
      basePosition: nvmeGrp.position.clone(),
      explodeOffset: new THREE.Vector3(-0.55, -0.82, 0.2),
      isInternalLaptopBay: true,
    });
  }

  // 7. M.2 2230 Wi-Fi 6E / Bluetooth Card
  const wifi = resolved.get('wifi');
  if (wifi) {
    tagNodeHierarchy(wifi, 'wifi_card', 'M.2 2230 Wi-Fi 6E / BT Card', 'بطاقة Wi-Fi والبلوتوث');
    wifi.rotation.x = Math.PI;
    if (isFramework13) {
      // Far-right below right Expansion Card bay, mating into M.2 Key-E socket at Z=-0.22 & coax leads
      wifi.scale.setScalar(0.68);
      wifi.position.set(1.00, 0.056, -0.09);
    } else {
      wifi.scale.setScalar(bayScaleX * 0.94);
      wifi.position.set(-1.18 * bayScaleX, 0.115 + bayYOffset, -0.30 * bayScaleZ);
    }
    root.add(wifi);
    parts.push({
      componentId: 'wifi_card',
      labelEn: 'Wi-Fi 6E / BT Card',
      labelAr: 'بطاقة Wi-Fi والبلوتوث',
      group: wifi,
      basePosition: wifi.position.clone(),
      explodeOffset: new THREE.Vector3(0.85, -0.75, 0.15),
      isInternalLaptopBay: true,
    });
  }

  // 8. Profile-Accurate Internal Battery Pack:
  //    - Framework Laptop 13: Official 1:1 mm Framework 13 Multi-Cell Li-Po Battery (Verified OEM CAD — CC BY 4.0)
  //    - Gaming & Ultrabook: Profile-matched multi-cell educational Li-Po pack (NO cross-device Framework 13 grafting!)
  const battery = resolved.get('battery');
  if (battery) {
    tagNodeHierarchy(
      battery,
      'laptop_battery',
      isFramework13
        ? 'Framework 13 Li-Po Battery Pack (Verified OEM CAD — 1:1 Scale)'
        : isGaming
          ? '90Wh High-Capacity Gaming Li-Po Battery Pack'
          : '54Wh Slim Ultrabook Li-Po Battery Pack',
      isFramework13
        ? 'بطارية Framework 13 الأصلية (CAD بمقياس 1:1)'
        : isGaming
          ? 'بطارية ألعاب عالية السعة (90Wh Li-Po)'
          : 'بطارية Ultrabook نحيفة (54Wh Li-Po)'
    );
    battery.rotation.z = Math.PI;
    if (isFramework13) {
      // Exact 1:1 mechanical scale (240 x 7.6 x 100.6 mm) seated cleanly in front battery bay (Z=+0.08..+1.04)
      battery.scale.set(0.98, 0.90, 0.96);
      battery.position.set(0, 0.072, 0.56);
    } else {
      const battScaleX = isGaming ? 1.04 : 0.82;
      const battScaleZ = isGaming ? 0.92 : 0.74;
      battery.scale.set(battScaleX, isUltra ? 0.72 : 1.0, battScaleZ);
      battery.position.set(0, 0.132 + bayYOffset, (isUltra ? 0.56 : 0.65) * bayScaleZ);
    }
    root.add(battery);
    parts.push({
      componentId: 'laptop_battery',
      labelEn: isFramework13 ? 'Framework 13 Battery (OEM CAD)' : 'Internal Li-Po Battery',
      labelAr: isFramework13 ? 'بطارية Framework 13 (CAD أصلي)' : 'البطارية الداخلية (Li-Po)',
      group: battery,
      basePosition: battery.position.clone(),
      explodeOffset: new THREE.Vector3(0, -1.16, 0.52),
      isInternalLaptopBay: true,
    });
  }

  root.position.y = isFramework13 ? 0.0 : 0.02;

  // Conceptual Educational Overlays for Laptop (Data Flow, Power Flow, Cooling Airflow — visible from underside/teardown!)
  const flowY = isFramework13 ? -0.025 : 0.045;
  const dataFlowGroup = new THREE.Group();
  dataFlowGroup.name = 'hw_laptop_data_flow';
  // SoC/CPU <-> SO-DIMM RAM
  addDirectionalFlowStream(
    dataFlowGroup,
    [new THREE.Vector3(0.14, flowY, -0.54), new THREE.Vector3(0.36, flowY - 0.05, -0.58), new THREE.Vector3(0.56, flowY, -0.60)],
    0.018,
    mats.dataFlowCpuRam,
    2
  );
  // SoC/CPU <-> M.2 2280 NVMe SSD
  addDirectionalFlowStream(
    dataFlowGroup,
    [new THREE.Vector3(0.12, flowY, -0.50), new THREE.Vector3(-0.08, flowY - 0.05, -0.28), new THREE.Vector3(-0.34, flowY, -0.10)],
    0.018,
    mats.dataFlowCpuGpu,
    2
  );
  // SoC/CPU <-> M.2 2230 Wi-Fi 6E & eDP Display
  addDirectionalFlowStream(
    dataFlowGroup,
    [new THREE.Vector3(0.20, flowY, -0.46), new THREE.Vector3(0.60, flowY - 0.05, -0.26), new THREE.Vector3(0.98, flowY, -0.10)],
    0.015,
    mats.dataFlowChipset,
    2
  );
  dataFlowGroup.visible = false;
  root.add(dataFlowGroup);

  const powerFlowGroup = new THREE.Group();
  powerFlowGroup.name = 'hw_laptop_power_flow';
  // Battery Pack -> 10-Pin Battery Header -> Mainboard Power Rails -> SoC VRM
  addDirectionalFlowStream(
    powerFlowGroup,
    [
      new THREE.Vector3(0.0, flowY - 0.01, 0.58),
      new THREE.Vector3(0.56, flowY - 0.05, 0.28),
      new THREE.Vector3(0.84, flowY - 0.02, 0.01),
      new THREE.Vector3(0.12, flowY - 0.04, -0.48),
    ],
    0.018,
    mats.powerFlowHighCurrent,
    3
  );
  // USB-C PD Expansion Card -> Mainboard Charging IC -> Battery
  addDirectionalFlowStream(
    powerFlowGroup,
    [
      new THREE.Vector3(-1.32, flowY, -0.71),
      new THREE.Vector3(-0.74, flowY - 0.05, -0.64),
      new THREE.Vector3(-0.05, flowY - 0.03, -0.54),
    ],
    0.016,
    mats.powerFlowMain,
    2
  );
  powerFlowGroup.visible = false;
  root.add(powerFlowGroup);

  const coolingFlowGroup = new THREE.Group();
  coolingFlowGroup.name = 'hw_laptop_cooling_flow';
  // Cool Air Drawn into Centrifugal Blower Intake -> Pushed Across Fin Stack -> Exhausted Rearward
  addDirectionalFlowStream(
    coolingFlowGroup,
    [
      new THREE.Vector3(-0.55, flowY - 0.34, -0.56),
      new THREE.Vector3(-0.55, flowY - 0.08, -0.56),
      new THREE.Vector3(-0.55, flowY - 0.02, -0.78),
    ],
    0.022,
    mats.coolingFlowIntake,
    2
  );
  addDirectionalFlowStream(
    coolingFlowGroup,
    [
      new THREE.Vector3(0.16, flowY - 0.02, -0.54),
      new THREE.Vector3(-0.18, flowY - 0.03, -0.88),
      new THREE.Vector3(-0.52, flowY - 0.02, -1.04),
      new THREE.Vector3(-0.52, flowY + 0.04, -1.42),
    ],
    0.022,
    mats.coolingFlowExhaust,
    3
  );
  coolingFlowGroup.visible = false;
  root.add(coolingFlowGroup);

  return {
    root,
    parts,
    fanRotors,
    lidPivot,
    dataFlowGroup,
    powerFlowGroup,
    coolingFlowGroup,
    chassisMeshes,
    cableMeshes,
    loadedAssetIds,
  };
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

  // For the externally authored ASUS ROG Strix B550-F Gaming ATX motherboard, attach
  // calibrated semantic interactive zones at the verified physical AM4/DDR4 ATX landmarks.
  if (parts.length === 0) {
    tagNodeHierarchy(board, 'motherboard', 'ASUS ROG Strix B550-F Gaming (ATX AM4)', 'اللوحة الأم ASUS B550-F (ATX)');
    const atxZones: Array<{
      name: string;
      cid: string;
      en: string;
      ar: string;
      size: [number, number, number];
      pos: [number, number, number];
    }> = [
      { name: 'hw_mb_cpu', cid: 'cpu', en: 'AM4 CPU Socket (PGA 1331)', ar: 'مقبس المعالج AM4', size: [0.54, 0.22, 0.56], pos: [0.145, 0.2, -0.646] },
      { name: 'hw_mb_vrm', cid: 'vrm', en: '12+2 Stage VRM & Heatsinks', ar: 'دائرة تنظيم الجهد (VRM)', size: [0.48, 0.44, 1.16], pos: [-0.66, 0.30, -0.82] },
      { name: 'hw_mb_ram', cid: 'ram', en: '4× DDR4 DIMM Slots', ar: 'فتحات الذاكرة DDR4 DIMM', size: [0.54, 0.36, 1.44], pos: [0.85, 0.26, -0.665] },
      { name: 'hw_mb_pcie', cid: 'gpu', en: 'PCIe 4.0 x16 SafeSlot', ar: 'فتحة PCIe 4.0 x16 الرئيسية', size: [1.22, 0.22, 0.24], pos: [-0.34, 0.2, 0.30] },
      { name: 'hw_mb_nvme', cid: 'nvme_ssd', en: 'M.2_1 NVMe Slot & Heatsink', ar: 'فتحة M.2 NVMe ومشتت الحرارة', size: [0.98, 0.18, 0.28], pos: [-0.32, 0.18, 0.10] },
      { name: 'hw_mb_chipset', cid: 'chipset', en: 'AMD B550 Chipset Heatsink', ar: 'شريحة AMD B550', size: [0.74, 0.24, 0.72], pos: [0.60, 0.22, 0.63] },
      { name: 'hw_mb_cmos', cid: 'cmos_battery', en: 'CR2032 CMOS Battery', ar: 'بطارية CMOS (CR2032)', size: [0.28, 0.16, 0.28], pos: [0.10, 0.17, 0.71] },
      { name: 'hw_mb_io', cid: 'front_panel', en: 'Pre-Mounted Rear I/O Shroud & Ports', ar: 'منافذ الإدخال والإخراج الخلفية', size: [0.36, 0.56, 1.48], pos: [-1.22, 0.34, -0.80] },
      { name: 'hw_mb_atx24', cid: 'atx_24pin', en: '24-Pin ATX Power Header', ar: 'مقبس طاقة 24-Pin ATX', size: [0.24, 0.26, 0.60], pos: [1.16, 0.22, -0.50] },
      { name: 'hw_mb_eps8', cid: 'eps_8pin', en: '8-Pin EPS12V CPU Power Header', ar: 'مقبس طاقة المعالج 8-Pin EPS', size: [0.36, 0.26, 0.28], pos: [-0.84, 0.22, -1.36] },
      { name: 'hw_mb_sata', cid: 'sata_data', en: '6× SATA III 6Gb/s Ports', ar: 'منافذ SATA III', size: [0.26, 0.22, 0.56], pos: [1.14, 0.2, 0.76] },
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
      labelEn: 'ASUS ROG Strix B550-F (ATX)',
      labelAr: 'اللوحة الأم (ATX)',
      group: board,
      basePosition: board.position.clone(),
      explodeOffset: new THREE.Vector3(0, 0, 0),
    });
  }

  // Educational Conceptual Data-Flow & Power-Flow Overlays
  const dataFlowGroup = new THREE.Group();
  const isAtx = formFactor === 'ATX';
  const cpuPos = isAtx
    ? new THREE.Vector3(0.145, 0.42, -0.646)
    : new THREE.Vector3(formFactor === 'Mini-ITX' ? -0.1 : -0.2, 0.36, formFactor === 'Mini-ITX' ? -0.2 : -0.7);
  const ramPos = isAtx
    ? new THREE.Vector3(0.85, 0.42, -0.665)
    : new THREE.Vector3(cpuPos.x + 0.72, 0.36, cpuPos.z + 0.1);
  const pciePos = isAtx
    ? new THREE.Vector3(-0.34, 0.42, 0.30)
    : new THREE.Vector3(-0.38, 0.36, formFactor === 'Mini-ITX' ? 0.64 : 0.48);
  const nvmePos = isAtx
    ? new THREE.Vector3(-0.32, 0.42, 0.10)
    : new THREE.Vector3(-0.32, 0.36, (formFactor === 'Mini-ITX' ? 0.64 : 0.48) - 0.24);
  const chipPos = isAtx
    ? new THREE.Vector3(0.60, 0.42, 0.63)
    : new THREE.Vector3(formFactor === 'Mini-ITX' ? 0.42 : 0.76, 0.36, formFactor === 'Mini-ITX' ? 0.4 : 0.96);
  const sataPos = isAtx
    ? new THREE.Vector3(1.14, 0.42, 0.76)
    : new THREE.Vector3(formFactor === 'Mini-ITX' ? 0.8 : 1.15, 0.36, 0.45);

  addDirectionalFlowStream(dataFlowGroup, [cpuPos, new THREE.Vector3((cpuPos.x + ramPos.x) / 2, 0.58, cpuPos.z), ramPos], 0.028, mats.dataFlowCpuRam, 2);
  addDirectionalFlowStream(dataFlowGroup, [cpuPos, new THREE.Vector3((cpuPos.x + pciePos.x) / 2, 0.60, (cpuPos.z + pciePos.z) / 2), pciePos], 0.032, mats.dataFlowCpuGpu, 2);
  addDirectionalFlowStream(dataFlowGroup, [cpuPos, new THREE.Vector3(cpuPos.x - 0.14, 0.54, nvmePos.z), nvmePos], 0.022, mats.dataFlowCpuGpu, 2);
  addDirectionalFlowStream(dataFlowGroup, [cpuPos, new THREE.Vector3(0.38, 0.60, 0.02), chipPos], 0.026, mats.dataFlowChipset, 2);
  addDirectionalFlowStream(dataFlowGroup, [chipPos, new THREE.Vector3((chipPos.x + sataPos.x) / 2, 0.50, (chipPos.z + sataPos.z) / 2), sataPos], 0.020, mats.dataFlowChipset, 2);

  dataFlowGroup.visible = false;
  root.add(dataFlowGroup);

  const powerFlowGroup = new THREE.Group();
  const epsPos = isAtx ? new THREE.Vector3(-0.84, 0.40, -1.36) : new THREE.Vector3(-0.62, 0.36, -0.95);
  const vrmPos = isAtx ? new THREE.Vector3(-0.52, 0.46, -0.78) : new THREE.Vector3(-0.46, 0.40, -0.68);
  const atx24Pos = isAtx ? new THREE.Vector3(1.16, 0.40, -0.50) : new THREE.Vector3(0.88, 0.36, -0.25);
  addDirectionalFlowStream(powerFlowGroup, [epsPos, vrmPos, cpuPos], 0.028, mats.powerFlowHighCurrent, 2);
  addDirectionalFlowStream(powerFlowGroup, [atx24Pos, new THREE.Vector3(0.95, 0.56, -0.58), ramPos], 0.024, mats.powerFlowMain, 2);
  addDirectionalFlowStream(powerFlowGroup, [atx24Pos, new THREE.Vector3(0.86, 0.52, 0.06), chipPos], 0.024, mats.powerFlowMain, 2);
  addDirectionalFlowStream(powerFlowGroup, [atx24Pos, new THREE.Vector3(0.36, 0.50, 0.20), pciePos], 0.022, mats.powerFlowMain, 2);
  powerFlowGroup.visible = false;
  root.add(powerFlowGroup);

  return { root, parts, dataFlowGroup, powerFlowGroup, chassisMeshes, cableMeshes, loadedAssetIds: [assetId] };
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
  gpu: { assetId: 'gpu_triple_fan', targetExtent: 2.85, rotY: -0.32, rotX: 0.22 },
  cpu_cooler: { assetId: 'cooler_dual_tower', targetExtent: 2.35, rotY: -0.35 },
  aio_cooler: { assetId: 'cooler_aio_240', targetExtent: 2.75, rotY: 0 },
  psu: { assetId: 'psu_modular', targetExtent: 2.5, rotY: 0.35 },
  nvme_ssd: { assetId: 'nvme_m2_2280', targetExtent: 2.25, rotY: 0, rotX: 0.22 },
  sata_ssd: { assetId: 'sata_ssd_25', targetExtent: 2.1, rotY: 0 },
  hdd: { assetId: 'hdd_35', targetExtent: 2.35, rotY: 0 },
  case_fans: { assetId: 'case_fan_120', targetExtent: 2.2, rotY: 0 },
  wifi_card: { assetId: 'wifi_pcie', targetExtent: 2.35, rotY: 0.35 },
  wifi_m2: { assetId: 'wifi_m2_2230', targetExtent: 1.85, rotY: 0 },
  laptop_battery: { assetId: 'framework13_battery', targetExtent: 2.55, rotY: 0 },
  expansion_bay: { assetId: 'framework16_expansion_bay', targetExtent: 2.45, rotY: 0 },
  framework13_expansion_card: { assetId: 'framework13_expansion_card', targetExtent: 2.1, rotY: 0.4 },
  framework13_webcam: { assetId: 'framework13_webcam', targetExtent: 2.45, rotY: 0 },
  laptop_cooling: { assetId: 'laptop_cooling_dual', targetExtent: 2.45, rotY: 0 },
  motherboard: { assetId: 'motherboard_atx', targetExtent: 2.6, rotY: 0 },
  motherboard_matx: { assetId: 'motherboard_matx', targetExtent: 2.45, rotY: 0 },
  motherboard_itx: { assetId: 'motherboard_itx', targetExtent: 2.25, rotY: 0 },
  pc_case: { assetId: 'desktop_mid_tower', targetExtent: 2.65, rotY: 0 },
  laptop_display: { assetId: 'framework13_laptop', targetExtent: 2.55, rotY: 0 },
  front_panel: { assetId: 'framework13_expansion_card', targetExtent: 2.1, rotY: 0.4 },
  vrm: { assetId: 'motherboard_atx', targetExtent: 2.6, rotY: 0 },
  chipset: { assetId: 'motherboard_atx', targetExtent: 2.6, rotY: 0 },
  cmos_battery: { assetId: 'motherboard_atx', targetExtent: 2.6, rotY: 0 },
  bios_chip: { assetId: 'motherboard_atx', targetExtent: 2.6, rotY: 0 },
  atx_24pin: { assetId: 'psu_modular', targetExtent: 2.5, rotY: 0.35 },
  eps_8pin: { assetId: 'psu_modular', targetExtent: 2.5, rotY: 0.35 },
  pcie_gpu_power: { assetId: 'gpu_triple_fan', targetExtent: 2.85, rotY: -0.32, rotX: 0.22 },
  sata_data: { assetId: 'sata_ssd_25', targetExtent: 2.25, rotY: 0 },
};

const TEARDOWN_OFFSETS: Record<string, THREE.Vector3> = {
  // RTX 3080 FE modular flow-through fans + backplate/PCB/heatsink/shroud layers
  Fan_1: new THREE.Vector3(0, 0.46, 0),
  Fan_2: new THREE.Vector3(0, -0.46, 0),
  Fan_3: new THREE.Vector3(0, 0, 0.055),
  td_gpu_backplate: new THREE.Vector3(0, 0.34, 0),
  td_gpu_pcb: new THREE.Vector3(0, 0.12, 0),
  td_gpu_heatsink: new THREE.Vector3(0, -0.14, 0),
  td_gpu_shroud: new THREE.Vector3(0, -0.34, 0),
  // CPU Educational IHS delid cutaway (internal PGA/BGA models)
  td_cpu_ihs: new THREE.Vector3(0, 0.16, 0),
  td_cpu_die: new THREE.Vector3(0, 0.04, 0),
  // RAM Dual-Stick separation (Corsair DDR4 & DDR5 kits) + heatspreader/diffuser/PCB layers
  Ram_Stick_1: new THREE.Vector3(-0.08, 0, 0),
  Ram_Stick_2: new THREE.Vector3(0.08, 0, 0),
  td_ram_spreader_l: new THREE.Vector3(-0.14, 0.04, 0),
  td_ram_spreader_r: new THREE.Vector3(0.14, 0.04, 0),
  td_ram_spine: new THREE.Vector3(0, 0.14, 0),
  td_ram_pcb: new THREE.Vector3(0, -0.04, 0),
  // Samsung 990 Pro M.2 2280 NVMe front thermal label lift off PCB
  td_nvme_shield: new THREE.Vector3(0, 0.08, 0),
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

  const fanRotors: FanRotorHandle[] = [];
  collectFanRotors(model, cfg.assetId, fanRotors);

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
    fanRotors,
    chassisMeshes: [],
    cableMeshes: [],
    loadedAssetIds: [cfg.assetId],
  };
}
