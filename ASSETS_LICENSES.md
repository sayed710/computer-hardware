# Assets, Provenance & Open Licenses — HardwareLab 3D (Manifest v4.0.0)

This document provides an **honest, verifiable provenance and licensing audit** of every 3D `.glb` asset, studio HDRI environment map, PBR workbench texture set, and real hardware reference photograph shipped in `HardwareLab 3D` (Manifest Schema `v4.0.0`).

All **33 bundled GLB files** (`370,411` triangles, `17.49 MB` total) pass the official **Khronos `gltf-validator`** with **`0` errors and `0` warnings**.

---

## 1. Multi-Provider Asset Provenance Summary (5-Tier Honest Classification)

| Quality Classification | Count | Storage Path | Source & Author | License | Verified Manufacturer OEM Model? |
|---|---:|---|---|---|---|
| **`verified-manufacturer-reference`** | **2** | `/public/models/components/framework*.glb` | [Framework Computer Inc.](https://github.com/FrameworkComputer) official STEP CAD (converted via `occt-import-js` + `@gltf-transform` + `MeshoptSimplifier`) | **CC BY 4.0** | **Yes** (`Framework Laptop 13 Battery Pack (FWKNAQ9_G01)`, `Framework Laptop 16 Expansion Bay Dual M.2 Reference Design`) |
| **`high-quality-external`** | **16** | `/public/models/{chassis,boards,components}/*.glb` | [vinish.dev Free 3D Models](https://vinish.dev/free-3d-models/pc-parts) (`vinish.dev`) | **CC BY 4.0** | **`null`** (Generic Realistic Hardware — Not OEM CAD) |
| **`high-fidelity-reference-based`** | **3** | `/public/models/boards/laptop_board_*.glb` | HardwareLab 3D Project (`scripts/convertFrameworkCad.ts` referencing Framework 13/16 & HP OMEN 16 teardown topology) | **MIT (Project-Authored)** | **`null`** (Reference-Based Irregular Laptop Mainboards) |
| **`educational-approximation`** | **12** | `/public/models/{chassis,boards,components}/*.glb` | HardwareLab 3D CAD Pipeline (`scripts/generateGlbAssets.ts`) | **CC0-1.0 / MIT (Project-Authored)** | **`null`** (Educational Specialized Variants) |
| **Studio HDRI Environment** | **1** | `/public/env/studio_small_09_1k.hdr` | [Poly Haven](https://polyhaven.com/a/studio_small_09) (Sergej Majboroda) | **CC0 1.0 Public Domain** | N/A (Studio Environment) |
| **Virtual Workbench Wood PBR Maps** | **3** | `/public/textures/workbench/walnut_*_1k.jpg` | [Poly Haven](https://polyhaven.com/a/american_walnut_veneer) (`american_walnut_veneer`, optimized with `sharp`) | **CC0 1.0 Public Domain** | N/A (Workbench Material) |
| **Real Hardware Reference Photographs** | **12** | `/public/reference-photos/*.jpg` | Wikimedia Commons (see Section 5) | **CC0 / CC BY 4.0 / CC BY-SA 4.0** | Real photographed hardware (`isRealPhotograph: true`) |

> **CC BY 4.0 Attribution Notices**:
> 1. **Framework Computer Inc.**: `framework13_battery.glb` and `framework16_expansion_bay.glb` are derived directly from official STEP CAD files published by **Framework Computer Inc.** under **Creative Commons Attribution 4.0 International (CC BY 4.0)** — https://creativecommons.org/licenses/by/4.0/. Cloud-only conversions applied (zero Blender): OpenCASCADE WASM tessellation (`occt-import-js`), decimeter scale normalization (`1 unit = 100mm`), outer shrink-wrap film removal on the battery pack to expose the 4 contoured Li-Po cells & BMS PCB, `MeshoptSimplifier` decimation, linear PBR material assignment, and `gltf-validator` verification.
> 2. **vinish.dev**: The 16 externally authored PBR GLB models listed in Section 3 are created by **vinish.dev** under **CC BY 4.0**. Modifications applied strictly via `@gltf-transform/core`/`functions`: scale normalization, retail display-stand removal, empty-mesh pruning (`EMPTY_ENTITY` remediation), and `hw_*` / `td_*` node tagging.

---

## 2. Verified Manufacturer Reference CAD Models (2 Assets — `verified-manufacturer-reference`, CC BY 4.0)

| Asset ID | Local Path | Triangles | Size | Dimensions (mm) | Official Source STEP (`FrameworkComputer`) |
|---|---|---:|---:|---|---|
| `framework13_battery` | `/models/components/framework13_battery.glb` | 27,854 | 1,137 KB | `240 × 8 × 101` | https://github.com/FrameworkComputer/Framework-Laptop-13/blob/main/Battery/FWKNAQ9_G01_20210911.stp |
| `framework16_expansion_bay` | `/models/components/framework16_expansion_bay.glb` | 22,666 | 910 KB | `119 × 6 × 73` | https://github.com/FrameworkComputer/ExpansionBay/blob/main/Electrical/Dual_M.2_Adapter/FW_SSD_PCB_REF_DESIGN_0.stp |

*Note on `Framework_Laptop_16_Mainboard_3D.stp` (94 MB)*: Evaluated directly via `occt-import-js` (OpenCASCADE WASM). Because the 94 MB ECAD assembly contains 203 open sub-assemblies that exhaust the 2 GB WASM B-Rep tessellation heap (returning 0 triangles), it was honestly excluded rather than fabricated, and replaced with the verified Framework 13 Battery + Framework 16 Expansion Bay Dual-SSD STEP assemblies paired with 3 distinct irregular-contour OEM-reference laptop mainboards (`high-fidelity-reference-based`).

---

## 3. Externally Authored PBR GLB Models (16 Assets — `high-quality-external`, CC BY 4.0)

| Asset ID | Local Path | Triangles | Size | Source URL (`vinish.dev`) | Key Modifications / Notes |
|---|---|---:|---:|---|---|
| `desktop_mid_tower` | `/models/chassis/desktop_mid_tower.glb` | 32,616 | 1,733 KB | https://vinish-models.pages.dev/pc-parts/pc-case.glb | Normalized scale; tagged `hw_pc_case_shell`, `hw_pc_case_panel`, `hw_pc_case_fans` (`Front_Fan_1..3`, `Rear_Fan`). |
| `motherboard_atx` | `/models/boards/motherboard_atx.glb` | 37,346 | 1,382 KB | https://vinish-models.pages.dev/computers/motherboard.glb | Embedded PCB silkscreen & traces preserved; 10 semantic clickable/label zones overlaid in Motherboard Explorer. |
| `gpu_triple_fan` | `/models/components/gpu_triple_fan.glb` | 11,258 | 435 KB | https://vinish-models.pages.dev/computers/graphics-card.glb | Stripped retail acrylic stand; 3 axial fans (`Fan_1..3`) exposed as animation & teardown nodes. |
| `cpu_desktop` | `/models/components/cpu_desktop.glb` | 426 | 125 KB | https://vinish-models.pages.dev/pc-parts/desktop-processor.glb | Stripped retail clamshell tray & lid; pruned empty mesh nodes (`0` glTF-validator errors). |
| `ram_ddr5` | `/models/components/ram_ddr5.glb` | 2,341 | 95 KB | https://vinish-models.pages.dev/pc-parts/ram-kit.glb | Stripped clear display stand & pruned empty mesh node (`0` glTF-validator errors); dual sticks separable. |
| `nvme_m2_2280` | `/models/components/nvme_m2_2280.glb` | 1,550 | 124 KB | https://vinish-models.pages.dev/pc-parts/nvme-ssd.glb | Heatsink aligned directly onto PCB (`td_nvme_shield`, `td_nvme_pcb`) for interactive teardown. |
| `cooler_dual_tower` | `/models/components/cooler_dual_tower.glb` | 16,016 | 657 KB | https://vinish-models.pages.dev/computers/cpu-cooler.glb | Copper coldplate, 5 copper heatpipes, fin stack, separate `Fan` rotor node. |
| `cooler_aio_240` | `/models/components/cooler_aio_240.glb` | 18,146 | 833 KB | https://vinish-models.pages.dev/pc-parts/aio-liquid-cooler.glb | 240mm radiator, `Fan_1` & `Fan_2` nodes, sleeved tubing, circular pump coldplate. |
| `psu_modular` | `/models/components/psu_modular.glb` | 20,558 | 948 KB | https://vinish-models.pages.dev/pc-parts/power-supply.glb | Modular enclosure, chrome fan grille, internal `Fan` rotor, rear switch & flat cables. |
| `sata_ssd_25` | `/models/components/sata_ssd_25.glb` | 977 | 43 KB | https://vinish-models.pages.dev/pc-parts/sata-ssd.glb | Brushed clearcoat 2.5" enclosure with L-keyed SATA data & power ports. |
| `hdd_35` | `/models/components/hdd_35.glb` | 6,239 | 250 KB | https://vinish-models.pages.dev/pc-parts/hard-disk-drive.glb | Top cover aligned closed by default; separable `td_hdd_cover`, `td_hdd_platters`, `td_hdd_actuator` for cutaway. |
| `case_fan_120` | `/models/components/case_fan_120.glb` | 6,230 | 291 KB | https://vinish-models.pages.dev/pc-parts/rgb-case-fan.glb | 120mm PWM/ARGB fan with curved translucent `Rotor` and attached leads. |
| `wifi_pcie` | `/models/components/wifi_pcie.glb` | 3,695 | 192 KB | https://vinish-models.pages.dev/pc-parts/pcie-wifi-card.glb | PCIe x1 wireless card with black heatsink, bracket, and articulated `Antenna_1` / `Antenna_2`. |
| `laptop_business` | `/models/chassis/laptop_business.glb` | 34,633 | 1,556 KB | https://vinish-models.pages.dev/laptops/business-laptop.glb | Articulated `hw_laptop_lid_pivot` hinge, keyboard + pointing stick, touchpad, fingerprint reader, side I/O. |
| `laptop_gaming` | `/models/chassis/laptop_gaming.glb` | 37,631 | 1,904 KB | https://vinish-models.pages.dev/laptops/gaming-laptop.glb | 16-inch performance chassis, full RGB keyboard + numpad, rear vents, articulated display hinge. |
| `laptop_ultrabook` | `/models/chassis/laptop_ultrabook.glb` | 21,159 | 979 KB | https://vinish-models.pages.dev/laptops/thin-laptop.glb | 13.5-inch brushed silver aluminum ultrabook with glass touchpad and articulated lid. |

---

## 4. Reference-Based Laptop Boards (3) & Educational Variant GLBs (12)

- **3 Irregular-Contour OEM-Reference Laptop Mainboards (`high-fidelity-reference-based`, `scripts/convertFrameworkCad.ts`)**:
  - `laptop_board_gaming.glb` (1,304 tris, 57 KB) — 16-inch twin-blower cutout mainboard (HP OMEN 16 / Framework 16 class) with discrete mobile GPU die + 6× GDDR6 VRAM packages, 10-phase VRM, Expansion Bay interposer header, right I/O daughterboard, ZIF ribbons, and stereo speakers.
  - `laptop_board_business.glb` (1,208 tris, 49 KB) — 14-inch asymmetric modular business mainboard (Framework Laptop 13 class) with single-blower cutout, 4 modular USB-C expansion receptacles, 7-phase VRM, dual EMI shields, CMOS battery, and SO-DIMM retention clips.
  - `laptop_board_ultrabook.glb` (1,096 tris, 42 KB) — 13.5-inch compact L-shaped HDI logic board paired with soldered LPDDR5X packages and M.2 2230 NVMe bay.
- **12 Project-Authored Educational Variant GLBs (`educational-approximation`)**:
  - `laptop_internal_bay.glb` (bottom service cover), `cpu_desktop_pga.glb`, `cpu_mobile_bga.glb`, `ram_ddr5_bare.glb`, `ram_ddr4.glb`, `ram_sodimm.glb`, `wifi_m2_2230.glb`, `laptop_battery.glb` (fallback archive), `laptop_cooling_dual.glb`, `laptop_cooling_single.glb`, `motherboard_matx.glb`, `motherboard_itx.glb`.

---

## 5. Studio HDRI, Workbench PBR Textures & Wikimedia Reference Photos

- **Studio HDRI**: `/public/env/studio_small_09_1k.hdr` (`1,615,248` bytes, `#?RADIANCE` verified) — Sergej Majboroda / [Poly Haven](https://polyhaven.com/a/studio_small_09), **CC0 1.0**.
- **Virtual Workbench PBR Textures**: `/public/textures/workbench/walnut_{diff,nor,rough}_1k.jpg` (`79 KB` / `20 KB` / `140 KB`, optimized via `sharp`) — [Poly Haven `american_walnut_veneer`](https://polyhaven.com/a/american_walnut_veneer), **CC0 1.0**.
- **12 Real Hardware Reference Photographs** (`/public/reference-photos/*.jpg`, verified JPEG binaries):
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
