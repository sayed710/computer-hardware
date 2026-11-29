import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import { REAL_REFERENCE_PHOTOS, PHYSICAL_DIMENSION_SPECS } from '../data/referenceGallery';
import { validatePcTargetPlacement } from './assemblyEngine';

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
}

const VALID_CLASSIFICATIONS = new Set([
  'high-fidelity-external',
  'high-fidelity-internal',
]);

test('Manifest v3.0.0 dynamically validates all GLB binaries, honest provenance, and hybrid external/internal attribution', () => {
  const manifestPath = path.join(PUBLIC_DIR, 'models', 'manifest.json');
  assert.equal(fs.existsSync(manifestPath), true, 'public/models/manifest.json must exist');

  const manifest = JSON.parse(fs.readFileSync(manifestPath, 'utf-8'));
  assert.equal(manifest.schemaVersion, '3.0.0');
  assert.ok(Array.isArray(manifest.assets) && manifest.assets.length > 0, 'Manifest must declare assets');
  assert.equal(manifest.summary?.assetCount, manifest.assets.length, 'summary.assetCount must match assets.length');
  assert.ok(manifest.environmentHdri?.path === '/env/studio_small_09_1k.hdr');

  const ids = new Set<string>();
  let externalCount = 0;
  let internalCount = 0;

  for (const asset of manifest.assets as ManifestAsset[]) {
    assert.ok(asset.id && !ids.has(asset.id), `Duplicate or missing asset id: ${asset.id}`);
    ids.add(asset.id);

    const absPath = path.join(PUBLIC_DIR, asset.path.replace(/^\//, ''));
    assert.equal(fs.existsSync(absPath), true, `Missing GLB file on disk: ${asset.path}`);
    const buf = fs.readFileSync(absPath);
    assert.ok(buf.byteLength > 100, `GLB file unexpectedly empty: ${asset.path}`);
    // Binary glTF magic: ASCII "glTF" (0x46546C67 LE)
    assert.equal(buf.toString('ascii', 0, 4), 'glTF', `Invalid glTF magic in ${asset.path}`);
    assert.equal(buf.readUInt32LE(4), 2, `Expected glTF v2 in ${asset.path}`);

    // Honest provenance & schema fields
    assert.equal(asset.verifiedManufacturerModel, null, `Must not fabricate OEM verification for ${asset.id}`);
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

    if (asset.qualityClassification === 'high-fidelity-external') {
      externalCount += 1;
      assert.ok(
        asset.sourceUrl!.startsWith('https://'),
        `External asset ${asset.id} must cite a real https:// sourceUrl`
      );
      assert.equal(
        asset.preserveEmbeddedMaterials,
        true,
        `External PBR GLB ${asset.id} must preserve embedded PBR materials`
      );
    } else {
      internalCount += 1;
    }
  }

  assert.equal(manifest.summary?.externalAssetCount, externalCount);
  assert.equal(manifest.summary?.internalAssetCount, internalCount);
  assert.ok(externalCount >= 7, 'Must include at least the core pilot external PBR hardware assets');

  // Verify core hero/pilot assets are genuinely externally authored PBR GLBs
  const byId = new Map((manifest.assets as ManifestAsset[]).map((a) => [a.id, a]));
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
    assert.ok(entry, `Missing required pilot asset: ${pilotId}`);
    assert.equal(entry!.qualityClassification, 'high-fidelity-external', `${pilotId} must be high-fidelity-external`);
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

test('CC0 Studio HDRI exists locally and has valid Radiance HDR header', () => {
  const hdrPath = path.join(PUBLIC_DIR, 'env', 'studio_small_09_1k.hdr');
  assert.equal(fs.existsSync(hdrPath), true, 'Studio HDRI file must exist in public/env/');
  const fd = fs.openSync(hdrPath, 'r');
  const head = Buffer.alloc(16);
  fs.readSync(fd, head, 0, 16, 0);
  fs.closeSync(fd);
  assert.ok(head.toString('ascii').startsWith('#?RADIANCE'), 'HDRI must begin with #?RADIANCE header');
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
