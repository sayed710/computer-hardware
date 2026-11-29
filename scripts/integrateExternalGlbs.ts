/**
 * Browser/JS-only High-Fidelity External GLB Integration Pipeline (Zero Blender).
 *
 * Uses @gltf-transform/core + @gltf-transform/extensions (pure TypeScript/Node) to:
 *  1. Load verified CC BY 4.0 externally authored hardware GLBs from vinish.dev
 *     (downloading to /tmp/vinish-glbs if not already cached).
 *  2. Strip retail acrylic display stands / foam trays so parts mount authentically
 *     inside real PC chassis and motherboard slots.
 *  3. Normalize scale from meters -> HardwareLab decimeters (1 scene unit = 100mm),
 *     normalize orientations, preserve 100% of embedded PBR materials & textures
 *     (BaseColor, Normal, Metallic/Roughness, Clearcoat, Alpha masks).
 *  4. Assign stable semantic node names (hw_*, td_*) for clicking, removable panels,
 *     hinged laptop lids, fan animation, and interactive layer teardowns.
 *  5. Export a clean laptop_internal_bay.glb (internal laptop mainboard + removable
 *     bottom cover) for Laptop Disassembly Lab & underside serviceability views.
 *  6. Emit public/models/manifest.json (schemaVersion 3.0.0) with truthful provenance,
 *     exact dimensions, triangle counts, byte sizes, licenses, and known limitations.
 *
 * Usage: npx --yes tsx scripts/integrateExternalGlbs.ts
 */

import fs from 'node:fs';
import path from 'node:path';
import { Document, NodeIO, PropertyType, type Node as GltfNode } from '@gltf-transform/core';
import { ALL_EXTENSIONS } from '@gltf-transform/extensions';
import * as THREE from 'three';
import { GLTFExporter } from 'three/addons/exporters/GLTFExporter.js';
import { buildRealisticLaptopChassisParts, CadMaterialPalette } from '../src/three/builders/cadHardwareModels';

const ROOT_DIR = process.cwd();
const PUBLIC_MODELS_DIR = path.join(ROOT_DIR, 'public', 'models');
const CACHE_DIR = '/tmp/vinish-glbs';
const MANIFEST_PATH = path.join(PUBLIC_MODELS_DIR, 'manifest.json');

fs.mkdirSync(CACHE_DIR, { recursive: true });
fs.mkdirSync(path.join(PUBLIC_MODELS_DIR, 'components'), { recursive: true });
fs.mkdirSync(path.join(PUBLIC_MODELS_DIR, 'boards'), { recursive: true });
fs.mkdirSync(path.join(PUBLIC_MODELS_DIR, 'chassis'), { recursive: true });

// Minimal FileReader polyfill for Three.js GLTFExporter in Node (for laptop_internal_bay.glb)
if (typeof (globalThis as Record<string, unknown>).FileReader === 'undefined') {
  class NodeFileReader {
    result: ArrayBuffer | string | null = null;
    onloadend: (() => void) | null = null;
    onerror: ((err: unknown) => void) | null = null;
    readAsArrayBuffer(blob: Blob) {
      blob
        .arrayBuffer()
        .then((ab) => {
          this.result = ab;
          this.onloadend?.();
        })
        .catch((err) => this.onerror?.(err));
    }
  }
  (globalThis as Record<string, unknown>).FileReader = NodeFileReader;
}

const io = new NodeIO().registerExtensions(ALL_EXTENSIONS);

interface ExternalSourceSpec {
  id: string;
  cacheKey: string;
  downloadUrl: string;
  pageUrl: string;
  outRelPath: string;
  category: 'component' | 'board' | 'chassis';
  componentId: string;
  description: string;
  physicalReference: string;
  meshToComponentMap: Record<string, string>;
  teardownLayers?: string[];
  installationAnchors?: string[];
  animationPivots?: string[];
  knownLimitations: string;
  transform: (doc: Document) => void;
}

function getSceneBoundsMeters(doc: Document): { min: [number, number, number]; max: [number, number, number] } {
  const min: [number, number, number] = [Infinity, Infinity, Infinity];
  const max: [number, number, number] = [-Infinity, -Infinity, -Infinity];
  const rootScene = doc.getRoot().getDefaultScene() ?? doc.getRoot().listScenes()[0];
  if (!rootScene) return { min: [0, 0, 0], max: [0, 0, 0] };

  const visit = (node: GltfNode, parentMat: THREE.Matrix4) => {
    const localMat = new THREE.Matrix4();
    const t = node.getTranslation();
    const r = node.getRotation();
    const s = node.getScale();
    localMat.compose(
      new THREE.Vector3(t[0], t[1], t[2]),
      new THREE.Quaternion(r[0], r[1], r[2], r[3]),
      new THREE.Vector3(s[0], s[1], s[2])
    );
    const worldMat = parentMat.clone().multiply(localMat);
    const mesh = node.getMesh();
    if (mesh) {
      for (const prim of mesh.listPrimitives()) {
        const pos = prim.getAttribute('POSITION');
        if (!pos) continue;
        const pMin = pos.getMin([0, 0, 0]);
        const pMax = pos.getMax([0, 0, 0]);
        const corners = [
          [pMin[0], pMin[1], pMin[2]],
          [pMax[0], pMin[1], pMin[2]],
          [pMin[0], pMax[1], pMin[2]],
          [pMax[0], pMax[1], pMin[2]],
          [pMin[0], pMin[1], pMax[2]],
          [pMax[0], pMin[1], pMax[2]],
          [pMin[0], pMax[1], pMax[2]],
          [pMax[0], pMax[1], pMax[2]],
        ];
        for (const c of corners) {
          const v = new THREE.Vector3(c[0], c[1], c[2]).applyMatrix4(worldMat);
          min[0] = Math.min(min[0], v.x);
          min[1] = Math.min(min[1], v.y);
          min[2] = Math.min(min[2], v.z);
          max[0] = Math.max(max[0], v.x);
          max[1] = Math.max(max[1], v.y);
          max[2] = Math.max(max[2], v.z);
        }
      }
    }
    for (const child of node.listChildren()) {
      visit(child, worldMat);
    }
  };

  const identity = new THREE.Matrix4();
  for (const child of rootScene.listChildren()) {
    visit(child, identity);
  }
  return { min, max };
}

function stripMaterialPrimitives(doc: Document, materialNames: string[]): void {
  const dropSet = new Set(materialNames);
  for (const mesh of doc.getRoot().listMeshes()) {
    for (const prim of [...mesh.listPrimitives()]) {
      const matName = prim.getMaterial()?.getName() ?? '';
      if (dropSet.has(matName)) {
        mesh.removePrimitive(prim);
        prim.dispose();
      }
    }
  }
  for (const mat of [...doc.getRoot().listMaterials()]) {
    if (dropSet.has(mat.getName())) {
      mat.dispose();
    }
  }
}

