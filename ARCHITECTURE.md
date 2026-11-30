# Architecture — HardwareLab 3D

`HardwareLab 3D` is a local-first, bilingual (Arabic RTL / English LTR) interactive 3D hardware academy and virtual IT lab built with React, TypeScript, Vite, Tailwind CSS, Zustand, and Three.js.

---

## 1. High-Level System Architecture

```
scripts/
├── convertFrameworkCad.ts         # Cloud-only STEP -> GLB (occt-import-js + MeshoptSimplifier) & 3 OEM-reference laptop boards
├── integrateExternalGlbs.ts       # External PBR GLB normalization pipeline (@gltf-transform/core)
├── generateGlbAssets.ts           # Project-authored CAD GLB generator for specialized educational variants
├── updateManifestV4.ts            # Manifest v4.0.0 builder with live Khronos gltf-validator metrics
├── validateGlbAssets.ts           # Official Khronos gltf-validator gate across all 33 bundled GLBs
└── browserSmokeCheck.mjs          # Headless Playwright Chromium regression smoke script for CI

src/
├── App.tsx                        # 12-module shell, RTL/LTR direction, theme, responsive drawer
├── types/hardware.ts              # Strict domain types (5-tier AssetQualityClassification, workbenchMode, relevantTools)
├── store/useLabStore.ts           # Persisted LocalStorage Zustand store + module scene reset + JSON import/export
├── i18n/translations.ts           # Bilingual Arabic / English UI & engineering strings
├── data/
│   ├── components.ts              # 22 hardware components (3 depth tiers) + 12 IT glossary entries
│   ├── referenceGallery.ts        # 12 verified Wikimedia Commons photos, annotated hotspots & mm dimension/safety specs
│   ├── simulations.ts             # PC Assembly & Laptop Disassembly step definitions
│   ├── compatibility.ts           # Desktop & Laptop hardware compatibility catalog (AM5, AM4, LGA1700, laptops)
│   ├── troubleshooting.ts         # Structured IT help-desk tickets with relevant + distractor diagnostic tools
│   ├── maintenance.ts             # Thermal, ESD & preventive maintenance curriculum
│   └── quizzes.ts                 # CompTIA A+ aligned question bank
├── engine/
│   ├── assemblyEngine.ts          # Prerequisite, physical target-slot & keying validators + iGPU/SATA/UEFI POST simulator
│   ├── compatibilityEngine.ts     # Deterministic compatibility rule engine (socket, CPU gen, shared PCIe ceiling, clearance, PSU)
│   ├── troubleshootingEngine.ts   # Relevant vs. irrelevant diagnostic precision scoring & brute-force retry penalty logic
│   ├── quizEngine.ts              # Quiz grading, spaced repetition & strict schema/prototype-safe progress import validator
│   ├── labEngines.test.ts         # Core educational logic & troubleshooting precision regression tests (node:test)
│   └── assetPipeline.test.ts      # Manifest v4.0.0, Khronos gltf-validator, Poly Haven workbench & reference photo tests
├── three/
│   ├── HardwareViewport3D.tsx     # Single-context Three.js stage (HDRLoader IBL, Virtual Walnut Workbench + ESD mat, Persp/Ortho)
│   ├── textures.ts                # 4-tier procedural 5-channel PBR texture generator for educational CAD variants
│   ├── materials.ts               # PBR material library + hydrateGltfMaterials() (preserves embedded external/OEM PBR)
│   ├── assets/glbAssetLoader.ts   # Cached GLTFLoader + MeshoptDecoder, Manifest v4.0.0 & 5-tier provenance telemetry
│   └── builders/
│       ├── cadPrimitives.ts       # Chamfered extrusions, curved fan blades, braided cable bundles
│       ├── cadHardwareModels.ts   # Multi-part CAD builders (bottom service cover, PGA/BGA CPU, DDR4/Bare/SO-DIMM, mATX/ITX)
│       └── hardwareScenes.ts      # Async GLB scene assemblers (Desktop, 3-Profile OEM-Ref Laptops + Framework CAD, Boards, Isolated)
└── components/
    ├── ExplorerView.tsx           # 3D explorer with Virtual Workbench toggle, OEM CAD badge, 5 Viewing Modes & Gallery
    ├── ReferenceGalleryModal.tsx  # Verified Wikimedia Commons Real Photo / Annotated Hotspots + CC BY 4.0 / CC0 Attribution
    ├── LibraryView.tsx            # Searchable encyclopedia with 3D Layer Teardown, Framework 13 Battery macro & Real Photo toggle
    ├── PcBuilderView.tsx          # Guided & Independent PC builder (enforced slot + keying angle, bench motherboard, iGPU POST)
    ├── LaptopRepairView.tsx       # Interactive 3D-clickable laptop teardown mapped to LAPTOP_REPAIR_STEPS with battery-first lock
    ├── CompatibilityLabView.tsx   # Desktop & Laptop upgrade compatibility analyzer
    ├── TroubleshootingLabView.tsx # Interactive IT ticket lab with methodology precision score & relevant/distractor breakdown
    ├── MaintenanceView.tsx        # Thermal airflow simulator & preventive maintenance academy
    ├── ComparisonView.tsx         # Side-by-side hardware architecture comparison
    ├── QuizView.tsx               # Graded exams & spaced-repetition review
    └── DashboardView.tsx          # Local-first progress analytics, 4-tier quality & strict JSON backup
```

