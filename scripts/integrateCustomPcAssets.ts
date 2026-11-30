/**
 * Direct Professional Asset Acquisition & Integration Pipeline (v4.2.0)
 *
 * Normalizes, optimizes, and packages the 7 validated CC BY 4.0 hardware GLBs
 * acquired from https://github.com/Jacob-Baker-Git/CustomPc (commit d2eea8451924634aeb8e1af41b12a41d0aa9790c)
 * after independent Sketchfab v3 API license verification and visual evaluation:
 *
 *  ACCEPTED & UPGRADED (7 assets):
 *   1. case.glb        -> public/models/chassis/desktop_mid_tower.glb (Fractal Design Meshify C + 3x 120mm fans)
 *   2. motherboard.glb -> public/models/boards/motherboard_atx.glb    (ASUS ROG Strix B550-F Gaming AM4/DDR4)
 *   3. gpu.glb         -> public/models/components/gpu_triple_fan.glb (NVIDIA GeForce RTX 3080 Founders Edition)
 *   4. ram.glb         -> public/models/components/ram_ddr4.glb       (Corsair Vengeance RGB Pro DDR4 Dual-Channel Kit)
 *   5. storage.glb     -> public/models/components/nvme_m2_2280.glb   (Samsung 990 Pro 1TB M.2 2280 NVMe SSD)
 *   6. fan.glb         -> public/models/components/case_fan_120.glb   (120mm Matte-Black Axial Computer Fan)
 *   7. cpu.glb         -> public/models/components/cpu_desktop.glb    (Intel LGA Desktop Processor — Library Only, NOT mounted on AM4 B550-F)
 *
 *  REJECTED (2 assets — retained superior existing models):
 *   - psu.glb    (Groovex): floating stray mesh artifact, cubic non-ATX aspect ratio, zero textures, crude extruded text
 *   - cooler.glb (Denzerru): untextured blown-out flat white radiator without fin detail, simplistic cylinder pump
 *
 * Runs 100% in Node.js (zero Blender, zero local desktop 3D software).
 */
import crypto from 'node:crypto';
import fs from 'node:fs';
import path from 'node:path';
import { Document, getBounds, Material, Mesh, Node as GltfNode, NodeIO, Primitive } from '@gltf-transform/core';
import { ALL_EXTENSIONS } from '@gltf-transform/extensions';
import { cloneDocument, dedup, meshopt, prune, simplify, weld } from '@gltf-transform/functions';
import { MeshoptDecoder, MeshoptEncoder, MeshoptSimplifier } from 'meshoptimizer';
import { validateBytes } from 'gltf-validator';

const STAGING_DIR = '/tmp/custompc-staging';
const PUBLIC_MODELS_DIR = path.join(process.cwd(), 'public', 'models');

type Mat4 = number[];

const EXPECTED_SOURCE_SHA256: Record<string, string> = {
  'case.glb': 'bc459f3cefe029bd3ef41180b99ead27365a7797acba08e3a3c3c23b53eaab4a',
  'motherboard.glb': 'd100590563e86c13d74eb38dc5be3599c7aee4b221a04a33a6e94895861190b4',
  'gpu.glb': '027b9135933e71839572007c5cd5208a137da598ab8d122f64bacaaf3682522b',
  'ram.glb': '6a8533f4272f540d7213b82e7dd541c07e0c0856ba81d0a70ba6755fe68c63e4',
  'cpu.glb': '98f5a17c4c8a7130f68fef110088312fd4edc77f84c0fdbfdb14f2eed81a4818',
  'storage.glb': '6f0657646486fc7eb5cdc4cfc7b7ec2ea8bd767a04123d770340f55e85eaa22a',
  'fan.glb': '6f176d1d32ecc955a4df8869b483d9125b41bb9562997e5b975e2e4a48f5e39b',
};

function identityMat4(): Mat4 {
  return [1, 0, 0, 0, 0, 1, 0, 0, 0, 0, 1, 0, 0, 0, 0, 1];
}

function mulMat4(a: Mat4, b: Mat4): Mat4 {
  const out = new Array<number>(16).fill(0);
  for (let c = 0; c < 4; c++) {
    for (let r = 0; r < 4; r++) {
      out[c * 4 + r] =
        a[0 * 4 + r] * b[c * 4 + 0] +
        a[1 * 4 + r] * b[c * 4 + 1] +
        a[2 * 4 + r] * b[c * 4 + 2] +
        a[3 * 4 + r] * b[c * 4 + 3];
    }
  }
  return out;
}

function makeTranslateMat4(tx: number, ty: number, tz: number): Mat4 {
  return [1, 0, 0, 0, 0, 1, 0, 0, 0, 0, 1, 0, tx, ty, tz, 1];
}

function makeScaleMat4(sx: number, sy: number, sz: number): Mat4 {
  return [sx, 0, 0, 0, 0, sy, 0, 0, 0, 0, sz, 0, 0, 0, 0, 1];
}

function makeRotZMat4(rad: number): Mat4 {
  const c = Math.cos(rad);
  const s = Math.sin(rad);
  return [c, s, 0, 0, -s, c, 0, 0, 0, 0, 1, 0, 0, 0, 0, 1];
}

function makeRotYMat4(rad: number): Mat4 {
  const c = Math.cos(rad);
  const s = Math.sin(rad);
  return [c, 0, -s, 0, 0, 1, 0, 0, s, 0, c, 0, 0, 0, 0, 1];
}

