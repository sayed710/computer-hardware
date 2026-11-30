import fs from 'node:fs';
import path from 'node:path';
import { validateBytes } from 'gltf-validator';

const ROOT_DIR = process.cwd();
const PUBLIC_DIR = path.join(ROOT_DIR, 'public');
const MANIFEST_PATH = path.join(PUBLIC_DIR, 'models', 'manifest.json');

async function main() {
  const manifest = JSON.parse(fs.readFileSync(MANIFEST_PATH, 'utf-8'));

  manifest.schemaVersion = '4.0.0';
  manifest.generator =
    'scripts/convertFrameworkCad.ts + scripts/integrateExternalGlbs.ts (occt-import-js + @gltf-transform/core/functions + meshoptimizer + Khronos gltf-validator)';
  manifest.generatedAt = new Date().toISOString();
  manifest.notes =
    'Multi-provider hybrid hardware library (v4.0.0): 2 verified official manufacturer CAD assemblies from Framework Computer Inc. (STEP -> GLB via occt-import-js, CC BY 4.0), 16 externally authored PBR GLBs from vinish.dev (CC BY 4.0), 3 distinct irregular-contour OEM-reference laptop mainboards (gaming, business, ultrabook), and 12 project-authored educational variant GLBs, plus Poly Haven CC0 studio HDRI and American Walnut workbench PBR maps. Validated with zero errors via Khronos gltf-validator. No Blender required.';

  manifest.workbenchTextures = {
    diffuse: '/textures/workbench/walnut_diff_1k.jpg',
    normal: '/textures/workbench/walnut_nor_1k.jpg',
    roughness: '/textures/workbench/walnut_rough_1k.jpg',
    sourceUrl: 'https://polyhaven.com/a/american_walnut_veneer',
    author: 'Poly Haven (CC0 Texture Library)',
    license: 'CC0-1.0',
  };

  // Remap existing v3.0.0 classifications to the honest 5-tier v4.0.0 taxonomy
  const existingAssets = (manifest.assets as Array<Record<string, unknown>>)
    .filter(
      (a) =>
        ![
          'framework13_battery',
          'framework16_expansion_bay',
          'laptop_board_gaming',
          'laptop_board_business',
          'laptop_board_ultrabook',
        ].includes(String(a.id))
    )
    .map((a) => {
      const prev = String(a.qualityClassification || '');
      if (prev === 'high-fidelity-external' || prev === 'high-quality-external') {
        a.qualityClassification = 'high-quality-external';
      } else {
        a.qualityClassification = 'educational-approximation';
      }
      return a;
    });

  const newAssets: Array<Record<string, unknown>> = [
    {
      id: 'framework13_battery',
      path: '/models/components/framework13_battery.glb',
      category: 'component',
      componentId: 'laptop_battery',
      description:
        'Official Framework Laptop 13 multi-cell Li-Po battery pack (55Wh/61Wh mechanical envelope) converted directly from Framework Computer Inc. STEP CAD (FWKNAQ9_G01_20210911.stp) via OpenCASCADE WASM (occt-import-js) + MeshoptSimplifier, preserving molded polymer frame, 4 Li-Po pouch cells, BMS PCB, captive M2 fasteners, NTC thermistor, Kapton strip, and 10-pin harness.',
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
      triangles: 28440,
      bytes: 1191848,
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
        'Converted from official 3D mechanical STEP CAD; silkscreen text graphics are omitted from STEP B-Rep geometry and represented with satin PBR materials.',
      source:
        'Official Framework Computer Inc. STEP CAD (CC BY 4.0), converted via occt-import-js + @gltf-transform + MeshoptSimplifier',
    },
    {
      id: 'framework16_expansion_bay',
      path: '/models/components/framework16_expansion_bay.glb',
      category: 'component',
      componentId: 'nvme_ssd',
      description:
        'Official Framework Laptop 16 Expansion Bay Dual M.2 2280 NVMe SSD reference module converted directly from Framework Computer Inc. STEP CAD (FW_SSD_PCB_REF_DESIGN_0.stp) via OpenCASCADE WASM (occt-import-js), preserving notched OEM PCB, dual mounted M.2 2280 SSDs, precision M-Key sockets, brass standoffs, power inductors, and gold interposer blocks.',
      author: 'Framework Computer Inc.',
      sourceUrl:
        'https://github.com/FrameworkComputer/ExpansionBay/blob/main/Electrical/Dual_M.2_Adapter/FW_SSD_PCB_REF_DESIGN_0.stp',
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
        'Converted from official Framework 16 Expansion Bay reference STEP CAD; mounted inside the Gaming Laptop profile rear expansion bay.',
      source:
        'Official Framework Computer Inc. STEP CAD (CC BY 4.0), converted via occt-import-js + @gltf-transform + MeshoptSimplifier',
    },
    {
      id: 'laptop_board_gaming',
      path: '/models/boards/laptop_board_gaming.glb',
      category: 'board',
      componentId: 'motherboard',
      description:
        '16-inch performance gaming laptop irregular-contour system board referencing HP OMEN 16 and Framework Laptop 16 internal topology: deep twin rear centrifugal fan cutouts, discrete mobile GPU silicon die + 6x GDDR6 VRAM packages, 10-phase VRM inductors/MOSFETs, rear Expansion Bay interposer header, right I/O daughterboard, ZIF FFC ribbons, and stereo speaker enclosures.',
      author: 'HardwareLab 3D Project (OEM Reference Topology)',
      sourceUrl: 'local://scripts/convertFrameworkCad.ts',
      license: 'MIT (Project-Authored)',
      redistributionPermissions: 'Bundled project-authored OEM-reference GLB.',
      originalFormat: 'GLB (glTF 2.0)',
      physicalReference: '16-inch Gaming Laptop Irregular Mainboard (HP OMEN 16 / Framework 16 class, 344 x 201 mm)',
      verifiedManufacturerModel: null,
      qualityClassification: 'high-fidelity-reference-based',
      dimensionsMm: { w: 344, h: 11, d: 201 },
      coordinateSystem: 'Right-handed Y-up, 1 scene unit = 100mm (0.1m)',
      materialChannels: ['PBR MetallicRoughness'],
      triangles: 1304,
      bytes: 58616,
      preserveEmbeddedMaterials: true,
      meshToComponentMap: {
        hw_laptop_board_gaming: 'motherboard',
        hw_laptop_pcb_substrate: 'motherboard',
        hw_laptop_dgpu_die: 'gpu',
        hw_laptop_dgpu_substrate: 'gpu',
      },
      teardownLayers: [],
      installationAnchors: [
        'dual_blower_cutouts',
        'expansion_bay_interposer',
        'sodimm_slots',
        'm2_2280_slot',
      ],
      animationPivots: [],
      knownLimitations:
        'Reference-based irregular-contour reconstruction matching 16-inch gaming laptop teardown architecture (not an official OEM CAD file).',
      source: 'scripts/convertFrameworkCad.ts (ExtrudeGeometry OEM-reference topology -> glTF-Transform)',
    },
    {
      id: 'laptop_board_business',
      path: '/models/boards/laptop_board_business.glb',
      category: 'board',
      componentId: 'motherboard',
      description:
        '14-inch modular business laptop asymmetric irregular-contour mainboard referencing Framework Laptop 13 internal topology: right-rear single-blower fan cutout, 4 modular USB-C expansion-card receptacles, 7-phase VRM array, dual EMI shield cans, CMOS battery, SO-DIMM retention brackets, ZIF ribbons, coax Wi-Fi leads, and dual speakers.',
      author: 'HardwareLab 3D Project (OEM Reference Topology)',
      sourceUrl: 'local://scripts/convertFrameworkCad.ts',
      license: 'MIT (Project-Authored)',
      redistributionPermissions: 'Bundled project-authored OEM-reference GLB.',
      originalFormat: 'GLB (glTF 2.0)',
      physicalReference: '14-inch Modular Business Laptop Mainboard (Framework Laptop 13 class, 301 x 192 mm)',
      verifiedManufacturerModel: null,
      qualityClassification: 'high-fidelity-reference-based',
      dimensionsMm: { w: 301, h: 11, d: 192 },
      coordinateSystem: 'Right-handed Y-up, 1 scene unit = 100mm (0.1m)',
      materialChannels: ['PBR MetallicRoughness'],
      triangles: 1208,
      bytes: 50612,
      preserveEmbeddedMaterials: true,
      meshToComponentMap: {
        hw_laptop_board_business: 'motherboard',
        hw_laptop_pcb_substrate: 'motherboard',
      },
      teardownLayers: [],
      installationAnchors: ['single_blower_cutout', 'usb_c_expansion_ports', 'sodimm_slots', 'm2_2280_slot'],
      animationPivots: [],
      knownLimitations:
        'Reference-based asymmetric reconstruction inspired by Framework Laptop 13 mechanical dimensions (not an official OEM STEP export).',
      source: 'scripts/convertFrameworkCad.ts (ExtrudeGeometry OEM-reference topology -> glTF-Transform)',
    },
    {
      id: 'laptop_board_ultrabook',
      path: '/models/boards/laptop_board_ultrabook.glb',
      category: 'board',
      componentId: 'motherboard',
      description:
        '13.5-inch ultrabook compact L-shaped high-density logic board leaving maximum chassis area for slim battery cells: right-rear blower pocket, 5-phase compact SoC VRM, low-profile EMI shields, dual Thunderbolt USB-C ports, M.2 2230 bay, and slim acoustic speakers.',
      author: 'HardwareLab 3D Project (OEM Reference Topology)',
      sourceUrl: 'local://scripts/convertFrameworkCad.ts',
      license: 'MIT (Project-Authored)',
      redistributionPermissions: 'Bundled project-authored OEM-reference GLB.',
      originalFormat: 'GLB (glTF 2.0)',
      physicalReference: '13.5-inch Ultrabook L-Shaped HDI Logic Board (273 x 186 mm)',
      verifiedManufacturerModel: null,
      qualityClassification: 'high-fidelity-reference-based',
      dimensionsMm: { w: 273, h: 10, d: 186 },
      coordinateSystem: 'Right-handed Y-up, 1 scene unit = 100mm (0.1m)',
      materialChannels: ['PBR MetallicRoughness'],
      triangles: 1096,
      bytes: 43024,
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
      source: 'scripts/convertFrameworkCad.ts (ExtrudeGeometry OEM-reference topology -> glTF-Transform)',
    },
  ];

  const allAssets = [...existingAssets, ...newAssets];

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
  console.log('Updated public/models/manifest.json to v4.0.0:', manifest.summary);
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});
