# Technical Audit, Verification Report & Readiness Assessment (v4.1.0)

This audit records the verified engineering results of the **v4.1.0 Final Engineering Remediation & Coherent Hardware Realism** release: fixing the CI `browser-smoke` failure, upgrading to a coherent official **Framework Laptop 13** mechanical CAD reference laptop, eliminating mixed-device Framework cross-grafting, upgrading desktop cable connector housings, implementing mandatory Troubleshooting Step 3 post-repair verification, and executing a strict headless Chromium visual verification gate.

---

## 1. P0 Remediation — CI `browser-smoke` Fix & Comprehensive Browser Regression Suite

- **Root Cause of CI Failure (Run `46382683573`)**: `scripts/browserSmokeCheck.mjs` imported `'playwright'` while `playwright` was absent from `package.json` and `package-lock.json` (`ERR_MODULE_NOT_FOUND`), and `.github/workflows/ci.yml` used unpinned `npx --yes playwright`.
- **Verified Fix**:
  - Pinned `playwright` in `package.json` `devDependencies` and synced `package-lock.json` via `npm install --package-lock-only`.
  - Updated `.github/workflows/ci.yml` to run workspace-pinned `npx playwright install --with-deps chromium`, validate all 36 GLBs, run all 20 unit/asset tests, execute the upgraded browser regression suite, and upload `.playwright-artifacts/` on failure via `actions/upload-artifact@v4`.
  - Upgraded `scripts/browserSmokeCheck.mjs` to verify non-blank WebGL canvas pixels, live `window.__HARDWARELAB_METRICS__`, Desktop controls & Workbench, all 3 Laptop profiles (proving `verifiedOemGlbCount === 2` on Framework 13 and `verifiedOemGlbCount === 0` on Gaming/Ultrabook), Motherboard ATX/mATX/ITX, Component Library OEM CAD macro variants (`framework16_expansion_bay`, `framework13_webcam`, `framework13_expansion_card`) & GPU teardown, PC Builder, Laptop Disassembly, Troubleshooting Step 3 verification gate, and AR/EN `localStorage` reload persistence with **`0` console errors, `0` uncaught page errors, and `0` failed HTTP requests**.

---

## 2. Coherent Authentic Reference Laptop & Mixed-Device Remediation

