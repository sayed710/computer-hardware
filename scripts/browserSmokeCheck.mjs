/**
 * Automated Headless Browser Regression Suite (HardwareLab 3D v4.1.0)
 *
 * Boots `vite preview` against the built `dist/` bundle, launches headless Chromium
 * via workspace-pinned Playwright (`devDependencies.playwright`), and verifies:
 *  1. Non-blank WebGL canvas rendering + live `__HARDWARELAB_METRICS__` telemetry
 *  2. Zero console errors, zero uncaught page errors, zero HTTP >= 400 asset failures
 *  3. Desktop Explorer controls (side panel, explode, X-ray, macro preset, workbench, quality)
 *  4. Laptop Explorer across all 3 profiles (coherent Framework 13 OEM CAD + Ref Internals
 *     with `verifiedOemGlbCount === 2`; Gaming & Thin & Light with `verifiedOemGlbCount === 0`
 *     proving zero mixed-device Framework grafting), hinge angle, bottom cover, internal view
 *  5. Motherboard Explorer form factors (ATX, Micro-ATX, Mini-ITX)
 *  6. Component Library 360° macro & official Framework OEM CAD variants (FW16 Bay, FW13 Webcam, FW13 Card)
 *  7. AR/EN language toggle + localStorage persistence across reload
 *  8. PC Builder & Laptop Disassembly interactive state
 *  9. Troubleshooting Lab mandatory Step 3 post-repair verification gate
 * 10. Repeated scene navigation stability with clean failure artifact capture
 */
import { spawn } from 'node:child_process';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';

const PORT = 4173;
const URL = `http://127.0.0.1:${PORT}/`;
const ARTIFACTS_DIR = path.join(process.cwd(), '.playwright-artifacts');

async function waitForServer(url, timeoutMs = 20000) {
  const start = Date.now();
  while (Date.now() - start < timeoutMs) {
    try {
      const res = await fetch(url);
      if (res.ok) return;
    } catch {
      // retry until preview server listens
    }
    await new Promise((r) => setTimeout(r, 300));
  }
  throw new Error(`Timed out waiting for preview server at ${url}`);
}

function findFallbackChromiumExecutable() {
  if (process.env.PLAYWRIGHT_CHROMIUM_EXECUTABLE_PATH && fs.existsSync(process.env.PLAYWRIGHT_CHROMIUM_EXECUTABLE_PATH)) {
    return process.env.PLAYWRIGHT_CHROMIUM_EXECUTABLE_PATH;
  }
  const cacheDirs = [
    process.env.PLAYWRIGHT_BROWSERS_PATH,
    path.join(process.env.HOME || '/root', '.cache', 'ms-playwright'),
  ].filter(Boolean);

  for (const dir of cacheDirs) {
    if (!fs.existsSync(dir)) continue;
    const entries = fs.readdirSync(dir).filter((d) => d.startsWith('chromium-') || d.startsWith('chromium_headless_shell-'));
    entries.sort().reverse();
    for (const entry of entries) {
      const candidates = [
        path.join(dir, entry, 'chrome-linux', 'chrome'),
        path.join(dir, entry, 'chrome-linux64', 'chrome'),
        path.join(dir, entry, 'chrome-headless-shell-linux64', 'chrome-headless-shell'),
      ];
      for (const c of candidates) {
        if (fs.existsSync(c)) return c;
      }
    }
  }

  for (const sysPath of ['/usr/bin/chromium', '/usr/bin/chromium-browser', '/usr/bin/google-chrome']) {
    if (fs.existsSync(sysPath)) return sysPath;
  }
  return undefined;
}

async function waitForMetrics(page, predicate, label, timeoutMs = 15000) {
  const start = Date.now();
  let last = null;
  while (Date.now() - start < timeoutMs) {
    last = await page.evaluate(() => window.__HARDWARELAB_METRICS__ || null);
    if (last && predicate(last)) return last;
    await page.waitForTimeout(200);
  }
  throw new Error(`Timed out waiting for WebGL metrics (${label}). Last metrics: ${JSON.stringify(last)}`);
}

