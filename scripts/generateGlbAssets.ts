/**
 * Offline CAD-to-GLB Asset Pipeline Generator for HardwareLab 3D.
 *
 * Bakes all high-detail CAD-sculpted hardware components, motherboards, and
 * desktop/laptop chassis assemblies into standard binary glTF 2.0 (.glb) assets
 * in /public/models/ along with /public/models/manifest.json.
 *
 * Runtime browser loading uses THREE.GLTFLoader with lazy per-device fetching,
 * stable node IDs (hw_*), and 5-channel PBR texture hydration by material slot.
 * Any external CC0/Blender .glb can drop into /public/models/ and set
 * "preserveEmbeddedMaterials": true in manifest.json with zero code changes.
 *
 * Run via: npx --yes tsx scripts/generateGlbAssets.ts
 */

import fs from 'node:fs';
import path from 'node:path';
import * as THREE from 'three';
import { GLTFExporter } from 'three/addons/exporters/GLTFExporter.js';
import { mergeGeometries, mergeVertices } from 'three/addons/utils/BufferGeometryUtils.js';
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
  createExportMaterialPalette,
} from '../src/three/builders/cadHardwareModels';

// Minimal Node.js FileReader polyfill for GLTFExporter binary mode
if (typeof (globalThis as Record<string, unknown>).FileReader === 'undefined') {
  class NodeFileReader {
    result: ArrayBuffer | string | null = null;
    onloadend: (() => void) | null = null;
    onerror: ((err: unknown) => void) | null = null;

    readAsArrayBuffer(blob: Blob) {
      blob
        .arrayBuffer()
        .then((buf) => {
          this.result = buf;
          this.onloadend?.();
        })
        .catch((err) => {
          this.onerror?.(err);
        });
    }

    readAsDataURL(blob: Blob) {
      blob
        .arrayBuffer()
        .then((buf) => {
          const b64 = Buffer.from(buf).toString('base64');
          this.result = `data:${blob.type || 'application/octet-stream'};base64,${b64}`;
          this.onloadend?.();
        })
        .catch((err) => {
          this.onerror?.(err);
        });
    }
  }
  (globalThis as Record<string, unknown>).FileReader = NodeFileReader;
}

/**
 * Converts any THREE.InstancedMesh in the hierarchy into a single merged static
 * THREE.Mesh (1 draw call, standard core glTF 2.0 geometry with no extension risk).
 */
function bakeInstancedMeshesToStatic(root: THREE.Object3D): void {
  const instancedList: THREE.InstancedMesh[] = [];
  root.traverse((obj) => {
    if ((obj as THREE.InstancedMesh).isInstancedMesh) {
      instancedList.push(obj as THREE.InstancedMesh);
    }
  });

  const mat4 = new THREE.Matrix4();
  for (const inst of instancedList) {
    const parent = inst.parent;
    if (!parent) continue;

    const baseGeo = inst.geometry.index ? inst.geometry.toNonIndexed() : inst.geometry.clone();
    if (!baseGeo.getAttribute('normal')) baseGeo.computeVertexNormals();
    if (!baseGeo.getAttribute('uv')) {
      const count = baseGeo.getAttribute('position').count;
      baseGeo.setAttribute('uv', new THREE.BufferAttribute(new Float32Array(count * 2), 2));
    }

    const clones: THREE.BufferGeometry[] = [];
    for (let i = 0; i < inst.count; i++) {
      inst.getMatrixAt(i, mat4);
      const g = baseGeo.clone();
      g.applyMatrix4(mat4);
      // Keep only position, normal, uv for clean merge
      for (const attrName of Object.keys(g.attributes)) {
        if (attrName !== 'position' && attrName !== 'normal' && attrName !== 'uv') {
          g.deleteAttribute(attrName);
        }
      }
      clones.push(g);
    }
    baseGeo.dispose();

    const merged = mergeGeometries(clones, false);
    clones.forEach((g) => g.dispose());

    if (merged) {
      const indexed = mergeVertices(merged, 1e-4);
      merged.dispose();
      const staticMesh = new THREE.Mesh(indexed, inst.material);
      staticMesh.name = inst.name || 'baked_instanced_array';
      staticMesh.position.copy(inst.position);
      staticMesh.rotation.copy(inst.rotation);
      staticMesh.scale.copy(inst.scale);
      staticMesh.castShadow = inst.castShadow;
      staticMesh.receiveShadow = inst.receiveShadow;
      staticMesh.userData = { ...inst.userData };
      parent.add(staticMesh);
      parent.remove(inst);
      inst.geometry.dispose();
    }
  }

  // Also weld duplicate vertices on non-indexed ExtrudeGeometry meshes to shrink GLB payloads
  root.traverse((obj) => {
    if ((obj as THREE.Mesh).isMesh) {
      const mesh = obj as THREE.Mesh;
      if (mesh.geometry && !mesh.geometry.index) {
        const welded = mergeVertices(mesh.geometry, 1e-4);
        mesh.geometry.dispose();
        mesh.geometry = welded;
      }
    }
  });
}

