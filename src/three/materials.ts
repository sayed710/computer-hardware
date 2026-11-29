import * as THREE from 'three';
import { GraphicsQuality } from '../types/hardware';
import { CadMaterialPalette } from './builders/cadHardwareModels';
import { ProceduralTextures } from './textures';

export interface HardwareMaterialLibrary extends CadMaterialPalette {
  chassisXray: THREE.MeshStandardMaterial;
  dataFlowCpuRam: THREE.MeshStandardMaterial;
  dataFlowCpuGpu: THREE.MeshStandardMaterial;
  dataFlowChipset: THREE.MeshStandardMaterial;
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
  const usePhysical = !isLow && !isSoftwareGl;
  const mats: THREE.Material[] = [];
  const track = <T extends THREE.Material>(m: T, slotName?: string): T => {
    if (slotName) m.name = slotName;
    mats.push(m);
    return m;
  };

  // Powder-coated steel desktop chassis
  const chassisPowder = track(
    new THREE.MeshStandardMaterial({
      color: 0x262f3b,
      roughness: 0.56,
      metalness: 0.48,
      normalMap: isLow ? null : textures.powderCoatNormal,
      normalScale: new THREE.Vector2(0.32, 0.32),
      roughnessMap: isLow ? null : textures.powderCoatRoughness,
      envMapIntensity: 1.25,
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
      normalScale: new THREE.Vector2(0.65, 0.65),
      aoMap: isLow ? null : textures.meshVentAo,
      aoMapIntensity: 0.8,
      roughness: 0.68,
      metalness: 0.38,
    }),
    'mat_chassis_mesh'
  );

  // Bead-blasted CNC machined anodized aluminum (silver business/ultrabook)
  const aluminumCnc = track(
    usePhysical
      ? new THREE.MeshPhysicalMaterial({
          color: 0xbcc4cf,
          roughness: 0.28,
          metalness: 0.88,
          clearcoat: 0.15,
          clearcoatRoughness: 0.35,
          normalMap: textures.brushedMetalNormal,
          normalScale: new THREE.Vector2(0.22, 0.22),
          roughnessMap: textures.brushedMetalRoughness,
          envMapIntensity: 1.25,
        })
      : new THREE.MeshStandardMaterial({
          color: 0xbcc4cf,
          roughness: 0.28,
          metalness: 0.88,
          normalMap: isLow ? null : textures.brushedMetalNormal,
          normalScale: new THREE.Vector2(0.22, 0.22),
          roughnessMap: isLow ? null : textures.brushedMetalRoughness,
          envMapIntensity: 1.2,
        }),
    'mat_aluminum_cnc'
  );

  // Dark gunmetal anodized aluminum (gaming chassis / GPU shroud / VRM blocks)
  const gunmetalAnodized = track(
    new THREE.MeshStandardMaterial({
      color: 0x2a323e,
      roughness: 0.36,
      metalness: 0.78,
      normalMap: isLow ? null : textures.brushedMetalNormal,
      normalScale: new THREE.Vector2(0.2, 0.2),
      roughnessMap: isLow ? null : textures.brushedMetalRoughness,
      envMapIntensity: 1.15,
    }),
    'mat_gunmetal_anodized'
  );

