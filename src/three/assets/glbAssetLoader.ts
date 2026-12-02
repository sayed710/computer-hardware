import * as THREE from 'three';
import { GLTFLoader } from 'three/addons/loaders/GLTFLoader.js';
import { MeshoptDecoder } from 'three/addons/libs/meshopt_decoder.module.js';
import { AssetQualityClassification, DeviceAssemblyClassification } from '../../types/hardware';
import { HardwareMaterialLibrary, hydrateGltfMaterials } from '../materials';
import {
  buildRealisticAioCooler,
  buildRealisticAirCooler,
  buildRealisticCaseFan,
  buildRealisticCpu,
  buildRealisticDesktopChassis,
  buildRealisticGpu,
  buildRealisticHdd,
  buildRealisticLaptopBattery,
  buildRealisticLaptopChassisParts,
  buildRealisticLaptopCooling,
  buildRealisticMotherboard,
  buildRealisticNvmeSsd,
  buildRealisticPsu,
  buildRealisticRamStick,
  buildRealisticSataSsd,
  buildRealisticSoDimm,
  buildRealisticWifiCard,
} from '../builders/cadHardwareModels';

export type { AssetQualityClassification, DeviceAssemblyClassification };

export interface SceneAssemblyTelemetry {
  loadedAssetIds: string[];
  verifiedOemAssetIds: string[];
  externalAssetIds: string[];
  referenceBasedAssetIds: string[];
  internalAssetIds: string[];
  fallbackAssetIds: string[];
  assemblyClassification: DeviceAssemblyClassification;
  manifestVersion: string;
}

export interface ManifestAssetRecord {
  id: string;
  path: string;
  category: 'component' | 'board' | 'chassis';
  componentId: string;
  description: string;
  author?: string;
  sourceUrl?: string;
  catalogUrl?: string;
  license: string;
  redistributionPermissions?: string;
  originalFormat?: string;
  physicalReference?: string;
  verifiedManufacturerModel?: string | null;
  qualityClassification?: AssetQualityClassification;
  dimensionsMm?: { w: number; h: number; d: number };
  coordinateSystem?: string;
  materialChannels?: string[];
  triangles: number;
  bytes: number;
  preserveEmbeddedMaterials: boolean;
  meshToComponentMap: Record<string, string>;
  teardownLayers?: string[];
  installationAnchors?: string[];
  animationPivots?: string[];
  knownLimitations?: string;
  source: string;
}

export interface HardwareAssetManifest {
  schemaVersion: string;
  generator: string;
  generatedAt: string;
  notes: string;
  environmentHdri?: {
    path: string;
    sourceUrl: string;
    author: string;
    license: string;
  };
  summary: {
    assetCount: number;
    verifiedOemAssetCount?: number;
    highQualityExternalAssetCount?: number;
    referenceBasedAssetCount?: number;
    educationalApproximationAssetCount?: number;
    externalSourceTotal?: number;
    projectAuthoredTotal?: number;
    classificationCounts?: Record<string, number>;
    externalAssetCount?: number;
    internalAssetCount?: number;
    totalTriangles: number;
    totalBytes: number;
    totalKilobytes: number;
  };
  assets: ManifestAssetRecord[];
}

export interface AssetLoadTelemetry {
  loadedGlbIds: string[];
  verifiedOemGlbIds: string[];
  externalGlbIds: string[];
  internalGlbIds: string[];
  fallbackAssetIds: string[];
  qualityClassification: AssetQualityClassification;
  manifestVersion: string;
}

THREE.Cache.enabled = true;

const gltfLoader = new GLTFLoader();
gltfLoader.setMeshoptDecoder(MeshoptDecoder);
let manifestPromise: Promise<HardwareAssetManifest | null> | null = null;
let cachedManifest: HardwareAssetManifest | null = null;
const rawGlbCache = new Map<string, Promise<THREE.Group>>();
const loadedGlbSet = new Set<string>();
const verifiedOemGlbSet = new Set<string>();
const externalGlbSet = new Set<string>();
const internalGlbSet = new Set<string>();
const fallbackAssetSet = new Set<string>();
let latestManifestVersion = '4.1.0';

