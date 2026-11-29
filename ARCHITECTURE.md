# Architecture — HardwareLab 3D

## Stack & Design Principles

- **Frontend**: React 19, TypeScript, Vite 8, Tailwind CSS v4 (`@custom-variant dark`), Lucide icons.
- **3D Engine**: Native `three` (`THREE.WebGLRenderer`, `OrbitControls`, `RoomEnvironment` PMREM studio lighting) wrapped in a single-mount React component (`src/three/HardwareViewport3D.tsx`) to guarantee deterministic GPU resource lifecycle and smooth rendering on both hardware GPUs and software WebGL (`SwiftShader`/`llvmpipe`).
- **State & Local-First Persistence**: Zustand (`src/store/useLabStore.ts`) persisted to `localStorage` with schema validation (`validateImportedProgress`) for JSON export/import. Zero mandatory external APIs, accounts, or paid backend services.
- **Bilingual RTL/LTR**: Arabic (`ar`, `dir="rtl"`) is default; English (`en`, `dir="ltr"`) is selectable at any time without losing the active module, selected component, or simulator state. Standardized English hardware terms (CPU, GPU, NVMe, SO-DIMM, PCIe, VRM, UEFI, POST, SMART, ESD) are preserved across both languages.

## Directory Structure

```text
src/
├── types/hardware.ts              # Domain TypeScript contracts
├── i18n/translations.ts           # Bilingual UI strings & bi() helper
├── data/
│   ├── components.ts              # 22-field hardware encyclopedia + glossary
│   ├── compatibility.ts           # Desktop & laptop compatibility catalogs
│   ├── simulations.ts             # 13 PC build steps + 10 laptop repair steps
│   ├── troubleshooting.ts         # CompTIA A+ IT Support diagnostic scenarios
│   ├── quizzes.ts                 # 3 learning paths, 12 questions, 8 flashcards
│   ├── comparisons.ts             # 14 side-by-side comparison pairs
│   └── maintenance.ts             # Safety/maintenance lessons + conceptual thermal math
├── engine/                        # Pure, UI-independent logic (unit tested via node:test)
│   ├── compatibilityEngine.ts
│   ├── assemblyEngine.ts
│   ├── troubleshootingEngine.ts
│   ├── quizEngine.ts
│   └── labEngines.test.ts
├── store/useLabStore.ts           # Zustand store + localStorage persistence
├── three/
│   ├── textures.ts                # Procedural CanvasTexture generators (PCB, metal, vents, screen)
│   ├── materials.ts               # Shared PBR materials + software-WebGL glass fallback
│   ├── HardwareViewport3D.tsx     # Interactive 3D viewport, raycasting, labels, on-demand render loop
│   └── builders/
│       ├── componentMeshes.ts     # Composite multi-part 3D hardware builders
│       └── hardwareScenes.ts      # Desktop, Laptop, Motherboard & Isolated studio scenes
└── components/                    # Modular React views for all 12 modules + LayoutShell
```

## 3D Performance & Lifecycle Safeguards

- **On-Demand Coalesced Rendering**: `HardwareViewport3D` renders only when camera controls, animations, hover/selection, or scene toggles change (`requestRender()`), with `WebGL2` `fenceSync` pacing (`afterDraw`) on software WebGL renderers.
- **Single-Mount WebGL Context**: Dynamic React props flow through a ref (`propsRef`), preventing WebGL context destruction/recreation on theme, language, or selection changes.
- **Full GPU Disposal**: Geometries, materials, procedural `CanvasTexture` instances, `PMREMGenerator` environment targets, and `OrbitControls` listeners are disposed cleanly on unmount.
- **Context-Loss Fallback**: Handles `webglcontextlost` / `webglcontextrestored` gracefully without crashing the page.

## Extending the Platform

- **Add a Component**: Add a `HardwareComponentDoc` entry in `src/data/components.ts` and register its 3D builder mesh key in `src/three/builders/componentMeshes.ts`.
- **Add a GLTF/GLB Model**: Load verified CC0/open-license `.glb` models via `GLTFLoader` inside `src/three/builders/` and tag child meshes with `userData.componentId` so raycasting, isolation, and exploded views work seamlessly.
- **Add a Language**: Extend `Language` in `src/types/hardware.ts`, add the locale key to `BilingualText`, and update `bi()` in `src/i18n/translations.ts`.
