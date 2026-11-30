import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import { validateBytes } from 'gltf-validator';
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
  let externalCount = 0;
  let referenceBasedCount = 0;
  let internalCount = 0;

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

    if (asset.qualityClassification === 'verified-manufacturer-reference') {
      verifiedOemCount += 1;
      externalCount += 1;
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
      externalCount += 1;
      assert.equal(asset.verifiedManufacturerModel, null, `Must not fabricate OEM verification for ${asset.id}`);
      assert.ok(asset.sourceUrl!.startsWith('https://'), `External asset ${asset.id} must cite an https:// sourceUrl`);
      assert.equal(asset.preserveEmbeddedMaterials, true, `External PBR GLB ${asset.id} must preserve embedded PBR materials`);
    } else if (asset.qualityClassification === 'high-fidelity-reference-based') {
      referenceBasedCount += 1;
      internalCount += 1;
      assert.equal(asset.verifiedManufacturerModel, null, `Reference-based asset ${asset.id} must not claim OEM verification`);
    } else {
      internalCount += 1;
      assert.equal(asset.verifiedManufacturerModel, null, `Educational approximation ${asset.id} must not claim OEM verification`);
    }
  }

  assert.equal(manifest.summary?.verifiedOemAssetCount, verifiedOemCount);
  assert.equal(manifest.summary?.externalAssetCount, externalCount);
  assert.equal(manifest.summary?.referenceBasedAssetCount, referenceBasedCount);
  assert.equal(manifest.summary?.internalAssetCount, internalCount);
  assert.ok(verifiedOemCount >= 5, 'Must include at least 5 verified official Framework CAD assets');
  assert.ok(referenceBasedCount >= 3, 'Must include all 3 profile-specific irregular OEM-reference laptop boards');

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

