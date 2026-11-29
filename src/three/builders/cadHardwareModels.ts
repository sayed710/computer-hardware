import * as THREE from 'three';
import { LaptopProfile, MotherboardFormFactor } from '../../types/hardware';
import {
  buildAxialFanRotor,
  buildBraidedCableBundle,
  createBeveledBoxGeometry,
  createCircularShroudFrameGeometry,
  createFinArrayInstanced,
  createFlattenedHeatpipeGeometry,
  createHollowFrameGeometry,
  createLaptopKeyboardInstanced,
} from './cadPrimitives';

/**
 * Standardized material palette contract used BOTH during Node.js .glb export
 * (minimal PBR scalars + material slot names) AND at runtime in the browser
 * (full 1024px 5-channel PBR normal/roughness/metalness/AO texture maps).
 */
export interface CadMaterialPalette {
  chassisPowder: THREE.Material;
  chassisMesh: THREE.Material;
  chassisXray?: THREE.Material;
  aluminumCnc: THREE.Material;
  gunmetalAnodized: THREE.Material;
  temperedGlass: THREE.Material;
  pcbMain: THREE.Material;
  pcbGreen: THREE.Material;
  pcbTeal: THREE.Material;
  siliconDie: THREE.Material;
  nickelBrushed: THREE.Material;
  heatsinkFin: THREE.Material;
  copperSintered: THREE.Material;
  goldFingers: THREE.Material;
  goldSolid: THREE.Material;
  mattePolymer: THREE.Material;
  rubberGrommet: THREE.Material;
  slotAccent: THREE.Material;
  fanBlade: THREE.Material;
  cableBraid: THREE.Material;
  cablePowerAccent: THREE.Material;
  cableDataAccent: THREE.Material;
  batteryPouch: THREE.Material;
  batteryLabel: THREE.Material;
  nvmeLabel: THREE.Material;
  psuLabel: THREE.Material;
  gpuBackplate: THREE.Material;
  ramSpread: THREE.Material;
  keyboardLegend: THREE.Material;
  screenDisplay: THREE.Material;
  usbBlue: THREE.Material;
  usbRed: THREE.Material;
  audioGreen: THREE.Material;
  audioPink: THREE.Material;
  ledGreen: THREE.Material;
  ledAmber: THREE.Material;
  ribbonFfc: THREE.Material;
  coaxWhite: THREE.Material;
}

/**
 * Creates a lightweight named PBR material palette for headless Node.js GLB baking.
 * Every material's `.name` matches the runtime hydration slot key in `hydrateGltfMaterials`.
 */
export function createExportMaterialPalette(): CadMaterialPalette {
  const mk = (
    name: string,
    color: number,
    roughness: number,
    metalness: number,
    extra: Partial<THREE.MeshStandardMaterialParameters> = {}
  ) => {
    const m = new THREE.MeshStandardMaterial({ color, roughness, metalness, ...extra });
    m.name = name;
    return m;
  };

  return {
    chassisPowder: mk('mat_chassis_powder', 0x1a1f26, 0.56, 0.42),
    chassisMesh: mk('mat_chassis_mesh', 0x151920, 0.68, 0.38),
    aluminumCnc: mk('mat_aluminum_cnc', 0xb8c0ca, 0.27, 0.88),
    gunmetalAnodized: mk('mat_gunmetal_anodized', 0x262d37, 0.36, 0.72),
    temperedGlass: mk('mat_tempered_glass', 0x8fb5d6, 0.08, 0.08, { transparent: true, opacity: 0.26 }),
    pcbMain: mk('mat_pcb_main', 0x141a22, 0.52, 0.16),
    pcbGreen: mk('mat_pcb_green', 0x174f37, 0.52, 0.14),
    pcbTeal: mk('mat_pcb_teal', 0x12384a, 0.48, 0.18),
    siliconDie: mk('mat_silicon_die', 0x171b22, 0.28, 0.28),
    nickelBrushed: mk('mat_nickel_brushed', 0xcfd6df, 0.2, 0.92),
    heatsinkFin: mk('mat_heatsink_fin', 0xb7c1ce, 0.26, 0.88),
    copperSintered: mk('mat_copper_sintered', 0xc97343, 0.24, 0.92),
    goldFingers: mk('mat_gold_fingers', 0xd8a836, 0.22, 0.92),
    goldSolid: mk('mat_gold_solid', 0xd8a836, 0.2, 0.95),
    mattePolymer: mk('mat_matte_polymer', 0x1b2028, 0.72, 0.06),
    rubberGrommet: mk('mat_rubber_grommet', 0x13161b, 0.88, 0.02),
    slotAccent: mk('mat_slot_accent', 0x4b5563, 0.46, 0.35),
    fanBlade: mk('mat_fan_blade', 0x222831, 0.42, 0.18),
    cableBraid: mk('mat_cable_braid', 0x161a20, 0.84, 0.04),
    cablePowerAccent: mk('mat_cable_power_accent', 0x0284c7, 0.45, 0.12),
    cableDataAccent: mk('mat_cable_data_accent', 0xd97706, 0.45, 0.12),
    batteryPouch: mk('mat_battery_pouch', 0x14181e, 0.58, 0.14),
    batteryLabel: mk('mat_battery_label', 0x222933, 0.55, 0.08),
    nvmeLabel: mk('mat_nvme_label', 0x1d232b, 0.48, 0.15),
    psuLabel: mk('mat_psu_label', 0x1e242d, 0.5, 0.2),
    gpuBackplate: mk('mat_gpu_backplate', 0x202630, 0.34, 0.76),
    ramSpread: mk('mat_ram_spread', 0x242b35, 0.32, 0.78),
    keyboardLegend: mk('mat_keyboard_legend', 0x191d24, 0.62, 0.08),
    screenDisplay: mk('mat_screen_display', 0x101c2d, 0.14, 0.08),
    usbBlue: mk('mat_usb_blue', 0x0284c7, 0.45, 0.1),
    usbRed: mk('mat_usb_red', 0xdc2626, 0.45, 0.1),
    audioGreen: mk('mat_audio_green', 0x16a34a, 0.45, 0.1),
    audioPink: mk('mat_audio_pink', 0xec4899, 0.45, 0.1),
    ledGreen: mk('mat_led_green', 0x10b981, 0.25, 0.1, { emissive: 0x10b981, emissiveIntensity: 0.9 }),
    ledAmber: mk('mat_led_amber', 0xf59e0b, 0.25, 0.1, { emissive: 0xf59e0b, emissiveIntensity: 0.8 }),
    ribbonFfc: mk('mat_ribbon_ffc', 0x1a1f28, 0.38, 0.12),
    coaxWhite: mk('mat_coax_white', 0xd8dee6, 0.65, 0.05),
  };
}

export function tagNodeHierarchy(
  obj: THREE.Object3D,
  componentId: string,
  labelEn: string,
  labelAr: string
) {
  obj.name = `hw_${componentId}`;
  obj.userData.componentId = componentId;
  obj.userData.labelEn = labelEn;
  obj.userData.labelAr = labelAr;
  obj.traverse((child) => {
    child.userData.componentId = componentId;
  });
}

function addPart(
  parent: THREE.Object3D,
  geo: THREE.BufferGeometry,
  mat: THREE.Material,
  x = 0,
  y = 0,
  z = 0,
  cast = true
) {
  const m = new THREE.Mesh(geo, mat);
  m.position.set(x, y, z);
  m.castShadow = cast;
  m.receiveShadow = true;
  parent.add(m);
  return m;
}

// ---------------------------------------------------------------------------
// 1. REALISTIC DESKTOP & MOBILE BGA CPU
// ---------------------------------------------------------------------------
export function buildRealisticCpu(mats: CadMaterialPalette, isLaptopBga = false): THREE.Group {
  const g = new THREE.Group();

  // Multi-layer beveled fiberglass substrate
  addPart(
    g,
    createBeveledBoxGeometry(0.45, 0.024, 0.45, 0.015, 0.004, 1),
    isLaptopBga ? mats.pcbTeal : mats.pcbGreen,
    0,
    0.012,
    0
  );
  // Gold LGA contact pad array on underside
  addPart(g, new THREE.BoxGeometry(0.41, 0.006, 0.41), mats.goldFingers, 0, 0.002, 0, false);

  if (isLaptopBga) {
    // Exposed monolithic compute + SoC silicon dies (mirror-like silicon)
    addPart(g, createBeveledBoxGeometry(0.24, 0.024, 0.14, 0.008, 0.003, 1), mats.siliconDie, -0.055, 0.036, 0);
    addPart(g, createBeveledBoxGeometry(0.11, 0.022, 0.12, 0.006, 0.003, 1), mats.siliconDie, 0.135, 0.035, 0.01);
    // Tiny SMD decoupling capacitors around bare die
    const capGeo = new THREE.BoxGeometry(0.018, 0.009, 0.01);
    const caps = new THREE.InstancedMesh(capGeo, mats.copperSintered, 16);
    const d = new THREE.Object3D();
    for (let i = 0; i < 8; i++) {
      d.position.set(-0.16 + i * 0.045, 0.028, -0.14);
      d.updateMatrix();
      caps.setMatrixAt(i, d.matrix);
      d.position.set(-0.16 + i * 0.045, 0.028, 0.14);
      d.updateMatrix();
      caps.setMatrixAt(8 + i, d.matrix);
    }
    caps.instanceMatrix.needsUpdate = true;
    caps.computeBoundingSphere();
    g.add(caps);
  } else {
    // Authentic stepped nickel-plated AM5/LGA1700 IHS with perimeter SMD cutbacks
    addPart(g, createBeveledBoxGeometry(0.365, 0.018, 0.365, 0.03, 0.004, 2), mats.nickelBrushed, 0, 0.033, 0);
    addPart(g, createBeveledBoxGeometry(0.32, 0.032, 0.32, 0.028, 0.006, 2), mats.nickelBrushed, 0, 0.056, 0);
    // Perimeter micro-capacitors visible along substrate edges
    const smdGeo = new THREE.BoxGeometry(0.014, 0.008, 0.022);
    const smds = new THREE.InstancedMesh(smdGeo, mats.goldSolid, 12);
    const d = new THREE.Object3D();
    for (let i = 0; i < 6; i++) {
      d.position.set(-0.14 + i * 0.056, 0.027, 0.195);
      d.updateMatrix();
      smds.setMatrixAt(i, d.matrix);
      d.position.set(-0.14 + i * 0.056, 0.027, -0.195);
      d.updateMatrix();
      smds.setMatrixAt(6 + i, d.matrix);
    }
    smds.instanceMatrix.needsUpdate = true;
    smds.computeBoundingSphere();
    g.add(smds);
  }

  // Pin-1 Gold Alignment Triangle
  addPart(g, new THREE.CylinderGeometry(0.022, 0.022, 0.004, 3), mats.goldSolid, -0.185, 0.026, 0.185, false);

  tagNodeHierarchy(g, 'cpu', isLaptopBga ? 'Mobile CPU (BGA)' : 'CPU', isLaptopBga ? 'معالج محمول (BGA)' : 'المعالج (CPU)');
  return g;
}

