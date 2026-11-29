# HardwareLab 3D — 3D Assets Manifest & Licenses

## 1. Real Binary GLB Asset Pipeline (`/public/models/`)

All 3D hardware devices, motherboards, and individual components are loaded lazily at runtime as standard **binary glTF 2.0 (`.glb`)** files from `/public/models/` using Three.js `GLTFLoader` (`src/three/assets/glbAssetLoader.ts`) and documented in machine-readable JSON at `/public/models/manifest.json`.

### Asset Inventory & Node-to-Component Mappings

| Asset ID | GLB File Path | Category | Mapped Educational Component IDs | License |
| :--- | :--- | :--- | :--- | :--- |
| `desktop_mid_tower` | `/models/chassis/desktop_mid_tower.glb` | Chassis | `hw_pc_case_shell` → `pc_case`, `hw_pc_case_panel` → `pc_case` | CC0-1.0 (Original CAD GLB) |
| `laptop_business` | `/models/chassis/laptop_business.glb` | Chassis | `hw_laptop_deck` → `front_panel`, `hw_laptop_lid` → `laptop_display`, `hw_laptop_board` → `motherboard`, `hw_laptop_bottom` → `pc_case` | CC0-1.0 (Original CAD GLB) |
| `laptop_gaming` | `/models/chassis/laptop_gaming.glb` | Chassis | `hw_laptop_deck`, `hw_laptop_lid`, `hw_laptop_board`, `hw_laptop_bottom` | CC0-1.0 (Original CAD GLB) |
| `laptop_ultrabook` | `/models/chassis/laptop_ultrabook.glb` | Chassis | `hw_laptop_deck`, `hw_laptop_lid`, `hw_laptop_board`, `hw_laptop_bottom` | CC0-1.0 (Original CAD GLB) |
| `motherboard_atx` | `/models/boards/motherboard_atx.glb` | Board | `hw_motherboard`, `hw_cpu`, `hw_vrm`, `hw_ram`, `hw_gpu`, `hw_nvme_ssd`, `hw_chipset`, `hw_cmos_battery`, `hw_bios_chip`, `hw_atx_24pin`, `hw_sata_ssd`, `hw_front_panel` | CC0-1.0 (Original CAD GLB) |
| `motherboard_matx` | `/models/boards/motherboard_matx.glb` | Board | Full Micro-ATX sub-component map (`hw_*`) | CC0-1.0 (Original CAD GLB) |
| `motherboard_itx` | `/models/boards/motherboard_itx.glb` | Board | Full Mini-ITX sub-component map (`hw_*`) | CC0-1.0 (Original CAD GLB) |
| `cpu_desktop` | `/models/components/cpu_desktop.glb` | Component | `hw_cpu` → `cpu` | CC0-1.0 (Original CAD GLB) |
| `cpu_mobile_bga` | `/models/components/cpu_mobile_bga.glb` | Component | `hw_cpu` → `cpu` | CC0-1.0 (Original CAD GLB) |
| `ram_ddr5` | `/models/components/ram_ddr5.glb` | Component | `hw_ram` → `ram` | CC0-1.0 (Original CAD GLB) |
| `ram_ddr4` | `/models/components/ram_ddr4.glb` | Component | `hw_ram` → `ram` | CC0-1.0 (Original CAD GLB) |
| `ram_sodimm` | `/models/components/ram_sodimm.glb` | Component | `hw_sodimm` → `sodimm` | CC0-1.0 (Original CAD GLB) |
| `gpu_triple_fan` | `/models/components/gpu_triple_fan.glb` | Component | `hw_gpu` → `gpu` | CC0-1.0 (Original CAD GLB) |
| `nvme_m2_2280` | `/models/components/nvme_m2_2280.glb` | Component | `hw_nvme_ssd` → `nvme_ssd` | CC0-1.0 (Original CAD GLB) |
| `sata_ssd_25` | `/models/components/sata_ssd_25.glb` | Component | `hw_sata_ssd` → `sata_ssd` | CC0-1.0 (Original CAD GLB) |
| `hdd_35` | `/models/components/hdd_35.glb` | Component | `hw_hdd` → `hdd` | CC0-1.0 (Original CAD GLB) |
| `psu_modular` | `/models/components/psu_modular.glb` | Component | `hw_psu` → `psu` | CC0-1.0 (Original CAD GLB) |
| `cooler_dual_tower` | `/models/components/cooler_dual_tower.glb` | Component | `hw_cpu_cooler` → `cpu_cooler` | CC0-1.0 (Original CAD GLB) |
| `cooler_aio_240` | `/models/components/cooler_aio_240.glb` | Component | `hw_cpu_cooler` → `cpu_cooler` | CC0-1.0 (Original CAD GLB) |
| `case_fan_120` | `/models/components/case_fan_120.glb` | Component | `hw_case_fans` → `case_fans` | CC0-1.0 (Original CAD GLB) |
| `wifi_m2_2230` | `/models/components/wifi_m2_2230.glb` | Component | `hw_wifi_card` → `wifi_card` | CC0-1.0 (Original CAD GLB) |
| `laptop_battery` | `/models/components/laptop_battery.glb` | Component | `hw_laptop_battery` → `laptop_battery` | CC0-1.0 (Original CAD GLB) |
| `laptop_cooling_dual` | `/models/components/laptop_cooling_dual.glb` | Component | `hw_laptop_cooling` → `laptop_cooling` | CC0-1.0 (Original CAD GLB) |
| `laptop_cooling_single` | `/models/components/laptop_cooling_single.glb` | Component | `hw_laptop_cooling` → `laptop_cooling` | CC0-1.0 (Original CAD GLB) |

