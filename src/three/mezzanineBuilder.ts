import * as THREE from 'three';
import { ROOM_NAMING_THEMES } from '../data/floorPlanData';
import type { MezzanineAnchor, MezzanineConfig, NamingTheme } from '../types/simulator';
import type { MaterialLibrary } from './materials';
import type { ProceduralTextures } from './textures';
import { createSignMesh } from './textures';
import { createCabinet, createPlant, createWaterPurifier } from './furniture';

/**
 * Safely disposes all geometries and non-shared materials inside a dynamic group.
 */
export function clearGroupAndDispose(
  group: THREE.Group,
  sharedMaterials: Set<THREE.Material>
) {
  group.traverse((obj) => {
    if (obj instanceof THREE.Mesh || obj instanceof THREE.Line) {
      obj.geometry.dispose();
      const mat = obj.material;
      if (Array.isArray(mat)) {
        mat.forEach((m) => {
          if (!sharedMaterials.has(m)) m.dispose();
        });
      } else if (mat && !sharedMaterials.has(mat)) {
        mat.dispose();
      }
    }
  });
  while (group.children.length > 0) {
    group.remove(group.children[0]);
  }
}

/**
 * Exact 3D vector-aligned rectangular beam helper.
 */
function createBeamBetween(
  p1: THREE.Vector3,
  p2: THREE.Vector3,
  width: number,
  height: number,
  mat: THREE.Material
): THREE.Mesh {
  const dir = new THREE.Vector3().subVectors(p2, p1);
  const len = dir.length();
  const mesh = new THREE.Mesh(new THREE.BoxGeometry(width, height, len), mat);
  mesh.position.copy(p1).addScaledVector(dir, 0.5);
  mesh.lookAt(p2);
  mesh.castShadow = true;
  return mesh;
}

/**
 * Precision Industrial-Modern Wire Cable Railing Span between two vertical posts.
 */
function addWireCableSpan(
  parent: THREE.Group,
  x1: number,
  y1: number,
  z1: number,
  x2: number,
  y2: number,
  z2: number,
  railH: number,
  frameMat: THREE.Material,
  cableMat: THREE.Material,
  chromeMat: THREE.Material,
  includeTopGrabPipe = false
) {
  const pTop1 = new THREE.Vector3(x1, y1 + railH, z1);
  const pTop2 = new THREE.Vector3(x2, y2 + railH, z2);
  parent.add(createBeamBetween(pTop1, pTop2, 0.044, 0.042, frameMat));

  if (includeTopGrabPipe) {
    const g1 = new THREE.Vector3(x1, y1 + railH - 0.1, z1);
    const g2 = new THREE.Vector3(x2, y2 + railH - 0.1, z2);
    parent.add(createBeamBetween(g1, g2, 0.026, 0.026, chromeMat));
  }

  const spanDir = new THREE.Vector3(x2 - x1, y2 - y1, z2 - z1);
  const spanLen = spanDir.length();
  const unitDir = spanLen > 0.01 ? spanDir.clone().normalize() : new THREE.Vector3(0, 0, 1);

  for (let c = 1; c <= 5; c++) {
    const hOff = (railH * c) / 6;
    const c1 = new THREE.Vector3(x1, y1 + hOff, z1);
    const c2 = new THREE.Vector3(x2, y2 + hOff, z2);
    parent.add(createBeamBetween(c1, c2, 0.009, 0.009, cableMat));

    if (spanLen > 0.45) {
      const tStart = c1.clone().addScaledVector(unitDir, 0.06);
      const tStartEnd = c1.clone().addScaledVector(unitDir, 0.14);
      parent.add(createBeamBetween(tStart, tStartEnd, 0.019, 0.019, chromeMat));

      const tEnd = c2.clone().addScaledVector(unitDir, -0.06);
      const tEndStart = c2.clone().addScaledVector(unitDir, -0.14);
      parent.add(createBeamBetween(tEndStart, tEnd, 0.019, 0.019, chromeMat));
    }
  }
}

export interface CafeInteriorTheme {
  style: 'classic' | 'naver' | 'samsung' | 'boutique';
  counterHex: number;
  counterTopHex: number;
  timberHex: number;
  accentHex: number;
  frameHex: number;
  beanbagPalette: [number, number][];
}

const DEFAULT_CAFE_THEME: CafeInteriorTheme = {
  style: 'classic',
  counterHex: 0xb7885a,
  counterTopHex: 0xf8fafc,
  timberHex: 0xc99258,
  accentHex: 0xc5a880,
  frameHex: 0x1e242d,
  beanbagPalette: [
    [0x5f7d6e, 0xf3e8d2],
    [0xc8b69e, 0x475569],
    [0xb86b52, 0xf5efe6],
    [0x4b6584, 0xe8d5b7],
    [0xc49a45, 0x2c3e50],
    [0x6e6259, 0xede0cc],
  ],
};

/**
 * Designer Sculpted Togo/Yogibo Multi-Lobe Beanbag Sofa (고급 빈백 소파) for the 2F Creative Studio:
 * - Grounded curved lounger chassis with 3 tufted ribbed cushion bolsters
 * - Reclined enveloping backrest with side-hug bolster wings
 * - Contrasting plush lumbar throw pillow + folded knit blanket draped casually on one edge
 */
function createBeanbagSofa(
  x: number,
  y: number,
  z: number,
  rotY: number,
  bodyColorHex: number,
  pillowColorHex: number
): THREE.Group {
  const g = new THREE.Group();
  const bodyMat = new THREE.MeshStandardMaterial({
    color: bodyColorHex,
    roughness: 0.91,
    metalness: 0.02,
  });
  const seamMat = new THREE.MeshStandardMaterial({
    color: new THREE.Color(bodyColorHex).multiplyScalar(0.82),
    roughness: 0.94,
    metalness: 0.02,
  });
  const pillowMat = new THREE.MeshStandardMaterial({
    color: pillowColorHex,
    roughness: 0.87,
    metalness: 0.02,
  });

  // Grounded plush base foundation
  const base = new THREE.Mesh(new THREE.SphereGeometry(0.45, 20, 14), bodyMat);
  base.scale.set(1.12, 0.36, 1.32);
  base.position.set(0, 0.15, 0.08);
  base.castShadow = true;
  base.receiveShadow = true;
  g.add(base);

  // 3 Sculpted horizontal tufted ribbed seat rolls (Togo-inspired luxury quilting)
  [-0.08, 0.16, 0.39].forEach((rz, idx) => {
    const roll = new THREE.Mesh(
      new THREE.CylinderGeometry(0.115 - idx * 0.01, 0.115 - idx * 0.01, 0.84, 14),
      idx === 1 ? seamMat : bodyMat
    );
    roll.rotation.z = Math.PI / 2;
    roll.scale.set(1.0, 1.0, 0.72);
    roll.position.set(0, 0.24 - idx * 0.032, rz);
    roll.castShadow = true;
    g.add(roll);
  });

  // Sculpted reclined backrest core + ribbed vertical pleats
  const back = new THREE.Mesh(new THREE.SphereGeometry(0.38, 18, 12), bodyMat);
  back.scale.set(1.08, 1.18, 0.74);
  back.position.set(0, 0.45, -0.34);
  back.rotation.x = -0.34;
  back.castShadow = true;
  g.add(back);

  // Enveloping sculpted side bolster wings
  [-0.38, 0.38].forEach((wx) => {
    const wing = new THREE.Mesh(new THREE.SphereGeometry(0.24, 14, 10), seamMat);
    wing.scale.set(0.62, 0.92, 1.45);
    wing.position.set(wx, 0.29, -0.06);
    wing.rotation.z = wx < 0 ? 0.18 : -0.18;
    wing.castShadow = true;
    g.add(wing);
  });

  // Plush angled lumbar throw pillow
  const pillow = new THREE.Mesh(new THREE.BoxGeometry(0.38, 0.24, 0.11), pillowMat);
  pillow.position.set(0.04, 0.43, -0.13);
  pillow.rotation.set(-0.44, 0.16, 0.07);
  pillow.castShadow = true;
  g.add(pillow);

  // Casually draped folded knit blanket over left side wing
  const blanket = new THREE.Mesh(new THREE.BoxGeometry(0.18, 0.22, 0.34), pillowMat);
  blanket.position.set(-0.39, 0.31, 0.12);
  blanket.rotation.set(0.08, 0.08, 0.24);
  g.add(blanket);

  g.position.set(x, y, z);
  g.rotation.y = rotY;
  return g;
}

/**
 * Designer Café Bistro Table (Terrazzo/Oak Top + Metallic Rim + Bud Vase + Latte Cup)
 * & Scandinavian Curved Café Chairs with Upholstered Seats.
 */
