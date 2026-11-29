/**
 * Offline CAD-to-GLB Asset Pipeline Generator for HardwareLab 3D.
 *
 * Bakes all high-detail CAD-sculpted hardware components, motherboards, and
 * desktop/laptop chassis assemblies into standard binary glTF 2.0 (.glb) assets
 * in /public/models/ along with /public/models/manifest.json.
 *
 * Runtime browser loading uses THREE.GLTFLoader with lazy per-device fetching,
 * stable node IDs (hw_*), and 5-channel PBR texture hydration by material slot.
 * Any external CC0/Blender .glb can drop into /public/models/ and set
 * "preserveEmbeddedMaterials": true in manifest.json with zero code changes.
 *
 * Run via: npx --yes tsx scripts/generateGlbAssets.ts
 */

import fs from 'node:fs';
import path from 'node:path';
import * as THREE from 'three';
import { GLTFExporter } from 'three/addons/exporters/GLTFExporter.js';
import { mergeGeometries, mergeVertices } from 'three/addons/utils/BufferGeometryUtils.js';
import {
  buildRealisticAioCooler,
  buildRealisticAirCooler,
  buildRealisticCaseFan,
  buildRealisticCpu,
  buildRealisticDesktopChassis,
  buildRealisticGpu,
  buildRealisticHdd,
  buildRealisticLaptopBattery,
  buildRealisticLaptopChassisParts,
  buildRealisticLaptopCooling,
  buildRealisticMotherboard,
  buildRealisticNvmeSsd,
  buildRealisticPsu,
  buildRealisticRamStick,
  buildRealisticSataSsd,
  buildRealisticSoDimm,
  buildRealisticWifiCard,
  createExportMaterialPalette,
} from '../src/three/builders/cadHardwareModels';

// Minimal Node.js FileReader polyfill for GLTFExporter binary mode
if (typeof (globalThis as Record<string, unknown>).FileReader === 'undefined') {
  class NodeFileReader {
    result: ArrayBuffer | string | null = null;
    onloadend: (() => void) | null = null;
    onerror: ((err: unknown) => void) | null = null;

    readAsArrayBuffer(blob: Blob) {
      blob
        .arrayBuffer()
        .then((buf) => {
          this.result = buf;
          this.onloadend?.();
        })
        .catch((err) => {
          this.onerror?.(err);
        });
    }

    readAsDataURL(blob: Blob) {
      blob
        .arrayBuffer()
        .then((buf) => {
          const b64 = Buffer.from(buf).toString('base64');
          this.result = `data:${blob.type || 'application/octet-stream'};base64,${b64}`;
          this.onloadend?.();
        })
        .catch((err) => {
          this.onerror?.(err);
        });
    }
  }
  (globalThis as Record<string, unknown>).FileReader = NodeFileReader;
}

/**
 * Converts any THREE.InstancedMesh in the hierarchy into a single merged static
 * THREE.Mesh (1 draw call, standard core glTF 2.0 geometry with no extension risk).
 */
function bakeInstancedMeshesToStatic(root: THREE.Object3D): void {
  const instancedList: THREE.InstancedMesh[] = [];
  root.traverse((obj) => {
    if ((obj as THREE.InstancedMesh).isInstancedMesh) {
      instancedList.push(obj as THREE.InstancedMesh);
    }
  });

  const mat4 = new THREE.Matrix4();
  for (const inst of instancedList) {
    const parent = inst.parent;
    if (!parent) continue;

    const baseGeo = inst.geometry.index ? inst.geometry.toNonIndexed() : inst.geometry.clone();
    if (!baseGeo.getAttribute('normal')) baseGeo.computeVertexNormals();
    if (!baseGeo.getAttribute('uv')) {
      const count = baseGeo.getAttribute('position').count;
      baseGeo.setAttribute('uv', new THREE.BufferAttribute(new Float32Array(count * 2), 2));
    }

    const clones: THREE.BufferGeometry[] = [];
    for (let i = 0; i < inst.count; i++) {
      inst.getMatrixAt(i, mat4);
      const g = baseGeo.clone();
      g.applyMatrix4(mat4);
      // Keep only position, normal, uv for clean merge
      for (const attrName of Object.keys(g.attributes)) {
        if (attrName !== 'position' && attrName !== 'normal' && attrName !== 'uv') {
          g.deleteAttribute(attrName);
        }
      }
      clones.push(g);
    }
    baseGeo.dispose();

    const merged = mergeGeometries(clones, false);
    clones.forEach((g) => g.dispose());

    if (merged) {
      const indexed = mergeVertices(merged, 1e-4);
      merged.dispose();
      const staticMesh = new THREE.Mesh(indexed, inst.material);
      staticMesh.name = inst.name || 'baked_instanced_array';
      staticMesh.position.copy(inst.position);
      staticMesh.rotation.copy(inst.rotation);
      staticMesh.scale.copy(inst.scale);
      staticMesh.castShadow = inst.castShadow;
      staticMesh.receiveShadow = inst.receiveShadow;
      staticMesh.userData = { ...inst.userData };
      parent.add(staticMesh);
      parent.remove(inst);
      inst.geometry.dispose();
    }
  }

  // Also weld duplicate vertices on non-indexed ExtrudeGeometry meshes to shrink GLB payloads
  root.traverse((obj) => {
    if ((obj as THREE.Mesh).isMesh) {
      const mesh = obj as THREE.Mesh;
      if (mesh.geometry && !mesh.geometry.index) {
        const welded = mergeVertices(mesh.geometry, 1e-4);
        mesh.geometry.dispose();
        mesh.geometry = welded;
      }
    }
  });
}

