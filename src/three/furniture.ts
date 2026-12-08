import * as THREE from 'three';
import type { MaterialLibrary } from './materials';

/**
 * High-detail multi-part procedural furniture, appliance, and fixture constructors.
 * Every object pivots at bottom-center (y = 0) so nothing floats above the floor,
 * engineered with beveled ExtrudeGeometry, LatheGeometry, and TubeGeometry to look
 * flagship architectural-grade even at 1.65m 1st-person eye-level inspection.
 */

/**
 * Helper: Creates a centered beveled rounded-rectangle slab (ExtrudeGeometry)
 * oriented flat in XZ (width × height × depth) for cushions, tabletops, and ergonomic pads.
 */
function createRoundedSlabGeo(
  width: number,
  height: number,
  depth: number,
  radius = 0.04,
  bevel = 0.012
): THREE.ExtrudeGeometry {
  const r = Math.min(radius, width * 0.42, depth * 0.42);
  const hw = width / 2 - bevel;
  const hd = depth / 2 - bevel;
  const shape = new THREE.Shape();
  shape.moveTo(-hw + r, -hd);
  shape.lineTo(hw - r, -hd);
  shape.quadraticCurveTo(hw, -hd, hw, -hd + r);
  shape.lineTo(hw, hd - r);
  shape.quadraticCurveTo(hw, hd, hw - r, hd);
  shape.lineTo(-hw + r, hd);
  shape.quadraticCurveTo(-hw, hd, -hw, hd - r);
  shape.lineTo(-hw, -hd + r);
  shape.quadraticCurveTo(-hw, -hd, -hw + r, -hd);

  const extrudeDepth = Math.max(0.004, height - bevel * 2);
  const geo = new THREE.ExtrudeGeometry(shape, {
    depth: extrudeDepth,
    bevelEnabled: bevel > 0.001,
    bevelThickness: bevel,
    bevelSize: bevel,
    bevelSegments: 2,
    curveSegments: 8,
  });
  geo.rotateX(Math.PI / 2);
  geo.center();
  return geo;
}

// Reusable cached geometries for high-frequency workstation & chair parts (zero redundant allocations)
const CHAIR_SEAT_GEO = createRoundedSlabGeo(0.46, 0.052, 0.43, 0.07, 0.014);
const CHAIR_HEADREST_GEO = createRoundedSlabGeo(0.28, 0.042, 0.115, 0.035, 0.01);
const CHAIR_SPINE_CURVE = new THREE.CatmullRomCurve3([
  new THREE.Vector3(0, 0.42, 0.12),
  new THREE.Vector3(0, 0.52, 0.23),
  new THREE.Vector3(0, 0.72, 0.238),
  new THREE.Vector3(0, 0.96, 0.228),
]);
const CHAIR_SPINE_GEO = new THREE.TubeGeometry(CHAIR_SPINE_CURVE, 12, 0.024, 8, false);
const MODERN_DESK_TOP_GEO = createRoundedSlabGeo(1.42, 0.032, 0.76, 0.035, 0.005);
const PLANT_POT_GEO = new THREE.LatheGeometry(
  [
    new THREE.Vector2(0.0, 0.0),
    new THREE.Vector2(0.145, 0.0),
    new THREE.Vector2(0.165, 0.09),
    new THREE.Vector2(0.198, 0.25),
    new THREE.Vector2(0.214, 0.39),
    new THREE.Vector2(0.22, 0.43),
    new THREE.Vector2(0.202, 0.445),
    new THREE.Vector2(0.188, 0.425),
  ],
  20
);
[CHAIR_SEAT_GEO, CHAIR_HEADREST_GEO, CHAIR_SPINE_GEO, MODERN_DESK_TOP_GEO, PLANT_POT_GEO].forEach(
  (g) => {
    g.userData.isSharedGeometry = true;
  }
);

/**
 * Flagship Ergonomic Mesh Swivel Chair (Herman Miller / Steelcase Grade):
 * - Die-cast 5-star beveled spider base + dual-wheel shrouded casters w/ metallic hubs
 * - Pneumatic cylinder + dual under-seat tilt paddles
 * - Rounded beveled waterfall seat cushion + curved S-spine tube + lumbar tension dial
 * - 4D cushioned T-armrests with brushed uprights + contoured beveled winged headrest
 */
export function createErgonomicChair(
  mats: MaterialLibrary,
  x: number,
  z: number,
  rotY = 0,
  opts: {
    fabricMat?: THREE.Material;
    baseMat?: THREE.Material;
    frameMat?: THREE.Material;
    hasHeadrest?: boolean;
    hasArms?: boolean;
    jacketMat?: THREE.Material;
    scale?: number;
  } = {}
): THREE.Group {
  const g = new THREE.Group();
  g.position.set(x, 0, z);
  g.rotation.y = rotY;
  const s = opts.scale ?? 1.0;
  g.scale.setScalar(s);

  const fabric = opts.fabricMat ?? mats.chairBlk;
  const baseM = opts.baseMat ?? mats.chrome;
  const frameM = opts.frameMat ?? mats.steelDark;
  const hasArms = opts.hasArms ?? true;
  const hasHeadrest = opts.hasHeadrest ?? true;

  // 1) Sculpted 5-Star Cast Aluminum Spider Base + Twin-Wheel Shrouded Casters
  const hub = new THREE.Mesh(new THREE.CylinderGeometry(0.042, 0.055, 0.068, 12), baseM);
  hub.position.y = 0.088;
  g.add(hub);

  for (let i = 0; i < 5; i++) {
    const ang = (i * Math.PI * 2) / 5;
    const arm = new THREE.Mesh(new THREE.BoxGeometry(0.032, 0.022, 0.255), baseM);
    arm.position.set(Math.sin(ang) * 0.135, 0.072, Math.cos(ang) * 0.135);
    arm.rotation.y = ang;
    arm.rotation.x = 0.08;
    g.add(arm);

    const hood = new THREE.Mesh(new THREE.CylinderGeometry(0.022, 0.025, 0.022, 8), mats.steelBeam);
    hood.position.set(Math.sin(ang) * 0.248, 0.045, Math.cos(ang) * 0.248);
    g.add(hood);

    // Twin-disc dual-wheel shrouded caster per spider arm
    [-0.014, 0.014].forEach((wheelOff) => {
      const disc = new THREE.Mesh(
        new THREE.CylinderGeometry(0.023, 0.023, 0.011, 10),
        mats.steelBeam
      );
      disc.rotation.z = Math.PI / 2;
      disc.rotation.y = ang;
      disc.position.set(
        Math.sin(ang) * 0.248 + Math.cos(ang) * wheelOff,
        0.023,
        Math.cos(ang) * 0.248 - Math.sin(ang) * wheelOff
      );
      g.add(disc);
    });
    const axleHub = new THREE.Mesh(new THREE.CylinderGeometry(0.009, 0.009, 0.04, 8), mats.chrome);
    axleHub.rotation.z = Math.PI / 2;
    axleHub.rotation.y = ang;
    axleHub.position.set(Math.sin(ang) * 0.248, 0.023, Math.cos(ang) * 0.248);
    g.add(axleHub);
  }

  // 2) Telescoping Pneumatic Cylinder + Sync-Tilt Chassis + Side Adjustment Paddles
  const gasOuter = new THREE.Mesh(new THREE.CylinderGeometry(0.026, 0.029, 0.22, 10), mats.steelBeam);
  gasOuter.position.y = 0.2;
  g.add(gasOuter);

  const gasInner = new THREE.Mesh(new THREE.CylinderGeometry(0.017, 0.017, 0.14, 10), mats.chrome);
  gasInner.position.y = 0.34;
  g.add(gasInner);

  const mech = new THREE.Mesh(new THREE.BoxGeometry(0.24, 0.056, 0.26), mats.steelBeam);
  mech.position.set(0, 0.415, 0.015);
  g.add(mech);

  // Height & tilt control levers projecting cleanly beneath seat
  [-0.17, 0.17].forEach((lx) => {
    const lever = new THREE.Mesh(new THREE.BoxGeometry(0.09, 0.01, 0.024), mats.moldingDark);
    lever.position.set(lx, 0.41, 0.02);
    g.add(lever);
  });

  // 3) Contoured Rounded-Bevel Seat Pan + Waterfall Front Bolster Edge
  const seatRim = new THREE.Mesh(new THREE.BoxGeometry(0.45, 0.02, 0.42), frameM);
  seatRim.position.set(0, 0.434, 0.008);
  g.add(seatRim);

  const seatPan = new THREE.Mesh(CHAIR_SEAT_GEO, fabric);
  seatPan.position.set(0, 0.464, 0.008);
  seatPan.castShadow = true;
  seatPan.receiveShadow = true;
  g.add(seatPan);

  // 4) Curved Architectural S-Spine Tube + Y-Branch + Breathable Mesh Backrest + Contoured Lumbar Cradle
  const spineTube = new THREE.Mesh(CHAIR_SPINE_GEO, baseM);
  g.add(spineTube);

  [-0.115, 0.115].forEach((yx) => {
    const yBranch = new THREE.Mesh(new THREE.BoxGeometry(0.032, 0.24, 0.024), baseM);
    yBranch.position.set(yx, 0.77, 0.238);
    yBranch.rotation.z = yx < 0 ? 0.4 : -0.4;
    yBranch.rotation.x = 0.08;
    g.add(yBranch);
  });

  // Outer perimeter backrest hoop (left/right rails + rounded top/bottom crossbars)
  [-0.21, 0.21].forEach((bx) => {
    const sideRail = new THREE.Mesh(new THREE.CylinderGeometry(0.015, 0.015, 0.5, 8), frameM);
    sideRail.position.set(bx, 0.745, 0.212);
    sideRail.rotation.x = 0.08;
    g.add(sideRail);
  });
  [0.505, 0.985].forEach((by) => {
    const rail = new THREE.Mesh(new THREE.CylinderGeometry(0.015, 0.015, 0.43, 8), frameM);
    rail.rotation.z = Math.PI / 2;
    rail.position.set(0, by, by > 0.7 ? 0.228 : 0.195);
    g.add(rail);
  });

  const meshInset = new THREE.Mesh(new THREE.BoxGeometry(0.39, 0.455, 0.02), fabric);
  meshInset.position.set(0, 0.745, 0.212);
  meshInset.rotation.x = 0.08;
  meshInset.castShadow = true;
  g.add(meshInset);

  // Ergonomic contoured lumbar support pad + dual chrome tension adjustment knobs + rear coat-rail bar
  const lumbar = new THREE.Mesh(new THREE.BoxGeometry(0.34, 0.082, 0.034), mats.moldingDark);
  lumbar.position.set(0, 0.625, 0.218);
  g.add(lumbar);
  [-0.08, 0.0, 0.08].forEach((rx) => {
    const rib = new THREE.Mesh(new THREE.BoxGeometry(0.018, 0.095, 0.016), baseM);
    rib.position.set(rx, 0.625, 0.236);
    g.add(rib);
  });
  [-0.18, 0.18].forEach((kx) => {
    const knob = new THREE.Mesh(new THREE.CylinderGeometry(0.016, 0.016, 0.022, 8), mats.chrome);
    knob.rotation.z = Math.PI / 2;
    knob.position.set(kx, 0.625, 0.218);
    g.add(knob);
  });
  const coatBar = new THREE.Mesh(new THREE.CylinderGeometry(0.007, 0.007, 0.34, 8), baseM);
  coatBar.rotation.z = Math.PI / 2;
  coatBar.position.set(0, 0.96, 0.256);
  g.add(coatBar);

  // 5) 4D Height-Adjustable Sculpted T-Armrests with Brushed Uprights & Rounded Gel Pads
  if (hasArms) {
    [-0.258, 0.258].forEach((ax) => {
      const underArm = new THREE.Mesh(new THREE.BoxGeometry(0.08, 0.022, 0.042), baseM);
      underArm.position.set(ax * 0.85, 0.425, 0.02);
      g.add(underArm);

      const post = new THREE.Mesh(new THREE.BoxGeometry(0.024, 0.205, 0.036), baseM);
      post.position.set(ax, 0.53, 0.02);
      g.add(post);

      const pad = new THREE.Mesh(new THREE.CapsuleGeometry(0.022, 0.21, 4, 8), mats.chairBlk);
      pad.rotation.x = Math.PI / 2;
      pad.scale.set(1.5, 1.0, 0.65);
      pad.position.set(ax, 0.638, 0.005);
      pad.castShadow = true;
      g.add(pad);
    });
  }

  // 6) Contoured Beveled Winged Headrest with Twin Brushed Struts
  if (hasHeadrest) {
    [-0.045, 0.045].forEach((nx) => {
      const neck = new THREE.Mesh(new THREE.BoxGeometry(0.018, 0.095, 0.02), baseM);
      neck.position.set(nx, 1.028, 0.236);
      g.add(neck);
    });

    const headCenter = new THREE.Mesh(CHAIR_HEADREST_GEO, fabric);
    headCenter.rotation.x = Math.PI / 2 - 0.14;
    headCenter.position.set(0, 1.095, 0.22);
    headCenter.castShadow = true;
    g.add(headCenter);
  }

  if (opts.jacketMat) {
    const jkt = new THREE.Mesh(new THREE.BoxGeometry(0.45, 0.34, 0.06), opts.jacketMat);
    jkt.position.set(0, 0.73, 0.252);
    g.add(jkt);
    [-0.12, 0.12].forEach((lx) => {
      const collar = new THREE.Mesh(new THREE.BoxGeometry(0.11, 0.075, 0.045), opts.jacketMat);
      collar.position.set(lx, 0.92, 0.245);
      collar.rotation.z = lx < 0 ? 0.22 : -0.22;
      g.add(collar);
    });
  }

  return g;
}

/**
 * Legacy Workstation (Before-Remodeling Scene) with upgraded chair & monitor detail.
 */
export function createDeskUnit(
  mats: MaterialLibrary,
  x: number,
  z: number,
  rotY = 0,
  opts: { jacket?: boolean } = {}
): THREE.Group {
  const g = new THREE.Group();
  g.position.set(x, 0, z);
  g.rotation.y = rotY;

  const top = new THREE.Mesh(new THREE.BoxGeometry(1.4, 0.038, 0.75), mats.wood);
  top.position.set(0, 0.73, 0);
  top.castShadow = true;
  top.receiveShadow = true;
  g.add(top);

  const legR = new THREE.Mesh(new THREE.BoxGeometry(0.045, 0.71, 0.68), mats.metalGray);
  legR.position.set(0.65, 0.355, 0);
  g.add(legR);

  const modesty = new THREE.Mesh(new THREE.BoxGeometry(1.26, 0.36, 0.022), mats.wood);
  modesty.position.set(0.05, 0.52, -0.32);
  g.add(modesty);

  const ped = new THREE.Mesh(new THREE.BoxGeometry(0.4, 0.65, 0.52), mats.metalGray);
  ped.position.set(-0.46, 0.33, 0.06);
  g.add(ped);
  [0.14, 0.36, 0.56].forEach((dy) => {
    const handle = new THREE.Mesh(new THREE.BoxGeometry(0.14, 0.015, 0.015), mats.alum);
    handle.position.set(-0.46, dy, 0.326);
    g.add(handle);
  });

  [-0.24, 0.24].forEach((mx) => {
    const base = new THREE.Mesh(new THREE.BoxGeometry(0.16, 0.014, 0.14), mats.monitor);
    base.position.set(mx, 0.755, -0.22);
    g.add(base);

    const stand = new THREE.Mesh(new THREE.BoxGeometry(0.036, 0.14, 0.036), mats.monitor);
    stand.position.set(mx, 0.82, -0.22);
    g.add(stand);

    const bezel = new THREE.Mesh(new THREE.BoxGeometry(0.47, 0.29, 0.022), mats.monitor);
    bezel.position.set(mx, 0.96, -0.2);
    g.add(bezel);

    const scr = new THREE.Mesh(new THREE.BoxGeometry(0.44, 0.26, 0.008), mats.screen);
    scr.position.set(mx, 0.96, -0.186);
    g.add(scr);
  });

  const kb = new THREE.Mesh(new THREE.BoxGeometry(0.38, 0.015, 0.14), mats.monitor);
  kb.position.set(-0.04, 0.756, 0.06);
  g.add(kb);

  const mouse = new THREE.Mesh(new THREE.BoxGeometry(0.058, 0.02, 0.1), mats.monitor);
  mouse.position.set(0.24, 0.758, 0.06);
  g.add(mouse);

  const binder = new THREE.Mesh(new THREE.BoxGeometry(0.16, 0.26, 0.24), mats.binderBlue);
  binder.position.set(0.55, 0.88, -0.18);
  g.add(binder);

  g.add(
    createErgonomicChair(mats, 0, 0.44, 0, {
      fabricMat: mats.chairBlk,
      baseMat: mats.metalGray,
      jacketMat: opts.jacket ? mats.jacketNavy : undefined,
    })
  );

  return g;
}

export function createCurvedHead(
  mats: MaterialLibrary,
  x: number,
  z: number,
  rotY = 0,
  hasGuestChair = true
): THREE.Group {
  const g = new THREE.Group();
  g.position.set(x, 0, z);
  g.rotation.y = rotY;

  const cyl = new THREE.Mesh(
    new THREE.CylinderGeometry(0.75, 0.75, 0.04, 18, 1, false, 0, Math.PI),
    mats.wood
  );
  cyl.position.set(0, 0.73, 0);
  cyl.castShadow = true;
  cyl.receiveShadow = true;
  g.add(cyl);

  const leg = new THREE.Mesh(new THREE.CylinderGeometry(0.036, 0.036, 0.71, 10), mats.metalGray);
  leg.position.set(0.45, 0.355, 0);
  g.add(leg);

  const foot = new THREE.Mesh(new THREE.CylinderGeometry(0.14, 0.15, 0.02, 12), mats.metalGray);
  foot.position.set(0.45, 0.01, 0);
  g.add(foot);

  if (hasGuestChair) {
    g.add(
      createErgonomicChair(mats, 0.98, 0, Math.PI / 2, {
        fabricMat: mats.chairBlue,
        baseMat: mats.metalGray,
        hasHeadrest: false,
        scale: 0.92,
      })
    );
  }

  return g;
}

export function createPartition(
  mats: MaterialLibrary,
  x: number,
  z: number,
  len: number,
  rotY = 0,
  colorHex = 0x7eb0a5,
  hasTopGlass = true,
  height = 1.24
): THREE.Group {
  const g = new THREE.Group();
  g.position.set(x, 0, z);
  g.rotation.y = rotY;

  const fab = new THREE.MeshStandardMaterial({ color: colorHex, roughness: 0.85 });
  const bodyH = hasTopGlass ? height - 0.28 : height - 0.04;

  const body = new THREE.Mesh(new THREE.BoxGeometry(len, bodyH, 0.045), fab);
  body.position.set(0, bodyH / 2 + 0.02, 0);
  body.castShadow = true;
  g.add(body);

  if (hasTopGlass) {
    const pane = new THREE.Mesh(new THREE.BoxGeometry(len - 0.05, 0.24, 0.015), mats.glassClear);
    pane.position.set(0, bodyH + 0.14, 0);
    g.add(pane);
  }

  const cap = new THREE.Mesh(new THREE.BoxGeometry(len, 0.035, 0.05), mats.alum);
  cap.position.set(0, height, 0);
  g.add(cap);

  return g;
}

/**
 * Precision Architectural Steel Storage Cabinet (recessed toe-kick plinth, shadow-gap doors,
 * flush recessed pocket handles, brushed key cylinder lock, and metallic index card holders).
 */
