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
import { createSignMesh } from './textures';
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
    paletteName: '강남 프라임타워 (GFC · 센터필드 · 파르나스)',
    finishSummary:
      '강남 테헤란로 프라임 오피스 · 크림 베이지 포세린 복도 & 웜 토프 카펫 · 미디엄 웜 오크 데스크 · 웜 그레이지 파티션 · 오크 수직 루버 & 샴페인 브론즈',
    corridorStyle: 'gallery',
    upperWallHex: 0xf4f2ee,
    lowerWainscotHex: 0xddd7cd,
    accentWallHex: 0x2a323d,
    moldingBaseHex: 0x1e242d,
    moldingTrimHex: 0xb89b72,
    dongbanFeltHex: 0x7c7267,
    sangsaengFeltHex: 0x7c7267,
    floorTintHex: 0xf6efe4,
    baffleHex: 0xc79f73,
    ledGlowHex: 0xfff3d9,
    deskTopHex: 0xc99c6e,
    deskFrameHex: 0x262c34,
    sofaFabricHex: 0x3b4452,
    sofaPillowHex: 0xf1e8d8,
    cafeTheme: {
      style: 'classic',
      counterHex: 0xc79f73,
      counterTopHex: 0xf8f6f2,
      timberHex: 0xc79f73,
      accentHex: 0xb89b72,
      frameHex: 0x1e242d,
      fasciaHex: 0xd4be9c,
      barTopMaterial: 'stone',
      railingStyle: 'glass',
      hasLiveTree: false,
      hasBookshelfWall: false,
      hasUnderSlabLed: true,
      beanbagPalette: [
        [0x5f7d6e, 0xf3e8d2],
        [0xc8b69e, 0x475569],
        [0x8f7a66, 0xf5efe6],
        [0x4b6584, 0xe8d5b7],
        [0xb89b72, 0x2c3e50],
        [0x6e6259, 0xede0cc],
      ],
    },
  },
  plan2: {
    id: 'plan2',
    paletteName: '여의도 파크원 (Parc.1) · 하이테크 단청 레드 철골',
    finishSummary:
      '여의도 파크원 헤드쿼터 · 다크 차콜 화강석 복도 & 딥 차콜 카펫 · 다크 월넛 데스크 · 딥 슬레이트 파티션 · 건메탈 포털 & 외주 단청 레드 철골',
    corridorStyle: 'nordic',
    upperWallHex: 0xeff1f3,
    lowerWainscotHex: 0x3a4048,
    accentWallHex: 0x262b31,
    moldingBaseHex: 0x2b3036,
    moldingTrimHex: 0xa62626,
    dongbanFeltHex: 0x2f353d,
    sangsaengFeltHex: 0x2f353d,
    floorTintHex: 0x5c636c,
    baffleHex: 0x4a5058,
    ledGlowHex: 0xf4f7fa,
    deskTopHex: 0x5e4332,
    deskFrameHex: 0x2b3036,
    sofaFabricHex: 0x353c45,
    sofaPillowHex: 0xa62626,
    cafeTheme: {
      style: 'nordic',
      counterHex: 0x2b3036,
      counterTopHex: 0x464c54,
      timberHex: 0x4a5058,
      accentHex: 0xa62626,
      frameHex: 0x262b31,
      fasciaHex: 0xa62626,
      barTopMaterial: 'stone',
      railingStyle: 'blackSteel',
      hasLiveTree: false,
      hasBookshelfWall: false,
      hasUnderSlabLed: true,
      beanbagPalette: [
        [0x353c45, 0xa62626],
        [0x4a5058, 0xeff1f3],
        [0x2b3036, 0xc8ccd0],
        [0x525860, 0xa62626],
      ],
    },
  },
  plan3: {
    id: 'plan3',
    paletteName: '분당 네이버 1784 · 복사냉방 평탄 천장 & 루키 로봇',
    finishSummary:
      '분당 네이버 1784 테크 캠퍼스 · 퓨어 화이트 테라조 & 페일 실버 화이트 카펫 · 퓨어 매트 화이트 데스크·화이트 체어 · 1.10m 민트그레이 파티션 · 루키 로봇',
    corridorStyle: 'naver',
    upperWallHex: 0xf4f6f5,
    lowerWainscotHex: 0xe6eae9,
    accentWallHex: 0xdce1e0,
    moldingBaseHex: 0xc8cecd,
    moldingTrimHex: 0x9aa3a0,
    dongbanFeltHex: 0xb7c2be,
    sangsaengFeltHex: 0xb7c2be,
    floorTintHex: 0xf4f7f6,
    baffleHex: 0xecefef,
    ledGlowHex: 0xf9fcff,
    deskTopHex: 0xf8faf9,
    deskFrameHex: 0xd0d5d9,
    sofaFabricHex: 0x7b8480,
    sofaPillowHex: 0xefebe2,
    cafeTheme: {
      style: 'naver',
      counterHex: 0xe4d5be,
      counterTopHex: 0xf4f6f5,
      timberHex: 0xe4d5be,
      accentHex: 0x9aa3a0,
      frameHex: 0xc8cecd,
      fasciaHex: 0xe6eae9,
      barTopMaterial: 'terrazzo',
      railingStyle: 'glass',
      hasLiveTree: false,
      hasBookshelfWall: true,
      hasUnderSlabLed: true,
      beanbagPalette: [
        [0x7b8480, 0xf4f6f5],
        [0x98a09c, 0xefebe2],
        [0xb8b2a6, 0x3b4240],
        [0x6e7672, 0xf5f4f0],
        [0x8a9492, 0xf8f9f8],
        [0xa2aaa6, 0xefebe2],
      ],
    },
  },
  plan4: {
    id: 'plan4',
    paletteName: '수원·판교 삼성 R&D · 바리솔 5000K Lab & 인조잔디 마루방',
    finishSummary:
      '수원·판교 삼성 R&D 캠퍼스 · 쿨 아이스블루 테라조 & 쿨 블루그레이 카펫 · 클린 쿨화이트 데스크 & 블루 체어 · 5000K 바리솔 광천정 + 3200K 마루방 원형 카페존',
    corridorStyle: 'samsung',
    upperWallHex: 0xf7f9fc,
    lowerWainscotHex: 0xe3e9f1,
    accentWallHex: 0x1e2e4a,
    moldingBaseHex: 0xb8c4d4,
    moldingTrimHex: 0xd2d8e0,
    dongbanFeltHex: 0x3b5880,
    sangsaengFeltHex: 0x3b5880,
    floorTintHex: 0xe8f0fa,
    baffleHex: 0xe6ecf4,
    ledGlowHex: 0xf5faff,
    deskTopHex: 0xf2f6fb,
    deskFrameHex: 0x334155,
    sofaFabricHex: 0x364252,
    sofaPillowHex: 0xe8edf4,
    cafeTheme: {
      style: 'samsung',
      counterHex: 0xf1f5f9,
      counterTopHex: 0xffffff,
      timberHex: 0xd8b084,
      accentHex: 0x1428a0,
      frameHex: 0xb8c4d4,
      fasciaHex: 0xd8e0ea,
      barTopMaterial: 'corian',
      railingStyle: 'glass',
      hasLiveTree: false,
      hasBookshelfWall: false,
      hasUnderSlabLed: true,
      beanbagPalette: [
        [0x64748b, 0xf5efe6],
        [0x94a3b8, 0xfaf6f0],
        [0x475569, 0xf1ebe2],
        [0x7c8a99, 0xf8f4ec],
        [0x5c6f84, 0xf5efe6],
        [0x8b7e6d, 0xf7f3ec],
      ],
    },
  },
  plan5: {
    id: 'plan5',
    paletteName: '판교 카카오 아지트 · 친환경 올우드 & 실내 생목 공원',
    finishSummary:
      '판교 카카오 아지트 · 자작나무 마루 & 웜 오트밀 카펫 · 내추럴 자작/오크 데스크 & 올리브 세이지 체어·파티션 · 대형 실내 생목 · 북 아지트 서가 · 스위치온 무빙월',
    corridorStyle: 'boutique',
    upperWallHex: 0xf5f0e6,
    lowerWainscotHex: 0xd8b992,
    accentWallHex: 0xc9a87c,
    moldingBaseHex: 0xb89668,
    moldingTrimHex: 0x6e7f65,
    dongbanFeltHex: 0x667c5c,
    sangsaengFeltHex: 0x667c5c,
    floorTintHex: 0xe3c89e,
    baffleHex: 0xd8b992,
    ledGlowHex: 0xffeed0,
    deskTopHex: 0xdfc296,
    deskFrameHex: 0xe6e2da,
    sofaFabricHex: 0x6e7f65,
    sofaPillowHex: 0xe2b43b,
    cafeTheme: {
      style: 'boutique',
      counterHex: 0xe0c49a,
      counterTopHex: 0xf5f0e6,
      timberHex: 0xd8b992,
      accentHex: 0x6e7f65,
      frameHex: 0xb89668,
      fasciaHex: 0xd8b992,
      barTopMaterial: 'stone',
      railingStyle: 'oakGlass',
      hasLiveTree: true,
      hasBookshelfWall: true,
      hasUnderSlabLed: true,
      beanbagPalette: [
        [0x6e7f65, 0xe2b43b],
        [0xe2b43b, 0x5c6b54],
        [0x7c8a6e, 0xf5f0e6],
        [0xb89668, 0xe2b43b],
      ],
    },
  },
  plan6: {
    id: 'plan6',
    paletteName: '판교 HD현대 글로벌R&D센터(GRC) · 4.5m 스마트 그리드',
    finishSummary:
      '판교 HD현대 GRC · 혼드 미드그레이 화강석 복도 & 딥 네이비그레이 카펫 · 라이트 오크 데스크 & 틸 체어 · HD 딥슬레이트 블루 파티션 · 4.5m 슬릿 그리드 천장',
    corridorStyle: 'maritime',
    upperWallHex: 0xf2f4f7,
    lowerWainscotHex: 0x9fa5ac,
    accentWallHex: 0x2c333c,
    moldingBaseHex: 0x2a3038,
    moldingTrimHex: 0xcfa87e,
    dongbanFeltHex: 0x284363,
    sangsaengFeltHex: 0x284363,
    floorTintHex: 0xb6bdc4,
    baffleHex: 0xe8ecef,
    ledGlowHex: 0xf4f8ff,
    deskTopHex: 0xdcb98a,
    deskFrameHex: 0x2c333c,
    sofaFabricHex: 0x47525e,
    sofaPillowHex: 0x008233,
    cafeTheme: {
      style: 'maritime',
      counterHex: 0x9fa5ac,
      counterTopHex: 0xd8dce0,
      timberHex: 0xcfa87e,
      accentHex: 0x008233,
      frameHex: 0x2a3038,
      fasciaHex: 0xcfa87e,
      barTopMaterial: 'stone',
      railingStyle: 'glass',
      hasLiveTree: false,
      hasBookshelfWall: false,
      hasUnderSlabLed: true,
      beanbagPalette: [
        [0x47525e, 0x008233],
        [0x5d6875, 0xf2f4f7],
        [0x8f97a0, 0x2c333c],
        [0x3c4550, 0xcfa87e],
        [0x47525e, 0xf2f4f7],
        [0x6b7480, 0x008233],
      ],
    },
  },
  plan7: {
    id: 'plan7',
    paletteName: '용산 아모레퍼시픽 본사 · 치퍼필드 3대 시그니처',
    finishSummary:
      '용산 아모레퍼시픽 본사 · 웜그레이 테라조 & 샌드 그레이지 카펫 · 페일 애쉬 데스크 & 샌드 웜그레이 체어 · 0.90m 로우 파티션 · 노출콘크리트·와플 천장·백색 수직 루버',
    corridorStyle: 'japandi',
    upperWallHex: 0xd6d3cc,
    lowerWainscotHex: 0xd6d3cc,
    accentWallHex: 0x3a3937,
    moldingBaseHex: 0x3a3937,
    moldingTrimHex: 0xf2f1ed,
    dongbanFeltHex: 0xbcb5a8,
    sangsaengFeltHex: 0xbcb5a8,
    floorTintHex: 0xd2cdc4,
    baffleHex: 0xcecac2,
    ledGlowHex: 0xfff5e4,
    deskTopHex: 0xe8dfd0,
    deskFrameHex: 0x3a3937,
    sofaFabricHex: 0xc8c1b6,
    sofaPillowHex: 0x5c6055,
    cafeTheme: {
      style: 'japandi',
      counterHex: 0x262626,
      counterTopHex: 0x222222,
      timberHex: 0xd8ccb8,
      accentHex: 0x3a3937,
      frameHex: 0x3a3937,
      fasciaHex: 0xd6d3cc,
      barTopMaterial: 'basalt',
      railingStyle: 'glass',
      hasLiveTree: false,
      hasBookshelfWall: false,
      hasUnderSlabLed: true,
      beanbagPalette: [
        [0xc8c1b6, 0x5c6055],
        [0xb5b1a8, 0x3a3937],
        [0xd6d3cc, 0x5c6055],
        [0x9e9a91, 0xf2f1ed],
      ],
    },
  },
  plan8: {
    id: 'plan8',
    paletteName: '성수 크리에이티브 캠퍼스 (무신사 N1 · 젠틀몬스터)',
    finishSummary:
      '성수동 크리에이티브 스튜디오 · 전구간 다크 마이크로시멘트 · 스모크 다크오크 데스크 · 4.0m 노출 H빔·스파이럴 덕트 · 3×4 블랙 크리탈 유리 & 스테인리스 쇼룸 바',
    corridorStyle: 'loft',
    upperWallHex: 0xd0ccc6,
    lowerWainscotHex: 0x3a3836,
    accentWallHex: 0x262321,
    moldingBaseHex: 0x1a1918,
    moldingTrimHex: 0xd4d7da,
    dongbanFeltHex: 0x2b2927,
    sangsaengFeltHex: 0x2b2927,
    floorTintHex: 0x686560,
    baffleHex: 0x1d1c1b,
    ledGlowHex: 0xffe4b8,
    deskTopHex: 0x4d3a2d,
    deskFrameHex: 0x1a1918,
    sofaFabricHex: 0x8f4e2a,
    sofaPillowHex: 0xeae0d3,
    cafeTheme: {
      style: 'loft',
      counterHex: 0xd8dce0,
      counterTopHex: 0xd4d8dc,
      timberHex: 0x4d3a2d,
      accentHex: 0xd4d7da,
      frameHex: 0x1a1918,
      fasciaHex: 0x1d1c1b,
      barTopMaterial: 'stainless',
      railingStyle: 'blackSteel',
      hasLiveTree: false,
      hasBookshelfWall: false,
      hasUnderSlabLed: true,
      beanbagPalette: [
        [0x8f4e2a, 0xeae0d3],
        [0x353230, 0xe8dfd3],
        [0x7c583c, 0xf2e8dc],
        [0x544b43, 0xeae0d3],
        [0x6b4534, 0x1a1918],
        [0x3d3b38, 0xede2d4],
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
  meetingTableTop: THREE.MeshStandardMaterial;
  deskFrame: THREE.MeshStandardMaterial;
  sofaFabric: THREE.MeshStandardMaterial;
  sofaPillow: THREE.MeshStandardMaterial;
  workzoneCarpet: THREE.MeshStandardMaterial;
  softCellWall: THREE.MeshStandardMaterial;
  chairFabric: THREE.Material;
  chairBase: THREE.Material;
  partitionHeight: number;
}

function createPlanMaterials(planId: RemodelPlanId, mats: MaterialLibrary): PlanMaterials {
  const spec = PLAN_INTERIOR_PALETTES[planId];
  const style = spec.corridorStyle;

  // 1. Upper Wall (Plan 7 Amore: Chipperfield concrete; Plan 8 Seongsu: raw warm-gray microcement plaster; Plan 3 Naver: pure matte white; Plan 2 Parc1: off-white aluminum panel)
  const upperWall =
    style === 'japandi'
      ? new THREE.MeshStandardMaterial({
          map: mats.concreteArchitectural.map,
          bumpMap: mats.concreteArchitectural.map,
          bumpScale: 0.008,
          color: 0xd8d5ce,
          roughness: 0.82,
          metalness: 0.02,
          envMapIntensity: 0.52,
        })
      : style === 'loft'
      ? new THREE.MeshStandardMaterial({
          map: mats.microCementMat.map,
          bumpMap: mats.microCementMat.map,
          bumpScale: 0.008,
          color: 0xd0ccc6,
          roughness: 0.84,
          metalness: 0.03,
          envMapIntensity: 0.48,
        })
      : style === 'nordic'
      ? new THREE.MeshStandardMaterial({
          color: spec.upperWallHex,
          roughness: 0.44,
          metalness: 0.24,
          envMapIntensity: 0.72,
        })
      : new THREE.MeshStandardMaterial({
          color: spec.upperWallHex,
          roughness: style === 'samsung' || style === 'naver' ? 0.42 : 0.68,
          metalness: style === 'samsung' || style === 'maritime' ? 0.08 : 0.02,
          envMapIntensity: 0.55,
        });
  upperWall.userData.isFadeableWall = true;

  // 2. Lower Wainscot
  const lowerWainscot =
    style === 'nordic'
      ? new THREE.MeshStandardMaterial({
          map: mats.softCellFabricMat.map,
          bumpMap: mats.softCellFabricMat.map,
          bumpScale: 0.008,
          color: spec.lowerWainscotHex,
          roughness: 0.92,
          metalness: 0.0,
          envMapIntensity: 0.3,
        })
      : style === 'samsung'
      ? new THREE.MeshPhysicalMaterial({
          map: mats.brushedTitaniumMat.map,
          bumpMap: mats.brushedTitaniumMat.map,
          bumpScale: 0.004,
          color: 0xe3e9f1,
          roughness: 0.22,
          metalness: 0.78,
          anisotropy: 0.74,
          clearcoat: 0.35,
          clearcoatRoughness: 0.16,
        })
      : style === 'boutique'
      ? new THREE.MeshStandardMaterial({
          map: mats.birchWoodMat.map,
          bumpMap: mats.birchWoodMat.map,
          bumpScale: 0.006,
          color: 0xe0c49a,
          roughness: 0.58,
          metalness: 0.02,
          envMapIntensity: 0.55,
        })
      : style === 'maritime'
      ? new THREE.MeshStandardMaterial({
          map: mats.graniteHonedMat.map,
          bumpMap: mats.graniteHonedMat.map,
          bumpScale: 0.006,
          color: 0xffffff,
          roughness: 0.52,
          metalness: 0.05,
          envMapIntensity: 0.65,
        })
      : style === 'japandi'
      ? new THREE.MeshStandardMaterial({
          map: mats.concreteArchitectural.map,
          bumpMap: mats.concreteArchitectural.map,
          bumpScale: 0.008,
          color: 0xd6d3cc,
          roughness: 0.82,
          metalness: 0.02,
          envMapIntensity: 0.52,
        })
      : style === 'naver'
      ? new THREE.MeshStandardMaterial({
          color: spec.lowerWainscotHex,
          roughness: 0.42,
          metalness: 0.24,
          envMapIntensity: 0.68,
        })
      : new THREE.MeshStandardMaterial({
          color: spec.lowerWainscotHex,
          roughness: style === 'loft' ? 0.62 : 0.56,
          metalness: style === 'loft' ? 0.18 : 0.04,
        });
  lowerWainscot.userData.isFadeableWall = true;

  const accentWall = new THREE.MeshStandardMaterial({
    color: spec.accentWallHex,
    roughness: style === 'samsung' || style === 'maritime' ? 0.36 : 0.72,
    metalness: style === 'samsung' || style === 'maritime' ? 0.22 : 0.05,
  });
  accentWall.userData.isFadeableWall = true;

  const moldingBase = new THREE.MeshStandardMaterial({
    color: spec.moldingBaseHex,
    roughness: style === 'boutique' ? 0.54 : 0.32,
    metalness: style === 'boutique' ? 0.04 : style === 'naver' ? 0.62 : 0.7,
    envMapIntensity: 0.85,
  });

  const moldingTrim = new THREE.MeshStandardMaterial({
    color: spec.moldingTrimHex,
    roughness:
      style === 'gallery' || style === 'loft'
        ? 0.26
        : style === 'nordic'
        ? 0.38
        : style === 'boutique' || style === 'maritime'
        ? 0.54
        : 0.36,
    metalness:
      style === 'gallery' || style === 'loft'
        ? 0.85
        : style === 'nordic'
        ? 0.58
        : style === 'boutique' || style === 'maritime' || style === 'japandi'
        ? 0.08
        : 0.65,
    envMapIntensity: 0.95,
  });

  // Confirmed per-plan partition felt colors per Section 4.2
  const dongbanFelt = new THREE.MeshStandardMaterial({
    color: spec.dongbanFeltHex,
    roughness: 0.9,
    metalness: 0.01,
    envMapIntensity: 0.35,
  });
  const sangsaengFelt =
    spec.sangsaengFeltHex === spec.dongbanFeltHex
      ? dongbanFelt
      : new THREE.MeshStandardMaterial({
          color: spec.sangsaengFeltHex,
          roughness: 0.9,
          metalness: 0.01,
          envMapIntensity: 0.35,
        });

  const baffleMat = new THREE.MeshStandardMaterial({
    color: spec.baffleHex,
    map:
      style === 'gallery' || style === 'boutique'
        ? mats.wallTechWoodFadeable.map
        : undefined,
    bumpMap:
      style === 'gallery' || style === 'boutique'
        ? mats.wallTechWoodFadeable.map
        : undefined,
    bumpScale: 0.007,
    roughness:
      style === 'samsung' || style === 'naver' || style === 'maritime'
        ? 0.38
        : style === 'nordic' || style === 'loft'
        ? 0.32
        : style === 'japandi'
        ? 0.84
        : 0.52,
    metalness:
      style === 'nordic' || style === 'loft'
        ? 0.72
        : style === 'samsung' || style === 'maritime' || style === 'naver'
        ? 0.36
        : 0.04,
    envMapIntensity: 0.72,
  });

  const ledGlowMat = new THREE.MeshBasicMaterial({
    color: spec.ledGlowHex,
  });

  // Per-plan desk top: pure matte white tech tops (no wood grain) on Naver 1784 & Samsung R&D; distinct woods on other 6 plans
  const isPureWhiteTechDesk = style === 'naver' || style === 'samsung';
  const deskTop = new THREE.MeshStandardMaterial({
    map: isPureWhiteTechDesk ? undefined : mats.wallTechWoodFadeable.map,
    bumpMap: isPureWhiteTechDesk ? undefined : mats.wallTechWoodFadeable.map,
    bumpScale: isPureWhiteTechDesk ? 0 : 0.005,
    color: spec.deskTopHex,
    roughness: isPureWhiteTechDesk ? 0.34 : 0.42,
    metalness: isPureWhiteTechDesk ? 0.04 : 0.02,
    envMapIntensity: isPureWhiteTechDesk ? 0.62 : 0.58,
  });

  const meetingTableTop =
    style === 'nordic'
      ? mats.darkWood
      : style === 'loft'
      ? mats.smokedOakMat
      : style === 'boutique' || style === 'maritime'
      ? mats.birchWoodMat
      : style === 'japandi'
      ? mats.ashWoodMat
      : style === 'naver' || style === 'samsung'
      ? deskTop
      : deskTop;

  const deskFrame = new THREE.MeshStandardMaterial({
    color: spec.deskFrameHex,
    roughness: 0.32,
    metalness: style === 'boutique' ? 0.32 : 0.68,
    envMapIntensity: 0.8,
  });

  const sofaFabric =
    style === 'loft'
      ? mats.cognacLeatherMat
      : new THREE.MeshStandardMaterial({
          color: spec.sofaFabricHex,
          roughness: 0.88,
          metalness: 0.02,
          envMapIntensity: 0.35,
        });

  const sofaPillow = new THREE.MeshStandardMaterial({
    color: spec.sofaPillowHex,
    roughness: 0.86,
    metalness: 0.02,
    envMapIntensity: 0.35,
  });

  // 8-plan Orbit-distinguishable workzone carpet tints
  const workzoneTintHex: Record<PlanInteriorPaletteSpec['corridorStyle'], number> = {
    gallery: 0x9e9284,  // 1안 강남 프라임: 웜 토프 브라운
    nordic: 0x383e47,   // 2안 여의도 파크원: 딥 차콜 카펫
    naver: 0xdfe4e3,    // 3안 분당 네이버 1784: 페일 실버 화이트
    samsung: 0x9db0c7,  // 4안 수원·판교 삼성 R&D: 쿨 블루그레이
    boutique: 0xd8ceb8, // 5안 판교 카카오 아지트: 웜 오트밀 베이지
    maritime: 0x4b5c70, // 6안 판교 HD현대 GRC: 딥 네이비그레이
    japandi: 0xc4beb3,  // 7안 용산 아모레퍼시픽: 샌드 그레이지
    loft: 0x686560,     // 8안 성수 크리에이티브: 다크 마이크로시멘트
  };

  const workzoneCarpet = mats.carpetOfficeMat.clone();
  workzoneCarpet.color.setHex(workzoneTintHex[style]);

  const softCellWall = mats.softCellFabricMat.clone();
  softCellWall.color.setHex(style === 'nordic' ? 0x3d434c : 0xddd6c9);

  // Per-plan ergonomic chair fabric & base + partition height for immediate aerial Orbit differentiation
  const chairFabric: THREE.Material =
    style === 'naver'
      ? mats.chairWhite
      : style === 'samsung'
      ? mats.chairBlue
      : style === 'maritime'
      ? mats.chairTeal
      : style === 'boutique'
      ? new THREE.MeshStandardMaterial({ color: 0x5f6e57, roughness: 0.8, metalness: 0.02 })
      : style === 'japandi'
      ? new THREE.MeshStandardMaterial({ color: 0x9c958b, roughness: 0.82, metalness: 0.02 })
      : mats.chairBlk;

  const chairBase: THREE.Material =
    style === 'nordic' || style === 'loft'
      ? moldingBase
      : style === 'naver'
      ? mats.alum
      : style === 'boutique'
      ? mats.whiteApp
      : style === 'maritime'
      ? deskFrame
      : style === 'japandi'
      ? new THREE.MeshStandardMaterial({ color: 0x4a4238, roughness: 0.34, metalness: 0.65 })
      : mats.chrome;

  const partitionHeightMap: Record<PlanInteriorPaletteSpec['corridorStyle'], number> = {
    gallery: 1.18,
    nordic: 1.18,
    naver: 1.1,
    samsung: 1.18,
    boutique: 1.14,
    maritime: 1.18,
    japandi: 0.9,
    loft: 1.14,
  };
  const partitionHeight = partitionHeightMap[style];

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
    meetingTableTop,
    deskFrame,
    sofaFabric,
    sofaPillow,
    workzoneCarpet,
    softCellWall,
    chairFabric,
    chairBase,
    partitionHeight,
  };
}

/**
 * Architectural Full-Height Glass Partition Wall along Z with precision hardware,
 * Unified 5-Element Meeting Room Glass Partition along Z:
 * 1) Plan-specific 45mm slim perimeter frame (Bronze / Gunmetal / Silver Alum / Titanium / Birch Oak / Dark Gunmetal / Matte White / Black Steel)
 * 2) 1.2m module hairline vertical joints (Plan 8: 3×4 matte-black Crittall steel grid mullions)
 * 3) FL+0.90~1.70m central frosted etching band (Plans 3 & 6: 0.45 light opacity; Plan 4: white geometric dot graphic)
 * 4) 0.9m long vertical pull handle bar + overhead door closer + pivot patches
 * 5) 10-inch illuminated room booking pad with glowing status LED rim + dynamic 3D room signboard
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
  const style = pm.spec.corridorStyle;
  const len = z2 - z1;
  const midZ = (z1 + z2) / 2;

  // Element 1: Per-plan 45mm slim glass frame material
  const frameMat =
    style === 'gallery'
      ? mats.bronzeTrimMat
      : style === 'naver'
      ? mats.alum
      : style === 'samsung'
      ? mats.brushedTitaniumMat
      : style === 'boutique'
      ? mats.birchWoodMat
      : style === 'japandi'
      ? mats.whiteApp
      : pm.moldingBase; // nordic (gunmetal), maritime (dark gunmetal), loft (matte black steel)

  const handleMat =
    style === 'gallery'
      ? mats.bronzeTrimMat
      : style === 'naver' || style === 'samsung'
      ? mats.chrome
      : style === 'boutique'
      ? mats.birchWoodMat
      : style === 'japandi'
      ? mats.bronzeTrimMat
      : pm.moldingBase;

  const trackTop = new THREE.Mesh(new THREE.BoxGeometry(0.068, 0.065, len), frameMat);
  trackTop.position.set(x, 3.967, midZ);
  parent.add(trackTop);

  const trackBot = new THREE.Mesh(new THREE.BoxGeometry(0.064, 0.048, len), frameMat);
  trackBot.position.set(x, 0.024, midZ);
  parent.add(trackBot);

  const doorZ1 = Math.max(z1 + 0.25, doorCenterZ - doorW / 2);
  const doorZ2 = Math.min(z2 - 0.25, doorCenterZ + doorW / 2);

  // Element 3: Eye-level frosting band (Plans 3 & 6 use 0.45 airy translucency)
  const frostMat =
    style === 'naver' || style === 'maritime'
      ? (() => {
          const m = mats.glassFrosted.clone();
          m.opacity = 0.45;
          return m;
        })()
      : mats.glassFrosted;

  const addGlassSpan = (spanStart: number, spanEnd: number) => {
    const l = spanEnd - spanStart;
    if (l <= 0.1) return;
    const cz = spanStart + l / 2;

    const clearPane = new THREE.Mesh(new THREE.BoxGeometry(0.032, 3.88, l), mats.glassClear);
    clearPane.position.set(x, 1.98, cz);
    parent.add(clearPane);

    if (!opts.fullClear) {
      // FL+0.90m ~ 1.70m central band (center y = 1.30m, height = 0.80m)
      const frostBand = new THREE.Mesh(
        new THREE.BoxGeometry(0.038, 0.8, l - 0.02),
        frostMat
      );
      frostBand.position.set(x, 1.3, cz);
      parent.add(frostBand);

      // Plan 4 (Samsung R&D): crisp white geometric dot graphic across glass band
      if (style === 'samsung' && l >= 0.45) {
        const cols = Math.max(2, Math.floor((l - 0.16) / 0.18));
        const dotGeo = new THREE.BoxGeometry(0.042, 0.022, 0.022);
        const dotInst = new THREE.InstancedMesh(dotGeo, mats.whiteApp, cols * 3);
        const dDummy = new THREE.Object3D();
        let dIdx = 0;
        for (let r = 0; r < 3; r++) {
          const dy = 1.06 + r * 0.24;
          for (let c = 0; c < cols; c++) {
            const dz = spanStart + 0.09 + ((l - 0.18) * c) / Math.max(1, cols - 1);
            dDummy.position.set(x, dy, dz);
            dDummy.updateMatrix();
            dotInst.setMatrixAt(dIdx++, dDummy.matrix);
          }
        }
        dotInst.computeBoundingSphere();
        parent.add(dotInst);
      }
    }

    // Element 2: Plan 8 (Seongsu) 3×4 matte black steel Crittall grid mullions vs 1.2m hairline silicone joints
    if (style === 'loft') {
      [1.0, 2.0, 3.0].forEach((hy) => {
        const hBar = new THREE.Mesh(new THREE.BoxGeometry(0.048, 0.032, l), frameMat);
        hBar.position.set(x, hy, cz);
        parent.add(hBar);
      });
      const vCols = Math.max(1, Math.round(l / 0.92));
      for (let vc = 1; vc < vCols; vc++) {
        const vz = spanStart + (l * vc) / vCols;
        const vBar = new THREE.Mesh(new THREE.BoxGeometry(0.048, 3.9, 0.032), frameMat);
        vBar.position.set(x, 1.97, vz);
        parent.add(vBar);
      }
    } else {
      const jointCount = Math.floor(l / 1.18);
      for (let jc = 1; jc <= jointCount; jc++) {
        const jz = spanStart + (l * jc) / (jointCount + 1);
        const joint = new THREE.Mesh(
          new THREE.BoxGeometry(0.038, 3.88, 0.012),
          style === 'boutique' ? mats.birchWoodMat : mats.alum
        );
        joint.position.set(x, 1.98, jz);
        parent.add(joint);
      }
    }
  };

  addGlassSpan(z1, doorZ1);
  addGlassSpan(doorZ2, z2);

  const actualDoorW = Math.max(0.8, doorZ2 - doorZ1);
  const doorMidZ = (doorZ1 + doorZ2) / 2;

  const transom = new THREE.Mesh(new THREE.BoxGeometry(0.032, 1.68, actualDoorW), mats.glassClear);
  transom.position.set(x, 3.08, doorMidZ);
  parent.add(transom);

  if (style === 'loft') {
    const transomBar = new THREE.Mesh(new THREE.BoxGeometry(0.048, 0.032, actualDoorW), frameMat);
    transomBar.position.set(x, 3.05, doorMidZ);
    parent.add(transomBar);
  }

  const doorHeader = new THREE.Mesh(new THREE.BoxGeometry(0.072, 0.052, actualDoorW), frameMat);
  doorHeader.position.set(x, 2.22, doorMidZ);
  parent.add(doorHeader);

  [doorZ1, doorZ2].forEach((mz) => {
    const jamb = new THREE.Mesh(new THREE.BoxGeometry(0.068, 3.92, 0.045), frameMat);
    jamb.position.set(x, 1.97, mz);
    parent.add(jamb);
  });

  const doorLeaf = new THREE.Mesh(
    new THREE.BoxGeometry(0.026, 2.12, actualDoorW - 0.08),
    mats.glassClear
  );
  doorLeaf.position.set(x, 1.12, doorMidZ);
  parent.add(doorLeaf);

  if (style === 'loft') {
    [1.0, 2.0].forEach((hy) => {
      const dBar = new THREE.Mesh(new THREE.BoxGeometry(0.036, 0.026, actualDoorW - 0.08), frameMat);
      dBar.position.set(x, hy, doorMidZ);
      parent.add(dBar);
    });
  }

  // Element 4: Patch fittings, floor pivot, overhead door closer, and 0.9m long vertical pull handle
  [0.09, 2.13].forEach((py) => {
    const patch = new THREE.Mesh(new THREE.BoxGeometry(0.052, 0.06, 0.15), mats.chrome);
    patch.position.set(x, py, doorZ1 + 0.1);
    parent.add(patch);
  });
  const doorCloser = new THREE.Mesh(new THREE.BoxGeometry(0.062, 0.052, 0.22), frameMat);
  doorCloser.position.set(x + signFacingDir * 0.025, 2.16, doorZ1 + 0.18);
  parent.add(doorCloser);
  const closerArm = new THREE.Mesh(new THREE.BoxGeometry(0.016, 0.014, 0.24), mats.chrome);
  closerArm.position.set(x + signFacingDir * 0.055, 2.195, doorZ1 + 0.28);
  closerArm.rotation.y = signFacingDir * 0.14;
  parent.add(closerArm);

  const floorPivot = new THREE.Mesh(new THREE.BoxGeometry(0.13, 0.01, 0.22), mats.chrome);
  floorPivot.position.set(x, 0.012, doorZ1 + 0.11);
  parent.add(floorPivot);

  [-1, 1].forEach((hSide) => {
    const handle = new THREE.Mesh(
      new THREE.CylinderGeometry(0.015, 0.015, 0.9, 10),
      handleMat
    );
    handle.position.set(x + hSide * 0.052, 1.16, doorZ2 - 0.15);
    parent.add(handle);

    [0.78, 1.54].forEach((sy) => {
      const standoff = new THREE.Mesh(
        new THREE.CylinderGeometry(0.011, 0.011, 0.05, 8),
        handleMat
      );
      standoff.rotation.z = Math.PI / 2;
      standoff.position.set(x + hSide * 0.026, sy, doorZ2 - 0.15);
      parent.add(standoff);
    });
  });

  const pierLen = Math.min(0.48, len * 0.13);
  const pierMat =
    style === 'boutique'
      ? mats.birchWoodMat
      : style === 'nordic'
      ? mats.graniteHonedMat
      : style === 'samsung'
      ? mats.brushedTitaniumMat
      : style === 'naver'
      ? mats.whiteApp
      : style === 'japandi'
      ? mats.concreteArchitectural
      : style === 'maritime'
      ? mats.graniteHonedMat
      : style === 'loft'
      ? mats.hairlineSteelMat
      : mats.wallTechWoodFadeable;
  const pier = new THREE.Mesh(
    new THREE.BoxGeometry(0.12, 3.88, pierLen),
    pierMat
  );
  pier.position.set(x, 1.96, z1 + pierLen / 2);
  parent.add(pier);

  const pierTrim = new THREE.Mesh(new THREE.BoxGeometry(0.128, 3.84, 0.02), frameMat);
  pierTrim.position.set(x, 1.96, z1 + pierLen);
  parent.add(pierTrim);

  // Flush metallic/stone floor threshold strip across glass doorway
  const threshold = new THREE.Mesh(
    new THREE.BoxGeometry(0.13, 0.008, actualDoorW),
    style === 'boutique'
      ? mats.birchWoodMat
      : style === 'nordic' || style === 'maritime'
      ? mats.graniteHonedMat
      : style === 'naver'
      ? mats.alum
      : pm.moldingTrim
  );
  threshold.position.set(x, 0.013, doorMidZ);
  parent.add(threshold);

  // Element 5: 10-inch Room Booking Tablet with glowing status LED rim
  if (opts.hasBookingPad) {
    const padZ = doorZ1 > z1 + 0.35 ? doorZ1 - 0.18 : doorZ2 + 0.18;
    const statusHex = style === 'naver' ? 0x03c75a : opts.accentColor ?? 0x38bdf8;
    const padRim = new THREE.Mesh(
      new THREE.BoxGeometry(0.022, 0.255, 0.335),
      new THREE.MeshBasicMaterial({ color: statusHex })
    );
    padRim.position.set(x + signFacingDir * 0.044, 1.45, padZ);
    parent.add(padRim);

    const padBody = new THREE.Mesh(new THREE.BoxGeometry(0.032, 0.235, 0.315), mats.monitor);
    padBody.position.set(x + signFacingDir * 0.052, 1.45, padZ);
    parent.add(padBody);

    const padScreen = new THREE.Mesh(
      new THREE.BoxGeometry(0.012, 0.18, 0.26),
      new THREE.MeshBasicMaterial({ color: statusHex })
    );
    padScreen.position.set(x + signFacingDir * 0.068, 1.45, padZ);
    parent.add(padScreen);
  }

  if (signText) {
    const themeSignColors: Record<PlanInteriorPaletteSpec['corridorStyle'], [string, string]> = {
      gallery: ['#1e242d', '#f5e8d0'],
      nordic: ['#1e242c', '#f1f5f9'],
      naver: ['#1f2933', '#dcfce7'],
      samsung: ['#1428a0', '#ffffff'],
      boutique: ['#3d2f22', '#fef3c7'],
      maritime: ['#1f2937', '#f8fafc'],
      japandi: ['#2d2b27', '#f3eadc'],
      loft: ['#1f1c19', '#fbbf24'],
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
 * tailored per flagship office frame & hardware material.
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
  const style = pm.spec.corridorStyle;
  const len = z2 - z1;
  const midZ = (z1 + z2) / 2;

  const frameMat =
    style === 'gallery'
      ? mats.bronzeTrimMat
      : style === 'naver'
      ? mats.alum
      : style === 'samsung'
      ? mats.brushedTitaniumMat
      : style === 'boutique'
      ? mats.birchWoodMat
      : style === 'japandi'
      ? mats.whiteApp
      : pm.moldingBase;

  const trackTop = new THREE.Mesh(new THREE.BoxGeometry(0.075, 0.075, len), frameMat);
  trackTop.position.set(x, 3.962, midZ);
  parent.add(trackTop);

  const topTrim = new THREE.Mesh(new THREE.BoxGeometry(0.082, 0.016, len), pm.moldingTrim);
  topTrim.position.set(x, 3.918, midZ);
  parent.add(topTrim);

  const trackBot = new THREE.Mesh(new THREE.BoxGeometry(0.068, 0.05, len), frameMat);
  trackBot.position.set(x, 0.025, midZ);
  parent.add(trackBot);

  const doorZ1 = Math.max(z1 + 0.35, doorCenterZ - doorW / 2);
  const doorZ2 = Math.min(z2 - 0.35, doorCenterZ + doorW / 2);
  const actualDoorW = Math.max(1.2, doorZ2 - doorZ1);
  const doorMidZ = (doorZ1 + doorZ2) / 2;

  const addSinglePane = (a: number, b: number) => {
    const l = b - a;
    if (l <= 0.1) return;
    const cz = (a + b) / 2;
    const pane = new THREE.Mesh(new THREE.BoxGeometry(0.032, 3.88, l), mats.glassClear);
    pane.position.set(x, 1.98, cz);
    parent.add(pane);

    const bar = new THREE.Mesh(new THREE.BoxGeometry(0.056, 0.038, l), frameMat);
    bar.position.set(x, 2.57, cz);
    parent.add(bar);

    if (style === 'loft') {
      [1.05, 3.25].forEach((hy) => {
        const lBar = new THREE.Mesh(new THREE.BoxGeometry(0.048, 0.028, l), frameMat);
        lBar.position.set(x, hy, cz);
        parent.add(lBar);
      });
    }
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

  const doorTransom = new THREE.Mesh(
    new THREE.BoxGeometry(0.032, 1.64, actualDoorW),
    mats.glassClear
  );
  doorTransom.position.set(x, 3.1, doorMidZ);
  parent.add(doorTransom);

  const doorHeader = new THREE.Mesh(
    new THREE.BoxGeometry(0.088, 0.056, actualDoorW + 0.08),
    frameMat
  );
  doorHeader.position.set(x, 2.26, doorMidZ);
  parent.add(doorHeader);

  const doorWelcomeLed = new THREE.Mesh(
    new THREE.BoxGeometry(0.032, 0.014, actualDoorW - 0.1),
    mats.warmLedGlow
  );
  doorWelcomeLed.position.set(x, 2.226, doorMidZ);
  parent.add(doorWelcomeLed);

  [doorZ1, doorZ2].forEach((jz) => {
    const jamb = new THREE.Mesh(new THREE.BoxGeometry(0.076, 3.92, 0.048), frameMat);
    jamb.position.set(x, 1.97, jz);
    parent.add(jamb);
  });

  const leafW = actualDoorW / 2 - 0.035;
  [-1, 1].forEach((side) => {
    const leafCenterZ = doorMidZ + side * (leafW / 2 + 0.012);
    const leaf = new THREE.Mesh(new THREE.BoxGeometry(0.026, 2.18, leafW), mats.glassClear);
    leaf.position.set(x, 1.13, leafCenterZ);
    parent.add(leaf);

    const hingeZ = side < 0 ? doorZ1 + 0.09 : doorZ2 - 0.09;
    [0.08, 2.18].forEach((py) => {
      const patch = new THREE.Mesh(new THREE.BoxGeometry(0.052, 0.058, 0.14), mats.chrome);
      patch.position.set(x, py, hingeZ);
      parent.add(patch);
    });

    const handleZ = doorMidZ + side * 0.11;
    [-1, 1].forEach((hSide) => {
      const handle = new THREE.Mesh(
        new THREE.CylinderGeometry(0.015, 0.015, 0.9, 10),
        style === 'boutique' ? mats.birchWoodMat : pm.moldingTrim
      );
      handle.position.set(x + hSide * 0.052, 1.16, handleZ);
      parent.add(handle);

      [0.78, 1.54].forEach((sy) => {
        const standoff = new THREE.Mesh(
          new THREE.CylinderGeometry(0.011, 0.011, 0.05, 8),
          style === 'boutique' ? mats.birchWoodMat : pm.moldingTrim
        );
        standoff.rotation.z = Math.PI / 2;
        standoff.position.set(x + hSide * 0.026, sy, handleZ);
        parent.add(standoff);
      });
    });
  });

  const mulStep = style === 'loft' ? 0.98 : 1.85;
  for (let mz = z1; mz <= z2 + 0.02; mz += mulStep) {
    if (mz > doorZ1 + 0.12 && mz < doorZ2 - 0.12) continue;
    if (BUILDING_SPEC.columnPositionsZ.some((cz) => Math.abs(mz - cz) < 0.45)) continue;
    const mul = new THREE.Mesh(new THREE.BoxGeometry(0.052, 3.92, 0.036), frameMat);
    mul.position.set(x, 1.97, Math.min(z2, mz));
    parent.add(mul);
  }

  const cafeThreshold = new THREE.Mesh(
    new THREE.BoxGeometry(0.14, 0.008, actualDoorW),
    style === 'boutique'
      ? mats.birchWoodMat
      : style === 'nordic' || style === 'maritime'
      ? mats.graniteHonedMat
      : pm.moldingTrim
  );
  cafeThreshold.position.set(x, 0.013, doorMidZ);
  parent.add(cafeThreshold);

  const cafeSignPalette: Record<PlanInteriorPaletteSpec['corridorStyle'], [string, string]> = {
    gallery: ['#1c1917', '#fef3c7'],
    nordic: ['#1e242c', '#f1f5f9'],
    naver: ['#1f2933', '#dcfce7'],
    samsung: ['#1428a0', '#ffffff'],
    boutique: ['#3d2f22', '#fef3c7'],
    maritime: ['#1f2937', '#f8fafc'],
    japandi: ['#2d2b27', '#f3eadc'],
    loft: ['#1f1c19', '#fbbf24'],
  };
  const [cBg, cFg] = cafeSignPalette[style];
  const sign = createSignMesh(signText, 1.78, 0.25, cBg, cFg, 24, anisotropy);
  sign.rotation.y = -Math.PI / 2;
  sign.position.set(x - 0.08, 2.54, doorMidZ);
  sign.userData.namingRole = 'cafeLoft';
  parent.add(sign);
}

/**
 * Per-Plan Painted/Wallpapered Office Divider Wall with Architectural Moldings.
 * Plan 7 (Amorepacific): Monolithic Chipperfield concrete with 20mm shadow gap (no wainscot/chair/crown).
 */
function addTechDividerWall(
  parent: THREE.Group,
  pm: PlanMaterials,
  wing: 'top' | 'bottom',
  z: number,
  acousticFull = false
) {
  const cx = wing === 'top' ? -5.05 : 5.05;
  const style = pm.spec.corridorStyle;
  const wallMat = acousticFull ? pm.accentWall : pm.upperWall;
  const w = new THREE.Mesh(new THREE.BoxGeometry(7.9, 4.0, 0.14), wallMat);
  w.position.set(cx, 2.0, z);
  w.castShadow = true;
  w.receiveShadow = true;
  parent.add(w);

  if (style === 'japandi') {
    // David Chipperfield 20mm crisp shadow gap at floor & ceiling — ZERO moldings/chair rails
    const shadowGapMat = new THREE.MeshStandardMaterial({ color: 0x1e1e1c, roughness: 0.9 });
    const botGap = new THREE.Mesh(new THREE.BoxGeometry(7.86, 0.022, 0.148), shadowGapMat);
    botGap.position.set(cx, 0.011, z);
    parent.add(botGap);
    const topGap = new THREE.Mesh(new THREE.BoxGeometry(7.86, 0.022, 0.148), shadowGapMat);
    topGap.position.set(cx, 3.989, z);
    parent.add(topGap);
    return;
  }

  const baseboard = new THREE.Mesh(new THREE.BoxGeometry(7.86, 0.095, 0.16), pm.moldingBase);
  baseboard.position.set(cx, 0.048, z);
  parent.add(baseboard);

  const crown = new THREE.Mesh(new THREE.BoxGeometry(7.86, 0.075, 0.168), pm.moldingBase);
  crown.position.set(cx, 3.962, z);
  parent.add(crown);

  if (style !== 'naver' && style !== 'maritime') {
    const crownTrim = new THREE.Mesh(new THREE.BoxGeometry(7.86, 0.016, 0.172), pm.moldingTrim);
    crownTrim.position.set(cx, 3.918, z);
    parent.add(crownTrim);
  }

  if (!acousticFull && style !== 'naver') {
    const wainscot = new THREE.Mesh(new THREE.BoxGeometry(7.84, 0.94, 0.154), pm.lowerWainscot);
    wainscot.position.set(cx, 0.56, z);
    parent.add(wainscot);

    const chairRail = new THREE.Mesh(new THREE.BoxGeometry(7.86, 0.032, 0.17), pm.moldingTrim);
    chairRail.position.set(cx, 1.045, z);
    parent.add(chairRail);

    [-2.4, 0.0, 2.4].forEach((ox) => {
      const stile = new THREE.Mesh(new THREE.BoxGeometry(0.032, 0.92, 0.162), pm.moldingBase);
      stile.position.set(cx + ox, 0.56, z);
      parent.add(stile);
    });
  }
}

/**
 * Continuous Perimeter Finish + Exterior Curtainwall Architectural Silhouettes (+X Facade)
 * customized per all 8 Korean Flagship Offices.
 */
function addPerPlanPerimeterInteriorFinish(
  parent: THREE.Group,
  mats: MaterialLibrary,
  pm: PlanMaterials
) {
  const style = pm.spec.corridorStyle;

  // 1. Top Exterior Solid Wall (X = -8.87m, Z = 0.1 ~ 42.7m)
  if (style === 'japandi') {
    // 7안 용산 아모레퍼시픽: Monolithic David Chipperfield exposed concrete with 20mm recessed shadow gaps
    const monoTop = new THREE.Mesh(new THREE.BoxGeometry(0.034, 3.96, 42.56), mats.concreteArchitectural);
    monoTop.position.set(-8.874, 2.0, 21.4);
    monoTop.receiveShadow = true;
    parent.add(monoTop);

    const gapMat = new THREE.MeshStandardMaterial({ color: 0x1e1e1c, roughness: 0.9 });
    [0.012, 3.988].forEach((gy) => {
      const gap = new THREE.Mesh(new THREE.BoxGeometry(0.044, 0.022, 42.6), gapMat);
      gap.position.set(-8.868, gy, 21.4);
      parent.add(gap);
    });
  } else {
    const topUpper = new THREE.Mesh(new THREE.BoxGeometry(0.03, 2.86, 42.56), pm.upperWall);
    topUpper.position.set(-8.875, 2.52, 21.4);
    topUpper.receiveShadow = true;
    parent.add(topUpper);

    const topLower = new THREE.Mesh(new THREE.BoxGeometry(0.036, 0.96, 42.56), pm.lowerWainscot);
    topLower.position.set(-8.872, 0.59, 21.4);
    topLower.receiveShadow = true;
    parent.add(topLower);

    const topBase = new THREE.Mesh(new THREE.BoxGeometry(0.046, 0.095, 42.6), pm.moldingBase);
    topBase.position.set(-8.868, 0.048, 21.4);
    parent.add(topBase);

    if (style !== 'naver') {
      const topChair = new THREE.Mesh(new THREE.BoxGeometry(0.05, 0.032, 42.6), pm.moldingTrim);
      topChair.position.set(-8.866, 1.07, 21.4);
      parent.add(topChair);
    }

    const topCrown = new THREE.Mesh(new THREE.BoxGeometry(0.064, 0.085, 42.6), pm.moldingBase);
    topCrown.position.set(-8.858, 3.956, 21.4);
    parent.add(topCrown);

    if (style !== 'naver' && style !== 'maritime') {
      const topCrownLine = new THREE.Mesh(new THREE.BoxGeometry(0.068, 0.016, 42.6), pm.moldingTrim);
      topCrownLine.position.set(-8.856, 3.905, 21.4);
      parent.add(topCrownLine);
    }
  }

  // Per-Plan Continuous Architectural Wall Relief along -X Wall
  if (style === 'gallery') {
    // 1안 강남 프라임타워: Refined vertical oak slat rhythm + slim champagne bronze datum (NO Parisian boiserie!)
    for (let mz = 2.4; mz <= 40.8; mz += 3.6) {
      for (let s = -2; s <= 2; s++) {
        const oakSlat = new THREE.Mesh(
          new THREE.BoxGeometry(0.032, 2.74, 0.042),
          mats.wallTechWoodFadeable
        );
        oakSlat.position.set(-8.856, 2.46, mz + s * 0.13);
        parent.add(oakSlat);
      }
    }
    const bronzeDatum = new THREE.Mesh(new THREE.BoxGeometry(0.036, 0.024, 42.4), mats.bronzeTrimMat);
    bronzeDatum.position.set(-8.854, 1.09, 21.4);
    parent.add(bronzeDatum);
    const baseGlow = new THREE.Mesh(new THREE.BoxGeometry(0.016, 0.014, 42.2), pm.ledGlowMat);
    baseGlow.position.set(-8.852, 1.115, 21.4);
    parent.add(baseGlow);
  } else if (style === 'nordic') {
    // 2안 여의도 파크원 (Parc.1): High-tech aluminum + deep graphite acoustic datum + razor Dancheong Red reveal
    for (let mz = 2.2; mz <= 41.0; mz += 3.6) {
      const alumPilaster = new THREE.Mesh(
        new THREE.BoxGeometry(0.044, 3.8, 0.055),
        mats.hairlineSteelMat
      );
      alumPilaster.position.set(-8.862, 1.98, mz);
      parent.add(alumPilaster);
    }
    const redReveal = new THREE.Mesh(
      new THREE.BoxGeometry(0.022, 0.018, 42.4),
      mats.parc1RedSteelMat
    );
    redReveal.position.set(-8.848, 1.1, 21.4);
    parent.add(redReveal);
  } else if (style === 'naver') {
    // 3안 판교 네이버 1784: Pure matte white architectural calm + crisp silver alum hairline datum
    const paleAshDatum = new THREE.Mesh(new THREE.BoxGeometry(0.042, 0.032, 42.4), mats.ashWoodMat);
    paleAshDatum.position.set(-8.862, 1.08, 21.4);
    parent.add(paleAshDatum);
  } else if (style === 'samsung') {
    // 4안 수원·판교 삼성 R&D: Brushed titanium datum + Samsung Royal Blue hairline + neutral wash
    const tiDatum = new THREE.Mesh(new THREE.BoxGeometry(0.044, 0.032, 42.4), mats.brushedTitaniumMat);
    tiDatum.position.set(-8.86, 1.09, 21.4);
    parent.add(tiDatum);
    const royalBlueDatum = new THREE.Mesh(
      new THREE.BoxGeometry(0.016, 0.012, 42.2),
      mats.samsungBlueMat
    );
    royalBlueDatum.position.set(-8.846, 1.11, 21.4);
    parent.add(royalBlueDatum);
  } else if (style === 'boutique') {
    // 5안 판교 카카오 아지트: Eco all-wood birch/oak vertical architectural panel rhythm + warm indirect glow
    for (let mz = 2.0; mz <= 41.2; mz += 2.4) {
      const birchBatten = new THREE.Mesh(
        new THREE.BoxGeometry(0.036, 3.82, 0.046),
        mats.birchWoodMat
      );
      birchBatten.position.set(-8.86, 1.98, mz);
      parent.add(birchBatten);
    }
    const baseGlow = new THREE.Mesh(new THREE.BoxGeometry(0.018, 0.014, 42.2), pm.ledGlowMat);
    baseGlow.position.set(-8.852, 1.11, 21.4);
    parent.add(baseGlow);
  } else if (style === 'maritime') {
    // 6안 판교 HD현대 GRC: Precision 4.5m aluminum modular vertical seams + clean GRC datum
    for (let mz = 4.5; mz <= 40.5; mz += 4.5) {
      const gridSeam = new THREE.Mesh(
        new THREE.BoxGeometry(0.038, 3.84, 0.048),
        pm.moldingBase
      );
      gridSeam.position.set(-8.86, 1.98, mz);
      parent.add(gridSeam);
    }
    const grcDatum = new THREE.Mesh(new THREE.BoxGeometry(0.042, 0.032, 42.4), mats.grcGridPanelMat);
    grcDatum.position.set(-8.86, 1.09, 21.4);
    parent.add(grcDatum);
  } else if (style === 'loft') {
    // 8안 성수 크리에이티브: Industrial matte black steel datum + structural verticals
    for (let mz = 4.5; mz <= 40.5; mz += 4.5) {
      const steelCol = new THREE.Mesh(new THREE.BoxGeometry(0.065, 3.84, 0.075), pm.moldingBase);
      steelCol.position.set(-8.85, 1.98, mz);
      parent.add(steelCol);
    }
    const steelDatum = new THREE.Mesh(new THREE.BoxGeometry(0.056, 0.044, 42.4), pm.moldingBase);
    steelDatum.position.set(-8.858, 1.09, 21.4);
    parent.add(steelDatum);
  }

  // 2. Bottom Window Wall (+X = 8.87m) + Full-Spec Exterior Curtainwall Silhouettes
  const botApronMat =
    style === 'nordic' || style === 'maritime'
      ? mats.graniteHonedMat
      : style === 'japandi'
      ? mats.concreteArchitectural
      : style === 'boutique'
      ? mats.birchWoodMat
      : style === 'naver'
      ? mats.whiteApp
      : pm.lowerWainscot;
  const botApron = new THREE.Mesh(new THREE.BoxGeometry(0.036, 0.84, 42.56), botApronMat);
  botApron.position.set(8.872, 0.48, 21.4);
  botApron.receiveShadow = true;
  parent.add(botApron);

  if (style !== 'japandi') {
    const botBase = new THREE.Mesh(new THREE.BoxGeometry(0.046, 0.095, 42.6), pm.moldingBase);
    botBase.position.set(8.868, 0.048, 21.4);
    parent.add(botBase);
  }

  const botSillMat =
    style === 'nordic' || style === 'maritime'
      ? mats.graniteHonedMat
      : style === 'japandi'
      ? mats.concreteArchitectural
      : style === 'boutique'
      ? mats.birchWoodMat
      : style === 'samsung'
      ? mats.brushedTitaniumMat
      : style === 'naver'
      ? mats.whiteApp
      : pm.moldingTrim;
  const botSill = new THREE.Mesh(new THREE.BoxGeometry(0.088, 0.034, 42.6), botSillMat);
  botSill.position.set(8.85, 0.906, 21.4);
  parent.add(botSill);

  const botValance = new THREE.Mesh(new THREE.BoxGeometry(0.04, 0.24, 42.6), pm.upperWall);
  botValance.position.set(8.872, 3.86, 21.4);
  parent.add(botValance);

  // Per-Plan Exterior Curtainwall Window Silhouettes (+X Facade)
  if (style === 'gallery') {
    // 1안 강남 프라임타워: Grade-A dark slate curtainwall mullions (#4A5360) + light-gray roller shade pelmet box
    const curtainMullionMat = new THREE.MeshStandardMaterial({
      color: 0x4a5360,
      roughness: 0.34,
      metalness: 0.65,
    });
    const shadeBoxMat = new THREE.MeshStandardMaterial({ color: 0xd9dde2, roughness: 0.55 });
    const shadePelmet = new THREE.Mesh(new THREE.BoxGeometry(0.14, 0.14, 42.4), shadeBoxMat);
    shadePelmet.position.set(8.78, 3.74, 21.4);
    parent.add(shadePelmet);
    for (let wz = 1.8; wz <= 41.4; wz += 1.8) {
      if (BUILDING_SPEC.columnPositionsZ.some((cz) => Math.abs(wz - cz) < 0.48)) continue;
      const mul = new THREE.Mesh(new THREE.BoxGeometry(0.075, 2.82, 0.048), curtainMullionMat);
      mul.position.set(8.84, 2.32, wz);
      parent.add(mul);
    }
    const valanceWash = new THREE.Mesh(new THREE.BoxGeometry(0.02, 0.014, 42.2), pm.ledGlowMat);
    valanceWash.position.set(8.72, 3.68, 21.4);
    parent.add(valanceWash);
  } else if (style === 'nordic') {
    // 2안 여의도 파크원 (Parc.1) FULL SPEC: Exterior Dancheong Red (#A62626) Mega Columns & Diagonal X-Bracing outside +X glass!
    const bayZs = [0.5, 6.6, 12.75, 18.85, 24.95, 31.05, 37.15, 42.3];
    bayZs.forEach((bz) => {
      const megaCol = new THREE.Mesh(
        new THREE.BoxGeometry(0.36, 4.0, 0.34),
        mats.parc1RedSteelMat
      );
      megaCol.position.set(9.18, 2.0, bz);
      parent.add(megaCol);
    });
    // Diagonal X-bracing steel struts spanning across alternating exterior structural bays
    for (let i = 0; i < bayZs.length - 1; i++) {
      const zA = bayZs[i];
      const zB = bayZs[i + 1];
      const midBayZ = (zA + zB) / 2;
      const spanZ = zB - zA;
      const spanY = 3.6;
      const diagLen = Math.hypot(spanZ, spanY);
      const angle = Math.atan2(spanY, spanZ);
      [-1, 1].forEach((dir) => {
        const diag = new THREE.Mesh(
          new THREE.BoxGeometry(0.11, 0.13, diagLen),
          mats.parc1RedSteelMat
        );
        diag.position.set(9.16, 2.0, midBayZ);
        diag.rotation.x = dir * angle;
        parent.add(diag);
      });
    }
    // Horizontal exterior red spandrel tie beams at floor & ceiling line
    [0.88, 3.82].forEach((sy) => {
      const spandrel = new THREE.Mesh(
        new THREE.BoxGeometry(0.24, 0.16, 42.2),
        mats.parc1RedSteelMat
      );
      spandrel.position.set(9.16, sy, 21.4);
      parent.add(spandrel);
    });
    // Crisp interior gunmetal aluminum mullions
    for (let wz = 2.0; wz <= 41.0; wz += 2.4) {
      if (BUILDING_SPEC.columnPositionsZ.some((cz) => Math.abs(wz - cz) < 0.48)) continue;
      const mul = new THREE.Mesh(new THREE.BoxGeometry(0.06, 2.82, 0.042), pm.moldingBase);
      mul.position.set(8.84, 2.32, wz);
      parent.add(mul);
    }
  } else if (style === 'maritime') {
    // 6안 판교 HD현대 GRC FULL SPEC: Exterior Dark Steel Cube Outframe Grid at X = +9.20m
    for (let oz = 0.5; oz <= 42.4; oz += 4.5) {
      const outCol = new THREE.Mesh(new THREE.BoxGeometry(0.26, 4.0, 0.22), pm.moldingBase);
      outCol.position.set(9.2, 2.0, Math.min(42.3, oz));
      parent.add(outCol);
    }
    [0.88, 2.45, 3.82].forEach((oy) => {
      const outBeam = new THREE.Mesh(
        new THREE.BoxGeometry(0.24, oy === 2.45 ? 0.09 : 0.16, 42.2),
        pm.moldingBase
      );
      outBeam.position.set(9.2, oy, 21.4);
      parent.add(outBeam);
    });
    for (let wz = 2.25; wz <= 41.0; wz += 2.25) {
      if (BUILDING_SPEC.columnPositionsZ.some((cz) => Math.abs(wz - cz) < 0.48)) continue;
      const mul = new THREE.Mesh(new THREE.BoxGeometry(0.055, 2.82, 0.038), pm.moldingBase);
      mul.position.set(8.84, 2.32, wz);
      parent.add(mul);
    }
  } else if (style === 'japandi') {
    // 7안 용산 아모레퍼시픽 FULL SPEC: Dense 280mm-pitch White Vertical Aluminum Brise-Soleil Louvers (InstancedMesh!)
    const louverMat = new THREE.MeshStandardMaterial({
      color: 0xf4f3ef,
      roughness: 0.42,
      metalness: 0.35,
      envMapIntensity: 0.72,
    });
    const louverZs: number[] = [];
    for (let lz = 0.5; lz <= 42.3; lz += 0.28) {
      if (BUILDING_SPEC.columnPositionsZ.some((cz) => Math.abs(lz - cz) < 0.38)) continue;
      louverZs.push(lz);
    }
    const louverGeo = new THREE.BoxGeometry(0.16, 2.94, 0.035);
    const louverInst = new THREE.InstancedMesh(louverGeo, louverMat, louverZs.length);
    const lDummy = new THREE.Object3D();
    louverZs.forEach((lz, i) => {
      lDummy.position.set(9.0, 2.39, lz);
      lDummy.updateMatrix();
      louverInst.setMatrixAt(i, lDummy.matrix);
    });
    louverInst.computeBoundingSphere();
    parent.add(louverInst);

    // Subtle white aluminum top & bottom louver receiver channels
    [0.92, 3.86].forEach((ly) => {
      const ch = new THREE.Mesh(new THREE.BoxGeometry(0.18, 0.04, 42.2), louverMat);
      ch.position.set(9.0, ly, 21.4);
      parent.add(ch);
    });
  } else {
    // Plans 3 (Naver), 4 (Samsung), 5 (Kakao), 8 (Seongsu) crisp interior mullions
    const windowFinMat =
      style === 'samsung'
        ? mats.brushedTitaniumMat
        : style === 'boutique'
        ? mats.birchWoodMat
        : style === 'naver'
        ? mats.alum
        : pm.moldingBase;
    const stepZ = style === 'loft' ? 1.45 : 2.6;
    for (let wz = 1.6; wz <= 41.2; wz += stepZ) {
      if (BUILDING_SPEC.columnPositionsZ.some((cz) => Math.abs(wz - cz) < 0.48)) continue;
      const vMullion = new THREE.Mesh(
        new THREE.BoxGeometry(0.056, 2.8, 0.04),
        windowFinMat
      );
      vMullion.position.set(8.84, 2.31, wz);
      parent.add(vMullion);
    }
    if (style === 'loft') {
      [1.68, 2.48, 3.28].forEach((hy) => {
        const hTransom = new THREE.Mesh(new THREE.BoxGeometry(0.048, 0.036, 42.4), pm.moldingBase);
        hTransom.position.set(8.845, hy, 21.4);
        parent.add(hTransom);
      });
    } else if (style === 'samsung') {
      const windowBlueLine = new THREE.Mesh(
        new THREE.BoxGeometry(0.018, 0.014, 42.2),
        mats.samsungBlueMat
      );
      windowBlueLine.position.set(8.815, 0.928, 21.4);
      parent.add(windowBlueLine);
    } else if (style === 'boutique') {
      const valanceWash = new THREE.Mesh(new THREE.BoxGeometry(0.02, 0.014, 42.2), pm.ledGlowMat);
      valanceWash.position.set(8.82, 3.72, 21.4);
      parent.add(valanceWash);
    }
  }

  // 3. Rear End Wall (Z = 42.68m, X = -8.9 ~ +8.9m)
  if (style === 'japandi') {
    const rearMono = new THREE.Mesh(new THREE.BoxGeometry(17.76, 3.96, 0.034), mats.concreteArchitectural);
    rearMono.position.set(0.0, 2.0, 42.674);
    parent.add(rearMono);
    const gapMat = new THREE.MeshStandardMaterial({ color: 0x1e1e1c, roughness: 0.9 });
    [0.012, 3.988].forEach((gy) => {
      const gap = new THREE.Mesh(new THREE.BoxGeometry(17.8, 0.022, 0.044), gapMat);
      gap.position.set(0.0, gy, 42.668);
      parent.add(gap);
    });
  } else {
    const rearUpper = new THREE.Mesh(new THREE.BoxGeometry(17.76, 2.86, 0.03), pm.upperWall);
    rearUpper.position.set(0.0, 2.52, 42.675);
    parent.add(rearUpper);

    const rearLower = new THREE.Mesh(new THREE.BoxGeometry(17.76, 0.96, 0.036), pm.lowerWainscot);
    rearLower.position.set(0.0, 0.59, 42.672);
    parent.add(rearLower);

    const rearBase = new THREE.Mesh(new THREE.BoxGeometry(17.8, 0.095, 0.046), pm.moldingBase);
    rearBase.position.set(0.0, 0.048, 42.668);
    parent.add(rearBase);

    if (style !== 'naver') {
      const rearChair = new THREE.Mesh(new THREE.BoxGeometry(17.8, 0.032, 0.05), pm.moldingTrim);
      rearChair.position.set(0.0, 1.07, 42.666);
      parent.add(rearChair);
    }

    const rearCrown = new THREE.Mesh(new THREE.BoxGeometry(17.8, 0.085, 0.064), pm.moldingBase);
    rearCrown.position.set(0.0, 3.956, 42.658);
    parent.add(rearCrown);
  }
}

/**
 * Composite 2.8~3.4m Architectural Indoor Live Tree (used in Plan 5 Kakao Agit).
 * Includes optional circular birch/oak bench planter + sculpted multi-branch trunk + layered organic foliage canopy.
 */
export function createIndoorLiveTree(
  mats: MaterialLibrary,
  x: number,
  z: number,
  height = 3.1,
  withCircularBench = false
): THREE.Group {
  const g = new THREE.Group();
  g.position.set(x, 0, z);

  // Planter base (either circular wooden bench planter or sleek oak drum planter)
  if (withCircularBench) {
    const outerBench = new THREE.Mesh(
      new THREE.CylinderGeometry(0.95, 0.92, 0.44, 24),
      mats.birchWoodMat
    );
    outerBench.position.y = 0.22;
    outerBench.castShadow = true;
    outerBench.receiveShadow = true;
    g.add(outerBench);

    const benchPlinth = new THREE.Mesh(
      new THREE.CylinderGeometry(0.84, 0.84, 0.05, 24),
      mats.moldingDark
    );
    benchPlinth.position.y = 0.025;
    g.add(benchPlinth);

    const planterCore = new THREE.Mesh(
      new THREE.CylinderGeometry(0.52, 0.5, 0.56, 20),
      mats.birchWoodMat
    );
    planterCore.position.y = 0.28;
    g.add(planterCore);
  } else {
    const pot = new THREE.Mesh(
      new THREE.CylinderGeometry(0.46, 0.4, 0.56, 20),
      mats.birchWoodMat
    );
    pot.position.y = 0.28;
    pot.castShadow = true;
    pot.receiveShadow = true;
    g.add(pot);
  }

  const soil = new THREE.Mesh(
    new THREE.CylinderGeometry(0.42, 0.42, 0.04, 18),
    new THREE.MeshStandardMaterial({ color: 0x3b2f24, roughness: 0.95 })
  );
  soil.position.y = 0.56;
  g.add(soil);

  // Sculpted natural tree trunk & forked branches
  const barkMat = new THREE.MeshStandardMaterial({ color: 0x6b533e, roughness: 0.88 });
  const trunkH = height * 0.56;
  const trunk = new THREE.Mesh(
    new THREE.CylinderGeometry(0.055, 0.092, trunkH, 10),
    barkMat
  );
  trunk.position.y = 0.54 + trunkH / 2;
  trunk.castShadow = true;
  g.add(trunk);

  const branchSpecs = [
    { angle: 0.35, rotY: 0.2, len: height * 0.28, yOff: trunkH * 0.72 },
    { angle: 0.42, rotY: 2.3, len: height * 0.26, yOff: trunkH * 0.78 },
    { angle: 0.38, rotY: 4.4, len: height * 0.25, yOff: trunkH * 0.84 },
  ];
  branchSpecs.forEach((b) => {
    const br = new THREE.Mesh(new THREE.CylinderGeometry(0.022, 0.042, b.len, 8), barkMat);
    const pivot = new THREE.Group();
    pivot.position.set(0, 0.54 + b.yOff, 0);
    pivot.rotation.y = b.rotY;
    br.position.set(Math.sin(b.angle) * b.len * 0.48, Math.cos(b.angle) * b.len * 0.48, 0);
    br.rotation.z = -b.angle;
    pivot.add(br);
    g.add(pivot);
  });

  // Layered organic olive/birch foliage canopy clusters (3 natural green tones)
  const leafMats = [
    new THREE.MeshStandardMaterial({ color: 0x3d6e43, roughness: 0.78 }),
    new THREE.MeshStandardMaterial({ color: 0x528450, roughness: 0.76 }),
    new THREE.MeshStandardMaterial({ color: 0x6a9a62, roughness: 0.74 }),
  ];
  const canopyBaseY = 0.54 + trunkH;
  const clusters: [number, number, number, number, number][] = [
    [0.0, 0.36, 0.0, 0.62, 0],
    [-0.42, 0.12, 0.28, 0.48, 1],
    [0.44, 0.16, -0.22, 0.5, 2],
    [0.14, 0.08, 0.45, 0.46, 0],
    [-0.28, 0.24, -0.38, 0.44, 1],
    [0.26, 0.46, 0.2, 0.4, 2],
    [-0.18, 0.5, -0.1, 0.38, 1],
  ];
  clusters.forEach(([cx, cy, cz, rad, mIdx]) => {
    const puff = new THREE.Mesh(
      new THREE.DodecahedronGeometry(rad * (height / 3.1), 1),
      leafMats[mIdx]
    );
    puff.scale.set(1.12, 0.78, 1.08);
    puff.position.set(cx * (height / 3.1), canopyBaseY + cy * (height / 3.1), cz * (height / 3.1));
    puff.castShadow = true;
    g.add(puff);
  });

  return g;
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
 * Architectural Linear Luminaire / Ceiling Module over Workstations & Meeting Tables.
 * Tailored cleanly to each of the 8 flagship offices without clashing with ceiling grids.
 */
function addLinearOfficePendant(
  parent: THREE.Group,
  mats: MaterialLibrary,
  pm: PlanMaterials,
  x: number,
  z: number,
  lengthX: number,
  y = 3.16,
  overrideLedMat?: THREE.Material
) {
  const style = pm.spec.corridorStyle;
  const emitMat = overrideLedMat ?? pm.ledGlowMat;

  // Plan 3 (Naver 1784) uses clean recessed ERCO ceiling light strips + spots; Plan 6 (GRC) uses 4.5m slit grid; Plan 7 (Amorepacific) uses 1.2m waffle ceiling
  if (style === 'naver') {
    // Sleek minimal silver suspended bar with pure white neutral task illumination
    const bar = new THREE.Mesh(new THREE.BoxGeometry(lengthX, 0.036, 0.058), mats.alum);
    bar.position.set(x, y + 0.14, z);
    parent.add(bar);
    const diff = new THREE.Mesh(new THREE.BoxGeometry(lengthX - 0.06, 0.012, 0.044), emitMat);
    diff.position.set(x, y + 0.118, z);
    parent.add(diff);
    const rodH = 3.96 - (y + 0.14);
    [-lengthX * 0.36, lengthX * 0.36].forEach((dx) => {
      const cable = new THREE.Mesh(new THREE.CylinderGeometry(0.003, 0.003, rodH, 5), mats.chrome);
      cable.position.set(x + dx, y + 0.14 + rodH / 2, z);
      parent.add(cable);
    });
    return;
  }

  const housing = new THREE.Mesh(
    new THREE.BoxGeometry(lengthX, 0.05, 0.078),
    style === 'boutique' ? mats.birchWoodMat : pm.moldingBase
  );
  housing.position.set(x, y, z);
  parent.add(housing);

  if (style === 'gallery' || style === 'nordic') {
    const trim = new THREE.Mesh(
      new THREE.BoxGeometry(lengthX + 0.01, 0.012, 0.084),
      style === 'nordic' ? mats.hairlineSteelMat : mats.bronzeTrimMat
    );
    trim.position.set(x, y + 0.024, z);
    parent.add(trim);
  }

  const diffuser = new THREE.Mesh(
    new THREE.BoxGeometry(lengthX - 0.08, 0.014, 0.056),
    emitMat
  );
  diffuser.position.set(x, y - 0.028, z);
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

  // Plan-specific acoustic ceiling canopy above workstations (omitted where global grid/waffle/exposed ceiling rules)
  if (style === 'gallery') {
    // 1안 강남 프라임타워: Slim flush recessed 4000K linear LED architectural ceiling reveal
    const cloud = new THREE.Mesh(new THREE.BoxGeometry(lengthX + 0.32, 0.036, 1.24), pm.upperWall);
    cloud.position.set(x, 3.74, z);
    parent.add(cloud);
    const frameRim = new THREE.Mesh(new THREE.BoxGeometry(lengthX + 0.36, 0.014, 1.28), mats.bronzeTrimMat);
    frameRim.position.set(x, 3.718, z);
    parent.add(frameRim);
  } else if (style === 'nordic') {
    // 2안 여의도 파크원: Clean metal system ceiling linear diffuser panel + hairline steel trim
    const metalPanel = new THREE.Mesh(new THREE.BoxGeometry(lengthX + 0.3, 0.032, 1.18), mats.grcGridPanelMat);
    metalPanel.position.set(x, 3.75, z);
    parent.add(metalPanel);
    const redAccent = new THREE.Mesh(new THREE.BoxGeometry(lengthX + 0.24, 0.012, 0.024), mats.parc1RedSteelMat);
    redAccent.position.set(x, 3.73, z);
    parent.add(redAccent);
  } else if (style === 'samsung') {
    // 4안 삼성 R&D: Flush 5000K Barrisol white canopy + brushed titanium rim
    const canopy = new THREE.Mesh(new THREE.BoxGeometry(lengthX + 0.28, 0.036, 1.18), mats.whiteApp);
    canopy.position.set(x, 3.74, z);
    parent.add(canopy);
    const silverRim = new THREE.Mesh(new THREE.BoxGeometry(lengthX + 0.31, 0.014, 1.21), mats.brushedTitaniumMat);
    silverRim.position.set(x, 3.722, z);
    parent.add(silverRim);
    const uplight = new THREE.Mesh(new THREE.BoxGeometry(lengthX + 0.14, 0.012, 1.02), emitMat);
    uplight.position.set(x, 3.708, z);
    parent.add(uplight);
  } else if (style === 'boutique') {
    // 5안 판교 카카오 아지트: Bright eco birch acoustic timber raft
    const birchRaft = new THREE.Mesh(new THREE.BoxGeometry(lengthX + 0.32, 0.06, 1.28), mats.birchWoodMat);
    birchRaft.position.set(x, 3.74, z);
    parent.add(birchRaft);
    const slats = Math.max(4, Math.floor(lengthX / 0.5));
    for (let i = 0; i < slats; i++) {
      const sx = x - lengthX / 2 + (lengthX * (i + 0.5)) / slats;
      const rib = new THREE.Mesh(new THREE.BoxGeometry(0.032, 0.08, 1.2), mats.birchWoodMat);
      rib.position.set(sx, 3.7, z);
      parent.add(rib);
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
  const dummy = new THREE.Object3D();

  // Only Plans 1 (Gangnam), 4 (Samsung), and 5 (Kakao) use slatted central corridor ceiling baffles;
  // Plans 2, 3, 6, 7, 8 use their authentic flagship global ceiling architectures!
  if (style === 'gallery' || style === 'samsung' || style === 'boutique') {
    const baffleGeo = new THREE.BoxGeometry(2.08, style === 'samsung' ? 0.09 : 0.12, 0.042);
    const bafflePositionsZ: number[] = [];
    for (let bz = 0.7; bz <= 41.8; bz += style === 'samsung' ? 1.15 : 0.85) {
      bafflePositionsZ.push(bz);
    }
    const baffleMat = style === 'boutique' ? mats.birchWoodMat : pm.baffleMat;
    const baffleInst = new THREE.InstancedMesh(baffleGeo, baffleMat, bafflePositionsZ.length);
    bafflePositionsZ.forEach((bz, idx) => {
      dummy.position.set(0.0, 3.87, bz);
      dummy.rotation.set(0, 0, 0);
      dummy.scale.set(1, 1, 1);
      dummy.updateMatrix();
      baffleInst.setMatrixAt(idx, dummy.matrix);
    });
    baffleInst.computeBoundingSphere();
    parent.add(baffleInst);

    [-0.78, 0.78].forEach((lx) => {
      const channel = new THREE.Mesh(new THREE.BoxGeometry(0.075, 0.042, 42.0), pm.moldingBase);
      channel.position.set(lx, 3.79, 21.3);
      parent.add(channel);

      const diffuser = new THREE.Mesh(new THREE.BoxGeometry(0.044, 0.015, 41.8), pm.ledGlowMat);
      diffuser.position.set(lx, 3.768, 21.3);
      parent.add(diffuser);
    });
  }

  // Flagship Ceiling Architecture for ALL 8 Korean Offices
  if (style === 'gallery') {
    // 1안 [강남 프라임타워]: Recessed 3000K architectural coves + sculptural champagne-bronze ring pendants
    [5.6, 13.8, 22.4, 31.0, 39.0].forEach((gz) => {
      const cofferFrame = new THREE.Mesh(new THREE.BoxGeometry(1.64, 0.048, 3.4), mats.bronzeTrimMat);
      cofferFrame.position.set(0.0, 3.75, gz);
      parent.add(cofferFrame);

      const cofferInset = new THREE.Mesh(new THREE.BoxGeometry(1.5, 0.04, 3.26), pm.upperWall);
      cofferInset.position.set(0.0, 3.765, gz);
      parent.add(cofferInset);

      [-0.58, 0.58].forEach((lx) => {
        const linearCove = new THREE.Mesh(new THREE.BoxGeometry(0.065, 0.015, 3.05), mats.warmLedGlow);
        linearCove.position.set(lx, 3.732, gz);
        parent.add(linearCove);
      });

      // Signature Champagne-Bronze Halo Ring Pendant (3000K)
      const ringBody = new THREE.Mesh(new THREE.TorusGeometry(0.52, 0.022, 12, 36), mats.bronzeTrimMat);
      ringBody.rotation.x = Math.PI / 2;
      ringBody.position.set(0.0, 3.44, gz);
      parent.add(ringBody);

      const ringGlow = new THREE.Mesh(new THREE.TorusGeometry(0.5, 0.013, 8, 32), mats.warmLedGlow);
      ringGlow.rotation.x = Math.PI / 2;
      ringGlow.position.set(0.0, 3.42, gz);
      parent.add(ringGlow);

      [0, (2 * Math.PI) / 3, (4 * Math.PI) / 3].forEach((a) => {
        const rod = new THREE.Mesh(new THREE.CylinderGeometry(0.003, 0.003, 0.48, 5), mats.chrome);
        rod.position.set(Math.cos(a) * 0.52, 3.68, gz + Math.sin(a) * 0.52);
        parent.add(rod);
      });
    });
  } else if (style === 'nordic') {
    // 2안 [여의도 파크원 (Parc.1)]: Richard Rogers High-Tech Gunmetal Steel Portals + Dancheong Red (#A62626) Diagonal Tie-Rods + Metal System Ceiling Linear Diffusers (4000K)
    [-0.78, 0.78].forEach((lx) => {
      const slot = new THREE.Mesh(new THREE.BoxGeometry(0.075, 0.036, 42.0), pm.moldingBase);
      slot.position.set(lx, 3.84, 21.3);
      parent.add(slot);
      const linearDiff = new THREE.Mesh(new THREE.BoxGeometry(0.044, 0.014, 41.8), pm.ledGlowMat);
      linearDiff.position.set(lx, 3.82, 21.3);
      parent.add(linearDiff);
    });

    // Metal system ceiling acoustic panels along corridor spine
    for (let mz = 1.8; mz <= 41.0; mz += 2.4) {
      const panel = new THREE.Mesh(new THREE.BoxGeometry(1.42, 0.03, 2.28), mats.grcGridPanelMat);
      panel.position.set(0.0, 3.87, mz);
      parent.add(panel);
    }

    // 5 Gunmetal High-Tech Structural Portals with Dancheong Red Diagonal Bracing
    [4.6, 14.0, 21.2, 28.4, 35.6].forEach((nz) => {
      [-1.04, 1.04].forEach((px) => {
        const steelPier = new THREE.Mesh(new THREE.BoxGeometry(0.11, 3.78, 0.16), pm.moldingBase);
        steelPier.position.set(px, 1.89, nz);
        parent.add(steelPier);

        // Single sharp Dancheong Red structural corner reveal
        const redEdge = new THREE.Mesh(new THREE.BoxGeometry(0.022, 3.76, 0.028), mats.parc1RedSteelMat);
        redEdge.position.set(px + (px < 0 ? 0.06 : -0.06), 1.88, nz);
        parent.add(redEdge);

        // High-tech Dancheong Red diagonal gusset tie-rod at portal shoulder
        const brace = new THREE.Mesh(new THREE.BoxGeometry(0.42, 0.055, 0.075), mats.parc1RedSteelMat);
        brace.position.set(px + (px < 0 ? 0.19 : -0.19), 3.55, nz);
        brace.rotation.z = px < 0 ? 0.74 : -0.74;
        parent.add(brace);
      });

      const gunmetalBeam = new THREE.Mesh(new THREE.BoxGeometry(2.2, 0.14, 0.16), pm.moldingBase);
      gunmetalBeam.position.set(0.0, 3.74, nz);
      parent.add(gunmetalBeam);
      const redChord = new THREE.Mesh(new THREE.BoxGeometry(2.14, 0.022, 0.036), mats.parc1RedSteelMat);
      redChord.position.set(0.0, 3.66, nz);
      parent.add(redChord);
      const wallWasher = new THREE.Mesh(new THREE.BoxGeometry(1.9, 0.014, 0.04), mats.warmLedGlow);
      wallWasher.position.set(0.0, 3.645, nz);
      parent.add(wallWasher);
    });
  } else if (style === 'naver') {
    // 3안 [판교 네이버 1784]: Pure White/Silver Radiant Cooling Flat Ceiling + Instanced Aligned ERCO Circular Recessed Spots (4500~5000K) — NO Black Baffles, NO Hanging Moss Racks!
    const radiantMat = new THREE.MeshStandardMaterial({
      color: 0xf4f6f7,
      roughness: 0.42,
      metalness: 0.18,
      envMapIntensity: 0.65,
    });
    const radiantCeiling = new THREE.Mesh(new THREE.BoxGeometry(17.5, 0.035, 42.2), radiantMat);
    radiantCeiling.position.set(0.0, 3.92, 21.4);
    parent.add(radiantCeiling);

    // Crisp silver aluminum ceiling panel seams along X & Z (clean tech lab grid)
    const seamPositionsZ: number[] = [];
    for (let sz = 2.4; sz <= 40.8; sz += 2.4) seamPositionsZ.push(sz);
    const seamZGeo = new THREE.BoxGeometry(17.4, 0.012, 0.018);
    const seamZInst = new THREE.InstancedMesh(seamZGeo, mats.alum, seamPositionsZ.length);
    seamPositionsZ.forEach((sz, idx) => {
      dummy.position.set(0.0, 3.9, sz);
      dummy.rotation.set(0, 0, 0);
      dummy.scale.set(1, 1, 1);
      dummy.updateMatrix();
      seamZInst.setMatrixAt(idx, dummy.matrix);
    });
    seamZInst.computeBoundingSphere();
    parent.add(seamZInst);

    // Aligned small circular ERCO recessed downlights & wall washers across corridor & both workzones
    const spotCoords: [number, number][] = [];
    const spotXs = [-6.4, -3.6, -0.58, 0.58, 3.6, 6.4];
    for (let sz = 1.6; sz <= 41.2; sz += 2.8) {
      for (const sx of spotXs) {
        spotCoords.push([sx, sz]);
      }
    }
    const spotBezelGeo = new THREE.CylinderGeometry(0.068, 0.068, 0.018, 12);
    const spotLensGeo = new THREE.CylinderGeometry(0.052, 0.052, 0.014, 12);
    const bezelInst = new THREE.InstancedMesh(spotBezelGeo, mats.alum, spotCoords.length);
    const lensInst = new THREE.InstancedMesh(spotLensGeo, pm.ledGlowMat, spotCoords.length);
    spotCoords.forEach(([sx, sz], idx) => {
      dummy.position.set(sx, 3.896, sz);
      dummy.rotation.set(0, 0, 0);
      dummy.scale.set(1, 1, 1);
      dummy.updateMatrix();
      bezelInst.setMatrixAt(idx, dummy.matrix);
      dummy.position.set(sx, 3.888, sz);
      dummy.updateMatrix();
      lensInst.setMatrixAt(idx, dummy.matrix);
    });
    bezelInst.computeBoundingSphere();
    lensInst.computeBoundingSphere();
    parent.add(bezelInst);
    parent.add(lensInst);
  } else if (style === 'samsung') {
    // 4안 [수원·판교 삼성 R&D]: Full-width flush 5000K Barrisol luminous stretched ceiling panels + brushed titanium frames + Samsung Royal Blue razor trims
    [5.2, 13.8, 22.8, 31.8, 39.4].forEach((sz) => {
      const bezel = new THREE.Mesh(new THREE.BoxGeometry(1.62, 0.046, 3.72), mats.brushedTitaniumMat);
      bezel.position.set(0.0, 3.75, sz);
      parent.add(bezel);

      const inset = new THREE.Mesh(new THREE.BoxGeometry(1.52, 0.034, 3.62), mats.whiteApp);
      inset.position.set(0.0, 3.742, sz);
      parent.add(inset);

      const barrisol = new THREE.Mesh(new THREE.BoxGeometry(1.42, 0.014, 3.5), pm.ledGlowMat);
      barrisol.position.set(0.0, 3.718, sz);
      parent.add(barrisol);

      [-0.42, 0.42].forEach((tx) => {
        const track = new THREE.Mesh(new THREE.BoxGeometry(0.042, 0.038, 2.8), mats.brushedTitaniumMat);
        track.position.set(tx, 3.5, sz);
        parent.add(track);
        const strip = new THREE.Mesh(new THREE.BoxGeometry(0.024, 0.012, 2.74), pm.ledGlowMat);
        strip.position.set(tx, 3.478, sz);
        parent.add(strip);
      });

      [-1.78, 1.78].forEach((dz) => {
        const blueReveal = new THREE.Mesh(
          new THREE.BoxGeometry(1.48, 0.014, 0.022),
          mats.samsungBlueMat
        );
        blueReveal.position.set(0.0, 3.722, sz + dz);
        parent.add(blueReveal);
      });
    });
  } else if (style === 'boutique') {
    // 5안 [판교 카카오 아지트]: Eco All-Wood Birch/Oak Timber Portals + Warm 3800K Acoustic Ceiling Canopies (NO Travertine or Dark Walnut!)
    [4.6, 15.2, 24.4, 33.6].forEach((az) => {
      [-1.04, 1.04].forEach((px) => {
        const woodPier = new THREE.Mesh(new THREE.BoxGeometry(0.13, 3.76, 0.22), mats.birchWoodMat);
        woodPier.position.set(px, 1.88, az);
        parent.add(woodPier);

        const slitLed = new THREE.Mesh(new THREE.BoxGeometry(0.014, 3.45, 0.016), mats.warmLedGlow);
        slitLed.position.set(px + (px < 0 ? 0.07 : -0.07), 1.9, az + 0.06);
        parent.add(slitLed);
      });

      const portalBeam = new THREE.Mesh(new THREE.BoxGeometry(2.22, 0.18, 0.22), mats.birchWoodMat);
      portalBeam.position.set(0.0, 3.71, az);
      parent.add(portalBeam);
      const beamWash = new THREE.Mesh(new THREE.BoxGeometry(1.94, 0.014, 0.048), mats.warmLedGlow);
      beamWash.position.set(0.0, 3.61, az);
      parent.add(beamWash);
    });

    // Warm Birch Acoustic Ceiling Canopies with soft circular LED rings
    [9.8, 19.8, 29.0, 38.2].forEach((bz) => {
      const birchCanopy = new THREE.Mesh(new THREE.BoxGeometry(1.48, 0.055, 2.8), mats.birchWoodMat);
      birchCanopy.position.set(0.0, 3.74, bz);
      parent.add(birchCanopy);
      const haloRing = new THREE.Mesh(new THREE.TorusGeometry(0.42, 0.016, 10, 32), mats.birchWoodMat);
      haloRing.rotation.x = Math.PI / 2;
      haloRing.position.set(0.0, 3.48, bz);
      parent.add(haloRing);
      const haloGlow = new THREE.Mesh(new THREE.TorusGeometry(0.4, 0.012, 8, 28), mats.warmLedGlow);
      haloGlow.rotation.x = Math.PI / 2;
      haloGlow.position.set(0.0, 3.465, bz);
      parent.add(haloGlow);
    });
  } else if (style === 'maritime') {
    // 6안 [판교 HD현대 GRC] FULL SPEC: 4.5m Aluminum Smart Grid (InstancedMesh) + 90mm Dark Recessed Slit Channels (#2A3038) + 4200K Continuous Slit LEDs!
    const slitDarkMat = new THREE.MeshStandardMaterial({
      color: 0x2a3038,
      roughness: 0.52,
      metalness: 0.45,
    });

    // Continuous satin white/silver aluminum smart ceiling plane at y = 3.88m
    const grcCeilingPlane = new THREE.Mesh(
      new THREE.BoxGeometry(17.5, 0.035, 42.2),
      mats.grcGridPanelMat
    );
    grcCeilingPlane.position.set(0.0, 3.88, 21.4);
    parent.add(grcCeilingPlane);

    // Transverse 4.5m interval 90mm dark recessed slit channels + 4200K slit LEDs spanning X = -8.7 ~ +8.7m
    const gridZs: number[] = [];
    for (let gz = 2.25; gz <= 41.0; gz += 4.5) gridZs.push(gz);
    const zChannelGeo = new THREE.BoxGeometry(17.4, 0.055, 0.092);
    const zLedGeo = new THREE.BoxGeometry(17.2, 0.016, 0.034);
    const zChanInst = new THREE.InstancedMesh(zChannelGeo, slitDarkMat, gridZs.length);
    const zLedInst = new THREE.InstancedMesh(zLedGeo, pm.ledGlowMat, gridZs.length);
    gridZs.forEach((gz, idx) => {
      dummy.position.set(0.0, 3.845, gz);
      dummy.rotation.set(0, 0, 0);
      dummy.scale.set(1, 1, 1);
      dummy.updateMatrix();
      zChanInst.setMatrixAt(idx, dummy.matrix);
      dummy.position.set(0.0, 3.816, gz);
      dummy.updateMatrix();
      zLedInst.setMatrixAt(idx, dummy.matrix);
    });
    zChanInst.computeBoundingSphere();
    zLedInst.computeBoundingSphere();
    parent.add(zChanInst);
    parent.add(zLedInst);

    // Longitudinal 90mm dark recessed slit channels + 4200K LEDs along corridor & both wings
    const gridXs = [-8.6, -4.5, -1.08, 1.08, 4.5, 8.6];
    const xChannelGeo = new THREE.BoxGeometry(0.092, 0.055, 42.1);
    const xLedGeo = new THREE.BoxGeometry(0.034, 0.016, 41.9);
    const xChanInst = new THREE.InstancedMesh(xChannelGeo, slitDarkMat, gridXs.length);
    const xLedInst = new THREE.InstancedMesh(xLedGeo, pm.ledGlowMat, gridXs.length);
    gridXs.forEach((gx, idx) => {
      dummy.position.set(gx, 3.845, 21.4);
      dummy.rotation.set(0, 0, 0);
      dummy.scale.set(1, 1, 1);
      dummy.updateMatrix();
      xChanInst.setMatrixAt(idx, dummy.matrix);
      dummy.position.set(gx, 3.816, 21.4);
      dummy.updateMatrix();
      xLedInst.setMatrixAt(idx, dummy.matrix);
    });
    xChanInst.computeBoundingSphere();
    xLedInst.computeBoundingSphere();
    parent.add(xChanInst);
    parent.add(xLedInst);

    // Crisp recessed aluminum grid acoustic panel tiles between the 4.5m channels
    const tileXs = [-6.55, -2.8, 0.0, 2.8, 6.55];
    const tileGeo = new THREE.BoxGeometry(1.78, 0.024, 4.16);
    const tileInst = new THREE.InstancedMesh(tileGeo, mats.whiteApp, tileXs.length * (gridZs.length - 1));
    let tIdx = 0;
    for (let zi = 0; zi < gridZs.length - 1; zi++) {
      const midZ = (gridZs[zi] + gridZs[zi + 1]) / 2;
      for (const tx of tileXs) {
        dummy.position.set(tx, 3.855, midZ);
        dummy.rotation.set(0, 0, 0);
        dummy.scale.set(tx === 0 ? 1.08 : 1.78, 1, 1);
        dummy.updateMatrix();
        tileInst.setMatrixAt(tIdx++, dummy.matrix);
      }
    }
    tileInst.computeBoundingSphere();
    parent.add(tileInst);
  } else if (style === 'japandi') {
    // 7안 [용산 아모레퍼시픽 본사] FULL SPEC: David Chipperfield 1.2m Waffle Acoustic Ceiling Grid (InstancedMesh) + 3800K Intersection Downlights!
    const waffleMat = new THREE.MeshStandardMaterial({
      color: 0xe4e0d8,
      roughness: 0.88,
      metalness: 0.0,
      envMapIntensity: 0.35,
    });

    // Transverse waffle beams along Z every 1.2m (X = -8.7 ~ +8.7m, y = 3.74 ~ 3.98m)
    const wzList: number[] = [];
    for (let wz = 0.6; wz <= 42.2; wz += 1.2) wzList.push(wz);
    const wzGeo = new THREE.BoxGeometry(17.4, 0.24, 0.08);
    const wzInst = new THREE.InstancedMesh(wzGeo, waffleMat, wzList.length);
    wzList.forEach((wz, idx) => {
      dummy.position.set(0.0, 3.86, wz);
      dummy.rotation.set(0, 0, 0);
      dummy.scale.set(1, 1, 1);
      dummy.updateMatrix();
      wzInst.setMatrixAt(idx, dummy.matrix);
    });
    wzInst.computeBoundingSphere();
    parent.add(wzInst);

    // Longitudinal waffle beams along X every 1.2m (Z = 0.6 ~ 42.2m)
    const wxList: number[] = [];
    for (let wx = -8.4; wx <= 8.41; wx += 1.2) wxList.push(wx);
    const wxGeo = new THREE.BoxGeometry(0.08, 0.24, 41.8);
    const wxInst = new THREE.InstancedMesh(wxGeo, waffleMat, wxList.length);
    wxList.forEach((wx, idx) => {
      dummy.position.set(wx, 3.86, 21.4);
      dummy.rotation.set(0, 0, 0);
      dummy.scale.set(1, 1, 1);
      dummy.updateMatrix();
      wxInst.setMatrixAt(idx, dummy.matrix);
    });
    wxInst.computeBoundingSphere();
    parent.add(wxInst);

    // 3800K recessed circular downlights at regular 2.4m waffle grid intersections
    const dlCoords: [number, number][] = [];
    for (let dz = 1.8; dz <= 41.4; dz += 2.4) {
      for (let dx = -7.2; dx <= 7.21; dx += 2.4) {
        dlCoords.push([dx, dz]);
      }
    }
    const dlGeo = new THREE.CylinderGeometry(0.055, 0.055, 0.016, 10);
    const dlInst = new THREE.InstancedMesh(dlGeo, pm.ledGlowMat, dlCoords.length);
    dlCoords.forEach(([dx, dz], idx) => {
      dummy.position.set(dx, 3.738, dz);
      dummy.rotation.set(0, 0, 0);
      dummy.scale.set(1, 1, 1);
      dummy.updateMatrix();
      dlInst.setMatrixAt(idx, dummy.matrix);
    });
    dlInst.computeBoundingSphere();
    parent.add(dlInst);
  } else if (style === 'loft') {
    // 8안 [성수 크리에이티브 캠퍼스] FULL SPEC: 4.0m Exposed Ceiling — 4.5m Black H-Beams + Continuous Cylindrical Spiral HVAC Ducts + Black Track Rails & 3200K Spotlights!
    const ductMat = new THREE.MeshStandardMaterial({
      color: 0x35393e,
      roughness: 0.36,
      metalness: 0.78,
      envMapIntensity: 0.95,
    });

    // Full-width Matte Black Steel H-Beams at 4.5m intervals across corridor & both open offices
    for (let hz = 4.5; hz <= 40.6; hz += 4.5) {
      const topFlange = new THREE.Mesh(new THREE.BoxGeometry(17.5, 0.028, 0.18), pm.moldingBase);
      topFlange.position.set(0.0, 3.94, hz);
      parent.add(topFlange);
      const web = new THREE.Mesh(new THREE.BoxGeometry(17.5, 0.19, 0.028), pm.moldingBase);
      web.position.set(0.0, 3.83, hz);
      parent.add(web);
      const botFlange = new THREE.Mesh(new THREE.BoxGeometry(17.5, 0.028, 0.18), pm.moldingBase);
      botFlange.position.set(0.0, 3.72, hz);
      parent.add(botFlange);

      // Corridor vertical steel flange posts framing key bays
      if (hz === 4.5 || hz === 13.5 || hz === 22.5 || hz === 31.5 || hz === 40.5) {
        [-1.04, 1.04].forEach((px) => {
          const steelPost = new THREE.Mesh(new THREE.BoxGeometry(0.1, 3.74, 0.12), pm.moldingBase);
          steelPost.position.set(px, 1.87, hz);
          parent.add(steelPost);
        });
      }
    }

    // Continuous Cylindrical Spiral HVAC Ducts (radius 0.18m) spanning X = -5.2m, 0.0m, +5.2m
    [-5.2, 0.0, 5.2].forEach((dx) => {
      const duct = new THREE.Mesh(
        new THREE.CylinderGeometry(0.18, 0.18, 41.6, 16),
        ductMat
      );
      duct.rotation.x = Math.PI / 2;
      duct.position.set(dx, 3.54, 21.4);
      parent.add(duct);

      // Spiral seam collar rings + ceiling suspension rods every 4.5m
      for (let rz = 3.0; rz <= 40.0; rz += 4.5) {
        const collar = new THREE.Mesh(
          new THREE.TorusGeometry(0.186, 0.012, 6, 16),
          pm.moldingBase
        );
        collar.position.set(dx, 3.54, rz);
        parent.add(collar);

        const strap = new THREE.Mesh(new THREE.CylinderGeometry(0.008, 0.008, 0.42, 6), pm.moldingBase);
        strap.position.set(dx, 3.78, rz);
        parent.add(strap);
      }
    });

    // Corridor Matte Black Track Lighting Rails + 3200K Directional Cylinder Spotlights
    [-0.72, 0.72].forEach((tx) => {
      const rail = new THREE.Mesh(new THREE.BoxGeometry(0.042, 0.046, 41.8), pm.moldingBase);
      rail.position.set(tx, 3.44, 21.4);
      parent.add(rail);
    });
    const spotZs: number[] = [];
    for (let sz = 2.4; sz <= 41.0; sz += 3.2) spotZs.push(sz);
    const spotBodyGeo = new THREE.CylinderGeometry(0.04, 0.044, 0.14, 10);
    const spotLensGeo = new THREE.CylinderGeometry(0.034, 0.034, 0.012, 10);
    const spotBodyInst = new THREE.InstancedMesh(spotBodyGeo, pm.moldingBase, spotZs.length * 2);
    const spotLensInst = new THREE.InstancedMesh(spotLensGeo, mats.warmLedGlow, spotZs.length * 2);
    let sIdx = 0;
    spotZs.forEach((sz, zi) => {
      [-0.72, 0.72].forEach((tx) => {
        dummy.position.set(tx, 3.34, sz);
        dummy.rotation.set(zi % 2 === 0 ? 0.22 : -0.22, 0, tx < 0 ? -0.15 : 0.15);
        dummy.scale.set(1, 1, 1);
        dummy.updateMatrix();
        spotBodyInst.setMatrixAt(sIdx, dummy.matrix);
        dummy.position.set(tx, 3.27, sz + (zi % 2 === 0 ? 0.014 : -0.014));
        dummy.updateMatrix();
        spotLensInst.setMatrixAt(sIdx, dummy.matrix);
        sIdx++;
      });
    });
    spotBodyInst.computeBoundingSphere();
    spotLensInst.computeBoundingSphere();
    parent.add(spotBodyInst);
    parent.add(spotLensInst);
  }

  // Subtle perimeter cove LED on non-monolithic plans
  if (style !== 'japandi' && style !== 'loft') {
    [-8.83, 8.83].forEach((cx) => {
      const coveLed = new THREE.Mesh(new THREE.BoxGeometry(0.018, 0.014, 42.2), pm.ledGlowMat);
      coveLed.position.set(cx, 3.88, 21.4);
      parent.add(coveLed);
    });
  }

  // Main Entrance Lobby Architectural Portal Arch (Z = 0.24m)
  const portalMat =
    style === 'samsung'
      ? mats.brushedTitaniumMat
      : style === 'nordic'
      ? pm.moldingBase
      : style === 'naver'
      ? mats.whiteApp
      : style === 'boutique'
      ? mats.birchWoodMat
      : style === 'maritime'
      ? mats.graniteHonedMat
      : style === 'japandi'
      ? mats.concreteArchitectural
      : style === 'loft'
      ? mats.hairlineSteelMat
      : mats.porcelainTileMat;
  [-1.08, 1.08].forEach((px) => {
    const pillar = new THREE.Mesh(new THREE.BoxGeometry(0.16, 3.78, 0.28), portalMat);
    pillar.position.set(px, 1.89, 0.24);
    pillar.castShadow = true;
    parent.add(pillar);

    if (style !== 'japandi') {
      const revealMat =
        style === 'nordic'
          ? mats.parc1RedSteelMat
          : style === 'naver'
          ? mats.alum
          : pm.moldingTrim;
      const reveal = new THREE.Mesh(new THREE.BoxGeometry(0.022, 3.74, 0.036), revealMat);
      reveal.position.set(px + (px < 0 ? 0.085 : -0.085), 1.87, 0.35);
      parent.add(reveal);
    }
  });

  const portalLint = new THREE.Mesh(new THREE.BoxGeometry(2.36, 0.26, 0.32), portalMat);
  portalLint.position.set(0.0, 3.67, 0.24);
  parent.add(portalLint);

  const portalLed = new THREE.Mesh(new THREE.BoxGeometry(2.04, 0.016, 0.05), pm.ledGlowMat);
  portalLed.position.set(0.0, 3.53, 0.24);
  parent.add(portalLed);

  // Structural Column Cladding (X = +1.45m & +X Perimeter Columns at X = +8.64m) — Authentic per 8 Flagship Offices
  const gapDarkMat = new THREE.MeshStandardMaterial({ color: 0x1e1e1c, roughness: 0.9 });
  BUILDING_SPEC.columnPositionsZ.forEach((cz) => {
    // 1. Outer perimeter window-side structural column wrap (+X = 8.64m)
    const outerColMat =
      style === 'nordic'
        ? mats.hairlineSteelMat
        : style === 'naver'
        ? mats.whiteApp
        : style === 'samsung'
        ? mats.brushedTitaniumMat
        : style === 'boutique'
        ? mats.birchWoodMat
        : style === 'maritime'
        ? mats.graniteHonedMat
        : style === 'japandi'
        ? mats.concreteArchitectural
        : style === 'loft'
        ? mats.concreteArchitectural
        : pm.upperWall;
    const outerWrap = new THREE.Mesh(new THREE.BoxGeometry(0.56, 3.78, 0.56), outerColMat);
    outerWrap.position.set(8.64, 1.9, cz);
    parent.add(outerWrap);

    if (style === 'gallery') {
      // 1안 강남 프라임타워: Lower 1.2m oak louver + upper warm white plaster + bronze ring
      const lowerWrap = new THREE.Mesh(new THREE.BoxGeometry(0.74, 1.2, 0.74), mats.wallTechWoodFadeable);
      lowerWrap.position.set(1.45, 0.6, cz);
      parent.add(lowerWrap);
      const upperWrap = new THREE.Mesh(new THREE.BoxGeometry(0.73, 2.74, 0.73), pm.upperWall);
      upperWrap.position.set(1.45, 2.57, cz);
      parent.add(upperWrap);
      const bronzeRing = new THREE.Mesh(new THREE.BoxGeometry(0.76, 0.028, 0.76), mats.bronzeTrimMat);
      bronzeRing.position.set(1.45, 1.21, cz);
      parent.add(bronzeRing);
      for (let fs = -0.28; fs <= 0.29; fs += 0.11) {
        const flute = new THREE.Mesh(new THREE.BoxGeometry(0.024, 1.16, 0.032), mats.wallTechWoodFadeable);
        flute.position.set(1.07, 0.6, cz + fs);
        parent.add(flute);
      }
      const cBase = new THREE.Mesh(new THREE.BoxGeometry(0.77, 0.09, 0.77), pm.moldingBase);
      cBase.position.set(1.45, 0.045, cz);
      parent.add(cBase);
    } else if (style === 'nordic') {
      // 2안 여의도 파크원: Brushed gunmetal/aluminum wrap + single vertical Dancheong Red corner edge strip
      const colWrap = new THREE.Mesh(new THREE.BoxGeometry(0.73, 3.84, 0.73), mats.hairlineSteelMat);
      colWrap.position.set(1.45, 1.92, cz);
      parent.add(colWrap);
      const redCorner = new THREE.Mesh(new THREE.BoxGeometry(0.036, 3.84, 0.036), mats.parc1RedSteelMat);
      redCorner.position.set(1.08, 1.92, cz - 0.36);
      parent.add(redCorner);
      const cBase = new THREE.Mesh(new THREE.BoxGeometry(0.76, 0.09, 0.76), pm.moldingBase);
      cBase.position.set(1.45, 0.045, cz);
      parent.add(cBase);
    } else if (style === 'naver') {
      // 3안 판교 네이버 1784: Smooth pure matte white column + minimal pale ash base plinth
      const colWrap = new THREE.Mesh(new THREE.BoxGeometry(0.73, 3.86, 0.73), mats.whiteApp);
      colWrap.position.set(1.45, 1.94, cz);
      parent.add(colWrap);
      const ashBase = new THREE.Mesh(new THREE.BoxGeometry(0.76, 0.08, 0.76), mats.ashWoodMat);
      ashBase.position.set(1.45, 0.04, cz);
      parent.add(ashBase);
    } else if (style === 'samsung') {
      // 4안 삼성 R&D: Brushed titanium column + vertical light blade + Samsung Royal Blue bar
      const colWrap = new THREE.Mesh(new THREE.BoxGeometry(0.73, 3.84, 0.73), mats.brushedTitaniumMat);
      colWrap.position.set(1.45, 1.92, cz);
      parent.add(colWrap);
      const samsungColBand = new THREE.Mesh(new THREE.BoxGeometry(0.018, 0.038, 0.6), mats.samsungBlueMat);
      samsungColBand.position.set(1.078, 1.45, cz);
      parent.add(samsungColBand);
      const alumBlade = new THREE.Mesh(new THREE.BoxGeometry(0.034, 1.55, 0.04), mats.alum);
      alumBlade.position.set(1.072, 2.28, cz);
      parent.add(alumBlade);
      const bladeGlow = new THREE.Mesh(new THREE.BoxGeometry(0.014, 1.48, 0.016), pm.ledGlowMat);
      bladeGlow.position.set(1.052, 2.28, cz);
      parent.add(bladeGlow);
    } else if (style === 'boutique') {
      // 5안 판교 카카오 아지트: Eco birch/oak vertical slatted cladding + warm indirect glow
      const colWrap = new THREE.Mesh(new THREE.BoxGeometry(0.73, 3.84, 0.73), mats.birchWoodMat);
      colWrap.position.set(1.45, 1.92, cz);
      parent.add(colWrap);
      for (let fs = -0.28; fs <= 0.29; fs += 0.11) {
        const rib = new THREE.Mesh(new THREE.BoxGeometry(0.028, 3.74, 0.034), mats.birchWoodMat);
        rib.position.set(1.072, 1.92, cz + fs);
        parent.add(rib);
      }
      const vLed = new THREE.Mesh(new THREE.BoxGeometry(0.016, 3.5, 0.016), mats.warmLedGlow);
      vLed.position.set(1.068, 1.9, cz - 0.35);
      parent.add(vLed);
    } else if (style === 'maritime') {
      // 6안 판교 HD현대 GRC: Natural honed granite lower + satin GRC aluminum upper + dark gunmetal vertical reveal
      const lowerStone = new THREE.Mesh(new THREE.BoxGeometry(0.74, 1.55, 0.74), mats.graniteHonedMat);
      lowerStone.position.set(1.45, 0.775, cz);
      parent.add(lowerStone);
      const upperAlum = new THREE.Mesh(new THREE.BoxGeometry(0.73, 2.29, 0.73), mats.grcGridPanelMat);
      upperAlum.position.set(1.45, 2.7, cz);
      parent.add(upperAlum);
      const slitReveal = new THREE.Mesh(new THREE.BoxGeometry(0.755, 0.028, 0.755), pm.moldingBase);
      slitReveal.position.set(1.45, 1.55, cz);
      parent.add(slitReveal);
    } else if (style === 'japandi') {
      // 7안 용산 아모레퍼시픽: Monolithic David Chipperfield exposed concrete column — ZERO moldings, 20mm dark shadow gaps!
      const colWrap = new THREE.Mesh(new THREE.BoxGeometry(0.73, 3.7, 0.73), mats.concreteArchitectural);
      colWrap.position.set(1.45, 1.87, cz);
      parent.add(colWrap);
      const botGap = new THREE.Mesh(new THREE.BoxGeometry(0.71, 0.022, 0.71), gapDarkMat);
      botGap.position.set(1.45, 0.011, cz);
      parent.add(botGap);
      const topGap = new THREE.Mesh(new THREE.BoxGeometry(0.71, 0.022, 0.71), gapDarkMat);
      topGap.position.set(1.45, 3.73, cz);
      parent.add(topGap);
    } else if (style === 'loft') {
      // 8안 성수 크리에이티브: Raw architectural concrete column + matte black corner angle steel + directional wall washer
      const colWrap = new THREE.Mesh(new THREE.BoxGeometry(0.73, 3.84, 0.73), mats.concreteArchitectural);
      colWrap.position.set(1.45, 1.92, cz);
      parent.add(colWrap);
      [
        [-0.36, -0.36],
        [0.36, -0.36],
        [-0.36, 0.36],
        [0.36, 0.36],
      ].forEach(([ox, oz]) => {
        const angle = new THREE.Mesh(new THREE.BoxGeometry(0.04, 3.84, 0.04), pm.moldingBase);
        angle.position.set(1.45 + ox, 1.92, cz + oz);
        parent.add(angle);
      });
      const spotCan = new THREE.Mesh(new THREE.CylinderGeometry(0.036, 0.04, 0.15, 12), pm.moldingBase);
      spotCan.position.set(1.03, 2.22, cz);
      parent.add(spotCan);
      [-0.078, 0.078].forEach((ly) => {
        const lens = new THREE.Mesh(new THREE.CylinderGeometry(0.032, 0.032, 0.012, 12), mats.warmLedGlow);
        lens.position.set(1.03, 2.22 + ly, cz);
        parent.add(lens);
      });
    }
  });

  // End-of-Corridor Architectural Focal Wall (Z = 42.62m) — Tailored per 8 Flagship Offices
  const endWallMat =
    style === 'samsung' || style === 'naver'
      ? mats.whiteApp
      : style === 'nordic' || style === 'maritime'
      ? mats.graniteHonedMat
      : style === 'boutique'
      ? mats.birchWoodMat
      : style === 'japandi'
      ? mats.concreteArchitectural
      : style === 'loft'
      ? mats.hairlineSteelMat
      : mats.wallTechWoodFadeable;
  const endWall = new THREE.Mesh(new THREE.BoxGeometry(2.14, 3.78, 0.05), endWallMat);
  endWall.position.set(0.0, 1.9, 42.62);
  parent.add(endWall);

  if (style === 'samsung') {
    // 4안 삼성 R&D: Minimalist Corporate Identity Monolith Panel + Brushed Titanium Console
    const idBezel = new THREE.Mesh(new THREE.BoxGeometry(1.62, 1.04, 0.026), mats.brushedTitaniumMat);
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
    const blueReveal = new THREE.Mesh(new THREE.BoxGeometry(1.32, 0.014, 0.022), mats.samsungBlueMat);
    blueReveal.position.set(0.0, 0.725, 42.205);
    parent.add(blueReveal);
    const endConsoleTop = new THREE.Mesh(new THREE.BoxGeometry(1.42, 0.03, 0.39), mats.brushedTitaniumMat);
    endConsoleTop.position.set(0.0, 0.745, 42.38);
    parent.add(endConsoleTop);
  } else if (style === 'boutique') {
    // 5안 판교 카카오 아지트: Floor-to-Ceiling "Book Agit" Illuminated Birch Wood Library Wall!
    const bookColors = [0xd4a348, 0x5c7c57, 0xc76d4f, 0x4b6a82, 0xe2d5be, 0x8b6248];
    const bookMats = bookColors.map((hex) => new THREE.MeshStandardMaterial({ color: hex, roughness: 0.75 }));
    [-1.02, -0.34, 0.34, 1.02].forEach((bx) => {
      const upright = new THREE.Mesh(new THREE.BoxGeometry(0.04, 3.68, 0.32), mats.birchWoodMat);
      upright.position.set(bx, 1.88, 42.44);
      parent.add(upright);
    });
    for (let si = 0; si < 7; si++) {
      const sy = 0.38 + si * 0.52;
      const shelf = new THREE.Mesh(new THREE.BoxGeometry(2.08, 0.034, 0.32), mats.birchWoodMat);
      shelf.position.set(0.0, sy, 42.44);
      parent.add(shelf);
      // Warm 3000K recessed shelf LED strip
      const shelfLed = new THREE.Mesh(new THREE.BoxGeometry(1.98, 0.01, 0.016), mats.warmLedGlow);
      shelfLed.position.set(0.0, sy - 0.022, 42.34);
      parent.add(shelfLed);
      if (si < 6) {
        for (let b = 0; b < 9; b++) {
          const bw = 0.055 + ((si + b) % 3) * 0.015;
          const bh = 0.24 + ((si * 3 + b) % 4) * 0.045;
          const book = new THREE.Mesh(
            new THREE.BoxGeometry(bw, bh, 0.2),
            bookMats[(si * 2 + b) % bookMats.length]
          );
          book.position.set(-0.88 + b * 0.22, sy + 0.02 + bh / 2, 42.42);
          parent.add(book);
        }
      }
    }
  } else {
    addFramedGalleryArt(
      parent,
      mats,
      pm,
      0.0,
      2.02,
      42.56,
      Math.PI,
      1.42,
      0.96,
      style === 'maritime' || style === 'nordic' ? 2 : 1
    );

    // Plan 6 (GRC): Restrained HD Green (#008233) & HD Deep Blue (#002E6D) slim corporate identity bar on focal wall
    if (style === 'maritime') {
      const hdGreenBar = new THREE.Mesh(
        new THREE.BoxGeometry(0.95, 0.024, 0.022),
        new THREE.MeshBasicMaterial({ color: 0x008233 })
      );
      hdGreenBar.position.set(-0.48, 1.32, 42.57);
      parent.add(hdGreenBar);
      const hdBlueBar = new THREE.Mesh(
        new THREE.BoxGeometry(0.95, 0.024, 0.022),
        new THREE.MeshBasicMaterial({ color: 0x002e6d })
      );
      hdBlueBar.position.set(0.48, 1.32, 42.57);
      parent.add(hdBlueBar);
    }

    const consoleBodyMat =
      style === 'loft'
        ? mats.hairlineSteelMat
        : style === 'japandi'
        ? mats.obsidianStoneMat
        : style === 'naver'
        ? mats.ashWoodMat
        : pm.moldingBase;
    const endConsole = new THREE.Mesh(new THREE.BoxGeometry(1.42, 0.72, 0.36), consoleBodyMat);
    endConsole.position.set(0.0, 0.4, 42.38);
    endConsole.castShadow = true;
    parent.add(endConsole);

    const endConsoleTop = new THREE.Mesh(
      new THREE.BoxGeometry(1.46, 0.036, 0.4),
      style === 'nordic' || style === 'maritime'
        ? mats.graniteHonedMat
        : style === 'loft'
        ? mats.hairlineSteelMat
        : style === 'japandi'
        ? mats.obsidianStoneMat
        : style === 'naver'
        ? mats.terrazzoStone
        : mats.porcelainTileMat
    );
    endConsoleTop.position.set(0.0, 0.78, 42.38);
    parent.add(endConsoleTop);

    const diffuserBase = new THREE.Mesh(new THREE.CylinderGeometry(0.065, 0.078, 0.16, 16), pm.moldingTrim);
    diffuserBase.position.set(0.34, 0.88, 42.38);
    parent.add(diffuserBase);

    if (style === 'loft') {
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
    }
  }

  if (style !== 'boutique') {
    parent.add(createPlant(mats, -0.78, 42.26, 0.72));
    parent.add(createPlant(mats, 0.78, 42.26, 0.72));
  }
}

/**
 * Common Modern Corporate Office Base for Plans 1..8:
 * - Plan-specific wallpaper, paint, and molding perimeter finish
 * - Fixed Front Rooms: 협의회·복지통합실(-X, 0~4.6), 출입증 발급실(+X, 0~4.6), 화합실(+X, 4.6~9.0)
 * - Speed-Gate Security Turnstile across corridor at Z = spec.officeStartZ
 */
function buildRemodelCommonBase(
  parent: THREE.Group,
  ctx: RemodelBuildContext,
  pm: PlanMaterials,
  securityGateZ: number,
  unionEndZ = 4.6,
  workzoneRanges?: { dongbanZ1: number; sangsaengZ1: number; execStartZ: number }
) {
  const { mats, tex, anisotropy, initialNamingTheme } = ctx;
  const style = pm.spec.corridorStyle;
  const unionMidZ = unionEndZ / 2;

  // 4-Layer Floor Separation (Zero Z-Fighting) — 8 Distinct Architectural Floor Palettes for Orbit Clarity:
  // Layer 0 (y = 0.000): Building-wide base floor & Layer 2 (y = 0.014): Central Flagship Corridor Spine
  const makeTintedFloor = (baseMat: THREE.MeshStandardMaterial | THREE.MeshPhysicalMaterial, hex: number) => {
    const m = baseMat.clone();
    m.color.setHex(hex);
    return m;
  };

  const corridorMat =
    style === 'gallery'
      ? makeTintedFloor(mats.porcelainTileMat, 0xf6efe4) // 1안 강남 프라임: 크림 베이지 포세린
      : style === 'nordic'
      ? makeTintedFloor(mats.graniteHonedMat, 0x5c636c) // 2안 여의도 파크원: 다크 차콜 화강석
      : style === 'naver'
      ? makeTintedFloor(mats.terrazzoStone, 0xf4f7f6) // 3안 분당 네이버 1784: 퓨어 화이트 테라조
      : style === 'samsung'
      ? new THREE.MeshStandardMaterial({
          map: tex.terrazzoLight,
          color: 0xe8f0fa, // 4안 수원·판교 삼성 R&D: 쿨 아이스블루 테라조
          roughness: 0.34,
          metalness: 0.04,
          envMapIntensity: 0.74,
        })
      : style === 'boutique'
      ? makeTintedFloor(mats.birchWoodMat, 0xe3c89e) // 5안 판교 카카오 아지트: 밝은 자작나무 마루
      : style === 'maritime'
      ? makeTintedFloor(mats.graniteHonedMat, 0xb6bdc4) // 6안 판교 HD현대 GRC: 혼드 미드그레이 화강석
      : style === 'japandi'
      ? makeTintedFloor(mats.terrazzoStone, 0xd2cdc4) // 7안 용산 아모레퍼시픽: 웜그레이 혼드 테라조
      : makeTintedFloor(mats.microCementMat, 0x686560); // 8안 성수 크리에이티브: 다크 마이크로시멘트

  const mainFloorMat = corridorMat;

  const floorAfter = new THREE.Mesh(new THREE.PlaneGeometry(18.0, 42.8), mainFloorMat);
  floorAfter.rotation.x = -Math.PI / 2;
  floorAfter.position.set(0, 0.0, 21.4);
  floorAfter.receiveShadow = true;
  parent.add(floorAfter);

  // Layer 1 (y = 0.008): Dedicated Workzone Carpet Overlay over Dongban (+X) & Sangsaeng (-X) for Plans 1~7 (Plan 8 keeps seamless dark microCementMat)
  if (workzoneRanges && style !== 'loft') {
    const dbLen = Math.max(2.0, workzoneRanges.execStartZ - workzoneRanges.dongbanZ1 - 0.12);
    const dbMidZ = (workzoneRanges.dongbanZ1 + workzoneRanges.execStartZ) / 2;
    const dbCarpet = new THREE.Mesh(new THREE.PlaneGeometry(7.76, dbLen), pm.workzoneCarpet);
    dbCarpet.rotation.x = -Math.PI / 2;
    dbCarpet.position.set(5.0, 0.008, dbMidZ);
    dbCarpet.receiveShadow = true;
    parent.add(dbCarpet);

    const dbTrim = new THREE.Mesh(new THREE.BoxGeometry(7.76, 0.006, 0.028), pm.moldingTrim);
    dbTrim.position.set(5.0, 0.011, workzoneRanges.dongbanZ1 + 0.06);
    parent.add(dbTrim);

    const ssLen = Math.max(2.0, workzoneRanges.execStartZ - workzoneRanges.sangsaengZ1 - 0.12);
    const ssMidZ = (workzoneRanges.sangsaengZ1 + workzoneRanges.execStartZ) / 2;
    const ssCarpet = new THREE.Mesh(new THREE.PlaneGeometry(7.76, ssLen), pm.workzoneCarpet);
    ssCarpet.rotation.x = -Math.PI / 2;
    ssCarpet.position.set(-5.0, 0.008, ssMidZ);
    ssCarpet.receiveShadow = true;
    parent.add(ssCarpet);

    const ssTrim = new THREE.Mesh(new THREE.BoxGeometry(7.76, 0.006, 0.028), pm.moldingTrim);
    ssTrim.position.set(-5.0, 0.011, workzoneRanges.sangsaengZ1 + 0.06);
    parent.add(ssTrim);
  }

  // Layer 2 (y = 0.014): Central Flagship Corridor Spine (2.16m × 42.6m) + Divider Strips at X = ±1.08m
  const corridorOak = new THREE.Mesh(new THREE.PlaneGeometry(2.16, 42.6), corridorMat);
  corridorOak.rotation.x = -Math.PI / 2;
  corridorOak.position.set(0, 0.014, 21.3);
  corridorOak.receiveShadow = true;
  parent.add(corridorOak);

  if (style !== 'loft') {
    const trimMat =
      style === 'naver'
        ? mats.alum
        : style === 'japandi'
        ? pm.moldingBase
        : style === 'gallery'
        ? mats.bronzeTrimMat
        : style === 'nordic'
        ? pm.moldingBase
        : pm.moldingTrim;
    [-1.08, 1.08].forEach((bx) => {
      const borderTrim = new THREE.Mesh(
        new THREE.BoxGeometry(style === 'naver' ? 0.016 : 0.028, 0.005, 42.5),
        trimMat
      );
      borderTrim.position.set(bx, 0.0155, 21.3);
      parent.add(borderTrim);
    });
  }

  addPerPlanPerimeterInteriorFinish(parent, mats, pm);
  addLuxuryCorridorArchitecture(parent, mats, pm);

  // Theme-Specific Corridor Flagship Tech / Robot Landmarks
  if (style === 'naver') {
    // Autonomous Rookie Delivery Robots patrolling cafe/meeting corridor & inner office spine (clear of Z=securityGateZ turnstiles!)
    parent.add(
      createRookieDeliveryRobot(
        mats,
        -0.62,
        10.6,
        0.28,
        [
          [-0.62, 10.6],
          [-0.24, 12.8],
          [0.34, 15.2],
          [0.12, 18.8],
          [-0.36, 16.4],
          [-0.32, 11.2],
        ],
        0.0
      )
    );
    parent.add(
      createRookieDeliveryRobot(
        mats,
        0.66,
        23.2,
        Math.PI - 0.28,
        [
          [0.66, 23.2],
          [0.34, 27.4],
          [0.24, 34.6],
          [-0.32, 35.6],
          [-0.38, 28.8],
          [-0.26, 22.4],
          [0.28, 22.6],
        ],
        3.5
      )
    );
  } else if (style === 'samsung') {
    // 4K Interactive Smart Campus Wayfinding & Room-Booking Kiosks (facing toward main entrance -Z)
    parent.add(createSmartWayfindingKiosk(mats, -0.68, 1.65, Math.PI - 0.32));
    parent.add(createSmartWayfindingKiosk(mats, -0.68, securityGateZ - 0.88, Math.PI - 0.22));
  }

  // Theme-Calibrated Architectural Lighting Mood across Corridor + Open Office Wings!
  const moodHex =
    style === 'samsung'
      ? 0xf0f7ff
      : style === 'nordic'
      ? 0xf4f8fc
      : style === 'boutique'
      ? 0xfff0d4
      : style === 'maritime'
      ? 0xf5f8fc
      : style === 'japandi'
      ? 0xfff4e0
      : style === 'loft'
      ? 0xffe4bc
      : style === 'naver'
      ? 0xf5faff
      : 0xfff7ea;
  const moodIntensity =
    style === 'loft'
      ? 1.55
      : style === 'samsung' || style === 'naver'
      ? 1.98
      : style === 'boutique' || style === 'gallery'
      ? 1.92
      : 1.88;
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
    const wingLight = new THREE.PointLight(moodHex, style === 'loft' ? 1.1 : 1.35, 20, 1.45);
    wingLight.position.set(lx, 3.35, lz);
    parent.add(wingLight);
  });

  // Plan 8 (Seongsu Loft): Focused warm 3200K gallery spotlight pools over cafe bar, meeting zone & brick focal wall
  if (style === 'loft') {
    [
      [4.8, 12.6],
      [-5.0, 12.6],
      [0.0, 41.2],
    ].forEach(([sx, sz]) => {
      const spotLight = new THREE.PointLight(0xffd9a0, 2.15, 11, 1.5);
      spotLight.position.set(sx, 3.1, sz);
      parent.add(spotLight);
    });
  }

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
    style === 'nordic' || style === 'maritime'
      ? mats.graniteHonedMat
      : style === 'boutique'
      ? mats.birchWoodMat
      : style === 'samsung'
      ? mats.brushedTitaniumMat
      : style === 'japandi'
      ? mats.ashWoodMat
      : style === 'loft'
      ? mats.hairlineSteelMat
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
      topMat: pm.deskTop,
      frameMat: pm.deskFrame,
      chairFabricMat: pm.chairFabric,
      chairBaseMat: pm.chairBase,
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
  if (style === 'samsung') {
    const uFrame = new THREE.Mesh(new THREE.BoxGeometry(1.78, 1.12, 0.022), mats.alum);
    uFrame.position.set(-4.4, 1.9, 0.16);
    parent.add(uFrame);
    const uPlaque = new THREE.Mesh(new THREE.BoxGeometry(1.72, 1.06, 0.028), mats.samsungIdentityMat);
    uPlaque.position.set(-4.4, 1.9, 0.166);
    parent.add(uPlaque);
  } else {
    addFramedGalleryArt(parent, mats, pm, -4.4, 1.9, 0.16, 0, 1.85, 1.15, 2);
  }
  if (style === 'boutique' || style === 'nordic' || style === 'maritime' || style === 'loft') {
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

  // Architectural Visitor Badge Reception Counter
  const recBase = new THREE.Mesh(new THREE.BoxGeometry(2.54, 0.08, 0.74), mats.moldingDark);
  recBase.position.set(4.5, 0.04, 1.35);
  parent.add(recBase);

  const recDesk = new THREE.Mesh(new THREE.BoxGeometry(2.6, 0.68, 0.82), mats.deskModernTop);
  recDesk.position.set(4.5, 0.42, 1.35);
  recDesk.castShadow = true;
  recDesk.receiveShadow = true;
  parent.add(recDesk);

  const recFrontMat =
    style === 'samsung' || style === 'naver'
      ? mats.whiteApp
      : style === 'nordic' || style === 'maritime'
      ? mats.graniteHonedMat
      : style === 'boutique'
      ? mats.birchWoodMat
      : style === 'japandi'
      ? mats.concreteArchitectural
      : style === 'loft'
      ? mats.hairlineSteelMat
      : mats.wallTechWoodFadeable;
  const recFrontPanel = new THREE.Mesh(
    new THREE.BoxGeometry(2.64, 0.96, 0.08),
    recFrontMat
  );
  recFrontPanel.position.set(4.5, 0.5, 1.78);
  recFrontPanel.castShadow = true;
  parent.add(recFrontPanel);

  if (style === 'samsung') {
    const tiBand = new THREE.Mesh(new THREE.BoxGeometry(2.58, 0.022, 0.025), mats.alum);
    tiBand.position.set(4.5, 0.52, 1.825);
    parent.add(tiBand);
    const blueBand = new THREE.Mesh(new THREE.BoxGeometry(2.58, 0.024, 0.022), mats.samsungBlueMat);
    blueBand.position.set(4.5, 0.495, 1.826);
    parent.add(blueBand);
  } else if (style !== 'japandi' && style !== 'naver') {
    const fluteMat =
      style === 'boutique'
        ? mats.birchWoodMat
        : style === 'loft' || style === 'nordic' || style === 'maritime'
        ? pm.moldingBase
        : mats.wallTechWoodFadeable;
    for (let fx = -1.2; fx <= 1.2; fx += 0.16) {
      const flute = new THREE.Mesh(new THREE.BoxGeometry(0.042, 0.88, 0.026), fluteMat);
      flute.position.set(4.5 + fx, 0.5, 1.83);
      parent.add(flute);
    }
  }

  const recCapMat =
    style === 'nordic' || style === 'maritime'
      ? mats.graniteHonedMat
      : style === 'boutique'
      ? mats.birchWoodMat
      : style === 'samsung' || style === 'naver'
      ? mats.whiteApp
      : style === 'japandi'
      ? mats.obsidianStoneMat
      : style === 'loft'
      ? mats.hairlineSteelMat
      : mats.porcelainTileMat;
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
      : style === 'nordic' || style === 'japandi'
      ? pm.softCellWall
      : style === 'boutique'
      ? mats.birchWoodMat
      : style === 'naver'
      ? mats.whiteApp
      : style === 'maritime'
      ? mats.graniteHonedMat
      : style === 'loft'
      ? mats.hairlineSteelMat
      : mats.wallTechWoodFadeable;
  const extBack = new THREE.Mesh(new THREE.BoxGeometry(4.4, 2.55, 0.04), extBackMat);
  extBack.position.set(5.05, 2.38, 8.85);
  parent.add(extBack);
  addFramedGalleryArt(parent, mats, pm, 5.05, 2.02, 8.81, Math.PI, 1.72, 1.04, style === 'maritime' ? 2 : 1);
  if (style === 'samsung') {
    const extBlueRule = new THREE.Mesh(new THREE.BoxGeometry(4.2, 0.016, 0.014), mats.samsungBlueMat);
    extBlueRule.position.set(5.05, 1.24, 8.825);
    parent.add(extBlueRule);
    const extWash = new THREE.Mesh(new THREE.BoxGeometry(4.2, 0.014, 0.014), pm.ledGlowMat);
    extWash.position.set(5.05, 3.62, 8.825);
    parent.add(extWash);
  } else if (style === 'loft') {
    [-2.15, 2.15].forEach((mx) => {
      const steelBorder = new THREE.Mesh(new THREE.BoxGeometry(0.05, 2.55, 0.05), pm.moldingBase);
      steelBorder.position.set(5.05 + mx, 2.38, 8.83);
      parent.add(steelBorder);
    });
  } else if (style === 'nordic') {
    const redAccent = new THREE.Mesh(new THREE.BoxGeometry(4.2, 0.018, 0.018), mats.parc1RedSteelMat);
    redAccent.position.set(5.05, 1.24, 8.825);
    parent.add(redAccent);
  }

  // 4. FULL-HEIGHT GLASS AUTOMATIC SECURITY ENTRANCE DOOR PORTAL AT Z = securityGateZ
  const gateHeaderMat =
    style === 'samsung'
      ? mats.brushedTitaniumMat
      : style === 'nordic'
      ? mats.graniteHonedMat
      : style === 'boutique'
      ? mats.birchWoodMat
      : style === 'naver'
      ? mats.whiteApp
      : style === 'maritime'
      ? mats.grcGridPanelMat
      : style === 'japandi'
      ? mats.concreteArchitectural
      : pm.moldingBase;

  const gateHeader = new THREE.Mesh(new THREE.BoxGeometry(2.24, 1.06, 0.18), gateHeaderMat);
  gateHeader.position.set(0.0, 3.47, securityGateZ);
  parent.add(gateHeader);

  if (style === 'naver') {
    // Naver 1784: restrained Naver Green (#03C75A) status bar on security gate header
    const naverGateBar = new THREE.Mesh(
      new THREE.BoxGeometry(2.24, 0.026, 0.2),
      new THREE.MeshBasicMaterial({ color: 0x03c75a })
    );
    naverGateBar.position.set(0.0, 2.94, securityGateZ);
    parent.add(naverGateBar);
  } else if (style === 'maritime') {
    // HD Hyundai GRC: restrained HD Green (#008233) & HD Deep Blue (#002E6D) slim identity bar
    const hdG = new THREE.Mesh(
      new THREE.BoxGeometry(1.12, 0.026, 0.2),
      new THREE.MeshBasicMaterial({ color: 0x008233 })
    );
    hdG.position.set(-0.56, 2.94, securityGateZ);
    parent.add(hdG);
    const hdB = new THREE.Mesh(
      new THREE.BoxGeometry(1.12, 0.026, 0.2),
      new THREE.MeshBasicMaterial({ color: 0x002e6d })
    );
    hdB.position.set(0.56, 2.94, securityGateZ);
    parent.add(hdB);
  } else {
    const gateTrim = new THREE.Mesh(
      new THREE.BoxGeometry(2.24, 0.026, 0.2),
      style === 'nordic' ? mats.parc1RedSteelMat : pm.moldingTrim
    );
    gateTrim.position.set(0.0, 2.94, securityGateZ);
    parent.add(gateTrim);
  }

  const doorTrack = new THREE.Mesh(new THREE.BoxGeometry(2.14, 0.085, 0.12), pm.moldingBase);
  doorTrack.position.set(0.0, 2.58, securityGateZ);
  parent.add(doorTrack);

  const sensorBox = new THREE.Mesh(new THREE.BoxGeometry(0.32, 0.045, 0.06), mats.monitor);
  sensorBox.position.set(0.0, 2.66, securityGateZ - 0.07);
  parent.add(sensorBox);

  const upperTransom = new THREE.Mesh(new THREE.BoxGeometry(2.08, 0.32, 0.024), mats.glassClear);
  upperTransom.position.set(0.0, 2.78, securityGateZ);
  parent.add(upperTransom);

  [-1.06, 1.06].forEach((jx) => {
    const jamb = new THREE.Mesh(new THREE.BoxGeometry(0.11, 2.94, 0.18), gateHeaderMat);
    jamb.position.set(jx, 1.47, securityGateZ);
    jamb.castShadow = true;
    parent.add(jamb);

    const jambTrim = new THREE.Mesh(new THREE.BoxGeometry(0.02, 2.92, 0.19), pm.moldingTrim);
    jambTrim.position.set(jx + (jx < 0 ? 0.06 : -0.06), 1.47, securityGateZ);
    parent.add(jambTrim);
  });

  [-0.76, 0.76].forEach((dx) => {
    const isLeft = dx < 0;
    const leafW = 0.56;
    const doorGlass = new THREE.Mesh(new THREE.BoxGeometry(leafW, 2.5, 0.024), mats.glassClear);
    doorGlass.position.set(dx, 1.27, securityGateZ);
    parent.add(doorGlass);

    const topRail = new THREE.Mesh(new THREE.BoxGeometry(leafW + 0.01, 0.055, 0.036), pm.moldingBase);
    topRail.position.set(dx, 2.5, securityGateZ);
    parent.add(topRail);
    const botRail = new THREE.Mesh(new THREE.BoxGeometry(leafW + 0.01, 0.085, 0.036), pm.moldingBase);
    botRail.position.set(dx, 0.045, securityGateZ);
    parent.add(botRail);
    const edgeStile = new THREE.Mesh(new THREE.BoxGeometry(0.026, 2.5, 0.038), pm.moldingTrim);
    edgeStile.position.set(dx + (isLeft ? leafW / 2 : -leafW / 2), 1.27, securityGateZ);
    parent.add(edgeStile);

    const frostBand = new THREE.Mesh(new THREE.BoxGeometry(leafW - 0.03, 0.8, 0.028), mats.glassFrosted);
    frostBand.position.set(dx, 1.3, securityGateZ);
    parent.add(frostBand);

    const handleX = dx + (isLeft ? leafW / 2 - 0.08 : -leafW / 2 + 0.08);
    [-0.045, 0.045].forEach((hz) => {
      const pullBar = new THREE.Mesh(new THREE.CylinderGeometry(0.013, 0.013, 0.9, 10), mats.chrome);
      pullBar.position.set(handleX, 1.22, securityGateZ + hz);
      parent.add(pullBar);
    });
  });

  const rfidHousing = new THREE.Mesh(new THREE.BoxGeometry(0.11, 0.22, 0.038), mats.monitor);
  rfidHousing.position.set(0.95, 1.24, securityGateZ - 0.11);
  parent.add(rfidHousing);
  const rfidRing = new THREE.Mesh(
    new THREE.RingGeometry(0.026, 0.038, 18),
    new THREE.MeshBasicMaterial({
      color: style === 'naver' ? 0x03c75a : style === 'maritime' ? 0x008233 : 0x34d399,
      side: THREE.DoubleSide,
    })
  );
  rfidRing.position.set(0.95, 1.26, securityGateZ - 0.132);
  parent.add(rfidRing);

  const gateSign = createSignMesh(
    '보안 출입문 · 카드키 출입통제 (관계자 외 출입금지)',
    2.1,
    0.26,
    '#1e293b',
    '#f8fafc',
    24,
    anisotropy
  );
  gateSign.position.set(0.0, 3.12, securityGateZ - 0.095);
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

  // Tailored floor inlay: Samsung R&D Small Huddle (마루방) features creative Artificial Turf; other rooms use woven rug
  const mStyleRoom = pm.spec.corridorStyle;
  const isSamsungTurfRoom = variant === 'small' && mStyleRoom === 'samsung';
  const rugW = isSamsungTurfRoom ? 7.2 : Math.min(5.2, 6.2);
  const rugL = isSamsungTurfRoom ? Math.max(2.4, lenZ - 0.45) : Math.max(1.8, lenZ - 1.1);
  const rug = new THREE.Mesh(
    new THREE.PlaneGeometry(rugW, rugL),
    isSamsungTurfRoom ? mats.turfMat : mats.wovenRugMat
  );
  rug.rotation.x = -Math.PI / 2;
  rug.position.set(midX, isSamsungTurfRoom ? 0.018 : 0.016, midZ);
  rug.receiveShadow = true;
  parent.add(rug);

  if (isSamsungTurfRoom) {
    // Crisp brushed aluminum edge framing around the Samsung R&D 마루방 turf zone
    [-rugL / 2, rugL / 2].forEach((dz) => {
      const eBar = new THREE.Mesh(new THREE.BoxGeometry(rugW, 0.01, 0.028), mats.alum);
      eBar.position.set(midX, 0.02, midZ + dz);
      parent.add(eBar);
    });
  }

  if (variant === 'grand') {
    const mStyle = pm.spec.corridorStyle;
    const roomBayMat =
      mStyle === 'samsung'
        ? mats.brushedTitaniumMat
        : mStyle === 'nordic'
        ? mats.graniteHonedMat
        : mStyle === 'boutique'
        ? mats.birchWoodMat
        : mStyle === 'naver'
        ? mats.whiteApp
        : mStyle === 'japandi'
        ? pm.softCellWall
        : mStyle === 'maritime'
        ? mats.grcGridPanelMat
        : mStyle === 'loft'
        ? mats.wallAcousticSlateFadeable
        : mats.wallTechWoodFadeable;
    // 1) GRAND HYBRID CONFERENCE HALL (50 seats + 130" LED Wall + PTZ Camera + Soundbars + Soft Cell Acoustic Walls in Parc1/Amore)
    const headAcoustic = new THREE.Mesh(
      new THREE.BoxGeometry(7.2, 3.76, 0.08),
      mStyle === 'nordic' || mStyle === 'japandi' ? pm.softCellWall : pm.accentWall
    );
    headAcoustic.position.set(midX, 1.9, z1 + 0.14);
    parent.add(headAcoustic);

    [-2.88, 2.88].forEach((fx) => {
      const slatBay = new THREE.Mesh(
        new THREE.BoxGeometry(1.12, 3.56, 0.045),
        roomBayMat
      );
      slatBay.position.set(midX + fx, 1.88, z1 + 0.19);
      parent.add(slatBay);

      // Real 3D vertical fluted architectural slats (omitted on Plan 7 Amorepacific for Chipperfield pure flat Soft Cell minimalism)
      if (mStyle !== 'japandi') {
        const ribMat = mStyle === 'loft' ? mats.hairlineSteelMat : pm.baffleMat;
        for (let s = -4; s <= 4; s++) {
          const rib = new THREE.Mesh(new THREE.BoxGeometry(0.036, 3.5, 0.038), ribMat);
          rib.position.set(midX + fx + s * 0.115, 1.88, z1 + 0.22);
          parent.add(rib);
        }
      }

      const vCove = new THREE.Mesh(new THREE.BoxGeometry(0.022, 3.48, 0.024), pm.ledGlowMat);
      vCove.position.set(midX + (fx < 0 ? fx + 0.58 : fx - 0.58), 1.88, z1 + 0.21);
      parent.add(vCove);

      if (mStyle === 'boutique' || mStyle === 'maritime' || mStyle === 'nordic') {
        const sPlate = new THREE.Mesh(
          new THREE.CylinderGeometry(0.05, 0.05, 0.02, 12),
          mStyle === 'nordic' ? mats.hairlineSteelMat : pm.moldingTrim
        );
        sPlate.rotation.x = Math.PI / 2;
        sPlate.position.set(midX + fx, 2.12, z1 + 0.23);
        parent.add(sPlate);
        const sGlobe = new THREE.Mesh(new THREE.CylinderGeometry(0.036, 0.036, 0.36, 12), mats.warmLedGlow);
        sGlobe.position.set(midX + fx, 2.12, z1 + 0.27);
        parent.add(sGlobe);
      }
    });
    const headTrim = new THREE.Mesh(
      new THREE.BoxGeometry(7.24, 0.022, 0.092),
      mStyle === 'nordic' || mStyle === 'loft' ? mats.hairlineSteelMat : pm.moldingTrim
    );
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

    if (mStyle === 'maritime') {
      // Plan 6 HD현대 GRC: restrained HD Green + HD Deep Blue slim corporate identity bar above 130" LED wall
      const hdGreenStrip = new THREE.Mesh(
        new THREE.BoxGeometry(2.02, 0.028, 0.025),
        new THREE.MeshBasicMaterial({ color: 0x008233 })
      );
      hdGreenStrip.position.set(midX - 1.03, 3.12, z1 + 0.2);
      parent.add(hdGreenStrip);
      const hdBlueStrip = new THREE.Mesh(
        new THREE.BoxGeometry(2.02, 0.028, 0.025),
        new THREE.MeshBasicMaterial({ color: 0x002e6d })
      );
      hdBlueStrip.position.set(midX + 1.03, 3.12, z1 + 0.2);
      parent.add(hdBlueStrip);
    } else if (mStyle === 'boutique') {
      // Plan 5 판교 카카오 아지트: Switch-On (스위치온) Moving Wall overhead aluminum track & folding acoustic panel joints on rear z2 wall
      const mwTrack = new THREE.Mesh(new THREE.BoxGeometry(7.55, 0.055, 0.095), mats.alum);
      mwTrack.position.set(midX, 3.92, z2 - 0.08);
      parent.add(mwTrack);
      const mwPanelBack = new THREE.Mesh(new THREE.BoxGeometry(7.4, 3.74, 0.032), mats.birchWoodMat);
      mwPanelBack.position.set(midX, 1.89, z2 - 0.1);
      parent.add(mwPanelBack);
      for (let m = 0; m < 6; m++) {
        const jx = -8.65 + (7.3 * m) / 5;
        const seam = new THREE.Mesh(new THREE.BoxGeometry(0.022, 3.76, 0.044), mats.alum);
        seam.position.set(jx, 1.89, z2 - 0.095);
        parent.add(seam);
      }
    }

    // Sculpted Architectural Executive Presenter Podium / Lectern + Biophilic Corner Planter
    parent.add(
      createPresenterPodium(
        mats,
        midX - 2.38,
        z1 + 0.96,
        0.26,
        pm.spec.corridorStyle === 'samsung'
          ? mats.brushedTitaniumMat
          : pm.spec.corridorStyle === 'nordic'
          ? mats.graniteHonedMat
          : pm.spec.corridorStyle === 'boutique'
          ? mats.birchWoodMat
          : mats.darkWood,
        pm.moldingTrim
      )
    );
    parent.add(createPlant(mats, -8.22, z1 + 0.62, 0.92));

    // Sensibly Proportioned 20-Person Boardroom Table (10 chairs per side = 20 table seats + 30 generously spaced perimeter seats = 50 total!)
    const tblLen = Math.max(4.2, Math.min(5.55, lenZ - 1.45));
    const tblW = 1.56;
    const tblCenterZ = midZ + 0.14;
    const straightLen = Math.max(1.8, tblLen - 1.15);
    const boardMat = pm.meetingTableTop;
    const tblTop = new THREE.Mesh(new THREE.BoxGeometry(tblW, 0.048, straightLen), boardMat);
    tblTop.position.set(midX, 0.74, tblCenterZ);
    tblTop.castShadow = true;
    tblTop.receiveShadow = true;
    parent.add(tblTop);
    [-straightLen / 2, straightLen / 2].forEach((ez) => {
      const cap = new THREE.Mesh(new THREE.CylinderGeometry(tblW / 2, tblW / 2 - 0.02, 0.048, 24), boardMat);
      cap.scale.set(1.0, 1.0, 0.72);
      cap.position.set(midX, 0.74, tblCenterZ + ez);
      cap.castShadow = true;
      parent.add(cap);
    });

    const inlay = new THREE.Mesh(
      new THREE.BoxGeometry(0.24, 0.014, tblLen - 0.7),
      pm.spec.corridorStyle === 'nordic' ? mats.hairlineSteelMat : mats.alum
    );
    inlay.position.set(midX, 0.768, tblCenterZ);
    parent.add(inlay);

    // 4 recessed flip power/HDMI port boxes + conference gooseneck microphone stations + water carafes
    const portCount = 4;
    for (let p = 0; p < portCount; p++) {
      const pz = tblCenterZ - (tblLen - 1.2) / 2 + ((tblLen - 1.2) * p) / (portCount - 1);
      const portBay = new THREE.Mesh(new THREE.BoxGeometry(0.15, 0.012, 0.22), mats.moldingDark);
      portBay.position.set(midX, 0.775, pz);
      parent.add(portBay);
      [-0.38, 0.38].forEach((mx) => {
        const micBase = new THREE.Mesh(new THREE.CylinderGeometry(0.034, 0.04, 0.016, 10), mats.moldingDark);
        micBase.position.set(midX + mx, 0.772, pz);
        parent.add(micBase);
        const micStem = new THREE.Mesh(new THREE.CylinderGeometry(0.004, 0.004, 0.21, 6), mats.moldingDark);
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
      const legZ = tblCenterZ - tblLen / 2 + 0.72 + ((tblLen - 1.44) / 2) * i;
      const ped = new THREE.Mesh(new THREE.CylinderGeometry(0.24, 0.28, 0.7, 18), pm.moldingBase);
      ped.scale.set(1.45, 1.0, 0.45);
      ped.position.set(midX, 0.355, legZ);
      ped.castShadow = true;
      parent.add(ped);
      const pedCollar = new THREE.Mesh(new THREE.CylinderGeometry(0.285, 0.29, 0.035, 18), pm.moldingTrim);
      pedCollar.scale.set(1.45, 1.0, 0.45);
      pedCollar.position.set(midX, 0.018, legZ);
      parent.add(pedCollar);
    }

    // Center table chairs: EXACTLY 10 per side (= 20 seats around the table) with comfortable spacing
    const perSide = 10;
    const seatSpan = tblLen - 0.28;
    const step = seatSpan / perSide;
    const tableChairScale = lenZ >= 7.0 ? 0.8 : 0.72;
    for (let i = 0; i < perSide; i++) {
      const cz = tblCenterZ - seatSpan / 2 + step * (i + 0.5);
      parent.add(
        createErgonomicChair(mats, midX - (tblW / 2 + 0.32), cz, -Math.PI / 2, {
          fabricMat: mats.chairBlk,
          baseMat: mats.chrome,
          hasHeadrest: false,
          scale: tableChairScale,
        })
      );
      parent.add(
        createErgonomicChair(mats, midX + (tblW / 2 + 0.32), cz, Math.PI / 2, {
          fabricMat: mats.chairBlk,
          baseMat: mats.chrome,
          hasHeadrest: false,
          scale: tableChairScale,
        })
      );
    }

    // Perimeter audience chairs: remaining 30 chairs (total 50 seats = 20 table + 30 perimeter) with generous spacing
    const remaining = Math.max(0, seatCount - perSide * 2);
    const leftN = Math.round(remaining * 0.4); // 12 chairs along -X solid wall
    const rightN = Math.round(remaining * 0.333); // 10 chairs along +X glass wall (clear of front doorway)
    const rearN = Math.max(0, remaining - leftN - rightN); // 8 chairs along rear Z2 wall
    const perimScale = lenZ >= 7.0 ? 0.78 : 0.7;

    for (let i = 0; i < leftN; i++) {
      const cz = z1 + 0.92 + ((lenZ - 1.65) * i) / Math.max(1, leftN - 1);
      parent.add(
        createErgonomicChair(mats, -8.36, cz, -Math.PI / 2, {
          fabricMat: mats.chairBlk,
          baseMat: mats.metalGray,
          hasHeadrest: false,
          hasArms: false,
          scale: perimScale,
        })
      );
    }
    for (let i = 0; i < rightN; i++) {
      const cz = z1 + 2.15 + ((lenZ - 2.8) * i) / Math.max(1, rightN - 1);
      parent.add(
        createErgonomicChair(mats, -1.78, cz, Math.PI / 2, {
          fabricMat: mats.chairBlk,
          baseMat: mats.metalGray,
          hasHeadrest: false,
          hasArms: false,
          scale: perimScale,
        })
      );
    }
    for (let i = 0; i < rearN; i++) {
      const cx = -7.65 + (5.2 * i) / Math.max(1, rearN - 1);
      parent.add(
        createErgonomicChair(mats, cx, z2 - 0.56, 0, {
          fabricMat: mats.chairBlk,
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
        : mStyle === 'nordic'
        ? mats.graniteHonedMat
        : mStyle === 'boutique'
        ? mats.birchWoodMat
        : mStyle === 'naver'
        ? mats.whiteApp
        : mStyle === 'japandi'
        ? pm.softCellWall
        : mStyle === 'maritime'
        ? mats.grcGridPanelMat
        : mStyle === 'loft'
        ? mats.wallAcousticSlateFadeable
        : mats.wallTechWoodFadeable;
    // 2) MEDIUM HYBRID VIDEO CONFERENCE ROOM (12~14 seats + Dual 75" 4K VC Displays + PTZ Camera + Studio Halo Light)
    const vcWall = new THREE.Mesh(
      new THREE.BoxGeometry(0.08, 3.74, lenZ - 0.22),
      mStyle === 'nordic' || mStyle === 'japandi' ? pm.softCellWall : pm.accentWall
    );
    vcWall.position.set(-8.84, 1.88, midZ);
    parent.add(vcWall);

    // Real 3D vertical fluted acoustic slats (omitted on Plan 7 Amorepacific for flat Soft Cell minimalism)
    const slatOff = Math.max(1.25, lenZ * 0.36);
    [-slatOff, slatOff].forEach((dz) => {
      if (Math.abs(dz) > lenZ / 2 - 0.35) return;
      const slatBack = new THREE.Mesh(
        new THREE.BoxGeometry(0.04, 3.5, 0.65),
        roomBayMat
      );
      slatBack.position.set(-8.79, 1.85, midZ + dz);
      parent.add(slatBack);
      if (mStyle !== 'japandi') {
        const finMat = mStyle === 'loft' ? mats.hairlineSteelMat : pm.baffleMat;
        for (let s = -2; s <= 2; s++) {
          const fin = new THREE.Mesh(new THREE.BoxGeometry(0.036, 3.44, 0.036), finMat);
          fin.position.set(-8.76, 1.85, midZ + dz + s * 0.11);
          parent.add(fin);
        }
      }
      const vcGlow = new THREE.Mesh(new THREE.BoxGeometry(0.018, 3.4, 0.018), pm.ledGlowMat);
      vcGlow.position.set(-8.76, 1.85, midZ + dz + (dz < 0 ? 0.34 : -0.34));
      parent.add(vcGlow);

      if (mStyle === 'boutique' || mStyle === 'maritime' || mStyle === 'nordic') {
        const mPlate = new THREE.Mesh(
          new THREE.CylinderGeometry(0.048, 0.048, 0.02, 12),
          mStyle === 'nordic' ? mats.hairlineSteelMat : pm.moldingTrim
        );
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

    // Architectural AV Equipment Credenza underneath dual VC displays (stone top + paneled doors + metal pulls)
    const credLen = Math.min(3.2, lenZ - 0.6);
    const cred = new THREE.Mesh(new THREE.BoxGeometry(0.46, 0.54, credLen), pm.accentWall);
    cred.position.set(-8.52, 0.28, midZ);
    cred.castShadow = true;
    parent.add(cred);
    const credCap = new THREE.Mesh(
      new THREE.BoxGeometry(0.5, 0.03, credLen + 0.04),
      pm.spec.corridorStyle === 'samsung'
        ? mats.brushedTitaniumMat
        : pm.spec.corridorStyle === 'nordic' || pm.spec.corridorStyle === 'maritime'
        ? mats.graniteHonedMat
        : pm.spec.corridorStyle === 'boutique'
        ? mats.birchWoodMat
        : pm.spec.corridorStyle === 'japandi'
        ? mats.obsidianStoneMat
        : mats.terrazzoStone
    );
    credCap.position.set(-8.52, 0.565, midZ);
    parent.add(credCap);
    [-credLen * 0.32, 0, credLen * 0.32].forEach((dz) => {
      const pull = new THREE.Mesh(
        new THREE.BoxGeometry(0.016, 0.16, 0.014),
        mStyle === 'nordic' || mStyle === 'loft' ? mats.hairlineSteelMat : pm.moldingTrim
      );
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
        pm.meetingTableTop,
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
        : mStyle === 'nordic'
        ? mats.graniteHonedMat
        : mStyle === 'boutique'
        ? mats.birchWoodMat
        : mStyle === 'naver'
        ? mats.whiteApp
        : mStyle === 'japandi'
        ? pm.softCellWall
        : mStyle === 'maritime'
        ? mats.grcGridPanelMat
        : mStyle === 'loft'
        ? mats.wallAcousticSlateFadeable
        : mats.wallTechWoodFadeable;
    // 3) SMALL FOCUSED HUDDLE MEETING ROOM (6~10 seats + Soft Cell / Slate Wall + 65" Display + Turf Cafe Zone in Samsung)
    const accentSpan = Math.max(1.8, lenZ - 0.5);
    const accent = new THREE.Mesh(
      new THREE.BoxGeometry(0.045, 3.55, accentSpan),
      mStyle === 'nordic' || mStyle === 'japandi' ? pm.softCellWall : roomBayMat
    );
    accent.position.set(-8.82, 1.82, midZ);
    parent.add(accent);

    [-accentSpan / 2 + 0.08, accentSpan / 2 - 0.08].forEach((dz) => {
      const vGlow = new THREE.Mesh(new THREE.BoxGeometry(0.018, 3.44, 0.018), pm.ledGlowMat);
      vGlow.position.set(-8.78, 1.82, midZ + dz);
      parent.add(vGlow);
    });

    addFramedGalleryArt(parent, mats, pm, -4.95, 1.88, z1 + 0.16, 0, 1.52, 0.96, 1);

    // Real 3D vertical acoustic ribs flanking the huddle screen (omitted on Plan 7 Amorepacific for flat Soft Cell minimalism)
    if (mStyle !== 'japandi') {
      const ribMat = mStyle === 'loft' ? mats.hairlineSteelMat : pm.baffleMat;
      const slatCount = Math.max(8, Math.floor(accentSpan / 0.18));
      for (let i = 0; i < slatCount; i++) {
        const sz = midZ - accentSpan / 2 + 0.1 + ((accentSpan - 0.2) * i) / Math.max(1, slatCount - 1);
        if (Math.abs(sz - midZ) < 0.78) continue;
        const rib = new THREE.Mesh(new THREE.BoxGeometry(0.034, 3.48, 0.034), ribMat);
        rib.position.set(-8.785, 1.82, sz);
        parent.add(rib);
      }
    }

    parent.add(
      createWallTVDisplay(mats, -8.76, 1.68, midZ, Math.PI / 2, 1.5, 0.86, {
        screenMat: mats.screenPresentation,
        hasSoundbar: true,
        hasCamera: true,
      })
    );

    // Slim Stone-Capped Huddle Credenza underneath TV + Floating Frameless Glass Whiteboard + Corner Planter
    const isExpandedMaru = lenZ >= 4.0;
    const sCredLen = Math.min(isExpandedMaru ? 2.85 : 2.0, lenZ - 0.85);
    const sCred = new THREE.Mesh(new THREE.BoxGeometry(0.42, 0.52, sCredLen), pm.accentWall);
    sCred.position.set(-8.56, 0.26, midZ);
    sCred.castShadow = true;
    parent.add(sCred);
    const sCredTop = new THREE.Mesh(
      new THREE.BoxGeometry(0.46, 0.028, sCredLen + 0.04),
      pm.spec.corridorStyle === 'samsung'
        ? mats.brushedTitaniumMat
        : pm.spec.corridorStyle === 'nordic' || pm.spec.corridorStyle === 'maritime'
        ? mats.graniteHonedMat
        : pm.spec.corridorStyle === 'boutique'
        ? mats.birchWoodMat
        : pm.spec.corridorStyle === 'japandi'
        ? mats.obsidianStoneMat
        : mats.terrazzoStone
    );
    sCredTop.position.set(-8.56, 0.534, midZ);
    parent.add(sCredTop);

    parent.add(createWallGlassWhiteboard(mats, -4.95, 1.62, z2 - 0.11, Math.PI, 1.85, 0.98));
    parent.add(createPlant(mats, -1.72, z2 - 0.56, 0.86));

    // Samsung R&D 마루방 (Plan 4 Creative Turf Zone): rolling Flip Pro easel + warm 3200K lighting + 2 round oak cafe tables (5 casual chairs each = 10 seats)
    if (isSamsungTurfRoom) {
      parent.add(createSamsungFlipEasel(mats, -2.25, z1 + 0.95, -Math.PI * 0.65));
      const warmMaruLight = new THREE.PointLight(0xffe6bd, 1.95, 11.5, 1.4);
      warmMaruLight.position.set(-4.95, 3.1, midZ);
      parent.add(warmMaruLight);

      const cafeOakMat = new THREE.MeshStandardMaterial({
        map: ctx.tex.ashPlank,
        color: 0xd9b384,
        roughness: 0.44,
        metalness: 0.03,
        envMapIntensity: 0.65,
      });
      const casualChairMats = [
        new THREE.MeshStandardMaterial({ color: 0xeae2d3, roughness: 0.82 }),
        new THREE.MeshStandardMaterial({ color: 0x6f826a, roughness: 0.82 }),
        new THREE.MeshStandardMaterial({ color: 0xd9a74a, roughness: 0.8 }),
        new THREE.MeshStandardMaterial({ color: 0x5d728a, roughness: 0.82 }),
        new THREE.MeshStandardMaterial({ color: 0xc8beb0, roughness: 0.82 }),
      ];
      const zOff = Math.min(1.05, lenZ * 0.24);
      const cafeSets: Array<{ tx: number; tz: number; phase: number }> = [
        { tx: -4.95, tz: midZ - zOff, phase: -Math.PI / 2 },
        { tx: -4.95, tz: midZ + zOff, phase: Math.PI / 2 },
      ];

      cafeSets.forEach(({ tx, tz, phase }, setIdx) => {
        const tblGroup = new THREE.Group();
        tblGroup.position.set(tx, 0.018, tz);

        // Natural oak circular tabletop (diameter 1.22m, radius 0.61m)
        const top = new THREE.Mesh(new THREE.CylinderGeometry(0.61, 0.604, 0.036, 32), cafeOakMat);
        top.position.y = 0.74;
        top.castShadow = true;
        top.receiveShadow = true;
        tblGroup.add(top);

        // Slim recessed matte black steel apron collar + central tapered pedestal column + weighted floor disc
        const collar = new THREE.Mesh(new THREE.CylinderGeometry(0.16, 0.18, 0.04, 18), mats.moldingDark);
        collar.position.y = 0.7;
        tblGroup.add(collar);
        const stem = new THREE.Mesh(new THREE.CylinderGeometry(0.052, 0.068, 0.68, 18), mats.moldingDark);
        stem.position.y = 0.35;
        stem.castShadow = true;
        tblGroup.add(stem);
        const foot = new THREE.Mesh(new THREE.CylinderGeometry(0.28, 0.3, 0.024, 24), mats.moldingDark);
        foot.position.y = 0.012;
        tblGroup.add(foot);

        // Casual brainstorming accessories (ceramic mugs + tablet) on top
        [-0.2, 0.22].forEach((mx, mIdx) => {
          const mug = new THREE.Mesh(
            new THREE.CylinderGeometry(0.036, 0.032, 0.082, 12),
            mIdx === 0 ? mats.whiteApp : mats.cushionCream
          );
          mug.position.set(mx, 0.799, (mIdx - 0.5) * 0.24);
          tblGroup.add(mug);
        });
        const pad = new THREE.Mesh(new THREE.BoxGeometry(0.24, 0.01, 0.17), mats.monitor);
        pad.position.set(0.02, 0.764, -0.05);
        pad.rotation.y = setIdx === 0 ? 0.32 : -0.4;
        tblGroup.add(pad);

        parent.add(tblGroup);

        // 5 casual matte-black / wood cafe chairs at 72° intervals around each circular table (total 10 seats)
        for (let c = 0; c < 5; c++) {
          const ang = phase + (c * Math.PI * 2) / 5;
          const cx = tx + Math.cos(ang) * 0.8;
          const cz = tz + Math.sin(ang) * 0.8;
          const chair = new THREE.Group();
          chair.position.set(cx, 0.018, cz);
          chair.rotation.y = Math.atan2(tx - cx, tz - cz);

          const shellMat = c % 2 === 0 ? mats.moldingDark : casualChairMats[(c + setIdx) % casualChairMats.length];
          const seat = new THREE.Mesh(new THREE.CylinderGeometry(0.215, 0.2, 0.046, 18), shellMat);
          seat.position.y = 0.45;
          seat.castShadow = true;
          chair.add(seat);

          // Curved wraparound cafe backrest shell
          const back = new THREE.Mesh(
            new THREE.CylinderGeometry(0.215, 0.21, 0.31, 18, 1, true, Math.PI * 0.62, Math.PI * 0.76),
            shellMat
          );
          back.position.y = 0.62;
          back.castShadow = true;
          chair.add(back);
          const backPad = new THREE.Mesh(new THREE.BoxGeometry(0.36, 0.26, 0.042), shellMat);
          backPad.position.set(0, 0.63, -0.185);
          chair.add(backPad);

          // 4 angled natural oak legs
          [
            [-0.135, -0.135, 0.12, -0.12],
            [0.135, -0.135, 0.12, 0.12],
            [-0.135, 0.135, -0.12, -0.12],
            [0.135, 0.135, -0.12, 0.12],
          ].forEach(([lx, lz, rx, rz]) => {
            const leg = new THREE.Mesh(new THREE.CylinderGeometry(0.015, 0.011, 0.45, 8), cafeOakMat);
            leg.position.set(lx, 0.22, lz);
            leg.rotation.set(rx, 0, rz);
            chair.add(leg);
          });

          parent.add(chair);
        }

        // Warm 3200K cylindrical pendant shade suspended over each circular cafe table
        const cord = new THREE.Mesh(new THREE.CylinderGeometry(0.006, 0.006, 0.92, 6), mats.moldingDark);
        cord.position.set(tx, 3.44, tz);
        parent.add(cord);
        const shade = new THREE.Mesh(new THREE.CylinderGeometry(0.18, 0.28, 0.22, 20), cafeOakMat);
        shade.position.set(tx, 2.94, tz);
        parent.add(shade);
        const glow = new THREE.Mesh(new THREE.CylinderGeometry(0.25, 0.25, 0.018, 20), mats.warmLedGlow);
        glow.position.set(tx, 2.835, tz);
        parent.add(glow);
      });
    } else {
      const perSide = isExpandedMaru ? 4 : seatCount >= 8 ? 4 : 3;
      const tblW = isExpandedMaru ? 3.55 : perSide >= 4 ? 2.85 : 2.35;
      const tblD = isExpandedMaru ? 1.24 : 1.1;
      parent.add(
        createConferenceTable(
          mats,
          -4.95,
          midZ,
          tblW,
          tblD,
          perSide,
          pm.meetingTableTop,
          mats.chairBlk,
          { frameMat: pm.deskFrame }
        )
      );
      if (isExpandedMaru) {
        [-1, 1].forEach((sideSign) => {
          parent.add(
            createErgonomicChair(
              mats,
              -4.95 + sideSign * (tblW / 2 + 0.42),
              midZ,
              sideSign < 0 ? -Math.PI / 2 : Math.PI / 2,
              {
                fabricMat: mats.chairBlk,
                baseMat: mats.chrome,
                hasHeadrest: false,
                scale: 0.86,
              }
            )
          );
        });
      }
      addLinearOfficePendant(parent, mats, pm, -4.95, midZ, tblW - 0.3, 3.16);
    }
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
      : style === 'nordic'
      ? mats.graniteHonedMat
      : style === 'naver'
      ? mats.whiteApp
      : style === 'boutique'
      ? mats.birchWoodMat
      : style === 'maritime'
      ? mats.grcGridPanelMat
      : style === 'japandi'
      ? mats.concreteArchitectural
      : style === 'loft'
      ? mats.wallAcousticSlateFadeable
      : mats.wallTambaFadeable;
  const execWoodPanel = new THREE.Mesh(new THREE.BoxGeometry(7.72, 3.72, 0.045), execFeatureMat);
  execWoodPanel.position.set(5.05, 1.88, z1 + 0.1);
  execWoodPanel.receiveShadow = true;
  parent.add(execWoodPanel);

  if (style === 'naver') {
    // Naver 1784: Pure matte white minimal wall + slender pale ash vertical fins + framed minimalist artwork
    for (let sx = 1.65; sx <= 8.45; sx += 0.28) {
      if (sx > 3.6 && sx < 6.5) continue;
      const fin = new THREE.Mesh(new THREE.BoxGeometry(0.032, 3.6, 0.028), mats.ashWoodMat);
      fin.position.set(sx, 1.88, z1 + 0.13);
      parent.add(fin);
    }
    addFramedGalleryArt(parent, mats, pm, 5.05, 2.02, z1 + 0.14, 0, 1.85, 1.12, 1);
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
  } else if (style === 'nordic') {
    // Plan 2 Yeouido Parc.1 (Richard Rogers): Honed granite wall + gunmetal hairline steel verticals + razor Dancheong Red reveal
    [1.8, 3.55, 6.55, 8.3].forEach((px) => {
      const steelCol = new THREE.Mesh(new THREE.BoxGeometry(0.085, 3.68, 0.048), mats.hairlineSteelMat);
      steelCol.position.set(px, 1.88, z1 + 0.132);
      parent.add(steelCol);
    });
    const redReveal = new THREE.Mesh(new THREE.BoxGeometry(7.45, 0.022, 0.032), mats.parc1RedSteelMat);
    redReveal.position.set(5.05, 3.52, z1 + 0.134);
    parent.add(redReveal);
    addFramedGalleryArt(parent, mats, pm, 5.05, 2.02, z1 + 0.14, 0, 1.9, 1.15, 2);
    const topWash = new THREE.Mesh(new THREE.BoxGeometry(7.2, 0.018, 0.02), pm.ledGlowMat);
    topWash.position.set(5.05, 3.68, z1 + 0.14);
    parent.add(topWash);
  } else if (style === 'boutique') {
    // Plan 5 Magok LG Sciencepark: Warm birch architectural wall + clean linear sconces + botanical art
    [2.65, 7.45].forEach((sx) => {
      const backplate = new THREE.Mesh(new THREE.CylinderGeometry(0.048, 0.048, 0.02, 14), mats.alum);
      backplate.rotation.x = Math.PI / 2;
      backplate.position.set(sx, 2.25, z1 + 0.135);
      parent.add(backplate);
      const diffuser = new THREE.Mesh(new THREE.CylinderGeometry(0.036, 0.036, 0.42, 14), mats.warmLedGlow);
      diffuser.position.set(sx, 2.25, z1 + 0.175);
      parent.add(diffuser);
    });
    addFramedGalleryArt(parent, mats, pm, 5.05, 2.02, z1 + 0.14, 0, 1.85, 1.12, 1);
  } else if (style === 'maritime') {
    // Plan 6 HD Hyundai GRC: Satin aluminum modular grid wall + precision shadow joints + restrained HD Green & Deep Blue accent reveal
    for (let px = 1.65; px <= 8.45; px += 1.12) {
      const joint = new THREE.Mesh(new THREE.BoxGeometry(0.018, 3.66, 0.032), mats.moldingDark);
      joint.position.set(px, 1.88, z1 + 0.13);
      parent.add(joint);
    }
    const hdG = new THREE.Mesh(
      new THREE.BoxGeometry(3.6, 0.024, 0.028),
      new THREE.MeshBasicMaterial({ color: 0x008233 })
    );
    hdG.position.set(3.25, 3.55, z1 + 0.135);
    parent.add(hdG);
    const hdB = new THREE.Mesh(
      new THREE.BoxGeometry(3.6, 0.024, 0.028),
      new THREE.MeshBasicMaterial({ color: 0x002e6d })
    );
    hdB.position.set(6.85, 3.55, z1 + 0.135);
    parent.add(hdB);
    addFramedGalleryArt(parent, mats, pm, 5.05, 2.02, z1 + 0.14, 0, 1.85, 1.12, 2);
  } else if (style === 'japandi') {
    // Plan 7 Yongsan Amorepacific (David Chipperfield): Monolithic exposed concrete + 20mm recessed shadow gaps + quiet pale ash acoustic slats
    for (let sx = 1.65; sx <= 8.45; sx += 0.22) {
      if (sx > 3.6 && sx < 6.5) continue;
      const slat = new THREE.Mesh(new THREE.BoxGeometry(0.036, 3.66, 0.03), pm.baffleMat);
      slat.position.set(sx, 1.88, z1 + 0.132);
      parent.add(slat);
    }
    const shadowGap = new THREE.Mesh(new THREE.BoxGeometry(7.68, 0.022, 0.048), mats.moldingDark);
    shadowGap.position.set(5.05, 3.74, z1 + 0.105);
    parent.add(shadowGap);
    addFramedGalleryArt(parent, mats, pm, 5.05, 2.02, z1 + 0.14, 0, 1.78, 1.12, 1);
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
    // Gallery White: 3D vertical fluted architectural wood relief slats + champagne brass boiserie + indirect top wash
    for (let sx = 1.65; sx <= 8.45; sx += 0.24) {
      if (sx > 3.6 && sx < 6.5) continue;
      const slat = new THREE.Mesh(new THREE.BoxGeometry(0.055, 3.62, 0.04), mats.wallTambaFadeable);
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
      topMat: pm.deskTop,
      frameMat: pm.deskFrame,
      chairFabricMat: pm.chairFabric,
      chairBaseMat: pm.chairBase,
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
      pm.meetingTableTop,
      pm.chairFabric,
      { frameMat: pm.deskFrame }
    )
  );

  // Rear showcase / credenza + art tailored per theme
  if (style === 'boutique' || style === 'nordic') {
    parent.add(createBoutiqueDisplayVitrine(mats, 5.1, z2 - 0.36, Math.PI, 2.2));
    parent.add(createArcFloorLamp(mats, 2.05, midZ - 1.1, -0.45, pm.moldingTrim));
  } else {
    // Architectural Executive Credenza with recessed plinth, 4 paneled doors, champagne-brass pulls, stone top & curated decor
    const credMat =
      style === 'samsung'
        ? mats.brushedTitaniumMat
        : style === 'maritime'
        ? mats.grcGridPanelMat
        : style === 'japandi'
        ? mats.ashWoodMat
        : style === 'loft'
        ? mats.smokedOakMat
        : mats.darkWood;
    const credPlinth = new THREE.Mesh(new THREE.BoxGeometry(2.74, 0.08, 0.42), mats.moldingDark);
    credPlinth.position.set(5.1, 0.04, z2 - 0.44);
    parent.add(credPlinth);

    const credenza = new THREE.Mesh(new THREE.BoxGeometry(2.84, 0.68, 0.48), credMat);
    credenza.position.set(5.1, 0.42, z2 - 0.44);
    credenza.castShadow = true;
    credenza.receiveShadow = true;
    parent.add(credenza);

    const credTop = new THREE.Mesh(
      new THREE.BoxGeometry(2.88, 0.032, 0.51),
      style === 'japandi'
        ? mats.obsidianStoneMat
        : style === 'maritime'
        ? mats.graniteHonedMat
        : mats.terrazzoStone
    );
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
    style === 'nordic' || style === 'maritime'
      ? mats.graniteHonedMat
      : style === 'boutique'
      ? mats.birchWoodMat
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
    const rib = new THREE.Mesh(
      new THREE.CylinderGeometry(0.022, 0.022, 0.39, 8),
      style === 'nordic' ? pm.moldingTrim : pm.baffleMat
    );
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
          chairFabricMat: pm.chairFabric,
          chairBaseMat: pm.chairBase,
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
          chairFabricMat: pm.chairFabric,
          chairBaseMat: pm.chairBase,
          accentTrayMat: pm.dongbanFelt,
          curvedUltraWide: style === 'samsung',
          deskSucculent: style === 'naver',
        })
      );
    }
    parent.add(createModernPartition(mats, 4.03, cz, 4.5, 0, pm.dongbanFelt, pm.partitionHeight));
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
        // Gangnam Prime Tower Standard: Frameless Glass Collaboration Board + Vertical Oak Acoustic Slats + Lounge Armchair
        parent.add(createWallGlassWhiteboard(mats, loungeX + 2.15, 1.65, zStart + 0.14, 0, 1.52, 0.94));
        for (let sx = -1.44; sx <= 1.44; sx += 0.2) {
          const slat = new THREE.Mesh(new THREE.BoxGeometry(0.038, 2.65, 0.036), mats.wallTechWoodFadeable);
          slat.position.set(loungeX + sx, 2.38, zStart + 0.12);
          parent.add(slat);
        }
        parent.add(
          createDesignerLoungeArmchair(
            mats,
            loungeX + 1.72,
            sofaZ + 0.88,
            -Math.PI / 2.6,
            pm.sofaFabric,
            pm.sofaPillow,
            pm.moldingTrim
          )
        );
      } else if (style === 'japandi') {
        // Amorepacific Yongsan Atelier Signature: Frameless Glass Board + Pale Ash Timber Acoustic Wall Slats
        parent.add(createWallGlassWhiteboard(mats, loungeX + 2.15, 1.65, zStart + 0.14, 0, 1.48, 0.92));
        for (let sx = -1.5; sx <= 1.5; sx += 0.18) {
          const slat = new THREE.Mesh(new THREE.BoxGeometry(0.036, 2.65, 0.036), pm.baffleMat);
          slat.position.set(loungeX + sx, 2.38, zStart + 0.12);
          parent.add(slat);
        }
        parent.add(
          createDesignerLoungeArmchair(
            mats,
            loungeX + 1.72,
            sofaZ + 0.88,
            -Math.PI / 2.5,
            pm.sofaFabric,
            pm.sofaPillow,
            pm.baffleMat
          )
        );
      }

      if (style === 'naver') {
        // Naver 1784 Signature: Clean minimal artwork + White/Ash 1-Person Phone Booth + Library Bookshelf
        addFramedGalleryArt(parent, mats, pm, loungeX, 1.88, zStart + 0.16, 0, 1.75, 1.05, 1);
        parent.add(
          createAcousticPhoneBooth(mats, 7.95, zStart + 3.75, -Math.PI / 2, {
            shellMat: mats.whiteApp,
            interiorMat: pm.dongbanFelt,
          })
        );
        parent.add(
          createLibraryBookshelfDivider(mats, 2.4, zStart + 3.25, 0, 1.85, 2.15, pm.deskTop, pm.moldingBase)
        );
      } else {
        addFramedGalleryArt(parent, mats, pm, loungeX, 1.88, zStart + 0.16, 0, 1.75, 1.05, 1);
      }

      if (style === 'boutique' && frontDepth >= 3.2) {
        // Plan 5 판교 카카오 아지트: indoor live biophilic tree in front collaboration lounge
        parent.add(createIndoorLiveTree(mats, loungeX + 1.92, sofaZ + 0.28, 2.85, false));
      }

      if (style === 'boutique' || style === 'maritime' || style === 'loft' || style === 'nordic') {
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
        if (style !== 'boutique') {
          parent.add(createLuxuryMarbleSideTable(mats, loungeX + 1.85, sofaZ + 0.15));
        }
        if (frontDepth >= 4.8) {
          parent.add(
            createLibraryBookshelfDivider(
              mats,
              loungeX,
              zStart + 4.25,
              0,
              2.6,
              2.15,
              style === 'boutique'
                ? mats.birchWoodMat
                : style === 'maritime'
                ? mats.grcGridPanelMat
                : mats.darkWood,
              style === 'loft' ? pm.moldingBase : pm.moldingTrim
            )
          );
          parent.add(
            createAcousticPhoneBooth(mats, 7.95, zStart + 4.25, -Math.PI / 2, {
              shellMat:
                style === 'maritime'
                  ? mats.grcGridPanelMat
                  : style === 'nordic'
                  ? mats.graniteHonedMat
                  : style === 'boutique'
                  ? mats.birchWoodMat
                  : style === 'loft'
                  ? pm.moldingBase
                  : mats.darkWood,
              interiorMat: pm.sofaFabric,
            })
          );
        }
      }
    }
  }

  // Seongsu Creative Loft Exposed Industrial Overhead Track Conduit Rails + Directional Spot Canisters
  if (style === 'loft') {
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
      chairFabricMat: pm.chairFabric,
      chairBaseMat: pm.chairBase,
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
    createConferenceTable(mats, 3.4, dirZ, 2.5, 1.05, 3, pm.deskTop, pm.chairFabric, {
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
 * - 2 rows of 6-seat workstations (12 seats total, 1 row removed as requested)
 * - Symmetric Department Head Desk (-X window side) + 6-Person Meeting Table (-X corridor side),
 *   matching the exact structure of 동반성장부 Department Head zone!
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
  const isCompactSpan = span < 17.5;
  const dirZ = zEnd - 2.0;

  // 2 desk rows (12 seats total across 2 islands) with generous aisle spacing
  const pitch = isCompactSpan ? 3.8 : 4.2;
  const row1 = dirZ - (isCompactSpan ? 4.1 : 4.5);
  const rowZs = [row1 - pitch, row1];

  rowZs.forEach((cz, rIdx) => {
    for (let i = 0; i < 3; i++) {
      const dx = -2.55 - i * 1.48;
      parent.add(
        createModernDeskUnit(mats, dx, cz - 0.42, Math.PI, {
          jacket: i === 1 && rIdx === 0,
          topMat: pm.deskTop,
          frameMat: pm.deskFrame,
          chairFabricMat: pm.chairFabric,
          chairBaseMat: pm.chairBase,
          accentTrayMat: pm.sangsaengFelt,
          curvedUltraWide: style === 'samsung',
          deskSucculent: style === 'naver',
        })
      );
      parent.add(
        createModernDeskUnit(mats, dx, cz + 0.42, 0, {
          jacket: i === 0 && rIdx === 1,
          topMat: pm.deskTop,
          frameMat: pm.deskFrame,
          chairFabricMat: pm.chairFabric,
          chairBaseMat: pm.chairBase,
          accentTrayMat: pm.sangsaengFelt,
          curvedUltraWide: style === 'samsung',
          deskSucculent: style === 'naver',
        })
      );
    }
    parent.add(createModernPartition(mats, -4.03, cz, 4.5, 0, pm.sangsaengFelt, pm.partitionHeight));
    parent.add(createModernCurvedHead(mats, -6.28, cz, Math.PI, pm.deskTop));
    addLinearOfficePendant(parent, mats, pm, -4.42, cz, 4.4, 3.16);
  });

  // Front-Entry Team Collaboration Zone in reclaimed open front bay [zStart .. rowZs[0] - 1.15]
  const frontDepth = rowZs[0] - 1.15 - zStart;
  if (frontDepth >= 2.55) {
    const loungeX = -4.35;
    if (style === 'samsung') {
      // Samsung R&D Flagship: Glass-Walled Agile Innovation Scrum Pod + Rolling Samsung Flip Pro 55" Easel + Glass Board + Air Purifier Tower
      const podZ = zStart + Math.min(2.2, frontDepth * 0.54);
      parent.add(createSamsungGlassAgilePod(mats, loungeX, podZ, 0));
      parent.add(createSamsungFlipEasel(mats, loungeX - 1.95, podZ - 0.15, Math.PI / 5));
      parent.add(createWallGlassWhiteboard(mats, loungeX - 2.1, 1.68, zStart + 0.14, 0, 1.55, 0.96));
      parent.add(createSmartAirPurifierTower(mats, -1.78, zStart + 1.35, -Math.PI / 2));
    } else {
      const isGenerousLounge = frontDepth >= 5.2;
      const rugLen = isGenerousLounge ? 4.2 : Math.min(2.6, frontDepth - 0.3);
      const loungeMidZ = isGenerousLounge ? zStart + 2.65 : zStart + Math.min(1.65, frontDepth * 0.5);

      const huddleRug = new THREE.Mesh(new THREE.PlaneGeometry(3.6, rugLen), mats.wovenRugMat);
      huddleRug.rotation.x = -Math.PI / 2;
      huddleRug.position.set(loungeX, 0.015, loungeMidZ);
      huddleRug.receiveShadow = true;
      parent.add(huddleRug);

      if (isGenerousLounge) {
        // Generous Twin-Sofa Flagship Team Lounge (Plan 2)
        parent.add(createSofa(mats, loungeX, loungeMidZ - 1.3, 2.65, 0.82, 0, pm.sofaFabric, pm.sofaPillow));
        parent.add(createSofa(mats, loungeX, loungeMidZ + 1.3, 2.65, 0.82, Math.PI, pm.sofaFabric, pm.sofaPillow));

        // Sculptural Pill-Shaped Honed Granite / Birch / Terrazzo Lounge Coffee Table with Twin Fluted Pillars & Curated Decor
        const lTopMat =
          style === 'nordic' || style === 'maritime'
            ? mats.graniteHonedMat
            : style === 'boutique'
            ? mats.birchWoodMat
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
          const pillar = new THREE.Mesh(
            new THREE.CylinderGeometry(0.18, 0.2, 0.4, 18),
            style === 'nordic' ? pm.moldingTrim : pm.baffleMat
          );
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

        if (style === 'boutique' || style === 'nordic') {
          parent.add(createArcFloorLamp(mats, -6.35, loungeMidZ - 1.25, 0.35, pm.moldingTrim));
          parent.add(createBoutiqueDisplayVitrine(mats, -4.35, zStart + 0.35, 0, 1.8));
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
              shellMat: style === 'nordic' ? mats.graniteHonedMat : mats.birchWoodMat,
              interiorMat: pm.sofaFabric,
            })
          );
        }
      } else {
        // Compact Designer Sofa + Round Coffee Table + Poufs (Plan 1, 3, 5, 6, 7, 8)
        const sofaZ = zStart + (frontDepth < 3.0 ? 0.78 : 0.96);
        const coffeeZ = sofaZ + (frontDepth < 3.0 ? 0.98 : 1.15);
        parent.add(createSofa(mats, loungeX, sofaZ, 2.45, 0.82, 0, pm.sofaFabric, pm.sofaPillow));
        addOfficeHuddleCoffeeSet(parent, mats, pm, loungeX, coffeeZ);
        addLinearOfficePendant(parent, mats, pm, loungeX, sofaZ + 0.82, 2.2, 3.16);

        if (
          style === 'gallery' ||
          style === 'maritime' ||
          style === 'loft' ||
          style === 'boutique' ||
          style === 'japandi'
        ) {
          parent.add(
            createDesignerLoungeArmchair(
              mats,
              loungeX - 1.72,
              sofaZ + 0.82,
              Math.PI / 2.6,
              pm.sofaFabric,
              pm.sofaPillow,
              style === 'japandi' ? pm.baffleMat : pm.moldingTrim
            )
          );
          if (style === 'maritime' || style === 'loft' || style === 'boutique') {
            parent.add(createArcFloorLamp(mats, loungeX + 1.55, sofaZ + 0.22, -0.32, pm.moldingTrim));
          }
        }

        // Place phone booth cleanly in the front/rear perimeter bay
        const boothZ = frontDepth >= 3.6 ? zStart + 3.85 : dirZ - 1.85;
        if (
          style === 'naver' ||
          style === 'maritime' ||
          style === 'loft' ||
          style === 'boutique' ||
          style === 'japandi'
        ) {
          parent.add(
            createAcousticPhoneBooth(mats, -8.02, boothZ, Math.PI / 2, {
              shellMat:
                style === 'maritime' || style === 'naver'
                  ? pm.lowerWainscot
                  : style === 'loft'
                  ? pm.moldingBase
                  : style === 'japandi'
                  ? mats.ashWoodMat
                  : mats.darkWood,
              interiorMat: style === 'naver' || style === 'japandi' ? pm.sangsaengFelt : pm.sofaFabric,
            })
          );
        }

        addFramedGalleryArt(parent, mats, pm, loungeX, 1.88, zStart + 0.16, 0, 1.75, 1.05, 2);
      }
    }
  }

  // Biophilic Low Terrazzo Planter Dividers framing the corridor promenade (X=-1.35m)
  addBiophilicPlanterBox(parent, mats, pm, -1.35, rowZs[0], 1.55);
  addBiophilicPlanterBox(parent, mats, pm, -1.35, rowZs[1], 1.55);

  // Per-Plan Bespoke Architectural Feature Wall Bays along -X Perimeter Wall
  [rowZs[0], rowZs[1]].forEach((az, idx) => {
    const acousticBay = new THREE.Mesh(
      new THREE.BoxGeometry(0.04, 2.75, 2.45),
      style === 'samsung'
        ? mats.whiteApp
        : style === 'nordic'
        ? mats.graniteHonedMat
        : style === 'boutique'
        ? mats.birchWoodMat
        : style === 'maritime'
        ? mats.grcGridPanelMat
        : style === 'japandi'
        ? mats.ashWoodMat
        : style === 'loft'
        ? mats.wallAcousticSlateFadeable
        : mats.wallTechWoodFadeable
    );
    acousticBay.position.set(-8.83, 2.44, az);
    parent.add(acousticBay);

    if (style === 'gallery' || style === 'nordic') {
      const topBar = new THREE.Mesh(new THREE.BoxGeometry(0.032, 0.024, 2.3), pm.moldingTrim);
      topBar.position.set(-8.8, 3.55, az);
      parent.add(topBar);
      const botBar = new THREE.Mesh(new THREE.BoxGeometry(0.032, 0.024, 2.3), pm.moldingTrim);
      botBar.position.set(-8.8, 1.24, az);
      parent.add(botBar);
      if (style === 'nordic') {
        [-1.08, 1.08].forEach((oz) => {
          const stile = new THREE.Mesh(new THREE.BoxGeometry(0.034, 2.34, 0.026), pm.moldingTrim);
          stile.position.set(-8.8, 2.4, az + oz);
          parent.add(stile);
        });
      }
    } else if (style === 'japandi') {
      [-1.08, -0.92, 0.92, 1.08].forEach((oz) => {
        const rib = new THREE.Mesh(new THREE.BoxGeometry(0.038, 2.7, 0.04), pm.baffleMat);
        rib.position.set(-8.79, 2.44, az + oz);
        parent.add(rib);
      });
    } else if (style === 'samsung') {
      [-1.15, 1.15].forEach((oz) => {
        const fin = new THREE.Mesh(new THREE.BoxGeometry(0.042, 2.72, 0.026), mats.alum);
        fin.position.set(-8.79, 2.44, az + oz);
        parent.add(fin);
        const strip = new THREE.Mesh(new THREE.BoxGeometry(0.014, 2.55, 0.012), pm.ledGlowMat);
        strip.position.set(-8.77, 2.44, az + (oz < 0 ? oz + 0.04 : oz - 0.04));
        parent.add(strip);
      });
    } else if (style === 'boutique' || style === 'maritime') {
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

  if (style === 'loft') {
    [-3.1, -6.0].forEach((tx) => {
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
    parent.add(createSmartAirPurifierTower(mats, -8.32, dirZ - 1.5, Math.PI / 2));
  }

  // Symmetric Department Head Desk & 6-Seat Collaboration Table near zEnd (identical structure to 동반성장부!)
  const dirRug = new THREE.Mesh(new THREE.PlaneGeometry(3.4, 2.4), mats.wovenRugMat);
  dirRug.rotation.x = -Math.PI / 2;
  dirRug.position.set(-3.4, 0.015, dirZ);
  dirRug.receiveShadow = true;
  parent.add(dirRug);

  addLinearOfficePendant(parent, mats, pm, -3.4, dirZ, 2.4, 3.16);
  addFramedGalleryArt(parent, mats, pm, -6.45, 1.85, zEnd - 0.16, Math.PI, 1.65, 1.05, 2);
  if (style === 'nordic') {
    [-1.12, -0.96, 0.96, 1.12].forEach((ox) => {
      const fin = new THREE.Mesh(new THREE.BoxGeometry(0.036, 2.65, 0.036), pm.moldingTrim);
      fin.position.set(-6.45 + ox, 2.4, zEnd - 0.14);
      parent.add(fin);
    });
  } else if (style === 'gallery') {
    [1.18, 2.52].forEach((gy) => {
      const brassBar = new THREE.Mesh(new THREE.BoxGeometry(2.2, 0.022, 0.024), pm.moldingTrim);
      brassBar.position.set(-6.45, gy, zEnd - 0.14);
      parent.add(brassBar);
    });
  } else if (style === 'boutique') {
    [-1.1, 1.1].forEach((ox) => {
      const plate = new THREE.Mesh(new THREE.CylinderGeometry(0.05, 0.05, 0.022, 12), pm.moldingTrim);
      plate.rotation.x = Math.PI / 2;
      plate.position.set(-6.45 + ox, 1.98, zEnd - 0.14);
      parent.add(plate);
      const globe = new THREE.Mesh(new THREE.SphereGeometry(0.075, 12, 10), mats.warmLedGlow);
      globe.position.set(-6.45 + ox, 2.08, zEnd - 0.19);
      parent.add(globe);
    });
  }

  parent.add(createModernPartition(mats, -6.7, dirZ - 1.2, 2.6, 0, pm.sangsaengFelt, pm.partitionHeight));
  parent.add(
    createModernDeskUnit(mats, -7.15, dirZ, Math.PI, {
      topMat: pm.deskTop,
      frameMat: pm.deskFrame,
      chairFabricMat: pm.chairFabric,
      chairBaseMat: pm.chairBase,
      accentTrayMat: pm.sangsaengFelt,
      curvedUltraWide: style === 'samsung',
      deskSucculent: style === 'naver',
      hasTaskLamp: true,
      hasNameplate: true,
    })
  );
  parent.add(
    createCabinet(mats, -8.2, zEnd - 0.55, Math.PI, 1.2, 0.82, 0.48, mats.wallTechWoodFadeable)
  );
  parent.add(
    createConferenceTable(mats, -3.4, dirZ, 2.5, 1.05, 3, pm.deskTop, pm.chairFabric, {
      frameMat: pm.deskFrame,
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
  parent.add(createPlant(mats, -1.65, dirZ + 0.85, 0.95));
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
  const smallStartZ = spec.smallStartZ ?? spec.medEndZ;
  const smallEndZ = spec.smallEndZ ?? spec.officeStartZ;
  const grandStartZ = spec.grandStartZ ?? unionEndZ;
  const medStartZ = spec.medStartZ ?? spec.grandEndZ;
  const securityGateZ = spec.securityGateZ ?? SECURITY_GATE_Z[spec.id];

  buildRemodelCommonBase(parent, ctx, pm, securityGateZ, unionEndZ, {
    dongbanZ1: dongbanStartZ,
    sangsaengZ1: sangsaengStartZ,
    execStartZ: spec.execStartZ,
  });

  // Top (-X) 3 Consecutive Meeting Rooms (마루방 -> 동행홀 -> 이음룸 for Plans 1, 3~8; or 대 -> 중 -> 소 for Plan 2)
  buildHybridMeetingRoom(parent, ctx, pm, smallStartZ, smallEndZ, 'small', spec.smallSeats, true);
  buildHybridMeetingRoom(parent, ctx, pm, grandStartZ, spec.grandEndZ, 'grand', spec.grandSeats, true);
  buildHybridMeetingRoom(parent, ctx, pm, medStartZ, spec.medEndZ, 'medium', spec.medSeats, true);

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
