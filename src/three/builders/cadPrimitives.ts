import * as THREE from 'three';

/**
 * CAD-style beveled & sculpted geometry primitives (Node + Browser compatible).
 * Eliminates raw sharp-edged BoxGeometry / CylinderGeometry toy silhouettes.
 */

export function createRoundedRectShape(width: number, height: number, radius: number): THREE.Shape {
  const s = new THREE.Shape();
  const hw = width / 2;
  const hh = height / 2;
  const r = Math.min(radius, hw * 0.9, hh * 0.9);

  s.moveTo(-hw + r, -hh);
  s.lineTo(hw - r, -hh);
  s.quadraticCurveTo(hw, -hh, hw, -hh + r);
  s.lineTo(hw, hh - r);
  s.quadraticCurveTo(hw, hh, hw - r, hh);
  s.lineTo(-hw + r, hh);
  s.quadraticCurveTo(-hw, hh, -hw, hh - r);
  s.lineTo(-hw, -hh + r);
  s.quadraticCurveTo(-hw, -hh, -hw + r, -hh);
  return s;
}

/**
 * Chamfered / rounded box centered at origin with smooth beveled edges
 * so studio rim lights catch realistic specular highlights along edges.
 */
export function createBeveledBoxGeometry(
  width: number,
  height: number,
  depth: number,
  cornerRadius = 0.025,
  bevelSize = 0.008,
  bevelSegments = 2
): THREE.BufferGeometry {
  const safeBevel = Math.min(bevelSize, width * 0.12, height * 0.12, depth * 0.25);
  const coreW = Math.max(0.004, width - safeBevel * 2);
  const coreH = Math.max(0.004, height - safeBevel * 2);
  const coreD = Math.max(0.002, depth - safeBevel * 2);
  const r = Math.min(cornerRadius, coreW * 0.45, coreH * 0.45);

  const shape = createRoundedRectShape(coreW, coreH, r);
  const geo = new THREE.ExtrudeGeometry(shape, {
    depth: coreD,
    bevelEnabled: safeBevel > 0.0005,
    bevelThickness: safeBevel,
    bevelSize: safeBevel,
    bevelSegments,
    curveSegments: 6,
  });
  geo.center();
  normalizeBoxLikeUVs(geo);
  geo.computeVertexNormals();
  return geo;
}

/**
 * Hollow extruded rounded rectangular frame (for fan housings, case bezels,
 * laptop CNC perimeter lips, glass panel borders, PSU cutout frames).
 */
export function createHollowFrameGeometry(
  outerW: number,
  outerH: number,
  innerW: number,
  innerH: number,
  depth: number,
  outerR = 0.04,
  innerR = 0.02,
  bevelSize = 0.006
): THREE.BufferGeometry {
  const safeBevel = Math.min(bevelSize, depth * 0.22, (outerW - innerW) * 0.15, (outerH - innerH) * 0.15);
  const shape = createRoundedRectShape(outerW - safeBevel * 2, outerH - safeBevel * 2, outerR);

  const hole = new THREE.Path();
  const hw = innerW / 2;
  const hh = innerH / 2;
  const r = Math.min(innerR, hw * 0.9, hh * 0.9);
  hole.moveTo(-hw + r, -hh);
  hole.lineTo(hw - r, -hh);
  hole.quadraticCurveTo(hw, -hh, hw, -hh + r);
  hole.lineTo(hw, hh - r);
  hole.quadraticCurveTo(hw, hh, hw - r, hh);
  hole.lineTo(-hw + r, hh);
  hole.quadraticCurveTo(-hw, hh, -hw, hh - r);
  hole.lineTo(-hw, -hh + r);
  hole.quadraticCurveTo(-hw, -hh, -hw + r, -hh);
  shape.holes.push(hole);

  const geo = new THREE.ExtrudeGeometry(shape, {
    depth: Math.max(0.004, depth - safeBevel * 2),
    bevelEnabled: safeBevel > 0.0005,
    bevelThickness: safeBevel,
    bevelSize: safeBevel,
    bevelSegments: 2,
    curveSegments: 8,
  });
  geo.center();
  normalizeBoxLikeUVs(geo);
  geo.computeVertexNormals();
  return geo;
}

