import * as THREE from 'three';
import {
  BUILDING_SPEC,
  PLAN_LAYOUT_SPECS,
  ROOM_NAMING_THEMES,
  SECURITY_GATE_Z,
} from '../data/floorPlanData';
import type { NamingTheme, PlanLayoutSpec, RoomNamingRole, SceneMode } from '../types/simulator';
import type { MaterialLibrary } from './materials';
import type { ProceduralTextures } from './textures';
import { applyMetricBrickUVs, createSignMesh } from './textures';
import {
  createAcousticPhoneBooth,
  createArcFloorLamp,
  createBoutiqueDisplayVitrine,
  createCabinet,
  createCeilingCassetteAC,
  createCoatRack,
  createConferenceTable,
  createCopierMFP,
  createDesignerLoungeArmchair,
  createErgonomicChair,
  createLibraryBookshelfDivider,
  createLivingMossWall,
  createLuxuryMarbleSideTable,
  createModernCurvedHead,
  createModernDeskUnit,
  createModernPartition,
  createOfficeSafe,
  createPlant,
  createPresenterPodium,
  createRookieDeliveryRobot,
  createSamsungFlipEasel,
  createSamsungGlassAgilePod,
  createShredder,
  createSmartAirPurifierTower,
  createSmartWayfindingKiosk,
  createSofa,
  createWallGlassWhiteboard,
  createWallTVDisplay,
  createWaterPurifier,
} from './furniture';
import type { CafeInteriorTheme } from './mezzanineBuilder';

type RemodelPlanId = Exclude<SceneMode, 'before'>;

export interface RemodelBuildContext {
  mats: MaterialLibrary;
  tex: ProceduralTextures;
  anisotropy: number;
  initialNamingTheme: NamingTheme;
}

export interface PlanInteriorPaletteSpec {
  id: RemodelPlanId;
  paletteName: string;
  finishSummary: string;
  corridorStyle:
    | 'gallery'
    | 'nordic'
    | 'naver'
    | 'samsung'
    | 'boutique'
    | 'maritime'
    | 'japandi'
    | 'loft';
  upperWallHex: number;
  lowerWainscotHex: number;
  accentWallHex: number;
  moldingBaseHex: number;
  moldingTrimHex: number;
  dongbanFeltHex: number;
  sangsaengFeltHex: number;
  floorTintHex: number;
  baffleHex: number;
  ledGlowHex: number;
  deskTopHex: number;
  deskFrameHex: number;
  sofaFabricHex: number;
  sofaPillowHex: number;
  cafeTheme: CafeInteriorTheme;
}

export const PLAN_INTERIOR_PALETTES: Record<RemodelPlanId, PlanInteriorPaletteSpec> = {
  plan1: {
    id: 'plan1',
    paletteName: '갤러리 화이트 · 샴페인 몰딩',
    finishSummary: '웜화이트 실크도배 · 샴페인 브라스 코퍼 천장 · 갤러리 웨인스코팅 · 어쿠스틱 클라우드',
    corridorStyle: 'gallery',
    upperWallHex: 0xf6f5f2,
    lowerWainscotHex: 0xddd7cd,
    accentWallHex: 0x2c3644,
    moldingBaseHex: 0x1e242d,
    moldingTrimHex: 0xc5a880,
    dongbanFeltHex: 0x45706e,
    sangsaengFeltHex: 0x425b7e,
    floorTintHex: 0xffffff,
    baffleHex: 0xc99a69,
    ledGlowHex: 0xfff5dc,
    deskTopHex: 0xf4f0e8,
    deskFrameHex: 0x334155,
    sofaFabricHex: 0x3b4452,
    sofaPillowHex: 0xf1e8d8,
    cafeTheme: {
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
    },
  },
  plan2: {
    id: 'plan2',
    paletteName: '노르딕 쿨그레이 · 자작 아치 파빌리온',
    finishSummary: '노르딕 자작나무 리듬 아치 · 마그네틱 트랙 스포트 · 미스트 슬레이트 · 딥네이비 어쿠스틱 펠트',
    corridorStyle: 'nordic',
    upperWallHex: 0xedf1f6,
    lowerWainscotHex: 0xcad3de,
    accentWallHex: 0x1b3456,
    moldingBaseHex: 0x141923,
    moldingTrimHex: 0x94a3b8,
    dongbanFeltHex: 0x2f4b6e,
    sangsaengFeltHex: 0x3b485b,
    floorTintHex: 0xf4f8fc,
    baffleHex: 0xb09880,
    ledGlowHex: 0xf8fafc,
    deskTopHex: 0xf6f8fb,
    deskFrameHex: 0x334155,
    sofaFabricHex: 0x2d3b4e,
    sofaPillowHex: 0xe2e8f0,
    cafeTheme: {
      style: 'nordic',
      counterHex: 0x2d3c52,
      counterTopHex: 0xf8fafc,
      timberHex: 0xcab292,
      accentHex: 0x94a3b8,
      frameHex: 0x141923,
      beanbagPalette: [
        [0x334e68, 0xe2e8f0],
        [0x64748b, 0xf8fafc],
        [0x486581, 0xd9e2ec],
        [0x243b53, 0xf0f4f8],
      ],
    },
  },
  plan3: {
    id: 'plan3',
    paletteName: '네이버 1784 · 노출콘크리트 & 바이오필릭',
    finishSummary: '송판 노출콘크리트 · 자작나무 · 리빙 모스월 · 루키 자율배송 로봇 · 1인 폰부스 & 라이브러리',
    corridorStyle: 'naver',
    upperWallHex: 0xdcded9,
    lowerWainscotHex: 0xe2d4be,
    accentWallHex: 0x242926,
    moldingBaseHex: 0x161918,
    moldingTrimHex: 0x9ca69f,
    dongbanFeltHex: 0x3a5248,
    sangsaengFeltHex: 0x4b5852,
    floorTintHex: 0xf1f2ef,
    baffleHex: 0x222624,
    ledGlowHex: 0xfff8e6,
    deskTopHex: 0xe6d7c1,
    deskFrameHex: 0x1e2220,
    sofaFabricHex: 0x4b5751,
    sofaPillowHex: 0xf2ebe0,
    cafeTheme: {
      style: 'naver',
      counterHex: 0xcfc4b4,
      counterTopHex: 0xf4f3ef,
      timberHex: 0xd9c2a2,
      accentHex: 0x2e6b4e,
      frameHex: 0x171a19,
      beanbagPalette: [
        [0x485e53, 0xf4efe6],
        [0x607368, 0xe9e4d9],
        [0xc9b89f, 0x222c27],
        [0x3e4e47, 0xf5f0e6],
        [0x748573, 0xf8f4ec],
        [0x4a5557, 0xe8dfd1],
      ],
    },
  },
  plan4: {
    id: 'plan4',
    paletteName: '삼성 R&D · 미니멀 펄화이트 & 로열블루',
    finishSummary: '무광 펄화이트 · 브러시드 알루미늄 · 삼성 로열블루 아이덴티티 · 삼성 플립 프로 & 애자일 포드',
    corridorStyle: 'samsung',
    upperWallHex: 0xf8fafc,
    lowerWainscotHex: 0xe6ebf2,
    accentWallHex: 0x24344d,
    moldingBaseHex: 0xcbd5e1,
    moldingTrimHex: 0xe2e8f0,
    dongbanFeltHex: 0x3b4d68,
    sangsaengFeltHex: 0x4c5a6e,
    floorTintHex: 0xf9fbfd,
    baffleHex: 0xe2e8f0,
    ledGlowHex: 0xf8fafc,
    deskTopHex: 0xfafbfd,
    deskFrameHex: 0xb8c4d4,
    sofaFabricHex: 0x2f3b4c,
    sofaPillowHex: 0xe5ebf2,
    cafeTheme: {
      style: 'samsung',
      counterHex: 0xf1f5f9,
      counterTopHex: 0xffffff,
      timberHex: 0xdbe2ea,
      accentHex: 0x1428a0,
      frameHex: 0xcbd5e1,
      beanbagPalette: [
        [0x334155, 0xf1f5f9],
        [0x475569, 0xe2e8f0],
        [0x1e293b, 0xf8fafc],
        [0x64748b, 0xf1f5f9],
        [0x1428a0, 0xf1f5f9],
        [0x273549, 0xe2e8f0],
      ],
    },
  },
  plan5: {
    id: 'plan5',
    paletteName: '글로벌 부티크 · 트래버틴 & 헤링본 라운지',
    finishSummary: '헤링본 원목 마루 · 이탈리아 트래버틴 아치 · 샴페인브라스 샹들리에 · 아크 플로어램프 · 유리 비트리네',
    corridorStyle: 'boutique',
    upperWallHex: 0xf4eee5,
    lowerWainscotHex: 0xd9cbb8,
    accentWallHex: 0x2e231c,
    moldingBaseHex: 0x261e18,
    moldingTrimHex: 0xd4ad6a,
    dongbanFeltHex: 0x5c6957,
    sangsaengFeltHex: 0x6d5f53,
    floorTintHex: 0xfaf5ed,
    baffleHex: 0x543c2c,
    ledGlowHex: 0xfde8a9,
    deskTopHex: 0xdac6ac,
    deskFrameHex: 0x322821,
    sofaFabricHex: 0x5a4638,
    sofaPillowHex: 0xf7f1e6,
    cafeTheme: {
      style: 'boutique',
      counterHex: 0x35271d,
      counterTopHex: 0xebe0d0,
      timberHex: 0x8a6042,
      accentHex: 0xd4ad6a,
      frameHex: 0x261e18,
      beanbagPalette: [
        [0x7c583f, 0xf6efe4],
        [0x5c6b57, 0xf2e8d8],
        [0xa68a64, 0x2c221b],
        [0x6b5b4f, 0xf5ede0],
      ],
    },
  },
  plan6: {
    id: 'plan6',
    paletteName: '마리타임 오션 브리지 · 요트 티크 & 딥네이비',
    finishSummary: '버마 티크 갑판 마루 · 딥 오션 네이비 웨인스코팅 · 새틴 브론즈 몰딩 · 선체 아치 리브 · 황동 마린 스콘스',
    corridorStyle: 'maritime',
    upperWallHex: 0xf3f6fa,
    lowerWainscotHex: 0x1b3456,
    accentWallHex: 0x122640,
    moldingBaseHex: 0x14243b,
    moldingTrimHex: 0xb68d52,
    dongbanFeltHex: 0x264e70,
    sangsaengFeltHex: 0x355c7d,
    floorTintHex: 0xffffff,
    baffleHex: 0x9c6637,
    ledGlowHex: 0xfff3d4,
    deskTopHex: 0xf2ede4,
    deskFrameHex: 0x1b304d,
    sofaFabricHex: 0x1d3b5e,
    sofaPillowHex: 0xf1e6d0,
    cafeTheme: {
      style: 'maritime',
      counterHex: 0x18304f,
      counterTopHex: 0xeaf0f6,
      timberHex: 0xa46c3b,
      accentHex: 0xb68d52,
      frameHex: 0x14243b,
      beanbagPalette: [
        [0x1e3a5f, 0xf3e8d2],
        [0x2b547e, 0xf8fafc],
        [0x8c5a32, 0xf5efe6],
        [0x334e68, 0xe8d5b7],
        [0xb68d52, 0x102a43],
        [0x486581, 0xede0cc],
      ],
    },
  },
  plan7: {
    id: 'plan7',
    paletteName: '자펜디 젠 아틀리에 · 라임워시 & 내추럴 애쉬',
    finishSummary: '샌드 라임워시 미장 · 내추럴 애쉬 마루 · 한지 쇼지 광천정 · 바살트 스톤 플랜터 · 로우 젠 라운지',
    corridorStyle: 'japandi',
    upperWallHex: 0xefe7da,
    lowerWainscotHex: 0xd9cbb6,
    accentWallHex: 0x322f2a,
    moldingBaseHex: 0x252320,
    moldingTrimHex: 0x9c8264,
    dongbanFeltHex: 0x6b705c,
    sangsaengFeltHex: 0x7c7465,
    floorTintHex: 0xf6f0e6,
    baffleHex: 0xcab89e,
    ledGlowHex: 0xfff1d2,
    deskTopHex: 0xeadfce,
    deskFrameHex: 0x2e2b27,
    sofaFabricHex: 0xcfc2ae,
    sofaPillowHex: 0x5c604e,
    cafeTheme: {
      style: 'japandi',
      counterHex: 0xd7c7b0,
      counterTopHex: 0x2d2b28,
      timberHex: 0xc8b498,
      accentHex: 0x9c8264,
      frameHex: 0x252320,
      beanbagPalette: [
        [0x6b705c, 0xf3eadc],
        [0xb7a996, 0x272521],
        [0x8b7e6b, 0xf5efe6],
        [0x4a4e42, 0xe8dfd1],
      ],
    },
  },
  plan8: {
    id: 'plan8',
    paletteName: '성수·소호 로프트 · 테라코타 브릭 & 코냑 레더',
    finishSummary: '워시드 테라코타 브릭월 · 마이크로시멘트 마루 · 블랙 스틸 트러스 · 코냑 새들레더 소파 · 스틸 라이브러리',
    corridorStyle: 'loft',
    upperWallHex: 0xe6dfd7,
    lowerWainscotHex: 0x3c3834,
    accentWallHex: 0x2b2623,
    moldingBaseHex: 0x1b1918,
    moldingTrimHex: 0xb2734d,
    dongbanFeltHex: 0x4f4944,
    sangsaengFeltHex: 0x5e4a3d,
    floorTintHex: 0xe8e4de,
    baffleHex: 0x3b2c23,
    ledGlowHex: 0xffe4b3,
    deskTopHex: 0xb0845c,
    deskFrameHex: 0x1e1c1a,
    sofaFabricHex: 0x8f4e2a,
    sofaPillowHex: 0xeae0d3,
    cafeTheme: {
      style: 'loft',
      counterHex: 0x3b2c23,
      counterTopHex: 0x5a5752,
      timberHex: 0x7c5338,
      accentHex: 0xb2734d,
      frameHex: 0x1b1918,
      beanbagPalette: [
        [0x8f4e2a, 0xf2e8dc],
        [0x3d3935, 0xe8dfd3],
        [0x6e4229, 0xf5ede0],
        [0x544b43, 0xf0e6d8],
        [0xa8643c, 0x1e1b18],
        [0x4a4642, 0xede2d4],
      ],
    },
  },
};

interface PlanMaterials {
  spec: PlanInteriorPaletteSpec;
  upperWall: THREE.MeshStandardMaterial;
  lowerWainscot: THREE.MeshStandardMaterial;
  accentWall: THREE.MeshStandardMaterial;
  moldingBase: THREE.MeshStandardMaterial;
  moldingTrim: THREE.MeshStandardMaterial;
  dongbanFelt: THREE.MeshStandardMaterial;
  sangsaengFelt: THREE.MeshStandardMaterial;
  baffleMat: THREE.MeshStandardMaterial;
  ledGlowMat: THREE.MeshBasicMaterial;
  deskTop: THREE.MeshStandardMaterial;
  deskFrame: THREE.MeshStandardMaterial;
  sofaFabric: THREE.MeshStandardMaterial;
  sofaPillow: THREE.MeshStandardMaterial;
}

function createPlanMaterials(planId: RemodelPlanId, mats: MaterialLibrary): PlanMaterials {
  const spec = PLAN_INTERIOR_PALETTES[planId];
  // Genuine architectural material maps: exposed board-formed concrete for Naver 1784,
  // brushed anodized titanium cladding for Samsung R&D, veined Italian travertine for Boutique!
  const upperWall =
    spec.corridorStyle === 'naver'
      ? new THREE.MeshStandardMaterial({
          map: mats.concreteArchitectural.map,
          color: 0xf2f3f0,
          roughness: 0.88,
          metalness: 0.03,
        })
      : spec.corridorStyle === 'japandi'
      ? new THREE.MeshStandardMaterial({
          map: mats.limewashMat.map,
          color: 0xfaf5ec,
          roughness: 0.88,
          metalness: 0.01,
        })
      : spec.corridorStyle === 'loft'
      ? new THREE.MeshStandardMaterial({
          map: mats.loftBrickMat.map,
          color: 0xf4ebe2,
          roughness: 0.86,
          metalness: 0.03,
        })
      : new THREE.MeshStandardMaterial({
          color: spec.upperWallHex,
          roughness: spec.corridorStyle === 'samsung' ? 0.68 : 0.84,
          metalness: spec.corridorStyle === 'samsung' ? 0.04 : 0.01,
        });
  upperWall.userData.isFadeableWall = true;

  const lowerWainscot =
    spec.corridorStyle === 'samsung'
      ? new THREE.MeshStandardMaterial({
          map: mats.brushedTitaniumMat.map,
          color: 0xe6ecf4,
          roughness: 0.34,
          metalness: 0.62,
        })
      : spec.corridorStyle === 'boutique'
      ? new THREE.MeshStandardMaterial({
          map: mats.travertineMarble.map,
          color: 0xf2e8da,
          roughness: 0.56,
          metalness: 0.04,
        })
      : spec.corridorStyle === 'japandi'
      ? new THREE.MeshStandardMaterial({
          map: mats.ashWoodMat.map,
          color: 0xeae0cf,
          roughness: 0.6,
          metalness: 0.02,
        })
      : new THREE.MeshStandardMaterial({
          color: spec.lowerWainscotHex,
          roughness: spec.corridorStyle === 'maritime' ? 0.56 : 0.78,
          metalness: spec.corridorStyle === 'loft' ? 0.14 : 0.02,
        });
  lowerWainscot.userData.isFadeableWall = true;

  const accentWall = new THREE.MeshStandardMaterial({
    color: spec.accentWallHex,
    roughness: spec.corridorStyle === 'samsung' ? 0.48 : 0.82,
    metalness: spec.corridorStyle === 'samsung' ? 0.32 : 0.06,
  });
  accentWall.userData.isFadeableWall = true;

  const moldingBase = new THREE.MeshStandardMaterial({
    color: spec.moldingBaseHex,
    roughness: 0.34,
    metalness: 0.52,
  });

  const moldingTrim = new THREE.MeshPhysicalMaterial({
    color: spec.moldingTrimHex,
    roughness: spec.corridorStyle === 'boutique' ? 0.2 : 0.24,
    metalness: spec.corridorStyle === 'boutique' ? 0.86 : 0.78,
    anisotropy: 0.65,
    clearcoat: 0.28,
    clearcoatRoughness: 0.18,
  });

  const dongbanFelt = new THREE.MeshPhysicalMaterial({
    color: spec.dongbanFeltHex,
    roughness: 0.9,
    metalness: 0.02,
    sheen: 0.48,
    sheenRoughness: 0.85,
  });

  const sangsaengFelt = new THREE.MeshPhysicalMaterial({
    color: spec.sangsaengFeltHex,
    roughness: 0.9,
    metalness: 0.02,
    sheen: 0.48,
    sheenRoughness: 0.85,
  });

  const baffleMat = new THREE.MeshStandardMaterial({
    color: spec.baffleHex,
    roughness: spec.corridorStyle === 'samsung' ? 0.26 : 0.48,
    metalness: spec.corridorStyle === 'samsung' ? 0.62 : 0.06,
  });

  const ledGlowMat = new THREE.MeshBasicMaterial({
    color: spec.ledGlowHex,
  });

  const deskTop = new THREE.MeshPhysicalMaterial({
    color: spec.deskTopHex,
    roughness: 0.36,
    metalness: 0.04,
    clearcoat: 0.25,
    clearcoatRoughness: 0.28,
  });

  const deskFrame = new THREE.MeshStandardMaterial({
    color: spec.deskFrameHex,
    roughness: 0.32,
    metalness: 0.62,
  });

  const sofaFabric = new THREE.MeshPhysicalMaterial({
    color: spec.sofaFabricHex,
    roughness: spec.corridorStyle === 'loft' ? 0.44 : 0.88,
    metalness: 0.03,
    clearcoat: spec.corridorStyle === 'loft' ? 0.22 : 0.0,
    clearcoatRoughness: 0.36,
    sheen: spec.corridorStyle === 'loft' ? 0.28 : 0.52,
    sheenRoughness: 0.82,
  });

  const sofaPillow = new THREE.MeshPhysicalMaterial({
    color: spec.sofaPillowHex,
    roughness: 0.86,
    metalness: 0.02,
    sheen: 0.48,
    sheenRoughness: 0.85,
  });

  return {
    spec,
    upperWall,
    lowerWainscot,
    accentWall,
    moldingBase,
    moldingTrim,
    dongbanFelt,
    sangsaengFelt,
    baffleMat,
    ledGlowMat,
    deskTop,
    deskFrame,
    sofaFabric,
    sofaPillow,
  };
}

/**
 * Architectural Full-Height Glass Partition Wall along Z with precision hardware,
 * illuminated booking tablet, and dynamic 3D room signboard (`userData.namingRole`).
 */
function addGlassWallWithDoorAlongZ(
  parent: THREE.Group,
  mats: MaterialLibrary,
  pm: PlanMaterials,
  x: number,
  z1: number,
  z2: number,
  doorCenterZ: number,
  doorW: number,
  signText?: string,
  signFacingDir: 1 | -1 = 1,
  anisotropy = 4,
  opts: {
    hasBookingPad?: boolean;
    accentColor?: number;
    fullClear?: boolean;
    namingRole?: RoomNamingRole;
    signBg?: string;
    signFg?: string;
  } = {}
) {
  const len = z2 - z1;
  const midZ = (z1 + z2) / 2;

  const trackTop = new THREE.Mesh(new THREE.BoxGeometry(0.095, 0.11, len), pm.moldingBase);
  trackTop.position.set(x, 3.945, midZ);
  parent.add(trackTop);

  const trackBot = new THREE.Mesh(new THREE.BoxGeometry(0.085, 0.065, len), pm.moldingBase);
  trackBot.position.set(x, 0.0325, midZ);
  parent.add(trackBot);

  const doorZ1 = Math.max(z1 + 0.25, doorCenterZ - doorW / 2);
  const doorZ2 = Math.min(z2 - 0.25, doorCenterZ + doorW / 2);

  const addGlassSpan = (spanStart: number, spanEnd: number) => {
    const l = spanEnd - spanStart;
    if (l <= 0.1) return;
    const cz = spanStart + l / 2;

    const clearPane = new THREE.Mesh(new THREE.BoxGeometry(0.036, 3.86, l), mats.glassClear);
    clearPane.position.set(x, 1.97, cz);
    parent.add(clearPane);

    if (!opts.fullClear) {
      const frostBand = new THREE.Mesh(
        new THREE.BoxGeometry(0.042, 0.72, l - 0.02),
        mats.glassFrosted
      );
      frostBand.position.set(x, 1.42, cz);
      parent.add(frostBand);
    }
  };

  addGlassSpan(z1, doorZ1);
  addGlassSpan(doorZ2, z2);

  const actualDoorW = Math.max(0.8, doorZ2 - doorZ1);
  const doorMidZ = (doorZ1 + doorZ2) / 2;

  const transom = new THREE.Mesh(new THREE.BoxGeometry(0.036, 1.66, actualDoorW), mats.glassClear);
  transom.position.set(x, 3.06, doorMidZ);
  parent.add(transom);

  const doorHeader = new THREE.Mesh(new THREE.BoxGeometry(0.09, 0.06, actualDoorW), pm.moldingBase);
  doorHeader.position.set(x, 2.22, doorMidZ);
  parent.add(doorHeader);

  [doorZ1, doorZ2].forEach((mz) => {
    const jamb = new THREE.Mesh(new THREE.BoxGeometry(0.085, 3.9, 0.052), pm.moldingBase);
    jamb.position.set(x, 1.96, mz);
    parent.add(jamb);
  });

  const doorLeaf = new THREE.Mesh(
    new THREE.BoxGeometry(0.028, 2.12, actualDoorW - 0.08),
    mats.glassClear
  );
  doorLeaf.position.set(x, 1.12, doorMidZ);
  parent.add(doorLeaf);

  [0.09, 2.13].forEach((py) => {
    const patch = new THREE.Mesh(new THREE.BoxGeometry(0.056, 0.065, 0.16), mats.chrome);
    patch.position.set(x, py, doorZ1 + 0.1);
    parent.add(patch);
  });
  const floorPivot = new THREE.Mesh(new THREE.BoxGeometry(0.14, 0.01, 0.24), mats.chrome);
  floorPivot.position.set(x, 0.012, doorZ1 + 0.11);
  parent.add(floorPivot);

  [-1, 1].forEach((hSide) => {
    const handle = new THREE.Mesh(
      new THREE.CylinderGeometry(0.015, 0.015, 0.72, 10),
      pm.moldingTrim
    );
    handle.position.set(x + hSide * 0.054, 1.15, doorZ2 - 0.15);
    parent.add(handle);

    [0.86, 1.44].forEach((sy) => {
      const standoff = new THREE.Mesh(
        new THREE.CylinderGeometry(0.011, 0.011, 0.052, 8),
        pm.moldingTrim
      );
      standoff.rotation.z = Math.PI / 2;
      standoff.position.set(x + hSide * 0.028, sy, doorZ2 - 0.15);
      parent.add(standoff);
    });
  });

  const style = pm.spec.corridorStyle;
  const pierLen = Math.min(0.54, len * 0.14);
  const pierMat =
    style === 'boutique'
      ? mats.travertineMarble
      : style === 'samsung'
      ? mats.brushedTitaniumMat
      : style === 'naver'
      ? mats.concreteArchitectural
      : style === 'nordic' || style === 'japandi'
      ? pm.baffleMat
      : style === 'maritime'
      ? mats.teakDeckMat
      : style === 'loft'
      ? mats.loftBrickMat
      : mats.wallTechWoodFadeable;
  const pier = new THREE.Mesh(
    new THREE.BoxGeometry(0.13, 3.88, pierLen),
    pierMat
  );
  pier.position.set(x, 1.96, z1 + pierLen / 2);
  parent.add(pier);

  const pierTrim = new THREE.Mesh(new THREE.BoxGeometry(0.138, 3.82, 0.022), pm.moldingTrim);
  pierTrim.position.set(x, 1.95, z1 + pierLen);
  parent.add(pierTrim);

  // Flush metallic/stone floor threshold strip across glass doorway
  const threshold = new THREE.Mesh(
    new THREE.BoxGeometry(0.14, 0.01, actualDoorW),
    style === 'boutique' ? mats.travertineMarble : pm.moldingTrim
  );
  threshold.position.set(x, 0.011, doorMidZ);
  parent.add(threshold);

  for (let mz = z1; mz <= z2; mz += 2.0) {
    if (mz > doorZ1 + 0.1 && mz < doorZ2 - 0.1) continue;
    const mul = new THREE.Mesh(new THREE.BoxGeometry(0.062, 3.9, 0.038), pm.moldingBase);
    mul.position.set(x, 1.96, mz);
    parent.add(mul);
  }

  if (opts.hasBookingPad) {
    const padZ = doorZ1 > z1 + 0.35 ? doorZ1 - 0.18 : doorZ2 + 0.18;
    const padBody = new THREE.Mesh(new THREE.BoxGeometry(0.032, 0.24, 0.32), pm.moldingBase);
    padBody.position.set(x + signFacingDir * 0.05, 1.45, padZ);
    parent.add(padBody);

    const padScreen = new THREE.Mesh(
      new THREE.BoxGeometry(0.015, 0.18, 0.26),
      new THREE.MeshBasicMaterial({ color: opts.accentColor ?? 0x38bdf8 })
    );
    padScreen.position.set(x + signFacingDir * 0.068, 1.45, padZ);
    parent.add(padScreen);
  }

  if (signText) {
    const themeSignColors: Record<PlanInteriorPaletteSpec['corridorStyle'], [string, string]> = {
      gallery: ['#1e242d', '#f5e8d0'],
      nordic: ['#1b2a3f', '#e2e8f0'],
      naver: ['#1b2922', '#dcfce7'],
      samsung: ['#1428a0', '#ffffff'],
      boutique: ['#2c2018', '#f3d49b'],
      maritime: ['#0c2340', '#fde68a'],
      japandi: ['#272521', '#f3eadc'],
      loft: ['#231b17', '#fbbf24'],
    };
    const [defaultBg, defaultFg] = themeSignColors[style];
    const sign = createSignMesh(
      signText,
      Math.min(1.52, len - 0.3),
      0.24,
      opts.signBg ?? defaultBg,
      opts.signFg ?? defaultFg,
      25,
      anisotropy
    );
    sign.rotation.y = signFacingDir === 1 ? Math.PI / 2 : -Math.PI / 2;
    sign.position.set(x + signFacingDir * 0.075, 2.48, doorMidZ);
    if (opts.namingRole) {
      sign.userData.namingRole = opts.namingRole;
    }
    parent.add(sign);
  }
}

