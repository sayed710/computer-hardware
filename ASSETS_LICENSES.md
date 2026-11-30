# Assets, Provenance & Open Licenses — HardwareLab 3D (Manifest v4.1.0)

This document provides an **honest, verifiable provenance and licensing audit** of every 3D `.glb` asset, studio HDRI environment map, PBR workbench texture set, and real hardware reference photograph shipped in `HardwareLab 3D` (Manifest Schema `v4.1.0`).

All **36 bundled GLB files** (`470,530` triangles, `21.42 MB` total) carry verified **SHA-256 checksums** in `/public/models/manifest.json` and pass the official **Khronos `gltf-validator`** with **`0` errors and `0` warnings**.

---

## 1. Device-Level vs. Component-Level Provenance Summary

`HardwareLab 3D` explicitly separates **component-level provenance** (individual `.glb` files) from **device-level scene assembly provenance** (`classifySceneAssembly()` in `src/three/assets/glbAssetLoader.ts`):

| Active Scene / Profile | Device-Level Classification | Verified OEM GLBs in Scene | Honest Breakdown |
|---|---|---:|---|
| **Laptop Explorer — Framework 13** (`business` profile) | `mixed-oem-reference-assembly` | **2** | Official Framework Laptop 13 CNC CAD assembly (`framework13_laptop.glb`, with triplanar UVs + calibrated PBR + reconstructed recessed ports/D-cover feet/Torx heads + 78-key CAD-aligned ANSI legends) + 1:1 Official Framework 13 Li-Po Battery (`framework13_battery.glb`, with runtime 55Wh spec decal) + Official DXF-derived mainboard (`laptop_board_business.glb`, 129-vertex perimeter from `fw_main_pcb_generic_2_w_fan_2.dxf` + 5 `tray.scad` bosses + reconstructed 3D SMD/connectors) + DXF-dimensioned 64.8mm blower cooling assembly (`laptop_cooling_single.glb`) + external/educational RAM/NVMe/Wi-Fi. |
| **Laptop Explorer — Gaming 16"** (`gaming` profile) | `mixed-educational-assembly` | **0** | External gaming clamshell (`laptop_gaming.glb`) + gaming mainboard (`laptop_board_gaming.glb`) + dual M.2 NVMe + native 90Wh educational battery + dual-blower cooling (**zero Framework 13/16 cross-grafting**). |
| **Laptop Explorer — Thin & Light 13.5"** (`ultrabook` profile) | `mixed-educational-assembly` | **0** | External ultrabook clamshell (`laptop_ultrabook.glb`) + L-shaped HDI board (`laptop_board_ultrabook.glb`) + soldered LPDDR5X + native slim battery (**zero Framework 13 cross-grafting**). |
| **Desktop PC Explorer** | `external-pbr-assembly` | **0** | Externally authored PBR GLB chassis, ATX board, GPU, CPU, DDR5 RAM, NVMe, SATA SSD, HDD, PSU, cooler, and case fans (`vinish.dev`, CC BY 4.0) + braided cables with molded connector housings. |
| **Motherboard Explorer (ATX)** | `external-pbr-assembly` | **0** | Externally authored ATX motherboard PBR GLB (`motherboard_atx.glb`, `vinish.dev`, CC BY 4.0); mATX & Mini-ITX are `educational-approximation`. |
| **Component Library — Isolated Framework OEM Parts** | `verified-manufacturer-device` | **1** | Pure 360° macro inspection of `framework13_laptop`, `framework13_battery`, `framework13_webcam`, `framework13_expansion_card`, or `framework16_expansion_bay`. |

---

## 2. Multi-Provider Component Provenance (5-Tier Honest Classification)