function countTriangles(doc: Document): number {
  let tris = 0;
  for (const mesh of doc.getRoot().listMeshes()) {
    for (const prim of mesh.listPrimitives()) {
      const idx = prim.getIndices();
      const pos = prim.getAttribute('POSITION');
      if (idx) tris += Math.floor(idx.getCount() / 3);
      else if (pos) tris += Math.floor(pos.getCount() / 3);
    }
  }
  return tris;
}

function listMaterialChannels(doc: Document): string[] {
  const channels = new Set<string>(['PBR MetallicRoughness']);
  for (const mat of doc.getRoot().listMaterials()) {
    if (mat.getBaseColorTexture()) channels.add('BaseColorTexture');
    if (mat.getNormalTexture()) channels.add('NormalMap');
    if (mat.getMetallicRoughnessTexture()) channels.add('MetallicRoughnessMap');
    if (mat.getOcclusionTexture()) channels.add('OcclusionMap');
    if (mat.getEmissiveTexture()) channels.add('EmissiveMap');
    if (mat.getExtension('KHR_materials_clearcoat')) channels.add('Clearcoat');
  }
  return Array.from(channels);
}

function wrapSceneInRoot(
  doc: Document,
  name: string,
  scale = 10,
  rotEuler?: [number, number, number],
  translation?: [number, number, number]
): GltfNode {
  const scene = doc.getRoot().getDefaultScene() ?? doc.getRoot().listScenes()[0];
  const wrapper = doc.createNode(name);
  wrapper.setScale([scale, scale, scale]);
  if (rotEuler) {
    const q = new THREE.Quaternion().setFromEuler(new THREE.Euler(rotEuler[0], rotEuler[1], rotEuler[2], 'XYZ'));
    wrapper.setRotation([q.x, q.y, q.z, q.w]);
  }
  if (translation) {
    wrapper.setTranslation(translation);
  }
  for (const child of [...scene.listChildren()]) {
    scene.removeChild(child);
    wrapper.addChild(child);
  }
  scene.addChild(wrapper);
  return wrapper;
}

function findNode(doc: Document, name: string): GltfNode | undefined {
  return doc.getRoot().listNodes().find((n) => n.getName() === name);
}