/**
 * Full-Height Panoramic Glass Cafe Storefront along Corridor Z (X = +1.10m, Y = 0 ~ 4.0m 통유리)
 * with grand double-leaf clear glass entrance doors, paired champagne-brass handles,
 * structural column clearance, and dynamic illuminated cafe signboard.
 */
function addCafeFullGlassStorefrontAlongZ(
  parent: THREE.Group,
  mats: MaterialLibrary,
  pm: PlanMaterials,
  x: number,
  z1: number,
  z2: number,
  doorCenterZ: number,
  doorW: number,
  signText: string,
  anisotropy = 4
) {
  const len = z2 - z1;
  const midZ = (z1 + z2) / 2;

  // Slim matte-black ceiling & floor curtain-wall tracks + champagne-brass top reveal
  const trackTop = new THREE.Mesh(new THREE.BoxGeometry(0.095, 0.11, len), pm.moldingBase);
  trackTop.position.set(x, 3.945, midZ);
  parent.add(trackTop);

  const topTrim = new THREE.Mesh(new THREE.BoxGeometry(0.102, 0.018, len), pm.moldingTrim);
  topTrim.position.set(x, 3.885, midZ);
  parent.add(topTrim);

  const trackBot = new THREE.Mesh(new THREE.BoxGeometry(0.085, 0.06, len), pm.moldingBase);
  trackBot.position.set(x, 0.03, midZ);
  parent.add(trackBot);

  const doorZ1 = Math.max(z1 + 0.35, doorCenterZ - doorW / 2);
  const doorZ2 = Math.min(z2 - 0.35, doorCenterZ + doorW / 2);
  const actualDoorW = Math.max(1.2, doorZ2 - doorZ1);
  const doorMidZ = (doorZ1 + doorZ2) / 2;

  // Add crystal-clear full-height glass spans cleanly framed around any structural columns (Z=12.75m)
  const addSinglePane = (a: number, b: number) => {
    const l = b - a;
    if (l <= 0.1) return;
    const cz = (a + b) / 2;
    const pane = new THREE.Mesh(new THREE.BoxGeometry(0.034, 3.86, l), mats.glassClear);
    pane.position.set(x, 1.97, cz);
    parent.add(pane);

    // Subtle horizontal mezzanine-level transom bar for crisp storefront proportions
    const bar = new THREE.Mesh(new THREE.BoxGeometry(0.062, 0.04, l), pm.moldingBase);
    bar.position.set(x, 2.57, cz);
    parent.add(bar);
  };

  const addClearGlassSpan = (spanA: number, spanB: number) => {
    let cursor = spanA;
    for (const colZ of BUILDING_SPEC.columnPositionsZ) {
      const colStart = colZ - 0.37;
      const colEnd = colZ + 0.37;
      if (colEnd <= cursor || colStart >= spanB) continue;
      if (colStart > cursor + 0.1) {
        addSinglePane(cursor, colStart);
      }
      cursor = Math.max(cursor, colEnd);
    }
    if (spanB > cursor + 0.1) {
      addSinglePane(cursor, spanB);
    }
  };

  addClearGlassSpan(z1, doorZ1);
  addClearGlassSpan(doorZ2, z2);

  // Full-height clear glass transom above the double-leaf glass cafe doors
  const doorTransom = new THREE.Mesh(
    new THREE.BoxGeometry(0.034, 1.62, actualDoorW),
    mats.glassClear
  );
  doorTransom.position.set(x, 3.09, doorMidZ);
  parent.add(doorTransom);

  // Sleek matte-black door portal frame + warm downward welcome LED strip
  const doorHeader = new THREE.Mesh(
    new THREE.BoxGeometry(0.1, 0.062, actualDoorW + 0.08),
    pm.moldingBase
  );
  doorHeader.position.set(x, 2.26, doorMidZ);
  parent.add(doorHeader);

  const doorWelcomeLed = new THREE.Mesh(
    new THREE.BoxGeometry(0.036, 0.014, actualDoorW - 0.1),
    mats.warmLedGlow
  );
  doorWelcomeLed.position.set(x, 2.222, doorMidZ);
  parent.add(doorWelcomeLed);

  [doorZ1, doorZ2].forEach((jz) => {
    const jamb = new THREE.Mesh(new THREE.BoxGeometry(0.088, 3.9, 0.052), pm.moldingBase);
    jamb.position.set(x, 1.96, jz);
    parent.add(jamb);
  });

  // Grand Double-Leaf Frameless Clear Glass Doors (2 symmetrical leaves with subtle center seam)
  const leafW = actualDoorW / 2 - 0.035;
  [-1, 1].forEach((side) => {
    const leafCenterZ = doorMidZ + side * (leafW / 2 + 0.012);
    const leaf = new THREE.Mesh(new THREE.BoxGeometry(0.026, 2.18, leafW), mats.glassClear);
    leaf.position.set(x, 1.13, leafCenterZ);
    parent.add(leaf);

    // Chrome top & bottom patch fittings at outer hinge corners
    const hingeZ = side < 0 ? doorZ1 + 0.09 : doorZ2 - 0.09;
    [0.08, 2.18].forEach((py) => {
      const patch = new THREE.Mesh(new THREE.BoxGeometry(0.056, 0.06, 0.14), mats.chrome);
      patch.position.set(x, py, hingeZ);
      parent.add(patch);
    });

    // Champagne-brass vertical tubular pull handles near the center meeting edge (both sides)
    const handleZ = doorMidZ + side * 0.11;
    [-1, 1].forEach((hSide) => {
      const handle = new THREE.Mesh(
        new THREE.CylinderGeometry(0.015, 0.015, 0.78, 10),
        pm.moldingTrim
      );
      handle.position.set(x + hSide * 0.054, 1.15, handleZ);
      parent.add(handle);

      [0.84, 1.46].forEach((sy) => {
        const standoff = new THREE.Mesh(
          new THREE.CylinderGeometry(0.011, 0.011, 0.052, 8),
          pm.moldingTrim
        );
        standoff.rotation.z = Math.PI / 2;
        standoff.position.set(x + hSide * 0.028, sy, handleZ);
        parent.add(standoff);
      });
    });
  });

  // Slim vertical storefront steel mullions (skipping door opening & Z=12.75m structural column)
  for (let mz = z1; mz <= z2 + 0.02; mz += 1.85) {
    if (mz > doorZ1 + 0.12 && mz < doorZ2 - 0.12) continue;
    if (BUILDING_SPEC.columnPositionsZ.some((cz) => Math.abs(mz - cz) < 0.45)) continue;
    const mul = new THREE.Mesh(new THREE.BoxGeometry(0.062, 3.9, 0.04), pm.moldingBase);
    mul.position.set(x, 1.96, Math.min(z2, mz));
    parent.add(mul);
  }

  // Flush cafe threshold plate + dynamic illuminated cafe signboard matched to plan style
  const cafeThreshold = new THREE.Mesh(
    new THREE.BoxGeometry(0.14, 0.01, actualDoorW),
    pm.spec.corridorStyle === 'boutique' ? mats.travertineMarble : pm.moldingTrim
  );
  cafeThreshold.position.set(x, 0.011, doorMidZ);
  parent.add(cafeThreshold);

  const cafeSignPalette: Record<PlanInteriorPaletteSpec['corridorStyle'], [string, string]> = {
    gallery: ['#1c1917', '#fef3c7'],
    nordic: ['#1b3456', '#f1f5f9'],
    naver: ['#1b2922', '#dcfce7'],
    samsung: ['#1428a0', '#ffffff'],
    boutique: ['#261b14', '#f3d49b'],
    maritime: ['#0c2340', '#fde68a'],
    japandi: ['#272521', '#f3eadc'],
    loft: ['#231b17', '#fbbf24'],
  };
  const [cBg, cFg] = cafeSignPalette[pm.spec.corridorStyle];
  const sign = createSignMesh(signText, 1.78, 0.25, cBg, cFg, 24, anisotropy);
  sign.rotation.y = -Math.PI / 2;
  sign.position.set(x - 0.08, 2.54, doorMidZ);
  sign.userData.namingRole = 'cafeLoft';
  parent.add(sign);
}

/**
 * Per-Plan Painted/Wallpapered Office Divider Wall with Full Architectural Moldings.
 */
function addTechDividerWall(
  parent: THREE.Group,
  pm: PlanMaterials,
  wing: 'top' | 'bottom',
  z: number,
  acousticFull = false
) {
  const cx = wing === 'top' ? -5.05 : 5.05;
  const wallMat = acousticFull ? pm.accentWall : pm.upperWall;
  const w = new THREE.Mesh(new THREE.BoxGeometry(7.9, 4.0, 0.14), wallMat);
  w.position.set(cx, 2.0, z);
  w.castShadow = true;
  w.receiveShadow = true;
  parent.add(w);

  const baseboard = new THREE.Mesh(new THREE.BoxGeometry(7.86, 0.11, 0.165), pm.moldingBase);
  baseboard.position.set(cx, 0.055, z);
  parent.add(baseboard);

  const crown = new THREE.Mesh(new THREE.BoxGeometry(7.86, 0.095, 0.175), pm.moldingBase);
  crown.position.set(cx, 3.952, z);
  parent.add(crown);

  const crownTrim = new THREE.Mesh(new THREE.BoxGeometry(7.86, 0.018, 0.178), pm.moldingTrim);
  crownTrim.position.set(cx, 3.898, z);
  parent.add(crownTrim);

  if (!acousticFull) {
    const wainscot = new THREE.Mesh(new THREE.BoxGeometry(7.84, 0.96, 0.156), pm.lowerWainscot);
    wainscot.position.set(cx, 0.59, z);
    parent.add(wainscot);

    const chairRail = new THREE.Mesh(new THREE.BoxGeometry(7.86, 0.036, 0.176), pm.moldingTrim);
    chairRail.position.set(cx, 1.07, z);
    parent.add(chairRail);

    [-2.4, 0.0, 2.4].forEach((ox) => {
      const stile = new THREE.Mesh(new THREE.BoxGeometry(0.038, 0.94, 0.166), pm.moldingBase);
      stile.position.set(cx + ox, 0.59, z);
      parent.add(stile);
    });
  }
}

/**
 * Continuous Perimeter Wallpaper, Paint & Architectural Molding Finish across the entire 18m×42.8m shell
 * customized to EACH plan's color palette (`pm`).
 */
function addPerPlanPerimeterInteriorFinish(
  parent: THREE.Group,
  mats: MaterialLibrary,
  pm: PlanMaterials
) {
  // 1. Top Exterior Solid Wall (X = -8.87m, Z = 0.1 ~ 42.7m)
  const topUpper = new THREE.Mesh(new THREE.BoxGeometry(0.03, 2.86, 42.56), pm.upperWall);
  topUpper.position.set(-8.875, 2.52, 21.4);
  topUpper.receiveShadow = true;
  parent.add(topUpper);

  const topLower = new THREE.Mesh(new THREE.BoxGeometry(0.036, 0.96, 42.56), pm.lowerWainscot);
  topLower.position.set(-8.872, 0.59, 21.4);
  topLower.receiveShadow = true;
  parent.add(topLower);

  const topBase = new THREE.Mesh(new THREE.BoxGeometry(0.048, 0.11, 42.6), pm.moldingBase);
  topBase.position.set(-8.868, 0.055, 21.4);
  parent.add(topBase);

  const topChair = new THREE.Mesh(new THREE.BoxGeometry(0.052, 0.036, 42.6), pm.moldingTrim);
  topChair.position.set(-8.866, 1.07, 21.4);
  parent.add(topChair);

  const topCrown = new THREE.Mesh(new THREE.BoxGeometry(0.07, 0.1, 42.6), pm.moldingBase);
  topCrown.position.set(-8.858, 3.95, 21.4);
  parent.add(topCrown);

  const topCrownLine = new THREE.Mesh(new THREE.BoxGeometry(0.072, 0.018, 42.6), pm.moldingTrim);
  topCrownLine.position.set(-8.856, 3.892, 21.4);
  parent.add(topCrownLine);

  const style = pm.spec.corridorStyle;
  for (let mz = 2.0; mz <= 41.0; mz += 3.2) {
    const pilaster = new THREE.Mesh(
      new THREE.BoxGeometry(0.042, 3.78, style === 'naver' ? 0.065 : 0.045),
      style === 'naver' ? pm.baffleMat : pm.moldingBase
    );
    pilaster.position.set(-8.865, 2.0, mz);
    parent.add(pilaster);
  }

  // Per-Plan Continuous Architectural Wall Relief along -X Wall
  if (style === 'gallery') {
    for (let gz = 3.6; gz <= 40.0; gz += 3.2) {
      [1.62, 3.32].forEach((gy) => {
        const hBar = new THREE.Mesh(new THREE.BoxGeometry(0.02, 0.022, 2.2), pm.moldingTrim);
        hBar.position.set(-8.855, gy, gz);
        parent.add(hBar);
      });
    }
  } else if (style === 'boutique') {
    const baseGlow = new THREE.Mesh(new THREE.BoxGeometry(0.022, 0.018, 42.2), pm.ledGlowMat);
    baseGlow.position.set(-8.855, 0.118, 21.4);
    parent.add(baseGlow);
  } else if (style === 'samsung') {
    const tiDatum = new THREE.Mesh(new THREE.BoxGeometry(0.044, 0.032, 42.4), mats.alum);
    tiDatum.position.set(-8.86, 1.09, 21.4);
    parent.add(tiDatum);
    const royalBlueDatum = new THREE.Mesh(
      new THREE.BoxGeometry(0.016, 0.012, 42.2),
      mats.samsungBlueMat
    );
    royalBlueDatum.position.set(-8.846, 1.11, 21.4);
    parent.add(royalBlueDatum);
    const softWash = new THREE.Mesh(new THREE.BoxGeometry(0.012, 0.01, 42.2), pm.ledGlowMat);
    softWash.position.set(-8.848, 1.068, 21.4);
    parent.add(softWash);
  } else if (style === 'nordic') {
    const birchDatum = new THREE.Mesh(new THREE.BoxGeometry(0.05, 0.036, 42.4), pm.baffleMat);
    birchDatum.position.set(-8.862, 1.09, 21.4);
    parent.add(birchDatum);
  } else if (style === 'maritime') {
    const teakDatum = new THREE.Mesh(new THREE.BoxGeometry(0.055, 0.044, 42.4), mats.teakDeckMat);
    teakDatum.position.set(-8.86, 1.09, 21.4);
    parent.add(teakDatum);
    const bronzeDatum = new THREE.Mesh(new THREE.BoxGeometry(0.022, 0.016, 42.4), mats.bronzeTrimMat);
    bronzeDatum.position.set(-8.842, 1.12, 21.4);
    parent.add(bronzeDatum);
  } else if (style === 'japandi') {
    const ashDatum = new THREE.Mesh(new THREE.BoxGeometry(0.052, 0.04, 42.4), pm.baffleMat);
    ashDatum.position.set(-8.862, 1.09, 21.4);
    parent.add(ashDatum);
  } else if (style === 'loft') {
    const steelDatum = new THREE.Mesh(new THREE.BoxGeometry(0.06, 0.05, 42.4), pm.moldingBase);
    steelDatum.position.set(-8.858, 1.09, 21.4);
    parent.add(steelDatum);
  }

  // 2. Bottom Window Wall (+X = 8.87m)
  const botApron = new THREE.Mesh(new THREE.BoxGeometry(0.036, 0.84, 42.56), pm.lowerWainscot);
  botApron.position.set(8.872, 0.48, 21.4);
  botApron.receiveShadow = true;
  parent.add(botApron);

  const botBase = new THREE.Mesh(new THREE.BoxGeometry(0.048, 0.11, 42.6), pm.moldingBase);
  botBase.position.set(8.868, 0.055, 21.4);
  parent.add(botBase);

  const botSill = new THREE.Mesh(new THREE.BoxGeometry(0.075, 0.034, 42.6), pm.moldingTrim);
  botSill.position.set(8.855, 0.905, 21.4);
  parent.add(botSill);

  const botValance = new THREE.Mesh(new THREE.BoxGeometry(0.04, 0.28, 42.6), pm.upperWall);
  botValance.position.set(8.872, 3.84, 21.4);
  parent.add(botValance);

  const botCrown = new THREE.Mesh(new THREE.BoxGeometry(0.07, 0.095, 42.6), pm.moldingBase);
  botCrown.position.set(8.858, 3.95, 21.4);
  parent.add(botCrown);

  // 3. Rear End Wall (Z = 42.68m, X = -8.9 ~ +8.9m)
  const rearUpper = new THREE.Mesh(new THREE.BoxGeometry(17.76, 2.86, 0.03), pm.upperWall);
  rearUpper.position.set(0.0, 2.52, 42.675);
  parent.add(rearUpper);

  const rearLower = new THREE.Mesh(new THREE.BoxGeometry(17.76, 0.96, 0.036), pm.lowerWainscot);
  rearLower.position.set(0.0, 0.59, 42.672);
  parent.add(rearLower);

  const rearBase = new THREE.Mesh(new THREE.BoxGeometry(17.8, 0.11, 0.048), pm.moldingBase);
  rearBase.position.set(0.0, 0.055, 42.668);
  parent.add(rearBase);

  const rearChair = new THREE.Mesh(new THREE.BoxGeometry(17.8, 0.036, 0.052), pm.moldingTrim);
  rearChair.position.set(0.0, 1.07, 42.666);
  parent.add(rearChair);

  const rearCrown = new THREE.Mesh(new THREE.BoxGeometry(17.8, 0.1, 0.07), pm.moldingBase);
  rearCrown.position.set(0.0, 3.95, 42.658);
  parent.add(rearCrown);
}

/**
 * Museum-Grade Framed Architectural Artwork with subtle top warm gallery picture light.
 */
function addFramedGalleryArt(
  parent: THREE.Group,
  mats: MaterialLibrary,
  pm: PlanMaterials,
  x: number,
  y: number,
  z: number,
  rotY: number,
  w = 1.55,
  h = 1.02,
  variant: 1 | 2 = 1
) {
  const g = new THREE.Group();
  g.position.set(x, y, z);
  g.rotation.y = rotY;

  const outer = new THREE.Mesh(new THREE.BoxGeometry(w + 0.08, h + 0.08, 0.036), pm.moldingBase);
  g.add(outer);

  const fillet = new THREE.Mesh(
    new THREE.BoxGeometry(w + 0.03, h + 0.03, 0.042),
    mats.moldingChampagne
  );
  g.add(fillet);

  const canvas = new THREE.Mesh(
    new THREE.BoxGeometry(w - 0.02, h - 0.02, 0.048),
    variant === 1 ? mats.galleryArt1Mat : mats.galleryArt2Mat
  );
  g.add(canvas);

  const lightBar = new THREE.Mesh(
    new THREE.BoxGeometry(w * 0.56, 0.022, 0.08),
    mats.moldingChampagne
  );
  lightBar.position.set(0, h / 2 + 0.08, 0.06);
  g.add(lightBar);

  const lightEmit = new THREE.Mesh(new THREE.BoxGeometry(w * 0.5, 0.008, 0.03), mats.warmLedGlow);
  lightEmit.position.set(0, h / 2 + 0.068, 0.075);
  g.add(lightEmit);

  parent.add(g);
}

/**
 * Architectural Suspended Linear Pendant Fixture.
 */
function addLinearOfficePendant(
  parent: THREE.Group,
  mats: MaterialLibrary,
  pm: PlanMaterials,
  x: number,
  z: number,
  lengthX: number,
  y = 3.16
) {
  const housing = new THREE.Mesh(new THREE.BoxGeometry(lengthX, 0.055, 0.085), pm.moldingBase);
  housing.position.set(x, y, z);
  parent.add(housing);

  const brassTrim = new THREE.Mesh(
    new THREE.BoxGeometry(lengthX + 0.01, 0.012, 0.092),
    pm.moldingTrim
  );
  brassTrim.position.set(x, y + 0.025, z);
  parent.add(brassTrim);

  const diffuser = new THREE.Mesh(
    new THREE.BoxGeometry(lengthX - 0.08, 0.016, 0.062),
    pm.ledGlowMat
  );
  diffuser.position.set(x, y - 0.03, z);
  parent.add(diffuser);

  const rodH = 3.96 - y;
  [-lengthX * 0.36, lengthX * 0.36].forEach((dx) => {
    const cable = new THREE.Mesh(
      new THREE.CylinderGeometry(0.004, 0.004, rodH, 5),
      mats.chrome
    );
    cable.position.set(x + dx, y + rodH / 2, z);
    parent.add(cable);
  });

  // Theme-Tailored Architectural Acoustic Ceiling Cloud / Baffle Frame directly above each linear pendant!
  const style = pm.spec.corridorStyle;
  if (style === 'gallery') {
    // Floating champagne-trimmed warm-white acoustic coffer panel
    const cloud = new THREE.Mesh(new THREE.BoxGeometry(lengthX + 0.36, 0.045, 1.38), pm.upperWall);
    cloud.position.set(x, 3.66, z);
    parent.add(cloud);
    const frameRim = new THREE.Mesh(new THREE.BoxGeometry(lengthX + 0.4, 0.016, 1.42), pm.moldingTrim);
    frameRim.position.set(x, 3.636, z);
    parent.add(frameRim);
  } else if (style === 'nordic') {
    // Warm pale-birch Scandinavian linear ceiling slats
    const slats = Math.max(3, Math.floor(lengthX / 0.55));
    for (let i = 0; i < slats; i++) {
      const sx = x - lengthX / 2 + (lengthX * (i + 0.5)) / slats;
      const fin = new THREE.Mesh(new THREE.BoxGeometry(0.042, 0.13, 1.48), pm.baffleMat);
      fin.position.set(sx, 3.74, z);
      parent.add(fin);
    }
  } else if (style === 'naver') {
    // Naver 1784 industrial matte-black open perforated steel acoustic grid baffles
    [-0.56, 0.56].forEach((dz) => {
      const rail = new THREE.Mesh(new THREE.BoxGeometry(lengthX + 0.25, 0.08, 0.036), pm.moldingBase);
      rail.position.set(x, 3.68, z + dz);
      parent.add(rail);
    });
    const crossCount = Math.max(4, Math.floor(lengthX / 0.65));
    for (let i = 0; i < crossCount; i++) {
      const sx = x - lengthX / 2 + (lengthX * (i + 0.5)) / crossCount;
      const rib = new THREE.Mesh(new THREE.BoxGeometry(0.026, 0.11, 1.18), pm.moldingBase);
      rib.position.set(sx, 3.69, z);
      parent.add(rib);
    }
  } else if (style === 'samsung') {
    // Samsung R&D ultra-clean flush matte pearl-white acoustic ceiling canopy + silver bezel + neutral 4000K glow
    const canopy = new THREE.Mesh(
      new THREE.BoxGeometry(lengthX + 0.28, 0.036, 1.18),
      mats.whiteApp
    );
    canopy.position.set(x, 3.73, z);
    parent.add(canopy);
    const silverRim = new THREE.Mesh(
      new THREE.BoxGeometry(lengthX + 0.31, 0.014, 1.21),
      mats.alum
    );
    silverRim.position.set(x, 3.714, z);
    parent.add(silverRim);
    const uplight = new THREE.Mesh(new THREE.BoxGeometry(lengthX + 0.14, 0.012, 1.02), pm.ledGlowMat);
    uplight.position.set(x, 3.702, z);
    parent.add(uplight);
  } else if (style === 'boutique') {
    // Global Boutique smoked-walnut & satin-brass architectural coffered ceiling frame
    const coffer = new THREE.Mesh(new THREE.BoxGeometry(lengthX + 0.34, 0.085, 1.36), pm.baffleMat);
    coffer.position.set(x, 3.73, z);
    parent.add(coffer);
    const inlay = new THREE.Mesh(new THREE.BoxGeometry(lengthX + 0.24, 0.018, 1.24), pm.moldingTrim);
    inlay.position.set(x, 3.682, z);
    parent.add(inlay);
  } else if (style === 'maritime') {
    // Maritime Ocean Bridge: Teak timber ceiling raft with satin-bronze perimeter band
    const teakRaft = new THREE.Mesh(new THREE.BoxGeometry(lengthX + 0.34, 0.075, 1.34), mats.teakDeckMat);
    teakRaft.position.set(x, 3.73, z);
    parent.add(teakRaft);
    const bronzeFrame = new THREE.Mesh(new THREE.BoxGeometry(lengthX + 0.38, 0.018, 1.38), mats.bronzeTrimMat);
    bronzeFrame.position.set(x, 3.692, z);
    parent.add(bronzeFrame);
  } else if (style === 'japandi') {
    // Japandi Zen: Backlit Washi Shoji wooden lattice ceiling panel
    const shojiBox = new THREE.Mesh(new THREE.BoxGeometry(lengthX + 0.3, 0.055, 1.28), pm.baffleMat);
    shojiBox.position.set(x, 3.74, z);
    parent.add(shojiBox);
    const washiEmit = new THREE.Mesh(new THREE.BoxGeometry(lengthX + 0.18, 0.014, 1.14), pm.ledGlowMat);
    washiEmit.position.set(x, 3.708, z);
    parent.add(washiEmit);
    const slats = Math.max(4, Math.floor(lengthX / 0.52));
    for (let i = 0; i < slats; i++) {
      const sx = x - lengthX / 2 + (lengthX * (i + 0.5)) / slats;
      const gridBar = new THREE.Mesh(new THREE.BoxGeometry(0.026, 0.028, 1.18), pm.baffleMat);
      gridBar.position.set(sx, 3.694, z);
      parent.add(gridBar);
    }
  } else if (style === 'loft') {
    // Seongsu/Soho Loft: Matte-black industrial steel truss frame + smoked-oak acoustic slats
    [-0.58, 0.58].forEach((dz) => {
      const steelBeam = new THREE.Mesh(new THREE.BoxGeometry(lengthX + 0.3, 0.09, 0.044), pm.moldingBase);
      steelBeam.position.set(x, 3.7, z + dz);
      parent.add(steelBeam);
    });
    const slats = Math.max(4, Math.floor(lengthX / 0.55));
    for (let i = 0; i < slats; i++) {
      const sx = x - lengthX / 2 + (lengthX * (i + 0.5)) / slats;
      const oakRib = new THREE.Mesh(new THREE.BoxGeometry(0.044, 0.08, 1.16), pm.baffleMat);
      oakRib.position.set(sx, 3.72, z);
      parent.add(oakRib);
    }
  }
}

