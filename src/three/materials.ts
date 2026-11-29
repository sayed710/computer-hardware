import * as THREE from 'three';
import { ProceduralTextures } from './textures';

export interface HardwareMaterialLibrary {
  chassisDark: THREE.MeshStandardMaterial;
  chassisXray: THREE.MeshStandardMaterial;
  chassisMesh: THREE.MeshStandardMaterial;
  laptopAluminum: THREE.MeshStandardMaterial;
  laptopDark: THREE.MeshStandardMaterial;
  temperedGlass: THREE.MeshPhysicalMaterial;
  pcbDark: THREE.MeshStandardMaterial;
  pcbGreen: THREE.MeshStandardMaterial;
  pcbTeal: THREE.MeshStandardMaterial;
  siliconDark: THREE.MeshStandardMaterial;
  nickelIhs: THREE.MeshStandardMaterial;
  heatsinkAluminum: THREE.MeshStandardMaterial;
  copperHeatpipe: THREE.MeshStandardMaterial;
  goldContacts: THREE.MeshStandardMaterial;
  mattePlastic: THREE.MeshStandardMaterial;
  slotAccent: THREE.MeshStandardMaterial;
  fanBlade: THREE.MeshStandardMaterial;
  cableBlack: THREE.MeshStandardMaterial;
  cablePowerAccent: THREE.MeshStandardMaterial;
  cableDataAccent: THREE.MeshStandardMaterial;
  batteryPack: THREE.MeshStandardMaterial;
  thermalPaste: THREE.MeshStandardMaterial;
  ledGreen: THREE.MeshStandardMaterial;
  ledAmber: THREE.MeshStandardMaterial;
  screenDisplay: THREE.MeshStandardMaterial;
  dataFlowCpuRam: THREE.MeshStandardMaterial;
  dataFlowCpuGpu: THREE.MeshStandardMaterial;
  dataFlowChipset: THREE.MeshStandardMaterial;
  dispose: () => void;
}