function countTriangles(root: THREE.Object3D): number {
  let tris = 0;
  root.traverse((obj) => {
    if ((obj as THREE.Mesh).isMesh) {
      const geo = (obj as THREE.Mesh).geometry;
      if (geo.index) tris += geo.index.count / 3;
      else if (geo.getAttribute('position')) tris += geo.getAttribute('position').count / 3;
    }
  });
  return Math.round(tris);
}

function collectMeshMappings(root: THREE.Object3D): Record<string, string> {
  const map: Record<string, string> = {};
  root.traverse((obj) => {
    if (obj.name && obj.name.startsWith('hw_') && typeof obj.userData.componentId === 'string') {
      map[obj.name] = obj.userData.componentId;
    }
  });
  return map;
}

function collectTeardownLayers(root: THREE.Object3D): string[] {
  const layers: string[] = [];
  root.traverse((obj) => {
    if (obj.name && obj.name.startsWith('td_')) {
      layers.push(obj.name);
    }
  });
  return layers;
}

interface ManifestAssetEntry {
  id: string;
  path: string;
  category: 'component' | 'board' | 'chassis';
  componentId: string;
  description: string;
  author: string;
  sourceUrl: string;
  license: string;
  redistributionPermissions: string;
  physicalReference: string;
  verifiedManufacturerModel: string | null;
  qualityClassification: 'verified-reference-based' | 'high-fidelity-internal' | 'educational-approximation';
  dimensionsMm: { w: number; h: number; d: number };
  coordinateSystem: string;
  triangles: number;
  bytes: number;
  textureResolutions: { ultra: string; high: string; medium: string; low: string };
  materialChannels: string[];
  preserveEmbeddedMaterials: boolean;
  meshToComponentMap: Record<string, string>;
  teardownLayers: string[];
  installationAnchors: string[];
  animationPivots: string[];
  knownLimitations: string;
  source: string;
}

const OUT_DIR = path.resolve(process.cwd(), 'public/models');

async function exportGlb(
  exporter: GLTFExporter,
  sceneRoot: THREE.Object3D,
  relPath: string
): Promise<{ bytes: number; triangles: number; meshMap: Record<string, string>; teardownLayers: string[] }> {
  bakeInstancedMeshesToStatic(sceneRoot);
  sceneRoot.updateMatrixWorld(true);

  const triangles = countTriangles(sceneRoot);
  const meshMap = collectMeshMappings(sceneRoot);
  const teardownLayers = collectTeardownLayers(sceneRoot);

  const glbBuffer = await new Promise<ArrayBuffer>((resolve, reject) => {
    exporter.parse(
      sceneRoot,
      (result) => {
        if (result instanceof ArrayBuffer) {
          resolve(result);
        } else {
          reject(new Error(`Expected binary ArrayBuffer for ${relPath}`));
        }
      },
      (err) => reject(err),
      { binary: true, onlyVisible: false }
    );
  });

  const absPath = path.join(OUT_DIR, relPath);
  fs.mkdirSync(path.dirname(absPath), { recursive: true });
  fs.writeFileSync(absPath, Buffer.from(glbBuffer));

  return { bytes: glbBuffer.byteLength, triangles, meshMap, teardownLayers };
}