function createCafeBistroSet(
  mats: MaterialLibrary,
  warmOakMat: THREE.Material,
  tableTopMat: THREE.Material,
  accentTrimMat: THREE.Material,
  chairSeatMat: THREE.Material,
  tx: number,
  tz: number,
  chairCount = 3
): THREE.Group {
  const g = new THREE.Group();
  g.position.set(tx, 0, tz);

  // Round café tabletop with beveled metallic edge rim & tulip pedestal
  const top = new THREE.Mesh(new THREE.CylinderGeometry(0.46, 0.46, 0.032, 24), tableTopMat);
  top.position.y = 0.722;
  top.castShadow = true;
  top.receiveShadow = true;
  g.add(top);

  const rim = new THREE.Mesh(new THREE.CylinderGeometry(0.47, 0.47, 0.015, 24), accentTrimMat);
  rim.position.y = 0.708;
  g.add(rim);

  const stem = new THREE.Mesh(new THREE.CylinderGeometry(0.034, 0.046, 0.69, 12), mats.moldingDark);
  stem.position.y = 0.35;
  g.add(stem);

  const base = new THREE.Mesh(new THREE.CylinderGeometry(0.24, 0.27, 0.024, 18), mats.moldingDark);
  base.position.y = 0.012;
  g.add(base);

  // Ceramic saucer + latte cup + tiny glass bud vase with green stem
  const saucer = new THREE.Mesh(new THREE.CylinderGeometry(0.062, 0.052, 0.008, 12), mats.whiteApp);
  saucer.position.set(0.16, 0.742, 0.09);
  g.add(saucer);
  const cup = new THREE.Mesh(new THREE.CylinderGeometry(0.038, 0.028, 0.072, 12), mats.whiteApp);
  cup.position.set(0.16, 0.78, 0.09);
  g.add(cup);

  const vase = new THREE.Mesh(new THREE.CylinderGeometry(0.024, 0.034, 0.11, 10), mats.glassClear);
  vase.position.set(-0.08, 0.793, -0.04);
  g.add(vase);
  const sprig = new THREE.Mesh(new THREE.DodecahedronGeometry(0.042, 0), mats.leafGreen);
  sprig.position.set(-0.08, 0.875, -0.04);
  g.add(sprig);

  for (let i = 0; i < chairCount; i++) {
    const ang = (Math.PI * 2 * i) / chairCount + 0.35;
    const cx = Math.cos(ang) * 0.69;
    const cz = Math.sin(ang) * 0.69;
    const cg = new THREE.Group();
    cg.position.set(cx, 0, cz);
    cg.rotation.y = -ang - Math.PI / 2;

    // Contoured circular upholstered seat cushion + wood under-frame
    const seatShell = new THREE.Mesh(new THREE.CylinderGeometry(0.22, 0.21, 0.024, 16), warmOakMat);
    seatShell.position.y = 0.43;
    cg.add(seatShell);

    const cushion = new THREE.Mesh(new THREE.CylinderGeometry(0.21, 0.21, 0.038, 16), chairSeatMat);
    cushion.position.y = 0.458;
    cushion.castShadow = true;
    cg.add(cushion);

    // Sculpted wrap-around curved timber backrest rail (Wishbone / Scandinavian café silhouette)
    const backArc = new THREE.Mesh(
      new THREE.CylinderGeometry(0.23, 0.23, 0.14, 16, 1, true, Math.PI * 0.62, Math.PI * 0.76),
      warmOakMat
    );
    backArc.material = (warmOakMat as THREE.MeshStandardMaterial).clone();
    (backArc.material as THREE.MeshStandardMaterial).side = THREE.DoubleSide;
    backArc.position.set(0, 0.7, 0.02);
    cg.add(backArc);

    const backBar = new THREE.Mesh(new THREE.BoxGeometry(0.43, 0.14, 0.034), warmOakMat);
    backBar.position.set(0, 0.7, -0.2);
    backBar.castShadow = true;
    cg.add(backBar);

    [-0.19, 0.19].forEach((lx) => {
      const arm = new THREE.Mesh(new THREE.BoxGeometry(0.038, 0.038, 0.36), warmOakMat);
      arm.position.set(lx, 0.64, -0.02);
      cg.add(arm);
      const legF = new THREE.Mesh(new THREE.CylinderGeometry(0.017, 0.013, 0.44, 8), warmOakMat);
      legF.position.set(lx, 0.22, 0.15);
      legF.rotation.x = 0.06;
      cg.add(legF);
      const legB = new THREE.Mesh(new THREE.CylinderGeometry(0.017, 0.013, 0.74, 8), warmOakMat);
      legB.position.set(lx, 0.37, -0.17);
      legB.rotation.x = -0.06;
      cg.add(legB);
    });

    g.add(cg);
  }

  return g;
}

/**
 * Builds BOTH 2F Mezzanines for Remodeling Plans 1..5:
 * 1) `cafeLoft` (+X, Z=9.0~cafeEndZ): 1F Specialty Barista Cafe & Pantry + 2F Creative Ideation Loft
 * 2) `cabinetArchive` (-X rear, Z=execStartZ~42.8): 1F + 2F High-Density Shared Cabinets ONLY
 */
export function buildCornerMezzanineStructures(
  mezGroup: THREE.Group,
  mezXrayGroup: THREE.Group,
  config: MezzanineConfig,
  anchors: MezzanineAnchor[],
  mats: MaterialLibrary,
  tex: ProceduralTextures,
  sharedMaterials: Set<THREE.Material>,
  namingTheme: NamingTheme = 'value',
  anisotropy = 4,
  cafeTheme: CafeInteriorTheme = DEFAULT_CAFE_THEME
) {
  clearGroupAndDispose(mezGroup, sharedMaterials);
  clearGroupAndDispose(mezXrayGroup, sharedMaterials);

  anchors.forEach((anchor) => {
    appendMezzanineStructure(
      mezGroup,
      mezXrayGroup,
      config,
      anchor,
      mats,
      tex,
      namingTheme,
      anisotropy,
      cafeTheme
    );
  });
}