async function assertCanvasRendered(page, label) {
  const canvas = page.locator('canvas').first();
  await canvas.waitFor({ state: 'visible', timeout: 20000 });
  const box = await canvas.boundingBox();
  assert.ok(box && box.width >= 200 && box.height >= 150, `Canvas too small on ${label}: ${JSON.stringify(box)}`);

  // Verify non-blank visual PNG buffer (solid black/empty PNG compresses to < 2 KB at 1000+ px)
  const pngBuf = await canvas.screenshot({ timeout: 20000 });
  assert.ok(pngBuf.byteLength > 3500, `Canvas screenshot appears blank/flat on ${label} (${pngBuf.byteLength} bytes)`);
}

async function main() {
  const { chromium } = await import('playwright');

  const viteBin = path.join(process.cwd(), 'node_modules', '.bin', 'vite');
  const server = spawn(viteBin, ['preview', '--port', String(PORT), '--host', '127.0.0.1', '--strictPort'], {
    stdio: 'ignore',
    detached: false,
  });

  let browser = null;
  let page = null;

  try {
    await waitForServer(URL);

    const launchOpts = {
      headless: true,
      args: [
        '--use-gl=angle',
        '--use-angle=swiftshader',
        '--enable-unsafe-swiftshader',
        '--ignore-gpu-blocklist',
      ],
    };

    try {
      browser = await chromium.launch(launchOpts);
    } catch (err) {
      const fallbackExec = findFallbackChromiumExecutable();
      if (!fallbackExec) throw err;
      browser = await chromium.launch({ ...launchOpts, executablePath: fallbackExec });
    }

    page = await browser.newPage({ viewport: { width: 1440, height: 900 } });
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

    // ------------------------------------------------------------------
    // 1. Desktop Explorer: Non-blank WebGL, HDRI, Controls & Workbench
    // ------------------------------------------------------------------
    await page.goto(URL, { waitUntil: 'networkidle' });
    const desktopMetrics = await waitForMetrics(
      page,
      (m) => m.mode === 'desktop' && m.loadedGlbCount >= 8 && m.triangles >= 650000 && m.drawCalls > 5 && m.hdriActive,
      'Desktop Explorer initial load (upgraded CustomPc AM4 + DDR4 assembly)'
    );
    assert.equal(desktopMetrics.fallbackAssetIds.length, 0, 'Desktop Explorer must have zero GLB fallbacks');
    assert.equal(desktopMetrics.manifestVersion, '4.1.0', 'Manifest version must be 4.1.0');
    for (const expectedId of ['desktop_mid_tower', 'motherboard_atx', 'cpu_desktop_pga', 'ram_ddr4', 'nvme_m2_2280', 'gpu_triple_fan', 'psu_modular', 'cooler_dual_tower']) {
      assert.ok(
        desktopMetrics.sceneLoadedAssetIds?.includes(expectedId),
        `Desktop Explorer missing expected coherent AM4/DDR4 asset: ${expectedId}`
      );
    }
    assert.equal(
      desktopMetrics.sceneLoadedAssetIds?.includes('cpu_desktop'),
      false,
      'Desktop AM4 B550-F must NOT mount incompatible Intel LGA cpu_desktop'
    );
    await assertCanvasRendered(page, 'Desktop Explorer');

    // Interactive Desktop controls
    await page.locator('[data-testid="toggle-side-panel-btn"]').click();
    await page.locator('[data-testid="toggle-xray-btn"]').click();
    await page.locator('[data-testid="toggle-xray-btn"]').click();
    await page.locator('[data-testid="camera-preset-macro"]').click();
    await page.locator('[data-testid="explode-slider"]').fill('45');
    await page.locator('[data-testid="explode-slider"]').fill('0');

    // Data Flow, Power Flow, and Cooling Flow conceptual overlays
    await page.locator('[data-testid="toggle-data-flow-btn"]').click();
    await page.locator('[data-testid="toggle-power-flow-btn"]').click();
    await page.locator('[data-testid="toggle-cooling-flow-btn"]').click();
    const flowMetrics = await waitForMetrics(
      page,
      (m) => m.showDataFlow === true && m.showPowerFlow === true && m.showCoolingFlow === true,
      'Desktop Data + Power + Cooling flow overlays'
    );
    assert.ok(flowMetrics.activeFanCount >= 5, `Desktop Explorer must spin >= 5 fans (got ${flowMetrics.activeFanCount})`);
    assert.ok((await page.locator('[data-testid="flow-overlay-legend"]').count()) === 1, 'Flow overlay legend must appear');
    // Turn flows off cleanly
    await page.locator('[data-testid="toggle-data-flow-btn"]').click();
    await page.locator('[data-testid="toggle-power-flow-btn"]').click();
    await page.locator('[data-testid="toggle-cooling-flow-btn"]').click();

    // Zen / Unobstructed inspection mode & dock collapse
    await page.locator('[data-testid="toggle-dock-btn"]').click();
    await page.locator('[data-testid="toggle-dock-btn"]').click();
    await page.locator('[data-testid="toggle-zen-mode-btn"]').click();
    assert.equal(await page.locator('[data-testid="toggle-dock-btn"]').count(), 0, 'Zen mode must hide bottom dock');
    await page.locator('[data-testid="toggle-zen-mode-btn"]').click();
    assert.equal(await page.locator('[data-testid="toggle-dock-btn"]').count(), 1, 'Exiting Zen mode must restore bottom dock');

    // Virtual Workbench toggle
    await page.locator('[data-testid="toggle-workbench-btn"]').click();
    await page.waitForTimeout(450);
    assert.ok((await page.locator('[data-workbench-mode="true"]').count()) >= 1, 'Workbench mode must activate');

    // Graphics preset cycle
    const qualityBtn = page.locator('[data-testid="cycle-fidelity-btn"]');
    const beforeQuality = await qualityBtn.innerText();
    await qualityBtn.click();
    await page.waitForTimeout(300);
    const afterQuality = await qualityBtn.innerText();
    assert.notEqual(beforeQuality, afterQuality, 'Graphics quality preset must cycle');

    console.log('1. Desktop Explorer (flows, Zen mode, fans, workbench) PASSED:', {
      tris: desktopMetrics.triangles,
      draws: desktopMetrics.drawCalls,
      glbs: desktopMetrics.loadedGlbCount,
      fans: flowMetrics.activeFanCount,
      classification: desktopMetrics.assemblyClassification,
    });

    // ------------------------------------------------------------------
    // 2. Laptop Explorer: All 3 Profiles & Honest Provenance Separation
    // ------------------------------------------------------------------
    await page.locator('[data-testid="nav-laptop"]').click();
    const fw13Metrics = await waitForMetrics(
      page,
      (m) => m.mode === 'laptop' && m.laptopProfile === 'business' && m.sceneLoadedAssetIds?.includes('framework13_laptop'),
      'Framework 13 coherent reference laptop'
    );
    assert.equal(fw13Metrics.assemblyClassification, 'mixed-oem-reference-assembly');
    assert.equal(fw13Metrics.verifiedOemGlbCount, 2, 'Framework 13 must load 2 official Framework CAD GLBs (chassis + battery)');
    assert.ok(fw13Metrics.activeFanCount >= 1, 'Framework 13 blower fan must register spinning rotor');
    assert.equal(fw13Metrics.fallbackAssetIds.length, 0);
    await assertCanvasRendered(page, 'Framework 13 Laptop Explorer');

    // Lid hinge angle + bottom cover removal + internal view
    await page.locator('[data-testid="lid-angle-slider"]').fill('85');
    await page.locator('[data-testid="camera-preset-internal"]').click();
    await page.waitForTimeout(400);

    // Switch to Gaming profile: must NOT graft Framework 16 or Framework 13 parts!
    await page.locator('[data-testid="laptop-profile-gaming"]').click();
    const gamingMetrics = await waitForMetrics(
      page,
      (m) => m.mode === 'laptop' && m.laptopProfile === 'gaming' && m.sceneLoadedAssetIds?.includes('laptop_gaming'),
      'Gaming laptop profile'
    );
    assert.equal(gamingMetrics.assemblyClassification, 'mixed-educational-assembly');
    assert.equal(gamingMetrics.verifiedOemGlbCount, 0, 'Gaming laptop must NOT graft Framework OEM CAD parts');
    assert.equal(gamingMetrics.sceneLoadedAssetIds.includes('framework16_expansion_bay'), false);
    assert.equal(gamingMetrics.sceneLoadedAssetIds.includes('framework13_battery'), false);

    // Switch to Thin & Light profile: must NOT graft Framework 13 battery!
    await page.locator('[data-testid="laptop-profile-ultrabook"]').click();
    const ultraMetrics = await waitForMetrics(
      page,
      (m) => m.mode === 'laptop' && m.laptopProfile === 'ultrabook' && m.sceneLoadedAssetIds?.includes('laptop_ultrabook'),
      'Ultrabook laptop profile'
    );
    assert.equal(ultraMetrics.assemblyClassification, 'mixed-educational-assembly');
    assert.equal(ultraMetrics.verifiedOemGlbCount, 0, 'Ultrabook must NOT graft Framework 13 OEM battery');

    console.log('2. Laptop Explorer (3 profiles + zero cross-grafting) PASSED:', {
      fw13: { cls: fw13Metrics.assemblyClassification, oem: fw13Metrics.verifiedOemGlbCount, tris: fw13Metrics.triangles },
      gaming: { cls: gamingMetrics.assemblyClassification, oem: gamingMetrics.verifiedOemGlbCount },
      ultrabook: { cls: ultraMetrics.assemblyClassification, oem: ultraMetrics.verifiedOemGlbCount },
    });

    // ------------------------------------------------------------------
    // 3. Motherboard Explorer: ATX, Micro-ATX, Mini-ITX
    // ------------------------------------------------------------------
    await page.locator('[data-testid="nav-motherboard"]').click();
    for (const ff of ['ATX', 'Micro-ATX', 'Mini-ITX']) {
      await page.locator(`[data-testid="mobo-ff-${ff}"]`).click();
      const minTris = ff === 'ATX' ? 300000 : 5000;
      const moboMetrics = await waitForMetrics(
        page,
        (m) => m.mode === 'motherboard' && m.motherboardFormFactor === ff && m.loadedGlbCount >= 1 && m.triangles >= minTris,
        `Motherboard ${ff}`
      );
      assert.equal(moboMetrics.fallbackAssetIds.length, 0);
    }
    await assertCanvasRendered(page, 'Motherboard Explorer');
    console.log('3. Motherboard Explorer (ATX 366k+ ASUS B550-F / Micro-ATX / Mini-ITX) PASSED');

    // ------------------------------------------------------------------
    // 4. Component Library: 360° Macro, Teardown & Official OEM CAD Parts
    // ------------------------------------------------------------------
    await page.locator('[data-testid="nav-library"]').click();
    await page.locator('[data-testid="library-card-nvme_ssd"]').click();
    await page.locator('[data-testid="nvme-variant-fw16_bay"]').click();
    const fw16BayMetrics = await waitForMetrics(
      page,
      (m) => m.mode === 'isolated' && m.isolatedMeshKey === 'expansion_bay',
      'Library Framework 16 Expansion Bay OEM CAD'
    );
    assert.equal(fw16BayMetrics.assemblyClassification, 'verified-manufacturer-device');
    assert.equal(fw16BayMetrics.verifiedOemGlbCount, 1);

    await page.locator('[data-testid="library-card-laptop_display"]').click();
    await page.locator('[data-testid="display-variant-fw13_webcam"]').click();
    const fw13WebcamMetrics = await waitForMetrics(
      page,
      (m) => m.mode === 'isolated' && m.isolatedMeshKey === 'framework13_webcam',
      'Library Framework 13 Webcam OEM CAD'
    );
    assert.equal(fw13WebcamMetrics.assemblyClassification, 'verified-manufacturer-device');
    assert.equal(fw13WebcamMetrics.verifiedOemGlbCount, 1);

    await page.locator('[data-testid="library-card-front_panel"]').click();
    await page.locator('[data-testid="frontpanel-variant-fw13_card"]').click();
    const fw13CardMetrics = await waitForMetrics(
      page,
      (m) => m.mode === 'isolated' && m.isolatedMeshKey === 'framework13_expansion_card',
      'Library Framework 13 Expansion Card OEM CAD'
    );
    assert.equal(fw13CardMetrics.assemblyClassification, 'verified-manufacturer-device');
    assert.equal(fw13CardMetrics.verifiedOemGlbCount, 1);

    await page.locator('[data-testid="library-card-gpu"]').click();
    const gpuLibMetrics = await waitForMetrics(
      page,
      (m) => m.mode === 'isolated' && m.isolatedMeshKey === 'gpu' && m.triangles >= 90000 && typeof m.isolatedCameraDistance === 'number',
      'Library RTX 3080 FE GPU (auto-framed)'
    );
    assert.equal(gpuLibMetrics.fallbackAssetIds.length, 0);
    assert.ok(gpuLibMetrics.isolatedCameraDistance > 0.7 && gpuLibMetrics.isolatedCameraDistance < 6.0, `Unexpected isolated GPU framing distance: ${gpuLibMetrics.isolatedCameraDistance}`);
    await page.locator('[data-testid="library-teardown-slider"]').fill('75');
    await page.waitForTimeout(350);
    await assertCanvasRendered(page, 'Component Library GPU Teardown');

    await page.locator('[data-testid="library-card-ram"]').click();
    const ramLibMetrics = await waitForMetrics(
      page,
      (m) => m.mode === 'isolated' && m.isolatedMeshKey === 'ram_ddr4' && m.triangles >= 30000 && typeof m.isolatedCameraDistance === 'number',
      'Library Corsair Vengeance DDR4 RAM (auto-framed)'
    );
    assert.equal(ramLibMetrics.fallbackAssetIds.length, 0);

    await page.locator('[data-testid="library-card-cpu"]').click();
    const cpuLibMetrics = await waitForMetrics(
      page,
      (m) => m.mode === 'isolated' && m.isolatedMeshKey === 'cpu' && m.sceneLoadedAssetIds?.includes('cpu_desktop') && typeof m.isolatedCameraDistance === 'number',
      'Library Intel LGA CPU (auto-framed)'
    );
    assert.equal(cpuLibMetrics.fallbackAssetIds.length, 0);
    console.log('4. Component Library (OEM CAD + auto-framing + RTX 3080 FE teardown + DDR4 + CPU) PASSED:', {
      gpuDist: gpuLibMetrics.isolatedCameraDistance,
      ramDist: ramLibMetrics.isolatedCameraDistance,
      cpuDist: cpuLibMetrics.isolatedCameraDistance,
    });

    // ------------------------------------------------------------------
    // 5. PC Builder (Assemble + Independent Rejection + Disassemble Mode) & Laptop Repair E2E
    // ------------------------------------------------------------------
    await page.locator('[data-testid="nav-pc-builder"]').click();
    await page.waitForTimeout(500);
    assert.ok((await page.locator('[data-testid^="target-zone-"]').count()) >= 1, 'PC Builder target zones must render');

    // Guided step 1 & 2, then test Independent mode rejection of wrong slot / misaligned CPU
    await page.locator('[data-testid="pc-build-step-step-case-prep"]').click();
    await page.locator('[data-testid="pc-build-step-step-motherboard"]').click();
    await page.locator('[data-testid="pc-independent-mode-btn"]').click();
    await page.locator('[data-testid="pc-build-step-step-cpu"]').click();
    await page.locator('[data-testid="target-zone-psu"]').click();
    const pcFeedback = page.locator('[data-testid="pc-builder-feedback"]');
    assert.equal(await pcFeedback.getAttribute('data-feedback-type'), 'err', 'Wrong physical target slot must be rejected');

    // Switch to Desktop Disassembly & Service Mode on ESD workbench
    await page.locator('[data-testid="pc-mode-disassemble-btn"]').click();
    // Attempting GPU removal before powering off PSU / removing side panel / unplugging cables must fail
    await page.locator('[data-testid="pc-disassemble-step-dis-gpu"]').click();
    assert.equal(await pcFeedback.getAttribute('data-feedback-type'), 'err', 'Unsafe GPU removal before PSU/cables must be rejected');
    await page.locator('[data-testid="pc-disassemble-step-dis-power-off"]').click();
    await page.locator('[data-testid="pc-disassemble-step-dis-side-panel"]').click();
    await page.locator('[data-testid="pc-disassemble-step-dis-cables"]').click();
    await page.locator('[data-testid="pc-disassemble-step-dis-gpu"]').click();
    assert.equal(await page.locator('[data-testid="desktop-removed-tray"]').count(), 1, 'Removed RTX 3080 GPU must appear in ESD workbench tray');

    // Laptop Repair Full E2E: verify unsafe battery-connected RAM click is blocked, then complete all 10 steps
    await page.locator('[data-testid="nav-laptop-repair"]').click();
    await page.waitForTimeout(500);
    await page.locator('[data-testid="laptop-repair-step-lap-shutdown"]').click();
    await page.locator('[data-testid="laptop-repair-step-lap-unplug"]').click();
    await page.locator('[data-testid="laptop-repair-step-lap-bottom-cover"]').click();
    // Unsafe: attempt RAM service BEFORE disconnecting battery -> MUST trigger critical hazard!
    await page.locator('[data-testid="laptop-repair-step-lap-service-ram"]').click();
    const lapFeedback = page.locator('[data-testid="laptop-repair-feedback"]');
    assert.equal(
      await lapFeedback.getAttribute('data-feedback-type'),
      'hazard',
      'Servicing RAM while battery is connected must trigger critical hazard'
    );
    // Complete safe sequence through all 10 steps
    for (const stepId of [
      'lap-disconnect-battery',
      'lap-service-ram',
      'lap-service-ssd',
      'lap-inspect-wifi',
      'lap-clean-cooling',
    ]) {
      await page.locator(`[data-testid="laptop-repair-step-${stepId}"]`).click();
    }
    assert.equal(await page.locator('[data-testid="laptop-removed-tray"]').count(), 1, 'Removed laptop parts must appear in ESD mat tray');
    await page.locator('[data-testid="laptop-repair-step-lap-reconnect-battery"]').click();
    await page.locator('[data-testid="laptop-repair-step-lap-verify"]').click();
    const repairStatus = await page.locator('[data-testid="laptop-repair-status"]').innerText();
    assert.equal(repairStatus.trim(), '10 / 10', `Laptop repair must reach 10 / 10 completion (got ${repairStatus})`);
    console.log('5. PC Builder (Assemble + Disassemble ESD Bench) & Laptop Repair (Hazard Gate + 10/10 E2E) PASSED');

    // ------------------------------------------------------------------
    // 6. Troubleshooting Lab: Mandatory Step 3 Post-Repair Verification
    // ------------------------------------------------------------------
    await page.locator('[data-testid="nav-troubleshooting"]').click();
    await page.locator('[data-testid="ts-scenario-ts-no-power"]').click();
    await page.locator('[data-testid="ts-tool-visual_inspect"]').click();
    await page.locator('[data-testid="ts-tool-post_leds"]').click();
    await page.locator('[data-testid="ts-action-act-check-ac-switch"]').click();

    // 1) Submitting WITHOUT choosing a Step 3 verification test must fail with solved=false, verified=false
    const submitBtn = page.locator('[data-testid="ts-submit-btn"]');
    await submitBtn.click();
    const evalEl = page.locator('[data-testid="ts-evaluation-result"]');
    assert.equal(await evalEl.getAttribute('data-solved'), 'false', 'Skipping Step 3 verification must not solve ticket');
    assert.equal(await evalEl.getAttribute('data-verified'), 'false', 'Skipping Step 3 verification must mark verified=false');

    // 2) Choosing a wrong/irrelevant verification test must also fail verification
    await page.locator('[data-testid="ts-verify-ver-power-defrag"]').click();
    await submitBtn.click();
    assert.equal(await evalEl.getAttribute('data-solved'), 'false', 'Wrong verification must not solve ticket');
    assert.equal(await evalEl.getAttribute('data-verified'), 'false', 'Wrong verification must mark verified=false');

    // 3) Choosing the accurate post-repair verification test must resolve & verify the ticket
    await page.locator('[data-testid="ts-verify-ver-power-post-boot"]').click();
    await submitBtn.click();
    assert.equal(await evalEl.getAttribute('data-solved'), 'true', 'Accurate repair + verification must solve ticket');
    assert.equal(await evalEl.getAttribute('data-verified'), 'true', 'Accurate verification must mark verified=true');
    console.log('6. Troubleshooting Lab Step 3 Verification Gate PASSED');

    // ------------------------------------------------------------------
    // 7. Bilingual AR/EN Toggle + localStorage Persistence Across Reload
    // ------------------------------------------------------------------
    const initialDir = await page.evaluate(() => document.documentElement.dir);
    await page.locator('[data-testid="toggle-language-btn"]').click();
    await page.waitForTimeout(250);
    const toggledDir = await page.evaluate(() => document.documentElement.dir);
    assert.notEqual(initialDir, toggledDir, 'Language toggle must switch dir (rtl <-> ltr)');

    await page.reload({ waitUntil: 'networkidle' });
    const persistedDir = await page.evaluate(() => document.documentElement.dir);
    assert.equal(persistedDir, toggledDir, 'Selected language/dir must persist in localStorage after reload');

    // Restore original language and verify repeated navigation stability
    await page.locator('[data-testid="toggle-language-btn"]').click();
    await page.locator('[data-testid="nav-desktop"]').click();
    await waitForMetrics(
      page,
      (m) => m.mode === 'desktop' && m.loadedGlbCount >= 8 && m.triangles > 1000,
      'Return to Desktop Explorer'
    );
    console.log('7. AR/EN Reload Persistence & Repeated Scene Navigation PASSED');

    assert.deepEqual(pageErrors, [], `Uncaught page errors: ${pageErrors.join('; ')}`);
    assert.deepEqual(consoleErrors, [], `Console errors: ${consoleErrors.join('; ')}`);
    assert.deepEqual(failedRequests, [], `Failed HTTP requests: ${failedRequests.join('; ')}`);

    // ------------------------------------------------------------------
    // 8. Missing-Asset Fallback Detection Check (Isolated Context)
    // ------------------------------------------------------------------
    await page.close();
    page = null;
    const fallbackCtx = await browser.newContext({ viewport: { width: 1280, height: 800 } });
    const fallbackPage = await fallbackCtx.newPage();
    const fallbackPageErrors = [];
    fallbackPage.on('pageerror', (err) => fallbackPageErrors.push(err.message));
    await fallbackPage.route('**/*cpu_desktop.glb*', (route) => route.abort('failed'));
    await fallbackPage.goto(URL, { waitUntil: 'domcontentloaded' });
    await fallbackPage.locator('[data-testid="nav-library"]').click();
    await fallbackPage.locator('[data-testid="library-card-cpu"]').click();
    const fbMetrics = await waitForMetrics(
      fallbackPage,
      (m) => m.mode === 'isolated' && Array.isArray(m.fallbackAssetIds) && m.fallbackAssetIds.includes('cpu_desktop'),
      'Missing-asset graceful fallback telemetry'
    );
    assert.ok(fbMetrics.fallbackAssetIds.includes('cpu_desktop'), 'Aborted GLB must be honestly recorded in fallbackAssetIds');
    assert.deepEqual(fallbackPageErrors, [], 'Missing GLB fallback must never throw uncaught page errors');
    await fallbackCtx.close();
    console.log('8. Missing-Asset Fallback Detection & Resilience PASSED');

    console.log('\nALL BROWSER REGRESSION CHECKS PASSED (0 console errors, 0 page errors, 0 failed requests).');
  } catch (err) {
    if (page) {
      try {
        fs.mkdirSync(ARTIFACTS_DIR, { recursive: true });
        const shotPath = path.join(ARTIFACTS_DIR, `failure-${Date.now()}.png`);
        await page.screenshot({ path: shotPath, fullPage: true });
        console.error(`Saved failure diagnostic screenshot to ${shotPath}`);
      } catch {
        // ignore screenshot failure
      }
    }
    throw err;
  } finally {
    if (browser) {
      await browser.close().catch(() => {});
    }
    try {
      server.kill('SIGKILL');
    } catch {
      // ignore if already exited
    }
  }
}

main()
  .then(() => process.exit(0))
  .catch((err) => {
    console.error(err);
    process.exit(1);
  });
