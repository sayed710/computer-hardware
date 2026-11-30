import * as THREE from 'three';
import { GraphicsQuality } from '../types/hardware';
import { FW13_ANSI_KEYCAPS, FW13_KEYBOARD_BOUNDS } from './data/framework13GeometryData';

export interface ProceduralTextures {
  pcbColor: THREE.CanvasTexture;
  pcbNormal: THREE.CanvasTexture;
  pcbRoughness: THREE.CanvasTexture;
  pcbAo: THREE.CanvasTexture;
  fw13MainboardColor: THREE.CanvasTexture;
  fw13MainboardNormal: THREE.CanvasTexture;
  fw13MainboardRoughness: THREE.CanvasTexture;
  fw13KeyboardLegendMap: THREE.CanvasTexture;
  fw13BatteryLabelMap: THREE.CanvasTexture;
  brushedMetalNormal: THREE.CanvasTexture;
  brushedMetalRoughness: THREE.CanvasTexture;
  beadBlastedNormal: THREE.CanvasTexture;
  beadBlastedRoughness: THREE.CanvasTexture;
  powderCoatNormal: THREE.CanvasTexture;
  powderCoatRoughness: THREE.CanvasTexture;
  meshVentColor: THREE.CanvasTexture;
  meshVentNormal: THREE.CanvasTexture;
  meshVentAo: THREE.CanvasTexture;
  goldFingersColor: THREE.CanvasTexture;
  goldFingersNormal: THREE.CanvasTexture;
  keyboardLegendMap: THREE.CanvasTexture;
  speakerGrilleMap: THREE.CanvasTexture;
  cpuIhsMap: THREE.CanvasTexture;
  cpuPadsMap: THREE.CanvasTexture;
  ramLabelMap: THREE.CanvasTexture;
  nvmeLabelMap: THREE.CanvasTexture;
  psuLabelMap: THREE.CanvasTexture;
  psuModularMap: THREE.CanvasTexture;
  batteryLabelMap: THREE.CanvasTexture;
  gpuBackplateMap: THREE.CanvasTexture;
  gpuFanHubMap: THREE.CanvasTexture;
  contactShadow: THREE.CanvasTexture;
  displayScreen: THREE.CanvasTexture;
  dispose: () => void;
}

/**
 * Converts a grayscale height canvas into a true tangent-space RGB Normal Map
 * using a Sobel 3x3 gradient filter (linear space, zero sRGB gamma distortion).
 */
function createNormalMapFromHeightCanvas(
  heightCanvas: HTMLCanvasElement,
  strength: number,
  aniso: number,
  repeat?: [number, number]
): THREE.CanvasTexture {
  const w = heightCanvas.width;
  const h = heightCanvas.height;
  const srcCtx = heightCanvas.getContext('2d')!;
  const src = srcCtx.getImageData(0, 0, w, h).data;

  const outCanvas = document.createElement('canvas');
  outCanvas.width = w;
  outCanvas.height = h;
  const outCtx = outCanvas.getContext('2d')!;
  const outImg = outCtx.createImageData(w, h);
  const dst = outImg.data;

  const sample = (x: number, y: number) => {
    const cx = ((x % w) + w) % w;
    const cy = ((y % h) + h) % h;
    return src[(cy * w + cx) * 4] / 255;
  };

  for (let y = 0; y < h; y++) {
    for (let x = 0; x < w; x++) {
      const tl = sample(x - 1, y - 1);
      const t = sample(x, y - 1);
      const tr = sample(x + 1, y - 1);
      const l = sample(x - 1, y);
      const r = sample(x + 1, y);
      const bl = sample(x - 1, y + 1);
      const b = sample(x, y + 1);
      const br = sample(x + 1, y + 1);

      const dX = (tr + 2 * r + br - (tl + 2 * l + bl)) * strength;
      const dY = (bl + 2 * b + br - (tl + 2 * t + tr)) * strength;
      const dZ = 1.0;
      const invLen = 1 / Math.hypot(dX, dY, dZ);

      const idx = (y * w + x) * 4;
      dst[idx] = Math.round((-dX * invLen * 0.5 + 0.5) * 255);
      dst[idx + 1] = Math.round((-dY * invLen * 0.5 + 0.5) * 255);
      dst[idx + 2] = Math.round((dZ * invLen * 0.5 + 0.5) * 255);
      dst[idx + 3] = 255;
    }
  }
  outCtx.putImageData(outImg, 0, 0);

  const tex = new THREE.CanvasTexture(outCanvas);
  tex.wrapS = tex.wrapT = THREE.RepeatWrapping;
  if (repeat) tex.repeat.set(repeat[0], repeat[1]);
  tex.anisotropy = aniso;
  return tex;
}

