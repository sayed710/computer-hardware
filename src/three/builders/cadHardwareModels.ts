import * as THREE from 'three';
import { LaptopProfile, MotherboardFormFactor } from '../../types/hardware';
import {
  buildAxialFanRotor,
  buildBraidedCableBundle,
  buildOpenCentrifugalBlower,
  buildWireFanGrille,
  createBeveledBoxGeometry,
  createCircularShroudFrameGeometry,
  createExtrudedFinHeatsinkGeometry,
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
  aluminumBeadBlasted: THREE.Material;
  gunmetalBeadBlasted: THREE.Material;
  aluminumCnc: THREE.Material;
  gunmetalAnodized: THREE.Material;
  temperedGlass: THREE.Material;
  pcbMain: THREE.Material;
  pcbGreen: THREE.Material;
  pcbTeal: THREE.Material;
  siliconDie: THREE.Material;
  cpuIhs: THREE.Material;
  cpuPads: THREE.Material;
  nickelBrushed: THREE.Material;
  heatsinkFin: THREE.Material;
  copperSintered: THREE.Material;
  goldFingers: THREE.Material;
  goldSolid: THREE.Material;
  capGoldAudio: THREE.Material;
  mattePolymer: THREE.Material;
  rubberGrommet: THREE.Material;
  slotAccent: THREE.Material;
  fanBlade: THREE.Material;
  gpuFanHub: THREE.Material;
  cableBraid: THREE.Material;
  cablePowerAccent: THREE.Material;
  cableDataAccent: THREE.Material;
  batteryPouch: THREE.Material;
  batteryLabel: THREE.Material;
  nvmeLabel: THREE.Material;
  psuLabel: THREE.Material;
  psuModularPanel: THREE.Material;
  gpuBackplate: THREE.Material;
  ramSpread: THREE.Material;
  ramLabel: THREE.Material;
  speakerGrille: THREE.Material;
  trackpointRed: THREE.Material;
  keyboardLegend: THREE.Material;
  screenDisplay: THREE.Material;
  usbBlue: THREE.Material;
  usbRed: THREE.Material;
  audioGreen: THREE.Material;
  audioPink: THREE.Material;
  ledGreen: THREE.Material;
  ledAmber: THREE.Material;
  debugLedRed: THREE.Material;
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
    chassisPowder: mk('mat_chassis_powder', 0x262f3b, 0.56, 0.45),
    chassisMesh: mk('mat_chassis_mesh', 0x1a2029, 0.66, 0.38),
    aluminumBeadBlasted: mk('mat_aluminum_bead_blasted', 0xc8d0da, 0.32, 0.86),
    gunmetalBeadBlasted: mk('mat_gunmetal_bead_blasted', 0x343e4c, 0.36, 0.78),
    aluminumCnc: mk('mat_aluminum_cnc', 0xc2cbd6, 0.28, 0.89),
    gunmetalAnodized: mk('mat_gunmetal_anodized', 0x323b48, 0.35, 0.78),
    temperedGlass: mk('mat_tempered_glass', 0x8fb5d6, 0.08, 0.08, { transparent: true, opacity: 0.26 }),
    pcbMain: mk('mat_pcb_main', 0x141a22, 0.54, 0.16),
    pcbGreen: mk('mat_pcb_green', 0x1b6344, 0.5, 0.18),
    pcbTeal: mk('mat_pcb_teal', 0x1a4e64, 0.46, 0.2),
    siliconDie: mk('mat_silicon_die', 0x1b222e, 0.22, 0.38),
    cpuIhs: mk('mat_cpu_ihs', 0xd6dde6, 0.24, 0.88),
    cpuPads: mk('mat_cpu_pads', 0xd8a836, 0.26, 0.88),
    nickelBrushed: mk('mat_nickel_brushed', 0xd6dde6, 0.21, 0.94),
    heatsinkFin: mk('mat_heatsink_fin', 0xc6cfd9, 0.25, 0.9),
    copperSintered: mk('mat_copper_sintered', 0xd67c4a, 0.22, 0.94),
    goldFingers: mk('mat_gold_fingers', 0xe2b646, 0.22, 0.92),
    goldSolid: mk('mat_gold_solid', 0xe3b642, 0.2, 0.96),
    capGoldAudio: mk('mat_cap_gold_audio', 0xd4a024, 0.24, 0.88),
    mattePolymer: mk('mat_matte_polymer', 0x1e242d, 0.72, 0.06),
    rubberGrommet: mk('mat_rubber_grommet', 0x13171e, 0.9, 0.02),
    slotAccent: mk('mat_slot_accent', 0x5c6777, 0.32, 0.46),
    fanBlade: mk('mat_fan_blade', 0x2d3644, 0.4, 0.18),
    gpuFanHub: mk('mat_gpu_fan_hub', 0x94a3b8, 0.26, 0.84),
    cableBraid: mk('mat_cable_braid', 0x181d25, 0.82, 0.04),
    cablePowerAccent: mk('mat_cable_power_accent', 0x0284c7, 0.45, 0.12),
    cableDataAccent: mk('mat_cable_data_accent', 0xd97706, 0.45, 0.12),
    batteryPouch: mk('mat_battery_pouch', 0x161b24, 0.56, 0.16),
    batteryLabel: mk('mat_battery_label', 0x222933, 0.5, 0.08),
    nvmeLabel: mk('mat_nvme_label', 0x1d232b, 0.42, 0.22),
    psuLabel: mk('mat_psu_label', 0x1e242d, 0.44, 0.25),
    psuModularPanel: mk('mat_psu_modular_panel', 0x1a2029, 0.52, 0.22),
    gpuBackplate: mk('mat_gpu_backplate', 0x2b3442, 0.34, 0.76),
    ramSpread: mk('mat_ram_spread', 0x4b5769, 0.28, 0.84),
    ramLabel: mk('mat_ram_label', 0x3b4554, 0.3, 0.78),
    speakerGrille: mk('mat_speaker_grille', 0x8e98a6, 0.42, 0.65),
    trackpointRed: mk('mat_trackpoint_red', 0xdc2626, 0.82, 0.04),
    keyboardLegend: mk('mat_keyboard_legend', 0x191d24, 0.62, 0.08),
    screenDisplay: mk('mat_screen_display', 0x101c2d, 0.14, 0.08),
    usbBlue: mk('mat_usb_blue', 0x0284c7, 0.45, 0.1),
    usbRed: mk('mat_usb_red', 0xdc2626, 0.45, 0.1),
    audioGreen: mk('mat_audio_green', 0x16a34a, 0.45, 0.1),
    audioPink: mk('mat_audio_pink', 0xec4899, 0.45, 0.1),
    ledGreen: mk('mat_led_green', 0x10b981, 0.25, 0.1, { emissive: 0x10b981, emissiveIntensity: 0.9 }),
    ledAmber: mk('mat_led_amber', 0xf59e0b, 0.25, 0.1, { emissive: 0xf59e0b, emissiveIntensity: 0.8 }),
    debugLedRed: mk('mat_debug_led_red', 0xef4444, 0.22, 0.1, { emissive: 0xef4444, emissiveIntensity: 1.0 }),
    ribbonFfc: mk('mat_ribbon_ffc', 0x1a1f28, 0.36, 0.16),
    coaxWhite: mk('mat_coax_white', 0xe2e8f0, 0.62, 0.04),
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
// 1. REALISTIC DESKTOP LGA / PGA & MOBILE BGA CPU (With Teardown Die Layer + PGA Pins)
// ---------------------------------------------------------------------------
export function buildRealisticCpu(
  mats: CadMaterialPalette,
  variantOrIsBga: boolean | 'lga' | 'pga' | 'bga' = false
): THREE.Group {
  const variant: 'lga' | 'pga' | 'bga' =
    typeof variantOrIsBga === 'boolean' ? (variantOrIsBga ? 'bga' : 'lga') : variantOrIsBga;
  const isLaptopBga = variant === 'bga';
  const isPga = variant === 'pga';

  const g = new THREE.Group();

  const substrateGrp = new THREE.Group();
  substrateGrp.name = 'td_cpu_substrate';
  g.add(substrateGrp);

  // Multi-layer beveled fiberglass substrate (LGA1700 rectangular vs AM4 PGA square vs BGA)
  const subW = isLaptopBga ? 0.48 : isPga ? 0.46 : 0.45;
  const subD = isLaptopBga ? 0.38 : isPga ? 0.46 : 0.49;
  addPart(
    substrateGrp,
    createBeveledBoxGeometry(subW, 0.022, subD, 0.012, 0.003, 1),
    isLaptopBga ? mats.pcbTeal : mats.pcbGreen,
    0,
    0.012,
    0
  );

  if (isPga) {
    // Authentic Underside PGA Gold Pin Grid Array (14×14 = 196 instanced gold pins with central cavity!)
    const pinGeo = new THREE.CylinderGeometry(0.0045, 0.0038, 0.032, 6);
    const pinCoords: Array<[number, number]> = [];
    for (let r = 0; r < 14; r++) {
      for (let c = 0; c < 14; c++) {
        // Leave central SMD capacitor cavity & Pin-1 missing corner pin
        if (r >= 5 && r <= 8 && c >= 5 && c <= 8) continue;
        if (r === 13 && c === 0) continue;
        pinCoords.push([-0.195 + c * 0.03, -0.195 + r * 0.03]);
      }
    }
    const pins = new THREE.InstancedMesh(pinGeo, mats.goldSolid, pinCoords.length);
    const pd = new THREE.Object3D();
    pinCoords.forEach(([px, pz], idx) => {
      pd.position.set(px, -0.016, pz);
      pd.updateMatrix();
      pins.setMatrixAt(idx, pd.matrix);
    });
    pins.instanceMatrix.needsUpdate = true;
    pins.computeBoundingSphere();
    substrateGrp.add(pins);
  } else {
    // Underside dense gold LGA / BGA contact pad matrix with central SMD cavity
    const padPlane = new THREE.Mesh(new THREE.PlaneGeometry(subW * 0.94, subD * 0.94), mats.cpuPads);
    padPlane.rotation.x = Math.PI / 2;
    padPlane.position.set(0, 0.0005, 0);
    substrateGrp.add(padPlane);
  }

  if (isLaptopBga) {
    const dieGrp = new THREE.Group();
    dieGrp.name = 'td_cpu_die';
    g.add(dieGrp);
    // Exposed monolithic compute + SoC/iGPU mirror silicon chiplets
    addPart(dieGrp, createBeveledBoxGeometry(0.24, 0.024, 0.145, 0.006, 0.003, 1), mats.siliconDie, -0.06, 0.034, -0.01);
    addPart(dieGrp, createBeveledBoxGeometry(0.115, 0.022, 0.13, 0.006, 0.003, 1), mats.siliconDie, 0.135, 0.033, 0.01);
    // 28 micro-SMD decoupling capacitors surrounding the bare dies
    const capGeo = new THREE.BoxGeometry(0.016, 0.009, 0.009);
    const caps = new THREE.InstancedMesh(capGeo, mats.copperSintered, 28);
    const d = new THREE.Object3D();
    let idx = 0;
    for (let i = 0; i < 10; i++) {
      d.position.set(-0.18 + i * 0.04, 0.027, -0.135);
      d.updateMatrix();
      caps.setMatrixAt(idx++, d.matrix);
      d.position.set(-0.18 + i * 0.04, 0.027, 0.135);
      d.updateMatrix();
      caps.setMatrixAt(idx++, d.matrix);
    }
    for (let i = 0; i < 4; i++) {
      d.position.set(-0.205, 0.027, -0.075 + i * 0.05);
      d.updateMatrix();
      caps.setMatrixAt(idx++, d.matrix);
      d.position.set(0.215, 0.027, -0.075 + i * 0.05);
      d.updateMatrix();
      caps.setMatrixAt(idx++, d.matrix);
    }
    caps.instanceMatrix.needsUpdate = true;
    caps.computeBoundingSphere();
    substrateGrp.add(caps);
  } else {
    if (!isPga) {
      // Precision LGA edge alignment key notches (dark recessed cuts on left & right substrate edges)
      addPart(substrateGrp, new THREE.BoxGeometry(0.02, 0.025, 0.028), mats.mattePolymer, -subW / 2 + 0.006, 0.012, -0.12, false);
      addPart(substrateGrp, new THREE.BoxGeometry(0.02, 0.025, 0.028), mats.mattePolymer, subW / 2 - 0.006, 0.012, -0.12, false);
      addPart(substrateGrp, new THREE.BoxGeometry(0.02, 0.025, 0.028), mats.mattePolymer, -subW / 2 + 0.006, 0.012, 0.14, false);
      addPart(substrateGrp, new THREE.BoxGeometry(0.02, 0.025, 0.028), mats.mattePolymer, subW / 2 - 0.006, 0.012, 0.14, false);
    }

    // Internal Silicon Die Layer (revealed when IHS lifts during Educational Cutaway Teardown!)
    const dieGrp = new THREE.Group();
    dieGrp.name = 'td_cpu_die';
    g.add(dieGrp);
    if (isPga) {
      // Multi-chiplet Ryzen-style layout (2× CCD + 1× I/O Die)
      addPart(dieGrp, createBeveledBoxGeometry(0.11, 0.018, 0.075, 0.004, 0.002, 1), mats.siliconDie, -0.068, 0.032, -0.055);
      addPart(dieGrp, createBeveledBoxGeometry(0.11, 0.018, 0.075, 0.004, 0.002, 1), mats.siliconDie, -0.068, 0.032, 0.055);
      addPart(dieGrp, createBeveledBoxGeometry(0.12, 0.018, 0.18, 0.004, 0.002, 1), mats.siliconDie, 0.075, 0.032, 0);
    } else {
      // Monolithic Rectangular Core Silicon Die + Solder TIM interface pad
      addPart(dieGrp, createBeveledBoxGeometry(0.14, 0.019, 0.24, 0.005, 0.002, 1), mats.siliconDie, 0, 0.032, 0);
      addPart(dieGrp, new THREE.BoxGeometry(0.125, 0.003, 0.22), mats.aluminumCnc, 0, 0.043, 0, false);
    }
    // Perimeter black epoxy sealant ring on substrate beneath IHS flange
    const seal = createHollowFrameGeometry(0.36, 0.39, 0.31, 0.34, 0.008, 0.018, 0.012, 0.001);
    seal.rotateX(Math.PI / 2);
    addPart(substrateGrp, seal, mats.mattePolymer, 0, 0.024, 0, false);

    // Removable IHS Layer (Educational Delid Cutaway Only)
    const ihsGrp = new THREE.Group();
    ihsGrp.name = 'td_cpu_ihs';
    g.add(ihsGrp);
    // Authentic Winged Nickel-Plated Copper IHS (base flange + ILM side clamp ears + stepped top crown)
    addPart(ihsGrp, createBeveledBoxGeometry(0.37, 0.014, isPga ? 0.38 : 0.41, 0.024, 0.004, 2), mats.nickelBrushed, 0, 0.029, 0);
    if (!isPga) {
      // Lateral ILM retention ears on left & right edges of the LGA IHS
      addPart(ihsGrp, createBeveledBoxGeometry(0.415, 0.015, 0.12, 0.014, 0.003, 1), mats.nickelBrushed, 0, 0.03, 0);
    }
    // Elevated sculpted main IHS crown
    addPart(ihsGrp, createBeveledBoxGeometry(0.33, 0.032, isPga ? 0.34 : 0.37, 0.024, 0.006, 2), mats.nickelBrushed, 0, 0.051, 0);
    // Crisp Laser-Etched IHS Top Faceplate
    const ihsTop = new THREE.Mesh(new THREE.PlaneGeometry(0.312, isPga ? 0.322 : 0.352), mats.cpuIhs);
    ihsTop.rotation.x = -Math.PI / 2;
    ihsTop.position.set(0, 0.068, 0);
    ihsGrp.add(ihsTop);

    // 20 tiny real SMD MLCC decoupling capacitors along substrate top & bottom edges
    const smdGeo = new THREE.BoxGeometry(0.013, 0.007, 0.022);
    const smds = new THREE.InstancedMesh(smdGeo, mats.copperSintered, 20);
    const d = new THREE.Object3D();
    let sIdx = 0;
    for (let i = 0; i < 8; i++) {
      const x = -0.155 + i * 0.044;
      d.position.set(x, 0.025, subD / 2 - 0.025);
      d.updateMatrix();
      smds.setMatrixAt(sIdx++, d.matrix);
      d.position.set(x, 0.025, -subD / 2 + 0.025);
      d.updateMatrix();
      smds.setMatrixAt(sIdx++, d.matrix);
    }
    for (const zOff of [-0.14, 0.14]) {
      d.position.set(-subW / 2 + 0.02, 0.025, zOff);
      d.updateMatrix();
      smds.setMatrixAt(sIdx++, d.matrix);
      d.position.set(subW / 2 - 0.02, 0.025, zOff);
      d.updateMatrix();
      smds.setMatrixAt(sIdx++, d.matrix);
    }
    smds.instanceMatrix.needsUpdate = true;
    smds.computeBoundingSphere();
    substrateGrp.add(smds);
  }

  // Pin-1 Gold Orientation Triangle on substrate corner
  addPart(substrateGrp, new THREE.CylinderGeometry(0.022, 0.022, 0.004, 3), mats.goldSolid, -subW / 2 + 0.036, 0.024, subD / 2 - 0.036, false);

  const lblEn = isLaptopBga ? 'Mobile CPU (BGA)' : isPga ? 'Desktop CPU (PGA Pin-Array)' : 'Desktop CPU (LGA)';
  const lblAr = isLaptopBga ? 'معالج محمول (BGA)' : isPga ? 'معالج مكتبي بدبابيس (PGA)' : 'المعالج المكتبي (LGA)';
  tagNodeHierarchy(g, 'cpu', lblEn, lblAr);
  return g;
}

// ---------------------------------------------------------------------------
// 2. REALISTIC DDR4 / DDR5 DIMM (With Internal DRAM ICs, PMIC & Bare-PCB Variant) + SO-DIMM
// ---------------------------------------------------------------------------
export function buildRealisticRamStick(
  mats: CadMaterialPalette,
  isDdr5 = true,
  barePcb = false
): THREE.Group {
  const g = new THREE.Group();

  // Internal PCB Layer (always populated with real DRAM ICs + PMIC so teardown OR bare-PCB mode shows real silicon!)
  const pcbGrp = new THREE.Group();
  pcbGrp.name = 'td_ram_pcb';
  g.add(pcbGrp);

  // Dark fiberglass PCB core (with exposed bottom skirt above gold fingers)
  addPart(pcbGrp, new THREE.BoxGeometry(0.018, 0.34, 1.33), mats.pcbMain, 0, 0.19, 0);

  // 8 BGA DRAM IC packages mounted on the PCB (4 left bank + 4 right bank of central PMIC)
  const dramGeo = createBeveledBoxGeometry(0.012, 0.125, 0.11, 0.004, 0.001, 1);
  const dramZPositions = [-0.54, -0.39, -0.24, -0.1, 0.1, 0.24, 0.39, 0.54];
  for (const dz of dramZPositions) {
    addPart(pcbGrp, dramGeo, mats.siliconDie, -0.013, 0.215, dz, false);
    addPart(pcbGrp, dramGeo, mats.siliconDie, 0.013, 0.215, dz, false);
  }
  // Central DDR5 PMIC regulator IC + miniature shielded power inductors
  if (isDdr5) {
    addPart(pcbGrp, new THREE.BoxGeometry(0.028, 0.056, 0.056), mats.nickelBrushed, 0, 0.24, 0, false);
    addPart(pcbGrp, new THREE.BoxGeometry(0.028, 0.036, 0.036), mats.gunmetalAnodized, 0, 0.165, 0, false);
  }

  // Row of tiny SMD MLCC decoupling resistors/caps on the exposed lower PCB skirt
  const smdGeo = new THREE.BoxGeometry(0.028, 0.014, 0.016);
  const smds = new THREE.InstancedMesh(smdGeo, mats.copperSintered, 20);
  const d = new THREE.Object3D();
  for (let i = 0; i < 20; i++) {
    d.position.set(0, 0.078, -0.58 + i * 0.061);
    d.updateMatrix();
    smds.setMatrixAt(i, d.matrix);
  }
  smds.instanceMatrix.needsUpdate = true;
  smds.computeBoundingSphere();
  pcbGrp.add(smds);

  // Semicircular DIMM side retention notches (visual recess markers on both ends)
  addPart(pcbGrp, new THREE.BoxGeometry(0.03, 0.038, 0.022), mats.mattePolymer, 0, 0.22, -0.662, false);
  addPart(pcbGrp, new THREE.BoxGeometry(0.03, 0.038, 0.022), mats.mattePolymer, 0, 0.22, 0.662, false);

  // Realistic 288-pin Gold Edge Connector split by exact DDR4 vs DDR5 key notch
  const notchOffset = isDdr5 ? 0.048 : -0.072;
  const leftLen = 0.618 + notchOffset;
  const rightLen = 0.618 - notchOffset;
  addPart(pcbGrp, new THREE.BoxGeometry(0.026, 0.052, leftLen), mats.goldFingers, 0, 0.026, -0.66 + leftLen / 2, false);
  addPart(pcbGrp, new THREE.BoxGeometry(0.026, 0.052, rightLen), mats.goldFingers, 0, 0.026, 0.66 - rightLen / 2, false);

  if (!barePcb) {
    // Dual sculpted anodized aluminum heatspreaders in separate teardown groups (slide outward in ±X!)
    const spreaderLeft = new THREE.Group();
    spreaderLeft.name = 'td_ram_spreader_l';
    g.add(spreaderLeft);

    const spreaderRight = new THREE.Group();
    spreaderRight.name = 'td_ram_spreader_r';
    g.add(spreaderRight);

    const plateGeo = createBeveledBoxGeometry(0.022, 0.255, 1.31, 0.012, 0.005, 2);
    addPart(spreaderLeft, plateGeo, isDdr5 ? mats.ramSpread : mats.gunmetalAnodized, -0.026, 0.235, 0);
    addPart(spreaderRight, plateGeo, isDdr5 ? mats.ramSpread : mats.gunmetalAnodized, 0.026, 0.235, 0);

    const labelGeo = new THREE.PlaneGeometry(1.18, 0.2);
    const labelLeft = new THREE.Mesh(labelGeo, mats.ramLabel);
    labelLeft.rotation.y = -Math.PI / 2;
    labelLeft.position.set(-0.038, 0.235, 0);
    spreaderLeft.add(labelLeft);

    const labelRight = new THREE.Mesh(labelGeo, mats.ramLabel);
    labelRight.rotation.y = Math.PI / 2;
    labelRight.position.set(0.038, 0.235, 0);
    spreaderRight.add(labelRight);

    // Sculpted brushed CNC aluminum top spine bar (lifts upward in +Y during teardown)
    const spineGrp = new THREE.Group();
    spineGrp.name = 'td_ram_spine';
    g.add(spineGrp);
    addPart(
      spineGrp,
      createBeveledBoxGeometry(0.074, 0.038, 1.29, 0.01, 0.005, 2),
      isDdr5 ? mats.aluminumCnc : mats.slotAccent,
      0,
      0.378,
      0
    );
    for (let i = -2; i <= 2; i++) {
      addPart(spineGrp, createBeveledBoxGeometry(0.078, 0.012, 0.16, 0.004, 0.002, 1), mats.nickelBrushed, 0, 0.398, i * 0.25, false);
    }
  }

  tagNodeHierarchy(
    g,
    'ram',
    barePcb ? 'DDR5 Bare-PCB DIMM' : isDdr5 ? 'DDR5 DIMM' : 'DDR4 DIMM',
    barePcb ? 'ذاكرة DDR5 بدون مشتت (PCB)' : isDdr5 ? 'ذاكرة DDR5' : 'ذاكرة DDR4'
  );
  return g;
}

export function buildRealisticSoDimm(mats: CadMaterialPalette): THREE.Group {
  const g = new THREE.Group();
  // Compact 69.6mm laptop PCB
  addPart(g, createBeveledBoxGeometry(0.69, 0.016, 0.3, 0.008, 0.002, 1), mats.pcbMain, 0, 0.008, 0);

  // 8 BGA DRAM IC packages (4 top + 4 bottom) with chamfered silhouettes
  const icGeo = createBeveledBoxGeometry(0.115, 0.015, 0.145, 0.006, 0.002, 1);
  for (let i = 0; i < 4; i++) {
    addPart(g, icGeo, mats.siliconDie, -0.225 + i * 0.15, 0.021, -0.022);
    addPart(g, icGeo, mats.siliconDie, -0.225 + i * 0.15, -0.005, -0.022, false);
  }
  // PMIC controller + power inductor + SMD decoupling array
  addPart(g, new THREE.BoxGeometry(0.048, 0.014, 0.048), mats.nickelBrushed, -0.03, 0.02, 0.088, false);
  addPart(g, new THREE.BoxGeometry(0.036, 0.016, 0.036), mats.gunmetalAnodized, 0.035, 0.021, 0.088, false);
  const smdGeo = new THREE.BoxGeometry(0.012, 0.008, 0.016);
  const smds = new THREE.InstancedMesh(smdGeo, mats.copperSintered, 14);
  const d = new THREE.Object3D();
  for (let i = 0; i < 14; i++) {
    d.position.set(-0.29 + i * 0.044, 0.019, 0.11);
    d.updateMatrix();
    smds.setMatrixAt(i, d.matrix);
  }
  smds.instanceMatrix.needsUpdate = true;
  smds.computeBoundingSphere();
  g.add(smds);

  // Side latch retention cutouts
  addPart(g, new THREE.BoxGeometry(0.024, 0.02, 0.034), mats.mattePolymer, -0.34, 0.008, 0.02, false);
  addPart(g, new THREE.BoxGeometry(0.024, 0.02, 0.034), mats.mattePolymer, 0.34, 0.008, 0.02, false);

  // 262-pin Gold edge finger strip with offset keying notch
  addPart(g, new THREE.BoxGeometry(0.28, 0.013, 0.044), mats.goldFingers, -0.19, 0.008, 0.146, false);
  addPart(g, new THREE.BoxGeometry(0.32, 0.013, 0.044), mats.goldFingers, 0.165, 0.008, 0.146, false);

  tagNodeHierarchy(g, 'sodimm', 'SO-DIMM RAM', 'ذاكرة محمول (SO-DIMM)');
  return g;
}

// ---------------------------------------------------------------------------
// 3. REALISTIC M.2 NVMe SSD (With Liftable Thermal Shield), 2.5" SATA SSD & 3.5" HDD (With Internal Cutaway!)
// ---------------------------------------------------------------------------
export function buildRealisticNvmeSsd(mats: CadMaterialPalette): THREE.Group {
  const g = new THREE.Group();

  const pcbGrp = new THREE.Group();
  pcbGrp.name = 'td_nvme_pcb';
  g.add(pcbGrp);

  addPart(pcbGrp, createBeveledBoxGeometry(0.8, 0.016, 0.22, 0.006, 0.002, 1), mats.pcbMain, 0, 0.008, 0);
  // Nickel-capped PCIe 4.0 Controller IC + DRAM cache + 2 NAND flash packages
  addPart(pcbGrp, createBeveledBoxGeometry(0.115, 0.016, 0.115, 0.005, 0.002, 1), mats.nickelBrushed, -0.22, 0.022, 0);
  addPart(pcbGrp, createBeveledBoxGeometry(0.075, 0.014, 0.1, 0.004, 0.002, 1), mats.siliconDie, -0.095, 0.021, 0);
  addPart(pcbGrp, createBeveledBoxGeometry(0.165, 0.016, 0.155, 0.005, 0.002, 1), mats.siliconDie, 0.055, 0.022, 0);
  addPart(pcbGrp, createBeveledBoxGeometry(0.165, 0.016, 0.155, 0.005, 0.002, 1), mats.siliconDie, 0.255, 0.022, 0);
  // Micro-SMD resistor row near M-key connector
  for (let i = 0; i < 6; i++) {
    addPart(pcbGrp, new THREE.BoxGeometry(0.014, 0.008, 0.01), mats.copperSintered, -0.34, 0.019, -0.075 + i * 0.03, false);
  }
  // M-Key gold edge fingers
  addPart(pcbGrp, new THREE.BoxGeometry(0.052, 0.012, 0.14), mats.goldFingers, -0.416, 0.008, -0.022, false);
  addPart(pcbGrp, new THREE.BoxGeometry(0.052, 0.012, 0.032), mats.goldFingers, -0.416, 0.008, 0.084, false);
  // Rear standoff mounting screw + gold semicircular grounding collar
  const pad = new THREE.Mesh(new THREE.CylinderGeometry(0.034, 0.034, 0.018, 16), mats.goldSolid);
  pad.position.set(0.388, 0.009, 0);
  pcbGrp.add(pad);
  const screw = new THREE.Mesh(new THREE.CylinderGeometry(0.023, 0.023, 0.026, 14), mats.nickelBrushed);
  screw.position.set(0.388, 0.02, 0);
  pcbGrp.add(screw);

  // Liftable Copper-Graphene Thermal Label Shield (lifts up during Layer Teardown to expose Controller + NAND!)
  const shieldGrp = new THREE.Group();
  shieldGrp.name = 'td_nvme_shield';
  g.add(shieldGrp);
  addPart(shieldGrp, new THREE.BoxGeometry(0.62, 0.005, 0.185), mats.nvmeLabel, 0.035, 0.033, 0, false);

  tagNodeHierarchy(g, 'nvme_ssd', 'M.2 NVMe SSD', 'قرص M.2 NVMe');
  return g;
}

export function buildRealisticSataSsd(mats: CadMaterialPalette): THREE.Group {
  const g = new THREE.Group();
  addPart(g, createBeveledBoxGeometry(0.7, 0.074, 1.0, 0.035, 0.008, 2), mats.gunmetalAnodized, 0, 0.037, 0);
  addPart(g, createBeveledBoxGeometry(0.56, 0.008, 0.74, 0.02, 0.002, 1), mats.aluminumCnc, 0, 0.075, -0.02, false);
  addPart(g, new THREE.BoxGeometry(0.46, 0.01, 0.14), mats.gunmetalAnodized, 0, 0.078, -0.18, false);
  addPart(g, new THREE.BoxGeometry(0.46, 0.01, 0.042), mats.usbBlue, 0, 0.078, -0.04, false);
  // Side mounting M3 screw holes
  const m3 = new THREE.CylinderGeometry(0.016, 0.016, 0.012, 10);
  for (const sx of [-0.352, 0.352]) {
    for (const sz of [-0.32, 0.28]) {
      const hole = new THREE.Mesh(m3, mats.nickelBrushed);
      hole.rotation.z = Math.PI / 2;
      hole.position.set(sx, 0.036, sz);
      g.add(hole);
    }
  }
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

  // 1. Cast-Aluminum Base Chassis with Recessed Platter Cavity Rim
  const baseGrp = new THREE.Group();
  baseGrp.name = 'td_hdd_base';
  g.add(baseGrp);
  // Solid lower floor
  addPart(baseGrp, createBeveledBoxGeometry(1.02, 0.068, 1.46, 0.03, 0.008, 2), mats.chassisPowder, 0, 0.042, 0);
  // Hollow upper cast-aluminum sidewall frame (exposes internal platter bay when top cover lifts!)
  const wallFrame = createHollowFrameGeometry(1.02, 1.46, 0.88, 1.32, 0.14, 0.03, 0.025, 0.005);
  wallFrame.rotateX(Math.PI / 2);
  addPart(baseGrp, wallFrame, mats.chassisPowder, 0, 0.145, 0);
  // SATA Data & Power port block
  addPart(baseGrp, createBeveledBoxGeometry(0.42, 0.044, 0.06, 0.006, 0.002, 1), mats.mattePolymer, -0.08, 0.048, 0.74);
  addPart(baseGrp, new THREE.BoxGeometry(0.36, 0.018, 0.04), mats.goldFingers, -0.08, 0.048, 0.76, false);

  // 2. Internal Mirror Magnetic Platters & Spindle Motor Hub (Educational Cutaway Layer)
  const platterGrp = new THREE.Group();
  platterGrp.name = 'td_hdd_platters';
  g.add(platterGrp);
  // Dual stacked mirror-polished magnetic platters
  const platter1 = new THREE.Mesh(new THREE.CylinderGeometry(0.415, 0.415, 0.014, 40), mats.nickelBrushed);
  platter1.position.set(0, 0.115, -0.18);
  platterGrp.add(platter1);
  const platter2 = new THREE.Mesh(new THREE.CylinderGeometry(0.415, 0.415, 0.014, 40), mats.nickelBrushed);
  platter2.position.set(0, 0.155, -0.18);
  platterGrp.add(platter2);
  // Subtle concentric recording-zone guide ring on top platter
  const trackRing = new THREE.Mesh(new THREE.TorusGeometry(0.28, 0.004, 8, 36), mats.aluminumCnc);
  trackRing.rotation.x = Math.PI / 2;
  trackRing.position.set(0, 0.163, -0.18);
  platterGrp.add(trackRing);
  // Precision central stainless spindle hub + clamp ring + 6 miniature spindle screws
  const spindleHub = new THREE.Mesh(new THREE.CylinderGeometry(0.135, 0.142, 0.095, 28), mats.aluminumCnc);
  spindleHub.position.set(0, 0.132, -0.18);
  platterGrp.add(spindleHub);
  const spindleCap = new THREE.Mesh(new THREE.CylinderGeometry(0.048, 0.048, 0.105, 16), mats.gunmetalAnodized);
  spindleCap.position.set(0, 0.135, -0.18);
  platterGrp.add(spindleCap);
  for (let i = 0; i < 6; i++) {
    const a = (i / 6) * Math.PI * 2;
    const spSc = new THREE.Mesh(new THREE.CylinderGeometry(0.012, 0.012, 0.016, 10), mats.nickelBrushed);
    spSc.position.set(Math.cos(a) * 0.092, 0.182, -0.18 + Math.sin(a) * 0.092);
    platterGrp.add(spSc);
  }

  // 3. Internal Voice-Coil Actuator Arm, Magnet Yoke & Read/Write Head Assembly
  const actuatorGrp = new THREE.Group();
  actuatorGrp.name = 'td_hdd_actuator';
  g.add(actuatorGrp);
  // Actuator bearing pivot cylinder
  const pivotShaft = new THREE.Mesh(new THREE.CylinderGeometry(0.068, 0.068, 0.11, 20), mats.nickelBrushed);
  pivotShaft.position.set(-0.27, 0.13, 0.36);
  actuatorGrp.add(pivotShaft);
  // Voice-coil neodymium magnet yoke + copper winding at rear tail of actuator
  addPart(actuatorGrp, createBeveledBoxGeometry(0.24, 0.055, 0.19, 0.018, 0.004, 1), mats.nickelBrushed, -0.24, 0.125, 0.52);
  addPart(actuatorGrp, createBeveledBoxGeometry(0.14, 0.024, 0.11, 0.01, 0.002, 1), mats.copperSintered, -0.25, 0.155, 0.49, false);
  // Triangular aluminum E-block actuator arm reaching cleanly onto platter recording track
  const armPivot = new THREE.Group();
  armPivot.position.set(-0.27, 0.168, 0.36);
  armPivot.rotation.y = 0.56;
  const armBody = addPart(armPivot, createBeveledBoxGeometry(0.085, 0.018, 0.36, 0.008, 0.002, 1), mats.aluminumCnc, 0, 0, -0.18);
  armBody.castShadow = false;
  // Tapered stainless flexure suspension + microscopic read/write head slider tip
  addPart(armPivot, new THREE.BoxGeometry(0.028, 0.006, 0.15), mats.copperSintered, 0, 0.002, -0.42, false);
  addPart(armPivot, new THREE.BoxGeometry(0.022, 0.009, 0.028), mats.siliconDie, 0, -0.002, -0.495, false);
  actuatorGrp.add(armPivot);
  // Head parking load/unload ramp near platter outer edge
  addPart(actuatorGrp, createBeveledBoxGeometry(0.09, 0.05, 0.13, 0.008, 0.002, 1), mats.mattePolymer, 0.33, 0.13, 0.18, false);
  // Internal orange flexible circuit ribbon from actuator to PCB pass-through
  addPart(actuatorGrp, new THREE.BoxGeometry(0.032, 0.048, 0.24), mats.cableDataAccent, -0.37, 0.12, 0.32, false);

  // 4. Removable Factory-Sealed Top Cover + 6 Torx Screws (Lifts upward during Layer Teardown!)
  const coverGrp = new THREE.Group();
  coverGrp.name = 'td_hdd_cover';
  g.add(coverGrp);
  addPart(coverGrp, createBeveledBoxGeometry(0.95, 0.028, 1.38, 0.025, 0.006, 2), mats.aluminumCnc, 0, 0.218, 0);
  const hub = new THREE.Mesh(new THREE.CylinderGeometry(0.24, 0.26, 0.018, 28), mats.nickelBrushed);
  hub.position.set(0, 0.234, -0.18);
  coverGrp.add(hub);
  const centerScrew = new THREE.Mesh(new THREE.CylinderGeometry(0.055, 0.055, 0.026, 16), mats.gunmetalAnodized);
  centerScrew.position.set(0, 0.238, -0.18);
  coverGrp.add(centerScrew);
  const pivot = new THREE.Mesh(new THREE.CylinderGeometry(0.072, 0.072, 0.022, 16), mats.nickelBrushed);
  pivot.position.set(-0.27, 0.234, 0.36);
  coverGrp.add(pivot);
  const scGeo = new THREE.CylinderGeometry(0.02, 0.02, 0.018, 10);
  for (const sx of [-0.42, 0.42]) {
    for (const sz of [-0.6, 0, 0.6]) {
      const sc = new THREE.Mesh(scGeo, mats.nickelBrushed);
      sc.position.set(sx, 0.233, sz);
      coverGrp.add(sc);
    }
  }

  // 5. Underside Green Controller PCB + Motor Driver IC (Drops downward during Layer Teardown!)
  const pcbGrp = new THREE.Group();
  pcbGrp.name = 'td_hdd_pcb';
  g.add(pcbGrp);
  addPart(pcbGrp, createBeveledBoxGeometry(0.84, 0.022, 0.68, 0.015, 0.003, 1), mats.pcbGreen, 0, 0.004, 0.28, false);
  addPart(pcbGrp, new THREE.BoxGeometry(0.18, 0.016, 0.18), mats.siliconDie, 0.04, -0.008, 0.26, false);
  addPart(pcbGrp, new THREE.BoxGeometry(0.11, 0.014, 0.14), mats.siliconDie, -0.22, -0.007, 0.34, false);

  tagNodeHierarchy(g, 'hdd', '3.5" Mechanical HDD (Cutaway)', 'قرص ميكانيكي (HDD)');
  return g;
}

// ---------------------------------------------------------------------------
// 4. REALISTIC 120mm PWM CASE FAN (True circular bore + 9 swept airfoil blades)
// ---------------------------------------------------------------------------
export function buildRealisticCaseFan(mats: CadMaterialPalette, size = 0.96): THREE.Group {
  const g = new THREE.Group();
  const thickness = 0.19;

  const frameGeo = createCircularShroudFrameGeometry(size, size * 0.445, thickness, size * 0.075);
  addPart(g, frameGeo, mats.mattePolymer, 0, 0, 0);

  const padGeo = createBeveledBoxGeometry(size * 0.13, size * 0.13, thickness * 1.06, 0.012, 0.003, 1);
  for (const sx of [-1, 1]) {
    for (const sy of [-1, 1]) {
      addPart(g, padGeo, mats.rubberGrommet, sx * (size * 0.42), sy * (size * 0.42), 0, false);
    }
  }

  const rotor = buildAxialFanRotor(size * 0.43, thickness, 9, mats.fanBlade, mats.gunmetalAnodized, mats.nickelBrushed);
  g.add(rotor);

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
// 5. REALISTIC TRIPLE-FAN DEDICATED GPU (4-Layer Teardown: Backplate / PCB+Die+VRAM+VRM / Heatsink / Shroud+Fans)
// ---------------------------------------------------------------------------
export function buildRealisticGpu(mats: CadMaterialPalette): THREE.Group {
  const g = new THREE.Group();

  // LAYER 1: CNC Brushed Backplate + Rear X-Clamp Cutout + Flow-Through Frame
  const backplateGrp = new THREE.Group();
  backplateGrp.name = 'td_gpu_backplate';
  g.add(backplateGrp);

  addPart(backplateGrp, createBeveledBoxGeometry(1.68, 0.024, 1.06, 0.02, 0.005, 2), mats.gpuBackplate, -0.43, 0.395, 0);
  addPart(backplateGrp, createBeveledBoxGeometry(0.46, 0.028, 0.46, 0.014, 0.003, 1), mats.pcbMain, -0.56, 0.398, -0.02, false);
  const arm1 = addPart(backplateGrp, createBeveledBoxGeometry(0.42, 0.016, 0.055, 0.006, 0.002, 1), mats.nickelBrushed, -0.56, 0.415, -0.02, false);
  arm1.rotation.y = Math.PI / 4;
  const arm2 = addPart(backplateGrp, createBeveledBoxGeometry(0.42, 0.016, 0.055, 0.006, 0.002, 1), mats.nickelBrushed, -0.56, 0.415, -0.02, false);
  arm2.rotation.y = -Math.PI / 4;
  const spScrew = new THREE.CylinderGeometry(0.028, 0.028, 0.026, 12);
  for (const dx of [-0.145, 0.145]) {
    for (const dz of [-0.145, 0.145]) {
      const s = new THREE.Mesh(spScrew, mats.nickelBrushed);
      s.position.set(-0.56 + dx, 0.418, -0.02 + dz);
      backplateGrp.add(s);
    }
  }
  const mlccGeo = new THREE.BoxGeometry(0.018, 0.01, 0.012);
  const mlccInst = new THREE.InstancedMesh(mlccGeo, mats.goldSolid, 16);
  const dm = new THREE.Object3D();
  let mIdx = 0;
  for (let r = 0; r < 4; r++) {
    for (let c = 0; c < 4; c++) {
      dm.position.set(-0.62 + c * 0.04, 0.414, -0.08 + r * 0.04);
      dm.updateMatrix();
      mlccInst.setMatrixAt(mIdx++, dm.matrix);
    }
  }
  mlccInst.instanceMatrix.needsUpdate = true;
  mlccInst.computeBoundingSphere();
  backplateGrp.add(mlccInst);

  const flowFrame = createHollowFrameGeometry(0.84, 1.06, 0.62, 0.78, 0.024, 0.02, 0.015, 0.004);
  flowFrame.rotateX(Math.PI / 2);
  addPart(backplateGrp, flowFrame, mats.gunmetalAnodized, 0.82, 0.395, 0);

  // LAYER 2: GPU PCB + Mirror Silicon Die + 12× GDDR6X VRAM Chips + 14× VRM Power Phases + I/O Bracket!
  const pcbGrp = new THREE.Group();
  pcbGrp.name = 'td_gpu_pcb';
  g.add(pcbGrp);

  addPart(pcbGrp, createBeveledBoxGeometry(1.78, 0.022, 0.92, 0.01, 0.002, 1), mats.pcbMain, -0.34, 0.36, -0.02, false);

  // Central GPU Package Substrate + Protective Shim + Mirror Silicon Die (underside facing heatsink coldplate!)
  addPart(pcbGrp, createBeveledBoxGeometry(0.42, 0.014, 0.42, 0.012, 0.002, 1), mats.pcbGreen, -0.56, 0.345, -0.02, false);
  addPart(pcbGrp, createBeveledBoxGeometry(0.24, 0.022, 0.28, 0.006, 0.002, 1), mats.siliconDie, -0.56, 0.335, -0.02, false);
  // 12× GDDR6X VRAM chips arranged around the GPU package (left, top, right, bottom banks)
  const vramGeo = createBeveledBoxGeometry(0.095, 0.016, 0.115, 0.004, 0.001, 1);
  const vramCoords: Array<[number, number]> = [
    [-0.72, -0.31], [-0.56, -0.31], [-0.4, -0.31], // top bank
    [-0.72, 0.27], [-0.56, 0.27], [-0.4, 0.27],   // bottom bank
    [-0.86, -0.18], [-0.86, -0.02], [-0.86, 0.14], // left bank
    [-0.26, -0.18], [-0.26, -0.02], [-0.26, 0.14], // right bank
  ];
  for (const [vx, vz] of vramCoords) {
    addPart(pcbGrp, vramGeo, mats.siliconDie, vx, 0.34, vz, false);
  }
  // 14× VRM Ferrite Power Chokes + Solid Polymer Caps on left & right power delivery rails
  const chokeGeo = createBeveledBoxGeometry(0.068, 0.026, 0.068, 0.006, 0.002, 1);
  for (let i = 0; i < 7; i++) {
    const cz = -0.32 + i * 0.105;
    addPart(pcbGrp, chokeGeo, mats.gunmetalAnodized, -1.04, 0.336, cz, false);
    addPart(pcbGrp, chokeGeo, mats.gunmetalAnodized, -0.04, 0.336, cz, false);
  }

  // Gold PCIe x16 edge connector fingers + keying notch + rear retention hook tab
  addPart(pcbGrp, new THREE.BoxGeometry(0.88, 0.018, 0.08), mats.goldFingers, -0.48, 0.36, -0.52, false);
  addPart(pcbGrp, new THREE.BoxGeometry(0.14, 0.018, 0.08), mats.goldFingers, -1.04, 0.36, -0.52, false);
  addPart(pcbGrp, createBeveledBoxGeometry(0.11, 0.02, 0.08, 0.006, 0.002, 1), mats.pcbMain, 0.03, 0.36, -0.52, false);

  // 12V-2x6 (16-pin) recessed power header on front edge with visible internal gold pins
  addPart(pcbGrp, createBeveledBoxGeometry(0.26, 0.1, 0.115, 0.01, 0.004, 1), mats.mattePolymer, 0.32, 0.33, 0.515);
  addPart(pcbGrp, new THREE.BoxGeometry(0.2, 0.052, 0.04), mats.goldSolid, 0.32, 0.33, 0.562, false);

  // Stamped brushed stainless steel 2.5-slot rear I/O bracket with exhaust louvers, 3× DP + 1× HDMI, and top L-tab
  addPart(pcbGrp, createBeveledBoxGeometry(0.035, 0.5, 1.14, 0.012, 0.004, 1), mats.nickelBrushed, -1.26, 0.21, 0);
  addPart(pcbGrp, createBeveledBoxGeometry(0.14, 0.032, 0.96, 0.01, 0.003, 1), mats.nickelBrushed, -1.32, 0.45, 0);
  addPart(pcbGrp, new THREE.BoxGeometry(0.04, 0.14, 0.86), mats.chassisMesh, -1.265, 0.11, 0, false);
  for (let i = 0; i < 4; i++) {
    const pz = -0.34 + i * 0.225;
    addPart(pcbGrp, new THREE.BoxGeometry(0.044, 0.052, 0.155), mats.mattePolymer, -1.27, 0.295, pz, false);
    addPart(pcbGrp, new THREE.BoxGeometry(0.024, 0.016, 0.118), mats.goldSolid, -1.284, 0.295, pz, false);
  }

  // LAYER 3: Vapor Chamber Coldplate + 36-Fin Aluminum Heatsink + 4 Sintered Copper Heatpipes
  const heatsinkGrp = new THREE.Group();
  heatsinkGrp.name = 'td_gpu_heatsink';
  g.add(heatsinkGrp);

  addPart(heatsinkGrp, createBeveledBoxGeometry(0.56, 0.034, 0.56, 0.02, 0.004, 1), mats.copperSintered, -0.56, 0.308, -0.02, false);
  const finStack = createFinArrayInstanced(36, 0.018, 0.268, 0.94, 'x', 2.28, mats.heatsinkFin);
  finStack.position.set(0.02, 0.215, 0);
  heatsinkGrp.add(finStack);

  for (const [yOff, zOff] of [
    [0.145, 0.455],
    [0.245, 0.465],
    [0.18, -0.44],
    [0.27, -0.42],
  ]) {
    const pipe = new THREE.Mesh(new THREE.CylinderGeometry(0.024, 0.024, 2.24, 14), mats.copperSintered);
    pipe.rotation.z = Math.PI / 2;
    pipe.position.set(0.02, yOff, zOff);
    heatsinkGrp.add(pipe);
  }

  // LAYER 4: Sculpted Shroud + Triple 9-Blade Axial Fans
  const shroudGrp = new THREE.Group();
  shroudGrp.name = 'td_gpu_shroud';
  g.add(shroudGrp);

  addPart(shroudGrp, createBeveledBoxGeometry(2.5, 0.1, 0.15, 0.02, 0.008, 2), mats.gunmetalAnodized, 0, 0.095, 0.49);
  addPart(shroudGrp, createBeveledBoxGeometry(2.5, 0.1, 0.15, 0.02, 0.008, 2), mats.gunmetalAnodized, 0, 0.095, -0.49);
  for (const bx of [-0.38, 0.38]) {
    addPart(shroudGrp, createBeveledBoxGeometry(0.11, 0.055, 0.88, 0.012, 0.005, 1), mats.gunmetalAnodized, bx, 0.052, 0);
  }
  addPart(shroudGrp, createBeveledBoxGeometry(2.46, 0.125, 0.065, 0.02, 0.008, 2), mats.chassisPowder, 0, 0.1, 0.54);
  addPart(shroudGrp, createBeveledBoxGeometry(1.48, 0.036, 0.028, 0.008, 0.004, 1), mats.aluminumCnc, -0.3, 0.115, 0.57, false);
  addPart(shroudGrp, new THREE.BoxGeometry(0.55, 0.014, 0.015), mats.cablePowerAccent, -0.52, 0.145, 0.572, false);
  addPart(shroudGrp, createBeveledBoxGeometry(0.075, 0.34, 1.06, 0.02, 0.008, 2), mats.gunmetalAnodized, 1.24, 0.22, 0);

  for (const xOff of [-0.76, 0, 0.76]) {
    const ring = new THREE.Mesh(new THREE.TorusGeometry(0.355, 0.034, 12, 28), mats.aluminumCnc);
    ring.rotation.x = Math.PI / 2;
    ring.position.set(xOff, 0.044, 0);
    shroudGrp.add(ring);
    const rotor = buildAxialFanRotor(0.34, 0.075, 9, mats.fanBlade, mats.chassisPowder, mats.gpuFanHub);
    rotor.rotation.x = Math.PI / 2;
    rotor.position.set(xOff, 0.056, 0);
    shroudGrp.add(rotor);
  }

  tagNodeHierarchy(g, 'gpu', 'Dedicated GPU (Triple-Fan)', 'بطاقة الرسوميات (GPU)');
  return g;
}

// ---------------------------------------------------------------------------
// 6. REALISTIC DUAL-TOWER AIR CPU COOLER & 240mm AIO LIQUID COOLER
// ---------------------------------------------------------------------------
export function buildRealisticAirCooler(mats: CadMaterialPalette): THREE.Group {
  const g = new THREE.Group();

  // Machined nickel-copper coldplate base + spring-screw crossbar mounting bracket
  addPart(g, createBeveledBoxGeometry(0.42, 0.068, 0.42, 0.02, 0.006, 2), mats.copperSintered, 0, 0.035, 0);
  addPart(g, createBeveledBoxGeometry(0.66, 0.032, 0.15, 0.01, 0.004, 1), mats.nickelBrushed, 0, 0.062, 0);
  for (const sx of [-0.27, 0.27]) {
    const springScrew = new THREE.Mesh(new THREE.CylinderGeometry(0.028, 0.028, 0.09, 12), mats.nickelBrushed);
    springScrew.position.set(sx, 0.09, 0);
    g.add(springScrew);
  }

  // Dual aluminum fin towers (26 thin parallel fins each = 52 fins, 2 InstancedMeshes!)
  for (const xTower of [-0.27, 0.27]) {
    const stack = createFinArrayInstanced(26, 0.34, 0.011, 0.88, 'y', 0.74, mats.heatsinkFin);
    stack.position.set(xTower, 0.56, 0);
    g.add(stack);

    // Chamfered dark anodized top cover plate with brushed aluminum accent insert
    addPart(g, createBeveledBoxGeometry(0.36, 0.034, 0.9, 0.018, 0.006, 2), mats.gunmetalAnodized, xTower, 0.95, 0);
    addPart(g, createBeveledBoxGeometry(0.18, 0.012, 0.76, 0.01, 0.003, 1), mats.aluminumCnc, xTower, 0.968, 0, false);

    // 6 Machined nickel heatpipe end-cap tips poking cleanly through each top plate!
    for (const zOff of [-0.34, -0.2, -0.07, 0.07, 0.2, 0.34]) {
      const cap = new THREE.Mesh(new THREE.CylinderGeometry(0.022, 0.022, 0.042, 12), mats.nickelBrushed);
      cap.position.set(xTower, 0.975, zOff);
      g.add(cap);
    }
  }

  // 6 Continuous U-shaped sintered copper heatpipes curving out of coldplate into both towers
  for (const zOff of [-0.34, -0.2, -0.07, 0.07, 0.2, 0.34]) {
    const curve = new THREE.CatmullRomCurve3([
      new THREE.Vector3(-0.27, 0.95, zOff),
      new THREE.Vector3(-0.27, 0.23, zOff),
      new THREE.Vector3(-0.14, 0.048, zOff * 0.45),
      new THREE.Vector3(0.14, 0.048, zOff * 0.45),
      new THREE.Vector3(0.27, 0.23, zOff),
      new THREE.Vector3(0.27, 0.95, zOff),
    ]);
    const tube = new THREE.Mesh(new THREE.TubeGeometry(curve, 22, 0.02, 9, false), mats.copperSintered);
    g.add(tube);
  }

  // Twin 120mm PWM fans (one center between towers + one intake on front tower!)
  const midFan = buildRealisticCaseFan(mats, 0.79);
  midFan.rotation.y = Math.PI / 2;
  midFan.position.set(0, 0.56, 0);
  g.add(midFan);

  const frontFan = buildRealisticCaseFan(mats, 0.79);
  frontFan.rotation.y = Math.PI / 2;
  frontFan.position.set(0.55, 0.56, 0);
  g.add(frontFan);

  // Steel wire fan retention clips hugging front fan onto front fin tower
  for (const zSign of [-1, 1]) {
    const clip = new THREE.Mesh(new THREE.BoxGeometry(0.22, 0.014, 0.014), mats.nickelBrushed);
    clip.position.set(0.45, 0.56, zSign * 0.41);
    g.add(clip);
  }

  tagNodeHierarchy(g, 'cpu_cooler', 'Dual-Tower Air CPU Cooler', 'مبرد المعالج الهوائي المزدوج');
  return g;
}

export function buildRealisticAioCooler(mats: CadMaterialPalette): THREE.Group {
  const g = new THREE.Group();

  const coldplate = new THREE.Mesh(new THREE.CylinderGeometry(0.25, 0.25, 0.025, 24), mats.copperSintered);
  coldplate.position.set(0, 0.012, 0);
  g.add(coldplate);
  // 4-Corner mounting bracket arms + knurled thumb-nuts
  const armA = addPart(g, createBeveledBoxGeometry(0.64, 0.018, 0.06, 0.008, 0.002, 1), mats.nickelBrushed, 0, 0.042, 0, false);
  armA.rotation.y = Math.PI / 4;
  const armB = addPart(g, createBeveledBoxGeometry(0.64, 0.018, 0.06, 0.008, 0.002, 1), mats.nickelBrushed, 0, 0.042, 0, false);
  armB.rotation.y = -Math.PI / 4;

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

  // Top 240mm Radiator with end tanks + dense aluminum fin core + 2 PWM fans
  const radGrp = new THREE.Group();
  radGrp.position.set(0.45, 1.44, 0.14);
  addPart(radGrp, createBeveledBoxGeometry(2.05, 0.18, 0.94, 0.02, 0.008, 2), mats.chassisPowder, 0, 0.09, 0);
  const radFins = createFinArrayInstanced(32, 0.014, 0.14, 0.84, 'x', 1.72, mats.heatsinkFin);
  radFins.position.set(0, 0.09, 0);
  radGrp.add(radFins);
  for (const xOff of [-0.46, 0.46]) {
    const fan = buildRealisticCaseFan(mats, 0.85);
    fan.rotation.x = Math.PI / 2;
    fan.position.set(xOff, -0.09, 0);
    radGrp.add(fan);
  }
  g.add(radGrp);

  for (const zSign of [-1, 1]) {
    const curve = new THREE.CatmullRomCurve3([
      new THREE.Vector3(0.24, 0.17, zSign * 0.08),
      new THREE.Vector3(0.95, 0.56, zSign * 0.22 + 0.28),
      new THREE.Vector3(1.26, 1.15, zSign * 0.16 + 0.15),
      new THREE.Vector3(1.36, 1.44, zSign * 0.12 + 0.14),
    ]);
    const hose = new THREE.Mesh(new THREE.TubeGeometry(curve, 24, 0.044, 12, false), mats.cableBraid);
    g.add(hose);
    const fitting = new THREE.Mesh(new THREE.CylinderGeometry(0.056, 0.056, 0.075, 12), mats.nickelBrushed);
    fitting.rotation.z = Math.PI / 2;
    fitting.position.set(0.26, 0.17, zSign * 0.08);
    g.add(fitting);
  }

  tagNodeHierarchy(g, 'cpu_cooler', '240mm AIO Liquid Cooler', 'مبرد المعالج المائي (AIO)');
  return g;
}

// ---------------------------------------------------------------------------
// 7. REALISTIC FULL-MODULAR PSU (Concentric Wire Grille + 135mm Fan + Full Modular Panel + C14 Inlet)
// ---------------------------------------------------------------------------
export function buildRealisticPsu(mats: CadMaterialPalette): THREE.Group {
  const g = new THREE.Group();
  // Beveled powder-coated steel PSU enclosure
  addPart(g, createBeveledBoxGeometry(1.48, 0.78, 1.34, 0.025, 0.008, 2), mats.chassisPowder, 0, 0.39, 0);
  // Side technical label decal visible through PSU shroud window
  addPart(g, new THREE.BoxGeometry(1.26, 0.52, 0.008), mats.psuLabel, 0, 0.39, 0.675, false);

  // Recessed 135mm Intake Fan + Concentric Steel Wire Fan Guard Grille on top face!
  const fanWell = new THREE.Mesh(new THREE.CylinderGeometry(0.56, 0.56, 0.015, 28), mats.mattePolymer);
  fanWell.position.set(0, 0.778, 0);
  g.add(fanWell);
  const psuFan = buildAxialFanRotor(0.52, 0.04, 7, mats.fanBlade, mats.gunmetalAnodized, mats.nickelBrushed);
  psuFan.rotation.x = Math.PI / 2;
  psuFan.position.set(0, 0.775, 0);
  g.add(psuFan);
  const wireGrille = buildWireFanGrille(0.54, 5, 0.01, mats.nickelBrushed);
  wireGrille.position.set(0, 0.794, 0);
  g.add(wireGrille);

  // Inner Modular Connector Face (+X): Crisp Silkscreen Plate + Keyed Molded Sockets!
  const modPlate = new THREE.Mesh(new THREE.PlaneGeometry(1.24, 0.64), mats.psuModularPanel);
  modPlate.rotation.y = Math.PI / 2;
  modPlate.position.set(0.744, 0.39, 0);
  g.add(modPlate);
  // 24-pin ATX (18+10 split sockets), 3× 8-pin CPU/PCIe, 12V-2x6 (amber trim), 3× 6-pin SATA
  const socketDefs: Array<[number, number, number, number, THREE.Material]> = [
    [0.49, -0.36, 0.14, 0.32, mats.mattePolymer], // 18-pin ATX
    [0.24, -0.36, 0.14, 0.22, mats.mattePolymer], // 10-pin ATX
    [0.49, 0.0, 0.14, 0.18, mats.mattePolymer], // CPU/PCIe 8-pin #1
    [0.49, 0.22, 0.14, 0.18, mats.mattePolymer], // CPU/PCIe 8-pin #2
    [0.49, 0.44, 0.14, 0.19, mats.ledAmber], // 12V-2x6 600W
    [0.24, -0.02, 0.13, 0.17, mats.mattePolymer], // PCIe #3
    [0.24, 0.2, 0.12, 0.14, mats.mattePolymer], // SATA #1
    [0.24, 0.38, 0.12, 0.14, mats.mattePolymer], // SATA #2
  ];
  for (const [sy, sz, sh, sw, smat] of socketDefs) {
    addPart(g, createBeveledBoxGeometry(0.055, sh, sw, 0.008, 0.002, 1), smat, 0.752, sy, sz, false);
    addPart(g, new THREE.BoxGeometry(0.02, sh * 0.55, sw * 0.72), mats.goldSolid, 0.774, sy, sz, false);
  }

  // Rear AC IEC C14 Inlet (with 3 brass prongs!) + Rocker Power Switch + Honeycomb Exhaust Mesh (-X face)
  addPart(g, createBeveledBoxGeometry(0.055, 0.21, 0.27, 0.01, 0.002, 1), mats.mattePolymer, -0.746, 0.26, -0.28, false);
  // 3 visible brass AC prongs recessed in C14 socket
  for (const [py, pz] of [[0.23, -0.34], [0.23, -0.22], [0.295, -0.28]]) {
    addPart(g, new THREE.BoxGeometry(0.04, 0.024, 0.018), mats.goldSolid, -0.764, py, pz, false);
  }
  // Master rocker power switch (I / O)
  addPart(g, createBeveledBoxGeometry(0.055, 0.16, 0.12, 0.006, 0.002, 1), mats.mattePolymer, -0.746, 0.26, 0.06, false);
  addPart(g, new THREE.BoxGeometry(0.03, 0.11, 0.075), mats.debugLedRed, -0.765, 0.26, 0.06, false);
  // Honeycomb exhaust panel across upper & right rear
  addPart(g, new THREE.BoxGeometry(0.02, 0.58, 0.44), mats.chassisMesh, -0.745, 0.42, 0.38, false);
  addPart(g, new THREE.BoxGeometry(0.02, 0.24, 0.76), mats.chassisMesh, -0.745, 0.58, -0.18, false);

  tagNodeHierarchy(g, 'psu', 'Power Supply Unit (850W Modular)', 'مزود الطاقة (PSU)');
  return g;
}

// ---------------------------------------------------------------------------
// 8. REALISTIC WI-FI M.2 2230 CARD, LAPTOP BATTERY & OPEN-APERTURE LAPTOP COOLING
// ---------------------------------------------------------------------------
export function buildRealisticWifiCard(mats: CadMaterialPalette): THREE.Group {
  const g = new THREE.Group();
  addPart(g, createBeveledBoxGeometry(0.34, 0.016, 0.28, 0.006, 0.002, 1), mats.pcbGreen, 0, 0.008, 0);
  addPart(g, createBeveledBoxGeometry(0.22, 0.022, 0.22, 0.008, 0.003, 1), mats.nickelBrushed, 0.02, 0.024, 0);
  addPart(g, new THREE.BoxGeometry(0.042, 0.012, 0.22), mats.goldFingers, -0.175, 0.008, 0, false);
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
  addPart(g, createBeveledBoxGeometry(2.62, 0.088, 0.88, 0.03, 0.006, 2), mats.mattePolymer, 0, 0.044, 0);
  for (const xOff of [-0.84, 0, 0.84]) {
    addPart(g, createBeveledBoxGeometry(0.79, 0.098, 0.81, 0.022, 0.008, 2), mats.batteryPouch, xOff, 0.052, 0);
  }
  addPart(g, new THREE.BoxGeometry(0.95, 0.006, 0.34), mats.batteryLabel, 0, 0.104, 0, false);
  for (const sx of [-1.32, 1.32]) {
    for (const sz of [-0.32, 0.32]) {
      addPart(g, createBeveledBoxGeometry(0.08, 0.025, 0.09, 0.012, 0.003, 1), mats.mattePolymer, sx, 0.02, sz, false);
      const ring = new THREE.Mesh(new THREE.CylinderGeometry(0.022, 0.022, 0.028, 12), mats.goldSolid);
      ring.position.set(sx, 0.02, sz);
      g.add(ring);
    }
  }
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

  const addColdplateBracket = (cx: number, cz: number, w: number, d: number) => {
    addPart(g, createBeveledBoxGeometry(w, 0.032, d, 0.02, 0.004, 1), mats.copperSintered, cx, 0.022, cz);
    // X-pattern stainless spring retention arms + 4 numbered mounting screws
    const arm1 = addPart(g, createBeveledBoxGeometry(w * 1.48, 0.012, 0.048, 0.006, 0.002, 1), mats.nickelBrushed, cx, 0.042, cz, false);
    arm1.rotation.y = 0.65;
    const arm2 = addPart(g, createBeveledBoxGeometry(w * 1.48, 0.012, 0.048, 0.006, 0.002, 1), mats.nickelBrushed, cx, 0.042, cz, false);
    arm2.rotation.y = -0.65;
    const scGeo = new THREE.CylinderGeometry(0.024, 0.024, 0.026, 12);
    for (const dx of [-w * 0.56, w * 0.56]) {
      for (const dz of [-d * 0.44, d * 0.44]) {
        const sc = new THREE.Mesh(scGeo, mats.nickelBrushed);
        sc.position.set(cx + dx, 0.044, cz + dz);
        g.add(sc);
      }
    }
  };

  addColdplateBracket(-0.22, 0.02, 0.46, 0.44);
  if (dualFan) {
    addColdplateBracket(0.46, 0.04, 0.52, 0.48);
  }

  const makeFlatPipe = (pts: THREE.Vector3[], w = 0.092, h = 0.032) => {
    const geo = createFlattenedHeatpipeGeometry(pts, w, h, 30);
    const mesh = new THREE.Mesh(geo, mats.copperSintered);
    mesh.castShadow = true;
    mesh.receiveShadow = true;
    g.add(mesh);
  };

  if (dualFan) {
    // Triple flattened sintered copper heatpipes (authentic gaming laptop vapor/heatpipe array!)
    makeFlatPipe([
      new THREE.Vector3(-1.42, 0.056, -0.45),
      new THREE.Vector3(-0.78, 0.056, -0.35),
      new THREE.Vector3(-0.22, 0.056, -0.04),
      new THREE.Vector3(0.46, 0.056, -0.02),
      new THREE.Vector3(0.92, 0.056, -0.35),
      new THREE.Vector3(1.42, 0.056, -0.45),
    ], 0.092, 0.032);
    makeFlatPipe([
      new THREE.Vector3(-1.38, 0.056, -0.34),
      new THREE.Vector3(-0.72, 0.056, -0.23),
      new THREE.Vector3(-0.22, 0.056, 0.08),
      new THREE.Vector3(0.46, 0.056, 0.1),
      new THREE.Vector3(0.88, 0.056, -0.23),
      new THREE.Vector3(1.38, 0.056, -0.34),
    ], 0.09, 0.032);
    // Dedicated third GPU-to-right-radiator VRAM thermal heatpipe
    makeFlatPipe([
      new THREE.Vector3(0.18, 0.056, 0.22),
      new THREE.Vector3(0.56, 0.056, 0.22),
      new THREE.Vector3(1.06, 0.056, -0.1),
      new THREE.Vector3(1.44, 0.056, -0.28),
    ], 0.075, 0.028);
  } else {
    makeFlatPipe([
      new THREE.Vector3(-1.38, 0.054, -0.42),
      new THREE.Vector3(-0.76, 0.054, -0.28),
      new THREE.Vector3(-0.22, 0.054, 0.0),
      new THREE.Vector3(0.18, 0.054, 0.02),
    ], 0.092, 0.03);
    makeFlatPipe([
      new THREE.Vector3(-1.35, 0.054, -0.31),
      new THREE.Vector3(-0.72, 0.054, -0.17),
      new THREE.Vector3(-0.22, 0.054, 0.1),
    ], 0.082, 0.03);
  }

  // Open-Aperture Radial Centrifugal Blower Turbine(s) + Copper Exhaust Fin Stacks!
  const fanPositions = dualFan ? [-1.14, 1.14] : [-1.1];
  for (const fx of fanPositions) {
    const blower = buildOpenCentrifugalBlower(
      0.4,
      0.092,
      28,
      mats.gunmetalAnodized,
      mats.fanBlade,
      mats.mattePolymer,
      mats.nickelBrushed
    );
    blower.position.set(fx, 0.052, -0.06);
    g.add(blower);

    // 4-pin micro PWM blower power lead routing toward board header
    const wire = new THREE.Mesh(
      new THREE.TubeGeometry(
        new THREE.CatmullRomCurve3([
          new THREE.Vector3(fx + (fx < 0 ? 0.32 : -0.32), 0.05, 0.16),
          new THREE.Vector3(fx + (fx < 0 ? 0.44 : -0.44), 0.04, 0.28),
          new THREE.Vector3(fx + (fx < 0 ? 0.5 : -0.5), 0.035, 0.34),
        ]),
        10,
        0.01,
        6,
        false
      ),
      mats.cableBraid
    );
    g.add(wire);

    // Dense 28-fin Copper Exhaust Radiator Array along rear hinge vent!
    const copperFins = createFinArrayInstanced(28, 0.012, 0.084, 0.17, 'x', 0.7, mats.copperSintered);
    copperFins.position.set(fx, 0.054, -0.46);
    g.add(copperFins);
    addPart(g, new THREE.BoxGeometry(0.72, 0.086, 0.034), mats.rubberGrommet, fx, 0.054, -0.36, false);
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
// 9. REALISTIC MOTHERBOARD (ATX / Micro-ATX / Mini-ITX — CNC Multi-Fin VRM, Audio Caps, Debug LED, M.2 Shield)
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
  addPart(pcbGrp, createBeveledBoxGeometry(dims.w, 0.056, dims.h, 0.025, 0.005, 1), mats.pcbMain, 0, 0.028, 0);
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

  // Isolated Audio Subsystem (lower-left corner): Realtek EMI Shield Can + 6× Gold Nichicon Audio Capacitors!
  const audX = -dims.w / 2 + 0.22;
  const audZ = dims.h / 2 - 0.36;
  addPart(pcbGrp, createBeveledBoxGeometry(0.16, 0.055, 0.16, 0.01, 0.003, 1), mats.nickelBrushed, audX, 0.084, audZ);
  const audCapGeo = new THREE.CylinderGeometry(0.028, 0.028, 0.095, 12);
  const audCapCount = formFactor === 'Mini-ITX' ? 3 : 6;
  for (let i = 0; i < audCapCount; i++) {
    const cap = new THREE.Mesh(audCapGeo, mats.capGoldAudio);
    cap.position.set(audX + 0.16, 0.1, audZ - 0.16 + i * 0.075);
    pcbGrp.add(cap);
  }

  // 4-pin PWM Fan Headers along top & bottom edges
  const fanHdrGeo = createBeveledBoxGeometry(0.11, 0.068, 0.048, 0.004, 0.002, 1);
  addPart(pcbGrp, fanHdrGeo, mats.mattePolymer, 0.2, 0.088, -dims.h / 2 + 0.1, false);
  addPart(pcbGrp, fanHdrGeo, mats.mattePolymer, 0.4, 0.088, -dims.h / 2 + 0.1, false);
  addPart(pcbGrp, fanHdrGeo, mats.mattePolymer, -0.22, 0.088, dims.h / 2 - 0.1, false);

  if (interactiveSubparts) {
    tagNodeHierarchy(pcbGrp, 'motherboard', `Motherboard PCB (${formFactor})`, `اللوحة الأم (${formFactor})`);
  }
  g.add(pcbGrp);

  const offsetZ = formFactor === 'Mini-ITX' ? 0.14 : -0.36;
  const offsetX = formFactor === 'Mini-ITX' ? -0.1 : -0.22;

  // 1. LGA1700/AM5 CPU Socket with stainless ILM clamp frame + bent retention lever
  const socketGrp = new THREE.Group();
  socketGrp.position.set(offsetX, 0.056, offsetZ - 0.34);
  addPart(socketGrp, createBeveledBoxGeometry(0.58, 0.042, 0.62, 0.02, 0.005, 1), mats.mattePolymer, 0, 0.021, 0);
  const ilm = createHollowFrameGeometry(0.56, 0.6, 0.44, 0.48, 0.024, 0.02, 0.015, 0.004);
  ilm.rotateX(Math.PI / 2);
  addPart(socketGrp, ilm, mats.nickelBrushed, 0, 0.05, 0);
  addPart(socketGrp, new THREE.BoxGeometry(0.43, 0.012, 0.47), mats.goldFingers, 0, 0.043, 0, false);
  const leverCurve = new THREE.CatmullRomCurve3([
    new THREE.Vector3(-0.31, 0.052, -0.28),
    new THREE.Vector3(0.31, 0.052, -0.28),
    new THREE.Vector3(0.33, 0.052, 0.26),
    new THREE.Vector3(0.28, 0.052, 0.32),
  ]);
  socketGrp.add(new THREE.Mesh(new THREE.TubeGeometry(leverCurve, 18, 0.012, 8, false), mats.nickelBrushed));
  if (interactiveSubparts) tagNodeHierarchy(socketGrp, 'cpu', 'CPU Socket (ILM)', 'مقبس المعالج (CPU Socket)');
  g.add(socketGrp);

  // 2. CNC-Milled Multi-Fin VRM Heatsinks + Connecting Nickel VRM Heatpipe + Ferrite Chokes + DrMOS + Solid Caps!
  const vrmGrp = new THREE.Group();
  // Left CNC-milled extruded multi-fin VRM block
  const vrmLeftGeo = createExtrudedFinHeatsinkGeometry(0.3, 0.28, 1.08, 6, 0.38);
  addPart(vrmGrp, vrmLeftGeo, mats.aluminumCnc, offsetX - 0.66, 0.195, offsetZ - 0.3);
  // Top CNC-milled extruded multi-fin VRM block
  const vrmTopGeo = createExtrudedFinHeatsinkGeometry(0.26, 0.24, 0.94, 5, 0.38);
  vrmTopGeo.rotateY(Math.PI / 2);
  addPart(vrmGrp, vrmTopGeo, mats.aluminumCnc, offsetX + 0.02, 0.175, offsetZ - 0.92);
  // Curved nickel-plated copper heatpipe linking Left & Top VRM heatsinks!
  const vrmPipeCurve = new THREE.CatmullRomCurve3([
    new THREE.Vector3(offsetX - 0.66, 0.22, offsetZ + 0.16),
    new THREE.Vector3(offsetX - 0.66, 0.22, offsetZ - 0.78),
    new THREE.Vector3(offsetX - 0.45, 0.21, offsetZ - 0.92),
    new THREE.Vector3(offsetX + 0.38, 0.21, offsetZ - 0.92),
  ]);
  vrmGrp.add(new THREE.Mesh(new THREE.TubeGeometry(vrmPipeCurve, 20, 0.022, 10, false), mats.copperSintered));

  // Rows of Ferrite Power Chokes + DrMOS Packages + Solid Polymer Metallic Capacitors
  const chokeGeo = createBeveledBoxGeometry(0.088, 0.075, 0.088, 0.01, 0.004, 1);
  const drmosGeo = new THREE.BoxGeometry(0.056, 0.022, 0.056);
  const capGeo = new THREE.CylinderGeometry(0.032, 0.032, 0.11, 14);
  const leftPhases = formFactor === 'Mini-ITX' ? 5 : 8;
  for (let i = 0; i < leftPhases; i++) {
    const cz = offsetZ - 0.74 + i * 0.125;
    addPart(vrmGrp, chokeGeo, mats.gunmetalAnodized, offsetX - 0.43, 0.095, cz);
    addPart(vrmGrp, drmosGeo, mats.siliconDie, offsetX - 0.54, 0.068, cz, false);
    const cap = new THREE.Mesh(capGeo, mats.nickelBrushed);
    cap.position.set(offsetX - 0.33, 0.11, cz);
    vrmGrp.add(cap);
  }
  const topPhases = formFactor === 'Mini-ITX' ? 3 : 5;
  for (let i = 0; i < topPhases; i++) {
    const cx = offsetX - 0.24 + i * 0.135;
    addPart(vrmGrp, chokeGeo, mats.gunmetalAnodized, cx, 0.095, offsetZ - 0.73);
    addPart(vrmGrp, drmosGeo, mats.siliconDie, cx, 0.068, offsetZ - 0.82, false);
  }
  if (interactiveSubparts) tagNodeHierarchy(vrmGrp, 'vrm', 'VRM (CNC Heatsinks, Chokes & DrMOS)', 'دائرة تنظيم الجهد (VRM)');
  g.add(vrmGrp);

  // 3. Detailed DIMM Memory Slots (recessed pin channel, gold contacts, keying bridge, articulated latches)
  const dimmGrp = new THREE.Group();
  const dimmCount = formFactor === 'Mini-ITX' ? 2 : 4;
  for (let i = 0; i < dimmCount; i++) {
    const sx = offsetX + 0.56 + i * 0.125;
    const slotMat = i % 2 === 1 ? mats.slotAccent : mats.mattePolymer;
    addPart(dimmGrp, createBeveledBoxGeometry(0.058, 0.115, 1.36, 0.008, 0.003, 1), slotMat, sx, 0.112, offsetZ - 0.24);
    // Gold inner pin groove visible from above
    addPart(dimmGrp, new THREE.BoxGeometry(0.018, 0.018, 1.28), mats.goldFingers, sx, 0.168, offsetZ - 0.24, false);
    // Keying bridge notch inside DIMM slot
    addPart(dimmGrp, new THREE.BoxGeometry(0.048, 0.025, 0.04), mats.mattePolymer, sx, 0.168, offsetZ - 0.19, false);
    // Articulated silver retention clips at both ends
    addPart(dimmGrp, createBeveledBoxGeometry(0.068, 0.135, 0.065, 0.006, 0.002, 1), mats.aluminumCnc, sx, 0.122, offsetZ - 0.94, false);
    addPart(dimmGrp, createBeveledBoxGeometry(0.068, 0.135, 0.065, 0.006, 0.002, 1), mats.aluminumCnc, sx, 0.122, offsetZ + 0.46, false);
  }
  if (interactiveSubparts) tagNodeHierarchy(dimmGrp, 'ram', 'DIMM Memory Slots', 'فتحات الذاكرة (DIMM)');
  g.add(dimmGrp);

  // 4. Sculpted Rear I/O Armor Shroud & Multi-Port Metallic Stack (HDMI/DP, USB-A Blue/Red, USB-C, RJ45, Wi-Fi SMA, Audio)
  const ioGrp = new THREE.Group();
  const ioX = -dims.w / 2 + 0.16;
  addPart(ioGrp, createBeveledBoxGeometry(0.3, 0.36, 1.34, 0.025, 0.008, 2), mats.gunmetalAnodized, ioX, 0.235, offsetZ - 0.28);
  addPart(ioGrp, createBeveledBoxGeometry(0.16, 0.018, 1.18, 0.01, 0.003, 1), mats.aluminumCnc, ioX + 0.02, 0.42, offsetZ - 0.28, false);
  const portX = -dims.w / 2 + 0.01;
  // HDMI & DP tower
  addPart(ioGrp, createBeveledBoxGeometry(0.06, 0.22, 0.18, 0.006, 0.002, 1), mats.nickelBrushed, portX, 0.18, offsetZ - 0.78);
  addPart(ioGrp, new THREE.BoxGeometry(0.02, 0.036, 0.12), mats.mattePolymer, portX - 0.028, 0.14, offsetZ - 0.78, false);
  addPart(ioGrp, new THREE.BoxGeometry(0.02, 0.036, 0.12), mats.mattePolymer, portX - 0.028, 0.22, offsetZ - 0.78, false);
  // Dual USB 3.2 Gen1 (Blue tongues)
  addPart(ioGrp, createBeveledBoxGeometry(0.06, 0.24, 0.2, 0.006, 0.002, 1), mats.nickelBrushed, portX, 0.19, offsetZ - 0.52);
  addPart(ioGrp, new THREE.BoxGeometry(0.02, 0.025, 0.13), mats.usbBlue, portX - 0.028, 0.14, offsetZ - 0.52, false);
  addPart(ioGrp, new THREE.BoxGeometry(0.02, 0.025, 0.13), mats.usbBlue, portX - 0.028, 0.23, offsetZ - 0.52, false);
  // RJ45 2.5G Ethernet + Red USB 3.2 Gen2 + USB-C stack
  addPart(ioGrp, createBeveledBoxGeometry(0.06, 0.29, 0.22, 0.006, 0.002, 1), mats.nickelBrushed, portX, 0.215, offsetZ - 0.24);
  addPart(ioGrp, new THREE.BoxGeometry(0.02, 0.025, 0.13), mats.usbRed, portX - 0.028, 0.12, offsetZ - 0.24, false);
  addPart(ioGrp, new THREE.BoxGeometry(0.02, 0.085, 0.14), mats.mattePolymer, portX - 0.028, 0.25, offsetZ - 0.24, false);
  // 2× Gold SMA Wi-Fi antenna threaded posts
  for (const az of [offsetZ + 0.02, offsetZ + 0.12]) {
    const sma = new THREE.Mesh(new THREE.CylinderGeometry(0.022, 0.022, 0.095, 12), mats.goldSolid);
    sma.rotation.z = Math.PI / 2;
    sma.position.set(portX - 0.042, 0.18, az);
    ioGrp.add(sma);
  }
  // 3.5mm Audio Jacks (Line-Out Green, Mic Pink, Line-In Blue)
  const jackGeo = new THREE.CylinderGeometry(0.028, 0.028, 0.04, 12);
  for (const [jy, jz, jmat] of [
    [0.14, offsetZ + 0.26, mats.audioGreen],
    [0.24, offsetZ + 0.26, mats.audioPink],
    [0.14, offsetZ + 0.34, mats.usbBlue],
  ] as const) {
    const jk = new THREE.Mesh(jackGeo, jmat);
    jk.rotation.z = Math.PI / 2;
    jk.position.set(portX - 0.025, jy, jz);
    ioGrp.add(jk);
  }
  if (interactiveSubparts) tagNodeHierarchy(ioGrp, 'front_panel', 'Rear I/O Stack & Headers', 'منافذ الإدخال والإخراج (I/O)');
  g.add(ioGrp);

  // 5. Steel-Armored PCIe x16 Slot + Secondary Expansion Slots (distinct count per form factor!)
  const pcieGrp = new THREE.Group();
  const pcieZ = formFactor === 'Mini-ITX' ? 0.64 : 0.48;
  addPart(pcieGrp, createBeveledBoxGeometry(1.28, 0.128, 0.118, 0.008, 0.003, 1), mats.nickelBrushed, -0.38, 0.118, pcieZ);
  addPart(pcieGrp, new THREE.BoxGeometry(1.22, 0.04, 0.05), mats.mattePolymer, -0.38, 0.178, pcieZ, false);
  addPart(pcieGrp, createBeveledBoxGeometry(0.11, 0.11, 0.12, 0.008, 0.002, 1), mats.aluminumCnc, 0.31, 0.112, pcieZ, false);
  if (formFactor === 'Micro-ATX') {
    addPart(pcieGrp, createBeveledBoxGeometry(0.42, 0.1, 0.095, 0.006, 0.002, 1), mats.mattePolymer, -0.82, 0.105, pcieZ + 0.36);
    addPart(pcieGrp, createBeveledBoxGeometry(1.28, 0.11, 0.105, 0.006, 0.002, 1), mats.mattePolymer, -0.38, 0.11, pcieZ + 0.62);
  } else if (formFactor === 'ATX') {
    addPart(pcieGrp, createBeveledBoxGeometry(0.42, 0.1, 0.095, 0.006, 0.002, 1), mats.mattePolymer, -0.82, 0.105, pcieZ + 0.34);
    addPart(pcieGrp, createBeveledBoxGeometry(1.28, 0.11, 0.105, 0.006, 0.002, 1), mats.nickelBrushed, -0.38, 0.11, pcieZ + 0.66);
    addPart(pcieGrp, createBeveledBoxGeometry(1.28, 0.105, 0.102, 0.006, 0.002, 1), mats.mattePolymer, -0.38, 0.108, pcieZ + 0.96);
  }
  if (interactiveSubparts) tagNodeHierarchy(pcieGrp, 'gpu', 'Steel-Armored PCIe x16 Slots', 'فتحات التوسعة (PCIe)');
  g.add(pcieGrp);

  // 6. M.2 NVMe Socket(s) with Brass Standoffs + Brushed Thermal Shield (on ATX/mATX)
  const m2Grp = new THREE.Group();
  const addM2Slot = (mz: number, withArmor: boolean) => {
    addPart(m2Grp, createBeveledBoxGeometry(0.1, 0.065, 0.25, 0.006, 0.002, 1), mats.mattePolymer, -0.74, 0.088, mz);
    addPart(m2Grp, new THREE.BoxGeometry(0.76, 0.01, 0.23), mats.slotAccent, -0.32, 0.062, mz, false);
    const standoff = new THREE.Mesh(new THREE.CylinderGeometry(0.025, 0.025, 0.052, 12), mats.goldSolid);
    standoff.position.set(0.05, 0.08, mz);
    m2Grp.add(standoff);
    if (withArmor) {
      addPart(m2Grp, createBeveledBoxGeometry(0.82, 0.028, 0.24, 0.01, 0.004, 1), mats.gunmetalAnodized, -0.31, 0.095, mz);
      addPart(m2Grp, new THREE.BoxGeometry(0.55, 0.008, 0.06), mats.aluminumCnc, -0.31, 0.111, mz, false);
    }
  };
  addM2Slot(pcieZ - 0.24, false);
  if (formFactor !== 'Mini-ITX') {
    addM2Slot(pcieZ + 0.34, true);
  }
  if (interactiveSubparts) tagNodeHierarchy(m2Grp, 'nvme_ssd', 'M.2 NVMe Slots & Thermal Shield', 'فتحات M.2 NVMe والمشتت الحراري');
  g.add(m2Grp);

  // 7. Sculpted Angled Chipset (PCH) Multi-Fin Brushed Heatsink
  const chipGrp = new THREE.Group();
  const cx = dims.w / 2 - 0.52;
  const cz = dims.h / 2 - 0.56;
  const pchGeo = createExtrudedFinHeatsinkGeometry(0.64, 0.125, 0.6, 7, 0.55);
  addPart(chipGrp, pchGeo, mats.gunmetalAnodized, cx, 0.118, cz);
  addPart(chipGrp, createBeveledBoxGeometry(0.42, 0.02, 0.38, 0.012, 0.003, 1), mats.aluminumCnc, cx, 0.184, cz, false);
  if (interactiveSubparts) tagNodeHierarchy(chipGrp, 'chipset', 'Chipset (PCH) Heatsink', 'شريحة اللوحة الأم (Chipset)');
  g.add(chipGrp);

  // 8. CMOS Battery (CR2032 coin cell seated inside plastic holder + steel spring clip)
  const cmosGrp = new THREE.Group();
  const cmZ = pcieZ + (formFactor === 'Mini-ITX' ? -0.34 : 0.19);
  const holder = new THREE.Mesh(new THREE.CylinderGeometry(0.165, 0.17, 0.05, 24), mats.mattePolymer);
  holder.position.set(0.24, 0.08, cmZ);
  cmosGrp.add(holder);
  const cell = new THREE.Mesh(new THREE.CylinderGeometry(0.14, 0.14, 0.048, 24), mats.nickelBrushed);
  cell.position.set(0.24, 0.09, cmZ);
  cmosGrp.add(cell);
  addPart(cmosGrp, new THREE.BoxGeometry(0.06, 0.012, 0.18), mats.nickelBrushed, 0.24, 0.116, cmZ + 0.04, false);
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

  // 10. 24-pin ATX + 8+4-pin EPS Power Headers + Dual 7-Segment POST Debug Readout + 4 EZ-Debug LEDs!
  const pwrGrp = new THREE.Group();
  addPart(pwrGrp, createBeveledBoxGeometry(0.14, 0.155, 0.72, 0.01, 0.004, 1), mats.mattePolymer, dims.w / 2 - 0.12, 0.134, offsetZ - 0.22);
  addPart(pwrGrp, new THREE.BoxGeometry(0.09, 0.025, 0.64), mats.goldSolid, dims.w / 2 - 0.12, 0.205, offsetZ - 0.22, false);
  // 8-pin + 4-pin EPS CPU Power headers
  addPart(pwrGrp, createBeveledBoxGeometry(0.27, 0.155, 0.14, 0.01, 0.004, 1), mats.mattePolymer, offsetX - 0.65, 0.134, -dims.h / 2 + 0.14);
  if (formFactor === 'ATX') {
    addPart(pwrGrp, createBeveledBoxGeometry(0.14, 0.155, 0.14, 0.01, 0.004, 1), mats.mattePolymer, offsetX - 0.39, 0.134, -dims.h / 2 + 0.14);
  }
  // 7-Segment POST Debug Code Module (top-right corner)
  addPart(pwrGrp, createBeveledBoxGeometry(0.18, 0.068, 0.14, 0.006, 0.002, 1), mats.mattePolymer, dims.w / 2 - 0.24, 0.09, -dims.h / 2 + 0.26);
  addPart(pwrGrp, new THREE.BoxGeometry(0.055, 0.01, 0.085), mats.debugLedRed, dims.w / 2 - 0.28, 0.126, -dims.h / 2 + 0.26, false);
  addPart(pwrGrp, new THREE.BoxGeometry(0.055, 0.01, 0.085), mats.debugLedRed, dims.w / 2 - 0.2, 0.126, -dims.h / 2 + 0.26, false);

  // 4 EZ-Debug Status LEDs (CPU / DRAM / VGA / BOOT)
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
  if (interactiveSubparts) tagNodeHierarchy(pwrGrp, 'atx_24pin', '24-pin ATX / EPS & POST Debug LEDs', 'موصلات الطاقة ومؤشرات POST');
  g.add(pwrGrp);

  // 11. Right-Angled SATA III Ports (6 on ATX, 4 on mATX, 2 on Mini-ITX)
  const sataGrp = new THREE.Group();
  const sataCount = formFactor === 'Mini-ITX' ? 2 : formFactor === 'Micro-ATX' ? 4 : 6;
  for (let i = 0; i < sataCount; i++) {
    const stackY = formFactor === 'ATX' ? (i % 2) * 0.095 : 0;
    const zPos = formFactor === 'ATX' ? 0.22 + Math.floor(i / 2) * 0.22 : 0.22 + i * 0.22;
    addPart(sataGrp, createBeveledBoxGeometry(0.16, 0.088, 0.18, 0.008, 0.002, 1), mats.mattePolymer, dims.w / 2 - 0.12, 0.1 + stackY, zPos);
  }
  if (interactiveSubparts) tagNodeHierarchy(sataGrp, 'sata_ssd', 'SATA III Ports', 'منافذ SATA');
  g.add(sataGrp);

  if (!interactiveSubparts) {
    tagNodeHierarchy(g, 'motherboard', `Motherboard (${formFactor})`, `اللوحة الأم (${formFactor})`);
  }
  return g;
}

// ---------------------------------------------------------------------------
// 10. REALISTIC DESKTOP MID-TOWER CHASSIS SHELL (Top Front I/O + Open Rear I/O & PSU Cutouts!)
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
  // Top roof panel with recessed magnetic mesh dust filter strip + Front Top I/O Panel!
  addShell(createBeveledBoxGeometry(4.24, 0.11, 2.14, 0.025, 0.008, 2), mats.chassisPowder, 0, 4.32, 0);
  addShell(createBeveledBoxGeometry(2.62, 0.022, 1.48, 0.03, 0.004, 1), mats.chassisMesh, -0.22, 4.38, 0.04);

  // Top Front I/O Console (Power Button + LED Ring, Reset, 2× USB 3.0 Blue, USB-C, 3.5mm Audio!)
  addShell(createBeveledBoxGeometry(0.42, 0.024, 1.42, 0.02, 0.004, 1), mats.gunmetalAnodized, 1.66, 4.38, 0.04);
  const pwrRing = new THREE.Mesh(new THREE.TorusGeometry(0.068, 0.012, 8, 20), mats.cablePowerAccent);
  pwrRing.rotation.x = Math.PI / 2;
  pwrRing.position.set(1.66, 4.398, 0.48);
  shellGroup.add(pwrRing);
  const pwrBtn = new THREE.Mesh(new THREE.CylinderGeometry(0.056, 0.056, 0.02, 18), mats.aluminumCnc);
  pwrBtn.position.set(1.66, 4.394, 0.48);
  shellGroup.add(pwrBtn);
  // Reset button
  const rstBtn = new THREE.Mesh(new THREE.CylinderGeometry(0.026, 0.026, 0.018, 14), mats.nickelBrushed);
  rstBtn.position.set(1.66, 4.393, 0.3);
  shellGroup.add(rstBtn);
  // 2× USB-A 3.0 Blue + USB-C + Audio jack
  for (const uz of [0.1, -0.1]) {
    addShell(new THREE.BoxGeometry(0.075, 0.02, 0.14), mats.mattePolymer, 1.66, 4.394, uz);
    addShell(new THREE.BoxGeometry(0.025, 0.024, 0.11), mats.usbBlue, 1.66, 4.396, uz);
  }
  addShell(createBeveledBoxGeometry(0.05, 0.02, 0.1, 0.014, 0.002, 1), mats.mattePolymer, 1.66, 4.394, -0.3);
  const topJack = new THREE.Mesh(new THREE.CylinderGeometry(0.026, 0.026, 0.02, 14), mats.goldSolid);
  topJack.position.set(1.66, 4.394, -0.48);
  shellGroup.add(topJack);

  // Rear Structural Wall with REAL Open Motherboard I/O Cutout & Open PSU Rear Bay (so ports show from Back view!)
  // Rear outer structural frame
  const rearFrame = createHollowFrameGeometry(2.12, 4.04, 1.66, 3.68, 0.09, 0.02, 0.015, 0.006);
  rearFrame.rotateY(Math.PI / 2);
  addShell(rearFrame, mats.chassisPowder, -2.07, 2.27, 0);
  // Rear upper-right perforated exhaust grille (leaves left side open for motherboard Rear I/O!)
  addShell(new THREE.BoxGeometry(0.03, 1.24, 1.04), mats.chassisMesh, -2.06, 3.3, 0.24);
  // Horizontal divider bar separating upper motherboard bay from PCIe & lower PSU bay
  addShell(createBeveledBoxGeometry(0.08, 0.18, 1.72, 0.01, 0.003, 1), mats.chassisPowder, -2.07, 2.52, 0);
  addShell(createBeveledBoxGeometry(0.08, 0.14, 1.72, 0.01, 0.003, 1), mats.chassisPowder, -2.07, 1.15, 0);
  // 7 Ventilated Rear PCIe Expansion Slot Covers with silver thumbscrews
  for (let i = 0; i < 7; i++) {
    const py = 1.32 + i * 0.155;
    addShell(new THREE.BoxGeometry(0.035, 0.1, 1.02), mats.gunmetalAnodized, -2.06, py, 0.12);
    const ts = new THREE.Mesh(new THREE.CylinderGeometry(0.022, 0.022, 0.04, 10), mats.nickelBrushed);
    ts.rotation.z = Math.PI / 2;
    ts.position.set(-2.09, py, 0.68);
    shellGroup.add(ts);
  }

  // Front Sculpted Chamfered Bezel Frame + Recessed Perforated Airflow Mesh Panel
  const frontBezel = createHollowFrameGeometry(2.14, 4.16, 1.72, 3.74, 0.22, 0.045, 0.025, 0.012);
  frontBezel.rotateY(Math.PI / 2);
  addShell(frontBezel, mats.chassisPowder, 2.08, 2.27, 0);
  addShell(new THREE.BoxGeometry(0.03, 3.72, 1.7), mats.chassisMesh, 2.14, 2.27, 0);

  // Rear solid steel side panel + Internal Motherboard Tray with cable-management bar & rubber grommets
  addShell(createBeveledBoxGeometry(4.12, 4.06, 0.07, 0.02, 0.006, 1), mats.chassisPowder, 0, 2.27, -1.03);
  addShell(createBeveledBoxGeometry(3.82, 3.86, 0.045, 0.02, 0.004, 1), mats.gunmetalAnodized, -0.05, 2.27, -0.7);
  addShell(createBeveledBoxGeometry(0.42, 3.2, 0.16, 0.02, 0.006, 1), mats.chassisPowder, 1.02, 2.65, -0.6);
  for (const gy of [1.8, 2.6, 3.4]) {
    addShell(createBeveledBoxGeometry(0.14, 0.42, 0.055, 0.02, 0.004, 1), mats.rubberGrommet, 0.78, gy, -0.66);
  }

  // Full-length ventilated PSU shroud with side PSU branding cutout window
  addShell(createBeveledBoxGeometry(3.86, 0.055, 1.56, 0.015, 0.004, 1), mats.chassisPowder, -0.1, 1.15, 0.04);
  addShell(new THREE.BoxGeometry(2.2, 0.015, 0.9), mats.chassisMesh, -0.45, 1.18, 0.04);
  const psuWindowWall = createHollowFrameGeometry(1.74, 0.9, 1.24, 0.56, 0.05, 0.015, 0.015, 0.004);
  addShell(psuWindowWall, mats.chassisPowder, -1.16, 0.69, 0.8);
  addShell(createBeveledBoxGeometry(2.14, 0.9, 0.05, 0.015, 0.004, 1), mats.chassisPowder, 0.76, 0.69, 0.8);

  tagNodeHierarchy(shellGroup, 'pc_case', 'Mid-Tower Airflow Chassis', 'صندوق الحاسوب (Mid-Tower)');

  // Removable Tempered Glass Side Panel with black ceramic border + 4 knurled thumbscrews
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
// 11. REALISTIC CNC UNIBODY LAPTOP (Smooth Bead-Blasted Aluminum + Distinct Business/Gaming/Ultrabook Identity!)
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
  const isBusiness = profile === 'business';
  const bodyW = isGaming ? 4.08 : isUltra ? 3.44 : 3.76;
  const bodyD = isGaming ? 2.86 : isUltra ? 2.34 : 2.58;
  const bodyH = isGaming ? 0.25 : isUltra ? 0.125 : 0.185;
  // Bead-blasted CNC anodized aluminum (ZERO corrugated wave stripes!)
  const shellMat = isGaming ? mats.gunmetalBeadBlasted : mats.aluminumBeadBlasted;

  const chassisMeshes: THREE.Mesh[] = [];

  // 1. CNC Machined Unibody Deck with smooth bead-blasted finish, 78 real 3D keys & profile-specific styling
  const deckGroup = new THREE.Group();
  const perimeterLip = createHollowFrameGeometry(bodyW, bodyD, bodyW - 0.16, bodyD - 0.16, bodyH, 0.11, 0.07, 0.012);
  perimeterLip.rotateX(Math.PI / 2);
  const lipMesh = addPart(deckGroup, perimeterLip, shellMat, 0, bodyH / 2 + 0.04, 0);
  chassisMeshes.push(lipMesh);

  const topDeck = addPart(
    deckGroup,
    createBeveledBoxGeometry(bodyW - 0.02, 0.032, bodyD - 0.02, 0.1, 0.008, 2),
    shellMat,
    0,
    bodyH + 0.03,
    0
  );
  chassisMeshes.push(topDeck);

  // Gaming Profile: Extended Rear Thermal Exhaust Shelf with Dual Angular Copper-Finned Exhaust Louvers!
  if (isGaming) {
    addPart(deckGroup, createBeveledBoxGeometry(bodyW * 0.94, bodyH * 0.92, 0.3, 0.06, 0.01, 2), mats.chassisPowder, 0, bodyH / 2 + 0.04, -bodyD / 2 - 0.11);
    for (const gx of [-1.15, 1.15]) {
      const rearFins = createFinArrayInstanced(14, 0.014, bodyH * 0.52, 0.08, 'x', 0.72, mats.copperSintered);
      rearFins.position.set(gx, bodyH / 2 + 0.04, -bodyD / 2 - 0.24);
      deckGroup.add(rearFins);
    }
    // Subtle cyan thermal accent strip across rear exhaust shelf
    addPart(deckGroup, new THREE.BoxGeometry(1.1, 0.02, 0.02), mats.cablePowerAccent, 0, bodyH + 0.045, -bodyD / 2 - 0.06, false);
  }

  // Recessed Keyboard Well + Backplate + 78 Real 3D Beveled Chiclet Keys!
  const kbW = bodyW * 0.78;
  const kbD = bodyD * 0.43;
  const kbZ = -bodyD * 0.07;
  addPart(deckGroup, createBeveledBoxGeometry(kbW + 0.06, 0.014, kbD + 0.06, 0.03, 0.003, 1), mats.mattePolymer, 0, bodyH + 0.044, kbZ, false);
  const keysInst = createLaptopKeyboardInstanced(kbW, kbD, mats.mattePolymer);
  keysInst.position.set(0, bodyH + 0.049, kbZ);
  deckGroup.add(keysInst);

  const legendPlane = new THREE.Mesh(new THREE.PlaneGeometry(kbW, kbD), mats.keyboardLegend);
  legendPlane.rotation.x = -Math.PI / 2;
  legendPlane.position.set(0, bodyH + 0.064, kbZ);
  deckGroup.add(legendPlane);

  // Business Profile Signature: Iconic Red Pointing Stick (TrackPoint) + 3 Physical Upper Trackpad Click Buttons!
  if (isBusiness) {
    const tpNub = new THREE.Mesh(new THREE.CylinderGeometry(0.038, 0.042, 0.022, 16), mats.trackpointRed);
    tpNub.position.set(-0.08, bodyH + 0.064, kbZ + 0.05);
    deckGroup.add(tpNub);
    for (const [bx, bw] of [[-0.24, 0.24], [0, 0.16], [0.24, 0.24]] as const) {
      addPart(deckGroup, createBeveledBoxGeometry(bw, 0.012, 0.075, 0.012, 0.002, 1), mats.mattePolymer, bx, bodyH + 0.048, bodyD * 0.175, false);
    }
  }

  // Gaming Profile: Subtle backlit cyan WASD keycap rim accent + dedicated macro status bar
  if (isGaming) {
    addPart(deckGroup, createHollowFrameGeometry(0.32, 0.24, 0.28, 0.2, 0.004, 0.01, 0.006, 0.001), mats.cablePowerAccent, -kbW * 0.3, bodyH + 0.063, kbZ - 0.03, false).rotation.x = Math.PI / 2;
  }

  // Top-right Machined Circular Fingerprint / Power Button Ring
  const fpRing = new THREE.Mesh(new THREE.TorusGeometry(0.052, 0.009, 8, 20), mats.nickelBrushed);
  fpRing.rotation.x = Math.PI / 2;
  fpRing.position.set(kbW / 2 + 0.12, bodyH + 0.05, kbZ - kbD * 0.44);
  deckGroup.add(fpRing);
  const fpCap = new THREE.Mesh(new THREE.CylinderGeometry(0.044, 0.044, 0.012, 18), mats.siliconDie);
  fpCap.position.set(kbW / 2 + 0.12, bodyH + 0.048, kbZ - kbD * 0.44);
  deckGroup.add(fpCap);

  // Precision Laser-Drilled CNC Micro-Dot Stereo Speaker Grilles flanking keyboard
  const spkW = bodyW * 0.064;
  for (const sx of [-(kbW / 2 + spkW * 0.95), kbW / 2 + spkW * 0.95]) {
    const spk = new THREE.Mesh(new THREE.PlaneGeometry(spkW, kbD * 0.78), mats.speakerGrille);
    spk.rotation.x = -Math.PI / 2;
    spk.position.set(sx, bodyH + 0.0475, kbZ + 0.04);
    deckGroup.add(spk);
  }

  // Precision Glass Touchpad with diamond-cut chamfered border (extra-large Force-Touch on Ultrabook!)
  const tpW = bodyW * (isUltra ? 0.38 : 0.31);
  const tpD = bodyD * (isUltra ? 0.31 : isBusiness ? 0.245 : 0.28);
  const tpZ = bodyD * (isBusiness ? 0.335 : 0.3);
  addPart(deckGroup, createBeveledBoxGeometry(tpW + 0.022, 0.01, tpD + 0.022, 0.035, 0.003, 1), mats.nickelBrushed, 0, bodyH + 0.044, tpZ, false);
  addPart(deckGroup, createBeveledBoxGeometry(tpW, 0.012, tpD, 0.03, 0.002, 1), mats.slotAccent, 0, bodyH + 0.046, tpZ, false);

  // Realistic Profile-Accurate Recessed Side I/O Ports
  const portY = bodyH * 0.52 + 0.04;
  // Left side: 2× USB-C Thunderbolt (all profiles) + HDMI (Business/Gaming) + 3.5mm Audio Jack
  addPart(deckGroup, createBeveledBoxGeometry(0.045, 0.032, 0.11, 0.014, 0.003, 1), mats.mattePolymer, -bodyW / 2 - 0.002, portY, -0.68, false);
  addPart(deckGroup, createBeveledBoxGeometry(0.045, 0.032, 0.11, 0.014, 0.003, 1), mats.mattePolymer, -bodyW / 2 - 0.002, portY, -0.46, false);
  if (!isUltra) {
    addPart(deckGroup, createBeveledBoxGeometry(0.045, 0.044, 0.17, 0.006, 0.002, 1), mats.mattePolymer, -bodyW / 2 - 0.002, portY, -0.18, false);
  }
  const jack = new THREE.Mesh(new THREE.CylinderGeometry(0.022, 0.022, 0.04, 12), mats.mattePolymer);
  jack.rotation.z = Math.PI / 2;
  jack.position.set(-bodyW / 2 - 0.004, portY, 0.08);
  deckGroup.add(jack);

  // Right side: USB-A Blue + RJ45 Ethernet (Business) / SD Reader vs Minimalist USB-C (Ultrabook)
  if (isUltra) {
    addPart(deckGroup, createBeveledBoxGeometry(0.045, 0.032, 0.11, 0.014, 0.003, 1), mats.mattePolymer, bodyW / 2 + 0.002, portY, -0.48, false);
  } else {
    for (const rz of [-0.58, -0.24]) {
      addPart(deckGroup, createBeveledBoxGeometry(0.045, 0.052, 0.16, 0.006, 0.002, 1), mats.mattePolymer, bodyW / 2 + 0.002, portY, rz, false);
      addPart(deckGroup, new THREE.BoxGeometry(0.02, 0.014, 0.12), mats.usbBlue, bodyW / 2 + 0.018, portY + 0.008, rz, false);
    }
    if (isBusiness) {
      // Folding RJ45 Gigabit Ethernet jack
      addPart(deckGroup, createBeveledBoxGeometry(0.05, 0.072, 0.17, 0.006, 0.002, 1), mats.nickelBrushed, bodyW / 2 + 0.002, portY, 0.12, false);
    } else {
      // Full-size SD card reader
      addPart(deckGroup, createBeveledBoxGeometry(0.045, 0.024, 0.24, 0.004, 0.002, 1), mats.mattePolymer, bodyW / 2 + 0.002, portY, 0.14, false);
    }
  }

  tagNodeHierarchy(deckGroup, 'front_panel', 'CNC Aluminum Deck, Keyboard & I/O', 'هيكل الألومنيوم ولوحة المفاتيح والمنافذ');

  // 2. Thin-Bezel Anodized Display Assembly + Dual Metallic Clutch Hinges + Webcam
  const lidPivot = new THREE.Group();
  lidPivot.position.set(0, bodyH + 0.045, -bodyD / 2 + 0.05);

  const lidGroup = new THREE.Group();
  for (const hx of [-bodyW * 0.34, bodyW * 0.34]) {
    const hinge = new THREE.Mesh(new THREE.CylinderGeometry(0.042, 0.042, 0.44, 16), mats.gunmetalAnodized);
    hinge.rotation.z = Math.PI / 2;
    hinge.position.set(hx, 0.028, 0);
    lidGroup.add(hinge);
  }
  addPart(
    lidGroup,
    createBeveledBoxGeometry(bodyW, isUltra ? 0.044 : 0.058, bodyD, 0.1, 0.01, 2),
    shellMat,
    0,
    0.042,
    bodyD / 2
  );
  // Subtle CNC emblem bar on outer lid back
  addPart(lidGroup, createBeveledBoxGeometry(0.42, 0.008, 0.1, 0.015, 0.002, 1), mats.nickelBrushed, 0, 0.072, bodyD / 2, false);

  addPart(
    lidGroup,
    createBeveledBoxGeometry(bodyW - 0.06, 0.014, bodyD - 0.06, 0.08, 0.003, 1),
    mats.siliconDie,
    0,
    0.014,
    bodyD / 2,
    false
  );
  const screenScale = isUltra ? 0.94 : 0.91;
  const screenMesh = new THREE.Mesh(new THREE.PlaneGeometry(bodyW * screenScale, bodyD * 0.85), mats.screenDisplay);
  screenMesh.position.set(0, 0.005, bodyD / 2 - 0.02);
  screenMesh.rotation.x = Math.PI / 2;
  lidGroup.add(screenMesh);
  const cam = new THREE.Mesh(new THREE.CylinderGeometry(0.028, 0.028, 0.008, 16), mats.nickelBrushed);
  cam.position.set(0, 0.006, bodyD - 0.092);
  lidGroup.add(cam);
  const lens = new THREE.Mesh(new THREE.CylinderGeometry(0.016, 0.016, 0.01, 14), mats.usbBlue);
  lens.position.set(0, 0.005, bodyD - 0.092);
  lidGroup.add(lens);

  tagNodeHierarchy(lidGroup, 'laptop_display', 'Display Panel, Hinges & eDP', 'الشاشة والمفصلات وكابل eDP');
  lidPivot.add(lidGroup);

  // 3. Detailed Stepped Irregular Internal Laptop Motherboard + EMI Cans + ZIF Connectors + Daughterboard + Speakers!
  const internalMotherboardGroup = new THREE.Group();
  const pcbW = bodyW * 0.87;
  const pcbD = bodyD * 0.48;
  // Main central system PCB
  addPart(internalMotherboardGroup, createBeveledBoxGeometry(pcbW, 0.026, pcbD, 0.03, 0.003, 1), mats.pcbTeal, 0, 0.138, -bodyD * 0.16);
  // Lower-left stepped PCB extension wing (authentic irregular laptop board contour!)
  addPart(internalMotherboardGroup, createBeveledBoxGeometry(pcbW * 0.34, 0.026, bodyD * 0.22, 0.02, 0.003, 1), mats.pcbTeal, -pcbW * 0.33, 0.138, bodyD * 0.08);
  // Separate right-side USB-C / Audio I/O Daughterboard linked by FFC ribbon
  addPart(internalMotherboardGroup, createBeveledBoxGeometry(0.46, 0.024, 0.56, 0.02, 0.003, 1), mats.pcbGreen, bodyW * 0.38, 0.136, -0.22);

  // Gaming Laptop: Dedicated Mobile dGPU Silicon Die + 4× GDDR6 VRAM Packages mounted next to CPU!
  if (isGaming) {
    addPart(internalMotherboardGroup, createBeveledBoxGeometry(0.32, 0.02, 0.26, 0.008, 0.002, 1), mats.siliconDie, 0.46, 0.12, -0.44);
    for (const [vx, vz] of [[0.24, -0.44], [0.68, -0.44], [0.36, -0.24], [0.56, -0.24]]) {
      addPart(internalMotherboardGroup, createBeveledBoxGeometry(0.11, 0.016, 0.09, 0.004, 0.002, 1), mats.mattePolymer, vx, 0.122, vz, false);
    }
  }

  // Stamped Silver EMI Shield Cans + Micro VRM Power Chokes across laptop PCB
  addPart(internalMotherboardGroup, createBeveledBoxGeometry(0.32, 0.024, 0.24, 0.012, 0.003, 1), mats.nickelBrushed, 0.14, 0.122, -bodyD * 0.26);
  addPart(internalMotherboardGroup, createBeveledBoxGeometry(0.24, 0.022, 0.18, 0.01, 0.003, 1), mats.nickelBrushed, -0.82, 0.122, -bodyD * 0.22);

  const chGeo = new THREE.BoxGeometry(0.068, 0.024, 0.068);
  const chInst = new THREE.InstancedMesh(chGeo, mats.gunmetalAnodized, 14);
  const d = new THREE.Object3D();
  for (let i = 0; i < 7; i++) {
    d.position.set(-0.52 + i * 0.11, 0.12, -bodyD * 0.3);
    d.updateMatrix();
    chInst.setMatrixAt(i, d.matrix);
    d.position.set(-0.98 + i * 0.115, 0.12, -bodyD * 0.03);
    d.updateMatrix();
    chInst.setMatrixAt(7 + i, d.matrix);
  }
  chInst.instanceMatrix.needsUpdate = true;
  chInst.computeBoundingSphere();
  internalMotherboardGroup.add(chInst);

  // Flat Black FFC Ribbon Cables with ZIF locking flip-tabs & blue pull tabs
  for (const rx of [-0.72, -0.42, 0.18]) {
    addPart(internalMotherboardGroup, new THREE.BoxGeometry(0.14, 0.008, 0.58), mats.ribbonFfc, rx, 0.116, 0.14, false);
    addPart(internalMotherboardGroup, new THREE.BoxGeometry(0.16, 0.016, 0.045), mats.mattePolymer, rx, 0.114, -0.15, false);
    addPart(internalMotherboardGroup, new THREE.BoxGeometry(0.14, 0.012, 0.038), mats.usbBlue, rx, 0.113, -0.11, false);
  }

  // Braided eDP Display Cable routing cleanly into the right display hinge!
  const edpCurve = new THREE.CatmullRomCurve3([
    new THREE.Vector3(0.68, 0.115, -0.35),
    new THREE.Vector3(1.05, 0.115, -0.68),
    new THREE.Vector3(1.24, 0.125, -bodyD * 0.44),
  ]);
  internalMotherboardGroup.add(new THREE.Mesh(new THREE.TubeGeometry(edpCurve, 16, 0.018, 8, false), mats.cableBraid));

  // Thin White & Black Wi-Fi Coax Antenna Leads routed from Wi-Fi card toward left hinge!
  const antCurve1 = new THREE.CatmullRomCurve3([
    new THREE.Vector3(-1.25, 0.11, -0.28),
    new THREE.Vector3(-1.52, 0.11, -0.45),
    new THREE.Vector3(-1.68, 0.12, -0.82),
    new THREE.Vector3(-1.45, 0.14, -1.14),
  ]);
  internalMotherboardGroup.add(new THREE.Mesh(new THREE.TubeGeometry(antCurve1, 18, 0.009, 6, false), mats.coaxWhite));
  const antCurve2 = new THREE.CatmullRomCurve3([
    new THREE.Vector3(-1.25, 0.11, -0.36),
    new THREE.Vector3(-1.56, 0.11, -0.52),
    new THREE.Vector3(-1.72, 0.12, -0.86),
    new THREE.Vector3(-1.49, 0.14, -1.14),
  ]);
  internalMotherboardGroup.add(new THREE.Mesh(new THREE.TubeGeometry(antCurve2, 18, 0.009, 6, false), mats.cableBraid));

  // Dual Molded Acoustic Speaker Chambers with Red/Black Wire Leads flanking the Battery Bay!
  for (const sx of [-bodyW * 0.41, bodyW * 0.41]) {
    addPart(internalMotherboardGroup, createBeveledBoxGeometry(0.28, 0.086, 0.74, 0.025, 0.005, 1), mats.mattePolymer, sx, 0.1, bodyD * 0.26);
    // Visible acoustic driver diaphragm ring on underside
    const drv = new THREE.Mesh(new THREE.CylinderGeometry(0.085, 0.085, 0.01, 16), mats.gunmetalAnodized);
    drv.position.set(sx, 0.056, bodyD * 0.28);
    internalMotherboardGroup.add(drv);
  }
  // Red speaker crossover cable routing across front lip
  const spkWire = new THREE.CatmullRomCurve3([
    new THREE.Vector3(-bodyW * 0.36, 0.105, bodyD * 0.44),
    new THREE.Vector3(0, 0.105, bodyD * 0.46),
    new THREE.Vector3(bodyW * 0.36, 0.105, bodyD * 0.44),
  ]);
  internalMotherboardGroup.add(new THREE.Mesh(new THREE.TubeGeometry(spkWire, 16, 0.008, 6, false), mats.usbRed));

  tagNodeHierarchy(internalMotherboardGroup, 'motherboard', 'Laptop System Board & Ribbons', 'اللوحة الأم للمحمول والكابلات');

  // 4. Stamped Removable Bottom Service Cover with dual intake vent louvers + rubber feet strips + 10 Torx screws
  const bottomCoverGroup = new THREE.Group();
  addPart(bottomCoverGroup, createBeveledBoxGeometry(bodyW * 0.985, 0.036, bodyD * 0.985, 0.1, 0.008, 2), shellMat, 0, 0.022, 0);
  addPart(bottomCoverGroup, createBeveledBoxGeometry(bodyW * 0.68, 0.04, 0.46, 0.04, 0.004, 1), mats.chassisMesh, 0, 0.02, -bodyD * 0.23, false);
  addPart(bottomCoverGroup, createBeveledBoxGeometry(bodyW * 0.72, 0.022, 0.075, 0.02, 0.004, 1), mats.rubberGrommet, 0, 0.004, -bodyD * 0.42, false);
  addPart(bottomCoverGroup, createBeveledBoxGeometry(bodyW * 0.62, 0.022, 0.075, 0.02, 0.004, 1), mats.rubberGrommet, 0, 0.004, bodyD * 0.42, false);
  // 10 Perimeter & center Torx T5 fasteners
  const torxGeo = new THREE.CylinderGeometry(0.018, 0.018, 0.04, 10);
  for (const sx of [-bodyW * 0.44, -bodyW * 0.16, bodyW * 0.16, bodyW * 0.44]) {
    for (const sz of [-bodyD * 0.44, bodyD * 0.44]) {
      const sc = new THREE.Mesh(torxGeo, mats.nickelBrushed);
      sc.position.set(sx, 0.02, sz);
      bottomCoverGroup.add(sc);
    }
  }
  for (const sx of [-bodyW * 0.44, bodyW * 0.44]) {
    const sc = new THREE.Mesh(torxGeo, mats.nickelBrushed);
    sc.position.set(sx, 0.02, 0);
    bottomCoverGroup.add(sc);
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
