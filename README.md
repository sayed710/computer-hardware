# HardwareLab 3D — Interactive Hardware Academy & Virtual IT Lab

A local-first, bilingual (**Arabic RTL / English LTR**) interactive 3D computer hardware academy and virtual IT laboratory designed for IT Support, Help Desk, and CompTIA A+ learners.

---

## Core Modules (12 Interactive Modules)

1. **Desktop PC Explorer** — Interactive 3D ATX mid-tower built from externally authored PBR GLB hardware assets (`vinish.dev`, CC BY 4.0) with tower air / 240mm AIO liquid cooling toggle, tempered glass side panel removal, braided cable tracing, exploded view, X-Ray chassis, **Optional Virtual Walnut Workbench + ESD Mat**, and 5 Viewing Modes (`Realistic`, `Study`, `Exploded`, `X-Ray`, `Macro`).
2. **Laptop Explorer** — Externally authored Business (14"), Gaming (16"), and Ultrabook (13.5") clamshells with articulated display hinge control paired with **3 architecturally distinct irregular-contour OEM-reference mainboards** (`gaming` dGPU/VRAM + dual blowers + **official Framework 16 Expansion Bay Dual-SSD CAD**, `business` Framework-13-class modular board + single blower, `ultrabook` L-shaped HDI board + soldered LPDDR5X) and the **official Framework Laptop 13 Li-Po Battery Pack CAD** (CC BY 4.0).
3. **Motherboard Explorer** — Externally authored full ATX motherboard with 10 calibrated clickable/labeled subsystem zones plus Micro-ATX and Mini-ITX boards and a conceptual Data-Flow bus overlay.
4. **Components Library & 3D Layer Teardown** — 22 components with 360° isolated GLB inspection (including the official Framework 13 Battery macro), interactive **Layer Teardown** (GPU axial fans, Mechanical HDD platter & actuator cutaway, NVMe heatsink shield, CPU LGA/PGA/BGA, RAM DDR5/Bare PCB/DDR4, Wi-Fi PCIe x1 vs M.2 2230), physical mm dimensions, and verified real hardware photographs.
5. **PC Building Simulator** — Guided and Independent assembly modes enforcing physical target-slot selection and orientation keying rotation (`0° / 90° / 180° / 270°`), bench motherboard staging, undo/redo, and realistic POST/UEFI diagnostics (supporting discrete GPU, CPU iGPU, SATA/NVMe boot, and no-storage UEFI Setup entry).
6. **Laptop Disassembly Lab** — Interactive 3D-clickable repair bench enforcing ESD precautions and mandatory internal battery disconnection before servicing RAM, NVMe, Wi-Fi, or cooling.
7. **Hardware Compatibility Lab** — Deterministic desktop & laptop compatibility validator covering CPU socket, same-socket CPU generation support, shared CPU/motherboard PCIe ceiling, DDR4/DDR5, SO-DIMM vs soldered RAM, M.2 2280/2230, GPU length clearance, and PSU wattage.
8. **Hardware Troubleshooting Lab** — Help-desk diagnostic tickets grading systematic evidence-first methodology, rewarding targeted symptom-relevant tools while penalizing irrelevant/distractor tool spamming and brute-force retries.
9. **Maintenance & Cooling Academy** — Conceptual airflow pressure simulator and preventive maintenance guides.
10. **Hardware Comparison** — Side-by-side technical comparisons (Desktop vs Laptop, SSD vs HDD, LGA vs PGA vs BGA, etc.).
11. **Interactive Quizzes & Practical Exams** — Graded assessments with spaced-repetition review.
12. **Learning Dashboard** — LocalStorage progress tracking, topic accuracy breakdown, 4-tier graphics quality selector (`Ultra`, `High`, `Medium`, `Low`), and strictly validated JSON export/import.

---

## Multi-Provider Asset Provenance & Open Licenses (Manifest `v4.0.0`)

All **33 bundled GLBs** (`370,411` triangles, `17.49 MB`) pass the official **Khronos `gltf-validator`** with **`0` errors and `0` warnings**:

- **Verified Official Manufacturer CAD (2 GLBs, `verified-manufacturer-reference`)**: [Framework Computer Inc.](https://github.com/FrameworkComputer) STEP CAD (`framework13_battery.glb`, `framework16_expansion_bay.glb`, **CC BY 4.0**), converted via `occt-import-js` + `@gltf-transform` + `MeshoptSimplifier` (zero Blender required).
- **Externally Authored PBR Hardware Models (16 GLBs, `high-quality-external`)**: [vinish.dev](https://vinish.dev/free-3d-models/pc-parts) (**CC BY 4.0**).
- **OEM-Reference Laptop Mainboards (3 GLBs, `high-fidelity-reference-based`)**: Profile-specific irregular-contour mainboards for Gaming, Business, and Ultrabook laptops.
- **Educational Specialized Variants (12 GLBs, `educational-approximation`)**: PGA/BGA CPUs, bare-PCB/DDR4/SO-DIMM RAM, mATX/ITX boards, cooling modules, and service covers.
- **Studio HDRI & Workbench PBR Maps**: Poly Haven `studio_small_09_1k.hdr` & `american_walnut_veneer` (**CC0 1.0**).
- **Verified Real Reference Photos**: 12 Wikimedia Commons photographs (`CC0` / `CC BY 4.0` / `CC BY-SA 4.0`).

---

## Development & Verification Commands

```bash
# Install dependencies (synced with package-lock.json for npm ci)
npm ci

# Start local development server (port 3000)
npm run dev

# Type-check & lint
npm run lint

# Validate all 33 GLBs with official Khronos gltf-validator
npx --yes tsx scripts/validateGlbAssets.ts

# Run all 19 unit & asset pipeline regression tests
npx --yes tsx --test src/engine/labEngines.test.ts src/engine/assetPipeline.test.ts

# Production build
npm run build
```

See [ASSETS_LICENSES.md](./ASSETS_LICENSES.md), [ARCHITECTURE.md](./ARCHITECTURE.md), and [REFERENCES_AND_AUDIT.md](./REFERENCES_AND_AUDIT.md) for full provenance, Khronos validation results, measured telemetry, and the Owner-Intervention Report.
