import fs from 'node:fs';
import path from 'node:path';
import { validateBytes } from 'gltf-validator';

interface ManifestAsset {
  id: string;
  path: string;
  qualityClassification?: string;
  license?: string;
  author?: string;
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
  console.log(`\nValidating ${manifest.assets.length} GLB assets (Manifest v${manifest.schemaVersion}) with Khronos gltf-validator...\n`);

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
    totalBytes += bytes.byteLength;
    const report = await validateBytes(new Uint8Array(bytes));
    const errs = report.issues.numErrors;
    const warns = report.issues.numWarnings;
    const tris = report.info?.totalTriangleCount ?? 0;
    const mats = report.info?.materialCount ?? 0;
    const drawCalls = report.info?.drawCallCount ?? 0;

    totalErrors += errs;
    totalWarnings += warns;
    totalTriangles += tris;

    const status = errs === 0 ? 'PASS' : 'FAIL';
    const kb = Math.round(bytes.byteLength / 1024);
    console.log(
      `  [${status}] ${asset.id.padEnd(26)} | ${String(tris).padStart(7)} tris | ${String(kb).padStart(5)} KB | ${String(mats).padStart(2)} mats | ${String(drawCalls).padStart(3)} draws | errs=${errs} warns=${warns} | ${asset.qualityClassification ?? 'unknown'}`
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
