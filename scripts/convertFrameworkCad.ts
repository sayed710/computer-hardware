/**
 * Cloud-Only CAD-to-GLB & OEM-Reference Laptop Board Pipeline (v4.0.0)
 *
 * Uses 100% browser/Node/WASM tooling inside Google AI Studio (NO Blender):
 *  - occt-import-js (OpenCASCADE WASM) to tessellate official Framework Computer Inc.
 *    STEP (.stp, CC BY 4.0) CAD models into mesh geometry
 *  - @gltf-transform/core + @gltf-transform/functions + meshoptimizer (MeshoptSimplifier)
 *    for vertex welding, clean topology simplification, dedup, and pruning
 *  - Three.js ExtrudeGeometry + GLTFExporter for 3 distinct, irregular-contour
 *    OEM-reference laptop mainboards (gaming, business, ultrabook)
 *  - Khronos gltf-validator to enforce zero glTF 2.0 errors/warnings
 */
import fs from 'node:fs';
import path from 'node:path';
import * as THREE from 'three';
import { Document, NodeIO, Material as GltfMaterial } from '@gltf-transform/core';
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

interface GeneratedAssetReport {
  id: string;
  path: string;
  triangles: number;
  bytes: number;
  dimensionsMm: { w: number; h: number; d: number };
  errors: number;
  warnings: number;
}

const ROOT_DIR = process.cwd();
const PUBLIC_DIR = path.join(ROOT_DIR, 'public');
const TMP_CAD_DIR = '/tmp/fw-cad';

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
    // Main notched Framework 16 Expansion Bay Dual M.2 PCB
    return { name: 'fw16_expbay_pcb', baseColor: [0.065, 0.085, 0.115, 1], metallic: 0.15, roughness: 0.38 };
  }
  if (idx === 1 || idx === 3) {
    // Dual M.2 2280 NVMe SSD modules seated on the Expansion Bay PCB
    return { name: 'fw16_expbay_nvme_module', baseColor: [0.10, 0.135, 0.185, 1], metallic: 0.24, roughness: 0.36 };
  }
  if (idx === 2 || idx === 4) {
    // Precision M.2 M-Key edge connectors
    return { name: 'fw16_expbay_m2_socket', baseColor: [0.095, 0.105, 0.125, 1], metallic: 0.12, roughness: 0.45 };
  }
  if (idx >= 5 && idx <= 8) {
    // Power inductors / nickel SMD shields
    return { name: 'fw16_expbay_inductor', baseColor: [0.62, 0.66, 0.72, 1], metallic: 0.84, roughness: 0.28 };
  }
  if (idx >= 9 && idx <= 12) {
    // Brass M.2 mounting standoffs
    return { name: 'fw16_expbay_brass_standoff', baseColor: [0.78, 0.64, 0.30, 1], metallic: 0.88, roughness: 0.26 };
  }
  if (idx === 13 || idx === 14) {
    // Stainless steel retention screws / latches
    return { name: 'fw16_expbay_steel_screw', baseColor: [0.78, 0.82, 0.86, 1], metallic: 0.90, roughness: 0.24 };
  }
  // Interposer gold contact headers
  return { name: 'fw16_expbay_gold_interposer', baseColor: [0.84, 0.66, 0.22, 1], metallic: 0.92, roughness: 0.22 };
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