/**
 * Biophilic Terrazzo & Oak-Slat Architectural Planter Divider.
 */
function addBiophilicPlanterBox(
  parent: THREE.Group,
  mats: MaterialLibrary,
  pm: PlanMaterials,
  x: number,
  z: number,
  lengthZ = 1.55
) {
  const g = new THREE.Group();
  g.position.set(x, 0, z);

  const plinth = new THREE.Mesh(new THREE.BoxGeometry(0.32, 0.06, lengthZ - 0.08), pm.moldingBase);
  plinth.position.y = 0.03;
  g.add(plinth);

  const body = new THREE.Mesh(new THREE.BoxGeometry(0.38, 0.56, lengthZ), mats.terrazzoStone);
  body.position.y = 0.34;
  body.castShadow = true;
  body.receiveShadow = true;
  g.add(body);

  const rim = new THREE.Mesh(
    new THREE.BoxGeometry(0.4, 0.032, lengthZ + 0.02),
    mats.moldingChampagne
  );
  rim.position.y = 0.625;
  g.add(rim);

  const soil = new THREE.Mesh(new THREE.BoxGeometry(0.32, 0.03, lengthZ - 0.08), mats.darkWood);
  soil.position.y = 0.61;
  g.add(soil);

  const bushCount = Math.max(3, Math.round(lengthZ / 0.36));
  const darkLeafMat = new THREE.MeshStandardMaterial({ color: 0x1b4d2e, roughness: 0.66 });
  const sageLeafMat = new THREE.MeshStandardMaterial({ color: 0x3b7148, roughness: 0.64 });
  for (let i = 0; i < bushCount; i++) {
    const bz = -lengthZ / 2 + 0.18 + ((lengthZ - 0.36) * i) / Math.max(1, bushCount - 1);
    for (let k = 0; k < 5; k++) {
      const bladeH = 0.34 + ((i * 5 + k * 3) % 4) * 0.065;
      const blade = new THREE.Mesh(
        new THREE.BoxGeometry(0.042, bladeH, 0.01),
        (i + k) % 2 === 0 ? darkLeafMat : sageLeafMat
      );
      blade.position.set(((k % 3) - 1) * 0.055, 0.62 + bladeH / 2, bz + (k - 2) * 0.025);
      blade.rotation.z = ((k % 3) - 1) * 0.11;
      blade.rotation.x = (k - 2) * 0.06;
      blade.rotation.y = (k * 0.45) % Math.PI;
      blade.castShadow = true;
      g.add(blade);
    }
  }

  parent.add(g);
}

/**
 * Flagship Corridor Architecture:
 * - Warm-oak slatted ceiling baffles along entire central spine + twin linear LEDs
 * - Perimeter indirect crown cove warm glow
 * - Travertine & champagne-brass main entrance portal arch
 * - Fluted oak + LED-accented structural column cladding (X=+1.45m)
 * - End-of-corridor gallery feature wall (Z=42.64m, replacing deleted boiler zone!)
 */
function addLuxuryCorridorArchitecture(
  parent: THREE.Group,
  mats: MaterialLibrary,
  pm: PlanMaterials
) {
  const style = pm.spec.corridorStyle;

  const baffleGeo = new THREE.BoxGeometry(2.08, style === 'samsung' ? 0.095 : 0.13, 0.044);
  const bafflePositionsZ: number[] = [];
  for (let bz = 0.7; bz <= 41.8; bz += style === 'samsung' ? 1.1 : 0.88) {
    bafflePositionsZ.push(bz);
  }
  const baffleInst = new THREE.InstancedMesh(baffleGeo, pm.baffleMat, bafflePositionsZ.length);
  const dummy = new THREE.Object3D();
  bafflePositionsZ.forEach((bz, idx) => {
    dummy.position.set(0.0, 3.86, bz);
    dummy.updateMatrix();
    baffleInst.setMatrixAt(idx, dummy.matrix);
  });
  baffleInst.computeBoundingSphere();
  parent.add(baffleInst);

  [-0.78, 0.78].forEach((lx) => {
    const channel = new THREE.Mesh(new THREE.BoxGeometry(0.085, 0.045, 42.0), pm.moldingBase);
    channel.position.set(lx, 3.79, 21.3);
    parent.add(channel);

    const diffuser = new THREE.Mesh(new THREE.BoxGeometry(0.048, 0.016, 41.8), pm.ledGlowMat);
    diffuser.position.set(lx, 3.765, 21.3);
    parent.add(diffuser);
  });

  // Theme-Specific Signature Architectural Structures along Central Corridor (Distinct for ALL 5 Plans!)
  if (style === 'gallery') {
    // Plan 1 Gallery White Signature: Recessed Warm-White Ceiling Light Coffers + Champagne-Brass Frames + Track Spots
    [5.8, 14.2, 22.8, 31.4, 39.2].forEach((gz) => {
      const cofferBorder = new THREE.Mesh(new THREE.BoxGeometry(1.58, 0.065, 3.2), pm.moldingTrim);
      cofferBorder.position.set(0.0, 3.74, gz);
      parent.add(cofferBorder);

      const cofferInset = new THREE.Mesh(new THREE.BoxGeometry(1.44, 0.045, 3.06), pm.upperWall);
      cofferInset.position.set(0.0, 3.755, gz);
      parent.add(cofferInset);

      const cofferGlow = new THREE.Mesh(new THREE.BoxGeometry(1.36, 0.014, 2.96), pm.ledGlowMat);
      cofferGlow.position.set(0.0, 3.726, gz);
      parent.add(cofferGlow);

      // Pair of museum cylindrical track spotlight canisters
      [-0.95, 0.95].forEach((dz) => {
        const spot = new THREE.Mesh(new THREE.CylinderGeometry(0.028, 0.032, 0.11, 10), pm.moldingBase);
        spot.rotation.z = 0.28;
        spot.position.set(0.62, 3.68, gz + dz);
        parent.add(spot);
      });
    });
  } else if (style === 'nordic') {
    // Plan 2 Nordic Pavilion Signature: Rhythmic Pale-Birch Continuous Timber Portal Arches + Matte-Black Track Spots
    const birchMat = new THREE.MeshStandardMaterial({ color: 0xdccab4, roughness: 0.56 });
    [6.8, 14.0, 21.2, 28.4, 35.6].forEach((nz) => {
      [-1.04, 1.04].forEach((px) => {
        const leg = new THREE.Mesh(new THREE.BoxGeometry(0.095, 3.76, 0.18), birchMat);
        leg.position.set(px, 1.88, nz);
        parent.add(leg);
        const reveal = new THREE.Mesh(new THREE.BoxGeometry(0.018, 3.64, 0.024), pm.moldingBase);
        reveal.position.set(px + (px < 0 ? 0.052 : -0.052), 1.86, nz);
        parent.add(reveal);
      });
      const beam = new THREE.Mesh(new THREE.BoxGeometry(2.18, 0.14, 0.18), birchMat);
      beam.position.set(0.0, 3.72, nz);
      parent.add(beam);

      // Matte-black Scandinavian disc pendant centered between portal arches
      const disc = new THREE.Mesh(new THREE.CylinderGeometry(0.24, 0.24, 0.032, 20), pm.moldingBase);
      disc.position.set(0.0, 3.44, nz + 3.2);
      parent.add(disc);
      const discGlow = new THREE.Mesh(new THREE.CylinderGeometry(0.19, 0.19, 0.012, 18), pm.ledGlowMat);
      discGlow.position.set(0.0, 3.42, nz + 3.2);
      parent.add(discGlow);
      const stem = new THREE.Mesh(new THREE.CylinderGeometry(0.008, 0.008, 0.42, 6), pm.moldingBase);
      stem.position.set(0.0, 3.66, nz + 3.2);
      parent.add(stem);
    });
  } else if (style === 'naver') {
    // Naver 1784 Signature: Suspended matte-black steel biophilic botanical cloud gantries + warm Edison filament drops
    const hangGreenMat = new THREE.MeshStandardMaterial({ color: 0x1f6f4a, roughness: 0.8 });
    const oliveLeafMat = new THREE.MeshStandardMaterial({ color: 0x4d7c3f, roughness: 0.82 });
    [6.5, 13.5, 22.8, 31.8, 39.2].forEach((hz) => {
      const rack = new THREE.Mesh(new THREE.BoxGeometry(1.32, 0.045, 1.55), pm.moldingBase);
      rack.position.set(0.0, 3.42, hz);
      parent.add(rack);

      const trough = new THREE.Mesh(new THREE.BoxGeometry(1.06, 0.16, 1.32), pm.baffleMat);
      trough.position.set(0.0, 3.49, hz);
      parent.add(trough);

      [
        [-0.6, -0.7],
        [0.6, -0.7],
        [-0.6, 0.7],
        [0.6, 0.7],
      ].forEach(([rx, rz]) => {
        const rod = new THREE.Mesh(new THREE.CylinderGeometry(0.008, 0.008, 0.56, 6), pm.moldingBase);
        rod.position.set(rx, 3.7, hz + rz);
        parent.add(rod);
      });

      // Realistic cascading botanical pothos/fern leaf fronds draped subtly over trough edges
      for (let i = -3; i <= 3; i++) {
        [-0.54, 0.54].forEach((sideX, sIdx) => {
          const dropLen = 0.22 + ((Math.abs(i) + sIdx) % 3) * 0.06;
          const frond = new THREE.Mesh(
            new THREE.BoxGeometry(0.038, dropLen, 0.095),
            (i + sIdx) % 2 === 0 ? hangGreenMat : oliveLeafMat
          );
          frond.position.set(sideX, 3.44 - dropLen * 0.42, hz + i * 0.18);
          frond.rotation.z = sideX < 0 ? 0.28 : -0.28;
          frond.rotation.y = ((i % 3) - 1) * 0.2;
          parent.add(frond);
        });
      }

      // Twin warm amber Edison filament glass drop bulbs hanging beneath each botanical gantry
      [-0.36, 0.36].forEach((ez, ei) => {
        const eDrop = 0.28 + ei * 0.09;
        const eCord = new THREE.Mesh(new THREE.CylinderGeometry(0.004, 0.004, eDrop, 6), pm.moldingBase);
        eCord.position.set(0, 3.4 - eDrop / 2, hz + ez);
        parent.add(eCord);
        const eBulb = new THREE.Mesh(new THREE.SphereGeometry(0.044, 12, 10), mats.warmLedGlow);
        eBulb.scale.set(0.85, 1.25, 0.85);
        eBulb.position.set(0, 3.4 - eDrop - 0.04, hz + ez);
        parent.add(eBulb);
      });
    });
  } else if (style === 'samsung') {
    // Samsung R&D Signature: Ultra-Clean Flush White Barrisol Ceiling Coffers + Brushed-Silver Trim + Subtle Royal Blue Reveal
    [5.2, 13.8, 22.8, 31.8, 39.4].forEach((sz) => {
      const bezel = new THREE.Mesh(new THREE.BoxGeometry(1.48, 0.045, 3.52), mats.alum);
      bezel.position.set(0.0, 3.75, sz);
      parent.add(bezel);

      const inset = new THREE.Mesh(new THREE.BoxGeometry(1.4, 0.036, 3.44), mats.whiteApp);
      inset.position.set(0.0, 3.742, sz);
      parent.add(inset);

      const barrisol = new THREE.Mesh(new THREE.BoxGeometry(1.32, 0.014, 3.34), pm.ledGlowMat);
      barrisol.position.set(0.0, 3.718, sz);
      parent.add(barrisol);

      [-1.71, 1.71].forEach((dz) => {
        const blueReveal = new THREE.Mesh(
          new THREE.BoxGeometry(1.32, 0.01, 0.016),
          mats.samsungBlueMat
        );
        blueReveal.position.set(0.0, 3.724, sz + dz);
        parent.add(blueReveal);
      });
    });
  } else if (style === 'boutique') {
    // Global Boutique Signature: True Curved Semicircular Italian Travertine Archway Colonnade + Brass Inlays + Ring Chandeliers
    const archShape = new THREE.Shape();
    archShape.moveTo(-1.12, 0);
    archShape.lineTo(-1.12, 1.1);
    archShape.lineTo(1.12, 1.1);
    archShape.lineTo(1.12, 0);
    archShape.lineTo(0.92, 0);
    archShape.absarc(0, 0, 0.92, 0, Math.PI, false);
    archShape.closePath();
    const archSpandrelGeo = new THREE.ExtrudeGeometry(archShape, {
      depth: 0.22,
      bevelEnabled: true,
      bevelThickness: 0.012,
      bevelSize: 0.012,
      bevelSegments: 2,
      curveSegments: 24,
    });
    archSpandrelGeo.translate(0, 0, -0.11);

    [8.85, 17.5, 26.2, 34.8].forEach((az) => {
      [-1.04, 1.04].forEach((px) => {
        const pilaster = new THREE.Mesh(new THREE.BoxGeometry(0.16, 2.86, 0.22), mats.travertineMarble);
        pilaster.position.set(px, 1.43, az);
        parent.add(pilaster);

        const brassStrip = new THREE.Mesh(new THREE.BoxGeometry(0.02, 2.78, 0.03), pm.moldingTrim);
        brassStrip.position.set(px + (px < 0 ? 0.085 : -0.085), 1.42, az);
        parent.add(brassStrip);

        // Sculpted travertine capital molding + concealed warm indirect uplight where curved arch springs
        const capital = new THREE.Mesh(new THREE.BoxGeometry(0.2, 0.065, 0.26), pm.moldingTrim);
        capital.position.set(px, 2.86, az);
        parent.add(capital);

        const capGlow = new THREE.Mesh(new THREE.BoxGeometry(0.032, 0.014, 0.18), mats.warmLedGlow);
        capGlow.position.set(px + (px < 0 ? 0.095 : -0.095), 2.82, az);
        parent.add(capGlow);
      });

      // Veined Italian travertine & satin-brass geometric floor medallion threshold under each archway
      const stoneThreshold = new THREE.Mesh(new THREE.BoxGeometry(2.04, 0.008, 0.44), mats.travertineMarble);
      stoneThreshold.position.set(0.0, 0.017, az);
      stoneThreshold.receiveShadow = true;
      parent.add(stoneThreshold);
      [-0.225, 0.225].forEach((tz) => {
        const brassInlay = new THREE.Mesh(new THREE.BoxGeometry(2.06, 0.01, 0.022), pm.moldingTrim);
        brassInlay.position.set(0.0, 0.018, az + tz);
        parent.add(brassInlay);
      });

      const spandrel = new THREE.Mesh(archSpandrelGeo, mats.travertineMarble);
      spandrel.position.set(0.0, 2.86, az);
      parent.add(spandrel);

      // Curved satin-brass intrados arch rim hugging the underside of the semicircular arch!
      const archTrim = new THREE.Mesh(
        new THREE.TorusGeometry(0.922, 0.018, 8, 28, Math.PI),
        pm.moldingTrim
      );
      archTrim.position.set(0.0, 2.86, az);
      parent.add(archTrim);
    });

    // Sculptural Double-Tier Satin-Brass Ring Chandeliers with Glowing Diffuser Bands
    [6.5, 19.5, 31.5, 40.0].forEach((bz) => {
      const outerRing = new THREE.Mesh(new THREE.TorusGeometry(0.62, 0.024, 10, 32), pm.moldingTrim);
      outerRing.rotation.x = Math.PI / 2;
      outerRing.position.set(0.0, 3.52, bz);
      parent.add(outerRing);

      const innerRing = new THREE.Mesh(new THREE.TorusGeometry(0.36, 0.018, 10, 24), pm.ledGlowMat);
      innerRing.rotation.x = Math.PI / 2;
      innerRing.position.set(0.0, 3.38, bz);
      parent.add(innerRing);

      [0, Math.PI * 0.67, Math.PI * 1.33].forEach((a) => {
        const wire = new THREE.Mesh(new THREE.CylinderGeometry(0.004, 0.004, 0.44, 5), pm.moldingTrim);
        wire.position.set(Math.cos(a) * 0.58, 3.74, bz + Math.sin(a) * 0.58);
        parent.add(wire);
      });
    });
  } else if (style === 'maritime') {
    // Plan 6 Maritime Ocean Bridge Signature: Teak Ship-Rib Hull Portal Arches + Bronze Gusset Knees + Gimbal Compass Chandeliers
    [6.8, 14.5, 22.2, 29.9, 37.6].forEach((mz) => {
      [-1.04, 1.04].forEach((px) => {
        const ribCol = new THREE.Mesh(new THREE.BoxGeometry(0.11, 3.78, 0.18), mats.teakDeckMat);
        ribCol.position.set(px, 1.89, mz);
        parent.add(ribCol);
        const bronzeEdge = new THREE.Mesh(new THREE.BoxGeometry(0.018, 3.7, 0.028), mats.bronzeTrimMat);
        bronzeEdge.position.set(px + (px < 0 ? 0.06 : -0.06), 1.86, mz);
        parent.add(bronzeEdge);
        const innerLed = new THREE.Mesh(new THREE.BoxGeometry(0.012, 3.55, 0.014), pm.ledGlowMat);
        innerLed.position.set(px + (px < 0 ? 0.062 : -0.062), 1.86, mz + 0.05);
        parent.add(innerLed);
        // Sculpted angled ship-knee gusset bracket at column-beam junction + satin-bronze splice plate
        const knee = new THREE.Mesh(new THREE.BoxGeometry(0.28, 0.09, 0.16), mats.teakDeckMat);
        knee.position.set(px + (px < 0 ? 0.14 : -0.14), 3.54, mz);
        knee.rotation.z = px < 0 ? 0.62 : -0.62;
        parent.add(knee);
        const gusset = new THREE.Mesh(new THREE.BoxGeometry(0.16, 0.16, 0.195), mats.bronzeTrimMat);
        gusset.position.set(px + (px < 0 ? 0.06 : -0.06), 3.62, mz);
        parent.add(gusset);
      });
      const deckBeam = new THREE.Mesh(new THREE.BoxGeometry(2.22, 0.18, 0.2), mats.teakDeckMat);
      deckBeam.position.set(0.0, 3.71, mz);
      parent.add(deckBeam);
      const beamBronze = new THREE.Mesh(new THREE.BoxGeometry(2.14, 0.022, 0.22), mats.bronzeTrimMat);
      beamBronze.position.set(0.0, 3.62, mz);
      parent.add(beamBronze);
      // Double-ring brass gimbal compass chandelier with 4 radial cross-spokes & suspension rods
      const mRing = new THREE.Mesh(new THREE.TorusGeometry(0.34, 0.022, 10, 28), mats.bronzeTrimMat);
      mRing.rotation.x = Math.PI / 2;
      mRing.position.set(0.0, 3.46, mz + 3.4);
      parent.add(mRing);
      const innerCompassRing = new THREE.Mesh(new THREE.TorusGeometry(0.18, 0.014, 8, 22), mats.bronzeTrimMat);
      innerCompassRing.rotation.x = Math.PI / 2;
      innerCompassRing.position.set(0.0, 3.46, mz + 3.4);
      parent.add(innerCompassRing);
      [0, Math.PI / 2].forEach((rotY) => {
        const spoke = new THREE.Mesh(new THREE.BoxGeometry(0.66, 0.012, 0.012), mats.bronzeTrimMat);
        spoke.rotation.y = rotY;
        spoke.position.set(0.0, 3.46, mz + 3.4);
        parent.add(spoke);
      });
      const mGlow = new THREE.Mesh(new THREE.TorusGeometry(0.29, 0.014, 8, 24), mats.warmLedGlow);
      mGlow.rotation.x = Math.PI / 2;
      mGlow.position.set(0.0, 3.44, mz + 3.4);
      parent.add(mGlow);
      [-0.28, 0.28].forEach((rx) => {
        const rod = new THREE.Mesh(new THREE.CylinderGeometry(0.005, 0.005, 0.42, 6), mats.bronzeTrimMat);
        rod.position.set(rx, 3.67, mz + 3.4);
        parent.add(rod);
      });
    });
  } else if (style === 'japandi') {
    // Plan 7 Japandi Zen Signature: Ash Timber Kumiko Lattice Coffers + Suspended Washi Paper Drum Lanterns
    [5.8, 14.2, 22.8, 31.4, 39.2].forEach((jz, jIdx) => {
      const shojiFrame = new THREE.Mesh(new THREE.BoxGeometry(1.62, 0.055, 3.25), pm.baffleMat);
      shojiFrame.position.set(0.0, 3.74, jz);
      parent.add(shojiFrame);
      const shojiWashi = new THREE.Mesh(new THREE.BoxGeometry(1.46, 0.02, 3.1), pm.ledGlowMat);
      shojiWashi.position.set(0.0, 3.71, jz);
      parent.add(shojiWashi);
      for (let dz = -1.2; dz <= 1.2; dz += 0.4) {
        const rib = new THREE.Mesh(new THREE.BoxGeometry(1.5, 0.024, 0.022), pm.baffleMat);
        rib.position.set(0.0, 3.694, jz + dz);
        parent.add(rib);
      }
      [-0.48, 0, 0.48].forEach((mx) => {
        const mullion = new THREE.Mesh(new THREE.BoxGeometry(0.022, 0.024, 3.12), pm.baffleMat);
        mullion.position.set(mx, 3.694, jz);
        parent.add(mullion);
      });
      // Suspended pleated Washi paper & pale-ash drum lantern between shoji coffers
      if (jIdx < 4) {
        const lanternZ = jz + 4.2;
        const lanternShade = new THREE.Mesh(
          new THREE.CylinderGeometry(0.22, 0.22, 0.18, 20),
          mats.warmLedGlow
        );
        lanternShade.position.set(0.0, 3.42, lanternZ);
        parent.add(lanternShade);
        [-0.09, 0.09].forEach((ly) => {
          const ashRing = new THREE.Mesh(
            new THREE.TorusGeometry(0.222, 0.012, 8, 22),
            pm.baffleMat
          );
          ashRing.rotation.x = Math.PI / 2;
          ashRing.position.set(0.0, 3.42 + ly, lanternZ);
          parent.add(ashRing);
        });
        const cord = new THREE.Mesh(new THREE.CylinderGeometry(0.005, 0.005, 0.4, 6), pm.moldingBase);
        cord.position.set(0.0, 3.7, lanternZ);
        parent.add(cord);
      }
    });
  } else if (style === 'loft') {
    // Plan 8 Seongsu/Soho Loft Brick Signature: Exposed Matte-Black Warren-Truss Steel Gantries + Copper Busbar Track Spotlights
    [7.2, 15.6, 24.0, 32.4, 39.8].forEach((lz) => {
      [-1.04, 1.04].forEach((px) => {
        const steelCol = new THREE.Mesh(new THREE.BoxGeometry(0.11, 3.78, 0.14), pm.moldingBase);
        steelCol.position.set(px, 1.89, lz);
        parent.add(steelCol);
        const basePlate = new THREE.Mesh(new THREE.BoxGeometry(0.18, 0.04, 0.22), pm.moldingBase);
        basePlate.position.set(px, 0.02, lz);
        parent.add(basePlate);
        const cornerGusset = new THREE.Mesh(new THREE.BoxGeometry(0.22, 0.22, 0.15), pm.moldingBase);
        cornerGusset.position.set(px + (px < 0 ? 0.08 : -0.08), 3.56, lz);
        parent.add(cornerGusset);
      });
      const trussTop = new THREE.Mesh(new THREE.BoxGeometry(2.2, 0.1, 0.14), pm.moldingBase);
      trussTop.position.set(0.0, 3.74, lz);
      parent.add(trussTop);
      const trussBottom = new THREE.Mesh(new THREE.BoxGeometry(2.12, 0.065, 0.12), pm.moldingBase);
      trussBottom.position.set(0.0, 3.48, lz);
      parent.add(trussBottom);
      // Diagonal Warren-truss steel web struts between top and bottom chords
      [-0.72, -0.24, 0.24, 0.72].forEach((wx, wIdx) => {
        const webStrut = new THREE.Mesh(new THREE.BoxGeometry(0.032, 0.28, 0.07), pm.moldingBase);
        webStrut.position.set(wx, 3.61, lz);
        webStrut.rotation.z = wIdx % 2 === 0 ? 0.52 : -0.52;
        parent.add(webStrut);
      });
      const copperBusbar = new THREE.Mesh(new THREE.BoxGeometry(2.04, 0.028, 0.036), pm.moldingTrim);
      copperBusbar.position.set(0.0, 3.43, lz);
      parent.add(copperBusbar);
      [-0.58, 0, 0.58].forEach((sx, sIdx) => {
        const yoke = new THREE.Mesh(new THREE.BoxGeometry(0.024, 0.07, 0.024), pm.moldingTrim);
        yoke.position.set(sx, 3.38, lz);
        parent.add(yoke);
        const spot = new THREE.Mesh(new THREE.CylinderGeometry(0.038, 0.044, 0.13, 12), pm.moldingBase);
        spot.position.set(sx, 3.31, lz);
        spot.rotation.x = sIdx === 1 ? 0.18 : -0.18;
        parent.add(spot);
        const lens = new THREE.Mesh(new THREE.CylinderGeometry(0.032, 0.032, 0.014, 12), mats.warmLedGlow);
        lens.position.set(sx, 3.245, lz);
        parent.add(lens);
      });
    });
  }

  [-8.83, 8.83].forEach((cx) => {
    const coveLed = new THREE.Mesh(new THREE.BoxGeometry(0.02, 0.016, 42.2), pm.ledGlowMat);
    coveLed.position.set(cx, 3.88, 21.4);
    parent.add(coveLed);
  });

  // Main Entrance Lobby Architectural Portal Arch (Z = 0.24m)
  const portalMat =
    style === 'samsung'
      ? mats.brushedTitaniumMat
      : style === 'naver'
      ? mats.concreteArchitectural
      : style === 'boutique'
      ? mats.travertineMarble
      : style === 'maritime'
      ? mats.teakDeckMat
      : style === 'japandi'
      ? mats.ashWoodMat
      : style === 'loft'
      ? mats.loftBrickMat
      : mats.terrazzoStone;
  [-1.08, 1.08].forEach((px) => {
    const pillar = new THREE.Mesh(new THREE.BoxGeometry(0.16, 3.78, 0.3), portalMat);
    pillar.position.set(px, 1.89, 0.24);
    pillar.castShadow = true;
    parent.add(pillar);

    const brassReveal = new THREE.Mesh(
      new THREE.BoxGeometry(0.025, 3.74, 0.04),
      pm.moldingTrim
    );
    brassReveal.position.set(px + (px < 0 ? 0.085 : -0.085), 1.87, 0.36);
    parent.add(brassReveal);
  });

  const portalLint = new THREE.Mesh(new THREE.BoxGeometry(2.36, 0.28, 0.34), portalMat);
  portalLint.position.set(0.0, 3.66, 0.24);
  parent.add(portalLint);

  const portalLed = new THREE.Mesh(new THREE.BoxGeometry(2.04, 0.018, 0.06), pm.ledGlowMat);
  portalLed.position.set(0.0, 3.51, 0.24);
  parent.add(portalLed);

  // Structural Column Cladding (X = +1.45m) tailored per architecture theme
  BUILDING_SPEC.columnPositionsZ.forEach((cz) => {
    const faceMat =
      style === 'samsung'
        ? mats.whiteApp
        : style === 'naver'
        ? mats.concreteArchitectural
        : style === 'boutique'
        ? mats.travertineMarble
        : style === 'maritime'
        ? mats.teakDeckMat
        : style === 'japandi'
        ? mats.ashWoodMat
        : style === 'loft'
        ? mats.loftBrickMat
        : mats.wallTechWoodFadeable;

    const woodFace = new THREE.Mesh(new THREE.BoxGeometry(0.036, 3.76, 0.72), faceMat);
    woodFace.position.set(1.085, 1.9, cz);
    parent.add(woodFace);

    const colWrap = new THREE.Mesh(
      new THREE.BoxGeometry(0.73, 3.74, 0.73),
      style === 'naver'
        ? mats.concreteArchitectural
        : style === 'loft'
        ? mats.loftBrickMat
        : pm.lowerWainscot
    );
    colWrap.position.set(1.45, 1.89, cz);
    parent.add(colWrap);

    const cBase = new THREE.Mesh(new THREE.BoxGeometry(0.77, 0.11, 0.77), pm.moldingBase);
    cBase.position.set(1.45, 0.055, cz);
    parent.add(cBase);

    const cBrass = new THREE.Mesh(new THREE.BoxGeometry(0.78, 0.036, 0.78), pm.moldingTrim);
    cBrass.position.set(1.45, 1.07, cz);
    parent.add(cBrass);

    const cCrown = new THREE.Mesh(new THREE.BoxGeometry(0.79, 0.11, 0.79), pm.moldingBase);
    cCrown.position.set(1.45, 3.94, cz);
    parent.add(cCrown);

    const vLed = new THREE.Mesh(new THREE.BoxGeometry(0.018, 3.56, 0.018), pm.ledGlowMat);
    vLed.position.set(1.075, 1.9, cz - 0.36);
    parent.add(vLed);

    if (style === 'samsung') {
      const samsungColBand = new THREE.Mesh(
        new THREE.BoxGeometry(0.014, 0.042, 0.56),
        mats.samsungBlueMat
      );
      samsungColBand.position.set(1.064, 1.45, cz);
      parent.add(samsungColBand);
    }

    // Boutique Hotel / Maritime / Japandi / Loft Decorative Wall Sconce on structural column corridor face
    if (style === 'boutique' || style === 'maritime' || style === 'japandi' || style === 'loft') {
      if (style === 'boutique') {
        const backplate = new THREE.Mesh(new THREE.CylinderGeometry(0.06, 0.06, 0.024, 14), pm.moldingTrim);
        backplate.rotation.z = Math.PI / 2;
        backplate.position.set(1.06, 2.28, cz);
        parent.add(backplate);
        const sconceStem = new THREE.Mesh(new THREE.CylinderGeometry(0.012, 0.012, 0.16, 8), pm.moldingTrim);
        sconceStem.position.set(1.01, 2.34, cz);
        parent.add(sconceStem);
        const sconceGlobe = new THREE.Mesh(new THREE.SphereGeometry(0.088, 14, 12), mats.warmLedGlow);
        sconceGlobe.position.set(1.01, 2.45, cz);
        parent.add(sconceGlobe);
      } else if (style === 'maritime') {
        // Satin-bronze marine porthole sconce with 6 perimeter bolts & twin horizontal brass guard bars
        const ring = new THREE.Mesh(new THREE.TorusGeometry(0.098, 0.016, 10, 22), mats.bronzeTrimMat);
        ring.rotation.y = Math.PI / 2;
        ring.position.set(1.05, 2.25, cz);
        parent.add(ring);
        const lens = new THREE.Mesh(new THREE.CylinderGeometry(0.084, 0.084, 0.014, 16), mats.warmLedGlow);
        lens.rotation.z = Math.PI / 2;
        lens.position.set(1.06, 2.25, cz);
        parent.add(lens);
        [-0.032, 0.032].forEach((gy) => {
          const guardBar = new THREE.Mesh(new THREE.BoxGeometry(0.012, 0.01, 0.18), mats.bronzeTrimMat);
          guardBar.position.set(1.042, 2.25 + gy, cz);
          parent.add(guardBar);
        });
      } else if (style === 'japandi') {
        // Handcrafted Japanese Andon ash-wood & washi rice-paper lantern box sconce with kumiko crossbars
        const sBox = new THREE.Mesh(new THREE.BoxGeometry(0.056, 0.38, 0.14), mats.warmLedGlow);
        sBox.position.set(1.045, 2.22, cz);
        parent.add(sBox);
        [-0.072, 0.072].forEach((fz) => {
          const stile = new THREE.Mesh(new THREE.BoxGeometry(0.068, 0.42, 0.016), pm.baffleMat);
          stile.position.set(1.042, 2.22, cz + fz);
          parent.add(stile);
        });
        [-0.19, 0, 0.19].forEach((fy) => {
          const fret = new THREE.Mesh(new THREE.BoxGeometry(0.068, 0.016, 0.16), pm.baffleMat);
          fret.position.set(1.042, 2.22 + fy, cz);
          parent.add(fret);
        });
      } else if (style === 'loft') {
        // Soho factory cast-iron backplate + gooseneck pipe arm + flared black-enamel shade + Edison bulb
        const backPlate = new THREE.Mesh(new THREE.CylinderGeometry(0.052, 0.052, 0.018, 12), pm.moldingBase);
        backPlate.rotation.z = Math.PI / 2;
        backPlate.position.set(1.06, 2.28, cz);
        parent.add(backPlate);
        const arm = new THREE.Mesh(new THREE.BoxGeometry(0.14, 0.022, 0.022), pm.moldingBase);
        arm.position.set(0.99, 2.28, cz);
        parent.add(arm);
        const shade = new THREE.Mesh(new THREE.CylinderGeometry(0.025, 0.095, 0.075, 16), pm.moldingBase);
        shade.position.set(0.93, 2.24, cz);
        parent.add(shade);
        const copperRim = new THREE.Mesh(new THREE.TorusGeometry(0.094, 0.007, 6, 16), pm.moldingTrim);
        copperRim.rotation.x = Math.PI / 2;
        copperRim.position.set(0.93, 2.202, cz);
        parent.add(copperRim);
        const bulb = new THREE.Mesh(new THREE.SphereGeometry(0.044, 12, 10), mats.warmLedGlow);
        bulb.scale.set(0.85, 1.25, 0.85);
        bulb.position.set(0.93, 2.17, cz);
        parent.add(bulb);
      }
    }
  });

  // End-of-Corridor Architectural Gallery Focal Point (Z=42.64m)
  const endWallMat =
    style === 'samsung'
      ? mats.whiteApp
      : style === 'naver'
      ? mats.concreteArchitectural
      : style === 'boutique'
      ? mats.travertineMarble
      : style === 'maritime'
      ? mats.teakDeckMat
      : style === 'japandi'
      ? mats.limewashMat
      : style === 'loft'
      ? mats.loftBrickMat
      : mats.wallTechWoodFadeable;
  const endWoodWall = new THREE.Mesh(new THREE.BoxGeometry(2.14, 3.78, 0.05), endWallMat);
  endWoodWall.position.set(0.0, 1.9, 42.62);
  parent.add(endWoodWall);

  if (style === 'boutique') {
    // Illuminated Glass & Satin-Brass Art Display Vitrine at Corridor Focal Point
    parent.add(createBoutiqueDisplayVitrine(mats, 0.0, 42.34, Math.PI, 1.56));
  } else if (style === 'samsung') {
    // Minimalist R&D Corporate Identity Monolith Panel + Pearl-White Cantilevered Console
    const idBezel = new THREE.Mesh(new THREE.BoxGeometry(1.62, 1.04, 0.026), mats.alum);
    idBezel.position.set(0.0, 2.02, 42.58);
    parent.add(idBezel);
    const idPanel = new THREE.Mesh(new THREE.BoxGeometry(1.56, 0.98, 0.032), mats.samsungIdentityMat);
    idPanel.rotation.y = Math.PI;
    idPanel.position.set(0.0, 2.02, 42.575);
    parent.add(idPanel);

    const endConsole = new THREE.Mesh(new THREE.BoxGeometry(1.38, 0.34, 0.36), mats.whiteApp);
    endConsole.position.set(0.0, 0.56, 42.38);
    endConsole.castShadow = true;
    parent.add(endConsole);
    const blueReveal = new THREE.Mesh(new THREE.BoxGeometry(1.32, 0.012, 0.02), mats.samsungBlueMat);
    blueReveal.position.set(0.0, 0.725, 42.205);
    parent.add(blueReveal);
    const endConsoleLed = new THREE.Mesh(new THREE.BoxGeometry(1.26, 0.012, 0.025), pm.ledGlowMat);
    endConsoleLed.position.set(0.0, 0.382, 42.24);
    parent.add(endConsoleLed);
    const endConsoleTop = new THREE.Mesh(new THREE.BoxGeometry(1.42, 0.03, 0.39), mats.alum);
    endConsoleTop.position.set(0.0, 0.745, 42.38);
    parent.add(endConsoleTop);
    const objBase = new THREE.Mesh(new THREE.CylinderGeometry(0.1, 0.07, 0.14, 16), mats.alum);
    objBase.position.set(-0.3, 0.83, 42.38);
    parent.add(objBase);
    const orb = new THREE.Mesh(new THREE.SphereGeometry(0.09, 16, 12), mats.warmLedGlow);
    orb.position.set(0.3, 0.85, 42.38);
    parent.add(orb);
  } else {
    addFramedGalleryArt(
      parent,
      mats,
      pm,
      0.0,
      2.02,
      42.56,
      Math.PI,
      1.38,
      0.94,
      style === 'maritime' ? 2 : 1
    );

    // Floating cantilevered gallery console table with recessed LED plinth + sculptural centerpiece object
    const endConsole = new THREE.Mesh(
      new THREE.BoxGeometry(1.38, 0.72, 0.36),
      pm.moldingBase
    );
    endConsole.position.set(0.0, 0.4, 42.38);
    endConsole.castShadow = true;
    parent.add(endConsole);

    const endConsoleLed = new THREE.Mesh(
      new THREE.BoxGeometry(1.26, 0.014, 0.03),
      pm.ledGlowMat
    );
    endConsoleLed.position.set(0.0, 0.035, 42.24);
    parent.add(endConsoleLed);

    const endConsoleTop = new THREE.Mesh(
      new THREE.BoxGeometry(1.42, 0.035, 0.39),
      style === 'loft'
        ? mats.microCementMat
        : style === 'maritime'
        ? mats.teakDeckMat
        : style === 'japandi'
        ? mats.ashWoodMat
        : mats.terrazzoStone
    );
    endConsoleTop.position.set(0.0, 0.78, 42.38);
    parent.add(endConsoleTop);

    if (style === 'maritime') {
      // Plan 6 Flagship Focal Point: Bespoke Architectural Ship Half-Hull Model on Bronze Cradles inside Glass Vitrine
      const hullPlinth = new THREE.Mesh(new THREE.BoxGeometry(0.92, 0.024, 0.24), mats.darkWood);
      hullPlinth.position.set(0.0, 0.81, 42.38);
      parent.add(hullPlinth);
      [-0.24, 0.24].forEach((cx) => {
        const cradle = new THREE.Mesh(new THREE.CylinderGeometry(0.012, 0.016, 0.09, 8), mats.bronzeTrimMat);
        cradle.position.set(cx, 0.86, 42.38);
        parent.add(cradle);
      });
      const shipHull = new THREE.Mesh(new THREE.CylinderGeometry(0.068, 0.028, 0.78, 16), mats.bronzeTrimMat);
      shipHull.rotation.z = Math.PI / 2;
      shipHull.scale.set(1.0, 1.0, 0.65);
      shipHull.position.set(0.0, 0.91, 42.38);
      parent.add(shipHull);
      const bridgeDeck = new THREE.Mesh(new THREE.BoxGeometry(0.16, 0.055, 0.07), mats.whiteApp);
      bridgeDeck.position.set(-0.18, 0.96, 42.38);
      parent.add(bridgeDeck);
      const vitrineGlass = new THREE.Mesh(new THREE.BoxGeometry(0.96, 0.28, 0.26), mats.glassClear);
      vitrineGlass.position.set(0.0, 0.95, 42.38);
      parent.add(vitrineGlass);
      // Brass Ship's Binnacle Compass Pedestal flanking the console
      const binnacleCol = new THREE.Mesh(new THREE.CylinderGeometry(0.075, 0.1, 0.82, 16), mats.teakDeckMat);
      binnacleCol.position.set(-0.56, 0.41, 41.92);
      parent.add(binnacleCol);
      const binnacleHelm = new THREE.Mesh(new THREE.SphereGeometry(0.095, 16, 12), mats.bronzeTrimMat);
      binnacleHelm.position.set(-0.56, 0.88, 41.92);
      parent.add(binnacleHelm);
    } else if (style === 'japandi') {
      // Plan 7 Flagship Focal Point: Tokonoma Karesansui Raked Zen Gravel Tray + Basalt Stones + Ikebana Branch Vessel
      const zenTray = new THREE.Mesh(new THREE.BoxGeometry(0.72, 0.028, 0.26), pm.baffleMat);
      zenTray.position.set(-0.22, 0.81, 42.38);
      parent.add(zenTray);
      const whiteGravel = new THREE.Mesh(new THREE.BoxGeometry(0.66, 0.016, 0.21), mats.limewashMat);
      whiteGravel.position.set(-0.22, 0.825, 42.38);
      parent.add(whiteGravel);
      [
        [-0.36, 0.055, 0.02],
        [-0.18, 0.072, -0.02],
        [-0.06, 0.044, 0.03],
      ].forEach(([sx, sr, sz]) => {
        const stone = new THREE.Mesh(new THREE.SphereGeometry(sr, 12, 10), pm.moldingBase);
        stone.scale.set(1.25, 0.68, 0.95);
        stone.position.set(sx, 0.84, 42.38 + sz);
        parent.add(stone);
      });
      const ikebanaVase = new THREE.Mesh(new THREE.CylinderGeometry(0.055, 0.085, 0.22, 16), pm.moldingBase);
      ikebanaVase.position.set(0.38, 0.9, 42.38);
      parent.add(ikebanaVase);
      [-0.28, 0.34].forEach((tilt, bIdx) => {
        const branch = new THREE.Mesh(new THREE.CylinderGeometry(0.006, 0.01, 0.36, 6), mats.darkWood);
        branch.position.set(0.38 + tilt * 0.22, 1.12 + bIdx * 0.04, 42.38);
        branch.rotation.z = tilt;
        parent.add(branch);
      });
    } else if (style === 'loft') {
      // Plan 8 Flagship Focal Point: Crittall Black-Steel Factory Mullion Frame on Brick Wall + Industrial Anvil Sculpture
      [-0.98, 0.98].forEach((mx) => {
        const vBar = new THREE.Mesh(new THREE.BoxGeometry(0.045, 3.68, 0.042), pm.moldingBase);
        vBar.position.set(mx, 1.9, 42.58);
        parent.add(vBar);
      });
      [1.1, 3.18].forEach((my) => {
        const hBar = new THREE.Mesh(new THREE.BoxGeometry(2.02, 0.042, 0.042), pm.moldingBase);
        hBar.position.set(0.0, my, 42.58);
        parent.add(hBar);
      });
      const objBase = new THREE.Mesh(new THREE.CylinderGeometry(0.11, 0.08, 0.16, 16), pm.moldingTrim);
      objBase.position.set(-0.32, 0.875, 42.38);
      parent.add(objBase);
      const orb = new THREE.Mesh(new THREE.SphereGeometry(0.095, 16, 12), mats.warmLedGlow);
      orb.position.set(0.32, 0.89, 42.38);
      parent.add(orb);
    } else {
      // Sculptural ceramic/brass focal vessel + glowing alabaster orb on console top
      const objBase = new THREE.Mesh(new THREE.CylinderGeometry(0.11, 0.07, 0.16, 16), pm.moldingTrim);
      objBase.position.set(-0.32, 0.875, 42.38);
      parent.add(objBase);
      const orb = new THREE.Mesh(new THREE.SphereGeometry(0.095, 16, 12), mats.warmLedGlow);
      orb.position.set(0.32, 0.89, 42.38);
      parent.add(orb);
    }
  }

  parent.add(createPlant(mats, -0.78, 42.26, 0.72));
  parent.add(createPlant(mats, 0.78, 42.26, 0.72));
}