/**
 * Square outer frame with a true circular inner shroud bore (authentic 120mm PWM fan frame).
 */
export function createCircularShroudFrameGeometry(
  size: number,
  boreRadius: number,
  depth: number,
  cornerRadius = 0.06
): THREE.BufferGeometry {
  const shape = createRoundedRectShape(size, size, cornerRadius);
  const hole = new THREE.Path();
  hole.absarc(0, 0, Math.min(boreRadius, size * 0.46), 0, Math.PI * 2, true);
  shape.holes.push(hole);

  const geo = new THREE.ExtrudeGeometry(shape, {
    depth: Math.max(0.01, depth - 0.012),
    bevelEnabled: true,
    bevelThickness: 0.006,
    bevelSize: 0.006,
    bevelSegments: 2,
    curveSegments: 20,
  });
  geo.center();
  normalizeBoxLikeUVs(geo);
  geo.computeVertexNormals();
  return geo;
}

/**
 * CNC-milled extruded multi-fin aluminum heatsink block (deep cooling channels on top,
 * solid thermal base below — replaces plain smooth brick VRM & chipset heatsinks).
 */
export function createExtrudedFinHeatsinkGeometry(
  width: number,
  height: number,
  depth: number,
  finCount: number,
  baseRatio = 0.36
): THREE.BufferGeometry {
  const hw = width / 2;
  const hh = height / 2;
  const baseTop = -hh + height * baseRatio;
  const slotPitch = width / finCount;
  const finW = slotPitch * 0.48;
  const gapW = slotPitch - finW;

  const s = new THREE.Shape();
  s.moveTo(-hw, -hh);
  s.lineTo(hw, -hh);
  s.lineTo(hw, hh);

  for (let i = finCount - 1; i >= 0; i--) {
    const finRight = -hw + (i + 1) * slotPitch - gapW * 0.25;
    const finLeft = finRight - finW;
    if (i < finCount - 1) {
      s.lineTo(finRight, baseTop);
      s.lineTo(finRight, hh);
    }
    s.lineTo(Math.max(-hw, finLeft), hh);
    if (i > 0) {
      s.lineTo(Math.max(-hw, finLeft), baseTop);
    }
  }
  s.lineTo(-hw, -hh);

  const bevel = Math.min(0.004, finW * 0.25);
  const geo = new THREE.ExtrudeGeometry(s, {
    depth: Math.max(0.01, depth - bevel * 2),
    bevelEnabled: bevel > 0.0005,
    bevelThickness: bevel,
    bevelSize: bevel,
    bevelSegments: 1,
  });
  geo.center();
  normalizeBoxLikeUVs(geo);
  geo.computeVertexNormals();
  return geo;
}

/**
 * Curved, swept airfoil axial fan blade extruded smoothly.
 */
export function createSweptFanBladeGeometry(bladeLength: number, bladeWidth: number): THREE.BufferGeometry {
  const shape = new THREE.Shape();
  shape.moveTo(0, -bladeWidth * 0.28);
  shape.quadraticCurveTo(bladeLength * 0.48, -bladeWidth * 0.52, bladeLength, -bladeWidth * 0.14);
  shape.quadraticCurveTo(bladeLength * 1.04, bladeWidth * 0.16, bladeLength * 0.92, bladeWidth * 0.42);
  shape.quadraticCurveTo(bladeLength * 0.45, bladeWidth * 0.44, 0, bladeWidth * 0.24);
  shape.closePath();

  const geo = new THREE.ExtrudeGeometry(shape, {
    depth: 0.007,
    bevelEnabled: true,
    bevelThickness: 0.002,
    bevelSize: 0.002,
    bevelSegments: 1,
    curveSegments: 8,
  });
  geo.translate(0, 0, -0.0035);
  geo.computeVertexNormals();
  return geo;
}

/**
 * Complete sculpted axial fan rotor (hub + metallic spindle cap + swept blades).
 */
