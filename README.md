# HardwareLab 3D — Interactive Hardware Academy & Virtual IT Lab

A local-first, bilingual (**Arabic RTL / English LTR**) interactive 3D computer hardware academy and virtual IT laboratory designed for IT Support, Help Desk, and CompTIA A+ learners.

---

## Core Modules (12 Interactive Modules)

1. **Desktop PC Explorer** — Interactive 3D ATX mid-tower with air/AIO liquid cooling toggle, side panel removal, cable tracing, exploded view, X-Ray chassis, and 5 Viewing Modes (`Realistic`, `Study`, `Exploded`, `X-Ray`, `Macro`).
2. **Laptop Explorer** — Business (upgradeable SO-DIMM), Gaming (dual blower + dGPU), and Thin-and-Light (soldered LPDDR5X) laptop profiles with hinge angle control and underside teardown view.
3. **Motherboard Explorer** — ATX, Micro-ATX, and Mini-ITX boards with conceptual Data-Flow overlay separated from physical PCB topology.
4. **Components Library & 3D Layer Teardown** — 22 components with 360° isolated GLB inspection, interactive **Layer Teardown** (GPU 4-layer backplate/PCB/heatsink/shroud, Mechanical HDD internal platter & voice-coil actuator cutaway, CPU LGA/PGA/BGA variants, RAM Heatspreader vs Bare PCB), physical mm dimensions, and verified real hardware photographs.
5. **PC Building Simulator** — Guided and Independent assembly modes featuring physical target-slot validation, orientation keying rotation (`0° / 90° / 180° / 270°` for CPU Pin-1, DDR5 notch, M.2 M-Key, PCIe x16), undo/redo, and simulated POST/UEFI diagnostics.
6. **Laptop Disassembly Lab** — Interactive 3D-clickable repair bench enforcing ESD precautions and mandatory battery disconnection before servicing RAM, NVMe, Wi-Fi, or cooling.
7. **Hardware Compatibility Lab** — Deterministic desktop & laptop compatibility validator (CPU socket, DDR4/DDR5, SO-DIMM vs soldered, M.2 2280/2230, GPU length clearance, PSU wattage).
8. **Hardware Troubleshooting Lab** — Help-desk diagnostic tickets grading systematic methodology vs lucky guesses and unsafe actions.
9. **Maintenance & Cooling Academy** — Conceptual airflow pressure simulator and preventive maintenance guides.
10. **Hardware Comparison** — Side-by-side technical comparisons (Desktop vs Laptop, SSD vs HDD, LGA vs PGA vs BGA, etc.).
11. **Interactive Quizzes & Practical Exams** — Graded assessments with spaced-repetition review.
12. **Learning Dashboard** — LocalStorage progress tracking, topic accuracy breakdown, 4-tier graphics quality selector (`Ultra`, `High`, `Medium`, `Low`), and schema-validated JSON export/import.

---

## Visual Inspection & Real Hardware Reference Features

- **Real CC0 Studio HDRI**: Uses `/public/env/studio_small_09_1k.hdr` (Poly Haven, CC0 1.0) via Three.js `HDRLoader` + `PMREMGenerator` with instant procedural fallback.
- **Verified Real Reference Photo Gallery**: Includes 12 open-licensed Wikimedia Commons photographs with interactive **Annotated Reference** engineering pins and a **Side-by-Side** comparison dock alongside the 3D viewport.
- **Professional Inspection Camera**: Perspective ↔ Orthographic toggle (`O`), macro anti-clipping (`near = 0.02`), 11 camera presets (`Iso`, `Macro`, `Internal`, `Ports`, `PCB`, `Front`, `Back`, `Top`, `Bottom`, `Left`, `Right`), and real-time Exposure control.

---

## Development & Verification Commands

```bash
# Install dependencies
npm install

# Re-generate all 26 binary GLB models + Manifest v2.0.0
npx --yes tsx scripts/generateGlbAssets.ts

# Start local development server (port 3000)
npm run dev

# Type-check & lint
npm run lint

# Run all 15 unit & asset pipeline regression tests
npx --yes tsx --test src/engine/labEngines.test.ts src/engine/assetPipeline.test.ts

# Production build
npm run build
```

See [ASSETS_LICENSES.md](./ASSETS_LICENSES.md), [ARCHITECTURE.md](./ARCHITECTURE.md), and [REFERENCES_AND_AUDIT.md](./REFERENCES_AND_AUDIT.md) for full provenance, measured telemetry, and technical audit documentation.