| Quality Classification | Count | Storage Path | Source & Author | License | Verified Manufacturer OEM Model? |
|---|---:|---|---|---|---|
| **`verified-manufacturer-reference`** | **5** | `/public/models/{chassis,components}/framework*.glb` | [Framework Computer Inc.](https://github.com/FrameworkComputer) official STEP CAD (converted via `scripts/convertFrameworkCad.ts` + enhanced via `scripts/reconstructFramework13Pilot.ts`) | **CC BY 4.0** | **Yes** (Framework Laptop 13 Full Mechanical CAD, Battery Pack, Webcam Module, Expansion Card, Framework 16 Expansion Bay Dual M.2 Reference Design) |
| **`high-quality-external`** | **16** | `/public/models/{chassis,boards,components}/*.glb` | [vinish.dev Free 3D Models](https://vinish.dev/free-3d-models/pc-parts) (`vinish.dev`) | **CC BY 4.0** | **`null`** (Generic Realistic Hardware — Not OEM CAD) |
| **`high-fidelity-reference-based`** | **4** | `/public/models/boards/laptop_board_*.glb`, `/public/models/components/laptop_cooling_single.glb` | Framework Computer Inc. 2D DXF/OpenSCAD (CC BY 4.0) + HardwareLab 3D Project (`scripts/reconstructFramework13Pilot.ts`, `scripts/convertFrameworkCad.ts`) | **CC BY 4.0 (DXF) + MIT (3D Reconstruction)** | **`null`** (DXF-Derived & Reference-Based Reconstructions — Not OEM 3D STEP) |
| **`educational-approximation`** | **11** | `/public/models/{chassis,boards,components}/*.glb` | HardwareLab 3D CAD Pipeline (`scripts/generateGlbAssets.ts`) | **CC0-1.0 / MIT (Project-Authored)** | **`null`** (Educational Specialized Variants) |
| **Studio HDRI Environment** | **1** | `/public/env/studio_small_09_1k.hdr` | [Poly Haven](https://polyhaven.com/a/studio_small_09) (Sergej Majboroda) | **CC0 1.0 Public Domain** | N/A |
| **Virtual Workbench Wood PBR Maps** | **3** | `/public/textures/workbench/walnut_*_1k.jpg` | [Poly Haven](https://polyhaven.com/a/american_walnut_veneer) (`american_walnut_veneer`, optimized via `sharp`) | **CC0 1.0 Public Domain** | N/A |
| **Real Hardware Reference Photographs** | **16** | `/public/reference-photos/*.jpg` | Wikimedia Commons (12 gallery photos + 4 Framework Laptop 13 engineering reference photos — see Section 5) | **CC0 / CC BY 4.0 / CC BY-SA 4.0** | Real photographed hardware (`isRealPhotograph: true`) |

> **CC BY 4.0 Attribution Notices**:
> 1. **Framework Computer Inc.**: `framework13_laptop.glb`, `framework13_battery.glb`, `framework13_webcam.glb`, `framework13_expansion_card.glb`, `framework16_expansion_bay.glb`, and the 129-vertex DXF mainboard perimeter + 5 `tray.scad` boss coordinates in `src/three/data/framework13GeometryData.ts` / `laptop_board_business.glb` are derived from official mechanical files published by **Framework Computer Inc.** under **Creative Commons Attribution 4.0 International (CC BY 4.0)** — https://creativecommons.org/licenses/by/4.0/. Reproducible cloud/Node-only conversions applied (zero Blender): OpenCASCADE WASM tessellation (`occt-import-js`), decimeter scale normalization (`1 unit = 100mm`), articulated `hw_laptop_deck` / `hw_laptop_lid_pivot` / `hw_laptop_bottom` node grouping, `MeshoptSimplifier` decimation, triplanar UV generation, PBR material calibration, reference-matched mechanical detail overlays, atomic write, and Khronos `gltf-validator` verification.
> 2. **vinish.dev**: The 16 externally authored PBR GLB models listed in Section 4 are authored by **vinish.dev** under **CC BY 4.0**. Modifications applied strictly via `@gltf-transform/core`/`functions`: scale normalization, display-stand removal, empty-mesh pruning, and `hw_*` / `td_*` node tagging.

---

## 3. Verified Manufacturer Reference CAD & DXF Engineering Sources (All Live HTTP 200 — CC BY 4.0)

| Asset / Data ID | Local Path | Triangles | Size | Dimensions (mm) | Verified Official Source (`FrameworkComputer`) |
|---|---|---:|---:|---|---|
| `framework13_laptop` | `/models/chassis/framework13_laptop.glb` | 86,276 | 3,469 KB | `297 × 18 × 229` | https://github.com/FrameworkComputer/Framework-Laptop-13/blob/main/Framework%20Laptop%2013%20CAD.stp |
| `framework13_battery` | `/models/components/framework13_battery.glb` | 27,858 | 1,139 KB | `240 × 8 × 101` | https://github.com/FrameworkComputer/Framework-Laptop-13/blob/main/Battery/FWKNAQ9_G01_20210911.stp |
| `framework13_webcam` | `/models/components/framework13_webcam.glb` | 6,043 | 241 KB | `85 × 5 × 6` | https://github.com/FrameworkComputer/Framework-Laptop-13/blob/main/Webcam/FW_13_camera_module.stp |
| `framework13_expansion_card` | `/models/components/framework13_expansion_card.glb` | 3,596 | 117 KB | `30 × 7 × 32` | https://github.com/FrameworkComputer/ExpansionCards/blob/main/Mechanical/Printable/3D/ExpansionCard_ThreadedInsert.stp |
| `framework16_expansion_bay` | `/models/components/framework16_expansion_bay.glb` | 22,666 | 910 KB | `119 × 6 × 73` | https://github.com/FrameworkComputer/ExpansionBay/blob/main/Dual%20SSD%20Reference%20Design/FW_SSD_PCB_REF_DESIGN_0.stp |
| `FW13_DXF_MAINBOARD_OUTLINE_MM` | `/src/three/data/framework13GeometryData.ts` | 129-pt 2D contour | — | `233.3 × 105.8` | https://github.com/FrameworkComputer/Framework-Laptop-13/blob/main/Mainboard/2D/fw_main_pcb_generic_2_w_fan_2.dxf |
| `FW13_TRAY_SCAD_MOUNT_HOLES_MM` | `/src/three/data/framework13GeometryData.ts` | 5 mount bosses | — | `M2 / M2.5` | https://github.com/FrameworkComputer/Framework-Laptop-13/blob/main/Mainboard/OpenSCAD/tray.scad |

*Honest WASM Boundary on `Framework_Laptop_16_Mainboard_3D.stp` (94 MB)*: Evaluated directly via `occt-import-js` (OpenCASCADE WASM). Because the 94 MB ECAD assembly exceeds the 2 GB WASM heap (`0` triangles produced), it was excluded rather than fabricated. Instead, `framework13_laptop.glb` is paired with the 1:1 official `framework13_battery.glb`, the exact DXF-extruded `laptop_board_business.glb`, and the DXF-dimensioned `laptop_cooling_single.glb` (`high-fidelity-reference-based`), while `framework16_expansion_bay.glb` is showcased cleanly in Component Library 360° macro inspection without being grafted into unrelated laptops.

---

## 4. Externally Authored PBR GLB Models (16 Assets — CC BY 4.0) & Reference/Educational GLBs (15 Assets)

- **16 Externally Authored PBR GLBs (`vinish.dev`, CC BY 4.0)**: `desktop_mid_tower`, `motherboard_atx`, `gpu_triple_fan`, `cpu_desktop`, `ram_ddr5`, `nvme_m2_2280`, `cooler_dual_tower`, `cooler_aio_240`, `psu_modular`, `sata_ssd_25`, `hdd_35`, `case_fan_120`, `wifi_pcie`, `laptop_business` (retained in manifest/archive), `laptop_gaming`, `laptop_ultrabook`.
- **4 Reference-Based Hardware Reconstructions (`high-fidelity-reference-based`)**:
  - `laptop_board_business.glb` (`3,696` tris, `192 KB`) — Extruded directly from the official 129-vertex Framework 13 DXF perimeter (`233.3 × 105.8 mm`, `64.8 mm` blower cutout) + 5 `tray.scad` bosses, populated with reconstructed 3D R15 VRM chokes, DrMOS/MLCCs, 4 USB-C expansion receptacles, audio daughterboard, ZIF blue-tab FFCs, SO-DIMM clip frames, M.2 2280/2230 sockets, BAT1 10-pin header aligned to the OEM battery harness, L/R speaker boxes, 30AWG speaker/coax/eDP cables, and runtime 2048×1024 matte-black silkscreen + copper-trace normal/roughness maps.
  - `laptop_cooling_single.glb` (`5,724` tris, `271 KB`) — DXF-dimensioned Framework 13 thermal module (`64.8 mm` matte-black anodized centrifugal blower, 48 curved blades, refined dark hub, QR sticker tab, 4-wire PWM lead, sweeping matte-black dual flat heatpipes, 42-fin rear exhaust stack, CPU coldplate + 4 captive tension screws).
  - `laptop_board_gaming.glb` (`1,292` tris, `57 KB`) — Native 16" gaming mainboard with twin blower cutouts, discrete mobile GPU + 6× GDDR6 VRAM, and dual M.2 NVMe bays.
  - `laptop_board_ultrabook.glb` (`1,084` tris, `41 KB`) — Compact 13.5" L-shaped HDI board paired with soldered LPDDR5X and M.2 2230 NVMe.
- **11 Educational Variant GLBs (`educational-approximation`)**: `laptop_internal_bay`, `cpu_desktop_pga`, `cpu_mobile_bga`, `ram_ddr5_bare`, `ram_ddr4`, `ram_sodimm`, `wifi_m2_2230`, `laptop_battery`, `laptop_cooling_dual`, `motherboard_matx`, `motherboard_itx`.

---

## 5. Studio HDRI, Workbench PBR Textures & Wikimedia Reference Photos

- **Studio HDRI**: `/public/env/studio_small_09_1k.hdr` (`1,615,248` bytes, `#?RADIANCE`) — Sergej Majboroda / [Poly Haven](https://polyhaven.com/a/studio_small_09), **CC0 1.0**.
- **Virtual Workbench PBR Textures**: `/public/textures/workbench/walnut_{diff,nor,rough}_1k.jpg` (`79 KB` / `20 KB` / `140 KB`) — [Poly Haven `american_walnut_veneer`](https://polyhaven.com/a/american_walnut_veneer), **CC0 1.0**.
- **12 In-App Gallery Reference Photographs** (`/public/reference-photos/*.jpg`, verified JPEGs): `desktop_interior.jpg` (Bretwa, CC BY-SA 4.0), `desktop_rear.jpg` (Bretwa, CC BY-SA 4.0), `laptop_teardown.jpg` (Siarhei Besarab, CC BY-SA 4.0), `laptop_exterior.jpg` (NickW1129, CC0 1.0), `motherboard_atx.jpg` (PantheraLeo1359531, CC BY 4.0), `cpu_lga_top.jpg` & `cpu_lga_bottom.jpg` (Eric Gaba, CC BY-SA 4.0), `gpu_modern.jpg` (Geni, CC BY-SA 4.0), `ram_ddr5.jpg` (4300streetcar, CC BY 4.0), `nvme_ssd.jpg` (User5515, CC0 1.0), `psu_modular.jpg` (Project Kei, CC BY-SA 4.0), `hdd_internal.jpg` (Mk2010, CC BY 4.0).
- **4 Framework Laptop 13 Engineering Reference Photographs** (used to visually calibrate exterior/interior/D-cover reconstruction, documented in `/public/reference-photos/manifest.json`):
  - `framework13-internal-real.jpg` — Ogidya, **CC BY 4.0** (https://commons.wikimedia.org/wiki/File:Framework_Laptop_13_internals.jpg)
  - `framework13-open-real.jpg` — Thcipriani, **CC BY-SA 4.0** (https://commons.wikimedia.org/wiki/File:Framework_Laptop_13_(AMD_Ryzen_7040_Series).jpg)
  - `framework13-detail-3.jpg` — Hdevine825, **CC BY 4.0** (https://commons.wikimedia.org/wiki/File:Framework_Laptop_13_open.jpg)
  - `framework13-detail-4.jpg` — Hdevine825, **CC BY 4.0** (https://commons.wikimedia.org/wiki/File:Framework_Laptop_13_bottom.jpg)