export function buildAxialFanRotor(
  radius: number,
  depth: number,
  bladeCount: number,
  bladeMat: THREE.Material,
  hubMat: THREE.Material,
  capMat: THREE.Material
): THREE.Group {
  const rotor = new THREE.Group();
  rotor.userData.isFanRotor = true;

  const hubR = radius * 0.34;
  const hub = new THREE.Mesh(
    new THREE.CylinderGeometry(hubR, hubR * 1.04, depth * 0.72, 24),
    hubMat
  );
  hub.rotation.x = Math.PI / 2;
  rotor.add(hub);

  const cap = new THREE.Mesh(
    new THREE.CylinderGeometry(hubR * 0.68, hubR * 0.68, depth * 0.78, 22),
    capMat
  );
  cap.rotation.x = Math.PI / 2;
  rotor.add(cap);

  const bladeLen = radius - hubR * 0.85;
  const bladeW = (radius * 2 * Math.PI * 0.42) / bladeCount;
  const bladeGeo = createSweptFanBladeGeometry(bladeLen, bladeW);

  for (let i = 0; i < bladeCount; i++) {
    const angle = (i / bladeCount) * Math.PI * 2;
    const pivot = new THREE.Group();
    pivot.rotation.z = angle;

    const blade = new THREE.Mesh(bladeGeo, bladeMat);
    blade.position.set(hubR * 0.78, 0, 0);
    blade.rotation.x = 0.56;
    blade.rotation.y = -0.14;
    pivot.add(blade);
    rotor.add(pivot);
  }

  return rotor;
}

/**
 * Authentic open-aperture radial centrifugal laptop blower fan!
 * Uses a hollow circular scroll volute housing so all 28 curved impeller blades
 * are crisply visible from below during laptop teardown inspection.
 */
export function buildOpenCentrifugalBlower(
  outerRadius: number,
  height: number,
  bladeCount: number,
  shellMat: THREE.Material,
  bladeMat: THREE.Material,
  hubMat: THREE.Material,
  capMat: THREE.Material
): THREE.Group {
  const blower = new THREE.Group();

  // Outer hollow circular volute shroud (open circular intake bore!)
  const boreR = outerRadius * 0.76;
  const outerShape = new THREE.Shape();
  outerShape.absarc(0, 0, outerRadius, 0, Math.PI * 2, false);
  const boreHole = new THREE.Path();
  boreHole.absarc(0, 0, boreR, 0, Math.PI * 2, true);
  outerShape.holes.push(boreHole);

  const shroudGeo = new THREE.ExtrudeGeometry(outerShape, {
    depth: Math.max(0.015, height - 0.008),
    bevelEnabled: true,
    bevelThickness: 0.004,
    bevelSize: 0.004,
    bevelSegments: 1,
    curveSegments: 24,
  });
  shroudGeo.center();
  shroudGeo.rotateX(Math.PI / 2);
  normalizeBoxLikeUVs(shroudGeo);
  shroudGeo.computeVertexNormals();
  const shroudMesh = new THREE.Mesh(shroudGeo, shellMat);
  shroudMesh.castShadow = true;
  shroudMesh.receiveShadow = true;
  blower.add(shroudMesh);

  // Tangential exhaust duct chute projecting toward rear copper fin stack (-Z)
  const chute = new THREE.Mesh(
    createBeveledBoxGeometry(outerRadius * 1.48, height * 0.94, outerRadius * 0.65, 0.02, 0.004, 1),
    shellMat
  );
  chute.position.set(0, 0, -outerRadius * 0.66);
  blower.add(chute);

  // Dark inner backing floor disk (leaves +Y open so impeller blades read clearly when flipped!)
  const backDisk = new THREE.Mesh(
    new THREE.CylinderGeometry(outerRadius * 0.92, outerRadius * 0.92, 0.012, 24),
    hubMat
  );
  backDisk.position.set(0, -height * 0.44, 0);
  blower.add(backDisk);

  // 3 Stamped metal screw mounting ears around perimeter
  const earGeo = new THREE.CylinderGeometry(0.042, 0.042, 0.016, 12);
  for (const ang of [0.45, 2.65, 4.71]) {
    const ear = new THREE.Mesh(earGeo, capMat);
    ear.position.set(Math.cos(ang) * (outerRadius + 0.03), -height * 0.35, Math.sin(ang) * (outerRadius + 0.03));
    blower.add(ear);
  }

  // Central brushless motor hub + metallic bearing cap
  const hubR = outerRadius * 0.34;
  const motorHub = new THREE.Mesh(new THREE.CylinderGeometry(hubR, hubR * 1.04, height * 0.68, 20), hubMat);
  motorHub.position.y = 0.004;
  blower.add(motorHub);
  const motorCap = new THREE.Mesh(new THREE.CylinderGeometry(hubR * 0.56, hubR * 0.56, height * 0.72, 16), capMat);
  motorCap.position.y = 0.005;
  blower.add(motorCap);

  // 28 Curved high-density squirrel-cage centrifugal impeller blades (InstancedMesh -> baked cleanly)
  const bladeLen = boreR - hubR * 0.85;
  const bladeGeo = new THREE.BoxGeometry(bladeLen, height * 0.66, 0.012);
  const bladesInst = new THREE.InstancedMesh(bladeGeo, bladeMat, bladeCount);
  const dummy = new THREE.Object3D();
  for (let i = 0; i < bladeCount; i++) {
    const a = (i / bladeCount) * Math.PI * 2;
    const midR = hubR * 0.92 + bladeLen * 0.48;
    dummy.position.set(Math.cos(a) * midR, 0.004, Math.sin(a) * midR);
    dummy.rotation.set(0, -a + 0.38, 0);
    dummy.updateMatrix();
    bladesInst.setMatrixAt(i, dummy.matrix);
  }
  bladesInst.instanceMatrix.needsUpdate = true;
  bladesInst.computeBoundingSphere();
  blower.add(bladesInst);

  return blower;
}