export function createProceduralTextures(
  maxAnisotropy: number,
  quality: GraphicsQuality = 'high'
): ProceduralTextures {
  const aniso =
    quality === 'low'
      ? 1
      : Math.min(maxAnisotropy || 1, quality === 'ultra' ? 16 : quality === 'high' ? 8 : 4);
  const pcbSize = quality === 'ultra' ? 2048 : quality === 'low' ? 512 : 1024;
  const metalSize = quality === 'ultra' ? 512 : quality === 'low' ? 256 : 512;

  let seed = 4219;
  const rand = () => {
    seed = (seed * 16807) % 2147483647;
    return (seed - 1) / 2147483646;
  };

  // -------------------------------------------------------------------------
  // 1. MULTI-CHANNEL MOTHERBOARD PCB (Color + Height->Normal + Roughness + AO)
  // -------------------------------------------------------------------------
  const pcbColorCanvas = document.createElement('canvas');
  pcbColorCanvas.width = pcbSize;
  pcbColorCanvas.height = pcbSize;
  const pctx = pcbColorCanvas.getContext('2d')!;

  const pcbHeightCanvas = document.createElement('canvas');
  pcbHeightCanvas.width = pcbSize;
  pcbHeightCanvas.height = pcbSize;
  const phctx = pcbHeightCanvas.getContext('2d')!;

  const pcbRoughCanvas = document.createElement('canvas');
  pcbRoughCanvas.width = pcbSize;
  pcbRoughCanvas.height = pcbSize;
  const prctx = pcbRoughCanvas.getContext('2d')!;

  const pcbAoCanvas = document.createElement('canvas');
  pcbAoCanvas.width = pcbSize;
  pcbAoCanvas.height = pcbSize;
  const pactx = pcbAoCanvas.getContext('2d')!;

  const sc = pcbSize / 1024;

  // Matte obsidian fiberglass solder mask base
  pctx.fillStyle = '#121821';
  pctx.fillRect(0, 0, pcbSize, pcbSize);
  phctx.fillStyle = '#727272';
  phctx.fillRect(0, 0, pcbSize, pcbSize);
  prctx.fillStyle = '#969696'; // matte solder mask roughness ~0.58
  prctx.fillRect(0, 0, pcbSize, pcbSize);
  pactx.fillStyle = '#f2f2f2';
  pactx.fillRect(0, 0, pcbSize, pcbSize);

  // Subtle dark copper ground-plane pours & FR-4 fiberglass micro-weave
  pctx.fillStyle = 'rgba(26, 40, 56, 0.25)';
  pctx.fillRect(46 * sc, 356 * sc, 410 * sc, 160 * sc);
  pctx.fillRect(510 * sc, 356 * sc, 440 * sc, 180 * sc);

  pctx.strokeStyle = 'rgba(255,255,255,0.024)';
  pctx.lineWidth = Math.max(1, sc);
  for (let i = 0; i < pcbSize; i += Math.round(10 * sc)) {
    pctx.beginPath();
    pctx.moveTo(i, 0);
    pctx.lineTo(i, pcbSize);
    pctx.stroke();
    pctx.beginPath();
    pctx.moveTo(0, i);
    pctx.lineTo(pcbSize, i);
    pctx.stroke();
  }

  // Dense 45-degree routed copper differential trace buses (under solder mask)
  const drawTraceBundle = (
    sx: number,
    sy: number,
    len1: number,
    diag: number,
    len2: number,
    lanes: number,
    spacing: number
  ) => {
    for (let k = 0; k < lanes; k++) {
      const off = k * spacing;
      const tracePath = (ctx: CanvasRenderingContext2D) => {
        ctx.beginPath();
        ctx.moveTo(sx * sc, (sy + off) * sc);
        ctx.lineTo((sx + len1) * sc, (sy + off) * sc);
        ctx.lineTo((sx + len1 + Math.abs(diag)) * sc, (sy + off + diag) * sc);
        ctx.lineTo((sx + len1 + Math.abs(diag) + len2) * sc, (sy + off + diag) * sc);
        ctx.stroke();
      };

      pctx.strokeStyle = k % 2 === 0 ? '#20364c' : '#28435e';
      pctx.lineWidth = 2.0 * sc;
      tracePath(pctx);

      phctx.strokeStyle = '#c8c8c8';
      phctx.lineWidth = 2.2 * sc;
      tracePath(phctx);

      prctx.strokeStyle = '#565656'; // glossier over copper trace
      prctx.lineWidth = 2.2 * sc;
      tracePath(prctx);
    }
  };

  drawTraceBundle(36, 72, 190, 86, 260, 12, 7.5);
  drawTraceBundle(510, 104, 130, 132, 230, 10, 8);
  drawTraceBundle(84, 344, 220, -68, 320, 14, 7.5);
  drawTraceBundle(130, 610, 270, 108, 300, 12, 8);
  drawTraceBundle(472, 472, 165, -86, 250, 10, 7.5);
  drawTraceBundle(58, 828, 310, -45, 350, 10, 8);

  // Subtle gold isolated audio zone guard trace along bottom-left corner
  pctx.strokeStyle = 'rgba(218, 168, 56, 0.55)';
  pctx.lineWidth = 2.5 * sc;
  pctx.beginPath();
  pctx.moveTo(28 * sc, 720 * sc);
  pctx.lineTo(148 * sc, 720 * sc);
  pctx.lineTo(196 * sc, 768 * sc);
  pctx.lineTo(196 * sc, 990 * sc);
  pctx.stroke();

  // Dense SMD micro-resistor / MLCC pad banks
  for (let row = 0; row < 18; row++) {
    const bx = (80 + (row % 6) * 145) * sc;
    const by = (190 + Math.floor(row / 6) * 280) * sc;
    for (let k = 0; k < 6; k++) {
      const x = bx + k * 14 * sc;
      pctx.fillStyle = '#c4a149';
      pctx.fillRect(x, by, 4 * sc, 7 * sc);
      pctx.fillStyle = '#202731';
      pctx.fillRect(x + 4 * sc, by, 4 * sc, 7 * sc);
      pctx.fillStyle = '#c4a149';
      pctx.fillRect(x + 8 * sc, by, 4 * sc, 7 * sc);
      phctx.fillStyle = '#dcdcdc';
      phctx.fillRect(x, by, 12 * sc, 7 * sc);
    }
  }

  // Gold-plated vias & test pads
  for (let i = 0; i < 280; i++) {
    const vx = ((i * 89 + 29) % 980 + 22) * sc;
    const vy = ((i * 151 + 43) % 980 + 22) * sc;
    const r = (i % 5 === 0 ? 4.0 : 2.2) * sc;

    pctx.fillStyle = '#cca245';
    pctx.beginPath();
    pctx.arc(vx, vy, r, 0, Math.PI * 2);
    pctx.fill();

    pctx.fillStyle = '#090d13';
    pctx.beginPath();
    pctx.arc(vx, vy, r * 0.45, 0, Math.PI * 2);
    pctx.fill();

    phctx.fillStyle = '#e5e5e5';
    phctx.beginPath();
    phctx.arc(vx, vy, r, 0, Math.PI * 2);
    phctx.fill();

    prctx.fillStyle = '#363636';
    prctx.beginPath();
    prctx.arc(vx, vy, r, 0, Math.PI * 2);
    prctx.fill();

    pactx.fillStyle = '#7e7e7e';
    pactx.beginPath();
    pactx.arc(vx, vy, r * 0.6, 0, Math.PI * 2);
    pactx.fill();
  }

  // Crisp White Technical Silkscreen Designators, Mounting Rings & Component Outlines
  pctx.strokeStyle = 'rgba(226, 236, 247, 0.36)';
  pctx.lineWidth = 2 * sc;
  pctx.strokeRect(20 * sc, 20 * sc, 984 * sc, 984 * sc);
  pctx.strokeRect(56 * sc, 56 * sc, 390 * sc, 280 * sc);
  pctx.strokeRect(480 * sc, 66 * sc, 460 * sc, 270 * sc);
  pctx.strokeRect(66 * sc, 540 * sc, 860 * sc, 160 * sc);

  for (const mx of [48, 512, 976]) {
    for (const my of [48, 512, 976]) {
      pctx.strokeStyle = '#d4af37';
      pctx.lineWidth = 5 * sc;
      pctx.beginPath();
      pctx.arc(mx * sc, my * sc, 14 * sc, 0, Math.PI * 2);
      pctx.stroke();
      pactx.fillStyle = '#555555';
      pactx.beginPath();
      pactx.arc(mx * sc, my * sc, 10 * sc, 0, Math.PI * 2);
      pactx.fill();
    }
  }

  pctx.fillStyle = 'rgba(226, 236, 247, 0.62)';
  pctx.font = `bold ${Math.round(18 * sc)}px monospace`;
  const labels: Array<[string, number, number]> = [
    ['HL3D-Z790-PRO REV 2.4', 70, 92],
    ['DDR5_A1  DDR5_A2  DDR5_B1  DDR5_B2', 500, 98],
    ['PCIEX16_G5  [STEEL ARMOR]', 84, 572],
    ['M2_1 CPU_PCIE4X4', 84, 492],
    ['VRM_16+2_PHASE_90A', 76, 318],
    ['AUDIO_BOOST_ALC4080', 42, 756],
    ['ATX_24P  USB32_C  SATA6G_1-4', 520, 940],
    ['CPU_FAN1  AIO_PUMP  CHA_FAN1', 100, 940],
  ];
  for (const [txt, lx, ly] of labels) {
    pctx.fillText(txt, lx * sc, ly * sc);
  }

  const pcbColor = new THREE.CanvasTexture(pcbColorCanvas);
  pcbColor.colorSpace = THREE.SRGBColorSpace;
  pcbColor.wrapS = pcbColor.wrapT = THREE.RepeatWrapping;
  pcbColor.anisotropy = aniso;

  const pcbNormal = createNormalMapFromHeightCanvas(pcbHeightCanvas, 1.7, aniso);

  const pcbRoughness = new THREE.CanvasTexture(pcbRoughCanvas);
  pcbRoughness.wrapS = pcbRoughness.wrapT = THREE.RepeatWrapping;
  pcbRoughness.anisotropy = aniso;

  const pcbAo = new THREE.CanvasTexture(pcbAoCanvas);
  pcbAo.wrapS = pcbAo.wrapT = THREE.RepeatWrapping;
  pcbAo.anisotropy = aniso;
  pcbAo.channel = 0;

  // -------------------------------------------------------------------------
  // 2. FINE HAIRLINE BRUSHED METAL (NO LOW-FREQ SINE BANDING!)
  // -------------------------------------------------------------------------
  const brushedHeight = document.createElement('canvas');
  brushedHeight.width = metalSize;
  brushedHeight.height = metalSize;
  const bhctx = brushedHeight.getContext('2d')!;
  const bhImg = bhctx.createImageData(metalSize, metalSize);

  const brushedRough = document.createElement('canvas');
  brushedRough.width = metalSize;
  brushedRough.height = metalSize;
  const brctx = brushedRough.getContext('2d')!;
  const brImg = brctx.createImageData(metalSize, metalSize);

  for (let y = 0; y < metalSize; y++) {
    const rowBase = (rand() - 0.5) * 16;
    const rowRough = 64 + (rand() - 0.5) * 18;
    for (let x = 0; x < metalSize; x++) {
      const micro = (rand() - 0.5) * 6;
      const hv = Math.max(0, Math.min(255, Math.round(128 + rowBase + micro)));
      const rv = Math.max(36, Math.min(125, Math.round(rowRough + micro * 0.7)));
      const idx = (y * metalSize + x) * 4;
      bhImg.data[idx] = bhImg.data[idx + 1] = bhImg.data[idx + 2] = hv;
      bhImg.data[idx + 3] = 255;
      brImg.data[idx] = brImg.data[idx + 1] = brImg.data[idx + 2] = rv;
      brImg.data[idx + 3] = 255;
    }
  }
  bhctx.putImageData(bhImg, 0, 0);
  brctx.putImageData(brImg, 0, 0);

  const brushedMetalNormal = createNormalMapFromHeightCanvas(brushedHeight, 0.35, aniso, [3, 3]);
  const brushedMetalRoughness = new THREE.CanvasTexture(brushedRough);
  brushedMetalRoughness.wrapS = brushedMetalRoughness.wrapT = THREE.RepeatWrapping;
  brushedMetalRoughness.repeat.set(3, 3);
  brushedMetalRoughness.anisotropy = aniso;

  // -------------------------------------------------------------------------
  // 2b. ISOTROPIC BEAD-BLASTED CNC ANODIZED ALUMINUM (Laptop Unibody Decks!)
  // -------------------------------------------------------------------------
  const beadSize = 256;
  const beadH = document.createElement('canvas');
  beadH.width = beadSize;
  beadH.height = beadSize;
  const beadHctx = beadH.getContext('2d')!;
  const beadHImg = beadHctx.createImageData(beadSize, beadSize);

  const beadR = document.createElement('canvas');
  beadR.width = beadSize;
  beadR.height = beadSize;
  const beadRctx = beadR.getContext('2d')!;
  const beadRImg = beadRctx.createImageData(beadSize, beadSize);

  for (let i = 0; i < beadSize * beadSize; i++) {
    const n = rand();
    const hv = Math.round(120 + n * 16); // subtle satin bead-blast grain
    const rv = Math.round(78 + n * 24); // anodized aluminum ~0.34 roughness
    const idx = i * 4;
    beadHImg.data[idx] = beadHImg.data[idx + 1] = beadHImg.data[idx + 2] = hv;
    beadHImg.data[idx + 3] = 255;
    beadRImg.data[idx] = beadRImg.data[idx + 1] = beadRImg.data[idx + 2] = rv;
    beadRImg.data[idx + 3] = 255;
  }
  beadHctx.putImageData(beadHImg, 0, 0);
  beadRctx.putImageData(beadRImg, 0, 0);

  const beadBlastedNormal = createNormalMapFromHeightCanvas(beadH, 0.22, aniso, [8, 8]);
  const beadBlastedRoughness = new THREE.CanvasTexture(beadR);
  beadBlastedRoughness.wrapS = beadBlastedRoughness.wrapT = THREE.RepeatWrapping;
  beadBlastedRoughness.repeat.set(8, 8);
  beadBlastedRoughness.anisotropy = aniso;

  // -------------------------------------------------------------------------
  // 3. POWDER-COATED STEEL CHASSIS MICRO-GRAIN (Normal + Roughness)
  // -------------------------------------------------------------------------
  const powderSize = 256;
  const powderH = document.createElement('canvas');
  powderH.width = powderSize;
  powderH.height = powderSize;
  const powHctx = powderH.getContext('2d')!;
  const powImg = powHctx.createImageData(powderSize, powderSize);

  const powderR = document.createElement('canvas');
  powderR.width = powderSize;
  powderR.height = powderSize;
  const powRctx = powderR.getContext('2d')!;
  const powRImg = powRctx.createImageData(powderSize, powderSize);

  for (let i = 0; i < powderSize * powderSize; i++) {
    const n = rand();
    const hv = Math.round(112 + n * 32);
    const rv = Math.round(122 + n * 34);
    const idx = i * 4;
    powImg.data[idx] = powImg.data[idx + 1] = powImg.data[idx + 2] = hv;
    powImg.data[idx + 3] = 255;
    powRImg.data[idx] = powRImg.data[idx + 1] = powRImg.data[idx + 2] = rv;
    powRImg.data[idx + 3] = 255;
  }
  powHctx.putImageData(powImg, 0, 0);
  powRctx.putImageData(powRImg, 0, 0);

  const powderCoatNormal = createNormalMapFromHeightCanvas(powderH, 0.45, aniso, [7, 7]);
  const powderCoatRoughness = new THREE.CanvasTexture(powderR);
  powderCoatRoughness.wrapS = powderCoatRoughness.wrapT = THREE.RepeatWrapping;
  powderCoatRoughness.repeat.set(7, 7);
  powderCoatRoughness.anisotropy = aniso;

  // -------------------------------------------------------------------------
  // 4. PERFORATED HEXAGONAL AIRFLOW MESH (Color + Normal + AO)
  // -------------------------------------------------------------------------
  const ventSize = 256;
  const ventC = document.createElement('canvas');
  ventC.width = ventSize;
  ventC.height = ventSize;
  const vctx = ventC.getContext('2d')!;

  const ventH = document.createElement('canvas');
  ventH.width = ventSize;
  ventH.height = ventSize;
  const vhctx = ventH.getContext('2d')!;

  const ventAo = document.createElement('canvas');
  ventAo.width = ventSize;
  ventAo.height = ventSize;
  const vactx = ventAo.getContext('2d')!;

  vctx.fillStyle = '#2a323e';
  vctx.fillRect(0, 0, ventSize, ventSize);
  vhctx.fillStyle = '#e0e0e0';
  vhctx.fillRect(0, 0, ventSize, ventSize);
  vactx.fillStyle = '#ffffff';
  vactx.fillRect(0, 0, ventSize, ventSize);

  const stepX = 16;
  const stepY = 14;
  for (let row = 0; row * stepY < ventSize + stepY; row++) {
    for (let col = 0; col * stepX < ventSize + stepX; col++) {
      const cx = col * stepX + (row % 2 === 0 ? 0 : stepX / 2);
      const cy = row * stepY;
      const rad = 5.5;

      const drawHex = (ctx: CanvasRenderingContext2D, r: number) => {
        ctx.beginPath();
        for (let a = 0; a < 6; a++) {
          const ang = (a * Math.PI) / 3 + Math.PI / 6;
          const px = cx + Math.cos(ang) * r;
          const py = cy + Math.sin(ang) * r;
          if (a === 0) ctx.moveTo(px, py);
          else ctx.lineTo(px, py);
        }
        ctx.closePath();
        ctx.fill();
      };

      vctx.fillStyle = '#070a0f';
      drawHex(vctx, rad);
      vhctx.fillStyle = '#181818';
      drawHex(vhctx, rad);
      vactx.fillStyle = '#242424';
      drawHex(vactx, rad + 0.9);
    }
  }

  const meshVentColor = new THREE.CanvasTexture(ventC);
  meshVentColor.colorSpace = THREE.SRGBColorSpace;
  meshVentColor.wrapS = meshVentColor.wrapT = THREE.RepeatWrapping;
  meshVentColor.repeat.set(3, 5);
  meshVentColor.anisotropy = aniso;

  const meshVentNormal = createNormalMapFromHeightCanvas(ventH, 2.0, aniso, [3, 5]);
  const meshVentAo = new THREE.CanvasTexture(ventAo);
  meshVentAo.wrapS = meshVentAo.wrapT = THREE.RepeatWrapping;
  meshVentAo.repeat.set(3, 5);
  meshVentAo.anisotropy = aniso;
  meshVentAo.channel = 0;

  // -------------------------------------------------------------------------
  // 4b. LASER-DRILLED CNC LAPTOP STEREO SPEAKER MICRO-DOT GRILLE
  // -------------------------------------------------------------------------
  const spkC = document.createElement('canvas');
  spkC.width = 256;
  spkC.height = 512;
  const spCtx = spkC.getContext('2d')!;
  spCtx.fillStyle = '#9aa4b2';
  spCtx.fillRect(0, 0, 256, 512);
  for (let y = 14; y < 498; y += 10) {
    for (let x = 16; x < 240; x += 12) {
      const xo = ((y / 10) % 2) * 6;
      spCtx.fillStyle = '#141920';
      spCtx.beginPath();
      spCtx.arc(x + xo, y, 2.5, 0, Math.PI * 2);
      spCtx.fill();
    }
  }
  const speakerGrilleMap = new THREE.CanvasTexture(spkC);
  speakerGrilleMap.colorSpace = THREE.SRGBColorSpace;
  speakerGrilleMap.anisotropy = aniso;

  // -------------------------------------------------------------------------
  // 5. GOLD EDGE CONNECTOR FINGERS (RAM / PCIe / M.2)
  // -------------------------------------------------------------------------
  const gfC = document.createElement('canvas');
  gfC.width = 512;
  gfC.height = 128;
  const gfCtx = gfC.getContext('2d')!;
  const gfH = document.createElement('canvas');
  gfH.width = 512;
  gfH.height = 128;
  const gfhCtx = gfH.getContext('2d')!;

  gfCtx.fillStyle = '#14231c';
  gfCtx.fillRect(0, 0, 512, 128);
  gfhCtx.fillStyle = '#404040';
  gfhCtx.fillRect(0, 0, 512, 128);

  for (let x = 4; x < 508; x += 8) {
    gfCtx.fillStyle = '#e5b849';
    gfCtx.fillRect(x, 10, 5, 110);
    gfhCtx.fillStyle = '#ececec';
    gfhCtx.fillRect(x, 10, 5, 110);
  }
  const goldFingersColor = new THREE.CanvasTexture(gfC);
  goldFingersColor.colorSpace = THREE.SRGBColorSpace;
  goldFingersColor.wrapS = goldFingersColor.wrapT = THREE.RepeatWrapping;
  goldFingersColor.anisotropy = aniso;
  const goldFingersNormal = createNormalMapFromHeightCanvas(gfH, 1.8, aniso);

  // -------------------------------------------------------------------------
  // 6. BACKLIT ANSI LAPTOP KEYBOARD LEGENDS OVERLAY (Transparent Canvas)
  // -------------------------------------------------------------------------
  const kbCanvas = document.createElement('canvas');
  kbCanvas.width = 1024;
  kbCanvas.height = 512;
  const kctx = kbCanvas.getContext('2d')!;
  kctx.clearRect(0, 0, 1024, 512);

  const rows: Array<{ keys: string[]; weights: number[] }> = [
    {
      keys: ['Esc', 'F1', 'F2', 'F3', 'F4', 'F5', 'F6', 'F7', 'F8', 'F9', 'F10', 'F11', 'F12', 'Del'],
      weights: [1.1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1.2],
    },
    {
      keys: ['~', '1', '2', '3', '4', '5', '6', '7', '8', '9', '0', '-', '=', 'Bksp'],
      weights: [1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1.85],
    },
    {
      keys: ['Tab', 'Q', 'W', 'E', 'R', 'T', 'Y', 'U', 'I', 'O', 'P', '[', ']', '\\'],
      weights: [1.45, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1.4],
    },
    {
      keys: ['Caps', 'A', 'S', 'D', 'F', 'G', 'H', 'J', 'K', 'L', ';', "'", 'Enter'],
      weights: [1.75, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 2.1],
    },
    {
      keys: ['Shift', 'Z', 'X', 'C', 'V', 'B', 'N', 'M', ',', '.', '/', 'Shift'],
      weights: [2.25, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 2.6],
    },
    {
      keys: ['Ctrl', 'Fn', 'Win', 'Alt', '', 'Alt', 'Ctrl', '◄', '▲▼', '►'],
      weights: [1.25, 1.05, 1.15, 1.25, 5.4, 1.15, 1.15, 0.85, 0.85, 0.85],
    },
  ];

  const padX = 24;
  const padY = 22;
  const usableW = 1024 - padX * 2;
  const usableH = 512 - padY * 2;
  const rowH = usableH / rows.length;

  kctx.textAlign = 'center';
  kctx.textBaseline = 'middle';

  rows.forEach((row, rIdx) => {
    const sumW = row.weights.reduce((a, b) => a + b, 0);
    let curX = padX;
    const cy = padY + (rIdx + 0.5) * rowH;

    row.keys.forEach((label, kIdx) => {
      const kw = (row.weights[kIdx] / sumW) * usableW;
      const cx = curX + kw / 2;

      kctx.strokeStyle = 'rgba(186, 230, 253, 0.22)';
      kctx.lineWidth = 2;
      kctx.strokeRect(curX + 4, cy - rowH * 0.39, kw - 8, rowH * 0.78);

      if (label) {
        kctx.fillStyle = 'rgba(241, 245, 249, 0.94)';
        const fontSize = label.length > 2 ? 17 : label.length === 2 ? 19 : 23;
        kctx.font = `600 ${fontSize}px system-ui, -apple-system, sans-serif`;
        kctx.fillText(label, cx, cy);
      }
      curX += kw;
    });
  });

  const keyboardLegendMap = new THREE.CanvasTexture(kbCanvas);
  keyboardLegendMap.colorSpace = THREE.SRGBColorSpace;
  keyboardLegendMap.anisotropy = aniso;

  // -------------------------------------------------------------------------
  // 7. LASER-ETCHED CPU IHS & UNDERSIDE LGA GOLD CONTACT PAD MATRIX
  // -------------------------------------------------------------------------
  const ihsC = document.createElement('canvas');
  ihsC.width = 512;
  ihsC.height = 512;
  const ic = ihsC.getContext('2d')!;
  const ihsGrad = ic.createLinearGradient(0, 0, 512, 512);
  ihsGrad.addColorStop(0, '#cfd6df');
  ihsGrad.addColorStop(0.45, '#dce2ea');
  ihsGrad.addColorStop(1, '#bcc5d0');
  ic.fillStyle = ihsGrad;
  ic.fillRect(0, 0, 512, 512);
  // Subtle micro-brushed horizontal sheen lines
  for (let y = 0; y < 512; y += 2) {
    ic.fillStyle = y % 4 === 0 ? 'rgba(255,255,255,0.06)' : 'rgba(15,23,42,0.03)';
    ic.fillRect(0, y, 512, 1);
  }
  // Subtle chamfer border frame
  ic.strokeStyle = 'rgba(71, 85, 105, 0.32)';
  ic.lineWidth = 10;
  ic.strokeRect(24, 24, 464, 464);
  // Laser-etched processor nomenclature (dark charcoal etched into nickel)
  ic.fillStyle = 'rgba(30, 41, 59, 0.78)';
  ic.font = 'bold 28px monospace';
  ic.fillText('HL-CORE™', 64, 128);
  ic.font = 'bold 46px monospace';
  ic.fillText('i9-14900K', 64, 192);
  ic.fillStyle = 'rgba(51, 65, 85, 0.72)';
  ic.font = 'bold 24px monospace';
  ic.fillText('SRN48   6.00GHZ', 64, 250);
  ic.font = '21px monospace';
  ic.fillText('LGA1700 • 24C/32T • 36MB', 64, 294);
  ic.fillText('V428K712  MALAY', 64, 336);
  // Crisp 2D DataMatrix laser code (bottom-right)
  ic.fillStyle = 'rgba(30, 41, 59, 0.75)';
  for (let r = 0; r < 10; r++) {
    for (let c = 0; c < 10; c++) {
      if (r === 0 || c === 0 || ((r * 7 + c * 13) % 3 !== 0)) {
        ic.fillRect(366 + c * 8, 366 + r * 8, 6, 6);
      }
    }
  }
  // Pin-1 Gold Orientation Triangle (bottom-left)
  ic.fillStyle = '#ca8a04';
  ic.beginPath();
  ic.moveTo(56, 456);
  ic.lineTo(104, 456);
  ic.lineTo(56, 408);
  ic.closePath();
  ic.fill();

  const cpuIhsMap = new THREE.CanvasTexture(ihsC);
  cpuIhsMap.colorSpace = THREE.SRGBColorSpace;
  cpuIhsMap.anisotropy = aniso;

  // Underside LGA 1700 Gold Contact Pad Array with Central SMD Capacitor Island
  const padC = document.createElement('canvas');
  padC.width = 512;
  padC.height = 512;
  const pdc = padC.getContext('2d')!;
  pdc.fillStyle = '#154d36';
  pdc.fillRect(0, 0, 512, 512);
  // Dense perimeter gold contact pads
  for (let y = 24; y < 488; y += 11) {
    for (let x = 24; x < 488; x += 11) {
      const inCenterCavity = x > 164 && x < 348 && y > 164 && y < 348;
      if (inCenterCavity) continue;
      pdc.fillStyle = '#e2b646';
      pdc.fillRect(x, y, 7.5, 7.5);
    }
  }
  // Central green cavity filled with tiny SMD MLCC decoupling capacitors
  pdc.fillStyle = '#103b2a';
  pdc.fillRect(166, 166, 180, 180);
  for (let y = 182; y < 332; y += 22) {
    for (let x = 182; x < 332; x += 28) {
      pdc.fillStyle = '#cbd5e1';
      pdc.fillRect(x, y, 4, 10);
      pdc.fillStyle = '#a16207';
      pdc.fillRect(x + 4, y, 10, 10);
      pdc.fillStyle = '#cbd5e1';
      pdc.fillRect(x + 14, y, 4, 10);
    }
  }
  const cpuPadsMap = new THREE.CanvasTexture(padC);
  cpuPadsMap.colorSpace = THREE.SRGBColorSpace;
  cpuPadsMap.anisotropy = aniso;

  // -------------------------------------------------------------------------
  // 7b. ANODIZED BRUSHED DDR5 / DDR4 RAM HEATSPREADER SIDE PLATE
  // -------------------------------------------------------------------------
  const ramC = document.createElement('canvas');
  ramC.width = 512;
  ramC.height = 192;
  const rctx = ramC.getContext('2d')!;
  const ramGrad = rctx.createLinearGradient(0, 0, 0, 192);
  ramGrad.addColorStop(0, '#4e5b6e');
  ramGrad.addColorStop(0.35, '#3b4554');
  ramGrad.addColorStop(1, '#2a323f');
  rctx.fillStyle = ramGrad;
  rctx.fillRect(0, 0, 512, 192);
  // Machined diagonal heatspreader relief ribs
  rctx.strokeStyle = 'rgba(203, 213, 225, 0.22)';
  rctx.lineWidth = 4;
  for (let x = 24; x < 120; x += 18) {
    rctx.beginPath();
    rctx.moveTo(x, 22);
    rctx.lineTo(x + 26, 170);
    rctx.stroke();
  }
  for (let x = 392; x < 488; x += 18) {
    rctx.beginPath();
    rctx.moveTo(x, 22);
    rctx.lineTo(x - 26, 170);
    rctx.stroke();
  }
  // Center anodized aluminum nameplate strip
  rctx.fillStyle = '#212936';
  rctx.fillRect(142, 34, 228, 124);
  rctx.strokeStyle = '#94a3b8';
  rctx.lineWidth = 2.5;
  rctx.strokeRect(142, 34, 228, 124);
  rctx.fillStyle = '#f8fafc';
  rctx.font = 'bold 26px monospace';
  rctx.fillText('HL-DDR5 PRO', 162, 82);
  rctx.fillStyle = '#38bdf8';
  rctx.font = 'bold 17px monospace';
  rctx.fillText('32GB • 6000 MT/s', 162, 114);
  rctx.fillStyle = '#cbd5e1';
  rctx.font = '13px monospace';
  rctx.fillText('CL30-36-36 • 1.35V • XMP 3.0', 154, 142);
  const ramLabelMap = new THREE.CanvasTexture(ramC);
  ramLabelMap.colorSpace = THREE.SRGBColorSpace;
  ramLabelMap.anisotropy = aniso;

  // -------------------------------------------------------------------------
  // 7c. TECHNICAL PRODUCT DECAL LABELS (NVMe, PSU Side, PSU Modular Panel, Battery, GPU)
  // -------------------------------------------------------------------------
  const nvmeC = document.createElement('canvas');
  nvmeC.width = 512;
  nvmeC.height = 160;
  const nctx = nvmeC.getContext('2d')!;
  nctx.fillStyle = '#181e27';
  nctx.fillRect(0, 0, 512, 160);
  nctx.fillStyle = '#d97706';
  nctx.fillRect(0, 0, 18, 160);
  nctx.fillStyle = '#f8fafc';
  nctx.font = 'bold 28px monospace';
  nctx.fillText('HL-990 PRO NVMe M.2', 34, 52);
  nctx.fillStyle = '#38bdf8';
  nctx.font = 'bold 20px monospace';
  nctx.fillText('PCIe 4.0 x4   2TB   7450 MB/s', 34, 92);
  nctx.fillStyle = '#94a3b8';
  nctx.font = '14px monospace';
  nctx.fillText('MODEL: MZ-V9P2T0  |  3.3V 2.9A  |  GRAPHENE SPREADER', 34, 132);
  const nvmeLabelMap = new THREE.CanvasTexture(nvmeC);
  nvmeLabelMap.colorSpace = THREE.SRGBColorSpace;
  nvmeLabelMap.anisotropy = aniso;

  const psuC = document.createElement('canvas');
  psuC.width = 512;
  psuC.height = 256;
  const uctx = psuC.getContext('2d')!;
  uctx.fillStyle = '#181e28';
  uctx.fillRect(0, 0, 512, 256);
  uctx.strokeStyle = '#475569';
  uctx.lineWidth = 4;
  uctx.strokeRect(10, 10, 492, 236);
  uctx.fillStyle = '#eab308';
  uctx.fillRect(28, 36, 92, 92);
  uctx.fillStyle = '#0f172a';
  uctx.font = 'bold 26px sans-serif';
  uctx.fillText('80+', 46, 78);
  uctx.font = 'bold 16px sans-serif';
  uctx.fillText('GOLD', 48, 108);
  uctx.fillStyle = '#f8fafc';
  uctx.font = 'bold 42px monospace';
  uctx.fillText('RM850x', 142, 78);
  uctx.fillStyle = '#94a3b8';
  uctx.font = 'bold 20px monospace';
  uctx.fillText('ATX 3.1  •  PCIe 5.1  •  MODULAR', 142, 118);
  uctx.fillStyle = '#94a3b8';
  uctx.font = '15px monospace';
  uctx.fillText('+3.3V 20A  |  +5V 20A  |  +12V 70.8A (850W MAX)', 28, 185);
  uctx.fillText('ACTIVE PFC  |  ZERO RPM THERMAL FAN MODE', 28, 218);
  const psuLabelMap = new THREE.CanvasTexture(psuC);
  psuLabelMap.colorSpace = THREE.SRGBColorSpace;
  psuLabelMap.anisotropy = aniso;

  // PSU Inner Modular Connector Silkscreen Panel
  const pmC = document.createElement('canvas');
  pmC.width = 512;
  pmC.height = 256;
  const pmctx = pmC.getContext('2d')!;
  pmctx.fillStyle = '#1a2029';
  pmctx.fillRect(0, 0, 512, 256);
  pmctx.strokeStyle = 'rgba(226, 232, 240, 0.55)';
  pmctx.lineWidth = 2.5;
  pmctx.strokeRect(12, 12, 488, 232);
  // Section divider lines + crisp technical labels
  pmctx.strokeRect(20, 22, 150, 102);
  pmctx.strokeRect(178, 22, 178, 102);
  pmctx.strokeRect(364, 22, 128, 102);
  pmctx.strokeRect(20, 134, 230, 100);
  pmctx.strokeRect(258, 134, 234, 100);
  pmctx.fillStyle = '#e2e8f0';
  pmctx.font = 'bold 15px monospace';
  pmctx.fillText('24-PIN ATX', 46, 44);
  pmctx.fillText('CPU / PCIe 8-PIN', 194, 44);
  pmctx.fillStyle = '#f59e0b';
  pmctx.fillText('12V-2x6 600W', 374, 44);
  pmctx.fillStyle = '#cbd5e1';
  pmctx.fillText('6+2 PCIe (GPU)', 68, 156);
  pmctx.fillText('PERIPHERAL & SATA', 292, 156);
  const psuModularMap = new THREE.CanvasTexture(pmC);
  psuModularMap.colorSpace = THREE.SRGBColorSpace;
  psuModularMap.anisotropy = aniso;

  const batC = document.createElement('canvas');
  batC.width = 512;
  batC.height = 192;
  const btctx = batC.getContext('2d')!;
  btctx.fillStyle = '#161b22';
  btctx.fillRect(0, 0, 512, 192);
  btctx.strokeStyle = '#475569';
  btctx.lineWidth = 3;
  btctx.strokeRect(8, 8, 496, 176);
  btctx.fillStyle = '#f8fafc';
  btctx.font = 'bold 24px monospace';
  btctx.fillText('RECHARGEABLE Li-Polymer BATTERY', 24, 46);
  btctx.fillStyle = '#f59e0b';
  btctx.font = 'bold 22px monospace';
  btctx.fillText('15.4V ═══ 72Wh   4675mAh   4-CELL', 24, 86);
  btctx.fillStyle = '#cbd5e1';
  btctx.font = '14px monospace';
  btctx.fillText('CAUTION: DISCONNECT JST HEADER BEFORE SERVICE', 24, 126);
  btctx.fillStyle = '#94a3b8';
  btctx.fillText('DO NOT PUNCTURE, INCINERATE OR EXPOSE > 60°C  [CE / UL]', 24, 156);
  const batteryLabelMap = new THREE.CanvasTexture(batC);
  batteryLabelMap.colorSpace = THREE.SRGBColorSpace;
  batteryLabelMap.anisotropy = aniso;

  // Upgraded Brushed Anodized GPU Backplate with Machined Lines & Branding
  const gpuC = document.createElement('canvas');
  gpuC.width = 512;
  gpuC.height = 256;
  const gctx = gpuC.getContext('2d')!;
  const bpGrad = gctx.createLinearGradient(0, 0, 512, 256);
  bpGrad.addColorStop(0, '#364150');
  bpGrad.addColorStop(0.5, '#2b3442');
  bpGrad.addColorStop(1, '#242c38');
  gctx.fillStyle = bpGrad;
  gctx.fillRect(0, 0, 512, 256);
  gctx.strokeStyle = 'rgba(203, 213, 225, 0.2)';
  gctx.lineWidth = 3;
  for (let i = -120; i < 640; i += 26) {
    gctx.beginPath();
    gctx.moveTo(i, 0);
    gctx.lineTo(i + 80, 256);
    gctx.stroke();
  }
  gctx.strokeStyle = 'rgba(148, 163, 184, 0.45)';
  gctx.lineWidth = 3;
  gctx.strokeRect(14, 14, 484, 228);
  gctx.fillStyle = '#f1f5f9';
  gctx.font = 'bold 28px monospace';
  gctx.fillText('HL-RTX 4080 PRO', 32, 66);
  gctx.fillStyle = '#38bdf8';
  gctx.font = 'bold 16px monospace';
  gctx.fillText('16GB GDDR6X  •  PCIe 4.0 x16  •  12V-2x6', 32, 102);
  gctx.fillStyle = '#cbd5e1';
  gctx.font = '13px monospace';
  gctx.fillText('CNC ALUMINUM THERMAL BACKPLATE • VAPOR CHAMBER', 32, 222);
  const gpuBackplateMap = new THREE.CanvasTexture(gpuC);
  gpuBackplateMap.colorSpace = THREE.SRGBColorSpace;
  gpuBackplateMap.anisotropy = aniso;

  // Spun-metal GPU Fan Center Hub Emblem
  const hubC = document.createElement('canvas');
  hubC.width = 256;
  hubC.height = 256;
  const hctx = hubC.getContext('2d')!;
  const hGrad = hctx.createRadialGradient(128, 128, 8, 128, 128, 124);
  hGrad.addColorStop(0, '#94a3b8');
  hGrad.addColorStop(0.55, '#334155');
  hGrad.addColorStop(0.85, '#cbd5e1');
  hGrad.addColorStop(1, '#1e293b');
  hctx.fillStyle = hGrad;
  hctx.fillRect(0, 0, 256, 256);
  hctx.strokeStyle = '#38bdf8';
  hctx.lineWidth = 8;
  hctx.beginPath();
  hctx.arc(128, 128, 92, 0, Math.PI * 2);
  hctx.stroke();
  hctx.fillStyle = '#f8fafc';
  hctx.font = 'bold 46px monospace';
  hctx.textAlign = 'center';
  hctx.textBaseline = 'middle';
  hctx.fillText('HL', 128, 128);
  const gpuFanHubMap = new THREE.CanvasTexture(hubC);
  gpuFanHubMap.colorSpace = THREE.SRGBColorSpace;
  gpuFanHubMap.anisotropy = aniso;

  // -------------------------------------------------------------------------
  // 8. SOFT STUDIO CONTACT SHADOW DISC
  // -------------------------------------------------------------------------
  const shadowCanvas = document.createElement('canvas');
  shadowCanvas.width = 512;
  shadowCanvas.height = 512;
  const sctx = shadowCanvas.getContext('2d')!;
  const grad = sctx.createRadialGradient(256, 256, 36, 256, 256, 246);
  grad.addColorStop(0, 'rgba(0, 0, 0, 0.62)');
  grad.addColorStop(0.42, 'rgba(0, 0, 0, 0.34)');
  grad.addColorStop(0.75, 'rgba(0, 0, 0, 0.1)');
  grad.addColorStop(1, 'rgba(0, 0, 0, 0)');
  sctx.fillStyle = grad;
  sctx.fillRect(0, 0, 512, 512);
  const contactShadow = new THREE.CanvasTexture(shadowCanvas);

  // -------------------------------------------------------------------------
  // 9. HIGH-RESOLUTION ENTERPRISE UEFI DIAGNOSTICS DISPLAY (1024x640)
  // -------------------------------------------------------------------------
  const screenCanvas = document.createElement('canvas');
  screenCanvas.width = 1024;
  screenCanvas.height = 640;
  const dctx = screenCanvas.getContext('2d')!;
  dctx.fillStyle = '#09111d';
  dctx.fillRect(0, 0, 1024, 640);

  dctx.fillStyle = '#111d30';
  dctx.fillRect(0, 0, 1024, 72);
  dctx.fillStyle = '#38bdf8';
  dctx.fillRect(0, 70, 1024, 3);
  dctx.font = 'bold 28px monospace';
  dctx.fillText('HARDWARELAB UEFI BIOS / HARDWARE DIAGNOSTICS v2.4', 32, 46);

  const drawCard = (x: number, y: number, w: number, h: number, title: string, lines: string[], accent: string) => {
    dctx.fillStyle = '#101a2a';
    dctx.fillRect(x, y, w, h);
    dctx.strokeStyle = '#1e2f47';
    dctx.lineWidth = 2;
    dctx.strokeRect(x, y, w, h);
    dctx.fillStyle = accent;
    dctx.fillRect(x, y, 6, h);
    dctx.font = 'bold 20px monospace';
    dctx.fillText(title, x + 22, y + 36);
    dctx.fillStyle = '#cbd5e1';
    dctx.font = '18px monospace';
    lines.forEach((ln, idx) => {
      dctx.fillText(ln, x + 22, y + 74 + idx * 30);
    });
  };

  drawCard(
    36,
    102,
    460,
    210,
    'PROCESSOR & MEMORY TOPOLOGY',
    [
      'CPU: 14-Core Mobile x86_64 (BGA)',
      'CLK: 4.80 GHz Boost | 1.08V Vcore',
      'RAM: 32GB Dual-Ch DDR5-5600 OK',
      'IMC: Gear 2 | ECC Clean (0 err)',
    ],
    '#38bdf8'
  );
  drawCard(
    528,
    102,
    460,
    210,
    'STORAGE & WIRELESS BUS',
    [
      'NVMe0: PCIe 4.0 x4 2TB [HEALTHY]',
      'TEMP : 39°C | Wear Level: 1%',
      'WLAN : M.2 2230 Wi-Fi 6E + BT5.3',
      'TPM  : 2.0 Hardware Active',
    ],
    '#10b981'
  );
  drawCard(
    36,
    338,
    952,
    170,
    'THERMAL & POWER SUBSYSTEM',
    [
      'CPU Package: 43°C   |   Fan 1 PWM: 2,150 RPM   |   Fan 2 PWM: 2,080 RPM',
      'Battery    : 72Wh 4-Cell Li-Po  |  15.42V  |  Charge: 88%  |  Cycles: 24',
      'POST Verification Sequence: CPU [PASS]  DRAM [PASS]  VGA [PASS]  BOOT [PASS]',
    ],
    '#f59e0b'
  );

  dctx.fillStyle = '#0f172a';
  dctx.fillRect(36, 536, 952, 68);
  dctx.strokeStyle = '#38bdf8';
  dctx.lineWidth = 2;
  dctx.strokeRect(36, 536, 952, 68);
  dctx.fillStyle = '#10b981';
  dctx.fillRect(56, 558, 540, 24);
  dctx.fillStyle = '#e2e8f0';
  dctx.font = 'bold 19px monospace';
  dctx.fillText('SYSTEM HEALTH: 100% NOMINAL', 626, 577);

  const displayScreen = new THREE.CanvasTexture(screenCanvas);
  displayScreen.colorSpace = THREE.SRGBColorSpace;
  displayScreen.anisotropy = aniso;

  // -------------------------------------------------------------------------
  // 10. FRAMEWORK LAPTOP 13 EXACT 78-KEY CAD-ALIGNED ANSI KEYBOARD LEGENDS
  // -------------------------------------------------------------------------
  const fwKbW = quality === 'low' ? 1024 : 2048;
  const fwKbH = quality === 'low' ? 512 : 1024;
  const fwKbCanvas = document.createElement('canvas');
  fwKbCanvas.width = fwKbW;
  fwKbCanvas.height = fwKbH;
  const fkctx = fwKbCanvas.getContext('2d')!;
  fkctx.clearRect(0, 0, fwKbW, fwKbH);

  const kbSpanX = FW13_KEYBOARD_BOUNDS.maxX - FW13_KEYBOARD_BOUNDS.minX;
  const kbSpanZ = FW13_KEYBOARD_BOUNDS.maxZ - FW13_KEYBOARD_BOUNDS.minZ;
  const kxToPx = (x: number) => ((x - FW13_KEYBOARD_BOUNDS.minX) / kbSpanX) * fwKbW;
  const kzToPy = (z: number) => ((z - FW13_KEYBOARD_BOUNDS.minZ) / kbSpanZ) * fwKbH;

  fkctx.textAlign = 'center';
  fkctx.textBaseline = 'middle';
  const kScale = fwKbW / 2048;

  for (const key of FW13_ANSI_KEYCAPS) {
    const x1 = kxToPx(key.minX);
    const x2 = kxToPx(key.maxX);
    const y1 = kzToPy(key.minZ);
    const y2 = kzToPy(key.maxZ);
    const cx = (x1 + x2) * 0.5;
    const cy = (y1 + y2) * 0.5;
    const kw = x2 - x1;
    const kh = y2 - y1;

    // Subtle satin bevel highlight on keycap perimeter so each physical key reads clearly in macro shots
    fkctx.strokeStyle = 'rgba(210, 220, 232, 0.14)';
    fkctx.lineWidth = Math.max(1, 2.2 * kScale);
    fkctx.strokeRect(x1 + 4 * kScale, y1 + 4 * kScale, Math.max(2, kw - 8 * kScale), Math.max(2, kh - 8 * kScale));

    if (key.label) {
      const isAlpha = key.label.length === 1 && /[A-Z]/.test(key.label);
      const isMod = key.label.length > 2;
      const isFnRow = key.label.startsWith('F') && key.label.length >= 2;
      fkctx.fillStyle = 'rgba(235, 240, 247, 0.94)';

      if (key.sub) {
        // Dual-legend keycap (number row, symbols, F1-F12 media icons)
        if (isFnRow) {
          fkctx.font = `600 ${Math.round(24 * kScale)}px system-ui, -apple-system, sans-serif`;
          fkctx.fillText(key.sub, cx, cy - kh * 0.08);
          fkctx.fillStyle = 'rgba(186, 198, 212, 0.85)';
          fkctx.font = `600 ${Math.round(16 * kScale)}px system-ui, -apple-system, sans-serif`;
          fkctx.fillText(key.label, x2 - kw * 0.24, y2 - kh * 0.22);
        } else {
          fkctx.font = `500 ${Math.round(24 * kScale)}px system-ui, -apple-system, sans-serif`;
          fkctx.fillText(key.sub, cx, y1 + kh * 0.30);
          fkctx.font = `600 ${Math.round(28 * kScale)}px system-ui, -apple-system, sans-serif`;
          fkctx.fillText(key.label, cx, y1 + kh * 0.68);
        }
      } else if (isAlpha) {
        fkctx.font = `500 ${Math.round(34 * kScale)}px system-ui, -apple-system, sans-serif`;
        fkctx.fillText(key.label, cx, cy);
      } else if (isMod) {
        fkctx.font = `500 ${Math.round(22 * kScale)}px system-ui, -apple-system, sans-serif`;
        fkctx.fillText(key.label, cx, cy);
      } else {
        fkctx.font = `600 ${Math.round(26 * kScale)}px system-ui, -apple-system, sans-serif`;
        fkctx.fillText(key.label, cx, cy);
      }
    }

    // Tactile homing bar indicator on F and J keys
    if (key.homing) {
      fkctx.fillStyle = 'rgba(226, 232, 240, 0.78)';
      fkctx.fillRect(cx - 18 * kScale, y2 - 22 * kScale, 36 * kScale, 4 * kScale);
    }
  }

  const fw13KeyboardLegendMap = new THREE.CanvasTexture(fwKbCanvas);
  fw13KeyboardLegendMap.colorSpace = THREE.SRGBColorSpace;
  fw13KeyboardLegendMap.anisotropy = aniso;

  // -------------------------------------------------------------------------
  // 11. FRAMEWORK LAPTOP 13 55Wh BATTERY TECHNICAL DECAL (MATCHING REAL PHOTO 1)
  // -------------------------------------------------------------------------
  const fwBatW = quality === 'low' ? 1024 : 2048;
  const fwBatH = quality === 'low' ? 384 : 768;
  const fwBatC = document.createElement('canvas');
  fwBatC.width = fwBatW;
  fwBatC.height = fwBatH;
  const fbctx = fwBatC.getContext('2d')!;
  const bsc = fwBatW / 2048;

  // Deep satin matte-black Li-Po foil pouch base with subtle cell seam lines
  fbctx.fillStyle = '#15181f';
  fbctx.fillRect(0, 0, fwBatW, fwBatH);
  fbctx.strokeStyle = 'rgba(255,255,255,0.04)';
  fbctx.lineWidth = 4 * bsc;
  for (const sx of [512, 1024, 1536]) {
    fbctx.beginPath();
    fbctx.moveTo(sx * bsc, 32 * bsc);
    fbctx.lineTo(sx * bsc, 736 * bsc);
    fbctx.stroke();
  }

  // Top frame embossed instructions bar ("1 of 3 M2x4.2L | Unplug connector before removing battery | 2 of 3 | 3 of 3")
  fbctx.fillStyle = '#1d212a';
  fbctx.fillRect(0, 0, fwBatW, 64 * bsc);
  fbctx.fillStyle = 'rgba(205, 214, 226, 0.72)';
  fbctx.font = `600 ${Math.round(22 * bsc)}px system-ui, sans-serif`;
  fbctx.fillText('◀  1 of 3   M2x4.2L', 72 * bsc, 42 * bsc);
  fbctx.fillText('Unplug connector before removing battery', 420 * bsc, 42 * bsc);
  fbctx.fillText('▲  2 of 3   M2x4.2L', 1020 * bsc, 42 * bsc);
  fbctx.fillText('M2x4.2L   3 of 3  ▶', 1640 * bsc, 42 * bsc);

  // Iconic white QR code sticker block on left ("o framework" + dense QR matrix + "FRANBBATA / 1343400HQ")
  const qrX = 76 * bsc;
  const qrY = 128 * bsc;
  const qrW = 292 * bsc;
  const qrH = 540 * bsc;
  fbctx.fillStyle = '#e6ebf2';
  fbctx.fillRect(qrX, qrY, qrW, qrH);
  fbctx.fillStyle = '#12161d';
  fbctx.font = `bold ${Math.round(34 * bsc)}px system-ui, sans-serif`;
  fbctx.fillText('⚙ framework', qrX + 26 * bsc, qrY + 52 * bsc);
  // Crisp deterministic 21x21 QR matrix
  const qrCell = 10.6 * bsc;
  const qrOx = qrX + 34 * bsc;
  const qrOy = qrY + 86 * bsc;
  for (let r = 0; r < 21; r++) {
    for (let c = 0; c < 21; c++) {
      const inTL = r < 7 && c < 7;
      const inTR = r < 7 && c >= 14;
      const inBL = r >= 14 && c < 7;
      let fill = false;
      if (inTL || inTR || inBL) {
        const lr = r >= 14 ? r - 14 : r;
        const lc = c >= 14 ? c - 14 : c;
        fill = lr === 0 || lr === 6 || lc === 0 || lc === 6 || (lr >= 2 && lr <= 4 && lc >= 2 && lc <= 4);
      } else {
        fill = ((r * 31 + c * 17 + r * c * 7) % 11) < 5;
      }
      if (fill) fbctx.fillRect(qrOx + c * qrCell, qrOy + r * qrCell, qrCell * 0.92, qrCell * 0.92);
    }
  }
  fbctx.font = `bold ${Math.round(32 * bsc)}px monospace`;
  fbctx.fillText('FRANBBATA', qrX + 38 * bsc, qrY + 412 * bsc);
  fbctx.fillText('1343400HQ', qrX + 38 * bsc, qrY + 462 * bsc);

  // Center-left bold "BATTERY" title & polarity marks
  fbctx.fillStyle = '#e5ebf2';
  fbctx.font = `600 ${Math.round(58 * bsc)}px system-ui, sans-serif`;
  fbctx.fillText('BATTERY', 410 * bsc, 210 * bsc);
  fbctx.font = `500 ${Math.round(24 * bsc)}px system-ui, sans-serif`;
  fbctx.fillStyle = '#cbd5e1';
  fbctx.fillText('This battery is replaceable', 412 * bsc, 268 * bsc);
  fbctx.fillText('To see more details:', 412 * bsc, 304 * bsc);
  fbctx.fillText('https://fr.mw/FRANBB', 412 * bsc, 338 * bsc);
  fbctx.fillText('FRANBBAT01', 412 * bsc, 372 * bsc);

  // Compliance badges (UL / UKCA / CE / PSE)
  fbctx.fillStyle = '#e5ebf2';
  fbctx.font = `bold ${Math.round(38 * bsc)}px system-ui, sans-serif`;
  fbctx.fillText('UK', 1055 * bsc, 224 * bsc);
  fbctx.fillText('CA', 1055 * bsc, 266 * bsc);
  fbctx.font = `bold ${Math.round(44 * bsc)}px system-ui, sans-serif`;
  fbctx.fillText('CE', 1055 * bsc, 326 * bsc);
  fbctx.font = `bold ${Math.round(22 * bsc)}px monospace`;
  fbctx.fillText('cULus MH29195', 845 * bsc, 240 * bsc);

  // Iconic crossed-out wheelie bin + Li-ion 00 graphic
  fbctx.strokeStyle = '#e5ebf2';
  fbctx.lineWidth = 7 * bsc;
  fbctx.strokeRect(720 * bsc, 415 * bsc, 118 * bsc, 152 * bsc);
  fbctx.beginPath();
  fbctx.moveTo(696 * bsc, 404 * bsc);
  fbctx.lineTo(862 * bsc, 588 * bsc);
  fbctx.moveTo(862 * bsc, 404 * bsc);
  fbctx.lineTo(696 * bsc, 588 * bsc);
  fbctx.stroke();
  fbctx.fillStyle = '#e5ebf2';
  fbctx.font = `bold ${Math.round(52 * bsc)}px system-ui, sans-serif`;
  fbctx.fillText('Li-ion 00', 925 * bsc, 624 * bsc);

  // Right technical electrical rating columns (matching exact Framework 13 55Wh spec!)
  fbctx.fillStyle = '#dde5ef';
  fbctx.font = `600 ${Math.round(21 * bsc)}px system-ui, sans-serif`;
  const specLines = [
    'Rechargeable Li-ion Polymer Battery',
    'Model: Framework Laptop 13',
    'Typical Capacity: 3678mAh / 56.64Wh',
    'Rated Capacity: 3572mAh / 55.0Wh',
    'Nominal Voltage: 15.4VDC',
    'Limited Charging Voltage: 17.6VDC',
    '4ICP6/59/67   •   R32418',
  ];
  specLines.forEach((ln, i) => {
    fbctx.fillText(ln, 1255 * bsc, (186 + i * 56) * bsc);
  });

  // Far-right safety warning block
  fbctx.fillStyle = '#cbd5e1';
  fbctx.font = `bold ${Math.round(24 * bsc)}px system-ui, sans-serif`;
  fbctx.fillText('⚠ Caution', 1655 * bsc, 186 * bsc);
  fbctx.font = `500 ${Math.round(18 * bsc)}px system-ui, sans-serif`;
  const warnLines = [
    'Do not disassemble, puncture,',
    'crush, tear or burn the battery.',
    'Use only the charger specified',
    'by the original manufacturer.',
    'Do not expose to temperatures',
    'above 60°C (140°F).',
  ];
  warnLines.forEach((ln, i) => {
    fbctx.fillText(ln, 1655 * bsc, (236 + i * 38) * bsc);
  });

  const fw13BatteryLabelMap = new THREE.CanvasTexture(fwBatC);
  fw13BatteryLabelMap.colorSpace = THREE.SRGBColorSpace;
  fw13BatteryLabelMap.anisotropy = aniso;

  // -------------------------------------------------------------------------
  // 12. FRAMEWORK LAPTOP 13 DXF MAINBOARD PBR MAPS (2048x1024 COLOR/NORMAL/ROUGH)
  // -------------------------------------------------------------------------
  const fmW = quality === 'low' ? 1024 : 2048;
  const fmH = quality === 'low' ? 512 : 1024;
  const fmC = document.createElement('canvas');
  fmC.width = fmW;
  fmC.height = fmH;
  const fmctx = fmC.getContext('2d')!;

  const fmHC = document.createElement('canvas');
  fmHC.width = fmW;
  fmHC.height = fmH;
  const fmhctx = fmHC.getContext('2d')!;

  const fmRC = document.createElement('canvas');
  fmRC.width = fmW;
  fmRC.height = fmH;
  const fmrctx = fmRC.getContext('2d')!;

  const fsc = fmW / 2048;
  // Deep matte-black Framework solder mask base (matching Real Photo 1!)
  fmctx.fillStyle = '#141820';
  fmctx.fillRect(0, 0, fmW, fmH);
  fmhctx.fillStyle = '#707070';
  fmhctx.fillRect(0, 0, fmW, fmH);
  fmrctx.fillStyle = '#929292'; // matte solder mask roughness ~0.57
  fmrctx.fillRect(0, 0, fmW, fmH);

  // Subtle copper ground pours & differential routing buses across the 233.3 x 105.8mm mainboard
  const drawFwBus = (sx: number, sy: number, len1: number, diag: number, len2: number, lanes: number) => {
    for (let k = 0; k < lanes; k++) {
      const off = k * 7;
      const trace = (ctx: CanvasRenderingContext2D) => {
        ctx.beginPath();
        ctx.moveTo(sx * fsc, (sy + off) * fsc);
        ctx.lineTo((sx + len1) * fsc, (sy + off) * fsc);
        ctx.lineTo((sx + len1 + Math.abs(diag)) * fsc, (sy + off + diag) * fsc);
        ctx.lineTo((sx + len1 + Math.abs(diag) + len2) * fsc, (sy + off + diag) * fsc);
        ctx.stroke();
      };
      fmctx.strokeStyle = k % 2 === 0 ? '#1e2835' : '#253242';
      fmctx.lineWidth = 2.2 * fsc;
      trace(fmctx);
      fmhctx.strokeStyle = '#c8c8c8';
      fmhctx.lineWidth = 2.4 * fsc;
      trace(fmhctx);
      fmrctx.strokeStyle = '#525252';
      fmrctx.lineWidth = 2.4 * fsc;
      trace(fmrctx);
    }
  };
  drawFwBus(80, 120, 320, 120, 480, 14);
  drawFwBus(980, 140, 260, 140, 460, 16);
  drawFwBus(960, 440, 220, -90, 520, 14);
  drawFwBus(280, 740, 420, -60, 620, 12);
  drawFwBus(1140, 720, 300, 65, 360, 10);

  // Dense SMD resistor / MLCC silver-and-gold pad clusters
  for (let row = 0; row < 28; row++) {
    const bx = (90 + (row % 7) * 270) * fsc;
    const by = (110 + Math.floor(row / 7) * 225) * fsc;
    for (let k = 0; k < 8; k++) {
      const x = bx + k * 18 * fsc;
      fmctx.fillStyle = '#c8a650';
      fmctx.fillRect(x, by, 5 * fsc, 9 * fsc);
      fmctx.fillStyle = '#252c36';
      fmctx.fillRect(x + 5 * fsc, by, 5 * fsc, 9 * fsc);
      fmctx.fillStyle = '#c8a650';
      fmctx.fillRect(x + 10 * fsc, by, 5 * fsc, 9 * fsc);
      fmhctx.fillStyle = '#dcdcdc';
      fmhctx.fillRect(x, by, 15 * fsc, 9 * fsc);
    }
  }

  // Gold ENIG stitched vias & test pads
  for (let i = 0; i < 420; i++) {
    const vx = ((i * 173 + 47) % 1960 + 44) * fsc;
    const vy = ((i * 211 + 39) % 940 + 42) * fsc;
    const r = (i % 6 === 0 ? 5.2 : 2.8) * fsc;
    fmctx.fillStyle = '#cfa444';
    fmctx.beginPath();
    fmctx.arc(vx, vy, r, 0, Math.PI * 2);
    fmctx.fill();
    fmctx.fillStyle = '#090c11';
    fmctx.beginPath();
    fmctx.arc(vx, vy, r * 0.46, 0, Math.PI * 2);
    fmctx.fill();
    fmhctx.fillStyle = '#e6e6e6';
    fmhctx.beginPath();
    fmhctx.arc(vx, vy, r, 0, Math.PI * 2);
    fmhctx.fill();
    fmrctx.fillStyle = '#383838';
    fmrctx.beginPath();
    fmrctx.arc(vx, vy, r, 0, Math.PI * 2);
    fmrctx.fill();
  }

  // Crisp White Framework Silkscreen Markings, Component Outlines & QR Blocks
  // Aligned 1:1 to DXF planar UVs: px(x) = ((1.1665 - x) / 2.333) * 2048, py(z) = ((z + 1.029) / 1.0583) * 1024
  fmctx.strokeStyle = 'rgba(232, 238, 246, 0.44)';
  fmctx.lineWidth = 2.4 * fsc;
  fmctx.strokeRect(245 * fsc, 165 * fsc, 575 * fsc, 450 * fsc); // DDR5 SO-DIMM bay (left, X=+0.56)
  fmctx.strokeRect(985 * fsc, 720 * fsc, 695 * fsc, 210 * fsc); // M.2 2280 NVMe bay (bottom-right, X=-0.34)
  fmctx.strokeRect(65 * fsc, 675 * fsc, 210 * fsc, 240 * fsc); // M.2 2230 Wi-Fi 6E bay (bottom-left, X=+1.00)

  fmctx.fillStyle = 'rgba(235, 241, 248, 0.80)';
  fmctx.font = `bold ${Math.round(22 * fsc)}px monospace`;
  fmctx.fillText('FRAMEWORK 13 MAINBOARD • DXF-DERIVED LAYOUT', 240 * fsc, 108 * fsc);
  fmctx.font = `bold ${Math.round(19 * fsc)}px monospace`;
  fmctx.fillText('DDR5 SO-DIMM CH-A / CH-B', 268 * fsc, 148 * fsc);
  fmctx.fillText('M.2 2280 PCIe Gen4x4 NVMe', 1005 * fsc, 706 * fsc);
  fmctx.fillText('Wi-Fi 6E', 98 * fsc, 660 * fsc);
  fmctx.fillText('BAT1 10-PIN', 196 * fsc, 982 * fsc);
  fmctx.fillText('VRM R15 5+2', 990 * fsc, 210 * fsc);
  fmctx.fillText('J_INPUT_FFC   J_TPAD1', 510 * fsc, 982 * fsc);
  fmctx.fillText('USB4_R1  USB4_R2', 42 * fsc, 395 * fsc);
  fmctx.fillText('USB4_L1  USB4_L2', 1820 * fsc, 395 * fsc);

  // Small crisp white silkscreen QR badges under SO-DIMMs & flanking NVMe (matching Real Photo 1!)
  for (const [qx, qy] of [
    [665, 735],
    [1725, 755],
  ]) {
    fmctx.fillStyle = '#e5ebf2';
    fmctx.fillRect(qx * fsc, qy * fsc, 78 * fsc, 78 * fsc);
    fmctx.fillStyle = '#141820';
    for (let r = 0; r < 9; r++) {
      for (let c = 0; c < 9; c++) {
        if ((r * 7 + c * 11) % 3 !== 0) {
          fmctx.fillRect((qx + 6 + c * 7.4) * fsc, (qy + 6 + r * 7.4) * fsc, 5.8 * fsc, 5.8 * fsc);
        }
      }
    }
  }

  const fw13MainboardColor = new THREE.CanvasTexture(fmC);
  fw13MainboardColor.colorSpace = THREE.SRGBColorSpace;
  fw13MainboardColor.anisotropy = aniso;

  const fw13MainboardNormal = createNormalMapFromHeightCanvas(fmHC, 1.8, aniso);
  const fw13MainboardRoughness = new THREE.CanvasTexture(fmRC);
  fw13MainboardRoughness.anisotropy = aniso;

  return {
    pcbColor,
    pcbNormal,
    pcbRoughness,
    pcbAo,
    fw13MainboardColor,
    fw13MainboardNormal,
    fw13MainboardRoughness,
    fw13KeyboardLegendMap,
    fw13BatteryLabelMap,
    brushedMetalNormal,
    brushedMetalRoughness,
    beadBlastedNormal,
    beadBlastedRoughness,
    powderCoatNormal,
    powderCoatRoughness,
    meshVentColor,
    meshVentNormal,
    meshVentAo,
    goldFingersColor,
    goldFingersNormal,
    keyboardLegendMap,
    speakerGrilleMap,
    cpuIhsMap,
    cpuPadsMap,
    ramLabelMap,
    nvmeLabelMap,
    psuLabelMap,
    psuModularMap,
    batteryLabelMap,
    gpuBackplateMap,
    gpuFanHubMap,
    contactShadow,
    displayScreen,
    dispose: () => {
      pcbColor.dispose();
      pcbNormal.dispose();
      pcbRoughness.dispose();
      pcbAo.dispose();
      fw13MainboardColor.dispose();
      fw13MainboardNormal.dispose();
      fw13MainboardRoughness.dispose();
      fw13KeyboardLegendMap.dispose();
      fw13BatteryLabelMap.dispose();
      brushedMetalNormal.dispose();
      brushedMetalRoughness.dispose();
      beadBlastedNormal.dispose();
      beadBlastedRoughness.dispose();
      powderCoatNormal.dispose();
      powderCoatRoughness.dispose();
      meshVentColor.dispose();
      meshVentNormal.dispose();
      meshVentAo.dispose();
      goldFingersColor.dispose();
      goldFingersNormal.dispose();
      keyboardLegendMap.dispose();
      speakerGrilleMap.dispose();
      cpuIhsMap.dispose();
      cpuPadsMap.dispose();
      ramLabelMap.dispose();
      nvmeLabelMap.dispose();
      psuLabelMap.dispose();
      psuModularMap.dispose();
      batteryLabelMap.dispose();
      gpuBackplateMap.dispose();
      gpuFanHubMap.dispose();
      contactShadow.dispose();
      displayScreen.dispose();
    },
  };
}
