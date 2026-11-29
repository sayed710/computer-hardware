# Assets, Provenance & Open Licenses — HardwareLab 3D

This document provides an **honest, verifiable provenance and licensing audit** of every 3D `.glb` asset, studio HDRI environment map, and real hardware reference photograph shipped in `HardwareLab 3D` (Manifest Schema `v3.0.0`).

---

## 1. Hybrid Asset Provenance Summary

| Asset Category | Storage Path | Source & Author | License | Quality Classification | Verified Manufacturer OEM Model? |
|---|---|---|---|---|---|
| **16 Externally Authored PBR GLB Hardware Models** | `/public/models/{chassis,boards,components}/*.glb` | [vinish.dev Free 3D Models](https://vinish.dev/free-3d-models/pc-parts) (`vinish.dev`) | **CC BY 4.0** | `high-fidelity-external` (`preserveEmbeddedMaterials: true`) | **`null` (Generic Realistic Hardware — Not OEM CAD)** |
| **12 Project-Authored CAD GLB Hardware Models** | `/public/models/{chassis,boards,components}/*.glb` | Internally authored Three.js CAD pipeline (`scripts/generateGlbAssets.ts`, `scripts/integrateExternalGlbs.ts`) | **CC0-1.0 / MIT (Project-Authored)** | `high-fidelity-internal` | **`null` (Educational CAD Approximation)** |
| **Studio HDRI Environment** (`studio_small_09_1k.hdr`) | `/public/env/studio_small_09_1k.hdr` | [Poly Haven](https://polyhaven.com/a/studio_small_09) (Sergej Majboroda) | **CC0 1.0 Public Domain** | Real Radiance `.hdr` IBL | N/A (Studio Environment) |
| **12 Real Hardware Reference Photographs** | `/public/reference-photos/*.jpg` | Wikimedia Commons (see Section 4) | **CC0 / CC BY 4.0 / CC BY-SA 4.0** | `isRealPhotograph: true` | Real photographed hardware |

> **CC BY 4.0 Attribution Notice**: The 16 externally authored 3D hardware models listed in Section 2 are created by **vinish.dev** and licensed under the **Creative Commons Attribution 4.0 International License (CC BY 4.0)** — https://creativecommons.org/licenses/by/4.0/. Modifications applied strictly via browser/Node glTF tooling (`@gltf-transform/core`, no Blender): meter-to-decimeter scale normalization (`1 scene unit = 100mm`), retail display-stand removal, stable `hw_*` / `td_*` node tagging, and local redistribution bundling in `/public/models/`.

---

## 2. Externally Authored PBR GLB Models (16 Assets — `high-fidelity-external`, CC BY 4.0)

| Asset ID | Local Path | Triangles | Size | Source URL (`vinish.dev`) | Key Modifications / Notes |
|---|---|---:|---:|---|---|
| `desktop_mid_tower` | `/models/chassis/desktop_mid_tower.glb` | 32,616 | 1,733 KB | https://vinish-models.pages.dev/pc-parts/pc-case.glb | Normalized scale; tagged `hw_pc_case_shell`, `hw_pc_case_panel`, `hw_pc_case_fans` (`Front_Fan_1..3`, `Rear_Fan`). |
| `motherboard_atx` | `/models/boards/motherboard_atx.glb` | 37,346 | 1,382 KB | https://vinish-models.pages.dev/computers/motherboard.glb | Embedded PCB silkscreen & traces preserved; 10 semantic clickable/label zones overlaid in Motherboard Explorer. |
| `gpu_triple_fan` | `/models/components/gpu_triple_fan.glb` | 11,258 | 435 KB | https://vinish-models.pages.dev/computers/graphics-card.glb | Stripped retail acrylic stand; 3 axial fans (`Fan_1..3`) exposed as animation & teardown nodes. |
| `cpu_desktop` | `/models/components/cpu_desktop.glb` | 426 | 150 KB | https://vinish-models.pages.dev/pc-parts/desktop-processor.glb | Stripped retail plastic clamshell tray & lid; solid sealed LGA package. |
| `ram_ddr5` | `/models/components/ram_ddr5.glb` | 2,341 | 118 KB | https://vinish-models.pages.dev/pc-parts/ram-kit.glb | Stripped clear display stand; dual sticks (`Ram_Stick_1`, `Ram_Stick_2`) separable in teardown. |
| `nvme_m2_2280` | `/models/components/nvme_m2_2280.glb` | 1,550 | 124 KB | https://vinish-models.pages.dev/pc-parts/nvme-ssd.glb | Heatsink aligned directly onto PCB (`td_nvme_shield`, `td_nvme_pcb`) for interactive teardown. |
| `cooler_dual_tower` | `/models/components/cooler_dual_tower.glb` | 16,016 | 657 KB | https://vinish-models.pages.dev/computers/cpu-cooler.glb | Copper coldplate, 5 copper heatpipes, fin stack, separate `Fan` rotor node. |
| `cooler_aio_240` | `/models/components/cooler_aio_240.glb` | 18,146 | 833 KB | https://vinish-models.pages.dev/pc-parts/aio-liquid-cooler.glb | 240mm radiator, `Fan_1` & `Fan_2` nodes, sleeved tubing, circular pump coldplate. |
| `psu_modular` | `/models/components/psu_modular.glb` | 20,558 | 948 KB | https://vinish-models.pages.dev/pc-parts/power-supply.glb | Modular enclosure, chrome fan grille, internal `Fan` rotor, rear switch & flat cables. |
| `sata_ssd_25` | `/models/components/sata_ssd_25.glb` | 977 | 43 KB | https://vinish-models.pages.dev/pc-parts/sata-ssd.glb | Brushed clearcoat 2.5" enclosure with L-keyed SATA data & power ports. |
| `hdd_35` | `/models/components/hdd_35.glb` | 6,239 | 250 KB | https://vinish-models.pages.dev/pc-parts/hard-disk-drive.glb | Top cover aligned closed by default; separable `td_hdd_cover`, `td_hdd_platters`, `td_hdd_actuator` for cutaway. |
| `case_fan_120` | `/models/components/case_fan_120.glb` | 6,230 | 291 KB | https://vinish-models.pages.dev/pc-parts/rgb-case-fan.glb | 120mm PWM/ARGB fan with curved translucent `Rotor` and attached leads. |
| `wifi_pcie` | `/models/components/wifi_pcie.glb` | 3,695 | 192 KB | https://vinish-models.pages.dev/pc-parts/pcie-wifi-card.glb | PCIe x1 wireless card with black heatsink, bracket, and articulated `Antenna_1` / `Antenna_2`. |
| `laptop_business` | `/models/chassis/laptop_business.glb` | 34,633 | 1,556 KB | https://vinish-models.pages.dev/laptops/business-laptop.glb | Articulated `hw_laptop_lid_pivot` hinge, sculpted keyboard + pointing stick, touchpad, fingerprint reader, side I/O. |
| `laptop_gaming` | `/models/chassis/laptop_gaming.glb` | 37,631 | 1,904 KB | https://vinish-models.pages.dev/laptops/gaming-laptop.glb | 16-inch performance chassis, full RGB keyboard + numpad, rear vents, articulated display hinge. |
| `laptop_ultrabook` | `/models/chassis/laptop_ultrabook.glb` | 21,159 | 979 KB | https://vinish-models.pages.dev/laptops/thin-laptop.glb | 13.5-inch brushed silver aluminum ultrabook with glass touchpad and articulated lid. |

---

## 3. Project-Authored Internal CAD GLB Models (12 Assets — `high-fidelity-internal`)

Retained for specialized variants and internal laptop service teardown not available in free direct-download external libraries:

- **`laptop_internal_bay.glb`** (3,700 tris) — Internal laptop system board, ZIF ribbon cables, and removable bottom service cover paired cleanly underneath the external `laptop_business` / `laptop_gaming` / `laptop_ultrabook` clamshells when bottom cover is removed or exploded.
- **CPU Package Variants**: `cpu_desktop_pga.glb` (PGA 180-pin underside + liftable IHS), `cpu_mobile_bga.glb` (exposed dual-die mobile SoC).
- **RAM Form-Factor & Bare-PCB Variants**: `ram_ddr5_bare.glb` (exposed DRAM ICs + PMIC), `ram_ddr4.glb` (separable heatspreaders), `ram_sodimm.glb` (laptop 262-pin SO-DIMM).
- **Laptop Service Components**: `wifi_m2_2230.glb`, `laptop_battery.glb`, `laptop_cooling_dual.glb`, `laptop_cooling_single.glb`.
- **Additional Motherboard Form Factors**: `motherboard_matx.glb`, `motherboard_itx.glb`.

Total Manifest `v3.0.0`: **28 binary `.glb` assets** (`321,001 triangles`, `15,762 KB`).

---

## 4. Studio HDRI & Verified Wikimedia Commons Reference Photographs

- **Studio HDRI**: `/public/env/studio_small_09_1k.hdr` (`1,615,248` bytes, `#?RADIANCE` verified) — Sergej Majboroda / [Poly Haven](https://polyhaven.com/a/studio_small_09), **CC0 1.0**.
- **12 Real Hardware Reference Photographs** (`/public/reference-photos/*.jpg`, verified JPEG binaries with interactive annotated hotspots in `ReferenceGalleryModal.tsx`):
  1. `desktop_interior.jpg` — Bretwa (`CC BY-SA 4.0`)
  2. `desktop_rear.jpg` — Bretwa (`CC BY-SA 4.0`)
  3. `laptop_teardown.jpg` — Siarhei Besarab (`CC BY-SA 4.0`)
  4. `laptop_exterior.jpg` — NickW1129 (`CC0 1.0`)
  5. `motherboard_atx.jpg` — PantheraLeo1359531 (`CC BY 4.0`)
  6. `cpu_lga_top.jpg` — Eric Gaba (`CC BY-SA 4.0`)
  7. `cpu_lga_bottom.jpg` — Eric Gaba (`CC BY-SA 4.0`)
  8. `gpu_modern.jpg` — Geni (`CC BY-SA 4.0`)
  9. `ram_ddr5.jpg` — 4300streetcar (`CC BY 4.0`)
  10. `nvme_ssd.jpg` — User5515 (`CC0 1.0`)
  11. `psu_modular.jpg` — Project Kei (`CC BY-SA 4.0`)
  12. `hdd_internal.jpg` — Mk2010 (`CC BY 4.0`)

---

## 5. Evaluated & Rejected External Sources

- **Grab3D CC0 Hardware Models**: Rejected after visual inspection — stylized/pastel/cartoonish aesthetic (pink GPU fans, pastel motherboard/laptop), unsuitable for realistic IT education.
- **Sketchfab `493991ea5fe64a67b084bc0b1710cb08` (Photo_Max Framework Laptop Scan)**: Rejected — single fused 731K-face photogrammetry scan with low surface fidelity and no separable components.
- **Sketchfab `7cf383ddfe9047f89435b4fc2a6e1053` (Carnars, 3.64M faces) & `1a24273417534f69afa0f7c62b643ffc` (Yolala3D, 1.04M faces)**: Require authenticated Sketchfab account login for manual download and exceed real-time WebGL browser polygon budgets without offline decimation.
