import * as THREE from 'three';
import { HardwareMaterialLibrary } from '../materials';
import { MotherboardFormFactor } from '../../types/hardware';

export function tagComponentGroup(group: THREE.Object3D, componentId: string, labelEn: string, labelAr: string) {
  group.userData.componentId = componentId;
  group.userData.labelEn = labelEn;
  group.userData.labelAr = labelAr;
  group.traverse((child) => {
    child.userData.componentId = componentId;
  });
}

function addBox(
  parent: THREE.Object3D,
  w: number,
  h: number,
  d: number,
  mat: THREE.Material,
  x = 0,
  y = 0,
  z = 0,
  cast = true
) {
  const mesh = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), mat);
  mesh.position.set(x, y, z);
  mesh.castShadow = cast;
  mesh.receiveShadow = true;
  parent.add(mesh);
  return mesh;
}

export function buildCpuMesh(mats: HardwareMaterialLibrary, isLaptopBga = false): THREE.Group {
  const g = new THREE.Group();
  // Green/teal PCB substrate
  addBox(g, 0.44, 0.03, 0.44, isLaptopBga ? mats.pcbTeal : mats.pcbGreen, 0, 0.015, 0);
  // Gold contact pad underside
  addBox(g, 0.4, 0.01, 0.4, mats.goldContacts, 0, 0.002, 0, false);
  if (isLaptopBga) {
    // Bare rectangular silicon dies + tiny SMD caps
    addBox(g, 0.24, 0.028, 0.14, mats.siliconDark, -0.05, 0.044, 0);
    addBox(g, 0.1, 0.025, 0.12, mats.siliconDark, 0.13, 0.042, 0);
  } else {
    // Nickel-plated Integrated Heat Spreader (IHS) with stepped flange
    addBox(g, 0.36, 0.02, 0.36, mats.nickelIhs, 0, 0.04, 0);
    addBox(g, 0.31, 0.032, 0.31, mats.nickelIhs, 0, 0.062, 0);
  }
  // Pin-1 Gold Alignment Triangle accent
  addBox(g, 0.04, 0.008, 0.04, mats.goldContacts, -0.18, 0.034, 0.18, false);
  tagComponentGroup(g, 'cpu', isLaptopBga ? 'Mobile CPU (BGA)' : 'CPU', isLaptopBga ? 'معالج محمول (BGA)' : 'المعالج (CPU)');
  return g;
}

export function buildRamStickMesh(mats: HardwareMaterialLibrary, isDdr5 = false): THREE.Group {
  const g = new THREE.Group();
  // PCB core
  addBox(g, 0.04, 0.34, 1.32, mats.pcbDark, 0, 0.19, 0);
  // Dual metallic heatspreader plates
  addBox(g, 0.068, 0.29, 1.3, isDdr5 ? mats.laptopDark : mats.chassisDark, 0, 0.21, 0);
  // Top anodized fin bar
  addBox(g, 0.072, 0.04, 1.28, isDdr5 ? mats.heatsinkAluminum : mats.slotAccent, 0, 0.37, 0);
  // Gold edge finger connector split by key notch
  const notchOffset = isDdr5 ? 0.05 : -0.06;
  const leftLen = 0.62 + notchOffset;
  const rightLen = 0.62 - notchOffset;
  addBox(g, 0.042, 0.05, leftLen, mats.goldContacts, 0, 0.025, -0.65 + leftLen / 2, false);
  addBox(g, 0.042, 0.05, rightLen, mats.goldContacts, 0, 0.025, 0.65 - rightLen / 2, false);
  tagComponentGroup(g, 'ram', isDdr5 ? 'DDR5 DIMM' : 'RAM (DIMM)', isDdr5 ? 'ذاكرة DDR5' : 'الذاكرة العشوائية (RAM)');
  return g;
}

