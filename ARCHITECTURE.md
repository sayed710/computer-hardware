# Architecture — HardwareLab 3D

`HardwareLab 3D` is a local-first, bilingual (Arabic RTL / English LTR) interactive 3D hardware academy and virtual IT lab built with React, TypeScript, Vite, Tailwind CSS, Zustand, and Three.js.

---

## 1. High-Level System Architecture

```
scripts/
├── convertFrameworkCad.ts         # Reproducible CLI (--cache-dir, --download, --cleanup, --only) for 5 official Framework STEP -> GLB + 3 ref laptop boards
├── reconstructFramework13Pilot.ts # Focused Framework 13 DXF mainboard (129 verts), 64.8mm blower cooling, triplanar UVs, ports, D-cover & battery label pipeline
├── integrateExternalGlbs.ts       # External PBR GLB normalization pipeline (@gltf-transform/core)
├── generateGlbAssets.ts           # Project-authored CAD GLB generator for specialized educational variants
├── updateManifestV4.ts            # Manifest v4.1.0 builder with SHA-256 checksums & live Khronos gltf-validator metrics
├── validateGlbAssets.ts           # Official Khronos gltf-validator gate across all 36 bundled GLBs
└── browserSmokeCheck.mjs          # Full headless Playwright Chromium WebGL & functional regression suite for CI

src/
├── App.tsx                        # 12-module shell, RTL/LTR direction, theme, responsive drawer
├── types/hardware.ts              # Strict domain types (AssetQualityClassification, DeviceAssemblyClassification, TroubleshootingVerificationOption)
├── store/useLabStore.ts           # Persisted LocalStorage Zustand store + module scene reset + JSON import/export
├── i18n/translations.ts           # Bilingual Arabic / English UI & engineering strings
├── data/
│   ├── components.ts              # 22 hardware components (3 depth tiers) + 12 IT glossary entries
│   ├── referenceGallery.ts        # 12 verified Wikimedia Commons photos, annotated hotspots & mm dimension/safety specs
│   ├── simulations.ts             # PC Assembly & Laptop Disassembly step definitions
│   ├── compatibility.ts           # Desktop & Laptop hardware compatibility catalog (AM5, AM4, LGA1700, laptops)
│   ├── troubleshooting.ts         # 9 help-desk tickets with relevant + distractor tools & Step 3 post-repair verification options
│   ├── maintenance.ts             # Thermal, ESD & preventive maintenance curriculum
│   └── quizzes.ts                 # CompTIA A+ aligned question bank
├── engine/
│   ├── assemblyEngine.ts          # Prerequisite, physical target-slot & keying validators + iGPU/SATA/UEFI POST simulator
│   ├── compatibilityEngine.ts     # Deterministic compatibility rule engine (socket, CPU gen, shared PCIe ceiling, clearance, PSU)
│   ├── troubleshootingEngine.ts   # Diagnostic precision scoring, brute-force penalty & mandatory Step 3 verification grading
│   ├── quizEngine.ts              # Quiz grading, spaced repetition & strict schema/prototype-safe progress import validator
│   ├── labEngines.test.ts         # Core educational logic & Troubleshooting Step 3 unit tests (node:test)
│   └── assetPipeline.test.ts      # Manifest v4.1.0 (36 GLBs), SHA-256, Khronos validation & classifySceneAssembly tests
├── three/
│   ├── HardwareViewport3D.tsx     # Single-context Three.js stage (HDRLoader IBL, calibrated 0.96 exposure, Virtual Walnut Workbench + ESD mat, Persp/Ortho)
│   ├── data/framework13GeometryData.ts # Extracted official 129-vertex DXF mainboard contour, 5 tray.scad bosses & exact 78 ANSI CAD keycap bounds
│   ├── textures.ts                # 4-tier PBR texture generator + 2048px Framework 13 keyboard legends, 55Wh battery spec label & DXF mainboard silkscreen
│   ├── materials.ts               # PBR material library + hydrateGltfMaterials() (bead-blasted CNC aluminum, matte anti-glare LCD, DXF PCB & battery decal)
│   ├── assets/glbAssetLoader.ts   # Cached GLTFLoader + MeshoptDecoder, Manifest v4.1.0 & per-scene classifySceneAssembly()
│   └── builders/
│       ├── cadPrimitives.ts       # Chamfered extrusions, curved fan blades, braided cables with molded connector housings
│       ├── cadHardwareModels.ts   # Multi-part CAD builders (bottom cover, PGA/BGA CPU, DDR4/Bare/SO-DIMM, mATX/ITX)
│       └── hardwareScenes.ts      # Async GLB scene assemblers (Desktop, Coherent Framework 13 + Gaming/Ultrabook, Boards, Isolated)
└── components/
    ├── ExplorerView.tsx           # 3D explorer with honest device-level provenance badge, Virtual Workbench, 5 Viewing Modes & Gallery
    ├── ReferenceGalleryModal.tsx  # Verified Wikimedia Commons Real Photo / Annotated Hotspots + Attribution
    ├── LibraryView.tsx            # Encyclopedia with 3D Layer Teardown & 360° macro variants for all 5 official Framework CAD assets
    ├── PcBuilderView.tsx          # Guided & Independent PC builder (enforced slot + keying angle, bench motherboard, iGPU POST)
    ├── LaptopRepairView.tsx       # Interactive 3D-clickable laptop teardown mapped to LAPTOP_REPAIR_STEPS with battery-first lock
    ├── CompatibilityLabView.tsx   # Desktop & Laptop upgrade compatibility analyzer
    ├── TroubleshootingLabView.tsx # 3-step IT ticket lab (Inspect -> Repair -> Post-Repair Verification)
    ├── MaintenanceView.tsx        # Thermal airflow simulator & preventive maintenance academy
    ├── ComparisonView.tsx         # Side-by-side hardware architecture comparison
    ├── QuizzesView.tsx            # Graded exams & spaced-repetition review
    └── DashboardView.tsx          # Local-first progress analytics, 4-tier quality & strict JSON backup
```