const KNOWN_VERIFIED_OEM_IDS = new Set([
  'framework13_laptop',
  'framework13_battery',
  'framework13_webcam',
  'framework13_expansion_card',
  'framework16_expansion_bay',
]);
const KNOWN_REFERENCE_BASED_IDS = new Set([
  'laptop_board_business',
  'laptop_board_gaming',
  'laptop_board_ultrabook',
  'laptop_cooling_single',
]);
const KNOWN_EXTERNAL_PBR_IDS = new Set([
  'desktop_mid_tower',
  'laptop_business',
  'laptop_gaming',
  'laptop_ultrabook',
  'motherboard_atx',
  'gpu_triple_fan',
  'cpu_desktop',
  'ram_ddr4',
  'ram_ddr5',
  'ram_ddr5_bare',
  'nvme_m2_2280',
  'sata_ssd_25',
  'psu_modular',
  'cooler_dual_tower',
  'cooler_aio_240',
  'case_fan_120',
  'wifi_pcie',
]);

export function getAssetLoadTelemetry(): AssetLoadTelemetry {
  const qualityClassification: AssetQualityClassification =
    fallbackAssetSet.size > 0
      ? 'temporary-fallback'
      : verifiedOemGlbSet.size > 0
        ? 'verified-manufacturer-reference'
        : externalGlbSet.size > 0
          ? 'high-quality-external'
          : 'educational-approximation';

  return {
    loadedGlbIds: Array.from(loadedGlbSet),
    verifiedOemGlbIds: Array.from(verifiedOemGlbSet),
    externalGlbIds: Array.from(externalGlbSet),
    internalGlbIds: Array.from(internalGlbSet),
    fallbackAssetIds: Array.from(fallbackAssetSet),
    qualityClassification,
    manifestVersion: latestManifestVersion,
  };
}

/**
 * Computes honest per-scene device-level vs. component-level provenance classification
 * based ONLY on the exact asset IDs mounted in the active viewport scene.
 */
export function classifySceneAssembly(
  assetIds: string[],
  manifestOverride?: HardwareAssetManifest | null
): SceneAssemblyTelemetry & {
  loadedGlbCount: number;
  verifiedOemGlbCount: number;
  externalGlbCount: number;
  referenceBasedGlbCount: number;
  internalGlbCount: number;
} {
  const manifest = manifestOverride ?? cachedManifest;
  const uniqueIds = Array.from(new Set(assetIds));
  const verifiedOemAssetIds: string[] = [];
  const externalAssetIds: string[] = [];
  const referenceBasedAssetIds: string[] = [];
  const internalAssetIds: string[] = [];
  const sceneFallbacks: string[] = [];

  for (const id of uniqueIds) {
    if (fallbackAssetSet.has(id)) {
      sceneFallbacks.push(id);
      continue;
    }
    const rec = manifest?.assets.find((a) => a.id === id);
    const cls =
      rec?.qualityClassification ??
      (KNOWN_VERIFIED_OEM_IDS.has(id)
        ? 'verified-manufacturer-reference'
        : KNOWN_EXTERNAL_PBR_IDS.has(id)
          ? 'high-quality-external'
          : KNOWN_REFERENCE_BASED_IDS.has(id)
            ? 'high-fidelity-reference-based'
            : 'educational-approximation');
    if (cls === 'verified-manufacturer-reference') {
      verifiedOemAssetIds.push(id);
      externalAssetIds.push(id);
    } else if (cls === 'high-quality-external') {
      externalAssetIds.push(id);
    } else if (cls === 'high-fidelity-reference-based') {
      referenceBasedAssetIds.push(id);
      internalAssetIds.push(id);
    } else {
      internalAssetIds.push(id);
    }
  }

  let assemblyClassification: DeviceAssemblyClassification;
  if (sceneFallbacks.length > 0) {
    assemblyClassification = 'temporary-fallback';
  } else if (uniqueIds.length > 0 && verifiedOemAssetIds.length === uniqueIds.length) {
    assemblyClassification = 'verified-manufacturer-device';
  } else if (verifiedOemAssetIds.length > 0) {
    assemblyClassification = 'mixed-oem-reference-assembly';
  } else if (uniqueIds.length > 0 && externalAssetIds.length === uniqueIds.length) {
    assemblyClassification = 'external-pbr-assembly';
  } else if (externalAssetIds.length > 0 || referenceBasedAssetIds.length > 0) {
    assemblyClassification = 'mixed-educational-assembly';
  } else {
    assemblyClassification = 'educational-approximation';
  }

  return {
    loadedAssetIds: uniqueIds,
    verifiedOemAssetIds,
    externalAssetIds,
    referenceBasedAssetIds,
    internalAssetIds,
    fallbackAssetIds: sceneFallbacks,
    loadedGlbCount: uniqueIds.length,
    verifiedOemGlbCount: verifiedOemAssetIds.length,
    externalGlbCount: externalAssetIds.length,
    referenceBasedGlbCount: referenceBasedAssetIds.length,
    internalGlbCount: internalAssetIds.length,
    assemblyClassification,
    manifestVersion: manifest?.schemaVersion ?? latestManifestVersion,
  };
}

