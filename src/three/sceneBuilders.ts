import * as THREE from 'three';
import { BUILDING_SPEC } from '../data/floorPlanData';
import type { MaterialLibrary } from './materials';
import type { ProceduralTextures } from './textures';
import { createEntrancePortalSignMesh, createSignMesh } from './textures';
import {
  createCabinet,
  createCoatRack,
  createConferenceTable,
  createCopierMFP,
  createCurvedHead,
  createDeskUnit,
  createErgonomicChair,
  createPartition,
  createPlant,
  createSofa,
  createStandingAC,
  createWallTVDisplay,
  createWaterPurifier,
} from './furniture';

export interface SceneBuildContext {
  sharedGroup: THREE.Group;
  beforeGroup: THREE.Group;
  xrayGroup: THREE.Group;
  gridGroup: THREE.Group;
  mats: MaterialLibrary;
  tex: ProceduralTextures;
  anisotropy: number;
}

interface WallOpening {
  zCenter: number;
  width: number;
  yMin: number;
  yMax: number;
}

function addWallWithOpeningsAlongZ(
  parent: THREE.Group,
  x: number,
  zStart: number,
  zEnd: number,
  openings: WallOpening[],
  wallMat: THREE.Material,
  thickness = 0.14
) {
  const sorted = [...openings]
    .map((o) => ({
      z1: Math.max(zStart, o.zCenter - o.width / 2),
      z2: Math.min(zEnd, o.zCenter + o.width / 2),
      yMin: o.yMin,
      yMax: o.yMax,
    }))
    .filter((o) => o.z2 > o.z1 + 0.04)
    .sort((a, b) => a.z1 - b.z1);

  let cursorZ = zStart;
  sorted.forEach((op) => {
    if (op.z1 > cursorZ + 0.04) {
      const len = op.z1 - cursorZ;
      const seg = new THREE.Mesh(new THREE.BoxGeometry(thickness, 4.0, len), wallMat);
      seg.position.set(x, 2.0, cursorZ + len / 2);
      seg.castShadow = true;
      seg.receiveShadow = true;
      parent.add(seg);
    }

    const opW = op.z2 - op.z1;
    const opMidZ = (op.z1 + op.z2) / 2;

    if (op.yMin > 0.04) {
      const sill = new THREE.Mesh(new THREE.BoxGeometry(thickness, op.yMin, opW), wallMat);
      sill.position.set(x, op.yMin / 2, opMidZ);
      sill.receiveShadow = true;
      parent.add(sill);
    }

    if (4.0 - op.yMax > 0.04) {
      const headH = 4.0 - op.yMax;
      const head = new THREE.Mesh(new THREE.BoxGeometry(thickness, headH, opW), wallMat);
      head.position.set(x, op.yMax + headH / 2, opMidZ);
      parent.add(head);
    }

    cursorZ = Math.max(cursorZ, op.z2);
  });

  if (zEnd > cursorZ + 0.04) {
    const len = zEnd - cursorZ;
    const seg = new THREE.Mesh(new THREE.BoxGeometry(thickness, 4.0, len), wallMat);
    seg.position.set(x, 2.0, cursorZ + len / 2);
    seg.castShadow = true;
    seg.receiveShadow = true;
    parent.add(seg);
  }
}

function addWallWithDoorAlongZ(
  parent: THREE.Group,
  x: number,
  zStart: number,
  zEnd: number,
  doorCenterZ: number,
  doorWidth: number,
  wallMat: THREE.Material,
  thickness = 0.14
) {
  addWallWithOpeningsAlongZ(
    parent,
    x,
    zStart,
    zEnd,
    [{ zCenter: doorCenterZ, width: doorWidth, yMin: 0, yMax: 2.15 }],
    wallMat,
    thickness
  );
}

/**
 * White double-pane sliding interior window matching the site photos (Photos 1, 3, 4, 6)
 */
function addCorridorSlidingWindow(
  parent: THREE.Group,
  mats: MaterialLibrary,
  x: number,
  zCenter: number,
  width = 1.45,
  height = 1.15,
  bottomY = 1.18
) {
  const g = new THREE.Group();
  const midY = bottomY + height / 2;
  const frameT = 0.065;
  const frameD = 0.16;

  const topBar = new THREE.Mesh(new THREE.BoxGeometry(frameD, frameT, width + 0.06), mats.whiteApp);
  topBar.position.set(x, bottomY + height - frameT / 2, zCenter);
  g.add(topBar);

  const botBar = new THREE.Mesh(new THREE.BoxGeometry(frameD, frameT, width + 0.06), mats.whiteApp);
  botBar.position.set(x, bottomY + frameT / 2, zCenter);
  g.add(botBar);

  [-width / 2, width / 2].forEach((dz) => {
    const jamb = new THREE.Mesh(new THREE.BoxGeometry(frameD, height, frameT), mats.whiteApp);
    jamb.position.set(x, midY, zCenter + dz);
    g.add(jamb);
  });

  // Twin overlapping sliding sashes + center vertical stiles
  const sashW = (width - frameT * 2) / 2 + 0.03;
  const sashH = height - frameT * 2;
  [-1, 1].forEach((side) => {
    const sx = x + side * 0.022;
    const sz = zCenter + side * ((width - frameT * 2) / 4);
    const pane = new THREE.Mesh(
      new THREE.BoxGeometry(0.018, sashH - 0.05, sashW - 0.05),
      mats.glassClear
    );
    pane.position.set(sx, midY, sz);
    g.add(pane);

    // Inner sash trim stiles
    const stile = new THREE.Mesh(new THREE.BoxGeometry(0.036, sashH, 0.045), mats.whiteApp);
    stile.position.set(sx, midY, zCenter + side * 0.015);
    g.add(stile);
  });

  parent.add(g);
}

/**
 * Hinged office door along Z-running wall with aluminum perimeter jamb, door leaf, and doorknob
 */
function addHingedDoorAlongZ(
  parent: THREE.Group,
  mats: MaterialLibrary,
  x: number,
  zCenter: number,
  width: number,
  height: number,
  leafMat: THREE.Material,
  options?: {
    openAngleRad?: number;
    hingeEnd?: 'zMin' | 'zMax';
    knobSideX?: number;
  }
) {
  const g = new THREE.Group();
  const frameD = 0.16;
  const frameT = 0.05;

  // Aluminum jambs & lintel
  const lintel = new THREE.Mesh(new THREE.BoxGeometry(frameD, frameT, width + 0.04), mats.alum);
  lintel.position.set(x, height - frameT / 2, zCenter);
  g.add(lintel);

  [-width / 2, width / 2].forEach((dz) => {
    const jamb = new THREE.Mesh(new THREE.BoxGeometry(frameD, height, frameT), mats.alum);
    jamb.position.set(x, height / 2, zCenter + dz);
    g.add(jamb);
  });

  // Pivoted door leaf
  const leafW = width - frameT * 1.6;
  const leafH = height - frameT;
  const hingeEnd = options?.hingeEnd ?? 'zMin';
  const openAngle = options?.openAngleRad ?? 0;

  const pivot = new THREE.Group();
  pivot.position.set(x, 0, hingeEnd === 'zMin' ? zCenter - leafW / 2 : zCenter + leafW / 2);
  pivot.rotation.y = openAngle;

  const dirSign = hingeEnd === 'zMin' ? 1 : -1;
  const leaf = new THREE.Mesh(new THREE.BoxGeometry(0.045, leafH, leafW), leafMat);
  leaf.position.set(0, leafH / 2, dirSign * (leafW / 2));
  leaf.castShadow = true;
  leaf.receiveShadow = true;
  pivot.add(leaf);

  // Round stainless doorknob on both faces
  [-0.045, 0.045].forEach((kx) => {
    const knob = new THREE.Mesh(new THREE.SphereGeometry(0.032, 10, 10), mats.chrome);
    knob.position.set(kx, 1.0, dirSign * (leafW - 0.1));
    pivot.add(knob);
  });

  g.add(pivot);
  parent.add(g);
}

/**
 * Wide double aluminum-framed glass sliding door for 상생협력부 (directly behind Column 3, Photos 1, 3, 4)
 */
function addDoubleGlassSlidingDoor(
  parent: THREE.Group,
  mats: MaterialLibrary,
  anisotropy: number,
  x: number,
  zCenter: number,
  width = 1.96,
  height = 2.26
) {
  const g = new THREE.Group();
  const frameD = 0.16;

  // Heavy silver aluminum outer portal frame + transom bar
  const topBar = new THREE.Mesh(new THREE.BoxGeometry(frameD, 0.08, width + 0.06), mats.alum);
  topBar.position.set(x, height - 0.04, zCenter);
  g.add(topBar);

  const transom = new THREE.Mesh(new THREE.BoxGeometry(frameD * 0.9, 0.06, width), mats.alum);
  transom.position.set(x, 2.02, zCenter);
  g.add(transom);

  [-width / 2, width / 2].forEach((dz) => {
    const jamb = new THREE.Mesh(new THREE.BoxGeometry(frameD, height, 0.07), mats.alum);
    jamb.position.set(x, height / 2, zCenter + dz);
    g.add(jamb);
  });

  // Twin glass sliding leaves with aluminum stiles, bottom kickplate & frosted HD HYUNDAI band
  const leafW = (width - 0.1) / 2;
  [-1, 1].forEach((side) => {
    const lz = zCenter + side * (leafW / 2);
    const pane = new THREE.Mesh(new THREE.BoxGeometry(0.025, 1.98, leafW - 0.04), mats.glassClear);
    pane.position.set(x, 1.01, lz);
    g.add(pane);

    // Center & outer stiles
    const stile = new THREE.Mesh(new THREE.BoxGeometry(0.055, 2.0, 0.055), mats.alum);
    stile.position.set(x, 1.0, zCenter + side * 0.03);
    g.add(stile);

    // Kickplate
    const kick = new THREE.Mesh(new THREE.BoxGeometry(0.05, 0.14, leafW - 0.02), mats.alum);
    kick.position.set(x, 0.07, lz);
    g.add(kick);

    // Vertical stainless pull handle
    const handle = new THREE.Mesh(new THREE.CylinderGeometry(0.012, 0.012, 0.36, 8), mats.chrome);
    handle.position.set(x + 0.06, 1.08, zCenter + side * 0.11);
    g.add(handle);
  });

  // Translucent horizontal HD HYUNDAI privacy band across the glass doors
  const hdBand = createSignMesh(
    'HD HYUNDAI SAMHO · 상생협력부',
    width - 0.14,
    0.22,
    '#e2e8f0',
    '#1e293b',
    26,
    anisotropy
  );
  hdBand.rotation.y = Math.PI / 2;
  hdBand.position.set(x + 0.028, 1.18, zCenter);
  g.add(hdBand);

  // Small white vertical nameplate "상생협력부" on the right (-Z) jamb header (Photo 1)
  const jambSign = createSignMesh('상생협력부', 0.36, 0.14, '#f8fafc', '#0f172a', 36, anisotropy);
  jambSign.rotation.y = Math.PI / 2;
  jambSign.position.set(x + 0.09, 2.22, zCenter - width / 2 - 0.04);
  g.add(jambSign);

  // Black RFID card reader on the -Z jamb (Photo 1)
  const rfid = new THREE.Mesh(new THREE.BoxGeometry(0.04, 0.16, 0.09), mats.monitor);
  rfid.position.set(x + 0.09, 1.32, zCenter - width / 2 - 0.12);
  g.add(rfid);

  // Two laminated notice charts next to the RFID reader (Photo 1)
  [-0.36, -0.68].forEach((oz) => {
    const notice = createSignMesh('부서 배치도', 0.26, 0.2, '#f8fafc', '#1e3a8a', 26, anisotropy);
    notice.rotation.y = Math.PI / 2;
    notice.position.set(x + 0.085, 1.56, zCenter - width / 2 + oz);
    g.add(notice);
  });

  parent.add(g);
}

