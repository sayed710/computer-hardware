# Technical Audit, Verification Report & Honest Limitations

This audit records the **verified results** of the Browser-Only High-Fidelity Asset Integration (`Manifest v3.0.0`) and engineering remediation pass, including external source evaluation, measured headless Chromium telemetry, before-and-after visual critique fixes, automated test coverage, and honest remaining limitations.

---

## 1. Browser-Only Asset Integration Pipeline (Zero Blender Required)

- **Tooling Used**: Node.js + TypeScript (`scripts/integrateExternalGlbs.ts`) using `@gltf-transform/core`, `@gltf-transform/extensions`, and Three.js `GLTFExporter`. Zero local Blender or desktop 3D modeling software required.
- **Acquired & Integrated**: **16 externally authored PBR GLB hardware models** from [vinish.dev](https://vinish.dev/free-3d-models/pc-parts) (**CC BY 4.0**), paired with **12 project-authored CAD GLB models** for specialized educational variants (`laptop_internal_bay`, `cpu_desktop_pga`, `cpu_mobile_bga`, `ram_ddr5_bare`, `ram_ddr4`, `ram_sodimm`, `wifi_m2_2230`, `laptop_battery`, `laptop_cooling_dual`, `laptop_cooling_single`, `motherboard_matx`, `motherboard_itx`).
- **Rejected External Candidates**:
  - **Grab3D CC0 models**: Stylized/pastel geometry unsuitable for realistic hardware training.
  - **Sketchfab Framework Laptop Scan (`493991ea5fe64a67b084bc0b1710cb08`)**: Single unseparated 731K-face photogrammetry mesh.
  - **Sketchfab Gaming PCs (`7cf383ddfe9047f89435b4fc2a6e1053`, `1a24273417534f69afa0f7c62b643ffc`)**: Require manual Sketchfab login and exceed browser WebGL budgets raw (1.04M–3.64M faces).

---

## 2. Engineering Remediations Completed & Verified

1. **CI Lockfile Standardization**: Aligned `esbuild` with Vite 8 optional peer range, generated synced `package-lock.json`, and removed stale `bun.lock` so `.github/workflows/ci.yml` (`npm ci`) resolves cleanly.
2. **PC Builder Independent Mode & Bench Visibility**: Fixed silent placement/keying bypasses in `PcBuilderView.tsx` (enforcing target slot + keying angle via `validatePcTargetPlacement`) and rendered the motherboard during bench preparation steps.
3. **Laptop Repair 3D Click Step Mapping**: Mapped 3D click targets in `LaptopRepairView.tsx` to real `LAPTOP_REPAIR_STEPS` IDs (`lap-service-ram`, `lap-service-ssd`, `lap-inspect-wifi`, `lap-clean-cooling`, `lap-bottom-cover`, etc.).
4. **Realistic POST & UEFI Boot Logic**: Updated `evaluateSimulatedPost` (`assemblyEngine.ts`) to support CPU integrated graphics (iGPU toggle in `PcBuilderView.tsx`), SATA boot storage, and UEFI Setup entry when no boot storage is attached (`passed: true`, `bootStage: 'bios'`, `ledStatus.boot: 'err'`).
5. **Compatibility Engine Hardening**: Added same-socket CPU generation support checks (`cpu-generation`), shared CPU/motherboard PCIe ceiling negotiation (`Math.min(cpu.pcieGen, boardGen)` for GPU and NVMe), and distinct CPU IMC vs motherboard RAM mismatch explanations, plus realistic AM4 catalog entries (`cpu-r5-5500`, `mb-b550-atx`, `mb-a320-matx`).
6. **Strict Progress Import Validation**: Hardened `validateImportedProgress` (`quizEngine.ts`) with allowlisted `completedModules`, strict boolean/integer/range validation for `quizHistory`, `spacedRepetition`, and `topicAccuracy`, prototype-pollution key rejection (`__proto__`, `constructor`, `prototype`), and array deduplication.
7. **Troubleshooting Diagnostic Dedup & Retry Penalty**: Deduplicated `inspectedTools` via `Set` and added brute-force retry penalties (`priorFailedAttempts` tracked per scenario in `TroubleshootingLabView.tsx`).
8. **Dynamic Asset Pipeline Tests**: Refactored `src/engine/assetPipeline.test.ts` to validate `manifest.json` (`v3.0.0`) dynamically without hardcoded counts or forced internal classifications.

---

## 3. Automated Verification Results

- **Unit & Asset Pipeline Tests**: `npx --yes tsx --test src/engine/labEngines.test.ts src/engine/assetPipeline.test.ts` → **19 / 19 passing (`0` failures)**.
- **TypeScript Type-Check & Lint**: `npm run lint` (`tsc --noEmit`) → **0 errors**.
- **Production Vite Build**: `npm run build` → **succeeded cleanly**.

---

## 4. Measured Headless Chromium Telemetry (`window.__HARDWARELAB_METRICS__`, Round 2)

Measured at `1440×900` under headless Chromium (SwiftShader software WebGL; hardware GPU render times are much faster):

| Scene / View (`high` quality) | Manifest | HDRI Active | External GLBs Loaded (Session) | Fallbacks | Triangles | Draw Calls | Console Errors / Warnings |
|---|---|---:|---:|---:|---:|---:|---:|
| **Desktop PC Explorer** | `3.0.0` | `true` | `10` (`100%` external) | `0` | `148,690` | `168` | `0 / 0` |
| **Laptop Explorer (Business)** | `3.0.0` | `true` | `12` (+ `6` internal bay) | `0` | `34,681` | `30` | `0 / 0` |
| **Motherboard Explorer (ATX)** | `3.0.0` | `true` | `11` (`100%` external ATX) | `0` | `37,514` | `38` | `0 / 0` |
| **Library Isolated GPU** | `3.0.0` | `true` | `12` (`100%` external GPU) | `0` | `16,482` | `23` | `0 / 0` |

*Note*: Desktop draw calls dropped from `659` (v2.0.0 procedural CAD) to `168` (v3.0.0 external PBR GLBs) — a **~4× draw-call reduction** alongside a dramatic jump in visual realism.

---

## 5. Visual Critique Rounds & Fixes Applied

- **Round 1 Critique Findings**:
  1. Tower CPU air cooler (`cooler_dual_tower`) had its axial fan facing `+Z` (glass panel) instead of `+X` (front intake/RAM) with copper tips toward glass.
  2. 240mm AIO liquid cooler (`cooler_aio_240`) hung too low inside Desktop PC, clipping into the top of the GPU backplate.
  3. Isolated GPU in Component Library (`ISOLATED_MESH_MAP.gpu`) pitched its flat backplate toward the camera instead of showcasing its 3 curved axial fans.
  4. Default Desktop `iso` camera sat slightly tight against the top toolbar and bottom dock.
  5. Exploded view state persisted when navigating from Desktop Explorer into Laptop Explorer.
- **Round 2 Verification**:
  - Confirmed all 5 visual defects fixed cleanly (`after-r2-desktop.png`, `after-r2-desktop-aio.png`, `after-r2-laptop-reset.png`, `after-r2-gpu.png`), `0` console errors, `0` console warnings, HTTP `200` on all GLBs & HDRI, and AR/EN reload persistence (`dir="ltr"` persisted after reload).

---

## 6. Honest Remaining Limitations & Optional Manual Upgrades

- **External Laptop Clamshells vs. Internal Service Bay**: The externally authored `vinish.dev` laptops (`laptop_business`, `laptop_gaming`, `laptop_ultrabook`) are realistic exterior clamshells without modeled internal motherboards. HardwareLab 3D pairs them with a calibrated internal CAD service bay (`laptop_internal_bay.glb` + internal SO-DIMM, battery, cooling, Wi-Fi, and external NVMe) that reveals cleanly when the bottom cover is removed or exploded.
- **External ATX Motherboard Single Mesh**: `motherboard_atx.glb` merges its PCB, VRM heatsinks, slots, and two demo DIMMs into one multi-material mesh; Motherboard Explorer overlays 10 calibrated clickable/label zones (`hw_mb_*`) so every subsystem remains fully inspectable.
- **External GPU/CPU Sealed Meshes**: `gpu_triple_fan.glb` exposes 3 separable axial fans (`Fan_1..3`) for teardown rather than a delidded GPU die, and `cpu_desktop.glb` is a sealed LGA package (switch to the `PGA` / `BGA` or `Bare PCB` RAM variants in Component Library for internal die/DRAM IC layer teardowns).
- **Optional Manual-Download Upgrade Path**: If you later choose to download a licensed multi-part laptop teardown GLB manually from Sketchfab (e.g., an authenticated CC BY laptop internals assembly optimized under ~150K triangles), drop it into `/public/models/chassis/` and register its mesh map in `public/models/manifest.json` — no app architecture changes are needed.