/**
 * Stamped concentric wire fan guard grille (for ATX PSU 135mm intake fan).
 */
export function buildWireFanGrille(
  maxRadius: number,
  ringCount: number,
  wireRadius: number,
  mat: THREE.Material
): THREE.Group {
  const grp = new THREE.Group();
  for (let i = 1; i <= ringCount; i++) {
    const r = (maxRadius / ringCount) * i;
    const ring = new THREE.Mesh(new THREE.TorusGeometry(r, wireRadius, 8, 28), mat);
    ring.rotation.x = Math.PI / 2;
    grp.add(ring);
  }
  for (let i = 0; i < 4; i++) {
    const strut = new THREE.Mesh(new THREE.CylinderGeometry(wireRadius * 1.05, wireRadius * 1.05, maxRadius * 2.15, 8), mat);
    strut.rotation.z = Math.PI / 2;
    strut.rotation.y = (i * Math.PI) / 4;
    strut.position.y = -wireRadius * 0.5;
    grp.add(strut);
  }
  return grp;
}

/**
 * Realistic flattened sintered copper laptop heatpipe following a smooth 3D curve.
 */
export function createFlattenedHeatpipeGeometry(
  points: THREE.Vector3[],
  width: number,
  thickness: number,
  tubularSegments = 28
): THREE.BufferGeometry {
  const curve = new THREE.CatmullRomCurve3(points);
  const radialSegments = 10;
  const frames = curve.computeFrenetFrames(tubularSegments, false);
  const positions: number[] = [];
  const uvs: number[] = [];
  const indices: number[] = [];

  const rx = width / 2;
  const ry = thickness / 2;
  const p = new THREE.Vector3();
  const v = new THREE.Vector3();

  for (let i = 0; i <= tubularSegments; i++) {
    const u = i / tubularSegments;
    curve.getPointAt(u, p);
    const N = frames.normals[i];
    const B = frames.binormals[i];
    const up = new THREE.Vector3(0, 1, 0);
    const T = frames.tangents[i];
    const side = new THREE.Vector3().crossVectors(T, up);
    const useWorldUp = side.lengthSq() > 0.02;
    const axisX = useWorldUp ? side.normalize() : N;
    const axisY = useWorldUp ? new THREE.Vector3().crossVectors(axisX, T).normalize() : B;

    for (let j = 0; j <= radialSegments; j++) {
      const theta = (j / radialSegments) * Math.PI * 2;
      const cos = Math.cos(theta);
      const sin = Math.sin(theta);
      const sx = Math.sign(cos) * Math.pow(Math.abs(cos), 0.75) * rx;
      const sy = Math.sign(sin) * Math.pow(Math.abs(sin), 0.75) * ry;
      v.copy(p).addScaledVector(axisX, sx).addScaledVector(axisY, sy);
      positions.push(v.x, v.y, v.z);
      uvs.push(u * 4, j / radialSegments);
    }
  }

  const ringStride = radialSegments + 1;
  for (let i = 0; i < tubularSegments; i++) {
    for (let j = 0; j < radialSegments; j++) {
      const a = i * ringStride + j;
      const b = (i + 1) * ringStride + j;
      const c = (i + 1) * ringStride + (j + 1);
      const d = i * ringStride + (j + 1);
      indices.push(a, b, d, b, c, d);
    }
  }

  const geo = new THREE.BufferGeometry();
  geo.setAttribute('position', new THREE.Float32BufferAttribute(positions, 3));
  geo.setAttribute('uv', new THREE.Float32BufferAttribute(uvs, 2));
  geo.setIndex(indices);
  geo.computeVertexNormals();
  return geo;
}

