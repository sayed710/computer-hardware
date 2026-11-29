import * as THREE from 'three';
import { HardwareMaterialLibrary } from '../materials';
import { DesktopCoolerType, LaptopProfile, MotherboardFormFactor } from '../../types/hardware';
import {
  buildAioCoolerMesh,
  buildAirCoolerMesh,
  buildCaseFanMesh,
  buildCpuMesh,
  buildDetailedMotherboard,
  buildGpuMesh,
  buildHddMesh,
  buildLaptopBatteryMesh,
  buildLaptopCoolingMesh,
  buildNvmeSsdMesh,
  buildPsuMesh,
  buildRamStickMesh,
  buildSataSsdMesh,
  buildSoDimmMesh,
  buildWifiCardMesh,
  tagComponentGroup,
} from './componentMeshes';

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

export interface BuiltHardwareScene {
  root: THREE.Group;
  parts: ScenePartHandle[];
  lidPivot?: THREE.Group;
  dataFlowGroup?: THREE.Group;
  chassisMeshes: THREE.Mesh[];
  cableMeshes: Array<{ mesh: THREE.Mesh; endpoints: [string, string]; isPower: boolean }>;
}

function createCableTube(
  points: THREE.Vector3[],
  radius: number,
  mat: THREE.Material
): THREE.Mesh {
  const curve = new THREE.CatmullRomCurve3(points);
  const geo = new THREE.TubeGeometry(curve, 18, radius, 8, false);
  const mesh = new THREE.Mesh(geo, mat);
  mesh.castShadow = false;
  return mesh;
}