/**
 * Common Modern Corporate Office Base for Plans 1..5:
 * - Plan-specific wallpaper, paint, and molding perimeter finish
 * - Fixed Front Rooms: 협의회·복지통합실(-X, 0~4.6), 출입증 발급실(+X, 0~4.6), 화합실(+X, 4.6~9.0)
 * - Speed-Gate Security Turnstile across corridor at Z = spec.officeStartZ
 */
function buildRemodelCommonBase(
  parent: THREE.Group,
  ctx: RemodelBuildContext,
  pm: PlanMaterials,
  securityGateZ: number,
  unionEndZ = 4.6
) {
  const { mats, tex, anisotropy, initialNamingTheme } = ctx;
  const style = pm.spec.corridorStyle;
  const unionMidZ = unionEndZ / 2;

  // Theme-Specific Architectural Floor System (Herringbone Parquet, Seamless Terrazzo, Teak Deck, Pale Ash, Micro-Cement)
  const mainFloorMat =
    style === 'boutique'
      ? mats.herringboneWood
      : style === 'maritime'
      ? mats.teakDeckMat
      : style === 'japandi'
      ? mats.ashWoodMat
      : style === 'loft'
      ? mats.microCementMat
      : style === 'samsung'
      ? new THREE.MeshStandardMaterial({
          map: tex.terrazzoLight,
          color: 0xf8fafd,
          roughness: 0.28,
          metalness: 0.06,
        })
      : new THREE.MeshStandardMaterial({
          map: tex.lightTile,
          color: pm.spec.floorTintHex,
          roughness: style === 'naver' ? 0.56 : 0.42,
          metalness: 0.04,
        });

  const floorAfter = new THREE.Mesh(new THREE.PlaneGeometry(18.0, 42.8), mainFloorMat);
  floorAfter.rotation.x = -Math.PI / 2;
  floorAfter.position.set(0, 0.0, 21.4);
  floorAfter.receiveShadow = true;
  parent.add(floorAfter);

  const corridorMat =
    style === 'boutique'
      ? mats.travertineMarble
      : style === 'maritime'
      ? mats.teakDeckMat
      : style === 'japandi'
      ? mats.ashWoodMat
      : style === 'loft'
      ? mats.herringboneWood
      : style === 'samsung'
      ? new THREE.MeshStandardMaterial({
          map: tex.terrazzoLight,
          color: 0xe8eef6,
          roughness: 0.22,
          metalness: 0.08,
        })
      : new THREE.MeshStandardMaterial({ map: tex.oakFloor, roughness: 0.46 });

  const corridorOak = new THREE.Mesh(new THREE.PlaneGeometry(2.12, 42.6), corridorMat);
  corridorOak.rotation.x = -Math.PI / 2;
  corridorOak.position.set(0, 0.014, 21.3);
  corridorOak.receiveShadow = true;
  parent.add(corridorOak);

  [-1.07, 1.07].forEach((bx) => {
    const borderTrim = new THREE.Mesh(new THREE.BoxGeometry(0.035, 0.008, 42.5), pm.moldingTrim);
    borderTrim.position.set(bx, 0.016, 21.3);
    parent.add(borderTrim);
  });

  addPerPlanPerimeterInteriorFinish(parent, mats, pm);
  addLuxuryCorridorArchitecture(parent, mats, pm);

  // Theme-Specific Corridor Flagship Tech / Robot Landmarks
  if (style === 'naver') {
    // Autonomous Rookie Delivery Robots patrolling front lobby/meeting/cafe corridor & inner office spine
    parent.add(
      createRookieDeliveryRobot(
        mats,
        -0.66,
        6.2,
        0.28,
        [
          [-0.66, 6.2],
          [-0.25, 8.6],
          [0.34, 11.4],
          [0.05, 14.1],
          [-0.36, 10.6],
          [-0.32, 3.8],
        ],
        0.0
      )
    );
    parent.add(
      createRookieDeliveryRobot(
        mats,
        0.66,
        22.4,
        Math.PI - 0.28,
        [
          [0.66, 22.4],
          [0.34, 26.8],
          [0.24, 34.4],
          [-0.32, 35.4],
          [-0.38, 28.5],
          [-0.26, 19.6],
          [0.28, 19.8],
        ],
        3.5
      )
    );
  } else if (style === 'samsung') {
    // 4K Interactive Smart Campus Wayfinding & Room-Booking Kiosks (facing toward main entrance -Z)
    parent.add(createSmartWayfindingKiosk(mats, -0.68, 1.65, Math.PI - 0.32));
    parent.add(createSmartWayfindingKiosk(mats, -0.68, securityGateZ - 1.35, Math.PI - 0.22));
  }

  // Theme-Calibrated Architectural Lighting Mood across Corridor + Open Office Wings!
  const moodHex =
    style === 'samsung'
      ? 0xebf5ff
      : style === 'nordic'
      ? 0xf3f7ff
      : style === 'boutique'
      ? 0xffe6bf
      : style === 'maritime'
      ? 0xfff5e4
      : style === 'japandi'
      ? 0xfff2dc
      : style === 'loft'
      ? 0xffe8c7
      : style === 'naver'
      ? 0xfff3de
      : 0xfffaf0;
  const moodIntensity =
    style === 'boutique' || style === 'loft' ? 2.1 : style === 'samsung' || style === 'maritime' ? 2.02 : 1.95;
  [10.5, 25.5, 38.5].forEach((lz) => {
    const pLight = new THREE.PointLight(moodHex, moodIntensity, 24, 1.35);
    pLight.position.set(0.0, 3.45, lz);
    parent.add(pLight);
  });
  // Soft balanced architectural interior fill lights inside Dongban (+X) & Sangsaeng (-X) office wings
  [
    [5.2, 24.5],
    [-5.2, 26.5],
  ].forEach(([lx, lz]) => {
    const wingLight = new THREE.PointLight(moodHex, 1.35, 20, 1.45);
    wingLight.position.set(lx, 3.35, lz);
    parent.add(wingLight);
  });

  // 1. 사내협력사 협의회 · 공동근로복지기금 통합실 (-X, Z=0.0 ~ unionEndZ)
  addTechDividerWall(parent, pm, 'top', unionEndZ);
  addGlassWallWithDoorAlongZ(
    parent,
    mats,
    pm,
    -1.1,
    0.0,
    unionEndZ,
    unionMidZ,
    1.05,
    ROOM_NAMING_THEMES[initialNamingTheme].union.doorSign,
    1,
    anisotropy,
    { hasBookingPad: true, accentColor: 0xf59e0b, namingRole: 'union' }
  );
  parent.add(createCeilingCassetteAC(mats, -5.0, unionMidZ));

  parent.add(createSofa(mats, -4.4, unionMidZ - 1.08, 3.6, 0.82, 0, pm.sofaFabric, pm.sofaPillow));
  parent.add(createSofa(mats, -4.4, unionMidZ + 1.08, 3.6, 0.82, Math.PI, pm.sofaFabric, pm.sofaPillow));
  const unionTableMat =
    style === 'boutique'
      ? mats.travertineMarble
      : style === 'samsung'
      ? mats.brushedTitaniumMat
      : mats.terrazzoStone;
  // Sculpted Architectural Coffee Tables on Sleek Sled Bases + Hospitality Tray & Cups
  [-5.3, -3.5].forEach((tx, idx) => {
    const tSlab = new THREE.Mesh(new THREE.BoxGeometry(1.48, 0.036, 0.72), unionTableMat);
    tSlab.position.set(tx, 0.41, unionMidZ);
    tSlab.castShadow = true;
    tSlab.receiveShadow = true;
    parent.add(tSlab);
    const tRim = new THREE.Mesh(new THREE.BoxGeometry(1.5, 0.014, 0.74), pm.moldingTrim);
    tRim.position.set(tx, 0.39, unionMidZ);
    parent.add(tRim);
    [-0.56, 0.56].forEach((lx) => {
      const sled = new THREE.Mesh(new THREE.BoxGeometry(0.036, 0.38, 0.58), pm.moldingBase);
      sled.position.set(tx + lx, 0.19, unionMidZ);
      parent.add(sled);
    });
    if (idx === 0) {
      const tray = new THREE.Mesh(new THREE.BoxGeometry(0.38, 0.014, 0.24), mats.darkWood);
      tray.position.set(tx, 0.435, unionMidZ);
      parent.add(tray);
      [-0.08, 0.08].forEach((ox) => {
        const cup = new THREE.Mesh(new THREE.CylinderGeometry(0.03, 0.024, 0.06, 12), mats.whiteApp);
        cup.position.set(tx + ox, 0.47, unionMidZ);
        parent.add(cup);
      });
    } else {
      const artBook = new THREE.Mesh(new THREE.BoxGeometry(0.28, 0.026, 0.21), pm.accentWall);
      artBook.position.set(tx - 0.12, 0.44, unionMidZ + 0.04);
      artBook.rotation.y = 0.15;
      parent.add(artBook);
    }
  });
  addLinearOfficePendant(parent, mats, pm, -4.4, unionMidZ, 2.8, 3.18);

  // Replace boxy desk with full executive workstation unit facing the lounge
  parent.add(
    createModernDeskUnit(mats, -7.85, unionMidZ, Math.PI / 2, {
      topMat: style === 'samsung' ? pm.deskTop : mats.darkWood,
      frameMat: pm.deskFrame,
      accentTrayMat: pm.sangsaengFelt,
      curvedUltraWide: style === 'samsung',
      deskSucculent: true,
      hasTaskLamp: true,
      hasNameplate: true,
    })
  );
  parent.add(createCabinet(mats, -8.4, 0.6, 0));
  parent.add(createWaterPurifier(mats, -8.4, unionEndZ - 0.65, Math.PI / 2, 'standing'));

  const unionRug = new THREE.Mesh(new THREE.PlaneGeometry(4.4, Math.min(3.3, unionEndZ - 1.4)), mats.wovenRugMat);
  unionRug.rotation.x = -Math.PI / 2;
  unionRug.position.set(-4.4, 0.015, unionMidZ);
  unionRug.receiveShadow = true;
  parent.add(unionRug);
  if (style === 'naver') {
    parent.add(createLivingMossWall(mats, -4.4, 0.22, 0, 3.2, 3.1));
  } else if (style === 'samsung') {
    const uFrame = new THREE.Mesh(new THREE.BoxGeometry(1.78, 1.12, 0.022), mats.alum);
    uFrame.position.set(-4.4, 1.9, 0.16);
    parent.add(uFrame);
    const uPlaque = new THREE.Mesh(new THREE.BoxGeometry(1.72, 1.06, 0.028), mats.samsungIdentityMat);
    uPlaque.position.set(-4.4, 1.9, 0.166);
    parent.add(uPlaque);
  } else {
    addFramedGalleryArt(parent, mats, pm, -4.4, 1.9, 0.16, 0, 1.85, 1.15, 2);
  }
  if (style === 'boutique') {
    parent.add(createArcFloorLamp(mats, -6.45, unionMidZ - 1.15, -0.35, pm.moldingTrim));
    parent.add(createLuxuryMarbleSideTable(mats, -6.5, unionMidZ + 1.0));
  }

  // 2. 출입증 발급실 (우편함 통합 · +X, Z=0.0 ~ 4.6)
  addGlassWallWithDoorAlongZ(
    parent,
    mats,
    pm,
    1.1,
    0.0,
    4.6,
    2.1,
    1.1,
    ROOM_NAMING_THEMES[initialNamingTheme].idcard.doorSign,
    -1,
    anisotropy,
    { fullClear: false, namingRole: 'idcard' }
  );
  parent.add(createCeilingCassetteAC(mats, 5.0, 2.3));

  // Architectural Visitor Badge Reception Counter (Fluted oak facade + quartz transaction ledge + RFID encoder + card printer)
  const recBase = new THREE.Mesh(new THREE.BoxGeometry(2.54, 0.08, 0.74), mats.moldingDark);
  recBase.position.set(4.5, 0.04, 1.35);
  parent.add(recBase);

  const recDesk = new THREE.Mesh(new THREE.BoxGeometry(2.6, 0.68, 0.82), mats.deskModernTop);
  recDesk.position.set(4.5, 0.42, 1.35);
  recDesk.castShadow = true;
  recDesk.receiveShadow = true;
  parent.add(recDesk);

  const recFrontMat =
    style === 'samsung'
      ? mats.whiteApp
      : style === 'boutique'
      ? mats.travertineMarble
      : style === 'naver'
      ? mats.concreteArchitectural
      : style === 'maritime'
      ? mats.teakDeckMat
      : style === 'japandi'
      ? mats.ashWoodMat
      : style === 'loft'
      ? mats.microCementMat
      : mats.wallTechWoodFadeable;
  const recFrontPanel = new THREE.Mesh(
    new THREE.BoxGeometry(2.64, 0.96, 0.08),
    recFrontMat
  );
  recFrontPanel.position.set(4.5, 0.5, 1.78);
  recFrontPanel.castShadow = true;
  parent.add(recFrontPanel);

  // Plan-harmonized architectural flutes or Samsung Royal Blue hairline corporate inlay on reception apron
  if (style === 'samsung') {
    const tiBand = new THREE.Mesh(new THREE.BoxGeometry(2.58, 0.022, 0.025), mats.alum);
    tiBand.position.set(4.5, 0.52, 1.825);
    parent.add(tiBand);
    const blueBand = new THREE.Mesh(new THREE.BoxGeometry(2.58, 0.024, 0.022), mats.samsungBlueMat);
    blueBand.position.set(4.5, 0.495, 1.826);
    parent.add(blueBand);
  } else {
    const fluteMat =
      style === 'boutique' || style === 'maritime'
        ? pm.moldingTrim
        : style === 'loft'
        ? pm.moldingBase
        : style === 'nordic' || style === 'naver' || style === 'japandi'
        ? pm.baffleMat
        : mats.wood;
    for (let fx = -1.2; fx <= 1.2; fx += 0.16) {
      const flute = new THREE.Mesh(new THREE.BoxGeometry(0.045, 0.88, 0.03), fluteMat);
      flute.position.set(4.5 + fx, 0.5, 1.83);
      parent.add(flute);
    }
  }

  // Cantilevered quartz/travertine visitor transaction counter + warm/neutral under-counter LED glow
  const recCapMat =
    style === 'boutique'
      ? mats.travertineMarble
      : style === 'samsung'
      ? mats.whiteApp
      : style === 'maritime'
      ? mats.teakDeckMat
      : style === 'japandi'
      ? mats.ashWoodMat
      : style === 'loft'
      ? mats.microCementMat
      : mats.terrazzoStone;
  const recCap = new THREE.Mesh(new THREE.BoxGeometry(2.7, 0.042, 0.34), recCapMat);
  recCap.position.set(4.5, 1.0, 1.78);
  recCap.castShadow = true;
  parent.add(recCap);
  const recLed = new THREE.Mesh(
    new THREE.BoxGeometry(2.56, 0.014, 0.02),
    pm.ledGlowMat
  );
  recLed.position.set(4.5, 0.968, 1.835);
  parent.add(recLed);

  // Staff Workstation Monitor + Slim Keyboard + Ergonomic Chair behind counter
  const recMonStand = new THREE.Mesh(new THREE.BoxGeometry(0.05, 0.24, 0.04), mats.chrome);
  recMonStand.position.set(4.48, 0.88, 1.54);
  parent.add(recMonStand);
  const recMonFrame = new THREE.Mesh(new THREE.BoxGeometry(0.58, 0.34, 0.025), mats.steelDark);
  recMonFrame.position.set(4.48, 1.04, 1.54);
  parent.add(recMonFrame);
  const recMonScreen = new THREE.Mesh(new THREE.PlaneGeometry(0.54, 0.3), mats.screenPresentation);
  recMonScreen.rotation.y = Math.PI;
  recMonScreen.position.set(4.48, 1.04, 1.525);
  parent.add(recMonScreen);
  const recKb = new THREE.Mesh(new THREE.BoxGeometry(0.36, 0.012, 0.13), mats.steelDark);
  recKb.position.set(4.48, 0.768, 1.24);
  parent.add(recKb);
  parent.add(createErgonomicChair(mats, 4.48, 0.68, 0, { hasHeadrest: false, scale: 0.9 }));

  // Slim tempered architectural glass reception screen with satin-brass standoffs + lanyard pass holder
  const recGlass = new THREE.Mesh(new THREE.BoxGeometry(1.75, 0.24, 0.014), mats.glassClear);
  recGlass.position.set(4.5, 1.16, 1.88);
  parent.add(recGlass);
  [-0.75, 0.75].forEach((gx) => {
    const standoff = new THREE.Mesh(new THREE.CylinderGeometry(0.012, 0.012, 0.06, 8), pm.moldingTrim);
    standoff.position.set(4.5 + gx, 1.045, 1.88);
    parent.add(standoff);
  });
  const passStand = new THREE.Mesh(new THREE.BoxGeometry(0.14, 0.16, 0.06), mats.alum);
  passStand.position.set(4.15, 1.1, 1.76);
  parent.add(passStand);

  // RFID Badge Encoder Pad (glowing green status ring) + Card Laminator + High-Speed ID Printer
  const recRfidPad = new THREE.Mesh(new THREE.CylinderGeometry(0.075, 0.082, 0.018, 16), mats.steelDark);
  recRfidPad.position.set(4.85, 1.03, 1.78);
  parent.add(recRfidPad);
  const recRfidRing = new THREE.Mesh(
    new THREE.TorusGeometry(0.056, 0.005, 6, 16),
    new THREE.MeshBasicMaterial({ color: 0x22c55e })
  );
  recRfidRing.rotation.x = Math.PI / 2;
  recRfidRing.position.set(4.85, 1.041, 1.78);
  parent.add(recRfidRing);

  const lam = new THREE.Mesh(new THREE.BoxGeometry(0.42, 0.14, 0.24), mats.whiteApp);
  lam.position.set(3.78, 0.83, 1.38);
  lam.castShadow = true;
  parent.add(lam);
  const lamSlot = new THREE.Mesh(new THREE.BoxGeometry(0.3, 0.022, 0.04), mats.steelDark);
  lamSlot.position.set(3.78, 0.88, 1.27);
  parent.add(lamSlot);

  const pr = new THREE.Mesh(new THREE.BoxGeometry(0.46, 0.3, 0.38), mats.whiteApp);
  pr.position.set(5.28, 0.91, 1.38);
  pr.castShadow = true;
  parent.add(pr);
  const prTray = new THREE.Mesh(new THREE.BoxGeometry(0.28, 0.02, 0.12), mats.steelDark);
  prTray.position.set(5.28, 0.84, 1.15);
  parent.add(prTray);
  parent.add(createCabinet(mats, 8.2, 1.0, -Math.PI / 2, 0.88, 1.82, 0.45, mats.whiteApp));

  const mbPlinth = new THREE.Mesh(new THREE.BoxGeometry(3.56, 0.08, 0.32), mats.moldingDark);
  mbPlinth.position.set(5.0, 0.04, 4.22);
  parent.add(mbPlinth);
  const mbFrame = new THREE.Mesh(new THREE.BoxGeometry(3.6, 1.8, 0.36), mats.steelDark);
  mbFrame.position.set(5.0, 0.96, 4.22);
  mbFrame.castShadow = true;
  parent.add(mbFrame);
  const mbTop = new THREE.Mesh(new THREE.BoxGeometry(3.66, 0.036, 0.4), mats.terrazzoStone);
  mbTop.position.set(5.0, 1.878, 4.22);
  parent.add(mbTop);

  const slotGeo = new THREE.BoxGeometry(0.25, 0.28, 0.04);
  const slotMat = new THREE.MeshStandardMaterial({ color: 0x0f172a, roughness: 0.7 });
  const slotInst = new THREE.InstancedMesh(slotGeo, slotMat, 60);
  const dummy = new THREE.Object3D();
  let slotIdx = 0;
  for (let r = 0; r < 5; r++) {
    for (let c = 0; c < 12; c++) {
      dummy.position.set(3.35 + c * 0.29, 0.34 + r * 0.33, 4.02);
      dummy.updateMatrix();
      slotInst.setMatrixAt(slotIdx++, dummy.matrix);
    }
  }
  slotInst.computeBoundingSphere();
  parent.add(slotInst);

  // Open-Front Architectural Mail & Parcel Sorting Shelving Unit with Stacked Parcels & Document Folders
  const sortBack = new THREE.Mesh(new THREE.BoxGeometry(0.05, 1.76, 1.2), mats.wallTechWoodFadeable);
  sortBack.position.set(8.42, 0.88, 3.6);
  parent.add(sortBack);
  [3.02, 4.18].forEach((sz) => {
    const side = new THREE.Mesh(new THREE.BoxGeometry(0.46, 1.76, 0.04), mats.wallTechWoodFadeable);
    side.position.set(8.2, 0.88, sz);
    parent.add(side);
  });
  [0.06, 0.56, 1.08, 1.74].forEach((sy, sIdx) => {
    const sh = new THREE.Mesh(new THREE.BoxGeometry(0.44, 0.032, 1.16), mats.wood);
    sh.position.set(8.2, sy, 3.6);
    parent.add(sh);
    if (sIdx < 3) {
      const parcel = new THREE.Mesh(
        new THREE.BoxGeometry(0.28, 0.18 + (sIdx % 2) * 0.06, 0.34),
        sIdx === 1 ? mats.whiteApp : mats.orangeBox
      );
      parcel.position.set(8.16, sy + 0.11 + (sIdx % 2) * 0.03, 3.32 + sIdx * 0.24);
      parent.add(parcel);
    }
  });

  // 3. 화합실 (외부 회의실 · 고정, +X, Z=4.6~9.0)
  const extSign = ROOM_NAMING_THEMES[initialNamingTheme].external.doorSign;
  addGlassWallWithDoorAlongZ(
    parent,
    mats,
    pm,
    1.1,
    4.6,
    9.0,
    6.8,
    1.1,
    extSign,
    -1,
    anisotropy,
    { hasBookingPad: true, accentColor: 0xa78bfa, namingRole: 'external' }
  );
  parent.add(createCeilingCassetteAC(mats, 5.2, 6.8));
  // Plan-harmonized architectural ceiling cloud & linear pendant over 화합실 conference table
  addLinearOfficePendant(parent, mats, pm, 5.2, 6.8, 3.2, 3.16);
  parent.add(createWallGlassWhiteboard(mats, 5.2, 1.72, 4.73, 0, 1.8, 0.96));
  // Plan-tailored architectural feature relief on 화합실 Z=8.85m wall
  const extBackMat =
    style === 'samsung'
      ? mats.brushedTitaniumMat
      : style === 'boutique'
      ? mats.travertineMarble
      : style === 'naver'
      ? mats.concreteArchitectural
      : style === 'maritime'
      ? mats.teakDeckMat
      : style === 'japandi'
      ? mats.ashWoodMat
      : style === 'loft'
      ? mats.loftBrickMat
      : mats.wallTechWoodFadeable;
  const extBack = new THREE.Mesh(new THREE.BoxGeometry(4.4, 2.55, 0.04), extBackMat);
  extBack.position.set(5.05, 2.38, 8.85);
  parent.add(extBack);
  addFramedGalleryArt(parent, mats, pm, 5.05, 2.02, 8.81, Math.PI, 1.72, 1.04, style === 'maritime' ? 2 : 1);
  if (style === 'boutique' || style === 'maritime') {
    [-1.42, 1.42].forEach((sx) => {
      const plate = new THREE.Mesh(new THREE.CylinderGeometry(0.05, 0.05, 0.02, 12), pm.moldingTrim);
      plate.rotation.x = Math.PI / 2;
      plate.position.set(5.05 + sx, 2.04, 8.82);
      parent.add(plate);
      const shade = new THREE.Mesh(new THREE.CylinderGeometry(0.036, 0.036, 0.34, 12), mats.warmLedGlow);
      shade.position.set(5.05 + sx, 2.04, 8.77);
      parent.add(shade);
    });
    if (style === 'maritime') {
      [1.32, 3.44].forEach((by) => {
        const bronzeStrake = new THREE.Mesh(new THREE.BoxGeometry(4.32, 0.022, 0.018), mats.bronzeTrimMat);
        bronzeStrake.position.set(5.05, by, 8.822);
        parent.add(bronzeStrake);
      });
    }
  } else if (style === 'samsung') {
    const extBlueRule = new THREE.Mesh(new THREE.BoxGeometry(4.2, 0.016, 0.014), mats.samsungBlueMat);
    extBlueRule.position.set(5.05, 1.24, 8.825);
    parent.add(extBlueRule);
    const extWash = new THREE.Mesh(new THREE.BoxGeometry(4.2, 0.014, 0.014), pm.ledGlowMat);
    extWash.position.set(5.05, 3.62, 8.825);
    parent.add(extWash);
  } else if (style === 'nordic' || style === 'gallery' || style === 'japandi') {
    [-1.48, -1.26, 1.26, 1.48].forEach((fx) => {
      const fin = new THREE.Mesh(
        new THREE.BoxGeometry(0.038, 2.46, 0.034),
        style === 'gallery' ? pm.moldingTrim : pm.baffleMat
      );
      fin.position.set(5.05 + fx, 2.38, 8.82);
      parent.add(fin);
    });
    if (style === 'japandi') {
      [-1.72, 1.72].forEach((lx) => {
        const andon = new THREE.Mesh(new THREE.BoxGeometry(0.14, 0.36, 0.045), mats.warmLedGlow);
        andon.position.set(5.05 + lx, 2.04, 8.81);
        parent.add(andon);
        const andonFrame = new THREE.Mesh(new THREE.BoxGeometry(0.16, 0.39, 0.022), pm.baffleMat);
        andonFrame.position.set(5.05 + lx, 2.04, 8.81);
        parent.add(andonFrame);
      });
    }
  } else if (style === 'naver' || style === 'loft') {
    [-1.42, 1.42].forEach((sx) => {
      const sconce = new THREE.Mesh(new THREE.CylinderGeometry(0.036, 0.036, 0.24, 10), pm.moldingBase);
      sconce.position.set(5.05 + sx, 2.04, 8.79);
      parent.add(sconce);
      const bulb = new THREE.Mesh(new THREE.SphereGeometry(0.036, 10, 8), mats.warmLedGlow);
      bulb.position.set(5.05 + sx, 2.18, 8.79);
      parent.add(bulb);
    });
    if (style === 'loft') {
      [-2.15, 2.15].forEach((mx) => {
        const steelBorder = new THREE.Mesh(new THREE.BoxGeometry(0.05, 2.55, 0.05), pm.moldingBase);
        steelBorder.position.set(5.05 + mx, 2.38, 8.83);
        parent.add(steelBorder);
      });
    }
  }

  // 4. FLAGSHIP AERODYNAMIC SPEED-GATE SECURITY TURNSTILE AT Z = securityGateZ (Office Entry)
  const gateHeaderMat =
    style === 'samsung'
      ? mats.brushedTitaniumMat
      : style === 'boutique'
      ? mats.travertineMarble
      : style === 'naver'
      ? mats.concreteArchitectural
      : pm.moldingBase;
  const gateHeader = new THREE.Mesh(new THREE.BoxGeometry(2.24, 1.15, 0.16), gateHeaderMat);
  gateHeader.position.set(0.0, 3.42, securityGateZ);
  parent.add(gateHeader);

  const gateBrassLine = new THREE.Mesh(
    new THREE.BoxGeometry(2.24, 0.024, 0.18),
    pm.moldingTrim
  );
  gateBrassLine.position.set(0.0, 2.85, securityGateZ);
  parent.add(gateBrassLine);

  [-0.96, 0.96].forEach((gx) => {
    const sideTransom = new THREE.Mesh(new THREE.BoxGeometry(0.24, 2.84, 0.032), mats.glassClear);
    sideTransom.position.set(gx, 1.42, securityGateZ);
    parent.add(sideTransom);

    const pedX = gx * 0.88;
    const pedBody = new THREE.Mesh(new THREE.BoxGeometry(0.24, 0.94, 0.88), pm.moldingBase);
    pedBody.position.set(pedX, 0.47, securityGateZ);
    pedBody.castShadow = true;
    parent.add(pedBody);

    // Aerodynamic cylindrical nose & tail end-caps on speed-gate turnstiles
    [-0.44, 0.44].forEach((ez) => {
      const nose = new THREE.Mesh(new THREE.CylinderGeometry(0.12, 0.12, 0.94, 16), pm.moldingBase);
      nose.position.set(pedX, 0.47, securityGateZ + ez);
      nose.castShadow = true;
      parent.add(nose);
      const topCap = new THREE.Mesh(new THREE.CylinderGeometry(0.122, 0.122, 0.036, 16), mats.chrome);
      topCap.position.set(pedX, 0.96, securityGateZ + ez);
      parent.add(topCap);
    });

    const pedTop = new THREE.Mesh(new THREE.BoxGeometry(0.244, 0.036, 0.88), mats.chrome);
    pedTop.position.set(pedX, 0.96, securityGateZ);
    parent.add(pedTop);

    const laneLed = new THREE.Mesh(
      new THREE.BoxGeometry(0.025, 0.025, 0.84),
      new THREE.MeshBasicMaterial({ color: 0x10b981 })
    );
    laneLed.position.set(pedX + (gx < 0 ? 0.12 : -0.12), 0.92, securityGateZ);
    parent.add(laneLed);
  });

  const rfidPlate = new THREE.Mesh(new THREE.BoxGeometry(0.14, 0.015, 0.18), mats.monitor);
  rfidPlate.position.set(0.84, 0.988, securityGateZ - 0.36);
  parent.add(rfidPlate);
  const rfidRing = new THREE.Mesh(
    new THREE.RingGeometry(0.032, 0.046, 18),
    new THREE.MeshBasicMaterial({ color: 0x34d399, side: THREE.DoubleSide })
  );
  rfidRing.rotation.x = -Math.PI / 2;
  rfidRing.position.set(0.84, 0.998, securityGateZ - 0.36);
  parent.add(rfidRing);

  [-0.38, 0.38].forEach((wx) => {
    const wing = new THREE.Mesh(new THREE.BoxGeometry(0.7, 1.12, 0.024), mats.glassFrosted);
    wing.position.set(wx, 0.66, securityGateZ);
    parent.add(wing);

    const wingEdge = new THREE.Mesh(
      new THREE.BoxGeometry(0.016, 1.12, 0.03),
      pm.moldingTrim
    );
    wingEdge.position.set(wx + (wx < 0 ? 0.35 : -0.35), 0.66, securityGateZ);
    parent.add(wingEdge);
  });

  const gateSign = createSignMesh(
    '보안 구역 · 카드키 출입통제 (관계자 외 출입금지)',
    2.1,
    0.26,
    '#1e293b',
    '#f8fafc',
    24,
    anisotropy
  );
  gateSign.position.set(0.0, 3.06, securityGateZ - 0.09);
  parent.add(gateSign);
}

