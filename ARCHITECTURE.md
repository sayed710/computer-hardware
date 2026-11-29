# Architecture — HardwareLab 3D

`HardwareLab 3D` is a local-first, bilingual (Arabic RTL / English LTR) interactive 3D hardware academy and virtual IT lab built with React, TypeScript, Vite, Tailwind CSS, Zustand, and Three.js.

---

## 1. High-Level System Architecture

```
src/
├── App.tsx                        # 12-module shell, RTL/LTR direction, theme, responsive drawer
├── types/hardware.ts              # Strict domain types (4-tier GraphicsQuality, ViewingMode, CameraProjection, ComponentSafetyClass)
├── store/useLabStore.ts           # Persisted LocalStorage Zustand store + legacy quality migration + JSON import/export
├── i18n/translations.ts           # Bilingual Arabic / English UI & engineering strings
├── data/
│   ├── components.ts              # 22 hardware components (3 depth tiers) + 12 IT glossary entries
│   ├── referenceGallery.ts        # 12 verified Wikimedia Commons photos, annotated hotspots & mm dimension/safety specs
│   ├── simulations.ts             # PC Assembly & Laptop Disassembly step definitions
│   ├── compatibilityData.ts       # Desktop & Laptop hardware compatibility catalog
│   ├── troubleshooting.ts         # Structured IT help-desk diagnostic tickets
│   ├── maintenance.ts             # Thermal, ESD & preventive maintenance curriculum
│   └── quizzes.ts                 # CompTIA A+ aligned question bank
├── engine/
│   ├── assemblyEngine.ts          # Prerequisite, physical target-slot & orientation keying validators + POST simulator
│   ├── compatibilityEngine.ts     # Deterministic desktop & laptop compatibility rule engine
│   ├── troubleshootingEngine.ts   # Diagnostic scoring & unsafe-action penalty logic
│   ├── quizEngine.ts              # Quiz grading & spaced-repetition queue engine
│   ├── thermalEngine.ts           # Conceptual airflow & thermal throttling simulation
│   ├── labEngines.test.ts         # Core educational logic unit tests (node:test)
│   └── assetPipeline.test.ts      # Binary glTF 2.0 header, Manifest v2.0.0, HDRI & photo integrity tests
├── three/
│   ├── HardwareViewport3D.tsx     # Single-context Three.js stage (HDRLoader IBL, Persp/Ortho, macro near=0.02, teardown animation)
│   ├── textures.ts                # 4-tier procedural 5-channel PBR texture generator (512px–2048px)
│   ├── materials.ts               # PBR material library + GLTF material hydrator
│   ├── assets/glbAssetLoader.ts   # Cached GLTFLoader, Manifest v2.0.0 mapping & fallback telemetry tracker
│   └── builders/
│       ├── cadPrimitives.ts       # Chamfered extrusions, curved fan blades, braided cable bundles
│       ├── cadHardwareModels.ts   # Multi-part parametric CAD builders + named teardown sub-layers (td_*)
│       └── hardwareScenes.ts      # Async GLB scene assemblers (Desktop, Laptop, Motherboard, Isolated Teardown)
└── components/
    ├── ExplorerView.tsx           # 3D explorer with 5 Viewing Modes, Ortho/Persp, Exposure, Dimensions & Side-by-Side Gallery
    ├── ReferenceGalleryModal.tsx  # Verified Wikimedia Commons Real Photo / Annotated Hotspots / Side-by-Side Comparison
    ├── LibraryView.tsx            # Searchable encyclopedia with 3D Layer Teardown, CPU/RAM variants & Real Photo toggle
    ├── PcBuilderView.tsx          # Interactive PC assembly with physical slot targeting & 0°/90°/180°/270° keying validation
    ├── LaptopRepairView.tsx       # Interactive 3D-clickable laptop teardown enforcing battery-first ESD safety
    ├── CompatibilityLabView.tsx   # Desktop & Laptop upgrade compatibility analyzer
    ├── TroubleshootingView.tsx    # Interactive IT ticket diagnostic lab
    ├── MaintenanceView.tsx        # Thermal airflow simulator & preventive maintenance academy
    ├── ComparisonView.tsx         # Side-by-side hardware architecture comparison
    ├── QuizView.tsx               # Graded exams & spaced-repetition review
    └── DashboardView.tsx          # Local-first progress analytics, 4-tier quality & JSON backup
```

---

## 2. 3D Rendering & Asset Pipeline

1. **Pre-Baked Binary glTF 2.0 Assets (`/public/models/`)**:
   - Generated deterministically by `scripts/generateGlbAssets.ts` into 26 `.glb` files plus `/public/models/manifest.json` (`schemaVersion: "2.0.0"`).
   - Every asset embeds stable `hw_*` mesh IDs (mapped to educational `componentId`s) and optional `td_*` teardown sub-layers.
   - Runtime loading (`glbAssetLoader.ts`) caches parsed scenes in memory, clones geometry without duplicating GPU buffers (`sharedGlbGeometry: true`), hydrates 5-channel PBR maps, and records any failed loads in `getAssetLoadTelemetry()` so the UI truthfully surfaces fallback status.
2. **Real Studio HDRI + Hybrid Fallback Lighting**:
   - Immediate first-frame procedural softbox studio PMREM guarantees zero dark frames and offline capability.
   - Asynchronously upgrades `scene.environment` via Three.js `HDRLoader` + `PMREMGenerator` using the local CC0 Poly Haven HDRI (`/public/env/studio_small_09_1k.hdr`).
3. **Professional Inspection Camera Rig**:
   - Dual-camera setup switching seamlessly between `PerspectiveCamera` (`near = 0.02` for macro anti-clipping) and frustum-synchronized `OrthographicCamera` (`O` shortcut or dock toggle).
   - 5 Viewing Modes (`Realistic`, `Study`, `Exploded`, `X-Ray`, `Macro`), 11 Camera Presets (`iso`, `macro`, `internal`, `connectors`, `pcb`, `front`, `back`, `top`, `bottom`, `left`, `right`), and real-time tone-mapping `Exposure` slider.
4. **4-Tier Graphics Quality & Software-WebGL Safeguards**:
   - `ultra` (2048px PCB / 16× aniso / 2048px shadows / `MeshPhysicalMaterial`), `high` (1024px / 8× / 2048px shadows), `medium` (1024px / 4× / 1024px shadows), `low` (512px / 1× / shadows off / `MeshStandardMaterial`).
   - Software WebGL (`SwiftShader`, `llvmpipe`, `WARP`) is detected via GPU renderer string to pace on-demand rendering (`requestRender()` + WebGL2 `fenceSync` `afterDraw`) without altering scene content, geometry, or UI layout.
   - Zero `backdrop-filter` / `backdrop-blur` overlays above WebGL canvases.
5. **Read-Only Performance Telemetry**:
   - Exposes `window.__HARDWARELAB_METRICS__` (triangles, draw calls, geometries, textures, HDRI active flag, loaded GLB count, fallback IDs, render ms, scene load ms) for automated Playwright benchmarking without cluttering the user interface.