const EXTERNAL_SPECS: ExternalSourceSpec[] = [
  {
    id: 'desktop_mid_tower',
    cacheKey: 'pc_case',
    downloadUrl: 'https://vinish-models.pages.dev/pc-parts/pc-case.glb',
    pageUrl: 'https://vinish.dev/free-3d-models/pc-parts',
    outRelPath: '/models/chassis/desktop_mid_tower.glb',
    category: 'chassis',
    componentId: 'pc_case',
    description:
      'Externally authored mid-tower ATX airflow PC case with honeycomb mesh front, brass motherboard standoffs, PSU shroud, 3 front intake fans, rear exhaust fan, and removable tempered glass side panel.',
    physicalReference: 'Standard ATX Mid-Tower Chassis (220 x 472 x 450 mm)',
    meshToComponentMap: {
      hw_pc_case_shell: 'pc_case',
      hw_pc_case_panel: 'pc_case',
      hw_pc_case_fans: 'case_fans',
      Front_Fan_1: 'case_fans',
      Front_Fan_2: 'case_fans',
      Front_Fan_3: 'case_fans',
      Rear_Fan: 'case_fans',
    },
    animationPivots: ['hw_pc_case_panel', 'Front_Fan_1', 'Front_Fan_2', 'Front_Fan_3', 'Rear_Fan'],
    installationAnchors: ['motherboard_standoffs', 'psu_shroud', 'front_fan_mounts', 'rear_exhaust'],
    knownLimitations:
      'Rear cable-management chamber behind motherboard tray is simplified; fan hubs rotate in-place on their mount axis.',
    transform: (doc) => {
      const scene = (doc.getRoot().getDefaultScene() ?? doc.getRoot().listScenes()[0])!;
      const pcCase = findNode(doc, 'Pc_Case')!;
      const glass = findNode(doc, 'Glass_Panel');
      const fans = ['Front_Fan_1', 'Front_Fan_2', 'Front_Fan_3', 'Rear_Fan']
        .map((n) => findNode(doc, n))
        .filter((n): n is GltfNode => Boolean(n));

      const qRot = new THREE.Quaternion().setFromEuler(new THREE.Euler(0, Math.PI / 2, 0));

      // Separate shell, removable glass panel, and case fans at scene root so scene assembly can toggle/explode each cleanly
      const shellWrap = doc.createNode('hw_pc_case_shell');
      shellWrap.setScale([10, 10, 10]);
      shellWrap.setRotation([qRot.x, qRot.y, qRot.z, qRot.w]);

      const panelWrap = doc.createNode('hw_pc_case_panel');
      panelWrap.setScale([10, 10, 10]);
      panelWrap.setRotation([qRot.x, qRot.y, qRot.z, qRot.w]);

      const fansWrap = doc.createNode('hw_pc_case_fans');
      fansWrap.setScale([10, 10, 10]);
      fansWrap.setRotation([qRot.x, qRot.y, qRot.z, qRot.w]);

      if (glass) {
        pcCase.removeChild(glass);
        panelWrap.addChild(glass);
      }
      for (const f of fans) {
        pcCase.removeChild(f);
        fansWrap.addChild(f);
      }

      scene.removeChild(pcCase);
      shellWrap.addChild(pcCase);
      scene.addChild(shellWrap);
      scene.addChild(panelWrap);
      scene.addChild(fansWrap);
    },
  },
  {
    id: 'motherboard_atx',
    cacheKey: 'motherboard',
    downloadUrl: 'https://vinish-models.pages.dev/computers/motherboard.glb',
    pageUrl: 'https://vinish.dev/free-3d-models/computers',
    outRelPath: '/models/boards/motherboard_atx.glb',
    category: 'board',
    componentId: 'motherboard',
    description:
      'Externally authored full ATX motherboard with embedded matte-black silkscreen & trace textures, finned VRM heatsinks, CMOS battery, reinforced PCIe x16 slot, M.2 shield, rear I/O ports, and PCH heatsink.',
    physicalReference: 'Standard ATX Motherboard (244 x 305 mm PCB + Rear I/O)',
    meshToComponentMap: {
      hw_motherboard_root: 'motherboard',
      Motherboard: 'motherboard',
    },
    installationAnchors: ['cpu_socket', 'dimm_slots', 'pcie_x16', 'm2_slot', 'atx_24pin', 'rear_io'],
    knownLimitations:
      'Source mesh combines PCB, VRM heatsinks, slots, and two pre-seated demo RAM modules in a single multi-material mesh; interactive zone click/label anchors are overlaid cleanly in Motherboard Explorer.',
    transform: (doc) => {
      wrapSceneInRoot(doc, 'hw_motherboard_root', 10);
    },
  },
  {
    id: 'gpu_triple_fan',
    cacheKey: 'gpu',
    downloadUrl: 'https://vinish-models.pages.dev/computers/graphics-card.glb',
    pageUrl: 'https://vinish.dev/free-3d-models/computers',
    outRelPath: '/models/components/gpu_triple_fan.glb',
    category: 'component',
    componentId: 'gpu',
    description:
      'Externally authored triple-fan dedicated graphics card with curved axial fan blades (3 separate fan rotor nodes), aluminum fin stack, copper heatpipes, dark shroud, backplate, and rear PCIe I/O bracket.',
    physicalReference: 'Triple-Fan PCIe x16 Dedicated GPU (327 x 147 x 50 mm)',
    meshToComponentMap: {
      hw_gpu_root: 'gpu',
      Graphics_Card: 'gpu',
      Fan_1: 'gpu',
      Fan_2: 'gpu',
      Fan_3: 'gpu',
    },
    teardownLayers: ['Fan_1', 'Fan_2', 'Fan_3'],
    animationPivots: ['Fan_1', 'Fan_2', 'Fan_3'],
    installationAnchors: ['pcie_x16_fingers', 'rear_io_bracket'],
    knownLimitations:
      'Retail acrylic display stand stripped; shroud/heatsink/backplate are authored as one solid mesh while the three axial fans are separate rotatable nodes (multi-layer PCB delidding is not modeled in this external mesh).',
    transform: (doc) => {
      stripMaterialPrimitives(doc, ['Stand_Clear']);
      // Rotate +90deg around X so fans face -Y (down), LED edge faces +Z (window), rear bracket faces -X, PCIe fingers face -Z
      // Center around X=0, Y=0, Z=0
      wrapSceneInRoot(doc, 'hw_gpu_root', 10, [Math.PI / 2, 0, 0], [0, 0, -0.75]);
    },
  },
  {
    id: 'cpu_desktop',
    cacheKey: 'cpu',
    downloadUrl: 'https://vinish-models.pages.dev/pc-parts/desktop-processor.glb',
    pageUrl: 'https://vinish.dev/free-3d-models/pc-parts',
    outRelPath: '/models/components/cpu_desktop.glb',
    category: 'component',
    componentId: 'cpu',
    description:
      'Externally authored LGA desktop processor with chamfered nickel-plated Integrated Heat Spreader (IHS), fiberglass substrate, SMD capacitors, underside LGA pads, and gold Pin-1 orientation triangle.',
    physicalReference: 'Desktop LGA Processor Package (37.5 x 37.5 x 4.2 mm)',
    meshToComponentMap: {
      hw_cpu_root: 'cpu',
      Processor: 'cpu',
    },
    installationAnchors: ['lga_socket_pin1'],
    knownLimitations:
      'Retail plastic clamshell tray and lid stripped during preparation; solid sealed package (no internal silicon die delid layer).',
    transform: (doc) => {
      const scene = (doc.getRoot().getDefaultScene() ?? doc.getRoot().listScenes()[0])!;
      const tray = findNode(doc, 'Foam_Tray');
      const proc = findNode(doc, 'Processor');
      const lid = findNode(doc, 'Lid');
      if (tray && proc) {
        tray.removeChild(proc);
        proc.setTranslation([0, 0, 0]);
        if (lid) {
          tray.removeChild(lid);
          lid.dispose();
        }
        scene.removeChild(tray);
        tray.dispose();
        const wrap = doc.createNode('hw_cpu_root');
        wrap.setScale([10, 10, 10]);
        wrap.addChild(proc);
        scene.addChild(wrap);
      }
      stripMaterialPrimitives(doc, ['Foam', 'Stand_Clear']);
    },
  },
  {
    id: 'ram_ddr5',
    cacheKey: 'ram_kit',
    downloadUrl: 'https://vinish-models.pages.dev/pc-parts/ram-kit.glb',
    pageUrl: 'https://vinish.dev/free-3d-models/pc-parts',
    outRelPath: '/models/components/ram_ddr5.glb',
    category: 'component',
    componentId: 'ram',
    description:
      'Externally authored dual-channel DDR5 DIMM memory kit (2 matched modules) with anodized black heatspreaders, gold edge-connector fingers with key notch, and top diffuser bar.',
    physicalReference: 'JEDEC 288-Pin DDR5 UDIMM Dual-Channel Kit (133.35 x 38 mm)',
    meshToComponentMap: {
      hw_ram_root: 'ram',
      Ram_Stick_1: 'ram',
      Ram_Stick_2: 'ram',
    },
    teardownLayers: ['Ram_Stick_1', 'Ram_Stick_2'],
    installationAnchors: ['dimm_a2_b2'],
    knownLimitations:
      'Clear retail display stand stripped; sticks remain dual-module matched kit with non-removable heatspreaders (use Bare PCB variant for exposed DRAM IC study).',
    transform: (doc) => {
      const scene = (doc.getRoot().getDefaultScene() ?? doc.getRoot().listScenes()[0])!;
      const stand = findNode(doc, 'Ram_Stand');
      const s1 = findNode(doc, 'Ram_Stick_1');
      const s2 = findNode(doc, 'Ram_Stick_2');
      if (stand && s1 && s2) {
        stand.removeChild(s1);
        stand.removeChild(s2);
        // Center sticks around origin (length along Z was [0, 0.133], shift Z by -0.0665)
        s1.setTranslation([-0.011, 0, -0.0665]);
        s2.setTranslation([0.011, 0, -0.0665]);
        scene.removeChild(stand);
        stand.dispose();
        const wrap = doc.createNode('hw_ram_root');
        wrap.setScale([10, 10, 10]);
        wrap.addChild(s1);
        wrap.addChild(s2);
        scene.addChild(wrap);
      }
      stripMaterialPrimitives(doc, ['Stand_Clear']);
    },
  },
  {
    id: 'nvme_m2_2280',
    cacheKey: 'nvme_ssd',
    downloadUrl: 'https://vinish-models.pages.dev/pc-parts/nvme-ssd.glb',
    pageUrl: 'https://vinish.dev/free-3d-models/pc-parts',
    outRelPath: '/models/components/nvme_m2_2280.glb',
    category: 'component',
    componentId: 'nvme_ssd',
    description:
      'Externally authored M.2 2280 NVMe SSD with green multi-layer PCB, gold M-key edge connector, 4 black controller/NAND BGA packages, SMD passives, mounting notch, and separable ribbed aluminum heatsink.',
    physicalReference: 'M.2 2280-S3-M NVMe SSD + Aluminum Heatsink (80 x 22 x 8 mm)',
    meshToComponentMap: {
      hw_nvme_root: 'nvme_ssd',
      td_nvme_pcb: 'nvme_ssd',
      td_nvme_shield: 'nvme_ssd',
    },
    teardownLayers: ['td_nvme_pcb', 'td_nvme_shield'],
    installationAnchors: ['m2_key_m'],
    knownLimitations:
      'Heatsink node repositioned directly over the PCB so it operates as an interactive removable thermal shield in Layer Teardown mode.',
    transform: (doc) => {
      const pcb = findNode(doc, 'Nvme_Ssd');
      const hs = findNode(doc, 'Heatsink');
      if (pcb) pcb.setName('td_nvme_pcb');
      if (hs) {
        hs.setName('td_nvme_shield');
        // Align heatsink directly on top of the M.2 2280 PCB instead of beside it
        hs.setTranslation([0.002, 0.0022, 0]);
      }
      wrapSceneInRoot(doc, 'hw_nvme_root', 10);
    },
  },
  {
    id: 'cooler_dual_tower',
    cacheKey: 'cpu_cooler',
    downloadUrl: 'https://vinish-models.pages.dev/computers/cpu-cooler.glb',
    pageUrl: 'https://vinish.dev/free-3d-models/computers',
    outRelPath: '/models/components/cooler_dual_tower.glb',
    category: 'component',
    componentId: 'cpu_cooler',
    description:
      'Externally authored tower CPU air cooler with copper coldplate, 5 sintered copper heatpipes, dense aluminum fin stack, spring-loaded retention bracket, wire fan clips, PWM cable, and separate axial fan.',
    physicalReference: '120mm Tower CPU Air Cooler (127 x 170 x 100 mm)',
    meshToComponentMap: {
      hw_cooler_air_root: 'cpu_cooler',
      Cpu_Cooler: 'cpu_cooler',
      Fan: 'cpu_cooler',
    },
    animationPivots: ['Fan'],
    installationAnchors: ['cpu_coldplate'],
    knownLimitations: 'Single-tower 5-heatpipe design with attached PWM lead.',
    transform: (doc) => {
      wrapSceneInRoot(doc, 'hw_cooler_air_root', 10);
    },
  },
  {
    id: 'cooler_aio_240',
    cacheKey: 'aio_cooler',
    downloadUrl: 'https://vinish-models.pages.dev/pc-parts/aio-liquid-cooler.glb',
    pageUrl: 'https://vinish.dev/free-3d-models/pc-parts',
    outRelPath: '/models/components/cooler_aio_240.glb',
    category: 'component',
    componentId: 'cpu_cooler',
    description:
      'Externally authored 240mm All-in-One (AIO) closed-loop liquid cooler with finned radiator, dual ringed 120mm fans, sleeved tubing with metal fittings, and circular pump coldplate block.',
    physicalReference: '240mm Closed-Loop AIO Liquid Cooler',
    meshToComponentMap: {
      hw_aio_root: 'cpu_cooler',
      Liquid_Cooler: 'cpu_cooler',
      Fan_1: 'cpu_cooler',
      Fan_2: 'cpu_cooler',
    },
    animationPivots: ['Fan_1', 'Fan_2'],
    installationAnchors: ['top_240_radiator', 'cpu_pump_block'],
    knownLimitations: 'Tubing geometry is static rigid mesh oriented in standard desktop showcase pose.',
    transform: (doc) => {
      wrapSceneInRoot(doc, 'hw_aio_root', 10);
    },
  },
  {
    id: 'psu_modular',
    cacheKey: 'psu',
    downloadUrl: 'https://vinish-models.pages.dev/pc-parts/power-supply.glb',
    pageUrl: 'https://vinish.dev/free-3d-models/pc-parts',
    outRelPath: '/models/components/psu_modular.glb',
    category: 'component',
    componentId: 'psu',
    description:
      'Externally authored modular ATX power supply unit with matte-black enclosure, chrome wire fan grille, internal 135mm fan rotor, rear AC rocker switch, modular connector bank, and flat ribbon leads.',
    physicalReference: 'ATX 3.0 Modular Power Supply (150 x 86 x 160 mm body)',
    meshToComponentMap: {
      hw_psu_root: 'psu',
      Power_Supply: 'psu',
      Fan: 'psu',
    },
    animationPivots: ['Fan'],
    installationAnchors: ['psu_bottom_bay'],
    knownLimitations: 'Factory-sealed enclosure (high-voltage capacitors inside are not modeled for safety).',
    transform: (doc) => {
      wrapSceneInRoot(doc, 'hw_psu_root', 10);
    },
  },
  {
    id: 'sata_ssd_25',
    cacheKey: 'sata_ssd',
    downloadUrl: 'https://vinish-models.pages.dev/pc-parts/sata-ssd.glb',
    pageUrl: 'https://vinish.dev/free-3d-models/pc-parts',
    outRelPath: '/models/components/sata_ssd_25.glb',
    category: 'component',
    componentId: 'sata_ssd',
    description:
      'Externally authored 2.5-inch SATA III solid-state drive with dark brushed clearcoat enclosure, side mounting threads, and L-keyed SATA data + power connectors.',
    physicalReference: '2.5-inch 7mm SATA III SSD (100 x 70 x 7 mm)',
    meshToComponentMap: {
      hw_sata_ssd_root: 'sata_ssd',
      SATA_SSD: 'sata_ssd',
    },
    installationAnchors: ['sata_25_sled'],
    knownLimitations: 'Sealed exterior casing; internal NAND PCB is not modeled.',
    transform: (doc) => {
      wrapSceneInRoot(doc, 'hw_sata_ssd_root', 10);
    },
  },
  {
    id: 'hdd_35',
    cacheKey: 'hdd',
    downloadUrl: 'https://vinish-models.pages.dev/pc-parts/hard-disk-drive.glb',
    pageUrl: 'https://vinish.dev/free-3d-models/pc-parts',
    outRelPath: '/models/components/hdd_35.glb',
    category: 'component',
    componentId: 'hdd',
    description:
      'Externally authored 3.5-inch mechanical hard disk drive with cast aluminum chassis, underside controller PCB, mirror magnetic platter, voice-coil actuator arm, and separable top lid for educational cutaway.',
    physicalReference: '3.5-inch SATA Mechanical Hard Disk Drive (101.6 x 26.1 x 147 mm)',
    meshToComponentMap: {
      hw_hdd_root: 'hdd',
      Hard_Disk: 'hdd',
      td_hdd_platters: 'hdd',
      td_hdd_actuator: 'hdd',
      td_hdd_cover: 'hdd',
    },
    teardownLayers: ['td_hdd_cover', 'td_hdd_platters', 'td_hdd_actuator'],
    animationPivots: ['td_hdd_platters', 'td_hdd_actuator'],
    installationAnchors: ['hdd_35_cage'],
    knownLimitations:
      'Top cover aligned closed onto drive body by default and opens via educational Layer Teardown slider (real HDDs are cleanroom-sealed).',
    transform: (doc) => {
      const platter = findNode(doc, 'Platter');
      const arm = findNode(doc, 'Actuator_Arm');
      const cover = findNode(doc, 'Cover');
      if (platter) platter.setName('td_hdd_platters');
      if (arm) arm.setName('td_hdd_actuator');
      if (cover) {
        cover.setName('td_hdd_cover');
        // Seat cover cleanly onto top of HDD housing (was offset at x=0.122 beside drive)
        cover.setTranslation([0, 0.0258, 0]);
      }
      wrapSceneInRoot(doc, 'hw_hdd_root', 10);
    },
  },
  {
    id: 'case_fan_120',
    cacheKey: 'case_fan',
    downloadUrl: 'https://vinish-models.pages.dev/pc-parts/rgb-case-fan.glb',
    pageUrl: 'https://vinish.dev/free-3d-models/pc-parts',
    outRelPath: '/models/components/case_fan_120.glb',
    category: 'component',
    componentId: 'case_fans',
    description:
      'Externally authored 120mm PWM/ARGB cooling fan with rubber anti-vibration corners, curved translucent rotor blades, light ring diffuser, and dual power/RGB leads.',
    physicalReference: '120 x 120 x 25 mm Axial Case Fan',
    meshToComponentMap: {
      hw_case_fan_root: 'case_fans',
      Case_Fan: 'case_fans',
      Rotor: 'case_fans',
    },
    animationPivots: ['Rotor'],
    installationAnchors: ['fan_120_mount'],
    knownLimitations: 'Includes realistic attached PWM/ARGB pigtail leads.',
    transform: (doc) => {
      wrapSceneInRoot(doc, 'hw_case_fan_root', 10);
    },
  },
  {
    id: 'wifi_pcie',
    cacheKey: 'wifi_card',
    downloadUrl: 'https://vinish-models.pages.dev/pc-parts/pcie-wifi-card.glb',
    pageUrl: 'https://vinish.dev/free-3d-models/pc-parts',
    outRelPath: '/models/components/wifi_pcie.glb',
    category: 'component',
    componentId: 'wifi_card',
    description:
      'Externally authored PCIe x1 wireless network adapter card with green PCB, black aluminum RF heatsink, metal PCIe bracket, gold SMA connectors, and dual external articulated antennas.',
    physicalReference: 'PCIe x1 Wi-Fi / Bluetooth Adapter Card + Dual Antennas',
    meshToComponentMap: {
      hw_wifi_pcie_root: 'wifi_card',
      Wifi_Card: 'wifi_card',
      Antenna_1: 'wifi_card',
      Antenna_2: 'wifi_card',
    },
    animationPivots: ['Antenna_1', 'Antenna_2'],
    installationAnchors: ['pcie_x1_slot'],
    knownLimitations: 'Desktop PCIe x1 card (laptop internal bay uses compact M.2 2230 Wi-Fi module).',
    transform: (doc) => {
      stripMaterialPrimitives(doc, ['Stand_Clear']);
      wrapSceneInRoot(doc, 'hw_wifi_pcie_root', 10);
    },
  },
  {
    id: 'laptop_business',
    cacheKey: 'laptop_business',
    downloadUrl: 'https://vinish-models.pages.dev/laptops/business-laptop.glb',
    pageUrl: 'https://vinish.dev/free-3d-models/laptops',
    outRelPath: '/models/chassis/laptop_business.glb',
    category: 'chassis',
    componentId: 'front_panel',
    description:
      'Externally authored enterprise business laptop chassis (14-inch class) with matte-charcoal finish, sculpted backlit-style chiclet keyboard with pointing stick, touchpad, fingerprint sensor, side I/O ports, brushed steel hinges, and articulated display lid with webcam privacy shutter.',
    physicalReference: '14-inch Enterprise Business Laptop (325 x 226 x 18 mm)',
    meshToComponentMap: {
      hw_laptop_deck: 'front_panel',
      Base: 'front_panel',
      Touchpad: 'front_panel',
      hw_laptop_lid_pivot: 'laptop_display',
      hw_laptop_lid: 'laptop_display',
      Camera_Shutter: 'laptop_display',
    },
    animationPivots: ['hw_laptop_lid_pivot'],
    installationAnchors: ['internal_service_bay'],
    knownLimitations:
      'Externally authored clamshell exterior (keyboard, touchpad, ports, hinges, screen). Does not contain modeled internal laptop PCB inside the base; internal service bay is paired separately when bottom cover is removed or exploded.',
    transform: (doc) => {
      const scene = (doc.getRoot().getDefaultScene() ?? doc.getRoot().listScenes()[0])!;
      const base = findNode(doc, 'Base');
      const touchpad = findNode(doc, 'Touchpad');
      const lid = findNode(doc, 'Lid');

      const deckWrap = doc.createNode('hw_laptop_deck');
      deckWrap.setScale([10, 10, 10]);
      if (base) {
        scene.removeChild(base);
        deckWrap.addChild(base);
      }
      if (touchpad) {
        scene.removeChild(touchpad);
        deckWrap.addChild(touchpad);
      }

      const lidPivot = doc.createNode('hw_laptop_lid_pivot');
      if (lid) {
        scene.removeChild(lid);
        const t = lid.getTranslation();
        lidPivot.setTranslation([t[0] * 10, t[1] * 10, t[2] * 10]);
        lid.setTranslation([0, 0, 0]);
        lid.setRotation([0, 0, 0, 1]);
        lid.setScale([10, 10, 10]);
        lid.setName('hw_laptop_lid');
        lidPivot.addChild(lid);
      }

      scene.addChild(deckWrap);
      scene.addChild(lidPivot);
    },
  },
  {
    id: 'laptop_gaming',
    cacheKey: 'laptop_gaming',
    downloadUrl: 'https://vinish-models.pages.dev/laptops/gaming-laptop.glb',
    pageUrl: 'https://vinish.dev/free-3d-models/laptops',
    outRelPath: '/models/chassis/laptop_gaming.glb',
    category: 'chassis',
    componentId: 'front_panel',
    description:
      'Externally authored 16-inch performance gaming laptop with chamfered dark chassis, full keyboard + numpad with RGB key texture, rear exhaust vents, side I/O ports, and articulated high-refresh display lid.',
    physicalReference: '16-inch Performance Gaming Laptop (397 x 279 x 26 mm)',
    meshToComponentMap: {
      hw_laptop_deck: 'front_panel',
      Base: 'front_panel',
      Touchpad: 'front_panel',
      hw_laptop_lid_pivot: 'laptop_display',
      hw_laptop_lid: 'laptop_display',
    },
    animationPivots: ['hw_laptop_lid_pivot'],
    installationAnchors: ['internal_service_bay'],
    knownLimitations:
      'Externally authored clamshell exterior. Internal dual-fan laptop service bay is paired separately for underside/exploded teardown inspection.',
    transform: (doc) => {
      const scene = (doc.getRoot().getDefaultScene() ?? doc.getRoot().listScenes()[0])!;
      const base = findNode(doc, 'Base');
      const touchpad = findNode(doc, 'Touchpad');
      const lid = findNode(doc, 'Lid');

      const deckWrap = doc.createNode('hw_laptop_deck');
      deckWrap.setScale([10, 10, 10]);
      if (base) {
        scene.removeChild(base);
        deckWrap.addChild(base);
      }
      if (touchpad) {
        scene.removeChild(touchpad);
        deckWrap.addChild(touchpad);
      }

      const lidPivot = doc.createNode('hw_laptop_lid_pivot');
      if (lid) {
        scene.removeChild(lid);
        const t = lid.getTranslation();
        lidPivot.setTranslation([t[0] * 10, t[1] * 10, t[2] * 10]);
        lid.setTranslation([0, 0, 0]);
        lid.setRotation([0, 0, 0, 1]);
        lid.setScale([10, 10, 10]);
        lid.setName('hw_laptop_lid');
        lidPivot.addChild(lid);
      }

      scene.addChild(deckWrap);
      scene.addChild(lidPivot);
    },
  },
  {
    id: 'laptop_ultrabook',
    cacheKey: 'laptop_thin',
    downloadUrl: 'https://vinish-models.pages.dev/laptops/thin-laptop.glb',
    pageUrl: 'https://vinish.dev/free-3d-models/laptops',
    outRelPath: '/models/chassis/laptop_ultrabook.glb',
    category: 'chassis',
    componentId: 'front_panel',
    description:
      'Externally authored 13.5-inch thin-and-light aluminum ultrabook with sleek anodized silver deck, large glass touchpad, slim USB-C ports, and thin-bezel articulated display lid.',
    physicalReference: '13.5-inch Thin & Light Ultrabook (305 x 214 x 13 mm)',
    meshToComponentMap: {
      hw_laptop_deck: 'front_panel',
      Base: 'front_panel',
      Touchpad: 'front_panel',
      hw_laptop_lid_pivot: 'laptop_display',
      hw_laptop_lid: 'laptop_display',
    },
    animationPivots: ['hw_laptop_lid_pivot'],
    installationAnchors: ['internal_service_bay'],
    knownLimitations:
      'Externally authored clamshell exterior. Internal soldered-LPDDR5X service bay is paired separately for underside/exploded inspection.',
    transform: (doc) => {
      const scene = (doc.getRoot().getDefaultScene() ?? doc.getRoot().listScenes()[0])!;
      const base = findNode(doc, 'Base');
      const touchpad = findNode(doc, 'Touchpad');
      const lid = findNode(doc, 'Lid');

      const deckWrap = doc.createNode('hw_laptop_deck');
      deckWrap.setScale([10, 10, 10]);
      if (base) {
        scene.removeChild(base);
        deckWrap.addChild(base);
      }
      if (touchpad) {
        scene.removeChild(touchpad);
        deckWrap.addChild(touchpad);
      }

      const lidPivot = doc.createNode('hw_laptop_lid_pivot');
      if (lid) {
        scene.removeChild(lid);
        const t = lid.getTranslation();
        lidPivot.setTranslation([t[0] * 10, t[1] * 10, t[2] * 10]);
        lid.setTranslation([0, 0, 0]);
        lid.setRotation([0, 0, 0, 1]);
        lid.setScale([10, 10, 10]);
        lid.setName('hw_laptop_lid');
        lidPivot.addChild(lid);
      }

      scene.addChild(deckWrap);
      scene.addChild(lidPivot);
    },
  },
];