export function createCabinet(
  mats: MaterialLibrary,
  x: number,
  z: number,
  rotY = 0,
  w = 0.88,
  h = 1.82,
  d = 0.45,
  materialOverride?: THREE.Material
): THREE.Group {
  const g = new THREE.Group();
  g.position.set(x, 0, z);
  g.rotation.y = rotY;

  const mat = materialOverride ?? mats.cabinetGray;

  const plinth = new THREE.Mesh(new THREE.BoxGeometry(w - 0.03, 0.06, d - 0.03), mats.moldingDark);
  plinth.position.y = 0.03;
  g.add(plinth);

  const bodyH = Math.max(0.2, h - 0.06);
  const body = new THREE.Mesh(new THREE.BoxGeometry(w, bodyH, d), mat);
  body.position.y = 0.06 + bodyH / 2;
  body.castShadow = true;
  body.receiveShadow = true;
  g.add(body);

  const topCap = new THREE.Mesh(
    new THREE.BoxGeometry(w + 0.018, 0.022, d + 0.018),
    mats.deskModernTop
  );
  topCap.position.y = h - 0.008;
  g.add(topCap);

  const doorFaceZ = d / 2 + 0.005;
  // Crisp shadow-gap door reveals (vertical center + top/bottom perimeter grooves)
  const seam = new THREE.Mesh(new THREE.BoxGeometry(0.01, bodyH - 0.04, 0.008), mats.moldingDark);
  seam.position.set(0, 0.06 + bodyH / 2, doorFaceZ);
  g.add(seam);

  const midReveal = new THREE.Mesh(new THREE.BoxGeometry(w - 0.03, 0.008, 0.006), mats.moldingDark);
  midReveal.position.set(0, 0.06 + bodyH * 0.5, doorFaceZ);
  g.add(midReveal);

  // Satin-brushed architectural vertical bar pulls with twin standoffs
  [-0.072, 0.072].forEach((hx) => {
    const pocket = new THREE.Mesh(new THREE.BoxGeometry(0.03, 0.16, 0.008), mats.steelDark);
    pocket.position.set(hx, 0.06 + bodyH * 0.53, doorFaceZ + 0.003);
    g.add(pocket);

    const bar = new THREE.Mesh(new THREE.CylinderGeometry(0.0065, 0.0065, 0.145, 8), mats.chrome);
    bar.position.set(hx, 0.06 + bodyH * 0.53, doorFaceZ + 0.018);
    g.add(bar);

    [-0.055, 0.055].forEach((sy) => {
      const stand = new THREE.Mesh(new THREE.CylinderGeometry(0.0045, 0.0045, 0.016, 6), mats.chrome);
      stand.rotation.x = Math.PI / 2;
      stand.position.set(hx, 0.06 + bodyH * 0.53 + sy, doorFaceZ + 0.01);
      g.add(stand);

      const cap = new THREE.Mesh(new THREE.CylinderGeometry(0.0072, 0.0072, 0.006, 8), mats.moldingChampagne);
      cap.position.set(hx, 0.06 + bodyH * 0.53 + sy * 1.32, doorFaceZ + 0.018);
      g.add(cap);
    });
  });

  const lockEscutcheon = new THREE.Mesh(new THREE.CylinderGeometry(0.02, 0.02, 0.006, 14), mats.moldingChampagne);
  lockEscutcheon.rotation.x = Math.PI / 2;
  lockEscutcheon.position.set(0.036, 0.06 + bodyH * 0.64, doorFaceZ + 0.002);
  g.add(lockEscutcheon);

  const keyLock = new THREE.Mesh(new THREE.CylinderGeometry(0.014, 0.014, 0.014, 12), mats.chrome);
  keyLock.rotation.x = Math.PI / 2;
  keyLock.position.set(0.036, 0.06 + bodyH * 0.64, doorFaceZ + 0.006);
  g.add(keyLock);

  if (h >= 1.0) {
    [-w * 0.25, w * 0.25].forEach((lx) => {
      const holder = new THREE.Mesh(new THREE.BoxGeometry(0.104, 0.05, 0.008), mats.alum);
      holder.position.set(lx, h - 0.18, doorFaceZ + 0.004);
      g.add(holder);
      const labelCard = new THREE.Mesh(new THREE.BoxGeometry(0.084, 0.034, 0.006), mats.whiteApp);
      labelCard.position.set(lx, h - 0.18, doorFaceZ + 0.007);
      g.add(labelCard);
      // Subtle top cabinet ventilation louvers
      for (let v = 0; v < 3; v++) {
        const vent = new THREE.Mesh(new THREE.BoxGeometry(0.16, 0.005, 0.006), mats.moldingDark);
        vent.position.set(lx, h - 0.08 - v * 0.016, doorFaceZ + 0.003);
        g.add(vent);
      }
    });
  }

  return g;
}

/**
 * Precision Modern Slim Water Purifier (정수기: 슬림 화이트/샴페인 바디, 스테인리스 출수 코크,
 * 온·냉·정수 LED 상태 링, 타공 물받이 트레이, 상단 터치 디스플레이, 종이컵 디스펜서).
 */
export function createWaterPurifier(
  mats: MaterialLibrary,
  x: number,
  z: number,
  rotY = 0,
  variant: 'standing' | 'countertop' = 'standing'
): THREE.Group {
  const g = new THREE.Group();
  g.position.set(x, 0, z);
  g.rotation.y = rotY;

  const isStanding = variant === 'standing';
  const bodyW = isStanding ? 0.3 : 0.22;
  const bodyH = isStanding ? 1.18 : 0.44;
  const bodyD = isStanding ? 0.36 : 0.36;

  const mainBody = new THREE.Mesh(new THREE.BoxGeometry(bodyW, bodyH, bodyD), mats.whiteApp);
  mainBody.position.set(0, bodyH / 2, 0);
  mainBody.castShadow = true;
  mainBody.receiveShadow = true;
  g.add(mainBody);

  [-bodyW / 2 + 0.008, bodyW / 2 - 0.008].forEach((tx) => {
    const trim = new THREE.Mesh(
      new THREE.BoxGeometry(0.014, bodyH - 0.02, 0.016),
      mats.moldingChampagne
    );
    trim.position.set(tx, bodyH / 2, bodyD / 2 - 0.004);
    g.add(trim);
  });

  const bayY = isStanding ? 0.86 : 0.19;
  const bayH = 0.28;
  const alcove = new THREE.Mesh(
    new THREE.BoxGeometry(bodyW - 0.05, bayH, 0.09),
    mats.moldingDark
  );
  alcove.position.set(0, bayY, bodyD / 2 - 0.032);
  g.add(alcove);

  const nozzleHead = new THREE.Mesh(new THREE.BoxGeometry(0.09, 0.032, 0.08), mats.chrome);
  nozzleHead.position.set(0, bayY + bayH / 2 - 0.022, bodyD / 2 + 0.018);
  g.add(nozzleHead);

  const spout = new THREE.Mesh(new THREE.CylinderGeometry(0.009, 0.008, 0.042, 8), mats.chrome);
  spout.position.set(0, bayY + bayH / 2 - 0.052, bodyD / 2 + 0.036);
  g.add(spout);

  // Dual brushed push-lever paddles + UV-C sterilization indicator
  [-0.036, 0.036].forEach((lx, idx) => {
    const paddle = new THREE.Mesh(
      new THREE.BoxGeometry(0.026, 0.072, 0.01),
      idx === 0 ? mats.chrome : mats.alum
    );
    paddle.position.set(lx, bayY + 0.01, bodyD / 2 + 0.002);
    g.add(paddle);
  });

  const panelY = bayY + bayH / 2 + 0.065;
  const touchPanel = new THREE.Mesh(
    new THREE.BoxGeometry(bodyW - 0.04, 0.09, 0.012),
    mats.monitor
  );
  touchPanel.position.set(0, panelY, bodyD / 2 + 0.004);
  g.add(touchPanel);

  [
    { ox: -0.055, col: 0xef4444 },
    { ox: 0.0, col: 0x38bdf8 },
    { ox: 0.055, col: 0xf8fafc },
  ].forEach(({ ox, col }) => {
    const led = new THREE.Mesh(
      new THREE.BoxGeometry(0.022, 0.022, 0.008),
      new THREE.MeshBasicMaterial({ color: col })
    );
    led.position.set(ox, panelY, bodyD / 2 + 0.011);
    g.add(led);
  });

  const uvcBadge = new THREE.Mesh(
    new THREE.BoxGeometry(0.048, 0.01, 0.008),
    new THREE.MeshBasicMaterial({ color: 0x67e8f9 })
  );
  uvcBadge.position.set(0, panelY - 0.032, bodyD / 2 + 0.011);
  g.add(uvcBadge);

  const dripTray = new THREE.Mesh(new THREE.BoxGeometry(bodyW - 0.04, 0.022, 0.11), mats.chrome);
  dripTray.position.set(0, bayY - bayH / 2 + 0.008, bodyD / 2 + 0.038);
  g.add(dripTray);
  for (let gx = -0.06; gx <= 0.06; gx += 0.03) {
    const grateBar = new THREE.Mesh(new THREE.BoxGeometry(0.006, 0.005, 0.088), mats.moldingDark);
    grateBar.position.set(gx, bayY - bayH / 2 + 0.021, bodyD / 2 + 0.038);
    g.add(grateBar);
  }

  // Sculpted brushed-chrome top crown bevel
  const topCrown = new THREE.Mesh(
    new THREE.BoxGeometry(bodyW - 0.012, 0.016, bodyD - 0.012),
    mats.alum
  );
  topCrown.position.set(0, bodyH + 0.008, 0);
  g.add(topCrown);

  // Translucent water glass with realistic water level resting on slotted stainless drip tray
  const waterGlass = new THREE.Mesh(
    new THREE.CylinderGeometry(0.028, 0.023, 0.088, 12),
    mats.glassClear
  );
  waterGlass.position.set(0, bayY - bayH / 2 + 0.066, bodyD / 2 + 0.042);
  g.add(waterGlass);
  const waterFill = new THREE.Mesh(
    new THREE.CylinderGeometry(0.024, 0.021, 0.056, 10),
    new THREE.MeshBasicMaterial({ color: 0xbae6fd, transparent: true, opacity: 0.45 })
  );
  waterFill.position.set(0, bayY - bayH / 2 + 0.052, bodyD / 2 + 0.042);
  g.add(waterFill);

  if (isStanding) {
    // Side magnetic cup-holder bracket + transparent dispenser tube + stacked paper cups + metallic cap
    const cupBracket = new THREE.Mesh(new THREE.BoxGeometry(0.036, 0.028, 0.044), mats.alum);
    cupBracket.position.set(bodyW / 2 + 0.012, 0.94, 0.02);
    g.add(cupBracket);
    const cupTube = new THREE.Mesh(
      new THREE.CylinderGeometry(0.038, 0.038, 0.36, 12),
      mats.glassClear
    );
    cupTube.position.set(bodyW / 2 + 0.044, 0.94, 0.02);
    g.add(cupTube);
    const cupStack = new THREE.Mesh(
      new THREE.CylinderGeometry(0.031, 0.027, 0.24, 12),
      mats.whiteApp
    );
    cupStack.position.set(bodyW / 2 + 0.044, 0.9, 0.02);
    g.add(cupStack);
    const cupCap = new THREE.Mesh(
      new THREE.CylinderGeometry(0.04, 0.04, 0.024, 12),
      mats.moldingDark
    );
    cupCap.position.set(bodyW / 2 + 0.044, 1.13, 0.02);
    g.add(cupCap);

    // Recessed brushed base plinth + brushed stainless kick-plate strip
    const baseFoot = new THREE.Mesh(
      new THREE.BoxGeometry(bodyW + 0.02, 0.035, bodyD + 0.02),
      mats.moldingDark
    );
    baseFoot.position.set(0, 0.0175, 0);
    g.add(baseFoot);
    const kickTrim = new THREE.Mesh(
      new THREE.BoxGeometry(bodyW - 0.02, 0.01, 0.01),
      mats.alum
    );
    kickTrim.position.set(0, 0.038, bodyD / 2 + 0.006);
    g.add(kickTrim);
  }

  return g;
}

/**
 * Precision Enterprise Multifunction Copier / Printer (복합기: 3단 용지함 + A4 잔량 게이지 +
 * 바이패스 트레이 + 출력 배지부 용지 + ADF 자동급지대 + 각도조절 컬러 터치패널 + 캐스터 휠).
 */
export function createCopierMFP(
  mats: MaterialLibrary,
  x: number,
  z: number,
  rotY = 0
): THREE.Group {
  const g = new THREE.Group();
  g.position.set(x, 0, z);
  g.rotation.y = rotY;

  // 4 Heavy-duty locking casters
  [
    [-0.26, -0.25],
    [0.26, -0.25],
    [-0.26, 0.25],
    [0.26, 0.25],
  ].forEach(([cx, cz]) => {
    const caster = new THREE.Mesh(new THREE.CylinderGeometry(0.024, 0.024, 0.026, 8), mats.steelBeam);
    caster.rotation.z = Math.PI / 2;
    caster.position.set(cx, 0.024, cz);
    g.add(caster);
  });

  const base = new THREE.Mesh(new THREE.BoxGeometry(0.66, 0.7, 0.64), mats.whiteApp);
  base.position.y = 0.39;
  base.castShadow = true;
  base.receiveShadow = true;
  g.add(base);

  // Dark accent vertical side trim + CMYK toner status indicators
  const sideStripe = new THREE.Mesh(new THREE.BoxGeometry(0.06, 0.68, 0.012), mats.steelDark);
  sideStripe.position.set(-0.27, 0.39, 0.323);
  g.add(sideStripe);
  [0x06b6d4, 0xec4899, 0xeab308, 0x0f172a].forEach((hex, i) => {
    const dot = new THREE.Mesh(
      new THREE.BoxGeometry(0.024, 0.012, 0.008),
      new THREE.MeshBasicMaterial({ color: hex })
    );
    dot.position.set(-0.27, 0.66 - i * 0.028, 0.33);
    g.add(dot);
  });

  [0.16, 0.36, 0.56].forEach((ty, idx) => {
    const drawerLine = new THREE.Mesh(new THREE.BoxGeometry(0.5, 0.01, 0.01), mats.steelDark);
    drawerLine.position.set(0.05, ty + 0.08, 0.323);
    g.add(drawerLine);

    const handle = new THREE.Mesh(new THREE.BoxGeometry(0.16, 0.024, 0.018), mats.metalGray);
    handle.position.set(0.05, ty, 0.326);
    g.add(handle);

    const paperGauge = new THREE.Mesh(new THREE.BoxGeometry(0.036, 0.045, 0.008), mats.alum);
    paperGauge.position.set(0.24, ty, 0.324);
    g.add(paperGauge);

    const paperFill = new THREE.Mesh(
      new THREE.BoxGeometry(0.024, 0.032 - idx * 0.006, 0.005),
      mats.whiteApp
    );
    paperFill.position.set(0.24, ty - idx * 0.003, 0.328);
    g.add(paperFill);
  });

  // Fold-out right-side manual bypass tray with paper-width guides + left stapling finisher catch tray
  const bypassTray = new THREE.Mesh(new THREE.BoxGeometry(0.18, 0.016, 0.34), mats.steelDark);
  bypassTray.position.set(0.41, 0.56, 0.0);
  bypassTray.rotation.z = 0.24;
  g.add(bypassTray);
  [-0.1, 0.1].forEach((gz) => {
    const guide = new THREE.Mesh(new THREE.BoxGeometry(0.14, 0.014, 0.012), mats.alum);
    guide.position.set(0.41, 0.576, gz);
    guide.rotation.z = 0.24;
    g.add(guide);
  });

  const finisherTray = new THREE.Mesh(new THREE.BoxGeometry(0.22, 0.016, 0.38), mats.steelDark);
  finisherTray.position.set(-0.43, 0.78, 0.0);
  finisherTray.rotation.z = -0.18;
  g.add(finisherTray);

  const outputBay = new THREE.Mesh(new THREE.BoxGeometry(0.62, 0.16, 0.6), mats.moldingDark);
  outputBay.position.set(0, 0.82, 0);
  g.add(outputBay);

  const bayLight = new THREE.Mesh(new THREE.BoxGeometry(0.32, 0.008, 0.016), mats.warmLedGlow);
  bayLight.position.set(-0.06, 0.892, 0.12);
  g.add(bayLight);

  const outputSheet = new THREE.Mesh(new THREE.BoxGeometry(0.26, 0.022, 0.32), mats.whiteApp);
  outputSheet.position.set(-0.08, 0.755, 0.06);
  outputSheet.rotation.y = 0.08;
  g.add(outputSheet);

  const scanner = new THREE.Mesh(new THREE.BoxGeometry(0.68, 0.14, 0.64), mats.whiteApp);
  scanner.position.set(0, 0.97, 0);
  scanner.castShadow = true;
  g.add(scanner);

  // RFID Employee Card Tap Reader Pad on front-right scanner ledge
  const cardPad = new THREE.Mesh(new THREE.BoxGeometry(0.085, 0.014, 0.11), mats.monitor);
  cardPad.position.set(0.26, 1.045, 0.25);
  g.add(cardPad);
  const cardLed = new THREE.Mesh(
    new THREE.TorusGeometry(0.018, 0.003, 6, 12),
    new THREE.MeshBasicMaterial({ color: 0x38bdf8 })
  );
  cardLed.rotation.x = Math.PI / 2;
  cardLed.position.set(0.26, 1.054, 0.25);
  g.add(cardLed);

  const adfLid = new THREE.Mesh(new THREE.BoxGeometry(0.64, 0.095, 0.56), mats.steelDark);
  adfLid.position.set(0, 1.085, -0.02);
  adfLid.castShadow = true;
  g.add(adfLid);

  const adfTray = new THREE.Mesh(new THREE.BoxGeometry(0.28, 0.015, 0.24), mats.alum);
  adfTray.position.set(0.16, 1.14, -0.02);
  adfTray.rotation.z = -0.14;
  g.add(adfTray);

  // Articulated tiltable 10" color touchscreen console + physical Start/Stop keypad
  const armJoint = new THREE.Mesh(new THREE.BoxGeometry(0.04, 0.04, 0.08), mats.steelDark);
  armJoint.position.set(0.22, 0.98, 0.33);
  g.add(armJoint);

  const panelFrame = new THREE.Mesh(new THREE.BoxGeometry(0.28, 0.15, 0.026), mats.monitor);
  panelFrame.position.set(0.22, 1.02, 0.36);
  panelFrame.rotation.x = -0.56;
  g.add(panelFrame);

  const panelScreen = new THREE.Mesh(
    new THREE.BoxGeometry(0.18, 0.11, 0.008),
    mats.screenPresentation
  );
  panelScreen.position.set(0.19, 1.026, 0.372);
  panelScreen.rotation.x = -0.56;
  g.add(panelScreen);

  const startBtn = new THREE.Mesh(
    new THREE.CylinderGeometry(0.014, 0.014, 0.008, 10),
    new THREE.MeshBasicMaterial({ color: 0x10b981 })
  );
  startBtn.rotation.x = Math.PI / 2 - 0.56;
  startBtn.position.set(0.32, 1.005, 0.382);
  g.add(startBtn);

  return g;
}

/**
 * Heavy-Duty Office Security Document Shredder (보안 세단기: 투입구 용지 + 내부 파쇄지 창 + 상태 LED + 캐스터).
 */
export function createShredder(
  mats: MaterialLibrary,
  x: number,
  z: number,
  rotY = 0
): THREE.Group {
  const g = new THREE.Group();
  g.position.set(x, 0, z);
  g.rotation.y = rotY;

  const body = new THREE.Mesh(new THREE.BoxGeometry(0.52, 0.86, 0.44), mats.steelDark);
  body.position.y = 0.47;
  body.castShadow = true;
  g.add(body);

  // Front bin pull handle recess
  const binGrip = new THREE.Mesh(new THREE.BoxGeometry(0.18, 0.032, 0.016), mats.alum);
  binGrip.position.set(0, 0.78, 0.224);
  g.add(binGrip);

  const topDeck = new THREE.Mesh(new THREE.BoxGeometry(0.53, 0.075, 0.45), mats.moldingDark);
  topDeck.position.y = 0.93;
  g.add(topDeck);

  const slotBezel = new THREE.Mesh(new THREE.BoxGeometry(0.39, 0.012, 0.044), mats.alum);
  slotBezel.position.set(0, 0.968, 0.04);
  g.add(slotBezel);

  const slot = new THREE.Mesh(new THREE.BoxGeometry(0.36, 0.016, 0.025), mats.monitor);
  slot.position.set(0, 0.97, 0.04);
  g.add(slot);

  // White document sheet angled slightly as it feeds into the shredder slot + printed text lines
  const feedSheet = new THREE.Mesh(new THREE.BoxGeometry(0.22, 0.12, 0.006), mats.whiteApp);
  feedSheet.position.set(-0.02, 1.02, 0.025);
  feedSheet.rotation.x = -0.25;
  g.add(feedSheet);
  [0.012, 0.036].forEach((ly) => {
    const printBar = new THREE.Mesh(new THREE.BoxGeometry(0.16, 0.006, 0.008), mats.metalGray);
    printBar.position.set(-0.02, 1.0 + ly, 0.029 - ly * 0.24);
    printBar.rotation.x = -0.25;
    g.add(printBar);
  });

  // Dual FWD (emerald) / REV (amber) status indicators + top safety badge
  const statusLed = new THREE.Mesh(
    new THREE.BoxGeometry(0.042, 0.012, 0.012),
    new THREE.MeshBasicMaterial({ color: 0x10b981 })
  );
  statusLed.position.set(0.16, 0.97, 0.15);
  g.add(statusLed);
  const revLed = new THREE.Mesh(
    new THREE.BoxGeometry(0.024, 0.012, 0.012),
    new THREE.MeshBasicMaterial({ color: 0xf59e0b })
  );
  revLed.position.set(0.205, 0.97, 0.15);
  g.add(revLed);

  // Translucent fill-level window with visible shredded white paper pile inside
  const shredFill = new THREE.Mesh(new THREE.BoxGeometry(0.044, 0.18, 0.008), mats.whiteApp);
  shredFill.position.set(0, 0.36, 0.221);
  g.add(shredFill);
  const binWindow = new THREE.Mesh(new THREE.BoxGeometry(0.055, 0.34, 0.01), mats.glassClear);
  binWindow.position.set(0, 0.45, 0.224);
  g.add(binWindow);

  [
    [-0.2, -0.16],
    [0.2, -0.16],
    [-0.2, 0.16],
    [0.2, 0.16],
  ].forEach(([cx, cz]) => {
    const wheel = new THREE.Mesh(new THREE.CylinderGeometry(0.025, 0.025, 0.024, 8), mats.steelBeam);
    wheel.rotation.z = Math.PI / 2;
    wheel.position.set(cx, 0.025, cz);
    g.add(wheel);
  });

  return g;
}

/**
 * Flagship Ultra-Slim OLED Wall / Stand Display (Samsung The Wall / Executive Gallery Grade):
 * - Chamfered hairline metallic frame + warm ambient rear wall-wash LED backlight halo
 * - Perforated B&O-style acoustic soundbar with chamfered brass/chrome end caps
 * - 4K Auto-Framing PTZ Video Conference Camera Bar with central optical lens + dual beamforming mic arrays
 */
