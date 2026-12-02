import * as THREE from 'three';
import { GraphicsQuality } from '../types/hardware';
import { CadMaterialPalette } from './builders/cadHardwareModels';
import { ProceduralTextures } from './textures';

export interface HardwareMaterialLibrary extends CadMaterialPalette {
  chassisXray: THREE.MeshStandardMaterial;
  fw13KeyboardLegend: THREE.MeshStandardMaterial;
  textures: ProceduralTextures;
  dataFlowCpuRam: THREE.MeshStandardMaterial;
  dataFlowCpuGpu: THREE.MeshStandardMaterial;
  dataFlowChipset: THREE.MeshStandardMaterial;
  powerFlowMain: THREE.MeshStandardMaterial;
  powerFlowHighCurrent: THREE.MeshStandardMaterial;
  coolingFlowIntake: THREE.MeshStandardMaterial;
  coolingFlowExhaust: THREE.MeshStandardMaterial;
  slotMap: Record<string, THREE.Material>;
  dispose: () => void;
}

/**
 * Creates a physically-based (PBR) hardware material library with 5-channel maps
 * (BaseColor, Normal, Roughness, Metalness, AO) in High/Balanced mode, and a fast
 * lightweight material fallback when graphicsQuality === 'low'.
 */
export function createMaterialLibrary(
  textures: ProceduralTextures,
  isSoftwareGl: boolean,
  quality: GraphicsQuality = 'high'
): HardwareMaterialLibrary {
  const isLow = quality === 'low';
  const usePhysical = (quality === 'ultra' || quality === 'high') && !isSoftwareGl;
  const mats: THREE.Material[] = [];
  const track = <T extends THREE.Material>(m: T, slotName?: string): T => {
    if (slotName) m.name = slotName;
    mats.push(m);
    return m;
  };

  // Powder-coated steel desktop chassis
  const chassisPowder = track(
    new THREE.MeshStandardMaterial({
      color: 0x2a3340,
      roughness: 0.56,
      metalness: 0.48,
      normalMap: isLow ? null : textures.powderCoatNormal,
      normalScale: new THREE.Vector2(0.28, 0.28),
      roughnessMap: isLow ? null : textures.powderCoatRoughness,
      envMapIntensity: 1.28,
    }),
    'mat_chassis_powder'
  );

  // X-Ray educational cutaway mode
  const chassisXray = track(
    new THREE.MeshStandardMaterial({
      color: 0x38bdf8,
      roughness: 0.3,
      metalness: 0.1,
      transparent: true,
      opacity: 0.14,
      depthWrite: false,
      side: THREE.DoubleSide,
    }),
    'mat_chassis_xray'
  );

  // Perforated hexagonal airflow vent mesh
  const chassisMesh = track(
    new THREE.MeshStandardMaterial({
      color: 0xffffff,
      map: textures.meshVentColor,
      normalMap: isLow ? null : textures.meshVentNormal,
      normalScale: new THREE.Vector2(0.62, 0.62),
      aoMap: isLow ? null : textures.meshVentAo,
      aoMapIntensity: 0.78,
      roughness: 0.66,
      metalness: 0.38,
    }),
    'mat_chassis_mesh'
  );

  // Smooth Isotropic Bead-Blasted CNC Anodized Aluminum (Laptop Unibody Decks & Lids — zero stripe banding!)
  const aluminumBeadBlasted = track(
    usePhysical
      ? new THREE.MeshPhysicalMaterial({
          color: 0xc8d0da,
          roughness: 0.31,
          metalness: 0.86,
          clearcoat: 0.12,
          clearcoatRoughness: 0.42,
          normalMap: textures.beadBlastedNormal,
          normalScale: new THREE.Vector2(0.14, 0.14),
          roughnessMap: textures.beadBlastedRoughness,
          envMapIntensity: 1.25,
        })
      : new THREE.MeshStandardMaterial({
          color: 0xc8d0da,
          roughness: 0.32,
          metalness: 0.86,
          normalMap: isLow ? null : textures.beadBlastedNormal,
          normalScale: new THREE.Vector2(0.14, 0.14),
          roughnessMap: isLow ? null : textures.beadBlastedRoughness,
          envMapIntensity: 1.22,
        }),
    'mat_aluminum_bead_blasted'
  );

  // Dark Anodized Bead-Blasted CNC Gunmetal (Gaming Laptop Chassis)
  const gunmetalBeadBlasted = track(
    new THREE.MeshStandardMaterial({
      color: 0x343e4c,
      roughness: 0.36,
      metalness: 0.78,
      normalMap: isLow ? null : textures.beadBlastedNormal,
      normalScale: new THREE.Vector2(0.16, 0.16),
      roughnessMap: isLow ? null : textures.beadBlastedRoughness,
      envMapIntensity: 1.22,
    }),
    'mat_gunmetal_bead_blasted'
  );

  // Brushed CNC machined anodized aluminum (heatsinks, trim bars, drive enclosures)
  const aluminumCnc = track(
    usePhysical
      ? new THREE.MeshPhysicalMaterial({
          color: 0xc2cbd6,
          roughness: 0.27,
          metalness: 0.89,
          clearcoat: 0.12,
          clearcoatRoughness: 0.34,
          normalMap: textures.brushedMetalNormal,
          normalScale: new THREE.Vector2(0.12, 0.12),
          roughnessMap: textures.brushedMetalRoughness,
          envMapIntensity: 1.28,
        })
      : new THREE.MeshStandardMaterial({
          color: 0xc2cbd6,
          roughness: 0.28,
          metalness: 0.89,
          normalMap: isLow ? null : textures.brushedMetalNormal,
          normalScale: new THREE.Vector2(0.12, 0.12),
          roughnessMap: isLow ? null : textures.brushedMetalRoughness,
          envMapIntensity: 1.24,
        }),
    'mat_aluminum_cnc'
  );

  // Dark gunmetal anodized aluminum (GPU shroud, VRM blocks, cooler top caps)
  const gunmetalAnodized = track(
    new THREE.MeshStandardMaterial({
      color: 0x323b48,
      roughness: 0.35,
      metalness: 0.78,
      normalMap: isLow ? null : textures.brushedMetalNormal,
      normalScale: new THREE.Vector2(0.12, 0.12),
      roughnessMap: isLow ? null : textures.brushedMetalRoughness,
      envMapIntensity: 1.2,
    }),
    'mat_gunmetal_anodized'
  );

  // Tempered Glass Side Panel
  const temperedGlass = track(
    new THREE.MeshPhysicalMaterial({
      color: 0x99bddb,
      roughness: 0.06,
      metalness: 0.05,
      transmission: usePhysical ? 0.82 : 0,
      transparent: true,
      opacity: usePhysical ? 0.94 : 0.22,
      ior: 1.52,
      thickness: 0.06,
      clearcoat: 0.9,
      clearcoatRoughness: 0.06,
      depthWrite: false,
      envMapIntensity: 1.35,
    }),
    'mat_tempered_glass'
  );

  // Matte Obsidian Motherboard PCB (5-channel PBR)
  const pcbMain = track(
    new THREE.MeshStandardMaterial({
      color: 0xffffff,
      map: textures.pcbColor,
      normalMap: isLow ? null : textures.pcbNormal,
      normalScale: new THREE.Vector2(0.45, 0.45),
      roughnessMap: isLow ? null : textures.pcbRoughness,
      aoMap: isLow ? null : textures.pcbAo,
      aoMapIntensity: 0.52,
      roughness: 0.56,
      metalness: 0.16,
      envMapIntensity: 0.98,
    }),
    'mat_pcb_main'
  );

  // Classic Emerald Fiberglass Substrate (Desktop CPU / HDD PCB / Wi-Fi)
  const pcbGreen = track(
    new THREE.MeshStandardMaterial({
      color: 0x1b6344,
      normalMap: isLow ? null : textures.pcbNormal,
      normalScale: new THREE.Vector2(0.32, 0.32),
      roughness: 0.5,
      metalness: 0.18,
      envMapIntensity: 1.05,
    }),
    'mat_pcb_green'
  );

  // Deep Teal Laptop System Board PCB
  const pcbTeal = track(
    new THREE.MeshStandardMaterial({
      color: 0x1a4e64,
      map: isLow ? null : textures.pcbColor,
      normalMap: isLow ? null : textures.pcbNormal,
      normalScale: new THREE.Vector2(0.36, 0.36),
      roughness: 0.46,
      metalness: 0.2,
    }),
    'mat_pcb_teal'
  );

  // Mirror-Polished Silicon Die / Black Epoxy IC Package
  const siliconDie = track(
    usePhysical
      ? new THREE.MeshPhysicalMaterial({
          color: 0x1b222e,
          roughness: 0.16,
          metalness: 0.42,
          clearcoat: 0.88,
          clearcoatRoughness: 0.1,
          envMapIntensity: 1.35,
        })
      : new THREE.MeshStandardMaterial({
          color: 0x1e2532,
          roughness: 0.22,
          metalness: 0.38,
          envMapIntensity: 1.2,
        }),
    'mat_silicon_die'
  );

  // Laser-Etched Nickel-Plated Copper CPU Integrated Heat Spreader (IHS)
  const cpuIhs = track(
    new THREE.MeshStandardMaterial({
      color: 0xffffff,
      map: textures.cpuIhsMap,
      normalMap: isLow ? null : textures.brushedMetalNormal,
      normalScale: new THREE.Vector2(0.1, 0.1),
      roughnessMap: isLow ? null : textures.brushedMetalRoughness,
      roughness: 0.24,
      metalness: 0.88,
      envMapIntensity: 1.35,
    }),
    'mat_cpu_ihs'
  );

  // Underside Gold LGA Contact Pad Matrix
  const cpuPads = track(
    new THREE.MeshStandardMaterial({
      color: 0xffffff,
      map: textures.cpuPadsMap,
      roughness: 0.26,
      metalness: 0.88,
      envMapIntensity: 1.3,
    }),
    'mat_cpu_pads'
  );

  // Brushed Nickel-Plated Steel (ILM, PCIe Armor, I/O Brackets, Screws)
  const nickelBrushed = track(
    new THREE.MeshStandardMaterial({
      color: 0xd6dde6,
      roughness: 0.21,
      metalness: 0.94,
      normalMap: isLow ? null : textures.brushedMetalNormal,
      normalScale: new THREE.Vector2(0.12, 0.12),
      roughnessMap: isLow ? null : textures.brushedMetalRoughness,
      envMapIntensity: 1.38,
    }),
    'mat_nickel_brushed'
  );

  // Stamped Aluminum Heatsink Fin Array
  const heatsinkFin = track(
    new THREE.MeshStandardMaterial({
      color: 0xc6cfd9,
      roughness: 0.25,
      metalness: 0.9,
      envMapIntensity: 1.28,
    }),
    'mat_heatsink_fin'
  );

  // Sintered Flattened / Tubular Copper Heatpipes & Coldplates
  const copperSintered = track(
    new THREE.MeshStandardMaterial({
      color: 0xd67c4a,
      roughness: 0.22,
      metalness: 0.94,
      normalMap: isLow ? null : textures.brushedMetalNormal,
      normalScale: new THREE.Vector2(0.1, 0.1),
      envMapIntensity: 1.38,
    }),
    'mat_copper_sintered'
  );

  // Gold Edge Connector Fingers (with fine pin grooves)
  const goldFingers = track(
    new THREE.MeshStandardMaterial({
      color: 0xffffff,
      map: textures.goldFingersColor,
      normalMap: isLow ? null : textures.goldFingersNormal,
      normalScale: new THREE.Vector2(0.45, 0.45),
      roughness: 0.22,
      metalness: 0.92,
      envMapIntensity: 1.32,
    }),
    'mat_gold_fingers'
  );

  // Solid 24K Gold Contact Pins / SMA Coax Jacks / Audio Caps
  const goldSolid = track(
    new THREE.MeshStandardMaterial({
      color: 0xe3b642,
      roughness: 0.2,
      metalness: 0.96,
      envMapIntensity: 1.38,
    }),
    'mat_gold_solid'
  );

  // Audiophile Metallic Gold Electrolytic Capacitors (Motherboard Audio Section)
  const capGoldAudio = track(
    new THREE.MeshStandardMaterial({
      color: 0xd4a024,
      roughness: 0.24,
      metalness: 0.88,
      envMapIntensity: 1.35,
    }),
    'mat_cap_gold_audio'
  );

  // Injection-Molded Matte ABS / PBT Polymer (Keycaps, Fan Frames, Connectors)
  const mattePolymer = track(
    new THREE.MeshStandardMaterial({
      color: 0x1e242d,
      roughness: 0.72,
      metalness: 0.06,
      normalMap: isLow ? null : textures.powderCoatNormal,
      normalScale: new THREE.Vector2(0.14, 0.14),
    }),
    'mat_matte_polymer'
  );

  // Soft Silicone Rubber Grommets & Chassis Feet
  const rubberGrommet = track(
    new THREE.MeshStandardMaterial({
      color: 0x13171e,
      roughness: 0.9,
      metalness: 0.02,
    }),
    'mat_rubber_grommet'
  );

  // Precision Glass Touchpad / Slot Accent Trim
  const slotAccent = track(
    new THREE.MeshStandardMaterial({
      color: 0x5c6777,
      roughness: 0.32,
      metalness: 0.46,
      envMapIntensity: 1.15,
    }),
    'mat_slot_accent'
  );

  // High-Static-Pressure Swept Fan Blades (Semi-Gloss PBT)
  const fanBlade = track(
    new THREE.MeshStandardMaterial({
      color: 0x2d3644,
      roughness: 0.4,
      metalness: 0.18,
      side: THREE.DoubleSide,
    }),
    'mat_fan_blade'
  );

  // Spun-metal GPU Fan Center Cap Emblem
  const gpuFanHub = track(
    new THREE.MeshStandardMaterial({
      color: 0xffffff,
      map: textures.gpuFanHubMap,
      roughness: 0.26,
      metalness: 0.84,
      envMapIntensity: 1.3,
    }),
    'mat_gpu_fan_hub'
  );

  // Combed Braided Sleeved Power Cables
  const cableBraid = track(
    new THREE.MeshStandardMaterial({
      color: 0x181d25,
      roughness: 0.82,
      metalness: 0.04,
      normalMap: isLow ? null : textures.powderCoatNormal,
      normalScale: new THREE.Vector2(0.32, 0.32),
    }),
    'mat_cable_braid'
  );

  const cablePowerAccent = track(
    new THREE.MeshStandardMaterial({
      color: 0x0ea5e9,
      emissive: 0x0284c7,
      emissiveIntensity: 0.55,
      roughness: 0.45,
      metalness: 0.1,
    }),
    'mat_cable_power_accent'
  );

  const cableDataAccent = track(
    new THREE.MeshStandardMaterial({
      color: 0xf59e0b,
      emissive: 0xd97706,
      emissiveIntensity: 0.42,
      roughness: 0.45,
      metalness: 0.1,
    }),
    'mat_cable_data_accent'
  );

  // Matte-Black Li-Po Foil Pouch
  const batteryPouch = track(
    new THREE.MeshStandardMaterial({
      color: 0x161b24,
      roughness: 0.56,
      metalness: 0.16,
      normalMap: isLow ? null : textures.powderCoatNormal,
      normalScale: new THREE.Vector2(0.12, 0.12),
    }),
    'mat_battery_pouch'
  );

  // Printed Technical Decal Plates
  const batteryLabel = track(
    new THREE.MeshStandardMaterial({
      color: 0xffffff,
      map: textures.batteryLabelMap,
      roughness: 0.5,
      metalness: 0.08,
    }),
    'mat_battery_label'
  );

  const nvmeLabel = track(
    new THREE.MeshStandardMaterial({
      color: 0xffffff,
      map: textures.nvmeLabelMap,
      roughness: 0.4,
      metalness: 0.22,
    }),
    'mat_nvme_label'
  );

  const psuLabel = track(
    new THREE.MeshStandardMaterial({
      color: 0xffffff,
      map: textures.psuLabelMap,
      roughness: 0.44,
      metalness: 0.25,
    }),
    'mat_psu_label'
  );

  const psuModularPanel = track(
    new THREE.MeshStandardMaterial({
      color: 0xffffff,
      map: textures.psuModularMap,
      roughness: 0.52,
      metalness: 0.22,
    }),
    'mat_psu_modular_panel'
  );

  const gpuBackplate = track(
    new THREE.MeshStandardMaterial({
      color: 0xffffff,
      map: textures.gpuBackplateMap,
      normalMap: isLow ? null : textures.brushedMetalNormal,
      normalScale: new THREE.Vector2(0.12, 0.12),
      roughness: 0.34,
      metalness: 0.76,
      envMapIntensity: 1.24,
    }),
    'mat_gpu_backplate'
  );

  // Anodized Titanium-Slate RAM Heatspreader (brighter so macro views look metallic, never black!)
  const ramSpread = track(
    new THREE.MeshStandardMaterial({
      color: 0x4b5769,
      roughness: 0.28,
      metalness: 0.84,
      normalMap: isLow ? null : textures.brushedMetalNormal,
      normalScale: new THREE.Vector2(0.12, 0.12),
      envMapIntensity: 1.32,
    }),
    'mat_ram_spread'
  );

  const ramLabel = track(
    new THREE.MeshStandardMaterial({
      color: 0xffffff,
      map: textures.ramLabelMap,
      normalMap: isLow ? null : textures.brushedMetalNormal,
      normalScale: new THREE.Vector2(0.08, 0.08),
      roughness: 0.3,
      metalness: 0.78,
      envMapIntensity: 1.28,
    }),
    'mat_ram_label'
  );

  // Laser-drilled CNC Laptop Speaker Grille
  const speakerGrille = track(
    new THREE.MeshStandardMaterial({
      color: 0xffffff,
      map: textures.speakerGrilleMap,
      roughness: 0.42,
      metalness: 0.65,
      envMapIntensity: 1.1,
    }),
    'mat_speaker_grille'
  );

  // Iconic Matte Red Business Laptop TrackPoint Nub
  const trackpointRed = track(
    new THREE.MeshStandardMaterial({
      color: 0xdc2626,
      roughness: 0.82,
      metalness: 0.04,
    }),
    'mat_trackpoint_red'
  );

  // Crisp Backlit ANSI Keyboard Legend Plane (generic laptops)
  const keyboardLegend = track(
    new THREE.MeshStandardMaterial({
      color: 0xffffff,
      map: textures.keyboardLegendMap,
      emissive: 0x7dd3fc,
      emissiveMap: textures.keyboardLegendMap,
      emissiveIntensity: 0.45,
      transparent: true,
      opacity: 0.96,
      roughness: 0.55,
      metalness: 0.05,
      depthWrite: false,
      polygonOffset: true,
      polygonOffsetFactor: -2,
    }),
    'mat_keyboard_legend'
  );

  // Exact 78-Key CAD-Aligned Framework Laptop 13 ANSI QWERTY Legend Plane (crisp matte-white legends)
  const fw13KeyboardLegend = track(
    new THREE.MeshStandardMaterial({
      color: 0xffffff,
      map: textures.fw13KeyboardLegendMap,
      emissive: 0xe2e8f0,
      emissiveMap: textures.fw13KeyboardLegendMap,
      emissiveIntensity: 0.22,
      transparent: true,
      opacity: 0.96,
      roughness: 0.52,
      metalness: 0.04,
      depthWrite: false,
      polygonOffset: true,
      polygonOffsetFactor: -3,
    }),
    'mat_fw13_keyboard_legend'
  );

  // Active Anti-Glare Enterprise UEFI Display Panel
  const screenDisplay = track(
    new THREE.MeshStandardMaterial({
      color: 0xffffff,
      map: textures.displayScreen,
      emissive: 0xffffff,
      emissiveMap: textures.displayScreen,
      emissiveIntensity: 0.62,
      roughness: 0.14,
      metalness: 0.06,
      envMapIntensity: 0.85,
    }),
    'mat_screen_display'
  );

  // Color-coded Standards Ports (USB 3.0 Blue, USB 3.2 Gen2 Red, Audio Green/Pink)
  const usbBlue = track(new THREE.MeshStandardMaterial({ color: 0x0284c7, roughness: 0.45, metalness: 0.1 }), 'mat_usb_blue');
  const usbRed = track(new THREE.MeshStandardMaterial({ color: 0xdc2626, roughness: 0.45, metalness: 0.1 }), 'mat_usb_red');
  const audioGreen = track(new THREE.MeshStandardMaterial({ color: 0x16a34a, roughness: 0.45, metalness: 0.1 }), 'mat_audio_green');
  const audioPink = track(new THREE.MeshStandardMaterial({ color: 0xec4899, roughness: 0.45, metalness: 0.1 }), 'mat_audio_pink');

  const ledGreen = track(
    new THREE.MeshStandardMaterial({ color: 0x10b981, emissive: 0x10b981, emissiveIntensity: 0.95, roughness: 0.25 }),
    'mat_led_green'
  );
  const ledAmber = track(
    new THREE.MeshStandardMaterial({ color: 0xf59e0b, emissive: 0xf59e0b, emissiveIntensity: 0.85, roughness: 0.25 }),
    'mat_led_amber'
  );
  const debugLedRed = track(
    new THREE.MeshStandardMaterial({ color: 0xef4444, emissive: 0xef4444, emissiveIntensity: 1.05, roughness: 0.22 }),
    'mat_debug_led_red'
  );

  // Laptop internal FFC Flat Ribbon & White Wi-Fi Coax Lead
  const ribbonFfc = track(
    new THREE.MeshStandardMaterial({ color: 0x1a1f28, roughness: 0.36, metalness: 0.16 }),
    'mat_ribbon_ffc'
  );
  const coaxWhite = track(
    new THREE.MeshStandardMaterial({ color: 0xe2e8f0, roughness: 0.62, metalness: 0.04 }),
    'mat_coax_white'
  );

  // Conceptual Educational Data-Flow, Power-Flow & Cooling-Airflow Overlay Materials
  const dataFlowCpuRam = track(
    new THREE.MeshStandardMaterial({ color: 0x0ea5e9, emissive: 0x0284c7, emissiveIntensity: 0.72, roughness: 0.28 })
  );
  const dataFlowCpuGpu = track(
    new THREE.MeshStandardMaterial({ color: 0x10b981, emissive: 0x059669, emissiveIntensity: 0.72, roughness: 0.28 })
  );
  const dataFlowChipset = track(
    new THREE.MeshStandardMaterial({ color: 0xf59e0b, emissive: 0xd97706, emissiveIntensity: 0.68, roughness: 0.28 })
  );
  const powerFlowMain = track(
    new THREE.MeshStandardMaterial({ color: 0xfbbf24, emissive: 0xd97706, emissiveIntensity: 0.78, roughness: 0.28 })
  );
  const powerFlowHighCurrent = track(
    new THREE.MeshStandardMaterial({ color: 0xf97316, emissive: 0xea580c, emissiveIntensity: 0.84, roughness: 0.28 })
  );
  const coolingFlowIntake = track(
    new THREE.MeshStandardMaterial({
      color: 0x38bdf8,
      emissive: 0x0284c7,
      emissiveIntensity: 0.76,
      roughness: 0.25,
      transparent: true,
      opacity: 0.88,
    })
  );
  const coolingFlowExhaust = track(
    new THREE.MeshStandardMaterial({
      color: 0xfb7185,
      emissive: 0xe11d48,
      emissiveIntensity: 0.78,
      roughness: 0.25,
      transparent: true,
      opacity: 0.88,
    })
  );

  const slotMap: Record<string, THREE.Material> = {};
  for (const m of mats) {
    if (m.name) slotMap[m.name] = m;
  }

  return {
    chassisPowder,
    chassisXray,
    chassisMesh,
    aluminumBeadBlasted,
    gunmetalBeadBlasted,
    aluminumCnc,
    gunmetalAnodized,
    temperedGlass,
    pcbMain,
    pcbGreen,
    pcbTeal,
    siliconDie,
    cpuIhs,
    cpuPads,
    nickelBrushed,
    heatsinkFin,
    copperSintered,
    goldFingers,
    goldSolid,
    capGoldAudio,
    mattePolymer,
    rubberGrommet,
    slotAccent,
    fanBlade,
    gpuFanHub,
    cableBraid,
    cablePowerAccent,
    cableDataAccent,
    batteryPouch,
    batteryLabel,
    nvmeLabel,
    psuLabel,
    psuModularPanel,
    gpuBackplate,
    ramSpread,
    ramLabel,
    speakerGrille,
    trackpointRed,
    keyboardLegend,
    fw13KeyboardLegend,
    textures,
    screenDisplay,
    usbBlue,
    usbRed,
    audioGreen,
    audioPink,
    ledGreen,
    ledAmber,
    debugLedRed,
    ribbonFfc,
    coaxWhite,
    dataFlowCpuRam,
    dataFlowCpuGpu,
    dataFlowChipset,
    powerFlowMain,
    powerFlowHighCurrent,
    coolingFlowIntake,
    coolingFlowExhaust,
    slotMap,
    dispose: () => {
      mats.forEach((m) => m.dispose());
    },
  };
}

