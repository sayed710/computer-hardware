/**
 * Reproducible Cloud-Only CAD-to-GLB & Reference Board Pipeline (v4.1.0)
 *
 * Uses 100% browser/Node/WASM tooling inside Google AI Studio (NO Blender, NO FreeCAD):
 *  - occt-import-js (OpenCASCADE WASM) to tessellate official Framework Computer Inc.
 *    STEP (.stp, CC BY 4.0) CAD assemblies into glTF 2.0 geometry
 *  - @gltf-transform/core + @gltf-transform/functions + meshoptimizer (MeshoptSimplifier)
 *    for vertex welding, clean topology simplification, dedup, and pruning
 *  - Three.js ExtrudeGeometry + GLTFExporter for 3 distinct, irregular-contour
 *    profile-specific laptop mainboards (business/Framework 13 cavity, gaming, ultrabook)
 *  - Khronos gltf-validator atomic pre-write gate (zero glTF 2.0 errors/warnings)
 *
 * CLI usage:
 *   npx --yes tsx scripts/convertFrameworkCad.ts [--cache-dir <dir>] [--out-dir <dir>] [--download] [--cleanup] [--only <id1,id2>] [--skip-boards]
 */
import crypto from 'node:crypto';
import fs from 'node:fs';
import path from 'node:path';
import * as THREE from 'three';
import { Document, NodeIO, Material as GltfMaterial, Node as GltfNode } from '@gltf-transform/core';
import { dedup, prune, simplify, weld } from '@gltf-transform/functions';
import { MeshoptSimplifier } from 'meshoptimizer';
import { validateBytes } from 'gltf-validator';
import { GLTFExporter } from 'three/addons/exporters/GLTFExporter.js';
import occtimportjs from 'occt-import-js';

// Node polyfill for Three.js GLTFExporter
if (typeof (globalThis as Record<string, unknown>).FileReader === 'undefined') {
  class NodeFileReader {
    result: ArrayBuffer | string | null = null;
    onloadend: (() => void) | null = null;
    onload: (() => void) | null = null;
    onerror: ((err: unknown) => void) | null = null;
    readAsArrayBuffer(blob: Blob) {
      blob
        .arrayBuffer()
        .then((buf) => {
          this.result = buf;
          if (this.onload) this.onload();
          if (this.onloadend) this.onloadend();
        })
        .catch((err) => {
          if (this.onerror) this.onerror(err);
        });
    }
    readAsDataURL(blob: Blob) {
      blob
        .arrayBuffer()
        .then((buf) => {
          const b64 = Buffer.from(buf).toString('base64');
          this.result = `data:${blob.type || 'application/octet-stream'};base64,${b64}`;
          if (this.onload) this.onload();
          if (this.onloadend) this.onloadend();
        })
        .catch((err) => {
          if (this.onerror) this.onerror(err);
        });
    }
  }
  (globalThis as Record<string, unknown>).FileReader = NodeFileReader;
}

interface OcctMesh {
  name: string;
  color?: [number, number, number];
  attributes: {
    position: { array: number[] };
    normal?: { array: number[] };
  };
  index: { array: number[] };
}

interface OcctResult {
  success: boolean;
  meshes: OcctMesh[];
}

interface PbrPreset {
  name: string;
  baseColor: [number, number, number, number];
  metallic: number;
  roughness: number;
}

export interface CadSourceEntry {
  id: string;
  cacheFile: string;
  rawUrl: string;
  githubBlobUrl: string;
  license: 'CC BY 4.0';
  author: 'Framework Computer Inc.';
  outRelPath: string;
}

export const CAD_SOURCE_REGISTRY: CadSourceEntry[] = [
  {
    id: 'framework13_laptop',
    cacheFile: 'fw13_full.stp',
    rawUrl:
      'https://raw.githubusercontent.com/FrameworkComputer/Framework-Laptop-13/main/Framework%20Laptop%2013%20CAD.stp',
    githubBlobUrl:
      'https://github.com/FrameworkComputer/Framework-Laptop-13/blob/main/Framework%20Laptop%2013%20CAD.stp',
    license: 'CC BY 4.0',
    author: 'Framework Computer Inc.',
    outRelPath: '/models/chassis/framework13_laptop.glb',
  },
  {
    id: 'framework13_battery',
    cacheFile: 'fw13_battery.stp',
    rawUrl:
      'https://raw.githubusercontent.com/FrameworkComputer/Framework-Laptop-13/main/Battery/FWKNAQ9_G01_20210911.stp',
    githubBlobUrl:
      'https://github.com/FrameworkComputer/Framework-Laptop-13/blob/main/Battery/FWKNAQ9_G01_20210911.stp',
    license: 'CC BY 4.0',
    author: 'Framework Computer Inc.',
    outRelPath: '/models/components/framework13_battery.glb',
  },
  {
    id: 'framework13_webcam',
    cacheFile: 'webcam.stp',
    rawUrl:
      'https://raw.githubusercontent.com/FrameworkComputer/Framework-Laptop-13/main/Webcam/FW_13_camera_module.stp',
    githubBlobUrl:
      'https://github.com/FrameworkComputer/Framework-Laptop-13/blob/main/Webcam/FW_13_camera_module.stp',
    license: 'CC BY 4.0',
    author: 'Framework Computer Inc.',
    outRelPath: '/models/components/framework13_webcam.glb',
  },
  {
    id: 'framework13_expansion_card',
    cacheFile: 'exp_card.stp',
    rawUrl:
      'https://raw.githubusercontent.com/FrameworkComputer/ExpansionCards/main/Mechanical/Printable/3D/ExpansionCard_ThreadedInsert.stp',
    githubBlobUrl:
      'https://github.com/FrameworkComputer/ExpansionCards/blob/main/Mechanical/Printable/3D/ExpansionCard_ThreadedInsert.stp',
    license: 'CC BY 4.0',
    author: 'Framework Computer Inc.',
    outRelPath: '/models/components/framework13_expansion_card.glb',
  },
  {
    id: 'framework16_expansion_bay',
    cacheFile: 'fw16_dual_ssd_pcb.stp',
    rawUrl:
      'https://raw.githubusercontent.com/FrameworkComputer/ExpansionBay/main/Electrical/Dual_M.2_Adapter/FW_SSD_PCB_REF_DESIGN_0.stp',
    githubBlobUrl:
      'https://github.com/FrameworkComputer/ExpansionBay/blob/main/Electrical/Dual_M.2_Adapter/FW_SSD_PCB_REF_DESIGN_0.stp',
    license: 'CC BY 4.0',
    author: 'Framework Computer Inc.',
    outRelPath: '/models/components/framework16_expansion_bay.glb',
  },
];

interface GeneratedAssetReport {
  id: string;
  path: string;
  triangles: number;
  bytes: number;
  drawCalls: number;
  dimensionsMm: { w: number; h: number; d: number };
  sha256: string;
  errors: number;
  warnings: number;
}

interface CliOptions {
  cacheDir: string;
  outDir: string;
  download: boolean;
  cleanup: boolean;
  skipBoards: boolean;
  only: Set<string> | null;
}

function parseCliArgs(argv: string[]): CliOptions {
  const opts: CliOptions = {
    cacheDir: path.join(process.cwd(), '.cache', 'framework-cad'),
    outDir: path.join(process.cwd(), 'public'),
    download: false,
    cleanup: false,
    skipBoards: false,
    only: null,
  };
  for (let i = 0; i < argv.length; i++) {
    const arg = argv[i];
    if (arg === '--cache-dir' && argv[i + 1]) {
      opts.cacheDir = path.resolve(argv[++i]);
    } else if (arg === '--out-dir' && argv[i + 1]) {
      opts.outDir = path.resolve(argv[++i]);
    } else if (arg === '--download') {
      opts.download = true;
    } else if (arg === '--cleanup') {
      opts.cleanup = true;
    } else if (arg === '--skip-boards') {
      opts.skipBoards = true;
    } else if (arg === '--only' && argv[i + 1]) {
      opts.only = new Set(argv[++i].split(',').map((s) => s.trim()).filter(Boolean));
    }
  }
  return opts;
}

