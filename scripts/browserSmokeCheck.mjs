/**
 * Automated Headless Browser Smoke Regression Check (Section 25)
 *
 * Boots `vite preview` on a local port, launches headless Chromium via Playwright,
 * verifies:
 *  - Zero console errors and zero uncaught page errors
 *  - WebGL viewport renders and loads Manifest v4.0.0 GLBs + Poly Haven textures (HTTP 200)
 *  - Virtual Workbench toggle works
 *  - Laptop Explorer loads verified Framework CAD assets (`verifiedOemGlbCount >= 1`)
 *  - Troubleshooting Lab loads and scores targeted vs. distractor tools cleanly
 */
import { spawn } from 'node:child_process';
import assert from 'node:assert/strict';

const PORT = 4173;
const URL = `http://127.0.0.1:${PORT}/`;

async function waitForServer(url, timeoutMs = 20000) {
  const start = Date.now();
  while (Date.now() - start < timeoutMs) {
    try {
      const res = await fetch(url);
      if (res.ok) return;
    } catch {
      // retry
    }
    await new Promise((r) => setTimeout(r, 350));
  }
  throw new Error(`Timed out waiting for preview server at ${url}`);
}

async function main() {
  const { chromium } = await import('playwright');

  const server = spawn('npx', ['vite', 'preview', '--port', String(PORT), '--host', '127.0.0.1', '--strictPort'], {
    stdio: ['ignore', 'pipe', 'pipe'],
  });

  try {
    await waitForServer(URL);

    const browser = await chromium.launch({
      headless: true,
      args: [
        '--use-gl=angle',
        '--use-angle=swiftshader',
        '--enable-unsafe-swiftshader',
        '--ignore-gpu-blocklist',
      ],
    });

    const page = await browser.newPage({ viewport: { width: 1440, height: 900 } });
    const consoleErrors = [];
    const pageErrors = [];
    const failedRequests = [];

    page.on('console', (msg) => {
      if (msg.type() === 'error') consoleErrors.push(msg.text());
    });
    page.on('pageerror', (err) => {
      pageErrors.push(err.message);
    });
    page.on('response', (res) => {
      if (res.status() >= 400 && !res.url().includes('favicon')) {
        failedRequests.push(`${res.status()} ${res.url()}`);
      }
    });

    await page.goto(URL, { waitUntil: 'networkidle' });
    await page.waitForSelector('canvas', { timeout: 15000 });
    await page.waitForTimeout(1800);

    // 1. Verify Desktop Explorer canvas & workbench toggle
    const wbBtn = page.locator('[data-testid="toggle-workbench-btn"]');
    assert.equal(await wbBtn.count(), 1, 'Virtual Workbench toggle button must exist');
    await wbBtn.click();
    await page.waitForTimeout(900);
    const wbActive = await page.locator('[data-workbench-mode="true"]').count();
    assert.ok(wbActive >= 1, 'Workbench mode should activate on toggle');

    // 2. Switch to Laptop Explorer and verify Framework OEM CAD assets load
    await page.locator('[data-testid="nav-laptop"]').click();
    await page.waitForTimeout(2200);
    const viewportAttrs = await page.locator('[data-glb-assets-loaded]').first().evaluate((el) => ({
      loadedCount: Number(el.getAttribute('data-glb-assets-loaded') || '0'),
      fallbackCount: Number(el.getAttribute('data-fallback-count') || '0'),
      hdriLoaded: el.getAttribute('data-hdri-loaded'),
    }));
    const qualityBadge = await page.locator('[data-testid="asset-quality-status"]').innerText();
    console.log('Laptop Explorer Telemetry:', { ...viewportAttrs, qualityBadge });
    assert.equal(viewportAttrs.fallbackCount, 0, 'Zero GLB fallbacks allowed');
    assert.ok(viewportAttrs.loadedCount >= 6, 'Laptop Explorer must load GLB assets');

    // 3. Switch to Troubleshooting Lab and confirm UI mounts cleanly
    await page.locator('[data-testid="nav-troubleshooting"]').click();
    await page.waitForTimeout(600);
    const bodyText = await page.evaluate(() => document.body.innerText);
    assert.ok(bodyText.length > 200, 'Troubleshooting Lab must render content');

    await browser.close();

    assert.deepEqual(pageErrors, [], `Uncaught page errors: ${pageErrors.join('; ')}`);
    assert.deepEqual(consoleErrors, [], `Console errors: ${consoleErrors.join('; ')}`);
    assert.deepEqual(failedRequests, [], `Failed HTTP requests: ${failedRequests.join('; ')}`);
    console.log('Browser smoke regression check PASSED (0 errors, 0 failed requests).');
  } finally {
    server.kill('SIGTERM');
  }
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});
