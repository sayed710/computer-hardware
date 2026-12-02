import React, { useEffect, useRef, useState } from 'react';
import * as THREE from 'three';
import { OrbitControls } from 'three/addons/controls/OrbitControls.js';
import { RectAreaLightUniformsLib } from 'three/addons/lights/RectAreaLightUniformsLib.js';
import { HDRLoader } from 'three/addons/loaders/HDRLoader.js';
import {
  CameraPreset,
  CameraProjection,
  DesktopCoolerType,
  DeviceAssemblyClassification,
  GraphicsQuality,
  Language,
  LaptopProfile,
  LightingPreset,
  MotherboardFormFactor,
  ThemeMode,
  ViewingMode,
} from '../types/hardware';
import { classifySceneAssembly, getAssetLoadTelemetry } from './assets/glbAssetLoader';
import { createProceduralTextures, ProceduralTextures } from './textures';
import { createMaterialLibrary, HardwareMaterialLibrary } from './materials';
import {
  buildDesktopPcSceneAsync,
  buildIsolatedComponentSceneAsync,
  buildLaptopSceneAsync,
  buildMotherboardExplorerSceneAsync,
  BuiltHardwareScene,
} from './builders/hardwareScenes';

const STUDIO_HDRI_PATH = '/env/studio_small_09_1k.hdr';

export type ViewportMode = 'desktop' | 'laptop' | 'motherboard' | 'isolated';

export interface HardwareViewport3DProps {
  mode: ViewportMode;
  language: Language;
  theme: ThemeMode;
  quality?: GraphicsQuality;
  reducedMotion?: boolean;
  viewingMode?: ViewingMode;
  cameraProjection?: CameraProjection;
  exposure?: number;
  explodeFactor?: number;
  componentExplodeFactor?: number;
  xrayMode?: boolean;
  showLabels?: boolean;
  showCables?: boolean;
  sidePanelRemoved?: boolean;
  bottomCoverRemoved?: boolean;
  laptopLidAngle?: number;
  laptopProfile?: LaptopProfile;
  motherboardFormFactor?: MotherboardFormFactor;
  showDataFlow?: boolean;
  showPowerFlow?: boolean;
  showCoolingFlow?: boolean;
  desktopCoolerType?: DesktopCoolerType;
  lightingPreset?: LightingPreset;
  isolatedMeshKey?: string | null;
  selectedComponentId?: string | null;
  hiddenComponentIds?: string[];
  removedComponentIds?: string[];
  disconnectedBattery?: boolean;
  tracedComponentId?: string | null;
  visibleOnlyComponentIds?: string[] | null;
  cameraPreset?: CameraPreset;
  cameraTrigger?: number;
  focusComponentTrigger?: number;
  workbenchMode?: boolean;
  fansRunning?: boolean;
  compact?: boolean;
  onSelectComponent?: (componentId: string) => void;
  onTelemetryUpdate?: (info: {
    hdriLoaded: boolean;
    fallbackCount: number;
    loadedGlbCount: number;
    externalGlbCount: number;
    verifiedOemGlbCount: number;
    qualityClassification: string;
    assemblyClassification: DeviceAssemblyClassification;
  }) => void;
  testId?: string;
}

interface LabelMarker {
  id: string;
  text: string;
  x: number;
  y: number;
  visible: boolean;
}

// Reusable scratch math objects (Zero GC inside render ticks)
const _vec3A = new THREE.Vector3();
const _vec3B = new THREE.Vector3();
const _box3 = new THREE.Box3();
const _ndc = new THREE.Vector2();

let rectAreaLibInit = false;

function detectSoftwareWebGL(): boolean {
  try {
    const canvas = document.createElement('canvas');
    const gl = canvas.getContext('webgl2') || canvas.getContext('webgl');
    if (!gl) return true;
    const ext = gl.getExtension('WEBGL_debug_renderer_info');
    const param = ext ? ext.UNMASKED_RENDERER_WEBGL : gl.RENDERER;
    const gpu = String(gl.getParameter(param) || '');
    gl.getExtension('WEBGL_lose_context')?.loseContext();
    return /SwiftShader|llvmpipe|softpipe|Software|Basic Render/i.test(gpu);
  } catch {
    return true;
  }
}

/**
 * Builds a high-dynamic-range procedural Photography Softbox Studio scene
 * for PMREMGenerator baking. Produces crisp, realistic specular highlights
 * along CNC aluminum bevels, brushed nickel IHS, copper heatpipes, and glass.
 */
function createStudioSoftboxEnvironmentScene(): THREE.Scene {
  const envScene = new THREE.Scene();
  envScene.background = new THREE.Color(0x161d28);

  const boxGeo = new THREE.BoxGeometry(1, 1, 1);

  // Dark matte studio enclosure walls
  const studioRoom = new THREE.Mesh(
    new THREE.BoxGeometry(28, 18, 28),
    new THREE.MeshBasicMaterial({ color: 0x151c27, side: THREE.BackSide })
  );
  envScene.add(studioRoom);

  const addSoftbox = (
    w: number,
    h: number,
    d: number,
    x: number,
    y: number,
    z: number,
    colorHex: number,
    intensity: number,
    rotX = 0,
    rotY = 0
  ) => {
    const mat = new THREE.MeshBasicMaterial({
      color: new THREE.Color(colorHex).multiplyScalar(intensity),
    });
    const m = new THREE.Mesh(boxGeo, mat);
    m.scale.set(w, h, d);
    m.position.set(x, y, z);
    m.rotation.set(rotX, rotY, 0);
    envScene.add(m);
  };

  // Large Overhead Diffused Softbox (primary metallic highlight band)
  addSoftbox(10, 0.25, 6.5, 0, 8.2, 0.5, 0xfff8ee, 3.2);
  // Front-Right Warm Key Softbox (reveals chassis & PCB depth)
  addSoftbox(5.5, 5.2, 0.25, 7.5, 4.2, 8.2, 0xfff3e0, 2.7, 0, -0.58);
  // Front-Left Cool Fill Strip (gives brushed aluminum crisp contrast)
  addSoftbox(5.2, 4.6, 0.25, -8.4, 3.5, 6.8, 0xdbeafe, 1.9, 0, 0.62);
  // Rear Rim Edge Light Strip (separates dark powder-coated steel from backdrop)
  addSoftbox(12.5, 1.4, 0.25, 0, 5.8, -10.5, 0x93c5fd, 2.4);
  // Subtle Lower Bounce Card (prevents bottom of GPUs & laptop internals from crushing to black)
  addSoftbox(14, 0.2, 14, 0, -7.8, 0, 0x334155, 0.9);

  return envScene;
}

function getPresetCameraCoords(
  mode: ViewportMode,
  preset: CameraPreset
): { pos: [number, number, number]; target: [number, number, number] } {
  const isDesktop = mode === 'desktop';
  const target: [number, number, number] = isDesktop
    ? [0, 2.28, 0]
    : mode === 'laptop'
      ? [0, 0.68, -0.05]
      : [0, 0.34, 0];
  const dist = isDesktop ? 7.15 : mode === 'isolated' ? 3.65 : 4.65;

  switch (preset) {
    case 'macro':
      if (isDesktop) return { pos: [1.35, 2.7, 2.45], target: [-0.45, 2.55, -0.05] };
      if (mode === 'laptop') return { pos: [0.25, 1.55, 1.65], target: [0, 0.16, -0.22] };
      if (mode === 'motherboard') return { pos: [0.95, 1.45, 1.05], target: [-0.15, 0.14, -0.35] };
      return { pos: [1.15, 0.92, 1.4], target: [0, 0.34, 0] };
    case 'internal':
      if (isDesktop) return { pos: [0.35, 2.32, 3.65], target: [-0.15, 2.25, -0.25] };
      // Underside teardown framing: hinge/mainboard at TOP of frame, battery at BOTTOM (matching real teardown photos!)
      if (mode === 'laptop') return { pos: [0.0, -3.55, -0.68], target: [0, 0.06, 0.02] };
      if (mode === 'motherboard') return { pos: [0.1, 2.35, 1.45], target: [0, 0.14, -0.1] };
      return { pos: [0.3, 1.25, 2.05], target: [0, 0.34, 0] };
    case 'connectors':
      if (isDesktop) return { pos: [-3.8, 2.15, -3.6], target: [-0.6, 2.05, -0.15] };
      if (mode === 'laptop') return { pos: [-2.85, 0.58, 0.35], target: [-1.15, 0.08, -0.52] };
      if (mode === 'motherboard') return { pos: [-2.4, 1.45, -1.8], target: [-0.85, 0.18, -0.35] };
      return { pos: [-1.85, 0.75, 1.55], target: [0, 0.34, 0] };
    case 'pcb':
      if (isDesktop) return { pos: [0.15, 2.48, 2.9], target: [-0.1, 2.42, -0.32] };
      if (mode === 'laptop') return { pos: [0, -2.55, -0.62], target: [0, 0.06, -0.42] };
      if (mode === 'motherboard') return { pos: [0, 3.85, 0.05], target: [0, 0.12, 0] };
      return { pos: [0, 2.45, 0.32], target: [0, 0.34, 0] };
    case 'front':
      return { pos: [0, target[1] + 0.14, dist], target };
    case 'back':
      return { pos: [0, target[1] + 0.14, -dist], target };
    case 'top':
      return { pos: [0, target[1] + dist * 0.95, 0.02], target };
    case 'bottom':
      if (mode === 'laptop') {
        return { pos: [0, -4.15, -0.55], target: [0, 0.06, 0.0] };
      }
      return { pos: [0, target[1] - dist * 0.88, 0.42], target };
    case 'left':
      return { pos: [-dist, target[1] + 0.2, 0], target };
    case 'right':
      return { pos: [dist, target[1] + 0.2, 0], target };
    case 'iso':
    default:
      if (isDesktop) return { pos: [3.85, 3.05, 5.9], target };
      if (mode === 'laptop') return { pos: [3.15, 2.35, 3.65], target: [0, 0.58, -0.05] };
      if (mode === 'motherboard') return { pos: [2.4, 3.35, 3.05], target };
      return { pos: [2.42, 1.85, 3.0], target: [0, 0.54, 0] };
  }
}