export function buildSoDimmMesh(mats: HardwareMaterialLibrary): THREE.Group {
  const g = new THREE.Group();
  // Compact laptop PCB
  addBox(g, 0.68, 0.022, 0.3, mats.pcbGreen, 0, 0.011, 0);
  // 4 DRAM IC chips on top
  for (let i = 0; i < 4; i++) {
    addBox(g, 0.11, 0.014, 0.16, mats.siliconDark, -0.22 + i * 0.145, 0.028, -0.02);
  }
  // Gold edge pins along bottom edge with notch
  addBox(g, 0.28, 0.012, 0.045, mats.goldContacts, -0.18, 0.011, 0.15, false);
  addBox(g, 0.32, 0.012, 0.045, mats.goldContacts, 0.16, 0.011, 0.15, false);
  tagComponentGroup(g, 'sodimm', 'SO-DIMM RAM', 'ذاكرة محمول (SO-DIMM)');
  return g;
}

export function buildNvmeSsdMesh(mats: HardwareMaterialLibrary): THREE.Group {
  const g = new THREE.Group();
  // 2280 Stick PCB
  addBox(g, 0.8, 0.02, 0.22, mats.pcbDark, 0, 0.01, 0);
  // Controller IC (metallic cap)
  addBox(g, 0.12, 0.018, 0.12, mats.nickelIhs, -0.22, 0.026, 0);
  // 2 NAND Flash packages
  addBox(g, 0.18, 0.018, 0.15, mats.siliconDark, 0.02, 0.026, 0);
  addBox(g, 0.18, 0.018, 0.15, mats.siliconDark, 0.24, 0.026, 0);
  // M-Key gold edge fingers
  addBox(g, 0.05, 0.014, 0.14, mats.goldContacts, -0.41, 0.01, -0.02, false);
  addBox(g, 0.05, 0.014, 0.03, mats.goldContacts, -0.41, 0.01, 0.085, false);
  // Rear mounting semicircle screw notch
  const screw = new THREE.Mesh(new THREE.CylinderGeometry(0.022, 0.022, 0.03, 12), mats.nickelIhs);
  screw.position.set(0.39, 0.02, 0);
  g.add(screw);
  tagComponentGroup(g, 'nvme_ssd', 'M.2 NVMe SSD', 'قرص M.2 NVMe');
  return g;
}

export function buildSataSsdMesh(mats: HardwareMaterialLibrary): THREE.Group {
  const g = new THREE.Group();
  // Slim brushed 2.5" aluminum casing
  addBox(g, 0.72, 0.08, 1.0, mats.laptopDark, 0, 0.04, 0);
  addBox(g, 0.64, 0.01, 0.82, mats.slotAccent, 0, 0.082, 0, false);
  // L-keyed SATA Data + SATA Power edge plugs
  addBox(g, 0.14, 0.03, 0.06, mats.goldContacts, -0.18, 0.035, 0.51);
  addBox(g, 0.26, 0.03, 0.06, mats.goldContacts, 0.08, 0.035, 0.51);
  tagComponentGroup(g, 'sata_ssd', '2.5" SATA SSD', 'قرص SATA SSD');
  return g;
}

export function buildHddMesh(mats: HardwareMaterialLibrary): THREE.Group {
  const g = new THREE.Group();
  // Heavy 3.5" chassis base + brushed metal lid
  addBox(g, 1.02, 0.22, 1.46, mats.chassisDark, 0, 0.11, 0);
  addBox(g, 0.96, 0.03, 1.38, mats.heatsinkAluminum, 0, 0.23, 0);
  // Spindle motor hub ring
  const hub = new THREE.Mesh(new THREE.CylinderGeometry(0.24, 0.24, 0.02, 20), mats.nickelIhs);
  hub.position.set(0, 0.25, -0.1);
  g.add(hub);
  // Bottom controller PCB
  addBox(g, 0.84, 0.02, 0.68, mats.pcbGreen, 0, 0.005, 0.28, false);
  // SATA Data + Power header
  addBox(g, 0.36, 0.04, 0.06, mats.goldContacts, -0.1, 0.05, 0.74);
  tagComponentGroup(g, 'hdd', '3.5" Mechanical HDD', 'قرص ميكانيكي (HDD)');
  return g;
}