function invertMat3FromMat4(m: Mat4): number[] {
  // Inverse transpose of upper-left 3x3 for normal transformation
  const a00 = m[0], a01 = m[4], a02 = m[8];
  const a10 = m[1], a11 = m[5], a12 = m[9];
  const a20 = m[2], a21 = m[6], a22 = m[10];
  const b01 = a22 * a11 - a12 * a21;
  const b11 = -a22 * a10 + a12 * a20;
  const b21 = a21 * a10 - a11 * a20;
  let det = a00 * b01 + a01 * b11 + a02 * b21;
  if (Math.abs(det) < 1e-12) det = 1;
  const invDet = 1 / det;
  // Column-major transpose of inverse = row-major inverse
  return [
    b01 * invDet,
    (-a22 * a01 + a02 * a21) * invDet,
    (a12 * a01 - a02 * a11) * invDet,
    b11 * invDet,
    (a22 * a00 - a02 * a20) * invDet,
    (-a12 * a00 + a02 * a10) * invDet,
    b21 * invDet,
    (-a21 * a00 + a01 * a20) * invDet,
    (a11 * a00 - a01 * a10) * invDet,
  ];
}

function transformPrimitiveInPlace(prim: Primitive, mat: Mat4) {
  const pos = prim.getAttribute('POSITION');
  if (pos) {
    const v = [0, 0, 0];
    for (let i = 0; i < pos.getCount(); i++) {
      pos.getElement(i, v);
      const x = mat[0] * v[0] + mat[4] * v[1] + mat[8] * v[2] + mat[12];
      const y = mat[1] * v[0] + mat[5] * v[1] + mat[9] * v[2] + mat[13];
      const z = mat[2] * v[0] + mat[6] * v[1] + mat[10] * v[2] + mat[14];
      pos.setElement(i, [x, y, z]);
    }
  }
  const nrmMat = invertMat3FromMat4(mat);
  const nrm = prim.getAttribute('NORMAL');
  if (nrm) {
    const v = [0, 0, 0];
    for (let i = 0; i < nrm.getCount(); i++) {
      nrm.getElement(i, v);
      const nx = nrmMat[0] * v[0] + nrmMat[3] * v[1] + nrmMat[6] * v[2];
      const ny = nrmMat[1] * v[0] + nrmMat[4] * v[1] + nrmMat[7] * v[2];
      const nz = nrmMat[2] * v[0] + nrmMat[5] * v[1] + nrmMat[8] * v[2];
      const len = Math.hypot(nx, ny, nz) || 1;
      nrm.setElement(i, [nx / len, ny / len, nz / len]);
    }
  }
  const tan = prim.getAttribute('TANGENT');
  if (tan) {
    const v = [0, 0, 0, 1];
    for (let i = 0; i < tan.getCount(); i++) {
      tan.getElement(i, v);
      const tx = mat[0] * v[0] + mat[4] * v[1] + mat[8] * v[2];
      const ty = mat[1] * v[0] + mat[5] * v[1] + mat[9] * v[2];
      const tz = mat[2] * v[0] + mat[6] * v[1] + mat[10] * v[2];
      const len = Math.hypot(tx, ty, tz) || 1;
      tan.setElement(i, [tx / len, ty / len, tz / len, v[3]]);
    }
  }
}

interface FlattenedMeshEntry {
  nodeName: string;
  mesh: Mesh;
  worldMat: Mat4;
}

function collectWorldMeshes(doc: Document): FlattenedMeshEntry[] {
  const out: FlattenedMeshEntry[] = [];
  const walk = (node: GltfNode, pm: Mat4) => {
    const wm = mulMat4(pm, node.getMatrix() as unknown as Mat4);
    const mesh = node.getMesh();
    if (mesh) {
      out.push({ nodeName: node.getName(), mesh, worldMat: wm });
    }
    for (const c of node.listChildren()) {
      walk(c, wm);
    }
  };
  const scene = doc.getRoot().listScenes()[0];
  if (scene) {
    for (const c of scene.listChildren()) walk(c, identityMat4());
  }
  return out;
}

function computeEntriesBBox(entries: FlattenedMeshEntry[], extraMat?: Mat4) {
  const min = [Infinity, Infinity, Infinity];
  const max = [-Infinity, -Infinity, -Infinity];
  const v = [0, 0, 0];
  for (const e of entries) {
    const m = extraMat ? mulMat4(extraMat, e.worldMat) : e.worldMat;
    for (const p of e.mesh.listPrimitives()) {
      const pos = p.getAttribute('POSITION');
      if (!pos) continue;
      for (let i = 0; i < pos.getCount(); i++) {
        pos.getElement(i, v);
        const wx = m[0] * v[0] + m[4] * v[1] + m[8] * v[2] + m[12];
        const wy = m[1] * v[0] + m[5] * v[1] + m[9] * v[2] + m[13];
        const wz = m[2] * v[0] + m[6] * v[1] + m[10] * v[2] + m[14];
        if (wx < min[0]) min[0] = wx;
        if (wx > max[0]) max[0] = wx;
        if (wy < min[1]) min[1] = wy;
        if (wy > max[1]) max[1] = wy;
        if (wz < min[2]) min[2] = wz;
        if (wz > max[2]) max[2] = wz;
      }
    }
  }
  return {
    min,
    max,
    size: [max[0] - min[0], max[1] - min[1], max[2] - min[2]],
    center: [(min[0] + max[0]) / 2, (min[1] + max[1]) / 2, (min[2] + max[2]) / 2],
  };
}