// ---------------------------------------------------------------------------
// 2. REALISTIC DDR4 / DDR5 DIMM & SO-DIMM RAM
// ---------------------------------------------------------------------------
export function buildRealisticRamStick(mats: CadMaterialPalette, isDdr5 = true): THREE.Group {
  const g = new THREE.Group();

  // Thin dark fiberglass PCB core
  addPart(g, new THREE.BoxGeometry(0.024, 0.33, 1.33), mats.pcbMain, 0, 0.185, 0);

  // Dual sculpted chamfered aluminum heatspreaders (left & right faces)
  const plateGeo = createBeveledBoxGeometry(0.024, 0.285, 1.31, 0.012, 0.005, 2);
  addPart(g, plateGeo, isDdr5 ? mats.ramSpread : mats.gunmetalAnodized, -0.024, 0.21, 0);
  addPart(g, plateGeo, isDdr5 ? mats.ramSpread : mats.gunmetalAnodized, 0.024, 0.21, 0);

  // Machined brushed aluminum top spine bar with subtle angled cutouts
  addPart(
    g,
    createBeveledBoxGeometry(0.072, 0.036, 1.29, 0.01, 0.005, 2),
    isDdr5 ? mats.aluminumCnc : mats.slotAccent,
    0,
    0.365,
    0
  );
  // Subtle decorative horizontal ridge fins along heatspreader face
  for (const xSign of [-1, 1]) {
    addPart(g, createBeveledBoxGeometry(0.008, 0.018, 1.18, 0.004, 0.002, 1), mats.aluminumCnc, xSign * 0.037, 0.275, 0, false);
  }

  // Realistic 288-pin Gold Edge Connector split by exact DDR4 vs DDR5 key notch
  const notchOffset = isDdr5 ? 0.045 : -0.065;
  const leftLen = 0.625 + notchOffset;
  const rightLen = 0.625 - notchOffset;
  addPart(g, new THREE.BoxGeometry(0.028, 0.048, leftLen), mats.goldFingers, 0, 0.024, -0.66 + leftLen / 2, false);
  addPart(g, new THREE.BoxGeometry(0.028, 0.048, rightLen), mats.goldFingers, 0, 0.024, 0.66 - rightLen / 2, false);

  tagNodeHierarchy(g, 'ram', isDdr5 ? 'DDR5 DIMM' : 'DDR4 DIMM', isDdr5 ? 'ذاكرة DDR5' : 'ذاكرة DDR4');
  return g;
}

export function buildRealisticSoDimm(mats: CadMaterialPalette): THREE.Group {
  const g = new THREE.Group();
  // Compact 69.6mm laptop PCB
  addPart(g, createBeveledBoxGeometry(0.69, 0.016, 0.3, 0.008, 0.002, 1), mats.pcbMain, 0, 0.008, 0);

  // 8 BGA DRAM IC packages (4 top + 4 bottom) with crisp chamfered silhouettes
  const icGeo = createBeveledBoxGeometry(0.115, 0.014, 0.145, 0.006, 0.002, 1);
  for (let i = 0; i < 4; i++) {
    addPart(g, icGeo, mats.siliconDie, -0.225 + i * 0.15, 0.021, -0.022);
    addPart(g, icGeo, mats.siliconDie, -0.225 + i * 0.15, -0.005, -0.022, false);
  }
  // PMIC chip + micro SMD resistor row
  addPart(g, new THREE.BoxGeometry(0.045, 0.012, 0.045), mats.nickelBrushed, 0, 0.02, 0.088, false);

  // Gold edge finger strip with notch
  addPart(g, new THREE.BoxGeometry(0.28, 0.012, 0.042), mats.goldFingers, -0.19, 0.008, 0.146, false);
  addPart(g, new THREE.BoxGeometry(0.32, 0.012, 0.042), mats.goldFingers, 0.165, 0.008, 0.146, false);

  tagNodeHierarchy(g, 'sodimm', 'SO-DIMM RAM', 'ذاكرة محمول (SO-DIMM)');
  return g;
}

// ---------------------------------------------------------------------------
// 3. REALISTIC M.2 NVMe SSD, 2.5" SATA SSD & 3.5" HDD
// ---------------------------------------------------------------------------
export function buildRealisticNvmeSsd(mats: CadMaterialPalette): THREE.Group {
  const g = new THREE.Group();
  // 2280 Stick PCB
  addPart(g, createBeveledBoxGeometry(0.8, 0.016, 0.22, 0.006, 0.002, 1), mats.pcbMain, 0, 0.008, 0);
  // Technical copper-graphene thermal label across top (matches real 980 PRO / WD Black look)
  addPart(g, new THREE.BoxGeometry(0.66, 0.004, 0.19), mats.nvmeLabel, 0.02, 0.032, 0, false);
  // Nickel-capped PCIe 4.0 Controller IC + DRAM cache + 2 NAND flash dies beneath sticker
  addPart(g, createBeveledBoxGeometry(0.11, 0.015, 0.11, 0.005, 0.002, 1), mats.nickelBrushed, -0.22, 0.022, 0);
  addPart(g, createBeveledBoxGeometry(0.17, 0.015, 0.15, 0.005, 0.002, 1), mats.siliconDie, 0.02, 0.022, 0);
  addPart(g, createBeveledBoxGeometry(0.17, 0.015, 0.15, 0.005, 0.002, 1), mats.siliconDie, 0.24, 0.022, 0);
  // M-Key gold edge fingers
  addPart(g, new THREE.BoxGeometry(0.05, 0.012, 0.14), mats.goldFingers, -0.415, 0.008, -0.022, false);
  addPart(g, new THREE.BoxGeometry(0.05, 0.012, 0.032), mats.goldFingers, -0.415, 0.008, 0.084, false);
  // Rear standoff mounting screw + gold semicircular grounding pad
  const pad = new THREE.Mesh(new THREE.CylinderGeometry(0.032, 0.032, 0.018, 16), mats.goldSolid);
  pad.position.set(0.388, 0.009, 0);
  g.add(pad);
  const screw = new THREE.Mesh(new THREE.CylinderGeometry(0.022, 0.022, 0.024, 14), mats.nickelBrushed);
  screw.position.set(0.388, 0.02, 0);
  g.add(screw);

  tagNodeHierarchy(g, 'nvme_ssd', 'M.2 NVMe SSD', 'قرص M.2 NVMe');
  return g;
}

export function buildRealisticSataSsd(mats: CadMaterialPalette): THREE.Group {
  const g = new THREE.Group();
  // Chamfered 2.5" anodized aluminum enclosure
  addPart(g, createBeveledBoxGeometry(0.7, 0.072, 1.0, 0.035, 0.008, 2), mats.gunmetalAnodized, 0, 0.036, 0);
  // Recessed brushed aluminum nameplate + dark accent stripe
  addPart(g, createBeveledBoxGeometry(0.56, 0.008, 0.72, 0.02, 0.002, 1), mats.aluminumCnc, 0, 0.074, -0.02, false);
  addPart(g, new THREE.BoxGeometry(0.46, 0.01, 0.14), mats.gunmetalAnodized, 0, 0.077, -0.18, false);
  addPart(g, new THREE.BoxGeometry(0.46, 0.01, 0.04), mats.usbBlue, 0, 0.077, -0.04, false);
  // L-keyed SATA Data + SATA Power connector block
  addPart(g, createBeveledBoxGeometry(0.15, 0.032, 0.06, 0.004, 0.002, 1), mats.mattePolymer, -0.17, 0.032, 0.505);
  addPart(g, new THREE.BoxGeometry(0.12, 0.014, 0.04), mats.goldFingers, -0.17, 0.032, 0.525, false);
  addPart(g, createBeveledBoxGeometry(0.27, 0.032, 0.06, 0.004, 0.002, 1), mats.mattePolymer, 0.09, 0.032, 0.505);
  addPart(g, new THREE.BoxGeometry(0.23, 0.014, 0.04), mats.goldFingers, 0.09, 0.032, 0.525, false);

  tagNodeHierarchy(g, 'sata_ssd', '2.5" SATA SSD', 'قرص SATA SSD');
  return g;
}

export function buildRealisticHdd(mats: CadMaterialPalette): THREE.Group {
  const g = new THREE.Group();
  // Die-cast 3.5" dark aluminum body + brushed stainless stamped top cover
  addPart(g, createBeveledBoxGeometry(1.02, 0.21, 1.46, 0.03, 0.01, 2), mats.chassisPowder, 0, 0.105, 0);
  addPart(g, createBeveledBoxGeometry(0.95, 0.028, 1.38, 0.025, 0.006, 2), mats.aluminumCnc, 0, 0.218, 0);
  // Spindle motor bearing hub + actuator pivot screw
  const hub = new THREE.Mesh(new THREE.CylinderGeometry(0.24, 0.26, 0.016, 28), mats.nickelBrushed);
  hub.position.set(0, 0.234, -0.14);
  g.add(hub);
  const centerScrew = new THREE.Mesh(new THREE.CylinderGeometry(0.055, 0.055, 0.024, 16), mats.gunmetalAnodized);
  centerScrew.position.set(0, 0.238, -0.14);
  g.add(centerScrew);
  const pivot = new THREE.Mesh(new THREE.CylinderGeometry(0.07, 0.07, 0.02, 16), mats.nickelBrushed);
  pivot.position.set(-0.28, 0.234, 0.36);
  g.add(pivot);
  // 6 Torx lid perimeter screws
  const scGeo = new THREE.CylinderGeometry(0.02, 0.02, 0.016, 10);
  for (const sx of [-0.42, 0.42]) {
    for (const sz of [-0.6, 0, 0.6]) {
      const sc = new THREE.Mesh(scGeo, mats.nickelBrushed);
      sc.position.set(sx, 0.232, sz);
      g.add(sc);
    }
  }
  // Underside green controller PCB
  addPart(g, createBeveledBoxGeometry(0.84, 0.022, 0.68, 0.015, 0.003, 1), mats.pcbGreen, 0, 0.004, 0.28, false);
  // SATA Data & Power port block
  addPart(g, createBeveledBoxGeometry(0.42, 0.044, 0.06, 0.006, 0.002, 1), mats.mattePolymer, -0.08, 0.048, 0.74);
  addPart(g, new THREE.BoxGeometry(0.36, 0.018, 0.04), mats.goldFingers, -0.08, 0.048, 0.76, false);

  tagNodeHierarchy(g, 'hdd', '3.5" Mechanical HDD', 'قرص ميكانيكي (HDD)');
  return g;
}

