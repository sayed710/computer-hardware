# HardwareLab 3D — Interactive Hardware Academy & Virtual IT Lab

A local-first, bilingual (**Arabic RTL / English LTR**) interactive 3D computer hardware academy and virtual IT laboratory designed for IT Support, Help Desk, and CompTIA A+ learners.

---

## Core Modules (12 Interactive Modules)

1. **Desktop PC Explorer** — Interactive 3D ATX mid-tower built from externally authored PBR GLB hardware assets (`vinish.dev`, CC BY 4.0) with tower air / 240mm AIO liquid cooling toggle, tempered glass side panel removal, braided cables with molded keyed connector housings, exploded view, X-Ray chassis, **Optional Virtual Walnut Workbench + ESD Mat**, and 5 Viewing Modes (`Realistic`, `Study`, `Exploded`, `X-Ray`, `Macro`).
2. **Laptop Explorer** — Focused photorealistic **Framework Laptop 13** reference profile (official CC BY 4.0 CNC chassis with bead-blasted triplanar PBR, articulated 3:2 anti-glare lid with inlaid gear logo & red privacy switches, 78-key CAD-aligned ANSI keyboard legends, flush-recessed USB-C/USB-A/HDMI/3.5mm ports, removable CNC D-cover with silicone feet & Torx T5 fasteners, 1:1 official Framework 13 55Wh Li-Po battery with technical spec decal, official DXF-derived 129-vertex mainboard + `tray.scad` bosses + 2048px silkscreen, and 64.8mm blower/heatpipe cooling) alongside native **Gaming (16")** and **Thin & Light (13.5")** profiles with honest per-scene provenance separation.
3. **Motherboard Explorer** — Externally authored full ATX motherboard with 10 calibrated clickable/labeled subsystem zones plus Micro-ATX and Mini-ITX boards and a conceptual Data-Flow bus overlay.
4. **Components Library & 3D Layer Teardown** — 22 components with 360° isolated GLB inspection (including all **5 verified official Framework CAD models**: Framework 13 Full Laptop, Battery, Webcam Module, Expansion Card, and Framework 16 Dual M.2 Expansion Bay), interactive **Layer Teardown** (GPU axial fans, Mechanical HDD platter & actuator cutaway, NVMe heatsink shield, CPU LGA/PGA/BGA, RAM DDR5/Bare PCB/DDR4, Wi-Fi PCIe x1 vs M.2 2230), physical mm dimensions, and verified real hardware photographs.
5. **PC Building Simulator** — Guided and Independent assembly modes enforcing physical target-slot selection and orientation keying rotation (`0° / 90° / 180° / 270°`), bench motherboard staging, undo/redo, and realistic POST/UEFI diagnostics (supporting discrete GPU, CPU iGPU, SATA/NVMe boot, and no-storage UEFI Setup entry).
6. **Laptop Disassembly Lab** — Interactive 3D-clickable repair bench enforcing ESD precautions and mandatory internal battery disconnection before servicing RAM, NVMe, Wi-Fi, or cooling.
7. **Hardware Compatibility Lab** — Deterministic desktop & laptop compatibility validator covering CPU socket, same-socket CPU generation support, shared CPU/motherboard PCIe ceiling, DDR4/DDR5, SO-DIMM vs soldered RAM, M.2 2280/2230, GPU length clearance, and PSU wattage.
8. **Hardware Troubleshooting Lab** — 3-step IT help-desk diagnostic simulator (**Step 1: Evidence-First Inspection → Step 2: Safe Corrective Action → Step 3: Mandatory Post-Repair Verification**), grading diagnostic precision while penalizing irrelevant tool spamming, brute-force retries, and unverified ticket closure.
9. **Maintenance & Cooling Academy** — Conceptual airflow pressure simulator and preventive maintenance guides.
10. **Hardware Comparison** — Side-by-side technical comparisons (Desktop vs Laptop, SSD vs HDD, LGA vs PGA vs BGA, etc.).
11. **Interactive Quizzes & Practical Exams** — Graded assessments with spaced-repetition review.
12. **Learning Dashboard** — LocalStorage progress tracking, topic accuracy breakdown, 4-tier graphics quality selector (`Ultra`, `High`, `Medium`, `Low`), and strictly validated JSON export/import.

---

## Multi-Provider Asset Provenance & Open Licenses (Manifest `v4.1.0`)

All **36 bundled GLBs** (`470,530` triangles, `21.42 MB`) carry SHA-256 checksums and pass the official **Khronos `gltf-validator`** with **`0` errors and `0` warnings**:

- **Verified Official Manufacturer CAD (5 GLBs, `verified-manufacturer-reference`)**: [Framework Computer Inc.](https://github.com/FrameworkComputer) STEP CAD (`framework13_laptop.glb`, `framework13_battery.glb`, `framework13_webcam.glb`, `framework13_expansion_card.glb`, `framework16_expansion_bay.glb`, **CC BY 4.0**), converted reproducibly via `scripts/convertFrameworkCad.ts` and enhanced via `scripts/reconstructFramework13Pilot.ts` (zero Blender required).
- **Externally Authored PBR Hardware Models (16 GLBs, `high-quality-external`)**: [vinish.dev](https://vinish.dev/free-3d-models/pc-parts) (**CC BY 4.0**).
- **DXF-Derived & Reference-Based Reconstructions (4 GLBs, `high-fidelity-reference-based`)**: Official DXF-derived Framework 13 mainboard (`fw_main_pcb_generic_2_w_fan_2.dxf` + `tray.scad`), DXF-dimensioned 64.8mm blower cooling assembly, plus Gaming and Ultrabook irregular laptop boards.
- **Educational Specialized Variants (11 GLBs, `educational-approximation`)**: PGA/BGA CPUs, bare-PCB/DDR4/SO-DIMM RAM, mATX/ITX boards, dual-blower cooling, and service covers.
- **Studio HDRI & Workbench PBR Maps**: Poly Haven `studio_small_09_1k.hdr` & `american_walnut_veneer` (**CC0 1.0**).
- **Verified Real Reference Photos**: 12 in-app Wikimedia Commons gallery photos + 4 Framework Laptop 13 engineering reference photos (`CC0` / `CC BY 4.0` / `CC BY-SA 4.0`).

---

## Development & Verification Commands

```bash
# Install dependencies (synced with package-lock.json for npm ci)
npm ci

# Start local development server (port 3000)
npm run dev

# Type-check & lint
npm run lint

# Validate all 36 GLBs with official Khronos gltf-validator
npx --yes tsx scripts/validateGlbAssets.ts

# Run all 20 unit & asset pipeline regression tests
npx --yes tsx --test src/engine/labEngines.test.ts src/engine/assetPipeline.test.ts

# Production build
npm run build

# Run full automated headless Chromium WebGL & UI regression suite
node scripts/browserSmokeCheck.mjs

# Reproducibly re-convert official Framework STEP CAD assets from GitHub (zero Blender)
npx --yes tsx scripts/convertFrameworkCad.ts --download --cleanup
```

See [ASSETS_LICENSES.md](./ASSETS_LICENSES.md), [ARCHITECTURE.md](./ARCHITECTURE.md), and [REFERENCES_AND_AUDIT.md](./REFERENCES_AND_AUDIT.md) for full provenance, Khronos validation results, measured telemetry, and audit notes.