function cloneMeshWithTransform(doc: Document, srcMesh: Mesh, mat: Mat4, newName: string): Mesh {
  const outMesh = doc.createMesh(newName);
  const buf = doc.getRoot().listBuffers()[0] || doc.createBuffer();
  for (const srcPrim of srcMesh.listPrimitives()) {
    const p = doc.createPrimitive();
    p.setMode(srcPrim.getMode());
    if (srcPrim.getMaterial()) p.setMaterial(srcPrim.getMaterial());
    const idx = srcPrim.getIndices();
    if (idx) {
      const arr = idx.getArray()!;
      const copyArr = new (arr.constructor as new (a: ArrayLike<number>) => typeof arr)(arr);
      p.setIndices(doc.createAccessor().setType('SCALAR').setArray(copyArr).setBuffer(buf));
    }
    for (const sem of srcPrim.listSemantics()) {
      const attr = srcPrim.getAttribute(sem)!;
      if (sem === 'JOINTS_0' || sem === 'WEIGHTS_0') continue; // strip skeletal skinning
      const isSpatial = sem === 'POSITION' || sem === 'NORMAL' || sem === 'TANGENT';
      let copyArr: Float32Array | Uint16Array | Uint32Array | Uint8Array;
      if (isSpatial) {
        const elSize = attr.getElementSize();
        const count = attr.getCount();
        copyArr = new Float32Array(count * elSize);
        const tmp = new Array<number>(elSize).fill(0);
        for (let i = 0; i < count; i++) {
          attr.getElement(i, tmp);
          for (let k = 0; k < elSize; k++) copyArr[i * elSize + k] = tmp[k];
        }
      } else {
        const arr = attr.getArray()!;
        copyArr = new (arr.constructor as new (a: ArrayLike<number>) => typeof arr)(arr);
      }
      const acc = doc
        .createAccessor()
        .setType(attr.getType())
        .setArray(copyArr)
        .setNormalized(isSpatial ? false : attr.getNormalized())
        .setBuffer(buf);
      p.setAttribute(sem, acc);
    }
    transformPrimitiveInPlace(p, mat);
    outMesh.addPrimitive(p);
  }
  return outMesh;
}

function resetSceneToSingleRoot(doc: Document, rootName: string): GltfNode {
  for (const anim of doc.getRoot().listAnimations()) anim.dispose();
  for (const skin of doc.getRoot().listSkins()) skin.dispose();
  const scene = doc.getRoot().listScenes()[0] || doc.createScene('Scene');
  for (const ch of [...scene.listChildren()]) {
    scene.removeChild(ch);
  }
  const root = doc.createNode(rootName);
  scene.addChild(root);
  return root;
}

async function writeAndValidate(
  io: NodeIO,
  doc: Document,
  relOutPath: string,
  opts?: { compress?: boolean; simplifyRatio?: number; simplifyError?: number }
) {
  await doc.transform(
    prune({ keepAttributes: true, keepLeaves: false }),
    dedup()
  );
  if (opts?.simplifyRatio && opts.simplifyRatio < 1) {
    await doc.transform(
      weld(),
      simplify({ simplifier: MeshoptSimplifier, ratio: opts.simplifyRatio, error: opts.simplifyError ?? 0.002 })
    );
  }
  // Measure exact float32 bounds before quantization/meshopt
  const preBbox = computeEntriesBBox(collectWorldMeshes(doc));

  if (opts?.compress !== false) {
    await doc.transform(meshopt({ encoder: MeshoptEncoder, level: 'medium' }));
  }

  const outPath = path.join(PUBLIC_MODELS_DIR, relOutPath);
  fs.mkdirSync(path.dirname(outPath), { recursive: true });
  await io.write(outPath, doc);

  const bytes = fs.readFileSync(outPath);
  const sha256 = crypto.createHash('sha256').update(bytes).digest('hex');
  const report = await validateBytes(new Uint8Array(bytes));
  const errs = report.issues.numErrors;
  const warns = report.issues.numWarnings;
  const tris = report.info?.totalTriangleCount ?? 0;
  const mats = report.info?.materialCount ?? 0;

  // Verify final post-compression scene bounds using @gltf-transform's getBounds (handles quantized accessors)
  const verifyDoc = await io.read(outPath);
  const scene = verifyDoc.getRoot().listScenes()[0];
  const postBounds = scene ? getBounds(scene) : { min: preBbox.min, max: preBbox.max };
  const size = [
    postBounds.max[0] - postBounds.min[0],
    postBounds.max[1] - postBounds.min[1],
    postBounds.max[2] - postBounds.min[2],
  ];
  const dimsMm = {
    w: Math.round(size[0] * 100),
    h: Math.round(size[1] * 100),
    d: Math.round(size[2] * 100),
  };

  console.log(
    `[OK] ${relOutPath.padEnd(36)} | ${String(tris).padStart(7)} tris | ${String(Math.round(bytes.length / 1024)).padStart(5)} KB | ${String(mats).padStart(2)} mats | dims=${dimsMm.w}x${dimsMm.h}x${dimsMm.d}mm | errs=${errs} warns=${warns} | sha256=${sha256.slice(0, 12)}`
  );
  if (errs > 0 || warns > 0) {
    for (const msg of report.issues.messages.filter((m) => m.severity <= 1).slice(0, 8)) {
      console.log(`     -> sev=${msg.severity} ${msg.code}: ${msg.message} (${msg.pointer ?? ''})`);
    }
  }
  if (errs > 0) {
    throw new Error(`Khronos gltf-validator failed on ${relOutPath} with ${errs} error(s)`);
  }
  return {
    relOutPath,
    tris,
    bytes: bytes.length,
    sha256,
    dimsMm,
    bbox: {
      min: postBounds.min,
      max: postBounds.max,
      size,
      center: [
        (postBounds.min[0] + postBounds.max[0]) / 2,
        (postBounds.min[1] + postBounds.max[1]) / 2,
        (postBounds.min[2] + postBounds.max[2]) / 2,
      ],
    },
  };
}

function verifyStagingChecksums() {
  for (const [file, expected] of Object.entries(EXPECTED_SOURCE_SHA256)) {
    const fp = path.join(STAGING_DIR, file);
    if (!fs.existsSync(fp)) throw new Error(`Missing staged source file: ${fp}`);
    const actual = crypto.createHash('sha256').update(fs.readFileSync(fp)).digest('hex');
    if (actual !== expected) {
      throw new Error(`SHA-256 mismatch on ${file}: expected ${expected}, got ${actual}`);
    }
  }
  console.log('Verified SHA-256 checksums for all 7 accepted staged source GLBs.\n');
}

