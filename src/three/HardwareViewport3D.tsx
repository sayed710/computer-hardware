import React, { useEffect, useRef, useState } from 'react';
import * as THREE from 'three';
import { OrbitControls } from 'three/addons/controls/OrbitControls.js';
import { RectAreaLightUniformsLib } from 'three/addons/lights/RectAreaLightUniformsLib.js';
import {
  CameraPreset,
  DesktopCoolerType,
  GraphicsQuality,
  Language,
  LaptopProfile,
  LightingPreset,
  MotherboardFormFactor,
  ThemeMode,
} from '../types/hardware';
import { createProceduralTextures, ProceduralTextures } from './textures';
import { createMaterialLibrary, HardwareMaterialLibrary } from './materials';
import {
  buildDesktopPcSceneAsync,
  buildIsolatedComponentSceneAsync,
  buildLaptopSceneAsync,
  buildMotherboardExplorerSceneAsync,
  BuiltHardwareScene,
} from './builders/hardwareScenes';

export type ViewportMode = 'desktop' | 'laptop' | 'motherboard' | 'isolated';

export interface HardwareViewport3DProps {
  mode: ViewportMode;
  language: Language;
  theme: ThemeMode;
  quality?: GraphicsQuality;
  reducedMotion?: boolean;
  explodeFactor?: number;
  xrayMode?: boolean;
  showLabels?: boolean;
  showCables?: boolean;
  sidePanelRemoved?: boolean;
  bottomCoverRemoved?: boolean;
  laptopLidAngle?: number;
  laptopProfile?: LaptopProfile;
  motherboardFormFactor?: MotherboardFormFactor;
  showDataFlow?: boolean;
  desktopCoolerType?: DesktopCoolerType;
  lightingPreset?: LightingPreset;
  isolatedMeshKey?: string | null;
  selectedComponentId?: string | null;
  hiddenComponentIds?: string[];
  tracedComponentId?: string | null;
  visibleOnlyComponentIds?: string[] | null;
  cameraPreset?: CameraPreset;
  cameraTrigger?: number;
  focusComponentTrigger?: number;
  compact?: boolean;
  onSelectComponent?: (componentId: string) => void;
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
    ? [0, 2.15, 0]
    : mode === 'laptop'
      ? [0, 0.68, -0.05]
      : [0, 0.34, 0];
  const dist = isDesktop ? 6.25 : mode === 'isolated' ? 3.65 : 4.55;