/**
 * Consecutive -X Wing Meeting Rooms:
 * - 'grand'  (32~42석, Hybrid Video Conference + General Conference)
 * - 'medium' (12~14석, Hybrid Video Conference + General Meeting with Dual 75" Displays & PTZ Camera)
 * - 'small'  (6~8석, Focused Team & Partner Huddle Room)
 */
function buildHybridMeetingRoom(
  parent: THREE.Group,
  ctx: RemodelBuildContext,
  pm: PlanMaterials,
  z1: number,
  z2: number,
  variant: 'grand' | 'medium' | 'small',
  seatCount: number,
  skipFrontDivider = false
) {
  const { mats, anisotropy, initialNamingTheme } = ctx;
  const midZ = (z1 + z2) / 2;
  const midX = -5.05;
  const lenZ = z2 - z1;

  if (!skipFrontDivider) addTechDividerWall(parent, pm, 'top', z1);
  addTechDividerWall(parent, pm, 'top', z2);

  const accentHex =
    variant === 'grand' ? 0x818cf8 : variant === 'medium' ? 0x38bdf8 : 0x2dd4bf;
  const doorW = variant === 'grand' ? 1.3 : 1.05;
  const doorZ = variant === 'grand' ? z1 + Math.min(1.25, lenZ * 0.24) : midZ;

  addGlassWallWithDoorAlongZ(
    parent,
    mats,
    pm,
    -1.1,
    z1,
    z2,
    doorZ,
    doorW,
    ROOM_NAMING_THEMES[initialNamingTheme][variant].doorSign,
    1,
    anisotropy,
    {
      hasBookingPad: true,
      accentColor: accentHex,
      namingRole: variant,
      signBg: variant === 'medium' ? '#082f49' : '#111827',
      signFg: variant === 'medium' ? '#bae6fd' : '#e2e8f0',
    }
  );

  // Tailored woven conference area rug
  const rug = new THREE.Mesh(
    new THREE.PlaneGeometry(Math.min(5.2, 6.2), Math.max(1.8, lenZ - 1.1)),
    mats.wovenRugMat
  );
  rug.rotation.x = -Math.PI / 2;
  rug.position.set(midX, 0.016, midZ);
  rug.receiveShadow = true;
  parent.add(rug);

  if (variant === 'grand') {
    const mStyle = pm.spec.corridorStyle;
    const roomBayMat =
      mStyle === 'samsung'
        ? mats.brushedTitaniumMat
        : mStyle === 'boutique'
        ? mats.travertineMarble
        : mStyle === 'naver'
        ? mats.concreteArchitectural
        : mStyle === 'nordic' || mStyle === 'japandi'
        ? pm.baffleMat
        : mStyle === 'maritime'
        ? mats.teakDeckMat
        : mStyle === 'loft'
        ? mats.loftBrickMat
        : mats.wallTechWoodFadeable;
    // 1) GRAND HYBRID CONFERENCE HALL (32~42 seats + 130" LED Wall + PTZ Camera + Soundbars)
    const headAcoustic = new THREE.Mesh(new THREE.BoxGeometry(7.2, 3.76, 0.08), pm.accentWall);
    headAcoustic.position.set(midX, 1.9, z1 + 0.14);
    parent.add(headAcoustic);

    [-2.88, 2.88].forEach((fx) => {
      const slatBay = new THREE.Mesh(
        new THREE.BoxGeometry(1.12, 3.56, 0.045),
        roomBayMat
      );
      slatBay.position.set(midX + fx, 1.88, z1 + 0.19);
      parent.add(slatBay);

      // Real 3D vertical fluted architectural timber slats on both flanks of the 130" LED wall
      for (let s = -4; s <= 4; s++) {
        const rib = new THREE.Mesh(new THREE.BoxGeometry(0.036, 3.5, 0.038), pm.baffleMat);
        rib.position.set(midX + fx + s * 0.115, 1.88, z1 + 0.22);
        parent.add(rib);
      }

      const vCove = new THREE.Mesh(new THREE.BoxGeometry(0.022, 3.48, 0.024), pm.ledGlowMat);
      vCove.position.set(midX + (fx < 0 ? fx + 0.58 : fx - 0.58), 1.88, z1 + 0.21);
      parent.add(vCove);

      if (mStyle === 'boutique' || mStyle === 'maritime') {
        const sPlate = new THREE.Mesh(new THREE.CylinderGeometry(0.05, 0.05, 0.02, 12), pm.moldingTrim);
        sPlate.rotation.x = Math.PI / 2;
        sPlate.position.set(midX + fx, 2.12, z1 + 0.23);
        parent.add(sPlate);
        const sGlobe = new THREE.Mesh(new THREE.CylinderGeometry(0.036, 0.036, 0.36, 12), mats.warmLedGlow);
        sGlobe.position.set(midX + fx, 2.12, z1 + 0.27);
        parent.add(sGlobe);
      }
    });
    const headTrim = new THREE.Mesh(new THREE.BoxGeometry(7.24, 0.022, 0.092), pm.moldingTrim);
    headTrim.position.set(midX, 3.77, z1 + 0.14);
    parent.add(headTrim);

    addFramedGalleryArt(parent, mats, pm, -8.81, 2.02, midZ, Math.PI / 2, 1.85, 1.15, 2);

    // 130" Hybrid VC + Presentation LED Wall with PTZ Telepresence Camera & Soundbar
    parent.add(
      createWallTVDisplay(mats, midX, 2.0, z1 + 0.19, 0, 4.1, 1.82, {
        screenMat: mats.screenVC,
        hasSoundbar: true,
        hasCamera: true,
      })
    );

    // Sculpted Architectural Executive Presenter Podium / Lectern + Biophilic Corner Planter
    parent.add(
      createPresenterPodium(
        mats,
        midX - 2.38,
        z1 + 0.96,
        0.26,
        pm.spec.corridorStyle === 'samsung' ? mats.brushedTitaniumMat : mats.darkWood,
        pm.moldingTrim
      )
    );
    parent.add(createPlant(mats, -8.22, z1 + 0.62, 0.92));

    // Flagship Boat-Shaped Pill-Ended Boardroom Table with Aluminum Media Spine, Gooseneck Mics & Hospitality Carafes
    const tblLen = Math.max(3.2, Math.min(5.15, lenZ - 1.85));
    const tblCenterZ = midZ + 0.16;
    const straightLen = Math.max(1.4, tblLen - 1.4);
    const boardMat =
      pm.spec.corridorStyle === 'boutique' || pm.spec.corridorStyle === 'loft'
        ? mats.darkWood
        : pm.spec.corridorStyle === 'maritime'
        ? mats.teakDeckMat
        : pm.deskTop;
    const tblTop = new THREE.Mesh(new THREE.BoxGeometry(1.82, 0.048, straightLen), boardMat);
    tblTop.position.set(midX, 0.74, tblCenterZ);
    tblTop.castShadow = true;
    tblTop.receiveShadow = true;
    parent.add(tblTop);
    [-straightLen / 2, straightLen / 2].forEach((ez) => {
      const cap = new THREE.Mesh(new THREE.CylinderGeometry(0.91, 0.89, 0.048, 24), boardMat);
      cap.scale.set(1.0, 1.0, 0.75);
      cap.position.set(midX, 0.74, tblCenterZ + ez);
      cap.castShadow = true;
      parent.add(cap);
    });

    const inlay = new THREE.Mesh(new THREE.BoxGeometry(0.28, 0.014, tblLen - 0.7), mats.alum);
    inlay.position.set(midX, 0.768, tblCenterZ);
    parent.add(inlay);

    // 4 recessed flip power/HDMI port boxes + conference gooseneck microphone stations + water carafes
    const portCount = 4;
    for (let p = 0; p < portCount; p++) {
      const pz = tblCenterZ - (tblLen - 1.3) / 2 + ((tblLen - 1.3) * p) / (portCount - 1);
      const portBay = new THREE.Mesh(new THREE.BoxGeometry(0.16, 0.012, 0.24), mats.moldingDark);
      portBay.position.set(midX, 0.775, pz);
      parent.add(portBay);
      [-0.45, 0.45].forEach((mx) => {
        const micBase = new THREE.Mesh(new THREE.CylinderGeometry(0.036, 0.042, 0.016, 10), mats.moldingDark);
        micBase.position.set(midX + mx, 0.772, pz);
        parent.add(micBase);
        const micStem = new THREE.Mesh(new THREE.CylinderGeometry(0.004, 0.004, 0.22, 6), mats.moldingDark);
        micStem.position.set(midX + mx * 0.92, 0.87, pz);
        micStem.rotation.z = mx < 0 ? 0.35 : -0.35;
        parent.add(micStem);
      });
    }
    [-tblLen * 0.22, tblLen * 0.22].forEach((cz) => {
      const carafe = new THREE.Mesh(new THREE.CylinderGeometry(0.035, 0.055, 0.18, 12), mats.glassClear);
      carafe.position.set(midX, 0.86, tblCenterZ + cz);
      parent.add(carafe);
    });

    // Sculpted elliptical architectural boardroom pedestals with brass base collar
    for (let i = 0; i < 3; i++) {
      const legZ = tblCenterZ - tblLen / 2 + 0.75 + ((tblLen - 1.5) / 2) * i;
      const ped = new THREE.Mesh(new THREE.CylinderGeometry(0.28, 0.32, 0.7, 18), pm.moldingBase);
      ped.scale.set(1.55, 1.0, 0.45);
      ped.position.set(midX, 0.355, legZ);
      ped.castShadow = true;
      parent.add(ped);
      const pedCollar = new THREE.Mesh(new THREE.CylinderGeometry(0.325, 0.33, 0.035, 18), pm.moldingTrim);
      pedCollar.scale.set(1.55, 1.0, 0.45);
      pedCollar.position.set(midX, 0.018, legZ);
      parent.add(pedCollar);
    }

    // Center table chairs (up to 10 per side = 20 seats for 50-seat Grand Hall)
    const perSide = Math.max(6, Math.min(10, Math.floor((tblLen - 0.14) / 0.49)));
    const step = (tblLen - 0.18) / perSide;
    for (let i = 0; i < perSide; i++) {
      const cz = tblCenterZ - (tblLen - 0.18) / 2 + step * (i + 0.5);
      parent.add(
        createErgonomicChair(mats, midX - 1.2, cz, -Math.PI / 2, {
          fabricMat: mats.chairBlk,
          baseMat: mats.chrome,
          hasHeadrest: false,
          scale: seatCount >= 48 ? 0.78 : 0.84,
        })
      );
      parent.add(
        createErgonomicChair(mats, midX + 1.2, cz, Math.PI / 2, {
          fabricMat: mats.chairBlk,
          baseMat: mats.chrome,
          hasHeadrest: false,
          scale: seatCount >= 48 ? 0.78 : 0.84,
        })
      );
    }

    // Perimeter wall-side chairs to achieve exact 32~50 seat capacity cleanly
    const remaining = Math.max(12, seatCount - perSide * 2);
    const leftN = Math.ceil(remaining * 0.4);
    const rightN = Math.min(Math.floor((lenZ - 2.1) / 0.46), Math.ceil(remaining * 0.33));
    const rearN = Math.max(4, remaining - leftN - rightN);
    const perimScale = seatCount >= 48 ? 0.74 : 0.8;

    for (let i = 0; i < leftN; i++) {
      const cz = z1 + 0.85 + ((lenZ - 1.5) * i) / Math.max(1, leftN - 1);
      parent.add(
        createErgonomicChair(mats, -8.38, cz, -Math.PI / 2, {
          fabricMat: pm.sangsaengFelt,
          baseMat: mats.metalGray,
          hasHeadrest: false,
          hasArms: false,
          scale: perimScale,
        })
      );
    }
    for (let i = 0; i < rightN; i++) {
      const cz = z1 + 2.0 + ((lenZ - 2.55) * i) / Math.max(1, rightN - 1);
      parent.add(
        createErgonomicChair(mats, -1.76, cz, Math.PI / 2, {
          fabricMat: pm.sangsaengFelt,
          baseMat: mats.metalGray,
          hasHeadrest: false,
          hasArms: false,
          scale: perimScale,
        })
      );
    }
    for (let i = 0; i < rearN; i++) {
      const cx = -7.7 + (5.3 * i) / Math.max(1, rearN - 1);
      parent.add(
        createErgonomicChair(mats, cx, z2 - 0.54, 0, {
          fabricMat: pm.sangsaengFelt,
          baseMat: mats.metalGray,
          hasHeadrest: false,
          hasArms: false,
          scale: perimScale,
        })
      );
    }

    // Sculptural Architectural Conference Halo Chandelier + Suspension Rods & Acoustic Baffle Frame
    const chLen = tblLen - 0.35;
    [-0.48, 0.48].forEach((ox) => {
      const bar = new THREE.Mesh(new THREE.BoxGeometry(0.085, 0.068, chLen), pm.moldingBase);
      bar.position.set(midX + ox, 3.28, tblCenterZ);
      parent.add(bar);
      const glow = new THREE.Mesh(new THREE.BoxGeometry(0.055, 0.018, chLen - 0.06), pm.ledGlowMat);
      glow.position.set(midX + ox, 3.24, tblCenterZ);
      parent.add(glow);
      const trim = new THREE.Mesh(new THREE.BoxGeometry(0.092, 0.014, chLen + 0.02), pm.moldingTrim);
      trim.position.set(midX + ox, 3.314, tblCenterZ);
      parent.add(trim);
    });
    [-chLen / 2, chLen / 2].forEach((oz) => {
      const endBar = new THREE.Mesh(new THREE.BoxGeometry(1.04, 0.068, 0.085), pm.moldingBase);
      endBar.position.set(midX, 3.28, tblCenterZ + oz);
      parent.add(endBar);
      const endGlow = new THREE.Mesh(new THREE.BoxGeometry(0.96, 0.018, 0.055), pm.ledGlowMat);
      endGlow.position.set(midX, 3.24, tblCenterZ + oz);
      parent.add(endGlow);
      [-0.44, 0.44].forEach((cx) => {
        const rod = new THREE.Mesh(new THREE.CylinderGeometry(0.005, 0.005, 0.68, 6), mats.chrome);
        rod.position.set(midX + cx, 3.62, tblCenterZ + oz);
        parent.add(rod);
      });
    });

    parent.add(createCeilingCassetteAC(mats, midX, z1 + lenZ * 0.28));
    parent.add(createCeilingCassetteAC(mats, midX, z1 + lenZ * 0.72));
  } else if (variant === 'medium') {
    const mStyle = pm.spec.corridorStyle;
    const roomBayMat =
      mStyle === 'samsung'
        ? mats.brushedTitaniumMat
        : mStyle === 'boutique'
        ? mats.travertineMarble
        : mStyle === 'naver'
        ? mats.concreteArchitectural
        : mStyle === 'nordic' || mStyle === 'japandi'
        ? pm.baffleMat
        : mStyle === 'maritime'
        ? mats.teakDeckMat
        : mStyle === 'loft'
        ? mats.loftBrickMat
        : mats.wallTechWoodFadeable;
    // 2) MEDIUM HYBRID VIDEO CONFERENCE ROOM (12~14 seats + Dual 75" 4K VC Displays + PTZ Camera + Studio Halo Light)
    const vcWall = new THREE.Mesh(new THREE.BoxGeometry(0.08, 3.74, lenZ - 0.22), pm.accentWall);
    vcWall.position.set(-8.84, 1.88, midZ);
    parent.add(vcWall);

    // Real 3D vertical fluted acoustic timber slats + warm vertical LED light channels flanking dual 75" displays
    const slatOff = Math.max(1.25, lenZ * 0.36);
    [-slatOff, slatOff].forEach((dz) => {
      if (Math.abs(dz) > lenZ / 2 - 0.35) return;
      const slatBack = new THREE.Mesh(
        new THREE.BoxGeometry(0.04, 3.5, 0.65),
        roomBayMat
      );
      slatBack.position.set(-8.79, 1.85, midZ + dz);
      parent.add(slatBack);
      for (let s = -2; s <= 2; s++) {
        const fin = new THREE.Mesh(new THREE.BoxGeometry(0.036, 3.44, 0.036), pm.baffleMat);
        fin.position.set(-8.76, 1.85, midZ + dz + s * 0.11);
        parent.add(fin);
      }
      const vcGlow = new THREE.Mesh(new THREE.BoxGeometry(0.018, 3.4, 0.018), pm.ledGlowMat);
      vcGlow.position.set(-8.76, 1.85, midZ + dz + (dz < 0 ? 0.34 : -0.34));
      parent.add(vcGlow);

      if (mStyle === 'boutique' || mStyle === 'maritime') {
        const mPlate = new THREE.Mesh(new THREE.CylinderGeometry(0.048, 0.048, 0.02, 12), pm.moldingTrim);
        mPlate.rotation.z = Math.PI / 2;
        mPlate.position.set(-8.74, 2.08, midZ + dz);
        parent.add(mPlate);
        const mGlobe = new THREE.Mesh(new THREE.SphereGeometry(0.072, 12, 10), mats.warmLedGlow);
        mGlobe.position.set(-8.68, 2.16, midZ + dz);
        parent.add(mGlobe);
      }
    });

    // Dual 75" 4K Video Conferencing Displays on -X wall facing +X (into room & glass corridor!)
    [-0.86, 0.86].forEach((dz, idx) => {
      parent.add(
        createWallTVDisplay(mats, -8.76, 1.72, midZ + dz, Math.PI / 2, 1.56, 0.9, {
          screenMat: idx === 0 ? mats.screenVC : mats.screenPresentation,
          hasSoundbar: true,
          hasCamera: idx === 0,
        })
      );
    });

    // Architectural AV Equipment Credenza underneath dual VC displays (stone top + paneled doors + brass pulls)
    const credLen = Math.min(3.2, lenZ - 0.6);
    const cred = new THREE.Mesh(new THREE.BoxGeometry(0.46, 0.54, credLen), pm.accentWall);
    cred.position.set(-8.52, 0.28, midZ);
    cred.castShadow = true;
    parent.add(cred);
    const credCap = new THREE.Mesh(
      new THREE.BoxGeometry(0.5, 0.03, credLen + 0.04),
      pm.spec.corridorStyle === 'samsung' ? mats.brushedTitaniumMat : mats.terrazzoStone
    );
    credCap.position.set(-8.52, 0.565, midZ);
    parent.add(credCap);
    [-credLen * 0.32, 0, credLen * 0.32].forEach((dz) => {
      const pull = new THREE.Mesh(new THREE.BoxGeometry(0.016, 0.16, 0.014), pm.moldingTrim);
      pull.position.set(-8.28, 0.34, midZ + dz);
      parent.add(pull);
    });

    // 12~14 Seat Conference Table oriented along X so every seat sees the dual VC screens!
    const chairsPerSide = seatCount >= 14 ? 6 : 5;
    const tblW = Math.min(4.2, chairsPerSide * 0.68 + 0.5);
    parent.add(
      createConferenceTable(
        mats,
        -4.85,
        midZ,
        tblW,
        1.24,
        chairsPerSide,
        pm.deskTop,
        mats.chairBlk,
        { frameMat: pm.deskFrame }
      )
    );
    // Tabletop angled VC Room Touch Controller Tablet + Floating Glass Whiteboard + Corner Planter
    const vcCtrlBase = new THREE.Mesh(new THREE.BoxGeometry(0.14, 0.055, 0.18), mats.moldingDark);
    vcCtrlBase.position.set(-4.85 - tblW * 0.28, 0.79, midZ);
    vcCtrlBase.rotation.z = -0.38;
    parent.add(vcCtrlBase);
    const vcCtrlScr = new THREE.Mesh(
      new THREE.BoxGeometry(0.01, 0.085, 0.16),
      new THREE.MeshBasicMaterial({ color: 0x38bdf8 })
    );
    vcCtrlScr.position.set(-4.85 - tblW * 0.28 + 0.045, 0.81, midZ);
    vcCtrlScr.rotation.z = -0.38;
    parent.add(vcCtrlScr);

    parent.add(createWallGlassWhiteboard(mats, -4.85, 1.65, z2 - 0.11, Math.PI, 1.9, 1.02));
    parent.add(createPlant(mats, -1.72, z1 + 0.58, 0.86));

    // Two head chairs at the +X end facing the dual VC displays
    [-0.36, 0.36].forEach((czOff) => {
      parent.add(
        createErgonomicChair(mats, -4.85 + tblW / 2 + 0.42, midZ + czOff, Math.PI / 2, {
          fabricMat: mats.chairBlk,
          baseMat: mats.chrome,
          hasHeadrest: false,
          scale: 0.86,
        })
      );
    });

    // Complete 4-Sided Suspended VC Studio Soft-Lighting Rectangular Halo Frame + Suspension Cables
    const haloMat = pm.ledGlowMat;
    const ringY = 3.28;
    const rLen = tblW - 0.35;
    [-0.62, 0.62].forEach((dz) => {
      const housing = new THREE.Mesh(new THREE.BoxGeometry(rLen, 0.055, 0.075), pm.moldingBase);
      housing.position.set(-4.85, ringY, midZ + dz);
      parent.add(housing);
      const emit = new THREE.Mesh(new THREE.BoxGeometry(rLen - 0.06, 0.016, 0.048), haloMat);
      emit.position.set(-4.85, ringY - 0.032, midZ + dz);
      parent.add(emit);
    });
    [-rLen / 2, rLen / 2].forEach((dx) => {
      const endH = new THREE.Mesh(new THREE.BoxGeometry(0.075, 0.055, 1.32), pm.moldingBase);
      endH.position.set(-4.85 + dx, ringY, midZ);
      parent.add(endH);
      const endE = new THREE.Mesh(new THREE.BoxGeometry(0.048, 0.016, 1.24), haloMat);
      endE.position.set(-4.85 + dx, ringY - 0.032, midZ);
      parent.add(endE);
      [-0.58, 0.58].forEach((dz) => {
        const wire = new THREE.Mesh(new THREE.CylinderGeometry(0.004, 0.004, 0.68, 6), mats.chrome);
        wire.position.set(-4.85 + dx, ringY + 0.34, midZ + dz);
        parent.add(wire);
      });
    });

    parent.add(createCeilingCassetteAC(mats, -4.85, midZ));
  } else {
    const mStyle = pm.spec.corridorStyle;
    const roomBayMat =
      mStyle === 'samsung'
        ? mats.brushedTitaniumMat
        : mStyle === 'boutique'
        ? mats.travertineMarble
        : mStyle === 'naver'
        ? mats.concreteArchitectural
        : mStyle === 'nordic' || mStyle === 'japandi'
        ? pm.baffleMat
        : mStyle === 'maritime'
        ? mats.teakDeckMat
        : mStyle === 'loft'
        ? mats.loftBrickMat
        : mats.wallTechWoodFadeable;
    // 3) SMALL FOCUSED HUDDLE MEETING ROOM (6~8 seats + 65" Display + 3D Acoustic Slats + Glass Whiteboard + Credenza)
    const accentSpan = Math.max(1.8, lenZ - 0.5);
    const accent = new THREE.Mesh(
      new THREE.BoxGeometry(0.045, 3.55, accentSpan),
      roomBayMat
    );
    accent.position.set(-8.82, 1.82, midZ);
    parent.add(accent);

    [-accentSpan / 2 + 0.08, accentSpan / 2 - 0.08].forEach((dz) => {
      const vGlow = new THREE.Mesh(new THREE.BoxGeometry(0.018, 3.44, 0.018), pm.ledGlowMat);
      vGlow.position.set(-8.78, 1.82, midZ + dz);
      parent.add(vGlow);
    });

    if (mStyle === 'naver') {
      parent.add(createLivingMossWall(mats, -4.95, z1 + 0.16, 0, 1.65, 2.4));
    } else {
      addFramedGalleryArt(parent, mats, pm, -4.95, 1.88, z1 + 0.16, 0, 1.52, 0.96, 1);
    }

    // Real 3D vertical acoustic timber ribs flanking the huddle screen
    const slatCount = Math.max(8, Math.floor(accentSpan / 0.18));
    for (let i = 0; i < slatCount; i++) {
      const sz = midZ - accentSpan / 2 + 0.1 + ((accentSpan - 0.2) * i) / Math.max(1, slatCount - 1);
      if (Math.abs(sz - midZ) < 0.78) continue;
      const rib = new THREE.Mesh(new THREE.BoxGeometry(0.034, 3.48, 0.034), pm.baffleMat);
      rib.position.set(-8.785, 1.82, sz);
      parent.add(rib);
    }

    parent.add(
      createWallTVDisplay(mats, -8.76, 1.68, midZ, Math.PI / 2, 1.5, 0.86, {
        screenMat: mats.screenPresentation,
        hasSoundbar: true,
        hasCamera: true,
      })
    );

    // Slim Stone-Capped Huddle Credenza underneath TV + Floating Frameless Glass Whiteboard + Corner Planter
    const sCredLen = Math.min(2.0, lenZ - 0.8);
    const sCred = new THREE.Mesh(new THREE.BoxGeometry(0.4, 0.52, sCredLen), pm.accentWall);
    sCred.position.set(-8.56, 0.26, midZ);
    sCred.castShadow = true;
    parent.add(sCred);
    const sCredTop = new THREE.Mesh(
      new THREE.BoxGeometry(0.44, 0.028, sCredLen + 0.04),
      pm.spec.corridorStyle === 'samsung' ? mats.brushedTitaniumMat : mats.terrazzoStone
    );
    sCredTop.position.set(-8.56, 0.534, midZ);
    parent.add(sCredTop);

    parent.add(createWallGlassWhiteboard(mats, -4.95, 1.62, z2 - 0.11, Math.PI, 1.65, 0.96));
    parent.add(createPlant(mats, -1.72, z2 - 0.56, 0.82));

    const perSide = seatCount >= 8 ? 4 : 3;
    const tblW = perSide >= 4 ? 2.85 : 2.35;
    parent.add(
      createConferenceTable(
        mats,
        -4.95,
        midZ,
        tblW,
        1.1,
        perSide,
        pm.deskTop,
        pm.dongbanFelt,
        { frameMat: pm.deskFrame }
      )
    );
    addLinearOfficePendant(parent, mats, pm, -4.95, midZ, tblW - 0.3, 3.16);
    parent.add(createCeilingCassetteAC(mats, -4.95, midZ));
  }
}