/**
 * Loads and caches /models/manifest.json documenting all GLB models, mesh-to-component
 * ID mappings, honest quality classification, and open licenses.
 */
export function loadHardwareManifest(): Promise<HardwareAssetManifest | null> {
  if (!manifestPromise) {
    manifestPromise = fetch('/models/manifest.json')
      .then((res) => (res.ok ? (res.json() as Promise<HardwareAssetManifest>) : null))
      .then((m) => {
        if (m) {
          cachedManifest = m;
          if (m.schemaVersion) latestManifestVersion = m.schemaVersion;
        } else {
          manifestPromise = null;
        }
        return m;
      })
      .catch(() => {
        manifestPromise = null;
        return null;
      });
  }
  return manifestPromise;
}

const DEFAULT_ASSET_PATHS: Record<string, string> = {
  cpu_desktop: '/models/components/cpu_desktop.glb',
  cpu_desktop_pga: '/models/components/cpu_desktop_pga.glb',
  cpu_mobile_bga: '/models/components/cpu_mobile_bga.glb',
  ram_ddr5: '/models/components/ram_ddr5.glb',
  ram_ddr5_bare: '/models/components/ram_ddr5_bare.glb',
  ram_ddr4: '/models/components/ram_ddr4.glb',
  ram_sodimm: '/models/components/ram_sodimm.glb',
  gpu_triple_fan: '/models/components/gpu_triple_fan.glb',
  nvme_m2_2280: '/models/components/nvme_m2_2280.glb',
  sata_ssd_25: '/models/components/sata_ssd_25.glb',
  hdd_35: '/models/components/hdd_35.glb',
  psu_modular: '/models/components/psu_modular.glb',
  cooler_dual_tower: '/models/components/cooler_dual_tower.glb',
  cooler_aio_240: '/models/components/cooler_aio_240.glb',
  case_fan_120: '/models/components/case_fan_120.glb',
  wifi_m2_2230: '/models/components/wifi_m2_2230.glb',
  wifi_pcie: '/models/components/wifi_pcie.glb',
  laptop_battery: '/models/components/laptop_battery.glb',
  laptop_cooling_dual: '/models/components/laptop_cooling_dual.glb',
  laptop_cooling_single: '/models/components/laptop_cooling_single.glb',
  motherboard_atx: '/models/boards/motherboard_atx.glb',
  motherboard_matx: '/models/boards/motherboard_matx.glb',
  motherboard_itx: '/models/boards/motherboard_itx.glb',
  desktop_mid_tower: '/models/chassis/desktop_mid_tower.glb',
  laptop_business: '/models/chassis/laptop_business.glb',
  laptop_gaming: '/models/chassis/laptop_gaming.glb',
  laptop_ultrabook: '/models/chassis/laptop_ultrabook.glb',
  laptop_internal_bay: '/models/chassis/laptop_internal_bay.glb',
  laptop_board_gaming: '/models/boards/laptop_board_gaming.glb',
  laptop_board_business: '/models/boards/laptop_board_business.glb',
  laptop_board_ultrabook: '/models/boards/laptop_board_ultrabook.glb',
  framework13_laptop: '/models/chassis/framework13_laptop.glb',
  framework13_battery: '/models/components/framework13_battery.glb',
  framework13_webcam: '/models/components/framework13_webcam.glb',
  framework13_expansion_card: '/models/components/framework13_expansion_card.glb',
  framework16_expansion_bay: '/models/components/framework16_expansion_bay.glb',
};

