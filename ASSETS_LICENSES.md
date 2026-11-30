# Assets, Provenance & Open Licenses — HardwareLab 3D (Manifest v4.1.0)

This document provides an **honest, verifiable provenance and licensing audit** of every 3D `.glb` asset, studio HDRI environment map, PBR workbench texture set, and real hardware reference photograph shipped in `HardwareLab 3D` (Manifest Schema `v4.1.0`).

All **36 bundled GLB files** (`464,946` triangles, `20.44 MB` total) carry verified **SHA-256 checksums** in `/public/models/manifest.json` and pass the official **Khronos `gltf-validator`** with **`0` errors and `0` warnings**.

---

## 1. Device-Level vs. Component-Level Provenance Summary

`HardwareLab 3D` explicitly separates **component-level provenance** (individual `.glb` files) from **device-level scene assembly provenance** (`classifySceneAssembly()` in `src/three/assets/glbAssetLoader.ts`):

| Active Scene / Profile | Device-Level Classification | Verified OEM GLBs in Scene | Honest Breakdown |
|---|---|---:|---|
| **Laptop Explorer — Framework 13** (`business` profile) | `mixed-oem-reference-assembly` | **2** | Official Framework Laptop 13 CNC CAD assembly (`framework13_laptop.glb`) + 1:1 Official Framework 13 Li-Po Battery (`framework13_battery.glb`) + Framework 13 cavity-matched reference mainboard (`laptop_board_business.glb`) + external/educational RAM/NVMe/Wi-Fi/cooling. |
| **Laptop Explorer — Gaming 16"** (`gaming` profile) | `mixed-educational-assembly` | **0** | External gaming clamshell (`laptop_gaming.glb`) + gaming mainboard (`laptop_board_gaming.glb`) + dual M.2 NVMe + native 90Wh educational battery + dual-blower cooling (**zero Framework 13/16 cross-grafting**). |
| **Laptop Explorer — Thin & Light 13.5"** (`ultrabook` profile) | `mixed-educational-assembly` | **0** | External ultrabook clamshell (`laptop_ultrabook.glb`) + L-shaped HDI board (`laptop_board_ultrabook.glb`) + soldered LPDDR5X + native slim battery (**zero Framework 13 cross-grafting**). |
| **Desktop PC Explorer** | `external-pbr-assembly` | **0** | Externally authored PBR GLB chassis, ATX board, GPU, CPU, DDR5 RAM, NVMe, SATA SSD, HDD, PSU, cooler, and case fans (`vinish.dev`, CC BY 4.0) + braided cables with molded connector housings. |
| **Motherboard Explorer (ATX)** | `external-pbr-assembly` | **0** | Externally authored ATX motherboard PBR GLB (`motherboard_atx.glb`, `vinish.dev`, CC BY 4.0); mATX & Mini-ITX are `educational-approximation`. |
| **Component Library — Isolated Framework OEM Parts** | `verified-manufacturer-device` | **1** | Pure 360° macro inspection of `framework13_laptop`, `framework13_battery`, `framework13_webcam`, `framework13_expansion_card`, or `framework16_expansion_bay`. |

---

## 2. Multi-Provider Component Provenance (5-Tier Honest Classification)

