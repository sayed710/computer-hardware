# Technical Audit, Verification Report & Owner-Intervention Guide (v4.0.0)

This audit records the **verified results** of the **Advanced Cloud Toolchain, Photorealism & Hardware Accuracy** upgrade (`Manifest v4.0.0`), including cloud-only STEP-to-GLB CAD integration, Khronos `gltf-validator` compliance across all 33 GLBs, laptop internals reconstruction, virtual workbench PBR integration, troubleshooting methodology precision scoring, live headless Chromium visual verification, and a consolidated Owner-Intervention Report for optional external platforms.

---

## 1. Cloud-Only 3D Asset & Validation Toolchain (Zero Blender Required)

Installed as `devDependencies` (synced in `package-lock.json` for `npm ci`) and executed 100% inside Node.js / WASM:

- **`occt-import-js`** (OpenCASCADE WASM): Direct STEP AP214 (`.stp`) B-Rep CAD tessellation to indexed triangle meshes without Blender or FreeCAD.
- **`@gltf-transform/core`**, **`@gltf-transform/extensions`**, **`@gltf-transform/functions`**, **`@gltf-transform/cli`**, **`meshoptimizer`** (`MeshoptSimplifier`): Vertex welding, clean topology simplification, deduplication, pruning, and linear PBR material calibration.
- **`gltf-validator`** (Official Khronos glTF 2.0 Validator): Automated zero-error schema/binary compliance verification (`scripts/validateGlbAssets.ts`), wired into both `src/engine/assetPipeline.test.ts` and `.github/workflows/ci.yml`.
- **`sharp`**: High-efficiency JPEG optimization for Poly Haven CC0 American Walnut workbench PBR maps (`walnut_diff_1k.jpg` 79 KB, `walnut_nor_1k.jpg` 20 KB, `walnut_rough_1k.jpg` 140 KB).
- **`three/addons/libs/meshopt_decoder.module.js`**: Registered on `GLTFLoader` in `src/three/assets/glbAssetLoader.ts` for future `EXT_meshopt_compression` assets.

---

## 2. Multi-Provider Expansion & Laptop Internals Reconstruction

1. **Official Framework Computer Inc. CAD Integration (`verified-manufacturer-reference`, CC BY 4.0)**:
   - `framework13_battery.glb` (`FWKNAQ9_G01_20210911.stp`, `27,854` tris, `1,137 KB`, `240 × 8 × 101 mm`, `9` draw calls) — Exposes all 4 contoured Li-Po pouch cells, green BMS PCB, molded frame, captive M2 stainless screws, NTC thermistor, Kapton strip, and 10-pin harness. Mounted inside all 3 Laptop Explorer profiles AND showcased in Component Library 360° macro inspection.
   - `framework16_expansion_bay.glb` (`FW_SSD_PCB_REF_DESIGN_0.stp`, `22,666` tris, `910 KB`, `119 × 6 × 73 mm`, `7` draw calls) — Official notched Dual M.2 2280 NVMe Expansion Bay PCB with dual mounted SSDs, precision M-Key sockets, brass standoffs, inductors, and gold interposer blocks. Mounted in the Gaming Laptop rear Expansion Bay.
   - *Honest WASM Boundary*: `Framework_Laptop_16_Mainboard_3D.stp` (94 MB, 203 open ECAD sub-assemblies) exceeds the 2 GB OpenCASCADE WASM tessellation heap (`tris = 0`) and was honestly excluded rather than faked.
2. **Three Distinct Irregular-Contour OEM-Reference Laptop Mainboards (`high-fidelity-reference-based`)**:
   - Replaced the single uniform rectangular laptop internal board with 3 architecturally distinct `ExtrudeGeometry` PCB layouts (`laptop_board_gaming.glb`, `laptop_board_business.glb`, `laptop_board_ultrabook.glb`) featuring twin/single centrifugal blower cutouts, discrete mobile GPU + 6× GDDR6 VRAM (gaming), 4 modular USB-C ports (business), L-shaped HDI board + soldered LPDDR5X (ultrabook), VRM phases, gold standoff bosses, FFC ZIF ribbons, coax Wi-Fi leads, and stereo acoustic speakers.
3. **Optional Virtual Workbench Mode**:
   - Toggleable oiled American Walnut PBR tabletop (Poly Haven CC0) + 1024×768 procedural anti-static ESD repair mat with screw-organizer cells and brass grounding snap (`toggle-workbench-btn`). Automatically hides whenever the camera orbits below `y < -0.12` so underside laptop teardown views remain 100% unobstructed.

---

## 3. Khronos `gltf-validator` Audit & Automated Regression Checks

