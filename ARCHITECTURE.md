# Architecture — HardwareLab 3D

## Stack & Design Principles

- **Frontend**: React 19, TypeScript, Vite 8, Tailwind CSS v4 (`@custom-variant dark`), Lucide icons.
- **3D Engine & GLB Asset Pipeline**: Native `three` (`THREE.WebGLRenderer`, `GLTFLoader`, `OrbitControls`, custom Procedural Studio Softbox `PMREMGenerator` environment lighting, `RectAreaLight` studio key on GPU) wrapped in a single-mount React component (`src/three/HardwareViewport3D.tsx`) with dedicated close-up **`macro`** camera presets (`minDistance = 0.72`) and boosted isolated turntable lighting. All 24 hardware components, motherboards, and desktop/laptop chassis assemblies (`220,552` triangles total) are loaded lazily as real **binary glTF 2.0 (`.glb`)** files from `/public/models/` indexed by `/public/models/manifest.json`.
- **5-Channel PBR Materials & UV1 AO Hydration**: `src/three/textures.ts` and `src/three/materials.ts` synthesize 28 multi-channel BaseColor (sRGB), Sobel tangent-space Normal, Roughness, Metalness, Ambient Occlusion, and technical hardware decal maps at runtime (including isotropic bead-blasted aluminum, laser-etched CPU IHS, `HL-DDR5 PRO` RAM nameplate, modular PSU silkscreen, CNC micro-dot speaker grilles, and spun-metal fan hubs). `hydrateGltfMaterials()` hydrates `mat_*` slots and automatically populates `uv1` for `aoMap` sampling while supporting `preserveEmbeddedMaterials: true` for externally authored CC0/Blender models.
- **High-Fidelity Default & Low-End Fallback**: Defaults to High PBR mode (`2048px` soft shadows, `1024px` PCB maps, clearcoat physical glass/silicon/aluminum), with instant 1-click switching to Balanced or Low-End Fallback mode (`512px` maps, standard materials, shadows disabled) without tearing down the WebGL context.
- **State & Local-First Persistence**: Zustand (`src/store/useLabStore.ts`) persisted to `localStorage` with schema validation (`validateImportedProgress`) for JSON export/import. Zero mandatory external APIs, accounts, or paid backend services.
- **Bilingual RTL/LTR**: Arabic (`ar`, `dir="rtl"`) is default; English (`en`, `dir="ltr"`) is selectable at any time without losing the active module, selected component, or simulator state.

## Directory Structure

```text
public/models/
├── manifest.json                  # Complete GLB asset catalog, node->componentId maps & licenses
├── components/*.glb               # 17 individual hardware component GLB models
├── boards/*.glb                   # ATX, Micro-ATX, and Mini-ITX motherboard GLBs
└── chassis/*.glb                  # Desktop mid-tower & 3 laptop profile unibody GLBs

scripts/
└── generateGlbAssets.ts           # Offline CAD-to-GLB baker (GLTFExporter + vertex welding)

src/
├── types/hardware.ts              # Domain TypeScript contracts
├── i18n/translations.ts           # Bilingual UI strings & bi() helper
├── data/                          # Hardware encyclopedia, compatibility, simulations, quizzes
├── engine/                        # Pure, UI-independent logic (unit tested via node:test)
├── store/useLabStore.ts           # Zustand store + localStorage persistence
├── three/
│   ├── assets/glbAssetLoader.ts   # Lazy GLTFLoader, cache, manifest mesh-ID mapping & fallback
│   ├── textures.ts                # 5-channel PBR texture & Sobel normal map synthesizer
│   ├── materials.ts               # PBR material library & hydrateGltfMaterials()
│   ├── HardwareViewport3D.tsx     # Interactive 3D viewport, studio softbox PMREM, raycasting, labels
│   └── builders/
│       ├── cadPrimitives.ts       # Beveled CAD geometry, airfoil fans, flattened heatpipes, braided cables
│       ├── cadHardwareModels.ts   # Source CAD geometry specs & fallback builders
│       └── hardwareScenes.ts      # Async GLB scene assemblers (Desktop, Laptop, Motherboard, Isolated)
└── components/                    # Modular React views for all 12 modules + LayoutShell
```

## 3D Performance & Lifecycle Safeguards

- **Lazy Per-Device GLB Loading & Caching**: Only the `.glb` models required by the active device mode are fetched via `Promise.all` and cached in memory (`THREE.Cache` + scene clone sharing `BufferGeometry`).
- **On-Demand Coalesced Rendering**: `HardwareViewport3D` renders only when camera controls, animations, hover/selection, or scene toggles change (`requestRender()`), with `WebGL2` `fenceSync` pacing (`afterDraw`) on software WebGL renderers.
- **Single-Mount WebGL Context**: Dynamic React props flow through `propsRef`, preventing WebGL context destruction/recreation on theme, language, quality, or selection changes.
- **Full GPU Disposal**: Scene-local geometries, materials, procedural `CanvasTexture` instances, `PMREMGenerator` environment targets, and `OrbitControls` listeners are disposed cleanly on unmount without corrupting shared cached GLB geometries.

## Extending & Swapping 3D Models

- **Swap an External CC0/Blender `.glb`**: Drop the `.glb` into `/public/models/`, map its mesh node names in `/public/models/manifest.json` (`meshToComponentMap`), and set `"preserveEmbeddedMaterials": true` if it embeds its own PBR textures.
- **Re-bake CAD `.glb` Assets**: Run `npx --yes tsx scripts/generateGlbAssets.ts` after modifying `src/three/builders/cadHardwareModels.ts`.
