import React, { useEffect, useRef, useState } from 'react';
import * as THREE from 'three';
import { OrbitControls } from 'three/addons/controls/OrbitControls.js';
import { RoomEnvironment } from 'three/addons/environments/RoomEnvironment.js';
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
import { createProceduralTextures } from './textures';
import { createMaterialLibrary } from './materials';
import {
  buildDesktopPcScene,
  buildIsolatedComponentScene,
  buildLaptopScene,
  buildMotherboardExplorerScene,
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

function getPresetCameraCoords(mode: ViewportMode, preset: CameraPreset): { pos: [number, number, number]; target: [number, number, number] } {
  const isDesktop = mode === 'desktop';
  const target: [number, number, number] = isDesktop ? [0, 2.1, 0] : mode === 'laptop' ? [0, 0.7, 0] : [0, 0.35, 0];
  const dist = isDesktop ? 6.6 : mode === 'isolated' ? 3.9 : 4.9;

  switch (preset) {
    case 'front':
      return { pos: [0, target[1] + 0.15, dist], target };
    case 'back':
      return { pos: [0, target[1] + 0.15, -dist], target };
    case 'top':
      return { pos: [0, target[1] + dist, 0.01], target };
    case 'bottom':
      return { pos: [0, target[1] - dist * 0.9, 0.45], target };
    case 'left':
      return { pos: [-dist, target[1] + 0.2, 0], target };
    case 'right':
      return { pos: [dist, target[1] + 0.2, 0], target };
    case 'iso':
    default:
      if (isDesktop) return { pos: [4.2, 3.2, 5.4], target };
      if (mode === 'laptop') return { pos: [4.0, 3.05, 4.8], target: [0, 0.85, -0.1] };
      if (mode === 'motherboard') return { pos: [2.7, 3.7, 3.3], target };
      return { pos: [2.5, 2.1, 3.0], target };
  }
}

function disposeObject3D(obj: THREE.Object3D) {
  obj.traverse((child) => {
    if ((child as THREE.Mesh).isMesh) {
      const mesh = child as THREE.Mesh;
      mesh.geometry?.dispose();
    }
  });
}

export const HardwareViewport3D: React.FC<HardwareViewport3DProps> = (props) => {
  const {
    mode,
    language,
    theme,
    quality = 'balanced',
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
    compact = false,
    onSelectComponent,
    testId = 'hardware-viewport-3d',
  } = props;

  const mountRef = useRef<HTMLDivElement | null>(null);
  const [webglError, setWebglError] = useState<string | null>(null);
  const [hoveredLabel, setHoveredLabel] = useState<string | null>(null);
  const [labels, setLabels] = useState<LabelMarker[]>([]);

  // Store dynamic props in refs so WebGLRenderer mounts ONCE without teardown
  const propsRef = useRef(props);
  propsRef.current = props;

  const engineRef = useRef<{
    requestRender: () => void;
    rebuildScene: () => void;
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
    renderer.toneMappingExposure = 1.1;
    renderer.shadowMap.enabled = !isSoftwareGl;
    renderer.shadowMap.type = THREE.PCFSoftShadowMap;

    const applyPixelRatio = () => {
      const q = propsRef.current.quality ?? 'balanced';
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

    // Mandatory Studio PMREM Environment Map (RoomEnvironment) on ALL devices
    const pmremGenerator = new THREE.PMREMGenerator(renderer);
    const envTarget = pmremGenerator.fromScene(new RoomEnvironment(), 0.04);
    scene.environment = envTarget.texture;
    pmremGenerator.dispose();

    const camera = new THREE.PerspectiveCamera(42, width / height, 0.1, 100);
    const initialCam = getPresetCameraCoords(propsRef.current.mode, propsRef.current.cameraPreset ?? 'iso');
    camera.position.set(...initialCam.pos);

    const controls = new OrbitControls(camera, renderer.domElement);
    controls.target.set(...initialCam.target);
    controls.enableDamping = !isSoftwareGl;
    controls.dampingFactor = 0.07;
    controls.minDistance = 1.8;
    controls.maxDistance = 15;
    controls.enablePan = true;
    controls.update();

    // 3-Point Warm Key / Cool Hemisphere / Rim Studio Lighting Rig
    const hemiLight = new THREE.HemisphereLight(0xdbeafe, 0x1e293b, 0.72);
    scene.add(hemiLight);

    const keyLight = new THREE.DirectionalLight(0xfff5e6, 1.55);
    keyLight.position.set(5.5, 8.5, 6.0);
    keyLight.castShadow = !isSoftwareGl;
    keyLight.shadow.mapSize.set(1024, 1024);
    keyLight.shadow.camera.left = -5;
    keyLight.shadow.camera.right = 5;
    keyLight.shadow.camera.top = 5;
    keyLight.shadow.camera.bottom = -5;
    keyLight.shadow.bias = -0.0005;
    keyLight.shadow.normalBias = 0.02;
    scene.add(keyLight);

    const rimLight = new THREE.DirectionalLight(0x93c5fd, 0.75);
    rimLight.position.set(-5.5, 4.5, -5.5);
    scene.add(rimLight);

    // Procedural Textures & Materials
    const textures = createProceduralTextures(renderer.capabilities.getMaxAnisotropy());
    const mats = createMaterialLibrary(textures, isSoftwareGl);

    // Contact Shadow Grounding Disc + Subtle Technical Grid
    const shadowPlane = new THREE.Mesh(
      new THREE.CircleGeometry(4.2, 32),
      new THREE.MeshBasicMaterial({
        map: textures.contactShadow,
        transparent: true,
        opacity: 0.48,
        depthWrite: false,
      })
    );
    shadowPlane.rotation.x = -Math.PI / 2;
    shadowPlane.position.y = -0.01;
    scene.add(shadowPlane);

    const gridHelper = new THREE.GridHelper(10, 20, 0x334155, 0x1e293b);
    gridHelper.position.y = -0.02;
    (gridHelper.material as THREE.Material).transparent = true;
    (gridHelper.material as THREE.Material).opacity = 0.25;
    scene.add(gridHelper);

    let builtScene: BuiltHardwareScene | null = null;
    const contentHolder = new THREE.Group();
    scene.add(contentHolder);

    // Highlight bounding box helper
    const selectionBox = new THREE.BoxHelper(new THREE.Object3D(), 0x38bdf8);
    selectionBox.visible = false;
    scene.add(selectionBox);

    const hoverBox = new THREE.BoxHelper(new THREE.Object3D(), 0xfbbf24);
    hoverBox.visible = false;
    scene.add(hoverBox);

    // Animation transition state (damped smoothly)
    let curExplode = propsRef.current.explodeFactor ?? 0;
    let curLidDeg = propsRef.current.laptopLidAngle ?? 112;
    let curPanelSlide = propsRef.current.sidePanelRemoved ? 1 : 0;
    let curBottomSlide = propsRef.current.bottomCoverRemoved ? 1 : 0;
    let camTransition: { pos: THREE.Vector3; target: THREE.Vector3 } | null = null;
    let hoveredComponentId: string | null = null;

    // Coalesced On-Demand Render Loop with Software-WebGL fenceSync pacing
    let frameId = 0;
    let renderBusy = false;
    let renderDirty = false;
    let disposed = false;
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

        // Nudge vertically if colliding with an already placed label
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
              part.group.position.set(0, 0, curPanelSlide * 1.9);
            } else if (p.mode === 'laptop') {
              part.group.visible = curBottomSlide < 0.96;
              part.group.position.set(0, -curBottomSlide * 1.6, 0);
            }
          } else {
            part.group.position.copy(part.basePosition).addScaledVector(part.explodeOffset, curExplode);
          }
        }

        if (builtScene.lidPivot) {
          // 0 deg = closed flat, 112 deg = comfortably open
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
            camera.position.distanceTo(camTransition.pos) < 0.03 &&
            controls.target.distanceTo(camTransition.target) < 0.03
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
        ? builtScene.parts.find((pt) => pt.componentId === p.selectedComponentId && pt.group.visible && !pt.isRemovablePanel)
        : undefined;
      if (selPart) {
        selectionBox.setFromObject(selPart.group);
        selectionBox.visible = true;
      } else {
        selectionBox.visible = false;
      }

      const hovPart =
        hoveredComponentId && hoveredComponentId !== p.selectedComponentId
          ? builtScene.parts.find((pt) => pt.componentId === hoveredComponentId && pt.group.visible && !pt.isRemovablePanel)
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
      const bgHex = isDark ? 0x0b111c : 0xf1f5f9;
      scene.background = new THREE.Color(bgHex);
      scene.fog = new THREE.Fog(bgHex, 12, 26);

      const preset = p.lightingPreset ?? 'studio';
      if (preset === 'bright') {
        keyLight.intensity = 2.0;
        hemiLight.intensity = 1.05;
        rimLight.intensity = 0.9;
        renderer.toneMappingExposure = 1.18;
      } else if (preset === 'contrast') {
        keyLight.intensity = 1.85;
        hemiLight.intensity = 0.4;
        rimLight.intensity = 1.15;
        renderer.toneMappingExposure = 1.05;
      } else {
        keyLight.intensity = 1.55;
        hemiLight.intensity = isDark ? 0.72 : 0.95;
        rimLight.intensity = 0.75;
        renderer.toneMappingExposure = 1.1;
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
          c.mesh.material = c.isPower ? mats.cableBlack : mats.cableDataAccent;
        }
      }

      // Motherboard Data-Flow Educational Pipes
      if (builtScene.dataFlowGroup) {
        builtScene.dataFlowGroup.visible = Boolean(p.showDataFlow);
      }

      applyPixelRatio();
      requestRender();
    }

    function rebuildScene() {
      if (builtScene) {
        contentHolder.remove(builtScene.root);
        disposeObject3D(builtScene.root);
        builtScene = null;
      }
      const p = propsRef.current;
      if (p.isolatedMeshKey || p.mode === 'isolated') {
        builtScene = buildIsolatedComponentScene(mats, p.isolatedMeshKey || p.selectedComponentId || 'cpu');
      } else if (p.mode === 'laptop') {
        builtScene = buildLaptopScene(mats, p.laptopProfile ?? 'business');
      } else if (p.mode === 'motherboard') {
        builtScene = buildMotherboardExplorerScene(mats, p.motherboardFormFactor ?? 'ATX');
      } else {
        builtScene = buildDesktopPcScene(mats, p.desktopCoolerType ?? 'air', p.visibleOnlyComponentIds);
      }

      contentHolder.add(builtScene.root);
      if (!isSoftwareGl) {
        renderer.compile(scene, camera);
      }
      applyVisualState();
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
      const radius = Math.max(_vec3B.length() * 1.45, 2.2);
      camTransition = {
        pos: new THREE.Vector3(_vec3A.x + radius * 0.65, _vec3A.y + radius * 0.45, _vec3A.z + radius * 0.85),
        target: _vec3A.clone(),
      };
      requestRender();
    }

    engineRef.current = {
      requestRender,
      rebuildScene,
      applyVisualState,
      triggerCameraPreset,
      focusComponent,
      updateThemeLighting,
    };

    // Cancel scripted camera transition immediately when user starts orbiting
    controls.addEventListener('start', () => {
      camTransition = null;
    });
    controls.addEventListener('change', () => {
      requestRender();
    });

    // Raycasting for Hover & Click Selection (click vs drag detection)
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
      if (dist > 6) return; // User was orbiting/panning
      const hit = pickComponent(e.clientX, e.clientY);
      if (hit && propsRef.current.onSelectComponent) {
        propsRef.current.onSelectComponent(hit.id);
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
    renderer.domElement.addEventListener('pointermove', onPointerMove);
    renderer.domElement.addEventListener('pointerleave', onPointerLeave);

    // WebGL Context Loss Safeguard
    const onContextLost = (e: Event) => {
      e.preventDefault();
      setWebglError('WebGL rendering context was lost. Refresh or switch graphics quality to recover.');
    };
    const onContextRestored = () => {
      setWebglError(null);
      requestRender();
    };
    renderer.domElement.addEventListener('webglcontextlost', onContextLost);
    renderer.domElement.addEventListener('webglcontextrestored', onContextRestored);

    // ResizeObserver for responsive viewport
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

    // Initial scene setup
    updateThemeLighting();
    rebuildScene();

    return () => {
      disposed = true;
      cancelAnimationFrame(frameId);
      window.clearTimeout(frameId);
      ro.disconnect();
      controls.dispose();
      renderer.domElement.removeEventListener('pointerdown', onPointerDown);
      renderer.domElement.removeEventListener('pointerup', onPointerUp);
      renderer.domElement.removeEventListener('pointermove', onPointerMove);
      renderer.domElement.removeEventListener('pointerleave', onPointerLeave);
      renderer.domElement.removeEventListener('webglcontextlost', onContextLost);
      renderer.domElement.removeEventListener('webglcontextrestored', onContextRestored);
      if (builtScene) disposeObject3D(builtScene.root);
      shadowPlane.geometry.dispose();
      (shadowPlane.material as THREE.Material).dispose();
      mats.dispose();
      textures.dispose();
      envTarget.dispose();
      renderer.dispose();
      engineRef.current = null;
    };
  }, []);

  // Rebuild geometry when structural scene parameters change
  useEffect(() => {
    engineRef.current?.rebuildScene();
    engineRef.current?.triggerCameraPreset(cameraPreset);
  }, [mode, laptopProfile, motherboardFormFactor, desktopCoolerType, isolatedMeshKey, JSON.stringify(visibleOnlyComponentIds)]);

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
    quality,
    reducedMotion,
    language,
    JSON.stringify(hiddenComponentIds),
  ]);

  useEffect(() => {
    engineRef.current?.updateThemeLighting();
  }, [theme, lightingPreset]);

  useEffect(() => {
    if (cameraTrigger > 0) {
      engineRef.current?.triggerCameraPreset(cameraPreset);
    }
  }, [cameraPreset, cameraTrigger]);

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
      className="relative w-full h-full overflow-hidden select-none"
    >
      {/* Dedicated isolated container for Three.js WebGL canvas */}
      <div ref={mountRef} className="w-full h-full" />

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