/**
 * Explicit runtime fallback builder used ONLY if a .glb asset fails to fetch/parse.
 * Any fallback usage is recorded in fallbackAssetSet so the UI truthfully warns the user.
 */
function buildFallbackAsset(assetId: string, mats: HardwareMaterialLibrary): THREE.Group {
  fallbackAssetSet.add(assetId);
  switch (assetId) {
    case 'cpu_desktop':
      return buildRealisticCpu(mats, 'lga');
    case 'cpu_desktop_pga':
      return buildRealisticCpu(mats, 'pga');
    case 'cpu_mobile_bga':
      return buildRealisticCpu(mats, 'bga');
    case 'ram_ddr5':
      return buildRealisticRamStick(mats, true, false);
    case 'ram_ddr5_bare':
      return buildRealisticRamStick(mats, true, true);
    case 'ram_ddr4':
      return buildRealisticRamStick(mats, false, false);
    case 'ram_sodimm':
      return buildRealisticSoDimm(mats);
    case 'gpu_triple_fan':
      return buildRealisticGpu(mats);
    case 'nvme_m2_2280':
      return buildRealisticNvmeSsd(mats);
    case 'sata_ssd_25':
      return buildRealisticSataSsd(mats);
    case 'hdd_35':
      return buildRealisticHdd(mats);
    case 'psu_modular':
      return buildRealisticPsu(mats);
    case 'cooler_dual_tower':
      return buildRealisticAirCooler(mats);
    case 'cooler_aio_240':
      return buildRealisticAioCooler(mats);
    case 'case_fan_120':
      return buildRealisticCaseFan(mats, 0.96);
    case 'wifi_m2_2230':
    case 'wifi_pcie':
      return buildRealisticWifiCard(mats);
    case 'laptop_battery':
      return buildRealisticLaptopBattery(mats);
    case 'laptop_cooling_dual':
      return buildRealisticLaptopCooling(mats, true);
    case 'laptop_cooling_single':
      return buildRealisticLaptopCooling(mats, false);
    case 'motherboard_atx':
      return buildRealisticMotherboard(mats, 'ATX', true);
    case 'motherboard_matx':
      return buildRealisticMotherboard(mats, 'Micro-ATX', true);
    case 'motherboard_itx':
      return buildRealisticMotherboard(mats, 'Mini-ITX', true);
    case 'desktop_mid_tower': {
      const { shellGroup, sidePanelGroup } = buildRealisticDesktopChassis(mats);
      shellGroup.name = 'hw_pc_case_shell';
      sidePanelGroup.name = 'hw_pc_case_panel';
      const g = new THREE.Group();
      g.add(shellGroup, sidePanelGroup);
      return g;
    }
    case 'laptop_internal_bay': {
      const p = buildRealisticLaptopChassisParts(mats, 'business');
      p.internalMotherboardGroup.name = 'hw_laptop_board';
      p.bottomCoverGroup.name = 'hw_laptop_bottom';
      const g = new THREE.Group();
      g.add(p.internalMotherboardGroup, p.bottomCoverGroup);
      return g;
    }
    case 'framework13_laptop':
    case 'laptop_business':
    case 'laptop_gaming':
    case 'laptop_ultrabook': {
      const prof = (assetId === 'framework13_laptop' ? 'business' : assetId.replace('laptop_', '')) as 'business' | 'gaming' | 'ultrabook';
      const p = buildRealisticLaptopChassisParts(mats, prof);
      p.deckGroup.name = 'hw_laptop_deck';
      p.lidPivot.name = 'hw_laptop_lid_pivot';
      p.lidGroup.name = 'hw_laptop_lid';
      p.internalMotherboardGroup.name = 'hw_laptop_board';
      p.bottomCoverGroup.name = 'hw_laptop_bottom';
      const g = new THREE.Group();
      g.userData.dims = p.dims;
      g.add(p.deckGroup, p.lidPivot, p.internalMotherboardGroup, p.bottomCoverGroup);
      return g;
    }
    default:
      return buildRealisticCpu(mats, 'lga');
  }
}