export function createWallTVDisplay(
  mats: MaterialLibrary,
  x: number,
  yCenter: number,
  z: number,
  rotY = 0,
  w = 1.8,
  h = 1.04,
  opts: {
    screenMat?: THREE.Material;
    hasSoundbar?: boolean;
    hasCamera?: boolean;
    hasFloorStand?: boolean;
  } = {}
): THREE.Group {
  const g = new THREE.Group();
  g.position.set(x, 0, z);
  g.rotation.y = rotY;

  const scrMat = opts.screenMat ?? mats.screenPresentation;

  // Rear recessed wall mount + dual articulated twin-arm brackets + warm ambient halo backlight
  const bracket = new THREE.Mesh(new THREE.BoxGeometry(w * 0.48, h * 0.38, 0.024), mats.moldingDark);
  bracket.position.set(0, yCenter, 0.012);
  g.add(bracket);

  [-w * 0.16, w * 0.16].forEach((bx) => {
    const arm = new THREE.Mesh(new THREE.BoxGeometry(0.036, 0.048, 0.032), mats.steelDark);
    arm.position.set(bx, yCenter, 0.032);
    g.add(arm);
  });

  const ambientHalo = new THREE.Mesh(
    new THREE.BoxGeometry(w - 0.12, h - 0.12, 0.012),
    mats.warmLedGlow
  );
  ambientHalo.position.set(0, yCenter, 0.026);
  g.add(ambientHalo);

  // Ultra-slim metallic bezel chassis + brushed aluminum outer chamfer rim
  const rim = new THREE.Mesh(new THREE.BoxGeometry(w + 0.018, h + 0.018, 0.02), mats.alum);
  rim.position.set(0, yCenter, 0.048);
  g.add(rim);

  const bezel = new THREE.Mesh(new THREE.BoxGeometry(w, h, 0.032), mats.monitor);
  bezel.position.set(0, yCenter, 0.056);
  bezel.castShadow = true;
  g.add(bezel);

  // Active high-contrast OLED screen surface
  const screen = new THREE.Mesh(new THREE.BoxGeometry(w - 0.042, h - 0.042, 0.008), scrMat);
  screen.position.set(0, yCenter, 0.075);
  g.add(screen);

  // Lower-chin brushed metallic emblem bar + center standby/active status LED
  const chinEmblem = new THREE.Mesh(new THREE.BoxGeometry(0.095, 0.007, 0.005), mats.chrome);
  chinEmblem.position.set(0, yCenter - h / 2 + 0.014, 0.075);
  g.add(chinEmblem);

  const statusDot = new THREE.Mesh(
    new THREE.BoxGeometry(0.024, 0.005, 0.006),
    new THREE.MeshBasicMaterial({ color: 0x38bdf8 })
  );
  statusDot.position.set(0, yCenter - h / 2 + 0.006, 0.076);
  g.add(statusDot);

  // Executive Acoustic Soundbar with woven acoustic center grille, satin-brass ribbon & control pips
  if (opts.hasSoundbar ?? true) {
    const barW = Math.min(w * 0.72, 1.48);
    const barY = yCenter - h / 2 - 0.085;
    const soundbar = new THREE.Mesh(new THREE.BoxGeometry(barW, 0.082, 0.098), mats.moldingDark);
    soundbar.position.set(0, barY, 0.07);
    soundbar.castShadow = true;
    g.add(soundbar);

    const grille = new THREE.Mesh(new THREE.BoxGeometry(barW - 0.08, 0.056, 0.012), mats.partFeltCharcoal);
    grille.position.set(0, barY, 0.12);
    g.add(grille);

    // Subtle B&O acoustic horizontal satin-brass accent rib across soundbar front
    const barRibbon = new THREE.Mesh(
      new THREE.BoxGeometry(barW - 0.06, 0.006, 0.016),
      mats.moldingChampagne
    );
    barRibbon.position.set(0, barY + 0.034, 0.118);
    g.add(barRibbon);

    // Top capacitive control pips (vol-, mute, vol+, BT)
    [-0.045, -0.015, 0.015, 0.045].forEach((px, pIdx) => {
      const pip = new THREE.Mesh(
        new THREE.CylinderGeometry(0.005, 0.005, 0.004, 8),
        pIdx === 1 ? mats.chrome : mats.alum
      );
      pip.position.set(px, barY + 0.043, 0.088);
      g.add(pip);
    });

    [-barW / 2 + 0.014, barW / 2 - 0.014].forEach((ex) => {
      const cap = new THREE.Mesh(new THREE.BoxGeometry(0.024, 0.084, 0.102), mats.chrome);
      cap.position.set(ex, barY, 0.07);
      g.add(cap);
    });
  }

  // Flagship 4K Auto-Framing PTZ Video Conference Bar + Optical Lens Collar + Dual Beamforming Mics
  if (opts.hasCamera ?? true) {
    const camY = yCenter + h / 2 + 0.048;
    const camBar = new THREE.Mesh(new THREE.BoxGeometry(0.56, 0.058, 0.078), mats.moldingDark);
    camBar.position.set(0, camY, 0.07);
    g.add(camBar);

    const camTopBevel = new THREE.Mesh(new THREE.BoxGeometry(0.52, 0.008, 0.064), mats.alum);
    camTopBevel.position.set(0, camY + 0.032, 0.07);
    g.add(camTopBevel);

    [-0.18, 0.18].forEach((mx) => {
      const micGrille = new THREE.Mesh(new THREE.BoxGeometry(0.12, 0.036, 0.01), mats.alum);
      micGrille.position.set(mx, camY, 0.11);
      g.add(micGrille);
    });

    const lensHood = new THREE.Mesh(new THREE.CylinderGeometry(0.03, 0.032, 0.022, 16), mats.moldingDark);
    lensHood.rotation.x = Math.PI / 2;
    lensHood.position.set(0, camY, 0.112);
    g.add(lensHood);

    const lensRing = new THREE.Mesh(new THREE.CylinderGeometry(0.024, 0.024, 0.036, 14), mats.chrome);
    lensRing.rotation.x = Math.PI / 2;
    lensRing.position.set(0, camY, 0.116);
    g.add(lensRing);

    const lensGlass = new THREE.Mesh(
      new THREE.CylinderGeometry(0.016, 0.016, 0.01, 14),
      new THREE.MeshBasicMaterial({ color: 0x38bdf8 })
    );
    lensGlass.rotation.x = Math.PI / 2;
    lensGlass.position.set(0, camY, 0.135);
    g.add(lensGlass);

    const activeLed = new THREE.Mesh(
      new THREE.BoxGeometry(0.016, 0.008, 0.008),
      new THREE.MeshBasicMaterial({ color: 0x10b981 })
    );
    activeLed.position.set(0.06, camY, 0.112);
    g.add(activeLed);
  }

  if (opts.hasFloorStand) {
    const basePlate = new THREE.Mesh(new THREE.BoxGeometry(0.86, 0.035, 0.52), mats.moldingDark);
    basePlate.position.set(0, 0.018, 0.08);
    g.add(basePlate);
    [-0.22, 0.22].forEach((px) => {
      const pole = new THREE.Mesh(new THREE.CylinderGeometry(0.024, 0.024, yCenter, 10), mats.chrome);
      pole.position.set(px, yCenter / 2, 0.03);
      g.add(pole);
    });
  }

  return g;
}

/**
 * Flagship Tower Standing Air Conditioner (WindFree / Object Collection Grade):
 * Chamfered corner pillars, dual circular turbine air-discharge rings with chrome bezels,
 * backlit LED temperature indicator, brushed champagne waist trim, and slatted intake grille.
 */
export function createStandingAC(
  mats: MaterialLibrary,
  x: number,
  z: number,
  rotY = 0
): THREE.Group {
  const g = new THREE.Group();
  g.position.set(x, 0, z);
  g.rotation.y = rotY;

  const basePlinth = new THREE.Mesh(new THREE.BoxGeometry(0.5, 0.06, 0.34), mats.moldingDark);
  basePlinth.position.y = 0.03;
  g.add(basePlinth);

  const body = new THREE.Mesh(new THREE.BoxGeometry(0.46, 1.8, 0.34), mats.whiteApp);
  body.position.y = 0.96;
  body.castShadow = true;
  body.receiveShadow = true;
  g.add(body);

  // Softly rounded vertical front corner bevels
  [-0.23, 0.23].forEach((cx) => {
    const corner = new THREE.Mesh(new THREE.CylinderGeometry(0.032, 0.032, 1.8, 12), mats.whiteApp);
    corner.position.set(cx, 0.96, 0.138);
    g.add(corner);
  });

  // Sculpted beveled crown cap + champagne trim collar
  const crownCap = new THREE.Mesh(new THREE.BoxGeometry(0.47, 0.024, 0.35), mats.alum);
  crownCap.position.y = 1.872;
  g.add(crownCap);

  // Recessed brushed upper fascia + dual circular WindFree turbine discharge louver rings
  const upperPanel = new THREE.Mesh(new THREE.BoxGeometry(0.38, 0.68, 0.014), mats.alum);
  upperPanel.position.set(0, 1.46, 0.168);
  g.add(upperPanel);

  [1.61, 1.31].forEach((ry) => {
    const bezelRing = new THREE.Mesh(new THREE.TorusGeometry(0.115, 0.012, 8, 22), mats.chrome);
    bezelRing.position.set(0, ry, 0.178);
    g.add(bezelRing);

    const core = new THREE.Mesh(new THREE.CylinderGeometry(0.105, 0.105, 0.012, 20), mats.moldingDark);
    core.rotation.x = Math.PI / 2;
    core.position.set(0, ry, 0.174);
    g.add(core);

    const innerRing = new THREE.Mesh(new THREE.TorusGeometry(0.055, 0.006, 6, 16), mats.alum);
    innerRing.position.set(0, ry, 0.181);
    g.add(innerRing);

    // Precision radial fan vane spokes inside turbine bezel
    [0, Math.PI / 3, (Math.PI * 2) / 3].forEach((ang) => {
      const vane = new THREE.Mesh(new THREE.BoxGeometry(0.19, 0.008, 0.008), mats.steelDark);
      vane.position.set(0, ry, 0.182);
      vane.rotation.z = ang;
      g.add(vane);
    });
  });

  // Brushed champagne waist trim + glowing digital temperature LED
  const waist = new THREE.Mesh(new THREE.BoxGeometry(0.51, 0.018, 0.35), mats.moldingChampagne);
  waist.position.set(0, 1.07, 0.0);
  g.add(waist);

  const tempDot = new THREE.Mesh(
    new THREE.BoxGeometry(0.068, 0.024, 0.008),
    new THREE.MeshBasicMaterial({ color: 0x38bdf8 })
  );
  tempDot.position.set(0, 1.02, 0.174);
  g.add(tempDot);

  // Slatted lower air intake grille
  for (let i = 0; i < 6; i++) {
    const slat = new THREE.Mesh(new THREE.BoxGeometry(0.36, 0.01, 0.01), mats.steelDark);
    slat.position.set(0, 0.24 + i * 0.036, 0.172);
    g.add(slat);
  }

  return g;
}

/**
 * Biophilic Designer Planter (Naver 1784 / Boutique Lobby Grade):
 * Sculpted LatheGeometry architectural ceramic pot + champagne collar band + river-pebble bed +
 * organic curved branching trunks + layered botanical ficus/olive foliage canopy.
 */
export function createPlant(
  mats: MaterialLibrary,
  x: number,
  z: number,
  scale = 1.0,
  yOffset = 0
): THREE.Group {
  const g = new THREE.Group();
  g.position.set(x, yOffset, z);
  g.scale.setScalar(scale);

  // LatheGeometry sculpted tapered ceramic planter
  const pot = new THREE.Mesh(PLANT_POT_GEO, mats.terrazzoStone);
  pot.castShadow = true;
  pot.receiveShadow = true;
  g.add(pot);

  const potCollar = new THREE.Mesh(
    new THREE.TorusGeometry(0.214, 0.014, 8, 22),
    mats.moldingChampagne
  );
  potCollar.rotation.x = Math.PI / 2;
  potCollar.position.y = 0.425;
  g.add(potCollar);

  const soil = new THREE.Mesh(new THREE.CylinderGeometry(0.186, 0.186, 0.022, 14), mats.darkWood);
  soil.position.y = 0.42;
  g.add(soil);

  // Subtle decorative river pebbles on soil bed
  [
    [-0.08, 0.07],
    [0.09, -0.05],
    [-0.04, -0.1],
    [0.07, 0.09],
  ].forEach(([px, pz]) => {
    const pebble = new THREE.Mesh(new THREE.SphereGeometry(0.024, 6, 5), mats.terrazzoStone);
    pebble.scale.set(1.2, 0.55, 1.0);
    pebble.position.set(px, 0.435, pz);
    g.add(pebble);
  });

  // Natural curving multi-stem woody branches via TubeGeometry
  const branchA = new THREE.CatmullRomCurve3([
    new THREE.Vector3(-0.01, 0.42, 0),
    new THREE.Vector3(-0.04, 0.68, 0.02),
    new THREE.Vector3(-0.09, 0.96, 0.06),
  ]);
  g.add(new THREE.Mesh(new THREE.TubeGeometry(branchA, 8, 0.02, 7, false), mats.darkWood));

  const branchB = new THREE.CatmullRomCurve3([
    new THREE.Vector3(0.02, 0.42, -0.01),
    new THREE.Vector3(0.08, 0.7, -0.04),
    new THREE.Vector3(0.14, 0.98, -0.06),
  ]);
  g.add(new THREE.Mesh(new THREE.TubeGeometry(branchB, 8, 0.016, 7, false), mats.darkWood));

  const branchC = new THREE.CatmullRomCurve3([
    new THREE.Vector3(0, 0.54, 0.01),
    new THREE.Vector3(0.02, 0.84, 0.02),
    new THREE.Vector3(0.04, 1.12, 0.0),
  ]);
  g.add(new THREE.Mesh(new THREE.TubeGeometry(branchC, 8, 0.014, 6, false), mats.darkWood));

  const freshGreen = new THREE.MeshStandardMaterial({ color: 0x228b4e, roughness: 0.74 });
  const oliveGreen = new THREE.MeshStandardMaterial({ color: 0x3f7d42, roughness: 0.78 });
  const leafPalette = [mats.leafGreen, freshGreen, oliveGreen];

  // Sculpted botanical ficus / olive leaf paddle sprays (replacing faceted blob geometry)
  const leafSprayCenters: [number, number, number, number, number][] = [
    [-0.09, 0.96, 0.06, 0.95, 0],
    [0.14, 0.96, -0.06, 0.92, 1],
    [0.04, 1.13, 0.0, 0.96, 2],
    [-0.14, 0.81, 0.09, 0.8, 1],
    [0.16, 0.82, 0.09, 0.82, 0],
  ];
  const leafPaddleGeo = new THREE.SphereGeometry(0.068, 8, 6);
  leafSprayCenters.forEach(([cx, cy, cz, lScale, matIdx], cIdx) => {
    for (let l = 0; l < 5; l++) {
      const ang = (l * Math.PI * 2) / 5 + cIdx * 0.45;
      const leaf = new THREE.Mesh(leafPaddleGeo, leafPalette[(matIdx + l) % leafPalette.length]);
      leaf.scale.set(0.58 * lScale, 0.14 * lScale, 1.55 * lScale);
      leaf.position.set(
        cx + Math.cos(ang) * 0.09 * lScale,
        cy + (l % 2 === 0 ? 0.03 : -0.02),
        cz + Math.sin(ang) * 0.09 * lScale
      );
      leaf.rotation.set(0.28 + (l % 2) * 0.18, -ang + Math.PI / 2, 0.12);
      leaf.castShadow = true;
      g.add(leaf);
    }
  });

  return g;
}

/**
 * Flagship Executive Conference Table:
 * Beveled rounded-corner architectural top + recessed dual aluminum power/HDMI pop-up boxes +
 * tabletop teleconference speakerphone puck + walnut water carafe tray + open notebooks + ergonomic chairs.
 */
export function createConferenceTable(
  mats: MaterialLibrary,
  x: number,
  z: number,
  w: number,
  d: number,
  chairsPerSide: number,
  tblMat: THREE.Material,
  chairMat: THREE.Material,
  opts: { frameMat?: THREE.Material; hasConferencePhone?: boolean } = {}
): THREE.Group {
  const g = new THREE.Group();
  g.position.set(x, 0, z);
  const legM = opts.frameMat ?? mats.moldingDark;

  // Rounded-corner beveled tabletop (ExtrudeGeometry) + chamfered structural sub-apron
  const topGeo = createRoundedSlabGeo(w, 0.044, d, Math.min(0.18, d * 0.18), 0.01);
  const top = new THREE.Mesh(topGeo, tblMat);
  top.position.y = 0.744;
  top.castShadow = true;
  top.receiveShadow = true;
  g.add(top);

  const subFrame = new THREE.Mesh(new THREE.BoxGeometry(w - 0.28, 0.04, d - 0.28), legM);
  subFrame.position.y = 0.702;
  g.add(subFrame);

  // Recessed brushed-aluminum power & HDMI connectivity spine with satin-brass trim collar & dual dark flip port bays
  const spineLen = Math.max(0.64, w * 0.56);
  const spineCollar = new THREE.Mesh(
    new THREE.BoxGeometry(spineLen + 0.022, 0.005, 0.188),
    mats.moldingChampagne
  );
  spineCollar.position.y = 0.766;
  g.add(spineCollar);

  const cableStrip = new THREE.Mesh(new THREE.BoxGeometry(spineLen, 0.008, 0.17), mats.alum);
  cableStrip.position.y = 0.768;
  g.add(cableStrip);

  [-spineLen * 0.28, spineLen * 0.28].forEach((px) => {
    const portBay = new THREE.Mesh(new THREE.BoxGeometry(0.16, 0.01, 0.11), mats.moldingDark);
    portBay.position.set(px, 0.771, 0);
    g.add(portBay);
  });

  // Tabletop 360-degree 3-arm Polycom-style conference speakerphone + glowing status LED ring
  if (opts.hasConferencePhone ?? true) {
    const puck = new THREE.Mesh(new THREE.CylinderGeometry(0.072, 0.082, 0.026, 18), mats.moldingDark);
    puck.position.set(0, 0.78, 0);
    g.add(puck);
    [0, (Math.PI * 2) / 3, (Math.PI * 4) / 3].forEach((ang) => {
      const micArm = new THREE.Mesh(new THREE.BoxGeometry(0.11, 0.016, 0.036), mats.moldingDark);
      micArm.position.set(Math.cos(ang) * 0.078, 0.776, Math.sin(ang) * 0.078);
      micArm.rotation.y = -ang;
      g.add(micArm);
    });
    const puckLed = new THREE.Mesh(
      new THREE.TorusGeometry(0.056, 0.004, 6, 20),
      new THREE.MeshBasicMaterial({ color: 0x38bdf8 })
    );
    puckLed.rotation.x = Math.PI / 2;
    puckLed.position.set(0, 0.795, 0);
    g.add(puckLed);
  }

  // Executive hospitality tray: glass water carafe + 2 porcelain coasters + tumblers beside the speakerphone
  if (w >= 2.2) {
    const trayX = Math.min(w * 0.24, 0.68);
    const tray = new THREE.Mesh(new THREE.BoxGeometry(0.28, 0.012, 0.2), mats.darkWood);
    tray.position.set(trayX, 0.772, 0.04);
    g.add(tray);

    const carafe = new THREE.Mesh(
      new THREE.CylinderGeometry(0.026, 0.046, 0.19, 12),
      mats.glassClear
    );
    carafe.position.set(trayX - 0.06, 0.872, 0.04);
    g.add(carafe);

    [-0.03, 0.05].forEach((tz) => {
      const coaster = new THREE.Mesh(
        new THREE.CylinderGeometry(0.032, 0.032, 0.005, 12),
        mats.whiteApp
      );
      coaster.position.set(trayX + 0.06, 0.78, 0.04 + tz);
      g.add(coaster);
      const glass = new THREE.Mesh(
        new THREE.CylinderGeometry(0.024, 0.02, 0.075, 10),
        mats.glassClear
      );
      glass.position.set(trayX + 0.06, 0.818, 0.04 + tz);
      g.add(glass);
    });
  }

  // Architectural tapered A-frame splayed legs + central cable-management beam
  const legOffsetX = Math.max(0.42, w / 2 - 0.38);
  const legOffsetZ = Math.max(0.24, d / 2 - 0.2);

  const spineBeam = new THREE.Mesh(new THREE.BoxGeometry(legOffsetX * 2, 0.055, 0.075), legM);
  spineBeam.position.y = 0.56;
  g.add(spineBeam);

  [
    [-legOffsetX, -legOffsetZ],
    [legOffsetX, -legOffsetZ],
    [-legOffsetX, legOffsetZ],
    [legOffsetX, legOffsetZ],
  ].forEach(([lx, lz]) => {
    const leg = new THREE.Mesh(new THREE.CylinderGeometry(0.03, 0.02, 0.73, 10), legM);
    leg.position.set(lx, 0.36, lz);
    leg.rotation.z = lx < 0 ? -0.06 : 0.06;
    leg.rotation.x = lz < 0 ? 0.05 : -0.05;
    g.add(leg);

    const glide = new THREE.Mesh(new THREE.CylinderGeometry(0.042, 0.046, 0.018, 10), mats.chrome);
    glide.position.set(lx * 1.03, 0.009, lz * 1.04);
    g.add(glide);
  });

  // Detailed ergonomic swivel conference chairs + executive notepads & pens on alternating seats
  const step = w / (chairsPerSide + 0.4);
  for (let i = 0; i < chairsPerSide; i++) {
    const cx = -w / 2 + step * (i + 0.7);
    [-1, 1].forEach((side, sIdx) => {
      const cz = side * (d / 2 + 0.34);
      g.add(
        createErgonomicChair(mats, cx, cz, side === 1 ? 0 : Math.PI, {
          fabricMat: chairMat,
          baseMat: mats.chrome,
          hasHeadrest: false,
          hasArms: true,
          scale: 0.9,
        })
      );

      if ((i + sIdx) % 2 === 0) {
        const pad = new THREE.Mesh(new THREE.BoxGeometry(0.22, 0.008, 0.16), mats.whiteApp);
        pad.position.set(cx, 0.77, side * (d / 2 - 0.18));
        pad.rotation.y = (i % 2 === 0 ? 1 : -1) * 0.06;
        g.add(pad);

        const pen = new THREE.Mesh(new THREE.CylinderGeometry(0.004, 0.004, 0.13, 6), mats.chrome);
        pen.rotation.x = Math.PI / 2;
        pen.position.set(cx + 0.13, 0.773, side * (d / 2 - 0.18));
        g.add(pen);
      }
    });
  }

  return g;
}