  // Tempered Glass Side Panel (transmission on real GPU, crisp fresnel clearcoat on software WebGL)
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
      aoMapIntensity: 0.55,
      roughness: 0.58,
      metalness: 0.16,
      envMapIntensity: 0.95,
    }),
    'mat_pcb_main'
  );

  // Classic Emerald Fiberglass Substrate (Desktop CPU / SO-DIMM)
  const pcbGreen = track(
    new THREE.MeshStandardMaterial({
      color: 0x19573c,
      normalMap: isLow ? null : textures.pcbNormal,
      normalScale: new THREE.Vector2(0.32, 0.32),
      roughness: 0.52,
      metalness: 0.16,
    }),
    'mat_pcb_green'
  );

  // Deep Teal Laptop System Board PCB
  const pcbTeal = track(
    new THREE.MeshStandardMaterial({
      color: 0x174458,
      map: isLow ? null : textures.pcbColor,
      normalMap: isLow ? null : textures.pcbNormal,
      normalScale: new THREE.Vector2(0.38, 0.38),
      roughness: 0.48,
      metalness: 0.2,
    }),
    'mat_pcb_teal'
  );

  // Mirror-Polished Silicon Die / Black Epoxy IC Package
  const siliconDie = track(
    usePhysical
      ? new THREE.MeshPhysicalMaterial({
          color: 0x161b24,
          roughness: 0.18,
          metalness: 0.35,
          clearcoat: 0.85,
          clearcoatRoughness: 0.12,
          envMapIntensity: 1.3,
        })
      : new THREE.MeshStandardMaterial({
          color: 0x161b24,
          roughness: 0.24,
          metalness: 0.32,
          envMapIntensity: 1.15,
        }),
    'mat_silicon_die'
  );

  // Brushed Nickel-Plated Copper IHS & Steel PCIe Armor
  const nickelBrushed = track(
    new THREE.MeshStandardMaterial({
      color: 0xd2d9e2,
      roughness: 0.2,
      metalness: 0.94,
      normalMap: isLow ? null : textures.brushedMetalNormal,
      normalScale: new THREE.Vector2(0.18, 0.18),
      roughnessMap: isLow ? null : textures.brushedMetalRoughness,
      envMapIntensity: 1.35,
    }),
    'mat_nickel_brushed'
  );

  // Stamped Aluminum Heatsink Fin Array
  const heatsinkFin = track(
    new THREE.MeshStandardMaterial({
      color: 0xc2cbd6,
      roughness: 0.26,
      metalness: 0.9,
      envMapIntensity: 1.25,
    }),
    'mat_heatsink_fin'
  );

  // Sintered Flattened / Tubular Copper Heatpipes & Coldplates
  const copperSintered = track(
    new THREE.MeshStandardMaterial({
      color: 0xd07746,
      roughness: 0.23,
      metalness: 0.94,
      normalMap: isLow ? null : textures.brushedMetalNormal,
      normalScale: new THREE.Vector2(0.14, 0.14),
      envMapIntensity: 1.35,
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
      roughness: 0.24,
      metalness: 0.92,
      envMapIntensity: 1.3,
    }),
    'mat_gold_fingers'
  );

  // Solid 24K Gold Contact Pins / SMA Coax Jacks
  const goldSolid = track(
    new THREE.MeshStandardMaterial({
      color: 0xdfb13d,
      roughness: 0.2,
      metalness: 0.96,
      envMapIntensity: 1.35,
    }),
    'mat_gold_solid'
  );

  // Injection-Molded Matte ABS / PBT Polymer (Keycaps, Fan Frames, Connectors)
  const mattePolymer = track(
    new THREE.MeshStandardMaterial({
      color: 0x1b2028,
      roughness: 0.76,
      metalness: 0.05,
      normalMap: isLow ? null : textures.powderCoatNormal,
      normalScale: new THREE.Vector2(0.18, 0.18),
    }),
    'mat_matte_polymer'
  );

  // Soft Silicone Rubber Grommets & Chassis Feet
  const rubberGrommet = track(
    new THREE.MeshStandardMaterial({
      color: 0x11151b,
      roughness: 0.9,
      metalness: 0.02,
    }),
    'mat_rubber_grommet'
  );

  // Precision Glass Touchpad / Slot Accent Trim
  const slotAccent = track(
    new THREE.MeshStandardMaterial({
      color: 0x4b5563,
      roughness: 0.38,
      metalness: 0.42,
      envMapIntensity: 1.1,
    }),
    'mat_slot_accent'
  );

  // High-Static-Pressure Swept Fan Blades (Semi-Gloss PBT)
  const fanBlade = track(
    new THREE.MeshStandardMaterial({
      color: 0x262e39,
      roughness: 0.42,
      metalness: 0.16,
      side: THREE.DoubleSide,
    }),
    'mat_fan_blade'
  );

  // Combed Braided Sleeved Power Cables
  const cableBraid = track(
    new THREE.MeshStandardMaterial({
      color: 0x161a21,
      roughness: 0.84,
      metalness: 0.04,
      normalMap: isLow ? null : textures.powderCoatNormal,
      normalScale: new THREE.Vector2(0.35, 0.35),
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
      color: 0x141820,
      roughness: 0.58,
      metalness: 0.16,
      normalMap: isLow ? null : textures.powderCoatNormal,
      normalScale: new THREE.Vector2(0.14, 0.14),
    }),
    'mat_battery_pouch'
  );

  // Printed Technical Decal Plates
  const batteryLabel = track(
    new THREE.MeshStandardMaterial({
      color: 0xffffff,
      map: textures.batteryLabelMap,
      roughness: 0.52,
      metalness: 0.08,
    }),
    'mat_battery_label'
  );

  const nvmeLabel = track(
    new THREE.MeshStandardMaterial({
      color: 0xffffff,
      map: textures.nvmeLabelMap,
      roughness: 0.42,
      metalness: 0.2,
    }),
    'mat_nvme_label'
  );

  const psuLabel = track(
    new THREE.MeshStandardMaterial({
      color: 0xffffff,
      map: textures.psuLabelMap,
      roughness: 0.46,
      metalness: 0.25,
    }),
    'mat_psu_label'
  );

  const gpuBackplate = track(
    new THREE.MeshStandardMaterial({
      color: 0xffffff,
      map: textures.gpuBackplateMap,
      normalMap: isLow ? null : textures.brushedMetalNormal,
      normalScale: new THREE.Vector2(0.18, 0.18),
      roughness: 0.34,
      metalness: 0.78,
      envMapIntensity: 1.2,
    }),
    'mat_gpu_backplate'
  );

  const ramSpread = track(
    new THREE.MeshStandardMaterial({
      color: 0x262e39,
      roughness: 0.3,
      metalness: 0.82,
      normalMap: isLow ? null : textures.brushedMetalNormal,
      normalScale: new THREE.Vector2(0.2, 0.2),
      envMapIntensity: 1.25,
    }),
    'mat_ram_spread'
  );

  // Crisp Backlit ANSI Keyboard Legend Plane (polygonOffset prevents z-fighting on keycaps)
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

  // Laptop internal FFC Flat Ribbon & White Wi-Fi Coax Lead
  const ribbonFfc = track(
    new THREE.MeshStandardMaterial({ color: 0x1a1f28, roughness: 0.36, metalness: 0.16 }),
    'mat_ribbon_ffc'
  );
  const coaxWhite = track(
    new THREE.MeshStandardMaterial({ color: 0xe2e8f0, roughness: 0.62, metalness: 0.04 }),
    'mat_coax_white'
  );

  // Conceptual Motherboard Data-Flow Educational Pipes
  const dataFlowCpuRam = track(
    new THREE.MeshStandardMaterial({ color: 0x0ea5e9, emissive: 0x0284c7, emissiveIntensity: 0.7, roughness: 0.3 })
  );
  const dataFlowCpuGpu = track(
    new THREE.MeshStandardMaterial({ color: 0x10b981, emissive: 0x059669, emissiveIntensity: 0.7, roughness: 0.3 })
  );
  const dataFlowChipset = track(
    new THREE.MeshStandardMaterial({ color: 0xf59e0b, emissive: 0xd97706, emissiveIntensity: 0.65, roughness: 0.3 })
  );

  const slotMap: Record<string, THREE.Material> = {};
  for (const m of mats) {
    if (m.name) slotMap[m.name] = m;
  }

  return {
    chassisPowder,
    chassisXray,
    chassisMesh,
    aluminumCnc,
    gunmetalAnodized,
    temperedGlass,
    pcbMain,
    pcbGreen,
    pcbTeal,
    siliconDie,
    nickelBrushed,
    heatsinkFin,
    copperSintered,
    goldFingers,
    goldSolid,
    mattePolymer,
    rubberGrommet,
    slotAccent,
    fanBlade,
    cableBraid,
    cablePowerAccent,
    cableDataAccent,
    batteryPouch,
    batteryLabel,
    nvmeLabel,
    psuLabel,
    gpuBackplate,
    ramSpread,
    keyboardLegend,
    screenDisplay,
    usbBlue,
    usbRed,
    audioGreen,
    audioPink,
    ledGreen,
    ledAmber,
    ribbonFfc,
    coaxWhite,
    dataFlowCpuRam,
    dataFlowCpuGpu,
    dataFlowChipset,
    slotMap,
    dispose: () => {
      mats.forEach((m) => m.dispose());
    },
  };
}

/**
 * Hydrates a loaded GLB scene graph with full 5-channel PBR runtime materials
 * matched by material slot name (mat_*). If an externally authored CC0/Blender
 * GLB has `preserveEmbeddedMaterials = true`, its embedded textures are kept intact.
 */
export function hydrateGltfMaterials(
  root: THREE.Object3D,
  mats: HardwareMaterialLibrary,
  preserveEmbeddedMaterials = false
): void {
  root.traverse((obj) => {
    if (!(obj as THREE.Mesh).isMesh) return;
    const mesh = obj as THREE.Mesh;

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

    // Standardize shadow flags on solid meshes
    if (mesh.material !== mats.temperedGlass && mesh.material !== mats.keyboardLegend) {
      mesh.castShadow = true;
      mesh.receiveShadow = true;
    }
  });
}