function countTriangles(root: THREE.Object3D): number {
  let tris = 0;
  root.traverse((obj) => {
    if ((obj as THREE.Mesh).isMesh) {
      const geo = (obj as THREE.Mesh).geometry;
      if (geo.index) tris += geo.index.count / 3;
      else if (geo.getAttribute('position')) tris += geo.getAttribute('position').count / 3;
    }
  });
  return Math.round(tris);
}

function collectMeshMappings(root: THREE.Object3D): Record<string, string> {
  const map: Record<string, string> = {};
  root.traverse((obj) => {
    if (obj.name && obj.name.startsWith('hw_') && typeof obj.userData.componentId === 'string') {
      map[obj.name] = obj.userData.componentId;
    }
  });
  return map;
}

interface ManifestAssetEntry {
  id: string;
  path: string;
  category: 'component' | 'board' | 'chassis';
  componentId: string;
  description: string;
  triangles: number;
  bytes: number;
  preserveEmbeddedMaterials: boolean;
  meshToComponentMap: Record<string, string>;
  license: string;
  source: string;
}

const OUT_DIR = path.resolve(process.cwd(), 'public/models');

async function exportGlb(
  exporter: GLTFExporter,
  sceneRoot: THREE.Object3D,
  relPath: string
): Promise<{ bytes: number; triangles: number; meshMap: Record<string, string> }> {
  bakeInstancedMeshesToStatic(sceneRoot);
  sceneRoot.updateMatrixWorld(true);

  const triangles = countTriangles(sceneRoot);
  const meshMap = collectMeshMappings(sceneRoot);

  const glbBuffer = await new Promise<ArrayBuffer>((resolve, reject) => {
    exporter.parse(
      sceneRoot,
      (result) => {
        if (result instanceof ArrayBuffer) {
          resolve(result);
        } else {
          reject(new Error(`Expected binary ArrayBuffer for ${relPath}`));
        }
      },
      (err) => reject(err),
      { binary: true, onlyVisible: false }
    );
  });

  const absPath = path.join(OUT_DIR, relPath);
  fs.mkdirSync(path.dirname(absPath), { recursive: true });
  fs.writeFileSync(absPath, Buffer.from(glbBuffer));

  return { bytes: glbBuffer.byteLength, triangles, meshMap };
}

