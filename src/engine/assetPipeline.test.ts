import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import { REAL_REFERENCE_PHOTOS, PHYSICAL_DIMENSION_SPECS } from '../data/referenceGallery';
import { validatePcTargetPlacement } from './assemblyEngine';

const ROOT_DIR = process.cwd();
const PUBLIC_DIR = path.join(ROOT_DIR, 'public');

test('Manifest v2.0.0 exists, enforces honest provenance, and all 26 GLBs are valid binary glTF 2.0 files', () => {
  const manifestPath = path.join(PUBLIC_DIR, 'models', 'manifest.json');
  assert.equal(fs.existsSync(manifestPath), true, 'public/models/manifest.json must exist');

  const manifest = JSON.parse(fs.readFileSync(manifestPath, 'utf-8'));
  assert.equal(manifest.schemaVersion, '2.0.0');
  assert.equal(manifest.assets.length, 26, 'Expected 26 hardware GLB assets');
  assert.ok(manifest.environmentHdri?.path === '/env/studio_small_09_1k.hdr');

  for (const asset of manifest.assets) {
    const absPath = path.join(PUBLIC_DIR, asset.path.replace(/^\//, ''));
    assert.equal(fs.existsSync(absPath), true, `Missing GLB file on disk: ${asset.path}`);
    const buf = fs.readFileSync(absPath);
    assert.ok(buf.byteLength > 100, `GLB file unexpectedly empty: ${asset.path}`);
    // Binary glTF magic: ASCII "glTF" (0x46546C67 LE)
    assert.equal(buf.toString('ascii', 0, 4), 'glTF', `Invalid glTF magic in ${asset.path}`);
    assert.equal(buf.readUInt32LE(4), 2, `Expected glTF v2 in ${asset.path}`);

    // Honest provenance & schema fields
    assert.equal(asset.verifiedManufacturerModel, null, `Must not fabricate OEM verification for ${asset.id}`);
    assert.equal(asset.qualityClassification, 'high-fidelity-internal');
    assert.ok(asset.dimensionsMm && asset.dimensionsMm.w > 0 && asset.dimensionsMm.h > 0 && asset.dimensionsMm.d > 0);
    assert.ok(Object.keys(asset.meshToComponentMap).length > 0, `Empty meshToComponentMap in ${asset.id}`);
  }
});

test('Teardown-capable GLBs declare named internal teardown sub-layers (td_*)', () => {
  const manifestPath = path.join(PUBLIC_DIR, 'models', 'manifest.json');
  const manifest = JSON.parse(fs.readFileSync(manifestPath, 'utf-8'));
  const byId = new Map<string, { teardownLayers?: string[] }>(
    manifest.assets.map((a: { id: string; teardownLayers?: string[] }) => [a.id, a])
  );

  assert.ok((byId.get('gpu_triple_fan')?.teardownLayers?.length ?? 0) >= 4, 'GPU must expose 4 teardown layers');
  assert.ok((byId.get('hdd_35')?.teardownLayers?.length ?? 0) >= 4, 'HDD cutaway must expose platter/actuator/cover/pcb layers');
  assert.ok((byId.get('cpu_desktop')?.teardownLayers?.length ?? 0) >= 2, 'CPU LGA must expose IHS/die layers');
  assert.ok((byId.get('cpu_desktop_pga')?.teardownLayers?.length ?? 0) >= 2, 'CPU PGA must expose IHS/die layers');
  assert.ok((byId.get('ram_ddr5')?.teardownLayers?.length ?? 0) >= 3, 'RAM DDR5 must expose heatspreader & PCB layers');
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