async function buildCaseFan120(io: NodeIO) {
  const doc = await io.read(path.join(STAGING_DIR, 'fan.glb'));
  const entries = collectWorldMeshes(doc);
  const bbox = computeEntriesBBox(entries);
  // Raw fan is 2.5684 x 2.5684 x 0.5523 -> exact 120mm (1.20 units)
  const scale = 1.2 / bbox.size[0];
  const normMat = mulMat4(
    makeScaleMat4(scale, scale, scale),
    makeTranslateMat4(-bbox.center[0], -bbox.center[1], -bbox.center[2])
  );

  // Tune materials from pitch black matte to satin PBT polymer (frame vs blades)
  const frameMat = doc.getRoot().listMaterials()[0] || doc.createMaterial('fan_frame_pbt');
  frameMat.setName('fan_frame_pbt').setBaseColorFactor([0.038, 0.042, 0.050, 1]).setRoughnessFactor(0.46).setMetallicFactor(0.14);
  const rotorMat = doc.createMaterial('fan_rotor_pbt').setBaseColorFactor([0.055, 0.062, 0.072, 1]).setRoughnessFactor(0.36).setMetallicFactor(0.22);

  const root = resetSceneToSingleRoot(doc, 'hw_case_fan_root');
  const frameNode = doc.createNode('Case_Fan');
  const rotorNode = doc.createNode('Rotor');
  root.addChild(frameNode);
  root.addChild(rotorNode);

  const rotorNames = new Set([
    'Extruded.001_Material.001_0',
    'Extruded.003_Material.001_0',
    'Extruded.004_Material.001_0',
    'Extruded.005_Material.001_0',
    'Extruded.006_Material.001_0',
    'Extruded.007_Material.001_0',
    'Extruded.008_Material.001_0',
    'Extruded.009_Material.001_0',
  ]);

  for (const e of entries) {
    const isRotor = rotorNames.has(e.nodeName);
    const baked = cloneMeshWithTransform(doc, e.mesh, mulMat4(normMat, e.worldMat), e.nodeName);
    for (const p of baked.listPrimitives()) {
      p.setMaterial(isRotor ? rotorMat : frameMat);
    }
    const n = doc.createNode(e.nodeName).setMesh(baked);
    (isRotor ? rotorNode : frameNode).addChild(n);
  }

  return await writeAndValidate(io, doc, 'components/case_fan_120.glb', { compress: true });
}