function appendMezzanineStructure(
  mezGroup: THREE.Group,
  mezXrayGroup: THREE.Group,
  config: MezzanineConfig,
  anchor: MezzanineAnchor,
  mats: MaterialLibrary,
  tex: ProceduralTextures,
  namingTheme: NamingTheme,
  anisotropy: number,
  cafeTheme: CafeInteriorTheme
) {
  const h1 = config.h1;
  const slab = Math.max(0.15, config.slab);
  const deckY = h1 + slab;
  const h2 = Math.max(0.85, 4.0 - deckY - 0.06);

  const wX = Math.min(config.w, anchor.maxW);
  const lZ = Math.min(config.l, anchor.maxL);

  const xMin = anchor.xMin;
  const xMax = xMin + wX;
  const xMid = (xMin + xMax) / 2;
  const zMin = anchor.zStart;
  const zMax = zMin + lZ;
  const zMid = (zMin + zMax) / 2;

  const isCafeLoft = anchor.kind === 'cafeLoft';

  const oakDeckMat = new THREE.MeshStandardMaterial({
    map: tex.oakFloor,
    roughness: 0.48,
    metalness: 0.04,
  });
  const warmTimberRimMat = new THREE.MeshStandardMaterial({
    color: cafeTheme.timberHex,
    roughness: 0.44,
    metalness: 0.04,
  });
  const underLedMat = new THREE.MeshBasicMaterial({
    color: cafeTheme.style === 'samsung' ? 0xf1f5ff : 0xfff4d6,
  });
  const warmAccentLedMat = new THREE.MeshBasicMaterial({
    color: cafeTheme.style === 'samsung' ? 0xbae6fd : 0xfde68a,
  });
  const xrayMezMat = new THREE.MeshBasicMaterial({
    color: isCafeLoft ? 0xf472b6 : 0x10b981,
    wireframe: true,
  });

  // 1. Structural Matte-Black H-Beam Steel Columns with Bolted Anchor Base Plates
  const colPositions: [number, number][] = [
    [xMin + 0.14, zMin + 0.16],
    [xMin + 0.14, zMax - 0.16],
    [xMid, zMin + 0.16],
    [xMid, zMax - 0.16],
    [xMax - 0.14, zMin + 0.16],
    [xMax - 0.14, zMax - 0.16],
  ];

  colPositions.forEach(([cx, cz]) => {
    const col = new THREE.Mesh(new THREE.BoxGeometry(0.15, h1, 0.15), mats.moldingDark);
    col.position.set(cx, h1 / 2, cz);
    col.castShadow = true;
    mezGroup.add(col);

    const basePlate = new THREE.Mesh(new THREE.BoxGeometry(0.24, 0.026, 0.24), mats.moldingDark);
    basePlate.position.set(cx, 0.013, cz);
    mezGroup.add(basePlate);

    const xCol = new THREE.Mesh(new THREE.BoxGeometry(0.2, h1, 0.2), xrayMezMat);
    xCol.position.set(cx, h1 / 2, cz);
    mezXrayGroup.add(xCol);
  });

  // 2. Exposed Matte-Black Structural Steel Deck Slab + Warm Oak Edge Rim + Champagne Reveal
  const beamH = slab - 0.03;
  const sMesh = new THREE.Mesh(new THREE.BoxGeometry(wX, beamH, lZ), mats.moldingDark);
  sMesh.position.set(xMid, h1 + beamH / 2, zMid);
  sMesh.castShadow = true;
  sMesh.receiveShadow = true;
  mezGroup.add(sMesh);

  const timberRim = new THREE.Mesh(
    new THREE.BoxGeometry(wX + 0.03, 0.045, lZ + 0.03),
    warmTimberRimMat
  );
  timberRim.position.set(xMid, deckY - 0.01, zMid);
  timberRim.receiveShadow = true;
  mezGroup.add(timberRim);

  const deckBrassTrim = new THREE.Mesh(
    new THREE.BoxGeometry(wX + 0.015, 0.016, lZ + 0.015),
    mats.moldingChampagne
  );
  deckBrassTrim.position.set(xMid, h1 + 0.01, zMid);
  mezGroup.add(deckBrassTrim);

  const dTop = new THREE.Mesh(new THREE.BoxGeometry(wX - 0.08, 0.02, lZ - 0.08), oakDeckMat);
  dTop.position.set(xMid, deckY + 0.02, zMid);
  dTop.receiveShadow = true;
  mezGroup.add(dTop);

  // Recessed warm linear ceiling strips underneath 2F soffit
  [-1.15, 1.15].forEach((offsetX) => {
    const ledHousing = new THREE.Mesh(
      new THREE.BoxGeometry(0.1, 0.024, Math.max(1.8, lZ - 1.0)),
      mats.moldingDark
    );
    ledHousing.position.set(xMid + offsetX, h1 - 0.01, zMid);
    mezGroup.add(ledHousing);

    const ledStrip = new THREE.Mesh(
      new THREE.BoxGeometry(0.068, 0.012, Math.max(1.74, lZ - 1.06)),
      underLedMat
    );
    ledStrip.position.set(xMid + offsetX, h1 - 0.022, zMid);
    mezGroup.add(ledStrip);
  });

  const xSlab = new THREE.Mesh(
    new THREE.BoxGeometry(wX + 0.06, slab + 0.06, lZ + 0.06),
    xrayMezMat
  );
  xSlab.position.set(xMid, h1 + slab / 2, zMid);
  mezXrayGroup.add(xSlab);

  // =========================================================================
  // 3. COLLISION-FREE STAIRCASE + DEDICATED 1F ENTRANCE PORTAL ZONE MATH
  // =========================================================================
  const railH = Math.min(0.94, Math.max(0.74, 4.0 - deckY - 0.14));
  const stairW = 0.8;
  const landingLen = 0.74;
  const stairOutSign = anchor.corridorSide === 'xMin' ? -1 : 1;
  const stairX =
    anchor.corridorSide === 'xMin' ? xMin - stairW / 2 - 0.02 : xMax + stairW / 2 + 0.02;
  const outerRailX = stairX + stairOutSign * (stairW / 2 - 0.03);
  const innerRailX = stairX - stairOutSign * (stairW / 2 - 0.03);

  const minEntranceZone = Math.min(1.65, Math.max(1.18, lZ * 0.34));
  const maxAvailableForStairRun = Math.max(1.38, lZ - landingLen - minEntranceZone - 0.06);

  const topLandingCenterZ =
    anchor.stairSide === 'zMax' ? zMax - landingLen / 2 - 0.04 : zMin + landingLen / 2 + 0.04;
  const stairTopEdgeZ =
    anchor.stairSide === 'zMax'
      ? topLandingCenterZ - landingLen / 2
      : topLandingCenterZ + landingLen / 2;
  const descendDir = anchor.stairSide === 'zMax' ? -1 : 1;

  let runLen = Math.min(2.15, maxAvailableForStairRun);
  // Keep cafe staircase cleanly clear of the Z=12.75m structural column (+X bay)
  if (isCafeLoft && anchor.stairSide === 'zMax' && stairTopEdgeZ > 14.6) {
    runLen = Math.min(runLen, Math.max(1.65, stairTopEdgeZ - 13.24));
  }
  const stairBottomZ = stairTopEdgeZ + descendDir * runLen;

  const clearBayStartZ = anchor.stairSide === 'zMax' ? zMin + 0.14 : stairBottomZ + 0.2;
  const clearBayEndZ = anchor.stairSide === 'zMax' ? stairBottomZ - 0.2 : zMax - 0.14;
  const clearBaySpan = Math.max(0.84, clearBayEndZ - clearBayStartZ);
  const doorWidth = Math.min(isCafeLoft ? 1.55 : 0.98, clearBaySpan);
  const doorMidZ = (clearBayStartZ + clearBayEndZ) / 2;
  const doorZ1 = doorMidZ - doorWidth / 2;
  const doorZ2 = doorMidZ + doorWidth / 2;

  // Top Landing Slab & Oak Top
  const landSlab = new THREE.Mesh(
    new THREE.BoxGeometry(stairW + 0.04, beamH, landingLen),
    mats.moldingDark
  );
  landSlab.position.set(stairX, h1 + beamH / 2, topLandingCenterZ);
  landSlab.castShadow = true;
  mezGroup.add(landSlab);

  const landTop = new THREE.Mesh(
    new THREE.BoxGeometry(stairW + 0.05, 0.045, landingLen + 0.02),
    warmTimberRimMat
  );
  landTop.position.set(stairX, deckY - 0.01, topLandingCenterZ);
  mezGroup.add(landTop);

  const landBackZ = topLandingCenterZ - descendDir * (landingLen / 2 - 0.04);
  const landPost = new THREE.Mesh(new THREE.BoxGeometry(0.11, h1, 0.11), mats.moldingDark);
  landPost.position.set(outerRailX, h1 / 2, landBackZ);
  landPost.castShadow = true;
  mezGroup.add(landPost);

  // Under-Landing Recessed Storage Cabinet (tucked under HIGH landing, zero interference with entry!)
  mezGroup.add(
    createCabinet(
      mats,
      stairX,
      topLandingCenterZ,
      anchor.corridorSide === 'xMin' ? -Math.PI / 2 : Math.PI / 2,
      0.66,
      1.18,
      0.42,
      isCafeLoft ? mats.wallTechWoodFadeable : mats.cabinetGray
    )
  );

  // Dual Sloped Steel Stringers
  [outerRailX, innerRailX].forEach((sx) => {
    const pBot = new THREE.Vector3(sx, 0.06, stairBottomZ);
    const pTop = new THREE.Vector3(sx, deckY - 0.07, stairTopEdgeZ);
    mezGroup.add(createBeamBetween(pBot, pTop, 0.055, 0.16, mats.moldingDark));
  });

  // 10 Thick Warm-Oak Open-Riser Stair Treads + Anti-Slip Nosing + Warm Under-Tread LED
  const steps = 10;
  const treadDepth = runLen / steps + 0.038;
  for (let i = 0; i < steps; i++) {
    const t = (i + 0.5) / steps;
    const ty = ((i + 1) / (steps + 1)) * deckY;
    const tz = stairBottomZ + (stairTopEdgeZ - stairBottomZ) * t;
    const tread = new THREE.Mesh(
      new THREE.BoxGeometry(stairW - 0.06, 0.048, treadDepth),
      warmTimberRimMat
    );
    tread.position.set(stairX, ty, tz);
    tread.castShadow = true;
    tread.receiveShadow = true;
    mezGroup.add(tread);

    const nosing = new THREE.Mesh(
      new THREE.BoxGeometry(stairW - 0.08, 0.008, 0.022),
      mats.moldingDark
    );
    nosing.position.set(stairX, ty + 0.026, tz + descendDir * (treadDepth / 2 - 0.02));
    mezGroup.add(nosing);

    if (i % 2 === 1) {
      const treadLed = new THREE.Mesh(
        new THREE.BoxGeometry(stairW - 0.16, 0.009, 0.016),
        warmAccentLedMat
      );
      treadLed.position.set(stairX, ty - 0.028, tz + descendDir * (treadDepth / 2 - 0.03));
      mezGroup.add(treadLed);
    }
  }

  // Dual-Sided Stair Wire-Cable Guardrails + Grab Handrail
  [outerRailX, innerRailX].forEach((rx) => {
    addWireCableSpan(
      mezGroup,
      rx,
      0.0,
      stairBottomZ,
      rx,
      deckY,
      stairTopEdgeZ,
      railH,
      mats.moldingDark,
      mats.alum,
      mats.chrome,
      true
    );

    const postCount = 4;
    for (let b = 0; b <= postCount; b++) {
      const frac = b / postCount;
      const bz = stairBottomZ + (stairTopEdgeZ - stairBottomZ) * frac;
      const baseY = frac * deckY;
      const post = new THREE.Mesh(
        new THREE.BoxGeometry(0.042, railH + 0.02, 0.042),
        mats.moldingDark
      );
      post.position.set(rx, baseY + (railH + 0.02) / 2, bz);
      mezGroup.add(post);

      const postCollar = new THREE.Mesh(new THREE.BoxGeometry(0.068, 0.016, 0.068), mats.chrome);
      postCollar.position.set(rx, baseY + 0.01, bz);
      mezGroup.add(postCollar);
    }
  });

  // Top Landing Wire Cable Guardrails
  addWireCableSpan(
    mezGroup,
    outerRailX,
    deckY,
    stairTopEdgeZ,
    outerRailX,
    deckY,
    landBackZ,
    railH,
    mats.moldingDark,
    mats.alum,
    mats.chrome,
    false
  );
  const landCornerPost = new THREE.Mesh(
    new THREE.BoxGeometry(0.045, railH, 0.045),
    mats.moldingDark
  );
  landCornerPost.position.set(outerRailX, deckY + railH / 2, landBackZ);
  mezGroup.add(landCornerPost);

  const deckEdgeRailX = anchor.corridorSide === 'xMin' ? xMin + 0.04 : xMax - 0.04;
  addWireCableSpan(
    mezGroup,
    outerRailX,
    deckY,
    landBackZ,
    deckEdgeRailX,
    deckY,
    landBackZ,
    railH,
    mats.moldingDark,
    mats.alum,
    mats.chrome,
    false
  );

  // =========================================================================
  // 4. 2F DECK PERIMETER WIRE CABLE RAILINGS
  // =========================================================================
  const entryZ1 = topLandingCenterZ - landingLen / 2;
  const entryZ2 = topLandingCenterZ + landingLen / 2;

  const add2FWireRailSpan = (za: number, zb: number, includeLoadingGate = false) => {
    const span = zb - za;
    if (span < 0.2) return;

    if (includeLoadingGate && span >= 1.8) {
      const gateMid = (za + zb) / 2;
      const gateHalf = 0.45;
      add2FWireRailSpan(za, gateMid - gateHalf, false);
      add2FWireRailSpan(gateMid + gateHalf, zb, false);

      const gTop = new THREE.Mesh(
        new THREE.BoxGeometry(0.044, 0.04, gateHalf * 2),
        mats.moldingDark
      );
      gTop.position.set(deckEdgeRailX, deckY + railH, gateMid);
      mezGroup.add(gTop);
      const gBot = new THREE.Mesh(
        new THREE.BoxGeometry(0.04, 0.032, gateHalf * 2),
        mats.moldingDark
      );
      gBot.position.set(deckEdgeRailX, deckY + 0.08, gateMid);
      mezGroup.add(gBot);
      for (let gz = gateMid - gateHalf; gz <= gateMid + gateHalf + 0.01; gz += 0.13) {
        const picket = new THREE.Mesh(
          new THREE.BoxGeometry(0.018, railH - 0.08, 0.018),
          mats.moldingDark
        );
        picket.position.set(deckEdgeRailX, deckY + 0.08 + (railH - 0.08) / 2, gz);
        mezGroup.add(picket);
      }
      const latch = new THREE.Mesh(new THREE.BoxGeometry(0.055, 0.06, 0.05), mats.chrome);
      latch.position.set(deckEdgeRailX, deckY + railH * 0.72, gateMid + gateHalf - 0.02);
      mezGroup.add(latch);
      return;
    }

    addWireCableSpan(
      mezGroup,
      deckEdgeRailX,
      deckY,
      za,
      deckEdgeRailX,
      deckY,
      zb,
      railH,
      mats.moldingDark,
      mats.alum,
      mats.chrome,
      false
    );

    const postSegs = Math.max(1, Math.round(span / 1.15));
    for (let i = 0; i <= postSegs; i++) {
      const pz = za + (span * i) / postSegs;
      const p = new THREE.Mesh(new THREE.BoxGeometry(0.042, railH, 0.042), mats.moldingDark);
      p.position.set(deckEdgeRailX, deckY + railH / 2, pz);
      mezGroup.add(p);

      const collar = new THREE.Mesh(new THREE.BoxGeometry(0.068, 0.016, 0.068), mats.chrome);
      collar.position.set(deckEdgeRailX, deckY + 0.012, pz);
      mezGroup.add(collar);
    }
  };

  add2FWireRailSpan(zMin, entryZ1, !isCafeLoft && entryZ1 - zMin >= 2.0);
  add2FWireRailSpan(entryZ2, zMax, !isCafeLoft && zMax - entryZ2 >= 2.0);

  [zMin + 0.04, zMax - 0.04].forEach((endZ) => {
    addWireCableSpan(
      mezGroup,
      xMin + 0.04,
      deckY,
      endZ,
      xMax - 0.04,
      deckY,
      endZ,
      railH,
      mats.moldingDark,
      mats.alum,
      mats.chrome,
      false
    );
    const segs = Math.max(2, Math.round(wX / 1.35));
    for (let i = 0; i <= segs; i++) {
      const px = xMin + 0.04 + ((wX - 0.08) * i) / segs;
      const p = new THREE.Mesh(new THREE.BoxGeometry(0.042, railH, 0.042), mats.moldingDark);
      p.position.set(px, deckY + railH / 2, endZ);
      mezGroup.add(p);
    }
  });

  // =========================================================================
  // 5. BRANCH BY MEZZANINE KIND:
  //    A) `cafeLoft` (+X): 1F Barista Cafe & Pantry + 2F Low-Ceiling Beanbag Lounge
  //    B) `cabinetArchive` (-X rear): 1F + 2F Shared Dongban & Sangsaeng Cabinets ONLY
  // =========================================================================
  if (isCafeLoft) {
    buildCafeLoftInterior({
      mezGroup,
      mats,
      tex,
      config,
      anchor,
      namingTheme,
      anisotropy,
      cafeTheme,
      xMin,
      xMax,
      xMid,
      zMin,
      zMax,
      zMid,
      wX,
      lZ,
      h1,
      deckY,
      h2,
      doorMidZ,
      doorWidth,
      warmTimberRimMat,
      warmAccentLedMat,
    });
  } else {
    buildCabinetArchiveInterior({
      mezGroup,
      mats,
      anchor,
      namingTheme,
      anisotropy,
      xMin,
      xMax,
      xMid,
      zMin,
      zMax,
      zMid,
      wX,
      lZ,
      h1,
      deckY,
      h2,
      doorMidZ,
      doorWidth,
      doorZ1,
      doorZ2,
      stairOutSign,
      warmAccentLedMat,
    });
  }
}

