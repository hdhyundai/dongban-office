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
      if (!obj.geometry.userData?.isSharedGeometry) {
        obj.geometry.dispose();
      }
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
  style: 'classic' | 'nordic' | 'naver' | 'samsung' | 'boutique' | 'maritime' | 'japandi' | 'loft';
  counterHex: number;
  counterTopHex: number;
  timberHex: number;
  accentHex: number;
  frameHex: number;
  beanbagPalette: [number, number][];
  fasciaHex?: number;
  barTopMaterial?: 'stone' | 'terrazzo' | 'basalt' | 'stainless' | 'corian';
  railingStyle?: 'wire' | 'glass' | 'blackSteel' | 'oakGlass';
  hasLiveTree?: boolean;
  hasBookshelfWall?: boolean;
  hasUnderSlabLed?: boolean;
}

const DEFAULT_CAFE_THEME: CafeInteriorTheme = {
  style: 'classic',
  counterHex: 0xb7885a,
  counterTopHex: 0xf8fafc,
  timberHex: 0xc99258,
  accentHex: 0xb89b72,
  frameHex: 0x1e242d,
  fasciaHex: 0xd8c3a5,
  barTopMaterial: 'stone',
  railingStyle: 'glass',
  hasLiveTree: false,
  hasBookshelfWall: false,
  hasUnderSlabLed: true,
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
    color: new THREE.Color(bodyColorHex).multiplyScalar(0.8),
    roughness: 0.95,
    metalness: 0.02,
  });
  const pillowMat = new THREE.MeshStandardMaterial({
    color: pillowColorHex,
    roughness: 0.87,
    metalness: 0.02,
  });
  const stripeMat = new THREE.MeshStandardMaterial({
    color: new THREE.Color(pillowColorHex).multiplyScalar(0.74),
    roughness: 0.92,
    metalness: 0.02,
  });

  // Grounded plush base foundation
  const base = new THREE.Mesh(new THREE.SphereGeometry(0.45, 20, 14), bodyMat);
  base.scale.set(1.14, 0.34, 1.34);
  base.position.set(0, 0.14, 0.06);
  base.castShadow = true;
  base.receiveShadow = true;
  g.add(base);

  // 5-rib Ligne Roset Togo pleated cascade (3 seat bolsters + 2 reclined backrest bolsters)
  const bolsterSpecs: [number, number, number, number, number][] = [
    // [y, z, radius, width, tiltX]
    [0.19, 0.41, 0.115, 0.86, 0.0],
    [0.24, 0.2, 0.125, 0.88, -0.08],
    [0.29, -0.02, 0.128, 0.88, -0.2],
    [0.44, -0.22, 0.132, 0.86, -0.52],
    [0.62, -0.35, 0.125, 0.82, -0.45],
  ];
  bolsterSpecs.forEach(([by, bz, rad, width, tiltX], idx) => {
    const roll = new THREE.Mesh(
      new THREE.CapsuleGeometry(rad, width - rad * 2, 8, 14),
      idx % 2 === 1 ? seamMat : bodyMat
    );
    roll.rotation.z = Math.PI / 2;
    roll.rotation.x = tiltX;
    roll.scale.set(0.82, 1.0, 0.92);
    roll.position.set(0, by, bz);
    roll.castShadow = true;
    roll.receiveShadow = true;
    g.add(roll);

    // Subtle tufted pinch buttons along each pleated bolster
    [-0.22, 0.22].forEach((tx) => {
      const tuft = new THREE.Mesh(new THREE.SphereGeometry(0.016, 8, 6), seamMat);
      tuft.position.set(tx, by + rad * 0.65, bz + 0.04);
      g.add(tuft);
    });
  });

  // Tailored contrast welt piping rib along front seat waterfall edge
  const frontPiping = new THREE.Mesh(
    new THREE.CapsuleGeometry(0.014, 0.64, 6, 10),
    stripeMat
  );
  frontPiping.rotation.z = Math.PI / 2;
  frontPiping.position.set(0, 0.195, 0.51);
  g.add(frontPiping);

  // Enveloping sculpted side bolster wings
  [-0.41, 0.41].forEach((wx) => {
    const wing = new THREE.Mesh(new THREE.CapsuleGeometry(0.11, 0.56, 8, 12), seamMat);
    wing.rotation.x = Math.PI / 2 - 0.18;
    wing.rotation.z = wx < 0 ? 0.16 : -0.16;
    wing.position.set(wx, 0.28, -0.03);
    wing.castShadow = true;
    g.add(wing);
  });

  // Softly contoured pillowy lumbar cushion (rounded ellipsoid instead of sharp box)
  const pillow = new THREE.Mesh(new THREE.SphereGeometry(0.21, 16, 12), pillowMat);
  pillow.scale.set(1.02, 0.62, 0.34);
  pillow.position.set(0.04, 0.44, -0.09);
  pillow.rotation.set(-0.46, 0.16, 0.06);
  pillow.castShadow = true;
  g.add(pillow);

  // Casually draped ribbed knit throw blanket with contrast border stripe over left bolster
  const blanketCurve = new THREE.CatmullRomCurve3([
    new THREE.Vector3(-0.34, 0.37, 0.02),
    new THREE.Vector3(-0.44, 0.34, 0.11),
    new THREE.Vector3(-0.48, 0.19, 0.18),
    new THREE.Vector3(-0.49, 0.06, 0.21),
  ]);
  const blanket = new THREE.Mesh(new THREE.TubeGeometry(blanketCurve, 12, 0.072, 8, false), pillowMat);
  blanket.scale.set(0.58, 1.0, 1.85);
  blanket.castShadow = true;
  g.add(blanket);
  const blanketHem = new THREE.Mesh(new THREE.BoxGeometry(0.06, 0.025, 0.24), stripeMat);
  blanketHem.position.set(-0.49, 0.07, 0.21);
  g.add(blanketHem);

  g.position.set(x, y, z);
  g.rotation.y = rotY;
  return g;
}