/**
 * Architectural Boutique Coat & Umbrella Rack:
 * Twin-post matte steel & brushed-brass hanger bar, sculpted hangers, tailored jackets,
 * wooden bag/shoe deck, and umbrella stand with folded umbrellas.
 */
export function createCoatRack(
  mats: MaterialLibrary,
  x: number,
  z: number,
  rotY = 0
): THREE.Group {
  const g = new THREE.Group();
  g.position.set(x, 0, z);
  g.rotation.y = rotY;

  const bar = new THREE.Mesh(new THREE.CylinderGeometry(0.015, 0.015, 1.12, 10), mats.moldingChampagne);
  bar.rotation.z = Math.PI / 2;
  bar.position.y = 1.58;
  g.add(bar);

  // Wooden lower bag / shoe tray deck
  const deck = new THREE.Mesh(new THREE.BoxGeometry(1.02, 0.028, 0.34), mats.darkWood);
  deck.position.set(0, 0.08, 0);
  deck.castShadow = true;
  g.add(deck);

  [-0.52, 0.52].forEach((lx) => {
    const leg = new THREE.Mesh(new THREE.CylinderGeometry(0.016, 0.018, 1.58, 10), mats.moldingDark);
    leg.position.set(lx, 0.79, 0);
    g.add(leg);

    const foot = new THREE.Mesh(new THREE.BoxGeometry(0.04, 0.028, 0.4), mats.moldingDark);
    foot.position.set(lx, 0.014, 0);
    g.add(foot);
  });

  // Sculpted hangers & contoured tailored blazers (body + curved shoulders + lapels)
  [-0.28, 0.0, 0.28].forEach((jx, i) => {
    const hook = new THREE.Mesh(new THREE.TorusGeometry(0.022, 0.004, 6, 10, Math.PI), mats.chrome);
    hook.position.set(jx, 1.585, 0);
    g.add(hook);

    const shoulder = new THREE.Mesh(
      new THREE.CapsuleGeometry(0.06, 0.14, 4, 8),
      i === 1 ? mats.jacketBeige : mats.jacketNavy
    );
    shoulder.rotation.z = Math.PI / 2;
    shoulder.position.set(jx, 1.44, 0);
    g.add(shoulder);

    const torso = new THREE.Mesh(
      new THREE.BoxGeometry(0.24, 0.56, 0.11),
      i === 1 ? mats.jacketBeige : mats.jacketNavy
    );
    torso.position.set(jx, 1.16, 0);
    torso.castShadow = true;
    g.add(torso);
  });

  // Minimalist umbrella stand cylinder + folded umbrella on right side of tray
  const umbStand = new THREE.Mesh(new THREE.CylinderGeometry(0.085, 0.075, 0.42, 12), mats.steelDark);
  umbStand.position.set(0.38, 0.3, 0);
  g.add(umbStand);
  const umbShaft = new THREE.Mesh(new THREE.CylinderGeometry(0.018, 0.024, 0.64, 8), mats.jacketNavy);
  umbShaft.position.set(0.38, 0.46, 0);
  umbShaft.rotation.z = -0.1;
  g.add(umbShaft);
  const umbHandle = new THREE.Mesh(new THREE.TorusGeometry(0.036, 0.009, 6, 12, Math.PI), mats.darkWood);
  umbHandle.position.set(0.41, 0.78, 0);
  g.add(umbHandle);

  return g;
}

/**
 * Designer Executive Lounge Sofa (Minotti / B&B Italia Grade):
 * - Slim architectural metallic plinth rail + satin-brass trim + tapered brushed legs
 * - Beveled rounded-slab multi-cushion seats (ExtrudeGeometry) + tufted seam dimples
 * - Sculpted padded armrests with walnut side inlays + rounded throw pillows + draped cashmere throw
 */
export function createSofa(
  mats: MaterialLibrary,
  x: number,
  z: number,
  w: number,
  d: number,
  rotY = 0,
  matOverride?: THREE.Material,
  pillowMatOverride?: THREE.Material
): THREE.Group {
  const g = new THREE.Group();
  g.position.set(x, 0, z);
  g.rotation.y = rotY;

  const mat = matOverride ?? mats.chairBlk;
  const pillowMat = pillowMatOverride ?? mats.cushionCream;

  // Slim architectural metal base rail & tapered champagne-brass legs
  const rail = new THREE.Mesh(new THREE.BoxGeometry(w - 0.12, 0.042, d - 0.12), mats.moldingDark);
  rail.position.y = 0.135;
  g.add(rail);

  const brassTrimRail = new THREE.Mesh(
    new THREE.BoxGeometry(w - 0.1, 0.012, d - 0.1),
    mats.moldingChampagne
  );
  brassTrimRail.position.y = 0.156;
  g.add(brassTrimRail);

  [
    [-w / 2 + 0.14, -d / 2 + 0.14],
    [w / 2 - 0.14, -d / 2 + 0.14],
    [-w / 2 + 0.14, d / 2 - 0.14],
    [w / 2 - 0.14, d / 2 - 0.14],
  ].forEach(([lx, lz]) => {
    const leg = new THREE.Mesh(new THREE.CylinderGeometry(0.022, 0.013, 0.13, 12), mats.moldingChampagne);
    leg.position.set(lx, 0.065, lz);
    g.add(leg);
  });

  // Upholstered lower deck chassis
  const baseFrame = new THREE.Mesh(new THREE.BoxGeometry(w, 0.13, d), mat);
  baseFrame.position.y = 0.22;
  baseFrame.castShadow = true;
  baseFrame.receiveShadow = true;
  g.add(baseFrame);

  // Rear structural back shell with smooth top piping roll
  const backShell = new THREE.Mesh(new THREE.BoxGeometry(w, 0.54, 0.14), mat);
  backShell.position.set(0, 0.49, -d / 2 + 0.07);
  backShell.castShadow = true;
  g.add(backShell);

  const backTopRoll = new THREE.Mesh(
    new THREE.CylinderGeometry(0.068, 0.068, w, 12),
    mat
  );
  backTopRoll.rotation.z = Math.PI / 2;
  backTopRoll.position.set(0, 0.76, -d / 2 + 0.07);
  g.add(backTopRoll);

  // Plump beveled ExtrudeGeometry seat cushions & contoured back pillows with tufted dimples
  const segs = Math.max(2, Math.round(w / 0.84));
  const segW = (w - 0.36) / segs;
  const seatCushGeo = createRoundedSlabGeo(segW - 0.022, 0.165, d - 0.16, 0.065, 0.026);
  const backCushGeo = createRoundedSlabGeo(segW - 0.032, 0.18, 0.41, 0.075, 0.028);

  for (let i = 0; i < segs; i++) {
    const sx = -(w - 0.36) / 2 + segW * (i + 0.5);
    const cush = new THREE.Mesh(seatCushGeo, mat);
    cush.position.set(sx, 0.36, 0.06);
    cush.castShadow = true;
    cush.receiveShadow = true;
    g.add(cush);

    const bCush = new THREE.Mesh(backCushGeo, mat);
    bCush.rotation.x = Math.PI / 2 - 0.16;
    bCush.position.set(sx, 0.59, -d / 2 + 0.21);
    bCush.castShadow = true;
    g.add(bCush);

    // Subtle twin tailored button tufts on each backrest cushion
    [-segW * 0.2, segW * 0.2].forEach((tx) => {
      const tuft = new THREE.Mesh(new THREE.SphereGeometry(0.015, 8, 6), mats.moldingDark);
      tuft.scale.set(1, 1, 0.4);
      tuft.position.set(sx + tx, 0.58, -d / 2 + 0.298);
      g.add(tuft);
    });
  }

  // Sculpted padded armrests with rounded top bolster & dark-walnut side inlay
  [-w / 2 + 0.09, w / 2 - 0.09].forEach((ax) => {
    const arm = new THREE.Mesh(new THREE.BoxGeometry(0.18, 0.37, d - 0.04), mat);
    arm.position.set(ax, 0.455, 0);
    arm.castShadow = true;
    g.add(arm);

    const armTop = new THREE.Mesh(
      new THREE.CylinderGeometry(0.09, 0.09, d - 0.06, 12),
      mat
    );
    armTop.rotation.x = Math.PI / 2;
    armTop.position.set(ax, 0.64, 0);
    g.add(armTop);

    const sideInlay = new THREE.Mesh(
      new THREE.BoxGeometry(0.014, 0.26, d - 0.18),
      mats.darkWood
    );
    sideInlay.position.set(ax + (ax < 0 ? -0.092 : 0.092), 0.42, 0);
    g.add(sideInlay);
  });

  // Two plush rounded designer throw pillows + draped cashmere throw blanket with fringe edge
  if (w >= 1.8) {
    const throwPillowGeo = createRoundedSlabGeo(0.38, 0.115, 0.34, 0.09, 0.032);
    [-1, 1].forEach((side) => {
      const pillow = new THREE.Mesh(throwPillowGeo, pillowMat);
      pillow.position.set(side * (w / 2 - 0.34), 0.54, -d / 2 + 0.33);
      pillow.rotation.set(Math.PI / 2 - 0.22, -side * 0.48, side * 0.12);
      pillow.castShadow = true;
      g.add(pillow);
    });

    const throwTop = new THREE.Mesh(new THREE.BoxGeometry(0.21, 0.028, 0.42), pillowMat);
    throwTop.position.set(w / 2 - 0.09, 0.728, 0.08);
    g.add(throwTop);
    const throwDrop = new THREE.Mesh(new THREE.BoxGeometry(0.028, 0.34, 0.42), pillowMat);
    throwDrop.position.set(w / 2 + 0.015, 0.56, 0.08);
    g.add(throwDrop);
  }

  return g;
}

/**
 * Flagship Big-Tech Motion Desk Workstation (Naver 1784 / Samsung Digital City Grade):
 * - Chamfered sit-stand motion desktop with recessed aluminum USB-C/power grommet box
 * - Dual-stage telescoping sit-stand T-legs + under-edge digital height-memory LED controller
 * - Gas-spring articulated dual frameless monitors + sleek monitor light bar
 * - Felt desk mat + low-profile wireless keyboard/mouse + Qi phone charging stand + vertical laptop dock + mug
 * - Flagship multi-part Y-spine ergonomic mesh swivel chair
 */