  switch (preset) {
    case 'macro':
      if (isDesktop) return { pos: [1.45, 2.75, 2.7], target: [-0.45, 2.55, -0.05] };
      if (mode === 'laptop') return { pos: [1.9, 1.55, 2.1], target: [0, 0.36, -0.08] };
      if (mode === 'motherboard') return { pos: [1.1, 1.65, 1.15], target: [-0.15, 0.14, -0.35] };
      return { pos: [1.35, 1.05, 1.65], target: [0, 0.34, 0] };
    case 'front':
      return { pos: [0, target[1] + 0.14, dist], target };
    case 'back':
      return { pos: [0, target[1] + 0.14, -dist], target };
    case 'top':
      return { pos: [0, target[1] + dist * 0.95, 0.02], target };
    case 'bottom':
      if (mode === 'laptop') {
        return { pos: [0, -4.45, 0.65], target: [0, 0.08, -0.05] };
      }
      return { pos: [0, target[1] - dist * 0.88, 0.42], target };
    case 'left':
      return { pos: [-dist, target[1] + 0.2, 0], target };
    case 'right':
      return { pos: [dist, target[1] + 0.2, 0], target };
    case 'iso':
    default:
      if (isDesktop) return { pos: [3.85, 3.05, 5.9], target };
      if (mode === 'laptop') return { pos: [3.95, 2.95, 4.75], target: [0, 0.72, -0.05] };
      if (mode === 'motherboard') return { pos: [2.4, 3.35, 3.05], target };
      return { pos: [2.05, 1.55, 2.55], target };
  }
}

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
    explodeFactor = 0,
    xrayMode = false,
    showLabels = false,
    showCables = true,
    sidePanelRemoved = true,
    bottomCoverRemoved = true,
    laptopLidAngle = 112,
    laptopProfile = 'business',
    motherboardFormFactor = 'ATX',
    showDataFlow = false,
    desktopCoolerType = 'air',
    lightingPreset = 'studio',
    isolatedMeshKey = null,
    selectedComponentId = null,
    hiddenComponentIds = [],
    tracedComponentId = null,
    visibleOnlyComponentIds = null,
    cameraPreset = 'iso',
    cameraTrigger = 0,
    focusComponentTrigger = 0,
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

  const propsRef = useRef(props);
  propsRef.current = props;

  const engineRef = useRef<{
    requestRender: () => void;
    rebuildScene: () => void;
    rebuildQualityMaterials: () => void;
    applyVisualState: () => void;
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
    renderer.toneMappingExposure = 1.12;
    renderer.shadowMap.enabled = !isSoftwareGl && (propsRef.current.quality ?? 'high') !== 'low';
    renderer.shadowMap.type = THREE.PCFSoftShadowMap;

    const applyPixelRatio = () => {
      const q = propsRef.current.quality ?? 'high';
      const maxDpr = isSoftwareGl ? 1 : q === 'high' ? 2 : q === 'low' ? 1 : 1.5;
      renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, maxDpr));
    };
    applyPixelRatio();

    const width = Math.max(container.clientWidth, 300);
    const height = Math.max(container.clientHeight, 220);
    renderer.setSize(width, height);
    renderer.domElement.style.display = 'block';
    renderer.domElement.style.width = '100%';
    renderer.domElement.style.height = '100%';
    renderer.domElement.setAttribute('aria-label', 'Interactive 3D Hardware Viewport');
    container.innerHTML = '';
    container.appendChild(renderer.domElement);

    const scene = new THREE.Scene();

    // Custom Procedural Studio Softbox PMREM Environment (active on ALL devices including software WebGL)
    const pmremGenerator = new THREE.PMREMGenerator(renderer);
    const studioEnvScene = createStudioSoftboxEnvironmentScene();
    const envTarget = pmremGenerator.fromScene(studioEnvScene, 0.035);
    scene.environment = envTarget.texture;
    pmremGenerator.dispose();
    studioEnvScene.traverse((o) => {
      if ((o as THREE.Mesh).isMesh) {
        (o as THREE.Mesh).geometry?.dispose();
        const m = (o as THREE.Mesh).material;
        if (Array.isArray(m)) m.forEach((x) => x.dispose());
        else m?.dispose();
      }
    });

    const camera = new THREE.PerspectiveCamera(40, width / height, 0.08, 100);
    const initialCam = getPresetCameraCoords(propsRef.current.mode, propsRef.current.cameraPreset ?? 'iso');
    camera.position.set(...initialCam.pos);

    const controls = new OrbitControls(camera, renderer.domElement);
    controls.target.set(...initialCam.target);
    controls.enableDamping = !isSoftwareGl;
    controls.dampingFactor = 0.07;
    controls.minDistance = 0.72;
    controls.maxDistance = 14.5;
    controls.enablePan = true;
    controls.update();

    // Studio 3-Point Key / Cool Fill / Rim Lighting Rig + Optional Softbox RectAreaLight on GPU
    const hemiLight = new THREE.HemisphereLight(0xe0f2fe, 0x1e293b, 0.78);
    scene.add(hemiLight);

    const keyLight = new THREE.DirectionalLight(0xfff6ea, 1.75);
    keyLight.position.set(5.2, 8.8, 6.2);
    keyLight.castShadow = !isSoftwareGl && (propsRef.current.quality ?? 'high') !== 'low';
    const initShadowRes = (propsRef.current.quality ?? 'high') === 'high' ? 2048 : 1024;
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
    let curLidDeg = propsRef.current.laptopLidAngle ?? 112;
    let curPanelSlide = propsRef.current.sidePanelRemoved ? 1 : 0;
    let curBottomSlide = propsRef.current.bottomCoverRemoved ? 1 : 0;
    let camTransition: { pos: THREE.Vector3; target: THREE.Vector3 } | null = null;
    let hoveredComponentId: string | null = null;

    let frameId = 0;
    let renderBusy = false;
    let renderDirty = false;
    let disposed = false;
    let buildSequence = 0;
    let lastTickTime = performance.now();

    function afterDraw(cb: () => void) {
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
            frameId = window.setTimeout(cb, 80);
          }
        };
        frameId = window.setTimeout(poll, 5);
      } else {
        frameId = window.setTimeout(cb, 80);
      }
    }

    function updateProjectedLabels() {
      const p = propsRef.current;
      if (!p.showLabels || !builtScene || p.compact) {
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
        _vec3A.project(camera);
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

    function applyTransformsAndCheckSettled(dt: number): boolean {
      const p = propsRef.current;
      const instant = isSoftwareGl || Boolean(p.reducedMotion);
      const targetExplode = p.explodeFactor ?? 0;
      const targetLid = p.laptopLidAngle ?? 112;
      const targetPanel = p.sidePanelRemoved ? 1 : 0;
      const targetBottom = p.bottomCoverRemoved ? 1 : 0;

      const lambda = 9;
      curExplode = instant ? targetExplode : THREE.MathUtils.damp(curExplode, targetExplode, lambda, dt);
      curLidDeg = instant ? targetLid : THREE.MathUtils.damp(curLidDeg, targetLid, lambda, dt);
      curPanelSlide = instant ? targetPanel : THREE.MathUtils.damp(curPanelSlide, targetPanel, lambda, dt);
      curBottomSlide = instant ? targetBottom : THREE.MathUtils.damp(curBottomSlide, targetBottom, lambda, dt);

      let moving =
        Math.abs(curExplode - targetExplode) > 0.005 ||
        Math.abs(curLidDeg - targetLid) > 0.25 ||
        Math.abs(curPanelSlide - targetPanel) > 0.005 ||
        Math.abs(curBottomSlide - targetBottom) > 0.005;

      if (builtScene) {
        for (const part of builtScene.parts) {
          if (part.isRemovablePanel) {
            if (p.mode === 'desktop') {
              part.group.visible = curPanelSlide < 0.96;
              part.group.position.set(0, 0, curPanelSlide * 2.0);
            } else if (p.mode === 'laptop') {
              part.group.visible = curBottomSlide < 0.96;
              part.group.position.set(0, -curBottomSlide * 1.65, 0);
            }
          } else {
            part.group.position.copy(part.basePosition).addScaledVector(part.explodeOffset, curExplode);
          }
        }

        if (builtScene.lidPivot) {
          builtScene.lidPivot.rotation.x = -THREE.MathUtils.degToRad(curLidDeg);
        }
      }

      if (camTransition) {
        if (instant) {
          camera.position.copy(camTransition.pos);
          controls.target.copy(camTransition.target);
          camTransition = null;
        } else {
          const factor = 1 - Math.exp(-8 * dt);
          camera.position.lerp(camTransition.pos, factor);
          controls.target.lerp(camTransition.target, factor);
          if (
            camera.position.distanceTo(camTransition.pos) < 0.025 &&
            controls.target.distanceTo(camTransition.target) < 0.025
          ) {
            camera.position.copy(camTransition.pos);
            controls.target.copy(camTransition.target);
            camTransition = null;
          } else {
            moving = true;
          }
        }
      }

      return moving;
    }

    function updateSelectionOutlines() {
      const p = propsRef.current;
      if (!builtScene) {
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
        const dt = Math.min(0.05, Math.max(0.001, (now - lastTickTime) / 1000));
        lastTickTime = now;

        const stillMoving = applyTransformsAndCheckSettled(dt);
        controls.update();
        updateSelectionOutlines();
        renderer.render(scene, camera);

        if (now - labelTimer > 120 || !stillMoving) {
          labelTimer = now;
          updateProjectedLabels();
        }

        const done = () => {
          renderBusy = false;
          if (disposed) return;
          if (renderDirty || stillMoving) {
            requestRender();
          }
        };
        if (isSoftwareGl) afterDraw(done);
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
      const isoBoost = isIsoTurntable ? 1.18 : 1.0;

      const preset = p.lightingPreset ?? 'studio';
      if (preset === 'bright') {
        keyLight.intensity = 2.35 * isoBoost;
        hemiLight.intensity = 1.15 * isoBoost;
        fillLight.intensity = 1.3 * isoBoost;
        rimLight.intensity = 1.15 * isoBoost;
        underLight.intensity = 1.45 * isoBoost;
        if (overheadSoftbox) overheadSoftbox.intensity = 2.9 * isoBoost;
        renderer.toneMappingExposure = 1.24;
      } else if (preset === 'contrast') {
        keyLight.intensity = 2.15 * isoBoost;
        hemiLight.intensity = 0.54 * isoBoost;
        fillLight.intensity = 0.65 * isoBoost;
        rimLight.intensity = 1.45 * isoBoost;
        underLight.intensity = 1.0 * isoBoost;
        if (overheadSoftbox) overheadSoftbox.intensity = 1.8 * isoBoost;
        renderer.toneMappingExposure = 1.1;
      } else {
        keyLight.intensity = 1.95 * isoBoost;
        hemiLight.intensity = (isDark ? 0.92 : 1.08) * isoBoost;
        fillLight.intensity = 1.18 * isoBoost;
        rimLight.intensity = 1.08 * isoBoost;
        underLight.intensity = 1.3 * isoBoost;
        if (overheadSoftbox) overheadSoftbox.intensity = 2.35 * isoBoost;
        renderer.toneMappingExposure = isIsoTurntable ? 1.24 : 1.16;
      }
      requestRender();
    }

    function applyVisualState() {
      if (!builtScene) return;
      const p = propsRef.current;
      const hiddenSet = new Set(p.hiddenComponentIds ?? []);

      for (const part of builtScene.parts) {
        if (part.isCable) {
          part.group.visible = Boolean(p.showCables) && !hiddenSet.has(part.componentId);
        } else if (!part.isRemovablePanel) {
          part.group.visible = !hiddenSet.has(part.componentId);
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

      applyPixelRatio();
      requestRender();
    }

    async function rebuildScene() {
      const seq = ++buildSequence;
      const p = propsRef.current;

      const loadingTimer = window.setTimeout(() => {
        if (!disposed && seq === buildSequence) {
          setLoadingModels(true);
        }
      }, 120);

      try {
        let nextScene: BuiltHardwareScene;
        if (p.isolatedMeshKey || p.mode === 'isolated') {
          nextScene = await buildIsolatedComponentSceneAsync(
            mats,
            p.isolatedMeshKey || p.selectedComponentId || 'cpu'
          );
        } else if (p.mode === 'laptop') {
          nextScene = await buildLaptopSceneAsync(mats, p.laptopProfile ?? 'business');
        } else if (p.mode === 'motherboard') {
          nextScene = await buildMotherboardExplorerSceneAsync(mats, p.motherboardFormFactor ?? 'ATX');
        } else {
          nextScene = await buildDesktopPcSceneAsync(
            mats,
            p.desktopCoolerType ?? 'air',
            p.visibleOnlyComponentIds
          );
        }

        window.clearTimeout(loadingTimer);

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
        setLoadedAssetCount(builtScene.loadedAssetIds.length);
        setLoadingModels(false);

        if (!isSoftwareGl) {
          renderer.compile(scene, camera);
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
      const coords = getPresetCameraCoords(effectiveMode, preset);
      camTransition = {
        pos: new THREE.Vector3(...coords.pos),
        target: new THREE.Vector3(...coords.target),
      };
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
      triggerCameraPreset,
      focusComponent,
      updateThemeLighting,
    };

    controls.addEventListener('start', () => {
      camTransition = null;
    });
    controls.addEventListener('change', () => {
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
      raycaster.setFromCamera(_ndc, camera);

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
        requestRender();
      }
    };

    const onPointerLeave = () => {
      if (hoveredComponentId) {
        hoveredComponentId = null;
        setHoveredLabel(null);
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
        const w = Math.max(Math.floor(entry.contentRect.width), 200);
        const h = Math.max(Math.floor(entry.contentRect.height), 180);
        camera.aspect = w / h;
        camera.updateProjectionMatrix();
        renderer.setSize(w, h);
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
      shadowPlane.geometry.dispose();
      shadowPlaneMat.dispose();
      mats.dispose();
      textures.dispose();
      envTarget.dispose();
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
    xrayMode,
    showLabels,
    showCables,
    sidePanelRemoved,
    bottomCoverRemoved,
    laptopLidAngle,
    showDataFlow,
    selectedComponentId,
    tracedComponentId,
    reducedMotion,
    language,
    JSON.stringify(hiddenComponentIds),
  ]);

  useEffect(() => {
    engineRef.current?.updateThemeLighting();
  }, [theme, lightingPreset, mode, isolatedMeshKey]);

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