/**
 * Procedural analog wall clock mounted on Column 3 below the TV (Photos 3 & 4)
 */
function createWallClockMesh(anisotropy: number, radius = 0.24): THREE.Group {
  const g = new THREE.Group();
  const c = document.createElement('canvas');
  c.width = 256;
  c.height = 256;
  const ctx = c.getContext('2d')!;
  ctx.fillStyle = '#f8fafc';
  ctx.beginPath();
  ctx.arc(128, 128, 122, 0, Math.PI * 2);
  ctx.fill();
  ctx.strokeStyle = '#94a3b8';
  ctx.lineWidth = 10;
  ctx.stroke();

  // Hour ticks & numerals
  ctx.fillStyle = '#1e293b';
  ctx.font = '700 22px "Plus Jakarta Sans", sans-serif';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  for (let h = 1; h <= 12; h++) {
    const ang = (h / 12) * Math.PI * 2 - Math.PI / 2;
    const rx = 128 + Math.cos(ang) * 92;
    const ry = 128 + Math.sin(ang) * 92;
    ctx.fillText(String(h), rx, ry);
  }
  // Hour & minute hands (~7:58 matching Photo 3)
  ctx.strokeStyle = '#0f172a';
  ctx.lineCap = 'round';
  ctx.lineWidth = 7;
  ctx.beginPath();
  ctx.moveTo(128, 128);
  ctx.lineTo(128 + Math.cos(2.62) * 56, 128 + Math.sin(2.62) * 56);
  ctx.stroke();
  ctx.lineWidth = 4.5;
  ctx.beginPath();
  ctx.moveTo(128, 128);
  ctx.lineTo(128 + Math.cos(-1.62) * 80, 128 + Math.sin(-1.62) * 80);
  ctx.stroke();
  ctx.fillStyle = '#0f172a';
  ctx.beginPath();
  ctx.arc(128, 128, 6, 0, Math.PI * 2);
  ctx.fill();

  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.anisotropy = anisotropy;

  const rim = new THREE.Mesh(
    new THREE.CylinderGeometry(radius + 0.018, radius + 0.018, 0.045, 28),
    new THREE.MeshStandardMaterial({ color: 0xe2e8f0, roughness: 0.35, metalness: 0.35 })
  );
  rim.rotation.z = Math.PI / 2;
  g.add(rim);

  const face = new THREE.Mesh(
    new THREE.CircleGeometry(radius, 28),
    new THREE.MeshBasicMaterial({ map: tex })
  );
  face.rotation.y = Math.PI / 2;
  face.position.x = 0.025;
  g.add(face);

  return g;
}

/**
 * Procedural 2-sheet hanging wall calendar ("12월 / 1월" or "2월 / 3월") matching Photos 1, 4, 6
 */
function createWallCalendarMesh(
  monthTop: string,
  monthBot: string,
  anisotropy: number,
  w = 0.44,
  h = 0.72
): THREE.Mesh {
  const c = document.createElement('canvas');
  c.width = 256;
  c.height = 420;
  const ctx = c.getContext('2d')!;
  ctx.fillStyle = '#ffffff';
  ctx.fillRect(0, 0, 256, 420);
  ctx.strokeStyle = '#cbd5e1';
  ctx.lineWidth = 4;
  ctx.strokeRect(2, 2, 252, 416);

  [
    { y: 12, label: monthTop },
    { y: 214, label: monthBot },
  ].forEach((m) => {
    ctx.fillStyle = '#1e293b';
    ctx.font = '700 28px "Plus Jakarta Sans", sans-serif';
    ctx.fillText(m.label, 18, m.y + 30);
    ctx.strokeStyle = '#e2e8f0';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(14, m.y + 42);
    ctx.lineTo(242, m.y + 42);
    ctx.stroke();

    // Stylized calendar number grid
    ctx.font = '600 13px "Plus Jakarta Sans", sans-serif';
    for (let r = 0; r < 5; r++) {
      for (let col = 0; col < 7; col++) {
        const day = r * 7 + col + 1;
        if (day > 31) continue;
        ctx.fillStyle = col === 0 ? '#dc2626' : col === 6 ? '#2563eb' : '#475569';
        ctx.fillText(String(day), 20 + col * 32, m.y + 66 + r * 26);
      }
    }
  });

  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.anisotropy = anisotropy;
  return new THREE.Mesh(
    new THREE.BoxGeometry(w, h, 0.016),
    new THREE.MeshBasicMaterial({ map: tex })
  );
}

/**
 * Procedural Green Safety Bulletin Board ("모두를 위한 안전") mounted on Z=9.0m wall (Photo 6)
 */
function createSafetyBoardMesh(anisotropy: number, w = 2.35, h = 1.12): THREE.Mesh {
  const c = document.createElement('canvas');
  c.width = 640;
  c.height = 304;
  const ctx = c.getContext('2d')!;
  // Aluminum frame + deep green cork backing
  ctx.fillStyle = '#cbd5e1';
  ctx.fillRect(0, 0, 640, 304);
  ctx.fillStyle = '#2d6a4f';
  ctx.fillRect(10, 10, 620, 284);

  // Yellow safety poster center ("모두를 위한 안전")
  ctx.fillStyle = '#facc15';
  ctx.fillRect(220, 26, 200, 250);
  ctx.fillStyle = '#1e293b';
  ctx.font = '800 32px "Noto Sans KR", sans-serif';
  ctx.textAlign = 'center';
  ctx.fillText('모두를 위한', 320, 82);
  ctx.fillStyle = '#b91c1c';
  ctx.font = '900 44px "Noto Sans KR", sans-serif';
  ctx.fillText('안 전', 320, 134);
  // Safety helmet icon silhouette
  ctx.fillStyle = '#ea580c';
  ctx.beginPath();
  ctx.arc(320, 206, 36, Math.PI, 0);
  ctx.fill();
  ctx.fillRect(276, 204, 88, 12);

  // Left & Right white A4 notices pinned on green board
  [
    { x: 32, y: 32, w: 162, h: 112, title: '안전수칙 안내' },
    { x: 32, y: 158, w: 162, h: 112, title: '작업전 TBM 점검' },
    { x: 446, y: 32, w: 162, h: 112, title: '비상연락망' },
    { x: 446, y: 158, w: 162, h: 112, title: '무재해 달성 현황' },
  ].forEach((card) => {
    ctx.fillStyle = '#f8fafc';
    ctx.fillRect(card.x, card.y, card.w, card.h);
    ctx.fillStyle = '#1e3a8a';
    ctx.fillRect(card.x, card.y, card.w, 22);
    ctx.fillStyle = '#ffffff';
    ctx.font = '700 12px "Noto Sans KR", sans-serif';
    ctx.fillText(card.title, card.x + card.w / 2, card.y + 15);
    ctx.fillStyle = '#94a3b8';
    for (let l = 0; l < 4; l++) {
      ctx.fillRect(card.x + 12, card.y + 34 + l * 16, card.w - 24, 6);
    }
  });

  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.anisotropy = anisotropy;
  return new THREE.Mesh(
    new THREE.BoxGeometry(w, h, 0.045),
    new THREE.MeshBasicMaterial({ map: tex })
  );
}

/**
 * Multi-part Red Fire Extinguisher (소화기) sitting beside the boiler room door (Photos 2 & 5)
 */
function createFireExtinguisher(mats: MaterialLibrary, x: number, z: number): THREE.Group {
  const g = new THREE.Group();
  const redMat = new THREE.MeshStandardMaterial({ color: 0xb91c1c, roughness: 0.28, metalness: 0.35 });

  const body = new THREE.Mesh(new THREE.CylinderGeometry(0.075, 0.075, 0.42, 16), redMat);
  body.position.y = 0.21;
  body.castShadow = true;
  g.add(body);

  const dome = new THREE.Mesh(
    new THREE.SphereGeometry(0.075, 16, 10, 0, Math.PI * 2, 0, Math.PI / 2),
    redMat
  );
  dome.position.y = 0.42;
  g.add(dome);

  // White instruction label wrap
  const label = new THREE.Mesh(new THREE.CylinderGeometry(0.077, 0.077, 0.16, 16), mats.whiteApp);
  label.position.y = 0.24;
  g.add(label);

  // Black valve head, trigger lever & side nozzle horn
  const neck = new THREE.Mesh(new THREE.CylinderGeometry(0.022, 0.028, 0.06, 10), mats.steelDark);
  neck.position.y = 0.51;
  g.add(neck);

  const lever = new THREE.Mesh(new THREE.BoxGeometry(0.11, 0.022, 0.024), mats.monitor);
  lever.position.set(0.04, 0.55, 0);
  lever.rotation.z = 0.2;
  g.add(lever);

  const hose = new THREE.Mesh(new THREE.CylinderGeometry(0.012, 0.012, 0.28, 8), mats.monitor);
  hose.position.set(-0.07, 0.36, 0.03);
  hose.rotation.z = 0.14;
  g.add(hose);

  g.position.set(x, 0, z);
  return g;
}

/**
 * Multi-part Robot Vacuum + White Auto-Empty Docking Tower (at base of Column 3, Photos 3 & 4)
 */
