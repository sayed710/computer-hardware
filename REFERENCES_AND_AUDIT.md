# Technical Audit, Verification Report & Asset Acquisition Record

This audit records both the **Framework Laptop 13 Focused Reference Pilot** (preserved intact) and the **Direct Professional Desktop Asset Acquisition & Integration** milestone (`Jacob-Baker-Git/CustomPc` commit `d2eea8451924634aeb8e1af41b12a41d0aa9790c`, independently license-verified via official Sketchfab v3 API).

---

## 1. Direct Professional Desktop Asset Acquisition Summary

All 9 GLB candidates hosted in `Jacob-Baker-Git/CustomPc` were downloaded directly to a temporary staging directory, cryptographically hashed (SHA-256), validated with Khronos `gltf-validator`, independently verified via `https://api.sketchfab.com/v3/models/<uid>` (`isDownloadable: true`, `CC BY 4.0`), and visually evaluated from front and back studio renders before any production integration.

### Accepted & Upgraded Production Assets (7 GLBs)
1. **`chassis/desktop_mid_tower.glb`** — **Fractal Design Meshify C** (`MUSHROOM_BUILDS`, CC BY 4.0) + 3× embedded 120mm fans (`kusuma844`, CC BY 4.0). `12.26 MB -> 2.22 MB` via `EXT_meshopt_compression` (`228,675` tris, `403×457×216 mm`, separate `hw_pc_case_panel` tempered glass side panel).
2. **`boards/motherboard_atx.glb`** — **ASUS ROG Strix B550-F Gaming** ATX AM4/DDR4 (`MUSHROOM_BUILDS`, CC BY 4.0). `8.07 MB -> 7.13 MB`, `774k -> 366,415` tris via selective `MeshoptSimplifier` on underside solder dots (`Object_33`) & plastic headers only; preserved all 27 embedded WebP PBR maps and fixed the 1 upstream `MESH_PRIMITIVE_GENERATED_TANGENT_SPACE` warning (`errs=0, warns=0`).
3. **`components/gpu_triple_fan.glb`** — **NVIDIA GeForce RTX 3080 Founders Edition** (`samuelsurovic`, CC BY 4.0). `105,530` tris, `1,842 KB`, 3× active 1024px WebP PBR maps, modular teardown layers (`td_gpu_backplate`, `td_gpu_pcb`, `td_gpu_heatsink`, `td_gpu_shroud`, `Fan_1`, `Fan_2`), horizontal desktop alignment with rear I/O bracket & `12_pin` power connector.
4. **`components/ram_ddr4.glb`** — **Corsair Vengeance RGB Pro DDR4** (`Nouraiz`, CC BY 4.0). `36,622` tris, `1,396 KB`, assembled into a matched dual-channel 2-stick kit at exact 20mm DIMM A2/B2 pitch (`133.35 mm` JEDEC length) with separable teardown layers.
5. **`components/nvme_m2_2280.glb`** — **Samsung 990 Pro 1TB M.2 2280 NVMe SSD** (`lime.ball.animations.official`, CC BY 4.0). `2,038` tris, `422 KB`, 4× 1024px WebP PBR maps, exact `80.0×2.2×22.2 mm` M.2 2280 scale.
6. **`components/case_fan_120.glb`** — **120mm Axial Computer Fan** (`kusuma844`, CC BY 4.0). `4,755` tris, `174 KB`, `120×120×25.8 mm`, calibrated satin PBT frame/rotor and centered `Rotor` pivot.
7. **`components/cpu_desktop.glb`** — **Intel LGA Desktop Processor** (`apleesee`, CC BY 4.0). `426` tris, `235 KB`, 5× 1024px WebP PBR maps, `37.5×37.5 mm`. **Platform Compatibility Rule**: Visual underside inspection confirmed Intel LGA gold contact pads + dual alignment notches; therefore it is kept exclusively as the **Component Library LGA variant**, while the **ASUS ROG Strix B550-F Gaming (AM4)** Desktop Explorer mounts the compatible **AM4 PGA CPU** (`cpu_desktop_pga.glb`) + **DDR4 RAM** (`ram_ddr4.glb`).