async function buildDesktopMeshifyC(io: NodeIO) {
  const doc = await io.read(path.join(STAGING_DIR, 'case.glb'));
  const entries = collectWorldMeshes(doc);
  const bbox = computeEntriesBBox(entries);

  // Center X & Z, rest chrome feet flush on Y = 0 (scale = 1.0 -> 403 x 457 x 216 mm, real Meshify C!)
  const normMat = makeTranslateMat4(-bbox.center[0], -bbox.min[1], -bbox.center[2]);

  // Calibrate Meshify C materials so angular front mesh & steel interior catch realistic studio reflections
  for (const m of doc.getRoot().listMaterials()) {
    const name = m.getName();
    if (name === 'Material.001') {
      // Powder-coated charcoal steel chassis & polygonal Meshify C front mesh
      m.setName('meshify_steel_powder')
        .setBaseColorFactor([0.026, 0.030, 0.038, 1.0])
        .setRoughnessFactor(0.42)
        .setMetallicFactor(0.72);
    } else if (name === 'Material.002') {
      // Tinted tempered glass side panel
      m.setName('meshify_tempered_glass')
        .setBaseColorFactor([0.05, 0.07, 0.10, 0.22])
        .setAlphaMode('BLEND')
        .setRoughnessFactor(0.08)
        .setMetallicFactor(0.08);
    } else if (name === 'Material.003' || name === 'material_0') {
      // Matte dark rubber cable grommets, plastic bezels & thumbscrew accents
      m.setName(name === 'Material.003' ? 'meshify_rubber_grommet' : 'meshify_trim_abs')
        .setBaseColorFactor([0.018, 0.020, 0.025, 1.0])
        .setRoughnessFactor(0.76)
        .setMetallicFactor(0.08);
    } else if (name === 'Material') {
      // Top magnetic nylon dust filter
      m.setName('meshify_top_filter')
        .setBaseColorFactor([0.018, 0.020, 0.026, 0.38])
        .setAlphaMode('BLEND')
        .setRoughnessFactor(0.90)
        .setMetallicFactor(0.02);
    } else if (name === 'Material.004') {
      // Front matte charcoal acoustic foam behind angular steel mesh
      m.setName('meshify_front_foam')
        .setBaseColorFactor([0.012, 0.014, 0.018, 0.50])
        .setAlphaMode('BLEND')
        .setRoughnessFactor(0.96)
        .setMetallicFactor(0.0);
    } else if (name === 'Material.008') {
      // Brushed chrome chassis feet rings
      m.setName('meshify_chrome_feet')
        .setBaseColorFactor([0.78, 0.80, 0.84, 1.0])
        .setRoughnessFactor(0.18)
        .setMetallicFactor(0.95);
    }
  }

  // Separate removable tempered glass side panel + glass bezel/thumbscrews into hw_pc_case_panel
  const panelNodeNames = new Set([
    'Object_128', // Tempered glass pane (Z = +1.05)
    'Object_133', // Glass black border / thumbscrew hardware (Z = +1.05)
    'Object_104', // Corner thumbscrew / grommet
    'Object_106',
    'Object_108',
    'Object_110',
  ]);

  const root = resetSceneToSingleRoot(doc, 'hw_pc_case_root');
  const shellNode = doc.createNode('hw_pc_case_shell');
  const panelNode = doc.createNode('hw_pc_case_panel');
  const fansNode = doc.createNode('hw_pc_case_fans');
  root.addChild(shellNode);
  root.addChild(panelNode);
  root.addChild(fansNode);

  for (const e of entries) {
    const baked = cloneMeshWithTransform(doc, e.mesh, mulMat4(normMat, e.worldMat), e.nodeName);
    const n = doc.createNode(e.nodeName).setMesh(baked);
    if (panelNodeNames.has(e.nodeName)) {
      panelNode.addChild(n);
    } else {
      shellNode.addChild(n);
    }
  }

  // Embed 3x authentic 120mm fans from raw fan.glb (unquantized Float32 source -> 2x Front Intake + 1x Rear Exhaust)
  const fanSrcDoc = await io.read(path.join(STAGING_DIR, 'fan.glb'));
  const fanFrameMat = doc.createMaterial('meshify_fan_frame_pbt')
    .setBaseColorFactor([0.042, 0.046, 0.055, 1])
    .setRoughnessFactor(0.46)
    .setMetallicFactor(0.16);
  const fanRotorMat = doc.createMaterial('meshify_fan_rotor_pbt')
    .setBaseColorFactor([0.065, 0.072, 0.084, 1])
    .setRoughnessFactor(0.36)
    .setMetallicFactor(0.24);

  const fanEntries = collectWorldMeshes(fanSrcDoc);
  const fanRawBox = computeEntriesBBox(fanEntries);
  const fanScale = 1.2 / fanRawBox.size[0];
  const fanNormMat = mulMat4(
    makeScaleMat4(fanScale, fanScale, fanScale),
    makeTranslateMat4(-fanRawBox.center[0], -fanRawBox.center[1], -fanRawBox.center[2])
  );
  const fanMounts: Array<{ name: string; pos: [number, number, number]; rotY: number }> = [
    // Front intake fans mounted flush behind front Meshify C rail (X=+1.70 -> fan center X=+1.55, Z=+0.08)
    { name: 'Front_Fan_1', pos: [1.55, 3.50, 0.08], rotY: Math.PI / 2 },
    { name: 'Front_Fan_2', pos: [1.55, 2.22, 0.08], rotY: Math.PI / 2 },
    // Rear exhaust fan mounted flush inside rear grille on glass side (Z=+0.19) to cleanly clear ASUS B550-F I/O shroud!
    { name: 'Rear_Fan', pos: [-1.72, 3.52, 0.19], rotY: Math.PI / 2 },
  ];

  const buf = doc.getRoot().listBuffers()[0] || doc.createBuffer();
  const copyForeignPrimitive = (srcPrim: Primitive, mat: Material, xform: Mat4): Primitive => {
    const p = doc.createPrimitive().setMode(srcPrim.getMode()).setMaterial(mat);
    const idx = srcPrim.getIndices();
    if (idx) {
      const a = idx.getArray()!;
      p.setIndices(doc.createAccessor().setType('SCALAR').setArray(new (a.constructor as any)(a)).setBuffer(buf));
    }
    for (const sem of srcPrim.listSemantics()) {
      const attr = srcPrim.getAttribute(sem)!;
      const isSpatial = sem === 'POSITION' || sem === 'NORMAL' || sem === 'TANGENT';
      let arr: Float32Array | Uint16Array | Uint32Array | Uint8Array;
      if (isSpatial) {
        const elSize = attr.getElementSize();
        const count = attr.getCount();
        arr = new Float32Array(count * elSize);
        const tmp = new Array<number>(elSize).fill(0);
        for (let i = 0; i < count; i++) {
          attr.getElement(i, tmp);
          for (let k = 0; k < elSize; k++) arr[i * elSize + k] = tmp[k];
        }
      } else {
        const a = attr.getArray()!;
        arr = new (a.constructor as any)(a);
      }
      p.setAttribute(
        sem,
        doc.createAccessor().setType(attr.getType()).setArray(arr).setNormalized(isSpatial ? false : attr.getNormalized()).setBuffer(buf)
      );
    }
    transformPrimitiveInPlace(p, xform);
    return p;
  };

  for (const mount of fanMounts) {
    const mountNode = doc.createNode(mount.name).setTranslation(mount.pos);
    const rotMat = makeRotYMat4(mount.rotY);
    const frameMesh = doc.createMesh(`${mount.name}_frame`);
    const rotorMesh = doc.createMesh(`${mount.name}_rotor`);

    for (const fe of fanEntries) {
      const isRotor =
        fe.nodeName.includes('Extruded.001') ||
        fe.nodeName.includes('Extruded.003') ||
        fe.nodeName.includes('Extruded.004') ||
        fe.nodeName.includes('Extruded.005') ||
        fe.nodeName.includes('Extruded.006') ||
        fe.nodeName.includes('Extruded.007') ||
        fe.nodeName.includes('Extruded.008') ||
        fe.nodeName.includes('Extruded.009');
      const m = mulMat4(rotMat, mulMat4(fanNormMat, fe.worldMat));
      for (const sp of fe.mesh.listPrimitives()) {
        const cp = copyForeignPrimitive(sp, isRotor ? fanRotorMat : fanFrameMat, m);
        (isRotor ? rotorMesh : frameMesh).addPrimitive(cp);
      }
    }

    mountNode.addChild(doc.createNode(`${mount.name}_Frame`).setMesh(frameMesh));
    mountNode.addChild(doc.createNode(`${mount.name}_Rotor`).setMesh(rotorMesh));
    fansNode.addChild(mountNode);
  }

  // Note: case.glb has 224k tris (93k in front perforated mesh Object_130/131). Preserve geometry crispness with meshopt compression (no lossy hole collapse!).
  return await writeAndValidate(io, doc, 'chassis/desktop_mid_tower.glb', { compress: true });
}