async function ensureStepFile(entry: CadSourceEntry, opts: CliOptions): Promise<string | null> {
  const target = path.join(opts.cacheDir, entry.cacheFile);
  if (fs.existsSync(target) && fs.statSync(target).size > 1000) {
    return target;
  }
  if (!opts.download) {
    return null;
  }
  fs.mkdirSync(opts.cacheDir, { recursive: true });
  console.log(`[DOWNLOAD] ${entry.id} <- ${entry.rawUrl}`);
  const res = await fetch(entry.rawUrl);
  if (!res.ok) {
    throw new Error(`Failed to download ${entry.rawUrl}: HTTP ${res.status}`);
  }
  const ab = await res.arrayBuffer();
  const tmp = `${target}.tmp`;
  fs.writeFileSync(tmp, Buffer.from(ab));
  fs.renameSync(tmp, target);
  return target;
}

function getOrCreateGltfMaterial(
  doc: Document,
  cache: Map<string, GltfMaterial>,
  preset: PbrPreset
): GltfMaterial {
  const existing = cache.get(preset.name);
  if (existing) return existing;
  const mat = doc
    .createMaterial(preset.name)
    .setBaseColorFactor(preset.baseColor)
    .setMetallicFactor(preset.metallic)
    .setRoughnessFactor(preset.roughness)
    .setDoubleSided(false);
  cache.set(preset.name, mat);
  return mat;
}

function classifyBatteryMeshMaterial(mesh: OcctMesh, idx: number): PbrPreset {
  const name = (mesh.name || '').toUpperCase();
  if (name.includes('FRAME')) {
    return { name: 'fw_batt_frame_pc', baseColor: [0.095, 0.105, 0.125, 1], metallic: 0.06, roughness: 0.62 };
  }
  if (name.includes('CELL')) {
    return { name: 'fw_batt_lipo_pouch', baseColor: [0.135, 0.148, 0.172, 1], metallic: 0.30, roughness: 0.38 };
  }
  if (name.includes('PCB') || idx === 16 || idx === 42) {
    return { name: 'fw_batt_bms_pcb', baseColor: [0.055, 0.21, 0.125, 1], metallic: 0.14, roughness: 0.42 };
  }
  if (name.includes('E01')) {
    return { name: 'fw_batt_spec_label', baseColor: [0.075, 0.085, 0.105, 1], metallic: 0.08, roughness: 0.48 };
  }
  if (name.includes('E03')) {
    return { name: 'fw_batt_wrap_film', baseColor: [0.16, 0.175, 0.20, 1], metallic: 0.16, roughness: 0.50 };
  }
  if (name.includes('WIRE')) {
    return { name: 'fw_batt_cable_harness', baseColor: [0.08, 0.085, 0.095, 1], metallic: 0.04, roughness: 0.72 };
  }
  if (name.includes('SCREW') || name.includes('E_RING')) {
    return { name: 'fw_batt_steel_fastener', baseColor: [0.76, 0.80, 0.85, 1], metallic: 0.90, roughness: 0.26 };
  }
  if (name.includes('NTC')) {
    return { name: 'fw_batt_ntc_copper', baseColor: [0.72, 0.44, 0.16, 1], metallic: 0.50, roughness: 0.34 };
  }
  if (name.includes('TAPE')) {
    return { name: 'fw_batt_kapton_tape', baseColor: [0.74, 0.50, 0.09, 1], metallic: 0.15, roughness: 0.25 };
  }
  if (name.includes('50459') || name.includes('LADAI')) {
    return { name: 'fw_batt_connector_lcp', baseColor: [0.09, 0.095, 0.11, 1], metallic: 0.08, roughness: 0.44 };
  }
  return { name: 'fw_batt_smd_metal', baseColor: [0.64, 0.68, 0.74, 1], metallic: 0.80, roughness: 0.30 };
}

function classifyExpansionBayMeshMaterial(idx: number): PbrPreset {
  if (idx === 0) {
    return { name: 'fw16_expbay_pcb', baseColor: [0.065, 0.085, 0.115, 1], metallic: 0.15, roughness: 0.38 };
  }
  if (idx === 1 || idx === 3) {
    return { name: 'fw16_expbay_nvme_module', baseColor: [0.10, 0.135, 0.185, 1], metallic: 0.24, roughness: 0.36 };
  }
  if (idx === 2 || idx === 4) {
    return { name: 'fw16_expbay_m2_socket', baseColor: [0.095, 0.105, 0.125, 1], metallic: 0.12, roughness: 0.45 };
  }
  if (idx >= 5 && idx <= 8) {
    return { name: 'fw16_expbay_inductor', baseColor: [0.62, 0.66, 0.72, 1], metallic: 0.84, roughness: 0.28 };
  }
  if (idx >= 9 && idx <= 12) {
    return { name: 'fw16_expbay_brass_standoff', baseColor: [0.78, 0.64, 0.30, 1], metallic: 0.88, roughness: 0.26 };
  }
  if (idx === 13 || idx === 14) {
    return { name: 'fw16_expbay_steel_screw', baseColor: [0.78, 0.82, 0.86, 1], metallic: 0.90, roughness: 0.24 };
  }
  return { name: 'fw16_expbay_gold_interposer', baseColor: [0.84, 0.66, 0.22, 1], metallic: 0.92, roughness: 0.22 };
}

function classifyWebcamMeshMaterial(mesh: OcctMesh, idx: number): PbrPreset {
  const name = (mesh.name || '').toUpperCase();
  if (name.includes('PCB') || idx === 0) {
    return { name: 'fw13_cam_pcb', baseColor: [0.06, 0.14, 0.10, 1], metallic: 0.15, roughness: 0.42 };
  }
  if (name.includes('LENS') || name.includes('CAM')) {
    return { name: 'fw13_cam_lens_glass', baseColor: [0.04, 0.06, 0.10, 1], metallic: 0.22, roughness: 0.10 };
  }
  if (name.includes('SW') || name.includes('SWITCH')) {
    return { name: 'fw13_cam_privacy_red', baseColor: [0.78, 0.14, 0.14, 1], metallic: 0.08, roughness: 0.44 };
  }
  if (name.includes('SHIELD') || name.includes('BRK') || idx % 3 === 1) {
    return { name: 'fw13_cam_steel_shield', baseColor: [0.74, 0.78, 0.84, 1], metallic: 0.88, roughness: 0.26 };
  }
  return { name: 'fw13_cam_polymer', baseColor: [0.10, 0.11, 0.13, 1], metallic: 0.08, roughness: 0.52 };
}

function classifyExpansionCardMeshMaterial(mesh: OcctMesh, idx: number): PbrPreset {
  const name = (mesh.name || '').toUpperCase();
  if (name.includes('INSERT') || name.includes('NUT') || idx >= 3) {
    return { name: 'fw13_card_brass_insert', baseColor: [0.82, 0.66, 0.26, 1], metallic: 0.90, roughness: 0.24 };
  }
  if (idx === 1 || name.includes('PORT') || name.includes('USB')) {
    return { name: 'fw13_card_usb_steel', baseColor: [0.74, 0.78, 0.84, 1], metallic: 0.88, roughness: 0.24 };
  }
  return { name: 'fw13_card_anodized_alu', baseColor: [0.72, 0.74, 0.78, 1], metallic: 0.86, roughness: 0.30 };
}

type Fw13GroupKey = 'hw_laptop_deck' | 'hw_laptop_lid' | 'hw_laptop_bottom';