| Quality Classification | Count | Storage Path | Source & Author | License | Verified Manufacturer OEM Model? |
|---|---:|---|---|---|---|
| **`verified-manufacturer-reference`** | **5** | `/public/models/{chassis,components}/framework*.glb` | [Framework Computer Inc.](https://github.com/FrameworkComputer) official STEP CAD (converted via `scripts/convertFrameworkCad.ts` using `occt-import-js` + `@gltf-transform` + `MeshoptSimplifier`) | **CC BY 4.0** | **Yes** (Framework Laptop 13 Full Mechanical CAD, Battery Pack, Webcam Module, Expansion Card, Framework 16 Expansion Bay Dual M.2 Reference Design) |
| **`high-quality-external`** | **16** | `/public/models/{chassis,boards,components}/*.glb` | [vinish.dev Free 3D Models](https://vinish.dev/free-3d-models/pc-parts) (`vinish.dev`) | **CC BY 4.0** | **`null`** (Generic Realistic Hardware — Not OEM CAD) |
| **`high-fidelity-reference-based`** | **3** | `/public/models/boards/laptop_board_*.glb` | HardwareLab 3D Project (`scripts/convertFrameworkCad.ts`) | **MIT (Project-Authored)** | **`null`** (Reference-Based Irregular Laptop Mainboards) |
| **`educational-approximation`** | **12** | `/public/models/{chassis,boards,components}/*.glb` | HardwareLab 3D CAD Pipeline (`scripts/generateGlbAssets.ts`) | **CC0-1.0 / MIT (Project-Authored)** | **`null`** (Educational Specialized Variants) |
| **Studio HDRI Environment** | **1** | `/public/env/studio_small_09_1k.hdr` | [Poly Haven](https://polyhaven.com/a/studio_small_09) (Sergej Majboroda) | **CC0 1.0 Public Domain** | N/A |
| **Virtual Workbench Wood PBR Maps** | **3** | `/public/textures/workbench/walnut_*_1k.jpg` | [Poly Haven](https://polyhaven.com/a/american_walnut_veneer) (`american_walnut_veneer`, optimized via `sharp`) | **CC0 1.0 Public Domain** | N/A |
| **Real Hardware Reference Photographs** | **12** | `/public/reference-photos/*.jpg` | Wikimedia Commons (see Section 5) | **CC0 / CC BY 4.0 / CC BY-SA 4.0** | Real photographed hardware (`isRealPhotograph: true`) |

> **CC BY 4.0 Attribution Notices**:
> 1. **Framework Computer Inc.**: `framework13_laptop.glb`, `framework13_battery.glb`, `framework13_webcam.glb`, `framework13_expansion_card.glb`, and `framework16_expansion_bay.glb` are derived directly from official STEP CAD files published by **Framework Computer Inc.** under **Creative Commons Attribution 4.0 International (CC BY 4.0)** — https://creativecommons.org/licenses/by/4.0/. Reproducible cloud/Node-only conversions applied (zero Blender): OpenCASCADE WASM tessellation (`occt-import-js`), decimeter scale normalization (`1 unit = 100mm`), articulated `hw_laptop_deck` / `hw_laptop_lid_pivot` / `hw_laptop_bottom` node grouping, `MeshoptSimplifier` decimation, linear PBR material calibration, atomic write, and `gltf-validator` verification.
> 2. **vinish.dev**: The 16 externally authored PBR GLB models listed in Section 4 are authored by **vinish.dev** under **CC BY 4.0**. Modifications applied strictly via `@gltf-transform/core`/`functions`: scale normalization, display-stand removal, empty-mesh pruning, and `hw_*` / `td_*` node tagging.

---

## 3. Verified Manufacturer Reference CAD Models (5 Assets — CC BY 4.0)

| Asset ID | Local Path | Triangles | Size | Dimensions (mm) | Official Source STEP (`FrameworkComputer`) |
|---|---|---:|---:|---|---|
| `framework13_laptop` | `/models/chassis/framework13_laptop.glb` | 84,912 | 2,667 KB | `297 × 18 × 229` | https://github.com/FrameworkComputer/Framework-Laptop-13/blob/main/3D_CAD/FRAMEWORK_LAPTOP_13_3D_CAD.stp |
| `framework13_battery` | `/models/components/framework13_battery.glb` | 27,854 | 1,137 KB | `240 × 8 × 101` | https://github.com/FrameworkComputer/Framework-Laptop-13/blob/main/Battery/FWKNAQ9_G01_20210911.stp |
| `framework13_webcam` | `/models/components/framework13_webcam.glb` | 6,043 | 241 KB | `85 × 5 × 6` | https://github.com/FrameworkComputer/Framework-Laptop-13/blob/main/Webcam/FW_WEBCAM_MODULE.stp |
| `framework13_expansion_card` | `/models/components/framework13_expansion_card.glb` | 3,596 | 117 KB | `30 × 7 × 32` | https://github.com/FrameworkComputer/ExpansionCards/blob/main/Mechanical/Reference_Design/Expansion_Card_Reference.stp |
| `framework16_expansion_bay` | `/models/components/framework16_expansion_bay.glb` | 22,666 | 910 KB | `119 × 6 × 73` | https://github.com/FrameworkComputer/ExpansionBay/blob/main/Electrical/Dual_M.2_Adapter/FW_SSD_PCB_REF_DESIGN_0.stp |

*Honest WASM Boundary on `Framework_Laptop_16_Mainboard_3D.stp` (94 MB)*: Evaluated directly via `occt-import-js` (OpenCASCADE WASM). Because the 94 MB ECAD assembly contains 203 open sub-assemblies that exceed the 2 GB WASM heap (`0` triangles produced), it was excluded rather than fabricated. Instead, `framework13_laptop.glb` is paired with the 1:1 official `framework13_battery.glb` and the cavity-matched `laptop_board_business.glb` (`high-fidelity-reference-based`), while `framework16_expansion_bay.glb` is showcased cleanly in Component Library 360° macro inspection without being grafted into unrelated laptops.

---

## 4. Externally Authored PBR GLB Models (16 Assets — CC BY 4.0) & Reference/Educational GLBs (15 Assets)

- **16 Externally Authored PBR GLBs (`vinish.dev`, CC BY 4.0)**: `desktop_mid_tower`, `motherboard_atx`, `gpu_triple_fan`, `cpu_desktop`, `ram_ddr5`, `nvme_m2_2280`, `cooler_dual_tower`, `cooler_aio_240`, `psu_modular`, `sata_ssd_25`, `hdd_35`, `case_fan_120`, `wifi_pcie`, `laptop_business` (retained in manifest/archive), `laptop_gaming`, `laptop_ultrabook`.
- **3 Irregular-Contour Reference-Based Laptop Mainboards (`high-fidelity-reference-based`)**:
  - `laptop_board_business.glb` (`1,216` tris, `49 KB`) — Cavity-matched to the real Framework Laptop 13 internal bay with dark anodized keyboard EMI midframe shield, 4 Expansion Card rails, SO-DIMM/NVMe/Wi-Fi slots, and single-blower cutout.
  - `laptop_board_gaming.glb` (`1,292` tris, `57 KB`) — Native 16" gaming mainboard with twin blower cutouts, discrete mobile GPU + 6× GDDR6 VRAM, and dual M.2 NVMe bays (Framework 16 interposer removed).
  - `laptop_board_ultrabook.glb` (`1,084` tris, `41 KB`) — Compact 13.5" L-shaped HDI board paired with soldered LPDDR5X and M.2 2230 NVMe.
- **12 Educational Variant GLBs (`educational-approximation`)**: `laptop_internal_bay`, `cpu_desktop_pga`, `cpu_mobile_bga`, `ram_ddr5_bare`, `ram_ddr4`, `ram_sodimm`, `wifi_m2_2230`, `laptop_battery`, `laptop_cooling_dual`, `laptop_cooling_single`, `motherboard_matx`, `motherboard_itx`.

---

## 5. Studio HDRI, Workbench PBR Textures & Wikimedia Reference Photos

- **Studio HDRI**: `/public/env/studio_small_09_1k.hdr` (`1,615,248` bytes, `#?RADIANCE`) — Sergej Majboroda / [Poly Haven](https://polyhaven.com/a/studio_small_09), **CC0 1.0**.
- **Virtual Workbench PBR Textures**: `/public/textures/workbench/walnut_{diff,nor,rough}_1k.jpg` (`79 KB` / `20 KB` / `140 KB`) — [Poly Haven `american_walnut_veneer`](https://polyhaven.com/a/american_walnut_veneer), **CC0 1.0**.
- **12 Real Hardware Reference Photographs** (`/public/reference-photos/*.jpg`, verified JPEGs): `desktop_interior.jpg` (Bretwa, CC BY-SA 4.0), `desktop_rear.jpg` (Bretwa, CC BY-SA 4.0), `laptop_teardown.jpg` (Siarhei Besarab, CC BY-SA 4.0), `laptop_exterior.jpg` (NickW1129, CC0 1.0), `motherboard_atx.jpg` (PantheraLeo1359531, CC BY 4.0), `cpu_lga_top.jpg` & `cpu_lga_bottom.jpg` (Eric Gaba, CC BY-SA 4.0), `gpu_modern.jpg` (Geni, CC BY-SA 4.0), `ram_ddr5.jpg` (4300streetcar, CC BY 4.0), `nvme_ssd.jpg` (User5515, CC0 1.0), `psu_modular.jpg` (Project Kei, CC BY-SA 4.0), `hdd_internal.jpg` (Mk2010, CC BY 4.0).