export function createMaterialLibrary(
  textures: ProceduralTextures,
  isSoftwareGl: boolean
): HardwareMaterialLibrary {
  const mats: THREE.Material[] = [];
  const track = <T extends THREE.Material>(m: T): T => {
    mats.push(m);
    return m;
  };

  const chassisDark = track(
    new THREE.MeshStandardMaterial({
      color: 0x1e242d,
      roughness: 0.62,
      metalness: 0.45,
      bumpMap: textures.brushedMetalBump,
      bumpScale: 0.004,
    })
  );

  const chassisXray = track(
    new THREE.MeshStandardMaterial({
      color: 0x38bdf8,
      roughness: 0.35,
      metalness: 0.1,
      transparent: true,
      opacity: 0.16,
      depthWrite: false,
      side: THREE.DoubleSide,
    })
  );

  const chassisMesh = track(
    new THREE.MeshStandardMaterial({
      color: 0xffffff,
      map: textures.meshVentAlpha,
      roughness: 0.72,
      metalness: 0.35,
    })
  );

  const laptopAluminum = track(
    new THREE.MeshStandardMaterial({
      color: 0xa6b0be,
      roughness: 0.3,
      metalness: 0.85,
      bumpMap: textures.brushedMetalBump,
      bumpScale: 0.003,
    })
  );

  const laptopDark = track(
    new THREE.MeshStandardMaterial({
      color: 0x262d38,
      roughness: 0.45,
      metalness: 0.65,
      bumpMap: textures.brushedMetalBump,
      bumpScale: 0.003,
    })
  );

  const temperedGlass = track(
    new THREE.MeshPhysicalMaterial({
      color: 0x9ec5e8,
      roughness: 0.08,
      metalness: 0.05,
      transmission: isSoftwareGl ? 0 : 0.78,
      transparent: true,
      opacity: isSoftwareGl ? 0.24 : 0.92,
      ior: 1.52,
      thickness: 0.08,
      clearcoat: 0.8,
      depthWrite: false,
    })
  );

  const pcbDark = track(
    new THREE.MeshStandardMaterial({
      color: 0xffffff,
      map: textures.pcbColor,
      bumpMap: textures.pcbBump,
      bumpScale: 0.006,
      roughness: 0.52,
      metalness: 0.18,
    })
  );

  const pcbGreen = track(
    new THREE.MeshStandardMaterial({
      color: 0x1a563b,
      bumpMap: textures.pcbBump,
      bumpScale: 0.005,
      roughness: 0.55,
      metalness: 0.15,
    })
  );

  const pcbTeal = track(
    new THREE.MeshStandardMaterial({
      color: 0x164054,
      bumpMap: textures.pcbBump,
      bumpScale: 0.005,
      roughness: 0.5,
      metalness: 0.2,
    })
  );

  const siliconDark = track(
    new THREE.MeshStandardMaterial({
      color: 0x161a20,
      roughness: 0.38,
      metalness: 0.22,
    })
  );

  const nickelIhs = track(
    new THREE.MeshStandardMaterial({
      color: 0xcbd2db,
      roughness: 0.2,
      metalness: 0.92,
      bumpMap: textures.brushedMetalBump,
      bumpScale: 0.002,
    })
  );

  const heatsinkAluminum = track(
    new THREE.MeshStandardMaterial({
      color: 0xb7c0cc,
      roughness: 0.28,
      metalness: 0.88,
    })
  );

  const copperHeatpipe = track(
    new THREE.MeshStandardMaterial({
      color: 0xc87444,
      roughness: 0.24,
      metalness: 0.92,
    })
  );

  const goldContacts = track(
    new THREE.MeshStandardMaterial({
      color: 0xd9a938,
      roughness: 0.22,
      metalness: 0.94,
    })
  );

  const mattePlastic = track(
    new THREE.MeshStandardMaterial({
      color: 0x20262e,
      roughness: 0.78,
      metalness: 0.05,
    })
  );

  const slotAccent = track(
    new THREE.MeshStandardMaterial({
      color: 0x475569,
      roughness: 0.58,
      metalness: 0.28,
    })
  );

  const fanBlade = track(
    new THREE.MeshStandardMaterial({
      color: 0x334155,
      roughness: 0.48,
      metalness: 0.12,
    })
  );

  const cableBlack = track(
    new THREE.MeshStandardMaterial({
      color: 0x181c22,
      roughness: 0.82,
      metalness: 0.04,
    })
  );

  const cablePowerAccent = track(
    new THREE.MeshStandardMaterial({
      color: 0x0284c7,
      emissive: 0x0369a1,
      emissiveIntensity: 0.45,
      roughness: 0.5,
      metalness: 0.1,
    })
  );

  const cableDataAccent = track(
    new THREE.MeshStandardMaterial({
      color: 0xd97706,
      emissive: 0xb45309,
      emissiveIntensity: 0.35,
      roughness: 0.5,
      metalness: 0.1,
    })
  );

  const batteryPack = track(
    new THREE.MeshStandardMaterial({
      color: 0x14181f,
      roughness: 0.65,
      metalness: 0.12,
    })
  );

  const thermalPaste = track(
    new THREE.MeshStandardMaterial({
      color: 0x8e99a8,
      roughness: 0.32,
      metalness: 0.25,
    })
  );

  const ledGreen = track(
    new THREE.MeshStandardMaterial({
      color: 0x10b981,
      emissive: 0x10b981,
      emissiveIntensity: 0.85,
      roughness: 0.25,
    })
  );

  const ledAmber = track(
    new THREE.MeshStandardMaterial({
      color: 0xf59e0b,
      emissive: 0xf59e0b,
      emissiveIntensity: 0.75,
      roughness: 0.25,
    })
  );

  const screenDisplay = track(
    new THREE.MeshStandardMaterial({
      color: 0xffffff,
      map: textures.displayScreen,
      emissive: 0x1e293b,
      emissiveMap: textures.displayScreen,
      emissiveIntensity: 0.55,
      roughness: 0.16,
      metalness: 0.05,
    })
  );

  const dataFlowCpuRam = track(
    new THREE.MeshStandardMaterial({
      color: 0x0ea5e9,
      emissive: 0x0284c7,
      emissiveIntensity: 0.65,
      roughness: 0.3,
    })
  );

  const dataFlowCpuGpu = track(
    new THREE.MeshStandardMaterial({
      color: 0x10b981,
      emissive: 0x059669,
      emissiveIntensity: 0.65,
      roughness: 0.3,
    })
  );

  const dataFlowChipset = track(
    new THREE.MeshStandardMaterial({
      color: 0xf59e0b,
      emissive: 0xd97706,
      emissiveIntensity: 0.6,
      roughness: 0.3,
    })
  );

  return {
    chassisDark,
    chassisXray,
    chassisMesh,
    laptopAluminum,
    laptopDark,
    temperedGlass,
    pcbDark,
    pcbGreen,
    pcbTeal,
    siliconDark,
    nickelIhs,
    heatsinkAluminum,
    copperHeatpipe,
    goldContacts,
    mattePlastic,
    slotAccent,
    fanBlade,
    cableBlack,
    cablePowerAccent,
    cableDataAccent,
    batteryPack,
    thermalPaste,
    ledGreen,
    ledAmber,
    screenDisplay,
    dataFlowCpuRam,
    dataFlowCpuGpu,
    dataFlowChipset,
    dispose: () => {
      mats.forEach((m) => m.dispose());
    },
  };
}
