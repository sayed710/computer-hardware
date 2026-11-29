# Architecture — HardwareLab 3D

`HardwareLab 3D` is a local-first, bilingual (Arabic RTL / English LTR) interactive 3D hardware academy and virtual IT lab built with React, TypeScript, Vite, Tailwind CSS, Zustand, and Three.js.

---

## 1. High-Level System Architecture

```
scripts/
├── integrateExternalGlbs.ts       # Browser-only Node/TS external GLB pipeline (@gltf-transform/core) -> Manifest v3.0.0
└── generateGlbAssets.ts           # Internal CAD GLB generator for specialized variants & laptop service bay

src/
├── App.tsx                        # 12-module shell, RTL/LTR direction, theme, responsive drawer
├── types/hardware.ts              # Strict domain types (GraphicsQuality, ViewingMode, CameraProjection, ComponentSafetyClass)
├── store/useLabStore.ts           # Persisted LocalStorage Zustand store + module scene reset + JSON import/export
├── i18n/translations.ts           # Bilingual Arabic / English UI & engineering strings
├── data/
│   ├── components.ts              # 22 hardware components (3 depth tiers) + 12 IT glossary entries
│   ├── referenceGallery.ts        # 12 verified Wikimedia Commons photos, annotated hotspots & mm dimension/safety specs
│   ├── simulations.ts             # PC Assembly & Laptop Disassembly step definitions
│   ├── compatibility.ts           # Desktop & Laptop hardware compatibility catalog (AM5, AM4, LGA1700, laptops)
│   ├── troubleshooting.ts         # Structured IT help-desk diagnostic tickets
│   ├── maintenance.ts             # Thermal, ESD & preventive maintenance curriculum
│   └── quizzes.ts                 # CompTIA A+ aligned question bank
├── engine/
│   ├── assemblyEngine.ts          # Prerequisite, physical target-slot & keying validators + iGPU/SATA/UEFI POST simulator
│   ├── compatibilityEngine.ts     # Deterministic compatibility rule engine (socket, CPU gen, shared PCIe ceiling, clearance, PSU)
│   ├── troubleshootingEngine.ts   # Deduplicated diagnostic scoring & brute-force retry penalty logic
│   ├── quizEngine.ts              # Quiz grading, spaced repetition & strict schema/prototype-safe progress import validator
│   ├── labEngines.test.ts         # Core educational logic & remediation regression tests (node:test)
│   └── assetPipeline.test.ts      # Dynamic Manifest v3.0.0, binary glTF 2.0, HDRI & reference photo integrity tests
├── three/
│   ├── HardwareViewport3D.tsx     # Single-context Three.js stage (HDRLoader IBL, Persp/Ortho, lid hinge offset, telemetry)
│   ├── textures.ts                # 4-tier procedural 5-channel PBR texture generator for internal CAD variants
│   ├── materials.ts               # PBR material library + hydrateGltfMaterials() (preserves embedded external PBR textures)
│   ├── assets/glbAssetLoader.ts   # Cached GLTFLoader, Manifest v3.0.0 provenance & external/internal telemetry tracker
│   └── builders/
│       ├── cadPrimitives.ts       # Chamfered extrusions, curved fan blades, braided cable bundles
│       ├── cadHardwareModels.ts   # Multi-part CAD builders (laptop_internal_bay, PGA/BGA CPU, DDR4/Bare/SO-DIMM, mATX/ITX)
│       └── hardwareScenes.ts      # Async GLB scene assemblers (Desktop, Laptop + Internal Bay, Motherboard + ATX Zones, Isolated)
└── components/
    ├── ExplorerView.tsx           # 3D explorer with 5 Viewing Modes, Ortho/Persp, Exposure, Dimensions & Side-by-Side Gallery
    ├── ReferenceGalleryModal.tsx  # Verified Wikimedia Commons Real Photo / Annotated Hotspots + CC BY 4.0 / CC0 Attribution
    ├── LibraryView.tsx            # Searchable encyclopedia with 3D Layer Teardown, CPU/RAM/Wi-Fi variants & Real Photo toggle
    ├── PcBuilderView.tsx          # Guided & Independent PC builder (enforced slot + keying angle, bench motherboard, iGPU POST)
    ├── LaptopRepairView.tsx       # Interactive 3D-clickable laptop teardown mapped to LAPTOP_REPAIR_STEPS with battery-first lock
    ├── CompatibilityLabView.tsx   # Desktop & Laptop upgrade compatibility analyzer
    ├── TroubleshootingLabView.tsx # Interactive IT ticket diagnostic lab with per-scenario retry tracking
    ├── MaintenanceView.tsx        # Thermal airflow simulator & preventive maintenance academy
    ├── ComparisonView.tsx         # Side-by-side hardware architecture comparison
    ├── QuizView.tsx               # Graded exams & spaced-repetition review
    └── DashboardView.tsx          # Local-first progress analytics, 4-tier quality & strict JSON backup
```

---

## 2. Hybrid 3D Asset & Rendering Pipeline (Manifest `v3.0.0`)

1. **Externally Authored PBR GLBs (`high-fidelity-external`, 16 assets)**:
   - Prepared via `scripts/integrateExternalGlbs.ts` using `@gltf-transform/core` and `@gltf-transform/extensions` (zero Blender required).
   - `hydrateGltfMaterials()` detects `preserveEmbeddedMaterials: true`, keeps embedded base-color/normal/metallic-roughness/emissive/clearcoat maps intact, configures GPU anisotropy and `envMapIntensity`, tunes tempered-glass translucency (`Glass`) and backlit laptop screens (`Screen_Sheet`), and hides any leftover display stands.
2. **Project-Authored Internal CAD GLBs (`high-fidelity-internal`, 12 assets)**:
   - Provide specialized educational variants (`cpu_desktop_pga`, `cpu_mobile_bga`, `ram_ddr5_bare`, `ram_ddr4`, `ram_sodimm`, `wifi_m2_2230`, `motherboard_matx`, `motherboard_itx`, `laptop_battery`, `laptop_cooling_dual`, `laptop_cooling_single`) plus `laptop_internal_bay.glb`, which dynamically reveals under the external laptop clamshells when the bottom service cover is opened or exploded.
3. **Real Studio HDRI + Hybrid Fallback Lighting**:
   - Instant procedural softbox studio PMREM guarantees zero dark first frames, upgrading asynchronously via Three.js `HDRLoader` + `PMREMGenerator` using `/public/env/studio_small_09_1k.hdr` (Poly Haven, CC0 1.0).
4. **Software-WebGL Safeguards & Telemetry**:
   - Detects software WebGL (`SwiftShader`, `llvmpipe`, `WARP`) to pace coalesced `requestRender()` calls with WebGL2 `fenceSync` `afterDraw`, with zero `backdrop-blur` overlays over WebGL canvases.
   - Exposes `window.__HARDWARELAB_METRICS__` (`manifestVersion`, `externalGlbCount`, `internalGlbCount`, `qualityClassification`, `fallbackAssetIds`, `hdriActive`, `triangles`, `drawCalls`, `renderMs`, `sceneLoadMs`).