async function buildMotherboardAsusB550F(io: NodeIO) {
  const doc = await io.read(path.join(STAGING_DIR, 'motherboard.glb'));
  const entries = collectWorldMeshes(doc);

  // Locate main PCB Board (Object_226) to normalize to exact ATX 244 x 305 mm (2.44 x 3.05 units)
  const boardEntry = entries.find((e) => e.nodeName === 'Object_226');
  if (!boardEntry) throw new Error('Object_226 (Board PCB) not found in motherboard.glb');
  const boardBox = computeEntriesBBox([boardEntry]);
  const scale = 3.05 / boardBox.size[2]; // 305mm ATX height along Z
  const normMat = mulMat4(
    makeScaleMat4(scale, scale, scale),
    makeTranslateMat4(-boardBox.center[0], -boardBox.min[1], -boardBox.center[2])
  );

  // Fix the 1 Khronos gltf-validator warning on Object_256 (AM4 socket lacks TANGENT while RouohghPlast has normalMap)
  const roughPlast = doc.getRoot().listMaterials().find((m) => m.getName() === 'RouohghPlast');
  let socketMat: Material | null = null;
  if (roughPlast) {
    socketMat = doc
      .createMaterial('AM4_Socket_Polymer')
      .setBaseColorFactor([0.045, 0.048, 0.054, 1.0])
      .setRoughnessFactor(0.72)
      .setMetallicFactor(0.06);
  }

  // Gently lift ultra-dark plastic roughness/albedo on VRM/chipset so bevels read sharply in studio lighting
  for (const m of doc.getRoot().listMaterials()) {
    const n = m.getName();
    if (n === 'RouohghPlast') {
      m.setBaseColorFactor([0.032, 0.035, 0.042, 1.0]).setRoughnessFactor(0.68);
    } else if (n === 'Chiipset') {
      m.setBaseColorFactor([0.065, 0.070, 0.080, 1.0]).setRoughnessFactor(0.46).setMetallicFactor(0.72);
    } else if (n === 'ROG_GLow') {
      m.setEmissiveFactor([0.95, 0.22, 0.42]);
    }
  }

  const root = resetSceneToSingleRoot(doc, 'hw_motherboard_root');
  for (const e of entries) {
    // Keep M.2_1 heatsink (Object_25) named cleanly so Desktop Explorer can reveal the Samsung 990 Pro NVMe underneath!
    const semanticName = e.nodeName === 'Object_25' ? 'hw_mb_m2_shield' : e.nodeName;
    const baked = cloneMeshWithTransform(doc, e.mesh, mulMat4(normMat, e.worldMat), semanticName);
    if (e.nodeName === 'Object_256' && socketMat) {
      for (const p of baked.listPrimitives()) p.setMaterial(socketMat);
    }
    const n = doc.createNode(semanticName).setMesh(baked);
    root.addChild(n);
  }

  // Selective per-mesh simplification ONLY on the massive microscopic solder-bump mesh (Object_33: 307k tris -> ~38k)
  // and dense plastic slots (Object_54: 116k -> ~48k) and Object_8 (85k -> ~45k), leaving all heatsinks, I/O, caps, and PCB 100% untouched!
  const targetSimplifyRatios: Record<string, { ratio: number; error: number }> = {
    Object_33: { ratio: 0.14, error: 0.008 }, // 307k tiny underside solder dots -> ~43k
    Object_54: { ratio: 0.42, error: 0.003 }, // 116k plastic headers -> ~49k
    Object_8: { ratio: 0.52, error: 0.0025 }, // 85k fine components -> ~44k
  };

  for (const mesh of doc.getRoot().listMeshes()) {
    const cfg = targetSimplifyRatios[mesh.getName()];
    if (!cfg) continue;
    for (const prim of mesh.listPrimitives()) {
      const pos = prim.getAttribute('POSITION');
      const idx = prim.getIndices();
      if (!pos || !idx) continue;
      const srcIdx = idx.getArray();
      const srcPos = pos.getArray();
      if (!(srcPos instanceof Float32Array)) continue;
      const indicesU32 = srcIdx instanceof Uint32Array ? srcIdx : new Uint32Array(srcIdx!);
      const targetIndexCount = Math.max(300, Math.floor((indicesU32.length / 3) * cfg.ratio) * 3);
      const [newIdx] = MeshoptSimplifier.simplify(indicesU32, srcPos, 3, targetIndexCount, cfg.error);
      if (newIdx.length >= 3 && newIdx.length < indicesU32.length) {
        idx.setArray(newIdx);
      }
    }
  }

  return await writeAndValidate(io, doc, 'boards/motherboard_atx.glb', { compress: true });
}