function applyManifestComponentMappings(
  root: THREE.Object3D,
  record?: ManifestAssetRecord
): void {
  const meshMap = record?.meshToComponentMap ?? {};
  const fallbackCid = record?.componentId;

  const walk = (node: THREE.Object3D, inheritedCid?: string) => {
    const mapped = node.name ? meshMap[node.name] : undefined;
    const explicit = typeof node.userData?.componentId === 'string' ? node.userData.componentId : undefined;
    const cid = mapped || explicit || inheritedCid || fallbackCid;
    if (cid) {
      node.userData.componentId = cid;
    }
    for (const child of node.children) {
      walk(child, cid);
    }
  };
  walk(root);
}

async function fetchGlbTemplateWithRetry(url: string): Promise<THREE.Group> {
  let cachedPromise = rawGlbCache.get(url);
  if (!cachedPromise) {
    cachedPromise = (async () => {
      try {
        const gltf = await gltfLoader.loadAsync(url);
        return gltf.scene;
      } catch (firstErr) {
        // Retry once after a short backoff in case of transient dev-server restart or network hiccup
        await new Promise((resolve) => setTimeout(resolve, 250));
        try {
          const retryUrl = url.includes('?') ? `${url}&r=${Date.now()}` : `${url}?r=${Date.now()}`;
          const gltf = await gltfLoader.loadAsync(retryUrl);
          return gltf.scene;
        } catch {
          rawGlbCache.delete(url);
          throw firstErr;
        }
      }
    })();
    rawGlbCache.set(url, cachedPromise);
  }
  return cachedPromise;
}

/**
 * Lazily loads a binary GLB hardware asset from /public/models/, caches the parsed
 * scene graph in memory, clones a fresh instance, maps mesh IDs to educational
 * component IDs, and hydrates PBR materials (preserving embedded textures on external GLBs).
 */
export async function loadHardwareGlb(
  assetId: string,
  mats: HardwareMaterialLibrary,
  options?: { maxAnisotropy?: number; isSoftwareGl?: boolean }
): Promise<THREE.Group> {
  const manifest = await loadHardwareManifest();
  const record = manifest?.assets.find((a) => a.id === assetId);
  const url = record?.path || DEFAULT_ASSET_PATHS[assetId];

  if (!url) {
    return buildFallbackAsset(assetId, mats);
  }

  try {
    const template = await fetchGlbTemplateWithRetry(url);
    const clone = template.clone(true);

    clone.traverse((child) => {
      if ((child as THREE.Mesh).isMesh) {
        (child as THREE.Mesh).userData.sharedGlbGeometry = true;
      }
    });

    applyManifestComponentMappings(clone, record);
    hydrateGltfMaterials(clone, mats, Boolean(record?.preserveEmbeddedMaterials), options);

    loadedGlbSet.add(assetId);
    fallbackAssetSet.delete(assetId);
    if (record?.qualityClassification === 'verified-manufacturer-reference') {
      verifiedOemGlbSet.add(assetId);
      externalGlbSet.add(assetId);
      internalGlbSet.delete(assetId);
    } else if (
      record?.qualityClassification === 'high-quality-external' ||
      record?.qualityClassification === 'high-fidelity-reference-based'
    ) {
      externalGlbSet.add(assetId);
      internalGlbSet.delete(assetId);
    } else {
      internalGlbSet.add(assetId);
    }
    return clone;
  } catch (err) {
    console.warn(`[HardwareLab GLB] Fallback active for ${assetId}:`, err);
    return buildFallbackAsset(assetId, mats);
  }
}
