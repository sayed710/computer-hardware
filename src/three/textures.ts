import * as THREE from 'three';
import { GraphicsQuality } from '../types/hardware';

export interface ProceduralTextures {
  pcbColor: THREE.CanvasTexture;
  pcbNormal: THREE.CanvasTexture;
  pcbRoughness: THREE.CanvasTexture;
  pcbAo: THREE.CanvasTexture;
  brushedMetalNormal: THREE.CanvasTexture;
  brushedMetalRoughness: THREE.CanvasTexture;
  powderCoatNormal: THREE.CanvasTexture;
  powderCoatRoughness: THREE.CanvasTexture;
  meshVentColor: THREE.CanvasTexture;
  meshVentNormal: THREE.CanvasTexture;
  meshVentAo: THREE.CanvasTexture;
  goldFingersColor: THREE.CanvasTexture;
  goldFingersNormal: THREE.CanvasTexture;
  keyboardLegendMap: THREE.CanvasTexture;
  nvmeLabelMap: THREE.CanvasTexture;
  psuLabelMap: THREE.CanvasTexture;
  batteryLabelMap: THREE.CanvasTexture;
  gpuBackplateMap: THREE.CanvasTexture;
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
  const aniso = quality === 'low' ? 1 : Math.min(maxAnisotropy || 1, quality === 'high' ? 8 : 4);
  const pcbSize = quality === 'low' ? 512 : 1024;
  const metalSize = quality === 'low' ? 256 : 512;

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
  phctx.fillStyle = '#707070';
  phctx.fillRect(0, 0, pcbSize, pcbSize);
  prctx.fillStyle = '#929292'; // matte solder mask roughness ~0.57
  prctx.fillRect(0, 0, pcbSize, pcbSize);
  pactx.fillStyle = '#efefef';
  pactx.fillRect(0, 0, pcbSize, pcbSize);