interface CafeLoftParams {
  mezGroup: THREE.Group;
  mats: MaterialLibrary;
  tex: ProceduralTextures;
  config: MezzanineConfig;
  anchor: MezzanineAnchor;
  namingTheme: NamingTheme;
  anisotropy: number;
  cafeTheme: CafeInteriorTheme;
  xMin: number;
  xMax: number;
  xMid: number;
  zMin: number;
  zMax: number;
  zMid: number;
  wX: number;
  lZ: number;
  h1: number;
  deckY: number;
  h2: number;
  doorMidZ: number;
  doorWidth: number;
  warmTimberRimMat: THREE.Material;
  warmAccentLedMat: THREE.Material;
}

/**
 * 1F Specialty Barista Cafe & Pantry (La Marzocco 2-Group Espresso Machine, Burr Grinder, Syrups,
 * 2-Tier Pastry & Cold-Brew Showcase, Built-in Sink, Water Purifier, Designer Bistro Sets, High Bar)
 * + 2F Creative Ideation Loft (Sculpted Togo Beanbags, Idea Board, Library, Think-Counter)
 */
function buildCafeLoftInterior(p: CafeLoftParams) {
  const {
    mezGroup,
    mats,
    tex,
    config,
    anchor,
    namingTheme,
    anisotropy,
    cafeTheme,
    xMin,
    xMax,
    xMid,
    zMin,
    zMax,
    zMid,
    wX,
    lZ,
    h1,
    deckY,
    h2,
    doorMidZ,
    doorWidth,
    warmTimberRimMat,
    warmAccentLedMat,
  } = p;

  const counterBodyMat = new THREE.MeshStandardMaterial({
    color: cafeTheme.counterHex,
    roughness: 0.52,
    metalness: 0.06,
  });
  const counterTopMat = new THREE.MeshStandardMaterial({
    color: cafeTheme.counterTopHex,
    roughness: 0.24,
    metalness: 0.05,
  });
  const themeAccentMat = new THREE.MeshStandardMaterial({
    color: cafeTheme.accentHex,
    roughness: 0.28,
    metalness: 0.72,
  });
  const cafeChairSeatMat = new THREE.MeshStandardMaterial({
    color: cafeTheme.beanbagPalette[0]?.[0] ?? 0x334155,
    roughness: 0.85,
  });

  // --- 1F ARCHITECTURAL CAFE FLOOR TAILORED PER THEME ---
  const cafeFloorMat =
    cafeTheme.style === 'boutique'
      ? mats.herringboneWood
      : cafeTheme.style === 'samsung'
      ? new THREE.MeshStandardMaterial({
          map: tex.terrazzoLight,
          color: 0xf8fafd,
          roughness: 0.24,
          metalness: 0.06,
        })
      : cafeTheme.style === 'naver'
      ? new THREE.MeshStandardMaterial({
          map: tex.lightTile,
          color: 0xeaece7,
          roughness: 0.54,
          metalness: 0.03,
        })
      : new THREE.MeshStandardMaterial({ map: tex.terrazzoLight, roughness: 0.36, metalness: 0.04 });

  const cafeFloor = new THREE.Mesh(new THREE.PlaneGeometry(7.72, lZ + 0.3), cafeFloorMat);
  cafeFloor.rotation.x = -Math.PI / 2;
  cafeFloor.position.set(5.05, 0.017, zMid);
  cafeFloor.receiveShadow = true;
  mezGroup.add(cafeFloor);

  // --- 1F FEATURE BACK WALL ALONG Z=9.0m (화합실 BACK WALL) ---
  const backWallMat =
    cafeTheme.style === 'naver'
      ? mats.concreteArchitectural
      : cafeTheme.style === 'samsung'
      ? mats.brushedTitaniumMat
      : cafeTheme.style === 'boutique'
      ? new THREE.MeshStandardMaterial({ color: 0x2c221b, roughness: 0.56 })
      : new THREE.MeshStandardMaterial({ map: tex.chevronWood, roughness: 0.56 });

  const chevronPanel = new THREE.Mesh(new THREE.BoxGeometry(7.55, h1 - 0.08, 0.04), backWallMat);
  chevronPanel.position.set(5.05, (h1 - 0.08) / 2, zMin - 0.06);
  chevronPanel.receiveShadow = true;
  mezGroup.add(chevronPanel);

  // Theme-specific architectural back-wall relief treatments
  if (cafeTheme.style === 'naver') {
    // Natural pale birch vertical acoustic slats flanking the exposed concrete coffee bar wall
    const birchMat = new THREE.MeshStandardMaterial({ color: 0xdecbb1, roughness: 0.62 });
    for (let sx = 1.65; sx <= 2.95; sx += 0.12) {
      const slat = new THREE.Mesh(new THREE.BoxGeometry(0.04, h1 - 0.14, 0.035), birchMat);
      slat.position.set(sx, (h1 - 0.14) / 2, zMin - 0.025);
      mezGroup.add(slat);
    }
    for (let sx = 7.15; sx <= 8.45; sx += 0.12) {
      const slat = new THREE.Mesh(new THREE.BoxGeometry(0.04, h1 - 0.14, 0.035), birchMat);
      slat.position.set(sx, (h1 - 0.14) / 2, zMin - 0.025);
      mezGroup.add(slat);
    }
  } else if (cafeTheme.style === 'boutique') {
    // Glowing Arched Satin-Brass Back-Bar Illuminated Showcase Niche
    const nicheBack = new THREE.Mesh(
      new THREE.BoxGeometry(2.1, 1.05, 0.02),
      new THREE.MeshStandardMaterial({ color: 0x3b2c20, roughness: 0.45 })
    );
    nicheBack.position.set(3.2, 1.62, zMin - 0.02);
    mezGroup.add(nicheBack);

    const nicheRimTop = new THREE.Mesh(new THREE.BoxGeometry(2.16, 0.028, 0.06), themeAccentMat);
    nicheRimTop.position.set(3.2, 2.14, zMin);
    mezGroup.add(nicheRimTop);

    const nicheGlow = new THREE.Mesh(new THREE.BoxGeometry(2.02, 0.016, 0.024), mats.warmLedGlow);
    nicheGlow.position.set(3.2, 2.11, zMin + 0.01);
    mezGroup.add(nicheGlow);
  }

  // Cafe brand logo artwork panel centered above barista counter
  const brandWall = new THREE.Mesh(
    new THREE.BoxGeometry(2.4, 0.82, 0.025),
    new THREE.MeshBasicMaterial({ map: tex.hdCafeBrand })
  );
  brandWall.position.set(5.35, Math.min(1.88, h1 - 0.42), zMin - 0.02);
  mezGroup.add(brandWall);

  // Floating mug & coffee bean display shelf with artisanal ceramic cups & canisters
  const shelfBar = new THREE.Mesh(
    new THREE.BoxGeometry(2.2, 0.032, 0.22),
    cafeTheme.style === 'samsung' ? mats.brushedTitaniumMat : warmTimberRimMat
  );
  shelfBar.position.set(3.2, 1.48, zMin + 0.08);
  mezGroup.add(shelfBar);

  [-0.78, -0.45, -0.14, 0.22, 0.56, 0.84].forEach((ox, idx) => {
    const item = new THREE.Mesh(
      new THREE.CylinderGeometry(
        idx % 2 === 0 ? 0.042 : 0.056,
        idx % 2 === 0 ? 0.036 : 0.056,
        idx % 2 === 0 ? 0.095 : 0.16,
        12
      ),
      idx % 3 === 0 ? mats.whiteApp : idx % 3 === 1 ? themeAccentMat : mats.darkWood
    );
    item.position.set(3.2 + ox, 1.5 + (idx % 2 === 0 ? 0.048 : 0.08), zMin + 0.08);
    mezGroup.add(item);
  });

  // Theme-distinct suspended ceiling feature & hero architecture over 1F Barista Bar
  const barLen = Math.min(5.6, Math.max(4.4, wX - 0.8));
  const barCenterX = Math.min(5.35, xMin + barLen / 2 + 0.35);
  const barZ = zMin + 0.44;
  const barH = 0.9;

  if (cafeTheme.style === 'naver') {
    // Naver 1784 Signature: Suspended Black-Steel Botanical Grid Canopy + Trailing Foliage + V60 Pour-Over Station
    const rackY = h1 - 0.32;
    const rackFrame = new THREE.Mesh(new THREE.BoxGeometry(barLen - 0.5, 0.12, 0.46), mats.moldingDark);
    rackFrame.position.set(barCenterX, rackY, barZ);
    mezGroup.add(rackFrame);
    const oliveMat = new THREE.MeshStandardMaterial({ color: 0x4d7c3f, roughness: 0.82 });
    for (let gx = -barLen * 0.38; gx <= barLen * 0.38; gx += 0.38) {
      const bush = new THREE.Mesh(
        new THREE.DodecahedronGeometry(0.15, 1),
        Math.round(gx * 10) % 2 === 0 ? mats.leafGreen : oliveMat
      );
      bush.scale.set(1.25, 0.88, 1.0);
      bush.position.set(barCenterX + gx, rackY + 0.12, barZ);
      mezGroup.add(bush);
    }

    // Artisanal V60 Brass Pour-Over Coffee Drip Stand on Barista Counter
    const dripX = barCenterX + 0.82;
    const dripBase = new THREE.Mesh(new THREE.BoxGeometry(0.34, 0.025, 0.18), mats.darkWood);
    dripBase.position.set(dripX, barH + 0.035, barZ - 0.06);
    mezGroup.add(dripBase);
    [-0.13, 0.13].forEach((px) => {
      const post = new THREE.Mesh(new THREE.CylinderGeometry(0.008, 0.008, 0.24, 8), mats.moldingChampagne);
      post.position.set(dripX + px, barH + 0.16, barZ - 0.06);
      mezGroup.add(post);
    });
    const dripBar = new THREE.Mesh(new THREE.BoxGeometry(0.32, 0.016, 0.08), mats.moldingChampagne);
    dripBar.position.set(dripX, barH + 0.27, barZ - 0.06);
    mezGroup.add(dripBar);
    [-0.07, 0.07].forEach((cx) => {
      const cone = new THREE.Mesh(new THREE.ConeGeometry(0.052, 0.07, 12), mats.glassClear);
      cone.rotation.x = Math.PI;
      cone.position.set(dripX + cx, barH + 0.25, barZ - 0.06);
      mezGroup.add(cone);
      const carafe = new THREE.Mesh(new THREE.CylinderGeometry(0.04, 0.055, 0.11, 12), mats.glassClear);
      carafe.position.set(dripX + cx, barH + 0.1, barZ - 0.06);
      mezGroup.add(carafe);
    });
  } else if (cafeTheme.style === 'samsung') {
    // Samsung R&D Signature: Recessed Coffered Barrisol Luminous Panel + Brushed-Titanium Frame + Mini Self-Order Tablet Kiosk
    const finFrame = new THREE.Mesh(
      new THREE.BoxGeometry(barLen - 0.3, 0.055, 0.56),
      mats.brushedTitaniumMat
    );
    finFrame.position.set(barCenterX, h1 - 0.18, barZ);
    mezGroup.add(finFrame);
    const finLed = new THREE.Mesh(
      new THREE.BoxGeometry(barLen - 0.48, 0.016, 0.44),
      warmAccentLedMat
    );
    finLed.position.set(barCenterX, h1 - 0.21, barZ);
    mezGroup.add(finLed);

    // Interactive Self-Order Digital Tablet Stand on Right Edge of Barista Counter
    const kioskX = barCenterX + barLen / 2 - 0.32;
    const tabletStand = new THREE.Mesh(new THREE.CylinderGeometry(0.025, 0.065, 0.24, 12), mats.brushedTitaniumMat);
    tabletStand.position.set(kioskX, barH + 0.14, barZ + 0.14);
    mezGroup.add(tabletStand);
    const tabletBody = new THREE.Mesh(new THREE.BoxGeometry(0.28, 0.36, 0.026), mats.moldingDark);
    tabletBody.rotation.x = -0.26;
    tabletBody.position.set(kioskX, barH + 0.32, barZ + 0.16);
    mezGroup.add(tabletBody);
    const tabletScr = new THREE.Mesh(new THREE.BoxGeometry(0.24, 0.32, 0.01), mats.smartKioskScreen);
    tabletScr.rotation.x = -0.26;
    tabletScr.position.set(kioskX, barH + 0.32, barZ + 0.176);
    mezGroup.add(tabletScr);
  }

  // --- 1F BARISTA & PANTRY COUNTER (Architectural Front + Stone/Travertine/Corian Countertop) ---
  const actualCounterBodyMat =
    cafeTheme.style === 'samsung'
      ? mats.brushedTitaniumMat
      : cafeTheme.style === 'naver'
      ? mats.concreteArchitectural
      : counterBodyMat;
  const counterBody = new THREE.Mesh(
    new THREE.BoxGeometry(barLen, barH - 0.05, 0.68),
    actualCounterBodyMat
  );
  counterBody.position.set(barCenterX, (barH - 0.05) / 2, barZ);
  counterBody.castShadow = true;
  counterBody.receiveShadow = true;
  mezGroup.add(counterBody);

  // Architectural vertical fluted ribs along front face of barista counter (skipped for seamless Corian/Titanium Samsung look)
  if (cafeTheme.style !== 'samsung') {
    const ribCount = Math.floor(barLen / 0.14);
    for (let r = 0; r < ribCount; r++) {
      const rx = barCenterX - barLen / 2 + 0.09 + r * 0.14;
      const rib = new THREE.Mesh(
        new THREE.BoxGeometry(0.036, barH - 0.16, 0.018),
        cafeTheme.style === 'boutique' ? themeAccentMat : warmTimberRimMat
      );
      rib.position.set(rx, (barH - 0.04) / 2 + 0.02, barZ + 0.346);
      mezGroup.add(rib);
    }
  } else {
    // Sleek horizontal anodized titanium trim strip & cyan ambient reveal for Samsung R&D bar
    const techBand = new THREE.Mesh(new THREE.BoxGeometry(barLen - 0.1, 0.018, 0.02), mats.chrome);
    techBand.position.set(barCenterX, barH * 0.52, barZ + 0.348);
    mezGroup.add(techBand);
  }

  // Metallic toe-kick reveal + under-counter warm/daylight LED strip
  const toeKick = new THREE.Mesh(
    new THREE.BoxGeometry(barLen - 0.06, 0.08, 0.64),
    themeAccentMat
  );
  toeKick.position.set(barCenterX, 0.04, barZ + 0.03);
  mezGroup.add(toeKick);

  const counterUnderLed = new THREE.Mesh(
    new THREE.BoxGeometry(barLen - 0.16, 0.012, 0.015),
    warmAccentLedMat
  );
  counterUnderLed.position.set(barCenterX, barH - 0.035, barZ + 0.36);
  mezGroup.add(counterUnderLed);

  // Polished Travertine / Quartz / Seamless White Corian Countertop
  const actualCounterTopMat =
    cafeTheme.style === 'boutique' ? mats.travertineMarble : counterTopMat;
  const quartzTop = new THREE.Mesh(
    new THREE.BoxGeometry(barLen + 0.06, 0.048, 0.76),
    actualCounterTopMat
  );
  quartzTop.position.set(barCenterX, barH, barZ);
  quartzTop.castShadow = true;
  quartzTop.receiveShadow = true;
  mezGroup.add(quartzTop);

  // 1) LA MARZOCCO-GRADE COMMERCIAL 2-GROUP ESPRESSO MACHINE + GRINDER + SYRUPS
  const espX = barCenterX - 1.38;
  const espBody = new THREE.Mesh(new THREE.BoxGeometry(0.8, 0.44, 0.48), mats.chrome);
  espBody.position.set(espX, barH + 0.24, barZ - 0.04);
  espBody.castShadow = true;
  mezGroup.add(espBody);

  // Painted side cheeks matching cafe theme
  [-0.405, 0.405].forEach((sx) => {
    const cheek = new THREE.Mesh(new THREE.BoxGeometry(0.02, 0.42, 0.46), counterBodyMat);
    cheek.position.set(espX + sx, barH + 0.24, barZ - 0.04);
    mezGroup.add(cheek);
  });

  const espFront = new THREE.Mesh(new THREE.BoxGeometry(0.74, 0.2, 0.05), mats.moldingDark);
  espFront.position.set(espX, barH + 0.35, barZ + 0.2);
  mezGroup.add(espFront);

  // Dual pressure gauge dials on espresso machine fascia
  [-0.27, 0.27].forEach((dx) => {
    const dial = new THREE.Mesh(new THREE.CylinderGeometry(0.03, 0.03, 0.012, 14), mats.whiteApp);
    dial.rotation.x = Math.PI / 2;
    dial.position.set(espX + dx, barH + 0.35, barZ + 0.23);
    mezGroup.add(dial);
  });

  // Top cup-warmer guard rail + 6 stacked ceramic espresso cups on top
  const cupRail = new THREE.Mesh(new THREE.BoxGeometry(0.74, 0.04, 0.38), mats.chrome);
  cupRail.position.set(espX, barH + 0.48, barZ - 0.05);
  mezGroup.add(cupRail);
  for (let c = 0; c < 6; c++) {
    const cx = espX - 0.28 + c * 0.11;
    const topCup = new THREE.Mesh(new THREE.CylinderGeometry(0.034, 0.028, 0.062, 10), mats.whiteApp);
    topCup.position.set(cx, barH + 0.495, barZ - 0.05);
    mezGroup.add(topCup);
  }

  // Dual chrome group heads, walnut portafilter handles, steam wands & shot cups
  [-0.18, 0.18].forEach((gx) => {
    const grp = new THREE.Mesh(new THREE.CylinderGeometry(0.048, 0.042, 0.085, 12), mats.chrome);
    grp.position.set(espX + gx, barH + 0.23, barZ + 0.22);
    mezGroup.add(grp);

    const pfHandle = new THREE.Mesh(
      new THREE.CylinderGeometry(0.013, 0.016, 0.14, 8),
      mats.darkWood
    );
    pfHandle.rotation.x = Math.PI / 2 + 0.18;
    pfHandle.position.set(espX + gx, barH + 0.18, barZ + 0.29);
    mezGroup.add(pfHandle);

    const cup = new THREE.Mesh(new THREE.CylinderGeometry(0.032, 0.024, 0.065, 10), mats.whiteApp);
    cup.position.set(espX + gx, barH + 0.082, barZ + 0.21);
    mezGroup.add(cup);
  });

  // Twin angled stainless steam wands
  [-0.33, 0.33].forEach((wx) => {
    const wand = new THREE.Mesh(new THREE.CylinderGeometry(0.007, 0.007, 0.19, 8), mats.chrome);
    wand.rotation.z = wx < 0 ? 0.22 : -0.22;
    wand.position.set(espX + wx, barH + 0.19, barZ + 0.23);
    mezGroup.add(wand);
  });

  const dripTray = new THREE.Mesh(new THREE.BoxGeometry(0.7, 0.04, 0.17), mats.steelDark);
  dripTray.position.set(espX, barH + 0.04, barZ + 0.21);
  mezGroup.add(dripTray);

  // Conical Burr Coffee Grinder + Bean Hopper + Artisanal Syrup Bottles
  const grindX = espX + 0.58;
  const grindBase = new THREE.Mesh(new THREE.BoxGeometry(0.18, 0.3, 0.24), mats.moldingDark);
  grindBase.position.set(grindX, barH + 0.17, barZ);
  mezGroup.add(grindBase);
  const beanHopper = new THREE.Mesh(
    new THREE.CylinderGeometry(0.11, 0.05, 0.2, 14),
    new THREE.MeshStandardMaterial({ color: 0x451a03, roughness: 0.32 })
  );
  beanHopper.position.set(grindX, barH + 0.42, barZ);
  mezGroup.add(beanHopper);

  // 3 Artisanal Syrup Bottles (Vanilla, Caramel, Hazelnut) beside grinder
  [0xd97706, 0x92400e, 0xfef3c7].forEach((sHex, idx) => {
    const btl = new THREE.Mesh(
      new THREE.CylinderGeometry(0.034, 0.036, 0.24, 10),
      new THREE.MeshStandardMaterial({ color: sHex, roughness: 0.22 })
    );
    btl.position.set(grindX + 0.24 + idx * 0.085, barH + 0.145, barZ - 0.16);
    mezGroup.add(btl);
  });

  // 2) ILLUMINATED 2-TIER GLASS PASTRY & COLD-BREW DISPLAY SHOWCASE
  const caseX = barCenterX + 0.16;
  const displayGlass = new THREE.Mesh(new THREE.BoxGeometry(0.92, 0.46, 0.48), mats.glassClear);
  displayGlass.position.set(caseX, barH + 0.25, barZ + 0.02);
  mezGroup.add(displayGlass);
  const displayFrame = new THREE.Mesh(new THREE.BoxGeometry(0.94, 0.04, 0.5), mats.moldingDark);
  displayFrame.position.set(caseX, barH + 0.04, barZ + 0.02);
  mezGroup.add(displayFrame);
  const midShelf = new THREE.Mesh(new THREE.BoxGeometry(0.86, 0.012, 0.42), mats.glassClear);
  midShelf.position.set(caseX, barH + 0.24, barZ + 0.02);
  mezGroup.add(midShelf);
  const displayLed = new THREE.Mesh(new THREE.BoxGeometry(0.82, 0.014, 0.06), warmAccentLedMat);
  displayLed.position.set(caseX, barH + 0.46, barZ + 0.02);
  mezGroup.add(displayLed);

  // Pastries (golden croissants & tarts on upper shelf) + Cold-brew bottles (lower shelf)
  const pastryMat = new THREE.MeshStandardMaterial({ color: 0xd99142, roughness: 0.72 });
  const berryMat = new THREE.MeshStandardMaterial({ color: 0xbe123c, roughness: 0.45 });
  const coldBrewMat = new THREE.MeshStandardMaterial({ color: 0x3b1d0c, roughness: 0.22 });
  [-0.28, -0.09, 0.1, 0.28].forEach((px, idx) => {
    const pastry = new THREE.Mesh(
      new THREE.SphereGeometry(0.052, 10, 8),
      idx % 2 === 0 ? pastryMat : berryMat
    );
    pastry.scale.set(1.3, 0.62, 0.9);
    pastry.position.set(caseX + px, barH + 0.28, barZ + 0.02);
    mezGroup.add(pastry);

    const bottle = new THREE.Mesh(new THREE.CylinderGeometry(0.032, 0.034, 0.15, 10), coldBrewMat);
    bottle.position.set(caseX + px, barH + 0.135, barZ + 0.04);
    mezGroup.add(bottle);
  });

  // 3) BUILT-IN STAINLESS STEEL SINK BASIN + GOOSENECK CHROME FAUCET
  const sinkX = barCenterX + 1.44;
  const sinkBasin = new THREE.Mesh(
    new THREE.BoxGeometry(0.68, 0.03, 0.46),
    new THREE.MeshStandardMaterial({ color: 0x94a3b8, metalness: 0.8, roughness: 0.22 })
  );
  sinkBasin.position.set(sinkX, barH + 0.015, barZ);
  mezGroup.add(sinkBasin);

  const faucetPost = new THREE.Mesh(new THREE.CylinderGeometry(0.014, 0.018, 0.3, 10), mats.chrome);
  faucetPost.position.set(sinkX, barH + 0.17, barZ - 0.24);
  mezGroup.add(faucetPost);
  const faucetSpout = new THREE.Mesh(
    new THREE.TorusGeometry(0.09, 0.012, 8, 14, Math.PI),
    mats.chrome
  );
  faucetSpout.rotation.y = Math.PI / 2;
  faucetSpout.position.set(sinkX, barH + 0.32, barZ - 0.15);
  mezGroup.add(faucetSpout);

  // 4) Standing Water Purifier (정수기) & Tall Beverage Fridge flanking the barista bar
  mezGroup.add(createWaterPurifier(mats, barCenterX + barLen / 2 + 0.32, barZ, 0, 'standing'));

  const bevFridge = new THREE.Mesh(new THREE.BoxGeometry(0.64, 1.72, 0.62), mats.steelDark);
  bevFridge.position.set(barCenterX - barLen / 2 - 0.4, 0.86, barZ);
  bevFridge.castShadow = true;
  mezGroup.add(bevFridge);
  const fridgeGlass = new THREE.Mesh(new THREE.BoxGeometry(0.54, 1.48, 0.04), mats.glassClear);
  fridgeGlass.position.set(barCenterX - barLen / 2 - 0.4, 0.9, barZ + 0.3);
  mezGroup.add(fridgeGlass);

  // --- 1F WINDOW-SIDE HIGH BAR COUNTER + DESIGNER BAR STOOLS (Along +X Exterior Window) ---
  const highBarLen = Math.max(2.6, lZ - 2.3);
  const highBarZ = zMid + 0.45;
  const highBarX = 8.46;
  const highBarTop = new THREE.Mesh(
    new THREE.BoxGeometry(0.46, 0.045, highBarLen),
    warmTimberRimMat
  );
  highBarTop.position.set(highBarX, 1.02, highBarZ);
  highBarTop.castShadow = true;
  mezGroup.add(highBarTop);

  const stoolCount = Math.max(3, Math.floor(highBarLen / 1.05));
  for (let s = 0; s < stoolCount; s++) {
    const sz =
      highBarZ - highBarLen / 2 + 0.55 + ((highBarLen - 1.1) * s) / Math.max(1, stoolCount - 1);
    const stoolSeat = new THREE.Mesh(
      new THREE.CylinderGeometry(0.18, 0.16, 0.055, 16),
      cafeChairSeatMat
    );
    stoolSeat.position.set(highBarX - 0.44, 0.72, sz);
    mezGroup.add(stoolSeat);

    const stoolBack = new THREE.Mesh(new THREE.BoxGeometry(0.036, 0.14, 0.28), warmTimberRimMat);
    stoolBack.position.set(highBarX - 0.6, 0.84, sz);
    mezGroup.add(stoolBack);

    const stoolLeg = new THREE.Mesh(
      new THREE.CylinderGeometry(0.028, 0.14, 0.7, 10),
      mats.moldingDark
    );
    stoolLeg.position.set(highBarX - 0.44, 0.35, sz);
    mezGroup.add(stoolLeg);

    const footRing = new THREE.Mesh(new THREE.TorusGeometry(0.12, 0.01, 8, 16), mats.chrome);
    footRing.rotation.x = Math.PI / 2;
    footRing.position.set(highBarX - 0.44, 0.26, sz);
    mezGroup.add(footRing);
  }

  // --- 1F CAFE BISTRO TABLES + GLOBE PENDANTS UNDER 2F SOFFIT ---
  const tableCenters: [number, number][] =
    lZ >= 8.2
      ? [
          [3.65, zMin + 2.85],
          [6.15, zMin + 3.25],
          [4.25, zMin + 5.75],
          [6.25, zMin + 6.25],
        ]
      : lZ >= 6.4
      ? [
          [3.75, zMin + 2.7],
          [6.15, zMin + 3.1],
          [4.85, zMin + 5.15],
        ]
      : [
          [3.8, zMid + 0.3],
          [6.1, zMid + 0.5],
        ];

  tableCenters.forEach(([tx, tz]) => {
    if (tz > zMax - 0.75) return;
    mezGroup.add(
      createCafeBistroSet(
        mats,
        warmTimberRimMat,
        cafeTheme.style === 'samsung' ? counterTopMat : warmTimberRimMat,
        themeAccentMat,
        cafeChairSeatMat,
        tx,
        tz,
        3
      )
    );

    // Suspended architectural globe pendant with metallic collar
    const dropLen = 0.24;
    const cord = new THREE.Mesh(
      new THREE.CylinderGeometry(0.005, 0.005, dropLen, 6),
      mats.moldingDark
    );
    cord.position.set(tx, h1 - dropLen / 2, tz);
    mezGroup.add(cord);

    const socket = new THREE.Mesh(new THREE.CylinderGeometry(0.025, 0.032, 0.04, 10), themeAccentMat);
    socket.position.set(tx, h1 - dropLen, tz);
    mezGroup.add(socket);

    const globe = new THREE.Mesh(
      new THREE.SphereGeometry(0.098, 14, 12),
      cafeTheme.style === 'samsung' ? warmAccentLedMat : mats.warmLedGlow
    );
    globe.position.set(tx, h1 - dropLen - 0.085, tz);
    mezGroup.add(globe);
  });

  // Biophilic cafe plants framing the entrance portal
  mezGroup.add(createPlant(mats, xMin + 0.38, zMin + 0.42, 0.85));
  mezGroup.add(createPlant(mats, xMax - 0.38, zMax - 0.42, 0.88));

  // --- 1F INNER ARCHITECTURAL TIMBER PORTAL TRIM ---
  const portalX = xMin + 0.04;
  const portalLint = new THREE.Mesh(
    new THREE.BoxGeometry(0.12, 0.075, doorWidth + 0.24),
    warmTimberRimMat
  );
  portalLint.position.set(portalX, h1 - 0.04, doorMidZ);
  mezGroup.add(portalLint);

  const portalLed = new THREE.Mesh(
    new THREE.BoxGeometry(0.04, 0.014, doorWidth),
    warmAccentLedMat
  );
  portalLed.position.set(portalX, h1 - 0.085, doorMidZ);
  mezGroup.add(portalLed);
  void namingTheme;

  // =========================================================================
  // 2F CREATIVE IDEATION LOFT ("쉬는 게 쉬는 게 아닌" — 창의·영감·브레인스토밍 다락)
  // Designer Togo Beanbag Pods + Magnetic Post-it Idea Wall + Curated Oak Library
  // + Window-Side Floor Think-Counter + Open Laptops & Sketchpads
  // =========================================================================
  const loftRug = new THREE.Mesh(
    new THREE.PlaneGeometry(Math.max(3.2, wX - 0.85), Math.max(2.6, lZ - 0.85)),
    new THREE.MeshStandardMaterial({ map: tex.wovenRug, roughness: 0.94 })
  );
  loftRug.rotation.x = -Math.PI / 2;
  loftRug.position.set(xMid, deckY + 0.036, zMid);
  loftRug.receiveShadow = true;
  mezGroup.add(loftRug);

  // Perimeter indirect cove LED strip along the 2F window edge
  const coveRear = new THREE.Mesh(
    new THREE.BoxGeometry(0.025, 0.02, Math.max(2.0, lZ - 0.6)),
    warmAccentLedMat
  );
  coveRear.position.set(xMax - 0.08, deckY + 0.08, zMid);
  mezGroup.add(coveRear);

  // Helper: sleek low-profile open laptop (base + tilted glowing screen)
  const addCreativeLaptop = (lx: number, ly: number, lz: number, rotY: number) => {
    const lg = new THREE.Group();
    lg.position.set(lx, ly, lz);
    lg.rotation.y = rotY;
    const base = new THREE.Mesh(new THREE.BoxGeometry(0.32, 0.014, 0.22), mats.alum);
    base.position.y = 0.007;
    lg.add(base);
    const kb = new THREE.Mesh(new THREE.BoxGeometry(0.28, 0.004, 0.14), mats.moldingDark);
    kb.position.set(0, 0.015, -0.01);
    lg.add(kb);
    const lid = new THREE.Mesh(new THREE.BoxGeometry(0.32, 0.21, 0.012), mats.alum);
    lid.position.set(0, 0.11, -0.11);
    lid.rotation.x = -0.24;
    lg.add(lid);
    const scr = new THREE.Mesh(new THREE.BoxGeometry(0.29, 0.18, 0.006), mats.screenPresentation);
    scr.position.set(0, 0.11, -0.102);
    scr.rotation.x = -0.24;
    lg.add(scr);
    mezGroup.add(lg);
  };

  // 1) MAGNETIC POST-IT BRAINSTORMING IDEA WALL (Mounted along Z=zMax opaque Dongban divider wall)
  const boardW = Math.min(3.5, Math.max(2.1, wX - 2.0));
  const boardH = Math.min(0.84, Math.max(0.56, h2 - 0.42));
  const boardY = deckY + 0.22 + boardH / 2;
  const boardZ = zMax - 0.09;

  const boardFrame = new THREE.Mesh(
    new THREE.BoxGeometry(boardW + 0.08, boardH + 0.08, 0.032),
    mats.moldingDark
  );
  boardFrame.position.set(xMid + 0.15, boardY, boardZ);
  mezGroup.add(boardFrame);

  const boardSurface = new THREE.Mesh(
    new THREE.BoxGeometry(boardW, boardH, 0.038),
    mats.whiteApp
  );
  boardSurface.position.set(xMid + 0.15, boardY, boardZ - 0.006);
  mezGroup.add(boardSurface);

  // Aluminum marker ledge
  const markerTray = new THREE.Mesh(new THREE.BoxGeometry(boardW * 0.72, 0.022, 0.075), mats.alum);
  markerTray.position.set(xMid + 0.15, deckY + 0.2, boardZ - 0.035);
  mezGroup.add(markerTray);

  // Colorful 3D Post-it sticky note clusters arranged on the ideation whiteboard
  const stickyPalette = [0xfef08a, 0xa7f3d0, 0xfda4af, 0xbae6fd, 0xddd6fe, 0xfed7aa];
  const stickyMats = stickyPalette.map(
    (hex) => new THREE.MeshStandardMaterial({ color: hex, roughness: 0.85 })
  );
  const cols = Math.max(6, Math.floor((boardW - 0.4) / 0.24));
  for (let r = 0; r < 3; r++) {
    for (let c = 0; c < cols; c++) {
      if ((r + c) % 4 === 2) continue;
      const sx = xMid + 0.15 - boardW / 2 + 0.24 + ((boardW - 0.48) * c) / Math.max(1, cols - 1);
      const sy = boardY + boardH * 0.24 - r * (boardH * 0.25);
      const note = new THREE.Mesh(
        new THREE.BoxGeometry(0.11, 0.11, 0.008),
        stickyMats[(r * 5 + c) % stickyMats.length]
      );
      note.position.set(sx, sy, boardZ - 0.028);
      note.rotation.z = ((c % 3) - 1) * 0.06;
      mezGroup.add(note);
    }
  }

  // Creative studio motto sign right above the ideation board
  if (h2 >= 1.25) {
    const mottoSign = createSignMesh(
      'THINK · CONNECT · CREATE  |  창의 영감 스튜디오',
      Math.min(2.6, boardW),
      0.16,
      '#1e293b',
      '#fde68a',
      20,
      anisotropy
    );
    mottoSign.rotation.y = Math.PI;
    mottoSign.position.set(xMid + 0.15, Math.min(deckY + h2 - 0.1, boardY + boardH / 2 + 0.13), boardZ - 0.02);
    mezGroup.add(mottoSign);
  }

  // 2) LOW OAK CURATED INSPIRATION LIBRARY & BOOKSHELF (Along Z=zMin+0.24 against 화합실 back wall)
  const libW = Math.min(3.5, Math.max(2.1, wX - 2.0));
  const libH = Math.min(0.76, Math.max(0.52, h2 - 0.48));
  const libZ = zMin + 0.24;
  const libX = xMid + 0.1;

  [0.03, libH * 0.5, libH].forEach((sy) => {
    const plank = new THREE.Mesh(new THREE.BoxGeometry(libW, 0.034, 0.34), warmTimberRimMat);
    plank.position.set(libX, deckY + 0.03 + sy, libZ);
    plank.castShadow = true;
    plank.receiveShadow = true;
    mezGroup.add(plank);
  });
  [-libW / 2 + 0.02, 0, libW / 2 - 0.02].forEach((dx) => {
    const stile = new THREE.Mesh(new THREE.BoxGeometry(0.036, libH, 0.34), warmTimberRimMat);
    stile.position.set(libX + dx, deckY + 0.03 + libH / 2, libZ);
    mezGroup.add(stile);
  });

  const bookPalette = [0x1d4ed8, 0xd97706, 0x0f766e, 0xbe123c, 0x334155, 0x65a30d, 0xf59e0b, 0x7c3aed];
  const bookMats = bookPalette.map(
    (hex) => new THREE.MeshStandardMaterial({ color: hex, roughness: 0.72 })
  );
  const bookCount = Math.floor((libW - 0.28) / 0.11);
  [0.05, libH * 0.52].forEach((tierBase, tierIdx) => {
    const maxBookH = libH * 0.42;
    for (let b = 0; b < bookCount; b++) {
      if (b === Math.floor(bookCount / 2) || b % 7 === 5) continue;
      const bx = libX - libW / 2 + 0.14 + b * 0.105;
      const bh = Math.min(maxBookH, 0.19 + ((b * 13 + tierIdx * 7) % 5) * 0.022);
      const book = new THREE.Mesh(
        new THREE.BoxGeometry(0.044, bh, 0.22),
        bookMats[(b + tierIdx * 3) % bookMats.length]
      );
      book.position.set(bx, deckY + 0.03 + tierBase + bh / 2, libZ + 0.02);
      mezGroup.add(book);
    }
  });

  // 3) WINDOW-SIDE FLOOR THINK-COUNTER (Along +X exterior windows: laptop + sketchpad + warm lamp)
  const thinkLen = Math.max(2.4, lZ - 2.1);
  const thinkX = xMax - 0.36;
  const thinkTopY = deckY + 0.36;
  const thinkCounter = new THREE.Mesh(
    new THREE.BoxGeometry(0.46, 0.038, thinkLen),
    warmTimberRimMat
  );
  thinkCounter.position.set(thinkX, thinkTopY, zMid);
  thinkCounter.castShadow = true;
  thinkCounter.receiveShadow = true;
  mezGroup.add(thinkCounter);

  [-thinkLen / 2 + 0.2, 0, thinkLen / 2 - 0.2].forEach((dz) => {
    const leg = new THREE.Mesh(new THREE.BoxGeometry(0.36, 0.33, 0.04), mats.moldingDark);
    leg.position.set(thinkX, deckY + 0.19, zMid + dz);
    mezGroup.add(leg);
  });

  [-thinkLen * 0.26, thinkLen * 0.24].forEach((dz) => {
    addCreativeLaptop(thinkX - 0.02, thinkTopY + 0.02, zMid + dz, Math.PI / 2);
    const pad = new THREE.Mesh(new THREE.BoxGeometry(0.24, 0.012, 0.3), mats.whiteApp);
    pad.position.set(thinkX - 0.02, thinkTopY + 0.025, zMid + dz + 0.42);
    mezGroup.add(pad);
  });

  // 4) THEME-SYNCED DESIGNER TOGO BEANBAG PODS + LOW IDEATION TABLES + FLOOR POUFS
  const beanbagPalette = cafeTheme.beanbagPalette;
  const poufMat = new THREE.MeshStandardMaterial({ color: 0xe7dfd3, roughness: 0.9 });

  const targetCount = anchor.beanbagCount ?? 6;
  const rows = Math.max(2, Math.ceil(targetCount / 2));
  const zSpan = Math.max(2.0, lZ - 2.15);

  let placed = 0;
  for (let r = 0; r < rows && placed < targetCount; r++) {
    const bz =
      rows === 1 ? zMid : zMin + 1.12 + (zSpan * r) / Math.max(1, rows - 1);

    const bayPositions: { bx: number; rotY: number }[] = [
      { bx: xMax - 1.48, rotY: -Math.PI * 0.44 },
      { bx: xMin + 1.32, rotY: Math.PI * 0.44 },
    ];

    bayPositions.forEach((slot) => {
      if (placed >= targetCount) return;
      const [bodyHex, pillowHex] = beanbagPalette[placed % beanbagPalette.length];
      mezGroup.add(
        createBeanbagSofa(slot.bx, deckY + 0.035, bz, slot.rotY, bodyHex, pillowHex)
      );
      placed++;
    });

    // Wide low walnut ideation worktable between opposing beanbags (laptop + sketchpad + mug!)
    const ideaTblTop = new THREE.Mesh(
      new THREE.BoxGeometry(0.92, 0.034, 0.56),
      mats.darkWood
    );
    ideaTblTop.position.set(xMid - 0.08, deckY + 0.31, bz);
    ideaTblTop.castShadow = true;
    ideaTblTop.receiveShadow = true;
    mezGroup.add(ideaTblTop);

    [-0.36, 0.36].forEach((lx) => {
      const leg = new THREE.Mesh(new THREE.BoxGeometry(0.035, 0.28, 0.44), mats.moldingDark);
      leg.position.set(xMid - 0.08 + lx, deckY + 0.16, bz);
      mezGroup.add(leg);
    });

    // Open laptop on alternating ideation tables + sketchpad/coffee cup
    if (r % 2 === 0) {
      addCreativeLaptop(xMid - 0.22, deckY + 0.328, bz, -Math.PI * 0.12);
    } else {
      const notebook = new THREE.Mesh(new THREE.BoxGeometry(0.26, 0.014, 0.2), mats.whiteApp);
      notebook.position.set(xMid - 0.2, deckY + 0.334, bz + 0.04);
      notebook.rotation.y = 0.22;
      mezGroup.add(notebook);
    }
    const mug = new THREE.Mesh(new THREE.CylinderGeometry(0.034, 0.028, 0.072, 10), mats.whiteApp);
    mug.position.set(xMid + 0.22, deckY + 0.364, bz - 0.08);
    mezGroup.add(mug);

    // Round floor pouf cushion beside the table for quick 3~4 person brainstorming huddles
    if (r === 0) {
      const pouf = new THREE.Mesh(new THREE.CylinderGeometry(0.28, 0.3, 0.16, 16), poufMat);
      pouf.position.set(xMid - 0.08, deckY + 0.115, bz + 0.68);
      pouf.castShadow = true;
      mezGroup.add(pouf);
    }

    if (r % 2 === 0) {
      const lampH = Math.min(0.42, h2 * 0.32);
      const lampGlow = new THREE.Mesh(
        new THREE.CylinderGeometry(0.09, 0.11, lampH, 12),
        mats.warmLedGlow
      );
      lampGlow.position.set(xMax - 0.38, thinkTopY + 0.02 + lampH / 2, bz);
      mezGroup.add(lampGlow);
    }

    // In Layout B (semi-private creative focus nooks), add low acoustic wooden slat divider screens
    if (config.layout === 'B' && r < rows - 1) {
      const midRowZ = bz + zSpan / (2 * Math.max(1, rows - 1));
      const divH = Math.min(0.86, h2 - 0.3);
      const divScreen = new THREE.Mesh(
        new THREE.BoxGeometry(wX - 2.3, divH, 0.045),
        mats.wallTechWoodFadeable
      );
      divScreen.position.set(xMid - 0.08, deckY + 0.035 + divH / 2, midRowZ);
      divScreen.castShadow = true;
      mezGroup.add(divScreen);
    }
  }
}