function computeIsolatedCameraCoords(
  root: THREE.Object3D,
  preset: CameraPreset,
  fovDeg: number,
  aspect: number
): { pos: [number, number, number]; target: [number, number, number]; minDistance: number; distance: number } {
  root.updateWorldMatrix(true, true);
  const box = new THREE.Box3().setFromObject(root);
  if (box.isEmpty()) {
    const fallback = getPresetCameraCoords('isolated', preset);
    return { ...fallback, minDistance: 0.35, distance: 3.2 };
  }
  const center = new THREE.Vector3();
  const size = new THREE.Vector3();
  box.getCenter(center);
  box.getSize(size);

  const sphere = new THREE.Sphere();
  box.getBoundingSphere(sphere);
  const radius = Math.max(sphere.radius, 0.35);

  const vFovRad = THREE.MathUtils.degToRad(fovDeg);
  const hFovRad = 2 * Math.atan(Math.tan(vFovRad * 0.5) * Math.max(aspect, 0.65));
  const limitingHalfFov = Math.min(vFovRad, hFovRad) * 0.5;
  // Target ~68% viewport coverage for crisp macro inspection
  const baseDist = Math.max((radius / Math.sin(limitingHalfFov)) * 0.86, radius * 1.9);

  let dir = new THREE.Vector3(0.62, 0.44, 0.78);
  let distScale = 1.0;

  switch (preset) {
    case 'macro':
      dir.set(0.48, 0.34, 0.82);
      distScale = 0.72;
      break;
    case 'internal':
      dir.set(0.24, 0.52, 0.82);
      distScale = 0.88;
      break;
    case 'connectors':
      dir.set(-0.76, 0.3, 0.58);
      distScale = 0.86;
      break;
    case 'pcb':
      dir.set(0.05, 0.96, 0.28);
      distScale = 0.92;
      break;
    case 'front':
      dir.set(0, 0.08, 1);
      distScale = 0.96;
      break;
    case 'back':
      dir.set(0, 0.08, -1);
      distScale = 0.96;
      break;
    case 'top':
      dir.set(0, 1, 0.04);
      distScale = 0.98;
      break;
    case 'bottom':
      dir.set(0, -1, 0.14);
      distScale = 0.98;
      break;
    case 'left':
      dir.set(-1, 0.12, 0);
      distScale = 0.96;
      break;
    case 'right':
      dir.set(1, 0.12, 0);
      distScale = 0.96;
      break;
    case 'iso':
    default:
      dir.set(0.62, 0.44, 0.78);
      distScale = 0.96;
      break;
  }

  dir.normalize();
  const distance = Math.max(baseDist * distScale, 0.78);
  const pos: [number, number, number] = [
    center.x + dir.x * distance,
    center.y + dir.y * distance,
    center.z + dir.z * distance,
  ];
  return {
    pos,
    target: [center.x, center.y, center.z],
    minDistance: Math.max(0.22, radius * 0.52),
    distance: Number(distance.toFixed(3)),
  };
}

const LAPTOP_WORKBENCH_REST_SLOTS: Record<string, [number, number, number]> = {
  laptop_bottom_cover: [-2.42, 0.03, 0.15],
  sodimm: [2.32, 0.06, -0.92],
  nvme_ssd: [2.32, 0.06, -0.18],
  wifi_card: [2.32, 0.06, 0.46],
  laptop_cooling: [-2.34, 0.09, -1.08],
  laptop_battery: [2.32, 0.08, 1.24],
};

const DESKTOP_WORKBENCH_REST_SLOTS: Record<string, [number, number, number]> = {
  gpu: [2.25, 0.24, 1.35],
  ram: [2.15, 0.18, 0.28],
  nvme_ssd: [2.15, 0.08, -0.45],
  cpu_cooler: [2.28, 0.34, -1.18],
  cpu: [2.15, 0.06, 1.95],
};

function disposeSceneObject3D(obj: THREE.Object3D) {
  obj.traverse((child) => {
    if ((child as THREE.Mesh).isMesh) {
      const mesh = child as THREE.Mesh;
      // Preserve cached GLB BufferGeometries while freeing scene-local cables/pipes
      if (!mesh.userData.sharedGlbGeometry) {
        mesh.geometry?.dispose();
      }
    }
  });
}

