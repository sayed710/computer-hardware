# Assets, Provenance & Open Licenses — HardwareLab 3D

This document provides an **honest, verifiable provenance and licensing audit** of every 3D `.glb` asset, studio HDRI environment map, and real hardware reference photograph shipped in `HardwareLab 3D`.

---

## 1. Honest Asset Provenance Classification

| Asset Category | Storage Path | Source & Author | License | Quality Classification | Verified Manufacturer OEM Model? |
|---|---|---|---|---|---|
| **Studio HDRI Environment** (`studio_small_09_1k.hdr`) | `/public/env/studio_small_09_1k.hdr` | [Poly Haven](https://polyhaven.com/a/studio_small_09) (Sergej Majboroda) | **CC0 1.0 Public Domain** | Real Radiance `.hdr` IBL | N/A (Studio Environment) |
| **12 Real Hardware Reference Photographs** | `/public/reference-photos/*.jpg` | Wikimedia Commons (see Section 3) | **CC0 / CC BY 4.0 / CC BY-SA 4.0** | `isRealPhotograph: true` | Real photographed hardware |
| **26 Binary glTF 2.0 Hardware Models** (`.glb`) | `/public/models/{components,boards,chassis}/*.glb` | Internally authored parametric CAD-sculpted Three.js pipeline (`scripts/generateGlbAssets.ts`) | **Apache-2.0** (Project License) | `high-fidelity-internal` | **`null` (Not OEM CAD / Not Photogrammetry)** |
| **Procedural 5-Channel PBR Maps** | Runtime HTML5 Canvas (`src/three/textures.ts`) | Internally authored procedural generator | **Apache-2.0** | Multi-tier (`512px–2048px`) | N/A |

> **Transparency Statement**: No externally authored Blender/Sketchfab photogrammetry or OEM CAD `.glb` models are falsely claimed here. In this container environment, `blender` is not installed (`NOT_FOUND`) and the Sketchfab API v3 requires an authenticated token (`401 Unauthorized`). Rather than shipping unlicensed models or low-poly game placeholders, all 26 `.glb` models are accurately classified in `/public/models/manifest.json` (Schema v2.0.0) as `qualityClassification: "high-fidelity-internal"` with `verifiedManufacturerModel: null`.

---

## 2. Studio Environment HDRI (Real CC0 Asset)

- **File**: `/public/env/studio_small_09_1k.hdr` (1,615,248 bytes, verified `#?RADIANCE` header)
- **Source**: https://polyhaven.com/a/studio_small_09
- **Author**: Sergej Majboroda (Poly Haven)
- **License**: CC0 1.0 Universal (Public Domain Dedication) — https://creativecommons.org/publicdomain/zero/1.0/
- **Runtime Pipeline**: Loaded via `HDRLoader` + `THREE.PMREMGenerator.fromEquirectangular()` with a procedural softbox studio PMREM fallback for instant first-frame rendering and offline resilience.

---

## 3. Verified Real Hardware Reference Photographs (Wikimedia Commons)

All 12 photographs below are real hardware photographs downloaded into `/public/reference-photos/` and indexed in `/public/reference-photos/manifest.json` and `/src/data/referenceGallery.ts`:

| ID | Local File | Subject | Author | License | Source URL |
|---|---|---|---|---|---|
| `desktop_interior` | `/reference-photos/desktop_interior.jpg` | Open ATX Case Interior | Bretwa | CC BY-SA 4.0 | https://commons.wikimedia.org/wiki/File:ATX_computer_case_-_left_-_2018-05-18.jpg |
| `desktop_rear` | `/reference-photos/desktop_rear.jpg` | ATX Case Rear Panel | Bretwa | CC BY-SA 4.0 | https://commons.wikimedia.org/wiki/File:ATX_computer_case_-_back_-_2018-03-18.jpg |
| `laptop_teardown` | `/reference-photos/laptop_teardown.jpg` | Disassembled ThinkPad X220 Board | Siarhei Besarab | CC BY-SA 4.0 | https://commons.wikimedia.org/wiki/File:Disassembled_Lenovo_ThinkPad_X220_motherboard_without_keyboard_bezel.jpg |
| `laptop_exterior` | `/reference-photos/laptop_exterior.jpg` | Lenovo ThinkPad T470 Exterior | NickW1129 | CC0 1.0 | https://commons.wikimedia.org/wiki/File:Lenovo_ThinkPad_T470.jpg |
| `motherboard_atx` | `/reference-photos/motherboard_atx.jpg` | ASUS ROG Strix Z390-F ATX Board | PantheraLeo1359531 | CC BY 4.0 | https://commons.wikimedia.org/wiki/File:Asus-ROG-Strix-Z390-F-Gaming-Motherboard_20201120_DSC6025.jpg |
| `cpu_lga_top` | `/reference-photos/cpu_lga_top.jpg` | Intel Core i7-12700K LGA 1700 Top | Eric Gaba (Sting) | CC BY-SA 4.0 | https://commons.wikimedia.org/wiki/File:Intel_CPU_Core_i7_12700K_Alder_Lake_top.jpg |
| `cpu_lga_bottom` | `/reference-photos/cpu_lga_bottom.jpg` | Intel Core i7-6700K LGA Underside | Eric Gaba (Sting) | CC BY-SA 4.0 | https://commons.wikimedia.org/wiki/File:Intel_CPU_Core_i7_6700K_Skylake_bottom.jpg |
| `gpu_modern` | `/reference-photos/gpu_modern.jpg` | Sapphire Radeon RX 7900 XTX | Geni | CC BY-SA 4.0 | https://commons.wikimedia.org/wiki/File:Sapphire_AMD_Radeon_RX_7900_XTX.jpg |
| `ram_ddr5` | `/reference-photos/ram_ddr5.jpg` | SK Hynix Bare PCB DDR5 DIMM & SO-DIMM | 4300streetcar | CC BY 4.0 | https://commons.wikimedia.org/wiki/File:SK_Hynix_DDR5_form_factors.jpg |
| `nvme_ssd` | `/reference-photos/nvme_ssd.jpg` | 1TB M.2 2280 NVMe SSD | User5515 | CC0 1.0 | https://commons.wikimedia.org/wiki/File:1TB_2280_NVME_SSD.jpg |
| `psu_modular` | `/reference-photos/psu_modular.jpg` | Fully Modular ATX Power Supply | Project Kei | CC BY-SA 4.0 | https://commons.wikimedia.org/wiki/File:Full_modular_ATX_power_supply_unit.jpg |
| `hdd_internal` | `/reference-photos/hdd_internal.jpg` | Opened Mechanical HDD Platters & Actuator | Mk2010 | CC BY 4.0 | https://commons.wikimedia.org/wiki/File:Actuator_arm_assembly_of_a_hard_disk_drive.jpg |

---

## 4. 3D Hardware GLB Inventory (Manifest Schema v2.0.0)

- **Total Baked Assets**: 26 binary `.glb` files (`15,199 KB`, `249,078 triangles`)
- **Manifest**: `/public/models/manifest.json` (`schemaVersion: "2.0.0"`)
- **Teardown-Capable Models (`td_*` sub-layers)**:
  - `gpu_triple_fan.glb`: `td_gpu_backplate`, `td_gpu_pcb` (mirror silicon die + 12 GDDR6X VRAM ICs + VRM chokes), `td_gpu_heatsink` (copper coldplate + 36 aluminum fins + 4 heatpipes), `td_gpu_shroud` (3 axial fans)
  - `hdd_35.glb` *(Factory-Sealed — Educational Cutaway Only)*: `td_hdd_cover`, `td_hdd_platters` (dual mirror platters + spindle clamp), `td_hdd_actuator` (voice-coil magnet yoke + copper coil + E-block arm + R/W head), `td_hdd_pcb`
  - `cpu_desktop.glb` (LGA) & `cpu_desktop_pga.glb` (PGA 180-pin underside) *(Factory-Sealed IHS Cutaway)*: `td_cpu_ihs`, `td_cpu_die`
  - `ram_ddr5.glb` & `ram_ddr5_bare.glb`: `td_ram_spreader_l`, `td_ram_spreader_r`, `td_ram_spine`, `td_ram_pcb` (16 BGA DRAM ICs + central DDR5 PMIC)
  - `nvme_m2_2280.glb`: `td_nvme_shield`, `td_nvme_pcb`
- **All Other Models**: `cpu_mobile_bga.glb`, `ram_ddr4.glb`, `ram_sodimm.glb`, `sata_ssd_25.glb`, `psu_modular.glb`, `cooler_dual_tower.glb`, `cooler_aio_240.glb`, `case_fan_120.glb`, `wifi_m2_2230.glb`, `laptop_battery.glb`, `laptop_cooling_dual.glb`, `laptop_cooling_single.glb`, `motherboard_atx.glb`, `motherboard_matx.glb`, `motherboard_itx.glb`, `desktop_mid_tower.glb`, `laptop_business.glb`, `laptop_gaming.glb`, `laptop_ultrabook.glb`.