// ---------------------------------------------------------------------------
// 4. REALISTIC 120mm PWM CASE FAN (True circular bore + 9 swept airfoil blades)
// ---------------------------------------------------------------------------
export function buildRealisticCaseFan(mats: CadMaterialPalette, size = 0.96): THREE.Group {
  const g = new THREE.Group();
  const thickness = 0.19;

  // True circular-bore extruded PWM fan housing
  const frameGeo = createCircularShroudFrameGeometry(size, size * 0.445, thickness, size * 0.075);
  addPart(g, frameGeo, mats.mattePolymer, 0, 0, 0);

  // 4 Anti-vibration rubber corner mounting pads + screw holes
  const padGeo = createBeveledBoxGeometry(size * 0.13, size * 0.13, thickness * 1.06, 0.012, 0.003, 1);
  for (const sx of [-1, 1]) {
    for (const sy of [-1, 1]) {
      addPart(g, padGeo, mats.rubberGrommet, sx * (size * 0.42), sy * (size * 0.42), 0, false);
    }
  }

  // Swept 9-blade aerodynamic rotor
  const rotor = buildAxialFanRotor(size * 0.43, thickness, 9, mats.fanBlade, mats.gunmetalAnodized, mats.nickelBrushed);
  g.add(rotor);

  // 4 Rear curved stator struts (shows physical exhaust side clearly!)
  for (let i = 0; i < 4; i++) {
    const a = (i / 4) * Math.PI * 2 + Math.PI / 4;
    const strut = new THREE.Mesh(new THREE.BoxGeometry(size * 0.44, 0.024, 0.018), mats.mattePolymer);
    strut.position.set(Math.cos(a) * size * 0.22, Math.sin(a) * size * 0.22, -thickness * 0.42);
    strut.rotation.z = a + 0.15;
    g.add(strut);
  }

  tagNodeHierarchy(g, 'case_fans', 'Case Fan (120mm PWM)', 'مروحة الصندوق (PWM)');
  return g;
}

// ---------------------------------------------------------------------------
// 5. REALISTIC TRIPLE-FAN DEDICATED GPU (Matches Desktop Reference Photo!)
// ---------------------------------------------------------------------------
export function buildRealisticGpu(mats: CadMaterialPalette): THREE.Group {
  const g = new THREE.Group();

  // Anodized brushed aluminum backplate (top face Y=0.39) with flow-through right vent cutout
  addPart(g, createBeveledBoxGeometry(1.65, 0.024, 1.06, 0.02, 0.005, 2), mats.gpuBackplate, -0.44, 0.395, 0);
  // Flow-through frame around right heatsink zone
  const flowFrame = createHollowFrameGeometry(0.86, 1.06, 0.62, 0.76, 0.024, 0.02, 0.015, 0.004);
  flowFrame.rotateX(Math.PI / 2);
  addPart(g, flowFrame, mats.gpuBackplate, 0.81, 0.395, 0);

  // Internal matte PCB layer (shorter than full cooler, authentic modern RTX/RX design!)
  addPart(g, createBeveledBoxGeometry(1.78, 0.022, 0.92, 0.01, 0.002, 1), mats.pcbMain, -0.34, 0.36, -0.02, false);

  // Dense 34-fin vertical aluminum heatsink stack visible along front/top/flow-through!
  const finStack = createFinArrayInstanced(34, 0.018, 0.265, 0.94, 'x', 2.28, mats.heatsinkFin);
  finStack.position.set(0.02, 0.215, 0);
  g.add(finStack);

  // 4 Sintered Copper / Nickel-copper heatpipes traversing full heatsink length
  for (const [yOff, zOff] of [
    [0.145, 0.45],
    [0.245, 0.46],
    [0.18, -0.44],
    [0.27, -0.42],
  ]) {
    const pipe = new THREE.Mesh(new THREE.CylinderGeometry(0.024, 0.024, 2.24, 14), mats.copperSintered);
    pipe.rotation.z = Math.PI / 2;
    pipe.position.set(0.02, yOff, zOff);
    g.add(pipe);
  }

  // Sculpted beveled angular front & bottom dual-tone shroud framing the heatsink
  // Bottom shroud plate with 3 circular cutouts (built from sculpted perimeter + bridges)
  addPart(g, createBeveledBoxGeometry(2.5, 0.095, 0.14, 0.02, 0.008, 2), mats.gunmetalAnodized, 0, 0.1, 0.49);
  addPart(g, createBeveledBoxGeometry(2.5, 0.095, 0.14, 0.02, 0.008, 2), mats.gunmetalAnodized, 0, 0.1, -0.49);
  // Front chamfered accent bar (leaves upper fin stack visibly exposed like real MSI/ASUS/FE GPUs!)
  addPart(g, createBeveledBoxGeometry(2.44, 0.115, 0.06, 0.02, 0.008, 2), mats.chassisPowder, 0, 0.095, 0.54);
  addPart(g, createBeveledBoxGeometry(1.35, 0.032, 0.025, 0.008, 0.004, 1), mats.aluminumCnc, -0.32, 0.11, 0.568, false);
  // End cap nose cover
  addPart(g, createBeveledBoxGeometry(0.07, 0.34, 1.06, 0.02, 0.008, 2), mats.gunmetalAnodized, 1.24, 0.22, 0);

  // 3 Real 9-blade curved axial fans mounted underneath with chamfered trim rings
  for (const xOff of [-0.76, 0, 0.76]) {
    const ring = new THREE.Mesh(new THREE.TorusGeometry(0.355, 0.032, 12, 28), mats.gunmetalAnodized);
    ring.rotation.x = Math.PI / 2;
    ring.position.set(xOff, 0.045, 0);
    g.add(ring);
    const rotor = buildAxialFanRotor(0.34, 0.075, 9, mats.fanBlade, mats.chassisPowder, mats.nickelBrushed);
    rotor.rotation.x = Math.PI / 2;
    rotor.position.set(xOff, 0.055, 0);
    g.add(rotor);
  }

  // Gold PCIe x16 edge connector fingers + rear latch hook
  addPart(g, new THREE.BoxGeometry(0.88, 0.018, 0.075), mats.goldFingers, -0.48, 0.36, -0.52, false);
  addPart(g, new THREE.BoxGeometry(0.14, 0.018, 0.075), mats.goldFingers, -1.04, 0.36, -0.52, false);

  // 12V-2x6 (16-pin) recessed power header on front edge
  addPart(g, createBeveledBoxGeometry(0.24, 0.095, 0.11, 0.01, 0.004, 1), mats.mattePolymer, 0.32, 0.33, 0.51);
  addPart(g, new THREE.BoxGeometry(0.18, 0.045, 0.04), mats.goldSolid, 0.32, 0.33, 0.555, false);

  // Stamped brushed stainless steel 2.5-slot rear I/O bracket with HDMI & 3x DisplayPort ports
  addPart(g, createBeveledBoxGeometry(0.035, 0.46, 1.12, 0.012, 0.004, 1), mats.nickelBrushed, -1.26, 0.21, 0);
  // Recessed port cutouts on rear bracket
  for (let i = 0; i < 4; i++) {
    addPart(g, new THREE.BoxGeometry(0.042, 0.048, 0.14), mats.mattePolymer, -1.27, 0.28, -0.34 + i * 0.22, false);
    addPart(g, new THREE.BoxGeometry(0.02, 0.016, 0.11), mats.goldSolid, -1.28, 0.28, -0.34 + i * 0.22, false);
  }

  tagNodeHierarchy(g, 'gpu', 'Dedicated GPU (Triple-Fan)', 'بطاقة الرسوميات (GPU)');
  return g;
}

// ---------------------------------------------------------------------------
// 6. REALISTIC DUAL-TOWER AIR CPU COOLER & 240mm AIO LIQUID COOLER
// ---------------------------------------------------------------------------
export function buildRealisticAirCooler(mats: CadMaterialPalette): THREE.Group {
  const g = new THREE.Group();

  // Machined nickel-copper coldplate base + crossbar mounting bracket
  addPart(g, createBeveledBoxGeometry(0.42, 0.065, 0.42, 0.02, 0.006, 2), mats.copperSintered, 0, 0.035, 0);
  addPart(g, createBeveledBoxGeometry(0.62, 0.03, 0.14, 0.01, 0.004, 1), mats.nickelBrushed, 0, 0.06, 0);

  // Dual aluminum fin towers (22 thin parallel fins each = 44 fins, 2 InstancedMeshes!)
  for (const xTower of [-0.26, 0.26]) {
    const stack = createFinArrayInstanced(22, 0.34, 0.012, 0.86, 'y', 0.72, mats.heatsinkFin);
    stack.position.set(xTower, 0.56, 0);
    g.add(stack);

    // Anodized dark brushed top shroud cap on each tower
    addPart(g, createBeveledBoxGeometry(0.36, 0.032, 0.88, 0.018, 0.005, 2), mats.gunmetalAnodized, xTower, 0.945, 0);

    // 4 Exposed brushed heatpipe end caps poking cleanly through top plate
    for (const zOff of [-0.28, -0.1, 0.1, 0.28]) {
      const cap = new THREE.Mesh(new THREE.CylinderGeometry(0.024, 0.024, 0.038, 12), mats.nickelBrushed);
      cap.position.set(xTower, 0.968, zOff);
      g.add(cap);
    }
  }

  // 4 Continuous U-shaped sintered copper heatpipes curving out of coldplate into both towers
  for (const zOff of [-0.24, -0.08, 0.08, 0.24]) {
    const curve = new THREE.CatmullRomCurve3([
      new THREE.Vector3(-0.26, 0.95, zOff),
      new THREE.Vector3(-0.26, 0.22, zOff),
      new THREE.Vector3(-0.14, 0.045, zOff * 0.5),
      new THREE.Vector3(0.14, 0.045, zOff * 0.5),
      new THREE.Vector3(0.26, 0.22, zOff),
      new THREE.Vector3(0.26, 0.95, zOff),
    ]);
    const tube = new THREE.Mesh(new THREE.TubeGeometry(curve, 24, 0.022, 10, false), mats.copperSintered);
    g.add(tube);
  }

  // Twin 120mm PWM fans (one center between towers + one intake on front tower!)
  const midFan = buildRealisticCaseFan(mats, 0.78);
  midFan.rotation.y = Math.PI / 2;
  midFan.position.set(0, 0.56, 0);
  g.add(midFan);

  const frontFan = buildRealisticCaseFan(mats, 0.78);
  frontFan.rotation.y = Math.PI / 2;
  frontFan.position.set(0.54, 0.56, 0);
  g.add(frontFan);

  tagNodeHierarchy(g, 'cpu_cooler', 'Dual-Tower Air CPU Cooler', 'مبرد المعالج الهوائي المزدوج');
  return g;
}