### Rejected Candidates (2 GLBs — Retained Superior Existing Assets)
- **`psu.glb`** (`Groovex` / `dhafintaufiqi21`, CC BY 4.0): Floating stray mesh polygon above top-rear corner, cubic non-ATX aspect ratio, zero PBR textures, cartoonish extruded `"POWER SUPPLY UNIT"` text. Retained existing `psu_modular.glb` (`vinish.dev`, `20,558` tris, PBR maps).
- **`cooler.glb`** (`Denzerru`, CC BY 4.0): Untextured blown-out flat white radiator with no fin geometry, simplistic white cylinder pump with `256×256` sticker, pitch-black untextured fans. Retained existing `cooler_dual_tower.glb` and `cooler_aio_240.glb` (`vinish.dev`).

---

## 2. Framework Laptop 13 Reference Pilot & Immersive Lab Upgrades

- **Official Framework Laptop 13 OEM CAD preserved intact**: CNC chassis (`framework13_laptop.glb`, `86,276` tris, `3,469 KB`) + 1:1 Li-Po battery (`framework13_battery.glb`, `27,858` tris, `1,139 KB`).
- **Upgraded DXF-Derived Laptop Internals (`high-fidelity-reference-based`, NOT OEM 3D STEP)**:
  - `boards/laptop_board_business.glb` (`4,432` tris, `239 KB`, `sha256=2bffbab06527`): added silicone blue VRM thermal pad strips, orange polyimide FFC ribbons with blue pull-tabs, 40-pin eDP connector bail, and gold-plated inspection test pads.
  - `components/laptop_cooling_single.glb` (`5,748` tris, `347 KB`, `sha256=aaea8a4d9abe`): separated centered `fw13_blower_impeller` rotor group (hub + 48 forward-curved blades) for live spin animation around the exact hub axis, plus VRM thermal pad and copper solder collar.
- **Immersive Inspection & Practical Repair Enhancements**:
  - **Distinct Power & Data Connectors**: split desktop cabling into 4 selectable, documented components (`atx_24pin`, `eps_8pin`, `pcie_gpu_power`, `sata_data`) so 8-pin EPS CPU and 12-pin RTX 3080 FE GPU cables are never mislabeled as 24-pin ATX.
  - **Mutually Exclusive Manifest Summary**: `public/models/manifest.json` now records non-overlapping `classificationCounts` (`5 + 17 + 4 + 10 = 36`, totaling `1,120,407` tris / `30.27 MB`, `0` gltf-validator errors/warnings).
  - **Isolated Auto-Framing & Zen Mode**: isolated 3D inspection computes true bounding-box camera distance (~68% viewport coverage) with dynamic `minDistance`, and Explorer adds **Zen / Unobstructed Inspection Mode** (`F` shortcut) hiding all overlays.
  - **ESD Workbench Physical Disassembly**: both **Laptop Repair** and **PC Builder (Assemble + Disassemble & Service Mode)** place removed parts physically onto resting slots on the anti-static ESD mat for 360° isolated inspection while strictly enforcing safety prerequisites (battery disconnect hazard gate, PSU power-off & cable removal order, AM4/DDR4 BIOS accuracy).
  - **Conceptual Flow Visualizations**: toggleable directional **Data Flow**, **Power Flow**, and **Cooling Flow** overlays across Desktop, Laptop, and Motherboard scenes with explicit legends stating they are conceptual educational diagrams (not CFD or live electrical telemetry).
- **CI `browser-smoke` stability**: Preserved direct `./node_modules/.bin/vite` spawning, `timeout-minutes: 10`, clean `SIGKILL` shutdown, expanded to 8 end-to-end suites (including full 10-step Laptop Repair hazard gate, Desktop Disassembly ESD tray, Zen/flow toggles, isolated auto-framing, and missing-asset fallback detection) with `0` console/page/HTTP errors.

---

## 3. Supplementary Sketchfab Candidates — Authorized Metadata Audit & Consolidated Manual Download List

All 7 supplementary Sketchfab candidates were verified via official read-only Sketchfab v3 API metadata (`https://api.sketchfab.com/v3/models/<uid>`) without any authentication bypass. All 7 are officially `isDownloadable: true` under **CC BY 4.0**, but Sketchfab requires an authenticated account session to fetch the archive.