---

## 2. Multi-Provider 3D Asset & Rendering Pipeline (Manifest `v4.1.0`)

1. **Verified Official Manufacturer CAD (`verified-manufacturer-reference`, 5 assets)**:
   - Official **Framework Computer Inc.** STEP CAD files (`framework13_laptop.glb`, `framework13_battery.glb`, `framework13_webcam.glb`, `framework13_expansion_card.glb`, `framework16_expansion_bay.glb`, CC BY 4.0) converted directly to glTF 2.0 `.glb` in Node/WASM via `scripts/convertFrameworkCad.ts` (`occt-import-js` + `@gltf-transform` + `MeshoptSimplifier`), validated atomically with Khronos `gltf-validator`.
2. **Externally Authored PBR GLBs (`high-quality-external`, 16 assets)**:
   - Prepared from `vinish.dev` (CC BY 4.0) via `@gltf-transform/core`/`functions` (zero Blender). `hydrateGltfMaterials()` preserves embedded base-color, normal, metallic-roughness, emissive, and clearcoat textures.
3. **DXF-Derived & Reference-Based Reconstructions (`high-fidelity-reference-based`, 4 assets)**:
   - Official DXF-derived Framework 13 mainboard (`laptop_board_business.glb`, 129-vertex perimeter from `fw_main_pcb_generic_2_w_fan_2.dxf` + 5 `tray.scad` bosses + 2048×1024 silkscreen/copper-trace PBR maps), DXF-dimensioned 64.8mm blower cooling assembly (`laptop_cooling_single.glb`), plus `gaming` (twin blower cutouts + dGPU/GDDR6 + dual M.2) and `ultrabook` (compact L-shaped HDI board + soldered LPDDR5X) boards.
4. **Educational Variant GLBs (`educational-approximation`, 11 assets)**:
   - Specialized variants (`cpu_desktop_pga`, `cpu_mobile_bga`, `ram_ddr5_bare`, `ram_ddr4`, `ram_sodimm`, `wifi_m2_2230`, `motherboard_matx`, `motherboard_itx`, `laptop_internal_bay`, `laptop_cooling_dual`, `laptop_battery`).
5. **Per-Scene Honest Provenance Classification (`classifySceneAssembly`)**:
   - Computes exact per-scene `assemblyClassification` (`verified-manufacturer-device`, `mixed-oem-reference-assembly`, `external-pbr-assembly`, `mixed-educational-assembly`, `educational-approximation`, `temporary-fallback`) strictly from the active scene's `loadedAssetIds`, preventing provenance bleed across profiles.
6. **Studio HDRI, Virtual Workbench & Software-WebGL Safeguards**:
   - Instant procedural softbox PMREM upgrading asynchronously via `HDRLoader` using `/public/env/studio_small_09_1k.hdr` (Poly Haven, CC0 1.0).
   - Lazy-loaded Virtual Workbench combining Poly Haven CC0 American Walnut PBR maps with an anti-static ESD mat; auto-hides whenever camera `y < -0.12`.
   - Software WebGL detection (`SwiftShader`, `llvmpipe`, `WARP`) paces coalesced `requestRender()` with WebGL2 `fenceSync` `afterDraw`, zero `backdrop-blur` over WebGL, and publishes live metrics to `window.__HARDWARELAB_METRICS__`.