- **Caught & Fixed Real glTF 2.0 Errors**: Running `scripts/validateGlbAssets.ts` caught 3 `EMPTY_ENTITY` errors left behind in `cpu_desktop.glb` (2) and `ram_ddr5.glb` (1) after v3.0.0 display-stand stripping; remediated cleanly with `@gltf-transform/functions` `prune()` + `dedup()`.
- **Current Validation Score (`Manifest v4.0.0`)**: **33 / 33 GLBs PASS — `370,411` triangles, `17.49 MB`, `0` errors, `0` warnings**.
- **Troubleshooting Methodology Upgrade (Section 24)**: All 9 help-desk scenarios in `src/data/troubleshooting.ts` now pair relevant diagnostic tools with realistic irrelevant/distractor tools. `evaluateTroubleshootingAttempt()` applies a precision penalty (`-10` per irrelevant tool, up to `-25`) and downgrades tool-spamming attempts to `'needs-review'`, displaying a transparent post-submission precision breakdown.
- **Unit & Asset Pipeline Tests**: `npx --yes tsx --test src/engine/labEngines.test.ts src/engine/assetPipeline.test.ts` → **19 / 19 passing (`0` failures)** (including live Khronos `gltf-validator` checks on all 33 GLBs).
- **CI Regression Pipeline (`.github/workflows/ci.yml`)**: `verify` job runs `npm ci`, `npm run lint`, `scripts/validateGlbAssets.ts`, all 19 tests, and `npm run build`; dedicated `browser-smoke` job runs `scripts/browserSmokeCheck.mjs` in headless Playwright Chromium.

---

## 4. Visual Verification Rounds (Headless Chromium 1440×900, `playwright-cli`)

- **Round 1 Findings**:
  1. Official `framework13_battery.glb` appeared overly bright flat-grey because its outer `E01`/`E03` shrink-wrap sheets covered the 4 Li-Po cells and used non-linearized bright albedo factors.
  2. Virtual Walnut Workbench tabletop looked washed-out pale beige under bright studio HDRI (`envMapIntensity: 0.85`).
  3. Minor rim overlap on `framework16_expansion_bay` (`z = -0.96`) and `wifi_card` (`x = -1.32`) inside the laptop cavity.
- **Round 2 Verification (`v4_r2_*.png`)**:
  - Confirmed all 3 fixes visually: 4 distinct contoured dark-graphite Li-Po cells + molded retention frame + captive steel screws cleanly visible in both Gaming Laptop interior and isolated 360° macro; warm oiled dark American Walnut tabletop with crisp ESD repair mat; clean millimeter seating of Expansion Bay Dual-SSD and Wi-Fi card; **`0` console errors, `0` console warnings**, HTTP **`200 OK`** on all GLBs, HDRI, and workbench PBR textures.

---

## 5. Consolidated Owner-Intervention Report (Optional Manual Upgrades)

No paid APIs, subscriptions, or authenticated third-party downloads were activated automatically. If you later choose to expand the library with manually downloaded third-party models, here are the verified platform requirements:

### A. Sketchfab Data API v3 (Authenticated Download Requirements)
- **Why not automated**: `GET https://api.sketchfab.com/v3/models/{uid}/download` strictly requires an end-user **OAuth 2.0 Bearer token** (`Authorization: Bearer <token>`). Keyless or server-to-server downloads are blocked by Sketchfab.
- **How to enable if desired**: Register a free Sketchfab account and create an OAuth app at `https://sketchfab.com/developers/oauth`. The download endpoint returns short-lived (300s) signed S3 archive URLs (`.zip` containing glTF + textures).
- **Curated Candidate URLs for Optional Manual Download & Decimation** (always verify CC BY / CC0 license & reduce below ~150K tris with `@gltf-transform/cli simplify` before placing in `/public/models/`):
  - Desktop PC (high-poly showcase, requires decimation): `https://sketchfab.com/3d-models/custom-gaming-pc-1a24273417534f69afa0f7c62b643ffc` (1.04M faces)
  - Desktop PC (ultra-high-poly, requires heavy decimation): `https://sketchfab.com/3d-models/gaming-computer-7cf383ddfe9047f89435b4fc2a6e1053` (3.64M faces)
  - *Not recommended*: `493991ea5fe64a67b084bc0b1710cb08` (single unseparated 731K-face photogrammetry scan; inferior to our current multi-part Framework CAD + OEM-reference laptop internals).

### B. Commercial AI 3D Generation APIs (Evaluated & Not Activated)
- **Meshy AI**: API access requires a paid **Pro / Studio** subscription (free tier is web-UI only and outputs CC BY 4.0). Not suitable for precision hardware PCB/port tolerances.
- **Tripo3D**: Pay-as-you-go credit billing (~$0.01/credit). Not activated per zero-paid-API constraint; organic AI meshes lack accurate mechanical tolerances for pinouts, M.2 keying, and DIMM latches.

### C. Zero-Code Drop-In Workflow for Future Models
To swap in any manually downloaded `.glb`:
1. Optimize and validate locally/in-cloud: `npx gltf-transform optimize input.glb public/models/.../target.glb` and `npx --yes tsx scripts/validateGlbAssets.ts`.
2. Update the asset entry (`path`, `author`, `license`, `sourceUrl`, `qualityClassification`, `meshToComponentMap`) in `public/models/manifest.json`.
3. Re-run `npx --yes tsx --test src/engine/assetPipeline.test.ts` to verify compliance.