/**
 * Multi-strand combed braided power cable group (replaces thick cartoonish single hose).
 */
export function buildBraidedCableBundle(
  points: THREE.Vector3[],
  strandCount: number,
  strandRadius: number,
  spreadAxis: 'x' | 'z',
  mat: THREE.Material,
  combMat?: THREE.Material
): THREE.Group {
  const grp = new THREE.Group();
  const spacing = strandRadius * 2.15;
  const startOffset = -((strandCount - 1) * spacing) / 2;

  for (let i = 0; i < strandCount; i++) {
    const off = startOffset + i * spacing;
    const shifted = points.map((pt) =>
      new THREE.Vector3(
        pt.x + (spreadAxis === 'x' ? off : 0),
        pt.y,
        pt.z + (spreadAxis === 'z' ? off : 0)
      )
    );
    const curve = new THREE.CatmullRomCurve3(shifted);
    const tube = new THREE.Mesh(
      new THREE.TubeGeometry(curve, 22, strandRadius, 7, false),
      mat
    );
    grp.add(tube);
  }

  if (combMat && strandCount >= 3) {
    const centerCurve = new THREE.CatmullRomCurve3(points);
    const combW = strandCount * spacing + strandRadius * 1.4;
    for (const t of [0.35, 0.68]) {
      const pos = centerCurve.getPointAt(t);
      const tan = centerCurve.getTangentAt(t);
      const combGeo = createBeveledBoxGeometry(
        spreadAxis === 'x' ? combW : strandRadius * 3.2,
        strandRadius * 3.1,
        spreadAxis === 'z' ? combW : strandRadius * 3.2,
        0.004,
        0.002,
        1
      );
      const comb = new THREE.Mesh(combGeo, combMat);
      comb.position.copy(pos);
      const q = new THREE.Quaternion().setFromUnitVectors(new THREE.Vector3(0, 1, 0), tan.normalize());
      comb.quaternion.copy(q);
      grp.add(comb);
    }
  }

  return grp;
}

/**
 * High-density parallel heatsink fin array using InstancedMesh (1 draw call).
 */
export function createFinArrayInstanced(
  finCount: number,
  finW: number,
  finH: number,
  finD: number,
  axis: 'x' | 'y' | 'z',
  totalSpan: number,
  mat: THREE.Material
): THREE.InstancedMesh {
  const geo = new THREE.BoxGeometry(finW, finH, finD);
  const inst = new THREE.InstancedMesh(geo, mat, finCount);
  const dummy = new THREE.Object3D();
  const step = finCount > 1 ? totalSpan / (finCount - 1) : 0;
  const start = -totalSpan / 2;

  for (let i = 0; i < finCount; i++) {
    const pos = start + i * step;
    dummy.position.set(
      axis === 'x' ? pos : 0,
      axis === 'y' ? pos : 0,
      axis === 'z' ? pos : 0
    );
    dummy.updateMatrix();
    inst.setMatrixAt(i, dummy.matrix);
  }
  inst.instanceMatrix.needsUpdate = true;
  inst.computeBoundingSphere();
  inst.castShadow = true;
  inst.receiveShadow = true;
  return inst;
}