export function buildRealisticAioCooler(mats: CadMaterialPalette): THREE.Group {
  const g = new THREE.Group();

  // Machined circular aluminum pump block + copper coldplate
  const coldplate = new THREE.Mesh(new THREE.CylinderGeometry(0.25, 0.25, 0.025, 24), mats.copperSintered);
  coldplate.position.set(0, 0.012, 0);
  g.add(coldplate);
  const body = new THREE.Mesh(new THREE.CylinderGeometry(0.27, 0.29, 0.24, 28), mats.gunmetalAnodized);
  body.position.set(0, 0.14, 0);
  body.castShadow = true;
  g.add(body);
  const mirrorCap = new THREE.Mesh(new THREE.CylinderGeometry(0.23, 0.23, 0.02, 28), mats.siliconDie);
  mirrorCap.position.set(0, 0.262, 0);
  g.add(mirrorCap);
  const ring = new THREE.Mesh(new THREE.TorusGeometry(0.2, 0.014, 12, 32), mats.cablePowerAccent);
  ring.rotation.x = Math.PI / 2;
  ring.position.set(0, 0.272, 0);
  g.add(ring);

  // Top 240mm Radiator with chamfered end tanks + dense aluminum fin core + 2 PWM fans
  const radGrp = new THREE.Group();
  radGrp.position.set(0.45, 1.44, 0.14);
  addPart(radGrp, createBeveledBoxGeometry(2.05, 0.18, 0.94, 0.02, 0.008, 2), mats.chassisPowder, 0, 0.09, 0);
  const radFins = createFinArrayInstanced(30, 0.014, 0.14, 0.84, 'x', 1.72, mats.heatsinkFin);
  radFins.position.set(0, 0.09, 0);
  radGrp.add(radFins);
  for (const xOff of [-0.46, 0.46]) {
    const fan = buildRealisticCaseFan(mats, 0.85);
    fan.rotation.x = Math.PI / 2;
    fan.position.set(xOff, -0.09, 0);
    radGrp.add(fan);
  }
  g.add(radGrp);

  // Dual braided coolant hoses with machined compression fittings
  for (const zSign of [-1, 1]) {
    const curve = new THREE.CatmullRomCurve3([
      new THREE.Vector3(0.24, 0.17, zSign * 0.08),
      new THREE.Vector3(0.95, 0.56, zSign * 0.22 + 0.28),
      new THREE.Vector3(1.26, 1.15, zSign * 0.16 + 0.15),
      new THREE.Vector3(1.36, 1.44, zSign * 0.12 + 0.14),
    ]);
    const hose = new THREE.Mesh(new THREE.TubeGeometry(curve, 24, 0.044, 12, false), mats.cableBraid);
    g.add(hose);
    const fitting = new THREE.Mesh(new THREE.CylinderGeometry(0.056, 0.056, 0.07, 12), mats.nickelBrushed);
    fitting.rotation.z = Math.PI / 2;
    fitting.position.set(0.26, 0.17, zSign * 0.08);
    g.add(fitting);
  }

  tagNodeHierarchy(g, 'cpu_cooler', '240mm AIO Liquid Cooler', 'مبرد المعالج المائي (AIO)');
  return g;
}

// ---------------------------------------------------------------------------
// 7. REALISTIC FULL-MODULAR PSU (ATX 3.1)
// ---------------------------------------------------------------------------
export function buildRealisticPsu(mats: CadMaterialPalette): THREE.Group {
  const g = new THREE.Group();
  // Beveled powder-coated steel PSU enclosure
  addPart(g, createBeveledBoxGeometry(1.48, 0.78, 1.34, 0.025, 0.008, 2), mats.chassisPowder, 0, 0.39, 0);
  // Side technical label decal visible through PSU shroud window (matches reference photo!)
  addPart(g, new THREE.BoxGeometry(1.26, 0.52, 0.008), mats.psuLabel, 0, 0.39, 0.675, false);

  // Top/bottom wire fan grille + recessed fan hub
  for (const r of [0.16, 0.28, 0.4, 0.52]) {
    const ring = new THREE.Mesh(new THREE.TorusGeometry(r, 0.01, 8, 28), mats.nickelBrushed);
    ring.rotation.x = Math.PI / 2;
    ring.position.set(0, 0.788, 0);
    g.add(ring);
  }

  // Modular socket matrix on front face (24-pin, CPU/PCIe 8-pin, 12V-2x6, SATA/Molex)
  for (let row = 0; row < 2; row++) {
    for (let col = 0; col < 4; col++) {
      addPart(
        g,
        createBeveledBoxGeometry(0.05, 0.145, 0.21, 0.006, 0.002, 1),
        mats.mattePolymer,
        0.745,
        0.24 + row * 0.25,
        -0.38 + col * 0.25,
        false
      );
    }
  }

  // Rear AC IEC C14 inlet + rocker switch + exhaust honeycomb strip
  addPart(g, createBeveledBoxGeometry(0.05, 0.19, 0.24, 0.008, 0.002, 1), mats.mattePolymer, -0.745, 0.28, -0.28, false);
  addPart(g, createBeveledBoxGeometry(0.05, 0.14, 0.12, 0.006, 0.002, 1), mats.ledAmber, -0.745, 0.28, 0.08, false);
  addPart(g, new THREE.BoxGeometry(0.02, 0.54, 0.38), mats.chassisMesh, -0.745, 0.42, 0.42, false);

  tagNodeHierarchy(g, 'psu', 'Power Supply Unit (850W Modular)', 'مزود الطاقة (PSU)');
  return g;
}

// ---------------------------------------------------------------------------
// 8. REALISTIC WI-FI M.2 2230 CARD, LAPTOP BATTERY & LAPTOP DUAL-BLOWER COOLING
// ---------------------------------------------------------------------------
export function buildRealisticWifiCard(mats: CadMaterialPalette): THREE.Group {
  const g = new THREE.Group();
  addPart(g, createBeveledBoxGeometry(0.34, 0.016, 0.28, 0.006, 0.002, 1), mats.pcbGreen, 0, 0.008, 0);
  // Stamped EMI RF metal shield + technical label
  addPart(g, createBeveledBoxGeometry(0.22, 0.022, 0.22, 0.008, 0.003, 1), mats.nickelBrushed, 0.02, 0.024, 0);
  // E-Key gold fingers
  addPart(g, new THREE.BoxGeometry(0.042, 0.012, 0.22), mats.goldFingers, -0.175, 0.008, 0, false);
  // Two MHF4 coax gold connectors (MAIN & AUX)
  for (const zOff of [-0.072, 0.072]) {
    const post = new THREE.Mesh(new THREE.CylinderGeometry(0.018, 0.018, 0.024, 14), mats.goldSolid);
    post.position.set(0.142, 0.024, zOff);
    g.add(post);
  }
  tagNodeHierarchy(g, 'wifi_card', 'Wi-Fi 6E / BT M.2 2230 Card', 'بطاقة الواي فاي والبلوتوث');
  return g;
}

export function buildRealisticLaptopBattery(mats: CadMaterialPalette): THREE.Group {
  const g = new THREE.Group();
  // Molded perimeter carrier frame
  addPart(g, createBeveledBoxGeometry(2.62, 0.088, 0.88, 0.03, 0.006, 2), mats.mattePolymer, 0, 0.044, 0);
  // 3 distinct matte-black beveled Li-Po pouch cells seated inside frame
  for (const xOff of [-0.84, 0, 0.84]) {
    addPart(g, createBeveledBoxGeometry(0.79, 0.098, 0.81, 0.022, 0.008, 2), mats.batteryPouch, xOff, 0.052, 0);
  }
  // Warning & specification label strip
  addPart(g, new THREE.BoxGeometry(0.95, 0.006, 0.34), mats.batteryLabel, 0, 0.104, 0, false);
  // 4 Perimeter screw mounting tabs with brass rings
  for (const sx of [-1.32, 1.32]) {
    for (const sz of [-0.32, 0.32]) {
      addPart(g, createBeveledBoxGeometry(0.08, 0.025, 0.09, 0.012, 0.003, 1), mats.mattePolymer, sx, 0.02, sz, false);
    }
  }
  // Multi-wire JST battery harness plug (matches reference teardown!)
  const plug = buildBraidedCableBundle(
    [
      new THREE.Vector3(0.45, 0.055, -0.4),
      new THREE.Vector3(0.48, 0.06, -0.5),
      new THREE.Vector3(0.48, 0.055, -0.58),
    ],
    4,
    0.012,
    'x',
    mats.cableBraid
  );
  g.add(plug);
  addPart(g, createBeveledBoxGeometry(0.22, 0.048, 0.085, 0.008, 0.002, 1), mats.mattePolymer, 0.48, 0.055, -0.61);

  tagNodeHierarchy(g, 'laptop_battery', 'Multi-Cell Li-Po Battery (72Wh)', 'بطارية الليثيوم الداخلية');
  return g;
}