export function createModernDeskUnit(
  mats: MaterialLibrary,
  x: number,
  z: number,
  rotY = 0,
  opts: {
    jacket?: boolean;
    topMat?: THREE.Material;
    frameMat?: THREE.Material;
    chairFabricMat?: THREE.Material;
    chairBaseMat?: THREE.Material;
    accentTrayMat?: THREE.Material;
    curvedUltraWide?: boolean;
    deskSucculent?: boolean;
    hasTaskLamp?: boolean;
    hasNameplate?: boolean;
  } = {}
): THREE.Group {
  const g = new THREE.Group();
  g.position.set(x, 0, z);
  g.rotation.y = rotY;

  const topM = opts.topMat ?? mats.deskModernTop;
  const frameM = opts.frameMat ?? mats.steelBeam;
  const chairFab = opts.chairFabricMat ?? mats.chairBlk;
  const chairBase = opts.chairBaseMat ?? mats.chrome;
  const trayM = opts.accentTrayMat ?? mats.partFeltIndigo;

  // 1) Rounded-Corner Chamfered Motion Desktop (1.42m × 0.76m, ExtrudeGeometry) + flip power grommet
  const top = new THREE.Mesh(MODERN_DESK_TOP_GEO, topM);
  top.position.set(0, 0.736, 0);
  top.castShadow = true;
  top.receiveShadow = true;
  g.add(top);

  const frontTrim = new THREE.Mesh(new THREE.BoxGeometry(1.36, 0.01, 0.008), frameM);
  frontTrim.position.set(0, 0.722, 0.38);
  g.add(frontTrim);

  const grommet = new THREE.Mesh(new THREE.BoxGeometry(0.24, 0.008, 0.085), mats.alum);
  grommet.position.set(0.36, 0.754, -0.27);
  g.add(grommet);

  // Under-desk cable management trough + flexible vertical cable spine + sit-stand LED memory keypad
  const trough = new THREE.Mesh(new THREE.BoxGeometry(1.18, 0.055, 0.1), mats.moldingDark);
  trough.position.set(0, 0.675, -0.25);
  g.add(trough);

  // Articulated vertical cable spine descending cleanly to floor
  for (let s = 0; s < 6; s++) {
    const link = new THREE.Mesh(new THREE.BoxGeometry(0.05, 0.075, 0.036), mats.moldingDark);
    link.position.set(0.22, 0.08 + s * 0.105, -0.27);
    g.add(link);
  }

  const heightCtrl = new THREE.Mesh(new THREE.BoxGeometry(0.11, 0.024, 0.055), mats.monitor);
  heightCtrl.position.set(0.54, 0.71, 0.36);
  g.add(heightCtrl);

  const heightLed = new THREE.Mesh(
    new THREE.BoxGeometry(0.04, 0.008, 0.006),
    new THREE.MeshBasicMaterial({ color: 0x38bdf8 })
  );
  heightLed.position.set(0.54, 0.71, 0.39);
  g.add(heightLed);

  // 2) Dual-Stage Telescoping Sit-Stand T-Frame Legs with Chamfered Foot Runners & Leveling Glides
  [-0.63, 0.63].forEach((lx) => {
    const footBar = new THREE.Mesh(new THREE.BoxGeometry(0.056, 0.024, 0.66), frameM);
    footBar.position.set(lx, 0.014, 0);
    g.add(footBar);

    [-0.28, 0.28].forEach((gz) => {
      const glide = new THREE.Mesh(new THREE.CylinderGeometry(0.024, 0.024, 0.012, 8), mats.chrome);
      glide.position.set(lx, 0.006, gz);
      g.add(glide);
    });

    const lowerCol = new THREE.Mesh(new THREE.BoxGeometry(0.054, 0.38, 0.068), frameM);
    lowerCol.position.set(lx, 0.21, -0.02);
    g.add(lowerCol);

    const upperCol = new THREE.Mesh(new THREE.BoxGeometry(0.044, 0.34, 0.054), frameM);
    upperCol.position.set(lx, 0.56, -0.02);
    g.add(upperCol);
  });

  // 3) Sleek 3-Drawer White Mobile Pedestal with Top Cushion Pad & Flush Handles
  const ped = new THREE.Mesh(new THREE.BoxGeometry(0.38, 0.55, 0.5), mats.whiteApp);
  ped.position.set(-0.44, 0.305, 0.06);
  ped.castShadow = true;
  g.add(ped);

  const pedPad = new THREE.Mesh(new THREE.BoxGeometry(0.37, 0.028, 0.49), trayM);
  pedPad.position.set(-0.44, 0.594, 0.06);
  g.add(pedPad);

  [0.14, 0.31, 0.48].forEach((py) => {
    const slot = new THREE.Mesh(new THREE.BoxGeometry(0.28, 0.012, 0.01), mats.steelDark);
    slot.position.set(-0.44, py, 0.312);
    g.add(slot);
  });

  // Under-desk steel cable management tray beneath rear edge
  const cableTray = new THREE.Mesh(new THREE.BoxGeometry(0.76, 0.026, 0.085), frameM);
  cableTray.position.set(0, 0.688, -0.25);
  g.add(cableTray);

  // 4) Flagship Display Setup: Curved 38" Ultra-Wide Monitor (Samsung R&D) OR Articulated Dual Frameless Monitors
  const clamp = new THREE.Mesh(new THREE.BoxGeometry(0.075, 0.038, 0.085), mats.moldingDark);
  clamp.position.set(0, 0.765, -0.32);
  g.add(clamp);

  const armPost = new THREE.Mesh(new THREE.CylinderGeometry(0.018, 0.02, 0.34, 10), mats.moldingDark);
  armPost.position.set(0, 0.92, -0.31);
  g.add(armPost);

  if (opts.curvedUltraWide) {
    // 3-segment curved panoramic 38" ultra-wide workstation display (Samsung Digital City R&D grade)
    const centerPanel = new THREE.Mesh(new THREE.BoxGeometry(0.46, 0.31, 0.016), mats.monitor);
    centerPanel.position.set(0, 0.995, -0.235);
    centerPanel.castShadow = true;
    g.add(centerPanel);
    const centerScr = new THREE.Mesh(new THREE.BoxGeometry(0.45, 0.292, 0.006), mats.screen);
    centerScr.position.set(0, 0.995, -0.225);
    g.add(centerScr);

    [-1, 1].forEach((side) => {
      const wingGrp = new THREE.Group();
      wingGrp.position.set(side * 0.345, 0.995, -0.205);
      wingGrp.rotation.y = -side * 0.24;

      const wingBezel = new THREE.Mesh(new THREE.BoxGeometry(0.26, 0.31, 0.016), mats.monitor);
      wingBezel.castShadow = true;
      wingGrp.add(wingBezel);
      const wingScr = new THREE.Mesh(new THREE.BoxGeometry(0.248, 0.292, 0.006), mats.screen);
      wingScr.position.z = 0.009;
      wingGrp.add(wingScr);
      g.add(wingGrp);
    });

    // Sleek panoramic monitor LED task bar + diffuser
    const lightBar = new THREE.Mesh(new THREE.CylinderGeometry(0.009, 0.009, 0.44, 8), mats.alum);
    lightBar.rotation.z = Math.PI / 2;
    lightBar.position.set(0, 1.162, -0.215);
    g.add(lightBar);
    const barGlow = new THREE.Mesh(new THREE.BoxGeometry(0.38, 0.006, 0.008), mats.warmLedGlow);
    barGlow.position.set(0, 1.153, -0.212);
    g.add(barGlow);
  } else {
    // Articulated VESA Dual-Arm Pivot Collar + Curved Swing Links + Frameless Displays
    const yokeHub = new THREE.Mesh(new THREE.CylinderGeometry(0.026, 0.026, 0.044, 12), mats.chrome);
    yokeHub.position.set(0, 0.99, -0.31);
    g.add(yokeHub);

    [-0.258, 0.258].forEach((mx, idx) => {
      const innerLink = new THREE.Mesh(new THREE.BoxGeometry(0.24, 0.022, 0.02), mats.alum);
      innerLink.position.set(mx * 0.48, 0.99, -0.275);
      innerLink.rotation.y = mx < 0 ? -0.22 : 0.22;
      g.add(innerLink);

      const vesaPlate = new THREE.Mesh(new THREE.BoxGeometry(0.095, 0.095, 0.012), mats.moldingDark);
      vesaPlate.position.set(mx, 0.995, -0.236);
      vesaPlate.rotation.y = idx === 0 ? 0.08 : -0.08;
      g.add(vesaPlate);

      const monGrp = new THREE.Group();
      monGrp.position.set(mx, 0.995, -0.22);
      monGrp.rotation.y = idx === 0 ? 0.08 : -0.08;

      const bezel = new THREE.Mesh(new THREE.BoxGeometry(0.49, 0.295, 0.014), mats.monitor);
      bezel.castShadow = true;
      monGrp.add(bezel);

      const scr = new THREE.Mesh(new THREE.BoxGeometry(0.47, 0.275, 0.006), mats.screen);
      scr.position.z = 0.008;
      monGrp.add(scr);

      // Subtle warm bias ambient glow strip along rear of monitor chassis
      const rearBias = new THREE.Mesh(new THREE.BoxGeometry(0.32, 0.012, 0.008), mats.warmLedGlow);
      rearBias.position.set(0, 0, -0.011);
      monGrp.add(rearBias);

      if (idx === 0) {
        const lightBar = new THREE.Mesh(new THREE.CylinderGeometry(0.008, 0.008, 0.34, 8), mats.moldingDark);
        lightBar.rotation.z = Math.PI / 2;
        lightBar.position.set(0, 0.158, 0.018);
        monGrp.add(lightBar);
        const barGlow = new THREE.Mesh(new THREE.BoxGeometry(0.3, 0.005, 0.007), mats.warmLedGlow);
        barGlow.position.set(0, 0.15, 0.02);
        monGrp.add(barGlow);
      }

      g.add(monGrp);
    });
  }

  // 5) Executive Tech Desk Accessories (Stitched Felt Mat + Brass Edge Trim, Wrist Rest, Mechanical KB + Volume Knob, Mouse + Wheel, Qi Stand, Docked Laptop, Pen Cup, Folder Rack)
  const deskMatTrim = new THREE.Mesh(new THREE.BoxGeometry(0.794, 0.003, 0.354), mats.moldingChampagne);
  deskMatTrim.position.set(0.02, 0.7525, 0.07);
  g.add(deskMatTrim);
  const deskMat = new THREE.Mesh(new THREE.BoxGeometry(0.78, 0.005, 0.34), mats.partFeltCharcoal);
  deskMat.position.set(0.02, 0.754, 0.07);
  g.add(deskMat);

  const kbBase = new THREE.Mesh(new THREE.BoxGeometry(0.36, 0.012, 0.13), mats.alum);
  kbBase.position.set(-0.06, 0.763, 0.05);
  g.add(kbBase);
  [-0.036, 0.0, 0.036].forEach((kz) => {
    const keyRow = new THREE.Mesh(new THREE.BoxGeometry(0.3, 0.007, 0.024), mats.whiteApp);
    keyRow.position.set(-0.07, 0.772, 0.05 + kz);
    g.add(keyRow);
  });
  const kbKnob = new THREE.Mesh(new THREE.CylinderGeometry(0.012, 0.012, 0.014, 10), mats.moldingChampagne);
  kbKnob.position.set(0.1, 0.774, 0.014);
  g.add(kbKnob);

  // Cushioned walnut ergonomic keyboard wrist rest
  const wristRest = new THREE.Mesh(new THREE.BoxGeometry(0.35, 0.014, 0.055), mats.darkWood);
  wristRest.position.set(-0.06, 0.762, 0.155);
  g.add(wristRest);

  const mouse = new THREE.Mesh(new THREE.SphereGeometry(0.038, 12, 8), mats.steelDark);
  mouse.scale.set(0.78, 0.56, 1.32);
  mouse.position.set(0.24, 0.766, 0.07);
  g.add(mouse);
  const scrollWheel = new THREE.Mesh(new THREE.CylinderGeometry(0.008, 0.008, 0.008, 8), mats.chrome);
  scrollWheel.rotation.z = Math.PI / 2;
  scrollWheel.position.set(0.24, 0.783, 0.048);
  g.add(scrollWheel);

  // Qi Wireless Smartphone Stand with illuminated notification screen
  const phoneStand = new THREE.Mesh(new THREE.BoxGeometry(0.075, 0.125, 0.012), mats.monitor);
  phoneStand.position.set(-0.49, 0.81, -0.06);
  phoneStand.rotation.set(-0.32, 0.28, 0);
  g.add(phoneStand);
  const phoneGlow = new THREE.Mesh(
    new THREE.BoxGeometry(0.064, 0.112, 0.004),
    new THREE.MeshBasicMaterial({ color: 0xbae6fd })
  );
  phoneGlow.position.set(-0.488, 0.812, -0.052);
  phoneGlow.rotation.set(-0.32, 0.28, 0);
  g.add(phoneGlow);

  // Open Hardcover Moleskine Notebook + Brushed Pen on right side
  const notebook = new THREE.Mesh(new THREE.BoxGeometry(0.16, 0.012, 0.21), mats.whiteApp);
  notebook.position.set(0.45, 0.758, -0.02);
  notebook.rotation.y = -0.14;
  g.add(notebook);
  const deskPen = new THREE.Mesh(new THREE.CylinderGeometry(0.004, 0.004, 0.13, 6), mats.moldingChampagne);
  deskPen.rotation.x = Math.PI / 2;
  deskPen.position.set(0.45, 0.768, -0.02);
  deskPen.rotation.z = 0.25;
  g.add(deskPen);

  // Vertical Aluminum Laptop Dock holding sleek silver aluminum laptop + power dot
  const dock = new THREE.Mesh(new THREE.BoxGeometry(0.075, 0.055, 0.16), mats.moldingDark);
  dock.position.set(-0.56, 0.78, -0.2);
  g.add(dock);
  const dockedLaptop = new THREE.Mesh(new THREE.BoxGeometry(0.022, 0.22, 0.31), mats.alum);
  dockedLaptop.position.set(-0.56, 0.88, -0.2);
  g.add(dockedLaptop);
  const lapLed = new THREE.Mesh(
    new THREE.BoxGeometry(0.006, 0.016, 0.006),
    new THREE.MeshBasicMaterial({ color: 0x38bdf8 })
  );
  lapLed.position.set(-0.56, 0.88, -0.042);
  g.add(lapLed);

  // Brushed metallic pen cup holding twin fountain pens
  const penCup = new THREE.Mesh(new THREE.CylinderGeometry(0.032, 0.03, 0.092, 12), mats.steelDark);
  penCup.position.set(-0.42, 0.798, -0.22);
  g.add(penCup);
  [-0.01, 0.012].forEach((px, idx) => {
    const p = new THREE.Mesh(
      new THREE.CylinderGeometry(0.004, 0.004, 0.135, 6),
      idx === 0 ? mats.moldingChampagne : mats.chrome
    );
    p.position.set(-0.42 + px, 0.84, -0.22);
    p.rotation.z = idx === 0 ? 0.14 : -0.18;
    g.add(p);
  });

  // Ceramic Coffee Mug with C-Handle + Dark Coffee Surface + Wooden Coaster
  const coaster = new THREE.Mesh(new THREE.CylinderGeometry(0.048, 0.048, 0.006, 12), mats.wood);
  coaster.position.set(0.51, 0.755, 0.16);
  g.add(coaster);
  const mug = new THREE.Mesh(new THREE.CylinderGeometry(0.036, 0.032, 0.095, 12), mats.whiteApp);
  mug.position.set(0.51, 0.805, 0.16);
  g.add(mug);
  const coffeeSurface = new THREE.Mesh(new THREE.CylinderGeometry(0.032, 0.032, 0.004, 12), mats.darkWood);
  coffeeSurface.position.set(0.51, 0.852, 0.16);
  g.add(coffeeSurface);
  const mugHandle = new THREE.Mesh(new THREE.TorusGeometry(0.024, 0.006, 8, 12, Math.PI), mats.whiteApp);
  mugHandle.rotation.z = -Math.PI / 2;
  mugHandle.position.set(0.545, 0.805, 0.16);
  g.add(mugHandle);

  // Optional Miniature Desk Succulent Planter with Sculpted Pointed Echeveria Rosette Leaves
  if (opts.deskSucculent) {
    const miniPot = new THREE.Mesh(new THREE.CylinderGeometry(0.042, 0.032, 0.072, 12), mats.terrazzoStone);
    miniPot.position.set(0.59, 0.79, 0.04);
    g.add(miniPot);
    const leafGeo = new THREE.ConeGeometry(0.011, 0.042, 5);
    for (let p = 0; p < 6; p++) {
      const a = (p * Math.PI * 2) / 6;
      const outerLeaf = new THREE.Mesh(leafGeo, mats.leafGreen);
      outerLeaf.position.set(0.59 + Math.cos(a) * 0.022, 0.838, 0.04 + Math.sin(a) * 0.022);
      outerLeaf.rotation.set(Math.sin(a) * 0.78, 0, -Math.cos(a) * 0.78);
      g.add(outerLeaf);
    }
    for (let p = 0; p < 4; p++) {
      const a = (p * Math.PI * 2) / 4 + 0.4;
      const innerLeaf = new THREE.Mesh(leafGeo, mats.leafGreen);
      innerLeaf.scale.setScalar(0.8);
      innerLeaf.position.set(0.59 + Math.cos(a) * 0.01, 0.848, 0.04 + Math.sin(a) * 0.01);
      innerLeaf.rotation.set(Math.sin(a) * 0.36, 0, -Math.cos(a) * 0.36);
      g.add(innerLeaf);
    }
  }

  // Architectural Multi-Slot Magazine & File Folder Organizer holding 3 upright folders
  const rackBase = new THREE.Mesh(new THREE.BoxGeometry(0.18, 0.014, 0.23), mats.moldingDark);
  rackBase.position.set(0.57, 0.76, -0.2);
  g.add(rackBase);
  [-0.048, 0.0, 0.048].forEach((fx, idx) => {
    const folder = new THREE.Mesh(
      new THREE.BoxGeometry(0.028, 0.24 - idx * 0.018, 0.21),
      idx === 0 ? trayM : idx === 1 ? mats.whiteApp : mats.binderBlue
    );
    folder.position.set(0.57 + fx, 0.88 - idx * 0.009, -0.2);
    g.add(folder);
  });

  // Optional Sculpted Articulated Architectural Desk Task Lamp OR Aluminum Stand + Over-Ear Studio Headphones
  if (opts.hasTaskLamp) {
    const lampGrp = new THREE.Group();
    lampGrp.position.set(-0.56, 0.755, 0.08);
    const lBase = new THREE.Mesh(new THREE.CylinderGeometry(0.068, 0.074, 0.018, 16), mats.moldingChampagne);
    lBase.position.y = 0.009;
    lampGrp.add(lBase);
    const lowerArm = new THREE.Mesh(new THREE.CylinderGeometry(0.008, 0.009, 0.28, 8), mats.moldingChampagne);
    lowerArm.position.set(-0.04, 0.145, -0.02);
    lowerArm.rotation.z = 0.26;
    lampGrp.add(lowerArm);
    const elbow = new THREE.Mesh(new THREE.SphereGeometry(0.014, 10, 8), mats.moldingDark);
    elbow.position.set(-0.075, 0.275, -0.02);
    lampGrp.add(elbow);
    const upperArm = new THREE.Mesh(new THREE.CylinderGeometry(0.007, 0.008, 0.26, 8), mats.moldingChampagne);
    upperArm.position.set(0.02, 0.34, -0.02);
    upperArm.rotation.z = -1.04;
    lampGrp.add(upperArm);
    const shade = new THREE.Mesh(new THREE.ConeGeometry(0.072, 0.088, 16), mats.moldingDark);
    shade.position.set(0.145, 0.385, -0.02);
    shade.rotation.z = 0.22;
    lampGrp.add(shade);
    const bulbGlow = new THREE.Mesh(new THREE.SphereGeometry(0.028, 10, 8), mats.warmLedGlow);
    bulbGlow.position.set(0.152, 0.352, -0.02);
    lampGrp.add(bulbGlow);
    g.add(lampGrp);
  } else {
    const hpGrp = new THREE.Group();
    hpGrp.position.set(-0.56, 0.755, 0.14);
    hpGrp.rotation.y = 0.35;
    const hpBase = new THREE.Mesh(new THREE.CylinderGeometry(0.048, 0.052, 0.012, 14), mats.alum);
    hpBase.position.y = 0.006;
    hpGrp.add(hpBase);
    const hpPost = new THREE.Mesh(new THREE.CylinderGeometry(0.006, 0.006, 0.21, 8), mats.alum);
    hpPost.position.y = 0.115;
    hpGrp.add(hpPost);
    const headband = new THREE.Mesh(
      new THREE.TorusGeometry(0.068, 0.011, 8, 16, Math.PI),
      mats.moldingDark
    );
    headband.position.y = 0.165;
    hpGrp.add(headband);
    [-0.066, 0.066].forEach((ex) => {
      const earCup = new THREE.Mesh(new THREE.CylinderGeometry(0.036, 0.036, 0.024, 14), mats.moldingDark);
      earCup.rotation.z = Math.PI / 2;
      earCup.position.set(ex, 0.135, 0);
      hpGrp.add(earCup);
      const earRing = new THREE.Mesh(new THREE.CylinderGeometry(0.038, 0.038, 0.008, 14), mats.moldingChampagne);
      earRing.rotation.z = Math.PI / 2;
      earRing.position.set(ex + (ex < 0 ? -0.011 : 0.011), 0.135, 0);
      hpGrp.add(earRing);
    });
    g.add(hpGrp);
  }

  // Optional Triangular Walnut & Brushed-Brass Executive Desk Nameplate
  if (opts.hasNameplate) {
    const npBase = new THREE.Mesh(new THREE.BoxGeometry(0.24, 0.048, 0.042), mats.darkWood);
    npBase.position.set(-0.22, 0.778, -0.325);
    g.add(npBase);
    const npFace = new THREE.Mesh(new THREE.BoxGeometry(0.21, 0.032, 0.006), mats.moldingChampagne);
    npFace.position.set(-0.22, 0.781, -0.348);
    npFace.rotation.x = 0.2;
    g.add(npFace);
  }

  // 6) Flagship Multi-Part Y-Spine Ergonomic Mesh Swivel Chair
  g.add(
    createErgonomicChair(mats, 0, 0.45, 0, {
      fabricMat: chairFab,
      baseMat: chairBase,
      frameMat: frameM,
      hasHeadrest: true,
      hasArms: true,
      jacketMat: opts.jacket ? mats.jacketBeige : undefined,
    })
  );

  return g;
}

export function createModernCurvedHead(
  mats: MaterialLibrary,
  x: number,
  z: number,
  rotY = 0,
  topMatOverride?: THREE.Material
): THREE.Group {
  const g = new THREE.Group();
  g.position.set(x, 0, z);
  g.rotation.y = rotY;

  // Chamfered semi-circular end-cap meeting tabletop + metallic edge trim
  const cyl = new THREE.Mesh(
    new THREE.CylinderGeometry(0.76, 0.745, 0.034, 28, 1, false, 0, Math.PI),
    topMatOverride ?? mats.deskModernTop
  );
  cyl.position.set(0, 0.736, 0);
  cyl.castShadow = true;
  cyl.receiveShadow = true;
  g.add(cyl);

  const underRail = new THREE.Mesh(
    new THREE.CylinderGeometry(0.68, 0.68, 0.018, 22, 1, false, 0, Math.PI),
    mats.moldingDark
  );
  underRail.position.set(0, 0.712, 0);
  g.add(underRail);

  const brassRim = new THREE.Mesh(
    new THREE.TorusGeometry(0.755, 0.007, 6, 26, Math.PI),
    mats.moldingChampagne
  );
  brassRim.rotation.x = Math.PI / 2;
  brassRim.rotation.z = -Math.PI / 2;
  brassRim.position.set(0, 0.732, 0);
  g.add(brassRim);

  // Splayed twin tapered designer legs with floor glides
  [-0.36, 0.36].forEach((lz) => {
    const leg = new THREE.Mesh(new THREE.CylinderGeometry(0.026, 0.018, 0.72, 10), mats.moldingDark);
    leg.position.set(0.42, 0.355, lz);
    leg.rotation.x = lz < 0 ? 0.07 : -0.07;
    leg.rotation.z = -0.06;
    leg.castShadow = true;
    g.add(leg);

    const glide = new THREE.Mesh(new THREE.CylinderGeometry(0.024, 0.026, 0.014, 10), mats.chrome);
    glide.position.set(0.44, 0.007, lz * 1.07);
    g.add(glide);
  });

  // Tabletop Qi wireless charging puck + walnut team tray + compact speakerphone puck
  const qiPuck = new THREE.Mesh(new THREE.CylinderGeometry(0.048, 0.052, 0.01, 16), mats.moldingDark);
  qiPuck.position.set(0.32, 0.758, 0.16);
  g.add(qiPuck);
  const qiRing = new THREE.Mesh(new THREE.TorusGeometry(0.036, 0.004, 6, 16), mats.moldingChampagne);
  qiRing.rotation.x = Math.PI / 2;
  qiRing.position.set(0.32, 0.764, 0.16);
  g.add(qiRing);

  const tray = new THREE.Mesh(new THREE.BoxGeometry(0.24, 0.016, 0.32), mats.wood);
  tray.position.set(0.3, 0.761, -0.22);
  g.add(tray);
  const memoPad = new THREE.Mesh(new THREE.BoxGeometry(0.18, 0.01, 0.24), mats.whiteApp);
  memoPad.position.set(0.3, 0.774, -0.22);
  memoPad.rotation.y = 0.08;
  g.add(memoPad);

  return g;
}

/**
 * Knoll / Steelcase Grade Acoustic Felt + Floating Frosted Glass Top Desk Partition:
 * Vertical felt acoustic grooves, cylindrical anodized aluminum end posts, brushed glass clamps,
 * and slim desktop accessory toolbars on both sides.
 */
export function createModernPartition(
  mats: MaterialLibrary,
  x: number,
  z: number,
  len: number,
  rotY = 0,
  feltMat: THREE.Material,
  height = 1.18
): THREE.Group {
  const g = new THREE.Group();
  g.position.set(x, 0, z);
  g.rotation.y = rotY;

  const feltH = height - 0.25;
  const feltBody = new THREE.Mesh(new THREE.BoxGeometry(len - 0.04, feltH, 0.038), feltMat);
  feltBody.position.set(0, feltH / 2 + 0.02, 0);
  feltBody.castShadow = true;
  feltBody.receiveShadow = true;
  g.add(feltBody);

  // Rounded anodized aluminum vertical end-cap posts
  [-len / 2 + 0.018, len / 2 - 0.018].forEach((ex) => {
    const post = new THREE.Mesh(new THREE.CylinderGeometry(0.022, 0.022, height, 10), mats.moldingDark);
    post.position.set(ex, height / 2, 0);
    g.add(post);
  });

  // Subtle acoustic felt vertical stitch seams dividing workstation bays
  const seamCount = Math.max(1, Math.floor(len / 1.48) - 1);
  for (let s = 1; s <= seamCount; s++) {
    const sx = -len / 2 + (len * s) / (seamCount + 1);
    const groove = new THREE.Mesh(new THREE.BoxGeometry(0.009, feltH - 0.02, 0.042), mats.moldingDark);
    groove.position.set(sx, feltH / 2 + 0.02, 0);
    g.add(groove);
  }

  // Horizontal brushed-metal accessory toolbar on both faces at desk eye height
  [-0.022, 0.022].forEach((tz) => {
    const rail = new THREE.Mesh(new THREE.BoxGeometry(len - 0.12, 0.022, 0.008), mats.alum);
    rail.position.set(0, 0.85, tz);
    g.add(rail);
  });

  const midRail = new THREE.Mesh(new THREE.BoxGeometry(len - 0.02, 0.026, 0.044), mats.moldingDark);
  midRail.position.set(0, feltH + 0.025, 0);
  g.add(midRail);

  // Floating frosted privacy glass screen held by brushed-chrome mounting clamps
  const glassTop = new THREE.Mesh(new THREE.BoxGeometry(len - 0.08, 0.205, 0.012), mats.glassFrosted);
  glassTop.position.set(0, feltH + 0.142, 0);
  g.add(glassTop);

  const clampCount = Math.max(2, Math.round(len / 1.1));
  for (let c = 0; c < clampCount; c++) {
    const cx = -len / 2 + 0.3 + ((len - 0.6) * c) / Math.max(1, clampCount - 1);
    const clamp = new THREE.Mesh(new THREE.BoxGeometry(0.044, 0.045, 0.026), mats.chrome);
    clamp.position.set(cx, feltH + 0.052, 0);
    g.add(clamp);
  }

  const topCap = new THREE.Mesh(new THREE.BoxGeometry(len - 0.06, 0.016, 0.022), mats.alum);
  topCap.position.set(0, height - 0.005, 0);
  g.add(topCap);

  return g;
}

/**
 * Architectural 4-Way Recessed Ceiling Cassette System AC (천정형 4-Way 시스템 에어컨):
 * Stepped trim bezel, slatted center return-air grille, angled louver deflector vanes, & status LEDs.
 */
export function createCeilingCassetteAC(
  mats: MaterialLibrary,
  x: number,
  z: number,
  ceilingY = 3.92
): THREE.Group {
  const g = new THREE.Group();
  g.position.set(x, ceilingY, z);

  // Stepped ceiling flange + recessed central panel
  const flange = new THREE.Mesh(new THREE.BoxGeometry(1.02, 0.022, 1.02), mats.whiteApp);
  flange.position.y = 0.022;
  g.add(flange);

  const body = new THREE.Mesh(new THREE.BoxGeometry(0.95, 0.056, 0.95), mats.whiteApp);
  g.add(body);

  const intake = new THREE.Mesh(new THREE.BoxGeometry(0.46, 0.018, 0.46), mats.alum);
  intake.position.set(0, -0.026, 0);
  g.add(intake);

  // Fine return-air intake louvers across center square
  for (let i = -3; i <= 3; i++) {
    const slat = new THREE.Mesh(new THREE.BoxGeometry(0.42, 0.006, 0.012), mats.steelDark);
    slat.position.set(0, -0.036, i * 0.058);
    g.add(slat);
  }

  // 4 perimeter discharge slots with tilted air-deflector vane blades
  [0.37, -0.37].forEach((oz) => {
    const slot = new THREE.Mesh(new THREE.BoxGeometry(0.66, 0.016, 0.06), mats.steelDark);
    slot.position.set(0, -0.028, oz);
    g.add(slot);
    const vane = new THREE.Mesh(new THREE.BoxGeometry(0.64, 0.008, 0.032), mats.whiteApp);
    vane.rotation.x = oz > 0 ? -0.35 : 0.35;
    vane.position.set(0, -0.037, oz);
    g.add(vane);
  });

  [0.37, -0.37].forEach((ox) => {
    const slot = new THREE.Mesh(new THREE.BoxGeometry(0.06, 0.016, 0.66), mats.steelDark);
    slot.position.set(ox, -0.028, 0);
    g.add(slot);
    const vane = new THREE.Mesh(new THREE.BoxGeometry(0.032, 0.008, 0.64), mats.whiteApp);
    vane.rotation.z = ox > 0 ? 0.35 : -0.35;
    vane.position.set(ox, -0.037, 0);
    g.add(vane);
  });

  // Recessed corner filter latch pockets
  [
    [-0.41, -0.41],
    [0.41, -0.41],
    [-0.41, 0.41],
    [0.41, 0.41],
  ].forEach(([lx, lz]) => {
    const latch = new THREE.Mesh(new THREE.BoxGeometry(0.07, 0.006, 0.07), mats.alum);
    latch.position.set(lx, -0.029, lz);
    g.add(latch);
  });

  const led = new THREE.Mesh(
    new THREE.BoxGeometry(0.036, 0.008, 0.014),
    new THREE.MeshBasicMaterial({ color: 0x10b981 })
  );
  led.position.set(0.36, -0.034, 0.36);
  g.add(led);

  return g;
}

