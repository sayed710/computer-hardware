# HardwareLab 3D — 3D Assets Manifest & Licenses

## 1. Real Binary GLB Asset Pipeline (`/public/models/`)

All 3D hardware devices, motherboards, and individual components are loaded lazily at runtime as standard **binary glTF 2.0 (`.glb`)** files from `/public/models/` using Three.js `GLTFLoader` (`src/three/assets/glbAssetLoader.ts`) and documented in machine-readable JSON at `/public/models/manifest.json`.

- **Total Assets**: 24 binary `.glb` files (`13,414 KB` / `220,552` triangles combined)
- **Visual Fidelity Highlights**: Bead-blasted isotropic anodized CNC laptop unibodies (distinct Business TrackPoint, Gaming copper-finned rear exhaust shelf & dGPU, and Ultrabook slim wedge profiles), open-aperture 28-blade radial laptop blowers, CNC multi-fin motherboard VRMs linked by copper heatpipe + isolated gold audio capacitors + 7-segment POST debug LED, exposed rear GPU die X-clamp & 16 MLCCs + flow-through heatsink + stamped dual-slot I/O bracket, laser-etched LGA1700 CPU IHS + underside gold pad array, titanium-slate DDR5 heatspreader with `HL-DDR5 PRO` nameplate & exposed SMD skirt, and concentric wire-grille 135mm modular PSU with silkscreened connector panel.

### Asset Inventory & Node-to-Component Mappings

| Asset ID | GLB File Path | Category | Triangles | Mapped Educational Component IDs | License |
| :--- | :--- | :--- | ---: | :--- | :--- |
| `desktop_mid_tower` | `/models/chassis/desktop_mid_tower.glb` | Chassis | 9,576 | `hw_pc_case_shell` → `pc_case`, `hw_pc_case_panel` → `pc_case` | CC0-1.0 (Original CAD GLB) |
| `laptop_business` | `/models/chassis/laptop_business.glb` | Chassis | 26,768 | `hw_laptop_deck` → `front_panel`, `hw_laptop_lid` → `laptop_display`, `hw_laptop_board` → `motherboard`, `hw_laptop_bottom` → `pc_case` | CC0-1.0 (Original CAD GLB) |
| `laptop_gaming` | `/models/chassis/laptop_gaming.glb` | Chassis | 28,688 | `hw_laptop_deck`, `hw_laptop_lid`, `hw_laptop_board`, `hw_laptop_bottom` | CC0-1.0 (Original CAD GLB) |
| `laptop_ultrabook` | `/models/chassis/laptop_ultrabook.glb` | Chassis | 25,360 | `hw_laptop_deck`, `hw_laptop_lid`, `hw_laptop_board`, `hw_laptop_bottom` | CC0-1.0 (Original CAD GLB) |
| `motherboard_atx` | `/models/boards/motherboard_atx.glb` | Board | 18,644 | `hw_motherboard`, `hw_cpu`, `hw_vrm`, `hw_ram`, `hw_gpu`, `hw_nvme_ssd`, `hw_chipset`, `hw_cmos_battery`, `hw_bios_chip`, `hw_atx_24pin`, `hw_sata_ssd`, `hw_front_panel` | CC0-1.0 (Original CAD GLB) |
| `motherboard_matx` | `/models/boards/motherboard_matx.glb` | Board | 17,764 | Full Micro-ATX sub-component map (`hw_*`) | CC0-1.0 (Original CAD GLB) |
| `motherboard_itx` | `/models/boards/motherboard_itx.glb` | Board | 12,252 | Full Mini-ITX sub-component map (`hw_*`) | CC0-1.0 (Original CAD GLB) |
| `cpu_desktop` | `/models/components/cpu_desktop.glb` | Component | 1,408 | `hw_cpu` → `cpu` | CC0-1.0 (Original CAD GLB) |
| `cpu_mobile_bga` | `/models/components/cpu_mobile_bga.glb` | Component | 1,010 | `hw_cpu` → `cpu` | CC0-1.0 (Original CAD GLB) |
| `ram_ddr5` | `/models/components/ram_ddr5.glb` | Component | 2,400 | `hw_ram` → `ram` | CC0-1.0 (Original CAD GLB) |
| `ram_ddr4` | `/models/components/ram_ddr4.glb` | Component | 2,400 | `hw_ram` → `ram` | CC0-1.0 (Original CAD GLB) |
| `ram_sodimm` | `/models/components/ram_sodimm.glb` | Component | 2,220 | `hw_sodimm` → `sodimm` | CC0-1.0 (Original CAD GLB) |
| `gpu_triple_fan` | `/models/components/gpu_triple_fan.glb` | Component | 14,000 | `hw_gpu` → `gpu` | CC0-1.0 (Original CAD GLB) |
| `nvme_m2_2280` | `/models/components/nvme_m2_2280.glb` | Component | 1,328 | `hw_nvme_ssd` → `nvme_ssd` | CC0-1.0 (Original CAD GLB) |
| `sata_ssd_25` | `/models/components/sata_ssd_25.glb` | Component | 1,200 | `hw_sata_ssd` → `sata_ssd` | CC0-1.0 (Original CAD GLB) |
| `hdd_35` | `/models/components/hdd_35.glb` | Component | 1,608 | `hw_hdd` → `hdd` | CC0-1.0 (Original CAD GLB) |
| `psu_modular` | `/models/components/psu_modular.glb` | Component | 6,750 | `hw_psu` → `psu` | CC0-1.0 (Original CAD GLB) |
| `cooler_dual_tower` | `/models/components/cooler_dual_tower.glb` | Component | 14,080 | `hw_cpu_cooler` → `cpu_cooler`, `hw_case_fans` → `cpu_cooler` | CC0-1.0 (Original CAD GLB) |
| `cooler_aio_240` | `/models/components/cooler_aio_240.glb` | Component | 12,220 | `hw_cpu_cooler` → `cpu_cooler`, `hw_case_fans` → `cpu_cooler` | CC0-1.0 (Original CAD GLB) |
| `case_fan_120` | `/models/components/case_fan_120.glb` | Component | 4,364 | `hw_case_fans` → `case_fans` | CC0-1.0 (Original CAD GLB) |
| `wifi_m2_2230` | `/models/components/wifi_m2_2230.glb` | Component | 564 | `hw_wifi_card` → `wifi_card` | CC0-1.0 (Original CAD GLB) |
| `laptop_battery` | `/models/components/laptop_battery.glb` | Component | 3,864 | `hw_laptop_battery` → `laptop_battery` | CC0-1.0 (Original CAD GLB) |
| `laptop_cooling_dual` | `/models/components/laptop_cooling_dual.glb` | Component | 7,856 | `hw_laptop_cooling` → `laptop_cooling` | CC0-1.0 (Original CAD GLB) |
| `laptop_cooling_single` | `/models/components/laptop_cooling_single.glb` | Component | 4,228 | `hw_laptop_cooling` → `laptop_cooling` | CC0-1.0 (Original CAD GLB) |