  // Fine woven FR-4 fiberglass micro-grid
  pctx.strokeStyle = 'rgba(255,255,255,0.025)';
  pctx.lineWidth = Math.max(1, sc);
  for (let i = 0; i < pcbSize; i += Math.round(12 * sc)) {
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

      pctx.strokeStyle = k % 2 === 0 ? '#1f3347' : '#243c54';
      pctx.lineWidth = 2.2 * sc;
      tracePath(pctx);

      phctx.strokeStyle = '#c4c4c4';
      phctx.lineWidth = 2.4 * sc;
      tracePath(phctx);

      prctx.strokeStyle = '#5a5a5a'; // slightly glossier over copper trace
      prctx.lineWidth = 2.4 * sc;
      tracePath(prctx);
    }
  };

  drawTraceBundle(40, 80, 180, 90, 260, 10, 8);
  drawTraceBundle(520, 110, 120, 140, 220, 8, 9);
  drawTraceBundle(90, 360, 220, -70, 310, 12, 8);
  drawTraceBundle(140, 620, 260, 110, 300, 10, 9);
  drawTraceBundle(480, 480, 160, -90, 240, 9, 8);
  drawTraceBundle(60, 840, 300, -45, 340, 8, 9);

  // Gold-plated vias, test pads, and SMD solder land arrays
  for (let i = 0; i < 220; i++) {
    const vx = ((i * 89 + 29) % 980 + 22) * sc;
    const vy = ((i * 151 + 43) % 980 + 22) * sc;
    const r = (i % 5 === 0 ? 4.2 : 2.3) * sc;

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

    prctx.fillStyle = '#383838'; // shiny gold via ring
    prctx.beginPath();
    prctx.arc(vx, vy, r, 0, Math.PI * 2);
    prctx.fill();

    pactx.fillStyle = '#888888';
    pactx.beginPath();
    pactx.arc(vx, vy, r * 0.55, 0, Math.PI * 2);
    pactx.fill();
  }

  // Crisp White Technical Silkscreen Designators, Mounting Rings & Component Outlines
  pctx.strokeStyle = 'rgba(226, 236, 247, 0.34)';
  pctx.lineWidth = 2 * sc;
  pctx.strokeRect(22 * sc, 22 * sc, 980 * sc, 980 * sc);
  pctx.strokeRect(56 * sc, 56 * sc, 390 * sc, 280 * sc);
  pctx.strokeRect(480 * sc, 66 * sc, 460 * sc, 270 * sc);
  pctx.strokeRect(66 * sc, 540 * sc, 860 * sc, 160 * sc);

  // Corner brass/tin ground mounting rings
  for (const mx of [48, 512, 976]) {
    for (const my of [48, 512, 976]) {
      pctx.strokeStyle = '#d4af37';
      pctx.lineWidth = 5 * sc;
      pctx.beginPath();
      pctx.arc(mx * sc, my * sc, 14 * sc, 0, Math.PI * 2);
      pctx.stroke();
      pactx.fillStyle = '#606060';
      pactx.beginPath();
      pactx.arc(mx * sc, my * sc, 9 * sc, 0, Math.PI * 2);
      pactx.fill();
    }
  }

  pctx.fillStyle = 'rgba(226, 236, 247, 0.58)';
  pctx.font = `bold ${Math.round(18 * sc)}px monospace`;
  const labels: Array<[string, number, number]> = [
    ['HL3D-Z790-PRO REV 2.4', 70, 92],
    ['DDR5_A1  DDR5_A2  DDR5_B1  DDR5_B2', 500, 98],
    ['PCIEX16_G5  [STEEL ARMOR]', 84, 572],
    ['M2_1 CPU_PCIE4X4', 84, 492],
    ['VRM_16+2_PHASE_90A', 76, 318],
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

  const pcbNormal = createNormalMapFromHeightCanvas(pcbHeightCanvas, 1.8, aniso);

  const pcbRoughness = new THREE.CanvasTexture(pcbRoughCanvas);
  pcbRoughness.wrapS = pcbRoughness.wrapT = THREE.RepeatWrapping;
  pcbRoughness.anisotropy = aniso;

  const pcbAo = new THREE.CanvasTexture(pcbAoCanvas);
  pcbAo.wrapS = pcbAo.wrapT = THREE.RepeatWrapping;
  pcbAo.anisotropy = aniso;

  // -------------------------------------------------------------------------
  // 2. BRUSHED ANODIZED ALUMINUM / STAINLESS STEEL (Normal + Roughness)
  // -------------------------------------------------------------------------
  const brushedHeight = document.createElement('canvas');
  brushedHeight.width = metalSize;
  brushedHeight.height = metalSize;
  const bhctx = brushedHeight.getContext('2d')!;
  const brushedRough = document.createElement('canvas');
  brushedRough.width = metalSize;
  brushedRough.height = metalSize;
  const brctx = brushedRough.getContext('2d')!;

  for (let y = 0; y < metalSize; y++) {
    const streak = Math.sin(y * 1.37) * 14 + ((y * 53) % 26) - 13;
    const hVal = Math.max(0, Math.min(255, Math.round(128 + streak)));
    const rVal = Math.max(40, Math.min(140, Math.round(74 + streak * 0.85)));
    bhctx.fillStyle = `rgb(${hVal},${hVal},${hVal})`;
    bhctx.fillRect(0, y, metalSize, 1);
    brctx.fillStyle = `rgb(${rVal},${rVal},${rVal})`;
    brctx.fillRect(0, y, metalSize, 1);
  }
  const brushedMetalNormal = createNormalMapFromHeightCanvas(brushedHeight, 0.9, aniso, [2, 2]);
  const brushedMetalRoughness = new THREE.CanvasTexture(brushedRough);
  brushedMetalRoughness.wrapS = brushedMetalRoughness.wrapT = THREE.RepeatWrapping;
  brushedMetalRoughness.repeat.set(2, 2);
  brushedMetalRoughness.anisotropy = aniso;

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

  let seed = 1337;
  const rand = () => {
    seed = (seed * 16807) % 2147483647;
    return (seed - 1) / 2147483646;
  };
  for (let i = 0; i < powderSize * powderSize; i++) {
    const n = rand();
    const hv = Math.round(108 + n * 40);
    const rv = Math.round(125 + n * 35); // satin-matte powder coat ~0.55
    const idx = i * 4;
    powImg.data[idx] = powImg.data[idx + 1] = powImg.data[idx + 2] = hv;
    powImg.data[idx + 3] = 255;
    powRImg.data[idx] = powRImg.data[idx + 1] = powRImg.data[idx + 2] = rv;
    powRImg.data[idx + 3] = 255;
  }
  powHctx.putImageData(powImg, 0, 0);
  powRctx.putImageData(powRImg, 0, 0);

  const powderCoatNormal = createNormalMapFromHeightCanvas(powderH, 0.55, aniso, [6, 6]);
  const powderCoatRoughness = new THREE.CanvasTexture(powderR);
  powderCoatRoughness.wrapS = powderCoatRoughness.wrapT = THREE.RepeatWrapping;
  powderCoatRoughness.repeat.set(6, 6);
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

  vctx.fillStyle = '#252c36';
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
      const rad = 5.4;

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
      vactx.fillStyle = '#262626';
      drawHex(vactx, rad + 0.8);
    }
  }

  const meshVentColor = new THREE.CanvasTexture(ventC);
  meshVentColor.colorSpace = THREE.SRGBColorSpace;
  meshVentColor.wrapS = meshVentColor.wrapT = THREE.RepeatWrapping;
  meshVentColor.repeat.set(3, 5);
  meshVentColor.anisotropy = aniso;

  const meshVentNormal = createNormalMapFromHeightCanvas(ventH, 2.2, aniso, [3, 5]);
  const meshVentAo = new THREE.CanvasTexture(ventAo);
  meshVentAo.wrapS = meshVentAo.wrapT = THREE.RepeatWrapping;
  meshVentAo.repeat.set(3, 5);
  meshVentAo.anisotropy = aniso;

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
    gfCtx.fillStyle = '#dfb141';
    gfCtx.fillRect(x, 12, 5, 108);
    gfhCtx.fillStyle = '#e8e8e8';
    gfhCtx.fillRect(x, 12, 5, 108);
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

      // Subtle backlit halo under key perimeter
      kctx.strokeStyle = 'rgba(186, 230, 253, 0.24)';
      kctx.lineWidth = 2;
      kctx.strokeRect(curX + 4, cy - rowH * 0.39, kw - 8, rowH * 0.78);

      // Crisp keycap legend
      if (label) {
        kctx.fillStyle = 'rgba(241, 245, 249, 0.92)';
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
  // 7. TECHNICAL PRODUCT DECAL LABELS (NVMe SSD, PSU 850W, Battery, GPU Backplate)
  // -------------------------------------------------------------------------
  // 7a. NVMe M.2 2280 Copper-Graphene Label
  const nvmeC = document.createElement('canvas');
  nvmeC.width = 512;
  nvmeC.height = 160;
  const nctx = nvmeC.getContext('2d')!;
  nctx.fillStyle = '#14181f';
  nctx.fillRect(0, 0, 512, 160);
  nctx.fillStyle = '#d97706';
  nctx.fillRect(0, 0, 14, 160);
  nctx.fillStyle = '#f8fafc';
  nctx.font = 'bold 28px monospace';
  nctx.fillText('HL-990 PRO NVMe M.2', 32, 52);
  nctx.fillStyle = '#38bdf8';
  nctx.font = 'bold 20px monospace';
  nctx.fillText('PCIe 4.0 x4   2TB   7450 MB/s', 32, 92);
  nctx.fillStyle = '#94a3b8';
  nctx.font = '14px monospace';
  nctx.fillText('MODEL: MZ-V9P2T0  |  3.3V 2.9A  |  GRAPHENE SPREADER', 32, 132);
  const nvmeLabelMap = new THREE.CanvasTexture(nvmeC);
  nvmeLabelMap.colorSpace = THREE.SRGBColorSpace;
  nvmeLabelMap.anisotropy = aniso;

  // 7b. PSU 850W 80+ GOLD ATX 3.1 Label
  const psuC = document.createElement('canvas');
  psuC.width = 512;
  psuC.height = 256;
  const uctx = psuC.getContext('2d')!;
  uctx.fillStyle = '#171c24';
  uctx.fillRect(0, 0, 512, 256);
  uctx.strokeStyle = '#334155';
  uctx.lineWidth = 4;
  uctx.strokeRect(10, 10, 492, 236);
  // Gold badge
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
  uctx.fillStyle = '#64748b';
  uctx.font = '15px monospace';
  uctx.fillText('+3.3V 20A  |  +5V 20A  |  +12V 70.8A (850W MAX)', 28, 185);
  uctx.fillText('ACTIVE PFC  |  ZERO RPM THERMAL FAN MODE', 28, 218);
  const psuLabelMap = new THREE.CanvasTexture(psuC);
  psuLabelMap.colorSpace = THREE.SRGBColorSpace;
  psuLabelMap.anisotropy = aniso;

  // 7c. Laptop Li-Po Battery Technical Spec Label
  const batC = document.createElement('canvas');
  batC.width = 512;
  batC.height = 192;
  const btctx = batC.getContext('2d')!;
  btctx.fillStyle = '#161b22';
  btctx.fillRect(0, 0, 512, 192);
  btctx.strokeStyle = '#334155';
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

  // 7d. Brushed Aluminum GPU Backplate with Flow-Through Vent Graphics
  const gpuC = document.createElement('canvas');
  gpuC.width = 512;
  gpuC.height = 256;
  const gctx = gpuC.getContext('2d')!;
  gctx.fillStyle = '#202731';
  gctx.fillRect(0, 0, 512, 256);
  // Subtle diagonal technical stripes
  gctx.strokeStyle = 'rgba(148, 163, 184, 0.16)';
  gctx.lineWidth = 4;
  for (let i = -120; i < 640; i += 28) {
    gctx.beginPath();
    gctx.moveTo(i, 0);
    gctx.lineTo(i + 90, 256);
    gctx.stroke();
  }
  // Flow-through vent visual cutout frame on right third
  gctx.fillStyle = '#0d1117';
  gctx.fillRect(340, 38, 144, 180);
  gctx.strokeStyle = '#64748b';
  gctx.lineWidth = 3;
  gctx.strokeRect(340, 38, 144, 180);
  for (let y = 50; y < 210; y += 14) {
    gctx.fillStyle = '#334155';
    gctx.fillRect(348, y, 128, 4);
  }
  gctx.fillStyle = '#e2e8f0';
  gctx.font = 'bold 28px monospace';
  gctx.fillText('PRO RTX SERIES', 34, 86);
  gctx.fillStyle = '#38bdf8';
  gctx.font = 'bold 16px monospace';
  gctx.fillText('GDDR6X  •  PCIe 4.0 x16  •  12V-2x6', 34, 124);
  gctx.fillStyle = '#94a3b8';
  gctx.font = '13px monospace';
  gctx.fillText('FLOW-THROUGH VAPOR THERMAL BACKPLATE', 34, 214);
  const gpuBackplateMap = new THREE.CanvasTexture(gpuC);
  gpuBackplateMap.colorSpace = THREE.SRGBColorSpace;
  gpuBackplateMap.anisotropy = aniso;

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

  // Header bar
  dctx.fillStyle = '#111d30';
  dctx.fillRect(0, 0, 1024, 72);
  dctx.fillStyle = '#38bdf8';
  dctx.fillRect(0, 70, 1024, 3);
  dctx.font = 'bold 28px monospace';
  dctx.fillText('HARDWARELAB UEFI BIOS / HARDWARE DIAGNOSTICS v2.4', 32, 46);

  // Two-column diagnostic telemetry cards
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

  // Footer status bar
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

  return {
    pcbColor,
    pcbNormal,
    pcbRoughness,
    pcbAo,
    brushedMetalNormal,
    brushedMetalRoughness,
    powderCoatNormal,
    powderCoatRoughness,
    meshVentColor,
    meshVentNormal,
    meshVentAo,
    goldFingersColor,
    goldFingersNormal,
    keyboardLegendMap,
    nvmeLabelMap,
    psuLabelMap,
    batteryLabelMap,
    gpuBackplateMap,
    contactShadow,
    displayScreen,
    dispose: () => {
      pcbColor.dispose();
      pcbNormal.dispose();
      pcbRoughness.dispose();
      pcbAo.dispose();
      brushedMetalNormal.dispose();
      brushedMetalRoughness.dispose();
      powderCoatNormal.dispose();
      powderCoatRoughness.dispose();
      meshVentColor.dispose();
      meshVentNormal.dispose();
      meshVentAo.dispose();
      goldFingersColor.dispose();
      goldFingersNormal.dispose();
      keyboardLegendMap.dispose();
      nvmeLabelMap.dispose();
      psuLabelMap.dispose();
      batteryLabelMap.dispose();
      gpuBackplateMap.dispose();
      contactShadow.dispose();
      displayScreen.dispose();
    },
  };
}