/**
 * Hydrates a loaded GLB scene graph with full 5-channel PBR runtime materials
 * matched by material slot name (mat_*), OR gently tunes embedded external PBR
 * materials (anisotropy, envMapIntensity, realistic glass, backlit displays,
 * decal shadow cleanup) without overwriting authored external textures.
 */
export function hydrateGltfMaterials(
  root: THREE.Object3D,
  mats: HardwareMaterialLibrary,
  preserveEmbeddedMaterials = false,
  options?: { maxAnisotropy?: number; isSoftwareGl?: boolean }
): void {
  const maxAniso = options?.maxAnisotropy ?? 4;

  const enhanceEmbeddedMaterial = (orig: THREE.Material, mesh: THREE.Mesh): void => {
    const std = orig as THREE.MeshStandardMaterial;
    const name = (orig.name || '').toLowerCase();

    // Boost oblique texture sharpness on embedded PCB silkscreen, labels & keyboard legends
    const texList = [std.map, std.normalMap, std.roughnessMap, std.metalnessMap, std.emissiveMap, std.aoMap];
    for (const tex of texList) {
      if (tex) {
        tex.anisotropy = Math.min(maxAniso, 8);
        tex.needsUpdate = true;
      }
    }

    if (name.includes('stand_clear')) {
      mesh.visible = false;
      return;
    }

    if (name.includes('glass') && !name.includes('screen_glass')) {
      std.transparent = true;
      std.opacity = Math.min(std.opacity || 0.32, 0.3);
      std.roughness = 0.08;
      std.metalness = 0.08;
      std.depthWrite = false;
      std.envMapIntensity = 1.25;
      mesh.renderOrder = 10;
      mesh.castShadow = false;
      mesh.receiveShadow = false;
      std.needsUpdate = true;
      return;
    }

    if (name.includes('screen_glass')) {
      std.transparent = true;
      std.opacity = Math.min(std.opacity || 0.16, 0.16);
      std.roughness = 0.06;
      std.depthWrite = false;
      mesh.renderOrder = 8;
      mesh.castShadow = false;
      std.needsUpdate = true;
      return;
    }

    if (name.includes('screen_sheet')) {
      if (std.map) {
        std.emissive = new THREE.Color(0xffffff);
        std.emissiveMap = std.map;
        std.emissiveIntensity = 0.42;
      }
      std.roughness = 0.22;
      std.envMapIntensity = 0.85;
      std.needsUpdate = true;
      return;
    }

    // --- Framework Laptop 13 Focused Photorealistic PBR Hydration ---
    if (
      name === 'fw13_cnc_aluminum_a' ||
      name === 'fw13_cnc_aluminum_c' ||
      name === 'fw13_cnc_aluminum_d' ||
      name === 'fw13_expansion_card_alu'
    ) {
      std.normalMap = mats.textures.beadBlastedNormal;
      std.normalScale = new THREE.Vector2(0.16, 0.16);
      std.roughnessMap = mats.textures.beadBlastedRoughness;
      std.roughness = 0.42;
      std.metalness = 0.82;
      std.envMapIntensity = 0.76;
      std.needsUpdate = true;
      return;
    }

    if (name === 'fw13_keycap_abs_dark') {
      std.normalMap = mats.textures.powderCoatNormal;
      std.normalScale = new THREE.Vector2(0.08, 0.08);
      std.roughness = 0.62;
      std.metalness = 0.04;
      std.envMapIntensity = 0.72;
      std.needsUpdate = true;
      return;
    }

    if (name === 'fw13_lcd_panel_matte') {
      std.color.setHex(0x070a0f);
      std.roughness = 0.24;
      std.metalness = 0.06;
      std.envMapIntensity = 0.56;
      std.needsUpdate = true;
      return;
    }

    if (name === 'fw13_glass_touchpad') {
      std.roughness = 0.34;
      std.metalness = 0.14;
      std.envMapIntensity = 0.72;
      std.needsUpdate = true;
      return;
    }

    if (name === 'fw13_pcb_mainboard') {
      std.color.setHex(0xffffff);
      std.map = mats.textures.fw13MainboardColor;
      std.normalMap = mats.textures.fw13MainboardNormal;
      std.normalScale = new THREE.Vector2(0.45, 0.45);
      std.roughnessMap = mats.textures.fw13MainboardRoughness;
      std.roughness = 0.56;
      std.metalness = 0.16;
      std.envMapIntensity = 0.84;
      std.needsUpdate = true;
      return;
    }

    if (name === 'fw13_battery_label_plate') {
      std.color.setHex(0xffffff);
      std.map = mats.textures.fw13BatteryLabelMap;
      std.roughness = 0.48;
      std.metalness = 0.06;
      std.envMapIntensity = 0.76;
      std.side = THREE.DoubleSide;
      std.polygonOffset = true;
      std.polygonOffsetFactor = -2;
      std.polygonOffsetUnits = -2;
      mesh.castShadow = false;
      std.needsUpdate = true;
      return;
    }

    if (name === 'meshify_steel_powder') {
      std.normalMap = mats.textures.powderCoatNormal;
      std.normalScale = new THREE.Vector2(0.14, 0.14);
      std.roughness = 0.42;
      std.metalness = 0.72;
      std.envMapIntensity = 0.82;
      std.needsUpdate = true;
      return;
    }

    if (name === 'meshify_top_filter' || name === 'meshify_front_foam') {
      std.transparent = true;
      std.depthWrite = false;
      std.side = THREE.DoubleSide;
      std.roughness = 0.96;
      std.metalness = 0.0;
      std.envMapIntensity = 0.16;
      mesh.castShadow = false;
      std.needsUpdate = true;
      return;
    }

    if (name === 'rtx_3080_fe_pbr') {
      std.envMapIntensity = 1.08;
      std.emissiveIntensity = 0.55;
      std.needsUpdate = true;
      return;
    }

    if (name === 'rog_glow') {
      std.emissiveIntensity = 0.85;
      std.envMapIntensity = 0.9;
      std.needsUpdate = true;
      return;
    }

    if (name.includes('fan_glow')) {
      std.depthWrite = false;
      std.emissiveIntensity = Math.min(std.emissiveIntensity || 0.75, 0.72);
      std.envMapIntensity = 0.92;
      mesh.castShadow = false;
      std.needsUpdate = true;
      return;
    }

    if (name.includes('label')) {
      std.alphaTest = Math.max(std.alphaTest || 0, 0.35);
      std.depthWrite = true;
      mesh.castShadow = false;
      mesh.receiveShadow = false;
      std.needsUpdate = true;
      return;
    }

    if (name.includes('mesh') && !name.startsWith('meshify_')) {
      std.side = THREE.DoubleSide;
      std.alphaTest = Math.max(std.alphaTest || 0, 0.35);
      std.envMapIntensity = 0.95;
      std.needsUpdate = true;
      return;
    }

    if (typeof std.metalness === 'number') {
      const isMetal = std.metalness >= 0.55;
      std.envMapIntensity = isMetal ? 1.04 : 0.90;
      std.needsUpdate = true;
    }
  };

  root.traverse((obj) => {
    if (!(obj as THREE.Mesh).isMesh) return;
    const mesh = obj as THREE.Mesh;

    // Ensure uv1 exists for aoMap sampling on exported GLB BufferGeometries
    const geo = mesh.geometry;
    if (geo && geo.attributes.uv && !geo.attributes.uv1) {
      geo.setAttribute('uv1', geo.attributes.uv);
    }

    if (preserveEmbeddedMaterials && mesh.material) {
      mesh.castShadow = true;
      mesh.receiveShadow = true;
      if (Array.isArray(mesh.material)) {
        mesh.material.forEach((m) => enhanceEmbeddedMaterial(m, mesh));
      } else {
        enhanceEmbeddedMaterial(mesh.material, mesh);
      }
      return;
    }

    if (!preserveEmbeddedMaterials && mesh.material) {
      const replaceMat = (orig: THREE.Material): THREE.Material => {
        const key = orig.name || '';
        const hydrated = mats.slotMap[key];
        if (hydrated) {
          if (hydrated === mats.temperedGlass) {
            mesh.renderOrder = 10;
            mesh.castShadow = false;
          }
          if (hydrated === mats.keyboardLegend) {
            mesh.renderOrder = 5;
            mesh.castShadow = false;
          }
          return hydrated;
        }
        return orig;
      };

      if (Array.isArray(mesh.material)) {
        mesh.material = mesh.material.map(replaceMat);
      } else {
        mesh.material = replaceMat(mesh.material);
      }
    }

    if (mesh.material !== mats.temperedGlass && mesh.material !== mats.keyboardLegend) {
      mesh.castShadow = true;
      mesh.receiveShadow = true;
    }
  });
}