interface CabinetArchiveParams {
  mezGroup: THREE.Group;
  mats: MaterialLibrary;
  anchor: MezzanineAnchor;
  namingTheme: NamingTheme;
  anisotropy: number;
  xMin: number;
  xMax: number;
  xMid: number;
  zMin: number;
  zMax: number;
  zMid: number;
  wX: number;
  lZ: number;
  h1: number;
  deckY: number;
  h2: number;
  doorMidZ: number;
  doorWidth: number;
  doorZ1: number;
  doorZ2: number;
  stairOutSign: number;
  warmAccentLedMat: THREE.Material;
}

/**
 * Dedicated Shared Dongban + Sangsaeng 2F Cabinet Archive Room (-X rear end):
 * - 1F: High-density tall steel cabinets ONLY (twin opposing rows + back bank + clean aisle)
 * - 2F: High-density low-profile archive cabinets + stacked banker boxes ONLY
 * - Front corridor architectural glass partition wall + frameless glass door + dynamic themed sign
 */
function buildCabinetArchiveInterior(p: CabinetArchiveParams) {
  const {
    mezGroup,
    mats,
    anchor,
    namingTheme,
    anisotropy,
    xMin,
    xMax,
    xMid,
    zMin,
    zMax,
    zMid,
    wX,
    lZ,
    h1,
    deckY,
    h2,
    doorMidZ,
    doorWidth,
    doorZ1,
    doorZ2,
    stairOutSign,
    warmAccentLedMat,
  } = p;

  const boxWhiteMat = new THREE.MeshStandardMaterial({ color: 0xf1f5f9, roughness: 0.78 });
  const boxSlateMat = new THREE.MeshStandardMaterial({ color: 0x475569, roughness: 0.8 });
  const boxKraftMat = new THREE.MeshStandardMaterial({ color: 0xb68d5c, roughness: 0.85 });
  const boxMats = [boxWhiteMat, boxSlateMat, boxKraftMat];

  // --- 2F HIGH-DENSITY CABINET ARCHIVE DECK ---
  const cabH2F = Math.min(1.06, Math.max(0.68, h2 - 0.24));
  const boxH = Math.min(0.22, Math.max(0.13, h2 - cabH2F - 0.06));

  const cabRows2F = [zMin + 0.42, zMax - 0.42];
  cabRows2F.forEach((cz, rowIdx) => {
    let colIdx = 0;
    for (let cx = xMin + 0.56; cx <= xMax - 0.56; cx += 0.9) {
      const cab = createCabinet(
        mats,
        cx,
        cz,
        rowIdx === 0 ? 0 : Math.PI,
        0.84,
        cabH2F,
        0.44,
        mats.cabinetGray
      );
      cab.position.y = deckY + 0.03;
      mezGroup.add(cab);

      if (h2 - cabH2F > 0.19) {
        [-0.2, 0.2].forEach((bxOff, bIdx) => {
          const bMat = boxMats[(colIdx + rowIdx + bIdx) % boxMats.length];
          const bMesh = new THREE.Mesh(new THREE.BoxGeometry(0.34, boxH, 0.36), bMat);
          bMesh.position.set(cx + bxOff, deckY + 0.03 + cabH2F + boxH / 2, cz);
          bMesh.castShadow = true;
          mezGroup.add(bMesh);
        });
      }
      colIdx++;
    }
  });

  // Back wall steel archive rack on 2F
  const rearShelf2F = new THREE.Mesh(
    new THREE.BoxGeometry(0.38, Math.min(1.16, h2 - 0.08), Math.max(1.4, lZ - 1.4)),
    mats.steelDark
  );
  rearShelf2F.position.set(xMin + 0.32, deckY + 0.03 + Math.min(1.16, h2 - 0.08) / 2, zMid);
  mezGroup.add(rearShelf2F);

  // --- 1F HIGH-DENSITY SHARED CABINET VAULT (100% Cabinets — Dongban & Sangsaeng) ---
  const cabH1F = Math.min(1.88, h1 - 0.24);

  // 1F Opposing rows of tall steel cabinets along zMin & zMax
  const cabRows1F = [zMin + 0.44, zMax - 0.44];
  cabRows1F.forEach((cz, rowIdx) => {
    for (let cx = xMin + 0.65; cx <= xMax - 0.62; cx += 0.92) {
      mezGroup.add(
        createCabinet(
          mats,
          cx,
          cz,
          rowIdx === 0 ? 0 : Math.PI,
          0.86,
          cabH1F,
          0.46,
          rowIdx === 0 ? mats.cabinetGray : mats.whiteApp
        )
      );
    }
  });

  // 1F Back-wall (-X exterior wall) tall cabinet bank
  const backRowCount = Math.max(2, Math.floor((lZ - 1.4) / 0.92));
  const backSpan = (backRowCount - 1) * 0.92;
  for (let i = 0; i < backRowCount; i++) {
    const bz = zMid - backSpan / 2 + i * 0.92;
    mezGroup.add(
      createCabinet(mats, xMin + 0.34, bz, Math.PI / 2, 0.86, cabH1F, 0.46, mats.cabinetGray)
    );
  }

  // Center aisle slim sorting console island if width permits (lZ >= 4.7)
  if (lZ >= 4.7) {
    const island = new THREE.Mesh(new THREE.BoxGeometry(2.4, 0.88, 0.56), mats.cabinetGray);
    island.position.set(xMid + 0.2, 0.44, zMid);
    island.castShadow = true;
    mezGroup.add(island);
    const islandTop = new THREE.Mesh(new THREE.BoxGeometry(2.44, 0.035, 0.6), mats.deskModernTop);
    islandTop.position.set(xMid + 0.2, 0.895, zMid);
    mezGroup.add(islandTop);
  }

  // --- 1F ARCHITECTURAL GLASS CORRIDOR FRONT & FRAMELESS PIVOT DOOR ---
  const glassH = Math.max(1.8, h1 - 0.06);
  const gCorrX = xMax - 0.04;

  const botTrack = new THREE.Mesh(new THREE.BoxGeometry(0.065, 0.045, lZ), mats.moldingDark);
  botTrack.position.set(gCorrX, 0.022, zMid);
  mezGroup.add(botTrack);

  const add1FGlassSpan = (sA: number, sB: number) => {
    const span = sB - sA;
    if (span < 0.08) return;
    const cz = (sA + sB) / 2;
    const pane = new THREE.Mesh(new THREE.BoxGeometry(0.032, glassH, span), mats.glassClear);
    pane.position.set(gCorrX, glassH / 2, cz);
    mezGroup.add(pane);

    const frost = new THREE.Mesh(
      new THREE.BoxGeometry(0.038, 0.62, span - 0.02),
      mats.glassFrosted
    );
    frost.position.set(gCorrX, 1.3, cz);
    mezGroup.add(frost);
  };

  add1FGlassSpan(zMin, doorZ1);
  add1FGlassSpan(doorZ2, zMax);

  [doorZ1, doorZ2].forEach((jz) => {
    const jamb = new THREE.Mesh(new THREE.BoxGeometry(0.072, glassH, 0.052), mats.moldingDark);
    jamb.position.set(gCorrX, glassH / 2, jz);
    mezGroup.add(jamb);
  });

  const entryHeader = new THREE.Mesh(
    new THREE.BoxGeometry(0.11, 0.055, doorWidth + 0.12),
    mats.moldingDark
  );
  entryHeader.position.set(gCorrX + stairOutSign * 0.02, glassH - 0.01, doorMidZ);
  mezGroup.add(entryHeader);

  const entryDownLed = new THREE.Mesh(
    new THREE.BoxGeometry(0.04, 0.012, doorWidth - 0.1),
    warmAccentLedMat
  );
  entryDownLed.position.set(gCorrX + stairOutSign * 0.04, glassH - 0.042, doorMidZ);
  mezGroup.add(entryDownLed);

  const doorPane = new THREE.Mesh(
    new THREE.BoxGeometry(0.032, glassH - 0.08, doorWidth),
    mats.glassFrosted
  );
  doorPane.position.set(gCorrX + stairOutSign * 0.035, glassH / 2, doorMidZ);
  mezGroup.add(doorPane);

  // Pull handle
  [-1, 1].forEach((hSide) => {
    const hx = gCorrX + stairOutSign * 0.035 + hSide * 0.048;
    const pullBar = new THREE.Mesh(
      new THREE.CylinderGeometry(0.013, 0.013, 0.56, 10),
      mats.moldingChampagne
    );
    pullBar.position.set(hx, 1.1, doorZ2 - 0.14);
    mezGroup.add(pullBar);
  });

  // Dynamic 3D Room Signage centered directly over 1F Entrance Portal
  const signLabel = ROOM_NAMING_THEMES[namingTheme][anchor.namingRole].doorSign;
  const doorSign = createSignMesh(signLabel, 1.48, 0.24, '#1e1b4b', '#e0e7ff', 25, anisotropy);
  doorSign.rotation.y = Math.PI / 2;
  doorSign.position.set(gCorrX + stairOutSign * 0.09, deckY + 0.14, doorMidZ);
  doorSign.userData.namingRole = anchor.namingRole;
  mezGroup.add(doorSign);
}
