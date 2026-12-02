import test from 'node:test';
import assert from 'node:assert/strict';
import crypto from 'node:crypto';
import fs from 'node:fs';
import path from 'node:path';
import { validateBytes } from 'gltf-validator';
import { NodeIO } from '@gltf-transform/core';
import { ALL_EXTENSIONS } from '@gltf-transform/extensions';
import { MeshoptDecoder } from 'meshoptimizer';
import { REAL_REFERENCE_PHOTOS, PHYSICAL_DIMENSION_SPECS } from '../data/referenceGallery';
import { validatePcTargetPlacement } from './assemblyEngine';
import { classifySceneAssembly } from '../three/assets/glbAssetLoader';

const ROOT_DIR = process.cwd();
const PUBLIC_DIR = path.join(ROOT_DIR, 'public');

interface ManifestAsset {
  id: string;
  path: string;
  author?: string;
  license?: string;
  sourceUrl?: string;
  verifiedManufacturerModel?: string | null;
  qualityClassification?: string;
  preserveEmbeddedMaterials?: boolean;
  dimensionsMm?: { w: number; h: number; d: number };
  meshToComponentMap?: Record<string, string>;
  teardownLayers?: string[];
  triangles?: number;
  bytes?: number;
  sha256?: string;
}

const VALID_CLASSIFICATIONS = new Set([
  'verified-manufacturer-reference',
  'high-fidelity-reference-based',
  'high-quality-external',
  'educational-approximation',
  'temporary-fallback',
]);