| Priority | Hardware & Sketchfab Model | Creator | License | Faces | Verdict & Notes | Sketchfab URL | Target Drop Path |
|---|---|---|---|---:|---|---|---|
| **Optional (Medium)** | **TEAMGROUP T-FORCE DELTA DDR5/DDR4 RAM** | `PolyDavid` | CC BY 4.0 | 18,743 | Clean low-poly candidate if you want to upgrade the Component Library `ram_ddr5` variant beyond `vinish.dev` (DDR4 is already upgraded to Corsair Vengeance RGB Pro). | https://sketchfab.com/3d-models/teamgroup-t-force-delta-ddr5-ddr4-ram-7b5f3d1601b94e4c92a75f9f607d0a34 | `/public/models/components/ram_ddr5.glb` |
| **Optional (Low)** | **NVME SSD 2280** | `tristandavind` | CC BY 4.0 | 20,031 | Bare-chip M.2 2280 alternative (already upgraded `nvme_m2_2280.glb` with Samsung 990 Pro 1TB PBR textures). | https://sketchfab.com/3d-models/nvme-ssd-2280-c9c8c5e3a4664a3e94910e58c5695b3d | Optional bare NVMe variant |
| **Optional (Low — Heavy)** | **Custom Gaming PC** (`i7-10700K / Z590 / RTX 2060`) | `Yolala3d` | CC BY 4.0 | 1,033,893 | Full Intel Z590 showcase PC; >1M faces requires substantial browser-safe decimation (`meshoptimizer`). | https://sketchfab.com/3d-models/custom-gaming-pc-752748b43412474fb6e6514358a5813f | Optional alternate Intel desktop showcase |
| **Optional (Low — Heavy)** | **MotherBoard + Components** (`ASUS Z370-E / i7-9700K`) | `DanielCardonaArt` | CC BY 4.0 | 82,199 | Alternate Intel LGA1151 board + cooler bundle (already upgraded ATX board to ASUS ROG Strix B550-F Gaming). | https://sketchfab.com/3d-models/motherboard-components-300e1780f6854837959712c9d7e0cf1b | Optional Intel ATX board variant |
| **Not Recommended (WebGL Budget)** | **Gaming computer** (`Z690 / RTX 3090 / O11 Dynamic`) | `carnars` | CC BY 4.0 | 3,641,690 | 3.64M faces with packed Blender textures; far exceeds interactive WebGL frame budget without heavy offline retopology. | https://sketchfab.com/3d-models/gaming-computer-64f47e6c959b49588995df4c7e42343b | Not recommended for real-time WebGL |
| **Not Recommended (WebGL Budget)** | **PCB NVIDIA RTX 4090 Graphic Card** | `damongraphics` | CC BY 4.0 | 5,863,347 | 5.86M faces; macro PCB reference only after aggressive multi-stage decimation. | https://sketchfab.com/3d-models/pcb-nvidia-rtx-4090-graphic-card-a43191d1c8754a97969f8f191670096a | Not recommended without offline decimation |
| **Not Recommended (Low-Quality Scan)** | **FrameWork Laptop mainboard and internals** | `Photo_Max` | CC BY 4.0 | 731,123 | Creator explicitly describes it as *"A quick and low-quality scan of the insides of an intel i5-1135g7 equipped FrameWork laptop"*. Existing official Framework CAD + DXF-derived mainboard is far cleaner and interactive. | https://sketchfab.com/3d-models/framework-laptop-mainboard-and-internals-b328640b24764c979873d01941276765 | Not recommended for interactive teardown |

---

## 4. Remaining Honest Visual Limitations

- **AM4 PGA Desktop CPU (`cpu_desktop_pga.glb`)**: Retained as an `educational-approximation` inside the ASUS ROG Strix B550-F Gaming desktop scene to maintain strict AM4 socket compatibility (rather than mounting the incompatible Intel LGA `cpu_desktop.glb`). In assembled view it sits beneath the CPU cooler; in exploded view it cleanly shows the AM4 PGA pin grid and IHS.
- **CPU Coolers & PSU**: Retained `vinish.dev` CC BY 4.0 models (`cooler_dual_tower.glb`, `cooler_aio_240.glb`, `psu_modular.glb`) because both CustomPc candidates (`cooler.glb`, `psu.glb`) failed visual quality inspection.
- **Motherboard `motherboard_atx.glb` Payload**: Retains 27 embedded WebP PBR maps and `366,415` triangles (`7.13 MB`) to preserve full ASUS ROG Strix B550-F Gaming silkscreen and component authenticity; loads lazily and caches in memory on first visit.
- **Micro-ATX / Mini-ITX, SO-DIMM, Wi-Fi M.2 2230 & Gaming/Ultrabook Laptop Internals**: Remain `educational-approximation` / `mixed-educational-assembly` as documented in `ASSETS_LICENSES.md`.
- **Conceptual Flow Overlays**: Data, Power, and Cooling flow streams are educational 3D topology diagrams, not measured electrical current or computational fluid dynamics (CFD).