export function buildRealisticLaptopCooling(mats: CadMaterialPalette, dualFan: boolean): THREE.Group {
  const g = new THREE.Group();

  // CPU copper coldplate with 4-arm steel spring retention bracket (matches laptop reference photo!)
  addPart(g, createBeveledBoxGeometry(0.46, 0.032, 0.44, 0.02, 0.004, 1), mats.copperSintered, -0.22, 0.022, 0.02);
  addPart(g, createBeveledBoxGeometry(0.62, 0.014, 0.06, 0.008, 0.002, 1), mats.nickelBrushed, -0.22, 0.04, -0.18, false);
  addPart(g, createBeveledBoxGeometry(0.62, 0.014, 0.06, 0.008, 0.002, 1), mats.nickelBrushed, -0.22, 0.04, 0.22, false);

  if (dualFan) {
    // Dedicated GPU copper coldplate + central vapor chamber spreader
    addPart(g, createBeveledBoxGeometry(0.5, 0.032, 0.48, 0.02, 0.004, 1), mats.copperSintered, 0.44, 0.022, 0.04);
    addPart(g, createBeveledBoxGeometry(0.66, 0.014, 0.06, 0.008, 0.002, 1), mats.nickelBrushed, 0.44, 0.04, -0.18, false);
    addPart(g, createBeveledBoxGeometry(0.66, 0.014, 0.06, 0.008, 0.002, 1), mats.nickelBrushed, 0.44, 0.04, 0.26, false);
  }

  // Dual parallel flattened sintered copper heatpipes sweeping gracefully to rear exhaust fin stacks!
  const makeFlatPipe = (pts: THREE.Vector3[], w = 0.095, h = 0.034) => {
    const geo = createFlattenedHeatpipeGeometry(pts, w, h, 30);
    const mesh = new THREE.Mesh(geo, mats.copperSintered);
    mesh.castShadow = true;
    mesh.receiveShadow = true;
    g.add(mesh);
  };

  if (dualFan) {
    // Primary continuous upper flat copper pipe bridging Left Radiator <-> CPU <-> GPU <-> Right Radiator
    makeFlatPipe([
      new THREE.Vector3(-1.42, 0.052, -0.44),
      new THREE.Vector3(-0.78, 0.052, -0.34),
      new THREE.Vector3(-0.22, 0.052, -0.02),
      new THREE.Vector3(0.44, 0.052, 0.0),
      new THREE.Vector3(0.92, 0.052, -0.34),
      new THREE.Vector3(1.42, 0.052, -0.44),
    ], 0.1, 0.034);
    // Secondary parallel lower flat copper pipe
    makeFlatPipe([
      new THREE.Vector3(-1.38, 0.052, -0.32),
      new THREE.Vector3(-0.72, 0.052, -0.22),
      new THREE.Vector3(-0.22, 0.052, 0.1),
      new THREE.Vector3(0.44, 0.052, 0.12),
      new THREE.Vector3(0.88, 0.052, -0.22),
      new THREE.Vector3(1.38, 0.052, -0.32),
    ], 0.095, 0.034);
  } else {
    makeFlatPipe([
      new THREE.Vector3(-1.38, 0.052, -0.42),
      new THREE.Vector3(-0.76, 0.052, -0.28),
      new THREE.Vector3(-0.22, 0.052, 0.0),
      new THREE.Vector3(0.18, 0.052, 0.02),
    ], 0.095, 0.032);
    makeFlatPipe([
      new THREE.Vector3(-1.35, 0.052, -0.31),
      new THREE.Vector3(-0.72, 0.052, -0.17),
      new THREE.Vector3(-0.22, 0.052, 0.1),
    ], 0.085, 0.032);
  }

  // Radial Centrifugal Blower Turbine(s) + Copper Exhaust Fin Stacks
  const fanPositions = dualFan ? [-1.14, 1.14] : [-1.1];
  for (const fx of fanPositions) {
    // Volute spiral housing shell
    const volute = new THREE.Mesh(new THREE.CylinderGeometry(0.39, 0.41, 0.092, 28), mats.gunmetalAnodized);
    volute.position.set(fx, 0.048, -0.06);
    g.add(volute);
    // Circular recessed intake ring + 28-blade radial turbine impeller!
    const intakeRim = new THREE.Mesh(new THREE.TorusGeometry(0.28, 0.022, 10, 28), mats.mattePolymer);
    intakeRim.rotation.x = Math.PI / 2;
    intakeRim.position.set(fx, 0.094, -0.06);
    g.add(intakeRim);

    const impeller = buildAxialFanRotor(0.27, 0.065, 22, mats.fanBlade, mats.chassisPowder, mats.nickelBrushed);
    impeller.rotation.x = Math.PI / 2;
    impeller.position.set(fx, 0.072, -0.06);
    g.add(impeller);

    // Dense 28-fin Copper Exhaust Radiator Array along rear hinge vent!
    const copperFins = createFinArrayInstanced(26, 0.012, 0.082, 0.16, 'x', 0.68, mats.copperSintered);
    copperFins.position.set(fx, 0.052, -0.46);
    g.add(copperFins);
    // Foam gasket sealing duct between fan and fin stack
    addPart(g, new THREE.BoxGeometry(0.7, 0.085, 0.035), mats.rubberGrommet, fx, 0.052, -0.36, false);
  }

  tagNodeHierarchy(
    g,
    'laptop_cooling',
    dualFan ? 'Dual-Blower Copper Heatpipe Cooling' : 'Single-Blower Heatpipe Cooler',
    dualFan ? 'نظام التبريد المزدوج بالأنابيب النحاسية' : 'نظام التبريد والأنابيب الحرارية'
  );
  return g;
}