### Swapping In External Photogrammetric / Blender CC0 `.glb` Models

The pipeline is architected so any model in `/public/models/` can be replaced with an externally authored Blender or Sketchfab CC0 `.glb` without modifying React or Three.js code:

1. Place your `.glb` file at the matching path in `/public/models/` (or add a new entry in `/public/models/manifest.json`).
2. Name clickable mesh groups using `hw_<componentId>` (or map arbitrary mesh node names in `meshToComponentMap` inside `/public/models/manifest.json`).
3. If your external `.glb` bundles its own baked PBR textures, set `"preserveEmbeddedMaterials": true` on that asset entry in `/public/models/manifest.json`. Otherwise, leave `false` to inherit HardwareLab 3D's 5-channel runtime PBR shader library (`mat_*` slot hydration).

## 2. Reference Photography & PBR Texture Maps

- **Studio Hardware Reference Images**:
  - `src/assets/images/desktop_internals_ref_1795961637373.jpg` — Mid-tower open desktop PC studio reference (generated for HardwareLab 3D educational comparison).
  - `src/assets/images/laptop_internals_ref_1795961637183.jpg` — Open laptop teardown studio reference (generated for HardwareLab 3D educational comparison).
- **5-Channel Runtime PBR Texture Suite (`src/three/textures.ts`)**:
  - Generated locally via HTML5 Canvas2D + Sobel tangent-space Normal Map synthesis (Color sRGB, Normal Linear, Roughness Linear, AO Linear) with zero external CDN dependencies.

## 3. Open-Source Dependencies & Licenses

| Package | License | Role |
| :--- | :--- | :--- |
| `three` | MIT | WebGL PBR rendering, `GLTFLoader`, `GLTFExporter`, `PMREMGenerator`, `OrbitControls`, `RectAreaLightUniformsLib` |
| `react` / `react-dom` | MIT | UI framework |
| `zustand` | MIT | Lightweight local-first state store |
| `tailwindcss` | MIT | Styling system |
| `lucide-react` | ISC | Technical iconography |
| `vite` / `typescript` | MIT / Apache-2.0 | Build & type checking |