### Swapping In External Photogrammetric / Blender CC0 `.glb` Models

The pipeline is architected so any model in `/public/models/` can be replaced with an externally authored Blender or Sketchfab CC0 `.glb` without modifying React or Three.js code:

1. Place your `.glb` file at the matching path in `/public/models/` (or add a new entry in `/public/models/manifest.json`).
2. Name clickable mesh groups using `hw_<componentId>` (or map arbitrary mesh node names in `meshToComponentMap` inside `/public/models/manifest.json`).
3. If your external `.glb` bundles its own baked PBR textures, set `"preserveEmbeddedMaterials": true` on that asset entry in `/public/models/manifest.json`. Otherwise, leave `false` to inherit HardwareLab 3D's 5-channel runtime PBR shader library (`mat_*` slot hydration + automatic `uv1` AO hydration).

## 2. Reference Photography & PBR Texture Maps

- **Studio Hardware Reference Images**:
  - `src/assets/images/desktop_internals_ref_1795961637373.jpg` — Mid-tower open desktop PC studio reference (generated for HardwareLab 3D educational comparison).
  - `src/assets/images/laptop_internals_ref_1795961637183.jpg` — Open laptop teardown studio reference (generated for HardwareLab 3D educational comparison).
- **28-Map Runtime PBR & Technical Decal Suite (`src/three/textures.ts`)**:
  - Generated locally via HTML5 Canvas2D + Sobel tangent-space Normal Map synthesis (Color sRGB, Normal Linear, Roughness Linear, AO Linear) with zero external CDN dependencies. Includes isotropic bead-blasted aluminum maps, brushed anodized micro-streaks, multi-layer PCB traces with gold audio isolation & SMD pad banks, laser-etched CPU IHS + underside LGA gold pad matrix, `HL-DDR5 PRO` RAM nameplate, modular PSU silkscreen panel, CNC micro-dot speaker grille, and spun-metal GPU fan hub emblems.

## 3. Open-Source Dependencies & Licenses

| Package | License | Role |
| :--- | :--- | :--- |
| `three` | MIT | WebGL PBR rendering, `GLTFLoader`, `GLTFExporter`, `PMREMGenerator`, `OrbitControls`, `RectAreaLightUniformsLib` |
| `react` / `react-dom` | MIT | UI framework |
| `zustand` | MIT | Lightweight local-first state store |
| `tailwindcss` | MIT | Styling system |
| `lucide-react` | ISC | Technical iconography |
| `vite` / `typescript` | MIT / Apache-2.0 | Build & type checking |