/**
 * Relocated Executive Suite (상생·동반 담당실 · +X Far End: Z = execStartZ ~ 42.8m)
 * - Open corridor face (X = +1.1m — NO glass door or wall!)
 * - Fluted oak accent divider wall on Z = execStartZ
 * - Executive walnut L-desk, 6-seat guest table, woven rug, gallery art, water purifier, plant, cassette AC
 */
function buildRelocatedExecutiveSuite(
  parent: THREE.Group,
  ctx: RemodelBuildContext,
  pm: PlanMaterials,
  z1: number,
  z2: number
) {
  const { mats } = ctx;
  const style = pm.spec.corridorStyle;
  const midZ = (z1 + z2) / 2;
  const lenZ = z2 - z1;

  // Solid architectural divider wall between 동반성장부 & 상생·동반 담당실 at Z = z1
  addTechDividerWall(parent, pm, 'bottom', z1);

  // Executive Feature Wall on +Z face of Z=z1 divider wall tailored to architectural theme
  const execFeatureMat =
    style === 'samsung'
      ? mats.brushedTitaniumMat
      : style === 'naver'
      ? mats.concreteArchitectural
      : style === 'boutique'
      ? mats.travertineMarble
      : style === 'maritime'
      ? mats.teakDeckMat
      : style === 'japandi'
      ? mats.limewashMat
      : style === 'loft'
      ? mats.loftBrickMat
      : mats.wallTambaFadeable;
  const execWoodPanel = new THREE.Mesh(new THREE.BoxGeometry(7.72, 3.72, 0.045), execFeatureMat);
  execWoodPanel.position.set(5.05, 1.88, z1 + 0.1);
  execWoodPanel.receiveShadow = true;
  parent.add(execWoodPanel);

  if (style === 'naver') {
    parent.add(createLivingMossWall(mats, 5.05, z1 + 0.22, 0, 3.2, 3.1));
  } else if (style === 'samsung') {
    // Minimalist pearl-white architectural center panel with Corporate Identity Plaque + slender silver fins
    const centerPanel = new THREE.Mesh(new THREE.BoxGeometry(2.8, 3.48, 0.03), mats.whiteApp);
    centerPanel.position.set(5.05, 1.88, z1 + 0.125);
    parent.add(centerPanel);
    const idBezel = new THREE.Mesh(new THREE.BoxGeometry(1.96, 1.24, 0.024), mats.alum);
    idBezel.position.set(5.05, 2.02, z1 + 0.142);
    parent.add(idBezel);
    const idPlaque = new THREE.Mesh(new THREE.BoxGeometry(1.9, 1.18, 0.028), mats.samsungIdentityMat);
    idPlaque.position.set(5.05, 2.02, z1 + 0.148);
    parent.add(idPlaque);
    [2.1, 3.55, 6.55, 8.0].forEach((fx) => {
      const fin = new THREE.Mesh(new THREE.BoxGeometry(0.038, 3.66, 0.048), mats.alum);
      fin.position.set(fx, 1.88, z1 + 0.135);
      parent.add(fin);
    });
    const topWash = new THREE.Mesh(new THREE.BoxGeometry(7.2, 0.016, 0.018), pm.ledGlowMat);
    topWash.position.set(5.05, 3.68, z1 + 0.13);
    parent.add(topWash);
  } else if (style === 'boutique' || style === 'maritime') {
    // Sculpted twin brushed-brass / bronze & alabaster architectural wall sconces flanking executive wall
    [2.65, 7.45].forEach((sx) => {
      const backplate = new THREE.Mesh(new THREE.CylinderGeometry(0.055, 0.055, 0.02, 14), pm.moldingTrim);
      backplate.rotation.x = Math.PI / 2;
      backplate.position.set(sx, 2.25, z1 + 0.135);
      parent.add(backplate);
      const diffuser = new THREE.Mesh(new THREE.CylinderGeometry(0.042, 0.042, 0.44, 14), mats.warmLedGlow);
      diffuser.position.set(sx, 2.25, z1 + 0.18);
      parent.add(diffuser);
      const capTop = new THREE.Mesh(new THREE.CylinderGeometry(0.048, 0.048, 0.032, 14), pm.moldingTrim);
      capTop.position.set(sx, 2.48, z1 + 0.18);
      parent.add(capTop);
      const capBot = new THREE.Mesh(new THREE.CylinderGeometry(0.048, 0.048, 0.032, 14), pm.moldingTrim);
      capBot.position.set(sx, 2.02, z1 + 0.18);
      parent.add(capBot);
    });
    if (style === 'maritime') {
      const oceanBand = new THREE.Mesh(new THREE.BoxGeometry(7.6, 0.96, 0.024), pm.lowerWainscot);
      oceanBand.position.set(5.05, 0.56, z1 + 0.125);
      parent.add(oceanBand);
      [1.06, 2.25, 3.45].forEach((sy) => {
        const strake = new THREE.Mesh(new THREE.BoxGeometry(7.55, 0.022, 0.028), mats.bronzeTrimMat);
        strake.position.set(5.05, sy, z1 + 0.132);
        parent.add(strake);
      });
      // Central brass maritime compass-horizon relief medallion
      const compassRing = new THREE.Mesh(new THREE.TorusGeometry(0.42, 0.018, 10, 28), mats.bronzeTrimMat);
      compassRing.position.set(5.05, 2.25, z1 + 0.14);
      parent.add(compassRing);
    }
  } else if (style === 'japandi') {
    // Japandi Zen Executive Suite: Pale ash slats + central backlit shoji screen halo
    for (let sx = 1.65; sx <= 8.45; sx += 0.2) {
      if (sx > 3.7 && sx < 6.4) continue;
      const slat = new THREE.Mesh(new THREE.BoxGeometry(0.044, 3.62, 0.036), pm.baffleMat);
      slat.position.set(sx, 1.88, z1 + 0.132);
      parent.add(slat);
    }
    const shojiGlow = new THREE.Mesh(new THREE.BoxGeometry(2.3, 2.1, 0.018), pm.ledGlowMat);
    shojiGlow.position.set(5.05, 2.05, z1 + 0.13);
    parent.add(shojiGlow);
    [-0.75, 0, 0.75].forEach((gx) => {
      const barV = new THREE.Mesh(new THREE.BoxGeometry(0.028, 2.12, 0.028), pm.baffleMat);
      barV.position.set(5.05 + gx, 2.05, z1 + 0.142);
      parent.add(barV);
    });
    [-0.55, 0, 0.55].forEach((gy) => {
      const barH = new THREE.Mesh(new THREE.BoxGeometry(2.32, 0.028, 0.028), pm.baffleMat);
      barH.position.set(5.05, 2.05 + gy, z1 + 0.142);
      parent.add(barH);
    });
  } else if (style === 'loft') {
    // Seongsu/Soho Loft Executive Suite: Steel I-Beam verticals + suspended industrial smoked-oak shelving + Edison sconces
    [2.15, 3.75, 6.35, 7.95].forEach((fx) => {
      const col = new THREE.Mesh(new THREE.BoxGeometry(0.075, 3.66, 0.055), pm.moldingBase);
      col.position.set(fx, 1.88, z1 + 0.135);
      parent.add(col);
    });
    [1.65, 2.25].forEach((sy, sIdx) => {
      const shelf = new THREE.Mesh(new THREE.BoxGeometry(2.35, 0.038, 0.24), mats.darkWood);
      shelf.position.set(5.05, sy, z1 + 0.22);
      parent.add(shelf);
      const bracketL = new THREE.Mesh(new THREE.BoxGeometry(0.03, 0.18, 0.24), pm.moldingBase);
      bracketL.position.set(4.02, sy - 0.07, z1 + 0.22);
      parent.add(bracketL);
      const bracketR = new THREE.Mesh(new THREE.BoxGeometry(0.03, 0.18, 0.24), pm.moldingBase);
      bracketR.position.set(6.08, sy - 0.07, z1 + 0.22);
      parent.add(bracketR);
      const bookGroup = new THREE.Mesh(
        new THREE.BoxGeometry(0.32, 0.2, 0.16),
        sIdx === 0 ? pm.moldingTrim : pm.accentWall
      );
      bookGroup.position.set(4.55 + sIdx * 0.9, sy + 0.12, z1 + 0.22);
      parent.add(bookGroup);
    });
    [2.95, 7.15].forEach((sx) => {
      const sconceArm = new THREE.Mesh(new THREE.BoxGeometry(0.024, 0.024, 0.14), pm.moldingBase);
      sconceArm.position.set(sx, 2.32, z1 + 0.18);
      parent.add(sconceArm);
      const sconceShade = new THREE.Mesh(new THREE.CylinderGeometry(0.025, 0.085, 0.07, 14), pm.moldingBase);
      sconceShade.position.set(sx, 2.28, z1 + 0.24);
      parent.add(sconceShade);
      const bulb = new THREE.Mesh(new THREE.SphereGeometry(0.04, 10, 8), mats.warmLedGlow);
      bulb.position.set(sx, 2.22, z1 + 0.24);
      parent.add(bulb);
    });
    const topWash = new THREE.Mesh(new THREE.BoxGeometry(7.2, 0.018, 0.02), pm.ledGlowMat);
    topWash.position.set(5.05, 3.68, z1 + 0.14);
    parent.add(topWash);
  } else {
    // Gallery & Nordic: 3D vertical fluted architectural wood/birch relief slats + indirect top wash
    const slatMat = style === 'nordic' ? pm.baffleMat : mats.wallTambaFadeable;
    for (let sx = 1.65; sx <= 8.45; sx += 0.24) {
      if (sx > 3.6 && sx < 6.5) continue;
      const slat = new THREE.Mesh(new THREE.BoxGeometry(0.055, 3.62, 0.04), slatMat);
      slat.position.set(sx, 1.88, z1 + 0.135);
      parent.add(slat);
    }
    const topWash = new THREE.Mesh(new THREE.BoxGeometry(7.2, 0.018, 0.02), pm.ledGlowMat);
    topWash.position.set(5.05, 3.68, z1 + 0.14);
    parent.add(topWash);
  }

  // Overhead corridor portal ceiling beam (open corridor entrance — NO glass door!)
  const execCeilingTrim = new THREE.Mesh(new THREE.BoxGeometry(0.1, 0.14, lenZ), pm.moldingBase);
  execCeilingTrim.position.set(1.1, 3.93, midZ);
  parent.add(execCeilingTrim);
  const execCeilingInlay = new THREE.Mesh(new THREE.BoxGeometry(0.11, 0.02, lenZ), pm.moldingTrim);
  execCeilingInlay.position.set(1.1, 3.855, midZ);
  parent.add(execCeilingInlay);

  // Executive woven area carpet
  const execCarpet = new THREE.Mesh(
    new THREE.PlaneGeometry(7.6, lenZ - 0.24),
    mats.wovenRugMat
  );
  execCarpet.rotation.x = -Math.PI / 2;
  execCarpet.position.set(5.05, 0.018, midZ);
  execCarpet.receiveShadow = true;
  parent.add(execCarpet);

  // Executive Desk (window side) + Acoustic Screen + 6-Seat Guest Conference Table (corridor side)
  parent.add(
    createModernDeskUnit(mats, 7.35, midZ, -Math.PI / 2, {
      topMat: style === 'samsung' ? pm.deskTop : mats.darkWood,
      frameMat: pm.deskFrame,
      accentTrayMat: pm.dongbanFelt,
      curvedUltraWide: style === 'samsung',
      deskSucculent: style === 'naver',
      hasTaskLamp: true,
      hasNameplate: true,
    })
  );
  // Designer reading armchair tucked cleanly into executive window corner
  parent.add(
    createDesignerLoungeArmchair(
      mats,
      7.65,
      z2 - 1.15,
      -Math.PI * 0.72,
      pm.sofaFabric,
      pm.sofaPillow,
      style === 'samsung' ? mats.brushedTitaniumMat : mats.darkWood
    )
  );
  if (style === 'samsung') {
    parent.add(createSmartAirPurifierTower(mats, 1.58, z2 - 1.32, Math.PI / 2));
  }
  parent.add(createModernPartition(mats, 5.65, midZ, Math.min(3.4, lenZ - 1.3), Math.PI / 2, pm.dongbanFelt, 1.38));
  parent.add(
    createConferenceTable(
      mats,
      3.45,
      midZ,
      2.55,
      1.12,
      3,
      style === 'boutique' ? mats.travertineMarble : style === 'samsung' ? pm.deskTop : mats.darkWood,
      mats.chairBlk,
      { frameMat: pm.deskFrame }
    )
  );

  // Rear showcase / credenza + art tailored per theme
  if (style === 'boutique') {
    parent.add(createBoutiqueDisplayVitrine(mats, 5.1, z2 - 0.36, Math.PI, 2.2));
    parent.add(createArcFloorLamp(mats, 2.05, midZ - 1.1, -0.45, pm.moldingTrim));
  } else {
    // Architectural Executive Credenza with recessed plinth, 4 paneled doors, champagne-brass pulls, stone top & curated decor
    const credMat = style === 'samsung' ? mats.brushedTitaniumMat : mats.darkWood;
    const credPlinth = new THREE.Mesh(new THREE.BoxGeometry(2.74, 0.08, 0.42), mats.moldingDark);
    credPlinth.position.set(5.1, 0.04, z2 - 0.44);
    parent.add(credPlinth);

    const credenza = new THREE.Mesh(new THREE.BoxGeometry(2.84, 0.68, 0.48), credMat);
    credenza.position.set(5.1, 0.42, z2 - 0.44);
    credenza.castShadow = true;
    credenza.receiveShadow = true;
    parent.add(credenza);

    const credTop = new THREE.Mesh(new THREE.BoxGeometry(2.88, 0.032, 0.51), mats.terrazzoStone);
    credTop.position.set(5.1, 0.776, z2 - 0.44);
    credTop.castShadow = true;
    parent.add(credTop);

    // 4 recessed door seams + satin-brass vertical pulls on front (-Z) face
    [-1.02, -0.34, 0.34, 1.02].forEach((dx, idx) => {
      const door = new THREE.Mesh(new THREE.BoxGeometry(0.64, 0.6, 0.022), credMat);
      door.position.set(5.1 + dx, 0.42, z2 - 0.685);
      parent.add(door);
      const pullOff = idx % 2 === 0 ? 0.25 : -0.25;
      const pull = new THREE.Mesh(new THREE.BoxGeometry(0.014, 0.2, 0.02), mats.moldingChampagne);
      pull.position.set(5.1 + dx + pullOff, 0.46, z2 - 0.702);
      parent.add(pull);
    });

    // Curated Executive Credenza Decor: sculptural brass vessel, stacked architecture books & warm table lamp
    const bowl = new THREE.Mesh(new THREE.CylinderGeometry(0.14, 0.075, 0.09, 16), mats.trophyGold);
    bowl.position.set(5.1, 0.838, z2 - 0.44);
    parent.add(bowl);

    [0, 1, 2].forEach((bi) => {
      const book = new THREE.Mesh(
        new THREE.BoxGeometry(0.28 - bi * 0.02, 0.026, 0.21 - bi * 0.01),
        bi === 1 ? mats.binderBlue : bi === 2 ? mats.moldingChampagne : mats.steelDark
      );
      book.position.set(4.15, 0.805 + bi * 0.027, z2 - 0.44);
      book.rotation.y = (bi - 1) * 0.08;
      parent.add(book);
    });

    const lampBase = new THREE.Mesh(new THREE.CylinderGeometry(0.07, 0.095, 0.22, 14), mats.moldingChampagne);
    lampBase.position.set(6.05, 0.9, z2 - 0.44);
    parent.add(lampBase);
    const lampShade = new THREE.Mesh(
      new THREE.CylinderGeometry(0.13, 0.17, 0.19, 18),
      mats.warmLedGlow
    );
    lampShade.position.set(6.05, 1.09, z2 - 0.44);
    parent.add(lampShade);

    addFramedGalleryArt(parent, mats, pm, 5.1, 2.02, z2 - 0.18, Math.PI, 1.9, 1.15, 2);
  }

  addLinearOfficePendant(parent, mats, pm, 3.45, midZ, 2.4, 3.16);
  parent.add(createWaterPurifier(mats, 1.58, z2 - 0.55, Math.PI, 'standing'));
  parent.add(createPlant(mats, 1.55, z1 + 0.55, 0.96));
  parent.add(createCoatRack(mats, 8.35, z1 + 0.65, -Math.PI / 2));
  parent.add(createCeilingCassetteAC(mats, 5.2, midZ));
}