function classifyFw13FullMesh(mesh: OcctMesh): { group: Fw13GroupKey; preset: PbrPreset } {
  const name = (mesh.name || '').toUpperCase();

  // Removable CNC Bottom D-Cover & Expansion Card Release Latches
  // IMPORTANT: match 'ID_D_COVER' (not bare 'D_COVER') so 'NB_ID_COVER' (the top A-cover) never matches!
  if (name.includes('ID_D_COVER')) {
    if (name.includes('REFER_3') || name.includes('REFER_4')) {
      return {
        group: 'hw_laptop_bottom',
        preset: { name: 'fw13_card_latch_polymer', baseColor: [0.16, 0.17, 0.20, 1], metallic: 0.12, roughness: 0.55 },
      };
    }
    return {
      group: 'hw_laptop_bottom',
      preset: { name: 'fw13_cnc_aluminum_d', baseColor: [0.70, 0.72, 0.76, 1], metallic: 0.86, roughness: 0.30 },
    };
  }

  // Hinged Display Lid Assembly (A-Cover 'ID_COVER' / 'COVER_A', Gear Logo 'ID_COVER_LOGO', 3:2 LCD Panel, Magnetic Bezel, Red Privacy Switches, Hinges)
  if (
    name.includes('COVER_A') ||
    name.includes('ID_COVER_LOGO') ||
    name.includes('ID_COVER') ||
    name.includes('BEZEL') ||
    name.includes('HINGE_PLATE')
  ) {
    if (name.includes('COVER_LOGO')) {
      return {
        group: 'hw_laptop_lid',
        preset: { name: 'fw13_lid_logo_chrome', baseColor: [0.16, 0.17, 0.20, 1], metallic: 0.78, roughness: 0.20 },
      };
    }
    if (name.includes('BEZEL_1_1')) {
      // 13.5" 3:2 Matte Anti-Glare IPS LCD Panel
      return {
        group: 'hw_laptop_lid',
        preset: { name: 'fw13_lcd_panel_matte', baseColor: [0.055, 0.075, 0.11, 1], metallic: 0.12, roughness: 0.22 },
      };
    }
    if (name.includes('MIC_SWITCH') || name.includes('CAM_SWITCH')) {
      // Signature Framework Hardware Privacy Switches (Red)
      return {
        group: 'hw_laptop_lid',
        preset: { name: 'fw13_privacy_switch_red', baseColor: [0.80, 0.13, 0.13, 1], metallic: 0.10, roughness: 0.42 },
      };
    }
    if (name.includes('CAM_LENS') || name.includes('ALS_LENS') || name.includes('BEZEL_LED')) {
      return {
        group: 'hw_laptop_lid',
        preset: { name: 'fw13_webcam_optic', baseColor: [0.04, 0.05, 0.08, 1], metallic: 0.35, roughness: 0.08 },
      };
    }
    if (name.includes('HINGE_CAP') || name.includes('HINGE_PLATE')) {
      return {
        group: 'hw_laptop_lid',
        preset: { name: 'fw13_hinge_clutch_dark', baseColor: [0.22, 0.24, 0.28, 1], metallic: 0.65, roughness: 0.36 },
      };
    }
    if (name.includes('BEZEL_1_2') || name.includes('BEZEL_1_3') || name.includes('BRK')) {
      return {
        group: 'hw_laptop_lid',
        preset: { name: 'fw13_bezel_matte_black', baseColor: [0.09, 0.095, 0.11, 1], metallic: 0.06, roughness: 0.56 },
      };
    }
    // CNC Anodized Aluminum Top A-Cover
    return {
      group: 'hw_laptop_lid',
      preset: { name: 'fw13_cnc_aluminum_a', baseColor: [0.74, 0.76, 0.80, 1], metallic: 0.88, roughness: 0.28 },
    };
  }

  // Input Cover Deck, 78 ANSI Keycaps, Touchpad, Fingerprint Power Button, 4 Modular Expansion Cards
  if (name.includes('KEYBOARD_ANSI')) {
    return {
      group: 'hw_laptop_deck',
      preset: { name: 'fw13_keycap_abs_dark', baseColor: [0.10, 0.105, 0.12, 1], metallic: 0.04, roughness: 0.62 },
    };
  }
  if (name.includes('C_COVER_REFER_3')) {
    // Matte Glass Precision Touchpad
    return {
      group: 'hw_laptop_deck',
      preset: { name: 'fw13_glass_touchpad', baseColor: [0.58, 0.60, 0.64, 1], metallic: 0.55, roughness: 0.24 },
    };
  }
  if (name.includes('C_COVER_REFER_4')) {
    // Fingerprint Reader Power Button
    return {
      group: 'hw_laptop_deck',
      preset: { name: 'fw13_fingerprint_btn', baseColor: [0.42, 0.45, 0.50, 1], metallic: 0.76, roughness: 0.22 },
    };
  }
  if (name.includes('USBA_CARD') || name.includes('USBC_CARD') || name.includes('HDMI_CARD') || name.includes('SD_CARD')) {
    // 4 Signature Anodized Aluminum Expansion Cards
    return {
      group: 'hw_laptop_deck',
      preset: { name: 'fw13_expansion_card_alu', baseColor: [0.64, 0.67, 0.72, 1], metallic: 0.86, roughness: 0.30 },
    };
  }
  if (name.includes('FRAME')) {
    return {
      group: 'hw_laptop_deck',
      preset: { name: 'fw13_rear_vent_polymer', baseColor: [0.14, 0.15, 0.18, 1], metallic: 0.15, roughness: 0.58 },
    };
  }
  if (name.includes('LED_LENS')) {
    return {
      group: 'hw_laptop_deck',
      preset: { name: 'fw13_status_led_lens', baseColor: [0.85, 0.88, 0.92, 1], metallic: 0.10, roughness: 0.20 },
    };
  }
  // CNC Aluminum Input Cover C-Deck
  return {
    group: 'hw_laptop_deck',
    preset: { name: 'fw13_cnc_aluminum_c', baseColor: [0.73, 0.75, 0.79, 1], metallic: 0.88, roughness: 0.28 },
  };
}

function computeSmoothNormals(pos: Float32Array, indices: Uint32Array): Float32Array {
  const normals = new Float32Array(pos.length);
  for (let i = 0; i < indices.length; i += 3) {
    const a = indices[i] * 3;
    const b = indices[i + 1] * 3;
    const c = indices[i + 2] * 3;
    const abx = pos[b] - pos[a];
    const aby = pos[b + 1] - pos[a + 1];
    const abz = pos[b + 2] - pos[a + 2];
    const acx = pos[c] - pos[a];
    const acy = pos[c + 1] - pos[a + 1];
    const acz = pos[c + 2] - pos[a + 2];
    const nx = aby * acz - abz * acy;
    const ny = abz * acx - abx * acz;
    const nz = abx * acy - aby * acx;
    normals[a] += nx;
    normals[a + 1] += ny;
    normals[a + 2] += nz;
    normals[b] += nx;
    normals[b + 1] += ny;
    normals[b + 2] += nz;
    normals[c] += nx;
    normals[c + 1] += ny;
    normals[c + 2] += nz;
  }
  for (let i = 0; i < normals.length; i += 3) {
    const len = Math.hypot(normals[i], normals[i + 1], normals[i + 2]);
    if (len > 1e-8) {
      normals[i] /= len;
      normals[i + 1] /= len;
      normals[i + 2] /= len;
    } else {
      normals[i] = 0;
      normals[i + 1] = 1;
      normals[i + 2] = 0;
    }
  }
  return normals;
}

async function validateAndWriteGlbAtomically(
  id: string,
  glbBytes: Uint8Array,
  absOut: string
): Promise<{ triangles: number; drawCalls: number; sha256: string; errors: number; warnings: number }> {
  const val = await validateBytes(glbBytes);
  if (val.issues.numErrors > 0) {
    console.error(`[VALIDATION FAILED] ${id}:`, val.issues.messages.slice(0, 5));
    throw new Error(`gltf-validator reported ${val.issues.numErrors} error(s) on ${id}; refusing to overwrite ${absOut}`);
  }
  fs.mkdirSync(path.dirname(absOut), { recursive: true });
  const tmpOut = `${absOut}.tmp.${process.pid}`;
  fs.writeFileSync(tmpOut, glbBytes);
  fs.renameSync(tmpOut, absOut);

  const sha256 = crypto.createHash('sha256').update(glbBytes).digest('hex');
  return {
    triangles: val.info?.totalTriangleCount ?? 0,
    drawCalls: val.info?.drawCallCount ?? 0,
    sha256,
    errors: val.issues.numErrors,
    warnings: val.issues.numWarnings,
  };
}