export const HardwareViewport3D: React.FC<HardwareViewport3DProps> = (props) => {
  const {
    mode,
    language,
    theme,
    quality = 'high',
    reducedMotion = false,
    viewingMode = 'study',
    cameraProjection = 'perspective',
    exposure = 0.98,
    explodeFactor = 0,
    componentExplodeFactor = 0,
    xrayMode = false,
    showLabels = false,
    showCables = true,
    sidePanelRemoved = true,
    bottomCoverRemoved = true,
    laptopLidAngle = 112,
    laptopProfile = 'business',
    motherboardFormFactor = 'ATX',
    showDataFlow = false,
    showPowerFlow = false,
    showCoolingFlow = false,
    desktopCoolerType = 'air',
    lightingPreset = 'studio',
    isolatedMeshKey = null,
    selectedComponentId = null,
    hiddenComponentIds = [],
    removedComponentIds = [],
    disconnectedBattery = false,
    tracedComponentId = null,
    visibleOnlyComponentIds = null,
    cameraPreset = 'iso',
    cameraTrigger = 0,
    focusComponentTrigger = 0,
    workbenchMode = false,
    fansRunning = true,
    compact = false,
    onSelectComponent,
    testId = 'hardware-viewport-3d',
  } = props;

  const mountRef = useRef<HTMLDivElement | null>(null);
  const [webglError, setWebglError] = useState<string | null>(null);
  const [hoveredLabel, setHoveredLabel] = useState<string | null>(null);
  const [labels, setLabels] = useState<LabelMarker[]>([]);
  const [loadingModels, setLoadingModels] = useState(false);
  const [loadedAssetCount, setLoadedAssetCount] = useState(0);
  const [hdriLoaded, setHdriLoaded] = useState(false);
  const [fallbackCount, setFallbackCount] = useState(0);
  const [assemblyClassification, setAssemblyClassification] =
    useState<DeviceAssemblyClassification>('mixed-educational-assembly');

  const propsRef = useRef(props);
  propsRef.current = props;

  const engineRef = useRef<{
    requestRender: () => void;
    rebuildScene: () => void;
    rebuildQualityMaterials: () => void;
    applyVisualState: () => void;
    applyProjection: () => void;
    triggerCameraPreset: (preset: CameraPreset) => void;
    focusComponent: (componentId: string) => void;
    updateThemeLighting: () => void;
  } | null>(null);

  useEffect(() => {
    const container = mountRef.current;
    if (!container) return;

    const isSoftwareGl = detectSoftwareWebGL();
    let renderer: THREE.WebGLRenderer;
    try {
      renderer = new THREE.WebGLRenderer({
        antialias: !isSoftwareGl,
        powerPreference: 'high-performance',
        alpha: false,
      });
    } catch {
      setWebglError('WebGL is unavailable on this browser or device.');
      return;
    }

    renderer.outputColorSpace = THREE.SRGBColorSpace;
    renderer.toneMapping = THREE.ACESFilmicToneMapping;
    renderer.toneMappingExposure = propsRef.current.exposure ?? 0.98;
    renderer.shadowMap.enabled = !isSoftwareGl && (propsRef.current.quality ?? 'high') !== 'low';
    renderer.shadowMap.type = THREE.PCFSoftShadowMap;

    const applyPixelRatio = () => {
      const q = propsRef.current.quality ?? 'high';
      const maxDpr = isSoftwareGl ? 1 : q === 'ultra' || q === 'high' ? 2 : q === 'low' ? 1 : 1.5;
      renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, maxDpr));
    };
    applyPixelRatio();

    let viewportW = Math.max(container.clientWidth, 300);
    let viewportH = Math.max(container.clientHeight, 220);
    renderer.setSize(viewportW, viewportH);
    renderer.domElement.style.display = 'block';
    renderer.domElement.style.width = '100%';
    renderer.domElement.style.height = '100%';
    renderer.domElement.setAttribute('aria-label', 'Interactive 3D Hardware Viewport');
    container.innerHTML = '';
    container.appendChild(renderer.domElement);

    const scene = new THREE.Scene();

    // Immediate procedural studio softbox PMREM (zero black frame + offline fallback)
    const pmremGenerator = new THREE.PMREMGenerator(renderer);
    pmremGenerator.compileEquirectangularShader();
    const studioEnvScene = createStudioSoftboxEnvironmentScene();
    const fallbackEnvTarget = pmremGenerator.fromScene(studioEnvScene, 0.035);
    scene.environment = fallbackEnvTarget.texture;
    studioEnvScene.traverse((o) => {
      if ((o as THREE.Mesh).isMesh) {
        (o as THREE.Mesh).geometry?.dispose();
        const m = (o as THREE.Mesh).material;
        if (Array.isArray(m)) m.forEach((x) => x.dispose());
        else m?.dispose();
      }
    });

    // Upgrade asynchronously to real CC0 Poly Haven Studio HDRI (/public/env/studio_small_09_1k.hdr)
    let hdriEnvTarget: THREE.WebGLRenderTarget | null = null;
    let isHdriActive = false;
    const hdrLoader = new HDRLoader();
    hdrLoader.load(
      STUDIO_HDRI_PATH,
      (hdrTexture) => {
        if (disposed) {
          hdrTexture.dispose();
          return;
        }
        try {
          hdrTexture.mapping = THREE.EquirectangularReflectionMapping;
          const nextTarget = pmremGenerator.fromEquirectangular(hdrTexture);
          hdrTexture.dispose();
          hdriEnvTarget = nextTarget;
          scene.environment = hdriEnvTarget.texture;
          isHdriActive = true;
          setHdriLoaded(true);
          const tel = getAssetLoadTelemetry();
          const sceneTel = classifySceneAssembly(builtScene ? builtScene.loadedAssetIds : []);
          setAssemblyClassification(sceneTel.assemblyClassification);
          propsRef.current.onTelemetryUpdate?.({
            hdriLoaded: true,
            fallbackCount: tel.fallbackAssetIds.length,
            loadedGlbCount: sceneTel.loadedGlbCount,
            externalGlbCount: sceneTel.externalGlbCount,
            verifiedOemGlbCount: sceneTel.verifiedOemGlbCount,
            qualityClassification: tel.qualityClassification,
            assemblyClassification: sceneTel.assemblyClassification,
          });
          requestRender();
        } catch {
          hdrTexture.dispose();
        }
      },
      undefined,
      () => {
        // Keep procedural studio softbox PMREM if HDRI fetch fails
      }
    );

    // Dual-camera inspection rig: Perspective (near=0.02 macro anti-clipping) + Orthographic
    const perspCamera = new THREE.PerspectiveCamera(40, viewportW / viewportH, 0.02, 100);
    const orthoCamera = new THREE.OrthographicCamera(-3, 3, 2, -2, 0.02, 100);
    const initialCam = getPresetCameraCoords(propsRef.current.mode, propsRef.current.cameraPreset ?? 'iso');
    perspCamera.position.set(...initialCam.pos);
    orthoCamera.position.set(...initialCam.pos);

    let activeCamera: THREE.PerspectiveCamera | THREE.OrthographicCamera =
      propsRef.current.cameraProjection === 'orthographic' ? orthoCamera : perspCamera;

    const controls = new OrbitControls(activeCamera, renderer.domElement);
    controls.target.set(...initialCam.target);
    controls.enableDamping = !isSoftwareGl;
    controls.dampingFactor = 0.07;
    controls.minDistance = 0.35;
    controls.maxDistance = 15.5;
    controls.enablePan = true;

    const syncOrthoFrustum = () => {
      const aspect = viewportW / Math.max(viewportH, 1);
      const dist = Math.max(activeCamera.position.distanceTo(controls.target), 0.5);
      const halfH = dist * Math.tan(THREE.MathUtils.degToRad(perspCamera.fov * 0.5));
      const halfW = halfH * aspect;
      orthoCamera.left = -halfW;
      orthoCamera.right = halfW;
      orthoCamera.top = halfH;
      orthoCamera.bottom = -halfH;
      orthoCamera.updateProjectionMatrix();
    };
    syncOrthoFrustum();
    controls.update();

    // Studio 3-Point Key / Cool Fill / Rim Lighting Rig + Optional Softbox RectAreaLight on GPU
    const hemiLight = new THREE.HemisphereLight(0xe0f2fe, 0x1e293b, 0.78);
    scene.add(hemiLight);

    const keyLight = new THREE.DirectionalLight(0xfff6ea, 1.75);
    keyLight.position.set(5.2, 8.8, 6.2);
    keyLight.castShadow = !isSoftwareGl && (propsRef.current.quality ?? 'high') !== 'low';
    const initShadowRes =
      (propsRef.current.quality ?? 'high') === 'ultra' || (propsRef.current.quality ?? 'high') === 'high'
        ? 2048
        : 1024;
    keyLight.shadow.mapSize.set(initShadowRes, initShadowRes);
    keyLight.shadow.camera.left = -4.8;
    keyLight.shadow.camera.right = 4.8;
    keyLight.shadow.camera.top = 5.2;
    keyLight.shadow.camera.bottom = -4.2;
    keyLight.shadow.bias = -0.0004;
    keyLight.shadow.normalBias = 0.018;
    scene.add(keyLight);

    const fillLight = new THREE.DirectionalLight(0xc7d2fe, 1.05);
    fillLight.position.set(-5.8, 4.2, 5.4);
    scene.add(fillLight);

    const rimLight = new THREE.DirectionalLight(0x93c5fd, 1.0);
    rimLight.position.set(-4.8, 5.2, -5.8);
    scene.add(rimLight);

    // Under-stage Studio Bounce Light (illuminates laptop teardown internals & GPU fans cleanly from below)
    const underLight = new THREE.DirectionalLight(0xe2e8f0, 1.65);
    underLight.position.set(0.8, -6.5, 2.4);
    scene.add(underLight);

    let overheadSoftbox: THREE.RectAreaLight | null = null;
    if (!isSoftwareGl && (propsRef.current.quality ?? 'high') !== 'low') {
      if (!rectAreaLibInit) {
        RectAreaLightUniformsLib.init();
        rectAreaLibInit = true;
      }
      overheadSoftbox = new THREE.RectAreaLight(0xfff8f0, 2.2, 5.5, 3.8);
      overheadSoftbox.position.set(0.5, 6.2, 1.5);
      overheadSoftbox.lookAt(0, 1.5, 0);
      scene.add(overheadSoftbox);
    }

    // 5-Channel PBR Textures & Materials (supports dynamic high/low quality switching)
    let activeQuality: GraphicsQuality = propsRef.current.quality ?? 'high';
    let textures: ProceduralTextures = createProceduralTextures(
      renderer.capabilities.getMaxAnisotropy(),
      activeQuality
    );
    let mats: HardwareMaterialLibrary = createMaterialLibrary(textures, isSoftwareGl, activeQuality);

    // Soft Studio Contact Shadow Grounding Plane + Subtle Workbench Floor
    const shadowPlaneMat = new THREE.MeshBasicMaterial({
      map: textures.contactShadow,
      transparent: true,
      opacity: 0.58,
      depthWrite: false,
    });
    const shadowPlane = new THREE.Mesh(new THREE.CircleGeometry(4.4, 48), shadowPlaneMat);
    shadowPlane.rotation.x = -Math.PI / 2;
    shadowPlane.position.y = -0.008;
    scene.add(shadowPlane);

    const gridHelper = new THREE.GridHelper(11, 22, 0x334155, 0x1e293b);
    gridHelper.position.y = -0.018;
    (gridHelper.material as THREE.Material).transparent = true;
    (gridHelper.material as THREE.Material).opacity = 0.22;
    scene.add(gridHelper);

    // Optional Virtual Repair Workbench (Poly Haven CC0 American Walnut PBR + Anti-Static ESD Mat)
    const workbenchGroup = new THREE.Group();
    workbenchGroup.visible = false;
    let workbenchBuilt = false;
    const workbenchDisposableTextures: THREE.Texture[] = [];
    const workbenchDisposableMats: THREE.Material[] = [];
    const workbenchDisposableGeos: THREE.BufferGeometry[] = [];

    function ensureWorkbenchBuilt() {
      if (workbenchBuilt) return;
      workbenchBuilt = true;

      const texLoader = new THREE.TextureLoader();
      const maxAniso = Math.min(renderer.capabilities.getMaxAnisotropy(), 8);
      const loadTile = (url: string, isColor: boolean) => {
        const t = texLoader.load(url, () => requestRender());
        t.wrapS = THREE.RepeatWrapping;
        t.wrapT = THREE.RepeatWrapping;
        t.repeat.set(2.5, 1.8);
        t.anisotropy = maxAniso;
        if (isColor) t.colorSpace = THREE.SRGBColorSpace;
        workbenchDisposableTextures.push(t);
        return t;
      };

      const woodDiff = loadTile('/textures/workbench/walnut_diff_1k.jpg', true);
      const woodNor = loadTile('/textures/workbench/walnut_nor_1k.jpg', false);
      const woodRough = loadTile('/textures/workbench/walnut_rough_1k.jpg', false);

      const deskMat = new THREE.MeshStandardMaterial({
        color: 0x76563e,
        map: woodDiff,
        normalMap: woodNor,
        normalScale: new THREE.Vector2(0.75, 0.75),
        roughnessMap: woodRough,
        roughness: 0.84,
        metalness: 0.03,
        envMapIntensity: 0.34,
      });
      workbenchDisposableMats.push(deskMat);

      const deskGeo = new THREE.BoxGeometry(15.5, 0.26, 10.2);
      workbenchDisposableGeos.push(deskGeo);
      const deskMesh = new THREE.Mesh(deskGeo, deskMat);
      deskMesh.position.set(0, -0.155, 0);
      deskMesh.receiveShadow = true;
      workbenchGroup.add(deskMesh);

      // Procedural Anti-Static ESD Silicone Repair Mat Canvas Texture (1024x768)
      const esdCanvas = document.createElement('canvas');
      esdCanvas.width = 1024;
      esdCanvas.height = 768;
      const ctx = esdCanvas.getContext('2d');
      if (ctx) {
        ctx.fillStyle = '#1b354b';
        ctx.fillRect(0, 0, 1024, 768);
        // Subtle matte silicone border lip
        ctx.strokeStyle = '#315978';
        ctx.lineWidth = 10;
        ctx.strokeRect(18, 18, 988, 732);
        // Measurement grid
        ctx.strokeStyle = 'rgba(148, 197, 232, 0.14)';
        ctx.lineWidth = 1;
        for (let x = 48; x <= 780; x += 36) {
          ctx.beginPath();
          ctx.moveTo(x, 48);
          ctx.lineTo(x, 700);
          ctx.stroke();
        }
        for (let y = 48; y <= 700; y += 36) {
          ctx.beginPath();
          ctx.moveTo(48, y);
          ctx.lineTo(780, y);
          ctx.stroke();
        }
        // Screw-organizer tray cells on right side of ESD mat
        ctx.strokeStyle = 'rgba(186, 230, 253, 0.34)';
        ctx.lineWidth = 2;
        for (let r = 0; r < 6; r++) {
          ctx.strokeRect(818, 56 + r * 102, 152, 86);
        }
        // ESD symbol & technical ruler markings
        ctx.fillStyle = 'rgba(186, 230, 253, 0.55)';
        ctx.font = 'bold 18px monospace';
        ctx.fillText('ESD SAFE WORKSTATION · 10^6–10^9 OHM · GROUNDED', 52, 732);
        ctx.font = '13px monospace';
        for (let cm = 0; cm <= 20; cm += 2) {
          ctx.fillText(`${cm * 2}cm`, 48 + cm * 36, 716);
        }
      }
      const esdTex = new THREE.CanvasTexture(esdCanvas);
      esdTex.colorSpace = THREE.SRGBColorSpace;
      esdTex.anisotropy = maxAniso;
      workbenchDisposableTextures.push(esdTex);

      const esdMat = new THREE.MeshStandardMaterial({
        map: esdTex,
        roughness: 0.84,
        metalness: 0.04,
        envMapIntensity: 0.65,
      });
      workbenchDisposableMats.push(esdMat);

      const esdGeo = new THREE.BoxGeometry(7.2, 0.022, 5.1);
      workbenchDisposableGeos.push(esdGeo);
      const esdMatMesh = new THREE.Mesh(esdGeo, esdMat);
      esdMatMesh.position.set(0, -0.015, 0);
      esdMatMesh.receiveShadow = true;
      workbenchGroup.add(esdMatMesh);

      // Brass ESD grounding snap button on top-left corner of mat
      const snapGeo = new THREE.CylinderGeometry(0.08, 0.09, 0.025, 20);
      const snapMat = new THREE.MeshStandardMaterial({ color: 0xd4a53a, metalness: 0.88, roughness: 0.28 });
      workbenchDisposableGeos.push(snapGeo);
      workbenchDisposableMats.push(snapMat);
      const snapMesh = new THREE.Mesh(snapGeo, snapMat);
      snapMesh.position.set(-3.2, -0.002, -2.15);
      workbenchGroup.add(snapMesh);
    }
    scene.add(workbenchGroup);

    let builtScene: BuiltHardwareScene | null = null;
    const contentHolder = new THREE.Group();
    scene.add(contentHolder);

    const selectionBox = new THREE.BoxHelper(new THREE.Object3D(), 0x38bdf8);
    selectionBox.visible = false;
    scene.add(selectionBox);

    const hoverBox = new THREE.BoxHelper(new THREE.Object3D(), 0xfbbf24);
    hoverBox.visible = false;
    scene.add(hoverBox);

    let curExplode = propsRef.current.explodeFactor ?? 0;
    let curTeardown = propsRef.current.componentExplodeFactor ?? 0;
    let curLidDeg = propsRef.current.laptopLidAngle ?? 112;
    let curPanelSlide = propsRef.current.sidePanelRemoved ? 1 : 0;
    let curBottomSlide = propsRef.current.bottomCoverRemoved ? 1 : 0;
    let camTransition: { pos: THREE.Vector3; target: THREE.Vector3 } | null = null;
    let hoveredComponentId: string | null = null;

    let frameId = 0;
    let renderBusy = false;
    let renderDirty = false;
    let selectionDirty = true;
    let controlsDirty = true;
    let disposed = false;
    let buildSequence = 0;
    let lastTickTime = performance.now();
    let lastSceneLoadMs = 0;
    let lastIsolatedCameraDistance: number | null = null;

    function afterDraw(cb: () => void, delayMs = 80) {
      if (disposed) return;
      const gl = renderer.getContext() as WebGL2RenderingContext;
      if (gl && typeof gl.fenceSync === 'function') {
        const sync = gl.fenceSync(gl.SYNC_GPU_COMMANDS_COMPLETE, 0);
        gl.flush();
        const poll = () => {
          if (disposed) {
            if (sync) gl.deleteSync(sync);
            return;
          }
          const state = sync && gl.getSyncParameter(sync, gl.SYNC_STATUS);
          if (state === gl.UNSIGNALED) {
            frameId = window.setTimeout(poll, 5);
          } else {
            if (sync) gl.deleteSync(sync);
            frameId = window.setTimeout(cb, delayMs);
          }
        };
        frameId = window.setTimeout(poll, 5);
      } else {
        frameId = window.setTimeout(cb, delayMs);
      }
    }

    function updateProjectedLabels() {
      const p = propsRef.current;
      if (!p.showLabels || p.viewingMode === 'realistic' || !builtScene || p.compact) {
        setLabels((prev) => (prev.length === 0 ? prev : []));
        return;
      }
      const rect = renderer.domElement.getBoundingClientRect();
      const nextLabels: LabelMarker[] = [];
      const placedBoxes: Array<{ x: number; y: number; w: number; h: number }> = [];
      const seen = new Set<string>();
      for (const part of builtScene.parts) {
        if (part.isRemovablePanel || part.isCable || !part.group.visible) continue;
        if (seen.has(part.componentId)) continue;
        seen.add(part.componentId);
        _box3.setFromObject(part.group);
        if (_box3.isEmpty()) continue;
        _box3.getCenter(_vec3A);
        _vec3A.project(activeCamera);
        const inFront = _vec3A.z < 1 && _vec3A.z > -1;
        const sx = Math.round(((_vec3A.x + 1) / 2) * rect.width);
        let sy = Math.round(((-_vec3A.y + 1) / 2) * rect.height);
        const labelText = p.language === 'ar' ? part.labelAr : part.labelEn;
        const estW = Math.min(180, Math.max(68, labelText.length * 7.2 + 20));
        const estH = 26;

        let collides = false;
        for (let attempt = 0; attempt < 4; attempt++) {
          collides = placedBoxes.some(
            (b) => Math.abs(sx - b.x) < (estW + b.w) * 0.5 && Math.abs(sy - b.y) < (estH + b.h) * 0.52
          );
          if (!collides) break;
          sy += attempt % 2 === 0 ? -28 : 56;
        }

        const inBounds =
          sx > estW * 0.5 + 12 &&
          sx < rect.width - estW * 0.5 - 12 &&
          sy > 58 &&
          sy < rect.height - 132;

        if (inFront && inBounds && !collides) {
          placedBoxes.push({ x: sx, y: sy, w: estW, h: estH });
          nextLabels.push({
            id: part.componentId,
            text: labelText,
            x: sx,
            y: sy,
            visible: true,
          });
        }
      }
      setLabels(nextLabels);
    }

    function applyTransformsAndCheckSettled(
      dt: number,
      fanDt: number
    ): { transformMoving: boolean; fansActive: boolean } {
      const p = propsRef.current;
      const instant = isSoftwareGl || Boolean(p.reducedMotion);
      const targetExplode = p.explodeFactor ?? 0;
      const targetTeardown = p.componentExplodeFactor ?? 0;
      const targetLid = p.laptopLidAngle ?? 112;
      const targetPanel = p.sidePanelRemoved ? 1 : 0;
      const targetBottom = p.bottomCoverRemoved ? 1 : 0;

      const lambda = 9;
      curExplode = instant ? targetExplode : THREE.MathUtils.damp(curExplode, targetExplode, lambda, dt);
      curTeardown = instant ? targetTeardown : THREE.MathUtils.damp(curTeardown, targetTeardown, lambda, dt);
      curLidDeg = instant ? targetLid : THREE.MathUtils.damp(curLidDeg, targetLid, lambda, dt);
      curPanelSlide = instant ? targetPanel : THREE.MathUtils.damp(curPanelSlide, targetPanel, lambda, dt);
      curBottomSlide = instant ? targetBottom : THREE.MathUtils.damp(curBottomSlide, targetBottom, lambda, dt);

      let moving =
        Math.abs(curExplode - targetExplode) > 0.005 ||
        Math.abs(curTeardown - targetTeardown) > 0.005 ||
        Math.abs(curLidDeg - targetLid) > 0.25 ||
        Math.abs(curPanelSlide - targetPanel) > 0.005 ||
        Math.abs(curBottomSlide - targetBottom) > 0.005;

      if (builtScene) {
        const hiddenSet = new Set(p.hiddenComponentIds ?? []);
        const removedSet = new Set(p.removedComponentIds ?? []);
        const showLaptopInternals =
          p.mode === 'laptop' && (curBottomSlide > 0.04 || curExplode > 0.04 || Boolean(p.xrayMode));
        const useDeckLift = p.mode === 'laptop' && !builtScene.lidPivot?.userData.noDeckLift;
        const deckLiftY = useDeckLift ? curBottomSlide * 0.16 : 0;

        for (const part of builtScene.parts) {
          const isRemoved = removedSet.has(part.componentId);
          if (part.isRemovablePanel) {
            if (p.mode === 'desktop') {
              part.group.visible = curPanelSlide < 0.96 && !removedSet.has('pc_case_panel');
              part.group.position.copy(part.basePosition);
              part.group.position.z += curPanelSlide * 2.0;
            } else if (p.mode === 'laptop') {
              const restCover = p.workbenchMode && removedSet.has('laptop_bottom_cover');
              if (restCover) {
                const slot = LAPTOP_WORKBENCH_REST_SLOTS.laptop_bottom_cover;
                part.group.visible = true;
                part.group.position.set(slot[0], slot[1], slot[2]);
              } else {
                part.group.visible = (part.isInternalLaptopBay ? showLaptopInternals : true) && curBottomSlide < 0.96;
                part.group.position.copy(part.basePosition);
                part.group.position.y -= curBottomSlide * 1.65;
              }
            }
          } else if (isRemoved) {
            if (part.isCable) {
              part.group.visible = false;
            } else {
              const restSlot =
                p.mode === 'laptop'
                  ? LAPTOP_WORKBENCH_REST_SLOTS[part.componentId]
                  : DESKTOP_WORKBENCH_REST_SLOTS[part.componentId];
              if (restSlot && p.workbenchMode) {
                part.group.visible = !hiddenSet.has(part.componentId);
                part.group.position.set(restSlot[0], restSlot[1], restSlot[2]);
              } else {
                part.group.visible = false;
              }
            }
          } else {
            if (part.isInternalLaptopBay) {
              part.group.visible = showLaptopInternals && !hiddenSet.has(part.componentId);
            }
            part.group.position.copy(part.basePosition).addScaledVector(part.explodeOffset, curExplode);
            if (part.isLaptopDeck && deckLiftY > 0.001) {
              part.group.position.y += deckLiftY;
            }
            if (p.mode === 'laptop' && part.componentId === 'laptop_battery' && p.disconnectedBattery) {
              part.group.position.z += 0.11;
            }
          }
        }

        if (builtScene.teardownLayers && builtScene.teardownLayers.length > 0) {
          for (const layer of builtScene.teardownLayers) {
            layer.node.position.copy(layer.basePosition).addScaledVector(layer.explodeOffset, curTeardown);
          }
        }

        if (builtScene.lidPivot) {
          const offsetDeg =
            typeof builtScene.lidPivot.userData.lidAngleOffsetDeg === 'number'
              ? builtScene.lidPivot.userData.lidAngleOffsetDeg
              : 0;
          builtScene.lidPivot.rotation.x = THREE.MathUtils.degToRad(offsetDeg - curLidDeg);
          if (typeof builtScene.lidPivot.userData.baseY === 'number') {
            builtScene.lidPivot.position.y =
              builtScene.lidPivot.userData.baseY + deckLiftY + curExplode * 0.58;
          }
        }
      }

      if (camTransition) {
        if (instant) {
          activeCamera.position.copy(camTransition.pos);
          controls.target.copy(camTransition.target);
          camTransition = null;
          if (activeCamera === orthoCamera) syncOrthoFrustum();
        } else {
          const factor = 1 - Math.exp(-8 * dt);
          activeCamera.position.lerp(camTransition.pos, factor);
          controls.target.lerp(camTransition.target, factor);
          if (activeCamera === orthoCamera) syncOrthoFrustum();
          if (
            activeCamera.position.distanceTo(camTransition.pos) < 0.025 &&
            controls.target.distanceTo(camTransition.target) < 0.025
          ) {
            activeCamera.position.copy(camTransition.pos);
            controls.target.copy(camTransition.target);
            camTransition = null;
          } else {
            moving = true;
          }
        }
      }

      let fansActive = false;
      if (
        builtScene &&
        builtScene.fanRotors &&
        builtScene.fanRotors.length > 0 &&
        (p.fansRunning ?? true) &&
        !Boolean(p.reducedMotion)
      ) {
        fansActive = true;
        const twoPi = Math.PI * 2;
        for (const rotor of builtScene.fanRotors) {
          rotor.node.rotation[rotor.axis] = (rotor.node.rotation[rotor.axis] + rotor.speed * fanDt) % twoPi;
        }
      }

      return { transformMoving: moving, fansActive };
    }

    function updateSelectionOutlines() {
      const p = propsRef.current;
      if (!builtScene || p.viewingMode === 'realistic') {
        selectionBox.visible = false;
        hoverBox.visible = false;
        return;
      }

      const selPart = p.selectedComponentId
        ? builtScene.parts.find(
            (pt) => pt.componentId === p.selectedComponentId && pt.group.visible && !pt.isRemovablePanel
          )
        : undefined;
      if (selPart) {
        selectionBox.setFromObject(selPart.group);
        selectionBox.visible = true;
      } else {
        selectionBox.visible = false;
      }

      const hovPart =
        hoveredComponentId && hoveredComponentId !== p.selectedComponentId
          ? builtScene.parts.find(
              (pt) => pt.componentId === hoveredComponentId && pt.group.visible && !pt.isRemovablePanel
            )
          : undefined;
      if (hovPart) {
        hoverBox.setFromObject(hovPart.group);
        hoverBox.visible = true;
      } else {
        hoverBox.visible = false;
      }
    }

    function publishMetrics(renderMs: number) {
      const p = propsRef.current;
      const tel = getAssetLoadTelemetry();
      const sceneAssetIds = builtScene ? builtScene.loadedAssetIds : [];
      const sceneTel = classifySceneAssembly(sceneAssetIds);
      (window as unknown as Record<string, unknown>).__HARDWARELAB_METRICS__ = {
        mode: p.isolatedMeshKey ? 'isolated' : p.mode,
        laptopProfile: p.laptopProfile ?? 'business',
        motherboardFormFactor: p.motherboardFormFactor ?? 'ATX',
        isolatedMeshKey: p.isolatedMeshKey ?? null,
        quality: activeQuality,
        viewingMode: p.viewingMode ?? 'study',
        projection: p.cameraProjection ?? 'perspective',
        hdriActive: isHdriActive,
        hdriPath: isHdriActive ? STUDIO_HDRI_PATH : 'procedural-fallback',
        manifestVersion: tel.manifestVersion,
        sceneLoadedAssetIds: sceneAssetIds,
        loadedGlbCount: sceneTel.loadedGlbCount,
        externalGlbCount: sceneTel.externalGlbCount,
        verifiedOemGlbCount: sceneTel.verifiedOemGlbCount,
        referenceBasedGlbCount: sceneTel.referenceBasedGlbCount,
        internalGlbCount: sceneTel.internalGlbCount,
        assemblyClassification: sceneTel.assemblyClassification,
        globalLoadedGlbCount: tel.loadedGlbIds.length,
        qualityClassification: tel.qualityClassification,
        fallbackAssetIds: tel.fallbackAssetIds,
        triangles: renderer.info.render.triangles,
        drawCalls: renderer.info.render.calls,
        geometries: renderer.info.memory.geometries,
        textures: renderer.info.memory.textures,
        lastRenderMs: Number(renderMs.toFixed(2)),
        lastSceneLoadMs: Number(lastSceneLoadMs.toFixed(1)),
        fansRunning: Boolean(p.fansRunning ?? true) && !Boolean(p.reducedMotion),
        activeFanCount: builtScene?.fanRotors?.length ?? 0,
        showDataFlow: Boolean(p.showDataFlow),
        showPowerFlow: Boolean(p.showPowerFlow),
        showCoolingFlow: Boolean(p.showCoolingFlow),
        removedComponentIds: p.removedComponentIds ?? [],
        isolatedCameraDistance: lastIsolatedCameraDistance,
        isSoftwareGl,
      };
    }

    let labelTimer = 0;
    function requestRender() {
      if (disposed) return;
      if (renderBusy) {
        renderDirty = true;
        return;
      }
      renderBusy = true;
      frameId = requestAnimationFrame(() => {
        if (disposed) return;
        renderDirty = false;
        const now = performance.now();
        const rawDt = Math.max(0.001, (now - lastTickTime) / 1000);
        const dt = Math.min(0.05, rawDt);
        const fanDt = Math.min(0.16, rawDt);
        lastTickTime = now;

        const { transformMoving, fansActive } = applyTransformsAndCheckSettled(dt, fanDt);
        const stillMoving = transformMoving || fansActive;
        controls.update();
        if (transformMoving || selectionDirty) {
          updateSelectionOutlines();
          selectionDirty = false;
        }

        // Auto-clear workbench tabletop whenever camera orbits underneath (e.g., laptop underside teardown)
        const wantWorkbench = Boolean(propsRef.current.workbenchMode);
        if (wantWorkbench) {
          ensureWorkbenchBuilt();
          const cameraBelowTable = activeCamera.position.y < -0.12;
          workbenchGroup.visible = !cameraBelowTable;
          gridHelper.visible = false;
        } else {
          workbenchGroup.visible = false;
          gridHelper.visible = true;
        }

        const t0 = performance.now();
        renderer.render(scene, activeCamera);
        const renderMs = performance.now() - t0;
        publishMetrics(renderMs);

        if ((transformMoving || controlsDirty) && (now - labelTimer > 120 || !transformMoving)) {
          labelTimer = now;
          controlsDirty = false;
          updateProjectedLabels();
        }

        const done = () => {
          renderBusy = false;
          if (disposed) return;
          if (renderDirty || stillMoving) {
            requestRender();
          }
        };
        if (isSoftwareGl) afterDraw(done, !transformMoving && fansActive ? 110 : 80);
        else done();
      });
    }

    function updateThemeLighting() {
      const p = propsRef.current;
      const isDark = p.theme === 'dark';
      const bgHex = isDark ? 0x0b1019 : 0xeff3f8;
      scene.background = new THREE.Color(bgHex);
      scene.fog = new THREE.Fog(bgHex, 13, 28);

      const isIsoTurntable = p.mode === 'isolated' || Boolean(p.isolatedMeshKey);
      const isoBoost = isIsoTurntable ? 1.12 : 1.0;
      const userExp = p.exposure ?? 0.98;

      // Tighten studio contact shadow under laptop rubber feet vs mid-tower desktop footprint
      if (p.mode === 'laptop') {
        shadowPlane.scale.set(0.56, 0.46, 1);
        shadowPlane.position.y = -0.009;
      } else {
        shadowPlane.scale.set(1, 1, 1);
        shadowPlane.position.y = -0.008;
      }

      const preset = p.lightingPreset ?? 'studio';
      if (preset === 'bright') {
        keyLight.intensity = 1.95 * isoBoost;
        hemiLight.intensity = 0.92 * isoBoost;
        fillLight.intensity = 1.05 * isoBoost;
        rimLight.intensity = 0.98 * isoBoost;
        underLight.intensity = 1.45 * isoBoost;
        if (overheadSoftbox) overheadSoftbox.intensity = 2.35 * isoBoost;
        renderer.toneMappingExposure = userExp * 1.06;
      } else if (preset === 'contrast') {
        keyLight.intensity = 1.85 * isoBoost;
        hemiLight.intensity = 0.48 * isoBoost;
        fillLight.intensity = 0.58 * isoBoost;
        rimLight.intensity = 1.28 * isoBoost;
        underLight.intensity = 1.15 * isoBoost;
        if (overheadSoftbox) overheadSoftbox.intensity = 1.55 * isoBoost;
        renderer.toneMappingExposure = userExp * 0.94;
      } else {
        keyLight.intensity = 1.58 * isoBoost;
        hemiLight.intensity = (isDark ? 0.72 : 0.86) * isoBoost;
        fillLight.intensity = 0.92 * isoBoost;
        rimLight.intensity = 0.92 * isoBoost;
        underLight.intensity = 1.42 * isoBoost;
        if (overheadSoftbox) overheadSoftbox.intensity = 1.85 * isoBoost;
        renderer.toneMappingExposure = isIsoTurntable ? userExp * 1.05 : userExp;
      }

      // Deterministic non-visual camera inspection hook for automated visual regression captures
      (window as unknown as Record<string, unknown>).__HARDWARELAB_SET_VIEW__ = (
        pos: [number, number, number],
        target: [number, number, number]
      ) => {
        camTransition = null;
        activeCamera.position.set(pos[0], pos[1], pos[2]);
        controls.target.set(target[0], target[1], target[2]);
        if (activeCamera === orthoCamera) syncOrthoFrustum();
        controls.update();
        requestRender();
      };
      requestRender();
    }

    function applyProjection() {
      const wantOrtho = (propsRef.current.cameraProjection ?? 'perspective') === 'orthographic';
      const nextCam = wantOrtho ? orthoCamera : perspCamera;
      if (nextCam === activeCamera) return;
      nextCam.position.copy(activeCamera.position);
      nextCam.quaternion.copy(activeCamera.quaternion);
      activeCamera = nextCam;
      if (wantOrtho) {
        orthoCamera.zoom = 1;
        syncOrthoFrustum();
      } else {
        perspCamera.aspect = viewportW / Math.max(viewportH, 1);
        perspCamera.updateProjectionMatrix();
      }
      controls.object = activeCamera;
      controls.update();
      requestRender();
    }

    function applyVisualState() {
      if (!builtScene) return;
      const p = propsRef.current;
      const hiddenSet = new Set(p.hiddenComponentIds ?? []);

      const showLaptopInternals =
        p.mode === 'laptop' &&
        (Boolean(p.bottomCoverRemoved) || (p.explodeFactor ?? 0) > 0.04 || Boolean(p.xrayMode));

      const removedSet = new Set(p.removedComponentIds ?? []);
      for (const part of builtScene.parts) {
        if (part.isCable) {
          part.group.visible = Boolean(p.showCables) && !hiddenSet.has(part.componentId) && !removedSet.has(part.componentId);
        } else if (part.isInternalLaptopBay && !part.isRemovablePanel) {
          const restVisible = Boolean(p.workbenchMode && removedSet.has(part.componentId));
          part.group.visible = (showLaptopInternals || restVisible) && !hiddenSet.has(part.componentId);
        } else if (!part.isRemovablePanel) {
          const restVisible = Boolean(p.workbenchMode && removedSet.has(part.componentId));
          part.group.visible = (!removedSet.has(part.componentId) || restVisible) && !hiddenSet.has(part.componentId);
        }
      }

      // X-Ray transparent chassis toggle
      for (const mesh of builtScene.chassisMeshes) {
        if (!mesh.userData.originalMat) {
          mesh.userData.originalMat = mesh.material;
        }
        mesh.material = p.xrayMode ? mats.chassisXray : (mesh.userData.originalMat as THREE.Material);
      }

      // Cable connection tracing highlight
      for (const c of builtScene.cableMeshes) {
        const traced =
          p.tracedComponentId &&
          (c.endpoints[0] === p.tracedComponentId || c.endpoints[1] === p.tracedComponentId);
        if (traced) {
          c.mesh.material = c.isPower ? mats.cablePowerAccent : mats.cableDataAccent;
        } else {
          c.mesh.material = c.isPower ? mats.cableBraid : mats.cableDataAccent;
        }
      }

      if (builtScene.dataFlowGroup) {
        builtScene.dataFlowGroup.visible = Boolean(p.showDataFlow);
      }
      if (builtScene.powerFlowGroup) {
        builtScene.powerFlowGroup.visible = Boolean(p.showPowerFlow);
      }
      if (builtScene.coolingFlowGroup) {
        builtScene.coolingFlowGroup.visible = Boolean(p.showCoolingFlow);
      }

      applyPixelRatio();
      selectionDirty = true;
      controlsDirty = true;
      requestRender();
    }

    async function rebuildScene() {
      const seq = ++buildSequence;
      const p = propsRef.current;
      const buildStart = performance.now();

      const loadingTimer = window.setTimeout(() => {
        if (!disposed && seq === buildSequence) {
          setLoadingModels(true);
        }
      }, 120);

      try {
        const loadOptions = {
          maxAnisotropy: renderer.capabilities.getMaxAnisotropy(),
          isSoftwareGl,
        };
        let nextScene: BuiltHardwareScene;
        if (p.isolatedMeshKey || p.mode === 'isolated') {
          nextScene = await buildIsolatedComponentSceneAsync(
            mats,
            p.isolatedMeshKey || p.selectedComponentId || 'cpu',
            loadOptions
          );
        } else if (p.mode === 'laptop') {
          nextScene = await buildLaptopSceneAsync(mats, p.laptopProfile ?? 'business', loadOptions);
        } else if (p.mode === 'motherboard') {
          nextScene = await buildMotherboardExplorerSceneAsync(
            mats,
            p.motherboardFormFactor ?? 'ATX',
            loadOptions
          );
        } else {
          nextScene = await buildDesktopPcSceneAsync(
            mats,
            p.desktopCoolerType ?? 'air',
            p.visibleOnlyComponentIds,
            loadOptions
          );
        }

        window.clearTimeout(loadingTimer);
        lastSceneLoadMs = performance.now() - buildStart;

        if (disposed || seq !== buildSequence) {
          disposeSceneObject3D(nextScene.root);
          return;
        }

        if (builtScene) {
          contentHolder.remove(builtScene.root);
          disposeSceneObject3D(builtScene.root);
          builtScene = null;
        }

        builtScene = nextScene;
        contentHolder.add(builtScene.root);
        const tel = getAssetLoadTelemetry();
        const sceneTel = classifySceneAssembly(builtScene.loadedAssetIds);
        setLoadedAssetCount(builtScene.loadedAssetIds.length);
        setFallbackCount(tel.fallbackAssetIds.length);
        setAssemblyClassification(sceneTel.assemblyClassification);
        propsRef.current.onTelemetryUpdate?.({
          hdriLoaded: isHdriActive,
          fallbackCount: tel.fallbackAssetIds.length,
          loadedGlbCount: sceneTel.loadedGlbCount,
          externalGlbCount: sceneTel.externalGlbCount,
          verifiedOemGlbCount: sceneTel.verifiedOemGlbCount,
          qualityClassification: tel.qualityClassification,
          assemblyClassification: sceneTel.assemblyClassification,
        });
        setLoadingModels(false);

        if (!isSoftwareGl) {
          renderer.compile(scene, activeCamera);
        }
        if (p.isolatedMeshKey || p.mode === 'isolated') {
          const framed = computeIsolatedCameraCoords(
            builtScene.root,
            p.cameraPreset ?? 'iso',
            perspCamera.fov,
            viewportW / Math.max(viewportH, 1)
          );
          controls.minDistance = framed.minDistance;
          lastIsolatedCameraDistance = framed.distance;
          camTransition = null;
          activeCamera.position.set(...framed.pos);
          controls.target.set(...framed.target);
          if (activeCamera === orthoCamera) syncOrthoFrustum();
          controls.update();
        } else {
          controls.minDistance = 0.35;
          lastIsolatedCameraDistance = null;
        }
        applyVisualState();
      } catch (err) {
        window.clearTimeout(loadingTimer);
        if (!disposed && seq === buildSequence) {
          setLoadingModels(false);
          console.error('[HardwareViewport3D] Scene assembly error:', err);
        }
      }
    }

    function rebuildQualityMaterials() {
      const nextQ = propsRef.current.quality ?? 'high';
      if (nextQ === activeQuality) return;
      activeQuality = nextQ;

      const oldMats = mats;
      const oldTextures = textures;

      textures = createProceduralTextures(renderer.capabilities.getMaxAnisotropy(), activeQuality);
      mats = createMaterialLibrary(textures, isSoftwareGl, activeQuality);
      shadowPlaneMat.map = textures.contactShadow;
      shadowPlaneMat.needsUpdate = true;

      const enableShadows = !isSoftwareGl && activeQuality !== 'low';
      renderer.shadowMap.enabled = enableShadows;
      keyLight.castShadow = enableShadows;
      if (overheadSoftbox) {
        overheadSoftbox.visible = enableShadows;
      }

      applyPixelRatio();
      rebuildScene().finally(() => {
        oldMats.dispose();
        oldTextures.dispose();
      });
    }

    function triggerCameraPreset(preset: CameraPreset) {
      const effectiveMode: ViewportMode = propsRef.current.isolatedMeshKey ? 'isolated' : propsRef.current.mode;
      if (effectiveMode === 'isolated' && builtScene) {
        const framed = computeIsolatedCameraCoords(
          builtScene.root,
          preset,
          perspCamera.fov,
          viewportW / Math.max(viewportH, 1)
        );
        controls.minDistance = framed.minDistance;
        lastIsolatedCameraDistance = framed.distance;
        camTransition = {
          pos: new THREE.Vector3(...framed.pos),
          target: new THREE.Vector3(...framed.target),
        };
      } else {
        const coords = getPresetCameraCoords(effectiveMode, preset);
        camTransition = {
          pos: new THREE.Vector3(...coords.pos),
          target: new THREE.Vector3(...coords.target),
        };
      }
      requestRender();
    }

    function focusComponent(componentId: string) {
      if (!builtScene) return;
      const part = builtScene.parts.find((pt) => pt.componentId === componentId && pt.group.visible);
      if (!part) return;
      _box3.setFromObject(part.group);
      if (_box3.isEmpty()) return;
      _box3.getCenter(_vec3A);
      _box3.getSize(_vec3B);
      const radius = Math.max(_vec3B.length() * 1.35, 1.85);
      // In laptop underside inspection, focus from below when bottom cover is removed
      const fromBelow =
        propsRef.current.mode === 'laptop' &&
        propsRef.current.bottomCoverRemoved &&
        componentId !== 'laptop_display' &&
        componentId !== 'front_panel';
      camTransition = {
        pos: new THREE.Vector3(
          _vec3A.x + radius * 0.45,
          fromBelow ? _vec3A.y - radius * 0.95 : _vec3A.y + radius * 0.42,
          _vec3A.z + radius * 0.78
        ),
        target: _vec3A.clone(),
      };
      requestRender();
    }

    engineRef.current = {
      requestRender,
      rebuildScene,
      rebuildQualityMaterials,
      applyVisualState,
      applyProjection,
      triggerCameraPreset,
      focusComponent,
      updateThemeLighting,
    };

    controls.addEventListener('start', () => {
      camTransition = null;
    });
    controls.addEventListener('change', () => {
      controlsDirty = true;
      requestRender();
    });

    const raycaster = new THREE.Raycaster();
    let pointerDownPos = { x: 0, y: 0 };
    let lastHoverCheck = 0;

    const pickComponent = (clientX: number, clientY: number): { id: string; label: string } | null => {
      if (!builtScene) return null;
      const rect = renderer.domElement.getBoundingClientRect();
      _ndc.x = ((clientX - rect.left) / rect.width) * 2 - 1;
      _ndc.y = -((clientY - rect.top) / rect.height) * 2 + 1;
      raycaster.setFromCamera(_ndc, activeCamera);

      const targets = builtScene.parts
        .filter((pt) => pt.group.visible && !pt.isRemovablePanel)
        .map((pt) => pt.group);
      const hits = raycaster.intersectObjects(targets, true);
      for (const hit of hits) {
        const cid = hit.object.userData.componentId as string | undefined;
        if (cid) {
          const part = builtScene.parts.find((pt) => pt.componentId === cid);
          const label =
            propsRef.current.language === 'ar'
              ? part?.labelAr || cid
              : part?.labelEn || cid;
          return { id: cid, label };
        }
      }
      return null;
    };

    const onPointerDown = (e: PointerEvent) => {
      pointerDownPos = { x: e.clientX, y: e.clientY };
    };

    const onPointerUp = (e: PointerEvent) => {
      const dist = Math.hypot(e.clientX - pointerDownPos.x, e.clientY - pointerDownPos.y);
      if (dist > 6) return;
      const hit = pickComponent(e.clientX, e.clientY);
      if (hit && propsRef.current.onSelectComponent) {
        propsRef.current.onSelectComponent(hit.id);
      }
    };

    const onDoubleClick = (e: MouseEvent) => {
      const hit = pickComponent(e.clientX, e.clientY);
      if (hit) {
        propsRef.current.onSelectComponent?.(hit.id);
        focusComponent(hit.id);
      }
    };

    const onPointerMove = (e: PointerEvent) => {
      const now = performance.now();
      if (now - lastHoverCheck < 55) return;
      lastHoverCheck = now;
      const hit = pickComponent(e.clientX, e.clientY);
      const nextId = hit ? hit.id : null;
      if (nextId !== hoveredComponentId) {
        hoveredComponentId = nextId;
        renderer.domElement.style.cursor = hit ? 'pointer' : 'grab';
        setHoveredLabel(hit ? hit.label : null);
        selectionDirty = true;
        requestRender();
      }
    };

    const onPointerLeave = () => {
      if (hoveredComponentId) {
        hoveredComponentId = null;
        setHoveredLabel(null);
        selectionDirty = true;
        requestRender();
      }
    };

    renderer.domElement.addEventListener('pointerdown', onPointerDown);
    renderer.domElement.addEventListener('pointerup', onPointerUp);
    renderer.domElement.addEventListener('dblclick', onDoubleClick);
    renderer.domElement.addEventListener('pointermove', onPointerMove);
    renderer.domElement.addEventListener('pointerleave', onPointerLeave);

    const onContextLost = (e: Event) => {
      e.preventDefault();
      setWebglError('WebGL rendering context was lost. Refresh or switch to Low-End Fallback mode.');
    };
    const onContextRestored = () => {
      setWebglError(null);
      requestRender();
    };
    renderer.domElement.addEventListener('webglcontextlost', onContextLost);
    renderer.domElement.addEventListener('webglcontextrestored', onContextRestored);

    const ro = new ResizeObserver((entries) => {
      for (const entry of entries) {
        viewportW = Math.max(Math.floor(entry.contentRect.width), 200);
        viewportH = Math.max(Math.floor(entry.contentRect.height), 180);
        perspCamera.aspect = viewportW / viewportH;
        perspCamera.updateProjectionMatrix();
        syncOrthoFrustum();
        renderer.setSize(viewportW, viewportH);
        renderer.render(scene, activeCamera);
        requestRender();
      }
    });
    ro.observe(container);

    updateThemeLighting();
    rebuildScene();

    return () => {
      disposed = true;
      buildSequence++;
      cancelAnimationFrame(frameId);
      window.clearTimeout(frameId);
      ro.disconnect();
      controls.dispose();
      renderer.domElement.removeEventListener('pointerdown', onPointerDown);
      renderer.domElement.removeEventListener('pointerup', onPointerUp);
      renderer.domElement.removeEventListener('dblclick', onDoubleClick);
      renderer.domElement.removeEventListener('pointermove', onPointerMove);
      renderer.domElement.removeEventListener('pointerleave', onPointerLeave);
      renderer.domElement.removeEventListener('webglcontextlost', onContextLost);
      renderer.domElement.removeEventListener('webglcontextrestored', onContextRestored);
      if (builtScene) disposeSceneObject3D(builtScene.root);
      workbenchDisposableGeos.forEach((g) => g.dispose());
      workbenchDisposableMats.forEach((m) => m.dispose());
      workbenchDisposableTextures.forEach((t) => t.dispose());
      shadowPlane.geometry.dispose();
      shadowPlaneMat.dispose();
      mats.dispose();
      textures.dispose();
      fallbackEnvTarget.dispose();
      hdriEnvTarget?.dispose();
      pmremGenerator.dispose();
      renderer.dispose();
      engineRef.current = null;
    };
  }, []);

  // Rebuild async GLB scene when structural parameters change
  useEffect(() => {
    engineRef.current?.rebuildScene();
    engineRef.current?.triggerCameraPreset(cameraPreset);
  }, [
    mode,
    laptopProfile,
    motherboardFormFactor,
    desktopCoolerType,
    isolatedMeshKey,
    JSON.stringify(visibleOnlyComponentIds),
  ]);

  // Switch PBR material fidelity tier cleanly without recreating WebGL context
  useEffect(() => {
    engineRef.current?.rebuildQualityMaterials();
  }, [quality]);

  // Update visual toggles without tearing down geometry
  useEffect(() => {
    engineRef.current?.applyVisualState();
  }, [
    explodeFactor,
    componentExplodeFactor,
    viewingMode,
    xrayMode,
    showLabels,
    showCables,
    sidePanelRemoved,
    bottomCoverRemoved,
    laptopLidAngle,
    showDataFlow,
    showPowerFlow,
    showCoolingFlow,
    selectedComponentId,
    tracedComponentId,
    reducedMotion,
    workbenchMode,
    fansRunning,
    disconnectedBattery,
    language,
    JSON.stringify(hiddenComponentIds),
    JSON.stringify(removedComponentIds),
  ]);

  useEffect(() => {
    engineRef.current?.applyProjection();
  }, [cameraProjection]);

  useEffect(() => {
    engineRef.current?.updateThemeLighting();
  }, [theme, lightingPreset, exposure, mode, isolatedMeshKey]);

  useEffect(() => {
    if (cameraTrigger > 0) {
      engineRef.current?.triggerCameraPreset(cameraPreset);
    }
  }, [cameraPreset, cameraTrigger]);

  useEffect(() => {
    if (focusComponentTrigger > 0 && selectedComponentId) {
      engineRef.current?.focusComponent(selectedComponentId);
    }
  }, [focusComponentTrigger, selectedComponentId]);

  if (webglError) {
    return (
      <div
        data-testid={testId}
        className="w-full h-full flex flex-col items-center justify-center p-6 text-center bg-slate-100 dark:bg-slate-900 text-slate-700 dark:text-slate-300 rounded-lg border border-slate-200 dark:border-slate-800"
      >
        <p className="text-sm font-semibold mb-2">
          {language === 'ar' ? 'العرض ثلاثي الأبعاد غير متاح (WebGL Fallback)' : '3D WebGL Fallback Active'}
        </p>
        <p className="text-xs text-slate-500 dark:text-slate-400 max-w-md">{webglError}</p>
      </div>
    );
  }

  return (
    <div
      data-testid={testId}
      data-scene-mode={isolatedMeshKey ? 'isolated' : mode}
      data-selected-component={selectedComponentId ?? 'none'}
      data-glb-assets-loaded={loadedAssetCount}
      data-graphics-quality={quality}
      data-hdri-loaded={hdriLoaded ? 'true' : 'false'}
      data-fallback-count={fallbackCount}
      data-camera-projection={cameraProjection}
      data-viewing-mode={viewingMode}
      data-workbench-mode={workbenchMode ? 'true' : 'false'}
      data-fans-running={fansRunning && !reducedMotion ? 'true' : 'false'}
      data-data-flow={showDataFlow ? 'true' : 'false'}
      data-power-flow={showPowerFlow ? 'true' : 'false'}
      data-cooling-flow={showCoolingFlow ? 'true' : 'false'}
      data-assembly-classification={assemblyClassification}
      className="relative w-full h-full overflow-hidden select-none"
    >
      {/* Dedicated isolated container for Three.js WebGL canvas */}
      <div ref={mountRef} className="w-full h-full" />

      {/* Subtle GLB Loading Indicator (only shown when network fetch exceeds 120ms) */}
      {loadingModels && (
        <div className="pointer-events-none absolute inset-0 flex items-center justify-center bg-slate-950/35">
          <div className="px-3.5 py-2 rounded-lg bg-slate-900 border border-slate-700 text-xs font-medium text-slate-200">
            {language === 'ar' ? 'جاري تحميل نماذج GLB ثلاثية الأبعاد...' : 'Loading 3D GLB Hardware Models...'}
          </div>
        </div>
      )}

      {/* Interactive 3D-Projected HTML Component Labels (no backdrop-blur over WebGL) */}
      {showLabels && !compact && labels.length > 0 && (
        <div className="pointer-events-none absolute inset-0 overflow-hidden">
          {labels.map((lbl) =>
            lbl.visible ? (
              <button
                key={lbl.id}
                type="button"
                onClick={() => onSelectComponent?.(lbl.id)}
                style={{ transform: `translate(${lbl.x}px, ${lbl.y}px) translate(-50%, -50%)` }}
                className={`pointer-events-auto absolute top-0 left-0 px-2 py-0.5 text-[11px] font-medium rounded border transition-colors whitespace-nowrap ${
                  selectedComponentId === lbl.id
                    ? 'bg-sky-600 text-white border-sky-400'
                    : 'bg-slate-950/85 text-slate-100 border-slate-700 hover:border-sky-400'
                }`}
              >
                {lbl.text}
              </button>
            ) : null
          )}
        </div>
      )}

      {/* Subtle Hover Component Readout */}
      {hoveredLabel && !compact && (
        <div className="pointer-events-none absolute top-3 left-1/2 -translate-x-1/2 px-3 py-1 rounded bg-slate-950/90 border border-slate-700 text-xs font-medium text-slate-100">
          {hoveredLabel}
        </div>
      )}
    </div>
  );
};