/**
 * Helper: Sculpted Round Lounge Coffee Table + Twin Pouf Stools for Office Collaboration Zones
 */
function addOfficeHuddleCoffeeSet(
  parent: THREE.Group,
  mats: MaterialLibrary,
  pm: PlanMaterials,
  cx: number,
  cz: number
) {
  const style = pm.spec.corridorStyle;
  const topMat =
    style === 'boutique'
      ? mats.travertineMarble
      : style === 'maritime'
      ? mats.teakDeckMat
      : style === 'japandi'
      ? mats.ashWoodMat
      : style === 'loft'
      ? mats.microCementMat
      : mats.terrazzoStone;
  const tableTop = new THREE.Mesh(new THREE.CylinderGeometry(0.55, 0.535, 0.034, 28), topMat);
  tableTop.position.set(cx, 0.422, cz);
  tableTop.castShadow = true;
  tableTop.receiveShadow = true;
  parent.add(tableTop);

  const tableRim = new THREE.Mesh(new THREE.TorusGeometry(0.545, 0.009, 8, 28), pm.moldingTrim);
  tableRim.rotation.x = Math.PI / 2;
  tableRim.position.set(cx, 0.41, cz);
  parent.add(tableRim);

  // Sculpted Architectural Fluted Drum Pedestal (12 vertical timber/stone ribs around drum core)
  const drumCore = new THREE.Mesh(new THREE.CylinderGeometry(0.21, 0.22, 0.4, 18), pm.moldingBase);
  drumCore.position.set(cx, 0.2, cz);
  parent.add(drumCore);
  for (let i = 0; i < 12; i++) {
    const a = (Math.PI * 2 * i) / 12;
    const rib = new THREE.Mesh(new THREE.CylinderGeometry(0.022, 0.022, 0.39, 8), pm.baffleMat);
    rib.position.set(cx + Math.cos(a) * 0.215, 0.2, cz + Math.sin(a) * 0.215);
    parent.add(rib);
  }

  // Designer coffee-table stack: hardcover art monograph + walnut tray + ceramic carafe & cups
  const book = new THREE.Mesh(new THREE.BoxGeometry(0.24, 0.024, 0.18), pm.accentWall);
  book.position.set(cx + 0.2, 0.451, cz + 0.1);
  book.rotation.y = 0.28;
  parent.add(book);

  const tray = new THREE.Mesh(new THREE.CylinderGeometry(0.18, 0.17, 0.012, 18), mats.darkWood);
  tray.position.set(cx - 0.12, 0.445, cz - 0.04);
  parent.add(tray);
  const carafe = new THREE.Mesh(new THREE.CylinderGeometry(0.034, 0.052, 0.14, 12), mats.glassClear);
  carafe.position.set(cx - 0.16, 0.52, cz - 0.06);
  parent.add(carafe);
  [-0.04, 0.07].forEach((ox) => {
    const cup = new THREE.Mesh(new THREE.CylinderGeometry(0.032, 0.025, 0.062, 12), mats.whiteApp);
    cup.position.set(cx - 0.08 + ox, 0.48, cz + ox * 0.35);
    parent.add(cup);
  });

  // Two upholstered bouclé designer pouf ottomans with softly domed cushion tops & brass plinth rings
  [-0.6, 0.6].forEach((ox, idx) => {
    const pMat = idx === 0 ? pm.dongbanFelt : pm.sofaPillow;
    const plinth = new THREE.Mesh(new THREE.CylinderGeometry(0.215, 0.22, 0.04, 20), pm.moldingTrim);
    plinth.position.set(cx + ox, 0.02, cz + 0.68);
    parent.add(plinth);

    const pouf = new THREE.Mesh(new THREE.CylinderGeometry(0.245, 0.23, 0.34, 20), pMat);
    pouf.position.set(cx + ox, 0.21, cz + 0.68);
    pouf.castShadow = true;
    parent.add(pouf);

    const poufCap = new THREE.Mesh(new THREE.SphereGeometry(0.245, 18, 10), pMat);
    poufCap.scale.set(1.0, 0.18, 1.0);
    poufCap.position.set(cx + ox, 0.38, cz + 0.68);
    parent.add(poufCap);
  });
}

/**
 * Spacious Fully-Open 동반성장부 (+X wing, Z = officeStartZ ~ execStartZ, Z=32m wall DEMOLISHED!)
 * - Ergonomic balanced 3.55m center-to-center desk row pitch (24 staff across 4 islands)
 * - Front-entry Team Collaboration Sofa Lounge + Built-in Compact OA Zone + Department Head Suite
 */
function buildOpenDongbanOffice(
  parent: THREE.Group,
  ctx: RemodelBuildContext,
  pm: PlanMaterials,
  zStart: number,
  zEnd: number
) {
  const { mats } = ctx;
  const style = pm.spec.corridorStyle;
  const span = zEnd - zStart;
  const dirZ = zEnd - 2.0;

  // Tightened ergonomic desk row pitch (3.55m center-to-center -> ~1.95m clear aisle between islands)
  const pitch = 3.55;
  const row3 = dirZ - 3.85;
  const rowZs = [row3 - pitch * 3, row3 - pitch * 2, row3 - pitch, row3];

  rowZs.forEach((cz, rIdx) => {
    for (let i = 0; i < 3; i++) {
      const dx = 2.55 + i * 1.48;
      parent.add(
        createModernDeskUnit(mats, dx, cz - 0.42, Math.PI, {
          jacket: (i + rIdx) % 2 === 0,
          topMat: pm.deskTop,
          frameMat: pm.deskFrame,
          accentTrayMat: pm.dongbanFelt,
          curvedUltraWide: style === 'samsung',
          deskSucculent: style === 'naver',
        })
      );
      parent.add(
        createModernDeskUnit(mats, dx, cz + 0.42, 0, {
          jacket: (i + rIdx) % 3 === 0,
          topMat: pm.deskTop,
          frameMat: pm.deskFrame,
          accentTrayMat: pm.dongbanFelt,
          curvedUltraWide: style === 'samsung',
          deskSucculent: style === 'naver',
        })
      );
    }
    parent.add(createModernPartition(mats, 4.03, cz, 4.5, 0, pm.dongbanFelt, 1.18));
    parent.add(createModernCurvedHead(mats, 6.28, cz, 0, pm.deskTop));
    addLinearOfficePendant(parent, mats, pm, 4.42, cz, 4.4, 3.16);
  });

  // Front-Entry Team Collaboration Zone in reclaimed open entry bay [zStart .. rowZs[0] - 1.2]
  const frontDepth = rowZs[0] - 1.15 - zStart;
  if (frontDepth >= 2.8) {
    const loungeX = 4.35;
    if (style === 'samsung') {
      // Samsung R&D Flagship: Glass-Walled Agile Innovation Scrum Pod + Rolling Samsung Flip Pro 55" Easel + Glass Board + Air Care Tower
      parent.add(createSamsungGlassAgilePod(mats, loungeX, zStart + 2.15, 0));
      parent.add(createSamsungFlipEasel(mats, loungeX + 1.95, zStart + 1.95, -Math.PI / 5));
      parent.add(createWallGlassWhiteboard(mats, loungeX + 2.15, 1.68, zStart + 0.14, 0, 1.55, 0.96));
      parent.add(createSmartAirPurifierTower(mats, 1.78, zStart + 1.55, Math.PI / 2));
    } else {
      const sofaZ = zStart + 0.88;
      const huddleRug = new THREE.Mesh(
        new THREE.PlaneGeometry(3.5, Math.min(2.7, frontDepth - 0.3)),
        mats.wovenRugMat
      );
      huddleRug.rotation.x = -Math.PI / 2;
      huddleRug.position.set(loungeX, 0.015, zStart + Math.min(1.65, frontDepth * 0.5));
      huddleRug.receiveShadow = true;
      parent.add(huddleRug);

      parent.add(createSofa(mats, loungeX, sofaZ, 2.45, 0.82, 0, pm.sofaFabric, pm.sofaPillow));
      addOfficeHuddleCoffeeSet(parent, mats, pm, loungeX, sofaZ + 1.12);
      addLinearOfficePendant(parent, mats, pm, loungeX, sofaZ + 0.85, 2.2, 3.16);

      if (style === 'gallery') {
        // Gallery White Signature: Sculptural Travertine Art Plinth Pedestal + Mid-Century Designer Armchair
        const plinth = new THREE.Mesh(new THREE.BoxGeometry(0.46, 0.94, 0.46), mats.travertineMarble);
        plinth.position.set(1.88, 0.47, zStart + 1.52);
        plinth.castShadow = true;
        parent.add(plinth);
        const sculpt = new THREE.Mesh(new THREE.TorusKnotGeometry(0.14, 0.036, 48, 8), mats.trophyGold);
        sculpt.position.set(1.88, 1.16, zStart + 1.52);
        parent.add(sculpt);
        parent.add(
          createDesignerLoungeArmchair(
            mats,
            loungeX + 1.72,
            sofaZ + 0.88,
            -Math.PI / 2.6,
            pm.dongbanFelt,
            pm.sofaPillow,
            pm.moldingTrim
          )
        );
      } else if (style === 'nordic' || style === 'japandi') {
        // Nordic Pavilion & Japandi Zen Signature: Floating Collaboration Board / Shoji Screen + Pale Timber Acoustic Wall Slats
        parent.add(createWallGlassWhiteboard(mats, loungeX + 2.15, 1.65, zStart + 0.14, 0, 1.48, 0.92));
        for (let sx = -1.5; sx <= 1.5; sx += 0.18) {
          const slat = new THREE.Mesh(new THREE.BoxGeometry(0.036, 2.65, 0.036), pm.baffleMat);
          slat.position.set(loungeX + sx, 2.38, zStart + 0.12);
          parent.add(slat);
        }
        if (style === 'japandi') {
          parent.add(
            createDesignerLoungeArmchair(
              mats,
              loungeX + 1.72,
              sofaZ + 0.88,
              -Math.PI / 2.5,
              pm.dongbanFelt,
              pm.sofaPillow,
              pm.baffleMat
            )
          );
          // Traditional cast-iron Tetsubin teapot on wooden tray
          const tetsubin = new THREE.Mesh(new THREE.SphereGeometry(0.065, 14, 12), pm.moldingBase);
          tetsubin.scale.set(1.1, 0.78, 1.1);
          tetsubin.position.set(loungeX + 0.14, 0.485, sofaZ + 1.12);
          parent.add(tetsubin);
        }
      }

      if (style === 'naver') {
        // Naver 1784 Signature: Living Botanical Moss Wall + Birch 1-Person Phone Booth + Library Bookshelf
        parent.add(createLivingMossWall(mats, loungeX, zStart + 0.22, 0, 3.6, 3.25));
        parent.add(
          createAcousticPhoneBooth(mats, 7.95, zStart + 3.75, -Math.PI / 2, {
            shellMat: pm.lowerWainscot,
            interiorMat: pm.dongbanFelt,
          })
        );
        parent.add(
          createLibraryBookshelfDivider(mats, 2.4, zStart + 3.25, 0, 1.85, 2.15, pm.deskTop, pm.moldingBase)
        );
      } else {
        addFramedGalleryArt(parent, mats, pm, loungeX, 1.88, zStart + 0.16, 0, 1.75, 1.05, 1);
      }

      if (style === 'boutique' || style === 'maritime' || style === 'loft') {
        parent.add(createArcFloorLamp(mats, loungeX - 1.62, sofaZ + 0.22, 0.32, pm.moldingTrim));
        parent.add(
          createDesignerLoungeArmchair(
            mats,
            loungeX + 1.75,
            sofaZ + 0.92,
            -Math.PI / 2.5,
            pm.sofaFabric,
            pm.sofaPillow,
            pm.moldingTrim
          )
        );
        parent.add(createLuxuryMarbleSideTable(mats, loungeX + 1.85, sofaZ + 0.15));
        if (frontDepth >= 4.8) {
          parent.add(
            createLibraryBookshelfDivider(
              mats,
              loungeX,
              zStart + 4.25,
              0,
              2.6,
              2.15,
              style === 'maritime' ? mats.teakDeckMat : mats.darkWood,
              style === 'loft' ? pm.moldingBase : pm.moldingTrim
            )
          );
          parent.add(
            createAcousticPhoneBooth(mats, 7.95, zStart + 4.25, -Math.PI / 2, {
              shellMat: style === 'maritime' ? pm.lowerWainscot : style === 'loft' ? pm.moldingBase : mats.darkWood,
              interiorMat: pm.sofaFabric,
            })
          );
        }
      }
    }
  }

  // Naver 1784 & Soho Loft Exposed Industrial Overhead Track Conduit Rails + Directional Spot Canisters
  if (style === 'naver' || style === 'loft') {
    [3.1, 6.0].forEach((tx) => {
      const rail = new THREE.Mesh(new THREE.BoxGeometry(0.04, 0.048, span - 1.2), pm.moldingBase);
      rail.position.set(tx, 3.66, zStart + span / 2);
      parent.add(rail);
      for (let sz = zStart + 1.8; sz <= zEnd - 1.8; sz += 3.8) {
        const spotBody = new THREE.Mesh(new THREE.CylinderGeometry(0.042, 0.042, 0.13, 10), pm.moldingBase);
        spotBody.position.set(tx, 3.57, sz);
        spotBody.rotation.x = 0.25;
        parent.add(spotBody);
        const spotLens = new THREE.Mesh(new THREE.CylinderGeometry(0.032, 0.032, 0.01, 10), mats.warmLedGlow);
        spotLens.position.set(tx, 3.505, sz + 0.016);
        spotLens.rotation.x = 0.25;
        parent.add(spotLens);
      }
    });
  } else if (style === 'samsung') {
    parent.add(createSmartAirPurifierTower(mats, 8.32, dirZ - 1.5, -Math.PI / 2));
  }

  // Biophilic Low Terrazzo Planter Dividers framing the corridor (column-collision-checked!)
  [rowZs[0], rowZs[2]].forEach((pz) => {
    const collidesCol = BUILDING_SPEC.columnPositionsZ.some((cz) => Math.abs(pz - cz) <= 1.15);
    const safeZ = collidesCol ? pz + 1.45 : pz;
    if (safeZ > zStart + 0.8 && safeZ < zEnd - 1.2) {
      addBiophilicPlanterBox(parent, mats, pm, 1.38, safeZ, 1.45);
    }
  });

  // Department Head Desk & 6-seat Collaboration Table near zEnd (adjacent to Executive Suite divider)
  const dirRug = new THREE.Mesh(new THREE.PlaneGeometry(3.4, 2.4), mats.wovenRugMat);
  dirRug.rotation.x = -Math.PI / 2;
  dirRug.position.set(3.4, 0.015, dirZ);
  dirRug.receiveShadow = true;
  parent.add(dirRug);

  addLinearOfficePendant(parent, mats, pm, 3.4, dirZ, 2.4, 3.16);
  addFramedGalleryArt(parent, mats, pm, 6.45, 1.85, zEnd - 0.16, Math.PI, 1.65, 1.05, 1);
  if (style === 'nordic') {
    [-1.12, -0.96, 0.96, 1.12].forEach((ox) => {
      const fin = new THREE.Mesh(new THREE.BoxGeometry(0.036, 2.65, 0.036), pm.baffleMat);
      fin.position.set(6.45 + ox, 2.4, zEnd - 0.14);
      parent.add(fin);
    });
  } else if (style === 'gallery') {
    [1.18, 2.52].forEach((gy) => {
      const brassBar = new THREE.Mesh(new THREE.BoxGeometry(2.2, 0.022, 0.024), pm.moldingTrim);
      brassBar.position.set(6.45, gy, zEnd - 0.14);
      parent.add(brassBar);
    });
  } else if (style === 'boutique') {
    [-1.1, 1.1].forEach((ox) => {
      const plate = new THREE.Mesh(new THREE.CylinderGeometry(0.05, 0.05, 0.022, 12), pm.moldingTrim);
      plate.rotation.x = Math.PI / 2;
      plate.position.set(6.45 + ox, 1.98, zEnd - 0.14);
      parent.add(plate);
      const globe = new THREE.Mesh(new THREE.SphereGeometry(0.075, 12, 10), mats.warmLedGlow);
      globe.position.set(6.45 + ox, 2.08, zEnd - 0.19);
      parent.add(globe);
    });
  }

  parent.add(
    createModernDeskUnit(mats, 7.15, dirZ, Math.PI, {
      topMat: pm.deskTop,
      frameMat: pm.deskFrame,
      accentTrayMat: pm.dongbanFelt,
      curvedUltraWide: style === 'samsung',
      deskSucculent: style === 'naver',
      hasTaskLamp: true,
      hasNameplate: true,
    })
  );
  parent.add(
    createCabinet(mats, 8.2, zEnd - 0.55, Math.PI, 1.2, 0.82, 0.48, mats.wallTechWoodFadeable)
  );
  parent.add(
    createConferenceTable(mats, 3.4, dirZ, 2.5, 1.05, 3, pm.deskTop, mats.chairBlk, {
      frameMat: pm.deskFrame,
    })
  );

  // Built-in Compact Department OA Corner (MFP Copier + Shredder + Standing Water Purifier)
  parent.add(createCopierMFP(mats, 8.25, zStart + 0.92, -Math.PI / 2));
  parent.add(createShredder(mats, 8.32, zStart + 1.85, -Math.PI / 2));
  parent.add(createWaterPurifier(mats, 8.35, zStart + 2.68, -Math.PI / 2, 'standing'));

  parent.add(createCeilingCassetteAC(mats, 5.2, zStart + span * 0.22));
  parent.add(createCeilingCassetteAC(mats, 5.2, zStart + span * 0.54));
  parent.add(createCeilingCassetteAC(mats, 5.2, zStart + span * 0.84));
  parent.add(createCoatRack(mats, 8.32, zStart + span * 0.58, Math.PI / 2));
  parent.add(createPlant(mats, 1.82, zStart + 0.72, 0.92));
  parent.add(createPlant(mats, 1.82, dirZ - 1.5, 0.85));
}

