# HardwareLab 3D — Interactive Hardware Academy & Virtual IT Lab

A local-first, bilingual (**Arabic RTL / English LTR**) interactive 3D computer hardware academy and virtual IT laboratory designed for IT Support, Help Desk, and CompTIA A+ learners.

---

## Core Modules (12 Interactive Modules)

1. **Desktop PC Explorer** — Interactive 3D ATX mid-tower built from externally authored PBR GLB hardware assets (`vinish.dev`, CC BY 4.0) with tower air / 240mm AIO liquid cooling toggle, tempered glass side panel removal, braided cable tracing, exploded view, X-Ray chassis, and 5 Viewing Modes (`Realistic`, `Study`, `Exploded`, `X-Ray`, `Macro`).
2. **Laptop Explorer** — Externally authored Business (14"), Gaming (16"), and Ultrabook (13.5") clamshells with articulated display hinge control and a paired internal service bay (removable bottom cover, SO-DIMM, M.2 NVMe, M.2 Wi-Fi, Li-Po battery, cooling assembly).
3. **Motherboard Explorer** — Externally authored full ATX motherboard with 10 calibrated clickable/labeled subsystem zones plus Micro-ATX and Mini-ITX boards and a conceptual Data-Flow bus overlay.
4. **Components Library & 3D Layer Teardown** — 22 components with 360° isolated GLB inspection, interactive **Layer Teardown** (GPU axial fans, Mechanical HDD platter & actuator cutaway, NVMe heatsink shield, CPU LGA/PGA/BGA, RAM DDR5/Bare PCB/DDR4, Wi-Fi PCIe x1 vs M.2 2230), physical mm dimensions, and verified real hardware photographs.
5. **PC Building Simulator** — Guided and Independent assembly modes enforcing physical target-slot selection and orientation keying rotation (`0° / 90° / 180° / 270°`), bench motherboard staging, undo/redo, and realistic POST/UEFI diagnostics (supporting discrete GPU, CPU iGPU, SATA/NVMe boot, and no-storage UEFI Setup entry).
6. **Laptop Disassembly Lab** — Interactive 3D-clickable repair bench enforcing ESD precautions and mandatory internal battery disconnection before servicing RAM, NVMe, Wi-Fi, or cooling.
7. **Hardware Compatibility Lab** — Deterministic desktop & laptop compatibility validator covering CPU socket, same-socket CPU generation support, shared CPU/motherboard PCIe ceiling, DDR4/DDR5, SO-DIMM vs soldered RAM, M.2 2280/2230, GPU length clearance, and PSU wattage.
8. **Hardware Troubleshooting Lab** — Help-desk diagnostic tickets grading systematic evidence-first methodology with duplicate-tool deduplication and brute-force retry penalties.
9. **Maintenance & Cooling Academy** — Conceptual airflow pressure simulator and preventive maintenance guides.
10. **Hardware Comparison** — Side-by-side technical comparisons (Desktop vs Laptop, SSD vs HDD, LGA vs PGA vs BGA, etc.).
11. **Interactive Quizzes & Practical Exams** — Graded assessments with spaced-repetition review.
12. **Learning Dashboard** — LocalStorage progress tracking, topic accuracy breakdown, 4-tier graphics quality selector (`Ultra`, `High`, `Medium`, `Low`), and strictly validated JSON export/import.

---

## Asset Provenance & Open Licenses

- **External PBR Hardware Models (16 GLBs)**: Authored by [vinish.dev](https://vinish.dev/free-3d-models/pc-parts) under **CC BY 4.0**, normalized with `@gltf-transform/core` (zero Blender required).
- **Internal CAD Hardware Models (12 GLBs)**: Project-authored variants for PGA/BGA CPUs, bare-PCB/DDR4/SO-DIMM RAM, mATX/ITX boards, and the laptop internal service bay.
- **Studio HDRI Environment**: `/public/env/studio_small_09_1k.hdr` (Sergej Majboroda / Poly Haven, **CC0 1.0**).
- **Verified Real Reference Photos**: 12 Wikimedia Commons photographs (`CC0` / `CC BY 4.0` / `CC BY-SA 4.0`) with interactive annotated callouts and side-by-side comparison.

---

## Development & Verification Commands

```bash
# Install dependencies (synced with package-lock.json for npm ci)
npm ci

# Start local development server (port 3000)
npm run dev

# Type-check & lint
npm run lint

# Run all 19 unit & asset pipeline regression tests
npx --yes tsx --test src/engine/labEngines.test.ts src/engine/assetPipeline.test.ts

# Production build
npm run build
```

See [ASSETS_LICENSES.md](./ASSETS_LICENSES.md), [ARCHITECTURE.md](./ARCHITECTURE.md), and [REFERENCES_AND_AUDIT.md](./REFERENCES_AND_AUDIT.md) for full provenance, measured telemetry, and technical audit documentation.