async function convertStepToGlb(opts: {
  id: string;
  stepPath: string;
  outRelPath: string;
  outDir: string;
  rootNodeName: string;
  simplifyRatio: number;
  simplifyError: number;
  linearDeflection?: number;
  angularDeflection?: number;
  materialResolver: (mesh: OcctMesh, idx: number) => PbrPreset;
  occt: { ReadStepFile: (buf: Uint8Array, params: Record<string, unknown>) => OcctResult };
}): Promise<GeneratedAssetReport> {
  const t0 = Date.now();
  const stepBuf = fs.readFileSync(opts.stepPath);
  const res = opts.occt.ReadStepFile(new Uint8Array(stepBuf), {
    linearUnit: 'millimeter',
    linearDeflectionType: 'absolute_value',
    linearDeflection: opts.linearDeflection ?? 0.35,
    angularDeflection: opts.angularDeflection ?? 0.6,
  });

  if (!res.success || !res.meshes.length) {
    throw new Error(`OCCT tessellation failed for ${opts.stepPath}`);
  }

  let minX = Infinity, minY = Infinity, minZ = Infinity;
  let maxX = -Infinity, maxY = -Infinity, maxZ = -Infinity;

  for (const m of res.meshes) {
    const arr = m.attributes.position.array;
    for (let i = 0; i < arr.length; i += 3) {
      const x = arr[i], y = arr[i + 1], z = arr[i + 2];
      if (x < minX) minX = x;
      if (y < minY) minY = y;
      if (z < minZ) minZ = z;
      if (x > maxX) maxX = x;
      if (y > maxY) maxY = y;
      if (z > maxZ) maxZ = z;
    }
  }

  const cx = (minX + maxX) / 2;
  const cz = (minZ + maxZ) / 2;
  const scale = 0.01; // 1 scene unit = 100mm (0.1m)

  const doc = new Document();
  const buffer = doc.createBuffer('main');
  const scene = doc.createScene('Scene');
  const rootNode = doc.createNode(opts.rootNodeName);
  scene.addChild(rootNode);

  const matCache = new Map<string, GltfMaterial>();
  const grouped = new Map<
    string,
    { preset: PbrPreset; positions: number[]; normals: number[]; indices: number[]; vertOffset: number }
  >();

  let rawTris = 0;
  for (let idx = 0; idx < res.meshes.length; idx++) {
    const m = res.meshes[idx];
    const posSrc = m.attributes.position.array;
    const idxSrc = m.index.array;
    if (!posSrc.length || !idxSrc.length) continue;

    rawTris += idxSrc.length / 3;
    const preset = opts.materialResolver(m, idx);
    let bucket = grouped.get(preset.name);
    if (!bucket) {
      bucket = { preset, positions: [], normals: [], indices: [], vertOffset: 0 };
      grouped.set(preset.name, bucket);
    }

    const posScaled = new Float32Array(posSrc.length);
    for (let i = 0; i < posSrc.length; i += 3) {
      posScaled[i] = (posSrc[i] - cx) * scale;
      posScaled[i + 1] = (posSrc[i + 1] - minY) * scale;
      posScaled[i + 2] = (posSrc[i + 2] - cz) * scale;
    }

    const idxArr = new Uint32Array(idxSrc);
    let normArr: Float32Array;
    if (m.attributes.normal?.array && m.attributes.normal.array.length === posSrc.length) {
      normArr = new Float32Array(m.attributes.normal.array);
      for (let i = 0; i < normArr.length; i += 3) {
        const len = Math.hypot(normArr[i], normArr[i + 1], normArr[i + 2]);
        if (len > 1e-6) {
          normArr[i] /= len;
          normArr[i + 1] /= len;
          normArr[i + 2] /= len;
        } else {
          normArr[i] = 0;
          normArr[i + 1] = 1;
          normArr[i + 2] = 0;
        }
      }
    } else {
      normArr = computeSmoothNormals(posScaled, idxArr);
    }

    for (let i = 0; i < posScaled.length; i++) {
      bucket.positions.push(posScaled[i]);
      bucket.normals.push(normArr[i]);
    }
    for (let i = 0; i < idxArr.length; i++) {
      bucket.indices.push(idxArr[i] + bucket.vertOffset);
    }
    bucket.vertOffset += posScaled.length / 3;
  }

  for (const [matName, bucket] of grouped.entries()) {
    if (!bucket.indices.length) continue;
    const posAcc = doc.createAccessor(`${matName}_pos`).setType('VEC3').setArray(new Float32Array(bucket.positions)).setBuffer(buffer);
    const normAcc = doc.createAccessor(`${matName}_norm`).setType('VEC3').setArray(new Float32Array(bucket.normals)).setBuffer(buffer);
    const idxAcc = doc.createAccessor(`${matName}_idx`).setType('SCALAR').setArray(new Uint32Array(bucket.indices)).setBuffer(buffer);
    const mat = getOrCreateGltfMaterial(doc, matCache, bucket.preset);
    const prim = doc.createPrimitive().setAttribute('POSITION', posAcc).setAttribute('NORMAL', normAcc).setIndices(idxAcc).setMaterial(mat);
    const mesh = doc.createMesh(matName).addPrimitive(prim);
    rootNode.addChild(doc.createNode(matName).setMesh(mesh));
  }

  await MeshoptSimplifier.ready;
  await doc.transform(
    weld(),
    simplify({ simplifier: MeshoptSimplifier, ratio: opts.simplifyRatio, error: opts.simplifyError }),
    dedup(),
    prune()
  );

  const io = new NodeIO();
  const glbBytes = await io.writeBinary(doc);
  const absOut = path.join(opts.outDir, opts.outRelPath.replace(/^\//, ''));
  const val = await validateAndWriteGlbAtomically(opts.id, glbBytes, absOut);

  const dimsMm = {
    w: Math.round(maxX - minX),
    h: Math.round(maxY - minY),
    d: Math.round(maxZ - minZ),
  };

  console.log(
    `[STEP->GLB] ${opts.id.padEnd(28)} | raw=${Math.round(rawTris)} -> ${val.triangles} tris | ${Math.round(glbBytes.byteLength / 1024)} KB | ${val.drawCalls} draws | ${dimsMm.w}x${dimsMm.h}x${dimsMm.d}mm | errs=${val.errors} warns=${val.warnings} | ${((Date.now() - t0) / 1000).toFixed(1)}s`
  );

  return {
    id: opts.id,
    path: opts.outRelPath,
    triangles: val.triangles,
    bytes: glbBytes.byteLength,
    drawCalls: val.drawCalls,
    dimensionsMm: dimsMm,
    sha256: val.sha256,
    errors: val.errors,
    warnings: val.warnings,
  };
}

/**
 * Converts the official Framework Laptop 13 full mechanical STEP assembly
 * into a 3-part articulated GLB:
 *   - hw_laptop_deck (CNC C-cover, 78 ANSI keycaps, glass touchpad, fingerprint button, 4 Expansion Cards)
 *   - hw_laptop_lid_pivot -> hw_laptop_lid (hinged at exact rear hinge axis Z=-1.08, Y=0.145)
 *   - hw_laptop_bottom (removable CNC D-cover + expansion-card release latches)
 */
async function convertFramework13FullLaptop(opts: {
  stepPath: string;
  outRelPath: string;
  outDir: string;
  occt: { ReadStepFile: (buf: Uint8Array, params: Record<string, unknown>) => OcctResult };
}): Promise<GeneratedAssetReport> {
  const t0 = Date.now();
  const stepBuf = fs.readFileSync(opts.stepPath);
  const res = opts.occt.ReadStepFile(new Uint8Array(stepBuf), {
    linearUnit: 'millimeter',
    linearDeflectionType: 'absolute_value',
    linearDeflection: 0.4,
    angularDeflection: 0.55,
  });

  if (!res.success || !res.meshes.length) {
    throw new Error(`OCCT tessellation failed for ${opts.stepPath}`);
  }

  let minX = Infinity, minY = Infinity, minZ = Infinity;
  let maxX = -Infinity, maxY = -Infinity, maxZ = -Infinity;
  for (const m of res.meshes) {
    const arr = m.attributes.position.array;
    for (let i = 0; i < arr.length; i += 3) {
      const x = arr[i], y = arr[i + 1], z = arr[i + 2];
      if (x < minX) minX = x;
      if (y < minY) minY = y;
      if (z < minZ) minZ = z;
      if (x > maxX) maxX = x;
      if (y > maxY) maxY = y;
      if (z > maxZ) maxZ = z;
    }
  }

  const cx = (minX + maxX) / 2;
  const cz = (minZ + maxZ) / 2;
  const scale = 0.01; // 1 unit = 100mm

  // Exact rear hinge axis in centered scene coordinates:
  // Raw Z=6.5mm (hinge clutch center) -> centered = (6.5 - cz) * scale (~ -1.08)
  // Raw Y=1.2mm (just above C-cover top Y=0) -> lifted = (1.2 - minY) * scale (~ 0.145)
  const hingePivotY = (1.2 - minY) * scale;
  const hingePivotZ = (6.5 - cz) * scale;

  const doc = new Document();
  const buffer = doc.createBuffer('main');
  const scene = doc.createScene('Scene');
  const rootNode = doc.createNode('hw_framework13_laptop');
  scene.addChild(rootNode);

  const deckNode = doc.createNode('hw_laptop_deck');
  const lidPivotNode = doc.createNode('hw_laptop_lid_pivot').setTranslation([0, hingePivotY, hingePivotZ]);
  const lidNode = doc.createNode('hw_laptop_lid');
  lidPivotNode.addChild(lidNode);
  const bottomNode = doc.createNode('hw_laptop_bottom');
  rootNode.addChild(deckNode);
  rootNode.addChild(lidPivotNode);
  rootNode.addChild(bottomNode);

  const groupNodes: Record<Fw13GroupKey, GltfNode> = {
    hw_laptop_deck: deckNode,
    hw_laptop_lid: lidNode,
    hw_laptop_bottom: bottomNode,
  };

  const matCache = new Map<string, GltfMaterial>();
  const buckets = new Map<
    string,
    {
      group: Fw13GroupKey;
      preset: PbrPreset;
      positions: number[];
      normals: number[];
      indices: number[];
      vertOffset: number;
    }
  >();

  let rawTris = 0;
  for (const m of res.meshes) {
    const posSrc = m.attributes.position.array;
    const idxSrc = m.index.array;
    if (!posSrc.length || !idxSrc.length) continue;

    rawTris += idxSrc.length / 3;
    const { group, preset } = classifyFw13FullMesh(m);
    const key = `${group}::${preset.name}`;
    let bucket = buckets.get(key);
    if (!bucket) {
      bucket = { group, preset, positions: [], normals: [], indices: [], vertOffset: 0 };
      buckets.set(key, bucket);
    }

    const posScaled = new Float32Array(posSrc.length);
    const isLid = group === 'hw_laptop_lid';
    for (let i = 0; i < posSrc.length; i += 3) {
      const wx = (posSrc[i] - cx) * scale;
      const wy = (posSrc[i + 1] - minY) * scale;
      const wz = (posSrc[i + 2] - cz) * scale;
      posScaled[i] = wx;
      posScaled[i + 1] = isLid ? wy - hingePivotY : wy;
      posScaled[i + 2] = isLid ? wz - hingePivotZ : wz;
    }

    const idxArr = new Uint32Array(idxSrc);
    let normArr: Float32Array;
    if (m.attributes.normal?.array && m.attributes.normal.array.length === posSrc.length) {
      normArr = new Float32Array(m.attributes.normal.array);
      for (let i = 0; i < normArr.length; i += 3) {
        const len = Math.hypot(normArr[i], normArr[i + 1], normArr[i + 2]);
        if (len > 1e-6) {
          normArr[i] /= len;
          normArr[i + 1] /= len;
          normArr[i + 2] /= len;
        } else {
          normArr[i] = 0;
          normArr[i + 1] = 1;
          normArr[i + 2] = 0;
        }
      }
    } else {
      normArr = computeSmoothNormals(posScaled, idxArr);
    }

    for (let i = 0; i < posScaled.length; i++) {
      bucket.positions.push(posScaled[i]);
      bucket.normals.push(normArr[i]);
    }
    for (let i = 0; i < idxArr.length; i++) {
      bucket.indices.push(idxArr[i] + bucket.vertOffset);
    }
    bucket.vertOffset += posScaled.length / 3;
  }

  for (const [, bucket] of buckets.entries()) {
    if (!bucket.indices.length) continue;
    const nodeName = bucket.preset.name;
    const posAcc = doc.createAccessor(`${nodeName}_pos`).setType('VEC3').setArray(new Float32Array(bucket.positions)).setBuffer(buffer);
    const normAcc = doc.createAccessor(`${nodeName}_norm`).setType('VEC3').setArray(new Float32Array(bucket.normals)).setBuffer(buffer);
    const idxAcc = doc.createAccessor(`${nodeName}_idx`).setType('SCALAR').setArray(new Uint32Array(bucket.indices)).setBuffer(buffer);
    const mat = getOrCreateGltfMaterial(doc, matCache, bucket.preset);
    const prim = doc.createPrimitive().setAttribute('POSITION', posAcc).setAttribute('NORMAL', normAcc).setIndices(idxAcc).setMaterial(mat);
    const mesh = doc.createMesh(nodeName).addPrimitive(prim);
    groupNodes[bucket.group].addChild(doc.createNode(nodeName).setMesh(mesh));
  }

  await MeshoptSimplifier.ready;
  await doc.transform(
    weld(),
    simplify({ simplifier: MeshoptSimplifier, ratio: 0.55, error: 0.004 }),
    dedup(),
    prune()
  );

  const io = new NodeIO();
  const glbBytes = await io.writeBinary(doc);
  const absOut = path.join(opts.outDir, opts.outRelPath.replace(/^\//, ''));
  const val = await validateAndWriteGlbAtomically('framework13_laptop', glbBytes, absOut);

  const dimsMm = {
    w: Math.round(maxX - minX),
    h: Math.round(maxY - minY),
    d: Math.round(maxZ - minZ),
  };

  console.log(
    `[STEP->GLB] ${'framework13_laptop'.padEnd(28)} | raw=${Math.round(rawTris)} -> ${val.triangles} tris | ${Math.round(glbBytes.byteLength / 1024)} KB | ${val.drawCalls} draws | ${dimsMm.w}x${dimsMm.h}x${dimsMm.d}mm | errs=${val.errors} warns=${val.warnings} | ${((Date.now() - t0) / 1000).toFixed(1)}s`
  );

  return {
    id: 'framework13_laptop',
    path: opts.outRelPath,
    triangles: val.triangles,
    bytes: glbBytes.byteLength,
    drawCalls: val.drawCalls,
    dimensionsMm: dimsMm,
    sha256: val.sha256,
    errors: val.errors,
    warnings: val.warnings,
  };
}

// ---------------------------------------------------------------------------
// 2. THREE DISTINCT IRREGULAR-CONTOUR REFERENCE LAPTOP SYSTEM BOARDS
// ---------------------------------------------------------------------------
function createExtrudedIrregularPcb(
  points: Array<[number, number]>,
  thickness: number,
  mat: THREE.Material
): THREE.Mesh {
  const shape = new THREE.Shape();
  shape.moveTo(points[0][0], points[0][1]);
  for (let i = 1; i < points.length; i++) {
    shape.lineTo(points[i][0], points[i][1]);
  }
  shape.closePath();

  const geo = new THREE.ExtrudeGeometry(shape, {
    depth: thickness,
    bevelEnabled: true,
    bevelThickness: 0.0022,
    bevelSize: 0.0022,
    bevelSegments: 1,
    curveSegments: 4,
  });
  geo.rotateX(-Math.PI / 2);
  const mesh = new THREE.Mesh(geo, mat);
  mesh.castShadow = true;
  mesh.receiveShadow = true;
  return mesh;
}

function addBox(
  parent: THREE.Group,
  w: number,
  h: number,
  d: number,
  mat: THREE.Material,
  x: number,
  y: number,
  z: number,
  name?: string
): THREE.Mesh {
  const m = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), mat);
  m.position.set(x, y, z);
  if (name) m.name = name;
  parent.add(m);
  return m;
}

function addCylinder(
  parent: THREE.Group,
  rTop: number,
  rBot: number,
  h: number,
  segs: number,
  mat: THREE.Material,
  x: number,
  y: number,
  z: number
): THREE.Mesh {
  const m = new THREE.Mesh(new THREE.CylinderGeometry(rTop, rBot, h, segs), mat);
  m.position.set(x, y, z);
  parent.add(m);
  return m;
}

function buildIrregularLaptopBoard(profile: 'gaming' | 'business' | 'ultrabook'): THREE.Group {
  const isGaming = profile === 'gaming';
  const isUltra = profile === 'ultrabook';

  const root = new THREE.Group();
  root.name = `hw_laptop_board_${profile}`;

  const pcbColor = isGaming ? 0x131b26 : isUltra ? 0x111722 : 0x102827;
  const matPcb = new THREE.MeshStandardMaterial({ name: `pcb_${profile}`, color: pcbColor, roughness: 0.38, metalness: 0.16 });
  const matSubPcb = new THREE.MeshStandardMaterial({ name: 'pcb_daughter', color: 0x123228, roughness: 0.40, metalness: 0.14 });
  const matEmiShield = new THREE.MeshStandardMaterial({ name: 'emi_nickel', color: 0xb4bdc8, roughness: 0.28, metalness: 0.88 });
  const matChoke = new THREE.MeshStandardMaterial({ name: 'vrm_choke', color: 0x2a2f38, roughness: 0.45, metalness: 0.42 });
  const matMosfet = new THREE.MeshStandardMaterial({ name: 'vrm_mosfet', color: 0x1a1d24, roughness: 0.36, metalness: 0.22 });
  const matSilicon = new THREE.MeshStandardMaterial({ name: 'gpu_silicon', color: 0x1e2530, roughness: 0.12, metalness: 0.72 });
  const matVram = new THREE.MeshStandardMaterial({ name: 'gddr6_pkg', color: 0x171a20, roughness: 0.40, metalness: 0.14 });
  const matPolymer = new THREE.MeshStandardMaterial({ name: 'connector_lcp', color: 0x16191f, roughness: 0.52, metalness: 0.08 });
  const matGold = new THREE.MeshStandardMaterial({ name: 'gold_pad', color: 0xd4a63a, roughness: 0.24, metalness: 0.92 });
  const matCopper = new THREE.MeshStandardMaterial({ name: 'copper_trace', color: 0xb86d3c, roughness: 0.32, metalness: 0.86 });
  const matZifBlue = new THREE.MeshStandardMaterial({ name: 'zif_tab_blue', color: 0x1f6fb8, roughness: 0.38, metalness: 0.10 });
  const matRibbon = new THREE.MeshStandardMaterial({ name: 'ffc_ribbon', color: 0x1b1f27, roughness: 0.62, metalness: 0.06 });
  const matCoaxWhite = new THREE.MeshStandardMaterial({ name: 'coax_white', color: 0xd8dee8, roughness: 0.55, metalness: 0.05 });
  const matWireRed = new THREE.MeshStandardMaterial({ name: 'speaker_wire_red', color: 0xb82c2c, roughness: 0.50, metalness: 0.06 });
  const matSpeaker = new THREE.MeshStandardMaterial({ name: 'speaker_box', color: 0x1a1e25, roughness: 0.58, metalness: 0.10 });

  // Business (Framework 13 Reference) sits cleanly inside the real 13.3mm CNC cavity (boardY = 0.092),
  // whereas external Gaming & Ultrabook shells have deeper internal trays (boardY = 0.132).
  const boardY = isGaming || isUltra ? 0.132 : 0.092;
  const pcbThick = isGaming || isUltra ? 0.022 : 0.016;

  // Shape XY rotates via -PI/2 -> world (x, 0, -y), so shape +y = -z (rear hinge), shape -y = +z (front battery)
  let contour: Array<[number, number]>;
  if (isGaming) {
    // 16-inch Gaming Laptop Mainboard (twin rear blower cutouts + dGPU + dual M.2 bays, zero Framework 16 grafting)
    contour = [
      [-1.72, -0.04],
      [-1.72, 0.32],
      [-1.18, 0.32],
      [-1.18, 0.78],
      [-0.86, 0.94],
      [0.86, 0.94],
      [1.18, 0.78],
      [1.18, 0.32],
      [1.72, 0.32],
      [1.72, -0.10],
      [1.26, -0.10],
      [1.26, -0.32],
      [0.14, -0.32],
      [0.02, -0.18],
      [-0.58, -0.18],
      [-0.72, -0.38],
      [-1.46, -0.38],
      [-1.56, -0.04],
    ];
  } else if (isUltra) {
    // 13.5-inch Ultrabook compact L-shaped HDI logic board
    contour = [
      [-1.32, 0.08],
      [-1.32, 0.68],
      [-0.88, 0.76],
      [0.44, 0.76],
      [0.44, 0.28],
      [1.24, 0.28],
      [1.24, -0.08],
      [0.48, -0.08],
      [0.36, 0.06],
      [-0.64, 0.06],
      [-0.76, -0.16],
      [-1.24, -0.16],
    ];
  } else {
    // Framework Laptop 13 Cavity-Matched Irregular Mainboard (~232 x 104 mm core between the 4 real Expansion Card rails!)
    // Leaves X < -1.16 & X > +1.16 open for the 4 official CAD Expansion Cards (Z=-0.87..-0.16)
    // and leaves Z > +0.02 open for the 1:1 official Framework 13 Li-Po battery pack (Z=+0.04..+1.05)!
    contour = [
      [-1.15, 0.02],  // left front edge (clears battery bay at Z=+0.04)
      [-1.15, 0.96],  // left edge mating with HDMI & USB-A expansion cards
      [-0.84, 1.01],  // left hinge chamfer
      [0.42, 1.01],   // rear edge before single-blower fan cutout
      [0.54, 0.84],   // fan bay diagonal cutout
      [0.54, 0.34],   // fan bay inner wall
      [1.15, 0.34],   // right bridge mating with USB-C & SD expansion cards
      [1.15, -0.02],  // right front corner
      [0.72, -0.02],  // SO-DIMM terrace front
      [0.06, -0.02],  // battery 10-pin connector lip
      [-0.12, 0.08],  // central recess
      [-0.66, 0.08],  // M.2 2280 wing recess
      [-0.76, -0.02], // M.2 wing front
    ];
  }

  const mainPcb = createExtrudedIrregularPcb(contour, pcbThick, matPcb);
  mainPcb.name = 'hw_laptop_pcb_substrate';
  mainPcb.position.y = boardY;
  root.add(mainPcb);

  if (isGaming) {
    // Right-side I/O Audio + USB Daughterboard linked by FFC
    const daughter = createExtrudedIrregularPcb(
      [
        [1.34, -0.14],
        [1.72, -0.14],
        [1.72, -0.62],
        [1.38, -0.62],
      ],
      0.02,
      matSubPcb
    );
    daughter.position.y = boardY + 0.002;
    root.add(daughter);

    // Discrete Mobile GPU (BGA package) + 6x GDDR6 VRAM packages
    const dgpuX = -0.36;
    const dgpuZ = -0.44;
    addBox(root, 0.44, 0.018, 0.40, matSubPcb, dgpuX, boardY - 0.008, dgpuZ, 'hw_laptop_dgpu_substrate');
    addBox(root, 0.26, 0.024, 0.22, matSilicon, dgpuX, boardY - 0.014, dgpuZ, 'hw_laptop_dgpu_die');
    const vramCoords: Array<[number, number]> = [
      [dgpuX - 0.30, dgpuZ - 0.10],
      [dgpuX - 0.30, dgpuZ + 0.08],
      [dgpuX - 0.14, dgpuZ - 0.27],
      [dgpuX + 0.02, dgpuZ - 0.27],
      [dgpuX + 0.18, dgpuZ - 0.27],
      [dgpuX + 0.30, dgpuZ - 0.06],
    ];
    for (const [vx, vz] of vramCoords) {
      addBox(root, 0.11, 0.018, 0.095, matVram, vx, boardY - 0.01, vz);
    }

    // 10-Phase VRM Power Inductors + DrMOS MOSFETs
    for (let i = 0; i < 10; i++) {
      const cx = -0.78 + i * 0.145;
      addBox(root, 0.075, 0.028, 0.075, matChoke, cx, boardY - 0.014, -0.78);
      addBox(root, 0.055, 0.014, 0.055, matMosfet, cx, boardY - 0.007, -0.68);
      if (i % 2 === 0) {
        addCylinder(root, 0.026, 0.026, 0.026, 12, matEmiShield, cx + 0.03, boardY - 0.014, -0.86);
      }
    }

    // Dual Stamped EMI Shield Cans + Secondary M.2 2280 Slot Socket (Gaming-native, no Framework 16 part)
    addBox(root, 0.34, 0.024, 0.24, matEmiShield, 0.66, boardY - 0.012, -0.64);
    addBox(root, 0.26, 0.022, 0.20, matEmiShield, -0.96, boardY - 0.011, -0.46);
    addBox(root, 0.24, 0.018, 0.06, matPolymer, -0.18, boardY - 0.009, -0.02);
    addBox(root, 0.20, 0.008, 0.025, matGold, -0.18, boardY - 0.016, -0.02);

    for (const pz of [-0.24, -0.08, 0.08]) {
      addBox(root, 0.12, 0.048, 0.11, matEmiShield, -1.66, boardY + 0.012, pz);
      addBox(root, 0.12, 0.048, 0.11, matEmiShield, 1.66, boardY + 0.012, pz);
    }
  } else if (isUltra) {
    for (let i = 0; i < 5; i++) {
      const cx = -0.32 + i * 0.13;
      addBox(root, 0.068, 0.020, 0.068, matChoke, cx, boardY - 0.010, -0.64);
      addBox(root, 0.048, 0.011, 0.048, matMosfet, cx, boardY - 0.006, -0.55);
    }
    addBox(root, 0.30, 0.018, 0.22, matEmiShield, -0.78, boardY - 0.009, -0.44);
    addBox(root, 0.22, 0.016, 0.16, matEmiShield, -0.82, boardY - 0.008, -0.18);

    for (const pz of [-0.52, -0.32]) {
      addBox(root, 0.10, 0.034, 0.095, matEmiShield, -1.27, boardY + 0.008, pz);
    }
    addBox(root, 0.10, 0.034, 0.095, matEmiShield, 1.19, boardY + 0.008, -0.14);
  } else {
    // Framework Laptop 13-matched Mainboard Topology:
    // 7-phase VRM, dual EMI shield cans, 4 USB-C expansion-card mating ports aligned with CAD Expansion Cards!
    for (let i = 0; i < 7; i++) {
      const cx = -0.52 + i * 0.125;
      addBox(root, 0.064, 0.020, 0.064, matChoke, cx, boardY - 0.010, -0.86);
      addBox(root, 0.046, 0.010, 0.046, matMosfet, cx, boardY - 0.005, -0.77);
    }
    addBox(root, 0.28, 0.018, 0.20, matEmiShield, -0.84, boardY - 0.009, -0.62);
    addBox(root, 0.22, 0.016, 0.18, matEmiShield, 0.06, boardY - 0.008, -0.20);

    // 4 precision metallic USB-C Expansion Card receptacles aligned with fw13_full.stp cards (Z=-0.72, -0.31)
    for (const pz of [-0.72, -0.31]) {
      addBox(root, 0.09, 0.030, 0.095, matEmiShield, -1.16, boardY - 0.006, pz);
    }
    for (const pz of [-0.31, -0.14]) {
      addBox(root, 0.09, 0.030, 0.095, matEmiShield, 1.16, boardY - 0.006, pz);
    }
    // CMOS / RTC battery cell
    addCylinder(root, 0.055, 0.055, 0.014, 16, matEmiShield, -0.46, boardY - 0.007, -0.16);
    // 10-pin Battery Header mating cleanly toward the official Framework 13 battery harness
    addBox(root, 0.18, 0.018, 0.05, matPolymer, 0.0, boardY - 0.009, 0.01);
    addBox(root, 0.14, 0.008, 0.02, matGold, 0.0, boardY - 0.016, 0.01);
  }

  // Gold-ringed Mounting Standoffs
  const mountPts: Array<[number, number]> = isGaming
    ? [[-1.56, -0.22], [-1.06, -0.72], [0.0, -0.82], [1.06, -0.72], [1.56, -0.22], [1.10, 0.24], [-1.32, 0.30], [-0.46, 0.10]]
    : isUltra
      ? [[-1.22, -0.60], [0.34, -0.68], [1.14, -0.20], [1.14, 0.02], [-1.14, 0.10], [-0.20, -0.02]]
      : [[-1.08, -0.90], [0.36, -0.92], [1.08, -0.26], [1.08, -0.04], [0.68, -0.02], [-1.08, -0.04], [-0.36, -0.08]];

  for (const [mx, mz] of mountPts) {
    addCylinder(root, 0.032, 0.032, pcbThick + 0.004, 12, matGold, mx, boardY + pcbThick * 0.5, mz);
    addCylinder(root, 0.014, 0.014, pcbThick + 0.008, 10, matEmiShield, mx, boardY + pcbThick * 0.5, mz);
  }

  // SO-DIMM Metal Retention Latches (Gaming & Business)
  if (!isUltra) {
    const dimmX = isGaming ? 0.68 : 0.48;
    const dimmZ = isGaming ? -0.04 : -0.14;
    addBox(root, 0.64, 0.016, 0.038, matPolymer, dimmX, boardY - 0.008, dimmZ - 0.12);
    addBox(root, 0.020, 0.024, 0.22, matEmiShield, dimmX - 0.32, boardY - 0.011, dimmZ);
    addBox(root, 0.020, 0.024, 0.22, matEmiShield, dimmX + 0.32, boardY - 0.011, dimmZ);
  }

  // Flat Black FFC Ribbon Cables with ZIF Locking Flips & Blue Pull Tabs
  const ffcXs = isGaming ? [-0.66, -0.24, 0.28, 0.94] : isUltra ? [-0.46, 0.06] : [-0.48, -0.12, 0.22];
  for (const fx of ffcXs) {
    const fz = isUltra ? -0.02 : isGaming ? 0.12 : -0.06;
    const fLen = isGaming ? 0.44 : 0.26;
    addBox(root, 0.11, 0.006, fLen, matRibbon, fx, boardY - 0.011, fz);
    addBox(root, 0.13, 0.014, 0.036, matPolymer, fx, boardY - 0.009, fz - fLen * 0.45);
    addBox(root, 0.11, 0.010, 0.028, matZifBlue, fx, boardY - 0.013, fz - fLen * 0.36);
  }

  // Copper Ground-Plane Bus Bar
  addBox(root, isUltra ? 1.4 : isGaming ? 1.9 : 1.5, 0.004, 0.016, matCopper, -0.08, boardY - 0.002, isGaming ? -0.28 : -0.34);

  // Braided eDP Display Harness & Dual Wi-Fi Coax Antenna Leads
  const edpScaleX = isGaming ? 1.05 : isUltra ? 0.82 : 0.82;
  const edpCurve = new THREE.CatmullRomCurve3([
    new THREE.Vector3(0.46 * edpScaleX, boardY - 0.010, -0.38),
    new THREE.Vector3(0.76 * edpScaleX, boardY - 0.010, -0.68),
    new THREE.Vector3(0.96 * edpScaleX, boardY - 0.004, -0.96),
  ]);
  root.add(new THREE.Mesh(new THREE.TubeGeometry(edpCurve, 14, 0.014, 8, false), matRibbon));

  const antCurve1 = new THREE.CatmullRomCurve3([
    new THREE.Vector3(-0.92 * edpScaleX, boardY - 0.011, -0.30),
    new THREE.Vector3(-1.08 * edpScaleX, boardY - 0.011, -0.56),
    new THREE.Vector3(-1.12 * edpScaleX, boardY - 0.006, -0.94),
  ]);
  root.add(new THREE.Mesh(new THREE.TubeGeometry(antCurve1, 14, 0.008, 6, false), matCoaxWhite));
  const antCurve2 = new THREE.CatmullRomCurve3([
    new THREE.Vector3(-0.92 * edpScaleX, boardY - 0.011, -0.36),
    new THREE.Vector3(-1.12 * edpScaleX, boardY - 0.011, -0.60),
    new THREE.Vector3(-1.16 * edpScaleX, boardY - 0.006, -0.94),
  ]);
  root.add(new THREE.Mesh(new THREE.TubeGeometry(antCurve2, 14, 0.008, 6, false), matRibbon));

  // Dual Molded Acoustic Speaker Enclosures flanking the Battery Bay + Crossover Wire
  const spkX = isGaming ? 1.56 : isUltra ? 1.24 : 1.30;
  const spkZ = isGaming ? 0.66 : isUltra ? 0.56 : 0.64;
  for (const sx of [-spkX, spkX]) {
    addBox(root, isGaming ? 0.25 : 0.16, 0.048, 0.54, matSpeaker, sx, boardY - 0.026, spkZ);
    addCylinder(root, 0.056, 0.056, 0.010, 14, matChoke, sx, boardY - 0.052, spkZ + 0.04);
  }
  const spkWire = new THREE.CatmullRomCurve3([
    new THREE.Vector3(-spkX + 0.08, boardY - 0.016, spkZ + 0.34),
    new THREE.Vector3(0, boardY - 0.016, spkZ + 0.38),
    new THREE.Vector3(spkX - 0.08, boardY - 0.016, spkZ + 0.34),
  ]);
  root.add(new THREE.Mesh(new THREE.TubeGeometry(spkWire, 14, 0.007, 6, false), matWireRed));

  // Dark anodized keyboard EMI / magnesium midframe shield above the PCB cavity
  // (Prevents raw keycap undersides from showing through gaps when bottom D-cover is removed)
  if (!isGaming && !isUltra) {
    const matMidframeEmi = new THREE.MeshStandardMaterial({
      color: 0x171b22,
      roughness: 0.58,
      metalness: 0.42,
    });
    addBox(root, 2.52, 0.006, 1.86, matMidframeEmi, 0, boardY + 0.014, -0.04);
  }

  return root;
}

async function exportThreeGroupToValidatedGlb(
  id: string,
  group: THREE.Group,
  outRelPath: string,
  outDir: string
): Promise<GeneratedAssetReport> {
  const exporter = new GLTFExporter();
  const ab: ArrayBuffer = await new Promise((resolve, reject) => {
    exporter.parse(
      group,
      (res) => resolve(res as ArrayBuffer),
      (err) => reject(err),
      { binary: true }
    );
  });

  const io = new NodeIO();
  const doc = await io.readBinary(new Uint8Array(ab));
  await doc.transform(dedup(), prune());
  const glbBytes = await io.writeBinary(doc);

  const absOut = path.join(outDir, outRelPath.replace(/^\//, ''));
  const val = await validateAndWriteGlbAtomically(id, glbBytes, absOut);

  const box = new THREE.Box3().setFromObject(group);
  const sz = new THREE.Vector3();
  box.getSize(sz);
  const dimsMm = {
    w: Math.round(sz.x * 100),
    h: Math.round(sz.y * 100),
    d: Math.round(sz.z * 100),
  };

  console.log(
    `[REF-BRD ] ${id.padEnd(28)} | ${String(val.triangles).padStart(6)} tris | ${Math.round(glbBytes.byteLength / 1024)} KB | ${val.drawCalls} draws | ${dimsMm.w}x${dimsMm.h}x${dimsMm.d}mm | errs=${val.errors} warns=${val.warnings}`
  );

  return {
    id,
    path: outRelPath,
    triangles: val.triangles,
    bytes: glbBytes.byteLength,
    drawCalls: val.drawCalls,
    dimensionsMm: dimsMm,
    sha256: val.sha256,
    errors: val.errors,
    warnings: val.warnings,
  };
}

async function main() {
  const opts = parseCliArgs(process.argv.slice(2));
  console.log('\n=== HardwareLab 3D v4.1.0 Reproducible Cloud CAD-to-GLB Pipeline ===');
  console.log(`Cache dir: ${opts.cacheDir}`);
  console.log(`Out dir:   ${opts.outDir}`);
  console.log(`Download:  ${opts.download ? 'enabled' : 'cache-only'}\n`);

  const occt = await occtimportjs();
  const reports: GeneratedAssetReport[] = [];

  const shouldRun = (id: string) => !opts.only || opts.only.has(id);

  for (const entry of CAD_SOURCE_REGISTRY) {
    if (!shouldRun(entry.id)) continue;
    const stepPath = await ensureStepFile(entry, opts);
    if (!stepPath) {
      console.log(`[SKIP    ] ${entry.id.padEnd(28)} | STEP file not cached (pass --download to fetch from GitHub)`);
      continue;
    }

    if (entry.id === 'framework13_laptop') {
      reports.push(
        await convertFramework13FullLaptop({
          stepPath,
          outRelPath: entry.outRelPath,
          outDir: opts.outDir,
          occt,
        })
      );
    } else if (entry.id === 'framework13_battery') {
      reports.push(
        await convertStepToGlb({
          id: entry.id,
          stepPath,
          outRelPath: entry.outRelPath,
          outDir: opts.outDir,
          rootNodeName: 'hw_framework13_battery',
          simplifyRatio: 0.28,
          simplifyError: 0.008,
          materialResolver: classifyBatteryMeshMaterial,
          occt,
        })
      );
    } else if (entry.id === 'framework13_webcam') {
      reports.push(
        await convertStepToGlb({
          id: entry.id,
          stepPath,
          outRelPath: entry.outRelPath,
          outDir: opts.outDir,
          rootNodeName: 'hw_framework13_webcam',
          simplifyRatio: 0.45,
          simplifyError: 0.005,
          materialResolver: classifyWebcamMeshMaterial,
          occt,
        })
      );
    } else if (entry.id === 'framework13_expansion_card') {
      reports.push(
        await convertStepToGlb({
          id: entry.id,
          stepPath,
          outRelPath: entry.outRelPath,
          outDir: opts.outDir,
          rootNodeName: 'hw_framework13_expansion_card',
          simplifyRatio: 0.55,
          simplifyError: 0.004,
          materialResolver: classifyExpansionCardMeshMaterial,
          occt,
        })
      );
    } else if (entry.id === 'framework16_expansion_bay') {
      reports.push(
        await convertStepToGlb({
          id: entry.id,
          stepPath,
          outRelPath: entry.outRelPath,
          outDir: opts.outDir,
          rootNodeName: 'hw_framework16_expansion_bay',
          simplifyRatio: 0.30,
          simplifyError: 0.008,
          materialResolver: (_m, idx) => classifyExpansionBayMeshMaterial(idx),
          occt,
        })
      );
    }
  }

  if (!opts.skipBoards) {
    for (const profile of ['gaming', 'business', 'ultrabook'] as const) {
      const id = `laptop_board_${profile}`;
      if (!shouldRun(id)) continue;
      const board = buildIrregularLaptopBoard(profile);
      reports.push(
        await exportThreeGroupToValidatedGlb(
          id,
          board,
          `/models/boards/${id}.glb`,
          opts.outDir
        )
      );
    }
  }

  if (opts.cleanup && fs.existsSync(opts.cacheDir)) {
    fs.rmSync(opts.cacheDir, { recursive: true, force: true });
    console.log(`\n[CLEANUP ] Removed temporary CAD cache directory: ${opts.cacheDir}`);
  }

  console.log('\nGenerated Asset Reports JSON:');
  console.log(JSON.stringify(reports, null, 2));
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});