/**
 * Heavy-Duty Executive Digital Office Security Safe (금고):
 * Matte-charcoal reinforced vault chassis, champagne perimeter frame bezel, dual external chrome barrel hinges,
 * backlit biometric/PIN keypad panel with tactile key matrix, and brushed steel 3-spoke rotary vault handle.
 */
export function createOfficeSafe(
  mats: MaterialLibrary,
  x: number,
  z: number,
  rotY = 0
): THREE.Group {
  const g = new THREE.Group();
  g.position.set(x, 0, z);
  g.rotation.y = rotY;

  const plinth = new THREE.Mesh(new THREE.BoxGeometry(0.66, 0.07, 0.56), mats.moldingDark);
  plinth.position.y = 0.035;
  g.add(plinth);

  const chassis = new THREE.Mesh(new THREE.BoxGeometry(0.72, 1.18, 0.62), mats.steelDark);
  chassis.position.y = 0.66;
  chassis.castShadow = true;
  chassis.receiveShadow = true;
  g.add(chassis);

  // Champagne perimeter frame + recessed reinforced vault door face
  const doorFrame = new THREE.Mesh(new THREE.BoxGeometry(0.63, 1.09, 0.018), mats.moldingChampagne);
  doorFrame.position.set(0, 0.66, 0.305);
  g.add(doorFrame);

  const door = new THREE.Mesh(new THREE.BoxGeometry(0.6, 1.06, 0.024), mats.moldingDark);
  door.position.set(0, 0.66, 0.312);
  g.add(door);

  const badgePlate = new THREE.Mesh(new THREE.BoxGeometry(0.18, 0.028, 0.008), mats.alum);
  badgePlate.position.set(-0.16, 1.12, 0.326);
  g.add(badgePlate);

  // Dual external heavy stainless barrel hinges on right edge
  [0.34, 0.98].forEach((hy) => {
    const hinge = new THREE.Mesh(new THREE.CylinderGeometry(0.018, 0.018, 0.11, 10), mats.chrome);
    hinge.position.set(0.32, hy, 0.325);
    g.add(hinge);
  });

  // Digital backlit PIN keypad + biometric fingerprint scanner + tactile key matrix
  const keypad = new THREE.Mesh(new THREE.BoxGeometry(0.18, 0.21, 0.022), mats.monitor);
  keypad.position.set(0, 0.9, 0.328);
  g.add(keypad);
  const screen = new THREE.Mesh(
    new THREE.BoxGeometry(0.12, 0.038, 0.008),
    new THREE.MeshBasicMaterial({ color: 0x38bdf8 })
  );
  screen.position.set(-0.015, 0.96, 0.34);
  g.add(screen);
  const bioPad = new THREE.Mesh(
    new THREE.CylinderGeometry(0.016, 0.016, 0.008, 12),
    new THREE.MeshBasicMaterial({ color: 0x10b981 })
  );
  bioPad.rotation.x = Math.PI / 2;
  bioPad.position.set(0.064, 0.96, 0.34);
  g.add(bioPad);
  for (let kr = 0; kr < 3; kr++) {
    for (let kc = 0; kc < 3; kc++) {
      const btn = new THREE.Mesh(new THREE.BoxGeometry(0.024, 0.018, 0.008), mats.alum);
      btn.position.set(-0.038 + kc * 0.038, 0.91 - kr * 0.032, 0.34);
      g.add(btn);
    }
  }

  // 3-spoke brushed steel rotary vault handle
  const hub = new THREE.Mesh(new THREE.CylinderGeometry(0.036, 0.042, 0.045, 14), mats.chrome);
  hub.rotation.x = Math.PI / 2;
  hub.position.set(0, 0.66, 0.342);
  g.add(hub);
  [0, (Math.PI * 2) / 3, (Math.PI * 4) / 3].forEach((ang) => {
    const spoke = new THREE.Mesh(new THREE.CylinderGeometry(0.011, 0.011, 0.14, 8), mats.chrome);
    spoke.position.set(Math.cos(ang) * 0.065, 0.66 + Math.sin(ang) * 0.065, 0.358);
    spoke.rotation.z = ang - Math.PI / 2;
    g.add(spoke);
  });

  return g;
}

// ============================================================================
// FLAGSHIP BESPOKE ARCHITECTURAL FIXTURES (NAVER 1784 · SAMSUNG R&D · BOUTIQUE)
// ============================================================================

/**
 * Naver 1784 Signature: Autonomous Office Delivery Robot ("Rookie") + Induction Charging Dock
 */
export function createRookieDeliveryRobot(
  mats: MaterialLibrary,
  x: number,
  z: number,
  rotY = 0,
  patrolWaypoints?: [number, number][],
  phaseOffsetSec = 0
): THREE.Group {
  const g = new THREE.Group();

  // Floor wireless charging dock pad with glowing emerald status ring (remains fixed at dock position)
  const dockGroup = new THREE.Group();
  dockGroup.position.set(x, 0, z);
  dockGroup.rotation.y = rotY;
  g.add(dockGroup);

  const dockPad = new THREE.Mesh(new THREE.CylinderGeometry(0.34, 0.36, 0.022, 20), mats.moldingDark);
  dockPad.position.y = 0.011;
  dockGroup.add(dockPad);
  const dockRing = new THREE.Mesh(
    new THREE.RingGeometry(0.28, 0.31, 24),
    new THREE.MeshBasicMaterial({ color: 0x10b981, side: THREE.DoubleSide })
  );
  dockRing.rotation.x = -Math.PI / 2;
  dockRing.position.y = 0.024;
  dockGroup.add(dockRing);

  // Mobile autonomous robot assembly
  const bot = new THREE.Group();
  bot.position.set(x, 0, z);
  bot.rotation.y = rotY;
  g.add(bot);

  // Lower drive chassis & dark bumper collar
  const chassis = new THREE.Mesh(new THREE.CylinderGeometry(0.22, 0.24, 0.22, 20), mats.moldingDark);
  chassis.position.y = 0.14;
  chassis.castShadow = true;
  bot.add(chassis);

  // Sculpted matte-white autonomous robot torso
  const body = new THREE.Mesh(new THREE.CylinderGeometry(0.23, 0.225, 0.68, 22), mats.whiteApp);
  body.position.y = 0.58;
  body.castShadow = true;
  body.receiveShadow = true;
  bot.add(body);

  // Rounded payload lid top + recessed Naver-green accent collar
  const greenBand = new THREE.Mesh(
    new THREE.CylinderGeometry(0.234, 0.234, 0.024, 22),
    new THREE.MeshBasicMaterial({ color: 0x03c75a })
  );
  greenBand.position.y = 0.92;
  bot.add(greenBand);

  const lid = new THREE.Mesh(new THREE.CylinderGeometry(0.215, 0.23, 0.06, 20), mats.whiteApp);
  lid.position.y = 0.96;
  bot.add(lid);

  // Top LIDAR autonomous navigation turret (with directional optical lens so spin is visible)
  const lidarTurret = new THREE.Group();
  lidarTurret.position.set(0, 1.015, -0.04);
  const lidarBase = new THREE.Mesh(new THREE.CylinderGeometry(0.065, 0.072, 0.055, 16), mats.monitor);
  lidarTurret.add(lidarBase);
  const lidarLens = new THREE.Mesh(
    new THREE.BoxGeometry(0.032, 0.022, 0.02),
    new THREE.MeshBasicMaterial({ color: 0x10b981 })
  );
  lidarLens.position.set(0, 0.005, 0.062);
  lidarTurret.add(lidarLens);
  bot.add(lidarTurret);

  // Glossy black front digital face visor with smiling glowing emerald LED eyes
  const visor = new THREE.Mesh(new THREE.BoxGeometry(0.28, 0.16, 0.04), mats.monitor);
  visor.position.set(0, 0.74, 0.215);
  bot.add(visor);

  const eyeMat = new THREE.MeshBasicMaterial({ color: 0x34d399 });
  const eyes: THREE.Mesh[] = [];
  [-0.065, 0.065].forEach((ex) => {
    const eye = new THREE.Mesh(new THREE.CylinderGeometry(0.022, 0.022, 0.01, 12), eyeMat);
    eye.rotation.x = Math.PI / 2;
    eye.position.set(ex, 0.76, 0.238);
    bot.add(eye);
    eyes.push(eye);
  });
  // Friendly curved LED smile arc on digital visor
  const smile = new THREE.Mesh(new THREE.TorusGeometry(0.044, 0.006, 6, 14, Math.PI), eyeMat);
  smile.rotation.z = Math.PI;
  smile.position.set(0, 0.725, 0.239);
  bot.add(smile);

  // Delivery compartment door seam + recessed chrome pull handle
  const doorSeam = new THREE.Mesh(new THREE.BoxGeometry(0.28, 0.24, 0.008), mats.moldingDark);
  doorSeam.position.set(0, 0.48, 0.228);
  bot.add(doorSeam);
  const doorHandle = new THREE.Mesh(new THREE.BoxGeometry(0.11, 0.016, 0.018), mats.chrome);
  doorHandle.position.set(0, 0.55, 0.238);
  bot.add(doorHandle);

  if (patrolWaypoints && patrolWaypoints.length >= 2) {
    bot.userData.rookiePatrol = {
      waypoints: patrolWaypoints,
      speed: 0.92,
      pauseSec: 1.4,
      phaseOffset: phaseOffsetSec,
      lidarTurret,
      eyes,
      dockRing,
    };
  }

  return g;
}

/**
 * Naver 1784 & Boutique Signature: Soundproof 1-Person Acoustic Phone Booth Pod
 * (Birch/Walnut shell, acoustic felt interior, clear glass door, built-in laptop ledge, high bar stool, warm downlight)
 */
export function createAcousticPhoneBooth(
  mats: MaterialLibrary,
  x: number,
  z: number,
  rotY = 0,
  opts: { shellMat?: THREE.Material; interiorMat?: THREE.Material } = {}
): THREE.Group {
  const g = new THREE.Group();
  g.position.set(x, 0, z);
  g.rotation.y = rotY;

  const w = 1.14;
  const d = 1.08;
  const h = 2.26;
  const shell = opts.shellMat ?? mats.oakPanel;
  const inner = opts.interiorMat ?? mats.partFeltCharcoal;

  // Base platform + acoustic carpet floor
  const plinth = new THREE.Mesh(new THREE.BoxGeometry(w, 0.07, d), mats.moldingDark);
  plinth.position.y = 0.035;
  g.add(plinth);

  // Back & side exterior walls + recessed acoustic interior lining
  const backW = new THREE.Mesh(new THREE.BoxGeometry(w, h - 0.14, 0.07), shell);
  backW.position.set(0, h / 2, -d / 2 + 0.035);
  backW.castShadow = true;
  g.add(backW);

  const backIn = new THREE.Mesh(new THREE.BoxGeometry(w - 0.14, h - 0.2, 0.03), inner);
  backIn.position.set(0, h / 2, -d / 2 + 0.08);
  g.add(backIn);

  [-1, 1].forEach((side) => {
    const sideW = new THREE.Mesh(new THREE.BoxGeometry(0.07, h - 0.14, d), shell);
    sideW.position.set(side * (w / 2 - 0.035), h / 2, 0);
    sideW.castShadow = true;
    g.add(sideW);

    const sideIn = new THREE.Mesh(new THREE.BoxGeometry(0.03, h - 0.2, d - 0.14), inner);
    sideIn.position.set(side * (w / 2 - 0.08), h / 2, 0);
    g.add(sideIn);
  });

  // Roof deck + ventilation shroud + warm ceiling downlight puck
  const roof = new THREE.Mesh(new THREE.BoxGeometry(w + 0.02, 0.09, d + 0.02), shell);
  roof.position.y = h - 0.045;
  roof.castShadow = true;
  g.add(roof);

  const vent = new THREE.Mesh(new THREE.BoxGeometry(0.46, 0.08, 0.42), mats.moldingDark);
  vent.position.set(0, h + 0.04, -0.08);
  g.add(vent);

  const downLight = new THREE.Mesh(new THREE.CylinderGeometry(0.11, 0.11, 0.016, 16), mats.warmLedGlow);
  downLight.position.set(0, h - 0.095, 0);
  g.add(downLight);

  // Full-height acoustic glass door + vertical wood pull handle + occupancy LED
  const doorGlass = new THREE.Mesh(new THREE.BoxGeometry(w - 0.16, h - 0.18, 0.026), mats.glassClear);
  doorGlass.position.set(0, h / 2, d / 2 - 0.025);
  g.add(doorGlass);

  const doorFrameTop = new THREE.Mesh(new THREE.BoxGeometry(w - 0.12, 0.045, 0.05), mats.moldingDark);
  doorFrameTop.position.set(0, h - 0.11, d / 2 - 0.025);
  g.add(doorFrameTop);

  const handle = new THREE.Mesh(new THREE.CylinderGeometry(0.014, 0.014, 0.62, 10), shell);
  handle.position.set(w / 2 - 0.18, 1.12, d / 2 + 0.022);
  g.add(handle);

  const statusLed = new THREE.Mesh(
    new THREE.BoxGeometry(0.14, 0.018, 0.015),
    new THREE.MeshBasicMaterial({ color: 0x10b981 })
  );
  statusLed.position.set(0, h - 0.045, d / 2 + 0.015);
  g.add(statusLed);

  // Built-in laptop shelf + open laptop + warm task light + vertical interior timber slats + footrest bar stool
  const ledge = new THREE.Mesh(new THREE.BoxGeometry(w - 0.18, 0.036, 0.36), mats.deskModernTop);
  ledge.position.set(0, 1.02, -d / 2 + 0.26);
  g.add(ledge);

  // Subtle vertical acoustic timber slats inside back & side walls
  for (let bx = -0.38; bx <= 0.38; bx += 0.12) {
    const bSlat = new THREE.Mesh(new THREE.BoxGeometry(0.024, h - 0.3, 0.018), shell);
    bSlat.position.set(bx, h / 2, -d / 2 + 0.105);
    g.add(bSlat);
  }
  [-1, 1].forEach((side) => {
    for (let sz = -0.28; sz <= 0.28; sz += 0.14) {
      const sSlat = new THREE.Mesh(new THREE.BoxGeometry(0.016, h - 0.32, 0.024), shell);
      sSlat.position.set(side * (w / 2 - 0.102), h / 2, sz);
      g.add(sSlat);
    }
  });

  // Felt desk pad + warm angled reading wall sconce + stainless insulated tumbler + open laptop
  const deskPad = new THREE.Mesh(new THREE.BoxGeometry(0.54, 0.006, 0.28), inner);
  deskPad.position.set(-0.08, 1.04, -d / 2 + 0.27);
  g.add(deskPad);

  const bLapBase = new THREE.Mesh(new THREE.BoxGeometry(0.32, 0.012, 0.22), mats.alum);
  bLapBase.position.set(-0.08, 1.048, -d / 2 + 0.28);
  g.add(bLapBase);
  const bLapLid = new THREE.Mesh(new THREE.BoxGeometry(0.32, 0.2, 0.01), mats.alum);
  bLapLid.position.set(-0.08, 1.142, -d / 2 + 0.18);
  bLapLid.rotation.x = -0.22;
  g.add(bLapLid);
  const bLapScr = new THREE.Mesh(new THREE.BoxGeometry(0.29, 0.175, 0.006), mats.screen);
  bLapScr.position.set(-0.08, 1.142, -d / 2 + 0.188);
  bLapScr.rotation.x = -0.22;
  g.add(bLapScr);

  const tumbler = new THREE.Mesh(new THREE.CylinderGeometry(0.034, 0.028, 0.14, 12), mats.chrome);
  tumbler.position.set(0.32, 1.11, -d / 2 + 0.28);
  g.add(tumbler);

  const wallSconceBase = new THREE.Mesh(new THREE.CylinderGeometry(0.036, 0.036, 0.018, 12), mats.moldingChampagne);
  wallSconceBase.rotation.x = Math.PI / 2;
  wallSconceBase.position.set(0.28, 1.56, -d / 2 + 0.105);
  g.add(wallSconceBase);
  const wallSconceBar = new THREE.Mesh(new THREE.CylinderGeometry(0.012, 0.012, 0.18, 10), mats.warmLedGlow);
  wallSconceBar.rotation.z = Math.PI / 2;
  wallSconceBar.position.set(0.22, 1.56, -d / 2 + 0.145);
  g.add(wallSconceBar);

  const stoolBase = new THREE.Mesh(new THREE.CylinderGeometry(0.18, 0.2, 0.025, 16), mats.moldingDark);
  stoolBase.position.set(0, 0.08, 0.12);
  g.add(stoolBase);
  const stoolStem = new THREE.Mesh(new THREE.CylinderGeometry(0.022, 0.024, 0.64, 10), mats.chrome);
  stoolStem.position.set(0, 0.4, 0.12);
  g.add(stoolStem);
  const stoolFoot = new THREE.Mesh(new THREE.TorusGeometry(0.13, 0.01, 6, 16), mats.chrome);
  stoolFoot.rotation.x = Math.PI / 2;
  stoolFoot.position.set(0, 0.28, 0.12);
  g.add(stoolFoot);
  const stoolSeat = new THREE.Mesh(new THREE.CylinderGeometry(0.175, 0.165, 0.055, 18), mats.chairBlk);
  stoolSeat.position.set(0, 0.74, 0.12);
  g.add(stoolSeat);

  return g;
}

/**
 * Naver 1784 Signature: Architectural Recessed Birch & Preserved Moss Vertical Garden Wall
 * - Clean modular 3-bay shadow-box cassette frame with real procedural preserved moss & fern texture
 * - Natural birch vertical mullions & floating planter shelf troughs with Sansevieria / sword-fern leaf blades
 * - Overhead warm grazing light strip + 3-head museum track spotlights
 */
export function createLivingMossWall(
  mats: MaterialLibrary,
  x: number,
  z: number,
  rotY: number,
  width = 2.6,
  height = 2.85
): THREE.Group {
  const g = new THREE.Group();
  g.position.set(x, 0, z);
  g.rotation.y = rotY;

  const baseY = height / 2 + 0.55;
  const bottomY = 0.55;

  // Recessed matte-black architectural steel outer shadow-box frame
  const backing = new THREE.Mesh(new THREE.BoxGeometry(width, height, 0.05), mats.moldingDark);
  backing.position.set(0, baseY, 0.025);
  backing.castShadow = true;
  backing.receiveShadow = true;
  g.add(backing);

  // Realistic preserved moss & fern botanical cassette surface (flat-to-relief architectural panel)
  const mossPanel = new THREE.Mesh(
    new THREE.BoxGeometry(width - 0.1, height - 0.1, 0.024),
    mats.biophilicWallMat
  );
  mossPanel.position.set(0, baseY, 0.052);
  mossPanel.receiveShadow = true;
  g.add(mossPanel);

  // Clean natural oak/birch architectural framing mullions dividing the panel into 3 balanced bays
  const birchFrameMat = new THREE.MeshStandardMaterial({ color: 0xdccbb4, roughness: 0.56 });
  [-width / 2 + 0.035, -width / 6, width / 6, width / 2 - 0.035].forEach((mx) => {
    const mullion = new THREE.Mesh(new THREE.BoxGeometry(0.055, height - 0.04, 0.052), birchFrameMat);
    mullion.position.set(mx, baseY, 0.056);
    mullion.castShadow = true;
    g.add(mullion);
  });

  // Top warm linear LED grazing valance recessed along upper frame lip
  const topValance = new THREE.Mesh(new THREE.BoxGeometry(width - 0.04, 0.055, 0.09), mats.moldingDark);
  topValance.position.set(0, bottomY + height - 0.028, 0.068);
  g.add(topValance);
  const coveStrip = new THREE.Mesh(new THREE.BoxGeometry(width - 0.14, 0.012, 0.028), mats.warmLedGlow);
  coveStrip.position.set(0, bottomY + height - 0.06, 0.088);
  g.add(coveStrip);

  // 2 Architectural floating oak & dark-steel planter shelf troughs with upright Sansevieria / sword-fern leaf blades
  const bladeTones = [
    new THREE.MeshStandardMaterial({ color: 0x1b4d2e, roughness: 0.62 }),
    new THREE.MeshStandardMaterial({ color: 0x2f6b41, roughness: 0.58 }),
    new THREE.MeshStandardMaterial({ color: 0x4b7d53, roughness: 0.64 }),
  ];

  [bottomY + 0.34, bottomY + height * 0.48].forEach((shelfY, sIdx) => {
    const shelfW = width - 0.24;
    const shelfBox = new THREE.Mesh(new THREE.BoxGeometry(shelfW, 0.085, 0.15), birchFrameMat);
    shelfBox.position.set(0, shelfY, 0.11);
    shelfBox.castShadow = true;
    g.add(shelfBox);

    const soilBed = new THREE.Mesh(new THREE.BoxGeometry(shelfW - 0.05, 0.018, 0.11), mats.darkWood);
    soilBed.position.set(0, shelfY + 0.04, 0.115);
    g.add(soilBed);

    const bayCount = 3;
    for (let b = 0; b < bayCount; b++) {
      // Skip center-upper cluster if height is compact to maintain calm visual breathing room
      if (sIdx === 1 && b === 1) continue;
      const cx = -width / 3 + (width / 3) * b;
      const clusterSpan = Math.min(0.46, width * 0.18);
      for (let k = 0; k < 7; k++) {
        const kx = cx + ((k - 3) / 3) * (clusterSpan * 0.55);
        const bh = 0.22 + ((k * 7 + b * 3 + sIdx * 5) % 4) * 0.055;
        const blade = new THREE.Mesh(
          new THREE.BoxGeometry(0.036, bh, 0.008),
          bladeTones[(k + b + sIdx) % bladeTones.length]
        );
        blade.position.set(kx, shelfY + 0.045 + bh / 2, 0.11 + ((k % 3) - 1) * 0.022);
        blade.rotation.z = ((k - 3) * 0.075);
        blade.rotation.x = ((k % 2 === 0 ? 1 : -1) * 0.09);
        blade.rotation.y = ((k * 0.4) % 0.8) - 0.4;
        g.add(blade);
      }
    }
  });

  // Overhead warm museum track rail with 3 angled spotlight cans washing the botanical wall
  const track = new THREE.Mesh(new THREE.BoxGeometry(width - 0.2, 0.032, 0.04), mats.moldingDark);
  track.position.set(0, height + 0.65, 0.34);
  g.add(track);
  [-width * 0.32, 0, width * 0.32].forEach((sx) => {
    const can = new THREE.Mesh(new THREE.CylinderGeometry(0.036, 0.042, 0.11, 10), mats.moldingDark);
    can.position.set(sx, height + 0.58, 0.34);
    can.rotation.x = 0.48;
    g.add(can);
  });

  return g;
}