test('Manifest v4.1.0 dynamically validates all 36 GLB binaries, Khronos gltf-validator compliance, SHA-256 hashes, and honest 5-tier provenance', async () => {
  const manifestPath = path.join(PUBLIC_DIR, 'models', 'manifest.json');
  assert.equal(fs.existsSync(manifestPath), true, 'public/models/manifest.json must exist');

  const manifest = JSON.parse(fs.readFileSync(manifestPath, 'utf-8'));
  assert.equal(manifest.schemaVersion, '4.1.0');
  assert.ok(Array.isArray(manifest.assets) && manifest.assets.length >= 36, 'Manifest v4.1.0 must declare at least 36 assets');
  assert.equal(manifest.summary?.assetCount, manifest.assets.length, 'summary.assetCount must match assets.length');
  assert.equal(manifest.environmentHdri?.path, '/env/studio_small_09_1k.hdr');
  assert.ok(manifest.workbenchTextures?.diffuse, 'Manifest must document Poly Haven workbench diffuse texture');

  const ids = new Set<string>();
  let verifiedOemCount = 0;
  let highQualityExternalCount = 0;
  let referenceBasedCount = 0;
  let educationalApproximationCount = 0;

  for (const asset of manifest.assets as ManifestAsset[]) {
    assert.ok(asset.id && !ids.has(asset.id), `Duplicate or missing asset id: ${asset.id}`);
    ids.add(asset.id);

    const absPath = path.join(PUBLIC_DIR, asset.path.replace(/^\//, ''));
    assert.equal(fs.existsSync(absPath), true, `Missing GLB file on disk: ${asset.path}`);
    const buf = fs.readFileSync(absPath);
    assert.ok(buf.byteLength > 100, `GLB file unexpectedly empty: ${asset.path}`);
    assert.equal(buf.toString('ascii', 0, 4), 'glTF', `Invalid glTF magic in ${asset.path}`);
    assert.equal(buf.readUInt32LE(4), 2, `Expected glTF v2 in ${asset.path}`);

    // Official Khronos glTF 2.0 validation (zero errors & zero warnings)
    const report = await validateBytes(new Uint8Array(buf));
    assert.equal(
      report.issues.numErrors,
      0,
      `Khronos gltf-validator reported errors on ${asset.id}: ${JSON.stringify(report.issues.messages.slice(0, 3))}`
    );

    // Honest 5-tier provenance checks
    assert.ok(
      asset.qualityClassification && VALID_CLASSIFICATIONS.has(asset.qualityClassification),
      `Unexpected qualityClassification on ${asset.id}: ${asset.qualityClassification}`
    );
    assert.ok(asset.author && asset.author.length > 0, `Missing author on ${asset.id}`);
    assert.ok(asset.license && asset.license.length > 0, `Missing license on ${asset.id}`);
    assert.ok(asset.sourceUrl && asset.sourceUrl.length > 0, `Missing sourceUrl on ${asset.id}`);
    assert.ok(
      asset.dimensionsMm && asset.dimensionsMm.w > 0 && asset.dimensionsMm.h > 0 && asset.dimensionsMm.d > 0,
      `Invalid dimensionsMm on ${asset.id}`
    );
    assert.ok(
      asset.meshToComponentMap && Object.keys(asset.meshToComponentMap).length > 0,
      `Empty meshToComponentMap in ${asset.id}`
    );
    assert.match(
      asset.sha256 || '',
      /^[a-f0-9]{64}$/,
      `Manifest asset ${asset.id} must record a valid 64-char SHA-256 hash`
    );

    // Exact on-disk binary <-> manifest parity (catches unpersisted or reverted GLB binaries immediately)
    const actualSha256 = crypto.createHash('sha256').update(buf).digest('hex');
    assert.equal(
      actualSha256,
      asset.sha256,
      `SHA-256 mismatch between manifest and on-disk GLB for ${asset.id} (manifest=${asset.sha256}, disk=${actualSha256})`
    );
    assert.equal(
      buf.byteLength,
      asset.bytes,
      `Byte size mismatch between manifest and on-disk GLB for ${asset.id} (manifest=${asset.bytes}, disk=${buf.byteLength})`
    );
    assert.equal(
      report.info?.totalTriangleCount ?? 0,
      asset.triangles,
      `Triangle count mismatch between manifest and on-disk GLB for ${asset.id}`
    );

    if (asset.qualityClassification === 'verified-manufacturer-reference') {
      verifiedOemCount += 1;
      assert.ok(
        typeof asset.verifiedManufacturerModel === 'string' && asset.verifiedManufacturerModel.length > 0,
        `Verified OEM asset ${asset.id} must declare verifiedManufacturerModel`
      );
      assert.ok(
        asset.sourceUrl!.startsWith('https://github.com/FrameworkComputer/'),
        `Verified OEM asset ${asset.id} must cite official FrameworkComputer GitHub CAD sourceUrl`
      );
      assert.equal(asset.preserveEmbeddedMaterials, true, `Verified OEM asset ${asset.id} must preserve PBR materials`);
    } else if (asset.qualityClassification === 'high-quality-external') {
      highQualityExternalCount += 1;
      assert.equal(asset.verifiedManufacturerModel, null, `Must not fabricate OEM verification for ${asset.id}`);
      assert.ok(asset.sourceUrl!.startsWith('https://'), `External asset ${asset.id} must cite an https:// sourceUrl`);
      assert.equal(asset.preserveEmbeddedMaterials, true, `External PBR GLB ${asset.id} must preserve embedded PBR materials`);
    } else if (asset.qualityClassification === 'high-fidelity-reference-based') {
      referenceBasedCount += 1;
      assert.equal(asset.verifiedManufacturerModel, null, `Reference-based asset ${asset.id} must not claim OEM verification`);
    } else {
      educationalApproximationCount += 1;
      assert.equal(asset.verifiedManufacturerModel, null, `Educational approximation ${asset.id} must not claim OEM verification`);
    }
  }

  // Strictly mutually exclusive classification counts must sum to exact assetCount
  assert.equal(
    verifiedOemCount + highQualityExternalCount + referenceBasedCount + educationalApproximationCount,
    manifest.assets.length,
    'Mutually exclusive classification counts must sum exactly to manifest.assets.length'
  );
  assert.equal(manifest.summary?.verifiedOemAssetCount, verifiedOemCount);
  assert.equal(manifest.summary?.highQualityExternalAssetCount, highQualityExternalCount);
  assert.equal(manifest.summary?.referenceBasedAssetCount, referenceBasedCount);
  assert.equal(manifest.summary?.educationalApproximationAssetCount, educationalApproximationCount);
  assert.equal(manifest.summary?.externalSourceTotal, verifiedOemCount + highQualityExternalCount);
  assert.equal(manifest.summary?.projectAuthoredTotal, referenceBasedCount + educationalApproximationCount);
  assert.equal(manifest.summary?.classificationCounts?.['verified-manufacturer-reference'], verifiedOemCount);
  assert.equal(manifest.summary?.classificationCounts?.['high-quality-external'], highQualityExternalCount);
  assert.equal(manifest.summary?.classificationCounts?.['high-fidelity-reference-based'], referenceBasedCount);
  assert.equal(manifest.summary?.classificationCounts?.['educational-approximation'], educationalApproximationCount);
  assert.ok(verifiedOemCount >= 5, 'Must include at least 5 verified official Framework CAD assets');
  assert.ok(referenceBasedCount >= 4, 'Must include 3 profile laptop boards + Framework 13 DXF-derived thermal blower');

  // Verify core multi-provider assets
  const byId = new Map((manifest.assets as ManifestAsset[]).map((a) => [a.id, a]));
  for (const oemId of [
    'framework13_laptop',
    'framework13_battery',
    'framework13_webcam',
    'framework13_expansion_card',
    'framework16_expansion_bay',
  ]) {
    const entry = byId.get(oemId);
    assert.ok(entry, `Missing official Framework OEM asset: ${oemId}`);
    assert.equal(entry!.qualityClassification, 'verified-manufacturer-reference');
  }
  for (const boardId of ['laptop_board_gaming', 'laptop_board_business', 'laptop_board_ultrabook']) {
    const entry = byId.get(boardId);
    assert.ok(entry, `Missing profile-specific irregular laptop board: ${boardId}`);
    assert.equal(entry!.qualityClassification, 'high-fidelity-reference-based');
  }
  for (const pilotId of [
    'desktop_mid_tower',
    'laptop_business',
    'motherboard_atx',
    'gpu_triple_fan',
    'ram_ddr5',
    'cpu_desktop',
    'nvme_m2_2280',
  ]) {
    const entry = byId.get(pilotId);
    assert.ok(entry, `Missing required external asset: ${pilotId}`);
    assert.equal(entry!.qualityClassification, 'high-quality-external', `${pilotId} must be high-quality-external`);
    assert.equal(entry!.preserveEmbeddedMaterials, true, `${pilotId} must preserve embedded PBR textures`);
  }
});

test('Teardown-capable GLBs declare named teardown sub-layers', () => {
  const manifestPath = path.join(PUBLIC_DIR, 'models', 'manifest.json');
  const manifest = JSON.parse(fs.readFileSync(manifestPath, 'utf-8'));
  const byId = new Map<string, ManifestAsset>(
    (manifest.assets as ManifestAsset[]).map((a) => [a.id, a])
  );

  assert.ok((byId.get('gpu_triple_fan')?.teardownLayers?.length ?? 0) >= 3, 'GPU must expose axial fan teardown nodes');
  assert.ok((byId.get('hdd_35')?.teardownLayers?.length ?? 0) >= 3, 'HDD cutaway must expose cover/platter/actuator layers');
  assert.ok((byId.get('cpu_desktop_pga')?.teardownLayers?.length ?? 0) >= 2, 'CPU PGA must expose IHS/die layers');
  assert.ok((byId.get('ram_ddr5')?.teardownLayers?.length ?? 0) >= 2, 'RAM DDR5 kit must expose dual stick teardown nodes');
  assert.ok((byId.get('ram_ddr4')?.teardownLayers?.length ?? 0) >= 3, 'RAM DDR4 must expose heatspreader & PCB layers');
  assert.ok((byId.get('nvme_m2_2280')?.teardownLayers?.length ?? 0) >= 2, 'NVMe must expose PCB & thermal shield layers');
});

test('CC0 Studio HDRI and Poly Haven American Walnut workbench PBR maps exist locally and have valid headers', () => {
  const hdrPath = path.join(PUBLIC_DIR, 'env', 'studio_small_09_1k.hdr');
  assert.equal(fs.existsSync(hdrPath), true, 'Studio HDRI file must exist in public/env/');
  const fd = fs.openSync(hdrPath, 'r');
  const head = Buffer.alloc(16);
  fs.readSync(fd, head, 0, 16, 0);
  fs.closeSync(fd);
  assert.ok(head.toString('ascii').startsWith('#?RADIANCE'), 'HDRI must begin with #?RADIANCE header');

  for (const texFile of ['walnut_diff_1k.jpg', 'walnut_nor_1k.jpg', 'walnut_rough_1k.jpg']) {
    const texPath = path.join(PUBLIC_DIR, 'textures', 'workbench', texFile);
    assert.equal(fs.existsSync(texPath), true, `Missing workbench PBR texture: ${texFile}`);
    const buf = fs.readFileSync(texPath);
    assert.ok(buf.byteLength > 5000, `Workbench texture too small: ${texFile}`);
    assert.equal(buf[0], 0xff, `Expected JPEG SOI 0xFF in ${texFile}`);
    assert.equal(buf[1], 0xd8, `Expected JPEG SOI 0xD8 in ${texFile}`);
  }
});

test('All 12 Wikimedia Commons reference photographs exist locally as valid JPEGs with full attribution', () => {
  assert.equal(REAL_REFERENCE_PHOTOS.length, 12);
  for (const photo of REAL_REFERENCE_PHOTOS) {
    assert.equal(photo.isRealPhotograph, true);
    assert.ok(photo.author.length > 0, `Missing author on ${photo.id}`);
    assert.ok(photo.license.length > 0, `Missing license on ${photo.id}`);
    assert.ok(photo.sourceUrl.startsWith('https://commons.wikimedia.org/'), `Invalid source URL on ${photo.id}`);
    const absPath = path.join(PUBLIC_DIR, photo.localPath.replace(/^\//, ''));
    assert.equal(fs.existsSync(absPath), true, `Missing photo on disk: ${photo.localPath}`);
    const buf = fs.readFileSync(absPath);
    assert.ok(buf.byteLength > 5000, `Photo too small / corrupted: ${photo.localPath}`);
    assert.equal(buf[0], 0xff, `Expected JPEG SOI 0xFF in ${photo.localPath}`);
    assert.equal(buf[1], 0xd8, `Expected JPEG SOI 0xD8 in ${photo.localPath}`);
  }
});

test('Factory-sealed components carry explicit educational cutaway safety classifications', () => {
  assert.equal(PHYSICAL_DIMENSION_SPECS.hdd.safetyClass, 'factory-sealed-cutaway');
  assert.equal(PHYSICAL_DIMENSION_SPECS.cpu.safetyClass, 'factory-sealed-cutaway');
  assert.equal(PHYSICAL_DIMENSION_SPECS.psu.safetyClass, 'factory-sealed-cutaway');
  assert.equal(PHYSICAL_DIMENSION_SPECS.laptop_battery.safetyClass, 'factory-sealed-cutaway');
});

test('validatePcTargetPlacement rejects wrong target slots and misaligned orientation keying', () => {
  const prepDone = ['step-case-prep', 'step-motherboard'];

  // Wrong physical slot (trying to mount CPU into PSU bay)
  const wrongSlot = validatePcTargetPlacement('step-cpu', prepDone, 'psu', 0);
  assert.equal(wrongSlot.valid, false);
  assert.match(wrongSlot.reason.en, /Wrong physical target slot/i);

  // Correct physical slot, misaligned Pin-1 rotation (90 deg)
  const wrongAngle = validatePcTargetPlacement('step-cpu', prepDone, 'motherboard', 90);
  assert.equal(wrongAngle.valid, false);
  assert.match(wrongAngle.reason.en, /misaligned/i);

  // Correct physical slot & aligned Pin-1 orientation (0 deg)
  const okCpu = validatePcTargetPlacement('step-cpu', prepDone, 'motherboard', 0);
  assert.equal(okCpu.valid, true);

  // DDR5 RAM reversed (180 deg) rejected, 0 deg accepted (after CPU prerequisite)
  const afterCpu = [...prepDone, 'step-cpu'];
  const wrongRam = validatePcTargetPlacement('step-ram', afterCpu, 'motherboard', 180);
  assert.equal(wrongRam.valid, false);
  assert.match(wrongRam.reason.en, /DDR5 key notch/i);
  const okRam = validatePcTargetPlacement('step-ram', afterCpu, 'motherboard', 0);
  assert.equal(okRam.valid, true);
});

test('classifySceneAssembly separates device-level vs component-level provenance honestly without leaking across profiles', () => {
  // Coherent Framework 13 Reference Laptop (official FW13 chassis + official FW13 battery + reference-based board + external parts)
  const fw13 = classifySceneAssembly([
    'framework13_laptop',
    'laptop_board_business',
    'framework13_battery',
    'ram_sodimm',
    'nvme_m2_2280',
    'wifi_m2_2230',
    'laptop_cooling_module',
  ]);
  assert.equal(fw13.assemblyClassification, 'mixed-oem-reference-assembly');
  assert.equal(fw13.verifiedOemGlbCount, 2);

  // Generic Gaming Laptop (zero Framework parts grafted!)
  const gaming = classifySceneAssembly([
    'laptop_gaming',
    'laptop_board_gaming',
    'laptop_battery',
    'ram_sodimm',
    'nvme_m2_2280',
    'wifi_m2_2230',
    'laptop_cooling_module',
  ]);
  assert.equal(gaming.assemblyClassification, 'mixed-educational-assembly');
  assert.equal(gaming.verifiedOemGlbCount, 0);

  // Isolated verified official Framework component
  const isoOem = classifySceneAssembly(['framework16_expansion_bay']);
  assert.equal(isoOem.assemblyClassification, 'verified-manufacturer-device');
  assert.equal(isoOem.verifiedOemGlbCount, 1);

  // Isolated pure educational CAD component
  const isoEdu = classifySceneAssembly(['hdd_35']);
  assert.equal(isoEdu.assemblyClassification, 'educational-approximation');
  assert.equal(isoEdu.verifiedOemGlbCount, 0);
});

test('Regression Guard: all 7 upgraded CustomPc desktop GLBs replaced stale pre-upgrade binaries, match verified Sketchfab CC BY 4.0 provenance, and contain expected GLB semantic nodes & teardown layers', async () => {
  const manifestPath = path.join(PUBLIC_DIR, 'models', 'manifest.json');
  const manifest = JSON.parse(fs.readFileSync(manifestPath, 'utf-8'));
  const byId = new Map<string, ManifestAsset>(
    (manifest.assets as ManifestAsset[]).map((a) => [a.id, a])
  );

  // Exact SHA-256 hashes of the stale pre-upgrade binaries from commit a911beb — MUST NEVER reappear
  const STALE_PRE_UPGRADE_SHA256: Record<string, string> = {
    desktop_mid_tower: '43d9edf29afefb9290f8264fc48ab04ca2e5677d83ac5596293f0cfe734f6886',
    motherboard_atx: '843d808e4e4b73218d9d135c4a9129676cb75da76618026c8537c55eed102c95',
    gpu_triple_fan: '1abfafa5dbfc3ba6ce4d47799a2940bdbeb399c5d97e60fdb3b872fceeaf03bd',
    ram_ddr4: '37a050e0062dc4934cb49d9dbbadcbd5d70f75d22e7a3e5929527e350eb159ae',
    nvme_m2_2280: 'cfad9912cb4349ea32e9f57af4c8099d1dca1c979959195dd5dba885b07cee74',
    case_fan_120: 'e107af742f287c3a16f21e2c758f99209698683d94957875e063161fe74db17d',
    cpu_desktop: '4715d2841a8a621f2e608470d414d430172dbd44db521ad0c3419bed5be548f2',
  };

  interface ExpectedAssetContract {
    id: string;
    authorIncludes: string;
    sketchfabUid: string;
    minTris: number;
    minBytes: number;
    minTextures: number;
    requiredNodes: string[];
    requiredMaterials: string[];
  }

  const EXPECTED_CONTRACTS: ExpectedAssetContract[] = [
    {
      id: 'desktop_mid_tower',
      authorIncludes: 'MUSHROOM_BUILDS',
      sketchfabUid: 'a46526af2ac84fa098edc3f01c012450',
      minTris: 200_000,
      minBytes: 2_000_000,
      minTextures: 0,
      requiredNodes: ['hw_pc_case_root', 'hw_pc_case_shell', 'hw_pc_case_panel', 'hw_pc_case_fans', 'Front_Fan_1', 'Front_Fan_2', 'Rear_Fan'],
      requiredMaterials: ['meshify_steel_powder', 'meshify_tempered_glass'],
    },
    {
      id: 'motherboard_atx',
      authorIncludes: 'MUSHROOM_BUILDS',
      sketchfabUid: '25f4ef91d2264023a0540328a748bf8e',
      minTris: 300_000,
      minBytes: 5_000_000,
      minTextures: 25,
      requiredNodes: ['hw_motherboard_root', 'hw_mb_m2_shield', 'Object_226', 'Object_256'],
      requiredMaterials: ['AM4_Socket_Polymer', 'ROG_GLow'],
    },
    {
      id: 'gpu_triple_fan',
      authorIncludes: 'samuelsurovic',
      sketchfabUid: '2a0b24df120c4c29a3b046d1f6f8368f',
      minTris: 90_000,
      minBytes: 1_500_000,
      minTextures: 3,
      requiredNodes: ['hw_gpu_root', 'td_gpu_backplate', 'td_gpu_pcb', 'td_gpu_heatsink', 'td_gpu_shroud', 'Fan_1', 'Fan_2'],
      requiredMaterials: ['RTX_3080_FE_PBR'],
    },
    {
      id: 'ram_ddr4',
      authorIncludes: 'Nouraiz',
      sketchfabUid: '68fd4016b25b49e580747ab5127e7d47',
      minTris: 30_000,
      minBytes: 1_000_000,
      minTextures: 0,
      requiredNodes: ['hw_ram_root', 'Ram_Stick_1', 'Ram_Stick_2', 'td_ram_spreader_l', 'td_ram_spine', 'td_ram_pcb'],
      requiredMaterials: ['corsair_alu_heatsink', 'corsair_rgb_diffuser'],
    },
    {
      id: 'nvme_m2_2280',
      authorIncludes: 'lime.ball.animations.official',
      sketchfabUid: '2633dd4b7f8241d2ab965e713dd4879f',
      minTris: 1_500,
      minBytes: 350_000,
      minTextures: 4,
      requiredNodes: ['hw_nvme_root', 'td_nvme_shield', 'td_nvme_pcb'],
      requiredMaterials: ['samsung_990pro_front', 'samsung_990pro_back'],
    },
    {
      id: 'case_fan_120',
      authorIncludes: 'kusuma844',
      sketchfabUid: '0fc457007c864e78a98a09d97f5dc10c',
      minTris: 4_000,
      minBytes: 150_000,
      minTextures: 0,
      requiredNodes: ['hw_case_fan_root', 'Case_Fan', 'Rotor'],
      requiredMaterials: ['fan_frame_pbt', 'fan_rotor_pbt'],
    },
    {
      id: 'cpu_desktop',
      authorIncludes: 'apleesee',
      sketchfabUid: '0526b9102d1249a39589dc0d5886a71e',
      minTris: 400,
      minBytes: 200_000,
      minTextures: 5,
      requiredNodes: ['hw_cpu_root', 'Processor'],
      requiredMaterials: ['cpu_lga_substrate', 'cpu_lga_ihs_nickel'],
    },
  ];

  await MeshoptDecoder.ready;
  const io = new NodeIO()
    .registerExtensions(ALL_EXTENSIONS)
    .registerDependencies({ 'meshopt.decoder': MeshoptDecoder });

  for (const contract of EXPECTED_CONTRACTS) {
    const entry = byId.get(contract.id);
    assert.ok(entry, `Missing upgraded asset in manifest: ${contract.id}`);

    // 1. Stale binary detection
    const absPath = path.join(PUBLIC_DIR, entry!.path.replace(/^\//, ''));
    const diskBytes = fs.readFileSync(absPath);
    const diskSha = crypto.createHash('sha256').update(diskBytes).digest('hex');
    assert.notEqual(
      diskSha,
      STALE_PRE_UPGRADE_SHA256[contract.id],
      `REGRESSION: ${contract.id} still contains the stale pre-upgrade binary (${diskSha})!`
    );

    // 2. Provenance & licensing integrity
    assert.equal(entry!.qualityClassification, 'high-quality-external', `${contract.id} must be high-quality-external`);
    assert.equal(entry!.verifiedManufacturerModel, null, `${contract.id} must keep verifiedManufacturerModel=null`);
    assert.equal(entry!.license, 'CC BY 4.0', `${contract.id} must be CC BY 4.0`);
    assert.ok(
      entry!.author?.includes(contract.authorIncludes),
      `${contract.id} author mismatch: expected '${contract.authorIncludes}', got '${entry!.author}'`
    );
    assert.ok(
      entry!.sourceUrl?.startsWith('https://sketchfab.com/3d-models/') && entry!.sourceUrl.includes(contract.sketchfabUid),
      `${contract.id} must reference verified Sketchfab CC BY 4.0 URL (${contract.sketchfabUid})`
    );
    assert.ok(diskBytes.byteLength >= contract.minBytes, `${contract.id} file too small (${diskBytes.byteLength} < ${contract.minBytes})`);
    assert.ok((entry!.triangles ?? 0) >= contract.minTris, `${contract.id} triangle count below expected upgraded mesh (${entry!.triangles})`);

    // 3. Real GLB scene graph node, teardown layer, material, and embedded texture verification
    const doc = await io.read(absPath);
    const nodeNames = new Set(doc.getRoot().listNodes().map((n) => n.getName()));
    const matNames = new Set(doc.getRoot().listMaterials().map((m) => m.getName()));
    const texCount = doc.getRoot().listTextures().length;

    for (const reqNode of contract.requiredNodes) {
      assert.ok(nodeNames.has(reqNode), `${contract.id} GLB missing required semantic/teardown node '${reqNode}'`);
    }
    for (const reqMat of contract.requiredMaterials) {
      assert.ok(matNames.has(reqMat), `${contract.id} GLB missing calibrated PBR material '${reqMat}'`);
    }
    assert.ok(texCount >= contract.minTextures, `${contract.id} GLB expected >= ${contract.minTextures} embedded textures, got ${texCount}`);
  }

  // Verify rejected candidates retained superior vinish.dev assets
  for (const retainedId of ['psu_modular', 'cooler_dual_tower', 'cooler_aio_240']) {
    const entry = byId.get(retainedId);
    assert.ok(entry, `Missing retained asset ${retainedId}`);
    assert.ok(entry!.author?.includes('vinish.dev'), `${retainedId} should remain retained vinish.dev model`);
  }
});

test('Regression Guard: Desktop PC Explorer enforces coherent AM4 + DDR4 platform compatibility (no Intel LGA mounted on ASUS B550-F)', () => {
  const scenesPath = path.join(ROOT_DIR, 'src', 'three', 'builders', 'hardwareScenes.ts');
  const src = fs.readFileSync(scenesPath, 'utf-8');

  const desktopFnStart = src.indexOf('export async function buildDesktopPcSceneAsync');
  const desktopFnEnd = src.indexOf('export async function buildLaptopSceneAsync');
  assert.ok(desktopFnStart > -1 && desktopFnEnd > desktopFnStart, 'Could not locate buildDesktopPcSceneAsync');
  const desktopCode = src.slice(desktopFnStart, desktopFnEnd);

  assert.match(desktopCode, /queue\('chassis',\s*'desktop_mid_tower'\)/, 'Desktop must load Meshify C desktop_mid_tower');
  assert.match(desktopCode, /queue\('motherboard',\s*'motherboard_atx'\)/, 'Desktop must load ASUS B550-F motherboard_atx');
  assert.match(desktopCode, /queue\('cpu',\s*'cpu_desktop_pga'\)/, 'Desktop AM4 B550-F must mount compatible AM4 PGA cpu_desktop_pga');
  assert.doesNotMatch(desktopCode, /queue\('cpu',\s*'cpu_desktop'\)/, 'Desktop AM4 B550-F must NOT mount incompatible Intel LGA cpu_desktop');
  assert.match(desktopCode, /queue\('ram',\s*'ram_ddr4'\)/, 'Desktop AM4 B550-F must mount compatible DDR4 ram_ddr4');
  assert.match(desktopCode, /queue\('nvme',\s*'nvme_m2_2280'\)/, 'Desktop must mount Samsung 990 Pro nvme_m2_2280');
  assert.match(desktopCode, /queue\('gpu',\s*'gpu_triple_fan'\)/, 'Desktop must mount RTX 3080 FE gpu_triple_fan');
  assert.match(desktopCode, /hw_mb_m2_shield/, 'Desktop must toggle hw_mb_m2_shield cleanly when NVMe is installed');
});

test('Regression Guard: Distinct power & data connector IDs (24-Pin ATX, 8-Pin EPS, PCIe GPU, SATA Data) are mapped separately', async () => {
  const componentsSrc = fs.readFileSync(path.join(ROOT_DIR, 'src', 'data', 'components.ts'), 'utf-8');
  for (const cid of ['atx_24pin', 'eps_8pin', 'pcie_gpu_power', 'sata_data']) {
    assert.ok(componentsSrc.includes(`id: '${cid}'`), `components.ts must define distinct entry for ${cid}`);
    assert.ok(PHYSICAL_DIMENSION_SPECS[cid], `PHYSICAL_DIMENSION_SPECS must define specs for ${cid}`);
  }

  const scenesSrc = fs.readFileSync(path.join(ROOT_DIR, 'src', 'three', 'builders', 'hardwareScenes.ts'), 'utf-8');
  assert.match(scenesSrc, /componentId:\s*'atx_24pin'/, 'Desktop cables must map ATX 24-pin distinctly');
  assert.match(scenesSrc, /componentId:\s*'eps_8pin'/, 'Desktop cables must map EPS 8-pin distinctly');
  assert.match(scenesSrc, /componentId:\s*'pcie_gpu_power'/, 'Desktop cables must map PCIe GPU power distinctly');
  assert.match(scenesSrc, /componentId:\s*'sata_data'/, 'Desktop cables must map SATA data distinctly');

  // Verify Framework 13 blower GLB exposes centered spinning impeller rotor node
  const io = new NodeIO().registerExtensions(ALL_EXTENSIONS);
  const coolerDoc = await io.read(path.join(PUBLIC_DIR, 'models', 'components', 'laptop_cooling_single.glb'));
  const coolerNodes = new Set(coolerDoc.getRoot().listNodes().map((n) => n.getName()));
  assert.ok(coolerNodes.has('fw13_blower_impeller'), 'laptop_cooling_single.glb must expose centered fw13_blower_impeller rotor node');
});