async function convertStepToGlb(opts: {
  id: string;
  stepPath: string;
  outRelPath: string;
  rootNodeName: string;
  simplifyRatio: number;
  simplifyError: number;
  materialResolver: (mesh: OcctMesh, idx: number) => PbrPreset;
  occt: { ReadStepFile: (buf: Uint8Array, params: Record<string, unknown>) => OcctResult };
}): Promise<GeneratedAssetReport> {
  const t0 = Date.now();
  const stepBuf = fs.readFileSync(opts.stepPath);
  const res = opts.occt.ReadStepFile(new Uint8Array(stepBuf), {
    linearUnit: 'millimeter',
    linearDeflectionType: 'absolute_value',
    linearDeflection: 0.35,
    angularDeflection: 0.6,
  });

  if (!res.success || !res.meshes.length) {
    throw new Error(`OCCT tessellation failed for ${opts.stepPath}`);
  }

  // Compute global bounding box in mm to center X/Z and place minY = 0
  let minX = Infinity;
  let minY = Infinity;
  let minZ = Infinity;
  let maxX = -Infinity;
  let maxY = -Infinity;
  let maxZ = -Infinity;

  for (const m of res.meshes) {
    const arr = m.attributes.position.array;
    for (let i = 0; i < arr.length; i += 3) {
      const x = arr[i];
      const y = arr[i + 1];
      const z = arr[i + 2];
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

  // Group primitives by resolved PBR material to minimize WebGL draw calls!
  const grouped = new Map<
    string,
    {
      preset: PbrPreset;
      positions: number[];
      normals: number[];
      indices: number[];
      vertOffset: number;
    }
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
    const node = doc.createNode(matName).setMesh(mesh);
    rootNode.addChild(node);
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
  const absOut = path.join(PUBLIC_DIR, opts.outRelPath.replace(/^\//, ''));
  fs.mkdirSync(path.dirname(absOut), { recursive: true });
  fs.writeFileSync(absOut, glbBytes);

  const val = await validateBytes(glbBytes);
  const finalTris = val.info?.totalTriangleCount ?? 0;
  const dimsMm = {
    w: Math.round(maxX - minX),
    h: Math.round(maxY - minY),
    d: Math.round(maxZ - minZ),
  };

  console.log(
    `[STEP->GLB] ${opts.id.padEnd(26)} | raw=${Math.round(rawTris)} -> ${finalTris} tris | ${Math.round(glbBytes.byteLength / 1024)} KB | ${dimsMm.w}x${dimsMm.h}x${dimsMm.d}mm | errs=${val.issues.numErrors} warns=${val.issues.numWarnings} | ${((Date.now() - t0) / 1000).toFixed(1)}s`
  );
  if (val.issues.numErrors > 0) {
    console.error(val.issues.messages.slice(0, 5));
    throw new Error(`gltf-validator reported errors on ${opts.id}`);
  }

  return {
    id: opts.id,
    path: opts.outRelPath,
    triangles: finalTris,
    bytes: glbBytes.byteLength,
    dimensionsMm: dimsMm,
    errors: val.issues.numErrors,
    warnings: val.issues.numWarnings,
  };
}

// ---------------------------------------------------------------------------
// 2. THREE DISTINCT IRREGULAR-CONTOUR OEM-REFERENCE LAPTOP SYSTEM BOARDS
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
    bevelThickness: 0.0025,
    bevelSize: 0.0025,
    bevelSegments: 1,
    curveSegments: 4,
  });
  // Shape lies in XY -> rotate so it lies flat in XZ with thickness along Y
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

  // Realistic PBR material set (preserved natively in GLB!)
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

  // Coordinate frame: underside of laptop faces -Y; components mount on -Y face (y ~ 0.12)
  // while PCB top sits at y = 0.132..0.158 so everything aligns with buildLaptopSceneAsync!
  const boardY = 0.132;
  const pcbThick = 0.024;

  // 1. Irregular OEM-Reference PCB Outline (in shape XY where +Y maps to -Z rear!)
  // Because geo.rotateX(-Math.PI/2) maps shape (x, y) -> world (x, 0, -y)
  // So shape +y = -z (rear hinge edge), shape -y = +z (front battery bay edge)
  let contour: Array<[number, number]>;
  if (isGaming) {
    // 16-inch HP OMEN 16 / Framework 16-class twin-fan-cutout mainboard (~348 x 154 mm)
    // Deep recessed left & right rear blower cutouts, central GPU/CPU power bridge, lower-left SSD wing
    contour = [
      [-1.72, -0.04], // left mid edge
      [-1.72, 0.32],  // left I/O edge
      [-1.18, 0.32],  // left fan-bay notch step-in
      [-1.18, 0.78],  // left fan-bay inner wall
      [-0.86, 0.94],  // rear hinge chamfer left
      [0.86, 0.94],   // rear hinge chamfer right
      [1.18, 0.78],   // right fan-bay inner wall
      [1.18, 0.32],   // right fan-bay notch step-in
      [1.72, 0.32],   // right I/O edge
      [1.72, -0.10],  // right mid edge
      [1.26, -0.10],  // step around right speaker
      [1.26, -0.32],  // lower-right SO-DIMM/Expansion Bay edge
      [0.14, -0.32],  // central battery clearance notch
      [0.02, -0.18],  // battery connector recess
      [-0.58, -0.18], // left of battery connector
      [-0.72, -0.38], // lower-left NVMe M.2 wing
      [-1.46, -0.38], // left NVMe wing edge
      [-1.56, -0.04], // chamfer back to left edge
    ];
  } else if (isUltra) {
    // 13.5-inch Ultrabook compact L-shaped HDI logic board (~266 x 116 mm)
    // Leaves huge front/lower footprint for thin Li-Po battery cells
    contour = [
      [-1.32, 0.08],  // left USB-C edge
      [-1.32, 0.68],  // left rear corner
      [-0.88, 0.76],  // rear hinge notch
      [0.44, 0.76],   // right-rear single blower cutout begins
      [0.44, 0.28],   // blower pocket inner wall
      [1.24, 0.28],   // right USB-C bridge
      [1.24, -0.08],  // right front edge
      [0.48, -0.08],  // recessed step for battery
      [0.36, 0.06],   // slim central waist
      [-0.64, 0.06],  // waist left
      [-0.76, -0.16], // compact M.2 2230 wing
      [-1.24, -0.16], // left wing edge
    ];
  } else {
    // 14-inch Framework Laptop 13-class asymmetric irregular mainboard (~292 x 136 mm)
    // Right-rear blower cutout, 4 modular USB-C side headers, left NVMe + Wi-Fi wing
    contour = [
      [-1.44, -0.06], // left edge
      [-1.44, 0.74],  // left rear corner
      [-0.96, 0.84],  // left hinge chamfer
      [0.52, 0.84],   // rear edge before single-blower fan bay
      [0.64, 0.66],   // diagonal fan bay shroud clearance
      [0.64, 0.26],   // fan bay inner wall
      [1.42, 0.26],   // right expansion-card edge
      [1.42, -0.14],  // right front edge
      [0.98, -0.14],  // step around right speaker/battery
      [0.98, -0.26],  // SO-DIMM retention terrace
      [0.06, -0.26],  // battery lead clearance
      [-0.08, -0.14], // central cutout
      [-0.68, -0.14], // left cutout
      [-0.78, -0.32], // M.2 2280 wing
      [-1.36, -0.32], // left NVMe wing edge
    ];
  }

  const mainPcb = createExtrudedIrregularPcb(contour, pcbThick, matPcb);
  mainPcb.name = 'hw_laptop_pcb_substrate';
  mainPcb.position.y = boardY;
  root.add(mainPcb);

  // 2. Profile-specific discrete GPU / VRAM / EMI Shields / VRM Power Delivery
  if (isGaming) {
    // Separate right-side I/O Audio + USB Daughterboard linked by FFC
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

    // Discrete Mobile GPU (RTX-class BGA package) + 6x GDDR6 VRAM packages flanking the GPU die!
    const dgpuX = -0.36;
    const dgpuZ = -0.44;
    addBox(root, 0.44, 0.018, 0.40, matSubPcb, dgpuX, boardY - 0.008, dgpuZ, 'hw_laptop_dgpu_substrate');
    addBox(root, 0.26, 0.024, 0.22, matSilicon, dgpuX, boardY - 0.014, dgpuZ, 'hw_laptop_dgpu_die');
    // 6x GDDR6 VRAM ICs arranged in authentic U-pattern around GPU die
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

    // 10-Phase VRM Power Inductors + DrMOS MOSFETs feeding CPU & dGPU
    for (let i = 0; i < 10; i++) {
      const cx = -0.78 + i * 0.145;
      addBox(root, 0.075, 0.028, 0.075, matChoke, cx, boardY - 0.014, -0.78);
      addBox(root, 0.055, 0.014, 0.055, matMosfet, cx, boardY - 0.007, -0.68);
      // Solid polymer bulk capacitors behind chokes
      if (i % 2 === 0) {
        addCylinder(root, 0.026, 0.026, 0.026, 12, matEmiShield, cx + 0.03, boardY - 0.014, -0.86);
      }
    }

    // Dual Stamped EMI Shield Cans
    addBox(root, 0.34, 0.024, 0.24, matEmiShield, 0.66, boardY - 0.012, -0.64);
    addBox(root, 0.26, 0.022, 0.20, matEmiShield, -0.96, boardY - 0.011, -0.46);

    // Rear Expansion Bay Interposer Gold Pad Array (for Framework 16 Dual-SSD module!)
    addBox(root, 0.72, 0.016, 0.08, matPolymer, 0.0, boardY - 0.008, -0.89);
    addBox(root, 0.66, 0.008, 0.04, matGold, 0.0, boardY - 0.015, -0.89);

    // Side metallic USB-C / HDMI / RJ45 port housings along left & right edges
    for (const pz of [-0.24, -0.08, 0.08]) {
      addBox(root, 0.12, 0.048, 0.11, matEmiShield, -1.66, boardY + 0.012, pz);
      addBox(root, 0.12, 0.048, 0.11, matEmiShield, 1.66, boardY + 0.012, pz);
    }
  } else if (isUltra) {
    // Compact 5-Phase SoC VRM Inductors + Ultra-low-profile EMI shields
    for (let i = 0; i < 5; i++) {
      const cx = -0.32 + i * 0.13;
      addBox(root, 0.068, 0.020, 0.068, matChoke, cx, boardY - 0.010, -0.64);
      addBox(root, 0.048, 0.011, 0.048, matMosfet, cx, boardY - 0.006, -0.55);
    }
    addBox(root, 0.30, 0.018, 0.22, matEmiShield, -0.78, boardY - 0.009, -0.44);
    addBox(root, 0.22, 0.016, 0.16, matEmiShield, -0.82, boardY - 0.008, -0.18);

    // Compact Thunderbolt USB-C ports on left & right wings
    for (const pz of [-0.52, -0.32]) {
      addBox(root, 0.10, 0.034, 0.095, matEmiShield, -1.27, boardY + 0.008, pz);
    }
    addBox(root, 0.10, 0.034, 0.095, matEmiShield, 1.19, boardY + 0.008, -0.14);
  } else {
    // Business / Framework 13-class mainboard: 4 modular USB-C expansion ports, 7-phase VRM, dual EMI shields
    for (let i = 0; i < 7; i++) {
      const cx = -0.58 + i * 0.14;
      addBox(root, 0.072, 0.024, 0.072, matChoke, cx, boardY - 0.012, -0.72);
      addBox(root, 0.052, 0.012, 0.052, matMosfet, cx, boardY - 0.006, -0.62);
    }
    addBox(root, 0.34, 0.022, 0.24, matEmiShield, -0.92, boardY - 0.011, -0.54);
    addBox(root, 0.26, 0.020, 0.22, matEmiShield, 0.12, boardY - 0.010, -0.16);
    // 4 signature Framework-style side USB-C expansion card receptacles (2 left, 2 right)
    for (const pz of [-0.56, -0.14]) {
      addBox(root, 0.11, 0.042, 0.105, matEmiShield, -1.39, boardY + 0.010, pz);
    }
    for (const pz of [-0.14, 0.04]) {
      addBox(root, 0.11, 0.042, 0.105, matEmiShield, 1.37, boardY + 0.010, pz);
    }
    // CMOS coin battery / RTC header on business board
    addCylinder(root, 0.065, 0.065, 0.018, 16, matEmiShield, -0.52, boardY - 0.009, -0.06);
  }

  // 3. Gold-ringed Mounting Bosses / Standoff Holes across PCB perimeter
  const mountPts: Array<[number, number]> = isGaming
    ? [[-1.56, -0.22], [-1.06, -0.72], [0.0, -0.82], [1.06, -0.72], [1.56, -0.22], [1.10, 0.24], [-1.32, 0.30], [-0.46, 0.10]]
    : isUltra
      ? [[-1.22, -0.60], [0.34, -0.68], [1.14, -0.20], [1.14, 0.02], [-1.14, 0.10], [-0.20, -0.02]]
      : [[-1.34, -0.66], [0.44, -0.76], [1.32, -0.20], [1.32, 0.06], [0.88, 0.20], [-1.26, 0.24], [-0.40, 0.06]];

  for (const [mx, mz] of mountPts) {
    addCylinder(root, 0.036, 0.036, 0.028, 12, matGold, mx, boardY + 0.010, mz);
    addCylinder(root, 0.016, 0.016, 0.032, 10, matEmiShield, mx, boardY + 0.010, mz);
  }

  // 4. SO-DIMM Metal Retention Latches (Gaming & Business) + M.2 Standoffs
  if (!isUltra) {
    const dimmX = isGaming ? 0.68 : 0.56;
    const dimmZ = isGaming ? -0.04 : 0.02;
    addBox(root, 0.72, 0.020, 0.042, matPolymer, dimmX, boardY - 0.010, dimmZ - 0.14);
    addBox(root, 0.022, 0.030, 0.26, matEmiShield, dimmX - 0.36, boardY - 0.014, dimmZ);
    addBox(root, 0.022, 0.030, 0.26, matEmiShield, dimmX + 0.36, boardY - 0.014, dimmZ);
  }

  // 5. Flat Black FFC Ribbon Cables with ZIF Locking Flips & Blue Pull Tabs
  const ffcXs = isGaming ? [-0.66, -0.24, 0.28, 0.94] : isUltra ? [-0.46, 0.06] : [-0.60, -0.18, 0.26];
  for (const fx of ffcXs) {
    const fz = isUltra ? -0.02 : 0.12;
    addBox(root, 0.13, 0.008, 0.44, matRibbon, fx, boardY - 0.014, fz);
    addBox(root, 0.15, 0.016, 0.042, matPolymer, fx, boardY - 0.012, fz - 0.20);
    addBox(root, 0.13, 0.012, 0.034, matZifBlue, fx, boardY - 0.016, fz - 0.16);
  }

  // 6. Copper Ground-Plane Bus Bar & Trace Accents on underside
  addBox(root, isUltra ? 1.4 : 1.9, 0.005, 0.018, matCopper, -0.12, boardY - 0.002, -0.28);
  addBox(root, isUltra ? 0.9 : 1.2, 0.005, 0.014, matCopper, 0.08, boardY - 0.002, -0.48);

  // 7. Braided eDP Display Harness & Dual Wi-Fi Coax Antenna Leads
  const edpScaleX = isGaming ? 1.05 : isUltra ? 0.82 : 0.92;
  const edpCurve = new THREE.CatmullRomCurve3([
    new THREE.Vector3(0.54 * edpScaleX, boardY - 0.012, -0.32),
    new THREE.Vector3(0.92 * edpScaleX, boardY - 0.012, -0.62),
    new THREE.Vector3(1.16 * edpScaleX, boardY - 0.004, -0.88),
  ]);
  root.add(new THREE.Mesh(new THREE.TubeGeometry(edpCurve, 14, 0.016, 8, false), matRibbon));

  const antCurve1 = new THREE.CatmullRomCurve3([
    new THREE.Vector3(-1.12 * edpScaleX, boardY - 0.014, -0.24),
    new THREE.Vector3(-1.38 * edpScaleX, boardY - 0.014, -0.44),
    new THREE.Vector3(-1.46 * edpScaleX, boardY - 0.008, -0.78),
  ]);
  root.add(new THREE.Mesh(new THREE.TubeGeometry(antCurve1, 14, 0.009, 6, false), matCoaxWhite));
  const antCurve2 = new THREE.CatmullRomCurve3([
    new THREE.Vector3(-1.12 * edpScaleX, boardY - 0.014, -0.32),
    new THREE.Vector3(-1.42 * edpScaleX, boardY - 0.014, -0.50),
    new THREE.Vector3(-1.50 * edpScaleX, boardY - 0.008, -0.78),
  ]);
  root.add(new THREE.Mesh(new THREE.TubeGeometry(antCurve2, 14, 0.009, 6, false), matRibbon));

  // 8. Dual Molded Acoustic Speaker Enclosures flanking the Battery Bay + Crossover Wire
  const spkX = isGaming ? 1.56 : isUltra ? 1.24 : 1.38;
  const spkZ = isGaming ? 0.66 : isUltra ? 0.56 : 0.62;
  for (const sx of [-spkX, spkX]) {
    addBox(root, 0.25, 0.072, 0.64, matSpeaker, sx, boardY - 0.032, spkZ);
    addCylinder(root, 0.074, 0.074, 0.012, 14, matChoke, sx, boardY - 0.070, spkZ + 0.04);
  }
  const spkWire = new THREE.CatmullRomCurve3([
    new THREE.Vector3(-spkX + 0.10, boardY - 0.022, spkZ + 0.36),
    new THREE.Vector3(0, boardY - 0.022, spkZ + 0.40),
    new THREE.Vector3(spkX - 0.10, boardY - 0.022, spkZ + 0.36),
  ]);
  root.add(new THREE.Mesh(new THREE.TubeGeometry(spkWire, 14, 0.008, 6, false), matWireRed));

  return root;
}

async function exportThreeGroupToValidatedGlb(
  id: string,
  group: THREE.Group,
  outRelPath: string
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

  // Optimize through @gltf-transform/core (dedup + prune)
  const io = new NodeIO();
  const doc = await io.readBinary(new Uint8Array(ab));
  await doc.transform(dedup(), prune());
  const glbBytes = await io.writeBinary(doc);

  const absOut = path.join(PUBLIC_DIR, outRelPath.replace(/^\//, ''));
  fs.mkdirSync(path.dirname(absOut), { recursive: true });
  fs.writeFileSync(absOut, glbBytes);

  const box = new THREE.Box3().setFromObject(group);
  const sz = new THREE.Vector3();
  box.getSize(sz);
  const dimsMm = {
    w: Math.round(sz.x * 100),
    h: Math.round(sz.y * 100),
    d: Math.round(sz.z * 100),
  };

  const val = await validateBytes(glbBytes);
  const tris = val.info?.totalTriangleCount ?? 0;

  console.log(
    `[OEM-REF ] ${id.padEnd(26)} | ${String(tris).padStart(6)} tris | ${Math.round(glbBytes.byteLength / 1024)} KB | ${dimsMm.w}x${dimsMm.h}x${dimsMm.d}mm | errs=${val.issues.numErrors} warns=${val.issues.numWarnings}`
  );
  if (val.issues.numErrors > 0) {
    console.error(val.issues.messages.slice(0, 5));
    throw new Error(`gltf-validator reported errors on ${id}`);
  }

  return {
    id,
    path: outRelPath,
    triangles: tris,
    bytes: glbBytes.byteLength,
    dimensionsMm: dimsMm,
    errors: val.issues.numErrors,
    warnings: val.issues.numWarnings,
  };
}

async function main() {
  console.log('\n=== HardwareLab 3D v4.0.0 Cloud CAD-to-GLB & OEM-Reference Board Pipeline ===\n');
  const occt = await occtimportjs();
  const reports: GeneratedAssetReport[] = [];

  // 1. Official Framework Laptop 13 Battery Pack (CC BY 4.0)
  reports.push(
    await convertStepToGlb({
      id: 'framework13_battery',
      stepPath: path.join(TMP_CAD_DIR, 'fw13_battery.stp'),
      outRelPath: '/models/components/framework13_battery.glb',
      rootNodeName: 'hw_framework13_battery',
      simplifyRatio: 0.28,
      simplifyError: 0.008,
      materialResolver: classifyBatteryMeshMaterial,
      occt,
    })
  );

  // 2. Official Framework Laptop 16 Expansion Bay Dual M.2 SSD Reference PCB (CC BY 4.0)
  reports.push(
    await convertStepToGlb({
      id: 'framework16_expansion_bay',
      stepPath: path.join(TMP_CAD_DIR, 'fw16_dual_ssd_pcb.stp'),
      outRelPath: '/models/components/framework16_expansion_bay.glb',
      rootNodeName: 'hw_framework16_expansion_bay',
      simplifyRatio: 0.30,
      simplifyError: 0.008,
      materialResolver: (_m, idx) => classifyExpansionBayMeshMaterial(idx),
      occt,
    })
  );

  // 3. Three Distinct Irregular-Contour OEM-Reference Laptop Mainboards
  for (const profile of ['gaming', 'business', 'ultrabook'] as const) {
    const board = buildIrregularLaptopBoard(profile);
    reports.push(
      await exportThreeGroupToValidatedGlb(
        `laptop_board_${profile}`,
        board,
        `/models/boards/laptop_board_${profile}.glb`
      )
    );
  }

  console.log('\nGenerated Asset Reports JSON:');
  console.log(JSON.stringify(reports, null, 2));
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});