/**
 * Naver 1784 & Boutique Signature: Curated Open Steel-and-Timber Library Bookshelf Divider
 */
export function createLibraryBookshelfDivider(
  mats: MaterialLibrary,
  x: number,
  z: number,
  rotY: number,
  width = 2.4,
  height = 2.05,
  shelfWoodMat?: THREE.Material,
  frameMat?: THREE.Material
): THREE.Group {
  const g = new THREE.Group();
  g.position.set(x, 0, z);
  g.rotation.y = rotY;

  const wood = shelfWoodMat ?? mats.oakPanel;
  const frame = frameMat ?? mats.moldingDark;
  const d = 0.36;

  // Vertical slender architectural steel uprights
  const posts = 4;
  for (let i = 0; i < posts; i++) {
    const px = -width / 2 + (width * i) / (posts - 1);
    [-d / 2 + 0.015, d / 2 - 0.015].forEach((pz) => {
      const post = new THREE.Mesh(new THREE.BoxGeometry(0.026, height, 0.026), frame);
      post.position.set(px, height / 2, pz);
      g.add(post);
    });
  }

  // Lower enclosed wood credenza cabinet base with recessed doors & satin-brass pulls
  const lowerCab = new THREE.Mesh(new THREE.BoxGeometry(width - 0.04, 0.44, d - 0.02), wood);
  lowerCab.position.set(0, 0.26, 0);
  lowerCab.castShadow = true;
  g.add(lowerCab);
  for (let b = 0; b < 3; b++) {
    const bayX = -width / 2 + (width / 3) * (b + 0.5);
    [-1, 1].forEach((side) => {
      const pull = new THREE.Mesh(new THREE.BoxGeometry(0.012, 0.12, 0.016), mats.moldingChampagne);
      pull.position.set(bayX, 0.3, side * (d / 2 + 0.002));
      g.add(pull);
    });
  }

  // 4 Open timber shelves with warm recessed strip LEDs, curated book clusters & ceramic decor
  const bookMats = [
    new THREE.MeshStandardMaterial({ color: 0x1e3a5f, roughness: 0.78 }),
    new THREE.MeshStandardMaterial({ color: 0x9a3412, roughness: 0.78 }),
    new THREE.MeshStandardMaterial({ color: 0x2d6a4f, roughness: 0.78 }),
    new THREE.MeshStandardMaterial({ color: 0xd6cfc2, roughness: 0.78 }),
    new THREE.MeshStandardMaterial({ color: 0x334155, roughness: 0.78 }),
  ];

  const shelfYs = [0.52, 0.98, 1.44, 1.92];
  shelfYs.forEach((sy, sIdx) => {
    const plank = new THREE.Mesh(new THREE.BoxGeometry(width, 0.028, d), wood);
    plank.position.set(0, sy, 0);
    plank.castShadow = true;
    g.add(plank);

    if (sIdx > 0) {
      const strip = new THREE.Mesh(new THREE.BoxGeometry(width - 0.14, 0.008, 0.014), mats.warmLedGlow);
      strip.position.set(0, sy - 0.018, -d / 2 + 0.06);
      g.add(strip);
    }

    if (sIdx < 3) {
      // Populate each bay with colorful hardcover books & art ceramics
      for (let b = 0; b < 3; b++) {
        const bayX = -width / 2 + (width / 3) * (b + 0.5);
        if ((b + sIdx) % 2 === 0) {
          for (let k = -2; k <= 2; k++) {
            const bh = 0.22 + ((k + b + sIdx + 6) % 3) * 0.04;
            const book = new THREE.Mesh(
              new THREE.BoxGeometry(0.036, bh, 0.21),
              bookMats[(b + sIdx + k + 5) % bookMats.length]
            );
            book.position.set(bayX + k * 0.042, sy + 0.014 + bh / 2, 0);
            g.add(book);
          }
        } else {
          // Sculptural ceramic vase + sleek potted Sansevieria shelf planter
          const vase = new THREE.Mesh(
            new THREE.CylinderGeometry(0.045, 0.072, 0.2, 12),
            b === 1 ? mats.terrazzoStone : mats.moldingChampagne
          );
          vase.position.set(bayX - 0.1, sy + 0.114, 0);
          g.add(vase);
          const miniPot = new THREE.Mesh(
            new THREE.CylinderGeometry(0.056, 0.044, 0.095, 12),
            mats.terrazzoStone
          );
          miniPot.position.set(bayX + 0.14, sy + 0.062, 0);
          g.add(miniPot);
          [-0.022, 0.0, 0.022].forEach((bx, bIdx) => {
            const blade = new THREE.Mesh(
              new THREE.BoxGeometry(0.022, 0.14 + (bIdx === 1 ? 0.045 : 0), 0.008),
              mats.leafGreen
            );
            blade.position.set(bayX + 0.14 + bx, sy + 0.165, (bIdx - 1) * 0.012);
            blade.rotation.z = -bx * 4.5;
            g.add(blade);
          });
        }
      }
    }
  });

  return g;
}

/**
 * Samsung R&D Signature: Monolithic Brushed-Titanium 4K Smart Wayfinding & Room-Booking Kiosk
 * (Floating LED base halo, chamfered twin titanium edge rails, glossy OLED glass, NFC badge reader & status bar)
 */
export function createSmartWayfindingKiosk(
  mats: MaterialLibrary,
  x: number,
  z: number,
  rotY = 0
): THREE.Group {
  const g = new THREE.Group();
  g.position.set(x, 0, z);
  g.rotation.y = rotY;

  // Minimal satin-aluminum plinth with subtle Samsung Royal Blue architectural accent line
  const plinth = new THREE.Mesh(new THREE.BoxGeometry(0.74, 0.055, 0.4), mats.alum);
  plinth.position.y = 0.028;
  g.add(plinth);
  const halo = new THREE.Mesh(
    new THREE.BoxGeometry(0.75, 0.012, 0.41),
    mats.samsungBlueMat
  );
  halo.position.y = 0.06;
  g.add(halo);

  // Ultra-slim brushed-titanium monolith body with sculpted chrome side rails
  const body = new THREE.Mesh(new THREE.BoxGeometry(0.68, 1.98, 0.11), mats.brushedTitaniumMat);
  body.position.set(0, 1.05, 0);
  body.castShadow = true;
  g.add(body);
  [-0.345, 0.345].forEach((sx) => {
    const rail = new THREE.Mesh(new THREE.CylinderGeometry(0.016, 0.016, 1.98, 12), mats.chrome);
    rail.position.set(sx, 1.05, 0);
    g.add(rail);
  });

  // Top satin-aluminum cap strip with clean Samsung Blue corporate badge bar
  const topCap = new THREE.Mesh(new THREE.BoxGeometry(0.66, 0.02, 0.12), mats.alum);
  topCap.position.set(0, 2.05, 0);
  g.add(topCap);
  const topLed = new THREE.Mesh(
    new THREE.BoxGeometry(0.32, 0.01, 0.014),
    mats.samsungBlueMat
  );
  topLed.position.set(0, 2.045, 0.06);
  g.add(topLed);

  // Glossy black glass bezel + crisp 1:1 UV-mapped vertical 4K campus wayfinding display + pinhole camera
  const bezel = new THREE.Mesh(new THREE.BoxGeometry(0.62, 1.18, 0.02), mats.monitor);
  bezel.position.set(0, 1.34, 0.055);
  g.add(bezel);

  const camDot = new THREE.Mesh(new THREE.CylinderGeometry(0.008, 0.008, 0.006, 10), mats.alum);
  camDot.rotation.x = Math.PI / 2;
  camDot.position.set(0, 1.902, 0.065);
  g.add(camDot);

  const screen = new THREE.Mesh(new THREE.PlaneGeometry(0.58, 1.08), mats.smartKioskPortraitScreen);
  screen.position.set(0, 1.34, 0.0665);
  g.add(screen);

  // Slanted NFC employee badge reader console + tactile silver trim
  const reader = new THREE.Mesh(new THREE.BoxGeometry(0.2, 0.08, 0.13), mats.steelDark);
  reader.position.set(0, 0.64, 0.095);
  reader.rotation.x = 0.35;
  g.add(reader);
  const nfcRing = new THREE.Mesh(
    new THREE.RingGeometry(0.024, 0.036, 16),
    new THREE.MeshBasicMaterial({ color: 0x93c5fd, side: THREE.DoubleSide })
  );
  nfcRing.position.set(0, 0.67, 0.14);
  nfcRing.rotation.x = -1.2;
  g.add(nfcRing);

  return g;
}

/**
 * Samsung R&D Signature: Glass-Walled Agile Innovation Scrum Pod
 * (Minimalist matte pearl-white & brushed-aluminum frame, built-in 55" Samsung Flip Pro board,
 * hairline Samsung Royal Blue datum accent, Corian rounded scrum table, white minimalist stools)
 */
export function createSamsungGlassAgilePod(
  mats: MaterialLibrary,
  x: number,
  z: number,
  rotY = 0
): THREE.Group {
  const g = new THREE.Group();
  g.position.set(x, 0, z);
  g.rotation.y = rotY;

  const w = 2.24;
  const d = 1.62;
  const h = 2.38;

  // Floor floating acoustic brushed-silver deck with hairline Samsung Blue perimeter trim
  const deck = new THREE.Mesh(new THREE.BoxGeometry(w, 0.05, d), mats.brushedTitaniumMat);
  deck.position.y = 0.025;
  g.add(deck);
  const deckTrim = new THREE.Mesh(
    new THREE.BoxGeometry(w - 0.08, 0.008, 0.012),
    mats.samsungBlueMat
  );
  deckTrim.position.set(0, 0.048, d / 2 - 0.004);
  g.add(deckTrim);

  // Back media wall (seamless pearl-white acoustic core + vertical brushed-titanium accent seams + hairline Samsung Blue band)
  const backWall = new THREE.Mesh(new THREE.BoxGeometry(w, h, 0.08), mats.whiteApp);
  backWall.position.set(0, h / 2, -d / 2 + 0.04);
  backWall.castShadow = true;
  g.add(backWall);
  const blueDatum = new THREE.Mesh(
    new THREE.BoxGeometry(w - 0.24, 0.014, 0.01),
    mats.samsungBlueMat
  );
  blueDatum.position.set(0, 2.06, -d / 2 + 0.086);
  g.add(blueDatum);
  [-0.86, 0.86].forEach((bx) => {
    const fin = new THREE.Mesh(new THREE.BoxGeometry(0.026, h - 0.16, 0.022), mats.brushedTitaniumMat);
    fin.position.set(bx, h / 2, -d / 2 + 0.088);
    g.add(fin);
  });

  // Built-in 55" interactive Samsung Flip touchscreen board + magnetic stylus dock tray
  const scrFrame = new THREE.Mesh(new THREE.BoxGeometry(1.42, 0.84, 0.03), mats.monitor);
  scrFrame.position.set(0, 1.48, -d / 2 + 0.095);
  g.add(scrFrame);
  const scrFace = new THREE.Mesh(new THREE.BoxGeometry(1.36, 0.78, 0.01), mats.smartKioskScreen);
  scrFace.position.set(0, 1.48, -d / 2 + 0.112);
  g.add(scrFace);
  const stylusTray = new THREE.Mesh(new THREE.BoxGeometry(0.56, 0.02, 0.06), mats.alum);
  stylusTray.position.set(0, 1.045, -d / 2 + 0.11);
  g.add(stylusTray);
  const stylus = new THREE.Mesh(new THREE.CylinderGeometry(0.006, 0.006, 0.16, 8), mats.samsungBlueMat);
  stylus.rotation.z = Math.PI / 2;
  stylus.position.set(0, 1.06, -d / 2 + 0.12);
  g.add(stylus);

  // Frameless glass side enclosures with brushed-titanium corner posts & chrome spider clamps
  [-1, 1].forEach((side) => {
    const sideGlass = new THREE.Mesh(new THREE.BoxGeometry(0.03, h - 0.12, d - 0.12), mats.glassClear);
    sideGlass.position.set(side * (w / 2 - 0.03), h / 2, 0.02);
    g.add(sideGlass);

    const frontPost = new THREE.Mesh(new THREE.CylinderGeometry(0.034, 0.034, h, 14), mats.brushedTitaniumMat);
    frontPost.position.set(side * (w / 2 - 0.036), h / 2, d / 2 - 0.036);
    g.add(frontPost);

    [0.55, 1.85].forEach((cy) => {
      const clamp = new THREE.Mesh(new THREE.BoxGeometry(0.056, 0.05, 0.05), mats.chrome);
      clamp.position.set(side * (w / 2 - 0.03), cy, d / 2 - 0.08);
      g.add(clamp);
    });
  });

  // Floating luminous acoustic ceiling canopy (clean neutral 4000K architectural light)
  const roof = new THREE.Mesh(new THREE.BoxGeometry(w + 0.04, 0.08, d + 0.04), mats.brushedTitaniumMat);
  roof.position.y = h - 0.04;
  roof.castShadow = true;
  g.add(roof);

  const ceilingLight = new THREE.Mesh(
    new THREE.BoxGeometry(w - 0.36, 0.016, d - 0.36),
    new THREE.MeshBasicMaterial({ color: 0xf8fafc })
  );
  ceilingLight.position.y = h - 0.085;
  g.add(ceilingLight);

  // Sleek rounded-edge white Corian agile scrum table + sculpted brushed-titanium pedestal
  const tableGeo = createRoundedSlabGeo(1.48, 0.038, 0.62, 0.12, 0.01);
  const tableTop = new THREE.Mesh(tableGeo, mats.whiteApp);
  tableTop.position.set(0, 0.94, 0.06);
  tableTop.castShadow = true;
  g.add(tableTop);
  const tableLeg = new THREE.Mesh(new THREE.CylinderGeometry(0.08, 0.11, 0.88, 16), mats.brushedTitaniumMat);
  tableLeg.scale.set(1.3, 1.0, 2.2);
  tableLeg.position.set(0, 0.48, 0.06);
  g.add(tableLeg);

  // 2 minimalist pearl-white architectural counter stools with chrome footrest rings
  [-0.44, 0.44].forEach((sx) => {
    const sBase = new THREE.Mesh(new THREE.CylinderGeometry(0.18, 0.2, 0.025, 16), mats.chrome);
    sBase.position.set(sx, 0.06, 0.56);
    g.add(sBase);
    const sPole = new THREE.Mesh(new THREE.CylinderGeometry(0.02, 0.022, 0.6, 10), mats.chrome);
    sPole.position.set(sx, 0.36, 0.56);
    g.add(sPole);
    const sFoot = new THREE.Mesh(new THREE.TorusGeometry(0.135, 0.01, 6, 18), mats.chrome);
    sFoot.rotation.x = Math.PI / 2;
    sFoot.position.set(sx, 0.26, 0.56);
    g.add(sFoot);
    const sSeat = new THREE.Mesh(new THREE.CylinderGeometry(0.175, 0.165, 0.055, 18), mats.chairWhite);
    sSeat.position.set(sx, 0.67, 0.56);
    g.add(sSeat);
    const sBack = new THREE.Mesh(
      new THREE.CylinderGeometry(0.175, 0.175, 0.14, 16, 1, true, -Math.PI * 0.38, Math.PI * 0.76),
      mats.chairWhite
    );
    sBack.position.set(sx, 0.77, 0.56);
    g.add(sBack);
  });

  return g;
}

/**
 * Real-World Samsung R&D Signature: Rolling Samsung Flip Pro 55" Interactive Digital Whiteboard Easel
 */
export function createSamsungFlipEasel(
  mats: MaterialLibrary,
  x: number,
  z: number,
  rotY = 0
): THREE.Group {
  const g = new THREE.Group();
  g.position.set(x, 0, z);
  g.rotation.y = rotY;

  // Sleek light-gray A-frame rolling wheeled studio easel base
  const frameMat = mats.alum;
  [-0.44, 0.44].forEach((lx) => {
    const rail = new THREE.Mesh(new THREE.BoxGeometry(0.038, 0.036, 0.68), frameMat);
    rail.position.set(lx, 0.055, 0);
    g.add(rail);
    [-0.3, 0.3].forEach((cz) => {
      const caster = new THREE.Mesh(new THREE.CylinderGeometry(0.024, 0.024, 0.02, 10), mats.steelDark);
      caster.rotation.z = Math.PI / 2;
      caster.position.set(lx, 0.024, cz);
      g.add(caster);
    });
    const upright = new THREE.Mesh(new THREE.CylinderGeometry(0.016, 0.018, 1.48, 10), frameMat);
    upright.position.set(lx, 0.8, 0.04);
    upright.rotation.x = 0.06;
    g.add(upright);
  });

  const crossbar = new THREE.Mesh(new THREE.BoxGeometry(0.88, 0.036, 0.048), frameMat);
  crossbar.position.set(0, 0.42, 0.04);
  g.add(crossbar);

  // Clean pearl-white 55" Samsung Flip Pro display chassis + interactive touchscreen face + stylus tray
  const bezel = new THREE.Mesh(new THREE.BoxGeometry(1.28, 0.76, 0.032), mats.whiteApp);
  bezel.position.set(0, 1.38, 0.055);
  bezel.rotation.x = -0.06;
  bezel.castShadow = true;
  g.add(bezel);

  const scr = new THREE.Mesh(new THREE.BoxGeometry(1.21, 0.69, 0.008), mats.whiteboardMat);
  scr.position.set(0, 1.38, 0.072);
  scr.rotation.x = -0.06;
  g.add(scr);

  const penTray = new THREE.Mesh(new THREE.BoxGeometry(0.62, 0.024, 0.065), mats.alum);
  penTray.position.set(0, 0.99, 0.095);
  g.add(penTray);
  const stylus = new THREE.Mesh(new THREE.CylinderGeometry(0.007, 0.007, 0.16, 8), mats.samsungBlueMat);
  stylus.rotation.z = Math.PI / 2;
  stylus.position.set(0, 1.01, 0.11);
  g.add(stylus);

  return g;
}

/**
 * Global Boutique Signature: Sculptural Marble-Base Brass Arc Floor Lamp
 */
export function createArcFloorLamp(
  mats: MaterialLibrary,
  x: number,
  z: number,
  rotY = 0,
  finishMat?: THREE.Material
): THREE.Group {
  const g = new THREE.Group();
  g.position.set(x, 0, z);
  g.rotation.y = rotY;

  const metal = finishMat ?? mats.moldingChampagne;

  // Heavy veined travertine cylindrical counterweight base + satin-brass collar
  const base = new THREE.Mesh(new THREE.CylinderGeometry(0.155, 0.175, 0.26, 20), mats.travertineMarble);
  base.position.y = 0.13;
  base.castShadow = true;
  g.add(base);

  const collar = new THREE.Mesh(new THREE.CylinderGeometry(0.042, 0.055, 0.035, 16), metal);
  collar.position.y = 0.275;
  g.add(collar);

  // Seamless sweeping CatmullRomCurve3 TubeGeometry metallic arch (Flos Arco inspired)
  const arcCurve = new THREE.CatmullRomCurve3([
    new THREE.Vector3(0, 0.28, 0),
    new THREE.Vector3(0, 1.18, 0.03),
    new THREE.Vector3(0, 1.78, 0.18),
    new THREE.Vector3(0, 2.12, 0.52),
    new THREE.Vector3(0, 2.18, 0.86),
    new THREE.Vector3(0, 1.98, 1.06),
  ]);
  const arcStem = new THREE.Mesh(new THREE.TubeGeometry(arcCurve, 28, 0.013, 10, false), metal);
  arcStem.castShadow = true;
  g.add(arcStem);

  // Sculpted hemispherical brass & glowing alabaster dome shade + brass finial ring
  const finial = new THREE.Mesh(new THREE.CylinderGeometry(0.032, 0.048, 0.045, 14), metal);
  finial.position.set(0, 2.04, 1.06);
  g.add(finial);

  const shade = new THREE.Mesh(
    new THREE.SphereGeometry(0.195, 22, 14, 0, Math.PI * 2, 0, Math.PI * 0.58),
    metal
  );
  shade.position.set(0, 1.94, 1.06);
  shade.castShadow = true;
  g.add(shade);

  const diffuser = new THREE.Mesh(
    new THREE.SphereGeometry(0.165, 16, 10),
    mats.warmLedGlow
  );
  diffuser.scale.set(1, 0.42, 1);
  diffuser.position.set(0, 1.88, 1.06);
  g.add(diffuser);

  return g;
}