/**
 * Designer Café Bistro Table (Saarinen Lathe Tulip Pedestal + Terrazzo/Oak Top + Latte Art + Croissant + Bud Vase)
 * & Scandinavian Wishbone Curved Café Chairs with TubeGeometry Wrap-Around Timber Backrests.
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

  // Chamfered round café tabletop with brushed accent edge rim
  const top = new THREE.Mesh(new THREE.CylinderGeometry(0.46, 0.445, 0.032, 28), tableTopMat);
  top.position.y = 0.722;
  top.castShadow = true;
  top.receiveShadow = true;
  g.add(top);

  const rim = new THREE.Mesh(new THREE.TorusGeometry(0.456, 0.009, 8, 28), accentTrimMat);
  rim.rotation.x = Math.PI / 2;
  rim.position.y = 0.712;
  g.add(rim);

  // Authentic Saarinen sculpted LatheGeometry tulip pedestal base
  const tulipProfile = [
    new THREE.Vector2(0.0, 0.0),
    new THREE.Vector2(0.255, 0.0),
    new THREE.Vector2(0.245, 0.024),
    new THREE.Vector2(0.16, 0.065),
    new THREE.Vector2(0.075, 0.16),
    new THREE.Vector2(0.044, 0.34),
    new THREE.Vector2(0.038, 0.56),
    new THREE.Vector2(0.085, 0.67),
    new THREE.Vector2(0.155, 0.706),
  ];
  const tulipBase = new THREE.Mesh(new THREE.LatheGeometry(tulipProfile, 20), mats.moldingDark);
  tulipBase.castShadow = true;
  tulipBase.receiveShadow = true;
  g.add(tulipBase);

  // Ceramic saucer + latte cup with creamy microfoam + chrome teaspoon
  const saucer = new THREE.Mesh(new THREE.CylinderGeometry(0.066, 0.048, 0.008, 16), mats.whiteApp);
  saucer.position.set(0.17, 0.742, 0.09);
  g.add(saucer);
  const cup = new THREE.Mesh(new THREE.CylinderGeometry(0.04, 0.028, 0.068, 14), mats.whiteApp);
  cup.position.set(0.17, 0.778, 0.09);
  g.add(cup);
  const cupHandle = new THREE.Mesh(new THREE.TorusGeometry(0.02, 0.005, 6, 10, Math.PI), mats.whiteApp);
  cupHandle.position.set(0.208, 0.778, 0.09);
  cupHandle.rotation.z = -Math.PI / 2;
  g.add(cupHandle);
  const latteFoam = new THREE.Mesh(
    new THREE.CylinderGeometry(0.036, 0.036, 0.004, 12),
    mats.cushionCream
  );
  latteFoam.position.set(0.17, 0.81, 0.09);
  g.add(latteFoam);
  const spoon = new THREE.Mesh(new THREE.BoxGeometry(0.072, 0.004, 0.01), mats.chrome);
  spoon.position.set(0.19, 0.749, 0.135);
  spoon.rotation.y = 0.45;
  g.add(spoon);

  // Small porcelain pastry plate with golden butter croissant
  const plate = new THREE.Mesh(new THREE.CylinderGeometry(0.085, 0.068, 0.009, 16), mats.whiteApp);
  plate.position.set(-0.16, 0.742, 0.14);
  g.add(plate);
  const croissant = new THREE.Mesh(
    new THREE.TorusGeometry(0.036, 0.017, 8, 12, Math.PI * 1.15),
    mats.wood
  );
  croissant.rotation.x = Math.PI / 2;
  croissant.rotation.z = 0.4;
  croissant.position.set(-0.16, 0.76, 0.14);
  g.add(croissant);

  // Oak napkin & sugar caddy + tall iced Americano glass with straw
  const caddy = new THREE.Mesh(new THREE.BoxGeometry(0.088, 0.055, 0.042), mats.wood);
  caddy.position.set(0.08, 0.765, -0.22);
  g.add(caddy);
  const napkin = new THREE.Mesh(new THREE.BoxGeometry(0.072, 0.072, 0.018), mats.whiteApp);
  napkin.position.set(0.08, 0.78, -0.22);
  g.add(napkin);

  const icedCup = new THREE.Mesh(new THREE.CylinderGeometry(0.032, 0.024, 0.105, 12), mats.glassClear);
  icedCup.position.set(-0.02, 0.79, 0.21);
  g.add(icedCup);
  const icedCoffee = new THREE.Mesh(
    new THREE.CylinderGeometry(0.029, 0.022, 0.078, 12),
    new THREE.MeshStandardMaterial({ color: 0x3b1e0a, roughness: 0.2 })
  );
  icedCoffee.position.set(-0.02, 0.778, 0.21);
  g.add(icedCoffee);
  const straw = new THREE.Mesh(new THREE.CylinderGeometry(0.003, 0.003, 0.145, 6), mats.moldingDark);
  straw.position.set(-0.012, 0.818, 0.21);
  straw.rotation.z = -0.18;
  g.add(straw);

  // Sculpted glass bud vase with twin arching eucalyptus stems & flat oval leaves
  const vaseProfile = [
    new THREE.Vector2(0.0, 0.0),
    new THREE.Vector2(0.032, 0.0),
    new THREE.Vector2(0.036, 0.04),
    new THREE.Vector2(0.018, 0.095),
    new THREE.Vector2(0.022, 0.118),
  ];
  const vase = new THREE.Mesh(new THREE.LatheGeometry(vaseProfile, 12), mats.glassClear);
  vase.position.set(-0.04, 0.738, -0.1);
  g.add(vase);
  const stemGreen = new THREE.Mesh(new THREE.CylinderGeometry(0.003, 0.004, 0.17, 6), mats.leafGreen);
  stemGreen.position.set(-0.04, 0.82, -0.1);
  stemGreen.rotation.z = 0.12;
  g.add(stemGreen);
  const leafGeoBistro = new THREE.SphereGeometry(0.015, 7, 5);
  [
    [-0.06, 0.87, -0.095, 0.4],
    [-0.03, 0.895, -0.105, -0.4],
    [-0.055, 0.92, -0.1, 0.2],
  ].forEach(([lx, ly, lz, rz]) => {
    const lf = new THREE.Mesh(leafGeoBistro, mats.leafGreen);
    lf.scale.set(0.65, 0.18, 1.35);
    lf.position.set(lx, ly, lz);
    lf.rotation.set(0.25, rz, rz * 0.6);
    g.add(lf);
  });

  // Scandinavian Wishbone / Steam-bent Horseshoe Café Chairs
  const wishboneRailCurve = new THREE.CatmullRomCurve3([
    new THREE.Vector3(-0.225, 0.65, 0.12),
    new THREE.Vector3(-0.23, 0.71, -0.06),
    new THREE.Vector3(-0.14, 0.75, -0.2),
    new THREE.Vector3(0.0, 0.76, -0.23),
    new THREE.Vector3(0.14, 0.75, -0.2),
    new THREE.Vector3(0.23, 0.71, -0.06),
    new THREE.Vector3(0.225, 0.65, 0.12),
  ]);

  for (let i = 0; i < chairCount; i++) {
    const ang = (Math.PI * 2 * i) / chairCount + 0.35;
    const cx = Math.cos(ang) * 0.7;
    const cz = Math.sin(ang) * 0.7;
    const cg = new THREE.Group();
    cg.position.set(cx, 0, cz);
    cg.rotation.y = -ang - Math.PI / 2;

    // Contoured circular timber seat shell + plush rounded upholstered pad
    const seatShell = new THREE.Mesh(new THREE.CylinderGeometry(0.225, 0.21, 0.022, 18), warmOakMat);
    seatShell.position.y = 0.43;
    cg.add(seatShell);

    const cushion = new THREE.Mesh(new THREE.CylinderGeometry(0.215, 0.218, 0.038, 18), chairSeatMat);
    cushion.position.y = 0.458;
    cushion.castShadow = true;
    cg.add(cushion);

    // Continuous steam-bent TubeGeometry horseshoe armrest/backrest crest rail
    const horseshoe = new THREE.Mesh(
      new THREE.TubeGeometry(wishboneRailCurve, 22, 0.021, 10, false),
      warmOakMat
    );
    horseshoe.castShadow = true;
    cg.add(horseshoe);

    // 3 curved sculptural backrest spindles connecting seat rim to crest rail (classic Wishbone Y/fan motif)
    [-0.12, 0.0, 0.12].forEach((sx) => {
      const sp = new THREE.Mesh(new THREE.CylinderGeometry(0.011, 0.013, 0.31, 8), warmOakMat);
      sp.position.set(sx * 0.85, 0.595, -0.195 + Math.abs(sx) * 0.2);
      sp.rotation.x = -0.12;
      sp.rotation.z = -sx * 0.45;
      cg.add(sp);
    });

    // Tapered splayed timber legs + subtle brushed-brass foot ferrules
    [-0.185, 0.185].forEach((lx) => {
      const legF = new THREE.Mesh(new THREE.CylinderGeometry(0.016, 0.011, 0.44, 8), warmOakMat);
      legF.position.set(lx, 0.22, 0.155);
      legF.rotation.x = 0.07;
      legF.rotation.z = lx < 0 ? -0.05 : 0.05;
      legF.castShadow = true;
      cg.add(legF);

      const legB = new THREE.Mesh(new THREE.CylinderGeometry(0.016, 0.011, 0.72, 8), warmOakMat);
      legB.position.set(lx, 0.36, -0.17);
      legB.rotation.x = -0.07;
      legB.rotation.z = lx < 0 ? -0.04 : 0.04;
      legB.castShadow = true;
      cg.add(legB);

      // Front arm-support upright connecting front leg top to horseshoe arm tip
      const armPost = new THREE.Mesh(new THREE.CylinderGeometry(0.012, 0.013, 0.22, 8), warmOakMat);
      armPost.position.set(lx * 1.15, 0.54, 0.11);
      armPost.rotation.z = lx < 0 ? 0.12 : -0.12;
      cg.add(armPost);

      // Brass foot tips
      [0.17, -0.195].forEach((fz) => {
        const ferrule = new THREE.Mesh(new THREE.CylinderGeometry(0.012, 0.011, 0.04, 8), accentTrimMat);
        ferrule.position.set(lx * 1.06, 0.02, fz);
        cg.add(ferrule);
      });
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
    color: cafeTheme.style === 'samsung' ? 0xf8fafc : 0xfde68a,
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

  // 2. Plan-Tailored Structural Steel Deck Slab + Architectural Fascia Rim + Continuous 22mm Under-Slab Indirect LED
  const beamH = slab - 0.03;
  const fasciaMat =
    cafeTheme.style === 'nordic'
      ? mats.parc1RedSteelMat
      : cafeTheme.style === 'naver'
      ? mats.grcGridPanelMat
      : cafeTheme.style === 'japandi'
      ? mats.concreteArchitectural
      : cafeTheme.style === 'boutique'
      ? mats.birchWoodMat
      : cafeTheme.style === 'maritime'
      ? oakDeckMat
      : cafeTheme.style === 'loft'
      ? mats.moldingDark
      : new THREE.MeshStandardMaterial({
          color: cafeTheme.fasciaHex ?? cafeTheme.timberHex,
          roughness: 0.44,
          metalness: 0.12,
        });
  const sMesh = new THREE.Mesh(new THREE.BoxGeometry(wX, beamH, lZ), fasciaMat);
  sMesh.position.set(xMid, h1 + beamH / 2, zMid);
  sMesh.castShadow = true;
  sMesh.receiveShadow = true;
  mezGroup.add(sMesh);

  const slabRimMat =
    cafeTheme.style === 'samsung'
      ? mats.brushedTitaniumMat
      : cafeTheme.style === 'maritime'
      ? oakDeckMat
      : cafeTheme.style === 'boutique'
      ? mats.birchWoodMat
      : cafeTheme.style === 'loft'
      ? mats.moldingDark
      : cafeTheme.style === 'nordic'
      ? mats.hairlineSteelMat
      : cafeTheme.style === 'japandi'
      ? mats.ashWoodMat
      : warmTimberRimMat;
  const timberRim = new THREE.Mesh(
    new THREE.BoxGeometry(wX + 0.03, 0.045, lZ + 0.03),
    slabRimMat
  );
  timberRim.position.set(xMid, deckY - 0.01, zMid);
  timberRim.receiveShadow = true;
  mezGroup.add(timberRim);

  const deckRevealMat =
    cafeTheme.style === 'samsung'
      ? mats.samsungBlueMat
      : cafeTheme.style === 'nordic'
      ? mats.parc1RedSteelMat
      : cafeTheme.style === 'japandi'
      ? mats.obsidianStoneMat
      : cafeTheme.style === 'maritime'
      ? mats.alum
      : cafeTheme.style === 'loft'
      ? mats.hairlineSteelMat
      : mats.moldingChampagne;
  const deckBrassTrim = new THREE.Mesh(
    new THREE.BoxGeometry(wX + 0.018, 0.016, lZ + 0.018),
    deckRevealMat
  );
  deckBrassTrim.position.set(xMid, h1 + 0.01, zMid);
  mezGroup.add(deckBrassTrim);

  // 2F Deck Floor Surface: Samsung 2F intentionally uses warm oak contrasting 1F 5000K Lab; Seongsu uses micro-cement
  const dTop = new THREE.Mesh(
    new THREE.BoxGeometry(wX - 0.08, 0.02, lZ - 0.08),
    cafeTheme.style === 'loft'
      ? mats.microCementMat
      : cafeTheme.style === 'boutique'
      ? mats.birchWoodMat
      : oakDeckMat
  );
  dTop.position.set(xMid, deckY + 0.02, zMid);
  dTop.receiveShadow = true;
  mezGroup.add(dTop);

  // Continuous 22mm under-slab indirect LED line along corridor-facing slab edge (y = h1 - 0.015)
  if (cafeTheme.hasUnderSlabLed !== false) {
    const corrEdgeX = anchor.corridorSide === 'xMin' ? xMin + 0.03 : xMax - 0.03;
    const edgeLedChannel = new THREE.Mesh(
      new THREE.BoxGeometry(0.036, 0.022, lZ - 0.14),
      mats.moldingDark
    );
    edgeLedChannel.position.set(corrEdgeX, h1 - 0.012, zMid);
    mezGroup.add(edgeLedChannel);

    const edgeLedGlow = new THREE.Mesh(
      new THREE.BoxGeometry(0.022, 0.012, lZ - 0.18),
      mats.warmLedGlow
    );
    edgeLedGlow.position.set(corrEdgeX, h1 - 0.022, zMid);
    mezGroup.add(edgeLedGlow);
  }

  // Recessed warm/daylight linear & perimeter indirect cove LEDs underneath 2F soffit
  [-1.15, 1.15].forEach((offsetX) => {
    const ledHousing = new THREE.Mesh(
      new THREE.BoxGeometry(0.1, 0.024, Math.max(1.8, lZ - 0.9)),
      mats.moldingDark
    );
    ledHousing.position.set(xMid + offsetX, h1 - 0.01, zMid);
    mezGroup.add(ledHousing);

    const ledStrip = new THREE.Mesh(
      new THREE.BoxGeometry(0.068, 0.012, Math.max(1.74, lZ - 0.96)),
      underLedMat
    );
    ledStrip.position.set(xMid + offsetX, h1 - 0.022, zMid);
    mezGroup.add(ledStrip);
  });
  [-lZ * 0.36, lZ * 0.36].forEach((dz) => {
    const crossCove = new THREE.Mesh(
      new THREE.BoxGeometry(Math.max(1.6, wX - 1.4), 0.012, 0.048),
      underLedMat
    );
    crossCove.position.set(xMid, h1 - 0.02, zMid + dz);
    mezGroup.add(crossCove);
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

  // Top Landing Slab & Oak Top (Plan 2 Parc.1 uses Dancheong Red steel fascia)
  const stringerMat =
    isCafeLoft && cafeTheme.style === 'nordic'
      ? mats.parc1RedSteelMat
      : isCafeLoft && cafeTheme.style === 'maritime'
      ? oakDeckMat
      : mats.moldingDark;
  const landSlab = new THREE.Mesh(
    new THREE.BoxGeometry(stairW + 0.04, beamH, landingLen),
    stringerMat
  );
  landSlab.position.set(stairX, h1 + beamH / 2, topLandingCenterZ);
  landSlab.castShadow = true;
  mezGroup.add(landSlab);

  const landTop = new THREE.Mesh(
    new THREE.BoxGeometry(stairW + 0.05, 0.045, landingLen + 0.02),
    isCafeLoft && cafeTheme.style === 'maritime' ? oakDeckMat : warmTimberRimMat
  );
  landTop.position.set(stairX, deckY - 0.01, topLandingCenterZ);
  mezGroup.add(landTop);

  const landBackZ = topLandingCenterZ - descendDir * (landingLen / 2 - 0.04);
  const landPost = new THREE.Mesh(new THREE.BoxGeometry(0.11, h1, 0.11), stringerMat);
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

  // Dual Sloped Steel Stringers (Plan 2 Parc.1 signature Dancheong Red structural steel stringers!)
  [outerRailX, innerRailX].forEach((sx) => {
    const pBot = new THREE.Vector3(sx, 0.06, stairBottomZ);
    const pTop = new THREE.Vector3(sx, deckY - 0.07, stairTopEdgeZ);
    mezGroup.add(createBeamBetween(pBot, pTop, 0.055, 0.16, stringerMat));
  });

  // 10 Thick Warm-Oak Open-Riser Stair Treads + Anti-Slip Nosing + Warm 12mm Under-Tread Step Lights
  const steps = 10;
  const treadDepth = runLen / steps + 0.038;
  const treadMat =
    isCafeLoft && cafeTheme.style === 'maritime'
      ? oakDeckMat
      : isCafeLoft && cafeTheme.style === 'boutique'
      ? mats.birchWoodMat
      : warmTimberRimMat;
  for (let i = 0; i < steps; i++) {
    const t = (i + 0.5) / steps;
    const ty = ((i + 1) / (steps + 1)) * deckY;
    const tz = stairBottomZ + (stairTopEdgeZ - stairBottomZ) * t;
    const tread = new THREE.Mesh(
      new THREE.BoxGeometry(stairW - 0.06, 0.048, treadDepth),
      treadMat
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

    const treadLed = new THREE.Mesh(
      new THREE.BoxGeometry(stairW - 0.14, 0.012, 0.016),
      mats.warmLedGlow
    );
    treadLed.position.set(stairX, ty - 0.026, tz + descendDir * (treadDepth / 2 - 0.03));
    mezGroup.add(treadLed);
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
  // 4. 2F DECK PERIMETER RAILINGS (4 STYLES: 'glass' | 'oakGlass' | 'blackSteel' | 'wire')
  // =========================================================================
  const entryZ1 = topLandingCenterZ - landingLen / 2;
  const entryZ2 = topLandingCenterZ + landingLen / 2;
  const effectiveRailingStyle = isCafeLoft ? cafeTheme.railingStyle ?? 'glass' : 'wire';

  const add2FRailSpanAlongZ = (za: number, zb: number, includeLoadingGate = false) => {
    const span = zb - za;
    if (span < 0.2) return;
    const cz = (za + zb) / 2;

    if (includeLoadingGate && span >= 1.8) {
      const gateMid = (za + zb) / 2;
      const gateHalf = 0.45;
      add2FRailSpanAlongZ(za, gateMid - gateHalf, false);
      add2FRailSpanAlongZ(gateMid + gateHalf, zb, false);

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

    if (effectiveRailingStyle === 'glass' || effectiveRailingStyle === 'oakGlass') {
      const isOak = effectiveRailingStyle === 'oakGlass';
      const capMat = isOak ? warmTimberRimMat : cafeTheme.style === 'classic' ? mats.bronzeTrimMat : mats.alum;
      const shoeMat = isOak ? warmTimberRimMat : mats.moldingDark;
      const shoe = new THREE.Mesh(new THREE.BoxGeometry(0.046, 0.065, span), shoeMat);
      shoe.position.set(deckEdgeRailX, deckY + 0.035, cz);
      mezGroup.add(shoe);
      const glassPane = new THREE.Mesh(
        new THREE.BoxGeometry(0.018, railH - 0.08, span - 0.04),
        mats.glassClear
      );
      glassPane.position.set(deckEdgeRailX, deckY + 0.065 + (railH - 0.08) / 2, cz);
      mezGroup.add(glassPane);
      const topCap = new THREE.Mesh(new THREE.BoxGeometry(0.044, 0.036, span + 0.02), capMat);
      topCap.position.set(deckEdgeRailX, deckY + railH, cz);
      mezGroup.add(topCap);
      [za + 0.02, zb - 0.02].forEach((ez) => {
        const endPost = new THREE.Mesh(new THREE.BoxGeometry(0.036, railH, 0.036), shoeMat);
        endPost.position.set(deckEdgeRailX, deckY + railH / 2, ez);
        mezGroup.add(endPost);
      });
      return;
    }

    if (effectiveRailingStyle === 'blackSteel') {
      const topBar = new THREE.Mesh(new THREE.BoxGeometry(0.042, 0.036, span), mats.moldingDark);
      topBar.position.set(deckEdgeRailX, deckY + railH, cz);
      mezGroup.add(topBar);
      const botBar = new THREE.Mesh(new THREE.BoxGeometry(0.036, 0.028, span), mats.moldingDark);
      botBar.position.set(deckEdgeRailX, deckY + 0.05, cz);
      mezGroup.add(botBar);
      const picketCount = Math.max(2, Math.floor(span / 0.14));
      for (let i = 0; i <= picketCount; i++) {
        const pz = za + (span * i) / picketCount;
        const p = new THREE.Mesh(new THREE.BoxGeometry(0.016, railH - 0.05, 0.016), mats.moldingDark);
        p.position.set(deckEdgeRailX, deckY + 0.05 + (railH - 0.05) / 2, pz);
        mezGroup.add(p);
      }
      return;
    }

    // Default 'wire' style (Plan 2 Parc.1 uses Dancheong Red steel end posts)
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
    const postMat = isCafeLoft && cafeTheme.style === 'nordic' ? mats.parc1RedSteelMat : mats.moldingDark;
    for (let i = 0; i <= postSegs; i++) {
      const pz = za + (span * i) / postSegs;
      const p = new THREE.Mesh(new THREE.BoxGeometry(0.042, railH, 0.042), postMat);
      p.position.set(deckEdgeRailX, deckY + railH / 2, pz);
      mezGroup.add(p);

      const collar = new THREE.Mesh(new THREE.BoxGeometry(0.068, 0.016, 0.068), mats.chrome);
      collar.position.set(deckEdgeRailX, deckY + 0.012, pz);
      mezGroup.add(collar);
    }
  };

  add2FRailSpanAlongZ(zMin, entryZ1, !isCafeLoft && entryZ1 - zMin >= 2.0);
  add2FRailSpanAlongZ(entryZ2, zMax, !isCafeLoft && zMax - entryZ2 >= 2.0);

  [zMin + 0.04, zMax - 0.04].forEach((endZ) => {
    const endSpanX = wX - 0.08;
    if (effectiveRailingStyle === 'glass' || effectiveRailingStyle === 'oakGlass') {
      const isOak = effectiveRailingStyle === 'oakGlass';
      const capMat = isOak ? warmTimberRimMat : cafeTheme.style === 'classic' ? mats.bronzeTrimMat : mats.alum;
      const shoeMat = isOak ? warmTimberRimMat : mats.moldingDark;
      const shoe = new THREE.Mesh(new THREE.BoxGeometry(endSpanX, 0.065, 0.046), shoeMat);
      shoe.position.set(xMid, deckY + 0.035, endZ);
      mezGroup.add(shoe);
      const glassPane = new THREE.Mesh(
        new THREE.BoxGeometry(endSpanX - 0.04, railH - 0.08, 0.018),
        mats.glassClear
      );
      glassPane.position.set(xMid, deckY + 0.065 + (railH - 0.08) / 2, endZ);
      mezGroup.add(glassPane);
      const topCap = new THREE.Mesh(new THREE.BoxGeometry(endSpanX + 0.02, 0.036, 0.044), capMat);
      topCap.position.set(xMid, deckY + railH, endZ);
      mezGroup.add(topCap);
    } else if (effectiveRailingStyle === 'blackSteel') {
      const topBar = new THREE.Mesh(new THREE.BoxGeometry(endSpanX, 0.036, 0.042), mats.moldingDark);
      topBar.position.set(xMid, deckY + railH, endZ);
      mezGroup.add(topBar);
      const count = Math.max(4, Math.floor(endSpanX / 0.16));
      for (let i = 0; i <= count; i++) {
        const px = xMin + 0.04 + (endSpanX * i) / count;
        const p = new THREE.Mesh(new THREE.BoxGeometry(0.016, railH, 0.016), mats.moldingDark);
        p.position.set(px, deckY + railH / 2, endZ);
        mezGroup.add(p);
      }
    } else {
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

  const counterBodyMat = new THREE.MeshPhysicalMaterial({
    color: cafeTheme.counterHex,
    roughness: 0.34,
    metalness: 0.08,
    clearcoat: 0.42,
    clearcoatRoughness: 0.24,
    reflectivity: 0.62,
  });
  const counterTopMat = new THREE.MeshPhysicalMaterial({
    color: cafeTheme.counterTopHex,
    roughness: 0.14,
    metalness: 0.04,
    clearcoat: 0.88,
    clearcoatRoughness: 0.08,
    ior: 1.56,
    reflectivity: 0.9,
  });
  const themeAccentMat = new THREE.MeshPhysicalMaterial({
    color: cafeTheme.accentHex,
    roughness: 0.2,
    metalness: 0.86,
    clearcoat: 0.35,
    clearcoatRoughness: 0.15,
    reflectivity: 0.95,
  });
  const cafeChairSeatMat = new THREE.MeshStandardMaterial({
    color: cafeTheme.beanbagPalette[0]?.[0] ?? 0x334155,
    roughness: 0.85,
  });

  // --- 1F ARCHITECTURAL CAFE FLOOR TAILORED PER THEME ---
  const cafeFloorMat =
    cafeTheme.style === 'boutique'
      ? mats.birchWoodMat
      : cafeTheme.style === 'nordic' || cafeTheme.style === 'maritime'
      ? mats.graniteHonedMat
      : cafeTheme.style === 'japandi'
      ? mats.concreteArchitectural
      : cafeTheme.style === 'loft'
      ? mats.microCementMat
      : cafeTheme.style === 'samsung'
      ? new THREE.MeshStandardMaterial({
          map: tex.terrazzoLight,
          color: 0xf8fafd,
          roughness: 0.24,
          metalness: 0.06,
        })
      : cafeTheme.style === 'naver'
      ? mats.terrazzoStone
      : mats.porcelainTileMat;

  const cafeFloor = new THREE.Mesh(new THREE.PlaneGeometry(7.72, lZ + 0.3), cafeFloorMat);
  cafeFloor.rotation.x = -Math.PI / 2;
  cafeFloor.position.set(5.05, 0.017, zMid);
  cafeFloor.receiveShadow = true;
  mezGroup.add(cafeFloor);

  if (
    cafeTheme.style === 'boutique' ||
    cafeTheme.style === 'nordic' ||
    cafeTheme.style === 'japandi' ||
    cafeTheme.style === 'maritime'
  ) {
    const rugW = Math.min(3.8, wX - 1.8);
    const rugL = Math.min(4.0, Math.max(2.6, lZ - 3.2));
    const rugMat =
      cafeTheme.style === 'nordic'
        ? new THREE.MeshStandardMaterial({ map: tex.wovenRug, color: 0x3b424c, roughness: 0.9 })
        : cafeTheme.style === 'maritime'
        ? new THREE.MeshStandardMaterial({ map: tex.wovenRug, color: 0x48566a, roughness: 0.92 })
        : cafeTheme.style === 'japandi'
        ? new THREE.MeshStandardMaterial({ map: tex.wovenRug, color: 0xe7dfd1, roughness: 0.95 })
        : mats.wovenRugMat;
    const bRug = new THREE.Mesh(new THREE.PlaneGeometry(rugW, rugL), rugMat);
    bRug.rotation.x = -Math.PI / 2;
    bRug.position.set(xMid + 0.15, 0.019, zMid + 0.45);
    bRug.receiveShadow = true;
    mezGroup.add(bRug);

    const rugBorderMat =
      cafeTheme.style === 'nordic'
        ? themeAccentMat
        : cafeTheme.style === 'maritime'
        ? mats.bronzeTrimMat
        : cafeTheme.style === 'japandi'
        ? warmTimberRimMat
        : mats.moldingChampagne;
    const bRugRim = new THREE.Mesh(new THREE.BoxGeometry(rugW + 0.08, 0.004, rugL + 0.08), rugBorderMat);
    bRugRim.position.set(xMid + 0.15, 0.0175, zMid + 0.45);
    mezGroup.add(bRugRim);

    // Fluted architectural entrance screen framing cafe entrance flank
    for (let i = 0; i < 5; i++) {
      const bar = new THREE.Mesh(
        new THREE.BoxGeometry(0.024, h1 - 0.12, 0.024),
        cafeTheme.style === 'nordic'
          ? themeAccentMat
          : cafeTheme.style === 'boutique'
          ? mats.moldingChampagne
          : cafeTheme.style === 'maritime'
          ? mats.bronzeTrimMat
          : warmTimberRimMat
      );
      bar.position.set(xMin + 0.16, (h1 - 0.12) / 2, zMin + 0.9 + i * 0.14);
      mezGroup.add(bar);
    }
  }

  // --- 1F FEATURE BACK WALL ALONG Z=9.0m (화합실 BACK WALL) ---
  const backWallMat =
    cafeTheme.style === 'naver'
      ? mats.whiteApp
      : cafeTheme.style === 'samsung'
      ? mats.whiteApp
      : cafeTheme.style === 'nordic'
      ? mats.graniteHonedMat
      : cafeTheme.style === 'boutique'
      ? mats.birchWoodMat
      : cafeTheme.style === 'maritime'
      ? mats.grcGridPanelMat
      : cafeTheme.style === 'japandi'
      ? mats.concreteArchitectural
      : cafeTheme.style === 'loft'
      ? mats.microCementMat
      : mats.wallTechWoodFadeable;

  const chevronPanel = new THREE.Mesh(new THREE.BoxGeometry(7.55, h1 - 0.08, 0.04), backWallMat);
  chevronPanel.position.set(5.05, (h1 - 0.08) / 2, zMin - 0.06);
  chevronPanel.receiveShadow = true;
  mezGroup.add(chevronPanel);

  // Theme-specific architectural back-wall relief treatments
  if (cafeTheme.style === 'naver') {
    // Naver 1784: Pure matte white back wall + slender pale ash vertical acoustic slats
    for (let sx = 1.65; sx <= 2.95; sx += 0.14) {
      const slat = new THREE.Mesh(new THREE.BoxGeometry(0.036, h1 - 0.14, 0.03), mats.ashWoodMat);
      slat.position.set(sx, (h1 - 0.14) / 2, zMin - 0.025);
      mezGroup.add(slat);
    }
    for (let sx = 7.15; sx <= 8.45; sx += 0.14) {
      const slat = new THREE.Mesh(new THREE.BoxGeometry(0.036, h1 - 0.14, 0.03), mats.ashWoodMat);
      slat.position.set(sx, (h1 - 0.14) / 2, zMin - 0.025);
      mezGroup.add(slat);
    }
  } else if (cafeTheme.style === 'samsung') {
    // Minimalist Royal Blue horizontal corporate datum + crisp silver architectural reveal lines
    const samsungDatum = new THREE.Mesh(new THREE.BoxGeometry(7.45, 0.026, 0.022), mats.samsungBlueMat);
    samsungDatum.position.set(5.05, 1.24, zMin - 0.028);
    mezGroup.add(samsungDatum);
    [2.1, 4.15, 6.55, 8.3].forEach((rx) => {
      const seam = new THREE.Mesh(new THREE.BoxGeometry(0.018, h1 - 0.16, 0.018), mats.alum);
      seam.position.set(rx, (h1 - 0.16) / 2, zMin - 0.032);
      mezGroup.add(seam);
    });
  } else if (cafeTheme.style === 'nordic') {
    // Plan 2 Yeouido Parc.1: Honed granite back wall + hairline steel architectural pilasters + razor Dancheong Red reveal
    [1.82, 4.08, 6.62, 8.34].forEach((px) => {
      const pilaster = new THREE.Mesh(new THREE.BoxGeometry(0.085, h1 - 0.14, 0.044), mats.hairlineSteelMat);
      pilaster.position.set(px, (h1 - 0.14) / 2, zMin - 0.02);
      mezGroup.add(pilaster);
    });
    const redDatum = new THREE.Mesh(new THREE.BoxGeometry(7.46, 0.024, 0.028), mats.parc1RedSteelMat);
    redDatum.position.set(5.05, h1 - 0.24, zMin - 0.022);
    mezGroup.add(redDatum);
    const upperLedge = new THREE.Mesh(new THREE.BoxGeometry(1.94, 0.018, 0.16), mats.hairlineSteelMat);
    upperLedge.position.set(3.2, 1.84, zMin + 0.05);
    mezGroup.add(upperLedge);
  } else if (cafeTheme.style === 'boutique') {
    // Plan 5 Magok LG Sciencepark: Warm Eco Birch Slat Back Wall + Illuminated Coffee Ledge
    for (let sx = 1.65; sx <= 8.42; sx += 0.16) {
      if (sx > 4.05 && sx < 6.65) continue;
      const slat = new THREE.Mesh(new THREE.BoxGeometry(0.045, h1 - 0.14, 0.032), mats.birchWoodMat);
      slat.position.set(sx, (h1 - 0.14) / 2, zMin - 0.024);
      mezGroup.add(slat);
    }
    const upperLedge = new THREE.Mesh(new THREE.BoxGeometry(1.94, 0.024, 0.16), mats.birchWoodMat);
    upperLedge.position.set(3.2, 1.84, zMin + 0.05);
    mezGroup.add(upperLedge);
    const ledgeGlow = new THREE.Mesh(new THREE.BoxGeometry(1.86, 0.01, 0.02), mats.warmLedGlow);
    ledgeGlow.position.set(3.2, 1.825, zMin + 0.09);
    mezGroup.add(ledgeGlow);
  } else if (cafeTheme.style === 'maritime') {
    // Plan 6 HD Hyundai GRC: Satin Aluminum Grid Back Wall + Restrained HD Green/Blue Slim Accent Bar
    for (let rx = 1.85; rx <= 8.45; rx += 1.1) {
      const seam = new THREE.Mesh(new THREE.BoxGeometry(0.018, h1 - 0.14, 0.026), mats.moldingDark);
      seam.position.set(rx, (h1 - 0.14) / 2, zMin - 0.028);
      mezGroup.add(seam);
    }
    const hdG = new THREE.Mesh(
      new THREE.BoxGeometry(3.5, 0.02, 0.024),
      new THREE.MeshBasicMaterial({ color: 0x008233 })
    );
    hdG.position.set(3.3, h1 - 0.22, zMin - 0.024);
    mezGroup.add(hdG);
    const hdB = new THREE.Mesh(
      new THREE.BoxGeometry(3.5, 0.02, 0.024),
      new THREE.MeshBasicMaterial({ color: 0x002e6d })
    );
    hdB.position.set(6.8, h1 - 0.22, zMin - 0.024);
    mezGroup.add(hdB);
  } else if (cafeTheme.style === 'japandi') {
    // Plan 7 Yongsan Amorepacific (David Chipperfield): Monolithic Exposed Formwork Concrete + 20mm Shadow Gap + Quiet Ash Slats
    const shadowGap = new THREE.Mesh(new THREE.BoxGeometry(7.52, 0.022, 0.044), mats.moldingDark);
    shadowGap.position.set(5.05, h1 - 0.1, zMin - 0.036);
    mezGroup.add(shadowGap);
    for (let sx = 1.65; sx <= 2.95; sx += 0.16) {
      const slat = new THREE.Mesh(new THREE.BoxGeometry(0.038, h1 - 0.16, 0.028), mats.ashWoodMat);
      slat.position.set(sx, (h1 - 0.16) / 2, zMin - 0.024);
      mezGroup.add(slat);
    }
  } else if (cafeTheme.style === 'loft') {
    // Plan 8 Seongsu Creative Loft: Exposed Terracotta Brick + Matte-Black Steel I-Beam Pilasters + Industrial Rack
    [1.75, 4.05, 6.62, 8.4].forEach((px) => {
      const colSteel = new THREE.Mesh(new THREE.BoxGeometry(0.09, h1 - 0.14, 0.052), mats.moldingDark);
      colSteel.position.set(px, (h1 - 0.14) / 2, zMin - 0.02);
      mezGroup.add(colSteel);
    });
    const shelfHeader = new THREE.Mesh(new THREE.BoxGeometry(2.16, 0.038, 0.18), mats.moldingDark);
    shelfHeader.position.set(3.2, 2.08, zMin + 0.04);
    mezGroup.add(shelfHeader);
    [-1.02, 1.02].forEach((dx) => {
      const rod = new THREE.Mesh(new THREE.BoxGeometry(0.03, 0.62, 0.03), mats.moldingDark);
      rod.position.set(3.2 + dx, 1.78, zMin + 0.11);
      mezGroup.add(rod);
    });
  }

  // Cafe brand logo artwork panel centered above barista counter
  const brandWall = new THREE.Mesh(
    new THREE.BoxGeometry(2.4, 0.82, 0.025),
    new THREE.MeshBasicMaterial({ map: tex.hdCafeBrand })
  );
  brandWall.position.set(5.35, Math.min(1.88, h1 - 0.42), zMin - 0.02);
  mezGroup.add(brandWall);
  if (cafeTheme.style === 'boutique' || cafeTheme.style === 'maritime' || cafeTheme.style === 'nordic') {
    const brandFrame = new THREE.Mesh(
      new THREE.BoxGeometry(2.48, 0.89, 0.016),
      cafeTheme.style === 'maritime'
        ? mats.bronzeTrimMat
        : cafeTheme.style === 'nordic'
        ? themeAccentMat
        : mats.moldingChampagne
    );
    brandFrame.position.set(5.35, Math.min(1.88, h1 - 0.42), zMin - 0.028);
    mezGroup.add(brandFrame);
  }

  // Framed Espresso & Beverage Menu Board on right barista backwall + brass gallery picture light
  const menuY = Math.min(1.86, h1 - 0.44);
  const menuFrame = new THREE.Mesh(new THREE.BoxGeometry(1.54, 0.78, 0.024), mats.moldingDark);
  menuFrame.position.set(7.42, menuY, zMin + 0.004);
  mezGroup.add(menuFrame);
  const menuFace = new THREE.Mesh(new THREE.BoxGeometry(1.48, 0.72, 0.01), mats.cafeMenuMat);
  menuFace.position.set(7.42, menuY, zMin + 0.016);
  mezGroup.add(menuFace);
  const picLightBar = new THREE.Mesh(new THREE.BoxGeometry(0.92, 0.024, 0.08), themeAccentMat);
  picLightBar.position.set(7.42, menuY + 0.43, zMin + 0.055);
  mezGroup.add(picLightBar);
  const picLightGlow = new THREE.Mesh(new THREE.BoxGeometry(0.84, 0.008, 0.04), mats.warmLedGlow);
  picLightGlow.position.set(7.42, menuY + 0.415, zMin + 0.058);
  mezGroup.add(picLightGlow);

  // Floating mug & coffee bean display shelf with under-shelf warm LED strip & artisanal canisters
  const shelfBar = new THREE.Mesh(
    new THREE.BoxGeometry(2.2, 0.032, 0.22),
    cafeTheme.style === 'samsung'
      ? mats.brushedTitaniumMat
      : cafeTheme.style === 'nordic' || cafeTheme.style === 'maritime'
      ? mats.graniteHonedMat
      : cafeTheme.style === 'boutique'
      ? mats.birchWoodMat
      : cafeTheme.style === 'loft'
      ? mats.hairlineSteelMat
      : cafeTheme.style === 'japandi'
      ? mats.obsidianStoneMat
      : warmTimberRimMat
  );
  shelfBar.position.set(3.2, 1.48, zMin + 0.08);
  mezGroup.add(shelfBar);

  const shelfUnderLed = new THREE.Mesh(new THREE.BoxGeometry(2.08, 0.01, 0.025), mats.warmLedGlow);
  shelfUnderLed.position.set(3.2, 1.458, zMin + 0.14);
  mezGroup.add(shelfUnderLed);

  [-0.78, -0.45, -0.14, 0.22, 0.56, 0.84].forEach((ox, idx) => {
    const isCanister = idx % 2 === 1;
    const item = new THREE.Mesh(
      new THREE.CylinderGeometry(
        isCanister ? 0.056 : 0.042,
        isCanister ? 0.056 : 0.036,
        isCanister ? 0.16 : 0.095,
        12
      ),
      idx % 3 === 0 ? mats.whiteApp : idx % 3 === 1 ? themeAccentMat : mats.darkWood
    );
    item.position.set(3.2 + ox, 1.5 + (isCanister ? 0.08 : 0.048), zMin + 0.08);
    mezGroup.add(item);
    if (isCanister) {
      const lid = new THREE.Mesh(new THREE.CylinderGeometry(0.059, 0.059, 0.014, 12), mats.moldingChampagne);
      lid.position.set(3.2 + ox, 1.665, zMin + 0.08);
      mezGroup.add(lid);
    }
  });

  // Theme-distinct suspended ceiling feature & hero architecture over 1F Barista Bar
  const barLen = Math.min(5.6, Math.max(4.4, wX - 0.8));
  const barCenterX = Math.min(5.35, xMin + barLen / 2 + 0.35);
  const barZ = zMin + 0.44;
  const barH = 0.9;

  if (cafeTheme.style === 'naver') {
    // Naver 1784 Signature: Suspended Black-Steel & Birch Planter Canopy with Structured Botanical Fronds + Glass Cold-Brew Slow-Drip Tower
    const rackY = h1 - 0.32;
    const rackFrame = new THREE.Mesh(new THREE.BoxGeometry(barLen - 0.5, 0.12, 0.46), mats.moldingDark);
    rackFrame.position.set(barCenterX, rackY, barZ);
    mezGroup.add(rackFrame);
    const rackTimber = new THREE.Mesh(new THREE.BoxGeometry(barLen - 0.62, 0.09, 0.36), warmTimberRimMat);
    rackTimber.position.set(barCenterX, rackY + 0.08, barZ);
    mezGroup.add(rackTimber);
    const oliveMat = new THREE.MeshStandardMaterial({ color: 0x3b6e45, roughness: 0.68 });
    const fernMat = new THREE.MeshStandardMaterial({ color: 0x205233, roughness: 0.66 });
    for (let gx = -barLen * 0.38; gx <= barLen * 0.38; gx += 0.24) {
      const idx = Math.round((gx + 3) * 10);
      const bladeH = 0.16 + (idx % 3) * 0.04;
      const frond = new THREE.Mesh(
        new THREE.BoxGeometry(0.042, bladeH, 0.012),
        idx % 2 === 0 ? fernMat : oliveMat
      );
      frond.position.set(barCenterX + gx, rackY + 0.15, barZ + ((idx % 3) - 1) * 0.08);
      frond.rotation.z = ((idx % 3) - 1) * 0.16;
      frond.rotation.x = 0.22;
      mezGroup.add(frond);
    }

    // Artisanal Glass Cold-Brew Slow-Drip Tower placed cleanly on left edge of barista bar
    const cbX = barCenterX - barLen / 2 + 0.38;
    const cbBase = new THREE.Mesh(new THREE.BoxGeometry(0.24, 0.026, 0.22), mats.darkWood);
    cbBase.position.set(cbX, barH + 0.036, barZ - 0.04);
    mezGroup.add(cbBase);
    [-0.085, 0.085].forEach((px) => {
      const rod = new THREE.Mesh(new THREE.CylinderGeometry(0.008, 0.008, 0.46, 8), mats.moldingChampagne);
      rod.position.set(cbX + px, barH + 0.27, barZ - 0.04);
      mezGroup.add(rod);
    });
    const cbCrown = new THREE.Mesh(new THREE.BoxGeometry(0.22, 0.018, 0.18), mats.darkWood);
    cbCrown.position.set(cbX, barH + 0.5, barZ - 0.04);
    mezGroup.add(cbCrown);
    // Upper ice-water orb + mid helical coil + lower coffee carafe
    const iceOrb = new THREE.Mesh(new THREE.SphereGeometry(0.056, 14, 12), mats.glassClear);
    iceOrb.position.set(cbX, barH + 0.43, barZ - 0.04);
    mezGroup.add(iceOrb);
    const groundsBulb = new THREE.Mesh(
      new THREE.CylinderGeometry(0.038, 0.024, 0.11, 12),
      new THREE.MeshStandardMaterial({ color: 0x3b1e0a, roughness: 0.45 })
    );
    groundsBulb.position.set(cbX, barH + 0.29, barZ - 0.04);
    mezGroup.add(groundsBulb);
    const cbCarafe = new THREE.Mesh(new THREE.CylinderGeometry(0.044, 0.062, 0.15, 14), mats.glassClear);
    cbCarafe.position.set(cbX, barH + 0.125, barZ - 0.04);
    mezGroup.add(cbCarafe);
    const cbLiquid = new THREE.Mesh(
      new THREE.CylinderGeometry(0.048, 0.056, 0.075, 12),
      new THREE.MeshStandardMaterial({ color: 0x261207, roughness: 0.2 })
    );
    cbLiquid.position.set(cbX, barH + 0.088, barZ - 0.04);
    mezGroup.add(cbLiquid);
  } else if (cafeTheme.style === 'nordic') {
    // Plan 2 Yeouido Parc.1 Signature: Gunmetal Hairline Steel Linear Canopy + Dancheong Red Reveal + Architectural Linear Pendants
    const canopyY = h1 - 0.15;
    const canopyFrame = new THREE.Mesh(new THREE.BoxGeometry(barLen - 0.34, 0.042, 0.48), mats.hairlineSteelMat);
    canopyFrame.position.set(barCenterX, canopyY, barZ);
    mezGroup.add(canopyFrame);
    const redRim = new THREE.Mesh(new THREE.BoxGeometry(barLen - 0.28, 0.016, 0.52), mats.parc1RedSteelMat);
    redRim.position.set(barCenterX, canopyY - 0.026, barZ);
    mezGroup.add(redRim);
    const linearGlow = new THREE.Mesh(new THREE.BoxGeometry(barLen - 0.52, 0.014, 0.06), mats.warmLedGlow);
    linearGlow.position.set(barCenterX, canopyY - 0.038, barZ + 0.06);
    mezGroup.add(linearGlow);
  } else if (cafeTheme.style === 'samsung') {
    // Samsung R&D Signature: Ultra-Clean Pearl-White Flush Barrisol Panel + Silver Trim + Minimalist Tablet Kiosk
    const finFrame = new THREE.Mesh(
      new THREE.BoxGeometry(barLen - 0.3, 0.036, 0.54),
      mats.whiteApp
    );
    finFrame.position.set(barCenterX, h1 - 0.17, barZ);
    mezGroup.add(finFrame);
    const finBezel = new THREE.Mesh(
      new THREE.BoxGeometry(barLen - 0.26, 0.014, 0.57),
      mats.alum
    );
    finBezel.position.set(barCenterX, h1 - 0.184, barZ);
    mezGroup.add(finBezel);
    const finLed = new THREE.Mesh(
      new THREE.BoxGeometry(barLen - 0.48, 0.014, 0.44),
      warmAccentLedMat
    );
    finLed.position.set(barCenterX, h1 - 0.196, barZ);
    mezGroup.add(finLed);

    // Interactive Self-Order Digital Tablet Stand on Right Edge of Barista Counter
    const kioskX = barCenterX + barLen / 2 - 0.32;
    const tabletStand = new THREE.Mesh(new THREE.CylinderGeometry(0.025, 0.065, 0.24, 12), mats.alum);
    tabletStand.position.set(kioskX, barH + 0.14, barZ + 0.14);
    mezGroup.add(tabletStand);
    const tabletBody = new THREE.Mesh(new THREE.BoxGeometry(0.28, 0.36, 0.024), mats.alum);
    tabletBody.rotation.x = -0.26;
    tabletBody.position.set(kioskX, barH + 0.32, barZ + 0.16);
    mezGroup.add(tabletBody);
    const tabletScr = new THREE.Mesh(new THREE.PlaneGeometry(0.24, 0.32), mats.smartKioskPortraitScreen);
    tabletScr.rotation.x = -0.26;
    tabletScr.position.set(kioskX, barH + 0.32, barZ + 0.173);
    mezGroup.add(tabletScr);
  } else if (cafeTheme.style === 'boutique') {
    // Plan 5 Magok LG Sciencepark Signature: Warm Birch Acoustic Slat Canopy + Soft Opal Globes
    const bCanopy = new THREE.Mesh(
      new THREE.BoxGeometry(barLen - 0.32, 0.048, 0.5),
      mats.birchWoodMat
    );
    bCanopy.position.set(barCenterX, h1 - 0.14, barZ);
    mezGroup.add(bCanopy);
    [-barLen * 0.28, 0, barLen * 0.28].forEach((px) => {
      const stem = new THREE.Mesh(new THREE.CylinderGeometry(0.007, 0.007, 0.22, 8), mats.alum);
      stem.position.set(barCenterX + px, h1 - 0.27, barZ + 0.06);
      mezGroup.add(stem);
      const opal = new THREE.Mesh(new THREE.SphereGeometry(0.088, 16, 12), mats.warmLedGlow);
      opal.position.set(barCenterX + px, h1 - 0.42, barZ + 0.06);
      mezGroup.add(opal);
    });
  } else if (cafeTheme.style === 'maritime') {
    // Plan 6 HD Hyundai GRC Communication Deck Signature: Natural Oak Louvered Bar Canopy + Crisp Linear Bar Light
    const mCanopy = new THREE.Mesh(new THREE.BoxGeometry(barLen - 0.34, 0.046, 0.52), warmTimberRimMat);
    mCanopy.position.set(barCenterX, h1 - 0.15, barZ);
    mezGroup.add(mCanopy);
    for (let lx = -barLen * 0.42; lx <= barLen * 0.42; lx += 0.22) {
      const louver = new THREE.Mesh(new THREE.BoxGeometry(0.026, 0.052, 0.48), warmTimberRimMat);
      louver.position.set(barCenterX + lx, h1 - 0.185, barZ);
      mezGroup.add(louver);
    }
    const barLineLed = new THREE.Mesh(new THREE.BoxGeometry(barLen - 0.56, 0.014, 0.048), mats.warmLedGlow);
    barLineLed.position.set(barCenterX, h1 - 0.215, barZ + 0.06);
    mezGroup.add(barLineLed);
  } else if (cafeTheme.style === 'japandi') {
    // Plan 7 Yongsan Amorepacific Signature: Quiet Exposed Concrete & Pale Ash Canopy + Ceramic Tea Station (No Shoji!)
    const aCanopy = new THREE.Mesh(new THREE.BoxGeometry(barLen - 0.36, 0.042, 0.48), mats.ashWoodMat);
    aCanopy.position.set(barCenterX, h1 - 0.16, barZ);
    mezGroup.add(aCanopy);
    const aGlow = new THREE.Mesh(new THREE.BoxGeometry(barLen - 0.48, 0.014, 0.06), mats.warmLedGlow);
    aGlow.position.set(barCenterX, h1 - 0.184, barZ + 0.06);
    mezGroup.add(aGlow);
    // Minimalist Ceramic Tea & Hand-Drip Station on left edge of basalt monolithic counter
    const teaX = barCenterX - barLen / 2 + 0.42;
    const teaTray = new THREE.Mesh(new THREE.BoxGeometry(0.38, 0.018, 0.26), mats.ashWoodMat);
    teaTray.position.set(teaX, barH + 0.032, barZ + 0.06);
    mezGroup.add(teaTray);
    const chawan = new THREE.Mesh(new THREE.CylinderGeometry(0.056, 0.038, 0.068, 16), mats.obsidianStoneMat);
    chawan.position.set(teaX - 0.08, barH + 0.072, barZ + 0.06);
    mezGroup.add(chawan);
    const ceramicVase = new THREE.Mesh(new THREE.CylinderGeometry(0.038, 0.058, 0.16, 16), mats.whiteApp);
    ceramicVase.position.set(teaX + 0.1, barH + 0.11, barZ + 0.04);
    mezGroup.add(ceramicVase);
  } else if (cafeTheme.style === 'loft') {
    // Plan 8 Seongsu Creative Loft Signature: Matte-Black Steel Gantry + Directional Spots + Copper Bean Silo
    const gantry = new THREE.Mesh(new THREE.BoxGeometry(barLen - 0.36, 0.055, 0.46), mats.moldingDark);
    gantry.position.set(barCenterX, h1 - 0.24, barZ + 0.04);
    mezGroup.add(gantry);
    const oakRackPlank = new THREE.Mesh(new THREE.BoxGeometry(barLen - 0.44, 0.026, 0.38), warmTimberRimMat);
    oakRackPlank.position.set(barCenterX, h1 - 0.27, barZ + 0.04);
    mezGroup.add(oakRackPlank);
    [-barLen * 0.38, barLen * 0.38].forEach((rx) => {
      [-0.18, 0.18].forEach((rz) => {
        const hanger = new THREE.Mesh(new THREE.BoxGeometry(0.024, 0.24, 0.024), mats.moldingDark);
        hanger.position.set(barCenterX + rx, h1 - 0.12, barZ + 0.04 + rz);
        mezGroup.add(hanger);
      });
    });
    [-barLen * 0.28, 0, barLen * 0.28].forEach((px) => {
      const neck = new THREE.Mesh(new THREE.CylinderGeometry(0.016, 0.022, 0.12, 10), mats.moldingDark);
      neck.position.set(barCenterX + px, h1 - 0.31, barZ + 0.06);
      mezGroup.add(neck);
      const cage = new THREE.Mesh(new THREE.TorusGeometry(0.11, 0.008, 6, 16), mats.moldingDark);
      cage.rotation.x = Math.PI / 2;
      cage.position.set(barCenterX + px, h1 - 0.38, barZ + 0.06);
      mezGroup.add(cage);
      const bulb = new THREE.Mesh(new THREE.SphereGeometry(0.052, 12, 10), mats.warmLedGlow);
      bulb.scale.set(0.86, 1.25, 0.86);
      bulb.position.set(barCenterX + px, h1 - 0.38, barZ + 0.06);
      mezGroup.add(bulb);
    });
    // Artisanal Copper-Drum Coffee Roaster Silo on left corner of barista counter
    const siloX = barCenterX - barLen / 2 + 0.38;
    const siloDrum = new THREE.Mesh(new THREE.CylinderGeometry(0.11, 0.11, 0.32, 16), themeAccentMat);
    siloDrum.position.set(siloX, barH + 0.18, barZ - 0.04);
    mezGroup.add(siloDrum);
    const siloCap = new THREE.Mesh(new THREE.ConeGeometry(0.12, 0.09, 16), mats.moldingDark);
    siloCap.position.set(siloX, barH + 0.38, barZ - 0.04);
    mezGroup.add(siloCap);
  } else {
    // Classic Gallery Signature: Warm Champagne-Brass Bar Pendant Rail & Linear Downwash + 3 Brass-Ringed Opal Drops
    const gRail = new THREE.Mesh(new THREE.BoxGeometry(barLen - 0.45, 0.042, 0.085), themeAccentMat);
    gRail.position.set(barCenterX, h1 - 0.26, barZ + 0.06);
    mezGroup.add(gRail);
    const gGlow = new THREE.Mesh(new THREE.BoxGeometry(barLen - 0.55, 0.014, 0.055), warmAccentLedMat);
    gGlow.position.set(barCenterX, h1 - 0.284, barZ + 0.06);
    mezGroup.add(gGlow);
    [-barLen * 0.28, 0, barLen * 0.28].forEach((px) => {
      const ring = new THREE.Mesh(new THREE.TorusGeometry(0.075, 0.008, 8, 20), themeAccentMat);
      ring.rotation.x = Math.PI / 2;
      ring.position.set(barCenterX + px, h1 - 0.38, barZ + 0.06);
      mezGroup.add(ring);
      const orb = new THREE.Mesh(new THREE.SphereGeometry(0.065, 14, 12), mats.warmLedGlow);
      orb.position.set(barCenterX + px, h1 - 0.38, barZ + 0.06);
      mezGroup.add(orb);
    });
  }

  // --- 1F BARISTA & PANTRY COUNTER (Matched to cafeTheme.barTopMaterial & 8 Flagship Offices) ---
  const actualCounterBodyMat =
    cafeTheme.style === 'samsung'
      ? mats.whiteApp
      : cafeTheme.style === 'naver'
      ? mats.ashWoodMat
      : cafeTheme.style === 'nordic' || cafeTheme.style === 'maritime'
      ? mats.graniteHonedMat
      : cafeTheme.style === 'boutique'
      ? mats.birchWoodMat
      : cafeTheme.style === 'japandi'
      ? mats.obsidianStoneMat
      : cafeTheme.style === 'loft'
      ? mats.hairlineSteelMat
      : counterBodyMat;
  const counterBody = new THREE.Mesh(
    new THREE.BoxGeometry(barLen, barH - 0.05, 0.68),
    actualCounterBodyMat
  );
  counterBody.position.set(barCenterX, (barH - 0.05) / 2, barZ);
  counterBody.castShadow = true;
  counterBody.receiveShadow = true;
  mezGroup.add(counterBody);

  // Architectural vertical fluted ribs along front face (omitted on monolithic Samsung Corian, Amore Basalt, and Seongsu Stainless Showroom Bar)
  if (
    cafeTheme.style !== 'samsung' &&
    cafeTheme.style !== 'japandi' &&
    cafeTheme.style !== 'loft'
  ) {
    const ribStep = 0.14;
    const ribCount = Math.floor(barLen / ribStep);
    for (let r = 0; r < ribCount; r++) {
      const rx = barCenterX - barLen / 2 + 0.1 + r * ribStep;
      const rib = new THREE.Mesh(
        new THREE.BoxGeometry(0.036, barH - 0.16, 0.02),
        cafeTheme.style === 'nordic'
          ? mats.hairlineSteelMat
          : cafeTheme.style === 'boutique'
          ? mats.birchWoodMat
          : warmTimberRimMat
      );
      rib.position.set(rx, (barH - 0.04) / 2 + 0.02, barZ + 0.346);
      mezGroup.add(rib);
    }
  } else if (cafeTheme.style === 'samsung') {
    // Sleek horizontal silver datum & hairline Samsung Royal Blue corporate accent on white Corian bar
    const techBand = new THREE.Mesh(new THREE.BoxGeometry(barLen - 0.1, 0.018, 0.02), mats.alum);
    techBand.position.set(barCenterX, barH * 0.52, barZ + 0.348);
    mezGroup.add(techBand);
    const blueBand = new THREE.Mesh(new THREE.BoxGeometry(barLen - 0.12, 0.016, 0.018), mats.samsungBlueMat);
    blueBand.position.set(barCenterX, barH * 0.495, barZ + 0.349);
    mezGroup.add(blueBand);
  } else if (cafeTheme.style === 'loft') {
    // Plan 8 Seongsu Monolithic Hairline Stainless Showroom Bar: clean vertical hairline panel seams
    [-barLen * 0.25, 0, barLen * 0.25].forEach((sx) => {
      const seam = new THREE.Mesh(new THREE.BoxGeometry(0.008, barH - 0.06, 0.01), mats.moldingDark);
      seam.position.set(barCenterX + sx, (barH - 0.05) / 2, barZ + 0.343);
      mezGroup.add(seam);
    });
  }

  // Metallic toe-kick reveal + under-counter warm/daylight LED strip
  const toeKick = new THREE.Mesh(
    new THREE.BoxGeometry(barLen - 0.06, 0.08, 0.64),
    cafeTheme.style === 'samsung' || cafeTheme.style === 'maritime'
      ? mats.alum
      : cafeTheme.style === 'nordic'
      ? mats.parc1RedSteelMat
      : cafeTheme.style === 'loft' || cafeTheme.style === 'japandi'
      ? mats.moldingDark
      : themeAccentMat
  );
  toeKick.position.set(barCenterX, 0.04, barZ + 0.03);
  mezGroup.add(toeKick);

  const counterUnderLed = new THREE.Mesh(
    new THREE.BoxGeometry(barLen - 0.16, 0.012, 0.015),
    warmAccentLedMat
  );
  counterUnderLed.position.set(barCenterX, barH - 0.035, barZ + 0.36);
  mezGroup.add(counterUnderLed);

  // Countertop material driven directly by cafeTheme.barTopMaterial
  const actualCounterTopMat =
    cafeTheme.barTopMaterial === 'stainless'
      ? mats.hairlineSteelMat
      : cafeTheme.barTopMaterial === 'basalt'
      ? mats.obsidianStoneMat
      : cafeTheme.barTopMaterial === 'terrazzo'
      ? mats.terrazzoStone
      : cafeTheme.barTopMaterial === 'corian'
      ? counterTopMat
      : cafeTheme.style === 'nordic' || cafeTheme.style === 'maritime'
      ? mats.graniteHonedMat
      : mats.porcelainTileMat;
  const quartzTop = new THREE.Mesh(
    new THREE.BoxGeometry(barLen + 0.06, 0.048, 0.76),
    actualCounterTopMat
  );
  quartzTop.position.set(barCenterX, barH, barZ);
  quartzTop.castShadow = true;
  quartzTop.receiveShadow = true;
  mezGroup.add(quartzTop);

  if (cafeTheme.style === 'japandi' || cafeTheme.style === 'loft' || cafeTheme.style === 'nordic') {
    // Mitered monolithic waterfall side cheeks (Basalt / Hairline Steel / Honed Granite)
    const waterfallMat =
      cafeTheme.style === 'japandi'
        ? mats.obsidianStoneMat
        : cafeTheme.style === 'loft'
        ? mats.hairlineSteelMat
        : mats.graniteHonedMat;
    [-1, 1].forEach((side) => {
      const cheek = new THREE.Mesh(new THREE.BoxGeometry(0.056, barH + 0.024, 0.76), waterfallMat);
      cheek.position.set(barCenterX + side * (barLen / 2 + 0.028), (barH + 0.024) / 2, barZ);
      cheek.castShadow = true;
      mezGroup.add(cheek);
    });
  }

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

  // Dual pressure gauge dials with brushed-brass bezels + centered maker badge on fascia
  [-0.27, 0.27].forEach((dx) => {
    const bezel = new THREE.Mesh(new THREE.TorusGeometry(0.032, 0.004, 6, 14), mats.moldingChampagne);
    bezel.position.set(espX + dx, barH + 0.35, barZ + 0.233);
    mezGroup.add(bezel);
    const dial = new THREE.Mesh(new THREE.CylinderGeometry(0.03, 0.03, 0.012, 14), mats.whiteApp);
    dial.rotation.x = Math.PI / 2;
    dial.position.set(espX + dx, barH + 0.35, barZ + 0.23);
    mezGroup.add(dial);
  });
  const espBadge = new THREE.Mesh(new THREE.BoxGeometry(0.16, 0.028, 0.008), mats.moldingChampagne);
  espBadge.position.set(espX, barH + 0.36, barZ + 0.228);
  mezGroup.add(espBadge);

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

  // Dual chrome group heads, walnut portafilter handles, double spouts, steam wands & shot cups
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

    [-0.012, 0.012].forEach((sx) => {
      const spout = new THREE.Mesh(new THREE.CylinderGeometry(0.004, 0.003, 0.028, 6), mats.chrome);
      spout.position.set(espX + gx + sx, barH + 0.165, barZ + 0.215);
      mezGroup.add(spout);
    });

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
  for (let gx = -0.28; gx <= 0.28; gx += 0.07) {
    const grate = new THREE.Mesh(new THREE.BoxGeometry(0.012, 0.006, 0.14), mats.chrome);
    grate.position.set(espX + gx, barH + 0.062, barZ + 0.21);
    mezGroup.add(grate);
  }

  // Stainless latte-art steaming pitcher + walnut espresso knockbox + barista tamper
  const pitcher = new THREE.Mesh(new THREE.CylinderGeometry(0.036, 0.044, 0.11, 14), mats.chrome);
  pitcher.position.set(espX + 0.44, barH + 0.08, barZ + 0.16);
  mezGroup.add(pitcher);
  const knockbox = new THREE.Mesh(new THREE.BoxGeometry(0.14, 0.095, 0.15), mats.darkWood);
  knockbox.position.set(espX + 0.56, barH + 0.072, barZ + 0.17);
  mezGroup.add(knockbox);
  const tamperBase = new THREE.Mesh(new THREE.CylinderGeometry(0.028, 0.028, 0.018, 12), mats.chrome);
  tamperBase.position.set(espX + 0.46, barH + 0.034, barZ + 0.26);
  mezGroup.add(tamperBase);
  const tamperKnob = new THREE.Mesh(new THREE.SphereGeometry(0.022, 10, 8), mats.darkWood);
  tamperKnob.position.set(espX + 0.46, barH + 0.068, barZ + 0.26);
  mezGroup.add(tamperKnob);

  // Conical Burr Coffee Grinder + Clear Bean Hopper + Artisanal Syrup Bottles w/ Pump Nozzles
  const grindX = espX + 0.68;
  const grindBase = new THREE.Mesh(new THREE.BoxGeometry(0.18, 0.3, 0.24), mats.moldingDark);
  grindBase.position.set(grindX, barH + 0.17, barZ - 0.04);
  mezGroup.add(grindBase);
  const beanHopper = new THREE.Mesh(
    new THREE.CylinderGeometry(0.11, 0.048, 0.21, 16),
    new THREE.MeshStandardMaterial({ color: 0x451a03, roughness: 0.32 })
  );
  beanHopper.position.set(grindX, barH + 0.425, barZ - 0.04);
  mezGroup.add(beanHopper);
  const hopperLid = new THREE.Mesh(new THREE.CylinderGeometry(0.114, 0.114, 0.016, 16), mats.moldingDark);
  hopperLid.position.set(grindX, barH + 0.534, barZ - 0.04);
  mezGroup.add(hopperLid);

  // 3 Artisanal Syrup Bottles (Vanilla, Caramel, Hazelnut) with metallic pump heads
  [0xd97706, 0x92400e, 0xfef3c7].forEach((sHex, idx) => {
    const bx = grindX + 0.22 + idx * 0.082;
    const btl = new THREE.Mesh(
      new THREE.CylinderGeometry(0.032, 0.036, 0.23, 12),
      new THREE.MeshStandardMaterial({ color: sHex, roughness: 0.2 })
    );
    btl.position.set(bx, barH + 0.14, barZ - 0.17);
    mezGroup.add(btl);
    const pump = new THREE.Mesh(new THREE.CylinderGeometry(0.008, 0.012, 0.055, 8), mats.chrome);
    pump.position.set(bx, barH + 0.28, barZ - 0.17);
    mezGroup.add(pump);
  });

  // Sleek Touchscreen Barista POS Order Terminal + NFC Card Reader in front of syrup rack
  const posX = grindX + 0.31;
  const posStand = new THREE.Mesh(new THREE.BoxGeometry(0.06, 0.11, 0.07), mats.moldingDark);
  posStand.position.set(posX, barH + 0.078, barZ + 0.17);
  mezGroup.add(posStand);
  const posScreen = new THREE.Mesh(new THREE.BoxGeometry(0.22, 0.15, 0.016), mats.moldingDark);
  posScreen.position.set(posX, barH + 0.155, barZ + 0.17);
  posScreen.rotation.x = -0.35;
  mezGroup.add(posScreen);
  const posUi = new THREE.Mesh(new THREE.BoxGeometry(0.195, 0.128, 0.006), mats.smartKioskScreen);
  posUi.position.set(posX, barH + 0.158, barZ + 0.179);
  posUi.rotation.x = -0.35;
  mezGroup.add(posUi);
  const cardReader = new THREE.Mesh(new THREE.BoxGeometry(0.07, 0.028, 0.095), mats.steelDark);
  cardReader.position.set(posX + 0.15, barH + 0.038, barZ + 0.21);
  mezGroup.add(cardReader);

  // Hand-drip V60 Pour-Over Brass & Walnut Stand + Digital Brew Timer Scale + Matte-Black Gooseneck Kettle
  const dripX = barCenterX + 0.88;
  const dripBase = new THREE.Mesh(new THREE.BoxGeometry(0.24, 0.022, 0.18), mats.darkWood);
  dripBase.position.set(dripX, barH + 0.035, barZ - 0.02);
  mezGroup.add(dripBase);
  const brewScale = new THREE.Mesh(new THREE.BoxGeometry(0.145, 0.014, 0.145), mats.moldingDark);
  brewScale.position.set(dripX, barH + 0.052, barZ - 0.02);
  mezGroup.add(brewScale);
  const scaleLed = new THREE.Mesh(
    new THREE.BoxGeometry(0.068, 0.004, 0.018),
    new THREE.MeshBasicMaterial({ color: 0x38bdf8 })
  );
  scaleLed.position.set(dripX, barH + 0.06, barZ + 0.035);
  mezGroup.add(scaleLed);
  const dripPost = new THREE.Mesh(new THREE.CylinderGeometry(0.009, 0.009, 0.24, 8), themeAccentMat);
  dripPost.position.set(dripX - 0.08, barH + 0.16, barZ - 0.02);
  mezGroup.add(dripPost);
  const dripRing = new THREE.Mesh(new THREE.TorusGeometry(0.052, 0.007, 6, 16), themeAccentMat);
  dripRing.rotation.x = Math.PI / 2;
  dripRing.position.set(dripX, barH + 0.22, barZ - 0.02);
  mezGroup.add(dripRing);
  const dripCone = new THREE.Mesh(new THREE.CylinderGeometry(0.056, 0.016, 0.075, 14), mats.whiteApp);
  dripCone.position.set(dripX, barH + 0.24, barZ - 0.02);
  mezGroup.add(dripCone);
  const serverCarafe = new THREE.Mesh(new THREE.CylinderGeometry(0.042, 0.062, 0.12, 14), mats.glassClear);
  serverCarafe.position.set(dripX, barH + 0.118, barZ - 0.02);
  mezGroup.add(serverCarafe);

  // Fellow Stagg-style matte-black gooseneck pour-over electric kettle & digital brew scale
  const kettleX = dripX + 0.25;
  const kettleDock = new THREE.Mesh(new THREE.BoxGeometry(0.15, 0.018, 0.15), mats.moldingDark);
  kettleDock.position.set(kettleX, barH + 0.033, barZ - 0.03);
  mezGroup.add(kettleDock);
  const kettleBody = new THREE.Mesh(new THREE.CylinderGeometry(0.048, 0.058, 0.135, 14), mats.moldingDark);
  kettleBody.position.set(kettleX, barH + 0.11, barZ - 0.03);
  mezGroup.add(kettleBody);
  const kettleLidKnob = new THREE.Mesh(new THREE.CylinderGeometry(0.014, 0.014, 0.016, 10), mats.darkWood);
  kettleLidKnob.position.set(kettleX, barH + 0.186, barZ - 0.03);
  mezGroup.add(kettleLidKnob);
  const gooseCurve = new THREE.CatmullRomCurve3([
    new THREE.Vector3(kettleX - 0.052, barH + 0.065, barZ - 0.03),
    new THREE.Vector3(kettleX - 0.092, barH + 0.115, barZ - 0.03),
    new THREE.Vector3(kettleX - 0.108, barH + 0.17, barZ - 0.03),
  ]);
  mezGroup.add(new THREE.Mesh(new THREE.TubeGeometry(gooseCurve, 10, 0.006, 6, false), mats.moldingDark));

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

  // Porcelain cake pedestals + croissants & berry tarts on upper shelf + cold-brew bottles on lower shelf
  const pastryMat = new THREE.MeshStandardMaterial({ color: 0xd99142, roughness: 0.72 });
  const berryMat = new THREE.MeshStandardMaterial({ color: 0xbe123c, roughness: 0.42 });
  const coldBrewMat = new THREE.MeshStandardMaterial({ color: 0x3b1d0c, roughness: 0.2 });
  [-0.28, -0.09, 0.1, 0.28].forEach((px, idx) => {
    const standDisc = new THREE.Mesh(new THREE.CylinderGeometry(0.072, 0.062, 0.01, 14), mats.whiteApp);
    standDisc.position.set(caseX + px, barH + 0.252, barZ + 0.02);
    mezGroup.add(standDisc);
    if (idx % 2 === 0) {
      const crois = new THREE.Mesh(
        new THREE.TorusGeometry(0.036, 0.017, 8, 12, Math.PI * 1.15),
        pastryMat
      );
      crois.rotation.x = Math.PI / 2;
      crois.rotation.z = 0.35;
      crois.position.set(caseX + px, barH + 0.275, barZ + 0.02);
      mezGroup.add(crois);
    } else {
      const tartBase = new THREE.Mesh(new THREE.CylinderGeometry(0.046, 0.04, 0.028, 14), pastryMat);
      tartBase.position.set(caseX + px, barH + 0.272, barZ + 0.02);
      mezGroup.add(tartBase);
      const berryTop = new THREE.Mesh(new THREE.SphereGeometry(0.034, 10, 8), berryMat);
      berryTop.scale.set(1.0, 0.55, 1.0);
      berryTop.position.set(caseX + px, barH + 0.292, barZ + 0.02);
      mezGroup.add(berryTop);
    }

    const bottle = new THREE.Mesh(new THREE.CylinderGeometry(0.03, 0.034, 0.15, 12), coldBrewMat);
    bottle.position.set(caseX + px, barH + 0.135, barZ + 0.04);
    mezGroup.add(bottle);
    const label = new THREE.Mesh(new THREE.CylinderGeometry(0.033, 0.034, 0.055, 12), mats.whiteApp);
    label.position.set(caseX + px, barH + 0.13, barZ + 0.04);
    mezGroup.add(label);
    const cap = new THREE.Mesh(new THREE.CylinderGeometry(0.015, 0.016, 0.022, 8), mats.moldingDark);
    cap.position.set(caseX + px, barH + 0.22, barZ + 0.04);
    mezGroup.add(cap);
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
  const mixerLever = new THREE.Mesh(new THREE.CylinderGeometry(0.006, 0.006, 0.07, 6), mats.chrome);
  mixerLever.rotation.z = -Math.PI / 3;
  mixerLever.position.set(sinkX + 0.04, barH + 0.08, barZ - 0.22);
  mezGroup.add(mixerLever);
  const soapBottle = new THREE.Mesh(new THREE.CylinderGeometry(0.032, 0.035, 0.13, 10), mats.moldingDark);
  soapBottle.position.set(sinkX - 0.22, barH + 0.085, barZ - 0.22);
  mezGroup.add(soapBottle);
  const soapPump = new THREE.Mesh(new THREE.CylinderGeometry(0.006, 0.006, 0.045, 8), mats.moldingChampagne);
  soapPump.position.set(sinkX - 0.22, barH + 0.17, barZ - 0.22);
  mezGroup.add(soapPump);

  // Cup & Lid Vertical Organizer Dispenser Tower beside sink
  const cupTowerX = sinkX + 0.48;
  const cupTower = new THREE.Mesh(new THREE.BoxGeometry(0.18, 0.28, 0.2), mats.moldingDark);
  cupTower.position.set(cupTowerX, barH + 0.164, barZ - 0.14);
  mezGroup.add(cupTower);
  [-0.045, 0.045].forEach((ox, cIdx) => {
    const cupStack = new THREE.Mesh(
      new THREE.CylinderGeometry(0.038, 0.032, 0.18, 12),
      cIdx === 0 ? mats.whiteApp : mats.darkWood
    );
    cupStack.position.set(cupTowerX + ox, barH + 0.31, barZ - 0.14);
    mezGroup.add(cupStack);
  });

  // 4) Standing Water Purifier (정수기) & Illuminated Stocked Glass Beverage Showcase Fridge
  mezGroup.add(createWaterPurifier(mats, barCenterX + barLen / 2 + 0.32, barZ, 0, 'standing'));

  const fridgeX = barCenterX - barLen / 2 - 0.42;
  const fridgeGrp = new THREE.Group();
  fridgeGrp.position.set(fridgeX, 0, barZ);

  // Outer chassis + recessed illuminated interior cavity
  const fridgeBack = new THREE.Mesh(new THREE.BoxGeometry(0.66, 1.74, 0.18), mats.steelDark);
  fridgeBack.position.set(0, 0.87, -0.22);
  fridgeBack.castShadow = true;
  fridgeGrp.add(fridgeBack);
  [-0.31, 0.31].forEach((sx) => {
    const fSide = new THREE.Mesh(new THREE.BoxGeometry(0.04, 1.74, 0.62), mats.steelDark);
    fSide.position.set(sx, 0.87, 0);
    fridgeGrp.add(fSide);
  });
  const fTop = new THREE.Mesh(new THREE.BoxGeometry(0.66, 0.14, 0.62), mats.steelDark);
  fTop.position.set(0, 1.67, 0);
  fridgeGrp.add(fTop);
  const fBase = new THREE.Mesh(new THREE.BoxGeometry(0.66, 0.22, 0.62), mats.steelDark);
  fBase.position.set(0, 0.11, 0);
  fridgeGrp.add(fBase);
  const fLight = new THREE.Mesh(new THREE.BoxGeometry(0.54, 0.025, 0.06), mats.warmLedGlow);
  fLight.position.set(0, 1.585, 0.22);
  fridgeGrp.add(fLight);

  // 3 lit beverage shelves stocked with cold-brew bottles & sparkling craft cans
  const drinkMats = [mats.binderBlue, mats.orangeBox, mats.leafGreen, mats.whiteApp];
  [0.48, 0.86, 1.24].forEach((sy, sIdx) => {
    const shelf = new THREE.Mesh(new THREE.BoxGeometry(0.56, 0.016, 0.42), mats.alum);
    shelf.position.set(0, sy, 0.04);
    fridgeGrp.add(shelf);
    for (let b = 0; b < 4; b++) {
      const bx = -0.195 + b * 0.13;
      const isBottle = sIdx === 0 || b % 2 === 0;
      const dMat = drinkMats[(sIdx + b) % drinkMats.length];
      const item = new THREE.Mesh(
        new THREE.CylinderGeometry(isBottle ? 0.028 : 0.03, 0.03, isBottle ? 0.19 : 0.13, 10),
        dMat
      );
      item.position.set(bx, sy + (isBottle ? 0.105 : 0.075), 0.12);
      fridgeGrp.add(item);
      if (isBottle) {
        const cap = new THREE.Mesh(new THREE.CylinderGeometry(0.014, 0.016, 0.032, 8), mats.steelDark);
        cap.position.set(bx, sy + 0.215, 0.12);
        fridgeGrp.add(cap);
      }
    }
  });

  // Frameless crystal-clear showcase door + vertical brushed handle
  const fridgeGlass = new THREE.Mesh(new THREE.BoxGeometry(0.56, 1.38, 0.024), mats.glassClear);
  fridgeGlass.position.set(0, 0.91, 0.305);
  fridgeGrp.add(fridgeGlass);
  const fridgeHandle = new THREE.Mesh(new THREE.CylinderGeometry(0.01, 0.01, 0.48, 8), mats.chrome);
  fridgeHandle.position.set(0.24, 1.02, 0.345);
  fridgeGrp.add(fridgeHandle);
  mezGroup.add(fridgeGrp);

  // --- 1F WINDOW-SIDE HIGH BAR COUNTER + SCULPTED CURVED-SHELL BAR STOOLS (Along +X Exterior Window) ---
  const highBarLen = Math.max(2.6, lZ - 2.3);
  const highBarZ = zMid + 0.45;
  const highBarX = 8.46;
  const highBarTop = new THREE.Mesh(
    new THREE.BoxGeometry(0.46, 0.045, highBarLen),
    cafeTheme.style === 'nordic' || cafeTheme.style === 'maritime'
      ? mats.graniteHonedMat
      : cafeTheme.style === 'boutique'
      ? mats.birchWoodMat
      : cafeTheme.style === 'loft'
      ? mats.hairlineSteelMat
      : cafeTheme.style === 'japandi'
      ? mats.obsidianStoneMat
      : warmTimberRimMat
  );
  highBarTop.position.set(highBarX, 1.02, highBarZ);
  highBarTop.castShadow = true;
  mezGroup.add(highBarTop);
  // Subtle underside steel brackets anchoring bar counter
  [-highBarLen * 0.38, 0, highBarLen * 0.38].forEach((bz) => {
    const brk = new THREE.Mesh(new THREE.BoxGeometry(0.36, 0.04, 0.045), mats.moldingDark);
    brk.position.set(highBarX + 0.03, 0.975, highBarZ + bz);
    mezGroup.add(brk);
  });

  const stoolCount = Math.max(3, Math.floor(highBarLen / 1.05));
  const stoolBackCurve = new THREE.CatmullRomCurve3([
    new THREE.Vector3(-0.04, 0.85, -0.17),
    new THREE.Vector3(-0.15, 0.88, -0.11),
    new THREE.Vector3(-0.18, 0.89, 0.0),
    new THREE.Vector3(-0.15, 0.88, 0.11),
    new THREE.Vector3(-0.04, 0.85, 0.17),
  ]);
  for (let s = 0; s < stoolCount; s++) {
    const sz =
      highBarZ - highBarLen / 2 + 0.55 + ((highBarLen - 1.1) * s) / Math.max(1, stoolCount - 1);
    const sg = new THREE.Group();
    sg.position.set(highBarX - 0.44, 0, sz);

    // Timber under-pan + plush rounded seat cushion
    const pan = new THREE.Mesh(new THREE.CylinderGeometry(0.185, 0.17, 0.02, 18), warmTimberRimMat);
    pan.position.y = 0.695;
    sg.add(pan);
    const stoolSeat = new THREE.Mesh(
      new THREE.CylinderGeometry(0.18, 0.18, 0.044, 18),
      cafeChairSeatMat
    );
    stoolSeat.position.y = 0.728;
    stoolSeat.castShadow = true;
    sg.add(stoolSeat);

    // Sculpted curved bentwood horseshoe lumbar cradle + twin chrome uprights
    const backArc = new THREE.Mesh(
      new THREE.TubeGeometry(stoolBackCurve, 16, 0.022, 8, false),
      warmTimberRimMat
    );
    backArc.castShadow = true;
    sg.add(backArc);
    [-0.1, 0.1].forEach((uz) => {
      const up = new THREE.Mesh(new THREE.CylinderGeometry(0.01, 0.01, 0.18, 8), mats.moldingDark);
      up.position.set(-0.15, 0.79, uz);
      up.rotation.z = 0.12;
      sg.add(up);
    });

    // Tapered central pedestal + weighted floor disc + satin-brass swivel ring & footrest hoop
    const stoolStem = new THREE.Mesh(
      new THREE.CylinderGeometry(0.028, 0.036, 0.67, 12),
      mats.moldingDark
    );
    stoolStem.position.y = 0.345;
    sg.add(stoolStem);
    const stoolDisc = new THREE.Mesh(
      new THREE.CylinderGeometry(0.18, 0.2, 0.022, 18),
      mats.moldingDark
    );
    stoolDisc.position.y = 0.011;
    sg.add(stoolDisc);
    const footRing = new THREE.Mesh(
      new THREE.TorusGeometry(0.145, 0.011, 8, 20),
      mats.moldingChampagne
    );
    footRing.rotation.x = Math.PI / 2;
    footRing.position.y = 0.26;
    sg.add(footRing);
    [0, Math.PI / 2].forEach((ra) => {
      const spoke = new THREE.Mesh(
        new THREE.CylinderGeometry(0.008, 0.008, 0.28, 6),
        mats.moldingChampagne
      );
      spoke.rotation.z = Math.PI / 2;
      spoke.rotation.y = ra;
      spoke.position.y = 0.26;
      sg.add(spoke);
    });

    mezGroup.add(sg);

    // High-bar tabletop ceramic mug + walnut coaster + alternating Qi charging pad
    const hCoaster = new THREE.Mesh(new THREE.CylinderGeometry(0.046, 0.046, 0.006, 12), mats.darkWood);
    hCoaster.position.set(highBarX - 0.06, 1.046, sz - 0.13);
    mezGroup.add(hCoaster);
    const hMug = new THREE.Mesh(new THREE.CylinderGeometry(0.036, 0.03, 0.088, 12), mats.whiteApp);
    hMug.position.set(highBarX - 0.06, 1.093, sz - 0.13);
    mezGroup.add(hMug);
    if (s % 2 === 0) {
      const qiPad = new THREE.Mesh(new THREE.CylinderGeometry(0.048, 0.052, 0.008, 14), mats.moldingDark);
      qiPad.position.set(highBarX - 0.05, 1.047, sz + 0.13);
      mezGroup.add(qiPad);
    }
  }

  // Center high-bar sculpted glass bud vase with twin arching eucalyptus sprigs
  const hbVase = new THREE.Mesh(new THREE.CylinderGeometry(0.022, 0.034, 0.14, 12), mats.glassClear);
  hbVase.position.set(highBarX + 0.04, 1.112, highBarZ);
  mezGroup.add(hbVase);
  const hbStem = new THREE.Mesh(new THREE.CylinderGeometry(0.003, 0.004, 0.19, 6), mats.leafGreen);
  hbStem.position.set(highBarX + 0.04, 1.21, highBarZ);
  hbStem.rotation.x = 0.12;
  mezGroup.add(hbStem);
  const hbLeafGeo = new THREE.SphereGeometry(0.017, 7, 5);
  [
    [0.01, 1.25, -0.022, 0.35],
    [-0.012, 1.275, 0.018, -0.4],
    [0.006, 1.305, -0.012, 0.2],
  ].forEach(([ox, ly, oz, r]) => {
    const leaf = new THREE.Mesh(hbLeafGeo, mats.leafGreen);
    leaf.scale.set(0.65, 0.18, 1.4);
    leaf.position.set(highBarX + 0.04 + ox, ly, highBarZ + oz);
    leaf.rotation.set(0.28, r, r * 0.5);
    mezGroup.add(leaf);
  });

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
        cafeTheme.style === 'samsung'
          ? counterTopMat
          : cafeTheme.style === 'nordic' || cafeTheme.style === 'maritime'
          ? mats.graniteHonedMat
          : cafeTheme.style === 'boutique'
          ? mats.birchWoodMat
          : warmTimberRimMat,
        themeAccentMat,
        cafeChairSeatMat,
        tx,
        tz,
        3
      )
    );

    // Theme-Tailored Designer Cafe Pendant Luminaires over Bistro Tables
    const dropLen = 0.22;
    const canopy = new THREE.Mesh(new THREE.CylinderGeometry(0.048, 0.048, 0.018, 14), themeAccentMat);
    canopy.position.set(tx, h1 - 0.01, tz);
    mezGroup.add(canopy);

    const cord = new THREE.Mesh(
      new THREE.CylinderGeometry(0.0045, 0.0045, dropLen, 6),
      mats.moldingDark
    );
    cord.position.set(tx, h1 - dropLen / 2, tz);
    mezGroup.add(cord);

    if (cafeTheme.style === 'nordic') {
      // Parisian Art-Deco Tiered Stepped Gold & Milk-Glass Drum Pendant
      const upperGoldCap = new THREE.Mesh(new THREE.CylinderGeometry(0.045, 0.165, 0.055, 22), themeAccentMat);
      upperGoldCap.position.set(tx, h1 - dropLen - 0.03, tz);
      mezGroup.add(upperGoldCap);
      const midDrum = new THREE.Mesh(new THREE.CylinderGeometry(0.145, 0.145, 0.055, 20), mats.warmLedGlow);
      midDrum.position.set(tx, h1 - dropLen - 0.08, tz);
      mezGroup.add(midDrum);
      const goldBand = new THREE.Mesh(new THREE.TorusGeometry(0.148, 0.008, 6, 22), themeAccentMat);
      goldBand.rotation.x = Math.PI / 2;
      goldBand.position.set(tx, h1 - dropLen - 0.08, tz);
      mezGroup.add(goldBand);
      const lowerGlobe = new THREE.Mesh(new THREE.SphereGeometry(0.068, 14, 12), mats.warmLedGlow);
      lowerGlobe.position.set(tx, h1 - dropLen - 0.13, tz);
      mezGroup.add(lowerGlobe);
    } else if (cafeTheme.style === 'samsung') {
      // Ultra-minimalist brushed-titanium floating architectural halo ring luminaire
      const tiRing = new THREE.Mesh(new THREE.TorusGeometry(0.175, 0.018, 10, 26), mats.brushedTitaniumMat);
      tiRing.rotation.x = Math.PI / 2;
      tiRing.position.set(tx, h1 - dropLen - 0.04, tz);
      mezGroup.add(tiRing);
      const ledRing = new THREE.Mesh(new THREE.TorusGeometry(0.175, 0.009, 6, 24), warmAccentLedMat);
      ledRing.rotation.x = Math.PI / 2;
      ledRing.position.set(tx, h1 - dropLen - 0.056, tz);
      mezGroup.add(ledRing);
    } else if (cafeTheme.style === 'naver') {
      // Naver 1784 Industrial Wire Cage Shade + Warm Amber Edison Globe
      const cageTop = new THREE.Mesh(new THREE.CylinderGeometry(0.042, 0.135, 0.04, 14), mats.moldingDark);
      cageTop.position.set(tx, h1 - dropLen - 0.02, tz);
      mezGroup.add(cageTop);
      const cageRing = new THREE.Mesh(new THREE.TorusGeometry(0.14, 0.007, 6, 18), mats.moldingDark);
      cageRing.rotation.x = Math.PI / 2;
      cageRing.position.set(tx, h1 - dropLen - 0.11, tz);
      mezGroup.add(cageRing);
      const edison = new THREE.Mesh(new THREE.SphereGeometry(0.058, 12, 10), mats.warmLedGlow);
      edison.scale.set(0.88, 1.28, 0.88);
      edison.position.set(tx, h1 - dropLen - 0.085, tz);
      mezGroup.add(edison);
    } else if (cafeTheme.style === 'boutique') {
      // Boutique Hotel Pleated Brass Skirt + Warm Opal Milk-Glass Globe Pendant
      const brassCap = new THREE.Mesh(
        new THREE.CylinderGeometry(0.045, 0.175, 0.085, 22),
        themeAccentMat
      );
      brassCap.position.set(tx, h1 - dropLen - 0.045, tz);
      mezGroup.add(brassCap);
      const haloRim = new THREE.Mesh(new THREE.TorusGeometry(0.174, 0.008, 6, 22), mats.moldingDark);
      haloRim.rotation.x = Math.PI / 2;
      haloRim.position.set(tx, h1 - dropLen - 0.088, tz);
      mezGroup.add(haloRim);
      const opal = new THREE.Mesh(new THREE.SphereGeometry(0.095, 16, 14), mats.warmLedGlow);
      opal.position.set(tx, h1 - dropLen - 0.115, tz);
      mezGroup.add(opal);
    } else if (cafeTheme.style === 'maritime') {
      // Maritime Satin-Bronze Ship Bell Shade + Warm Marine Cage Pendant
      const bellCap = new THREE.Mesh(new THREE.CylinderGeometry(0.04, 0.165, 0.09, 20), mats.bronzeTrimMat);
      bellCap.position.set(tx, h1 - dropLen - 0.045, tz);
      mezGroup.add(bellCap);
      const guardRing = new THREE.Mesh(new THREE.TorusGeometry(0.165, 0.008, 6, 20), mats.bronzeTrimMat);
      guardRing.rotation.x = Math.PI / 2;
      guardRing.position.set(tx, h1 - dropLen - 0.095, tz);
      mezGroup.add(guardRing);
      const bulb = new THREE.Mesh(new THREE.SphereGeometry(0.075, 14, 12), mats.warmLedGlow);
      bulb.position.set(tx, h1 - dropLen - 0.105, tz);
      mezGroup.add(bulb);
    } else if (cafeTheme.style === 'japandi') {
      // Japandi Pleated Rice-Paper Lantern Pendant with Warm Ash Wood Finial
      const finial = new THREE.Mesh(new THREE.CylinderGeometry(0.045, 0.06, 0.03, 16), warmTimberRimMat);
      finial.position.set(tx, h1 - dropLen - 0.015, tz);
      mezGroup.add(finial);
      const lantern = new THREE.Mesh(
        new THREE.SphereGeometry(0.145, 18, 12),
        new THREE.MeshStandardMaterial({
          color: 0xf7efe2,
          emissive: new THREE.Color(0xfde68a),
          emissiveIntensity: 0.32,
          roughness: 0.9,
        })
      );
      lantern.scale.set(1.15, 0.72, 1.15);
      lantern.position.set(tx, h1 - dropLen - 0.085, tz);
      mezGroup.add(lantern);
    } else if (cafeTheme.style === 'loft') {
      // Soho/Seongsu Loft Matte-Black Industrial Dome Shade + Warm Amber Edison Globe
      const dome = new THREE.Mesh(new THREE.CylinderGeometry(0.045, 0.175, 0.095, 20), mats.moldingDark);
      dome.position.set(tx, h1 - dropLen - 0.045, tz);
      mezGroup.add(dome);
      const copperRim = new THREE.Mesh(new THREE.TorusGeometry(0.174, 0.007, 6, 20), mats.cognacLeatherMat);
      copperRim.rotation.x = Math.PI / 2;
      copperRim.position.set(tx, h1 - dropLen - 0.092, tz);
      mezGroup.add(copperRim);
      const bulb = new THREE.Mesh(new THREE.SphereGeometry(0.062, 12, 10), mats.warmLedGlow);
      bulb.scale.set(0.86, 1.25, 0.86);
      bulb.position.set(tx, h1 - dropLen - 0.11, tz);
      mezGroup.add(bulb);
    } else {
      const domeCap = new THREE.Mesh(
        new THREE.SphereGeometry(0.155, 18, 10, 0, Math.PI * 2, 0, Math.PI * 0.45),
        themeAccentMat
      );
      domeCap.position.set(tx, h1 - dropLen - 0.08, tz);
      mezGroup.add(domeCap);

      const haloRing = new THREE.Mesh(new THREE.TorusGeometry(0.152, 0.008, 6, 20), mats.moldingDark);
      haloRing.rotation.x = Math.PI / 2;
      haloRing.position.set(tx, h1 - dropLen - 0.06, tz);
      mezGroup.add(haloRing);

      const globe = new THREE.Mesh(
        new THREE.SphereGeometry(0.088, 14, 12),
        mats.warmLedGlow
      );
      globe.position.set(tx, h1 - dropLen - 0.095, tz);
      mezGroup.add(globe);
    }
  });

  // Biophilic cafe plants + Plan 5 (hasLiveTree) Indoor Tree w/ Circular Birch Bench + Plan 6 (GRC) Communication Step Seating
  if (cafeTheme.hasLiveTree) {
    const treeX = xMax - 1.15;
    const treeZ = zMax - 1.05;
    const benchPlinth = new THREE.Mesh(new THREE.CylinderGeometry(0.68, 0.65, 0.42, 24), mats.birchWoodMat);
    benchPlinth.position.set(treeX, 0.21, treeZ);
    benchPlinth.castShadow = true;
    benchPlinth.receiveShadow = true;
    mezGroup.add(benchPlinth);
    const soil = new THREE.Mesh(
      new THREE.CylinderGeometry(0.36, 0.36, 0.04, 16),
      new THREE.MeshStandardMaterial({ color: 0x3b2f26, roughness: 0.96 })
    );
    soil.position.set(treeX, 0.43, treeZ);
    mezGroup.add(soil);
    const treeH = Math.min(2.05, h1 - 0.32);
    const trunk = new THREE.Mesh(new THREE.CylinderGeometry(0.036, 0.058, treeH * 0.62, 10), mats.darkWood);
    trunk.position.set(treeX, 0.42 + treeH * 0.31, treeZ);
    trunk.castShadow = true;
    mezGroup.add(trunk);
    const crownOffsets: [number, number, number, number][] = [
      [0, 0.42 + treeH * 0.72, 0, 0.48],
      [-0.24, 0.42 + treeH * 0.66, 0.16, 0.36],
      [0.24, 0.42 + treeH * 0.68, -0.14, 0.38],
      [0.06, 0.42 + treeH * 0.84, 0.14, 0.34],
    ];
    crownOffsets.forEach(([ox, oy, oz, rad]) => {
      const cMesh = new THREE.Mesh(new THREE.IcosahedronGeometry(rad, 1), mats.leafGreen);
      cMesh.scale.set(1.12, 0.72, 1.12);
      cMesh.position.set(treeX + ox, oy, treeZ + oz);
      cMesh.castShadow = true;
      mezGroup.add(cMesh);
    });
  } else {
    mezGroup.add(createPlant(mats, xMax - 0.38, zMax - 0.42, 0.88));
  }
  mezGroup.add(createPlant(mats, xMin + 0.38, zMin + 0.42, 0.85));

  // Plan 6 HD현대 GRC Communication Deck: 2-tier natural oak step seating bench along zMax rear wall of 1F cafe
  if (cafeTheme.style === 'maritime') {
    const stepW = Math.min(3.4, wX - 1.8);
    const stepX = xMid + 0.15;
    const stepBenchMat = warmTimberRimMat;
    const tier1 = new THREE.Mesh(new THREE.BoxGeometry(stepW, 0.36, 0.78), stepBenchMat);
    tier1.position.set(stepX, 0.18, zMax - 0.46);
    tier1.castShadow = true;
    tier1.receiveShadow = true;
    mezGroup.add(tier1);
    const tier2 = new THREE.Mesh(new THREE.BoxGeometry(stepW, 0.72, 0.42), stepBenchMat);
    tier2.position.set(stepX, 0.36, zMax - 0.25);
    tier2.castShadow = true;
    mezGroup.add(tier2);
    [-stepW * 0.3, 0, stepW * 0.3].forEach((cx) => {
      const pad = new THREE.Mesh(new THREE.BoxGeometry(0.66, 0.05, 0.34), cafeChairSeatMat);
      pad.position.set(stepX + cx, 0.385, zMax - 0.66);
      mezGroup.add(pad);
    });
  }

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

  // Plan 4 Samsung R&D 2F Living Loft: Warm 3200K cozy illumination contrasting dramatically with 1F 5000K R&D Lab!
  if (cafeTheme.style === 'samsung') {
    const warmLoftLight = new THREE.PointLight(0xffe6bd, 1.85, 11, 1.4);
    warmLoftLight.position.set(xMid, deckY + h2 - 0.22, zMid);
    mezGroup.add(warmLoftLight);
  }

  // =========================================================================
  // 2F CREATIVE IDEATION LOFT ("쉬는 게 쉬는 게 아닌" — 창의·영감·브레인스토밍 다락)
  // Designer Togo Beanbag Pods + Magnetic Post-it Idea Wall + Curated Oak Library
  // + Window-Side Floor Think-Counter + Open Laptops & Sketchpads
  // =========================================================================
  const loftRugTintMap: Record<CafeInteriorTheme['style'], number> = {
    classic: 0xf4f1eb,
    nordic: 0xc2cbc4,
    naver: 0xdce2dd,
    samsung: 0xe6edf5,
    boutique: 0xe5d8c8,
    maritime: 0xbcc7d4,
    japandi: 0xebe4d8,
    loft: 0x9b958e,
  };
  const loftRug = new THREE.Mesh(
    new THREE.PlaneGeometry(Math.max(3.2, wX - 0.85), Math.max(2.6, lZ - 0.85)),
    new THREE.MeshPhysicalMaterial({
      map: tex.wovenRug,
      color: loftRugTintMap[cafeTheme.style],
      roughness: 0.94,
      sheen: 0.35,
      sheenRoughness: 0.88,
      sheenColor: new THREE.Color(0xf8f3eb),
    })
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
    cafeTheme.style === 'boutique' || cafeTheme.style === 'nordic'
      ? mats.moldingChampagne
      : cafeTheme.style === 'samsung'
      ? mats.alum
      : mats.moldingDark
  );
  boardFrame.position.set(xMid + 0.15, boardY, boardZ);
  mezGroup.add(boardFrame);

  const boardSurface = new THREE.Mesh(
    new THREE.BoxGeometry(boardW, boardH, 0.038),
    mats.whiteboardMat
  );
  boardSurface.position.set(xMid + 0.15, boardY, boardZ - 0.006);
  mezGroup.add(boardSurface);

  // Aluminum marker ledge + 3 colored dry-erase markers & magnetic felt eraser
  const markerTray = new THREE.Mesh(new THREE.BoxGeometry(boardW * 0.72, 0.022, 0.075), mats.alum);
  markerTray.position.set(xMid + 0.15, deckY + 0.2, boardZ - 0.035);
  mezGroup.add(markerTray);
  [0x1e293b, 0x2563eb, 0xdc2626].forEach((mCol, mIdx) => {
    const marker = new THREE.Mesh(
      new THREE.CylinderGeometry(0.008, 0.008, 0.125, 8),
      new THREE.MeshStandardMaterial({ color: mCol, roughness: 0.4 })
    );
    marker.rotation.z = Math.PI / 2;
    marker.position.set(xMid - 0.18 + mIdx * 0.16, deckY + 0.218, boardZ - 0.042);
    mezGroup.add(marker);
  });
  const eraser = new THREE.Mesh(new THREE.BoxGeometry(0.11, 0.03, 0.048), mats.moldingDark);
  eraser.position.set(xMid + 0.46, deckY + 0.226, boardZ - 0.042);
  mezGroup.add(eraser);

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

  // Creative studio motto sign right above the ideation board (theme-harmonized palette)
  if (h2 >= 1.25) {
    const mottoColors: Record<CafeInteriorTheme['style'], [string, string]> = {
      classic: ['#1e293b', '#fde68a'],
      nordic: ['#082f24', '#fde68a'],
      naver: ['#1c3a2b', '#dcfce7'],
      samsung: ['#1428a0', '#ffffff'],
      boutique: ['#2e2118', '#f3d49b'],
      maritime: ['#0c2340', '#fde68a'],
      japandi: ['#272521', '#f3eadc'],
      loft: ['#231b17', '#fbbf24'],
    };
    const [mBg, mFg] = mottoColors[cafeTheme.style];
    const mottoSign = createSignMesh(
      'THINK · CONNECT · CREATE  |  창의 영감 스튜디오',
      Math.min(2.6, boardW),
      0.16,
      mBg,
      mFg,
      20,
      anisotropy
    );
    mottoSign.rotation.y = Math.PI;
    mottoSign.position.set(xMid + 0.15, Math.min(deckY + h2 - 0.1, boardY + boardH / 2 + 0.13), boardZ - 0.02);
    mezGroup.add(mottoSign);
  }

  // 2) CURATED 2F LIBRARY & BOOKSHELF WALL (Expanded Book Agit / Philosophy Lounge when cafeTheme.hasBookshelfWall is true!)
  const isFullBookshelf = Boolean(cafeTheme.hasBookshelfWall);
  const libW = isFullBookshelf
    ? Math.min(4.8, Math.max(2.6, wX - 1.1))
    : Math.min(3.5, Math.max(2.1, wX - 2.0));
  const libH = isFullBookshelf
    ? Math.min(1.18, Math.max(0.76, h2 - 0.16))
    : Math.min(0.76, Math.max(0.52, h2 - 0.48));
  const libZ = zMin + 0.24;
  const libX = xMid + 0.1;
  const libMat =
    cafeTheme.style === 'boutique'
      ? mats.birchWoodMat
      : cafeTheme.style === 'naver'
      ? mats.ashWoodMat
      : warmTimberRimMat;

  const shelfLevels = isFullBookshelf ? [0.03, libH * 0.34, libH * 0.67, libH] : [0.03, libH * 0.5, libH];
  shelfLevels.forEach((sy) => {
    const plank = new THREE.Mesh(new THREE.BoxGeometry(libW, 0.034, 0.34), libMat);
    plank.position.set(libX, deckY + 0.03 + sy, libZ);
    plank.castShadow = true;
    plank.receiveShadow = true;
    mezGroup.add(plank);
  });
  [-libW / 2 + 0.02, -libW / 6, libW / 6, libW / 2 - 0.02].forEach((dx) => {
    const stile = new THREE.Mesh(new THREE.BoxGeometry(0.036, libH, 0.34), libMat);
    stile.position.set(libX + dx, deckY + 0.03 + libH / 2, libZ);
    mezGroup.add(stile);
  });

  const bookPalette = [0x1d4ed8, 0xd97706, 0x0f766e, 0xbe123c, 0x334155, 0x65a30d, 0xf59e0b, 0x7c3aed];
  const bookMats = bookPalette.map(
    (hex) => new THREE.MeshStandardMaterial({ color: hex, roughness: 0.72 })
  );
  const bookCount = Math.floor((libW - 0.28) / 0.11);
  const bookTiers = isFullBookshelf ? [0.05, libH * 0.36, libH * 0.69] : [0.05, libH * 0.52];
  bookTiers.forEach((tierBase, tierIdx) => {
    const maxBookH = libH * (isFullBookshelf ? 0.28 : 0.42);
    for (let b = 0; b < bookCount; b++) {
      if (b === Math.floor(bookCount / 2) || b % 7 === 5) continue;
      const bx = libX - libW / 2 + 0.14 + b * 0.105;
      const bh = Math.min(maxBookH, 0.18 + ((b * 13 + tierIdx * 7) % 5) * 0.02);
      const book = new THREE.Mesh(
        new THREE.BoxGeometry(0.044, bh, 0.22),
        bookMats[(b + tierIdx * 3) % bookMats.length]
      );
      book.position.set(bx, deckY + 0.03 + tierBase + bh / 2, libZ + 0.02);
      mezGroup.add(book);
    }
  });

  // Curated shelf-top accents: ceramic vase, stacked art monographs & upright Sansevieria blades
  const shelfTopY = deckY + 0.048 + libH;
  const shelfPot = new THREE.Mesh(
    new THREE.CylinderGeometry(0.075, 0.058, 0.12, 14),
    cafeTheme.style === 'nordic' || cafeTheme.style === 'maritime'
      ? mats.graniteHonedMat
      : cafeTheme.style === 'boutique'
      ? mats.birchWoodMat
      : mats.terrazzoStone
  );
  shelfPot.position.set(libX - libW * 0.34, shelfTopY + 0.06, libZ);
  mezGroup.add(shelfPot);
  for (let b = 0; b < 5; b++) {
    const bh = 0.16 + (b % 3) * 0.045;
    const blade = new THREE.Mesh(new THREE.BoxGeometry(0.028, bh, 0.008), mats.leafGreen);
    blade.position.set(
      libX - libW * 0.34 + (b - 2) * 0.018,
      shelfTopY + 0.11 + bh / 2,
      libZ + (b % 2 === 0 ? 0.014 : -0.014)
    );
    blade.rotation.z = (b - 2) * 0.09;
    mezGroup.add(blade);
  }

  const brassOrb = new THREE.Mesh(
    new THREE.SphereGeometry(0.062, 14, 12),
    cafeTheme.style === 'classic' ? mats.trophyGold : themeAccentMat
  );
  brassOrb.position.set(libX + libW * 0.34, shelfTopY + 0.062, libZ);
  mezGroup.add(brassOrb);
  const artAlbum = new THREE.Mesh(new THREE.BoxGeometry(0.32, 0.028, 0.24), mats.moldingDark);
  artAlbum.position.set(libX + 0.06, shelfTopY + 0.014, libZ);
  mezGroup.add(artAlbum);

  // 3) WINDOW-SIDE FLOOR THINK-COUNTER (Along +X exterior windows: laptop + sketchpad + warm lamp)
  const thinkLen = Math.max(2.4, lZ - 2.1);
  const thinkX = xMax - 0.36;
  const thinkTopY = deckY + 0.36;
  const thinkCounter = new THREE.Mesh(
    new THREE.BoxGeometry(0.46, 0.038, thinkLen),
    cafeTheme.style === 'nordic' || cafeTheme.style === 'maritime'
      ? mats.graniteHonedMat
      : cafeTheme.style === 'boutique'
      ? mats.birchWoodMat
      : cafeTheme.style === 'japandi'
      ? mats.obsidianStoneMat
      : cafeTheme.style === 'loft'
      ? mats.hairlineSteelMat
      : cafeTheme.style === 'samsung'
      ? warmTimberRimMat
      : warmTimberRimMat
  );
  thinkCounter.position.set(thinkX, thinkTopY, zMid);
  thinkCounter.castShadow = true;
  thinkCounter.receiveShadow = true;
  mezGroup.add(thinkCounter);

  if (cafeTheme.style === 'boutique' || cafeTheme.style === 'nordic') {
    const thinkBrassEdge = new THREE.Mesh(
      new THREE.BoxGeometry(0.014, 0.02, thinkLen + 0.01),
      cafeTheme.style === 'nordic' ? themeAccentMat : mats.moldingChampagne
    );
    thinkBrassEdge.position.set(thinkX - 0.232, thinkTopY, zMid);
    mezGroup.add(thinkBrassEdge);
  }

  [-thinkLen / 2 + 0.2, 0, thinkLen / 2 - 0.2].forEach((dz) => {
    const leg = new THREE.Mesh(new THREE.BoxGeometry(0.36, 0.33, 0.04), mats.moldingDark);
    leg.position.set(thinkX, deckY + 0.19, zMid + dz);
    mezGroup.add(leg);
  });

  const thinkLed = new THREE.Mesh(
    new THREE.BoxGeometry(0.014, 0.01, thinkLen - 0.16),
    warmAccentLedMat
  );
  thinkLed.position.set(thinkX - 0.21, thinkTopY - 0.022, zMid);
  mezGroup.add(thinkLed);

  // Compact studio Bluetooth speaker centered on 2F Think-Counter
  const btBody = new THREE.Mesh(new THREE.BoxGeometry(0.068, 0.088, 0.19), mats.moldingDark);
  btBody.position.set(thinkX + 0.02, thinkTopY + 0.064, zMid);
  mezGroup.add(btBody);
  const btGrille = new THREE.Mesh(new THREE.BoxGeometry(0.012, 0.072, 0.172), mats.moldingChampagne);
  btGrille.position.set(thinkX - 0.016, thinkTopY + 0.064, zMid);
  mezGroup.add(btGrille);

  [-thinkLen * 0.26, thinkLen * 0.24].forEach((dz) => {
    addCreativeLaptop(thinkX - 0.02, thinkTopY + 0.02, zMid + dz, Math.PI / 2);
    const pad = new THREE.Mesh(new THREE.BoxGeometry(0.24, 0.012, 0.3), mats.whiteApp);
    pad.position.set(thinkX - 0.02, thinkTopY + 0.025, zMid + dz + 0.42);
    mezGroup.add(pad);

    // Walnut coaster + ceramic coffee mug beside each 2F think-counter laptop
    const tCoaster = new THREE.Mesh(new THREE.CylinderGeometry(0.044, 0.044, 0.006, 12), mats.darkWood);
    tCoaster.position.set(thinkX - 0.05, thinkTopY + 0.022, zMid + dz - 0.26);
    mezGroup.add(tCoaster);
    const tMug = new THREE.Mesh(new THREE.CylinderGeometry(0.034, 0.028, 0.076, 12), mats.whiteApp);
    tMug.position.set(thinkX - 0.05, thinkTopY + 0.062, zMid + dz - 0.26);
    mezGroup.add(tMug);

    // Sculpted bentwood Zaisu floor seat with curved lumbar cushion bolster tucked in front of think-counter
    const zaisu = new THREE.Group();
    zaisu.position.set(xMax - 0.88, deckY + 0.035, zMid + dz);
    const zSeat = new THREE.Mesh(new THREE.BoxGeometry(0.46, 0.065, 0.46), mats.cushionCream);
    zSeat.position.y = 0.034;
    zaisu.add(zSeat);
    const zBackPad = new THREE.Mesh(new THREE.CapsuleGeometry(0.055, 0.24, 6, 10), mats.cushionCream);
    zBackPad.rotation.x = Math.PI / 2;
    zBackPad.position.set(-0.15, 0.125, 0);
    zaisu.add(zBackPad);
    const zWoodBase = new THREE.Mesh(new THREE.BoxGeometry(0.48, 0.024, 0.48), warmTimberRimMat);
    zWoodBase.position.y = 0.012;
    zaisu.add(zWoodBase);
    const zBack = new THREE.Mesh(new THREE.BoxGeometry(0.036, 0.38, 0.44), warmTimberRimMat);
    zBack.position.set(-0.22, 0.19, 0);
    zBack.rotation.z = 0.14;
    zaisu.add(zBack);
    mezGroup.add(zaisu);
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

    // Sculpted Pill-Shaped Low Walnut Ideation Worktable with Tapered Splayed Legs & Brass Ferrule Feet
    const ideaTblTop = new THREE.Mesh(
      new THREE.BoxGeometry(0.76, 0.032, 0.54),
      mats.darkWood
    );
    ideaTblTop.position.set(xMid - 0.08, deckY + 0.31, bz);
    ideaTblTop.castShadow = true;
    ideaTblTop.receiveShadow = true;
    mezGroup.add(ideaTblTop);
    [-0.38, 0.38].forEach((ex) => {
      const cap = new THREE.Mesh(new THREE.CylinderGeometry(0.27, 0.27, 0.032, 16), mats.darkWood);
      cap.position.set(xMid - 0.08 + ex, deckY + 0.31, bz);
      cap.castShadow = true;
      mezGroup.add(cap);
    });

    [
      [-0.36, -0.18],
      [0.36, -0.18],
      [-0.36, 0.18],
      [0.36, 0.18],
    ].forEach(([lx, lz]) => {
      const leg = new THREE.Mesh(new THREE.CylinderGeometry(0.018, 0.012, 0.28, 8), mats.moldingDark);
      leg.position.set(xMid - 0.08 + lx, deckY + 0.16, bz + lz);
      leg.rotation.z = lx < 0 ? -0.1 : 0.1;
      leg.rotation.x = lz < 0 ? -0.08 : 0.08;
      mezGroup.add(leg);
    });

    // Open laptop on alternating ideation tables + upright mini tablet on odd rows + sketchpad/coffee cup
    if (r % 2 === 0) {
      addCreativeLaptop(xMid - 0.22, deckY + 0.328, bz, -Math.PI * 0.12);
    } else {
      const notebook = new THREE.Mesh(new THREE.BoxGeometry(0.26, 0.014, 0.2), mats.whiteApp);
      notebook.position.set(xMid - 0.22, deckY + 0.334, bz + 0.04);
      notebook.rotation.y = 0.22;
      mezGroup.add(notebook);
      const pen = new THREE.Mesh(new THREE.CylinderGeometry(0.005, 0.005, 0.14, 6), mats.moldingChampagne);
      pen.rotation.z = Math.PI / 2;
      pen.rotation.y = 0.5;
      pen.position.set(xMid - 0.14, deckY + 0.344, bz + 0.08);
      mezGroup.add(pen);

      const tabBase = new THREE.Mesh(new THREE.BoxGeometry(0.11, 0.012, 0.09), mats.alum);
      tabBase.position.set(xMid + 0.06, deckY + 0.332, bz + 0.02);
      mezGroup.add(tabBase);
      const tabBody = new THREE.Mesh(new THREE.BoxGeometry(0.21, 0.15, 0.012), mats.moldingDark);
      tabBody.position.set(xMid + 0.06, deckY + 0.41, bz + 0.01);
      tabBody.rotation.x = -0.3;
      mezGroup.add(tabBody);
      const tabScr = new THREE.Mesh(new THREE.BoxGeometry(0.19, 0.132, 0.006), mats.smartKioskScreen);
      tabScr.position.set(xMid + 0.06, deckY + 0.412, bz + 0.016);
      tabScr.rotation.x = -0.3;
      mezGroup.add(tabScr);
    }
    const mug = new THREE.Mesh(new THREE.CylinderGeometry(0.034, 0.028, 0.072, 12), mats.whiteApp);
    mug.position.set(xMid + 0.24, deckY + 0.364, bz - 0.08);
    mezGroup.add(mug);
    const mugCoffee = new THREE.Mesh(new THREE.CylinderGeometry(0.03, 0.03, 0.004, 10), mats.darkWood);
    mugCoffee.position.set(xMid + 0.24, deckY + 0.398, bz - 0.08);
    mezGroup.add(mugCoffee);

    // Sculpted tufted bouclé floor pouf cushion with recessed brass ring base
    if (r === 0) {
      const poufPlinth = new THREE.Mesh(
        new THREE.CylinderGeometry(0.26, 0.26, 0.026, 18),
        themeAccentMat
      );
      poufPlinth.position.set(xMid - 0.08, deckY + 0.048, bz + 0.68);
      mezGroup.add(poufPlinth);
      const pouf = new THREE.Mesh(new THREE.CylinderGeometry(0.29, 0.28, 0.15, 20), poufMat);
      pouf.position.set(xMid - 0.08, deckY + 0.13, bz + 0.68);
      pouf.castShadow = true;
      mezGroup.add(pouf);
      const poufTop = new THREE.Mesh(new THREE.SphereGeometry(0.29, 18, 10), poufMat);
      poufTop.scale.set(1.0, 0.16, 1.0);
      poufTop.position.set(xMid - 0.08, deckY + 0.205, bz + 0.68);
      mezGroup.add(poufTop);
    }

    // Louis Poulsen Panthella-Style Sculpted Mushroom Table Lamp along the 2F Think-Counter
    if (r % 2 === 0) {
      const lampH = Math.min(0.38, h2 * 0.3);
      const lpBase = new THREE.Mesh(
        new THREE.CylinderGeometry(0.032, 0.072, lampH * 0.56, 14),
        themeAccentMat
      );
      lpBase.position.set(xMax - 0.38, thinkTopY + 0.02 + lampH * 0.28, bz);
      mezGroup.add(lpBase);

      const lpDome = new THREE.Mesh(
        new THREE.SphereGeometry(0.125, 18, 12, 0, Math.PI * 2, 0, Math.PI * 0.54),
        mats.warmLedGlow
      );
      lpDome.position.set(xMax - 0.38, thinkTopY + 0.02 + lampH * 0.52, bz);
      mezGroup.add(lpDome);

      const lpFinial = new THREE.Mesh(new THREE.SphereGeometry(0.016, 10, 8), themeAccentMat);
      lpFinial.position.set(xMax - 0.38, thinkTopY + 0.02 + lampH * 0.52 + 0.125, bz);
      mezGroup.add(lpFinial);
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

  // 2F Corner Botanical Floor Planter with Sculpted Radiating Fronds tucked cleanly beside brainstorm wall
  const p2fPot = new THREE.Mesh(new THREE.CylinderGeometry(0.18, 0.14, 0.28, 16), mats.terrazzoStone);
  p2fPot.position.set(xMin + 0.42, deckY + 0.175, zMax - 0.42);
  mezGroup.add(p2fPot);
  const p2fTrunk = new THREE.Mesh(new THREE.CylinderGeometry(0.022, 0.03, 0.36, 8), mats.darkWood);
  p2fTrunk.position.set(xMin + 0.42, deckY + 0.45, zMax - 0.42);
  mezGroup.add(p2fTrunk);
  const frondGeo = new THREE.SphereGeometry(0.072, 8, 6);
  for (let f = 0; f < 7; f++) {
    const ang = (f * Math.PI * 2) / 7;
    const frond = new THREE.Mesh(frondGeo, mats.leafGreen);
    frond.scale.set(0.55, 0.14, 1.85);
    frond.position.set(
      xMin + 0.42 + Math.cos(ang) * 0.14,
      deckY + 0.64 + (f % 2) * 0.05,
      zMax - 0.42 + Math.sin(ang) * 0.14
    );
    frond.rotation.set(0.32, -ang + Math.PI / 2, 0.12);
    mezGroup.add(frond);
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
          const bY = deckY + 0.03 + cabH2F + boxH / 2;
          const bMesh = new THREE.Mesh(new THREE.BoxGeometry(0.34, boxH, 0.36), bMat);
          bMesh.position.set(cx + bxOff, bY, cz);
          bMesh.castShadow = true;
          mezGroup.add(bMesh);
          // Overhanging archive banker box lid + front white index label tag
          const lid = new THREE.Mesh(new THREE.BoxGeometry(0.356, 0.026, 0.376), bMat);
          lid.position.set(cx + bxOff, bY + boxH / 2 - 0.008, cz);
          mezGroup.add(lid);
          const tag = new THREE.Mesh(new THREE.BoxGeometry(0.11, 0.048, 0.006), mats.whiteApp);
          tag.position.set(cx + bxOff, bY - 0.006, cz + (rowIdx === 0 ? 0.182 : -0.182));
          mezGroup.add(tag);
        });
      }
      colIdx++;
    }
  });

  // Open multi-tier industrial archive steel rack on 2F rear wall with grouped color-coded binders
  const rack2H = Math.min(1.16, h2 - 0.08);
  const rack2L = Math.max(1.4, lZ - 1.4);
  const rack2X = xMin + 0.32;
  [-rack2L / 2 + 0.02, 0, rack2L / 2 - 0.02].forEach((rz) => {
    [-0.17, 0.17].forEach((rx) => {
      const post = new THREE.Mesh(new THREE.BoxGeometry(0.03, rack2H, 0.03), mats.moldingDark);
      post.position.set(rack2X + rx, deckY + 0.03 + rack2H / 2, zMid + rz);
      mezGroup.add(post);
    });
  });
  [0.06, rack2H * 0.5, rack2H - 0.03].forEach((sy, tIdx) => {
    const shelf = new THREE.Mesh(new THREE.BoxGeometry(0.38, 0.024, rack2L), mats.steelDark);
    shelf.position.set(rack2X, deckY + 0.03 + sy, zMid);
    mezGroup.add(shelf);
    if (tIdx < 2) {
      const bSlots = Math.floor((rack2L - 0.24) / 0.16);
      for (let bi = 0; bi < bSlots; bi++) {
        if (bi % 5 === 3) continue;
        const bz = zMid - rack2L / 2 + 0.16 + bi * 0.16;
        const binder = new THREE.Mesh(
          new THREE.BoxGeometry(0.24, Math.min(0.29, rack2H * 0.38), 0.075),
          bi % 3 === 0 ? mats.binderBlue : bi % 3 === 1 ? boxSlateMat : boxKraftMat
        );
        binder.position.set(rack2X + 0.02, deckY + 0.044 + sy + Math.min(0.29, rack2H * 0.38) / 2, bz);
        mezGroup.add(binder);
      }
    }
  });

  // 2F Archive Rolling Round Library Kick-Stool in center aisle
  const kickGrp = new THREE.Group();
  kickGrp.position.set(xMid + 0.25, deckY + 0.03, zMid);
  const kickBase = new THREE.Mesh(new THREE.CylinderGeometry(0.18, 0.21, 0.14, 18), mats.moldingDark);
  kickBase.position.y = 0.07;
  kickGrp.add(kickBase);
  const kickTop = new THREE.Mesh(new THREE.CylinderGeometry(0.15, 0.17, 0.14, 18), mats.cabinetGray);
  kickTop.position.y = 0.21;
  kickGrp.add(kickTop);
  const kickPad = new THREE.Mesh(new THREE.CylinderGeometry(0.145, 0.145, 0.016, 18), mats.partFeltCharcoal);
  kickPad.position.y = 0.285;
  kickGrp.add(kickPad);
  const kickRing = new THREE.Mesh(new THREE.TorusGeometry(0.182, 0.01, 6, 18), mats.moldingChampagne);
  kickRing.rotation.x = Math.PI / 2;
  kickRing.position.y = 0.14;
  kickGrp.add(kickRing);
  mezGroup.add(kickGrp);

  // --- 1F HIGH-DENSITY SHARED CABINET VAULT (100% Cabinets — Dongban & Sangsaeng) ---
  const cabH1F = Math.min(1.88, h1 - 0.24);

  // Recessed linear aisle LED strips under 2F soffit illuminating the 1F cabinet vault
  [-0.55, 0.55].forEach((lzOff) => {
    const aisleBar = new THREE.Mesh(
      new THREE.BoxGeometry(Math.max(1.8, wX - 1.5), 0.022, 0.055),
      mats.moldingDark
    );
    aisleBar.position.set(xMid, h1 - 0.012, zMid + lzOff);
    mezGroup.add(aisleBar);
    const aisleGlow = new THREE.Mesh(
      new THREE.BoxGeometry(Math.max(1.72, wX - 1.6), 0.01, 0.036),
      warmAccentLedMat
    );
    aisleGlow.position.set(xMid, h1 - 0.024, zMid + lzOff);
    mezGroup.add(aisleGlow);
  });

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

  // Center aisle architectural document-inspection console island if width permits (lZ >= 4.7)
  if (lZ >= 4.7) {
    const ix = xMid + 0.2;
    const islandPlinth = new THREE.Mesh(new THREE.BoxGeometry(2.32, 0.07, 0.5), mats.moldingDark);
    islandPlinth.position.set(ix, 0.035, zMid);
    mezGroup.add(islandPlinth);

    const island = new THREE.Mesh(new THREE.BoxGeometry(2.4, 0.81, 0.56), mats.cabinetGray);
    island.position.set(ix, 0.475, zMid);
    island.castShadow = true;
    island.receiveShadow = true;
    mezGroup.add(island);

    // Drawer reveals & satin-brass pulls on both aisle sides
    [-0.56, 0.56].forEach((dx) => {
      [-1, 1].forEach((side) => {
        const pull = new THREE.Mesh(new THREE.BoxGeometry(0.18, 0.016, 0.018), mats.moldingChampagne);
        pull.position.set(ix + dx, 0.72, zMid + side * 0.288);
        mezGroup.add(pull);
        const pullLow = new THREE.Mesh(new THREE.BoxGeometry(0.18, 0.016, 0.018), mats.moldingChampagne);
        pullLow.position.set(ix + dx, 0.38, zMid + side * 0.288);
        mezGroup.add(pullLow);
      });
    });

    const islandTop = new THREE.Mesh(new THREE.BoxGeometry(2.46, 0.038, 0.62), mats.deskModernTop);
    islandTop.position.set(ix, 0.899, zMid);
    islandTop.castShadow = true;
    islandTop.receiveShadow = true;
    mezGroup.add(islandTop);

    // Brushed-brass banker's inspection lamp + open ledger & archive binders on sorting island
    const lampX = ix - 0.82;
    const bBase = new THREE.Mesh(new THREE.CylinderGeometry(0.068, 0.082, 0.024, 14), mats.moldingChampagne);
    bBase.position.set(lampX, 0.93, zMid);
    mezGroup.add(bBase);
    const bStem = new THREE.Mesh(new THREE.CylinderGeometry(0.011, 0.013, 0.32, 8), mats.moldingChampagne);
    bStem.position.set(lampX, 1.09, zMid);
    mezGroup.add(bStem);
    const bShade = new THREE.Mesh(new THREE.BoxGeometry(0.24, 0.068, 0.11), mats.moldingChampagne);
    bShade.position.set(lampX + 0.04, 1.25, zMid);
    mezGroup.add(bShade);
    const bGlow = new THREE.Mesh(new THREE.BoxGeometry(0.2, 0.014, 0.078), mats.warmLedGlow);
    bGlow.position.set(lampX + 0.04, 1.21, zMid);
    mezGroup.add(bGlow);

    const openLedger = new THREE.Mesh(new THREE.BoxGeometry(0.38, 0.018, 0.28), mats.whiteApp);
    openLedger.position.set(ix - 0.18, 0.927, zMid);
    openLedger.rotation.y = 0.08;
    mezGroup.add(openLedger);
    const ledgerSpine = new THREE.Mesh(new THREE.BoxGeometry(0.022, 0.022, 0.29), mats.darkWood);
    ledgerSpine.position.set(ix - 0.18, 0.929, zMid);
    ledgerSpine.rotation.y = 0.08;
    mezGroup.add(ledgerSpine);
    const ledgerRibbon = new THREE.Mesh(new THREE.BoxGeometry(0.012, 0.005, 0.31), mats.moldingChampagne);
    ledgerRibbon.position.set(ix - 0.12, 0.938, zMid + 0.02);
    ledgerRibbon.rotation.y = 0.08;
    mezGroup.add(ledgerRibbon);

    // Subtle acoustic slate aisle runner mat beneath the 1F cabinet archive center walk
    const aisleRunner = new THREE.Mesh(
      new THREE.PlaneGeometry(Math.max(2.2, wX - 1.2), 1.45),
      mats.wovenRugMat
    );
    aisleRunner.rotation.x = -Math.PI / 2;
    aisleRunner.position.set(xMid + 0.18, 0.015, zMid);
    aisleRunner.receiveShadow = true;
    mezGroup.add(aisleRunner);

    // 2-tier rolling steel archive file-trolley tucked along aisle side
    const cartGrp = new THREE.Group();
    cartGrp.position.set(xMax - 0.92, 0, zMid + 0.88);
    [0.18, 0.62].forEach((cy) => {
      const cShelf = new THREE.Mesh(new THREE.BoxGeometry(0.68, 0.024, 0.38), mats.steelDark);
      cShelf.position.y = cy;
      cartGrp.add(cShelf);
    });
    [-0.31, 0.31].forEach((cx) => {
      [-0.17, 0.17].forEach((cz) => {
        const post = new THREE.Mesh(new THREE.CylinderGeometry(0.012, 0.012, 0.72, 8), mats.chrome);
        post.position.set(cx, 0.38, cz);
        cartGrp.add(post);
        const caster = new THREE.Mesh(new THREE.CylinderGeometry(0.024, 0.024, 0.022, 10), mats.moldingDark);
        caster.rotation.z = Math.PI / 2;
        caster.position.set(cx, 0.024, cz);
        cartGrp.add(caster);
      });
    });
    const cartPush = new THREE.Mesh(new THREE.CylinderGeometry(0.012, 0.012, 0.36, 8), mats.chrome);
    cartPush.rotation.x = Math.PI / 2;
    cartPush.position.set(0.31, 0.74, 0);
    cartGrp.add(cartPush);
    [-0.14, 0.14].forEach((bx, bIdx) => {
      const cBox = new THREE.Mesh(
        new THREE.BoxGeometry(0.24, 0.18, 0.28),
        bIdx === 0 ? boxKraftMat : boxSlateMat
      );
      cBox.position.set(bx, 0.72, 0);
      cartGrp.add(cBox);
    });
    mezGroup.add(cartGrp);

    [0, 1, 2].forEach((bi) => {
      const stackB = new THREE.Mesh(
        new THREE.BoxGeometry(0.28, 0.045, 0.32),
        bi === 0 ? mats.binderBlue : bi === 1 ? boxSlateMat : boxKraftMat
      );
      stackB.position.set(ix + 0.72, 0.94 + bi * 0.047, zMid);
      stackB.rotation.y = (bi - 1) * 0.05;
      mezGroup.add(stackB);
    });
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