export function buildDesktopPcScene(
  mats: HardwareMaterialLibrary,
  coolerType: DesktopCoolerType,
  visibleOnlyStepComponentIds?: string[] | null
): BuiltHardwareScene {
  const root = new THREE.Group();
  const parts: ScenePartHandle[] = [];
  const chassisMeshes: THREE.Mesh[] = [];
  const cableMeshes: BuiltHardwareScene['cableMeshes'] = [];

  const allow = (id: string) =>
    !visibleOnlyStepComponentIds || visibleOnlyStepComponentIds.includes(id);

  // 1. Desktop Mid-Tower Chassis Frame (Width X=4.2, Height Y=4.3, Depth Z=2.1)
  // Bottom sits at Y = 0
  const chassisGroup = new THREE.Group();
  const addChassisBox = (w: number, h: number, d: number, mat: THREE.Material, x: number, y: number, z: number) => {
    const m = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), mat);
    m.position.set(x, y, z);
    m.castShadow = true;
    m.receiveShadow = true;
    chassisGroup.add(m);
    chassisMeshes.push(m);
    return m;
  };

  // Bottom floor + 4 rubberized feet
  addChassisBox(4.2, 0.12, 2.1, mats.chassisDark, 0, 0.18, 0);
  for (const fx of [-1.7, 1.7]) {
    for (const fz of [-0.75, 0.75]) {
      addChassisBox(0.32, 0.12, 0.28, mats.mattePlastic, fx, 0.06, fz);
    }
  }
  // Top roof panel with vent strip
  addChassisBox(4.2, 0.1, 2.1, mats.chassisDark, 0, 4.28, 0);
  // Rear wall
  addChassisBox(0.1, 4.1, 2.1, mats.chassisDark, -2.05, 2.22, 0);
  // Front Mesh Airflow Bezel
  addChassisBox(0.12, 4.1, 2.1, mats.chassisMesh, 2.06, 2.22, 0);
  // Back solid panel + Motherboard Tray
  addChassisBox(4.06, 4.02, 0.08, mats.chassisDark, 0, 2.22, -1.01);
  addChassisBox(3.75, 3.85, 0.05, mats.laptopDark, -0.05, 2.22, -0.68);
  // PSU Shroud Partition (bottom chamber)
  addChassisBox(2.55, 0.06, 1.48, mats.chassisDark, -0.72, 1.15, 0.02);
  addChassisBox(0.06, 0.94, 1.48, mats.chassisDark, 0.56, 0.68, 0.02);

  tagComponentGroup(chassisGroup, 'pc_case', 'PC Case & Chassis', 'صندوق الحاسوب (Chassis)');
  root.add(chassisGroup);
  parts.push({
    componentId: 'pc_case',
    labelEn: 'PC Case',
    labelAr: 'صندوق الحاسوب',
    group: chassisGroup,
    basePosition: new THREE.Vector3(0, 0, 0),
    explodeOffset: new THREE.Vector3(0, 0, -0.45),
    isChassisShell: true,
  });

  // Removable Tempered Glass Side Panel
  const sidePanelGrp = new THREE.Group();
  const glass = new THREE.Mesh(new THREE.BoxGeometry(3.96, 3.92, 0.05), mats.temperedGlass);
  glass.position.set(0, 2.22, 1.03);
  glass.renderOrder = 10;
  sidePanelGrp.add(glass);
  // Dark perimeter frame border around glass
  const frameBarTop = new THREE.Mesh(new THREE.BoxGeometry(4.02, 0.1, 0.06), mats.chassisDark);
  frameBarTop.position.set(0, 4.16, 1.03);
  sidePanelGrp.add(frameBarTop);
  const frameBarBot = new THREE.Mesh(new THREE.BoxGeometry(4.02, 0.1, 0.06), mats.chassisDark);
  frameBarBot.position.set(0, 0.28, 1.03);
  sidePanelGrp.add(frameBarBot);
  tagComponentGroup(sidePanelGrp, 'pc_case', 'Tempered Glass Side Panel', 'الغطاء الزجاجي الجانبي');
  root.add(sidePanelGrp);
  parts.push({
    componentId: 'pc_case_panel',
    labelEn: 'Side Panel',
    labelAr: 'الغطاء الجانبي',
    group: sidePanelGrp,
    basePosition: new THREE.Vector3(0, 0, 0),
    explodeOffset: new THREE.Vector3(0, 0, 2.2),
    isRemovablePanel: true,
  });

  // 2. Motherboard (vertical inside tray: rotated +90° on X so PCB top faces +Z viewer)
  if (allow('motherboard')) {
    const mb = buildDetailedMotherboard(mats, 'ATX', false);
    mb.rotation.x = Math.PI / 2;
    mb.position.set(-0.55, 2.66, -0.62);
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

  // 3. CPU seated on motherboard socket
  if (allow('cpu')) {
    const cpu = buildCpuMesh(mats, false);
    cpu.rotation.x = Math.PI / 2;
    cpu.position.set(-0.75, 3.32, -0.52);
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

  // 4. CPU Cooler (Air Tower or AIO Liquid)
  if (allow('cpu_cooler')) {
    const cooler = coolerType === 'liquid' ? buildAioCoolerMesh(mats) : buildAirCoolerMesh(mats);
    if (coolerType === 'air') {
      cooler.rotation.x = Math.PI / 2;
      cooler.position.set(-0.75, 3.32, -0.44);
    } else {
      cooler.rotation.x = Math.PI / 2;
      cooler.position.set(-0.75, 3.32, -0.44);
    }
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

  // 5. Dual-Channel RAM Modules (Slots A2 & B2)
  if (allow('ram')) {
    const ramGroup = new THREE.Group();
    const r1 = buildRamStickMesh(mats, true);
    r1.rotation.x = Math.PI / 2;
    r1.position.set(-0.08, 3.24, -0.52);
    const r2 = buildRamStickMesh(mats, true);
    r2.rotation.x = Math.PI / 2;
    r2.position.set(0.16, 3.24, -0.52);
    ramGroup.add(r1, r2);
    tagComponentGroup(ramGroup, 'ram', 'DDR5 RAM (Dual Channel)', 'الذاكرة العشوائية (RAM)');
    root.add(ramGroup);
    parts.push({
      componentId: 'ram',
      labelEn: 'RAM (DIMM)',
      labelAr: 'ذاكرة RAM',
      group: ramGroup,
      basePosition: new THREE.Vector3(0, 0, 0),
      explodeOffset: new THREE.Vector3(0.45, 0.35, 1.55),
    });
  }

  // 6. M.2 NVMe SSD
  if (allow('nvme_ssd')) {
    const nvme = buildNvmeSsdMesh(mats);
    nvme.rotation.x = Math.PI / 2;
    nvme.position.set(-0.85, 2.42, -0.51);
    root.add(nvme);
    parts.push({
      componentId: 'nvme_ssd',
      labelEn: 'M.2 NVMe SSD',
      labelAr: 'قرص M.2 NVMe',
      group: nvme,
      basePosition: nvme.position.clone(),
      explodeOffset: new THREE.Vector3(0, -0.1, 1.4),
    });
  }

  // 7. Dedicated Triple-Fan GPU
  if (allow('gpu')) {
    const gpu = buildGpuMesh(mats);
    gpu.position.set(-0.62, 1.82, 0.08);
    root.add(gpu);
    parts.push({
      componentId: 'gpu',
      labelEn: 'Dedicated GPU',
      labelAr: 'بطاقة الرسوميات (GPU)',
      group: gpu,
      basePosition: gpu.position.clone(),
      explodeOffset: new THREE.Vector3(0.2, -0.25, 1.75),
    });
  }

  // 8. Power Supply Unit (PSU)
  if (allow('psu')) {
    const psu = buildPsuMesh(mats);
    psu.position.set(-1.18, 0.25, -0.05);
    root.add(psu);
    parts.push({
      componentId: 'psu',
      labelEn: 'Power Supply (PSU)',
      labelAr: 'مزود الطاقة (PSU)',
      group: psu,
      basePosition: psu.position.clone(),
      explodeOffset: new THREE.Vector3(-0.9, -0.35, 0.6),
    });
  }

  // 9. 2.5" SATA SSD mounted on front tray
  if (allow('sata_ssd')) {
    const sata = buildSataSsdMesh(mats);
    sata.rotation.x = Math.PI / 2;
    sata.position.set(1.18, 2.15, -0.58);
    root.add(sata);
    parts.push({
      componentId: 'sata_ssd',
      labelEn: '2.5" SATA SSD',
      labelAr: 'قرص SATA SSD',
      group: sata,
      basePosition: sata.position.clone(),
      explodeOffset: new THREE.Vector3(0.7, 0.1, 1.05),
    });
  }

  // 10. 3.5" Mechanical HDD in lower front cage
  if (allow('hdd')) {
    const hdd = buildHddMesh(mats);
    hdd.rotation.y = Math.PI / 2;
    hdd.position.set(1.22, 0.3, 0.05);
    root.add(hdd);
    parts.push({
      componentId: 'hdd',
      labelEn: 'Mechanical HDD',
      labelAr: 'قرص ميكانيكي (HDD)',
      group: hdd,
      basePosition: hdd.position.clone(),
      explodeOffset: new THREE.Vector3(1.15, -0.25, 0.55),
    });
  }

  // 11. Case Cooling Fans (2 Front Intake + 1 Rear Exhaust)
  if (allow('case_fans')) {
    const fansGrp = new THREE.Group();
    const frontTop = buildCaseFanMesh(mats, 0.96);
    frontTop.rotation.y = Math.PI / 2;
    frontTop.position.set(1.88, 3.15, 0.05);
    const frontMid = buildCaseFanMesh(mats, 0.96);
    frontMid.rotation.y = Math.PI / 2;
    frontMid.position.set(1.88, 2.08, 0.05);
    const rear = buildCaseFanMesh(mats, 0.92);
    rear.rotation.y = Math.PI / 2;
    rear.position.set(-1.88, 3.25, 0.02);
    fansGrp.add(frontTop, frontMid, rear);
    tagComponentGroup(fansGrp, 'case_fans', 'Case Fans (Intake / Exhaust)', 'مراوح الصندوق');
    root.add(fansGrp);
    parts.push({
      componentId: 'case_fans',
      labelEn: 'Case Fans',
      labelAr: 'مراوح التبريد',
      group: fansGrp,
      basePosition: new THREE.Vector3(0, 0, 0),
      explodeOffset: new THREE.Vector3(1.05, 0.25, 0.35),
    });
  }

  // 12. Routed Power & Data Cables (24-pin ATX, 8-pin EPS, 12V-2x6 GPU, SATA Data)
  if (allow('atx_24pin')) {
    const cablesGrp = new THREE.Group();
    const defs: Array<{ pts: THREE.Vector3[]; r: number; endpoints: [string, string]; isPower: boolean }> = [
      // 24-pin ATX PSU -> Motherboard right edge
      {
        pts: [
          new THREE.Vector3(-0.45, 0.62, -0.35),
          new THREE.Vector3(0.55, 0.9, -0.78),
          new THREE.Vector3(0.85, 2.55, -0.74),
          new THREE.Vector3(0.62, 2.95, -0.52),
        ],
        r: 0.062,
        endpoints: ['psu', 'motherboard'],
        isPower: true,
      },
      // 8-pin EPS PSU -> Top-left CPU power
      {
        pts: [
          new THREE.Vector3(-0.45, 0.7, -0.5),
          new THREE.Vector3(-1.4, 2.0, -0.82),
          new THREE.Vector3(-1.55, 3.85, -0.72),
          new THREE.Vector3(-1.35, 4.02, -0.52),
        ],
        r: 0.042,
        endpoints: ['psu', 'cpu'],
        isPower: true,
      },
      // 12V-2x6 GPU Power PSU -> GPU front header
      {
        pts: [
          new THREE.Vector3(-0.42, 0.72, 0.25),
          new THREE.Vector3(0.05, 1.25, 0.65),
          new THREE.Vector3(-0.08, 1.98, 0.65),
        ],
        r: 0.045,
        endpoints: ['psu', 'gpu'],
        isPower: true,
      },
      // SATA Data Motherboard -> SATA SSD & HDD
      {
        pts: [
          new THREE.Vector3(0.6, 1.95, -0.52),
          new THREE.Vector3(0.95, 1.92, -0.55),
          new THREE.Vector3(1.15, 1.72, -0.55),
        ],
        r: 0.025,
        endpoints: ['motherboard', 'sata_ssd'],
        isPower: false,
      },
    ];

    for (const def of defs) {
      const m = createCableTube(def.pts, def.r, def.isPower ? mats.cableBlack : mats.cableDataAccent);
      cablesGrp.add(m);
      cableMeshes.push({ mesh: m, endpoints: def.endpoints, isPower: def.isPower });
    }
    tagComponentGroup(cablesGrp, 'atx_24pin', 'Power & Data Cables', 'كابلات الطاقة والبيانات');
    root.add(cablesGrp);
    parts.push({
      componentId: 'atx_24pin',
      labelEn: 'Power & Data Cables',
      labelAr: 'كابلات الطاقة والبيانات',
      group: cablesGrp,
      basePosition: new THREE.Vector3(0, 0, 0),
      explodeOffset: new THREE.Vector3(0, 0, 0.65),
      isCable: true,
    });
  }

  return { root, parts, chassisMeshes, cableMeshes };
}

export function buildLaptopScene(
  mats: HardwareMaterialLibrary,
  profile: LaptopProfile
): BuiltHardwareScene {
  const root = new THREE.Group();
  const parts: ScenePartHandle[] = [];
  const chassisMeshes: THREE.Mesh[] = [];
  const cableMeshes: BuiltHardwareScene['cableMeshes'] = [];

  const isGaming = profile === 'gaming';
  const isUltra = profile === 'ultrabook';
  const bodyW = isGaming ? 4.0 : isUltra ? 3.45 : 3.7;
  const bodyD = isGaming ? 2.85 : isUltra ? 2.35 : 2.55;
  const bodyH = isGaming ? 0.28 : isUltra ? 0.14 : 0.2;
  const shellMat = isGaming ? mats.laptopDark : mats.laptopAluminum;

  // 1. Lower Main Deck Chassis + Keyboard & Touchpad (top face)
  const deckGrp = new THREE.Group();
  const basePlate = new THREE.Mesh(new THREE.BoxGeometry(bodyW, bodyH, bodyD), shellMat);
  basePlate.position.set(0, bodyH / 2 + 0.05, 0);
  basePlate.castShadow = true;
  basePlate.receiveShadow = true;
  deckGrp.add(basePlate);
  chassisMeshes.push(basePlate);

  // Recessed Keyboard Keys Grid (top surface)
  const kbTray = new THREE.Mesh(new THREE.BoxGeometry(bodyW * 0.82, 0.02, bodyD * 0.42), mats.mattePlastic);
  kbTray.position.set(0, bodyH + 0.055, -0.18);
  deckGrp.add(kbTray);
  // Touchpad
  const touchpad = new THREE.Mesh(new THREE.BoxGeometry(bodyW * 0.3, 0.015, bodyD * 0.28), mats.slotAccent);
  touchpad.position.set(0, bodyH + 0.054, bodyD * 0.28);
  deckGrp.add(touchpad);
  // Side I/O Ports (USB-C, HDMI, USB-A, Audio Jack)
  for (let i = 0; i < 3; i++) {
    const portL = new THREE.Mesh(new THREE.BoxGeometry(0.04, 0.05, 0.16), mats.mattePlastic);
    portL.position.set(-bodyW / 2 - 0.005, bodyH / 2 + 0.05, -0.55 + i * 0.35);
    deckGrp.add(portL);
    const portR = new THREE.Mesh(new THREE.BoxGeometry(0.04, 0.05, 0.14), mats.mattePlastic);
    portR.position.set(bodyW / 2 + 0.005, bodyH / 2 + 0.05, -0.45 + i * 0.35);
    deckGrp.add(portR);
  }
  tagComponentGroup(deckGrp, 'front_panel', 'Laptop Deck, Keyboard & I/O Ports', 'هيكل المحمول ولوحة المفاتيح والمنافذ');
  root.add(deckGrp);
  parts.push({
    componentId: 'front_panel',
    labelEn: 'Keyboard & I/O Deck',
    labelAr: 'لوحة المفاتيح والمنافذ',
    group: deckGrp,
    basePosition: new THREE.Vector3(0, 0, 0),
    explodeOffset: new THREE.Vector3(0, 0.55, 0),
    isChassisShell: true,
  });

  // 2. Hinged Display Lid Assembly (pivots along rear edge Z = -bodyD/2)
  const lidPivot = new THREE.Group();
  lidPivot.position.set(0, bodyH + 0.06, -bodyD / 2 + 0.04);

  const lidGrp = new THREE.Group();
  // Hinges left & right
  for (const hx of [-bodyW * 0.34, bodyW * 0.34]) {
    const hinge = new THREE.Mesh(new THREE.CylinderGeometry(0.05, 0.05, 0.36, 12), mats.nickelIhs);
    hinge.rotation.z = Math.PI / 2;
    hinge.position.set(hx, 0.03, 0);
    lidGrp.add(hinge);
  }
  // Display Back Cover
  const lidBack = new THREE.Mesh(new THREE.BoxGeometry(bodyW, 0.07, bodyD), shellMat);
  lidBack.position.set(0, 0.05, bodyD / 2);
  lidBack.castShadow = true;
  lidGrp.add(lidBack);
  // Display Bezel + Active Screen Panel facing underside of lid (visible when opened!)
  const screenMesh = new THREE.Mesh(new THREE.BoxGeometry(bodyW * 0.92, 0.015, bodyD * 0.88), mats.screenDisplay);
  screenMesh.position.set(0, 0.01, bodyD / 2);
  screenMesh.rotation.x = Math.PI;
  lidGrp.add(screenMesh);
  // Webcam lens at top bezel edge
  const cam = new THREE.Mesh(new THREE.CylinderGeometry(0.032, 0.032, 0.02, 12), mats.siliconDark);
  cam.position.set(0, 0.012, bodyD - 0.08);
  lidGrp.add(cam);

  tagComponentGroup(lidGrp, 'laptop_display', 'Display Assembly, Hinges & eDP', 'الشاشة والمفصلات وكابل eDP');
  lidPivot.add(lidGrp);
  root.add(lidPivot);
  parts.push({
    componentId: 'laptop_display',
    labelEn: 'Display & Hinges',
    labelAr: 'الشاشة والمفصلات',
    group: lidGrp,
    basePosition: new THREE.Vector3(0, 0, 0),
    explodeOffset: new THREE.Vector3(0, 0.8, -0.7),
  });

  // 3. Internal Laptop Motherboard (mounted inside lower bay, inspected from underside or X-ray)
  const mbGrp = new THREE.Group();
  const lapPcb = new THREE.Mesh(new THREE.BoxGeometry(bodyW * 0.84, 0.035, bodyD * 0.52), mats.pcbTeal);
  lapPcb.position.set(0, 0.14, -bodyD * 0.14);
  mbGrp.add(lapPcb);
  tagComponentGroup(mbGrp, 'motherboard', 'Laptop System Board', 'اللوحة الأم للمحمول');
  root.add(mbGrp);
  parts.push({
    componentId: 'motherboard',
    labelEn: 'Laptop Motherboard',
    labelAr: 'لوحة المحمول الأم',
    group: mbGrp,
    basePosition: new THREE.Vector3(0, 0, 0),
    explodeOffset: new THREE.Vector3(0, -0.35, 0),
  });

  // 4. Soldered Mobile CPU (BGA)
  const cpu = buildCpuMesh(mats, true);
  cpu.rotation.x = Math.PI;
  cpu.position.set(-0.22, 0.12, -0.35);
  root.add(cpu);
  parts.push({
    componentId: 'cpu',
    labelEn: 'Mobile CPU (BGA)',
    labelAr: 'معالج محمول (BGA)',
    group: cpu,
    basePosition: cpu.position.clone(),
    explodeOffset: new THREE.Vector3(0, -0.58, 0),
  });

  // 5. Laptop Cooling System (Single Fan for Business/Ultrabook, Dual Fan Vapor Chamber for Gaming)
  const cooling = buildLaptopCoolingMesh(mats, isGaming);
  cooling.rotation.x = Math.PI;
  cooling.position.set(0, 0.13, -0.45);
  root.add(cooling);
  parts.push({
    componentId: 'laptop_cooling',
    labelEn: isGaming ? 'Dual-Fan Vapor Chamber' : 'Laptop Cooling System',
    labelAr: isGaming ? 'تبريد مزدوج بغرفة بخار' : 'نظام تبريد المحمول',
    group: cooling,
    basePosition: cooling.position.clone(),
    explodeOffset: new THREE.Vector3(0, -0.95, -0.25),
  });

  // 6. Memory: 2x SO-DIMM on Business/Gaming vs Soldered LPDDR Chips on Ultrabook
  const ramGrp = new THREE.Group();
  if (isUltra) {
    for (let i = 0; i < 4; i++) {
      const chip = new THREE.Mesh(new THREE.BoxGeometry(0.18, 0.02, 0.22), mats.siliconDark);
      chip.position.set(0.32 + i * 0.22, 0.115, -0.25);
      ramGrp.add(chip);
    }
    tagComponentGroup(ramGrp, 'sodimm', 'Soldered LPDDR5X RAM', 'ذاكرة مدمجة ملحومة (LPDDR5X)');
  } else {
    const s1 = buildSoDimmMesh(mats);
    s1.rotation.x = Math.PI;
    s1.position.set(0.65, 0.12, -0.05);
    const s2 = buildSoDimmMesh(mats);
    s2.rotation.x = Math.PI;
    s2.position.set(0.65, 0.08, -0.05);
    ramGrp.add(s1, s2);
    tagComponentGroup(ramGrp, 'sodimm', 'SO-DIMM RAM Slots', 'ذاكرة محمول (SO-DIMM)');
  }
  root.add(ramGrp);
  parts.push({
    componentId: 'sodimm',
    labelEn: isUltra ? 'Soldered LPDDR' : 'SO-DIMM RAM',
    labelAr: isUltra ? 'ذاكرة ملحومة (LPDDR)' : 'ذاكرة SO-DIMM',
    group: ramGrp,
    basePosition: new THREE.Vector3(0, 0, 0),
    explodeOffset: new THREE.Vector3(0.45, -0.82, 0.2),
  });

  // 7. M.2 NVMe SSD
  const nvme = buildNvmeSsdMesh(mats);
  nvme.rotation.x = Math.PI;
  nvme.position.set(-0.85, 0.115, 0.05);
  if (isUltra) nvme.scale.set(0.5, 1, 1); // M.2 2230 compact SSD
  root.add(nvme);
  parts.push({
    componentId: 'nvme_ssd',
    labelEn: isUltra ? 'M.2 2230 NVMe SSD' : 'M.2 2280 NVMe SSD',
    labelAr: isUltra ? 'قرص M.2 2230 NVMe' : 'قرص M.2 2280 NVMe',
    group: nvme,
    basePosition: nvme.position.clone(),
    explodeOffset: new THREE.Vector3(-0.55, -0.82, 0.2),
  });

  // 8. Wi-Fi / Bluetooth Card (M.2 2230)
  const wifi = buildWifiCardMesh(mats);
  wifi.rotation.x = Math.PI;
  wifi.position.set(-1.35, 0.115, -0.32);
  root.add(wifi);
  parts.push({
    componentId: 'wifi_card',
    labelEn: 'Wi-Fi / BT Card',
    labelAr: 'بطاقة Wi-Fi والبلوتوث',
    group: wifi,
    basePosition: wifi.position.clone(),
    explodeOffset: new THREE.Vector3(-0.85, -0.75, -0.15),
  });

  // 9. Internal Li-Po Battery Pack
  const battery = buildLaptopBatteryMesh(mats);
  battery.rotation.x = Math.PI;
  battery.scale.set(isGaming ? 1.12 : isUltra ? 0.92 : 1.0, 1, 1);
  battery.position.set(0, 0.14, bodyD * 0.28);
  root.add(battery);
  parts.push({
    componentId: 'laptop_battery',
    labelEn: 'Li-Po Battery',
    labelAr: 'البطارية الداخلية',
    group: battery,
    basePosition: battery.position.clone(),
    explodeOffset: new THREE.Vector3(0, -1.15, 0.5),
  });

  // 10. Removable Bottom Service Cover
  const bottomCoverGrp = new THREE.Group();
  const botPlate = new THREE.Mesh(new THREE.BoxGeometry(bodyW * 0.98, 0.04, bodyD * 0.98), shellMat);
  botPlate.position.set(0, 0.02, 0);
  bottomCoverGrp.add(botPlate);
  // Intake vents on bottom cover
  const vent = new THREE.Mesh(new THREE.BoxGeometry(bodyW * 0.6, 0.045, 0.42), mats.chassisMesh);
  vent.position.set(0, 0.018, -bodyD * 0.25);
  bottomCoverGrp.add(vent);
  tagComponentGroup(bottomCoverGrp, 'pc_case', 'Removable Bottom Cover', 'الغطاء السفلي القابل للفك');
  root.add(bottomCoverGrp);
  parts.push({
    componentId: 'laptop_bottom_cover',
    labelEn: 'Bottom Cover',
    labelAr: 'الغطاء السفلي',
    group: bottomCoverGrp,
    basePosition: new THREE.Vector3(0, 0, 0),
    explodeOffset: new THREE.Vector3(0, -1.75, 0),
    isRemovablePanel: true,
  });

  // Raise laptop slightly so bottom cover sits cleanly above ground plane
  root.position.y = 0.02;

  return { root, parts, lidPivot, chassisMeshes, cableMeshes };
}

export function buildMotherboardExplorerScene(
  mats: HardwareMaterialLibrary,
  formFactor: MotherboardFormFactor
): BuiltHardwareScene {
  const root = new THREE.Group();
  const parts: ScenePartHandle[] = [];
  const chassisMeshes: THREE.Mesh[] = [];
  const cableMeshes: BuiltHardwareScene['cableMeshes'] = [];

  const board = buildDetailedMotherboard(mats, formFactor, true);
  board.position.set(0, 0.08, 0);
  root.add(board);

  // Register interactive sub-groups for explode & labels
  const explodeMap: Record<string, THREE.Vector3> = {
    cpu: new THREE.Vector3(0, 0.55, 0),
    vrm: new THREE.Vector3(-0.35, 0.42, -0.25),
    ram: new THREE.Vector3(0.42, 0.45, 0),
    gpu: new THREE.Vector3(0, 0.35, 0.3),
    nvme_ssd: new THREE.Vector3(0, 0.5, 0.1),
    chipset: new THREE.Vector3(0.35, 0.45, 0.35),
    cmos_battery: new THREE.Vector3(0.1, 0.65, 0.1),
    bios_chip: new THREE.Vector3(0.25, 0.6, 0.2),
    front_panel: new THREE.Vector3(-0.55, 0.35, 0),
    atx_24pin: new THREE.Vector3(0.55, 0.38, -0.1),
    sata_ssd: new THREE.Vector3(0.55, 0.3, 0.25),
  };

  for (const child of board.children) {
    const cid = child.userData.componentId as string | undefined;
    if (cid) {
      parts.push({
        componentId: cid,
        labelEn: child.userData.labelEn || cid,
        labelAr: child.userData.labelAr || cid,
        group: child,
        basePosition: child.position.clone(),
        explodeOffset: explodeMap[cid] ?? new THREE.Vector3(0, 0, 0),
      });
    }
  }

  // Educational Conceptual Data-Flow Bus Overlay (Elevated above board so clearly separated from physical traces)
  const dataFlowGroup = new THREE.Group();
  const offX = formFactor === 'Mini-ITX' ? -0.1 : -0.2;
  const offZ = formFactor === 'Mini-ITX' ? 0.15 : -0.35;
  const cpuPos = new THREE.Vector3(offX, 0.34, offZ - 0.35);
  const ramPos = new THREE.Vector3(offX + 0.72, 0.34, offZ - 0.25);
  const pciePos = new THREE.Vector3(-0.38, 0.34, formFactor === 'Mini-ITX' ? 0.64 : 0.48);
  const nvmePos = new THREE.Vector3(-0.32, 0.34, (formFactor === 'Mini-ITX' ? 0.64 : 0.48) - 0.24);
  const chipPos = new THREE.Vector3(formFactor === 'Mini-ITX' ? 0.42 : 0.76, 0.34, formFactor === 'Mini-ITX' ? 0.4 : 0.96);
  const sataPos = new THREE.Vector3(formFactor === 'Mini-ITX' ? 0.8 : 1.15, 0.34, 0.45);

  // Direct CPU <-> RAM High-Speed Dual-Channel Bus (Blue)
  dataFlowGroup.add(createCableTube([cpuPos, new THREE.Vector3((cpuPos.x + ramPos.x) / 2, 0.48, cpuPos.z), ramPos], 0.032, mats.dataFlowCpuRam));
  // Direct CPU <-> PCIe x16 GPU & Primary NVMe Lanes (Green)
  dataFlowGroup.add(createCableTube([cpuPos, new THREE.Vector3(cpuPos.x - 0.1, 0.52, (cpuPos.z + pciePos.z) / 2), pciePos], 0.036, mats.dataFlowCpuGpu));
  dataFlowGroup.add(createCableTube([cpuPos, new THREE.Vector3(cpuPos.x, 0.44, nvmePos.z), nvmePos], 0.025, mats.dataFlowCpuGpu));
  // CPU <-> Chipset Uplink (DMI / PCIe) -> SATA / Peripherals (Amber)
  dataFlowGroup.add(createCableTube([cpuPos, new THREE.Vector3(0.3, 0.55, 0.2), chipPos], 0.03, mats.dataFlowChipset));
  dataFlowGroup.add(createCableTube([chipPos, new THREE.Vector3(chipPos.x + 0.2, 0.42, (chipPos.z + sataPos.z) / 2), sataPos], 0.022, mats.dataFlowChipset));

  dataFlowGroup.visible = false;
  root.add(dataFlowGroup);

  return { root, parts, dataFlowGroup, chassisMeshes, cableMeshes };
}

export function buildIsolatedComponentScene(
  mats: HardwareMaterialLibrary,
  meshKey: string
): BuiltHardwareScene {
  const root = new THREE.Group();
  let model: THREE.Group;

  switch (meshKey) {
    case 'cpu':
      model = buildCpuMesh(mats, false);
      model.scale.setScalar(3.2);
      break;
    case 'laptop_cpu':
      model = buildCpuMesh(mats, true);
      model.scale.setScalar(3.4);
      break;
    case 'ram':
      model = buildRamStickMesh(mats, false);
      model.scale.setScalar(1.7);
      break;
    case 'ram_ddr5':
      model = buildRamStickMesh(mats, true);
      model.scale.setScalar(1.7);
      break;
    case 'sodimm':
      model = buildSoDimmMesh(mats);
      model.scale.setScalar(2.6);
      break;
    case 'gpu':
      model = buildGpuMesh(mats);
      model.scale.setScalar(1.15);
      break;
    case 'cpu_cooler':
      model = buildAirCoolerMesh(mats);
      model.scale.setScalar(1.8);
      break;
    case 'aio_cooler':
      model = buildAioCoolerMesh(mats);
      model.scale.setScalar(1.1);
      break;
    case 'psu':
      model = buildPsuMesh(mats);
      model.scale.setScalar(1.35);
      break;
    case 'nvme_ssd':
      model = buildNvmeSsdMesh(mats);
      model.scale.setScalar(2.5);
      break;
    case 'sata_ssd':
      model = buildSataSsdMesh(mats);
      model.scale.setScalar(1.9);
      break;
    case 'hdd':
      model = buildHddMesh(mats);
      model.scale.setScalar(1.45);
      break;
    case 'case_fans':
      model = buildCaseFanMesh(mats, 1.3);
      model.scale.setScalar(1.3);
      break;
    case 'wifi_card':
      model = buildWifiCardMesh(mats);
      model.scale.setScalar(4.0);
      break;
    case 'laptop_battery':
      model = buildLaptopBatteryMesh(mats);
      model.scale.setScalar(0.95);
      break;
    case 'laptop_cooling':
      model = buildLaptopCoolingMesh(mats, true);
      model.scale.setScalar(0.95);
      break;
    case 'motherboard_itx':
      model = buildDetailedMotherboard(mats, 'Mini-ITX', false);
      model.scale.setScalar(1.05);
      break;
    case 'motherboard':
    case 'vrm':
    case 'chipset':
    case 'cmos_battery':
    case 'bios_chip':
    case 'front_panel':
    case 'atx_24pin':
    default:
      model = buildDetailedMotherboard(mats, 'ATX', false);
      model.scale.setScalar(0.72);
      break;
  }

  // Center bounding box on Y >= 0.08
  const box = new THREE.Box3().setFromObject(model);
  const center = new THREE.Vector3();
  box.getCenter(center);
  model.position.x -= center.x;
  model.position.z -= center.z;
  model.position.y -= box.min.y - 0.1;

  root.add(model);
  const parts: ScenePartHandle[] = [
    {
      componentId: meshKey,
      labelEn: model.userData.labelEn || meshKey,
      labelAr: model.userData.labelAr || meshKey,
      group: model,
      basePosition: model.position.clone(),
      explodeOffset: new THREE.Vector3(0, 0, 0),
    },
  ];

  return { root, parts, chassisMeshes: [], cableMeshes: [] };
}
