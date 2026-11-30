# Technical Audit, Verification Report & Readiness Assessment (v4.2.0 Pilot)

This audit records the verified engineering and visual-fidelity results of the **Focused Photorealistic Hardware Reconstruction** milestone: resolving the CI `browser-smoke` job hang, completing a photorealistic **Framework Laptop 13** reference pilot built from official STEP CAD + official 2D DXF perimeter + `tray.scad` boss geometry + real Wikimedia Commons reference calibration, validating all 10 required camera angles in headless Chromium, and documenting honest provenance and optional manual asset acquisition paths.

---

## 1. CI Stability Fix (Run `46389967271`)

- **Root Cause Identified**: In GitHub Actions run `46389967271`, `verify` passed (`success`), while `browser-smoke` hung `in_progress` for 18+ minutes inside `node scripts/browserSmokeCheck.mjs` because `spawn('npx', ['vite', 'preview', ...], { stdio: ['ignore', 'pipe', 'pipe'] })` leaked un-drained stdio pipes and grandchild `vite` processes on `SIGTERM`, and workflow jobs lacked `timeout-minutes`.
- **Verified Fix**:
  - Updated `scripts/browserSmokeCheck.mjs` to spawn `./node_modules/.bin/vite` directly with `stdio: 'ignore'`, enforce `timeout: 20000` on `canvas.screenshot()`, terminate the preview server with `SIGKILL` in `finally`, and call `process.exit(0)` cleanly on completion.
  - Added `timeout-minutes: 10` to both `verify` and `browser-smoke` jobs in `.github/workflows/ci.yml`.
  - Verified locally against the production build (`npm run build && node scripts/browserSmokeCheck.mjs`) with clean fast exit and **0 console errors, 0 page errors, 0 HTTP >= 400 requests**.

---

## 2. Framework Laptop 13 Focused Photorealistic Pilot — Honest Provenance Breakdown

Rather than expanding horizontally with new modules, all visual engineering focused on making **Framework Laptop 13** physically convincing from closed exterior to macro internal teardown (zero Blender, zero local desktop CAD software, zero paid assets):

### A. Verified Official Manufacturer CAD Geometry (1:1 STEP — CC BY 4.0)
- **`framework13_laptop.glb`** (`86,276` tris, `3,469 KB`, `297 × 18 × 229 mm`): 100% of official OEM STEP triangles preserved (`hw_laptop_deck`, `hw_laptop_lid_pivot -> hw_laptop_lid`, `hw_laptop_bottom`), upgraded with triplanar `TEXCOORD_0` UVs (`prune({ keepAttributes: true })`) for bead-blasted CNC anodized aluminum normal/roughness maps and non-clipped studio PBR (`roughness 0.42`, `metalness 0.82`, `exposure 0.96`).
- **`framework13_battery.glb`** (`27,858` tris, `1,139 KB`, `240 × 8 × 101 mm`): 100% of official 1:1 OEM STEP pouch/frame/BMS/harness preserved, calibrated to satin charcoal Li-Po foil.

### B. Official 2D DXF & OpenSCAD Derived Geometry (CC BY 4.0)
- **`src/three/data/framework13GeometryData.ts`**:
  - Extracted the **exact 129-vertex closed PCB contour** (`233.30 × 105.83 mm`, including the `64.8 mm` circular blower cutout and expansion card notches) directly from official `FrameworkComputer/Framework-Laptop-13/Mainboard/2D/fw_main_pcb_generic_2_w_fan_2.dxf`.
  - Extracted the **5 exact mounting boss coordinates** from official `Mainboard/OpenSCAD/tray.scad`.
  - Extracted the **exact 78 ANSI keycap bounding boxes** directly from official `framework13_laptop.glb` geometry (`fw13_keycap_abs_dark`) so runtime 2048×1024 QWERTY/Fn/homing-bar legends align dead-center onto the real 3D CAD keycaps.

### C. Reconstructed Mechanical, Electronic & Surface Details (Clearly Disclosed)
- **Chassis detail overlays** (`scripts/reconstructFramework13Pilot.ts`): recessed obsidian keywell underplate, touchpad perimeter gasket seam, stainless power-button collar, flush-recessed USB-C / USB-A (blue tongue) / HDMI / 3.5mm audio sockets, dark charcoal silicone D-cover rubber grip strips, and 5 countersunk Torx T5 fasteners.
- **Mainboard SMD & connector reconstruction** (`laptop_board_business.glb`, `3,696` tris, `192 KB`): extruded from the exact 129-vertex DXF contour with planar UVs + 2048×1024 matte-black Framework silkscreen, copper routing normal/roughness maps, gold ENIG vias, QR badges, 5 grey `R15` VRM chokes + DrMOS/MLCC arrays, 4 USB-C expansion receptacles, left audio daughterboard, ZIF blue-tab FFCs, brushed-steel SO-DIMM clip frames, M.2 2280 & 2230 sockets, BAT1 10-pin header mated directly to the OEM battery plug, L/R acoustic speaker chambers, and 30AWG speaker/coax/eDP wiring.
- **Thermal cooling assembly** (`laptop_cooling_single.glb`, `5,724` tris, `271 KB`): `64.8 mm` matte-black anodized centrifugal blower with 48 curved blades, refined dark gunmetal hub, QR label tab, 4-color PWM fan lead, sweeping matte-black dual flat heatpipes, 42-fin rear exhaust stack, and CPU coldplate with 4 captive tension screws.
- **Battery specification decal** (`fw13BatteryLabelMap`, 2048×768): reconstructed crisp white-on-black `⚙ framework` QR block, `FRANBBATA / 1343400HQ`, `55.0Wh / 15.4VDC`, compliance marks (`cULus`, `UK CA`, `CE`), and `1 of 3` / `2 of 3` / `3 of 3` fastener callouts.