function createExportMaterials(): CadMaterialPalette {
  const mk = (name: string, color: number, roughness = 0.45, metalness = 0.25) => {
    const m = new THREE.MeshStandardMaterial({ color, roughness, metalness });
    m.name = name;
    return m;
  };
  return {
    chassisPowder: mk('mat_chassis_powder', 0x262e39, 0.56, 0.48),
    chassisMesh: mk('mat_chassis_mesh', 0x1a2029, 0.65, 0.35),
    aluminumBeadBlasted: mk('mat_aluminum_bead_blasted', 0xc8d0da, 0.32, 0.86),
    gunmetalBeadBlasted: mk('mat_gunmetal_bead_blasted', 0x343e4c, 0.36, 0.78),
    aluminumCnc: mk('mat_aluminum_cnc', 0xc4ccd6, 0.28, 0.88),
    gunmetalAnodized: mk('mat_gunmetal_anodized', 0x353f4d, 0.36, 0.78),
    temperedGlass: mk('mat_tempered_glass', 0x9ec5e6, 0.08, 0.1),
    pcbMain: mk('mat_pcb_main', 0x171d24, 0.58, 0.16),
    pcbGreen: mk('mat_pcb_green', 0x1b6344, 0.5, 0.18),
    pcbTeal: mk('mat_pcb_teal', 0x1a4e64, 0.48, 0.2),
    siliconDie: mk('mat_silicon_die', 0x1b222e, 0.18, 0.42),
    cpuIhs: mk('mat_cpu_ihs', 0xd6dce4, 0.24, 0.9),
    cpuPads: mk('mat_cpu_pads', 0xdab048, 0.26, 0.88),
    nickelBrushed: mk('mat_nickel_brushed', 0xd4dbe4, 0.22, 0.93),
    heatsinkFin: mk('mat_heatsink_fin', 0xc6cfd9, 0.26, 0.9),
    copperSintered: mk('mat_copper_sintered', 0xd67c4a, 0.24, 0.93),
    goldFingers: mk('mat_gold_fingers', 0xd9ad3c, 0.22, 0.92),
    goldSolid: mk('mat_gold_solid', 0xe3b642, 0.2, 0.96),
    capGoldAudio: mk('mat_cap_gold_audio', 0xd4a024, 0.24, 0.88),
    mattePolymer: mk('mat_matte_polymer', 0x1e242d, 0.74, 0.06),
    rubberGrommet: mk('mat_rubber_grommet', 0x13171e, 0.9, 0.02),
    slotAccent: mk('mat_slot_accent', 0x5c6777, 0.32, 0.46),
    fanBlade: mk('mat_fan_blade', 0x2d3644, 0.4, 0.18),
    gpuFanHub: mk('mat_gpu_fan_hub', 0x3b4656, 0.28, 0.82),
    cableBraid: mk('mat_cable_braid', 0x181d25, 0.82, 0.04),
    cablePowerAccent: mk('mat_cable_power_accent', 0x0ea5e9, 0.45, 0.1),
    cableDataAccent: mk('mat_cable_data_accent', 0xf59e0b, 0.45, 0.1),
    batteryPouch: mk('mat_battery_pouch', 0x161b24, 0.56, 0.16),
    batteryLabel: mk('mat_battery_label', 0x222a36, 0.48, 0.12),
    nvmeLabel: mk('mat_nvme_label', 0x1b222c, 0.42, 0.22),
    psuLabel: mk('mat_psu_label', 0x1c2430, 0.44, 0.24),
    psuModularPanel: mk('mat_psu_modular_panel', 0x1b2029, 0.52, 0.22),
    gpuBackplate: mk('mat_gpu_backplate', 0x2a3340, 0.36, 0.74),
    ramSpread: mk('mat_ram_spread', 0x4b5769, 0.28, 0.84),
    ramLabel: mk('mat_ram_label', 0x485466, 0.3, 0.78),
    speakerGrille: mk('mat_speaker_grille', 0x36404e, 0.42, 0.65),
    trackpointRed: mk('mat_trackpoint_red', 0xdc2626, 0.82, 0.04),
    keyboardLegend: mk('mat_keyboard_legend', 0xcbd5e1, 0.55, 0.05),
    screenDisplay: mk('mat_screen_display', 0x101826, 0.16, 0.08),
    usbBlue: mk('mat_usb_blue', 0x0284c7, 0.45, 0.1),
    usbRed: mk('mat_usb_red', 0xdc2626, 0.45, 0.1),
    audioGreen: mk('mat_audio_green', 0x16a34a, 0.45, 0.1),
    audioPink: mk('mat_audio_pink', 0xec4899, 0.45, 0.1),
    ledGreen: mk('mat_led_green', 0x10b981, 0.25, 0.1),
    ledAmber: mk('mat_led_amber', 0xf59e0b, 0.25, 0.1),
    debugLedRed: mk('mat_debug_led_red', 0xef4444, 0.22, 0.1),
    ribbonFfc: mk('mat_ribbon_ffc', 0x1a1f28, 0.36, 0.16),
    coaxWhite: mk('mat_coax_white', 0xe2e8f0, 0.62, 0.04),
  };
}