// ---------------------------------------------------------------------------
// 9. REALISTIC MOTHERBOARD (ATX / Micro-ATX / Mini-ITX)
// ---------------------------------------------------------------------------
export function buildRealisticMotherboard(
  mats: CadMaterialPalette,
  formFactor: MotherboardFormFactor = 'ATX',
  interactiveSubparts = false
): THREE.Group {
  const g = new THREE.Group();
  const dims =
    formFactor === 'ATX'
      ? { w: 2.58, h: 3.12 }
      : formFactor === 'Micro-ATX'
        ? { w: 2.58, h: 2.58 }
        : { w: 1.88, h: 1.88 };

  // Main multi-layer beveled PCB
  const pcbGrp = new THREE.Group();
  const pcb = addPart(
    pcbGrp,
    createBeveledBoxGeometry(dims.w, 0.056, dims.h, 0.025, 0.005, 1),
    mats.pcbMain,
    0,
    0.028,
    0
  );
  // Gold-plated brass mounting screw rings around board perimeter
  const mountXs = formFactor === 'Mini-ITX' ? [-dims.w / 2 + 0.12, dims.w / 2 - 0.12] : [-dims.w / 2 + 0.12, 0, dims.w / 2 - 0.12];
  const mountZs = formFactor === 'Mini-ITX' ? [-dims.h / 2 + 0.12, dims.h / 2 - 0.12] : [-dims.h / 2 + 0.12, 0, dims.h / 2 - 0.12];
  const ringGeo = new THREE.TorusGeometry(0.032, 0.01, 8, 16);
  for (const mx of mountXs) {
    for (const mz of mountZs) {
      const ring = new THREE.Mesh(ringGeo, mats.goldSolid);
      ring.rotation.x = Math.PI / 2;
      ring.position.set(mx, 0.058, mz);
      pcbGrp.add(ring);
    }
  }
  if (interactiveSubparts) {
    tagNodeHierarchy(pcbGrp, 'motherboard', `Motherboard PCB (${formFactor})`, `اللوحة الأم (${formFactor})`);
  }
  g.add(pcbGrp);
  void pcb;

  const offsetZ = formFactor === 'Mini-ITX' ? 0.14 : -0.36;
  const offsetX = formFactor === 'Mini-ITX' ? -0.1 : -0.22;

  // 1. LGA/AM5 CPU Socket with stainless ILM clamp frame + bent retention lever
  const socketGrp = new THREE.Group();
  socketGrp.position.set(offsetX, 0.056, offsetZ - 0.34);
  addPart(socketGrp, createBeveledBoxGeometry(0.58, 0.042, 0.58, 0.02, 0.005, 1), mats.mattePolymer, 0, 0.021, 0);
  // Stainless steel perimeter ILM frame
  const ilm = createHollowFrameGeometry(0.56, 0.56, 0.44, 0.44, 0.022, 0.02, 0.015, 0.004);
  ilm.rotateX(Math.PI / 2);
  addPart(socketGrp, ilm, mats.nickelBrushed, 0, 0.048, 0);
  // Gold pin bed inside socket
  addPart(socketGrp, new THREE.BoxGeometry(0.43, 0.012, 0.43), mats.goldFingers, 0, 0.043, 0, false);
  // Bent steel ZIF retention arm along side
  const leverCurve = new THREE.CatmullRomCurve3([
    new THREE.Vector3(-0.31, 0.05, -0.26),
    new THREE.Vector3(0.31, 0.05, -0.26),
    new THREE.Vector3(0.33, 0.05, 0.24),
    new THREE.Vector3(0.28, 0.05, 0.3),
  ]);
  socketGrp.add(new THREE.Mesh(new THREE.TubeGeometry(leverCurve, 18, 0.012, 8, false), mats.nickelBrushed));
  if (interactiveSubparts) tagNodeHierarchy(socketGrp, 'cpu', 'CPU Socket (ILM)', 'مقبس المعالج (CPU Socket)');
  g.add(socketGrp);

  // 2. Sculpted Multi-Finned Brushed VRM Heatsinks + Ferrite Chokes + Solid Capacitors
  const vrmGrp = new THREE.Group();
  // Left VRM brushed aluminum block with sculpted cooling fins
  addPart(vrmGrp, createBeveledBoxGeometry(0.28, 0.26, 1.06, 0.02, 0.008, 2), mats.aluminumCnc, offsetX - 0.65, 0.185, offsetZ - 0.3);
  const vrmLeftFins = createFinArrayInstanced(10, 0.29, 0.022, 1.04, 'y', 0.2, mats.heatsinkFin);
  vrmLeftFins.position.set(offsetX - 0.65, 0.19, offsetZ - 0.3);
  vrmGrp.add(vrmLeftFins);
  // Top VRM heatsink
  addPart(vrmGrp, createBeveledBoxGeometry(0.92, 0.22, 0.24, 0.02, 0.008, 2), mats.aluminumCnc, offsetX + 0.02, 0.165, offsetZ - 0.9);
  // 8 Matte Ferrite Power Chokes + 8 Solid Metallic Polymer Capacitors (with dark top band)
  const chokeGeo = createBeveledBoxGeometry(0.088, 0.075, 0.088, 0.01, 0.004, 1);
  const capGeo = new THREE.CylinderGeometry(0.032, 0.032, 0.105, 14);
  for (let i = 0; i < 7; i++) {
    const cz = offsetZ - 0.72 + i * 0.135;
    addPart(vrmGrp, chokeGeo, mats.gunmetalAnodized, offsetX - 0.43, 0.095, cz);
    const cap = new THREE.Mesh(capGeo, mats.nickelBrushed);
    cap.position.set(offsetX - 0.85, 0.108, cz);
    vrmGrp.add(cap);
  }
  for (let i = 0; i < 4; i++) {
    const cx = offsetX - 0.22 + i * 0.15;
    addPart(vrmGrp, chokeGeo, mats.gunmetalAnodized, cx, 0.095, offsetZ - 0.72);
  }
  if (interactiveSubparts) tagNodeHierarchy(vrmGrp, 'vrm', 'VRM (Heatsinks, Chokes & Caps)', 'دائرة تنظيم الجهد (VRM)');
  g.add(vrmGrp);

  // 3. DIMM Memory Slots with recessed channels & end retention latches
  const dimmGrp = new THREE.Group();
  const dimmCount = formFactor === 'Mini-ITX' ? 2 : 4;
  for (let i = 0; i < dimmCount; i++) {
    const sx = offsetX + 0.56 + i * 0.125;
    const slotMat = i % 2 === 1 ? mats.slotAccent : mats.mattePolymer;
    addPart(dimmGrp, createBeveledBoxGeometry(0.056, 0.115, 1.36, 0.008, 0.003, 1), slotMat, sx, 0.112, offsetZ - 0.24);
    // Top & bottom retention clip latches
    addPart(dimmGrp, createBeveledBoxGeometry(0.068, 0.13, 0.065, 0.006, 0.002, 1), mats.aluminumCnc, sx, 0.12, offsetZ - 0.94, false);
    addPart(dimmGrp, createBeveledBoxGeometry(0.068, 0.13, 0.065, 0.006, 0.002, 1), mats.aluminumCnc, sx, 0.12, offsetZ + 0.46, false);
  }
  if (interactiveSubparts) tagNodeHierarchy(dimmGrp, 'ram', 'DIMM Memory Slots', 'فتحات الذاكرة (DIMM)');
  g.add(dimmGrp);

  // 4. Detailed Rear I/O Shroud & Multi-Port Metallic Stack (USB-A Blue/Red, USB-C, RJ45, HDMI/DP, Audio)
  const ioGrp = new THREE.Group();
  const ioX = -dims.w / 2 + 0.16;
  // Brushed aluminum I/O cover housing
  addPart(ioGrp, createBeveledBoxGeometry(0.3, 0.35, 1.32, 0.025, 0.008, 2), mats.gunmetalAnodized, ioX, 0.23, offsetZ - 0.28);
  // Stamped stainless steel port blocks protruding on rear left edge
  const portX = -dims.w / 2 + 0.01;
  // HDMI & DP tower
  addPart(ioGrp, createBeveledBoxGeometry(0.06, 0.22, 0.18, 0.006, 0.002, 1), mats.nickelBrushed, portX, 0.18, offsetZ - 0.78);
  // USB 3.2 Gen1 (Blue tongues) + USB 3.2 Gen2 (Red tongues)
  addPart(ioGrp, createBeveledBoxGeometry(0.06, 0.24, 0.2, 0.006, 0.002, 1), mats.nickelBrushed, portX, 0.19, offsetZ - 0.52);
  addPart(ioGrp, new THREE.BoxGeometry(0.02, 0.025, 0.13), mats.usbBlue, portX - 0.028, 0.14, offsetZ - 0.52, false);
  addPart(ioGrp, new THREE.BoxGeometry(0.02, 0.025, 0.13), mats.usbBlue, portX - 0.028, 0.23, offsetZ - 0.52, false);
  // RJ45 2.5G Ethernet + Red USB stack
  addPart(ioGrp, createBeveledBoxGeometry(0.06, 0.28, 0.22, 0.006, 0.002, 1), mats.nickelBrushed, portX, 0.21, offsetZ - 0.24);
  addPart(ioGrp, new THREE.BoxGeometry(0.02, 0.025, 0.13), mats.usbRed, portX - 0.028, 0.13, offsetZ - 0.24, false);
  // 2x Gold SMA Wi-Fi antenna threaded posts
  for (const az of [offsetZ + 0.02, offsetZ + 0.12]) {
    const sma = new THREE.Mesh(new THREE.CylinderGeometry(0.022, 0.022, 0.09, 12), mats.goldSolid);
    sma.rotation.z = Math.PI / 2;
    sma.position.set(portX - 0.04, 0.18, az);
    ioGrp.add(sma);
  }
  // 3.5mm Audio Jacks (Line-Out Green, Mic Pink)
  const jackGeo = new THREE.CylinderGeometry(0.028, 0.028, 0.04, 12);
  const j1 = new THREE.Mesh(jackGeo, mats.audioGreen);
  j1.rotation.z = Math.PI / 2;
  j1.position.set(portX - 0.025, 0.14, offsetZ + 0.28);
  ioGrp.add(j1);
  const j2 = new THREE.Mesh(jackGeo, mats.audioPink);
  j2.rotation.z = Math.PI / 2;
  j2.position.set(portX - 0.025, 0.24, offsetZ + 0.28);
  ioGrp.add(j2);
  if (interactiveSubparts) tagNodeHierarchy(ioGrp, 'front_panel', 'Rear I/O Stack & Headers', 'منافذ الإدخال والإخراج (I/O)');
  g.add(ioGrp);

  // 5. Steel-Armored PCIe x16 Slot + Secondary Expansion Slots
  const pcieGrp = new THREE.Group();
  const pcieZ = formFactor === 'Mini-ITX' ? 0.64 : 0.48;
  // Steel-reinforced primary x16 slot with right retention latch
  addPart(pcieGrp, createBeveledBoxGeometry(1.28, 0.125, 0.115, 0.008, 0.003, 1), mats.nickelBrushed, -0.38, 0.118, pcieZ);
  addPart(pcieGrp, new THREE.BoxGeometry(1.22, 0.04, 0.05), mats.mattePolymer, -0.38, 0.175, pcieZ, false);
  addPart(pcieGrp, createBeveledBoxGeometry(0.11, 0.11, 0.12, 0.008, 0.002, 1), mats.slotAccent, 0.31, 0.11, pcieZ, false);
  if (formFactor !== 'Mini-ITX') {
    addPart(pcieGrp, createBeveledBoxGeometry(0.42, 0.1, 0.095, 0.006, 0.002, 1), mats.mattePolymer, -0.82, 0.105, pcieZ + 0.36);
    addPart(pcieGrp, createBeveledBoxGeometry(1.28, 0.11, 0.105, 0.006, 0.002, 1), mats.mattePolymer, -0.38, 0.11, pcieZ + 0.7);
  }
  if (interactiveSubparts) tagNodeHierarchy(pcieGrp, 'gpu', 'Steel-Armored PCIe x16 Slots', 'فتحات التوسعة (PCIe)');
  g.add(pcieGrp);

  // 6. M.2 NVMe Socket & Standoff
  const m2Grp = new THREE.Group();
  addPart(m2Grp, createBeveledBoxGeometry(0.1, 0.065, 0.25, 0.006, 0.002, 1), mats.mattePolymer, -0.74, 0.088, pcieZ - 0.24);
  addPart(m2Grp, new THREE.BoxGeometry(0.76, 0.01, 0.23), mats.slotAccent, -0.32, 0.062, pcieZ - 0.24, false);
  const standoff = new THREE.Mesh(new THREE.CylinderGeometry(0.025, 0.025, 0.045, 12), mats.nickelBrushed);
  standoff.position.set(0.05, 0.078, pcieZ - 0.24);
  m2Grp.add(standoff);
  if (interactiveSubparts) tagNodeHierarchy(m2Grp, 'nvme_ssd', 'M.2 NVMe Slot (PCIe 4.0)', 'فتحة M.2 NVMe');
  g.add(m2Grp);

  // 7. Sculpted Angled Chipset (PCH) Brushed Heatsink
  const chipGrp = new THREE.Group();
  const cx = dims.w / 2 - 0.52;
  const cz = dims.h / 2 - 0.56;
  addPart(chipGrp, createBeveledBoxGeometry(0.62, 0.11, 0.58, 0.025, 0.008, 2), mats.gunmetalAnodized, cx, 0.11, cz);
  addPart(chipGrp, createBeveledBoxGeometry(0.46, 0.022, 0.42, 0.015, 0.004, 1), mats.aluminumCnc, cx, 0.172, cz, false);
  if (interactiveSubparts) tagNodeHierarchy(chipGrp, 'chipset', 'Chipset (PCH) Heatsink', 'شريحة اللوحة الأم (Chipset)');
  g.add(chipGrp);

  // 8. CMOS Battery (CR2032 coin cell seated inside plastic holder + steel spring clip)
  const cmosGrp = new THREE.Group();
  const cmZ = pcieZ + (formFactor === 'Mini-ITX' ? -0.34 : 0.22);
  const holder = new THREE.Mesh(new THREE.CylinderGeometry(0.165, 0.17, 0.05, 24), mats.mattePolymer);
  holder.position.set(0.2, 0.08, cmZ);
  cmosGrp.add(holder);
  const cell = new THREE.Mesh(new THREE.CylinderGeometry(0.14, 0.14, 0.048, 24), mats.nickelBrushed);
  cell.position.set(0.2, 0.09, cmZ);
  cmosGrp.add(cell);
  addPart(cmosGrp, new THREE.BoxGeometry(0.06, 0.012, 0.18), mats.nickelBrushed, 0.2, 0.116, cmZ + 0.04, false);
  if (interactiveSubparts) tagNodeHierarchy(cmosGrp, 'cmos_battery', 'CMOS Battery (CR2032)', 'بطارية السيموس (CMOS)');
  g.add(cmosGrp);

  // 9. BIOS / UEFI 8-pin SOIC Flash Chip
  const biosGrp = new THREE.Group();
  const bx = dims.w / 2 - 0.94;
  const bz = dims.h / 2 - 0.42;
  addPart(biosGrp, createBeveledBoxGeometry(0.12, 0.036, 0.1, 0.006, 0.002, 1), mats.siliconDie, bx, 0.074, bz);
  for (let i = 0; i < 4; i++) {
    addPart(biosGrp, new THREE.BoxGeometry(0.016, 0.015, 0.135), mats.nickelBrushed, bx - 0.038 + i * 0.025, 0.064, bz, false);
  }
  if (interactiveSubparts) tagNodeHierarchy(biosGrp, 'bios_chip', 'BIOS / UEFI Flash Chip', 'شريحة BIOS/UEFI');
  g.add(biosGrp);

  // 10. 24-pin ATX + 8-pin EPS Power Headers + 4 POST Debug LEDs
  const pwrGrp = new THREE.Group();
  addPart(pwrGrp, createBeveledBoxGeometry(0.14, 0.155, 0.72, 0.01, 0.004, 1), mats.mattePolymer, dims.w / 2 - 0.12, 0.134, offsetZ - 0.22);
  addPart(pwrGrp, createBeveledBoxGeometry(0.27, 0.155, 0.14, 0.01, 0.004, 1), mats.mattePolymer, offsetX - 0.65, 0.134, -dims.h / 2 + 0.14);
  for (let i = 0; i < 4; i++) {
    addPart(
      pwrGrp,
      new THREE.BoxGeometry(0.042, 0.024, 0.042),
      i === 3 ? mats.ledGreen : mats.ledAmber,
      dims.w / 2 - 0.12,
      0.072,
      offsetZ - 0.74 - i * 0.068,
      false
    );
  }
  if (interactiveSubparts) tagNodeHierarchy(pwrGrp, 'atx_24pin', '24-pin ATX / 8-pin EPS & POST LEDs', 'موصلات الطاقة ومؤشرات POST');
  g.add(pwrGrp);

  // 11. Right-Angled SATA III Ports
  const sataGrp = new THREE.Group();
  const sataCount = formFactor === 'Mini-ITX' ? 2 : 4;
  for (let i = 0; i < sataCount; i++) {
    addPart(sataGrp, createBeveledBoxGeometry(0.15, 0.095, 0.18, 0.008, 0.002, 1), mats.mattePolymer, dims.w / 2 - 0.12, 0.104, 0.2 + i * 0.22);
  }
  if (interactiveSubparts) tagNodeHierarchy(sataGrp, 'sata_ssd', 'SATA III Ports', 'منافذ SATA');
  g.add(sataGrp);

  if (!interactiveSubparts) {
    tagNodeHierarchy(g, 'motherboard', `Motherboard (${formFactor})`, `اللوحة الأم (${formFactor})`);
  }
  return g;
}

