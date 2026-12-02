# Assets, Provenance & Open Licenses — HardwareLab 3D (Manifest Schema v4.1.0)

This document provides an **honest, verifiable provenance and licensing audit** of every 3D `.glb` asset, studio HDRI environment map, PBR workbench texture set, and real hardware reference photograph shipped in `HardwareLab 3D` (Manifest Schema `v4.1.0`, updated with Direct Professional Desktop Asset Integration).

All **36 bundled GLB files** (`1,120,407` triangles, `30.27 MB` total) carry verified **SHA-256 checksums** in `/public/models/manifest.json` (with mutually exclusive classification counts: `5 + 17 + 4 + 10 = 36`) and pass the official **Khronos `gltf-validator`** with **`0` errors and `0` warnings**.

---

## 1. Device-Level vs. Component-Level Provenance Summary

`HardwareLab 3D` explicitly separates **component-level provenance** (individual `.glb` files) from **device-level scene assembly provenance** (`classifySceneAssembly()` in `src/three/assets/glbAssetLoader.ts`):

| Active Scene / Profile | Device-Level Classification | Verified OEM GLBs in Scene | Honest Breakdown |
|---|---|---:|---|
| **Desktop PC Explorer (AM4 + DDR4 Platform)** | `mixed-educational-assembly` | **0** | **9 externally authored CC BY 4.0 PBR GLBs** (Fractal Design Meshify C + 3× 120mm fans, ASUS ROG Strix B550-F Gaming AM4/DDR4 ATX board, NVIDIA GeForce RTX 3080 Founders Edition, Corsair Vengeance RGB Pro DDR4 dual-channel kit, Samsung 990 Pro 1TB M.2 2280 NVMe SSD, plus retained `vinish.dev` tower/AIO cooler, 850W modular ATX PSU, 2.5" SATA SSD, 3.5" HDD) paired with **1 compatible educational AM4 PGA CPU** (`cpu_desktop_pga.glb`) for strict AM4 socket compatibility (the acquired Intel LGA `cpu_desktop.glb` is kept in Component Library rather than force-mounted on an AM4 socket). |
| **Motherboard Explorer (ATX)** | `external-pbr-assembly` | **0** | Externally authored **ASUS ROG Strix B550-F Gaming** ATX AM4 motherboard (`motherboard_atx.glb`, MUSHROOM_BUILDS, CC BY 4.0, 27 embedded WebP PBR maps); Micro-ATX & Mini-ITX remain `educational-approximation`. |
| **Laptop Explorer — Framework 13** (`business` profile) | `mixed-oem-reference-assembly` | **2** | Official Framework Laptop 13 CNC CAD assembly (`framework13_laptop.glb`) + 1:1 Official Framework 13 Li-Po Battery (`framework13_battery.glb`) + Official DXF-derived mainboard (`laptop_board_business.glb`, `4,432` tris, `239 KB`, `sha256=2bffbab06527`, with blue VRM thermal pads, orange/blue FFC pull-tabs, 40-pin eDP bail, gold test pads) + DXF-dimensioned 64.8mm spinning blower cooling assembly (`laptop_cooling_single.glb`, `5,748` tris, `347 KB`, `sha256=aaea8a4d9abe`, centered `fw13_blower_impeller` rotor) + external/educational RAM/NVMe/Wi-Fi. |
| **Laptop Explorer — Gaming 16"** (`gaming` profile) | `mixed-educational-assembly` | **0** | External gaming clamshell (`laptop_gaming.glb`) + gaming mainboard (`laptop_board_gaming.glb`) + dual M.2 NVMe (`Samsung 990 Pro`) + native 90Wh educational battery + dual-blower cooling (**zero Framework 13/16 cross-grafting**). |
| **Laptop Explorer — Thin & Light 13.5"** (`ultrabook` profile) | `mixed-educational-assembly` | **0** | External ultrabook clamshell (`laptop_ultrabook.glb`) + L-shaped HDI board (`laptop_board_ultrabook.glb`) + soldered LPDDR5X + native slim battery (**zero Framework 13 cross-grafting**). |
| **Component Library — Isolated Framework OEM Parts** | `verified-manufacturer-device` | **1** | Pure 360° macro inspection of `framework13_laptop`, `framework13_battery`, `framework13_webcam`, `framework13_expansion_card`, or `framework16_expansion_bay`. |

---

## 2. Multi-Provider Component Provenance (5-Tier Honest Classification)