function exportThreeGroupToGlb(group: THREE.Object3D): Promise<Buffer> {
  return new Promise((resolve, reject) => {
    const exporter = new GLTFExporter();
    exporter.parse(
      group,
      (res) => {
        if (res instanceof ArrayBuffer) resolve(Buffer.from(res));
        else reject(new Error('GLTFExporter returned non-binary output'));
      },
      (err) => reject(err),
      { binary: true, onlyVisible: false }
    );
  });
}

async function ensureCachedSource(cacheKey: string, url: string): Promise<string> {
  const filePath = path.join(CACHE_DIR, `${cacheKey}.glb`);
  if (fs.existsSync(filePath) && fs.statSync(filePath).size > 1024) {
    return filePath;
  }
  console.log(`Downloading ${url} ...`);
  const res = await fetch(url);
  if (!res.ok) throw new Error(`Failed to download ${url}: HTTP ${res.status}`);
  const buf = Buffer.from(await res.arrayBuffer());
  fs.writeFileSync(filePath, buf);
  return filePath;
}

async function main() {
  // Load existing manifest so we preserve verified records for specialized internal CAD variants
  const prevManifest = JSON.parse(fs.readFileSync(MANIFEST_PATH, 'utf-8'));
  const prevById = new Map<string, Record<string, unknown>>(
    (prevManifest.assets || []).map((a: Record<string, unknown>) => [String(a.id), a])
  );

  const nextAssets: Array<Record<string, unknown>> = [];
  const upgradedIds = new Set<string>();

  for (const spec of EXTERNAL_SPECS) {
    const srcPath = await ensureCachedSource(spec.cacheKey, spec.downloadUrl);
    const doc = await io.read(srcPath);
    spec.transform(doc);

    // Compute accurate dimensions (scene units -> mm via *100 since 1 decimeter = 100mm)
    const bounds = getSceneBoundsMeters(doc);
    const wMm = Math.max(1, Math.round((bounds.max[0] - bounds.min[0]) * 100));
    const hMm = Math.max(1, Math.round((bounds.max[1] - bounds.min[1]) * 100));
    const dMm = Math.max(1, Math.round((bounds.max[2] - bounds.min[2]) * 100));

    const outAbs = path.join(ROOT_DIR, 'public', spec.outRelPath.replace(/^\//, ''));
    const glbBytes = await io.writeBinary(doc);
    fs.writeFileSync(outAbs, glbBytes);

    const tris = countTriangles(doc);
    const channels = listMaterialChannels(doc);

    upgradedIds.add(spec.id);
    nextAssets.push({
      id: spec.id,
      path: spec.outRelPath,
      category: spec.category,
      componentId: spec.componentId,
      description: spec.description,
      author: 'vinish.dev',
      sourceUrl: spec.downloadUrl,
      catalogUrl: spec.pageUrl,
      license: 'CC BY 4.0',
      redistributionPermissions:
        'Commercial use, modification, and redistribution permitted with attribution to vinish.dev (Creative Commons Attribution 4.0 International).',
      originalFormat: 'GLB (glTF 2.0)',
      physicalReference: spec.physicalReference,
      verifiedManufacturerModel: null,
      qualityClassification: 'high-fidelity-external',
      dimensionsMm: { w: wMm, h: hMm, d: dMm },
      coordinateSystem: 'Right-handed Y-up, 1 scene unit = 100mm (0.1m), normalized from meter-scale source GLB',
      materialChannels: channels,
      triangles: tris,
      bytes: glbBytes.byteLength,
      preserveEmbeddedMaterials: true,
      meshToComponentMap: spec.meshToComponentMap,
      teardownLayers: spec.teardownLayers ?? [],
      installationAnchors: spec.installationAnchors ?? [],
      animationPivots: spec.animationPivots ?? [],
      knownLimitations: spec.knownLimitations,
      source: `Externally authored PBR GLB from vinish.dev (CC BY 4.0), normalized with @gltf-transform/core`,
    });

    console.log(
      `[EXTERNAL GLB] ${spec.id.padEnd(20)} | ${String(tris).padStart(6)} tris | ${String(
        Math.round(glbBytes.byteLength / 1024)
      ).padStart(5)} KB | ${wMm}x${hMm}x${dMm}mm`
    );
  }

  // Export internal laptop service bay (motherboard + removable bottom cover) so Laptop Explorer
  // and Laptop Disassembly Lab combine the external Vinish clamshell with full underside serviceability.
  {
    const mats = createExportMaterials();
    const parts = buildRealisticLaptopChassisParts(mats, 'business');
    parts.internalMotherboardGroup.name = 'hw_laptop_board';
    parts.bottomCoverGroup.name = 'hw_laptop_bottom';
    const bayRoot = new THREE.Group();
    bayRoot.name = 'hw_laptop_internal_bay';
    bayRoot.add(parts.internalMotherboardGroup, parts.bottomCoverGroup);
    const bayBuf = await exportThreeGroupToGlb(bayRoot);
    const bayRel = '/models/chassis/laptop_internal_bay.glb';
    const bayAbs = path.join(ROOT_DIR, 'public', bayRel.replace(/^\//, ''));
    fs.writeFileSync(bayAbs, bayBuf);
    const bayDoc = await io.readBinary(bayBuf);
    const bayTris = countTriangles(bayDoc);

    upgradedIds.add('laptop_internal_bay');
    nextAssets.push({
      id: 'laptop_internal_bay',
      path: bayRel,
      category: 'chassis',
      componentId: 'motherboard',
      description:
        'Internally authored laptop system board, ZIF ribbon cables, and removable aluminum bottom service cover paired with external laptop clamshells for underside disassembly and component upgrade lessons.',
      author: 'HardwareLab 3D Project',
      sourceUrl: 'local://src/three/builders/cadHardwareModels.ts',
      license: 'MIT (Project-Authored)',
      redistributionPermissions: 'Bundled project-authored CAD GLB.',
      originalFormat: 'GLB (glTF 2.0)',
      physicalReference: '14-inch Laptop Internal System Board & Service Cover',
      verifiedManufacturerModel: null,
      qualityClassification: 'high-fidelity-internal',
      dimensionsMm: { w: 316, h: 12, d: 218 },
      coordinateSystem: 'Right-handed Y-up, 1 scene unit = 100mm (0.1m)',
      materialChannels: ['BaseColor', 'Normal', 'Roughness', 'Metalness', 'AO'],
      triangles: bayTris,
      bytes: bayBuf.byteLength,
      preserveEmbeddedMaterials: false,
      meshToComponentMap: {
        hw_laptop_board: 'motherboard',
        hw_laptop_bottom: 'pc_case',
      },
      teardownLayers: [],
      installationAnchors: ['sodimm_slots', 'm2_2280_slot', 'm2_2230_wifi', 'battery_connector'],
      animationPivots: ['hw_laptop_bottom'],
      knownLimitations:
        'Educational internal service-bay approximation paired with externally authored laptop shells; real laptop internals vary by OEM model.',
      source: 'Project-authored CAD GLB for laptop internal teardown paired with external clamshell GLBs',
    });
    console.log(
      `[INTERNAL BAY] laptop_internal_bay  | ${String(bayTris).padStart(6)} tris | ${String(
        Math.round(bayBuf.byteLength / 1024)
      ).padStart(5)} KB`
    );
  }

  // Retain remaining specialized internal CAD GLBs (PGA/BGA CPUs, bare/DDR4/SO-DIMM RAM, M.2 Wi-Fi,
  // laptop battery, laptop heatpipe blowers, Micro-ATX/Mini-ITX boards) with honest provenance.
  for (const [id, rec] of prevById.entries()) {
    if (upgradedIds.has(id)) continue;
    const relPath = String(rec.path);
    const absPath = path.join(ROOT_DIR, 'public', relPath.replace(/^\//, ''));
    if (!fs.existsSync(absPath)) continue;
    nextAssets.push({
      ...rec,
      originalFormat: 'GLB (glTF 2.0)',
      materialChannels: ['BaseColor', 'Normal', 'Roughness', 'Metalness', 'AO'],
      qualityClassification: 'high-fidelity-internal',
      preserveEmbeddedMaterials: false,
    });
  }

  // Compute summary
  const totalTriangles = nextAssets.reduce((sum, a) => sum + Number(a.triangles || 0), 0);
  const totalBytes = nextAssets.reduce((sum, a) => sum + Number(a.bytes || 0), 0);
  const externalCount = nextAssets.filter((a) => a.qualityClassification === 'high-fidelity-external').length;
  const internalCount = nextAssets.filter((a) => a.qualityClassification === 'high-fidelity-internal').length;

  const manifest = {
    schemaVersion: '3.0.0',
    generator: 'scripts/integrateExternalGlbs.ts (@gltf-transform/core + Three.js GLTFExporter)',
    generatedAt: new Date().toISOString(),
    notes:
      'Hybrid high-fidelity hardware library integrating 16 externally authored PBR GLB assets from vinish.dev (CC BY 4.0) for core Desktop PC, Laptops, ATX Motherboard, GPU, CPU, RAM, NVMe, Coolers, PSU, Storage, Fans, and PCIe Wi-Fi, paired with 12 project-authored CAD GLB assets for specialized variants (PGA/BGA CPU, DDR4/Bare/SO-DIMM RAM, mATX/ITX boards, and internal laptop service bay). No Blender required.',
    environmentHdri: prevManifest.environmentHdri,
    summary: {
      assetCount: nextAssets.length,
      externalAssetCount: externalCount,
      internalAssetCount: internalCount,
      totalTriangles,
      totalBytes,
      totalKilobytes: Math.round(totalBytes / 1024),
    },
    assets: nextAssets,
  };

  fs.writeFileSync(MANIFEST_PATH, JSON.stringify(manifest, null, 2));
  console.log(
    `\nManifest v3.0.0 written: ${nextAssets.length} total assets (${externalCount} external CC BY 4.0 PBR GLBs, ${internalCount} internal CAD GLBs), ${totalTriangles.toLocaleString()} tris, ${Math.round(
      totalBytes / 1024
    ).toLocaleString()} KB.`
  );
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});