function createRobotVacuumStation(mats: MaterialLibrary, x: number, z: number): THREE.Group {
  const g = new THREE.Group();
  const tower = new THREE.Mesh(new THREE.BoxGeometry(0.32, 0.56, 0.32), mats.whiteApp);
  tower.position.set(0, 0.28, 0);
  tower.castShadow = true;
  g.add(tower);

  const slot = new THREE.Mesh(new THREE.BoxGeometry(0.04, 0.12, 0.24), mats.monitor);
  slot.position.set(0.15, 0.08, 0);
  g.add(slot);

  const puck = new THREE.Mesh(new THREE.CylinderGeometry(0.15, 0.15, 0.08, 18), mats.whiteApp);
  puck.position.set(0.18, 0.04, 0);
  g.add(puck);

  const lidar = new THREE.Mesh(new THREE.CylinderGeometry(0.045, 0.045, 0.03, 12), mats.steelDark);
  lidar.position.set(0.18, 0.095, 0);
  g.add(lidar);

  g.position.set(x, 0, z);
  return g;
}

/**
 * Blue & White Recycling Bin visible inside the end pantry doorway (Photo 5)
 */
function createRecyclingBin(mats: MaterialLibrary, x: number, z: number): THREE.Group {
  const g = new THREE.Group();
  const blueMat = new THREE.MeshStandardMaterial({ color: 0x1d4ed8, roughness: 0.45 });
  const body = new THREE.Mesh(new THREE.BoxGeometry(0.38, 0.48, 0.34), blueMat);
  body.position.y = 0.24;
  g.add(body);

  const bag = new THREE.Mesh(new THREE.BoxGeometry(0.4, 0.12, 0.36), mats.monitor);
  bag.position.y = 0.52;
  g.add(bag);

  const hood = new THREE.Mesh(new THREE.ConeGeometry(0.24, 0.22, 4), mats.whiteApp);
  hood.rotation.y = Math.PI / 4;
  hood.position.y = 0.66;
  g.add(hood);

  g.position.set(x, 0, z);
  return g;
}

/**
 * 1m Architectural Verification Grid + 5m Corridor Markers
 */
export function buildGridOverlay(ctx: SceneBuildContext) {
  const { gridGroup, anisotropy } = ctx;
  const lineMat = new THREE.LineBasicMaterial({
    color: 0x38bdf8,
    transparent: true,
    opacity: 0.35,
  });
  const majorMat = new THREE.LineBasicMaterial({
    color: 0xf59e0b,
    transparent: true,
    opacity: 0.72,
  });

  for (let x = -9; x <= 9; x += 1) {
    const pts = [new THREE.Vector3(x, 0.04, 0), new THREE.Vector3(x, 0.04, 42.8)];
    gridGroup.add(
      new THREE.Line(
        new THREE.BufferGeometry().setFromPoints(pts),
        x === 0 || Math.abs(x) === 9 ? majorMat : lineMat
      )
    );
  }

  for (let z = 0; z <= 43; z += 1) {
    const zClamped = Math.min(z, 42.8);
    const pts = [new THREE.Vector3(-9, 0.04, zClamped), new THREE.Vector3(9, 0.04, zClamped)];
    gridGroup.add(
      new THREE.Line(
        new THREE.BufferGeometry().setFromPoints(pts),
        z % 5 === 0 ? majorMat : lineMat
      )
    );
    if (z % 5 === 0 && z <= 40) {
      const mSign = createSignMesh(`${z}m`, 0.75, 0.32, '#0f172a', '#38bdf8', 54, anisotropy);
      mSign.rotation.x = -Math.PI / 2;
      mSign.rotation.z = Math.PI / 2;
      mSign.position.set(0.0, 0.06, z);
      gridGroup.add(mSign);
    }
  }
}

/**
 * PERMANENT SHARED ARCHITECTURAL SHELL & ABSOLUTELY FIXED ROOMS
 * Shared across Before + Plans 1..5:
 * - Outer perimeter walls & continuous +X exterior windows
 * - Main Entrance at Z=0.0m & 5 structural column pairs (6.1m bays: 12.75, 18.85, 24.95, 31.05, 37.15)
 * - FIXED: 외부 회의실 (하청노조 교섭장: +X, Z=4.6 ~ 9.0m)
 * - FIXED: 상생·동반 담당실 (+X, Z=32.0 ~ 37.5m)
 * - FIXED: 보일러/세척 설비 (Center, Z=39.2 ~ 42.8m)
 */
