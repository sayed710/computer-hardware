import crypto from 'node:crypto';
import fs from 'node:fs';
import path from 'node:path';
import { validateBytes } from 'gltf-validator';

interface ManifestAsset {
  id: string;
  path: string;
  qualityClassification?: string;
  license?: string;
  author?: string;
  bytes?: number;
  triangles?: number;
  sha256?: string;
}

interface ManifestFile {
  schemaVersion: string;
  assets: ManifestAsset[];
}

async function main() {
  const rootDir = process.cwd();
  const publicDir = path.join(rootDir, 'public');
  const manifestPath = path.join(publicDir, 'models', 'manifest.json');

  if (!fs.existsSync(manifestPath)) {
    console.error('ERROR: public/models/manifest.json not found.');
    process.exit(1);
  }

  const manifest = JSON.parse(fs.readFileSync(manifestPath, 'utf-8')) as ManifestFile;
  console.log(`\nValidating ${manifest.assets.length} GLB assets (Manifest v${manifest.schemaVersion}) with Khronos gltf-validator + SHA-256 parity...\n`);

  let totalErrors = 0;
  let totalWarnings = 0;
  let totalTriangles = 0;
  let totalBytes = 0;

  for (const asset of manifest.assets) {
    const absPath = path.join(publicDir, asset.path.replace(/^\//, ''));
    if (!fs.existsSync(absPath)) {
      console.error(`  [MISSING] ${asset.id} -> ${asset.path}`);
      totalErrors += 1;
      continue;
    }

    const bytes = fs.readFileSync(absPath);
    const actualSha = crypto.createHash('sha256').update(bytes).digest('hex');
    totalBytes += bytes.byteLength;
    const report = await validateBytes(new Uint8Array(bytes));
    const errs = report.issues.numErrors;
    const warns = report.issues.numWarnings;
    const tris = report.info?.totalTriangleCount ?? 0;
    const mats = report.info?.materialCount ?? 0;
    const drawCalls = report.info?.drawCallCount ?? 0;

    let syncErrors = 0;
    if (asset.sha256 && asset.sha256 !== actualSha) {
      console.error(`  [SHA MISMATCH] ${asset.id}: manifest=${asset.sha256.slice(0, 12)} actual=${actualSha.slice(0, 12)}`);
      syncErrors += 1;
    }
    if (typeof asset.bytes === 'number' && asset.bytes !== bytes.byteLength) {
      console.error(`  [SIZE MISMATCH] ${asset.id}: manifest=${asset.bytes} actual=${bytes.byteLength}`);
      syncErrors += 1;
    }
    if (typeof asset.triangles === 'number' && asset.triangles !== tris) {
      console.error(`  [TRIS MISMATCH] ${asset.id}: manifest=${asset.triangles} actual=${tris}`);
      syncErrors += 1;
    }

    totalErrors += errs + syncErrors;
    totalWarnings += warns;
    totalTriangles += tris;

    const status = errs === 0 && syncErrors === 0 ? 'PASS' : 'FAIL';
    const kb = Math.round(bytes.byteLength / 1024);
    console.log(
      `  [${status}] ${asset.id.padEnd(26)} | ${String(tris).padStart(7)} tris | ${String(kb).padStart(5)} KB | ${String(mats).padStart(2)} mats | ${String(drawCalls).padStart(3)} draws | errs=${errs} warns=${warns} | sha=${actualSha.slice(0, 12)} | ${asset.qualityClassification ?? 'unknown'}`
    );

    if (errs > 0) {
      for (const msg of report.issues.messages.filter((m) => m.severity === 0).slice(0, 5)) {
        console.error(`         -> ${msg.code}: ${msg.message} (${msg.pointer ?? ''})`);
      }
    }
  }

  console.log('\n--------------------------------------------------------------------------------');
  console.log(
    `Summary: ${manifest.assets.length} GLBs | ${totalTriangles.toLocaleString()} tris | ${(totalBytes / 1024 / 1024).toFixed(2)} MB | Errors: ${totalErrors} | Warnings: ${totalWarnings}`
  );
  console.log('--------------------------------------------------------------------------------\n');

  if (totalErrors > 0) {
    process.exit(1);
  }
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});