/**
 * Realistic 3D beveled ANSI laptop chiclet keyboard (78 individual keycaps in 1 InstancedMesh).
 */
export function createLaptopKeyboardInstanced(
  totalWidth: number,
  totalDepth: number,
  keyMat: THREE.Material
): THREE.InstancedMesh {
  const rows: number[][] = [
    [1, 0.95, 0.95, 0.95, 0.95, 0.95, 0.95, 0.95, 0.95, 0.95, 0.95, 0.95, 0.95, 1.3, 1.3],
    [1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 2],
    [1.5, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1.5],
    [1.8, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 2.2],
    [2.3, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 2.7],
    [1.2, 1.1, 1.1, 1.2, 5.4, 1.1, 1.1, 0.95, 0.95, 0.95],
  ];

  const totalKeys = rows.reduce((acc, r) => acc + r.length, 0);
  const keyGeo = createBeveledBoxGeometry(1, 0.014, 1, 0.08, 0.003, 1);

  const inst = new THREE.InstancedMesh(keyGeo, keyMat, totalKeys);
  const dummy = new THREE.Object3D();

  const rowWeights = [0.68, 1, 1, 1, 1, 1.05];
  const weightSum = rowWeights.reduce((a, b) => a + b, 0);
  const gapX = totalWidth * 0.008;
  const gapZ = totalDepth * 0.024;
  const usableDepth = totalDepth - gapZ * (rows.length + 1);

  let idx = 0;
  let curZ = -totalDepth / 2 + gapZ;

  for (let r = 0; r < rows.length; r++) {
    const rowH = (rowWeights[r] / weightSum) * usableDepth;
    const unitsSum = rows[r].reduce((a, b) => a + b, 0);
    const usableW = totalWidth - gapX * (rows[r].length + 1);
    let curX = -totalWidth / 2 + gapX;

    for (let c = 0; c < rows[r].length; c++) {
      const kw = (rows[r][c] / unitsSum) * usableW;
      dummy.position.set(curX + kw / 2, 0.007, curZ + rowH / 2);
      dummy.scale.set(kw, 1, rowH);
      dummy.updateMatrix();
      inst.setMatrixAt(idx++, dummy.matrix);
      curX += kw + gapX;
    }
    curZ += rowH + gapZ;
  }

  inst.instanceMatrix.needsUpdate = true;
  inst.computeBoundingSphere();
  inst.receiveShadow = true;
  return inst;
}

/**
 * Normalize UVs on ExtrudeGeometry to [0, 1] bounding-box space so PBR maps tile uniformly.
 */
export function normalizeBoxLikeUVs(geo: THREE.BufferGeometry) {
  geo.computeBoundingBox();
  const bb = geo.boundingBox;
  if (!bb) return;
  const pos = geo.attributes.position;
  const uv = geo.attributes.uv;
  if (!pos || !uv) return;
  const sx = Math.max(0.0001, bb.max.x - bb.min.x);
  const sy = Math.max(0.0001, bb.max.y - bb.min.y);
  const sz = Math.max(0.0001, bb.max.z - bb.min.z);
  const norm = geo.attributes.normal;

  for (let i = 0; i < pos.count; i++) {
    const x = (pos.getX(i) - bb.min.x) / sx;
    const y = (pos.getY(i) - bb.min.y) / sy;
    const z = (pos.getZ(i) - bb.min.z) / sz;
    if (norm) {
      const nx = Math.abs(norm.getX(i));
      const ny = Math.abs(norm.getY(i));
      const nz = Math.abs(norm.getZ(i));
      if (ny >= nx && ny >= nz) {
        uv.setXY(i, x, 1 - z);
      } else if (nx >= ny && nx >= nz) {
        uv.setXY(i, z, y);
      } else {
        uv.setXY(i, x, y);
      }
    } else {
      uv.setXY(i, x, y);
    }
  }
  uv.needsUpdate = true;
}