| Quality Classification | Count | Storage Path | Source & Author | License | Verified Manufacturer OEM Model? |
|---|---:|---|---|---|---|
| **`verified-manufacturer-reference`** | **5** | `/public/models/{chassis,components}/framework*.glb` | [Framework Computer Inc.](https://github.com/FrameworkComputer) official STEP CAD (`scripts/convertFrameworkCad.ts` + `scripts/reconstructFramework13Pilot.ts`) | **CC BY 4.0** | **Yes** (Framework Laptop 13 Full Mechanical CAD, Battery Pack, Webcam Module, Expansion Card, Framework 16 Dual M.2 Expansion Bay) |
| **`high-quality-external` (Sketchfab via CustomPc)** | **7** | `/public/models/{chassis,boards,components}/*.glb` | Independently verified Sketchfab CC BY 4.0 creators (acquired via `Jacob-Baker-Git/CustomPc` commit `d2eea8451924634aeb8e1af41b12a41d0aa9790c`, see Section 3) | **CC BY 4.0** | **`null`** (Enthusiast Authored Hardware Models — Not OEM CAD) |
| **`high-quality-external` (vinish.dev)** | **10** | `/public/models/{chassis,components}/*.glb` | [vinish.dev Free 3D Models](https://vinish.dev/free-3d-models/pc-parts) (`vinish.dev`) | **CC BY 4.0** | **`null`** (Generic Realistic Hardware — Not OEM CAD) |
| **`high-fidelity-reference-based`** | **4** | `/public/models/boards/laptop_board_*.glb`, `/public/models/components/laptop_cooling_single.glb` | Framework Computer Inc. 2D DXF/OpenSCAD (CC BY 4.0) + HardwareLab 3D Project (`scripts/reconstructFramework13Pilot.ts`) | **CC BY 4.0 (DXF) + MIT** | **`null`** (DXF-Derived & Reference-Based Reconstructions — Not OEM 3D STEP) |
| **`educational-approximation`** | **10** | `/public/models/{chassis,boards,components}/*.glb` | HardwareLab 3D CAD Pipeline (`scripts/generateGlbAssets.ts`) | **CC0-1.0 / MIT** | **`null`** (Educational Specialized Variants) |
| **Studio HDRI Environment** | **1** | `/public/env/studio_small_09_1k.hdr` | [Poly Haven](https://polyhaven.com/a/studio_small_09) (Sergej Majboroda) | **CC0 1.0** | N/A |
| **Virtual Workbench Wood PBR Maps** | **3** | `/public/textures/workbench/walnut_*_1k.jpg` | [Poly Haven](https://polyhaven.com/a/american_walnut_veneer) (`american_walnut_veneer`) | **CC0 1.0** | N/A |
| **Real Hardware Reference Photographs** | **16** | `/public/reference-photos/*.jpg` | Wikimedia Commons (12 gallery photos + 4 Framework 13 engineering reference photos) | **CC0 / CC BY 4.0 / CC BY-SA 4.0** | Real photographed hardware (`isRealPhotograph: true`) |

---

## 3. Direct-Acquired Desktop Hardware Assets (7 Upgraded GLBs — Independently Verified CC BY 4.0)

`Jacob-Baker-Git/CustomPc` (pinned commit `d2eea8451924634aeb8e1af41b12a41d0aa9790c`, `2026-11-26`) does not contain a root `LICENSE` file. Therefore, **every individual model was independently verified directly against the official Sketchfab v3 API (`https://api.sketchfab.com/v3/models/<uid>`)**, confirming `isDownloadable: true` and **`Creative Commons Attribution (CC BY 4.0)`** (`https://creativecommons.org/licenses/by/4.0/`) before integration.

All transformations were performed strictly in Node.js (`scripts/integrateCustomPcAssets.ts`, `@gltf-transform/core`, `meshoptimizer`, `gltf-validator`) with zero Blender or local desktop software:

| Asset ID | Hardware Represented | Original Creator | Verified Sketchfab Source (`CC BY 4.0`) | Source File & SHA-256 (prefix) | Output GLB (Tris / Size / SHA-256 prefix) | Modifications Applied |
|---|---|---|---|---|---|---|
| `desktop_mid_tower` | **Fractal Design Meshify C** ATX Mid-Tower | **MUSHROOM_BUILDS** (+ fans by **kusuma844**) | https://sketchfab.com/3d-models/fractal-design-meshify-c-pc-case-a46526af2ac84fa098edc3f01c012450 | `models-staging/case.glb` (`bc459f3cefe0`, 12.26 MB) | `228,675` tris / `2,226 KB` / `e51dd349f83a` | Centered at Y=0 (`403×457×216 mm`), separated removable tempered glass side panel (`hw_pc_case_panel`), calibrated steel/glass/filter PBR, embedded 3× 120mm fans (`kusuma844`), `EXT_meshopt_compression`. |
| `motherboard_atx` | **ASUS ROG Strix B550-F Gaming** (ATX AM4/DDR4) | **MUSHROOM_BUILDS** | https://sketchfab.com/3d-models/asus-strix-b550-f-gaming-motherboard-25f4ef91d2264023a0540328a748bf8e | `public/models/motherboard.glb` (`d100590563e8`, 8.07 MB) | `366,415` tris / `7,136 KB` / `d4494edff3f9` | Normalized to exact `244×305 mm` ATX PCB, renamed M.2_1 cover to `hw_mb_m2_shield`, fixed AM4 socket tangent warning, selective `MeshoptSimplifier` on underside solder dots (`Object_33`) and headers only, preserved all 27 WebP PBR maps, `EXT_meshopt_compression`. |
| `gpu_triple_fan` | **NVIDIA GeForce RTX 3080 Founders Edition** | **samuelsurovic** (`_surovic_`) | https://sketchfab.com/3d-models/nvidia-geforce-rtx-3080-founders-edition-2a0b24df120c4c29a3b046d1f6f8368f | `public/models/gpu.glb` (`027b9135933e`, 1.41 MB) | `105,530` tris / `1,842 KB` / `6a40c66095da` | Oriented horizontal (`285mm` body + bracket), grouped modular sub-meshes into `td_gpu_backplate`/`td_gpu_pcb`/`td_gpu_heatsink`/`td_gpu_shroud`/`Fan_1`/`Fan_2`, preserved 3× active 1024px WebP PBR maps, `EXT_meshopt_compression`. |
| `ram_ddr4` | **Corsair Vengeance RGB Pro DDR4** (Dual-Channel Kit) | **Nouraiz** | https://sketchfab.com/3d-models/corsair-vengeance-rgb-pro-ram-68fd4016b25b49e580747ab5127e7d47 | `public/models/ram.glb` (`6a8533f4272f`, 532 KB) | `36,622` tris / `1,396 KB` / `eba6b671af6b` | Normalized to JEDEC `133.35 mm`, calibrated anodized aluminum/chrome/PCB/diffuser PBR, instanced as 2-stick dual-channel kit at exact 20mm A2/B2 slot pitch with teardown layers, `EXT_meshopt_compression`. |
| `nvme_m2_2280` | **Samsung 990 Pro 1TB** M.2 2280 NVMe SSD | **lime.ball.animations.official** | https://sketchfab.com/3d-models/samsung-990-pro-1tb-nvme-m2-ssd-2633dd4b7f8241d2ab965e713dd4879f | `public/models/storage.glb` (`6f0657646486`, 429 KB) | `2,038` tris / `422 KB` / `c39946c5c842` | Normalized to exact `80.0×2.2×22.2 mm` M.2 2280 form factor, tagged `td_nvme_shield` + `td_nvme_pcb`, preserved 4× 1024px WebP PBR maps, `EXT_meshopt_compression`. |
| `case_fan_120` | **120mm Axial Computer Fan** | **kusuma844** | https://sketchfab.com/3d-models/computer-fan-0fc457007c864e78a98a09d97f5dc10c | `public/models/fan.glb` (`6f176d1d32ec`, 160 KB) | `4,755` tris / `174 KB` / `cba4e2ab16cb` | Normalized to `120×120×25.8 mm`, calibrated satin PBT frame/rotor PBR, grouped centered `Rotor` pivot, `EXT_meshopt_compression`. |
| `cpu_desktop` | **Intel LGA Desktop Processor** (Library Only) | **apleesee** | https://sketchfab.com/3d-models/pc-cpu-processor-0526b9102d1249a39589dc0d5886a71e | `public/models/cpu.glb` (`98f5a17c4c8a`, 239 KB) | `426` tris / `235 KB` / `47461a96fa97` | Normalized to `37.5×37.5 mm` Intel LGA package with 5× 1024px WebP PBR maps; **intentionally kept in Component Library only** (NOT mounted on the AM4 PGA B550-F motherboard). |

### Rejected CustomPc Candidates (2 Assets — Retained Superior Existing Models)
1. **`psu.glb`** (`Groovex` / `dhafintaufiqi21`, CC BY 4.0, `139 KB`, `sha256=60aa4b6c959c`): **REJECTED** after visual studio inspection revealed a floating stray polygon artifact above the top-rear corner, non-ATX cubic proportions (`20.4×21.9×22.7`), zero PBR textures, and cartoonish oversized extruded `"POWER SUPPLY UNIT"` / `"PSU"` text. Retained existing `psu_modular.glb` (`vinish.dev`, `20,558` tris, PBR maps, realistic ATX proportions).
2. **`cooler.glb`** (`Denzerru`, CC BY 4.0, `628 KB`, `sha256=723b3a0a2389`): **REJECTED** after visual inspection showed an untextured blown-out flat white radiator with no fin detail, a simplistic untextured cylinder pump head with a tiny `256×256` sticker, and untextured pitch-black fans. Retained existing `cooler_dual_tower.glb` and `cooler_aio_240.glb` (`vinish.dev`, CC BY 4.0).

---

## 4. Verified Manufacturer Reference CAD & DXF Engineering Sources (Framework Computer Inc. — CC BY 4.0)

| Asset / Data ID | Local Path | Triangles | Size | Dimensions (mm) | Verified Official Source (`FrameworkComputer`) |
|---|---|---:|---:|---|---|
| `framework13_laptop` | `/models/chassis/framework13_laptop.glb` | 86,276 | 3,469 KB | `297 × 18 × 229` | https://github.com/FrameworkComputer/Framework-Laptop-13/blob/main/Framework%20Laptop%2013%20CAD.stp |
| `framework13_battery` | `/models/components/framework13_battery.glb` | 27,858 | 1,139 KB | `240 × 8 × 101` | https://github.com/FrameworkComputer/Framework-Laptop-13/blob/main/Battery/FWKNAQ9_G01_20210911.stp |
| `framework13_webcam` | `/models/components/framework13_webcam.glb` | 6,043 | 241 KB | `85 × 5 × 6` | https://github.com/FrameworkComputer/Framework-Laptop-13/blob/main/Webcam/FW_13_camera_module.stp |
| `framework13_expansion_card` | `/models/components/framework13_expansion_card.glb` | 3,596 | 117 KB | `30 × 7 × 32` | https://github.com/FrameworkComputer/ExpansionCards/blob/main/Mechanical/Printable/3D/ExpansionCard_ThreadedInsert.stp |
| `framework16_expansion_bay` | `/models/components/framework16_expansion_bay.glb` | 22,666 | 910 KB | `119 × 6 × 73` | https://github.com/FrameworkComputer/ExpansionBay/blob/main/Dual%20SSD%20Reference%20Design/FW_SSD_PCB_REF_DESIGN_0.stp |
| `FW13_DXF_MAINBOARD_OUTLINE_MM` | `/src/three/data/framework13GeometryData.ts` | 129-pt 2D contour | — | `233.3 × 105.8` | https://github.com/FrameworkComputer/Framework-Laptop-13/blob/main/Mainboard/2D/fw_main_pcb_generic_2_w_fan_2.dxf |
| `FW13_TRAY_SCAD_MOUNT_HOLES_MM` | `/src/three/data/framework13GeometryData.ts` | 5 mount bosses | — | `M2 / M2.5` | https://github.com/FrameworkComputer/Framework-Laptop-13/blob/main/Mainboard/OpenSCAD/tray.scad |

---

## 5. Retained `vinish.dev` PBR GLBs (10 Assets — CC BY 4.0) & Reference/Educational GLBs (14 Assets)

- **10 Retained `vinish.dev` External PBR GLBs (CC BY 4.0)**: `ram_ddr5`, `cooler_dual_tower`, `cooler_aio_240`, `psu_modular`, `sata_ssd_25`, `hdd_35`, `wifi_pcie`, `laptop_business` (retained in manifest/archive), `laptop_gaming`, `laptop_ultrabook`.
- **4 Reference-Based Hardware Reconstructions (`high-fidelity-reference-based`)**: `laptop_board_business`, `laptop_cooling_single`, `laptop_board_gaming`, `laptop_board_ultrabook`.
- **10 Educational Variant GLBs (`educational-approximation`)**: `laptop_internal_bay`, `cpu_desktop_pga` (AM4 PGA desktop variant mounted on ASUS B550-F), `cpu_mobile_bga`, `ram_ddr5_bare`, `ram_sodimm`, `wifi_m2_2230`, `laptop_battery`, `laptop_cooling_dual`, `motherboard_matx`, `motherboard_itx`.

---

## 6. Studio HDRI, Workbench PBR Textures & Wikimedia Reference Photos

- **Studio HDRI**: `/public/env/studio_small_09_1k.hdr` (`1,615,248` bytes, `#?RADIANCE`) — Sergej Majboroda / [Poly Haven](https://polyhaven.com/a/studio_small_09), **CC0 1.0**.
- **Virtual Workbench PBR Textures**: `/public/textures/workbench/walnut_{diff,nor,rough}_1k.jpg` — [Poly Haven `american_walnut_veneer`](https://polyhaven.com/a/american_walnut_veneer), **CC0 1.0**.
- **16 Verified Wikimedia Commons Reference Photographs** (`/public/reference-photos/*.jpg`): 12 in-app Component Library & Explorer gallery photos + 4 Framework Laptop 13 engineering calibration photographs (`CC0`, `CC BY 4.0`, `CC BY-SA 4.0`).