export function buildCaseFanMesh(mats: HardwareMaterialLibrary, size = 0.95): THREE.Group {
  const g = new THREE.Group();
  const thickness = 0.18;
  // Outer square frame walls (4 bars so center is genuinely hollow)
  const bar = size * 0.1;
  addBox(g, size, bar, thickness, mats.mattePlastic, 0, size / 2 - bar / 2, 0);
  addBox(g, size, bar, thickness, mats.mattePlastic, 0, -size / 2 + bar / 2, 0);
  addBox(g, bar, size - bar * 2, thickness, mats.mattePlastic, -size / 2 + bar / 2, 0, 0);
  addBox(g, bar, size - bar * 2, thickness, mats.mattePlastic, size / 2 - bar / 2, 0, 0);

  // Center hub + 7 angled blades
  const rotor = new THREE.Group();
  rotor.userData.isFanRotor = true;
  const hub = new THREE.Mesh(new THREE.CylinderGeometry(size * 0.16, size * 0.16, thickness * 0.72, 16), mats.chassisDark);
  hub.rotation.x = Math.PI / 2;
  rotor.add(hub);

  const bladeGeo = new THREE.BoxGeometry(size * 0.34, size * 0.11, 0.018);
  for (let i = 0; i < 7; i++) {
    const angle = (i / 7) * Math.PI * 2;
    const blade = new THREE.Mesh(bladeGeo, mats.fanBlade);
    blade.position.set(Math.cos(angle) * size * 0.27, Math.sin(angle) * size * 0.27, 0);
    blade.rotation.z = angle + 0.35;
    blade.rotation.x = 0.42;
    rotor.add(blade);
  }
  g.add(rotor);

  // Rear airflow support struts (teaches airflow direction!)
  addBox(g, size * 0.82, 0.025, 0.02, mats.slotAccent, 0, 0, -thickness * 0.42, false);
  addBox(g, 0.025, size * 0.82, 0.02, mats.slotAccent, 0, 0, -thickness * 0.42, false);

  tagComponentGroup(g, 'case_fans', 'Case Fan (PWM)', 'مروحة الصندوق');
  return g;
}

export function buildGpuMesh(mats: HardwareMaterialLibrary): THREE.Group {
  const g = new THREE.Group();
  // Main aluminum shroud + anodized backplate
  addBox(g, 2.45, 0.36, 1.05, mats.chassisDark, 0, 0.18, 0);
  addBox(g, 2.42, 0.03, 1.02, mats.laptopDark, 0, 0.375, 0); // Backplate
  addBox(g, 2.25, 0.025, 0.88, mats.pcbDark, 0, 0.34, 0, false); // Internal PCB

  // Visible aluminum heatsink fin stack along side edge
  for (let i = 0; i < 16; i++) {
    addBox(g, 0.03, 0.26, 0.96, mats.heatsinkAluminum, -1.08 + i * 0.145, 0.18, 0, false);
  }
  // Copper heatpipe tubes running horizontally
  for (const yOff of [0.14, 0.24]) {
    const pipe = new THREE.Mesh(new THREE.CylinderGeometry(0.028, 0.028, 2.2, 10), mats.copperHeatpipe);
    pipe.rotation.z = Math.PI / 2;
    pipe.position.set(0, yOff, 0.51);
    g.add(pipe);
  }

  // Triple cooling fans mounted underside
  for (const xOff of [-0.74, 0, 0.74]) {
    const ring = new THREE.Mesh(new THREE.TorusGeometry(0.32, 0.03, 10, 20), mats.slotAccent);
    ring.rotation.x = Math.PI / 2;
    ring.position.set(xOff, 0.005, 0);
    g.add(ring);
    const hub = new THREE.Mesh(new THREE.CylinderGeometry(0.11, 0.11, 0.04, 14), mats.mattePlastic);
    hub.position.set(xOff, 0.01, 0);
    g.add(hub);
  }

  // PCIe x16 gold edge fingers (top/rear edge depending on orientation)
  addBox(g, 0.92, 0.04, 0.06, mats.goldContacts, -0.45, 0.34, -0.54, false);
  // 12V-2x6 power receptacle on front side
  addBox(g, 0.22, 0.1, 0.1, mats.mattePlastic, 0.55, 0.28, 0.54);
  addBox(g, 0.16, 0.05, 0.04, mats.goldContacts, 0.55, 0.28, 0.59, false);
  // Rear steel I/O bracket with HDMI & DisplayPort openings
  addBox(g, 0.04, 0.44, 1.12, mats.nickelIhs, -1.24, 0.2, 0);

  tagComponentGroup(g, 'gpu', 'Dedicated GPU', 'بطاقة الرسوميات (GPU)');
  return g;
}