1. **Coherent Framework Laptop 13 Reference (`business` profile -> labeled `Framework 13`)**:
   - Converted official Framework Computer Inc. `FRAMEWORK_LAPTOP_13_3D_CAD.stp` (`20.8 MB`, CC BY 4.0) via cloud/Node-only `occt-import-js` into `public/models/chassis/framework13_laptop.glb` (`84,912` tris, `2,667 KB`, `16` draw calls, `297 × 18 × 229 mm`, `0` Khronos errors/warnings), articulated into:
     - `hw_laptop_deck` (CNC aluminum C-cover, 78 ANSI keycaps, matte glass touchpad, fingerprint power button, 4 modular Expansion Cards)
     - `hw_laptop_lid_pivot -> hw_laptop_lid` (CNC aluminum A-cover, chrome Framework gear logo, 13.5" 3:2 matte LCD, bezel, red hardware webcam/mic privacy switches, hinges)
     - `hw_laptop_bottom` (removable CNC aluminum D-cover + expansion-card release latches)
   - Paired cleanly with the 1:1 official `framework13_battery.glb` (`27,854` tris) and cavity-matched `laptop_board_business.glb` (`1,216` tris, with dark anodized keyboard EMI midframe shield).
   - Reported honestly as `mixed-oem-reference-assembly` (`Framework 13 OEM CAD + Ref Internals · CC0 HDRI`).
2. **Eliminated Mixed-Device Cross-Grafting**:
   - Removed `framework16_expansion_bay.glb` from generic `laptop_gaming` (now runs native dual M.2 2280 + gaming board + 90Wh educational battery, `verifiedOemGlbCount === 0`, `mixed-educational-assembly`).
   - Removed `framework13_battery.glb` from generic `laptop_gaming` and `laptop_ultrabook` (`verifiedOemGlbCount === 0`, `mixed-educational-assembly`).
   - Made all 5 official Framework OEM CAD models (`framework13_laptop`, `framework13_battery`, `framework13_webcam`, `framework13_expansion_card`, `framework16_expansion_bay`) directly inspectable in Component Library 360° macro mode (`verified-manufacturer-device`).
3. **Desktop Cable & Connector Realism**:
   - Added keyed molded connector plug housings + locking latches at **both ends** of Desktop PC `24-pin ATX`, `8-pin EPS`, `12V-2x6 GPU`, and `SATA Data` cables (`hw_cable_atx24`, `hw_cable_eps8`, `hw_cable_pcie_gpu`, `hw_cable_sata`).

---

## 3. Troubleshooting Step 3: Mandatory Post-Repair Verification Stage

- Added bilingual `verificationOptions` (1 effective post-repair check + 2 realistic weak/irrelevant checks) across all 9 scenarios in `src/data/troubleshooting.ts`.
- Enforced Step 3 in `src/engine/troubleshootingEngine.ts` and `src/components/TroubleshootingLabView.tsx`: skipping verification or picking an ineffective check prevents `solved: true` (`verified: false`) and provides targeted educational feedback.
- Verified in both `src/engine/labEngines.test.ts` (unit tests) and `scripts/browserSmokeCheck.mjs` (live browser flow).

---

## 4. Measured Verification Metrics & Visual Inspection Gate

| Gate | Command | Measured Result |
|---|---|---|
| **TypeScript Lint** | `npm run lint` (`tsc --noEmit`) | **PASS** (`0` errors) |
| **Khronos glTF 2.0 Validation** | `npx --yes tsx scripts/validateGlbAssets.ts` | **36 / 36 GLBs PASS** (`464,946` tris, `20.44 MB`, `0` errors, `0` warnings) |
| **Unit & Asset Pipeline Tests** | `npx --yes tsx --test src/engine/labEngines.test.ts src/engine/assetPipeline.test.ts` | **20 / 20 PASS** (`0` failures) |
| **Production Build** | `npm run build` | **PASS** |
| **Browser Regression Suite** | `node scripts/browserSmokeCheck.mjs` | **7 / 7 Suites PASS** (`0` console errors, `0` page errors, `0` HTTP ≥ 400; Desktop `149,498` tris / `186` draws; Framework 13 `85,056` tris / `2` OEM GLBs; Gaming & Ultrabook `0` OEM GLBs) |

### Visual Inspection Critique & Fixes Applied (Headless Chromium 1440×900)
- **Round 1 Defects Caught**:
  1. `framework13_battery` BMS top edge (`y = 0.096`) protruded slightly upward through the recessed glass touchpad pocket when internals were visible.
  2. Underside Framework 13 teardown exposed raw grey keycap undersides between the mainboard and battery.
- **Round 2 Defect Caught & Fixed**:
  3. Substring `name.includes('D_COVER')` accidentally matched `GFW00_3H_NB_ID_COVER` (the top A-cover shell) and `GFW00_3H_NB_ID_COVER_LOGO`, placing the A-cover into `hw_laptop_bottom` when closed. Fixed to match `ID_D_COVER` strictly for bottom D-cover and `ID_COVER` / `ID_COVER_LOGO` for `hw_laptop_lid`.
- **Final Visual Verification**: Confirmed clean CNC aluminum Framework 13 exterior (78-key ANSI keyboard, crisp opaque touchpad with zero clipping, red hardware privacy switches, rear CNC A-cover with chrome Framework gear logo), museum-grade underside teardown with dark anodized EMI midframe shield + 1:1 Framework 13 battery, clean native Gaming laptop teardown, Desktop molded cable plugs, Component Library Framework 16 Dual M.2 macro, and Troubleshooting Step 3 RTL UI.

---

## 5. Remaining Approximations & Readiness Assessment

- **Honest Remaining Approximations**:
  - `laptop_board_business.glb` is a cavity-matched reference mainboard (`high-fidelity-reference-based`), not an official ECAD mainboard STEP export (because official ECAD STEP mainboards exceed OpenCASCADE WASM's 2 GB browser/Node heap).
  - Gaming (`laptop_gaming`) and Ultrabook (`laptop_ultrabook`) profiles remain `mixed-educational-assembly` composites of external `vinish.dev` shells and reference-based/educational internals.
  - Micro-ATX (`motherboard_matx`) and Mini-ITX (`motherboard_itx`) remain `educational-approximation` CAD GLBs.
- **Reproducible Pipeline**: Run `npx --yes tsx scripts/convertFrameworkCad.ts --download --cleanup` to re-fetch and rebuild all 5 official Framework STEP CAD assets + 3 reference boards from scratch with SHA-256 checksums and Khronos validation (zero Blender required).
- **Readiness**: All P0/P1/P2 engineering deliverables, Khronos validation (36/36), unit tests (20/20), browser regression suite (7/7), and visual checks are verified and passing cleanly.