// ---------------------------------------------------------------------------
// 10. REALISTIC DESKTOP MID-TOWER CHASSIS SHELL (Matches Reference Photo!)
// ---------------------------------------------------------------------------
export function buildRealisticDesktopChassis(mats: CadMaterialPalette): {
  shellGroup: THREE.Group;
  sidePanelGroup: THREE.Group;
  shellMeshes: THREE.Mesh[];
} {
  const shellGroup = new THREE.Group();
  const shellMeshes: THREE.Mesh[] = [];

  const addShell = (geo: THREE.BufferGeometry, mat: THREE.Material, x: number, y: number, z: number) => {
    const m = addPart(shellGroup, geo, mat, x, y, z);
    shellMeshes.push(m);
    return m;
  };

  // 4 Angled rubber-padded industrial chassis feet (sit cleanly on Y=0)
  for (const fx of [-1.72, 1.72]) {
    for (const fz of [-0.74, 0.74]) {
      addShell(createBeveledBoxGeometry(0.42, 0.16, 0.3, 0.03, 0.01, 2), mats.chassisPowder, fx, 0.095, fz);
      addShell(new THREE.BoxGeometry(0.36, 0.024, 0.24), mats.rubberGrommet, fx, 0.012, fz);
    }
  }

  // Bottom floor deck
  addShell(createBeveledBoxGeometry(4.24, 0.11, 2.14, 0.025, 0.008, 2), mats.chassisPowder, 0, 0.22, 0);
  // Top roof panel with recessed magnetic mesh dust filter strip
  addShell(createBeveledBoxGeometry(4.24, 0.11, 2.14, 0.025, 0.008, 2), mats.chassisPowder, 0, 4.32, 0);
  addShell(createBeveledBoxGeometry(2.8, 0.022, 1.48, 0.03, 0.004, 1), mats.chassisMesh, -0.1, 4.38, 0.04);

  // Rear structural steel wall with rear vent grid + PCIe louver slots
  addShell(createBeveledBoxGeometry(0.09, 4.04, 2.12, 0.02, 0.006, 1), mats.chassisPowder, -2.07, 2.27, 0);
  addShell(new THREE.BoxGeometry(0.02, 1.12, 1.08), mats.chassisMesh, -2.01, 3.3, 0.02);
  // 7 Stamped rear PCIe expansion slot bracket covers
  for (let i = 0; i < 7; i++) {
    addShell(new THREE.BoxGeometry(0.03, 0.08, 0.92), mats.gunmetalAnodized, -2.01, 1.32 + i * 0.13, 0.06);
  }

  // Front Sculpted Chamfered Bezel Frame + Recessed Perforated Airflow Mesh Panel
  const frontBezel = createHollowFrameGeometry(2.14, 4.16, 1.72, 3.74, 0.22, 0.045, 0.025, 0.012);
  frontBezel.rotateY(Math.PI / 2);
  addShell(frontBezel, mats.chassisPowder, 2.08, 2.27, 0);
  addShell(new THREE.BoxGeometry(0.03, 3.72, 1.7), mats.chassisMesh, 2.14, 2.27, 0);

  // Rear solid steel side panel + Internal Motherboard Tray with cable-management bar & rubber grommets
  addShell(createBeveledBoxGeometry(4.12, 4.06, 0.07, 0.02, 0.006, 1), mats.chassisPowder, 0, 2.27, -1.03);
  addShell(createBeveledBoxGeometry(3.82, 3.86, 0.045, 0.02, 0.004, 1), mats.gunmetalAnodized, -0.05, 2.27, -0.7);
  // Vertical cable-routing bar + 3 rubber grommets (matches Corsair/NZXT reference layout!)
  addShell(createBeveledBoxGeometry(0.42, 3.2, 0.16, 0.02, 0.006, 1), mats.chassisPowder, 1.02, 2.65, -0.6);
  for (const gy of [1.8, 2.6, 3.4]) {
    addShell(createBeveledBoxGeometry(0.14, 0.42, 0.055, 0.02, 0.004, 1), mats.rubberGrommet, 0.78, gy, -0.66);
  }

  // Full-length ventilated PSU shroud with side PSU branding cutout window (matches reference photo!)
  addShell(createBeveledBoxGeometry(3.86, 0.055, 1.56, 0.015, 0.004, 1), mats.chassisPowder, -0.1, 1.15, 0.04);
  addShell(new THREE.BoxGeometry(2.2, 0.015, 0.9), mats.chassisMesh, -0.45, 1.18, 0.04);
  // Front PSU shroud vertical wall with rectangular cutout window directly over the PSU (-1.18)
  const psuWindowWall = createHollowFrameGeometry(1.74, 0.9, 1.24, 0.56, 0.05, 0.015, 0.015, 0.004);
  addShell(psuWindowWall, mats.chassisPowder, -1.16, 0.69, 0.8);
  // Solid right-half PSU shroud wall covering the drive/cable bay
  addShell(createBeveledBoxGeometry(2.14, 0.9, 0.05, 0.015, 0.004, 1), mats.chassisPowder, 0.76, 0.69, 0.8);

  tagNodeHierarchy(shellGroup, 'pc_case', 'Mid-Tower Airflow Chassis', 'صندوق الحاسوب (Mid-Tower)');

  // Removable Tempered Glass Side Panel with black silkscreen border + 4 knurled thumbscrews
  const sidePanelGroup = new THREE.Group();
  const glass = new THREE.Mesh(new THREE.BoxGeometry(3.96, 3.92, 0.036), mats.temperedGlass);
  glass.position.set(0, 2.27, 1.04);
  glass.renderOrder = 10;
  sidePanelGroup.add(glass);

  const glassBorder = createHollowFrameGeometry(4.06, 4.02, 3.76, 3.72, 0.044, 0.02, 0.01, 0.004);
  addPart(sidePanelGroup, glassBorder, mats.mattePolymer, 0, 2.27, 1.045, false);

  const screwGeo = new THREE.CylinderGeometry(0.042, 0.042, 0.045, 16);
  for (const sx of [-1.92, 1.92]) {
    for (const sy of [0.42, 4.12]) {
      const th = new THREE.Mesh(screwGeo, mats.nickelBrushed);
      th.rotation.x = Math.PI / 2;
      th.position.set(sx, sy, 1.08);
      sidePanelGroup.add(th);
    }
  }
  tagNodeHierarchy(sidePanelGroup, 'pc_case', 'Tempered Glass Side Panel', 'الغطاء الزجاجي الجانبي');

  return { shellGroup, sidePanelGroup, shellMeshes };
}