export function buildAirCoolerMesh(mats: HardwareMaterialLibrary): THREE.Group {
  const g = new THREE.Group();
  // Copper coldplate base
  addBox(g, 0.42, 0.07, 0.42, mats.copperHeatpipe, 0, 0.035, 0);
  // 4 U-shaped copper heatpipes rising into fin stack
  for (const zOff of [-0.14, -0.05, 0.05, 0.14]) {
    const pipeL = new THREE.Mesh(new THREE.CylinderGeometry(0.025, 0.025, 0.88, 10), mats.copperHeatpipe);
    pipeL.position.set(-0.14, 0.48, zOff);
    g.add(pipeL);
    const pipeR = new THREE.Mesh(new THREE.CylinderGeometry(0.025, 0.025, 0.88, 10), mats.copperHeatpipe);
    pipeR.position.set(0.14, 0.48, zOff);
    g.add(pipeR);
  }
  // Stacked aluminum heatsink fins
  for (let i = 0; i < 12; i++) {
    addBox(g, 0.62, 0.018, 0.82, mats.heatsinkAluminum, 0, 0.24 + i * 0.06, 0, false);
  }
  // Anodized top cover plate
  addBox(g, 0.64, 0.04, 0.84, mats.chassisDark, 0, 0.96, 0);
  // Attached 120mm PWM fan on front face
  const fan = buildCaseFanMesh(mats, 0.76);
  fan.rotation.y = Math.PI / 2;
  fan.position.set(0.41, 0.56, 0);
  g.add(fan);

  tagComponentGroup(g, 'cpu_cooler', 'Air Tower CPU Cooler', 'مبرد المعالج الهوائي');
  return g;
}

export function buildAioCoolerMesh(mats: HardwareMaterialLibrary): THREE.Group {
  const g = new THREE.Group();
  // Cylindrical pump coldplate block
  const pump = new THREE.Mesh(new THREE.CylinderGeometry(0.28, 0.3, 0.24, 20), mats.chassisDark);
  pump.position.set(0, 0.12, 0);
  pump.castShadow = true;
  g.add(pump);
  const copperBase = new THREE.Mesh(new THREE.CylinderGeometry(0.26, 0.26, 0.03, 18), mats.copperHeatpipe);
  copperBase.position.set(0, 0.015, 0);
  g.add(copperBase);
  const ring = new THREE.Mesh(new THREE.TorusGeometry(0.21, 0.02, 10, 24), mats.cablePowerAccent);
  ring.rotation.x = Math.PI / 2;
  ring.position.set(0, 0.245, 0);
  g.add(ring);

  // Top-mounted 240mm radiator + dual fans
  const radGroup = new THREE.Group();
  radGroup.position.set(0.45, 1.42, 0.15);
  addBox(radGroup, 1.95, 0.18, 0.92, mats.chassisDark, 0, 0.09, 0);
  for (let i = 0; i < 14; i++) {
    addBox(radGroup, 0.04, 0.14, 0.84, mats.heatsinkAluminum, -0.84 + i * 0.13, 0.09, 0, false);
  }
  for (const xOff of [-0.46, 0.46]) {
    const f = buildCaseFanMesh(mats, 0.84);
    f.rotation.x = Math.PI / 2;
    f.position.set(xOff, -0.08, 0);
    radGroup.add(f);
  }
  g.add(radGroup);

  // Dual braided coolant tubes connecting pump to radiator
  for (const zSign of [-1, 1]) {
    const curve = new THREE.CatmullRomCurve3([
      new THREE.Vector3(0.22, 0.18, zSign * 0.08),
      new THREE.Vector3(0.95, 0.55, zSign * 0.24 + 0.28),
      new THREE.Vector3(1.25, 1.15, zSign * 0.16 + 0.15),
      new THREE.Vector3(1.32, 1.42, zSign * 0.12 + 0.15),
    ]);
    const tube = new THREE.Mesh(new THREE.TubeGeometry(curve, 20, 0.042, 8, false), mats.cableBlack);
    g.add(tube);
  }

  tagComponentGroup(g, 'cpu_cooler', 'AIO Liquid Cooler', 'مبرد المعالج المائي (AIO)');
  return g;
}