async function buildGpuRtx3080Fe(io: NodeIO) {
  const doc = await io.read(path.join(STAGING_DIR, 'gpu.glb'));
  const entries = collectWorldMeshes(doc);

  // Rotate +90° around Z so length -> X (rear bracket at -X), PCIe fingers -> -Z, backplate -> +Y, 12-pin -> +Z!
  // Real RTX 3080 FE body length = 285mm -> raw body_RTX 3080_0 Y span is 28.58 -> scale = 0.100!
  const rotZ = makeRotZMat4(Math.PI / 2);
  const bodyEntry = entries.find((e) => e.nodeName === 'body_RTX 3080_0');
  const rotBodyBox = computeEntriesBBox(bodyEntry ? [bodyEntry] : entries, rotZ);
  const scale = 2.85 / rotBodyBox.size[0];
  const baseMat = mulMat4(
    makeScaleMat4(scale, scale, scale),
    mulMat4(makeTranslateMat4(-rotBodyBox.center[0], -rotBodyBox.center[1], -rotBodyBox.center[2]), rotZ)
  );

  // Ensure RTX_3080 PBR material keeps crisp metallic frame & subtle backlit GeForce RTX logo
  const gpuMat = doc.getRoot().listMaterials()[0];
  if (gpuMat) {
    gpuMat.setName('RTX_3080_FE_PBR').setEmissiveFactor([0.85, 0.90, 0.98]);
  }

  const root = resetSceneToSingleRoot(doc, 'hw_gpu_root');
  const shroudGrp = doc.createNode('td_gpu_shroud');
  const backplateGrp = doc.createNode('td_gpu_backplate');
  const pcbGrp = doc.createNode('td_gpu_pcb');
  const heatsinkGrp = doc.createNode('td_gpu_heatsink');
  root.addChild(shroudGrp);
  root.addChild(backplateGrp);
  root.addChild(pcbGrp);
  root.addChild(heatsinkGrp);

  const backplateSet = new Set(['cover_RTX 3080_0', 'cover_left_RTX 3080_0', 'cover_right_RTX 3080_0', 'body.001_RTX 3080_0']);
  const pcbSet = new Set(['motherboard_RTX 3080_0']);
  const heatsinkSet = new Set([
    'heatsink_front_RTX 3080_0',
    'heatsink_back_RTX 3080_0',
    'heatsink_left_RTX 3080_0',
    'heatsink_right_RTX 3080_0',
    'heatpipes_RTX 3080_0',
    'coldplate_RTX 3080_0',
  ]);

  let fan1Center: number[] | null = null;
  let fan2Center: number[] | null = null;

  for (const e of entries) {
    const fullMat = mulMat4(baseMat, e.worldMat);
    if (e.nodeName === 'fan_RTX 3080_0' || e.nodeName === 'fan_2_RTX 3080_0') {
      const fBox = computeEntriesBBox([e], baseMat);
      const localMat = mulMat4(makeTranslateMat4(-fBox.center[0], -fBox.center[1], -fBox.center[2]), fullMat);
      const fanName = e.nodeName === 'fan_RTX 3080_0' ? 'Fan_1' : 'Fan_2';
      if (fanName === 'Fan_1') fan1Center = fBox.center;
      else fan2Center = fBox.center;
      const baked = cloneMeshWithTransform(doc, e.mesh, localMat, fanName);
      const fanNode = doc.createNode(fanName).setTranslation(fBox.center as [number, number, number]).setMesh(baked);
      root.addChild(fanNode);
      continue;
    }

    const baked = cloneMeshWithTransform(doc, e.mesh, fullMat, e.nodeName);
    const n = doc.createNode(e.nodeName).setMesh(baked);
    if (backplateSet.has(e.nodeName)) backplateGrp.addChild(n);
    else if (pcbSet.has(e.nodeName)) pcbGrp.addChild(n);
    else if (heatsinkSet.has(e.nodeName)) heatsinkGrp.addChild(n);
    else shroudGrp.addChild(n);
  }

  // Measure exact PCIe finger & 12-pin connector & rear bracket landmarks BEFORE meshopt quantization!
  const preEntries = collectWorldMeshes(doc);
  const landmarks: Record<string, { min: number[]; max: number[] }> = {};
  for (const key of ['back_shield_RTX 3080_0', 'motherboard_RTX 3080_0', '12_pin_RTX 3080_0']) {
    const hit = preEntries.find((x) => x.nodeName === key);
    if (hit) {
      const b = computeEntriesBBox([hit]);
      landmarks[key] = { min: b.min, max: b.max };
      console.log(`     RTX3080 ${key}: x=[${b.min[0].toFixed(3)}..${b.max[0].toFixed(3)}] y=[${b.min[1].toFixed(3)}..${b.max[1].toFixed(3)}] z=[${b.min[2].toFixed(3)}..${b.max[2].toFixed(3)}]`);
    }
  }
  console.log(`     RTX3080 fans: Fan_1=${fan1Center?.map((v) => v.toFixed(3))}, Fan_2=${fan2Center?.map((v) => v.toFixed(3))}`);

  const res = await writeAndValidate(io, doc, 'components/gpu_triple_fan.glb', { compress: true });
  return { ...res, landmarks, fan1Center, fan2Center };
}

async function buildRamCorsairVengeanceDdr4(io: NodeIO) {
  const doc = await io.read(path.join(STAGING_DIR, 'ram.glb'));
  const entries = collectWorldMeshes(doc);
  const bbox = computeEntriesBBox(entries);

  // Exact JEDEC DDR4 DIMM length = 133.35mm (1.3335 units along Z), bottom pins resting at Y = 0
  const scale = 1.3335 / bbox.size[2];
  const stickMat = mulMat4(
    makeScaleMat4(scale, scale, scale),
    makeTranslateMat4(-bbox.center[0], -bbox.min[1], -bbox.center[2])
  );

  // Calibrate Corsair Vengeance RGB Pro materials (anodized charcoal aluminum, chrome logo, dark matte PCB, frosted diffuser)
  const matCase = doc.getRoot().listMaterials().find((m) => m.getName() === 'Case')!;
  matCase.setName('corsair_alu_heatsink').setBaseColorFactor([0.048, 0.054, 0.064, 1.0]).setRoughnessFactor(0.32).setMetallicFactor(0.80);

  const matLogo = doc.getRoot().listMaterials().find((m) => m.getName() === 'WhitePlastic')!;
  matLogo.setName('corsair_chrome_emblem').setBaseColorFactor([0.82, 0.85, 0.90, 1.0]).setRoughnessFactor(0.22).setMetallicFactor(0.88);

  const matPcb = doc.getRoot().listMaterials().find((m) => m.getName() === 'Cardea_Diff')!;
  matPcb.setName('corsair_ddr4_pcb').setBaseColorFactor([0.025, 0.028, 0.034, 1.0]).setRoughnessFactor(0.54).setMetallicFactor(0.20);

  const matRgb = doc.getRoot().listMaterials().find((m) => m.getName() === 'ASUS_Emissive_WhiteMaterial')!;
  matRgb
    .setName('corsair_rgb_diffuser')
    .setBaseColorFactor([0.88, 0.93, 1.0, 1.0])
    .setEmissiveFactor([0.16, 0.24, 0.34])
    .setRoughnessFactor(0.26)
    .setMetallicFactor(0.04);

  const matChips = doc.getRoot().listMaterials().find((m) => m.getName() === 'Chips')!;
  matChips.setName('corsair_dram_ic').setBaseColorFactor([0.022, 0.025, 0.030, 1.0]).setRoughnessFactor(0.36).setMetallicFactor(0.22);

  // Build dual-channel matched kit (2 sticks spaced 20mm = 0.20 units apart to match ASUS B550-F DIMM A2 & B2!)
  const root = resetSceneToSingleRoot(doc, 'hw_ram_root');
  const stickOffsets = [
    { name: 'Ram_Stick_1', x: -0.10, addTeardownNames: true },
    { name: 'Ram_Stick_2', x: 0.10, addTeardownNames: false },
  ];

  for (const st of stickOffsets) {
    const stickNode = doc.createNode(st.name).setTranslation([st.x, 0, 0]);
    const spreaderGrp = doc.createNode(st.addTeardownNames ? 'td_ram_spreader_l' : `${st.name}_spreader`);
    const spineGrp = doc.createNode(st.addTeardownNames ? 'td_ram_spine' : `${st.name}_diffuser`);
    const pcbGrp = doc.createNode(st.addTeardownNames ? 'td_ram_pcb' : `${st.name}_pcb`);
    stickNode.addChild(spreaderGrp);
    stickNode.addChild(spineGrp);
    stickNode.addChild(pcbGrp);

    for (const e of entries) {
      const baked = cloneMeshWithTransform(doc, e.mesh, mulMat4(stickMat, e.worldMat), `${st.name}_${e.nodeName}`);
      const n = doc.createNode(`${st.name}_${e.nodeName}`).setMesh(baked);
      if (e.nodeName.includes('Case') || e.nodeName.includes('WhitePlastic')) {
        spreaderGrp.addChild(n);
      } else if (e.nodeName.includes('ASUS_Emissive')) {
        spineGrp.addChild(n);
      } else {
        pcbGrp.addChild(n);
      }
    }
    root.addChild(stickNode);
  }

  return await writeAndValidate(io, doc, 'components/ram_ddr4.glb', { compress: true });
}