/**
 * Fully-Open 상생협력부 (-X wing, Z = officeStartZ ~ execStartZ)
 * - Ergonomic balanced 3.60m center-to-center desk row pitch (18 staff across 3 islands)
 * - Front-entry Team Collaboration Lounge + Built-in Compact OA Zone + Department Head Suite
 */
function buildOpenSangsaengOffice(
  parent: THREE.Group,
  ctx: RemodelBuildContext,
  pm: PlanMaterials,
  zStart: number,
  zEnd: number
) {
  const { mats } = ctx;
  const style = pm.spec.corridorStyle;
  const span = zEnd - zStart;
  const tailZ = zEnd - 2.05;

  // Tightened ergonomic desk row pitch (3.60m center-to-center -> ~2.0m clear aisle between islands)
  const pitch = 3.6;
  const row2 = tailZ - 3.9;
  const rowZs = [row2 - pitch * 2, row2 - pitch, row2];

  rowZs.forEach((cz, rIdx) => {
    for (let i = 0; i < 3; i++) {
      const dx = -3.4 - i * 1.48;
      parent.add(
        createModernDeskUnit(mats, dx, cz - 0.42, Math.PI, {
          jacket: i === 1 && rIdx === 0,
          topMat: pm.deskTop,
          frameMat: pm.deskFrame,
          accentTrayMat: pm.sangsaengFelt,
          curvedUltraWide: style === 'samsung',
          deskSucculent: style === 'naver',
        })
      );
      parent.add(
        createModernDeskUnit(mats, dx, cz + 0.42, 0, {
          jacket: i === 0 && rIdx === 2,
          topMat: pm.deskTop,
          frameMat: pm.deskFrame,
          accentTrayMat: pm.sangsaengFelt,
          curvedUltraWide: style === 'samsung',
          deskSucculent: style === 'naver',
        })
      );
    }
    parent.add(createModernPartition(mats, -4.88, cz, 4.5, 0, pm.sangsaengFelt, 1.18));
    parent.add(createModernCurvedHead(mats, -7.1, cz, Math.PI, pm.deskTop));
    addLinearOfficePendant(parent, mats, pm, -5.2, cz, 4.4, 3.16);
  });

  // Front-Entry Team Collaboration Zone in reclaimed open front bay [zStart .. rowZs[0] - 1.2]
  const frontDepth = rowZs[0] - 1.15 - zStart;
  if (frontDepth >= 3.0) {
    const loungeX = -4.65;
    if (style === 'samsung') {
      // Samsung R&D Flagship: Glass-Walled Agile Innovation Scrum Pod + Rolling Samsung Flip Pro 55" Easel + Glass Board + Air Purifier Tower
      parent.add(createSamsungGlassAgilePod(mats, loungeX, zStart + 2.2, 0));
      parent.add(createSamsungFlipEasel(mats, loungeX - 1.95, zStart + 1.95, Math.PI / 5));
      parent.add(createWallGlassWhiteboard(mats, loungeX - 2.1, 1.68, zStart + 0.14, 0, 1.55, 0.96));
      parent.add(createSmartAirPurifierTower(mats, -1.78, zStart + 1.55, -Math.PI / 2));
    } else {
      const isGenerousLounge = frontDepth >= 5.2;
      const rugLen = isGenerousLounge ? 4.2 : Math.min(2.8, frontDepth - 0.4);
      const loungeMidZ = isGenerousLounge ? zStart + 2.65 : zStart + Math.min(1.85, frontDepth * 0.5);

      const huddleRug = new THREE.Mesh(new THREE.PlaneGeometry(3.6, rugLen), mats.wovenRugMat);
      huddleRug.rotation.x = -Math.PI / 2;
      huddleRug.position.set(loungeX, 0.015, loungeMidZ);
      huddleRug.receiveShadow = true;
      parent.add(huddleRug);

      if (isGenerousLounge) {
        // Generous Twin-Sofa Flagship Team Lounge (Plan 2 & Plan 5)
        parent.add(createSofa(mats, loungeX, loungeMidZ - 1.3, 2.65, 0.82, 0, pm.sofaFabric, pm.sofaPillow));
        parent.add(createSofa(mats, loungeX, loungeMidZ + 1.3, 2.65, 0.82, Math.PI, pm.sofaFabric, pm.sofaPillow));

        // Sculptural Pill-Shaped Travertine/Terrazzo Lounge Coffee Table with Twin Fluted Pillars & Curated Decor
        const lTopMat =
          style === 'boutique'
            ? mats.travertineMarble
            : style === 'japandi'
            ? mats.ashWoodMat
            : mats.terrazzoStone;
        const tblTop = new THREE.Mesh(new THREE.BoxGeometry(1.18, 0.038, 0.78), lTopMat);
        tblTop.position.set(loungeX, 0.42, loungeMidZ);
        tblTop.castShadow = true;
        tblTop.receiveShadow = true;
        parent.add(tblTop);
        [-0.59, 0.59].forEach((ex) => {
          const endCap = new THREE.Mesh(new THREE.CylinderGeometry(0.39, 0.38, 0.038, 22), lTopMat);
          endCap.position.set(loungeX + ex, 0.42, loungeMidZ);
          endCap.castShadow = true;
          parent.add(endCap);
          const pillar = new THREE.Mesh(new THREE.CylinderGeometry(0.18, 0.2, 0.4, 18), pm.baffleMat);
          pillar.position.set(loungeX + ex * 0.85, 0.2, loungeMidZ);
          parent.add(pillar);
        });
        const lBook = new THREE.Mesh(new THREE.BoxGeometry(0.28, 0.026, 0.21), pm.accentWall);
        lBook.position.set(loungeX - 0.36, 0.452, loungeMidZ + 0.06);
        lBook.rotation.y = 0.14;
        parent.add(lBook);
        const lVase = new THREE.Mesh(new THREE.CylinderGeometry(0.055, 0.078, 0.18, 14), pm.moldingTrim);
        lVase.position.set(loungeX + 0.28, 0.525, loungeMidZ - 0.08);
        parent.add(lVase);

        addFramedGalleryArt(parent, mats, pm, -8.79, 2.02, loungeMidZ, Math.PI / 2, 1.75, 1.08, 2);
        addLinearOfficePendant(parent, mats, pm, loungeX, loungeMidZ, 2.4, 3.16);

        if (style === 'nordic' || style === 'japandi') {
          parent.add(
            createDesignerLoungeArmchair(
              mats,
              loungeX - 1.88,
              loungeMidZ,
              Math.PI / 2,
              pm.sangsaengFelt,
              pm.sofaPillow,
              pm.baffleMat
            )
          );
          if (style === 'nordic') {
            parent.add(createWallGlassWhiteboard(mats, loungeX, 1.68, zStart + 0.14, 0, 1.8, 0.96));
          } else {
            // Japandi backlit shoji lantern screen & basalt side table + tall zen floor planter
            const shojiScreen = new THREE.Mesh(new THREE.BoxGeometry(2.1, 2.4, 0.045), pm.ledGlowMat);
            shojiScreen.position.set(loungeX, 1.75, zStart + 0.15);
            parent.add(shojiScreen);
            [-0.7, 0, 0.7].forEach((gx) => {
              const barV = new THREE.Mesh(new THREE.BoxGeometry(0.028, 2.44, 0.055), pm.baffleMat);
              barV.position.set(loungeX + gx, 1.75, zStart + 0.16);
              parent.add(barV);
            });
            parent.add(createLuxuryMarbleSideTable(mats, loungeX - 1.92, loungeMidZ - 0.85));
            parent.add(
              createAcousticPhoneBooth(mats, -7.95, zStart + 5.1, Math.PI / 2, {
                shellMat: mats.ashWoodMat,
                interiorMat: pm.sangsaengFelt,
              })
            );
          }
        }

        if (style === 'boutique') {
          parent.add(createArcFloorLamp(mats, -6.35, loungeMidZ - 1.25, 0.35, pm.moldingTrim));
          parent.add(createBoutiqueDisplayVitrine(mats, -4.65, zStart + 0.35, 0, 1.8));
          parent.add(
            createDesignerLoungeArmchair(
              mats,
              loungeX - 1.92,
              loungeMidZ,
              Math.PI / 2,
              pm.sofaFabric,
              pm.sofaPillow,
              pm.moldingTrim
            )
          );
          parent.add(createLuxuryMarbleSideTable(mats, loungeX - 1.92, loungeMidZ - 0.85));
          parent.add(
            createAcousticPhoneBooth(mats, -7.95, zStart + 5.1, Math.PI / 2, {
              shellMat: mats.darkWood,
              interiorMat: pm.sofaFabric,
            })
          );
        }
      } else {
        // Compact Designer Sofa + Round Coffee Table + Poufs (Plan 1, 3)
        const sofaZ = zStart + 0.96;
        parent.add(createSofa(mats, loungeX, sofaZ, 2.45, 0.82, 0, pm.sofaFabric, pm.sofaPillow));
        addOfficeHuddleCoffeeSet(parent, mats, pm, loungeX, sofaZ + 1.15);
        addLinearOfficePendant(parent, mats, pm, loungeX, sofaZ + 0.9, 2.2, 3.16);

        if (style === 'gallery' || style === 'maritime' || style === 'loft') {
          parent.add(
            createDesignerLoungeArmchair(
              mats,
              loungeX - 1.72,
              sofaZ + 0.9,
              Math.PI / 2.6,
              style === 'gallery' ? pm.sangsaengFelt : pm.sofaFabric,
              pm.sofaPillow,
              pm.moldingTrim
            )
          );
          if (style === 'maritime' || style === 'loft') {
            parent.add(createArcFloorLamp(mats, loungeX + 1.55, sofaZ + 0.25, -0.32, pm.moldingTrim));
            parent.add(
              createAcousticPhoneBooth(mats, -7.95, zStart + 3.85, Math.PI / 2, {
                shellMat: style === 'maritime' ? pm.lowerWainscot : pm.moldingBase,
                interiorMat: pm.sofaFabric,
              })
            );
            parent.add(
              createLibraryBookshelfDivider(
                mats,
                -2.55,
                zStart + 3.4,
                0,
                1.85,
                2.15,
                style === 'maritime' ? mats.teakDeckMat : mats.darkWood,
                style === 'loft' ? pm.moldingBase : pm.moldingTrim
              )
            );
          }
        }

        if (style === 'naver') {
          parent.add(createLivingMossWall(mats, loungeX, zStart + 0.22, 0, 3.6, 3.25));
          parent.add(
            createAcousticPhoneBooth(mats, -7.95, zStart + 3.85, Math.PI / 2, {
              shellMat: pm.lowerWainscot,
              interiorMat: pm.sangsaengFelt,
            })
          );
          parent.add(
            createLibraryBookshelfDivider(mats, -2.55, zStart + 3.4, 0, 1.85, 2.15, pm.deskTop, pm.moldingBase)
          );
        } else {
          addFramedGalleryArt(parent, mats, pm, loungeX, 1.88, zStart + 0.16, 0, 1.75, 1.05, 2);
        }
      }
    }
  }

  // Biophilic Low Terrazzo Planter Dividers framing the corridor promenade (X=-1.35m)
  addBiophilicPlanterBox(parent, mats, pm, -1.35, rowZs[0], 1.55);
  addBiophilicPlanterBox(parent, mats, pm, -1.35, rowZs[2], 1.55);

  // Per-Plan Bespoke Architectural Feature Wall Bays along -X Perimeter Wall
  [rowZs[0], rowZs[2]].forEach((az, idx) => {
    const acousticBay = new THREE.Mesh(
      new THREE.BoxGeometry(0.04, 2.75, 2.45),
      style === 'samsung'
        ? mats.whiteApp
        : style === 'boutique'
        ? mats.travertineMarble
        : style === 'maritime'
        ? mats.teakDeckMat
        : style === 'japandi'
        ? mats.ashWoodMat
        : style === 'loft'
        ? mats.loftBrickMat
        : mats.wallTechWoodFadeable
    );
    acousticBay.position.set(-8.83, 2.44, az);
    parent.add(acousticBay);

    if (style === 'gallery') {
      // Gallery White: Satin-brass museum wainscoting picture-frame border around each art bay
      const topBar = new THREE.Mesh(new THREE.BoxGeometry(0.032, 0.024, 2.3), pm.moldingTrim);
      topBar.position.set(-8.8, 3.55, az);
      parent.add(topBar);
      const botBar = new THREE.Mesh(new THREE.BoxGeometry(0.032, 0.024, 2.3), pm.moldingTrim);
      botBar.position.set(-8.8, 1.24, az);
      parent.add(botBar);
    } else if (style === 'nordic' || style === 'japandi') {
      // Nordic / Japandi: Real 3D vertical pale timber acoustic ribs flanking gallery art
      [-1.08, -0.92, 0.92, 1.08].forEach((oz) => {
        const rib = new THREE.Mesh(new THREE.BoxGeometry(0.038, 2.7, 0.04), pm.baffleMat);
        rib.position.set(-8.79, 2.44, az + oz);
        parent.add(rib);
      });
    } else if (style === 'samsung') {
      // Samsung R&D: Minimalist brushed-aluminum vertical reveal + neutral 4000K indirect edge wash
      [-1.15, 1.15].forEach((oz) => {
        const fin = new THREE.Mesh(new THREE.BoxGeometry(0.042, 2.72, 0.026), mats.alum);
        fin.position.set(-8.79, 2.44, az + oz);
        parent.add(fin);
        const strip = new THREE.Mesh(new THREE.BoxGeometry(0.014, 2.55, 0.012), pm.ledGlowMat);
        strip.position.set(-8.77, 2.44, az + (oz < 0 ? oz + 0.04 : oz - 0.04));
        parent.add(strip);
      });
    } else if (style === 'boutique' || style === 'maritime') {
      // Global Boutique / Maritime: Twin Warm Globe / Marine Porthole Wall Sconces flanking artwork
      [-1.02, 1.02].forEach((oz) => {
        const plate = new THREE.Mesh(new THREE.CylinderGeometry(0.055, 0.055, 0.024, 14), pm.moldingTrim);
        plate.rotation.z = Math.PI / 2;
        plate.position.set(-8.8, 2.15, az + oz);
        parent.add(plate);
        const globe = new THREE.Mesh(new THREE.SphereGeometry(0.082, 14, 12), mats.warmLedGlow);
        globe.position.set(-8.73, 2.26, az + oz);
        parent.add(globe);
      });
    } else if (style === 'loft') {
      // Loft: Matte-black steel vertical I-beam mullions flanking brick artwork bay
      [-1.12, 1.12].forEach((oz) => {
        const steelBar = new THREE.Mesh(new THREE.BoxGeometry(0.055, 2.74, 0.05), pm.moldingBase);
        steelBar.position.set(-8.79, 2.44, az + oz);
        parent.add(steelBar);
      });
    }

    addFramedGalleryArt(
      parent,
      mats,
      pm,
      -8.79,
      2.05,
      az,
      Math.PI / 2,
      1.62,
      1.04,
      idx === 0 ? 1 : 2
    );
  });

  if (style === 'naver' || style === 'loft') {
    [-3.4, -6.3].forEach((tx) => {
      const rail = new THREE.Mesh(new THREE.BoxGeometry(0.04, 0.048, span - 1.2), pm.moldingBase);
      rail.position.set(tx, 3.66, zStart + span / 2);
      parent.add(rail);
      for (let sz = zStart + 1.8; sz <= zEnd - 1.8; sz += 3.8) {
        const spotBody = new THREE.Mesh(new THREE.CylinderGeometry(0.042, 0.042, 0.13, 10), pm.moldingBase);
        spotBody.position.set(tx, 3.57, sz);
        spotBody.rotation.x = 0.25;
        parent.add(spotBody);
        const spotLens = new THREE.Mesh(new THREE.CylinderGeometry(0.032, 0.032, 0.01, 10), mats.warmLedGlow);
        spotLens.position.set(tx, 3.505, sz + 0.016);
        spotLens.rotation.x = 0.25;
        parent.add(spotLens);
      }
    });
  } else if (style === 'samsung') {
    parent.add(createSmartAirPurifierTower(mats, -8.32, tailZ - 1.65, Math.PI / 2));
  }

  // Department Head Suite & Corner Desk near zEnd (adjacent to 2F Shared Cabinet Room)
  const leaderRug = new THREE.Mesh(new THREE.PlaneGeometry(3.2, 2.4), mats.wovenRugMat);
  leaderRug.rotation.x = -Math.PI / 2;
  leaderRug.position.set(-6.6, 0.015, tailZ);
  leaderRug.receiveShadow = true;
  parent.add(leaderRug);
  addLinearOfficePendant(parent, mats, pm, -6.6, tailZ, 2.2, 3.16);

  parent.add(
    createModernDeskUnit(mats, -2.65, tailZ, Math.PI / 2, {
      topMat: pm.deskTop,
      frameMat: pm.deskFrame,
      accentTrayMat: pm.sangsaengFelt,
      curvedUltraWide: style === 'samsung',
      deskSucculent: style === 'naver',
    })
  );
  parent.add(createModernPartition(mats, -6.7, tailZ - 0.9, 2.6, 0, pm.sangsaengFelt, 1.32));
  parent.add(
    createModernDeskUnit(mats, -6.7, tailZ + 0.25, Math.PI, {
      topMat: pm.deskTop,
      frameMat: pm.deskFrame,
      accentTrayMat: pm.sangsaengFelt,
      curvedUltraWide: style === 'samsung',
      deskSucculent: style === 'naver',
      hasTaskLamp: true,
      hasNameplate: true,
    })
  );

  // Built-in Compact Department OA Corner (MFP Copier + Shredder + Digital Vault Safe + Water Purifier)
  parent.add(createCopierMFP(mats, -8.22, zStart + 0.95, Math.PI / 2));
  parent.add(createShredder(mats, -8.3, zStart + 1.9, Math.PI / 2));
  parent.add(createOfficeSafe(mats, -1.92, zStart + 0.7, 0));
  parent.add(createWaterPurifier(mats, -8.35, zStart + 2.8, Math.PI / 2, 'standing'));

  parent.add(createCeilingCassetteAC(mats, -5.0, zStart + span * 0.22));
  parent.add(createCeilingCassetteAC(mats, -5.0, zStart + span * 0.54));
  parent.add(createCeilingCassetteAC(mats, -5.0, zStart + span * 0.84));
  parent.add(createPlant(mats, -1.65, tailZ + 0.85, 0.95));
  parent.add(createPlant(mats, -1.65, zStart + 0.75, 0.85));
}

/**
 * Unified Master Remodel Plan Builder executing all 10 user layout rules for Plans 1..5:
 * 1. Relocated Executive Suite (+X end)
 * 2. Opposite 2F Shared Cabinet Archive Room (-X end, identical width, built by mezzanineBuilder)
 * 3. Shared OA & Boiler Zones deleted (clean open central corridor to Z=42.8m)
 * 4 & 5. Symmetric Identical-Width Dongban (+X) & Sangsaeng (-X) Open Offices (Z=32m wall demolished!)
 * 6. 2F Mezzanine Cafe Lounge (+X [9.0 .. officeStartZ], built by mezzanineBuilder)
 * 7. Fixed 화합실 (+X [4.6 .. 9.0])
 * 8. 출입증 발급실 (+X [0.0 .. 4.6])
 * 9. 3 Consecutive Meeting Rooms (-X [4.6 .. officeStartZ]: Grand VC + Medium VC + Small)
 * 10. 협의회·복지통합실 (-X [0.0 .. 4.6])
 */
function buildMasterRemodelPlan(
  parent: THREE.Group,
  ctx: RemodelBuildContext,
  spec: PlanLayoutSpec
) {
  const pm = createPlanMaterials(spec.id, ctx.mats);
  const unionEndZ = spec.unionEndZ ?? 4.6;
  const cafeEndZ = spec.cafeEndZ ?? spec.officeStartZ;
  const dongbanStartZ = spec.dongbanStartZ ?? spec.officeStartZ;
  const sangsaengStartZ = spec.sangsaengStartZ ?? spec.officeStartZ;
  const smallEndZ = spec.smallEndZ ?? spec.officeStartZ;
  const securityGateZ = spec.securityGateZ ?? SECURITY_GATE_Z[spec.id];

  buildRemodelCommonBase(parent, ctx, pm, securityGateZ, unionEndZ);

  // Top (-X) 3 Consecutive Meeting Rooms (Grand VC -> Medium VC -> Small)
  buildHybridMeetingRoom(parent, ctx, pm, unionEndZ, spec.grandEndZ, 'grand', spec.grandSeats, true);
  buildHybridMeetingRoom(parent, ctx, pm, spec.grandEndZ, spec.medEndZ, 'medium', spec.medSeats, true);
  buildHybridMeetingRoom(parent, ctx, pm, spec.medEndZ, smallEndZ, 'small', spec.smallSeats, true);

  // Top (-X) Open Sangsaeng Office + Divider Wall before 2F Shared Cabinet Room
  buildOpenSangsaengOffice(parent, ctx, pm, sangsaengStartZ, spec.execStartZ);
  addTechDividerWall(parent, pm, 'top', spec.execStartZ);

  // Bottom (+X) Full-Height Panoramic Glass Cafe Corridor Storefront + Solid Opaque Wall to Dongban Office
  const cafeSign = ROOM_NAMING_THEMES[ctx.initialNamingTheme].cafeLoft.doorSign;
  addCafeFullGlassStorefrontAlongZ(
    parent,
    ctx.mats,
    pm,
    1.1,
    9.0,
    cafeEndZ,
    10.75,
    1.5,
    cafeSign,
    ctx.anisotropy
  );
  addTechDividerWall(parent, pm, 'bottom', cafeEndZ);

  // Bottom (+X) Open Dongban Office (Z=32m wall completely removed!)
  buildOpenDongbanOffice(parent, ctx, pm, dongbanStartZ, spec.execStartZ);

  // Bottom (+X) Relocated Executive Suite at far end (identical width to opposite 2F Cabinet Room!)
  buildRelocatedExecutiveSuite(parent, ctx, pm, spec.execStartZ, 42.8);

  // Enforce identical physical brick dimensions (21cm × 7.5cm) across all BoxGeometry brick surfaces in Plan 8
  if (spec.id === 'plan8') {
    applyMetricBrickUVs(parent, ctx.tex.loftBrick);
  }
}

export function buildRemodelPlan1(parent: THREE.Group, ctx: RemodelBuildContext) {
  buildMasterRemodelPlan(parent, ctx, PLAN_LAYOUT_SPECS.plan1);
}

export function buildRemodelPlan2(parent: THREE.Group, ctx: RemodelBuildContext) {
  buildMasterRemodelPlan(parent, ctx, PLAN_LAYOUT_SPECS.plan2);
}

export function buildRemodelPlan3(parent: THREE.Group, ctx: RemodelBuildContext) {
  buildMasterRemodelPlan(parent, ctx, PLAN_LAYOUT_SPECS.plan3);
}

export function buildRemodelPlan4(parent: THREE.Group, ctx: RemodelBuildContext) {
  buildMasterRemodelPlan(parent, ctx, PLAN_LAYOUT_SPECS.plan4);
}

export function buildRemodelPlan5(parent: THREE.Group, ctx: RemodelBuildContext) {
  buildMasterRemodelPlan(parent, ctx, PLAN_LAYOUT_SPECS.plan5);
}

export function buildRemodelPlan6(parent: THREE.Group, ctx: RemodelBuildContext) {
  buildMasterRemodelPlan(parent, ctx, PLAN_LAYOUT_SPECS.plan6);
}

export function buildRemodelPlan7(parent: THREE.Group, ctx: RemodelBuildContext) {
  buildMasterRemodelPlan(parent, ctx, PLAN_LAYOUT_SPECS.plan7);
}

export function buildRemodelPlan8(parent: THREE.Group, ctx: RemodelBuildContext) {
  buildMasterRemodelPlan(parent, ctx, PLAN_LAYOUT_SPECS.plan8);
}