export function buildPsuMesh(mats: HardwareMaterialLibrary): THREE.Group {
  const g = new THREE.Group();
  // Heavy steel enclosure
  addBox(g, 1.45, 0.78, 1.32, mats.chassisDark, 0, 0.39, 0);
  // Bottom/top intake fan grille
  const grille = new THREE.Mesh(new THREE.CylinderGeometry(0.46, 0.46, 0.03, 20), mats.slotAccent);
  grille.position.set(0, 0.785, 0);
  g.add(grille);
  // Modular connector bay sockets on front face
  for (let row = 0; row < 2; row++) {
    for (let col = 0; col < 4; col++) {
      addBox(g, 0.05, 0.14, 0.2, mats.mattePlastic, 0.73, 0.24 + row * 0.24, -0.38 + col * 0.25, false);
    }
  }
  // Rear AC C14 socket + power rocker switch
  addBox(g, 0.05, 0.18, 0.22, mats.mattePlastic, -0.73, 0.32, -0.25, false);
  addBox(g, 0.05, 0.14, 0.12, mats.ledAmber, -0.73, 0.32, 0.15, false);

  tagComponentGroup(g, 'psu', 'Power Supply Unit (PSU)', 'مزود الطاقة (PSU)');
  return g;
}

export function buildWifiCardMesh(mats: HardwareMaterialLibrary): THREE.Group {
  const g = new THREE.Group();
  // M.2 2230 PCB + RF metal shield
  addBox(g, 0.34, 0.02, 0.28, mats.pcbGreen, 0, 0.01, 0);
  addBox(g, 0.22, 0.022, 0.22, mats.nickelIhs, 0.02, 0.026, 0);
  // E-Key gold contacts
  addBox(g, 0.04, 0.014, 0.22, mats.goldContacts, -0.17, 0.01, 0, false);
  // Two MHF4 antenna coax posts
  for (const zOff of [-0.07, 0.07]) {
    const post = new THREE.Mesh(new THREE.CylinderGeometry(0.018, 0.018, 0.025, 10), mats.goldContacts);
    post.position.set(0.14, 0.028, zOff);
    g.add(post);
  }
  tagComponentGroup(g, 'wifi_card', 'Wi-Fi / Bluetooth Card', 'بطاقة الواي فاي والبلوتوث');
  return g;
}

export function buildLaptopBatteryMesh(mats: HardwareMaterialLibrary): THREE.Group {
  const g = new THREE.Group();
  // Multi-cell black Li-Po pouch assembly
  addBox(g, 2.55, 0.11, 0.88, mats.batteryPack, 0, 0.055, 0);
  // 3 distinct cell divider seams + warning label strip
  for (const xOff of [-0.82, 0, 0.82]) {
    addBox(g, 0.76, 0.015, 0.8, mats.mattePlastic, xOff, 0.115, 0, false);
  }
  addBox(g, 0.62, 0.01, 0.22, mats.slotAccent, 0, 0.122, 0, false);
  // Internal battery connector cable & plug
  addBox(g, 0.18, 0.05, 0.14, mats.goldContacts, 0.52, 0.06, -0.49);
  tagComponentGroup(g, 'laptop_battery', 'Li-Po Battery Pack', 'بطارية الحاسوب المحمول');
  return g;
}