---

## 2. Multi-Provider 3D Asset & Rendering Pipeline (Manifest `v4.0.0`)

1. **Verified Official Manufacturer CAD (`verified-manufacturer-reference`, 2 assets)**:
   - Official **Framework Computer Inc.** STEP CAD files (`FWKNAQ9_G01_20210911.stp` and `FW_SSD_PCB_REF_DESIGN_0.stp`, CC BY 4.0) converted directly to glTF 2.0 `.glb` in Node/WASM via `occt-import-js` + `@gltf-transform` + `MeshoptSimplifier`, with linear PBR material calibration and merged per-material primitives (`9` and `7` draw calls respectively).
2. **Externally Authored PBR GLBs (`high-quality-external`, 16 assets)**:
   - Prepared from `vinish.dev` (CC BY 4.0) via `@gltf-transform/core`/`functions` (zero Blender). `hydrateGltfMaterials()` preserves embedded base-color, normal, metallic-roughness, emissive, and clearcoat textures.
3. **OEM-Reference Laptop Mainboards (`high-fidelity-reference-based`, 3 assets)**:
   - Distinct `ExtrudeGeometry` irregular-contour mainboards for `gaming` (twin blower cutouts + dGPU/GDDR6 + Expansion Bay header), `business` (Framework 13-class asymmetric cutout + 4 USB-C ports), and `ultrabook` (compact L-shaped HDI board + soldered LPDDR5X).
4. **Educational Variant GLBs (`educational-approximation`, 12 assets)**:
   - Specialized variants (`cpu_desktop_pga`, `cpu_mobile_bga`, `ram_ddr5_bare`, `ram_ddr4`, `ram_sodimm`, `wifi_m2_2230`, `motherboard_matx`, `motherboard_itx`, `laptop_internal_bay`, `laptop_cooling_dual`, `laptop_cooling_single`, `laptop_battery`).
5. **Studio HDRI + Optional Virtual Workbench**:
   - Instant procedural softbox studio PMREM upgrading asynchronously via `HDRLoader` using `/public/env/studio_small_09_1k.hdr` (Poly Haven, CC0 1.0).
   - Lazy-loaded Virtual Workbench (`workbenchMode`) combining Poly Haven CC0 American Walnut PBR maps (`/public/textures/workbench/walnut_*_1k.jpg`) with a procedural anti-static ESD mat; auto-hides whenever camera `y < -0.12` so underside laptop inspection stays unobstructed.
6. **Software-WebGL Safeguards & Telemetry**:
   - Detects software WebGL (`SwiftShader`, `llvmpipe`, `WARP`) to pace coalesced `requestRender()` calls with WebGL2 `fenceSync` `afterDraw` and zero `backdrop-blur` overlays over WebGL canvases.
   - Exposes `window.__HARDWARELAB_METRICS__` (`manifestVersion`, `verifiedOemGlbCount`, `externalGlbCount`, `internalGlbCount`, `qualityClassification`, `fallbackAssetIds`, `hdriActive`, `triangles`, `drawCalls`, `renderMs`, `sceneLoadMs`).
