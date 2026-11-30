import crypto from 'node:crypto';
import fs from 'node:fs';
import path from 'node:path';
import { validateBytes } from 'gltf-validator';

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
]);

async function main() {
  const manifest = JSON.parse(fs.readFileSync(MANIFEST_PATH, 'utf-8'));

  manifest.schemaVersion = '4.1.0';
  manifest.generator =
    'scripts/convertFrameworkCad.ts + scripts/reconstructFramework13Pilot.ts + scripts/integrateExternalGlbs.ts (occt-import-js + @gltf-transform/core/functions + meshoptimizer + Khronos gltf-validator)';
  manifest.generatedAt = new Date().toISOString();
  manifest.notes =
    'Multi-provider hybrid hardware library (v4.1.0): 5 verified official manufacturer CAD assemblies from Framework Computer Inc. (STEP -> GLB via occt-import-js, CC BY 4.0: Framework Laptop 13 full articulated chassis/lid/keyboard/expansion-cards/D-cover, Framework 13 Li-Po battery pack, Framework 13 webcam module, Framework Expansion Card, and Framework 16 Dual-M.2 Expansion Bay), 16 externally authored PBR GLBs from vinish.dev (CC BY 4.0), 4 reference-based hardware reconstructions (including Framework Laptop 13 DXF-derived mainboard from official Mainboard/2D/fw_main_pcb_generic_2_w_fan_2.dxf + tray.scad bosses and 64.8mm blower thermal assembly), and 11 project-authored educational variant GLBs, plus Poly Haven CC0 studio HDRI and American Walnut workbench PBR maps. Validated with zero errors via Khronos gltf-validator. No Blender required.';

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
  ];

  const allAssets = [...existingAssets, ...managedAssets];

  let totalTriangles = 0;
  let totalBytes = 0;
  let verifiedOemAssetCount = 0;
  let externalAssetCount = 0;
  let referenceBasedAssetCount = 0;
  let internalAssetCount = 0;

  for (const asset of allAssets) {
    const absPath = path.join(PUBLIC_DIR, String(asset.path).replace(/^\//, ''));
    const bytes = fs.readFileSync(absPath);
    const val = await validateBytes(new Uint8Array(bytes));
    if (val.issues.numErrors > 0) {
      throw new Error(`gltf-validator error in ${asset.id}: ${JSON.stringify(val.issues.messages[0])}`);
    }
    asset.triangles = val.info?.totalTriangleCount ?? asset.triangles;
    asset.bytes = bytes.byteLength;
    asset.sha256 = crypto.createHash('sha256').update(bytes).digest('hex');
    totalTriangles += Number(asset.triangles);
    totalBytes += bytes.byteLength;

    const cls = String(asset.qualityClassification);
    if (cls === 'verified-manufacturer-reference') {
      verifiedOemAssetCount += 1;
      externalAssetCount += 1;
    } else if (cls === 'high-quality-external') {
      externalAssetCount += 1;
    } else if (cls === 'high-fidelity-reference-based') {
      referenceBasedAssetCount += 1;
      internalAssetCount += 1;
    } else {
      internalAssetCount += 1;
    }
  }

  manifest.assets = allAssets;
  manifest.summary = {
    assetCount: allAssets.length,
    verifiedOemAssetCount,
    externalAssetCount,
    referenceBasedAssetCount,
    internalAssetCount,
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
