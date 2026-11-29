# Assets, Procedural 3D Models & Third-Party Licenses

## 1. 3D Models & Textures Registry

All 3D hardware models and surface textures in **HardwareLab 3D** are **100% original procedural Three.js geometries and HTML5 Canvas textures** generated locally at runtime. No external third-party 3D models, copyrighted images, or remote texture URLs are fetched.

| Asset / Builder | Location | Type | License |
| --- | --- | --- | --- |
| Desktop PC, Laptop (Business / Gaming / Ultrabook), Motherboard (ATX / mATX / ITX), and Isolated 3D Hardware Models | `src/three/builders/componentMeshes.ts`, `src/three/builders/hardwareScenes.ts` | Procedural Three.js Composite Meshes | Apache-2.0 (Project Original) |
| PCB Traces, PCB Bump, Brushed Metal Bump, Mesh Vent, Contact Shadow, Simulated UEFI Screen | `src/three/textures.ts` | Procedural `THREE.CanvasTexture` | Apache-2.0 (Project Original) |
| Conceptual PC Case Airflow Schematic | `src/components/MaintenanceView.tsx` | Inline SVG | Apache-2.0 (Project Original) |

### Upgrading to External GLTF/GLB Models
If future maintainers replace any procedural assembly with external `.glb` / `.gltf` models:
1. Place verified open-license (CC0 / CC-BY / MIT) `.glb` files in `public/models/`.
2. Load them with Three.js `GLTFLoader` and assign `mesh.userData.componentId` to match IDs in `src/data/components.ts`.
3. Record each model's author, source URL, and license in this file.

## 2. Fonts

Loaded via Google Fonts in `index.html`:
- **IBM Plex Sans Arabic** — SIL Open Font License 1.1 (OFL-1.1)
- **Plus Jakarta Sans** — SIL Open Font License 1.1 (OFL-1.1)
- **IBM Plex Mono** — SIL Open Font License 1.1 (OFL-1.1)

## 3. Third-Party Software Dependencies

| Package | License | Purpose |
| --- | --- | --- |
| `react` / `react-dom` | MIT | UI component runtime |
| `three` / `@types/three` | MIT | WebGL 3D rendering engine, OrbitControls, RoomEnvironment |
| `zustand` | MIT | Lightweight client state management |
| `tailwindcss` / `@tailwindcss/vite` | MIT | Utility-first styling with RTL & dark mode support |
| `lucide-react` | ISC | Technical vector iconography |
| `vite` / `@vitejs/plugin-react` | MIT | Development server and production bundler |
| `typescript` | Apache-2.0 | Static type checking |
| `tsx` | MIT | TypeScript execution for Node.js unit tests |