export function buildLaptopCoolingMesh(mats: HardwareMaterialLibrary, dualFan: boolean): THREE.Group {
  const g = new THREE.Group();
  // CPU coldplate
  addBox(g, 0.42, 0.04, 0.42, mats.copperHeatpipe, -0.25, 0.03, 0);
  if (dualFan) {
    // dGPU coldplate + vapor chamber plate
    addBox(g, 0.48, 0.04, 0.48, mats.copperHeatpipe, 0.45, 0.03, 0.04);
    addBox(g, 1.35, 0.026, 0.36, mats.copperHeatpipe, 0.1, 0.055, -0.05);
  }

  // Heatpipe sweeping to blower fin(s)
  const makePipe = (pts: THREE.Vector3[]) => {
    const curve = new THREE.CatmullRomCurve3(pts);
    const tube = new THREE.Mesh(new THREE.TubeGeometry(curve, 16, 0.032, 8, false), mats.copperHeatpipe);
    g.add(tube);
  };
  makePipe([
    new THREE.Vector3(-0.25, 0.055, 0),
    new THREE.Vector3(-0.75, 0.06, -0.22),
    new THREE.Vector3(-1.18, 0.06, -0.35),
  ]);
  if (dualFan) {
    makePipe([
      new THREE.Vector3(0.45, 0.055, 0.04),
      new THREE.Vector3(0.95, 0.06, -0.22),
      new THREE.Vector3(1.22, 0.06, -0.35),
    ]);
  }

  // Centrifugal blower fan housing(s)
  const fanPositions = dualFan ? [-1.18, 1.18] : [-1.12];
  for (const fx of fanPositions) {
    const housing = new THREE.Mesh(new THREE.CylinderGeometry(0.36, 0.36, 0.1, 20), mats.chassisDark);
    housing.position.set(fx, 0.055, -0.18);
    g.add(housing);
    const hub = new THREE.Mesh(new THREE.CylinderGeometry(0.14, 0.14, 0.11, 14), mats.fanBlade);
    hub.position.set(fx, 0.06, -0.18);
    g.add(hub);
    // Exhaust copper fin stack
    addBox(g, 0.62, 0.09, 0.12, mats.heatsinkAluminum, fx, 0.055, -0.56);
  }

  tagComponentGroup(
    g,
    'laptop_cooling',
    dualFan ? 'Dual-Fan Vapor Chamber' : 'Heatpipe Blower Cooler',
    dualFan ? 'تبريد مزدوج بغرفة بخار' : 'نظام التبريد والأنابيب الحرارية'
  );
  return g;
}