async function buildNvmeSamsung990Pro(io: NodeIO) {
  const doc = await io.read(path.join(STAGING_DIR, 'storage.glb'));
  const entries = collectWorldMeshes(doc);
  const bbox = computeEntriesBBox(entries);

  // Exact M.2 2280 dimensions: 80.0mm (X) x 2.2mm (Y) x 22.2mm (Z) -> 0.80 x 0.022 x 0.222 units
  const sx = 0.80 / bbox.size[0];
  const sz = 0.222 / bbox.size[2];
  const sy = 0.022 / Math.max(bbox.size[1], 0.001);
  const normMat = mulMat4(
    makeScaleMat4(sx, sy, sz),
    makeTranslateMat4(-bbox.center[0], -bbox.min[1], -bbox.center[2])
  );

  // Ensure front & rear Samsung 990 Pro label materials are clean PBR with crisp contrast
  for (const m of doc.getRoot().listMaterials()) {
    if (m.getName() === 'Material') {
      m.setName('samsung_990pro_front').setRoughnessFactor(0.42).setMetallicFactor(0.18);
    } else if (m.getName() === 'Material.001') {
      m.setName('samsung_990pro_back').setRoughnessFactor(0.48).setMetallicFactor(0.22);
    }
  }

  const root = resetSceneToSingleRoot(doc, 'hw_nvme_root');
  for (const e of entries) {
    const name = e.nodeName === 'Plane_Material_0' ? 'td_nvme_shield' : 'td_nvme_pcb';
    const baked = cloneMeshWithTransform(doc, e.mesh, mulMat4(normMat, e.worldMat), name);
    root.addChild(doc.createNode(name).setMesh(baked));
  }

  return await writeAndValidate(io, doc, 'components/nvme_m2_2280.glb', { compress: true });
}

async function buildCpuIntelLga(io: NodeIO) {
  const doc = await io.read(path.join(STAGING_DIR, 'cpu.glb'));
  const entries = collectWorldMeshes(doc);
  const bbox = computeEntriesBBox(entries);

  // Exact Intel LGA 115x/1200 square package: 37.5 x 37.5 mm (0.375 x 0.375 units)
  const scale = 0.375 / bbox.size[0];
  const normMat = mulMat4(
    makeScaleMat4(scale, scale, scale),
    makeTranslateMat4(-bbox.center[0], -bbox.min[1], -bbox.center[2])
  );

  for (const m of doc.getRoot().listMaterials()) {
    if (m.getName() === 'Material') m.setName('cpu_lga_substrate');
    else if (m.getName() === 'Material_Untitled') m.setName('cpu_lga_ihs_nickel');
  }

  const root = resetSceneToSingleRoot(doc, 'hw_cpu_root');
  const procNode = doc.createNode('Processor');
  root.addChild(procNode);
  for (const e of entries) {
    const baked = cloneMeshWithTransform(doc, e.mesh, mulMat4(normMat, e.worldMat), e.nodeName);
    procNode.addChild(doc.createNode(e.nodeName).setMesh(baked));
  }

  return await writeAndValidate(io, doc, 'components/cpu_desktop.glb', { compress: true });
}

async function main() {
  await MeshoptDecoder.ready;
  await MeshoptEncoder.ready;
  await MeshoptSimplifier.ready;

  verifyStagingChecksums();

  const io = new NodeIO()
    .registerExtensions(ALL_EXTENSIONS)
    .registerDependencies({
      'meshopt.decoder': MeshoptDecoder,
      'meshopt.encoder': MeshoptEncoder,
    });

  console.log('Processing and validating 7 accepted CustomPc GLB assets...\n');
  const results = {
    case_fan_120: await buildCaseFan120(io),
    desktop_mid_tower: await buildDesktopMeshifyC(io),
    motherboard_atx: await buildMotherboardAsusB550F(io),
    gpu_triple_fan: await buildGpuRtx3080Fe(io),
    ram_ddr4: await buildRamCorsairVengeanceDdr4(io),
    nvme_m2_2280: await buildNvmeSamsung990Pro(io),
    cpu_desktop: await buildCpuIntelLga(io),
  };

  fs.writeFileSync(
    path.join(STAGING_DIR, 'integration_results.json'),
    JSON.stringify(results, null, 2)
  );
  console.log('\nAll 7 upgraded GLB assets built and validated with ZERO errors!');
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});
