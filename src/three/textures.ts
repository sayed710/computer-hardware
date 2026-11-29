import * as THREE from 'three';

export interface ProceduralTextures {
  pcbColor: THREE.CanvasTexture;
  pcbBump: THREE.CanvasTexture;
  brushedMetalBump: THREE.CanvasTexture;
  meshVentAlpha: THREE.CanvasTexture;
  contactShadow: THREE.CanvasTexture;
  displayScreen: THREE.CanvasTexture;
  dispose: () => void;
}

export function createProceduralTextures(maxAnisotropy: number): ProceduralTextures {
  const aniso = Math.min(maxAnisotropy || 1, 8);

  // 1. PCB Solder Mask + Copper Traces + Silkscreen Markings
  const pcbCanvas = document.createElement('canvas');
  pcbCanvas.width = 512;
  pcbCanvas.height = 512;
  const pctx = pcbCanvas.getContext('2d')!;
  pctx.fillStyle = '#141b24';
  pctx.fillRect(0, 0, 512, 512);

  // Subtle fiberglass weave grid
  pctx.strokeStyle = 'rgba(255,255,255,0.03)';
  pctx.lineWidth = 1;
  for (let i = 0; i < 512; i += 8) {
    pctx.beginPath();
    pctx.moveTo(i, 0);
    pctx.lineTo(i, 512);
    pctx.stroke();
    pctx.beginPath();
    pctx.moveTo(0, i);
    pctx.lineTo(512, i);
    pctx.stroke();
  }

  // Copper signal trace buses
  pctx.strokeStyle = '#25394d';
  pctx.lineWidth = 2;
  for (let i = 0; i < 36; i++) {
    const startX = (i * 19) % 512;
    const startY = ((i * 37) % 440) + 30;
    pctx.beginPath();
    pctx.moveTo(startX, startY);
    pctx.lineTo(startX + 45, startY);
    pctx.lineTo(startX + 75, startY + (i % 2 === 0 ? 30 : -30));
    pctx.lineTo(startX + 140, startY + (i % 2 === 0 ? 30 : -30));
    pctx.stroke();
  }

  // Gold vias / pads
  pctx.fillStyle = '#c9a653';
  for (let i = 0; i < 90; i++) {
    const vx = (i * 53 + 17) % 490 + 10;
    const vy = (i * 97 + 29) % 490 + 10;
    pctx.beginPath();
    pctx.arc(vx, vy, 2.2, 0, Math.PI * 2);
    pctx.fill();
  }

  // Silkscreen outlines
  pctx.strokeStyle = 'rgba(215, 226, 238, 0.22)';
  pctx.lineWidth = 1.5;
  pctx.strokeRect(18, 18, 476, 476);

  const pcbColor = new THREE.CanvasTexture(pcbCanvas);
  pcbColor.colorSpace = THREE.SRGBColorSpace;
  pcbColor.wrapS = pcbColor.wrapT = THREE.RepeatWrapping;
  pcbColor.anisotropy = aniso;

  // 2. PCB Bump Map (Linear space)
  const pcbBumpCanvas = document.createElement('canvas');
  pcbBumpCanvas.width = 256;
  pcbBumpCanvas.height = 256;
  const bctx = pcbBumpCanvas.getContext('2d')!;
  bctx.fillStyle = '#707070';
  bctx.fillRect(0, 0, 256, 256);
  bctx.strokeStyle = '#b8b8b8';
  bctx.lineWidth = 2;
  for (let i = 0; i < 256; i += 14) {
    bctx.beginPath();
    bctx.moveTo(0, i);
    bctx.lineTo(120, i);
    bctx.lineTo(140, i + 12);
    bctx.lineTo(256, i + 12);
    bctx.stroke();
  }
  const pcbBump = new THREE.CanvasTexture(pcbBumpCanvas);
  pcbBump.wrapS = pcbBump.wrapT = THREE.RepeatWrapping;
  pcbBump.anisotropy = aniso;

  // 3. Brushed Aluminum Bump Map
  const metalCanvas = document.createElement('canvas');
  metalCanvas.width = 256;
  metalCanvas.height = 256;
  const mctx = metalCanvas.getContext('2d')!;
  mctx.fillStyle = '#808080';
  mctx.fillRect(0, 0, 256, 256);
  for (let y = 0; y < 256; y++) {
    const shade = 112 + Math.floor(Math.sin(y * 1.7) * 14 + ((y * 37) % 24));
    mctx.fillStyle = `rgb(${shade},${shade},${shade})`;
    mctx.fillRect(0, y, 256, 1);
  }
  const brushedMetalBump = new THREE.CanvasTexture(metalCanvas);
  brushedMetalBump.wrapS = brushedMetalBump.wrapT = THREE.RepeatWrapping;
  brushedMetalBump.anisotropy = aniso;

  // 4. Mesh Vent Grille Pattern
  const ventCanvas = document.createElement('canvas');
  ventCanvas.width = 128;
  ventCanvas.height = 128;
  const vctx = ventCanvas.getContext('2d')!;
  vctx.fillStyle = '#1c222b';
  vctx.fillRect(0, 0, 128, 128);
  vctx.fillStyle = '#070a0e';
  for (let y = 6; y < 128; y += 12) {
    for (let x = 6; x < 128; x += 12) {
      vctx.beginPath();
      vctx.arc(x + ((y / 12) % 2 === 0 ? 0 : 6), y, 3.6, 0, Math.PI * 2);
      vctx.fill();
    }
  }
  const meshVentAlpha = new THREE.CanvasTexture(ventCanvas);
  meshVentAlpha.colorSpace = THREE.SRGBColorSpace;
  meshVentAlpha.wrapS = meshVentAlpha.wrapT = THREE.RepeatWrapping;
  meshVentAlpha.repeat.set(3, 6);
  meshVentAlpha.anisotropy = aniso;

  // 5. Soft Radial Contact Shadow Disc
  const shadowCanvas = document.createElement('canvas');
  shadowCanvas.width = 256;
  shadowCanvas.height = 256;
  const sctx = shadowCanvas.getContext('2d')!;
  const grad = sctx.createRadialGradient(128, 128, 18, 128, 128, 124);
  grad.addColorStop(0, 'rgba(0, 0, 0, 0.55)');
  grad.addColorStop(0.55, 'rgba(0, 0, 0, 0.22)');
  grad.addColorStop(1, 'rgba(0, 0, 0, 0)');
  sctx.fillStyle = grad;
  sctx.fillRect(0, 0, 256, 256);
  const contactShadow = new THREE.CanvasTexture(shadowCanvas);

  // 6. Laptop UEFI Diagnostic Screen Texture
  const screenCanvas = document.createElement('canvas');
  screenCanvas.width = 512;
  screenCanvas.height = 320;
  const dctx = screenCanvas.getContext('2d')!;
  dctx.fillStyle = '#0d1522';
  dctx.fillRect(0, 0, 512, 320);
  dctx.fillStyle = '#17253a';
  dctx.fillRect(0, 0, 512, 42);
  dctx.fillStyle = '#38bdf8';
  dctx.font = 'bold 16px monospace';
  dctx.fillText('HARDWARELAB UEFI DIAGNOSTICS', 20, 26);
  dctx.fillStyle = '#cbd5e1';
  dctx.font = '13px monospace';
  dctx.fillText('CPU: Multi-Core x86_64 Mobile Processor', 24, 78);
  dctx.fillText('MEM: Dual-Channel LPDDR5 / SO-DIMM OK', 24, 106);
  dctx.fillText('NVMe: PCIe 4.0 x4 SSD [SMART: HEALTHY]', 24, 134);
  dctx.fillText('BAT: Li-Po Pack [15.4V | 88% Charged]', 24, 162);
  dctx.fillText('THERMAL: Fan PWM Active | 42 C', 24, 190);
  dctx.strokeStyle = '#38bdf8';
  dctx.strokeRect(24, 218, 464, 74);
  dctx.fillStyle = '#38bdf8';
  dctx.fillRect(36, 246, 310, 14);
  dctx.fillStyle = '#94a3b8';
  dctx.fillText('POST VERIFICATION: PASS', 36, 278);

  const displayScreen = new THREE.CanvasTexture(screenCanvas);
  displayScreen.colorSpace = THREE.SRGBColorSpace;
  displayScreen.anisotropy = aniso;

  return {
    pcbColor,
    pcbBump,
    brushedMetalBump,
    meshVentAlpha,
    contactShadow,
    displayScreen,
    dispose: () => {
      pcbColor.dispose();
      pcbBump.dispose();
      brushedMetalBump.dispose();
      meshVentAlpha.dispose();
      contactShadow.dispose();
      displayScreen.dispose();
    },
  };
}