export function buildDetailedMotherboard(
  mats: HardwareMaterialLibrary,
  formFactor: MotherboardFormFactor = 'ATX',
  interactiveSubparts = false
): THREE.Group {
  const g = new THREE.Group();
  const dims =
    formFactor === 'ATX'
      ? { w: 2.55, h: 3.1 }
      : formFactor === 'Micro-ATX'
        ? { w: 2.55, h: 2.55 }
        : { w: 1.85, h: 1.85 };

  // Main multi-layer PCB (lies flat on XZ plane: X = width, Z = height)
  const pcb = addBox(g, dims.w, 0.07, dims.h, mats.pcbDark, 0, 0.035, 0);
  if (interactiveSubparts) {
    tagComponentGroup(pcb, 'motherboard', `Motherboard PCB (${formFactor})`, `اللوحة الأم (${formFactor})`);
  }

  const offsetZ = formFactor === 'Mini-ITX' ? 0.15 : -0.35;
  const offsetX = formFactor === 'Mini-ITX' ? -0.1 : -0.2;

  // CPU Socket assembly
  const socketGrp = new THREE.Group();
  socketGrp.position.set(offsetX, 0.07, offsetZ - 0.35);
  addBox(socketGrp, 0.56, 0.05, 0.56, mats.slotAccent, 0, 0.025, 0);
  addBox(socketGrp, 0.44, 0.02, 0.44, mats.goldContacts, 0, 0.055, 0, false);
  addBox(socketGrp, 0.58, 0.025, 0.04, mats.nickelIhs, 0, 0.06, -0.28);
  if (interactiveSubparts) tagComponentGroup(socketGrp, 'cpu', 'CPU Socket', 'مقبس المعالج (CPU Socket)');
  g.add(socketGrp);

  // VRM Bank (MOSFET heatsinks + Chokes + Solid Capacitors)
  const vrmGrp = new THREE.Group();
  // Left & Top VRM heatsinks
  addBox(vrmGrp, 0.24, 0.22, 1.02, mats.heatsinkAluminum, offsetX - 0.62, 0.18, offsetZ - 0.32);
  addBox(vrmGrp, 0.88, 0.2, 0.22, mats.heatsinkAluminum, offsetX + 0.02, 0.17, offsetZ - 0.88);
  // Chokes & Capacitors row
  for (let i = 0; i < 6; i++) {
    addBox(vrmGrp, 0.09, 0.09, 0.09, mats.siliconDark, offsetX - 0.42, 0.115, offsetZ - 0.66 + i * 0.14);
    const cap = new THREE.Mesh(new THREE.CylinderGeometry(0.032, 0.032, 0.11, 10), mats.nickelIhs);
    cap.position.set(offsetX - 0.78, 0.125, offsetZ - 0.66 + i * 0.14);
    vrmGrp.add(cap);
  }
  if (interactiveSubparts) tagComponentGroup(vrmGrp, 'vrm', 'VRM (MOSFETs/Chokes/Caps)', 'دائرة تنظيم الجهد (VRM)');
  g.add(vrmGrp);

  // DIMM Slots (4 on ATX/mATX, 2 on Mini-ITX)
  const dimmGrp = new THREE.Group();
  const dimmCount = formFactor === 'Mini-ITX' ? 2 : 4;
  for (let i = 0; i < dimmCount; i++) {
    addBox(
      dimmGrp,
      0.06,
      0.11,
      1.32,
      i % 2 === 1 ? mats.slotAccent : mats.mattePlastic,
      offsetX + 0.56 + i * 0.12,
      0.12,
      offsetZ - 0.25
    );
  }
  if (interactiveSubparts) tagComponentGroup(dimmGrp, 'ram', 'DIMM Memory Slots', 'فتحات الذاكرة (DIMM)');
  g.add(dimmGrp);

  // Rear I/O Shroud & Ports (USB, Ethernet, HDMI/DP, Audio)
  const ioGrp = new THREE.Group();
  addBox(ioGrp, 0.28, 0.34, 1.25, mats.nickelIhs, -dims.w / 2 + 0.15, 0.24, offsetZ - 0.32);
  addBox(ioGrp, 0.04, 0.12, 0.14, mats.cablePowerAccent, -dims.w / 2, 0.22, offsetZ - 0.65, false);
  addBox(ioGrp, 0.04, 0.12, 0.14, mats.goldContacts, -dims.w / 2, 0.22, offsetZ - 0.35, false);
  addBox(ioGrp, 0.04, 0.14, 0.18, mats.slotAccent, -dims.w / 2, 0.22, offsetZ - 0.05, false);
  if (interactiveSubparts) tagComponentGroup(ioGrp, 'front_panel', 'Rear I/O & Headers', 'منافذ الإدخال والإخراج (I/O)');
  g.add(ioGrp);

  // Primary PCIe x16 reinforced slot
  const pcieGrp = new THREE.Group();
  const pcieZ = formFactor === 'Mini-ITX' ? 0.64 : 0.48;
  addBox(pcieGrp, 1.28, 0.12, 0.11, mats.nickelIhs, -0.38, 0.13, pcieZ);
  if (formFactor !== 'Mini-ITX') {
    addBox(pcieGrp, 0.42, 0.1, 0.09, mats.mattePlastic, -0.8, 0.12, pcieZ + 0.35);
    addBox(pcieGrp, 1.28, 0.11, 0.1, mats.mattePlastic, -0.38, 0.12, pcieZ + 0.68);
  }
  if (interactiveSubparts) tagComponentGroup(pcieGrp, 'gpu', 'PCIe x16 / x1 Slots', 'فتحات التوسعة (PCIe)');
  g.add(pcieGrp);

  // M.2 NVMe Slot
  const m2Grp = new THREE.Group();
  addBox(m2Grp, 0.86, 0.04, 0.24, mats.slotAccent, -0.32, 0.09, pcieZ - 0.24);
  if (interactiveSubparts) tagComponentGroup(m2Grp, 'nvme_ssd', 'M.2 NVMe Slot', 'فتحة M.2 NVMe');
  g.add(m2Grp);

  // Chipset (PCH) heatsink
  const chipGrp = new THREE.Group();
  addBox(chipGrp, 0.56, 0.12, 0.54, mats.chassisDark, dims.w / 2 - 0.52, 0.13, dims.h / 2 - 0.58);
  addBox(chipGrp, 0.42, 0.02, 0.4, mats.heatsinkAluminum, dims.w / 2 - 0.52, 0.2, dims.h / 2 - 0.58, false);
  if (interactiveSubparts) tagComponentGroup(chipGrp, 'chipset', 'Chipset (PCH)', 'شريحة اللوحة الأم (Chipset)');
  g.add(chipGrp);

  // CMOS Battery (CR2032)
  const cmosGrp = new THREE.Group();
  const cell = new THREE.Mesh(new THREE.CylinderGeometry(0.14, 0.14, 0.045, 20), mats.nickelIhs);
  cell.position.set(0.18, 0.1, pcieZ + (formFactor === 'Mini-ITX' ? -0.34 : 0.22));
  cmosGrp.add(cell);
  if (interactiveSubparts) tagComponentGroup(cmosGrp, 'cmos_battery', 'CMOS Battery (CR2032)', 'بطارية السيموس (CMOS)');
  g.add(cmosGrp);

  // BIOS / UEFI Flash Chip
  const biosGrp = new THREE.Group();
  addBox(biosGrp, 0.12, 0.04, 0.1, mats.siliconDark, dims.w / 2 - 0.92, 0.09, dims.h / 2 - 0.42);
  if (interactiveSubparts) tagComponentGroup(biosGrp, 'bios_chip', 'BIOS / UEFI Flash Chip', 'شريحة BIOS/UEFI');
  g.add(biosGrp);

  // 24-pin ATX & 8-pin EPS Power Headers + POST Debug LEDs
  const pwrGrp = new THREE.Group();
  addBox(pwrGrp, 0.14, 0.16, 0.68, mats.mattePlastic, dims.w / 2 - 0.12, 0.15, offsetZ - 0.22);
  addBox(pwrGrp, 0.26, 0.16, 0.14, mats.mattePlastic, offsetX - 0.65, 0.15, -dims.h / 2 + 0.14);
  // 4 POST Debug LEDs (CPU, DRAM, VGA, BOOT)
  for (let i = 0; i < 4; i++) {
    addBox(pwrGrp, 0.04, 0.03, 0.04, i === 3 ? mats.ledGreen : mats.ledAmber, dims.w / 2 - 0.12, 0.09, offsetZ - 0.72 - i * 0.07, false);
  }
  if (interactiveSubparts) tagComponentGroup(pwrGrp, 'atx_24pin', '24-pin ATX / 8-pin EPS & POST LEDs', 'موصلات الطاقة ومؤشرات POST');
  g.add(pwrGrp);

  // SATA Ports along bottom-right edge
  const sataGrp = new THREE.Group();
  const sataCount = formFactor === 'Mini-ITX' ? 2 : 4;
  for (let i = 0; i < sataCount; i++) {
    addBox(sataGrp, 0.14, 0.1, 0.18, mats.mattePlastic, dims.w / 2 - 0.12, 0.12, 0.22 + i * 0.22);
  }
  if (interactiveSubparts) tagComponentGroup(sataGrp, 'sata_ssd', 'SATA III Ports', 'منافذ SATA');
  g.add(sataGrp);

  if (!interactiveSubparts) {
    tagComponentGroup(g, 'motherboard', 'Motherboard', 'اللوحة الأم (Motherboard)');
  }
  return g;
}