/**
 * Global Boutique Signature: Illuminated Glass-and-Brass Luxury Flagship Display Vitrine
 * - Fluted smoked-walnut plinth + satin-brass fluted pilasters & side reveals + veined travertine cap
 * - Warm concealed top museum downlights + backlit glass exhibition shelves with crystal/gold vessels
 */
export function createBoutiqueDisplayVitrine(
  mats: MaterialLibrary,
  x: number,
  z: number,
  rotY = 0,
  width = 1.85
): THREE.Group {
  const g = new THREE.Group();
  g.position.set(x, 0, z);
  g.rotation.y = rotY;

  const h = 2.34;
  const d = 0.44;

  // Stepped satin-brass recessed kickplate + smoked-walnut fluted plinth cabinet + travertine cap
  const kick = new THREE.Mesh(new THREE.BoxGeometry(width - 0.06, 0.065, d - 0.05), mats.moldingChampagne);
  kick.position.y = 0.032;
  g.add(kick);
  const plinth = new THREE.Mesh(new THREE.BoxGeometry(width, 0.44, d), mats.darkWood);
  plinth.position.y = 0.285;
  plinth.castShadow = true;
  g.add(plinth);
  for (let fx = -width * 0.44; fx <= width * 0.44; fx += 0.14) {
    const flute = new THREE.Mesh(new THREE.BoxGeometry(0.022, 0.38, 0.012), mats.moldingChampagne);
    flute.position.set(fx, 0.285, d / 2 + 0.005);
    g.add(flute);
  }
  const topMarble = new THREE.Mesh(new THREE.BoxGeometry(width + 0.03, 0.036, d + 0.03), mats.travertineMarble);
  topMarble.position.y = 0.522;
  g.add(topMarble);

  // Back smoked-walnut & travertine bookmatched center panel + champagne-brass architectural frame
  const back = new THREE.Mesh(new THREE.BoxGeometry(width, h - 0.52, 0.04), mats.darkWood);
  back.position.set(0, 0.52 + (h - 0.52) / 2, -d / 2 + 0.02);
  g.add(back);
  const centerMarbleBack = new THREE.Mesh(
    new THREE.BoxGeometry(width * 0.52, h - 0.64, 0.014),
    mats.travertineMarble
  );
  centerMarbleBack.position.set(0, 0.54 + (h - 0.64) / 2, -d / 2 + 0.046);
  g.add(centerMarbleBack);

  [-width / 2 + 0.02, 0, width / 2 - 0.02].forEach((mx) => {
    const mullion = new THREE.Mesh(new THREE.BoxGeometry(0.032, h - 0.52, 0.032), mats.moldingChampagne);
    mullion.position.set(mx, 0.52 + (h - 0.52) / 2, d / 2 - 0.015);
    g.add(mullion);
  });

  const frontGlass = new THREE.Mesh(new THREE.BoxGeometry(width - 0.04, h - 0.56, 0.016), mats.glassClear);
  frontGlass.position.set(0, 0.52 + (h - 0.52) / 2, d / 2 - 0.015);
  g.add(frontGlass);

  const crown = new THREE.Mesh(new THREE.BoxGeometry(width + 0.04, 0.062, d + 0.04), mats.moldingChampagne);
  crown.position.y = h;
  g.add(crown);
  const topDownlight = new THREE.Mesh(
    new THREE.BoxGeometry(width - 0.16, 0.014, 0.08),
    mats.warmLedGlow
  );
  topDownlight.position.set(0, h - 0.036, 0.02);
  g.add(topDownlight);

  // 3 Backlit display shelves with travertine exhibition risers, gold sculptural objects & art monographs
  [0.98, 1.44, 1.9].forEach((sy, idx) => {
    const shelf = new THREE.Mesh(new THREE.BoxGeometry(width - 0.08, 0.02, d - 0.08), mats.glassClear);
    shelf.position.set(0, sy, 0);
    g.add(shelf);

    const glow = new THREE.Mesh(new THREE.BoxGeometry(width - 0.14, 0.012, 0.014), mats.warmLedGlow);
    glow.position.set(0, sy - 0.016, -d / 2 + 0.06);
    g.add(glow);

    const riser = new THREE.Mesh(new THREE.BoxGeometry(0.24, 0.028, 0.2), mats.travertineMarble);
    riser.position.set(-width * 0.24, sy + 0.024, 0);
    g.add(riser);

    const orb = new THREE.Mesh(
      idx % 2 === 0 ? new THREE.SphereGeometry(0.085, 16, 12) : new THREE.CylinderGeometry(0.055, 0.075, 0.22, 14),
      idx === 1 ? mats.trophyGold : mats.travertineMarble
    );
    orb.position.set(-width * 0.24, sy + 0.13, 0);
    g.add(orb);

    const artBook = new THREE.Mesh(new THREE.BoxGeometry(0.28, 0.055, 0.22), mats.moldingDark);
    artBook.position.set(width * 0.22, sy + 0.038, 0);
    g.add(artBook);
    const trophy = new THREE.Mesh(new THREE.TorusGeometry(0.075, 0.018, 10, 18), mats.trophyGold);
    trophy.position.set(width * 0.22, sy + 0.14, 0);
    g.add(trophy);
  });

  return g;
}

/**
 * Global Boutique Luxury Signature: Fluted Walnut & Travertine Marble Cocktail Side Table
 * (Champagne-brass plinth ring, fluted walnut drum pedestal, veined marble disc top, amber glass candle)
 */
export function createLuxuryMarbleSideTable(
  mats: MaterialLibrary,
  x: number,
  z: number
): THREE.Group {
  const g = new THREE.Group();
  g.position.set(x, 0, z);

  const brassBase = new THREE.Mesh(new THREE.CylinderGeometry(0.18, 0.19, 0.028, 20), mats.moldingChampagne);
  brassBase.position.y = 0.014;
  g.add(brassBase);

  const drum = new THREE.Mesh(new THREE.CylinderGeometry(0.14, 0.155, 0.44, 18), mats.darkWood);
  drum.position.y = 0.248;
  drum.castShadow = true;
  g.add(drum);

  const brassCollar = new THREE.Mesh(new THREE.CylinderGeometry(0.165, 0.15, 0.022, 18), mats.moldingChampagne);
  brassCollar.position.y = 0.478;
  g.add(brassCollar);

  const marbleTop = new THREE.Mesh(new THREE.CylinderGeometry(0.28, 0.27, 0.032, 24), mats.travertineMarble);
  marbleTop.position.y = 0.505;
  marbleTop.castShadow = true;
  g.add(marbleTop);

  // Decorative amber glass diffuser & warm candle glow + miniature art monograph
  const book = new THREE.Mesh(new THREE.BoxGeometry(0.19, 0.022, 0.15), mats.moldingDark);
  book.position.set(-0.04, 0.532, 0.03);
  book.rotation.y = 0.22;
  g.add(book);

  const candleGlass = new THREE.Mesh(new THREE.CylinderGeometry(0.038, 0.034, 0.082, 12), mats.glassClear);
  candleGlass.position.set(0.09, 0.562, -0.05);
  g.add(candleGlass);
  const candleFlame = new THREE.Mesh(new THREE.SphereGeometry(0.018, 8, 6), mats.warmLedGlow);
  candleFlame.position.set(0.09, 0.565, -0.05);
  g.add(candleFlame);

  return g;
}

/**
 * Architectural Executive Presenter Podium / Lectern (Grand Conference Hall Grade):
 * Stepped metal base plinth, angled fluted column, slanted presenter top with satin-brass inlay,
 * dual gooseneck condenser mics, open silver presentation laptop & glowing status edge.
 */
export function createPresenterPodium(
  mats: MaterialLibrary,
  x: number,
  z: number,
  rotY = 0,
  bodyMat?: THREE.Material,
  trimMat?: THREE.Material
): THREE.Group {
  const g = new THREE.Group();
  g.position.set(x, 0, z);
  g.rotation.y = rotY;

  const mainM = bodyMat ?? mats.darkWood;
  const accentM = trimMat ?? mats.moldingChampagne;

  const base = new THREE.Mesh(new THREE.BoxGeometry(0.66, 0.055, 0.5), mats.moldingDark);
  base.position.y = 0.028;
  g.add(base);

  const column = new THREE.Mesh(new THREE.BoxGeometry(0.56, 1.04, 0.34), mainM);
  column.position.set(0, 0.56, 0);
  column.castShadow = true;
  column.receiveShadow = true;
  g.add(column);

  // Front vertical brushed-brass architectural reveal ribs
  [-0.2, 0, 0.2].forEach((rx) => {
    const rib = new THREE.Mesh(new THREE.BoxGeometry(0.016, 0.94, 0.016), accentM);
    rib.position.set(rx, 0.56, 0.175);
    g.add(rib);
  });

  // Slanted presenter desk top + paper stop lip
  const deck = new THREE.Mesh(new THREE.BoxGeometry(0.68, 0.036, 0.48), mainM);
  deck.position.set(0, 1.11, 0.02);
  deck.rotation.x = 0.14;
  deck.castShadow = true;
  g.add(deck);

  const lip = new THREE.Mesh(new THREE.BoxGeometry(0.68, 0.022, 0.018), accentM);
  lip.position.set(0, 1.095, -0.21);
  g.add(lip);

  // Twin condenser gooseneck microphones
  [-0.18, 0.18].forEach((mx) => {
    const micBase = new THREE.Mesh(new THREE.CylinderGeometry(0.018, 0.022, 0.014, 10), mats.moldingDark);
    micBase.position.set(mx, 1.15, 0.14);
    g.add(micBase);
    const micCurve = new THREE.CatmullRomCurve3([
      new THREE.Vector3(mx, 1.15, 0.14),
      new THREE.Vector3(mx * 0.85, 1.29, 0.12),
      new THREE.Vector3(mx * 0.65, 1.35, 0.01),
    ]);
    const micStem = new THREE.Mesh(new THREE.TubeGeometry(micCurve, 10, 0.0045, 6, false), mats.moldingDark);
    g.add(micStem);
    const capsule = new THREE.Mesh(new THREE.SphereGeometry(0.011, 8, 6), mats.steelDark);
    capsule.position.set(mx * 0.65, 1.35, 0.01);
    g.add(capsule);
  });

  // Open presentation laptop on lectern surface
  const lapBase = new THREE.Mesh(new THREE.BoxGeometry(0.32, 0.012, 0.21), mats.alum);
  lapBase.position.set(0, 1.135, -0.02);
  lapBase.rotation.x = 0.14;
  g.add(lapBase);
  const lapLid = new THREE.Mesh(new THREE.BoxGeometry(0.32, 0.19, 0.01), mats.alum);
  lapLid.position.set(0, 1.23, 0.085);
  lapLid.rotation.x = 0.24;
  g.add(lapLid);
  const lapScr = new THREE.Mesh(new THREE.BoxGeometry(0.29, 0.165, 0.006), mats.screenPresentation);
  lapScr.position.set(0, 1.23, 0.078);
  lapScr.rotation.x = 0.24;
  g.add(lapScr);

  return g;
}

/**
 * Mid-Century Designer Lounge Armchair (Minotti / Carl Hansen Boutique Grade):
 * Splayed satin-brass tapered legs, curved sculptural enveloping tub backrest,
 * beveled bouclé seat cushion & contrasting lumbar pillow.
 */
export function createDesignerLoungeArmchair(
  mats: MaterialLibrary,
  x: number,
  z: number,
  rotY = 0,
  fabricMat?: THREE.Material,
  pillowMat?: THREE.Material,
  legMat?: THREE.Material
): THREE.Group {
  const g = new THREE.Group();
  g.position.set(x, 0, z);
  g.rotation.y = rotY;

  const fab = fabricMat ?? mats.partFeltCharcoal;
  const pil = pillowMat ?? mats.cushionCream;
  const legM = legMat ?? mats.moldingChampagne;

  // Splayed tapered architectural legs + under-frame spider rail
  [
    [-0.28, -0.26],
    [0.28, -0.26],
    [-0.28, 0.26],
    [0.28, 0.26],
  ].forEach(([lx, lz]) => {
    const leg = new THREE.Mesh(new THREE.CylinderGeometry(0.018, 0.011, 0.34, 10), legM);
    leg.position.set(lx, 0.16, lz);
    leg.rotation.z = lx < 0 ? -0.1 : 0.1;
    leg.rotation.x = lz < 0 ? 0.08 : -0.08;
    leg.castShadow = true;
    g.add(leg);

    const ferrule = new THREE.Mesh(new THREE.CylinderGeometry(0.013, 0.011, 0.045, 10), mats.moldingChampagne);
    ferrule.position.set(lx * 1.05, 0.022, lz * 1.05);
    g.add(ferrule);
  });

  const frame = new THREE.Mesh(new THREE.CylinderGeometry(0.34, 0.32, 0.07, 20), mats.darkWood);
  frame.position.y = 0.33;
  g.add(frame);

  // Plump rounded bouclé seat cushion + stitched perimeter piping welting ring
  const seat = new THREE.Mesh(new THREE.CylinderGeometry(0.36, 0.35, 0.13, 22), fab);
  seat.position.y = 0.42;
  seat.castShadow = true;
  seat.receiveShadow = true;
  g.add(seat);

  const seatPiping = new THREE.Mesh(new THREE.TorusGeometry(0.358, 0.008, 8, 28), pil);
  seatPiping.rotation.x = Math.PI / 2;
  seatPiping.position.y = 0.484;
  g.add(seatPiping);

  // Enveloping curved sculptural barrel/tub shell backrest & armrests + outer metallic waist band
  const shell = new THREE.Mesh(
    new THREE.CylinderGeometry(0.38, 0.36, 0.42, 24, 1, true, Math.PI * 0.22, Math.PI * 1.56),
    fab
  );
  shell.position.y = 0.58;
  shell.castShadow = true;
  g.add(shell);

  const outerBand = new THREE.Mesh(
    new THREE.TorusGeometry(0.376, 0.009, 8, 26, Math.PI * 1.56),
    legM
  );
  outerBand.rotation.x = Math.PI / 2;
  outerBand.rotation.z = -Math.PI * 0.28;
  outerBand.position.y = 0.44;
  g.add(outerBand);

  // Thick rolled top crest rim along the curved tub shell
  const crest = new THREE.Mesh(
    new THREE.TorusGeometry(0.375, 0.042, 10, 24, Math.PI * 1.56),
    fab
  );
  crest.rotation.x = Math.PI / 2;
  crest.rotation.z = -Math.PI * 0.28;
  crest.position.y = 0.785;
  g.add(crest);

  // Soft accent lumbar pillow nestled inside curve
  const pillow = new THREE.Mesh(new THREE.SphereGeometry(0.18, 14, 10), pil);
  pillow.scale.set(1.1, 0.72, 0.38);
  pillow.position.set(0, 0.56, -0.17);
  pillow.rotation.x = -0.22;
  g.add(pillow);

  return g;
}

/**
 * Samsung R&D Bespoke Cube / WindFree Smart Air Purifier & Environmental Care Tower:
 * Chamfered pearl-white & brushed-titanium dual-module cube tower, fine micro-perforated intake fascia,
 * glowing real-time AQI status ring & brushed chrome top air-guide louver.
 */
export function createSmartAirPurifierTower(
  mats: MaterialLibrary,
  x: number,
  z: number,
  rotY = 0
): THREE.Group {
  const g = new THREE.Group();
  g.position.set(x, 0, z);
  g.rotation.y = rotY;

  const plinth = new THREE.Mesh(new THREE.BoxGeometry(0.4, 0.05, 0.38), mats.moldingDark);
  plinth.position.y = 0.025;
  g.add(plinth);

  // Stacked twin Bespoke modular cubes (lower titanium, upper pearl-white)
  const lowerCube = new THREE.Mesh(new THREE.BoxGeometry(0.42, 0.44, 0.38), mats.brushedTitaniumMat);
  lowerCube.position.y = 0.27;
  lowerCube.castShadow = true;
  g.add(lowerCube);

  const midSeal = new THREE.Mesh(new THREE.BoxGeometry(0.4, 0.025, 0.36), mats.moldingDark);
  midSeal.position.y = 0.505;
  g.add(midSeal);

  const upperCube = new THREE.Mesh(new THREE.BoxGeometry(0.42, 0.46, 0.38), mats.whiteApp);
  upperCube.position.y = 0.75;
  upperCube.castShadow = true;
  g.add(upperCube);

  // Front geometric micro-intake grille grooves
  for (let i = 0; i < 6; i++) {
    const slot = new THREE.Mesh(new THREE.BoxGeometry(0.32, 0.008, 0.01), mats.steelDark);
    slot.position.set(0, 0.58 + i * 0.055, 0.192);
    g.add(slot);
  }

  // Luminous top AQI cleanliness halo ring + chrome outlet bezel
  const topBezel = new THREE.Mesh(new THREE.CylinderGeometry(0.14, 0.14, 0.018, 20), mats.chrome);
  topBezel.position.set(0, 0.99, 0);
  g.add(topBezel);
  const aqiRing = new THREE.Mesh(
    new THREE.TorusGeometry(0.12, 0.008, 8, 22),
    new THREE.MeshBasicMaterial({ color: 0x93c5fd })
  );
  aqiRing.rotation.x = Math.PI / 2;
  aqiRing.position.set(0, 1.002, 0);
  g.add(aqiRing);

  return g;
}

/**
 * Architectural Frameless Floating Tempered-Glass Magnetic Whiteboard:
 * Low-iron glossy glass writing surface mounted on 4 brushed-chrome standoffs,
 * anodized aluminum marker tray, eraser block & 3 colored dry-erase markers.
 */
export function createWallGlassWhiteboard(
  mats: MaterialLibrary,
  x: number,
  yCenter: number,
  z: number,
  rotY = 0,
  w = 1.65,
  h = 1.02
): THREE.Group {
  const g = new THREE.Group();
  g.position.set(x, yCenter, z);
  g.rotation.y = rotY;

  // White ceramic-backed low-iron glass panel + sprint diagram canvas + glossy glass sheen layer
  const boardBack = new THREE.Mesh(new THREE.BoxGeometry(w, h, 0.014), mats.whiteboardMat);
  boardBack.position.z = 0.022;
  boardBack.castShadow = true;
  g.add(boardBack);

  const glassFace = new THREE.Mesh(new THREE.BoxGeometry(w + 0.008, h + 0.008, 0.008), mats.glassClear);
  glassFace.position.z = 0.032;
  g.add(glassFace);

  // 3 colorful round magnets holding sprint notes near upper edge
  [
    { mx: -w * 0.32, my: h * 0.32, mat: mats.binderBlue },
    { mx: w * 0.06, my: h * 0.34, mat: mats.orangeBox },
    { mx: w * 0.3, my: h * 0.26, mat: mats.leafGreen },
  ].forEach(({ mx, my, mat }) => {
    const mag = new THREE.Mesh(new THREE.CylinderGeometry(0.016, 0.016, 0.01, 12), mat);
    mag.rotation.x = Math.PI / 2;
    mag.position.set(mx, my, 0.04);
    g.add(mag);
  });

  // 4 brushed-chrome architectural corner standoffs
  [
    [-w / 2 + 0.08, -h / 2 + 0.08],
    [w / 2 - 0.08, -h / 2 + 0.08],
    [-w / 2 + 0.08, h / 2 - 0.08],
    [w / 2 - 0.08, h / 2 - 0.08],
  ].forEach(([sx, sy]) => {
    const cap = new THREE.Mesh(new THREE.CylinderGeometry(0.016, 0.016, 0.044, 12), mats.chrome);
    cap.rotation.x = Math.PI / 2;
    cap.position.set(sx, sy, 0.022);
    g.add(cap);
  });

  // Floating anodized aluminum marker tray + magnetic eraser + 3 markers
  const tray = new THREE.Mesh(new THREE.BoxGeometry(w * 0.45, 0.016, 0.068), mats.alum);
  tray.position.set(0, -h / 2 - 0.022, 0.052);
  g.add(tray);

  const eraser = new THREE.Mesh(new THREE.BoxGeometry(0.11, 0.032, 0.046), mats.moldingDark);
  eraser.position.set(-0.18, -h / 2, 0.055);
  g.add(eraser);

  [
    { ox: 0.04, mat: mats.monitor },
    { ox: 0.12, mat: mats.binderBlue },
    { ox: 0.2, mat: mats.orangeBox },
  ].forEach(({ ox, mat }) => {
    const marker = new THREE.Mesh(new THREE.CylinderGeometry(0.007, 0.007, 0.12, 8), mat);
    marker.rotation.z = Math.PI / 2;
    marker.position.set(ox, -h / 2 - 0.006, 0.062);
    g.add(marker);
  });

  return g;
}