---

## 3. Visual Inspection Gate (10 Required Framework 13 Views + Desktop PC Check)

All 10 required Framework Laptop 13 views (closed, open 3/4, keyboard macro, side ports macro, rear/bottom D-cover, full internal assembly, motherboard macro, cooling macro, battery/connectors macro, exploded view) plus Desktop PC were captured at `1440×900` in headless Chromium and critiqued side-by-side against real Wikimedia Commons Framework Laptop 13 photography:

### Round 1 Defects Identified & Fixed
1. **Stripped `TEXCOORD_0` UVs on GLB export (`prune()` default)**: `@gltf-transform/functions` `prune()` removed UVs on materials without embedded GLB textures, hiding the 2048×1024 mainboard silkscreen, battery spec label, and CNC aluminum micro-grain. **Fixed** with `prune({ keepAttributes: true })` and exact DXF-aligned left-to-right UV projection.
2. **D-cover vent backing rectangle clipping & pale silicone feet**: The added backing plate at `y = 0.010` poked through the rear D-cover taper and linear rubber color `[0.14]` rendered light grey in sRGB. **Fixed** by removing the protruding plate (allowing the official OEM CAD milled slots to open onto the dark interior) and setting linear charcoal silicone `[0.018, 0.021, 0.026]`.
3. **BAT1 header side mismatch & untextured light-grey EMI block**: Moved BAT1 10-pin header to `X = +0.86` to mate directly with the official OEM battery plug, replaced the bright square with a compact dark gunmetal shield, refined the blower hub, and slimmed speaker wiring to delicate 30AWG proportions.
4. **Exposure blowout (`1.12`) & ResizeObserver blank frame**: Lowered default studio exposure in `useLabStore.ts` to `0.96`, raised CNC aluminum roughness to `0.42` and matte anti-glare LCD roughness to `0.24`, recessed left side ports strictly inside `|x| <= 1.4835`, and added synchronous `renderer.render(scene, activeCamera)` inside `ResizeObserver`.

### Round 2 Re-Verification
- Confirmed **0 console errors, 0 page errors, 0 failed requests** and verified all fixes visually: silky satin CNC aluminum with zero white clipping, readable 78-key QWERTY legends, flush recessed ports, spotless milled D-cover intake slots & charcoal rubber feet, razor-sharp upright 55Wh Framework battery label & QR code, full 2048×1024 DXF mainboard silkscreen/traces/vias, refined blower hub, and instant non-blank Desktop PC rendering on resize.

---

## 4. Remaining Limitations & Optional Manual Asset Acquisition List

### Honest Remaining Limitations
- `laptop_board_business.glb` uses an official 2D DXF perimeter + `tray.scad` bosses, while its 3D connectors/SMDs and `laptop_cooling_single.glb` are reference-based reconstructions (not OEM 3D STEP ECAD exports).
- Desktop PC and Motherboard Explorer (`ATX`) use externally authored `vinish.dev` PBR GLBs (CC BY 4.0) with calibrated `0.96` studio lighting; Gaming/Ultrabook laptop profiles and mATX/Mini-ITX boards remain `mixed-educational-assembly` / `educational-approximation`.

### Consolidated Manual Asset Acquisition List (Optional — Authenticated Free Downloads Only)
The following realistic CC-licensed 3D models require interactive login on Sketchfab/GrabCAD (blocked from headless automated download) and can optionally be downloaded manually by the owner and dropped into `/public/models/` using `preserveEmbeddedMaterials: true`:

1. **Modern ATX Mid-Tower Mesh Case** — Search Sketchfab (`CC BY` / `CC0`, glTF/GLB, `< 150k` tris) for *"mesh ATX mid tower PC case"* -> drop into `/public/models/chassis/desktop_mid_tower.glb`.
2. **Detailed ATX Motherboard (VRM Heatsinks, PCIe Steel Slots, Rear I/O Shroud)** — Search Sketchfab (`CC BY`, glTF/GLB) for *"ATX gaming motherboard PBR"* -> drop into `/public/models/boards/motherboard_atx.glb`.
3. **Triple-Fan Axial GPU with Exposed Fin Stack & Heatpipes** — Search Sketchfab (`CC BY`, glTF/GLB) for *"RTX triple fan graphics card"* -> drop into `/public/models/components/gpu_triple_fan.glb`.
4. **High-Detail DDR5 DIMM / SO-DIMM & M.2 2280 NVMe SSD** — Search Sketchfab (`CC BY`, glTF/GLB) for *"DDR5 RAM module"* and *"M.2 NVMe SSD"* -> drop into `/public/models/components/ram_ddr5.glb` / `nvme_m2_2280.glb`.
5. **Note**: No Blender is needed for glTF/GLB drops—only run `npx --yes tsx scripts/updateManifestV4.ts` and `npx --yes tsx scripts/validateGlbAssets.ts` after replacing a GLB to refresh SHA-256 hashes and verify Khronos compliance.