// ---------------------------------------------------------------------------
// 11. REALISTIC CNC UNIBODY LAPTOP DECK, KEYBOARD, DISPLAY LID & BOTTOM COVER
// ---------------------------------------------------------------------------
export function buildRealisticLaptopChassisParts(
  mats: CadMaterialPalette,
  profile: LaptopProfile
): {
  deckGroup: THREE.Group;
  lidPivot: THREE.Group;
  lidGroup: THREE.Group;
  bottomCoverGroup: THREE.Group;
  internalMotherboardGroup: THREE.Group;
  chassisMeshes: THREE.Mesh[];
  dims: { bodyW: number; bodyD: number; bodyH: number };
} {
  const isGaming = profile === 'gaming';
  const isUltra = profile === 'ultrabook';
  const bodyW = isGaming ? 4.04 : isUltra ? 3.46 : 3.74;
  const bodyD = isGaming ? 2.84 : isUltra ? 2.36 : 2.58;
  const bodyH = isGaming ? 0.25 : isUltra ? 0.135 : 0.185;
  const shellMat = isGaming ? mats.gunmetalAnodized : mats.aluminumCnc;

  const chassisMeshes: THREE.Mesh[] = [];

  // 1. CNC Machined Unibody Deck with chamfered corners, recessed keyboard cavity, 78 real 3D keys & glass touchpad
  const deckGroup = new THREE.Group();
  // Perimeter CNC wall frame (hollow underneath so real internals sit cleanly inside!)
  const perimeterLip = createHollowFrameGeometry(bodyW, bodyD, bodyW - 0.16, bodyD - 0.16, bodyH, 0.11, 0.07, 0.012);
  perimeterLip.rotateX(Math.PI / 2);
  const lipMesh = addPart(deckGroup, perimeterLip, shellMat, 0, bodyH / 2 + 0.04, 0);
  chassisMeshes.push(lipMesh);

  // Top palmrest & keyboard deck surface (sits cleanly atop perimeter walls)
  const topDeck = addPart(
    deckGroup,
    createBeveledBoxGeometry(bodyW - 0.02, 0.032, bodyD - 0.02, 0.1, 0.008, 2),
    shellMat,
    0,
    bodyH + 0.03,
    0
  );
  chassisMeshes.push(topDeck);

  // Recessed Keyboard Well + Backplate + 78 Real 3D Beveled Chiclet Keys!
  const kbW = bodyW * 0.78;
  const kbD = bodyD * 0.43;
  const kbZ = -bodyD * 0.07;
  addPart(deckGroup, createBeveledBoxGeometry(kbW + 0.06, 0.014, kbD + 0.06, 0.03, 0.003, 1), mats.mattePolymer, 0, bodyH + 0.044, kbZ, false);
  const keysInst = createLaptopKeyboardInstanced(kbW, kbD, mats.mattePolymer);
  keysInst.position.set(0, bodyH + 0.049, kbZ);
  deckGroup.add(keysInst);
  // Crisp backlit white key legends overlay (polygonOffset prevents any Z-fighting!)
  const legendPlane = new THREE.Mesh(new THREE.PlaneGeometry(kbW, kbD), mats.keyboardLegend);
  legendPlane.rotation.x = -Math.PI / 2;
  legendPlane.position.set(0, bodyH + 0.064, kbZ);
  deckGroup.add(legendPlane);

  // Dual laser-drilled stereo speaker grilles flanking keyboard
  const spkW = bodyW * 0.065;
  for (const sx of [-(kbW / 2 + spkW * 0.9), kbW / 2 + spkW * 0.9]) {
    addPart(deckGroup, new THREE.BoxGeometry(spkW, 0.006, kbD * 0.88), mats.chassisMesh, sx, bodyH + 0.047, kbZ, false);
  }

  // Precision Glass Touchpad with diamond-cut chamfered border
  const tpW = bodyW * 0.31;
  const tpD = bodyD * 0.285;
  addPart(deckGroup, createBeveledBoxGeometry(tpW + 0.02, 0.01, tpD + 0.02, 0.035, 0.003, 1), mats.nickelBrushed, 0, bodyH + 0.044, bodyD * 0.3, false);
  addPart(deckGroup, createBeveledBoxGeometry(tpW, 0.012, tpD, 0.03, 0.002, 1), mats.slotAccent, 0, bodyH + 0.046, bodyD * 0.3, false);

  // Realistic Recessed Side I/O Ports (Left: USB-C x2, HDMI, Audio Jack | Right: USB-A x2, SD / Kensington)
  const portY = bodyH * 0.52 + 0.04;
  // Left side ports
  addPart(deckGroup, createBeveledBoxGeometry(0.045, 0.034, 0.11, 0.014, 0.003, 1), mats.mattePolymer, -bodyW / 2 - 0.002, portY, -0.68, false);
  addPart(deckGroup, createBeveledBoxGeometry(0.045, 0.034, 0.11, 0.014, 0.003, 1), mats.mattePolymer, -bodyW / 2 - 0.002, portY, -0.46, false);
  addPart(deckGroup, createBeveledBoxGeometry(0.045, 0.044, 0.17, 0.006, 0.002, 1), mats.mattePolymer, -bodyW / 2 - 0.002, portY, -0.18, false);
  const jack = new THREE.Mesh(new THREE.CylinderGeometry(0.022, 0.022, 0.04, 12), mats.mattePolymer);
  jack.rotation.z = Math.PI / 2;
  jack.position.set(-bodyW / 2 - 0.004, portY, 0.08);
  deckGroup.add(jack);

  // Right side ports (USB-A with blue tongue + SD reader)
  for (const rz of [-0.55, -0.22]) {
    addPart(deckGroup, createBeveledBoxGeometry(0.045, 0.052, 0.16, 0.006, 0.002, 1), mats.mattePolymer, bodyW / 2 + 0.002, portY, rz, false);
    addPart(deckGroup, new THREE.BoxGeometry(0.02, 0.014, 0.12), mats.usbBlue, bodyW / 2 + 0.018, portY + 0.008, rz, false);
  }
  addPart(deckGroup, createBeveledBoxGeometry(0.045, 0.024, 0.24, 0.004, 0.002, 1), mats.mattePolymer, bodyW / 2 + 0.002, portY, 0.14, false);

  tagNodeHierarchy(deckGroup, 'front_panel', 'CNC Aluminum Deck, Keyboard & I/O', 'هيكل الألومنيوم ولوحة المفاتيح والمنافذ');

  // 2. Thin-Bezel Anodized Display Assembly + Dual Metallic Clutch Hinges + Webcam
  const lidPivot = new THREE.Group();
  lidPivot.position.set(0, bodyH + 0.045, -bodyD / 2 + 0.05);

  const lidGroup = new THREE.Group();
  // Cylindrical clutch hinge barrels
  for (const hx of [-bodyW * 0.34, bodyW * 0.34]) {
    const hinge = new THREE.Mesh(new THREE.CylinderGeometry(0.042, 0.042, 0.42, 16), mats.gunmetalAnodized);
    hinge.rotation.z = Math.PI / 2;
    hinge.position.set(hx, 0.028, 0);
    lidGroup.add(hinge);
  }
  // Machined display back shell
  addPart(
    lidGroup,
    createBeveledBoxGeometry(bodyW, 0.058, bodyD, 0.1, 0.01, 2),
    shellMat,
    0,
    0.045,
    bodyD / 2
  );
  // Flush obsidian glass display bezel frame
  addPart(
    lidGroup,
    createBeveledBoxGeometry(bodyW - 0.06, 0.014, bodyD - 0.06, 0.08, 0.003, 1),
    mats.siliconDie,
    0,
    0.014,
    bodyD / 2,
    false
  );
  // Active Anti-Glare UEFI Display Screen Panel (facing underside of lid so visible when opened)
  const screenMesh = new THREE.Mesh(new THREE.PlaneGeometry(bodyW * 0.91, bodyD * 0.84), mats.screenDisplay);
  screenMesh.position.set(0, 0.005, bodyD / 2 - 0.02);
  screenMesh.rotation.x = Math.PI / 2;
  lidGroup.add(screenMesh);
  // Webcam optical glass lens + dual mic pinholes along top bezel
  const cam = new THREE.Mesh(new THREE.CylinderGeometry(0.028, 0.028, 0.008, 16), mats.nickelBrushed);
  cam.position.set(0, 0.006, bodyD - 0.095);
  lidGroup.add(cam);
  const lens = new THREE.Mesh(new THREE.CylinderGeometry(0.016, 0.016, 0.01, 14), mats.usbBlue);
  lens.position.set(0, 0.005, bodyD - 0.095);
  lidGroup.add(lens);

  tagNodeHierarchy(lidGroup, 'laptop_display', 'Display Panel, Hinges & eDP', 'الشاشة والمفصلات وكابل eDP');
  lidPivot.add(lidGroup);

  // 3. Detailed Internal Laptop Motherboard (matches teardown reference!)
  const internalMotherboardGroup = new THREE.Group();
  const pcbW = bodyW * 0.87;
  const pcbD = bodyD * 0.54;
  addPart(
    internalMotherboardGroup,
    createBeveledBoxGeometry(pcbW, 0.028, pcbD, 0.03, 0.003, 1),
    mats.pcbTeal,
    0,
    0.138,
    -bodyD * 0.14
  );
  // Tiny SMD Power Chokes & Gold Screw Grounding Pads across laptop PCB (InstancedMesh)
  const chGeo = new THREE.BoxGeometry(0.075, 0.024, 0.075);
  const chInst = new THREE.InstancedMesh(chGeo, mats.gunmetalAnodized, 12);
  const d = new THREE.Object3D();
  for (let i = 0; i < 6; i++) {
    d.position.set(-0.45 + i * 0.11, 0.12, -bodyD * 0.28);
    d.updateMatrix();
    chInst.setMatrixAt(i, d.matrix);
    d.position.set(-0.95 + i * 0.12, 0.12, -bodyD * 0.02);
    d.updateMatrix();
    chInst.setMatrixAt(6 + i, d.matrix);
  }
  chInst.instanceMatrix.needsUpdate = true;
  chInst.computeBoundingSphere();
  internalMotherboardGroup.add(chInst);

  // Flat Black FFC Ribbon Cables with blue pull tabs routing from board to touchpad/speaker daughterboard
  for (const rx of [-0.72, -0.44]) {
    addPart(internalMotherboardGroup, new THREE.BoxGeometry(0.14, 0.008, 0.65), mats.ribbonFfc, rx, 0.115, 0.16, false);
    addPart(internalMotherboardGroup, new THREE.BoxGeometry(0.15, 0.012, 0.05), mats.usbBlue, rx, 0.113, -0.15, false);
  }
  // Thin White & Black Wi-Fi Coax Antenna Leads routed from Wi-Fi card toward left hinge!
  const antCurve1 = new THREE.CatmullRomCurve3([
    new THREE.Vector3(-1.25, 0.11, -0.28),
    new THREE.Vector3(-1.52, 0.11, -0.45),
    new THREE.Vector3(-1.68, 0.12, -0.82),
    new THREE.Vector3(-1.45, 0.14, -1.16),
  ]);
  internalMotherboardGroup.add(new THREE.Mesh(new THREE.TubeGeometry(antCurve1, 18, 0.009, 6, false), mats.coaxWhite));
  const antCurve2 = new THREE.CatmullRomCurve3([
    new THREE.Vector3(-1.25, 0.11, -0.36),
    new THREE.Vector3(-1.56, 0.11, -0.52),
    new THREE.Vector3(-1.72, 0.12, -0.86),
    new THREE.Vector3(-1.49, 0.14, -1.16),
  ]);
  internalMotherboardGroup.add(new THREE.Mesh(new THREE.TubeGeometry(antCurve2, 18, 0.009, 6, false), mats.cableBraid));

  // Dual molded acoustic speaker boxes flanking battery bay (left & right lower corners)
  for (const sx of [-bodyW * 0.41, bodyW * 0.41]) {
    addPart(internalMotherboardGroup, createBeveledBoxGeometry(0.28, 0.085, 0.72, 0.025, 0.005, 1), mats.mattePolymer, sx, 0.1, bodyD * 0.26);
  }

  tagNodeHierarchy(internalMotherboardGroup, 'motherboard', 'Laptop System Board & Ribbons', 'اللوحة الأم للمحمول والكابلات');

  // 4. Stamped Removable Bottom Service Cover with dual intake vent louvers + rubber feet strips + Torx screws
  const bottomCoverGroup = new THREE.Group();
  addPart(
    bottomCoverGroup,
    createBeveledBoxGeometry(bodyW * 0.985, 0.036, bodyD * 0.985, 0.1, 0.008, 2),
    shellMat,
    0,
    0.022,
    0
  );
  // Dual intake grille cutouts aligned directly under the radial blowers
  addPart(bottomCoverGroup, createBeveledBoxGeometry(bodyW * 0.68, 0.04, 0.44, 0.04, 0.004, 1), mats.chassisMesh, 0, 0.02, -bodyD * 0.24, false);
  // Front & rear rubber traction foot strips
  addPart(bottomCoverGroup, createBeveledBoxGeometry(bodyW * 0.72, 0.022, 0.075, 0.02, 0.004, 1), mats.rubberGrommet, 0, 0.004, -bodyD * 0.42, false);
  addPart(bottomCoverGroup, createBeveledBoxGeometry(bodyW * 0.62, 0.022, 0.075, 0.02, 0.004, 1), mats.rubberGrommet, 0, 0.004, bodyD * 0.42, false);
  // 8 Perimeter Torx fasteners
  const torxGeo = new THREE.CylinderGeometry(0.018, 0.018, 0.04, 10);
  for (const sx of [-bodyW * 0.44, -bodyW * 0.16, bodyW * 0.16, bodyW * 0.44]) {
    for (const sz of [-bodyD * 0.44, bodyD * 0.44]) {
      const sc = new THREE.Mesh(torxGeo, mats.nickelBrushed);
      sc.position.set(sx, 0.02, sz);
      bottomCoverGroup.add(sc);
    }
  }
  tagNodeHierarchy(bottomCoverGroup, 'pc_case', 'Removable Aluminum Bottom Cover', 'الغطاء السفلي القابل للفك');

  return {
    deckGroup,
    lidPivot,
    lidGroup,
    bottomCoverGroup,
    internalMotherboardGroup,
    chassisMeshes,
    dims: { bodyW, bodyD, bodyH },
  };
}