async function main() {
  const mats = createExportMaterialPalette();
  const exporter = new GLTFExporter();
  const manifestEntries: ManifestAssetEntry[] = [];

  const tasks: Array<{
    id: string;
    relPath: string;
    category: 'component' | 'board' | 'chassis';
    componentId: string;
    description: string;
    physicalReference: string;
    dimensionsMm: { w: number; h: number; d: number };
    installationAnchors: string[];
    animationPivots: string[];
    knownLimitations: string;
    build: () => THREE.Object3D;
  }> = [
    // Individual Hardware Components
    {
      id: 'cpu_desktop',
      relPath: 'components/cpu_desktop.glb',
      category: 'component',
      componentId: 'cpu',
      description: 'Desktop LGA1700 CPU with removable educational cutaway IHS, internal silicon die, edge alignment notches, 20 SMD MLCCs, and underside gold LGA contact matrix.',
      physicalReference: 'Intel LGA1700 Desktop Processor (Wikimedia Core i7-12700K reference photo)',
      dimensionsMm: { w: 37.5, h: 4.4, d: 45.0 },
      installationAnchors: ['lga_socket_pin1_corner', 'ilm_clamp_ears'],
      animationPivots: ['td_cpu_ihs'],
      knownLimitations: 'Internally authored CAD-to-GLB geometry; IHS markings are educational rather than OEM trademarked photogrammetry.',
      build: () => buildRealisticCpu(mats, 'lga'),
    },
    {
      id: 'cpu_desktop_pga',
      relPath: 'components/cpu_desktop_pga.glb',
      category: 'component',
      componentId: 'cpu',
      description: 'Desktop PGA CPU with underside 180-pin gold Pin Grid Array, multi-chiplet internal CCD+IO dies under liftable educational IHS, and Pin-1 orientation triangle.',
      physicalReference: 'AMD AM4 PGA Processor Form Factor',
      dimensionsMm: { w: 40.0, h: 5.5, d: 40.0 },
      installationAnchors: ['pga_zif_pin1_corner'],
      animationPivots: ['td_cpu_ihs'],
      knownLimitations: 'Representative 14x14 gold pin grid density for real-time WebGL performance (real AM4 has 1,331 pins).',
      build: () => buildRealisticCpu(mats, 'pga'),
    },
    {
      id: 'cpu_mobile_bga',
      relPath: 'components/cpu_mobile_bga.glb',
      category: 'component',
      componentId: 'cpu',
      description: 'Laptop BGA mobile SoC package with dual exposed mirror silicon chiplets, 28 perimeter SMD decoupling capacitors, underside solder array, and teal organic substrate.',
      physicalReference: 'Modern Mobile x86_64 BGA Package',
      dimensionsMm: { w: 50.0, h: 2.1, d: 25.0 },
      installationAnchors: ['bga_solder_ball_footprint'],
      animationPivots: [],
      knownLimitations: 'Internally authored CAD geometry; permanent BGA solder balls represented via underside pad plane.',
      build: () => buildRealisticCpu(mats, 'bga'),
    },
    {
      id: 'ram_ddr5',
      relPath: 'components/ram_ddr5.glb',
      category: 'component',
      componentId: 'ram',
      description: 'DDR5 DIMM desktop memory module with separable anodized heatspreaders revealing 16 internal BGA DRAM ICs, central PMIC regulator, SMD skirt, and notched 288-pin gold edge fingers.',
      physicalReference: 'JEDEC 288-Pin DDR5 UDIMM + SK Hynix DDR5 reference photo',
      dimensionsMm: { w: 133.35, h: 42.0, d: 7.5 },
      installationAnchors: ['dimm_key_notch_ddr5', 'side_retention_latches'],
      animationPivots: ['td_ram_spreader_l', 'td_ram_spreader_r', 'td_ram_spine'],
      knownLimitations: 'Internally authored CAD-to-GLB; thermal pads between DRAM ICs and spreaders are omitted.',
      build: () => buildRealisticRamStick(mats, true, false),
    },
    {
      id: 'ram_ddr5_bare',
      relPath: 'components/ram_ddr5_bare.glb',
      category: 'component',
      componentId: 'ram',
      description: 'Bare-PCB JEDEC DDR5 desktop memory module without heatspreader, exposing 16 BGA DRAM ICs, onboard PMIC + inductors, SMD capacitors, and 288-pin notched gold contacts.',
      physicalReference: 'SK Hynix Bare-PCB DDR5 UDIMM (Wikimedia reference photo)',
      dimensionsMm: { w: 133.35, h: 31.25, d: 3.8 },
      installationAnchors: ['dimm_key_notch_ddr5', 'side_retention_latches'],
      animationPivots: [],
      knownLimitations: 'Internally authored CAD-to-GLB educational PCB representation.',
      build: () => buildRealisticRamStick(mats, true, true),
    },
    {
      id: 'ram_ddr4',
      relPath: 'components/ram_ddr4.glb',
      category: 'component',
      componentId: 'ram',
      description: 'DDR4 DIMM desktop memory module with separable heatspreaders, internal DRAM ICs, SMD skirt, and offset DDR4 keying notch.',
      physicalReference: 'JEDEC 288-Pin DDR4 UDIMM',
      dimensionsMm: { w: 133.35, h: 39.0, d: 7.2 },
      installationAnchors: ['dimm_key_notch_ddr4', 'side_retention_latches'],
      animationPivots: ['td_ram_spreader_l', 'td_ram_spreader_r', 'td_ram_spine'],
      knownLimitations: 'Internally authored CAD-to-GLB geometry.',
      build: () => buildRealisticRamStick(mats, false, false),
    },
    {
      id: 'ram_sodimm',
      relPath: 'components/ram_sodimm.glb',
      category: 'component',
      componentId: 'sodimm',
      description: 'Laptop 262-pin SO-DIMM memory module with 8 BGA DRAM ICs, PMIC + power inductor, 14 SMD capacitors, side retention cutouts, and notched gold edge fingers.',
      physicalReference: 'JEDEC 262-Pin DDR5 SO-DIMM',
      dimensionsMm: { w: 69.6, h: 3.8, d: 30.0 },
      installationAnchors: ['sodimm_30deg_edge', 'side_clip_notches'],
      animationPivots: [],
      knownLimitations: 'Internally authored CAD-to-GLB geometry.',
      build: () => buildRealisticSoDimm(mats),
    },
    {
      id: 'gpu_triple_fan',
      relPath: 'components/gpu_triple_fan.glb',
      category: 'component',
      componentId: 'gpu',
      description: '4-layer teardown triple-fan GPU: separable CNC backplate with rear X-clamp, PCB with central mirror GPU silicon die + 12 GDDR6X VRAM ICs + 14 VRM chokes, 36-fin copper-heatpipe heatsink, and sculpted triple-fan shroud.',
      physicalReference: 'Modern 2.5–3 Slot Triple-Fan PCIe 4.0 x16 GPU (Wikimedia RX 7900 XTX reference)',
      dimensionsMm: { w: 304.0, h: 61.0, d: 137.0 },
      installationAnchors: ['pcie_x16_edge_connector', 'rear_io_bracket_screws', 'power_12v_2x6'],
      animationPivots: ['td_gpu_backplate', 'td_gpu_heatsink', 'td_gpu_shroud'],
      knownLimitations: 'Internally authored multi-layer CAD-to-GLB; not a photogrammetric scan of a specific OEM card.',
      build: () => buildRealisticGpu(mats),
    },
    {
      id: 'nvme_m2_2280',
      relPath: 'components/nvme_m2_2280.glb',
      category: 'component',
      componentId: 'nvme_ssd',
      description: 'M.2 2280 PCIe 4.0 NVMe SSD with M-key gold pins, silver controller + DRAM cache + dual NAND flash packages, SMD resistor array, liftable graphene thermal shield, and mounting screw.',
      physicalReference: 'PCI-SIG M.2 2280 M-Key NVMe SSD (Wikimedia reference photo)',
      dimensionsMm: { w: 80.0, h: 2.3, d: 22.0 },
      installationAnchors: ['m2_mkey_edge', 'm2_2280_standoff_semicircle'],
      animationPivots: ['td_nvme_shield'],
      knownLimitations: 'Internally authored CAD-to-GLB geometry.',
      build: () => buildRealisticNvmeSsd(mats),
    },
    {
      id: 'sata_ssd_25',
      relPath: 'components/sata_ssd_25.glb',
      category: 'component',
      componentId: 'sata_ssd',
      description: '2.5-inch SATA III solid-state drive in chamfered aluminum enclosure with M3 side mounting holes and L-shaped 7-pin data + 15-pin power edge connectors.',
      physicalReference: 'SFF-8223 2.5-inch 7mm SATA SSD',
      dimensionsMm: { w: 69.85, h: 7.0, d: 100.0 },
      installationAnchors: ['sata_7pin_data', 'sata_15pin_power', 'm3_side_mounts'],
      animationPivots: [],
      knownLimitations: 'Internally authored CAD-to-GLB geometry.',
      build: () => buildRealisticSataSsd(mats),
    },
    {
      id: 'hdd_35',
      relPath: 'components/hdd_35.glb',
      category: 'component',
      componentId: 'hdd',
      description: '3.5-inch mechanical HDD with educational cutaway layers: liftable stainless top cover + Torx screws, dual mirror magnetic platters, spindle clamp, voice-coil actuator arm + read/write head, and separable underside controller PCB.',
      physicalReference: 'SFF-8301 3.5-inch Desktop HDD + Wikimedia internal actuator/platter photo',
      dimensionsMm: { w: 101.6, h: 26.1, d: 147.0 },
      installationAnchors: ['sata_7pin_data', 'sata_15pin_power'],
      animationPivots: ['td_hdd_cover', 'td_hdd_platters', 'td_hdd_actuator', 'td_hdd_pcb'],
      knownLimitations: 'Educational internal cutaway only (real HDDs are factory-sealed cleanroom assemblies).',
      build: () => buildRealisticHdd(mats),
    },
    {
      id: 'psu_modular',
      relPath: 'components/psu_modular.glb',
      category: 'component',
      componentId: 'psu',
      description: '850W 80+ Gold fully modular ATX 3.1 power supply with concentric steel wire fan guard over 135mm intake fan, silkscreened modular connector panel, rear C14 AC inlet, rocker switch, and honeycomb exhaust.',
      physicalReference: 'ATX 3.1 Fully Modular PSU (Wikimedia modular PSU reference photo)',
      dimensionsMm: { w: 150.0, h: 86.0, d: 160.0 },
      installationAnchors: ['rear_4screw_flange', 'modular_output_panel'],
      animationPivots: [],
      knownLimitations: 'Factory-sealed high-voltage enclosure; internal primary transformer/capacitors are intentionally omitted for safety.',
      build: () => buildRealisticPsu(mats),
    },
    {
      id: 'cooler_dual_tower',
      relPath: 'components/cooler_dual_tower.glb',
      category: 'component',
      componentId: 'cpu_cooler',
      description: 'Dual-tower CPU air cooler with machined copper coldplate, spring-screw mounting bar, 6 sintered copper U-heatpipes, dual 26-fin aluminum towers, wire clips, and twin 120mm PWM fans.',
      physicalReference: 'Dual-Tower 6-Heatpipe 120mm Air Cooler',
      dimensionsMm: { w: 125.0, h: 158.0, d: 135.0 },
      installationAnchors: ['cpu_coldplate_center', 'mounting_crossbar_screws'],
      animationPivots: [],
      knownLimitations: 'Internally authored CAD-to-GLB geometry.',
      build: () => buildRealisticAirCooler(mats),
    },
    {
      id: 'cooler_aio_240',
      relPath: 'components/cooler_aio_240.glb',
      category: 'component',
      componentId: 'cpu_cooler',
      description: '240mm All-In-One liquid cooler with machined pump block, copper coldplate, 4-arm bracket, braided coolant tubes with compression fittings, 32-fin radiator, and dual 120mm PWM fans.',
      physicalReference: '240mm Sealed AIO Liquid Cooler',
      dimensionsMm: { w: 277.0, h: 52.0, d: 120.0 },
      installationAnchors: ['pump_coldplate_center', 'top_240mm_radiator_mount'],
      animationPivots: [],
      knownLimitations: 'Internally authored CAD-to-GLB; flexible tubes are static baked splines.',
      build: () => buildRealisticAioCooler(mats),
    },
    {
      id: 'case_fan_120',
      relPath: 'components/case_fan_120.glb',
      category: 'component',
      componentId: 'case_fans',
      description: '120mm high-static-pressure PWM case fan with circular-bore chamfered frame, rubber anti-vibration corners, 4 stator struts, and 9 swept airfoil blades.',
      physicalReference: 'Standard 120 × 120 × 25 mm PWM Fan',
      dimensionsMm: { w: 120.0, h: 120.0, d: 25.0 },
      installationAnchors: ['105mm_corner_mount_holes'],
      animationPivots: [],
      knownLimitations: 'Internally authored CAD-to-GLB geometry.',
      build: () => buildRealisticCaseFan(mats, 0.96),
    },
    {
      id: 'wifi_m2_2230',
      relPath: 'components/wifi_m2_2230.glb',
      category: 'component',
      componentId: 'wifi_card',
      description: 'M.2 2230 Wi-Fi 6E / Bluetooth CNVi module with EMI shield can, A+E key gold contacts, and dual MHF4 micro-coax antenna snaps.',
      physicalReference: 'Intel AX210 / M.2 2230 A+E Key Wireless Card',
      dimensionsMm: { w: 22.0, h: 2.4, d: 30.0 },
      installationAnchors: ['m2_ae_key_edge', 'mhf4_main_aux_snaps'],
      animationPivots: [],
      knownLimitations: 'Internally authored CAD-to-GLB geometry.',
      build: () => buildRealisticWifiCard(mats),
    },
    {
      id: 'laptop_battery',
      relPath: 'components/laptop_battery.glb',
      category: 'component',
      componentId: 'laptop_battery',
      description: 'Multi-cell 72Wh internal Lithium-Polymer laptop battery pack with segmented matte pouches, specification label, brass screw mounting tabs, and multi-wire JST harness.',
      physicalReference: '4-Cell 72Wh Internal Li-Polymer Notebook Battery',
      dimensionsMm: { w: 275.0, h: 7.5, d: 82.0 },
      installationAnchors: ['battery_jst_header', 'chassis_screw_tabs'],
      animationPivots: [],
      knownLimitations: 'Factory-sealed pouch pack; internal lithium cells intentionally not modeled as user-openable.',
      build: () => buildRealisticLaptopBattery(mats),
    },
    {
      id: 'laptop_cooling_dual',
      relPath: 'components/laptop_cooling_dual.glb',
      category: 'component',
      componentId: 'laptop_cooling',
      description: 'Dual-blower gaming laptop thermal module with triple flattened sintered copper heatpipes, CPU+GPU coldplates with X-spring brackets, open-aperture 28-blade radial blowers, and 28-fin copper exhaust stacks.',
      physicalReference: 'Dual-Fan Performance Laptop Thermal Assembly',
      dimensionsMm: { w: 265.0, h: 12.0, d: 105.0 },
      installationAnchors: ['cpu_die_coldplate', 'gpu_die_coldplate'],
      animationPivots: [],
      knownLimitations: 'Internally authored CAD-to-GLB geometry.',
      build: () => buildRealisticLaptopCooling(mats, true),
    },
    {
      id: 'laptop_cooling_single',
      relPath: 'components/laptop_cooling_single.glb',
      category: 'component',
      componentId: 'laptop_cooling',
      description: 'Single-blower business/ultrabook laptop cooling assembly with dual flattened copper heatpipes, X-spring coldplate, open-aperture 28-blade radial blower, and copper exhaust fin stack.',
      physicalReference: 'Single-Blower Business Laptop Thermal Module (Wikimedia ThinkPad teardown reference)',
      dimensionsMm: { w: 215.0, h: 10.5, d: 90.0 },
      installationAnchors: ['cpu_die_coldplate'],
      animationPivots: [],
      knownLimitations: 'Internally authored CAD-to-GLB geometry.',
      build: () => buildRealisticLaptopCooling(mats, false),
    },

    // Motherboards (ATX, Micro-ATX, Mini-ITX)
    {
      id: 'motherboard_atx',
      relPath: 'boards/motherboard_atx.glb',
      category: 'board',
      componentId: 'motherboard',
      description: 'Full ATX motherboard with CNC-milled VRM heatsinks + heatpipe, 13 ferrite chokes, LGA ILM socket + lever, 4 DIMM slots, 3 PCIe slots, dual M.2 with armor, isolated audio EMI can + 6 gold audio caps, POST debug LED, 6 SATA ports, and rear I/O stack.',
      physicalReference: 'Standard ATX 305 × 244 mm Motherboard (Wikimedia ASUS ROG Strix Z390-F reference)',
      dimensionsMm: { w: 244.0, h: 42.0, d: 305.0 },
      installationAnchors: ['9x_atx_standoffs', 'cpu_socket', 'dimm_a2_b2', 'pcie_x16_primary', 'm2_primary'],
      animationPivots: [],
      knownLimitations: 'Internally authored CAD-to-GLB with procedural silkscreen & trace maps rather than photogrammetric scan.',
      build: () => buildRealisticMotherboard(mats, 'ATX', true),
    },
    {
      id: 'motherboard_matx',
      relPath: 'boards/motherboard_matx.glb',
      category: 'board',
      componentId: 'motherboard',
      description: 'Micro-ATX compact motherboard with CNC multi-fin VRM cooling + heatpipe, 4 DIMM slots, dual PCIe slots, dual M.2 slots with armor, isolated gold audio caps, POST debug LED, 4 SATA ports, and rear I/O stack.',
      physicalReference: 'Standard Micro-ATX 244 × 244 mm Form Factor',
      dimensionsMm: { w: 244.0, h: 42.0, d: 244.0 },
      installationAnchors: ['8x_matx_standoffs', 'cpu_socket', 'dimm_a2_b2', 'pcie_x16_primary'],
      animationPivots: [],
      knownLimitations: 'Internally authored CAD-to-GLB geometry.',
      build: () => buildRealisticMotherboard(mats, 'Micro-ATX', true),
    },
    {
      id: 'motherboard_itx',
      relPath: 'boards/motherboard_itx.glb',
      category: 'board',
      componentId: 'motherboard',
      description: 'Mini-ITX high-density SFF motherboard with CNC multi-fin VRM array, 2 DIMM slots, single steel-armored PCIe x16 slot, M.2 NVMe, gold audio capacitors, POST debug LED, 2 SATA ports, and rear I/O stack.',
      physicalReference: 'Standard Mini-ITX 170 × 170 mm Form Factor',
      dimensionsMm: { w: 170.0, h: 42.0, d: 170.0 },
      installationAnchors: ['4x_itx_standoffs', 'cpu_socket', 'dimm_a1_b1', 'pcie_x16_primary'],
      animationPivots: [],
      knownLimitations: 'Internally authored CAD-to-GLB geometry.',
      build: () => buildRealisticMotherboard(mats, 'Mini-ITX', true),
    },

    // Chassis & Laptop Unibody Assemblies
    {
      id: 'desktop_mid_tower',
      relPath: 'chassis/desktop_mid_tower.glb',
      category: 'chassis',
      componentId: 'pc_case',
      description: 'Mid-Tower airflow desktop chassis with top Front I/O console, open rear motherboard I/O & PSU cutouts, 7 PCIe brackets with thumbscrews, front mesh bezel, cable routing bar with rubber grommets, PSU shroud cutout, and removable tempered glass panel.',
      physicalReference: 'Standard ATX Mid-Tower Case (Wikimedia ATX case interior & rear photos)',
      dimensionsMm: { w: 215.0, h: 465.0, d: 450.0 },
      installationAnchors: ['atx_motherboard_tray', 'bottom_psu_shroud', 'front_3x120_fans', 'rear_120_fan'],
      animationPivots: ['hw_pc_case_panel'],
      knownLimitations: 'Internally authored CAD-to-GLB airflow chassis; not a licensed OEM case scan.',
      build: () => {
        const { shellGroup, sidePanelGroup } = buildRealisticDesktopChassis(mats);
        shellGroup.name = 'hw_pc_case_shell';
        shellGroup.userData.isChassisShell = true;
        sidePanelGroup.name = 'hw_pc_case_panel';
        sidePanelGroup.userData.isRemovablePanel = true;
        const container = new THREE.Group();
        container.name = 'desktop_mid_tower_root';
        container.add(shellGroup, sidePanelGroup);
        return container;
      },
    },
    ...(['business', 'gaming', 'ultrabook'] as const).map((profile) => ({
      id: `laptop_${profile}`,
      relPath: `chassis/laptop_${profile}.glb`,
      category: 'chassis' as const,
      componentId: 'front_panel',
      description: `Bead-blasted CNC-machined ${profile} laptop unibody assembly with profile-specific styling, 78-key beveled keyboard, laser-drilled CNC speaker grilles, fingerprint power ring, irregular stepped internal motherboard with EMI cans, ZIF ribbons, eDP & Wi-Fi coax leads, speaker chambers, and 10-screw Torx bottom cover.`,
      physicalReference: `15-inch ${profile} Laptop Architecture (Wikimedia ThinkPad T470 & X220 teardown reference)`,
      dimensionsMm:
        profile === 'gaming'
          ? { w: 368.0, h: 23.5, d: 284.0 }
          : profile === 'ultrabook'
            ? { w: 336.0, h: 14.2, d: 236.0 }
            : { w: 356.0, h: 18.8, d: 258.0 },
      installationAnchors: ['lid_hinge_pivot', 'bottom_cover_10x_torx', 'internal_mobo_tray'],
      animationPivots: ['hw_laptop_lid_pivot', 'hw_laptop_bottom'],
      knownLimitations: 'Internally authored multi-part CAD-to-GLB chassis; not a licensed OEM CAD export.',
      build: () => {
        const parts = buildRealisticLaptopChassisParts(mats, profile);
        parts.deckGroup.name = 'hw_laptop_deck';
        parts.deckGroup.userData.isChassisShell = true;
        parts.lidPivot.name = 'hw_laptop_lid_pivot';
        parts.lidGroup.name = 'hw_laptop_lid';
        parts.internalMotherboardGroup.name = 'hw_laptop_board';
        parts.bottomCoverGroup.name = 'hw_laptop_bottom';
        parts.bottomCoverGroup.userData.isRemovablePanel = true;
        const container = new THREE.Group();
        container.name = `laptop_${profile}_root`;
        container.userData.dims = parts.dims;
        container.add(
          parts.deckGroup,
          parts.lidPivot,
          parts.internalMotherboardGroup,
          parts.bottomCoverGroup
        );
        return container;
      },
    })),
  ];

  let totalBytes = 0;
  let totalTris = 0;

  for (const t of tasks) {
    const obj = t.build();
    const { bytes, triangles, meshMap, teardownLayers } = await exportGlb(exporter, obj, t.relPath);
    totalBytes += bytes;
    totalTris += triangles;

    manifestEntries.push({
      id: t.id,
      path: `/models/${t.relPath}`,
      category: t.category,
      componentId: t.componentId,
      description: t.description,
      author: 'HardwareLab 3D CAD Pipeline (Original Educational Asset)',
      sourceUrl: 'local://scripts/generateGlbAssets.ts',
      license: 'CC0-1.0',
      redistributionPermissions: 'Permitted without restriction (CC0 1.0 Public Domain Dedication)',
      physicalReference: t.physicalReference,
      verifiedManufacturerModel: null,
      qualityClassification: 'high-fidelity-internal',
      dimensionsMm: t.dimensionsMm,
      coordinateSystem: 'Right-handed Y-up, 1 scene unit = 100mm (0.1m)',
      triangles,
      bytes,
      textureResolutions: {
        ultra: '2048px PCB / 512px micro-surfaces / 16x Aniso',
        high: '1024px PCB / 512px micro-surfaces / 8x Aniso',
        medium: '1024px PCB / 512px micro-surfaces / 4x Aniso',
        low: '512px PCB / 256px micro-surfaces / 1x Aniso',
      },
      materialChannels: ['baseColor', 'normal', 'roughness', 'metalness', 'ambientOcclusion'],
      preserveEmbeddedMaterials: false,
      meshToComponentMap: meshMap,
      teardownLayers,
      installationAnchors: t.installationAnchors,
      animationPivots: t.animationPivots,
      knownLimitations: t.knownLimitations,
      source: 'scripts/generateGlbAssets.ts + src/three/builders/cadHardwareModels.ts',
    });

    // Free temporary geometry
    obj.traverse((child) => {
      if ((child as THREE.Mesh).isMesh) {
        (child as THREE.Mesh).geometry?.dispose();
      }
    });
  }

  const manifest = {
    schemaVersion: '2.0.0',
    generator: 'HardwareLab 3D CAD-to-GLB Asset Pipeline',
    generatedAt: new Date().toISOString(),
    environmentHdri: {
      path: '/env/studio_small_09_1k.hdr',
      sourceUrl: 'https://polyhaven.com/a/studio_small_09',
      downloadUrl: 'https://dl.polyhaven.org/file/ph-assets/HDRIs/hdr/1k/studio_small_09_1k.hdr',
      author: 'Sergej Majboroda (Poly Haven)',
      license: 'CC0-1.0',
    },
    notes:
      'Honest Asset Audit: All 26 bundled .glb files are internally authored, high-detail CAD-sculpted educational glTF 2.0 assets classified as "high-fidelity-internal" (NOT externally scanned OEM photogrammetry; verifiedManufacturerModel is explicitly null). Runtime lighting uses a genuine Poly Haven CC0 studio HDRI (/env/studio_small_09_1k.hdr) via RGBELoader + PMREMGenerator, and real hardware reference photography is sourced from Wikimedia Commons under verified CC0/CC-BY/CC-BY-SA licenses (/public/reference-photos/manifest.json). External Blender/CC0 .glb files with embedded PBR textures can drop directly into /public/models/ with preserveEmbeddedMaterials: true.',
    summary: {
      assetCount: manifestEntries.length,
      totalTriangles: totalTris,
      totalBytes,
      totalKilobytes: Math.round(totalBytes / 1024),
      classificationCounts: {
        'verified-reference-based': 0,
        'high-fidelity-internal': manifestEntries.length,
        'educational-approximation': 0,
      },
    },
    assets: manifestEntries,
  };

  fs.writeFileSync(path.join(OUT_DIR, 'manifest.json'), JSON.stringify(manifest, null, 2), 'utf8');
  console.log(
    `Generated ${manifestEntries.length} GLB hardware assets (${Math.round(totalBytes / 1024)} KB total, ${totalTris.toLocaleString()} triangles) in public/models/ (Manifest v2.0.0)`
  );
}

main().catch((err) => {
  console.error('Failed to generate GLB assets:', err);
  process.exit(1);
});
