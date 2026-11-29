# HardwareLab 3D — Interactive Hardware Academy & Virtual IT Lab

A local-first, bilingual (**Arabic RTL default** and **English LTR**) interactive 3D computer hardware academy and virtual IT training lab designed for beginners, IT Support / Help Desk trainees, IT Specialists, and CompTIA A+ learners.

## Key Modules (12 Functional Modules)

1. **Desktop PC Explorer** — Interactive 3D tower with removable side panel, X-ray chassis mode, exploded view, cable connection tracing, air vs. AIO liquid cooler toggle, component isolation (360°), labels, camera presets, and lighting controls.
2. **Laptop Explorer** — Interactive 3D laptop with animated display hinge, removable bottom cover, and 3 reference profiles (**Business**, **Gaming**, and **Thin-and-Light Ultrabook**) highlighting real-world upgradeability and soldered-vs-socketed differences.
3. **Motherboard Explorer** — Detailed 3D PCB inspection across **ATX**, **Micro-ATX**, and **Mini-ITX** form factors with VRM, chipset, DIMM, PCIe, M.2, BIOS/UEFI chip, CMOS battery, and conceptual data-flow bus visualization.
4. **Hardware Components Library** — Searchable bilingual encyclopedia (Arabic & English) with 3 depth tiers (Beginner / Intermediate / Advanced), 22 educational fields per component, and a technical glossary.
5. **PC Building Simulator** — 13-step guided & challenge desktop PC assembly workflow with prerequisite enforcement, wrong-order feedback, live 3D progression, and simulated POST / Debug LED / UEFI boot verification.
6. **Laptop Disassembly Simulator** — 10-step safe laptop servicing workflow enforcing shutdown, ESD precautions, mandatory internal battery disconnect (flagging critical short-circuit hazards), screw length awareness, and OEM service manual reminders.
7. **Hardware Compatibility Lab** — Real-time rules engine for Desktop builds (sockets, BIOS warnings, DDR3/4/5, DIMM vs. SO-DIMM, slot limits, ECC, case/GPU/cooler clearances, M.2 NVMe vs. SATA protocol, PSU wattage & 12V-2x6 connectors, and explicit `Unknown/Unverified` handling when manufacturer specs are missing) and Laptop upgrades.
8. **Hardware Troubleshooting Lab** — Realistic CompTIA A+ IT Support tickets with simulated diagnostic tools (POST LEDs, BIOS, Hardware Monitor, SMART, MemTest, Visual Inspection), methodology scoring, and safety penalties.
9. **Maintenance & Repair Academy** — ESD prevention, safe PC/laptop cleaning, airflow pressure guidelines, SMART/battery/BIOS care, plus an interactive conceptual airflow & thermal simulator.
10. **Interactive Quizzes, Learning Paths & Flashcards** — Beginner/Intermediate/Advanced study tracks, multi-format quizzes (MCQ, True/False, Connector, Compatibility, Interview, 3D Identification), spaced repetition for missed questions, and flashcards.
11. **Hardware Comparison** — 14 side-by-side comparisons (Desktop vs. Laptop CPU/GPU, DIMM vs. SO-DIMM, DDR4 vs. DDR5, HDD/SATA/NVMe, Air vs. AIO, ATX/mATX/ITX, USB-A/C, HDMI/DP) with dual independent 3D viewports.
12. **Learning Dashboard** — Local-first mastery tracking, topic accuracy breakdown, 3D graphics quality & reduced-motion preferences, and schema-validated JSON export/import/reset.

## Running Locally

```bash
# Install dependencies
npm install

# Run development server (port 3000)
npm run dev

# Build production bundle
npm run build

# Run type-check / lint
npm run lint

# Re-bake all 24 binary GLB hardware models and manifest
npx tsx scripts/generateGlbAssets.ts

# Run automated unit tests for pure hardware logic engines
npx tsx --test src/engine/labEngines.test.ts
```

## Technical Honesty & Known Limitations

- **CAD-Sculpted Binary GLB Hardware Assets**: All 24 desktop, laptop, motherboard, and component models are loaded lazily as real binary glTF 2.0 (`.glb`) files from `/public/models/` (documented in `/public/models/manifest.json` and `/ASSETS_LICENSES.md`) with 5-channel PBR textures, macro camera inspection, and studio lighting. They are original CAD-sculpted educational engineering models rather than proprietary OEM STEP laser scans or photogrammetry, and can be swapped 1-for-1 with external CC0/Blender `.glb` models via the manifest.
- **Simulated Telemetry & Airflow**: POST codes, UEFI screens, troubleshooting diagnostic outputs, and the airflow thermal simulator are clearly labeled as simulated/conceptual educational models and do not read real host hardware sensors or replace validated CFD analysis.
- **Compatibility Scope**: Compatibility checks verify the cataloged specifications and explicitly report `Unknown / Unverified` when a spec (such as an unlisted OEM case GPU length) is absent rather than guessing.
- **Real Repair Safety**: Real hardware servicing always requires consulting the official OEM service manual, never opening a PSU (internal PSU disassembly is intentionally omitted for safety), and never bending or puncturing lithium-ion batteries.