export function buildSharedShellAndFixedRooms(ctx: SceneBuildContext) {
  const { sharedGroup, xrayGroup, mats, tex, anisotropy } = ctx;

  // Continuous Exterior Window Wall along X = +9.0m
  function addWinSeg(z1: number, z2: number, bays: number, isOrange = false) {
    const len = z2 - z1;
    const midZ = (z1 + z2) / 2;

    const low = new THREE.Mesh(new THREE.BoxGeometry(0.22, 0.9, len), mats.wallSolid);
    low.position.set(9.0, 0.45, midZ);
    low.receiveShadow = true;
    sharedGroup.add(low);

    const top = new THREE.Mesh(new THREE.BoxGeometry(0.22, 0.3, len), mats.wallSolid);
    top.position.set(9.0, 3.85, midZ);
    sharedGroup.add(top);

    const bayLen = len / bays;
    for (let i = 0; i <= bays; i++) {
      const z = z1 + i * bayLen;
      const mul = new THREE.Mesh(new THREE.BoxGeometry(0.12, 2.8, 0.08), mats.alum);
      mul.position.set(9.0, 2.3, z);
      sharedGroup.add(mul);

      if (i < bays) {
        const bz = z + bayLen / 2;
        const pane = new THREE.Mesh(
          new THREE.BoxGeometry(0.03, 2.8, bayLen - 0.06),
          mats.glassClear
        );
        pane.position.set(9.0, 2.3, bz);
        sharedGroup.add(pane);

        // Fully raised roller-blind cassette tucked neatly at top window header (clear unobstructed view inside!)
        const blindMat = isOrange ? mats.orangeBlind : mats.whiteBlind;
        const cassette = new THREE.Mesh(
          new THREE.BoxGeometry(0.068, 0.056, bayLen - 0.08),
          mats.alum
        );
        cassette.position.set(8.865, 3.672, bz);
        sharedGroup.add(cassette);

        const rolledFabric = new THREE.Mesh(
          new THREE.CylinderGeometry(0.024, 0.024, bayLen - 0.1, 10),
          blindMat
        );
        rolledFabric.rotation.x = Math.PI / 2;
        rolledFabric.position.set(8.86, 3.64, bz);
        sharedGroup.add(rolledFabric);

        const bottomBar = new THREE.Mesh(
          new THREE.BoxGeometry(0.022, 0.018, bayLen - 0.11),
          mats.alum
        );
        bottomBar.position.set(8.855, 3.605, bz);
        sharedGroup.add(bottomBar);

        const pullChain = new THREE.Mesh(
          new THREE.CylinderGeometry(0.0028, 0.0028, 0.92, 6),
          mats.chrome
        );
        pullChain.position.set(8.85, 3.16, bz + bayLen / 2 - 0.1);
        sharedGroup.add(pullChain);
      }
    }
  }

  addWinSeg(0.0, 9.0, 4, false);
  addWinSeg(9.0, 37.5, 10, false);
  addWinSeg(37.5, 42.8, 2, true);

  // Solid Top Row Exterior Wall (X = -9.0m) & Far End Wall (Z = 42.8m)
  const topExt = new THREE.Mesh(new THREE.BoxGeometry(0.22, 4.0, 42.8), mats.wallFadeable);
  topExt.position.set(-9.0, 2.0, 21.4);
  topExt.receiveShadow = true;
  sharedGroup.add(topExt);

  const backExt = new THREE.Mesh(new THREE.BoxGeometry(18.2, 4.0, 0.22), mats.wallFadeable);
  backExt.position.set(0.0, 2.0, 42.8);
  backExt.receiveShadow = true;
  sharedGroup.add(backExt);

  // Main Entrance Marble Lobby & Z = 0.0m Flagship Portal Facade ("동반성장부 · 상생협력부")
  const marble = new THREE.Mesh(
    new THREE.PlaneGeometry(18.0, 5.2),
    new THREE.MeshStandardMaterial({ color: 0xd6cfc2, roughness: 0.35 })
  );
  marble.rotation.x = -Math.PI / 2;
  marble.position.set(0, 0.008, -2.6);
  marble.receiveShadow = true;
  sharedGroup.add(marble);

  // Recessed charcoal woven lobby welcome mat in front of entrance doorway
  const lobbyMat = new THREE.Mesh(
    new THREE.BoxGeometry(2.24, 0.012, 0.85),
    mats.moldingDark
  );
  lobbyMat.position.set(0.0, 0.012, -0.45);
  lobbyMat.receiveShadow = true;
  sharedGroup.add(lobbyMat);

  const eTop = new THREE.Mesh(new THREE.BoxGeometry(7.9, 4.0, 0.18), mats.wallSolid);
  eTop.position.set(-5.05, 2.0, 0.0);
  sharedGroup.add(eTop);

  const eBot = new THREE.Mesh(new THREE.BoxGeometry(7.9, 4.0, 0.18), mats.wallSolid);
  eBot.position.set(5.05, 2.0, 0.0);
  sharedGroup.add(eBot);

  const eHead = new THREE.Mesh(new THREE.BoxGeometry(2.2, 1.5, 0.18), mats.wallSolid);
  eHead.position.set(0.0, 3.25, 0.0);
  sharedGroup.add(eHead);

  // Architectural dark-slate portal surround + champagne-brass pilasters on exterior (-Z) facade
  [-1.36, 1.36].forEach((px) => {
    const surround = new THREE.Mesh(new THREE.BoxGeometry(0.46, 3.45, 0.08), mats.moldingDark);
    surround.position.set(px, 1.725, -0.11);
    surround.castShadow = true;
    sharedGroup.add(surround);

    const brassPilaster = new THREE.Mesh(
      new THREE.BoxGeometry(0.032, 3.42, 0.095),
      mats.moldingChampagne
    );
    brassPilaster.position.set(px + (px < 0 ? 0.21 : -0.21), 1.71, -0.115);
    sharedGroup.add(brassPilaster);
  });

  // Open tempered-glass double entrance doors folded cleanly into portal sides + chrome pull bars
  [-1.02, 1.02].forEach((dx) => {
    const openDoor = new THREE.Mesh(
      new THREE.BoxGeometry(0.028, 2.38, 0.96),
      mats.glassClear
    );
    openDoor.position.set(dx, 1.2, 0.44);
    sharedGroup.add(openDoor);

    const doorTopPatch = new THREE.Mesh(
      new THREE.BoxGeometry(0.048, 0.055, 0.96),
      mats.chrome
    );
    doorTopPatch.position.set(dx, 2.38, 0.44);
    sharedGroup.add(doorTopPatch);

    const handle = new THREE.Mesh(
      new THREE.CylinderGeometry(0.016, 0.016, 0.85, 10),
      mats.moldingChampagne
    );
    handle.position.set(dx + (dx < 0 ? 0.055 : -0.055), 1.18, 0.82);
    sharedGroup.add(handle);
  });

  // Overhanging architectural entrance canopy + warm LED downwash washing the main signboard
  const entCanopy = new THREE.Mesh(new THREE.BoxGeometry(4.1, 0.11, 0.62), mats.moldingDark);
  entCanopy.position.set(0.0, 3.24, -0.34);
  entCanopy.castShadow = true;
  sharedGroup.add(entCanopy);

  const canopyTrim = new THREE.Mesh(
    new THREE.BoxGeometry(4.14, 0.024, 0.64),
    mats.moldingChampagne
  );
  canopyTrim.position.set(0.0, 3.29, -0.34);
  sharedGroup.add(canopyTrim);

  const canopyLed = new THREE.Mesh(
    new THREE.BoxGeometry(3.65, 0.016, 0.08),
    mats.warmLedGlow
  );
  canopyLed.position.set(0.0, 3.178, -0.32);
  sharedGroup.add(canopyLed);

  // Flagship high-DPI main entrance signboard ("동반성장부 · 상생협력부") centered above portal
  const entFasciaFrame = new THREE.Mesh(new THREE.BoxGeometry(3.62, 0.82, 0.07), mats.moldingDark);
  entFasciaFrame.position.set(0.0, 2.74, -0.13);
  sharedGroup.add(entFasciaFrame);

  const entSign = createEntrancePortalSignMesh(3.48, 0.7, anisotropy);
  entSign.position.set(0.0, 2.74, -0.155);
  sharedGroup.add(entSign);

  // Eye-level standing illuminated entrance directory pylon beside the doorway (-X side)
  const pylonBase = new THREE.Mesh(new THREE.BoxGeometry(0.62, 0.05, 0.28), mats.moldingDark);
  pylonBase.position.set(-1.82, 0.025, -0.34);
  sharedGroup.add(pylonBase);
  const pylonBody = new THREE.Mesh(new THREE.BoxGeometry(0.54, 1.56, 0.14), mats.moldingDark);
  pylonBody.position.set(-1.82, 0.82, -0.34);
  pylonBody.castShadow = true;
  sharedGroup.add(pylonBody);
  const pylonSign = createSignMesh(
    '동반성장부 · 상생협력부',
    0.5,
    0.26,
    '#0f2b66',
    '#ffffff',
    30,
    anisotropy
  );
  pylonSign.position.set(-1.82, 1.38, -0.415);
  sharedGroup.add(pylonSign);


  // 5 Structural Columns (0.7m × 0.7m) along X=+1.45 and X=+8.8 + X-Ray Steel Frame
  const xrayBeamMat = new THREE.MeshBasicMaterial({ color: 0x38bdf8, wireframe: true });
  const xrayGirderMat = new THREE.MeshBasicMaterial({ color: 0x818cf8, wireframe: true });

  BUILDING_SPEC.columnPositionsZ.forEach((cz) => {
    const colC = new THREE.Mesh(new THREE.BoxGeometry(0.7, 4.0, 0.7), mats.colMat);
    colC.position.set(1.45, 2.0, cz);
    colC.castShadow = true;
    colC.receiveShadow = true;
    sharedGroup.add(colC);

    const colW = new THREE.Mesh(new THREE.BoxGeometry(0.4, 4.0, 0.7), mats.colMat);
    colW.position.set(8.8, 2.0, cz);
    sharedGroup.add(colW);

    const xColC = new THREE.Mesh(new THREE.BoxGeometry(0.76, 4.0, 0.76), xrayBeamMat);
    xColC.position.set(1.45, 2.0, cz);
    xrayGroup.add(xColC);

    const xColW = new THREE.Mesh(new THREE.BoxGeometry(0.46, 4.0, 0.76), xrayBeamMat);
    xColW.position.set(8.8, 2.0, cz);
    xrayGroup.add(xColW);

    const xGirder = new THREE.Mesh(new THREE.BoxGeometry(18.0, 0.28, 0.35), xrayGirderMat);
    xGirder.position.set(0.0, 3.86, cz);
    xrayGroup.add(xGirder);
  });

  [1.45, 8.8].forEach((bx) => {
    const spine = new THREE.Mesh(new THREE.BoxGeometry(0.28, 0.24, 42.8), xrayBeamMat);
    spine.position.set(bx, 3.88, 21.4);
    xrayGroup.add(spine);
  });

  // =========================================================================
  // FIXED ROOM 1: 외부 회의실 (하청노조 교섭장: +X, Z=4.6 ~ 9.0m, 절대 고정!)
  // =========================================================================
  const wallB2Front = new THREE.Mesh(new THREE.BoxGeometry(7.9, 4.0, 0.16), mats.wallBeigeFadeable);
  wallB2Front.position.set(5.05, 2.0, 4.6);
  sharedGroup.add(wallB2Front);

  const wallB2Back = new THREE.Mesh(new THREE.BoxGeometry(7.9, 4.0, 0.16), mats.wallFadeable);
  wallB2Back.position.set(5.05, 2.0, 9.0);
  sharedGroup.add(wallB2Back);

  [4.7, 8.88].forEach((wz) => {
    const panel = new THREE.Mesh(new THREE.BoxGeometry(7.7, 3.6, 0.04), mats.oakPanel);
    panel.position.set(5.05, 1.8, wz);
    sharedGroup.add(panel);
  });

  const extRug = new THREE.Mesh(new THREE.PlaneGeometry(5.6, 3.2), mats.wovenRugMat);
  extRug.rotation.x = -Math.PI / 2;
  extRug.position.set(5.2, 0.016, 6.8);
  extRug.receiveShadow = true;
  sharedGroup.add(extRug);

  sharedGroup.add(
    createConferenceTable(mats, 5.2, 6.8, 3.8, 1.4, 4, mats.darkWood, mats.chairBlk)
  );

  // Architectural Walnut & Terrazzo-Capped Credenza with Recessed Plinth, Brass Pulls & Hospitality Service
  const cPlinth = new THREE.Mesh(new THREE.BoxGeometry(2.5, 0.07, 0.42), mats.moldingDark);
  cPlinth.position.set(5.2, 0.035, 8.55);
  sharedGroup.add(cPlinth);

  const consoleB2 = new THREE.Mesh(new THREE.BoxGeometry(2.6, 0.68, 0.48), mats.darkWood);
  consoleB2.position.set(5.2, 0.41, 8.55);
  consoleB2.castShadow = true;
  consoleB2.receiveShadow = true;
  sharedGroup.add(consoleB2);

  const consoleCap = new THREE.Mesh(new THREE.BoxGeometry(2.64, 0.032, 0.51), mats.terrazzoStone);
  consoleCap.position.set(5.2, 0.766, 8.55);
  consoleCap.castShadow = true;
  sharedGroup.add(consoleCap);

  [-0.86, -0.28, 0.28, 0.86].forEach((dx) => {
    const pull = new THREE.Mesh(new THREE.BoxGeometry(0.014, 0.18, 0.02), mats.moldingChampagne);
    pull.position.set(5.2 + dx, 0.46, 8.302);
    sharedGroup.add(pull);
  });

  const hTray = new THREE.Mesh(new THREE.BoxGeometry(0.46, 0.014, 0.28), mats.wood);
  hTray.position.set(5.2, 0.79, 8.55);
  sharedGroup.add(hTray);
  const hPitcher = new THREE.Mesh(new THREE.CylinderGeometry(0.038, 0.058, 0.19, 12), mats.chrome);
  hPitcher.position.set(5.06, 0.89, 8.55);
  sharedGroup.add(hPitcher);
  [5.22, 5.34].forEach((mx) => {
    const mug = new THREE.Mesh(new THREE.CylinderGeometry(0.03, 0.026, 0.068, 12), mats.whiteApp);
    mug.position.set(mx, 0.83, 8.55);
    sharedGroup.add(mug);
  });

  // Replace placeholder cube chairs with authentic ergonomic visitor seating along rear wall
  [4.3, 5.2, 6.1].forEach((cx) => {
    sharedGroup.add(
      createErgonomicChair(mats, cx, 8.0, 0, {
        fabricMat: mats.chairBlk,
        baseMat: mats.chrome,
        hasHeadrest: false,
        hasArms: false,
        scale: 0.84,
      })
    );
  });

  sharedGroup.add(createWaterPurifier(mats, 1.75, 5.15, 0, 'standing'));
  sharedGroup.add(createPlant(mats, 8.25, 8.38, 0.92));
  sharedGroup.add(
    createWallTVDisplay(mats, 8.76, 1.62, 6.8, -Math.PI / 2, 1.75, 0.98, {
      screenMat: mats.screenPresentation,
      hasSoundbar: true,
      hasCamera: true,
    })
  );

  // NOTE: Existing Z=32.0m wall, old Z=32~37.5m executive suite, and Z=39.2~42.8m boiler zone
  // are intentionally placed in buildBeforeScene() so Remodel Plans 1~5 have Z=32m demolished,
  // executive suite relocated to Z=execStartZ~42.8m, and boiler zone completely removed!
}

/**
 * COMPLETE BEFORE-REMODELING SCENE (Faithfully Reconstructed from 6 On-Site Office Photographs)
 * - Exact 6.1m structural column bays [12.75, 18.85, 24.95, 31.05, 37.15] aligned with desk aisles
 * - Exact -X corridor wall doors & white sliding windows behind/between columns:
 *   탕비실(10.1m), 공동근로복지기금실(12.15m + 15.8m window), 소회의실(18.1m blue plate),
 *   상생협력부 double glass sliding door directly behind Col 3(24.95m) + window(28.0m)
 * - Authentic Corridor End Vestibule (Z=37.5~39.2m): wood-clad 상생·동반 담당/수석 김진위 pier,
 *   left door to 끝단 상담/회의실, right door to 끝단 휴게/탕비실 (recycling bin + floorplan map),
 *   straight-ahead Z=39.2m 보일러/세척실 hinged vision-window door + corner red fire extinguisher!
 */
