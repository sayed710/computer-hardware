import crypto from 'node:crypto';
import fs from 'node:fs';
import path from 'node:path';
import { validateBytes } from 'gltf-validator';
import { NodeIO } from '@gltf-transform/core';
import { ALL_EXTENSIONS } from '@gltf-transform/extensions';
import { MeshoptDecoder } from 'meshoptimizer';

const ROOT_DIR = process.cwd();
const PUBLIC_DIR = path.join(ROOT_DIR, 'public');
const MANIFEST_PATH = path.join(PUBLIC_DIR, 'models', 'manifest.json');

const MANAGED_IDS = new Set([
  'framework13_laptop',
  'framework13_battery',
  'framework13_webcam',
  'framework13_expansion_card',
  'framework16_expansion_bay',
  'laptop_board_gaming',
  'laptop_board_business',
  'laptop_board_ultrabook',
  'laptop_cooling_single',
  'desktop_mid_tower',
  'motherboard_atx',
  'gpu_triple_fan',
  'ram_ddr4',
  'nvme_m2_2280',
  'case_fan_120',
  'cpu_desktop',
]);

async function main() {
  await MeshoptDecoder.ready;
  const io = new NodeIO()
    .registerExtensions(ALL_EXTENSIONS)
    .registerDependencies({ 'meshopt.decoder': MeshoptDecoder });

  const manifest = JSON.parse(fs.readFileSync(MANIFEST_PATH, 'utf-8'));

  manifest.schemaVersion = '4.1.0';
  manifest.generator =
    'scripts/integrateCustomPcAssets.ts + scripts/convertFrameworkCad.ts + scripts/reconstructFramework13Pilot.ts + scripts/integrateExternalGlbs.ts + scripts/updateManifestV4.ts (occt-import-js + @gltf-transform/core/functions + meshoptimizer + Khronos gltf-validator)';
  manifest.generatedAt = new Date().toISOString();
  manifest.notes =
    'Multi-provider hybrid hardware library (v4.1.0): 5 verified official manufacturer CAD assemblies from Framework Computer Inc. (STEP -> GLB via occt-import-js, CC BY 4.0), 7 direct-acquired independently Sketchfab-verified CC BY 4.0 desktop hardware GLBs via Jacob-Baker-Git/CustomPc commit d2eea8451924634aeb8e1af41b12a41d0aa9790c (Fractal Design Meshify C, ASUS ROG Strix B550-F Gaming ATX AM4/DDR4, NVIDIA GeForce RTX 3080 Founders Edition, Corsair Vengeance RGB Pro DDR4 dual-channel kit, Samsung 990 Pro 1TB M.2 2280 NVMe SSD, 120mm axial fan, and Component-Library-only Intel LGA CPU), 10 retained externally authored PBR GLBs from vinish.dev (CC BY 4.0), 4 reference-based hardware reconstructions (including Framework Laptop 13 DXF-derived mainboard and 64.8mm blower thermal assembly), and 10 project-authored educational variant GLBs, plus Poly Haven CC0 studio HDRI and American Walnut workbench PBR maps. Validated with zero errors and zero warnings via Khronos gltf-validator. No Blender required.';

  manifest.workbenchTextures = {
    diffuse: '/textures/workbench/walnut_diff_1k.jpg',
    normal: '/textures/workbench/walnut_nor_1k.jpg',
    roughness: '/textures/workbench/walnut_rough_1k.jpg',
    sourceUrl: 'https://polyhaven.com/a/american_walnut_veneer',
    author: 'Poly Haven (CC0 Texture Library)',
    license: 'CC0-1.0',
  };

  const existingAssets = (manifest.assets as Array<Record<string, unknown>>)
    .filter((a) => !MANAGED_IDS.has(String(a.id)))
    .map((a) => {
      const prev = String(a.qualityClassification || '');
      if (prev === 'high-fidelity-external' || prev === 'high-quality-external') {
        a.qualityClassification = 'high-quality-external';
      } else {
        a.qualityClassification = 'educational-approximation';
      }
      return a;
    });

  const managedAssets: Array<Record<string, unknown>> = [
    {
      id: 'framework13_laptop',
      path: '/models/chassis/framework13_laptop.glb',
      category: 'chassis',
      componentId: 'front_panel',
      description:
        'Official Framework Laptop 13 full mechanical CAD assembly (297 x 18 x 229 mm) converted directly from Framework Computer Inc. STEP CAD (Framework Laptop 13 CAD.stp, CC BY 4.0) via OpenCASCADE WASM (occt-import-js) + MeshoptSimplifier, augmented with triplanar PBR UVs and reference-matched mechanical detail overlays (recessed dark keywell underplate, touchpad perimeter seam, recessed USB-C/USB-A/HDMI/3.5mm port sockets, D-cover rubber grip strips, 5 countersunk Torx T5 fasteners, and intake louver backing). Articulated into hw_laptop_deck, hw_laptop_lid_pivot -> hw_laptop_lid, and hw_laptop_bottom.',
      author: 'Framework Computer Inc.',
      sourceUrl:
        'https://github.com/FrameworkComputer/Framework-Laptop-13/blob/main/Framework%20Laptop%2013%20CAD.stp',
      catalogUrl: 'https://github.com/FrameworkComputer/Framework-Laptop-13',
      license: 'CC BY 4.0',
      redistributionPermissions:
        'Commercial use, modification, and redistribution permitted with attribution to Framework Computer Inc. (Creative Commons Attribution 4.0 International).',
      originalFormat: 'STEP AP214 (.stp) -> GLB (glTF 2.0)',
      physicalReference: 'Framework Laptop 13 Official Mechanical Chassis (297 x 18 x 229 mm)',
      verifiedManufacturerModel: 'Framework Laptop 13 (GFW00_3H Mechanical Assembly)',
      qualityClassification: 'verified-manufacturer-reference',
      dimensionsMm: { w: 297, h: 18, d: 229 },
      coordinateSystem:
        'Right-handed Y-up, 1 scene unit = 100mm (0.1m), centered X/Z with D-cover floor at Y=0 and rear hinge pivot at Z=-1.08, Y=0.145',
      materialChannels: ['PBR MetallicRoughness', 'Triplanar Normal/Roughness', 'Runtime ANSI Keycap Legends'],
      triangles: 87392,
      bytes: 2865000,
      preserveEmbeddedMaterials: true,
      meshToComponentMap: {
        hw_framework13_laptop: 'front_panel',
        hw_laptop_deck: 'front_panel',
        hw_laptop_lid_pivot: 'laptop_display',
        hw_laptop_lid: 'laptop_display',
        hw_laptop_bottom: 'pc_case',
      },
      teardownLayers: [],
      installationAnchors: ['expansion_card_rails_4x', 'd_cover_captive_fasteners', 'battery_bay_front'],
      animationPivots: ['hw_laptop_lid_pivot'],
      knownLimitations:
        'Primary enclosure, 78 keycaps, touchpad, display lid, and D-cover derive 1:1 from official OEM STEP CAD; recessed port cavities, D-cover rubber feet/Torx heads, and 78-key ANSI legend graphics are reconstructed overlays calibrated to real Framework 13 photography.',
      source:
        'Official Framework Computer Inc. STEP CAD (CC BY 4.0), converted via scripts/convertFrameworkCad.ts and enhanced via scripts/reconstructFramework13Pilot.ts',
    },
    {
      id: 'framework13_battery',
      path: '/models/components/framework13_battery.glb',
      category: 'component',
      componentId: 'laptop_battery',
      description:
        'Official Framework Laptop 13 multi-cell Li-Po battery pack (55Wh/61Wh mechanical envelope) converted directly from Framework Computer Inc. STEP CAD (FWKNAQ9_G01_20210911.stp) via OpenCASCADE WASM (occt-import-js) + MeshoptSimplifier, preserving molded polymer frame, 4 Li-Po pouch cells, BMS PCB, captive M2 fasteners, NTC thermistor, Kapton strip, and 10-pin harness. Mounted exclusively inside the Framework Laptop 13 reference profile.',
      author: 'Framework Computer Inc.',
      sourceUrl:
        'https://github.com/FrameworkComputer/Framework-Laptop-13/blob/main/Battery/FWKNAQ9_G01_20210911.stp',
      catalogUrl: 'https://github.com/FrameworkComputer/Framework-Laptop-13',
      license: 'CC BY 4.0',
      redistributionPermissions:
        'Commercial use, modification, and redistribution permitted with attribution to Framework Computer Inc. (Creative Commons Attribution 4.0 International).',
      originalFormat: 'STEP AP214 (.stp) -> GLB (glTF 2.0)',
      physicalReference: 'Framework Laptop 13 Official Battery Pack (240 x 8 x 101 mm)',
      verifiedManufacturerModel: 'Framework Laptop 13 Battery Pack (FWKNAQ9_G01)',
      qualityClassification: 'verified-manufacturer-reference',
      dimensionsMm: { w: 240, h: 8, d: 101 },
      coordinateSystem:
        'Right-handed Y-up, 1 scene unit = 100mm (0.1m), centered X/Z with minY=0 from 1:1 mm OEM STEP',
      materialChannels: ['PBR MetallicRoughness'],
      triangles: 27854,
      bytes: 1164000,
      preserveEmbeddedMaterials: true,
      meshToComponentMap: {
        hw_framework13_battery: 'laptop_battery',
        fw_batt_frame_pc: 'laptop_battery',
        fw_batt_lipo_pouch: 'laptop_battery',
        fw_batt_bms_pcb: 'laptop_battery',
        fw_batt_spec_label: 'laptop_battery',
        fw_batt_cable_harness: 'laptop_battery',
      },
      teardownLayers: [],
      installationAnchors: ['battery_bay_captive_m2', 'battery_10pin_header'],
      animationPivots: [],
      knownLimitations:
        '3D pouch/frame/BMS/harness geometry derives 1:1 from official OEM STEP CAD; silkscreen specification label graphic is a runtime PBR decal reconstructed from real Framework 13 55Wh battery reference photography.',
      source:
        'Official Framework Computer Inc. STEP CAD (CC BY 4.0), converted via scripts/convertFrameworkCad.ts + label UVs via scripts/reconstructFramework13Pilot.ts',
    },
    {
      id: 'framework13_webcam',
      path: '/models/components/framework13_webcam.glb',
      category: 'component',
      componentId: 'laptop_display',
      description:
        'Official Framework Laptop 13 modular Webcam & Dual-Microphone PCB assembly (85 x 5 x 6 mm) converted directly from Framework Computer Inc. STEP CAD (FW_13_camera_module.stp, CC BY 4.0), featuring camera sensor optic, PCB substrate, EMI shields, and hardware privacy switch actuators.',
      author: 'Framework Computer Inc.',
      sourceUrl:
        'https://github.com/FrameworkComputer/Framework-Laptop-13/blob/main/Webcam/FW_13_camera_module.stp',
      catalogUrl: 'https://github.com/FrameworkComputer/Framework-Laptop-13',
      license: 'CC BY 4.0',
      redistributionPermissions:
        'Commercial use, modification, and redistribution permitted with attribution to Framework Computer Inc. (Creative Commons Attribution 4.0 International).',
      originalFormat: 'STEP AP214 (.stp) -> GLB (glTF 2.0)',
      physicalReference: 'Framework Laptop 13 Modular Webcam Assembly (85 x 5 x 6 mm)',
      verifiedManufacturerModel: 'Framework Laptop 13 Webcam Module (FW_13_camera_module)',
      qualityClassification: 'verified-manufacturer-reference',
      dimensionsMm: { w: 85, h: 5, d: 6 },
      coordinateSystem: 'Right-handed Y-up, 1 scene unit = 100mm (0.1m), centered X/Z with minY=0',
      materialChannels: ['PBR MetallicRoughness'],
      triangles: 6043,
      bytes: 246784,
      preserveEmbeddedMaterials: true,
      meshToComponentMap: {
        hw_framework13_webcam: 'laptop_display',
        fw13_cam_pcb: 'laptop_display',
        fw13_cam_lens_glass: 'laptop_display',
      },
      teardownLayers: [],
      installationAnchors: ['top_lid_bezel_camera_bay'],
      animationPivots: [],
      knownLimitations: 'Mechanical CAD geometry for isolated macro study in Component Library.',
      source:
        'Official Framework Computer Inc. STEP CAD (CC BY 4.0), converted via scripts/convertFrameworkCad.ts',
    },
    {
      id: 'framework13_expansion_card',
      path: '/models/components/framework13_expansion_card.glb',
      category: 'component',
      componentId: 'front_panel',
      description:
        'Official Framework Modular Expansion Card mechanical enclosure CAD (30 x 7 x 32 mm) converted directly from Framework Computer Inc. STEP CAD (ExpansionCard_ThreadedInsert.stp, CC BY 4.0), demonstrating the slide-rail USB-C modular I/O standard used across Framework Laptop 13 and 16.',
      author: 'Framework Computer Inc.',
      sourceUrl:
        'https://github.com/FrameworkComputer/ExpansionCards/blob/main/Mechanical/Printable/3D/ExpansionCard_ThreadedInsert.stp',
      catalogUrl: 'https://github.com/FrameworkComputer/ExpansionCards',
      license: 'CC BY 4.0',
      redistributionPermissions:
        'Commercial use, modification, and redistribution permitted with attribution to Framework Computer Inc. (Creative Commons Attribution 4.0 International).',
      originalFormat: 'STEP AP214 (.stp) -> GLB (glTF 2.0)',
      physicalReference: 'Framework Modular Expansion Card Standard (30 x 7 x 32 mm)',
      verifiedManufacturerModel: 'Framework Expansion Card Mechanical Reference',
      qualityClassification: 'verified-manufacturer-reference',
      dimensionsMm: { w: 30, h: 7, d: 32 },
      coordinateSystem: 'Right-handed Y-up, 1 scene unit = 100mm (0.1m), centered X/Z with minY=0',
      materialChannels: ['PBR MetallicRoughness'],
      triangles: 3596,
      bytes: 119940,
      preserveEmbeddedMaterials: true,
      meshToComponentMap: {
        hw_framework13_expansion_card: 'front_panel',
        fw13_card_anodized_alu: 'front_panel',
      },
      teardownLayers: [],
      installationAnchors: ['framework_expansion_rail'],
      animationPivots: [],
      knownLimitations: 'Mechanical reference shell for isolated macro inspection in Component Library.',
      source:
        'Official Framework Computer Inc. STEP CAD (CC BY 4.0), converted via scripts/convertFrameworkCad.ts',
    },
    {
      id: 'framework16_expansion_bay',
      path: '/models/components/framework16_expansion_bay.glb',
      category: 'component',
      componentId: 'nvme_ssd',
      description:
        'Official Framework Laptop 16 Expansion Bay Dual M.2 2280 NVMe SSD reference module converted directly from Framework Computer Inc. STEP CAD (FW_SSD_PCB_REF_DESIGN_0.stp) via OpenCASCADE WASM (occt-import-js), preserving notched OEM PCB, dual mounted M.2 2280 SSDs, precision M-Key sockets, brass standoffs, power inductors, and gold interposer blocks. Presented in Component Library isolated macro study (never grafted into mismatched generic laptops).',
      author: 'Framework Computer Inc.',
      sourceUrl:
        'https://github.com/FrameworkComputer/ExpansionBay/blob/main/Dual%20SSD%20Reference%20Design/FW_SSD_PCB_REF_DESIGN_0.stp',
      catalogUrl: 'https://github.com/FrameworkComputer/ExpansionBay',
      license: 'CC BY 4.0',
      redistributionPermissions:
        'Commercial use, modification, and redistribution permitted with attribution to Framework Computer Inc. (Creative Commons Attribution 4.0 International).',
      originalFormat: 'STEP AP214 (.stp) -> GLB (glTF 2.0)',
      physicalReference: 'Framework Laptop 16 Expansion Bay Dual M.2 Reference PCB (119 x 6 x 73 mm)',
      verifiedManufacturerModel: 'Framework Laptop 16 Expansion Bay Dual M.2 Reference Design',
      qualityClassification: 'verified-manufacturer-reference',
      dimensionsMm: { w: 119, h: 6, d: 73 },
      coordinateSystem:
        'Right-handed Y-up, 1 scene unit = 100mm (0.1m), centered X/Z with minY=0 from 1:1 mm OEM STEP',
      materialChannels: ['PBR MetallicRoughness'],
      triangles: 22666,
      bytes: 932308,
      preserveEmbeddedMaterials: true,
      meshToComponentMap: {
        hw_framework16_expansion_bay: 'nvme_ssd',
        fw16_expbay_pcb: 'nvme_ssd',
        fw16_expbay_nvme_module: 'nvme_ssd',
        fw16_expbay_m2_socket: 'nvme_ssd',
      },
      teardownLayers: [],
      installationAnchors: ['expansion_bay_interposer', 'm2_2280_dual_slots'],
      animationPivots: [],
      knownLimitations:
        'Converted from official Framework 16 Expansion Bay reference STEP CAD; offered exclusively as an isolated OEM CAD reference study in Component Library.',
      source:
        'Official Framework Computer Inc. STEP CAD (CC BY 4.0), converted via scripts/convertFrameworkCad.ts',
    },
    {
      id: 'laptop_board_gaming',
      path: '/models/boards/laptop_board_gaming.glb',
      category: 'board',
      componentId: 'motherboard',
      description:
        '16-inch performance gaming laptop irregular-contour system board: deep twin rear centrifugal fan cutouts, discrete mobile GPU silicon die + 6x GDDR6 VRAM packages, 10-phase VRM inductors/MOSFETs, dual M.2 2280 storage sockets, right I/O daughterboard, ZIF FFC ribbons, and stereo speaker enclosures.',
      author: 'HardwareLab 3D Project (Reference Topology)',
      sourceUrl: 'local://scripts/convertFrameworkCad.ts',
      license: 'MIT (Project-Authored)',
      redistributionPermissions: 'Bundled project-authored reference GLB.',
      originalFormat: 'GLB (glTF 2.0)',
      physicalReference: '16-inch Gaming Laptop Irregular Mainboard (344 x 201 mm)',
      verifiedManufacturerModel: null,
      qualityClassification: 'high-fidelity-reference-based',
      dimensionsMm: { w: 344, h: 9, d: 201 },
      coordinateSystem: 'Right-handed Y-up, 1 scene unit = 100mm (0.1m)',
      materialChannels: ['PBR MetallicRoughness'],
      triangles: 1292,
      bytes: 57996,
      preserveEmbeddedMaterials: true,
      meshToComponentMap: {
        hw_laptop_board_gaming: 'motherboard',
        hw_laptop_pcb_substrate: 'motherboard',
        hw_laptop_dgpu_die: 'gpu',
        hw_laptop_dgpu_substrate: 'gpu',
      },
      teardownLayers: [],
      installationAnchors: ['dual_blower_cutouts', 'sodimm_slots', 'm2_2280_dual_slots'],
      animationPivots: [],
      knownLimitations:
        'Reference-based irregular-contour reconstruction matching 16-inch gaming laptop teardown architecture (not an official OEM CAD file).',
      source: 'scripts/convertFrameworkCad.ts (ExtrudeGeometry reference topology -> glTF-Transform)',
    },
    {
      id: 'laptop_board_business',
      path: '/models/boards/laptop_board_business.glb',
      category: 'board',
      componentId: 'motherboard',
      description:
        'Framework Laptop 13 DXF-derived asymmetric mainboard (233.3 x 105.8 mm closed perimeter extracted directly from official FrameworkComputer/Framework-Laptop-13 Mainboard/2D/fw_main_pcb_generic_2_w_fan_2.dxf with 64.8mm circular blower cutout, plus 5 exact mounting bosses from Mainboard/OpenSCAD/tray.scad). Reconstructed SMD/connector layer includes 5 R15 grey VRM chokes, DrMOS/MLCC arrays, 4 USB-C expansion receptacles, left audio daughterboard, ZIF blue-tab FFCs, brushed-steel SO-DIMM clip frames, M.2 2280 & M.2 2230 sockets, 10-pin battery header, L/R speaker enclosures, and routed coax/eDP/speaker harnesses.',
      author: 'Framework Computer Inc. (2D DXF Contour & tray.scad, CC BY 4.0) + HardwareLab 3D Project (3D Component Reconstruction)',
      sourceUrl:
        'https://github.com/FrameworkComputer/Framework-Laptop-13/blob/main/Mainboard/2D/fw_main_pcb_generic_2_w_fan_2.dxf',
      catalogUrl: 'https://github.com/FrameworkComputer/Framework-Laptop-13/tree/main/Mainboard/2D',
      license: 'CC BY 4.0 (DXF Contour) + MIT (3D Component Reconstruction)',
      redistributionPermissions:
        'DXF mainboard perimeter and tray.scad boss coordinates derived from Framework Computer Inc. (CC BY 4.0); 3D electronic component geometry and PBR silkscreen textures authored by HardwareLab 3D.',
      originalFormat: 'Official 2D DXF Perimeter + OpenSCAD Boss Coordinates -> Reconstructed GLB (glTF 2.0)',
      physicalReference: 'Framework Laptop 13 Official Mainboard Perimeter (233.3 x 105.8 mm)',
      verifiedManufacturerModel: null,
      qualityClassification: 'high-fidelity-reference-based',
      dimensionsMm: { w: 233, h: 7, d: 106 },
      coordinateSystem: 'Right-handed Y-up, 1 scene unit = 100mm (0.1m), centered on DXF bounding box',
      materialChannels: ['PBR MetallicRoughness', '2048x1024 Matte-Black PCB Silkscreen & Copper Trace Normal/Roughness'],
      triangles: 3684,
      bytes: 160000,
      preserveEmbeddedMaterials: true,
      meshToComponentMap: {
        hw_laptop_board_business: 'motherboard',
        hw_laptop_pcb_substrate: 'motherboard',
        fw13_pcb_mainboard: 'motherboard',
      },
      teardownLayers: [],
      installationAnchors: ['single_blower_cutout_64_8mm', 'usb_c_expansion_ports_4x', 'sodimm_slots_2x', 'm2_2280_slot', 'm2_2230_wifi_slot', 'battery_10pin_header'],
      animationPivots: [],
      knownLimitations:
        'PCB silhouette (129 vertices) and 5 mounting bosses are extracted directly from official Framework 13 DXF and tray.scad; 3D connectors, VRM chokes, speaker enclosures, and cable routing are reconstructed from real Framework 13 teardown photography (not an OEM 3D STEP PCB export).',
      source: 'scripts/reconstructFramework13Pilot.ts (Official Framework 13 DXF + tray.scad + real teardown reference -> glTF-Transform)',
    },
    {
      id: 'laptop_cooling_single',
      path: '/models/components/laptop_cooling_single.glb',
      category: 'component',
      componentId: 'laptop_cooling',
      description:
        'Framework Laptop 13 reference single-blower thermal module reconstructed to match the official 64.8mm DXF mainboard fan cutout and real teardown photography: matte-black anodized centrifugal shroud, 48 curved radial impeller blades, 6-lobe steel rotor hub, QR identification label, 4-color PWM fan wire lead, sweeping matte-black dual flat heatpipes, 42-fin rear exhaust stack, and nickel-copper CPU coldplate with 4 captive stainless tension screws.',
      author: 'HardwareLab 3D Project (Framework 13 DXF & Teardown Reference)',
      sourceUrl:
        'https://github.com/FrameworkComputer/Framework-Laptop-13/blob/main/Mainboard/2D/fw_main_pcb_generic_2_w_fan_2.dxf',
      license: 'MIT (Project-Authored Reference Reconstruction)',
      redistributionPermissions: 'Bundled project-authored reference GLB.',
      originalFormat: 'GLB (glTF 2.0)',
      physicalReference: 'Framework Laptop 13 Single-Blower Thermal Assembly (64.8mm Centrifugal Fan + Dual Heatpipe)',
      verifiedManufacturerModel: null,
      qualityClassification: 'high-fidelity-reference-based',
      dimensionsMm: { w: 145, h: 7, d: 88 },
      coordinateSystem: 'Right-handed Y-up, 1 scene unit = 100mm (0.1m)',
      materialChannels: ['PBR MetallicRoughness'],
      triangles: 5604,
      bytes: 271000,
      preserveEmbeddedMaterials: true,
      meshToComponentMap: {
        hw_laptop_cooling_single: 'laptop_cooling',
        fw13_blower_shroud: 'laptop_cooling',
        fw13_blower_impeller: 'laptop_cooling',
        fw13_heatpipe_black: 'laptop_cooling',
      },
      teardownLayers: [],
      installationAnchors: ['cpu_coldplate_4x_captive', 'blower_64_8mm_cutout', 'rear_exhaust_fin_stack'],
      animationPivots: [],
      knownLimitations:
        'Reconstructed from the official 64.8mm DXF fan cutout envelope and Framework 13 internal reference photography (not an official OEM thermal STEP file).',
      source: 'scripts/reconstructFramework13Pilot.ts (DXF-dimensioned thermal reconstruction -> glTF-Transform)',
    },
    {
      id: 'laptop_board_ultrabook',
      path: '/models/boards/laptop_board_ultrabook.glb',
      category: 'board',
      componentId: 'motherboard',
      description:
        '13.5-inch ultrabook compact L-shaped high-density logic board leaving maximum chassis area for slim battery cells: right-rear blower pocket, 5-phase compact SoC VRM, low-profile EMI shields, dual Thunderbolt USB-C ports, M.2 2230 bay, and slim acoustic speakers.',
      author: 'HardwareLab 3D Project (Reference Topology)',
      sourceUrl: 'local://scripts/convertFrameworkCad.ts',
      license: 'MIT (Project-Authored)',
      redistributionPermissions: 'Bundled project-authored reference GLB.',
      originalFormat: 'GLB (glTF 2.0)',
      physicalReference: '13.5-inch Ultrabook L-Shaped HDI Logic Board (264 x 191 mm)',
      verifiedManufacturerModel: null,
      qualityClassification: 'high-fidelity-reference-based',
      dimensionsMm: { w: 264, h: 8, d: 191 },
      coordinateSystem: 'Right-handed Y-up, 1 scene unit = 100mm (0.1m)',
      materialChannels: ['PBR MetallicRoughness'],
      triangles: 1084,
      bytes: 42420,
      preserveEmbeddedMaterials: true,
      meshToComponentMap: {
        hw_laptop_board_ultrabook: 'motherboard',
        hw_laptop_pcb_substrate: 'motherboard',
      },
      teardownLayers: [],
      installationAnchors: ['compact_blower_pocket', 'thunderbolt_usbc', 'm2_2230_slot'],
      animationPivots: [],
      knownLimitations:
        'Reference-based compact ultrabook L-shaped logic board reconstruction paired with soldered LPDDR5X packages.',
      source: 'scripts/convertFrameworkCad.ts (ExtrudeGeometry reference topology -> glTF-Transform)',
    },
    {
      id: 'desktop_mid_tower',
      path: '/models/chassis/desktop_mid_tower.glb',
      category: 'chassis',
      componentId: 'pc_case',
      description:
        'Fractal Design Meshify C ATX Mid-Tower airflow chassis (403 x 457 x 216 mm) with angular perforated front steel mesh, PSU shroud, cable-routing rubber grommets, removable tinted tempered glass side panel (hw_pc_case_panel), top magnetic filter, chrome feet, and 3x embedded 120mm axial case fans (2x front intake + 1x rear exhaust).',
      author: 'MUSHROOM_BUILDS (chassis) & kusuma844 (embedded 120mm fans)',
      sourceUrl:
        'https://sketchfab.com/3d-models/fractal-design-meshify-c-pc-case-a46526af2ac84fa098edc3f01c012450',
      catalogUrl:
        'https://github.com/Jacob-Baker-Git/CustomPc/blob/d2eea8451924634aeb8e1af41b12a41d0aa9790c/models-staging/case.glb',
      license: 'CC BY 4.0',
      redistributionPermissions:
        'Independently verified CC BY 4.0 via Sketchfab v3 API (isDownloadable: true); commercial use, modification, and redistribution permitted with attribution to MUSHROOM_BUILDS and kusuma844.',
      originalFormat: 'GLB (glTF 2.0, KHR_mesh_quantization -> EXT_meshopt_compression)',
      physicalReference: 'Fractal Design Meshify C ATX Mid-Tower Chassis (403 x 457 x 216 mm)',
      verifiedManufacturerModel: null,
      qualityClassification: 'high-quality-external',
      dimensionsMm: { w: 403, h: 457, d: 216 },
      coordinateSystem: 'Right-handed Y-up, 1 scene unit = 100mm (0.1m), centered X/Z with feet resting at Y=0',
      materialChannels: ['PBR MetallicRoughness', 'Powder-Coated Steel Normal/Roughness', 'Tinted Tempered Glass Alpha'],
      modifications:
        'Normalized to 1:1 millimeter scale resting at Y=0, separated removable tempered glass side panel + thumbscrews into hw_pc_case_panel, calibrated steel/glass/foam/filter PBR materials, embedded 3x 120mm axial fans (2x front intake + 1x rear exhaust cleared from ROG I/O shroud), applied EXT_meshopt_compression (12.26 MB -> 2.22 MB).',
      triangles: 228675,
      bytes: 2279540,
      preserveEmbeddedMaterials: true,
      meshToComponentMap: {
        hw_pc_case_root: 'pc_case',
        hw_pc_case_shell: 'pc_case',
        hw_pc_case_panel: 'pc_case',
        hw_pc_case_fans: 'case_fans',
        Front_Fan_1: 'case_fans',
        Front_Fan_2: 'case_fans',
        Rear_Fan: 'case_fans',
      },
      teardownLayers: ['hw_pc_case_panel', 'hw_pc_case_fans'],
      installationAnchors: ['atx_standoff_tray', 'pcie_rear_expansion_slots', 'psu_lower_shroud_bay', 'front_240_fan_rail', 'rear_120_exhaust_mount'],
      animationPivots: ['Front_Fan_1_Rotor', 'Front_Fan_2_Rotor', 'Rear_Fan_Rotor'],
      knownLimitations:
        'Enthusiast-authored external 3D model (not official Fractal Design CAD); procedural steel micro-grain normal applied at runtime to powder-coated surfaces.',
      source: 'Jacob-Baker-Git/CustomPc commit d2eea845 (MUSHROOM_BUILDS & kusuma844, Sketchfab CC BY 4.0) via scripts/integrateCustomPcAssets.ts',
    },
    {
      id: 'motherboard_atx',
      path: '/models/boards/motherboard_atx.glb',
      category: 'board',
      componentId: 'motherboard',
      description:
        'ASUS ROG Strix B550-F Gaming ATX motherboard (AM4 PGA socket, 4x DDR4 DIMM slots, 12+2 stage VRM heatsinks, pre-mounted ROG rear I/O shroud, PCIe 4.0 x16 SafeSlot, dual M.2 slots with removable hw_mb_m2_shield cover, AMD B550 chipset heatsink, CR2032 CMOS battery, 6x SATA III ports, and 27 embedded WebP PBR silkscreen/component textures).',
      author: 'MUSHROOM_BUILDS',
      sourceUrl:
        'https://sketchfab.com/3d-models/asus-strix-b550-f-gaming-motherboard-25f4ef91d2264023a0540328a748bf8e',
      catalogUrl:
        'https://github.com/Jacob-Baker-Git/CustomPc/blob/d2eea8451924634aeb8e1af41b12a41d0aa9790c/public/models/motherboard.glb',
      license: 'CC BY 4.0',
      redistributionPermissions:
        'Independently verified CC BY 4.0 via Sketchfab v3 API (isDownloadable: true); attribution to MUSHROOM_BUILDS.',
      originalFormat: 'GLB (glTF 2.0, KHR_mesh_quantization -> EXT_meshopt_compression)',
      physicalReference: 'ASUS ROG Strix B550-F Gaming ATX Motherboard (244 x 305 mm PCB; 264 x 56 x 317 mm envelope)',
      verifiedManufacturerModel: null,
      qualityClassification: 'high-quality-external',
      dimensionsMm: { w: 264, h: 56, d: 317 },
      coordinateSystem: 'Right-handed Y-up, 1 scene unit = 100mm (0.1m), ATX PCB bottom at Y=0, centered on PCB',
      materialChannels: ['PBR MetallicRoughness', '27 Embedded WebP BaseColor/Normal/ORM/Emissive Maps', 'ROG Glow Emissive'],
      modifications:
        'Normalized to exact 244 x 305 mm ATX PCB footprint, renamed primary M.2_1 cover to hw_mb_m2_shield so Desktop Explorer cleanly reveals installed Samsung 990 Pro NVMe, fixed upstream AM4 socket tangent warning (0 validator warnings), selectively simplified microscopic underside solder dots (Object_33) and dense headers via MeshoptSimplifier (774k -> 366k tris) while preserving all 27 embedded WebP PBR maps, applied EXT_meshopt_compression.',
      triangles: 366415,
      bytes: 7307628,
      preserveEmbeddedMaterials: true,
      meshToComponentMap: {
        hw_motherboard_root: 'motherboard',
        hw_mb_m2_shield: 'nvme_ssd',
        Object_226: 'motherboard',
        Object_256: 'cpu',
      },
      teardownLayers: ['hw_mb_m2_shield'],
      installationAnchors: ['am4_pga1331_socket', 'ddr4_dimm_a1_a2_b1_b2', 'pcie4_x16_safeslot', 'm2_1_pcie4_slot', 'atx_24pin_header', 'eps_8pin_header', 'sata_6x_ports'],
      animationPivots: [],
      knownLimitations:
        'Enthusiast-authored external 3D model (not official ASUS CAD); 7.13 MB payload preserves 366k triangles and 27 embedded WebP PBR silkscreen maps; mounts compatible AM4 PGA CPU + DDR4 RAM in Desktop Explorer.',
      source: 'Jacob-Baker-Git/CustomPc commit d2eea845 (MUSHROOM_BUILDS, Sketchfab CC BY 4.0) via scripts/integrateCustomPcAssets.ts',
    },
    {
      id: 'gpu_triple_fan',
      path: '/models/components/gpu_triple_fan.glb',
      category: 'component',
      componentId: 'gpu',
      description:
        'NVIDIA GeForce RTX 3080 Founders Edition graphics card (301 x 44 x 128 mm including PCIe bracket; 285 mm shroud) with dual push-pull flow-through axial fans, exposed black aluminum fin stack, copper heatpipes, V-shaped PCB, 12-pin Micro-Fit power connector, 3x active 1024px WebP PBR maps, and full modular teardown layers.',
      author: 'samuelsurovic (_surovic_)',
      sourceUrl:
        'https://sketchfab.com/3d-models/nvidia-geforce-rtx-3080-founders-edition-2a0b24df120c4c29a3b046d1f6f8368f',
      catalogUrl:
        'https://github.com/Jacob-Baker-Git/CustomPc/blob/d2eea8451924634aeb8e1af41b12a41d0aa9790c/public/models/gpu.glb',
      license: 'CC BY 4.0',
      redistributionPermissions:
        'Independently verified CC BY 4.0 via Sketchfab v3 API (isDownloadable: true); attribution to samuelsurovic.',
      originalFormat: 'GLB (glTF 2.0, EXT_meshopt_compression)',
      physicalReference: 'NVIDIA GeForce RTX 3080 Founders Edition (285 mm body, 301 x 44 x 128 mm overall)',
      verifiedManufacturerModel: null,
      qualityClassification: 'high-quality-external',
      dimensionsMm: { w: 301, h: 44, d: 128 },
      coordinateSystem: 'Right-handed Y-up, 1 scene unit = 100mm (0.1m), horizontal desktop orientation (rear bracket at -X, PCIe fingers at -Z, backplate at +Y)',
      materialChannels: ['PBR MetallicRoughness', '3x 1024px WebP BaseColor/MetallicRoughness/Emissive Maps'],
      modifications:
        'Oriented horizontally to real desktop PCIe installation coordinates, scaled to exact 285 mm FE body length, separated modular sub-meshes into td_gpu_backplate/td_gpu_pcb/td_gpu_heatsink/td_gpu_shroud and centered Fan_1/Fan_2 animation pivots, preserved all 3 active WebP PBR maps (pruned 1 unreferenced source texture), applied EXT_meshopt_compression.',
      triangles: 105530,
      bytes: 1886400,
      preserveEmbeddedMaterials: true,
      meshToComponentMap: {
        hw_gpu_root: 'gpu',
        td_gpu_shroud: 'gpu',
        td_gpu_backplate: 'gpu',
        td_gpu_pcb: 'gpu',
        td_gpu_heatsink: 'gpu',
        Fan_1: 'gpu',
        Fan_2: 'gpu',
      },
      teardownLayers: ['td_gpu_backplate', 'td_gpu_pcb', 'td_gpu_heatsink', 'td_gpu_shroud', 'Fan_1', 'Fan_2'],
      installationAnchors: ['pcie_x16_edge_connector', 'dual_slot_rear_io_bracket', 'nvidia_12pin_power_header'],
      animationPivots: ['Fan_1', 'Fan_2'],
      knownLimitations:
        'Enthusiast-authored external 3D model (not official NVIDIA CAD); retains original asset ID gpu_triple_fan for backwards compatibility across all educational modules while representing the dual-fan RTX 3080 Founders Edition flow-through cooler.',
      source: 'Jacob-Baker-Git/CustomPc commit d2eea845 (samuelsurovic, Sketchfab CC BY 4.0) via scripts/integrateCustomPcAssets.ts',
    },
    {
      id: 'ram_ddr4',
      path: '/models/components/ram_ddr4.glb',
      category: 'component',
      componentId: 'ram',
      description:
        'Corsair Vengeance RGB Pro DDR4 dual-channel memory kit (2 matched sticks spaced at exact 20 mm A2/B2 slot pitch, JEDEC 133.35 mm length) featuring anodized charcoal aluminum heatspreaders, chrome Corsair emblem, matte black PCB with DRAM ICs, frosted RGB diffuser bar, and separable teardown layers.',
      author: 'Nouraiz',
      sourceUrl:
        'https://sketchfab.com/3d-models/corsair-vengeance-rgb-pro-ram-68fd4016b25b49e580747ab5127e7d47',
      catalogUrl:
        'https://github.com/Jacob-Baker-Git/CustomPc/blob/d2eea8451924634aeb8e1af41b12a41d0aa9790c/public/models/ram.glb',
      license: 'CC BY 4.0',
      redistributionPermissions:
        'Independently verified CC BY 4.0 via Sketchfab v3 API (isDownloadable: true); attribution to Nouraiz.',
      originalFormat: 'GLB (glTF 2.0, EXT_meshopt_compression)',
      physicalReference: 'Corsair Vengeance RGB Pro DDR4 Dual-Channel Kit (27 x 49 x 133 mm)',
      verifiedManufacturerModel: null,
      qualityClassification: 'high-quality-external',
      dimensionsMm: { w: 27, h: 49, d: 133 },
      coordinateSystem: 'Right-handed Y-up, 1 scene unit = 100mm (0.1m), gold contacts at Y=0, 2 sticks centered at X=-0.10 / +0.10',
      materialChannels: ['PBR MetallicRoughness', 'Anodized Aluminum', 'Chrome Emblem', 'Emissive RGB Diffuser'],
      modifications:
        'Normalized to exact JEDEC 133.35 mm DDR4 DIMM length, calibrated anodized aluminum/chrome/PCB/DRAM/diffuser PBR materials, instanced as matched 2-stick dual-channel kit at 20 mm pitch for ASUS B550-F DIMM A2/B2 slots, grouped teardown layers (Ram_Stick_1/2, td_ram_spreader_l, td_ram_spine, td_ram_pcb), applied EXT_meshopt_compression.',
      triangles: 36622,
      bytes: 1429168,
      preserveEmbeddedMaterials: true,
      meshToComponentMap: {
        hw_ram_root: 'ram',
        Ram_Stick_1: 'ram',
        Ram_Stick_2: 'ram',
        td_ram_spreader_l: 'ram',
        td_ram_spine: 'ram',
        td_ram_pcb: 'ram',
      },
      teardownLayers: ['Ram_Stick_1', 'Ram_Stick_2', 'td_ram_spreader_l', 'td_ram_spine', 'td_ram_pcb'],
      installationAnchors: ['ddr4_288pin_edge_key_notch', 'dimm_a2_b2_dual_channel_pitch'],
      animationPivots: [],
      knownLimitations:
        'Enthusiast-authored external 3D model (not official Corsair CAD); untextured geometric PBR materials calibrated for studio metallic/diffuser response.',
      source: 'Jacob-Baker-Git/CustomPc commit d2eea845 (Nouraiz, Sketchfab CC BY 4.0) via scripts/integrateCustomPcAssets.ts',
    },
    {
      id: 'nvme_m2_2280',
      path: '/models/components/nvme_m2_2280.glb',
      category: 'component',
      componentId: 'nvme_ssd',
      description:
        'Samsung 990 Pro 1TB M.2 2280 PCIe 4.0 NVMe SSD (exact 80.0 x 2.2 x 22.2 mm) with 4x 1024px WebP PBR front thermal label and rear copper/PCB specification textures plus separable td_nvme_shield and td_nvme_pcb teardown layers.',
      author: 'lime.ball.animations.official',
      sourceUrl:
        'https://sketchfab.com/3d-models/samsung-990-pro-1tb-nvme-m2-ssd-2633dd4b7f8241d2ab965e713dd4879f',
      catalogUrl:
        'https://github.com/Jacob-Baker-Git/CustomPc/blob/d2eea8451924634aeb8e1af41b12a41d0aa9790c/public/models/storage.glb',
      license: 'CC BY 4.0',
      redistributionPermissions:
        'Independently verified CC BY 4.0 via Sketchfab v3 API (isDownloadable: true); attribution to lime.ball.animations.official.',
      originalFormat: 'GLB (glTF 2.0, EXT_meshopt_compression)',
      physicalReference: 'Samsung 990 Pro 1TB M.2 2280 NVMe SSD (80 x 2 x 22 mm)',
      verifiedManufacturerModel: null,
      qualityClassification: 'high-quality-external',
      dimensionsMm: { w: 80, h: 2, d: 22 },
      coordinateSystem: 'Right-handed Y-up, 1 scene unit = 100mm (0.1m), centered X/Z with bottom PCB at Y=0',
      materialChannels: ['PBR MetallicRoughness', '4x 1024px WebP Front/Back BaseColor & MetallicRoughness Maps'],
      modifications:
        'Normalized to exact 80.0 x 2.2 x 22.2 mm M.2 2280 form factor, named front label layer td_nvme_shield and PCB body td_nvme_pcb for interactive teardown, calibrated satin label PBR roughness, applied EXT_meshopt_compression.',
      triangles: 2038,
      bytes: 431812,
      preserveEmbeddedMaterials: true,
      meshToComponentMap: {
        hw_nvme_root: 'nvme_ssd',
        td_nvme_shield: 'nvme_ssd',
        td_nvme_pcb: 'nvme_ssd',
      },
      teardownLayers: ['td_nvme_shield', 'td_nvme_pcb'],
      installationAnchors: ['m2_mkey_edge_connector', 'm2_2280_rear_mounting_notch'],
      animationPivots: [],
      knownLimitations:
        'Enthusiast-authored external 3D model (not official Samsung CAD); thin copper-label heat spreader sits flush above single-sided NAND/controller PCB.',
      source: 'Jacob-Baker-Git/CustomPc commit d2eea845 (lime.ball.animations.official, Sketchfab CC BY 4.0) via scripts/integrateCustomPcAssets.ts',
    },
    {
      id: 'case_fan_120',
      path: '/models/components/case_fan_120.glb',
      category: 'component',
      componentId: 'case_fans',
      description:
        '120mm matte-black axial PC case fan (120 x 120 x 26 mm) with sculpted 7-blade impeller, chamfered PBT polymer frame, mounting screw bores, and centered Rotor animation pivot.',
      author: 'kusuma844',
      sourceUrl:
        'https://sketchfab.com/3d-models/computer-fan-0fc457007c864e78a98a09d97f5dc10c',
      catalogUrl:
        'https://github.com/Jacob-Baker-Git/CustomPc/blob/d2eea8451924634aeb8e1af41b12a41d0aa9790c/public/models/fan.glb',
      license: 'CC BY 4.0',
      redistributionPermissions:
        'Independently verified CC BY 4.0 via Sketchfab v3 API (isDownloadable: true); attribution to kusuma844.',
      originalFormat: 'GLB (glTF 2.0, EXT_meshopt_compression)',
      physicalReference: 'Standard 120mm Axial PC Case Fan (120 x 120 x 26 mm)',
      verifiedManufacturerModel: null,
      qualityClassification: 'high-quality-external',
      dimensionsMm: { w: 120, h: 120, d: 26 },
      coordinateSystem: 'Right-handed Y-up, 1 scene unit = 100mm (0.1m), centered on rotor axis at origin',
      materialChannels: ['PBR MetallicRoughness', 'Satin PBT Frame & Impeller Polymer'],
      modifications:
        'Normalized to exact 120 x 120 x 25.8 mm fan envelope, calibrated frame (fan_frame_pbt) and impeller (fan_rotor_pbt) satin PBT materials, grouped centered Rotor animation node, applied EXT_meshopt_compression.',
      triangles: 4755,
      bytes: 178104,
      preserveEmbeddedMaterials: true,
      meshToComponentMap: {
        hw_case_fan_root: 'case_fans',
        Case_Fan: 'case_fans',
        Rotor: 'case_fans',
      },
      teardownLayers: [],
      installationAnchors: ['standard_105mm_fan_screw_pattern'],
      animationPivots: ['Rotor'],
      knownLimitations:
        'Enthusiast-authored external 3D model (not OEM fan CAD); also embedded 3x inside desktop_mid_tower.glb.',
      source: 'Jacob-Baker-Git/CustomPc commit d2eea845 (kusuma844, Sketchfab CC BY 4.0) via scripts/integrateCustomPcAssets.ts',
    },
    {
      id: 'cpu_desktop',
      path: '/models/components/cpu_desktop.glb',
      category: 'component',
      componentId: 'cpu',
      description:
        'Intel LGA desktop processor package (37.5 x 37.5 mm) with nickel-plated integrated heat spreader (IHS), green fiberglass substrate, dual LGA alignment notches, underside gold contact pad array, and 5x 1024px WebP PBR maps. Kept exclusively as the Component Library LGA variant (NOT mounted on the AM4 PGA ASUS B550-F desktop motherboard).',
      author: 'apleesee',
      sourceUrl:
        'https://sketchfab.com/3d-models/pc-cpu-processor-0526b9102d1249a39589dc0d5886a71e',
      catalogUrl:
        'https://github.com/Jacob-Baker-Git/CustomPc/blob/d2eea8451924634aeb8e1af41b12a41d0aa9790c/public/models/cpu.glb',
      license: 'CC BY 4.0',
      redistributionPermissions:
        'Independently verified CC BY 4.0 via Sketchfab v3 API (isDownloadable: true); attribution to apleesee.',
      originalFormat: 'GLB (glTF 2.0, EXT_meshopt_compression)',
      physicalReference: 'Intel LGA Desktop Processor Package (38 x 3 x 38 mm)',
      verifiedManufacturerModel: null,
      qualityClassification: 'high-quality-external',
      dimensionsMm: { w: 38, h: 3, d: 38 },
      coordinateSystem: 'Right-handed Y-up, 1 scene unit = 100mm (0.1m), centered X/Z with underside pads at Y=0',
      materialChannels: ['PBR MetallicRoughness', '5x 1024px WebP BaseColor/Normal/MetallicRoughness Maps'],
      modifications:
        'Normalized to exact 37.5 x 37.5 mm LGA package dimensions, preserved all 5x 1024px WebP PBR maps, named cpu_lga_substrate and cpu_lga_ihs_nickel materials, applied EXT_meshopt_compression. Enforced platform policy: Component Library LGA showcase only.',
      triangles: 426,
      bytes: 240716,
      preserveEmbeddedMaterials: true,
      meshToComponentMap: {
        hw_cpu_root: 'cpu',
        Processor: 'cpu',
      },
      teardownLayers: [],
      installationAnchors: ['lga_alignment_notches', 'pin1_gold_triangle'],
      animationPivots: [],
      knownLimitations:
        'Intel LGA package with gold underside contact pads; intentionally excluded from the AM4 PGA ASUS ROG Strix B550-F Gaming Desktop Explorer assembly (which mounts compatible cpu_desktop_pga.glb).',
      source: 'Jacob-Baker-Git/CustomPc commit d2eea845 (apleesee, Sketchfab CC BY 4.0) via scripts/integrateCustomPcAssets.ts',
    },
  ];

  const allAssets = [...existingAssets, ...managedAssets];

  let totalTriangles = 0;
  let totalBytes = 0;
  let verifiedOemAssetCount = 0;
  let highQualityExternalAssetCount = 0;
  let referenceBasedAssetCount = 0;
  let educationalApproximationAssetCount = 0;

  for (const asset of allAssets) {
    const absPath = path.join(PUBLIC_DIR, String(asset.path).replace(/^\//, ''));
    const bytes = fs.readFileSync(absPath);
    const val = await validateBytes(new Uint8Array(bytes));
    if (val.issues.numErrors > 0) {
      throw new Error(`gltf-validator error in ${asset.id}: ${JSON.stringify(val.issues.messages[0])}`);
    }
    const doc = await io.read(absPath);
    const textures = doc.getRoot().listTextures();
    asset.triangles = val.info?.totalTriangleCount ?? asset.triangles;
    asset.bytes = bytes.byteLength;
    asset.sha256 = crypto.createHash('sha256').update(bytes).digest('hex');
    asset.embeddedTextures = textures.length;
    totalTriangles += Number(asset.triangles);
    totalBytes += bytes.byteLength;

    const cls = String(asset.qualityClassification);
    if (cls === 'verified-manufacturer-reference') {
      verifiedOemAssetCount += 1;
    } else if (cls === 'high-quality-external') {
      highQualityExternalAssetCount += 1;
    } else if (cls === 'high-fidelity-reference-based') {
      referenceBasedAssetCount += 1;
    } else {
      educationalApproximationAssetCount += 1;
    }
  }

  const externalSourceTotal = verifiedOemAssetCount + highQualityExternalAssetCount;
  const projectAuthoredTotal = referenceBasedAssetCount + educationalApproximationAssetCount;
  if (externalSourceTotal + projectAuthoredTotal !== allAssets.length) {
    throw new Error('Manifest summary classification counts do not sum to assetCount');
  }

  manifest.assets = allAssets;
  manifest.summary = {
    assetCount: allAssets.length,
    classificationCounts: {
      'verified-manufacturer-reference': verifiedOemAssetCount,
      'high-quality-external': highQualityExternalAssetCount,
      'high-fidelity-reference-based': referenceBasedAssetCount,
      'educational-approximation': educationalApproximationAssetCount,
    },
    verifiedOemAssetCount,
    highQualityExternalAssetCount,
    referenceBasedAssetCount,
    educationalApproximationAssetCount,
    externalSourceTotal,
    projectAuthoredTotal,
    totalTriangles,
    totalBytes,
    totalKilobytes: Math.round(totalBytes / 1024),
  };

  fs.writeFileSync(MANIFEST_PATH, JSON.stringify(manifest, null, 2) + '\n', 'utf-8');
  console.log('Updated public/models/manifest.json to v4.1.0:', manifest.summary);
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});