async function main() {
  const mats = createExportMaterialPalette();
  const exporter = new GLTFExporter();
  const manifestEntries: ManifestAssetEntry[] = [];

  const tasks: Array<{
    id: string;
    relPath: string;
    category: 'component' | 'board' | 'chassis';
    componentId: string;
    description: string;
    build: () => THREE.Object3D;
  }> = [
    // Individual Hardware Components
    {
      id: 'cpu_desktop',
      relPath: 'components/cpu_desktop.glb',
      category: 'component',
      componentId: 'cpu',
      description: 'Desktop LGA1700 CPU with winged nickel-plated IHS, laser-etched nomenclature & DataMatrix texture, edge alignment notches, 20 perimeter SMD MLCC capacitors, and underside gold LGA contact pad matrix with central SMD cavity.',
      build: () => buildRealisticCpu(mats, false),
    },
    {
      id: 'cpu_mobile_bga',
      relPath: 'components/cpu_mobile_bga.glb',
      category: 'component',
      componentId: 'cpu',
      description: 'Laptop BGA mobile SoC package with dual exposed mirror silicon chiplets, 28 perimeter SMD decoupling capacitors, underside solder array, and teal organic substrate.',
      build: () => buildRealisticCpu(mats, true),
    },
    {
      id: 'ram_ddr5',
      relPath: 'components/ram_ddr5.glb',
      category: 'component',
      componentId: 'ram',
      description: 'DDR5 DIMM desktop memory module with sculpted titanium-slate aluminum heatspreader, brushed side nameplate decal, machined top fin bar, exposed SMD PCB skirt, and notched 288-pin gold edge fingers.',
      build: () => buildRealisticRamStick(mats, true),
    },
    {
      id: 'ram_ddr4',
      relPath: 'components/ram_ddr4.glb',
      category: 'component',
      componentId: 'ram',
      description: 'DDR4 DIMM desktop memory module with low-profile anodized heatspreader, SMD PCB skirt, and offset DDR4 keying notch.',
      build: () => buildRealisticRamStick(mats, false),
    },
    {
      id: 'ram_sodimm',
      relPath: 'components/ram_sodimm.glb',
      category: 'component',
      componentId: 'sodimm',
      description: 'Laptop 262-pin SO-DIMM memory module with 8 BGA DRAM ICs, PMIC + power inductor, 14 SMD capacitors, side retention cutouts, and notched gold edge fingers.',
      build: () => buildRealisticSoDimm(mats),
    },
    {
      id: 'gpu_triple_fan',
      relPath: 'components/gpu_triple_fan.glb',
      category: 'component',
      componentId: 'gpu',
      description: 'Triple-fan dedicated graphics card with sculpted shroud & inter-fan bridges, 3 spun-metal-hub 9-blade fans, 36-fin aluminum heatsink, 4 copper heatpipes, CNC backplate with exposed rear GPU X-clamp & 16 MLCCs, flow-through vent, 12V-2x6 power header, and stamped dual-slot stainless rear I/O bracket with 3x DP + HDMI.',
      build: () => buildRealisticGpu(mats),
    },
    {
      id: 'nvme_m2_2280',
      relPath: 'components/nvme_m2_2280.glb',
      category: 'component',
      componentId: 'nvme_ssd',
      description: 'M.2 2280 PCIe 4.0 NVMe SSD with M-key gold pins, silver controller + DRAM cache + dual NAND flash packages, SMD resistor array, graphene thermal label, and mounting screw.',
      build: () => buildRealisticNvmeSsd(mats),
    },
    {
      id: 'sata_ssd_25',
      relPath: 'components/sata_ssd_25.glb',
      category: 'component',
      componentId: 'sata_ssd',
      description: '2.5-inch SATA III solid-state drive in chamfered aluminum enclosure with M3 side mounting holes and L-shaped 7-pin data + 15-pin power edge connectors.',
      build: () => buildRealisticSataSsd(mats),
    },
    {
      id: 'hdd_35',
      relPath: 'components/hdd_35.glb',
      category: 'component',
      componentId: 'hdd',
      description: '3.5-inch mechanical hard disk drive with cast-aluminum chassis, stamped stainless top cover, Torx fasteners, spindle hub, and underside controller PCB.',
      build: () => buildRealisticHdd(mats),
    },
    {
      id: 'psu_modular',
      relPath: 'components/psu_modular.glb',
      category: 'component',
      componentId: 'psu',
      description: '850W 80+ Gold fully modular ATX 3.1 power supply with concentric steel wire fan guard over 135mm intake fan, full silkscreened modular connector panel (24-pin, 8-pin, 12V-2x6, SATA), rear C14 3-prong AC inlet, illuminated rocker switch, and honeycomb exhaust.',
      build: () => buildRealisticPsu(mats),
    },
    {
      id: 'cooler_dual_tower',
      relPath: 'components/cooler_dual_tower.glb',
      category: 'component',
      componentId: 'cpu_cooler',
      description: 'Dual-tower CPU air cooler with machined copper coldplate, spring-screw mounting bar, 6 sintered copper U-heatpipes, dual 26-fin aluminum towers with brushed top covers & 12 heatpipe tips, wire clips, and twin 120mm PWM fans.',
      build: () => buildRealisticAirCooler(mats),
    },
    {
      id: 'cooler_aio_240',
      relPath: 'components/cooler_aio_240.glb',
      category: 'component',
      componentId: 'cpu_cooler',
      description: '240mm All-In-One liquid cooler with machined pump block, copper coldplate, 4-arm bracket, braided coolant tubes with compression fittings, 32-fin radiator, and dual 120mm PWM fans.',
      build: () => buildRealisticAioCooler(mats),
    },
    {
      id: 'case_fan_120',
      relPath: 'components/case_fan_120.glb',
      category: 'component',
      componentId: 'case_fans',
      description: '120mm high-static-pressure PWM case fan with circular-bore chamfered frame, rubber anti-vibration corners, 4 stator struts, and 9 swept airfoil blades.',
      build: () => buildRealisticCaseFan(mats, 0.96),
    },
    {
      id: 'wifi_m2_2230',
      relPath: 'components/wifi_m2_2230.glb',
      category: 'component',
      componentId: 'wifi_card',
      description: 'M.2 2230 Wi-Fi 6E / Bluetooth CNVi module with EMI shield can, A+E key gold contacts, and dual MHF4 micro-coax antenna snaps.',
      build: () => buildRealisticWifiCard(mats),
    },
    {
      id: 'laptop_battery',
      relPath: 'components/laptop_battery.glb',
      category: 'component',
      componentId: 'laptop_battery',
      description: 'Multi-cell 72Wh internal Lithium-Polymer laptop battery pack with segmented matte pouches, specification label, brass screw mounting tabs, and multi-wire JST harness.',
      build: () => buildRealisticLaptopBattery(mats),
    },
    {
      id: 'laptop_cooling_dual',
      relPath: 'components/laptop_cooling_dual.glb',
      category: 'component',
      componentId: 'laptop_cooling',
      description: 'Dual-blower gaming laptop thermal module with triple flattened sintered copper heatpipes, CPU+GPU coldplates with X-spring brackets, open-aperture 28-blade radial centrifugal blowers, PWM leads, and 28-fin copper exhaust stacks.',
      build: () => buildRealisticLaptopCooling(mats, true),
    },
    {
      id: 'laptop_cooling_single',
      relPath: 'components/laptop_cooling_single.glb',
      category: 'component',
      componentId: 'laptop_cooling',
      description: 'Single-blower business/ultrabook laptop cooling assembly with dual flattened copper heatpipes, X-spring coldplate, open-aperture 28-blade radial centrifugal blower, and copper exhaust fin stack.',
      build: () => buildRealisticLaptopCooling(mats, false),
    },

    // Motherboards (ATX, Micro-ATX, Mini-ITX)
    {
      id: 'motherboard_atx',
      relPath: 'boards/motherboard_atx.glb',
      category: 'board',
      componentId: 'motherboard',
      description: 'Full ATX motherboard with CNC-milled multi-fin VRM heatsinks linked by copper heatpipe, 13 ferrite chokes & DrMOS ICs, LGA ILM socket + lever, 4 detailed DIMM slots, 3 PCIe slots, dual M.2 with thermal armor, isolated Realtek audio EMI can + 6 gold audio caps, 7-segment POST debug LED, 6 SATA ports, and sculpted rear I/O stack.',
      build: () => buildRealisticMotherboard(mats, 'ATX', true),
    },
    {
      id: 'motherboard_matx',
      relPath: 'boards/motherboard_matx.glb',
      category: 'board',
      componentId: 'motherboard',
      description: 'Micro-ATX compact motherboard with CNC multi-fin VRM cooling + heatpipe, 4 DIMM slots, dual PCIe slots, dual M.2 slots with armor, isolated gold audio caps, 7-segment POST debug LED, 4 SATA ports, and rear I/O stack.',
      build: () => buildRealisticMotherboard(mats, 'Micro-ATX', true),
    },
    {
      id: 'motherboard_itx',
      relPath: 'boards/motherboard_itx.glb',
      category: 'board',
      componentId: 'motherboard',
      description: 'Mini-ITX high-density SFF motherboard with CNC multi-fin VRM array, 2 DIMM slots, single steel-armored PCIe x16 slot, M.2 NVMe, gold audio capacitors, 7-segment debug LED, 2 SATA ports, and rear I/O stack.',
      build: () => buildRealisticMotherboard(mats, 'Mini-ITX', true),
    },

    // Chassis & Laptop Unibody Assemblies
    {
      id: 'desktop_mid_tower',
      relPath: 'chassis/desktop_mid_tower.glb',
      category: 'chassis',
      componentId: 'pc_case',
      description: 'Mid-Tower airflow desktop chassis with top Front I/O console (power/reset/USB-A/USB-C/audio), open rear motherboard I/O & PSU cutouts, 7 PCIe brackets with thumbscrews, chamfered front mesh bezel, cable routing bar with rubber grommets, PSU shroud cutout window, and removable tempered glass panel.',
      build: () => {
        const { shellGroup, sidePanelGroup } = buildRealisticDesktopChassis(mats);
        shellGroup.name = 'hw_pc_case_shell';
        shellGroup.userData.isChassisShell = true;
        sidePanelGroup.name = 'hw_pc_case_panel';
        sidePanelGroup.userData.isRemovablePanel = true;
        const container = new THREE.Group();
        container.name = 'desktop_mid_tower_root';
        container.add(shellGroup, sidePanelGroup);
        return container;
      },
    },
    ...(['business', 'gaming', 'ultrabook'] as const).map((profile) => ({
      id: `laptop_${profile}`,
      relPath: `chassis/laptop_${profile}.glb`,
      category: 'chassis' as const,
      componentId: 'front_panel',
      description: `Bead-blasted CNC-machined ${profile} laptop unibody assembly with profile-specific styling (Business TrackPoint & RJ45 / Gaming extended copper-finned rear exhaust shelf & dGPU / Ultrabook slim wedge & oversized Force-Touch pad), 78-key beveled keyboard, laser-drilled CNC speaker grilles, fingerprint power ring, irregular stepped internal motherboard with EMI cans, ZIF ribbons, eDP & Wi-Fi coax leads, speaker chambers, and 10-screw Torx bottom cover.`,
      build: () => {
        const parts = buildRealisticLaptopChassisParts(mats, profile);
        parts.deckGroup.name = 'hw_laptop_deck';
        parts.deckGroup.userData.isChassisShell = true;
        parts.lidPivot.name = 'hw_laptop_lid_pivot';
        parts.lidGroup.name = 'hw_laptop_lid';
        parts.internalMotherboardGroup.name = 'hw_laptop_board';
        parts.bottomCoverGroup.name = 'hw_laptop_bottom';
        parts.bottomCoverGroup.userData.isRemovablePanel = true;
        const container = new THREE.Group();
        container.name = `laptop_${profile}_root`;
        container.userData.dims = parts.dims;
        container.add(
          parts.deckGroup,
          parts.lidPivot,
          parts.internalMotherboardGroup,
          parts.bottomCoverGroup
        );
        return container;
      },
    })),
  ];

  let totalBytes = 0;
  let totalTris = 0;

  for (const t of tasks) {
    const obj = t.build();
    const { bytes, triangles, meshMap } = await exportGlb(exporter, obj, t.relPath);
    totalBytes += bytes;
    totalTris += triangles;

    manifestEntries.push({
      id: t.id,
      path: `/models/${t.relPath}`,
      category: t.category,
      componentId: t.componentId,
      description: t.description,
      triangles,
      bytes,
      preserveEmbeddedMaterials: false,
      meshToComponentMap: meshMap,
      license: 'CC0-1.0 (Original CAD-sculpted binary glTF 2.0 educational hardware asset)',
      source: 'scripts/generateGlbAssets.ts + src/three/builders/cadHardwareModels.ts',
    });

    // Free temporary geometry
    obj.traverse((child) => {
      if ((child as THREE.Mesh).isMesh) {
        (child as THREE.Mesh).geometry?.dispose();
      }
    });
  }

  const manifest = {
    schemaVersion: '1.0.0',
    generator: 'HardwareLab 3D CAD-to-GLB Asset Pipeline',
    generatedAt: new Date().toISOString(),
    notes:
      'All models are standard binary glTF 2.0 (.glb) assets with stable hw_* node names mapped to educational component IDs. Runtime PBR materials are hydrated by material slot name (mat_*) using 5-channel normal/roughness/metalness/AO maps. To swap in an externally authored Blender/CC0 .glb with embedded PBR textures, replace the .glb file and set preserveEmbeddedMaterials: true.',
    summary: {
      assetCount: manifestEntries.length,
      totalTriangles: totalTris,
      totalBytes,
      totalKilobytes: Math.round(totalBytes / 1024),
    },
    assets: manifestEntries,
  };

  fs.writeFileSync(path.join(OUT_DIR, 'manifest.json'), JSON.stringify(manifest, null, 2), 'utf8');
  console.log(
    `Generated ${manifestEntries.length} GLB hardware assets (${Math.round(totalBytes / 1024)} KB total, ${totalTris.toLocaleString()} triangles) in public/models/`
  );
}

main().catch((err) => {
  console.error('Failed to generate GLB assets:', err);
  process.exit(1);
});