export function buildBeforeScene(ctx: SceneBuildContext) {
  const { beforeGroup, mats, tex, anisotropy } = ctx;

  // Existing Dark Grey Vinyl Tile Floor
  const floorBefore = new THREE.Mesh(
    new THREE.PlaneGeometry(18.0, 42.8),
    new THREE.MeshStandardMaterial({ map: tex.grayTile, roughness: 0.72, metalness: 0.05 })
  );
  floorBefore.rotation.x = -Math.PI / 2;
  floorBefore.position.set(0, 0.0, 21.4);
  floorBefore.receiveShadow = true;
  beforeGroup.add(floorBefore);

  // =========================================================================
  // EXISTING 상생·동반 담당실 (+X, Z=32.0 ~ 37.5m — Before Mode Only!)
  // =========================================================================
  const wall320 = new THREE.Mesh(new THREE.BoxGeometry(7.9, 4.0, 0.16), mats.wallFadeable);
  wall320.position.set(5.05, 2.0, 32.0);
  wall320.receiveShadow = true;
  beforeGroup.add(wall320);

  const preservedFeaturePanel = new THREE.Mesh(
    new THREE.BoxGeometry(7.72, 3.72, 0.04),
    mats.wallTambaFadeable
  );
  preservedFeaturePanel.position.set(5.05, 1.88, 32.1);
  preservedFeaturePanel.receiveShadow = true;
  beforeGroup.add(preservedFeaturePanel);

  const trimTop = new THREE.Mesh(new THREE.BoxGeometry(7.74, 0.05, 0.05), mats.steelBeam);
  trimTop.position.set(5.05, 3.76, 32.11);
  beforeGroup.add(trimTop);

  const trimBase = new THREE.Mesh(new THREE.BoxGeometry(7.74, 0.1, 0.05), mats.steelBeam);
  trimBase.position.set(5.05, 0.05, 32.11);
  beforeGroup.add(trimBase);

  const wall375 = new THREE.Mesh(new THREE.BoxGeometry(7.9, 4.0, 0.16), mats.wallOakFadeable);
  wall375.position.set(5.05, 2.0, 37.5);
  beforeGroup.add(wall375);

  const execSahun = createSignMesh(
    '사훈 · 근면 · 검소 · 친애',
    0.72,
    0.42,
    '#f8fafc',
    '#1e293b',
    26,
    anisotropy
  );
  execSahun.rotation.y = Math.PI;
  execSahun.position.set(2.35, 1.78, 37.39);
  beforeGroup.add(execSahun);

  const carpet = new THREE.Mesh(
    new THREE.PlaneGeometry(7.8, 5.4),
    new THREE.MeshStandardMaterial({ map: tex.carpetTile, roughness: 0.92 })
  );
  carpet.rotation.x = -Math.PI / 2;
  carpet.position.set(5.05, 0.02, 34.75);
  carpet.receiveShadow = true;
  beforeGroup.add(carpet);

  beforeGroup.add(createConferenceTable(mats, 3.4, 34.7, 2.6, 1.1, 3, mats.wood, mats.chairBlk));
  beforeGroup.add(createPartition(mats, 5.6, 34.7, 3.8, Math.PI / 2, 0x8d99ae, true));
  beforeGroup.add(createDeskUnit(mats, 7.4, 34.7, -Math.PI / 2));
  beforeGroup.add(createStandingAC(mats, 8.4, 36.8, -Math.PI / 2));

  // Existing orange roller blind fully raised to top header so interior is clearly visible
  const oldExecBlindRoll = new THREE.Mesh(
    new THREE.CylinderGeometry(0.028, 0.028, 5.2, 10),
    mats.orangeBlind
  );
  oldExecBlindRoll.rotation.x = Math.PI / 2;
  oldExecBlindRoll.position.set(8.84, 3.635, 34.75);
  beforeGroup.add(oldExecBlindRoll);
  const oldExecBlindBar = new THREE.Mesh(new THREE.BoxGeometry(0.022, 0.018, 5.18), mats.alum);
  oldExecBlindBar.position.set(8.835, 3.598, 34.75);
  beforeGroup.add(oldExecBlindBar);

  // =========================================================================
  // EXISTING 보일러/세척 설비 (Center End: X=-1.1~+1.1, Z=39.2~42.8m — Before Mode Only!)
  // =========================================================================
  const fr = new THREE.Mesh(new THREE.BoxGeometry(0.62, 1.55, 0.62), mats.whiteApp);
  fr.position.set(-0.68, 0.775, 40.15);
  fr.castShadow = true;
  beforeGroup.add(fr);

  const sink = new THREE.Mesh(
    new THREE.BoxGeometry(0.85, 0.85, 0.52),
    new THREE.MeshStandardMaterial({ color: 0xcbd5e1, metalness: 0.6, roughness: 0.3 })
  );
  sink.position.set(0.55, 0.425, 41.2);
  beforeGroup.add(sink);

  const boiler = new THREE.Mesh(new THREE.BoxGeometry(0.42, 0.72, 0.24), mats.whiteApp);
  boiler.position.set(0.55, 1.85, 41.45);
  beforeGroup.add(boiler);

  const boilerOrange = new THREE.Mesh(new THREE.BoxGeometry(0.44, 0.14, 0.25), mats.orangeBox);
  boilerOrange.position.set(0.55, 2.15, 41.45);
  beforeGroup.add(boilerOrange);

  const jugMat = new THREE.MeshPhysicalMaterial({
    color: 0x0284c7,
    transparent: true,
    opacity: 0.78,
    roughness: 0.15,
  });
  [42.1, 42.45].forEach((wz) => {
    const jug = new THREE.Mesh(new THREE.CylinderGeometry(0.14, 0.14, 0.46, 12), jugMat);
    jug.position.set(0.75, 0.23, wz);
    beforeGroup.add(jug);
  });

  // Z = 9.0m Existing Main Frosted Glass Double Doors + Top Wall
  const dTop = new THREE.Mesh(new THREE.BoxGeometry(7.9, 4.0, 0.18), mats.wallFadeable);
  dTop.position.set(-5.05, 2.0, 9.0);
  beforeGroup.add(dTop);

  const dHead = new THREE.Mesh(new THREE.BoxGeometry(2.2, 1.5, 0.18), mats.wallSolid);
  dHead.position.set(0.0, 3.25, 9.0);
  beforeGroup.add(dHead);

  const mainGlass = new THREE.Mesh(new THREE.BoxGeometry(2.1, 2.48, 0.05), mats.glassClear);
  mainGlass.position.set(0.0, 1.24, 9.0);
  beforeGroup.add(mainGlass);

  const pushSign = createSignMesh(
    'HD HYUNDAI SAMHO · 미세요 PUSH',
    2.0,
    0.22,
    '#cbd5e1',
    '#1e293b',
    30,
    anisotropy
  );
  pushSign.position.set(0.0, 1.35, 9.04);
  beforeGroup.add(pushSign);

  // Outer Corridor Walls (Z = 0.0 ~ 9.0)
  addWallWithDoorAlongZ(beforeGroup, -1.1, 0.0, 4.6, 2.3, 1.0, mats.wallFadeable);
  addWallWithDoorAlongZ(beforeGroup, -1.1, 4.6, 9.0, 6.8, 1.0, mats.wallFadeable);
  addWallWithDoorAlongZ(beforeGroup, 1.1, 0.0, 4.6, 2.3, 0.95, mats.wallFadeable);
  addWallWithDoorAlongZ(beforeGroup, 1.1, 4.6, 9.0, 6.8, 1.0, mats.wallFadeable);

  // Top-row dividing walls (Z = 4.6, 11.2, 17.4, 22.8, 37.2)
  [4.6, 11.2, 17.4, 22.8, 37.2].forEach((dz) => {
    const div = new THREE.Mesh(new THREE.BoxGeometry(7.9, 4.0, 0.14), mats.wallBeigeFadeable);
    div.position.set(-5.05, 2.0, dz);
    beforeGroup.add(div);
  });

  // =========================================================================
  // EXISTING -X SANDWICH-PANEL CORRIDOR WALL (X=-1.1m, Z=9.0 ~ 37.2m)
  // Exact door & white sliding window positions matched to Photos 1, 3, 4, 6!
  // =========================================================================

  // 1. 탕비실 (Z=9.0 ~ 11.2m): door at Z=10.1m
  addWallWithOpeningsAlongZ(
    beforeGroup,
    -1.1,
    9.0,
    11.2,
    [{ zCenter: 10.1, width: 0.95, yMin: 0, yMax: 2.15 }],
    mats.wallSandwichFadeable
  );
  addHingedDoorAlongZ(beforeGroup, mats, -1.1, 10.1, 0.95, 2.15, mats.wallSandwichFadeable, {
    openAngleRad: -0.25,
    hingeEnd: 'zMin',
  });
  const signPantry = createSignMesh('탕비실', 0.62, 0.18, '#1e3a8a', '#ffffff', 38, anisotropy);
  signPantry.rotation.y = Math.PI / 2;
  signPantry.position.set(-1.01, 2.32, 10.1);
  beforeGroup.add(signPantry);

  // 2. 공동근로복지기금실 (Z=11.2 ~ 17.4m):
  //    - Door at Z=12.15m (visible right beside Column 1 in Photo 6)
  //    - Secondary white-framed door/interior bay right behind left edge of Column 1 (Z=13.55m, Photos 1 & 6)
  //    - White double-pane sliding window at Z=15.80m (centered between Col 1 & Col 2, Photos 1 & 6)
  addWallWithOpeningsAlongZ(
    beforeGroup,
    -1.1,
    11.2,
    17.4,
    [
      { zCenter: 12.15, width: 1.0, yMin: 0, yMax: 2.15 },
      { zCenter: 15.8, width: 1.45, yMin: 1.18, yMax: 2.33 },
    ],
    mats.wallSandwichFadeable
  );
  addHingedDoorAlongZ(beforeGroup, mats, -1.1, 12.15, 1.0, 2.15, mats.wallSandwichFadeable, {
    openAngleRad: -1.15,
    hingeEnd: 'zMin',
  });
  const signWelfare = createSignMesh(
    '공동근로복지기금실',
    1.1,
    0.2,
    '#1e3a8a',
    '#ffffff',
    30,
    anisotropy
  );
  signWelfare.rotation.y = Math.PI / 2;
  signWelfare.position.set(-1.01, 2.34, 12.15);
  beforeGroup.add(signWelfare);

  // White double-pane sliding window between Column 1 & Column 2 (Photos 1 & 6)
  addCorridorSlidingWindow(beforeGroup, mats, -1.1, 15.8, 1.45, 1.15, 1.18);

  // 3. 소회의실 (Z=17.4 ~ 22.8m):
  //    - Hinged door at Z=18.10m tucked immediately RIGHT (-Z) of Column 2 (Z=18.85m)
  //    - Crisp blue "소회의실" plate centered on door leaf + small laminated chart beside jamb (Photos 1, 3, 6)
  addWallWithOpeningsAlongZ(
    beforeGroup,
    -1.1,
    17.4,
    22.8,
    [{ zCenter: 18.1, width: 1.0, yMin: 0, yMax: 2.15 }],
    mats.wallSandwichFadeable
  );
  addHingedDoorAlongZ(beforeGroup, mats, -1.1, 18.1, 1.0, 2.15, mats.wallSandwichFadeable, {
    openAngleRad: 0.0,
    hingeEnd: 'zMax',
  });
  const signSmallMeet = createSignMesh('소회의실', 0.48, 0.16, '#1e3a8a', '#ffffff', 40, anisotropy);
  signSmallMeet.rotation.y = Math.PI / 2;
  signSmallMeet.position.set(-1.05, 1.66, 18.1);
  beforeGroup.add(signSmallMeet);

  const smallMeetChart = createSignMesh('회의실 예약현황', 0.34, 0.24, '#f8fafc', '#1e3a8a', 22, anisotropy);
  smallMeetChart.rotation.y = Math.PI / 2;
  smallMeetChart.position.set(-1.02, 1.66, 17.35);
  beforeGroup.add(smallMeetChart);

  // 4. 상생협력부 (Z=22.8 ~ 37.2m):
  //    - Wide double aluminum-framed glass sliding door DIRECTLY BEHIND Column 3 (Z=24.95m, Photos 1, 3, 4!)
  //    - White double-pane sliding window at Z=28.00m between Col 3 & Col 4 (Photos 3 & 4!)
  addWallWithOpeningsAlongZ(
    beforeGroup,
    -1.1,
    22.8,
    37.2,
    [
      { zCenter: 24.95, width: 1.96, yMin: 0, yMax: 2.26 },
      { zCenter: 28.0, width: 1.45, yMin: 1.18, yMax: 2.33 },
    ],
    mats.wallSandwichFadeable
  );
  addDoubleGlassSlidingDoor(beforeGroup, mats, anisotropy, -1.1, 24.95, 1.96, 2.26);
  addCorridorSlidingWindow(beforeGroup, mats, -1.1, 28.0, 1.45, 1.15, 1.18);

  // =========================================================================
  // CORRIDOR END VESTIBULE (Z = 37.2 ~ 42.8m) — FAITHFUL TO PHOTOS 2 & 5!
  // - Left (+X, Z=37.15m): Wood-clad column pier with "상생·동반 담당" / "수석 김진위" plates
  // - Corridor continues to Z=39.2m forming the 3-door vestibule:
  //   * LEFT (X=+1.1m, Z=38.30m): Door into 끝단 상담/회의실 (oak wainscot inside!)
  //   * RIGHT (X=-1.1m, Z=38.30m): Door into 끝단 휴게/탕비실 (blue recycling bin + floorplan map!)
  //   * STRAIGHT AHEAD (Z=39.2m): 보일러/세척실 light-green wall + hinged vision-window door + red extinguisher!
  // =========================================================================

  // Wood-clad finish on Column 5 (X=+1.45m, Z=37.15m) matching Photos 2 & 5
  const pierWoodFace = new THREE.Mesh(new THREE.BoxGeometry(0.72, 3.92, 0.04), mats.wallOakFadeable);
  pierWoodFace.position.set(1.45, 1.98, 36.79);
  beforeGroup.add(pierWoodFace);

  // Lower vertical oak wainscot trim frame on Column 5 -Z face (Photos 2 & 5)
  const pierWainscot = new THREE.Mesh(new THREE.BoxGeometry(0.73, 1.02, 0.05), mats.oakPanel);
  pierWainscot.position.set(1.45, 0.51, 36.785);
  beforeGroup.add(pierWainscot);

  const pierChairRail = new THREE.Mesh(new THREE.BoxGeometry(0.75, 0.06, 0.065), mats.darkWood);
  pierChairRail.position.set(1.45, 1.03, 36.78);
  beforeGroup.add(pierChairRail);

  // Crisp white corridor-facing (-X) drywall wrap + charcoal baseboard on Column 5
  const pierCorridorSide = new THREE.Mesh(new THREE.BoxGeometry(0.03, 3.94, 0.72), mats.wallSolid);
  pierCorridorSide.position.set(1.09, 1.98, 37.15);
  beforeGroup.add(pierCorridorSide);

  const pierBaseboard = new THREE.Mesh(new THREE.BoxGeometry(0.04, 0.1, 0.73), mats.monitor);
  pierBaseboard.position.set(1.088, 0.05, 37.15);
  beforeGroup.add(pierBaseboard);

  // Two stacked navy-blue executive nameplates on Column 5 (-Z face, Photos 2 & 5)
  const execPlateTop = createSignMesh(
    '상생·동반 담당',
    0.56,
    0.14,
    '#1e3a8a',
    '#ffffff',
    42,
    anisotropy
  );
  execPlateTop.rotation.y = Math.PI;
  execPlateTop.position.set(1.48, 1.56, 36.755);
  beforeGroup.add(execPlateTop);

  const execPlateBot = createSignMesh(
    '수석 김진위 · Head Manager',
    0.56,
    0.15,
    '#1e3a8a',
    '#ffffff',
    28,
    anisotropy
  );
  execPlateBot.rotation.y = Math.PI;
  execPlateBot.position.set(1.48, 1.37, 36.755);
  beforeGroup.add(execPlateBot);

  // Partial low grey/glass partition screen along corridor front of 상생·동반 담당실 (Photo 2!)
  beforeGroup.add(createPartition(mats, 1.18, 35.35, 1.85, Math.PI / 2, 0x8d99ae, true, 1.38));

  // LEFT VESTIBULE WALL (X=+1.1m, Z=37.5 ~ 42.8m): Doorway at Z=38.30m into 끝단 상담/회의실
  addWallWithOpeningsAlongZ(
    beforeGroup,
    1.1,
    37.5,
    42.8,
    [{ zCenter: 38.3, width: 0.96, yMin: 0, yMax: 2.15 }],
    mats.wallFadeable,
    0.16
  );
  addHingedDoorAlongZ(beforeGroup, mats, 1.1, 38.3, 0.96, 2.15, mats.oakPanel, {
    openAngleRad: 1.35,
    hingeEnd: 'zMax',
  });

  // RIGHT VESTIBULE WALL (X=-1.1m, Z=37.2 ~ 42.8m): Doorway at Z=38.30m into 끝단 휴게/탕비실
  addWallWithOpeningsAlongZ(
    beforeGroup,
    -1.1,
    37.2,
    42.8,
    [{ zCenter: 38.3, width: 0.96, yMin: 0, yMax: 2.15 }],
    mats.wallSandwichFadeable,
    0.14
  );
  addHingedDoorAlongZ(beforeGroup, mats, -1.1, 38.3, 0.96, 2.15, mats.wallSandwichFadeable, {
    openAngleRad: -1.35,
    hingeEnd: 'zMax',
  });

  // Evacuation floorplan map mounted on -X wall just before the end pantry doorway (Photo 5)
  const evacMap = createSignMesh('피난 안내도', 0.38, 0.28, '#f8fafc', '#1e3a8a', 26, anisotropy);
  evacMap.rotation.y = Math.PI / 2;
  evacMap.position.set(-1.02, 1.5, 37.58);
  beforeGroup.add(evacMap);

  // Blue & white recycling bin just inside the open end pantry doorway (Photo 5)
  beforeGroup.add(createRecyclingBin(mats, -1.48, 38.48));

  // STRAIGHT AHEAD BOILER/WASHROOM FRONT WALL (Z = 39.2m, X = -1.1 ~ +1.1m, Photos 2 & 5)
  const bFrontRight = new THREE.Mesh(
    new THREE.BoxGeometry(0.6, 4.0, 0.14),
    mats.wallSandwichFadeable
  );
  bFrontRight.position.set(-0.8, 2.0, 39.2);
  beforeGroup.add(bFrontRight);

  const bFrontLeft = new THREE.Mesh(
    new THREE.BoxGeometry(0.62, 4.0, 0.14),
    mats.wallSandwichFadeable
  );
  bFrontLeft.position.set(0.79, 2.0, 39.2);
  beforeGroup.add(bFrontLeft);

  const bFrontTop = new THREE.Mesh(
    new THREE.BoxGeometry(0.98, 1.85, 0.14),
    mats.wallSandwichFadeable
  );
  bFrontTop.position.set(-0.01, 3.075, 39.2);
  beforeGroup.add(bFrontTop);

  // Silver aluminum frame around boiler room doorway (Z=39.2m)
  const bLintel = new THREE.Mesh(new THREE.BoxGeometry(1.04, 0.05, 0.16), mats.alum);
  bLintel.position.set(-0.01, 2.13, 39.2);
  beforeGroup.add(bLintel);
  [-0.5, 0.48].forEach((bx) => {
    const bj = new THREE.Mesh(new THREE.BoxGeometry(0.05, 2.15, 0.16), mats.alum);
    bj.position.set(bx, 1.075, 39.2);
    beforeGroup.add(bj);
  });

  // Hinged light-green boiler room door with cut-out glass vision window swung ~68° outward into corridor!
  const bDoorPivot = new THREE.Group();
  bDoorPivot.position.set(-0.48, 0, 39.13);
  bDoorPivot.rotation.y = 1.18; // Swung outward toward -Z into corridor (matches Photos 2 & 5)

  const doorW = 0.94;
  const doorT = 0.045;
  // Lower solid section (Y = 0..1.32)
  const bLeafBot = new THREE.Mesh(
    new THREE.BoxGeometry(doorW, 1.32, doorT),
    mats.wallSandwichFadeable
  );
  bLeafBot.position.set(doorW / 2, 0.66, 0);
  bLeafBot.castShadow = true;
  bDoorPivot.add(bLeafBot);
  // Top solid section (Y = 1.80..2.12)
  const bLeafTop = new THREE.Mesh(
    new THREE.BoxGeometry(doorW, 0.32, doorT),
    mats.wallSandwichFadeable
  );
  bLeafTop.position.set(doorW / 2, 1.96, 0);
  bDoorPivot.add(bLeafTop);
  // Left & right side panels flanking vision window (X = 0..0.30 and 0.64..0.94, Y = 1.32..1.80)
  const bLeafSideA = new THREE.Mesh(
    new THREE.BoxGeometry(0.3, 0.48, doorT),
    mats.wallSandwichFadeable
  );
  bLeafSideA.position.set(0.15, 1.56, 0);
  bDoorPivot.add(bLeafSideA);
  const bLeafSideB = new THREE.Mesh(
    new THREE.BoxGeometry(0.3, 0.48, doorT),
    mats.wallSandwichFadeable
  );
  bLeafSideB.position.set(0.79, 1.56, 0);
  bDoorPivot.add(bLeafSideB);
  // Vision window aluminum trim & clear glass pane
  const vGlass = new THREE.Mesh(new THREE.BoxGeometry(0.32, 0.46, 0.015), mats.glassClear);
  vGlass.position.set(0.47, 1.56, 0);
  bDoorPivot.add(vGlass);
  const vTrimTop = new THREE.Mesh(new THREE.BoxGeometry(0.36, 0.025, 0.056), mats.alum);
  vTrimTop.position.set(0.47, 1.79, 0);
  bDoorPivot.add(vTrimTop);
  const vTrimBot = new THREE.Mesh(new THREE.BoxGeometry(0.36, 0.025, 0.056), mats.alum);
  vTrimBot.position.set(0.47, 1.33, 0);
  bDoorPivot.add(vTrimBot);
  // Round chrome doorknobs on both sides
  [-0.045, 0.045].forEach((kz) => {
    const bKnob = new THREE.Mesh(new THREE.SphereGeometry(0.032, 10, 10), mats.chrome);
    bKnob.position.set(doorW - 0.1, 1.0, kz);
    bDoorPivot.add(bKnob);
  });
  beforeGroup.add(bDoorPivot);

  // Red fire extinguisher (소화기) on floor in the right corner beside boiler door (Photos 2 & 5)
  beforeGroup.add(createFireExtinguisher(mats, -0.92, 38.98));

  // =========================================================================
  // TOP-ROW ROOMS (Z = 0.0 ~ 42.8m, -X WING)
  // =========================================================================

  // TOP 1: 사내협력사협의회 (Z=0.0 ~ 4.6)
  beforeGroup.add(createSofa(mats, -4.4, 1.25, 3.6, 0.82, 0));
  beforeGroup.add(createSofa(mats, -4.4, 3.35, 3.6, 0.82, Math.PI));
  const greenGlassMat = new THREE.MeshStandardMaterial({ color: 0x10b981, roughness: 0.2 });
  [-5.3, -3.5].forEach((tx) => {
    const tbl = new THREE.Mesh(new THREE.BoxGeometry(1.5, 0.44, 0.72), greenGlassMat);
    tbl.position.set(tx, 0.22, 2.3);
    beforeGroup.add(tbl);
  });
  const exD = new THREE.Mesh(new THREE.BoxGeometry(0.85, 0.74, 2.2), mats.darkWood);
  exD.position.set(-8.1, 0.37, 2.3);
  beforeGroup.add(exD);
  beforeGroup.add(createCabinet(mats, -8.4, 0.6, 0));
  [3.4, 4.1].forEach((fz) => {
    const fr = new THREE.Mesh(new THREE.BoxGeometry(0.62, 1.65, 0.62), mats.whiteApp);
    fr.position.set(-8.4, 0.825, fz);
    beforeGroup.add(fr);
  });
  const mirror1 = new THREE.Mesh(
    new THREE.BoxGeometry(1.4, 1.8, 0.04),
    new THREE.MeshPhysicalMaterial({ color: 0xe0f2fe, metalness: 0.88, roughness: 0.08 })
  );
  mirror1.position.set(-3.2, 1.35, 0.14);
  beforeGroup.add(mirror1);

  // TOP 2: 출입증발급실 (Z=4.6 ~ 9.0) — 60-slot 5×12 Pigeonhole Rack
  const mbFrame = new THREE.Mesh(new THREE.BoxGeometry(3.6, 1.85, 0.36), mats.cabinetGray);
  mbFrame.position.set(-4.2, 0.925, 4.92);
  beforeGroup.add(mbFrame);

  const slotGeo = new THREE.BoxGeometry(0.25, 0.28, 0.04);
  const slotMat = new THREE.MeshStandardMaterial({ color: 0x1e293b, roughness: 0.7 });
  const slotInst = new THREE.InstancedMesh(slotGeo, slotMat, 60);
  const dummy = new THREE.Object3D();
  let slotIdx = 0;
  for (let r = 0; r < 5; r++) {
    for (let c = 0; c < 12; c++) {
      dummy.position.set(-5.85 + c * 0.29, 0.32 + r * 0.34, 5.1);
      dummy.updateMatrix();
      slotInst.setMatrixAt(slotIdx++, dummy.matrix);
    }
  }
  slotInst.computeBoundingSphere();
  beforeGroup.add(slotInst);

  const workT = new THREE.Mesh(new THREE.BoxGeometry(2.8, 0.74, 0.8), mats.wood);
  workT.position.set(-4.5, 0.37, 7.6);
  beforeGroup.add(workT);
  beforeGroup.add(createStandingAC(mats, -8.4, 8.5, Math.PI / 2));
  beforeGroup.add(createCabinet(mats, -8.4, 7.0, Math.PI / 2));

  // TOP 3: 탕비실 (Z=9.0 ~ 11.2)
  const vend = new THREE.Mesh(new THREE.BoxGeometry(0.65, 1.75, 0.6), mats.chairBlk);
  vend.position.set(-2.7, 0.875, 9.38);
  beforeGroup.add(vend);
  const lgFr = new THREE.Mesh(new THREE.BoxGeometry(0.72, 1.78, 0.65), mats.whiteApp);
  lgFr.position.set(-4.4, 0.89, 9.4);
  beforeGroup.add(lgFr);
  beforeGroup.add(createCabinet(mats, -5.4, 9.35, 0, 0.85, 1.15, 0.48));
  const shoeRack = new THREE.Mesh(new THREE.BoxGeometry(1.6, 1.35, 0.38), mats.wood);
  shoeRack.position.set(-5.3, 0.675, 10.88);
  beforeGroup.add(shoeRack);

  // TOP 4: 공동근로복지기금실 (Z=11.2 ~ 17.4)
  const creamTblMat = new THREE.MeshStandardMaterial({ color: 0xfef9c3, roughness: 0.55 });
  beforeGroup.add(createConferenceTable(mats, -4.8, 14.3, 4.8, 1.6, 7, creamTblMat, mats.chairBlk));
  for (let i = 0; i < 7; i++) {
    const wc = new THREE.Mesh(new THREE.BoxGeometry(0.42, 0.78, 0.42), mats.chairBlk);
    wc.position.set(-2.4 - i * 0.85, 0.39, 11.7);
    beforeGroup.add(wc);
  }
  const tv75 = new THREE.Mesh(new THREE.BoxGeometry(0.1, 1.15, 1.85), mats.monitor);
  tv75.position.set(-8.5, 1.65, 14.3);
  beforeGroup.add(tv75);
  beforeGroup.add(createStandingAC(mats, -8.4, 16.7, Math.PI / 2));

  // TOP 5: 소회의실 (Z=17.4 ~ 22.8)
  beforeGroup.add(createConferenceTable(mats, -4.6, 20.3, 3.4, 1.4, 4, mats.wood, mats.chairBlk));
  for (let i = 0; i < 6; i++) beforeGroup.add(createCabinet(mats, -2.2 - i * 0.94, 17.8, 0));
  beforeGroup.add(createStandingAC(mats, -8.4, 22.1, Math.PI / 2));

  // TOP 6: 상생협력부 (Z=22.8 ~ 37.2)
  beforeGroup.add(createDeskUnit(mats, -2.5, 23.8, Math.PI / 2));
  beforeGroup.add(createPartition(mats, -3.2, 23.8, 1.6, Math.PI / 2, 0x3b6cb7, true));
  const safe = new THREE.Mesh(new THREE.BoxGeometry(0.72, 1.25, 0.62), mats.steelDark);
  safe.position.set(-2.0, 0.625, 23.2);
  beforeGroup.add(safe);

  [24.8, 28.4, 32.0].forEach((cz, rIdx) => {
    for (let i = 0; i < 3; i++) {
      const dx = -3.6 - i * 1.48;
      beforeGroup.add(
        createDeskUnit(mats, dx, cz - 0.42, Math.PI, { jacket: i === 1 && rIdx === 0 })
      );
      beforeGroup.add(createDeskUnit(mats, dx, cz + 0.42, 0, { jacket: i === 0 && rIdx === 2 }));
    }
    beforeGroup.add(createPartition(mats, -5.08, cz, 4.5, 0, 0x3b6cb7, true));
    beforeGroup.add(createCurvedHead(mats, -7.3, cz, Math.PI, true));
  });
  beforeGroup.add(createPartition(mats, -6.8, 35.0, 2.6, 0, 0x3b6cb7, true, 1.45));
  beforeGroup.add(createDeskUnit(mats, -6.8, 36.1, Math.PI));
  beforeGroup.add(createConferenceTable(mats, -3.6, 35.6, 2.4, 1.2, 3, mats.wood, mats.chairBlue));
  beforeGroup.add(createStandingAC(mats, -8.6, 24.8, Math.PI / 2));
  beforeGroup.add(createStandingAC(mats, -8.5, 36.5, Math.PI / 2));

  // TOP 7: 끝단 휴게/탕비실 (Z=37.2 ~ 42.8)
  const frE = new THREE.Mesh(new THREE.BoxGeometry(0.75, 1.82, 0.7), mats.steelDark);
  frE.position.set(-6.0, 0.91, 37.75);
  beforeGroup.add(frE);
  beforeGroup.add(createSofa(mats, -7.6, 41.6, 1.45, 0.85, Math.PI / 2, mats.darkWood));
  beforeGroup.add(
    createConferenceTable(mats, -3.6, 40.4, 1.8, 0.95, 2, mats.whiteApp, mats.chairBlue)
  );
  beforeGroup.add(createCabinet(mats, -8.4, 39.2, Math.PI / 2, 1.2, 1.85, 0.48, mats.oakPanel));

  // =========================================================================
  // BOTTOM-ROW ROOMS (Z = 0.0 ~ 42.8m, +X WING — FAITHFUL TO PHOTOS 1, 3, 4, 6!)
  // =========================================================================

  // BOTTOM 1: 여직원휴게실 (Z=0.0 ~ 4.6)
  const ondol = new THREE.Mesh(new THREE.BoxGeometry(3.8, 0.36, 4.1), mats.oakPanel);
  ondol.position.set(6.8, 0.18, 2.3);
  beforeGroup.add(ondol);
  const lowTable = new THREE.Mesh(new THREE.BoxGeometry(1.3, 0.3, 0.85), mats.darkWood);
  lowTable.position.set(6.7, 0.51, 2.3);
  beforeGroup.add(lowTable);
  for (let i = 0; i < 5; i++) {
    beforeGroup.add(
      createCabinet(mats, 1.9 + i * 0.56, 0.42, 0, 0.52, 1.82, 0.46, mats.cabinetBeige)
    );
  }

  // BOTTOM 3: Z=9.0m Wall Green Safety Board ("모두를 위한 안전") + Single Row of Numbered Steel Cabinets (Photo 6!)
  const safetyBoard = createSafetyBoardMesh(anisotropy, 2.35, 1.12);
  safetyBoard.position.set(5.2, 2.22, 9.11);
  beforeGroup.add(safetyBoard);

  for (let i = 0; i < 8; i++) {
    const cx = 2.1 + i * 0.88;
    beforeGroup.add(createCabinet(mats, cx, 9.34, 0, 0.84, 1.38, 0.45));
    const numTag = createSignMesh(`0${i + 1}`, 0.14, 0.1, '#f8fafc', '#1e293b', 42, anisotropy);
    numTag.position.set(cx - 0.28, 1.22, 9.58);
    beforeGroup.add(numTag);
  }
  [2.5, 4.3, 6.0, 7.8].forEach((px) => {
    beforeGroup.add(createPlant(mats, px, 9.34, 0.48, 1.38));
  });

  // BOTTOM 4: 동반성장부 4열 24석 — ALIGNED CLEANLY BETWEEN THE 6.1m STRUCTURAL COLUMNS!
  // Columns at Z = [12.75, 18.85, 24.95, 31.05, 37.15]
  // Desk Rows at Z = [11.15, 15.80, 21.90, 27.95] — ZERO column collisions, wide aisles around every column!
  const dongbanRowZs = [11.15, 15.8, 21.9, 27.95];
  dongbanRowZs.forEach((cz, rIdx) => {
    for (let i = 0; i < 3; i++) {
      const dx = 2.72 + i * 1.48;
      beforeGroup.add(
        createDeskUnit(mats, dx, cz - 0.42, Math.PI, { jacket: (i + rIdx) % 2 === 0 })
      );
      beforeGroup.add(createDeskUnit(mats, dx, cz + 0.42, 0, { jacket: (i + rIdx) % 3 === 0 }));
    }
    beforeGroup.add(createPartition(mats, 4.2, cz, 4.5, 0, 0x7eb0a5, true));
    beforeGroup.add(createCurvedHead(mats, 6.48, cz, 0, true));
  });

  // Blue "동반성장부" nameplate mounted on Row 4 teal partition end (Photos 3 & 4)
  const row4Badge = createSignMesh('동반성장부', 0.34, 0.12, '#1e3a8a', '#ffffff', 34, anisotropy);
  row4Badge.rotation.y = Math.PI / 2;
  row4Badge.position.set(6.55, 1.04, 27.95);
  beforeGroup.add(row4Badge);

  // Low Grey Fabric + Upper Clear Glass Corridor Partitions along X = +1.18m (Photos 1, 3, 4, 6)
  // Spanning cleanly between columns with open walking aisles at each column!
  [
    { z: 10.95, len: 2.15 },
    { z: 15.8, len: 3.15 },
    { z: 21.9, len: 3.15 },
    { z: 27.9, len: 2.75 },
  ].forEach((p) => {
    beforeGroup.add(createPartition(mats, 1.18, p.z, p.len, Math.PI / 2, 0x8d99ae, true, 1.38));
  });

  // ---- COLUMN 1 (Z=12.75m): Plain cream column + small printed schedule sheet (Photos 1 & 6) ----
  const col1Note = createSignMesh('업무 일정표', 0.24, 0.32, '#f8fafc', '#334155', 22, anisotropy);
  col1Note.rotation.y = Math.PI / 2;
  col1Note.position.set(1.815, 1.48, 12.75);
  beforeGroup.add(col1Note);

  // ---- COLUMN 2 (Z=18.85m): Wall-mounted Black TV + 12월/1월 Calendar + Whiteboard + FujiFilm Copier (Photos 1 & 6) ----
  beforeGroup.add(
    createWallTVDisplay(mats, 1.84, 2.52, 18.85, Math.PI / 2, 0.96, 0.56, {
      screenMat: mats.monitor,
    })
  );
  const col2Cal = createWallCalendarMesh('12', '1', anisotropy, 0.46, 0.76);
  col2Cal.rotation.y = Math.PI / 2;
  col2Cal.position.set(1.815, 1.76, 18.85);
  beforeGroup.add(col2Cal);

  const col2Board = createSignMesh(
    '부서 공통사항',
    0.48,
    0.34,
    '#f8fafc',
    '#0f172a',
    26,
    anisotropy
  );
  col2Board.rotation.y = Math.PI / 2;
  col2Board.position.set(1.818, 1.16, 18.85);
  beforeGroup.add(col2Board);

  // FujiFilm MFP Copier right beside Column 2 (+Z side of Col 2, Photo 1!)
  beforeGroup.add(createCopierMFP(mats, 2.15, 19.72, Math.PI / 2));

  // ---- COLUMN 3 (Z=24.95m): Wall-mounted Black TV + Round Wall Clock + Tall Plant + Robot Vacuum (Photos 3 & 4!) ----
  beforeGroup.add(
    createWallTVDisplay(mats, 1.84, 2.52, 24.95, Math.PI / 2, 0.96, 0.56, {
      screenMat: mats.monitor,
    })
  );
  const col3Clock = createWallClockMesh(anisotropy, 0.24);
  col3Clock.position.set(1.82, 1.92, 24.95);
  beforeGroup.add(col3Clock);

  // Tall indoor green plant in white ceramic pot right next to Column 3 (Photo 3)
  beforeGroup.add(createPlant(mats, 2.02, 24.3, 1.45, 0));

  // White robot vacuum + auto-empty docking tower right at base of Column 3 (Photos 3 & 4)
  beforeGroup.add(createRobotVacuumStation(mats, 2.0, 24.95));

  // ---- COLUMN 4 (Z=31.05m): Plain cream column + 12월 calendar sheet (Photo 4) ----
  const col4Cal = createWallCalendarMesh('12', '1', anisotropy, 0.34, 0.54);
  col4Cal.rotation.y = Math.PI / 2;
  col4Cal.position.set(1.815, 1.62, 31.05);
  beforeGroup.add(col4Cal);

  // Window-side standing ACs & coat racks along X=+8.4m
  beforeGroup.add(createStandingAC(mats, 8.4, 15.8, -Math.PI / 2));
  beforeGroup.add(createStandingAC(mats, 8.4, 23.4, -Math.PI / 2));
  [13.4, 19.8, 26.8].forEach((cz) => beforeGroup.add(createCoatRack(mats, 8.3, cz, Math.PI / 2)));

  // BOTTOM 5: 부서장석 & 내부회의 (Z=29.6 ~ 32.0m) + Tall "월중행사" Partition + Z=32.0m White Wall Plaques (Photo 4!)
  // Tall grey fabric + upper glass partition separating Row 4 from 부서장석 (Z=29.85m, Photo 4)
  beforeGroup.add(createPartition(mats, 3.85, 29.85, 4.4, 0, 0x8d99ae, true, 1.76));
  const monthlyBoard = createSignMesh(
    '월 중 행 사',
    0.72,
    0.34,
    '#f8fafc',
    '#1e3a8a',
    34,
    anisotropy
  );
  monthlyBoard.rotation.y = Math.PI;
  monthlyBoard.position.set(3.2, 1.24, 29.8);
  beforeGroup.add(monthlyBoard);

  // Z=32.0m White Wall (-Z side facing 동반성장부): 2 Vertical Calendars + 핵심가치 & 사훈 Framed Plaques (Photo 4!)
  const wallCal1 = createWallCalendarMesh('12', '1', anisotropy, 0.42, 0.72);
  wallCal1.rotation.y = Math.PI;
  wallCal1.position.set(7.35, 1.72, 31.9);
  beforeGroup.add(wallCal1);

  const wallCal2 = createWallCalendarMesh('2', '3', anisotropy, 0.42, 0.72);
  wallCal2.rotation.y = Math.PI;
  wallCal2.position.set(6.75, 1.72, 31.9);
  beforeGroup.add(wallCal2);

  const coreValues = createSignMesh('핵 심 가 치', 0.48, 0.62, '#f8fafc', '#1e293b', 30, anisotropy);
  coreValues.rotation.y = Math.PI;
  coreValues.position.set(5.45, 2.05, 31.9);
  beforeGroup.add(coreValues);

  const sahunWall = createSignMesh('사훈 · 근면검소친애', 0.48, 0.62, '#f8fafc', '#1e293b', 24, anisotropy);
  sahunWall.rotation.y = Math.PI;
  sahunWall.position.set(4.85, 2.05, 31.9);
  beforeGroup.add(sahunWall);

  beforeGroup.add(
    createConferenceTable(mats, 3.4, 30.9, 2.4, 0.95, 2, mats.whiteApp, mats.chairBlue)
  );
  beforeGroup.add(createDeskUnit(mats, 7.2, 30.9, Math.PI));
  beforeGroup.add(createCabinet(mats, 8.3, 31.4, Math.PI, 1.1, 0.82, 0.48, mats.oakPanel));
  beforeGroup.add(createStandingAC(mats, 8.4, 28.4, -Math.PI / 2));

  // BOTTOM 7: 끝단 상담/회의실 (Z=37.5 ~ 42.8) — Lower Oak Wainscoting visible through open left vestibule door (Photo 5!)
  const endWainscotZ1 = new THREE.Mesh(new THREE.BoxGeometry(7.6, 1.02, 0.04), mats.oakPanel);
  endWainscotZ1.position.set(5.05, 0.51, 37.62);
  beforeGroup.add(endWainscotZ1);
  const endWainscotZ2 = new THREE.Mesh(new THREE.BoxGeometry(7.6, 1.02, 0.04), mats.oakPanel);
  endWainscotZ2.position.set(5.05, 0.51, 42.66);
  beforeGroup.add(endWainscotZ2);

  beforeGroup.add(createConferenceTable(mats, 4.8, 40.1, 2.8, 1.15, 3, mats.wood, mats.chairTeal));
  beforeGroup.add(createCabinet(mats, 8.4, 41.6, -Math.PI / 2, 0.95, 1.85, 0.5, mats.oakPanel));
  [38.3, 39.2, 40.1].forEach((fz) => {
    const fan = new THREE.Mesh(new THREE.BoxGeometry(0.08, 0.34, 0.34), mats.whiteApp);
    fan.position.set(8.86, 1.15, fz);
    beforeGroup.add(fan);
  });
}
