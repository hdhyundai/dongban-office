import type {
  CameraPreset,
  MezzanineConfig,
  NamingTheme,
  PlanLayoutSpec,
  PlanSummary,
  RoomNamingRole,
  RoomZone,
  SceneMode,
} from '../types/simulator';

export const BUILDING_SPEC = {
  widthX: 18.0,
  lengthZ: 42.8,
  ceilingY: 4.0,
  totalSqm: 770.4,
  totalPy: 233.0,
  corridorHalfWidth: 1.1,
  corridorEndZ: 39.2,
  columnPositionsZ: [12.75, 18.85, 24.95, 31.05, 37.15] as const,
};

/**
 * Default 2F Mezzanine configuration:
 * H1 = 2.42m (spacious 1F Cafe / 1F Cabinet Archive clear height),
 * Slab = 0.15m,
 * H2 = 1.43m (<= 1.50m — compliant with Korean Building Act attic rule for low-ceiling 2F nap loft & archive!)
 */
export const INITIAL_MEZZANINE: MezzanineConfig = {
  layout: 'A',
  h1: 2.42,
  slab: 0.15,
  w: 6.4,
  l: 8.6,
};

/**
 * Single Source of Truth for the 5 Remodeling Plans' exact architectural geometry.
 * Every plan strictly satisfies all 10 master rules:
 * 1. 상생·동반 담당실 at +X far end [execStartZ .. 42.8]
 * 2. 공용 2F 캐비넷실 (1F·2F 캐비넷 전용) directly opposite at -X [execStartZ .. 42.8] (identical width)
 * 3. 공용 OA·문서보안실 & 보일러 세척존 deleted (clean open central corridor to Z=42.8)
 * 4. 동반성장부 사무실 at +X [officeStartZ .. execStartZ] (Z=32m wall demolished!)
 * 5. 상생협력부 사무실 directly opposite at -X [officeStartZ .. execStartZ] (identical width)
 * 6. 2F 복층 카페·탕비 라운지 (1F 카페 · 2F 낮은층고 빈백 로프트) at +X [9.0 .. officeStartZ]
 * 7. 화합실(고정) at +X [4.6 .. 9.0]
 * 8. 출입증 발급실 at +X [0.0 .. 4.6]
 * 9. 연속 3개 회의실 (대회의실·중회의실 화상겸용 + 소회의실) at -X [4.6 .. officeStartZ]
 * 10. 협의회·복지통합실 at -X [0.0 .. 4.6]
 * Security Gate sits cleanly at Z = officeStartZ (right behind the 3 meeting rooms & 2F Cafe).
 */
export const PLAN_LAYOUT_SPECS: Record<Exclude<SceneMode, 'before'>, PlanLayoutSpec> = {
  plan1: {
    id: 'plan1',
    execStartZ: 37.6,
    officeStartZ: 16.2,
    unionEndZ: 4.9,
    grandEndZ: 11.9,
    medEndZ: 16.2,
    smallEndZ: 19.4,
    cafeEndZ: 16.2,
    dongbanStartZ: 16.2,
    sangsaengStartZ: 19.4,
    securityGateZ: 16.2,
    grandSeats: 50,
    medSeats: 14,
    smallSeats: 6,
    beanbagCount: 6,
  },
  plan2: {
    id: 'plan2',
    execStartZ: 37.3,
    officeStartZ: 16.4,
    grandEndZ: 10.0,
    medEndZ: 13.6,
    grandSeats: 32,
    medSeats: 12,
    smallSeats: 6,
    beanbagCount: 4,
  },
  // 3안: 1안 평면 적용 + 네이버 1784 바이오필릭 그린 플래그십 인테리어
  plan3: {
    id: 'plan3',
    execStartZ: 37.6,
    officeStartZ: 16.2,
    unionEndZ: 4.9,
    grandEndZ: 11.9,
    medEndZ: 16.2,
    smallEndZ: 19.4,
    cafeEndZ: 16.2,
    dongbanStartZ: 16.2,
    sangsaengStartZ: 19.4,
    securityGateZ: 16.2,
    grandSeats: 50,
    medSeats: 14,
    smallSeats: 6,
    beanbagCount: 6,
  },
  // 4안: 1안 평면 적용 + 삼성 R&D 프리미엄 테크 미니멀 인테리어
  plan4: {
    id: 'plan4',
    execStartZ: 37.6,
    officeStartZ: 16.2,
    unionEndZ: 4.9,
    grandEndZ: 11.9,
    medEndZ: 16.2,
    smallEndZ: 19.4,
    cafeEndZ: 16.2,
    dongbanStartZ: 16.2,
    sangsaengStartZ: 19.4,
    securityGateZ: 16.2,
    grandSeats: 50,
    medSeats: 14,
    smallSeats: 6,
    beanbagCount: 6,
  },
  // 5안: 2안 평면(20.9m 대칭 최대 오피스) 적용 + 글로벌 부티크 호텔 라운지 인테리어
  plan5: {
    id: 'plan5',
    execStartZ: 37.3,
    officeStartZ: 16.4,
    grandEndZ: 10.0,
    medEndZ: 13.6,
    grandSeats: 32,
    medSeats: 12,
    smallSeats: 6,
    beanbagCount: 4,
  },
  // 6안: 1안 평면 적용 + 마리타임 오션 브리지 인테리어
  plan6: {
    id: 'plan6',
    execStartZ: 37.6,
    officeStartZ: 16.2,
    unionEndZ: 4.9,
    grandEndZ: 11.9,
    medEndZ: 16.2,
    smallEndZ: 19.4,
    cafeEndZ: 16.2,
    dongbanStartZ: 16.2,
    sangsaengStartZ: 19.4,
    securityGateZ: 16.2,
    grandSeats: 50,
    medSeats: 14,
    smallSeats: 6,
    beanbagCount: 6,
  },
  // 7안: 2안 평면(20.9m 대칭 최대 오피스) 적용 + 자펜디 젠 아틀리에 인테리어
  plan7: {
    id: 'plan7',
    execStartZ: 37.3,
    officeStartZ: 16.4,
    grandEndZ: 10.0,
    medEndZ: 13.6,
    grandSeats: 32,
    medSeats: 12,
    smallSeats: 6,
    beanbagCount: 4,
  },
  // 8안: 1안 평면 적용 + 성수·소호 로프트 브릭 인테리어
  plan8: {
    id: 'plan8',
    execStartZ: 37.6,
    officeStartZ: 16.2,
    unionEndZ: 4.9,
    grandEndZ: 11.9,
    medEndZ: 16.2,
    smallEndZ: 19.4,
    cafeEndZ: 16.2,
    dongbanStartZ: 16.2,
    sangsaengStartZ: 19.4,
    securityGateZ: 16.2,
    grandSeats: 50,
    medSeats: 14,
    smallSeats: 6,
    beanbagCount: 6,
  },
};

export const SECURITY_GATE_Z: Record<Exclude<SceneMode, 'before'>, number> = {
  plan1: PLAN_LAYOUT_SPECS.plan1.securityGateZ ?? PLAN_LAYOUT_SPECS.plan1.officeStartZ,
  plan2: PLAN_LAYOUT_SPECS.plan2.securityGateZ ?? PLAN_LAYOUT_SPECS.plan2.officeStartZ,
  plan3: PLAN_LAYOUT_SPECS.plan3.securityGateZ ?? PLAN_LAYOUT_SPECS.plan3.officeStartZ,
  plan4: PLAN_LAYOUT_SPECS.plan4.securityGateZ ?? PLAN_LAYOUT_SPECS.plan4.officeStartZ,
  plan5: PLAN_LAYOUT_SPECS.plan5.securityGateZ ?? PLAN_LAYOUT_SPECS.plan5.officeStartZ,
  plan6: PLAN_LAYOUT_SPECS.plan6.securityGateZ ?? PLAN_LAYOUT_SPECS.plan6.officeStartZ,
  plan7: PLAN_LAYOUT_SPECS.plan7.securityGateZ ?? PLAN_LAYOUT_SPECS.plan7.officeStartZ,
  plan8: PLAN_LAYOUT_SPECS.plan8.securityGateZ ?? PLAN_LAYOUT_SPECS.plan8.officeStartZ,
};

function makeAnchorsForPlan(spec: PlanLayoutSpec): PlanSummary['mezzanineAnchors'] {
  const cafeEndZ = spec.cafeEndZ ?? spec.officeStartZ;
  const cafeLen = +(cafeEndZ - 9.0 - 0.35).toFixed(1);
  const cabLen = +(42.8 - spec.execStartZ - 0.35).toFixed(1);
  return [
    {
      xMin: 2.0,
      zStart: 9.18,
      defaultW: 6.4,
      defaultL: cafeLen,
      maxW: 6.6,
      maxL: cafeLen,
      zoneName: '2F 통유리 창의 카페 (1F 바리스타 카페 · 2F 창의 영감 스튜디오)',
      kind: 'cafeLoft',
      namingRole: 'cafeLoft',
      stairSide: 'zMax',
      corridorSide: 'xMin',
      beanbagCount: spec.beanbagCount,
    },
    {
      xMin: -8.65,
      zStart: +(spec.execStartZ + 0.18).toFixed(2),
      defaultW: 6.4,
      defaultL: cabLen,
      maxW: 6.6,
      maxL: cabLen,
      zoneName: '동반·상생 공용 2F 캐비넷실 (1F·2F 전용)',
      kind: 'cabinetArchive',
      namingRole: 'cabinet2F',
      stairSide: 'zMin',
      corridorSide: 'xMax',
    },
  ];
}

export const PLAN_SUMMARIES: Record<Exclude<SceneMode, 'before'>, PlanSummary> = {
  plan1: {
    id: 'plan1',
    shortTitle: '1안 · 최적화 표준형',
    title: '1안: 최적화 표준 평면 (갤러리 화이트) — 21.4m 동반 · 5.2m 담당실/캐비넷 · 50석 동행홀',
    subtitle:
      '끝단 담당실·공용기록관 5.2m(+15%) + 7.2m 통유리 2F 창의 카페 + Z=16.2m 벽체 일직선 정합 + 50·14·6석 회의실',
    plumbingNote: '1안 평면 · 갤러리 화이트 · 담당실/캐비넷 5.2m · 7.2m 창의 카페',
    mezzanineNote: '끝단 공용기록관(5.2m) + 복도 전면 통유리 2F 창의 카페(7.2m · 불투명 방음벽)',
    securityNote: '보안게이트 Z=16.2m · 동반/카페 및 마루방/이음룸 경계벽 일직선 정합',
    grandHallNote: '연속 3개 회의실: 동행홀 7.0m(50석·화상) · 이음룸 4.3m(14석·화상) · 마루방 3.2m(6석)',
    mezzanineAnchors: makeAnchorsForPlan(PLAN_LAYOUT_SPECS.plan1),
  },
  plan2: {
    id: 'plan2',
    shortTitle: '2안 · 최대 오피스형',
    title: '2안: 양부서 대칭 최대 오피스(20.9m) (노르딕 쿨그레이) — 5.5m 담당실/캐비넷',
    subtitle: '양부서 대칭 20.9m(165.1㎡) 최대 오피스 + 5.5m(+15%) 담당실/캐비넷 + 7.4m 창의 카페 + 32·12·6석',
    plumbingNote: '2안 평면 · 노르딕 쿨그레이 · 20.9m 대칭 오피스 · 담당실/캐비넷 5.5m',
    mezzanineNote: '끝단 2F 공용 캐비넷실(5.5m) + 전면 2F 통유리 창의 카페(7.4m)',
    securityNote: '보안게이트 Z=16.4m · 최단거리 외부인 차단 및 최대 보안 업무존 확보',
    grandHallNote: '연속 3개 회의실: 대(32석·화상) · 중(12석·화상) · 소(6석)',
    mezzanineAnchors: makeAnchorsForPlan(PLAN_LAYOUT_SPECS.plan2),
  },
  plan3: {
    id: 'plan3',
    shortTitle: '3안 · 네이버 1784 (1안)',
    title: '3안 [네이버 1784 에디션]: 노출콘크리트·자작나무·리빙모스월·루키로봇·폰부스 (1안 평면)',
    subtitle:
      '실제 노출콘크리트 폼워크 · 천정 행잉 플랜터 · 리빙 모스월 · 자율주행 루키 로봇 · 1인 자작나무 폰부스 · 오픈 서가',
    plumbingNote: '1안 평면 + 네이버 1784 공간건축 · 노출콘크리트 · 루키로봇 · 리빙모스월 · 폰부스',
    mezzanineNote: '1안 평면 동일(5.2m 캐비넷 · 7.2m 카페) · 실내 올리브트리 벤치 & 핸드드립 바',
    securityNote: '1안 평면 동일(Z=16.2m) · 자작나무 모션데스크 + 데스크 다육이 + 1인 집중 폰부스',
    grandHallNote: '50석 컨퍼런스홀 · 14석 화상브리핑 · 6석 허들룸 (리빙 보태니컬 월 + 자작나무 루버)',
    mezzanineAnchors: makeAnchorsForPlan(PLAN_LAYOUT_SPECS.plan3),
  },
  plan4: {
    id: 'plan4',
    shortTitle: '4안 · 삼성 R&D (1안)',
    title: '4안 [삼성 R&D 캠퍼스 에디션]: 티타늄 루버·바리솔 면발광·스마트키오스크·글래스 스크럼팟 (1안 평면)',
    subtitle:
      '펄화이트 하이테크 월 · 브러시드 티타늄 기둥핀 · 바리솔 천정 면발광 · 4K 스마트 키오스크 · 글래스 애자일 팟 · 38" 커브드 모니터',
    plumbingNote: '1안 평면 + 삼성 R&D 공간건축 · 티타늄·바리솔 면발광 · 키오스크 · 커브드 모니터',
    mezzanineNote: '1안 평면 동일(5.2m 캐비넷 · 7.2m 카페) · 코리안 스마트 로봇바 & 오더 키오스크',
    securityNote: '1안 평면 동일(Z=16.2m) · 38" 커브드 울트라와이드 데스크 + 글래스 애자일 스크럼 팟',
    grandHallNote: '50석 컨퍼런스홀 · 14석 화상브리핑 · 6석 허들룸 (초대형 OLED 월 + 티타늄 클린테크)',
    mezzanineAnchors: makeAnchorsForPlan(PLAN_LAYOUT_SPECS.plan4),
  },
  plan5: {
    id: 'plan5',
    shortTitle: '5안 · 부티크 라운지 (2안)',
    title: '5안 [글로벌 부티크 호텔 에디션]: 헤링본 원목·트래버틴 아치·아크플로어램프·글래스 비트리나 (2안 평면)',
    subtitle:
      '헤링본 스모크오크 마루 · 이탈리아 트래버틴 대리석 · 샴페인브라스 아치·링샹들리에 · 아크 플로어램프 · 조명 글래스 쇼케이스',
    plumbingNote: '2안 평면 + 5성급 부티크 호텔 건축 · 헤링본 마루 · 트래버틴 아치 · 아크램프 · 쇼케이스',
    mezzanineNote: '2안 평면 동일(5.5m 캐비넷 · 7.4m 카페) · 스모크월넛+트래버틴 바 & 브라스 아치 백바',
    securityNote: '2안 평면 동일(Z=16.4m · 20.9m 대칭오피스) · 트윈 소파 라운지 + 아크램프 + 월넛 폰부스',
    grandHallNote: '32석 컨퍼런스홀 · 12석 화상브리핑 · 6석 허들룸 (스모크월넛·브라스 샹들리에)',
    mezzanineAnchors: makeAnchorsForPlan(PLAN_LAYOUT_SPECS.plan5),
  },
  plan6: {
    id: 'plan6',
    shortTitle: '6안 · 마리타임 브리지 (1안)',
    title: '6안 [마리타임 오션 브리지 에디션]: 요트 티크데크·딥오션네이비·선체 아치리브·브론즈 웨이브 (1안 평면)',
    subtitle:
      '버마 티크 선박 갑판 마루 · 딥 오션 네이비 웨인스코팅 · 새틴 브론즈 몰딩 · 복도 선체 아치 리브 · 황동 마린 스콘스',
    plumbingNote: '1안 평면 + 마리타임 오션 브리지 · 티크데크 마루 · 네이비 스틸 · 브론즈 마린 조명',
    mezzanineNote: '1안 평면 동일(5.2m 캐비넷 · 7.2m 카페) · 티크 리브 바 & 오션 테라조 상판 · 브론즈 케이지 팬던트',
    securityNote: '1안 평면 동일(Z=16.2m) · 네이비+티크 어쿠스틱 오피스 · 선박 조타실 감성 미팅룸 & 딥네이비 담당실',
    grandHallNote: '50석 컨퍼런스홀 · 14석 화상브리핑 · 6석 허들룸 (티크 목재 배플 + 오션 네이비 어쿠스틱)',
    mezzanineAnchors: makeAnchorsForPlan(PLAN_LAYOUT_SPECS.plan6),
  },
  plan7: {
    id: 'plan7',
    shortTitle: '7안 · 자펜디 젠 (2안)',
    title: '7안 [자펜디 젠 아틀리에 에디션]: 샌드 라임워시·내추럴 애쉬우드·한지 쇼지 광천정·바살트 스톤 (2안 평면)',
    subtitle:
      '따뜻한 샌드 라임워시 미장 · 내추럴 애쉬 원목 루버 · 한지 쇼지 격자 천정 조명 · 현무암 바살트 플래터 · 로우 티테이블',
    plumbingNote: '2안 평면 + 자펜디 젠 아틀리에 · 라임워시 미장 · 애쉬우드 · 한지 격자 광천정',
    mezzanineNote: '2안 평면 동일(5.5m 캐비넷 · 7.4m 카페) · 애쉬 슬랫 커피바 + 현무암 상판 + 한지 플리츠 팬던트',
    securityNote: '2안 평면 동일(Z=16.4m · 20.9m 대칭오피스) · 트윈 젠 라운지 + 대나무 스톤플랜터 + 쇼지 벽등',
    grandHallNote: '32석 컨퍼런스홀 · 12석 화상브리핑 · 6석 허들룸 (애쉬우드 루버 + 한지 격자 스콘스)',
    mezzanineAnchors: makeAnchorsForPlan(PLAN_LAYOUT_SPECS.plan7),
  },
  plan8: {
    id: 'plan8',
    shortTitle: '8안 · 로프트 브릭 (1안)',
    title: '8안 [성수·소호 로프트 브릭 에디션]: 테라코타 브릭월·스틸 트러스·마이크로시멘트·코냑 레더 (1안 평면)',
    subtitle:
      '워시드 테라코타 브릭 월 · 매트 앤트러사이트 스틸 트러스 · 마이크로시멘트 마루 · 코냑 새들레더 소파 · 스틸 라이브러리',
    plumbingNote: '1안 평면 + 성수·소호 로프트 스튜디오 · 테라코타 브릭 · 스틸 트러스 · 코냑 레더',
    mezzanineNote: '1안 평면 동일(5.2m 캐비넷 · 7.2m 카페) · 스모크오크 바 & 블랙스틸 캐노피 · 에디슨 케이지 조명',
    securityNote: '1안 평면 동일(Z=16.2m) · 마이크로시멘트 바닥 · 스틸 라이브러리 + 코냑 레더 라운지 · 스틸 폰부스',
    grandHallNote: '50석 컨퍼런스홀 · 14석 화상브리핑 · 6석 허들룸 (테라코타 브릭 아트월 + 스틸 레일 스팟)',
    mezzanineAnchors: makeAnchorsForPlan(PLAN_LAYOUT_SPECS.plan8),
  },
};

export const CAM_PRESETS: CameraPreset[] = [
  {
    id: 'overview',
    label: '전체 조감도',
    shortLabel: '전체 조감',
    pos: [6, 44, 21.4],
    tgt: [0, 0, 21.4],
  },
  {
    id: 'entrance',
    label: '정문 · 발급실 · 화합실',
    shortLabel: '정문 · 화합실',
    pos: [0.0, 11.5, -4.0],
    tgt: [0.0, 1.0, 9.0],
  },
  {
    id: 'grandhall',
    label: '연속 3개 회의실 (대·중·소)',
    shortLabel: '연속 3회의실',
    pos: [3.5, 11.0, 14.5],
    tgt: [-5.2, 1.1, 11.0],
  },
  {
    id: 'cafe',
    label: '2F 통유리 창의 카페 · 아이디어 다락',
    shortLabel: '2F 창의 카페',
    pos: [-2.2, 5.2, 16.5],
    tgt: [5.4, 2.0, 12.8],
  },
  {
    id: 'dongban',
    label: '동반성장부 (Z=32m 철거 개방)',
    shortLabel: '동반성장부',
    pos: [-1.0, 8.8, 33.0],
    tgt: [5.2, 0.9, 26.5],
  },
  {
    id: 'sangsaeng',
    label: '상생협력부 (동일폭 대칭)',
    shortLabel: '상생협력부',
    pos: [1.0, 8.8, 20.0],
    tgt: [-5.2, 0.9, 27.5],
  },
  {
    id: 'director',
    label: '끝단 담당실 · 2F 캐비넷실',
    shortLabel: '담당실·캐비넷',
    pos: [0.0, 7.6, 31.0],
    tgt: [0.0, 1.6, 40.2],
  },
  {
    id: 'cabinet2f',
    label: '동반·상생 2F 공용 캐비넷실',
    shortLabel: '2F 캐비넷실',
    pos: [2.2, 5.4, 34.5],
    tgt: [-5.4, 2.0, 40.2],
  },
  {
    id: 'mezzanine',
    label: '2층 복층 구조 클로즈업',
    shortLabel: '2층 복층',
    pos: [-1.6, 5.8, 19.2],
    tgt: [5.2, 2.2, 13.5],
  },
  {
    id: 'walk',
    label: '1인칭 중앙 복도 보행',
    shortLabel: '복도 보행',
    pos: [0.0, 1.65, 1.2],
    tgt: [0.0, 1.55, 24.0],
  },
];

// ============================================================================
// MODE 0: BEFORE REMODELING (Current Surveyed 15 Zones — Preserved 100% from 6 Site Photos!)
// ============================================================================
export const ROOMS_BEFORE: RoomZone[] = [
  {
    id: 't1',
    wing: 'top',
    label: '사내협력사\n협의회',
    name: '사내협력사협의회',
    x1: -9.0,
    x2: -1.1,
    z1: 0.0,
    z2: 4.6,
    w: 4.6,
    d: 7.9,
    color: '#fb923c',
    desc: '검정 가죽 암체어(3+3) + 녹색 상판 유리테이블 2개, 대형 벽거울, 녹색 게시판, 노란 스탠드 깃발, 백색 냉장고 2대, 후면 중역책상.',
    fix: '가죽암체어(6) · 녹색테이블(2) · 대형벽거울 · 냉장고(2) · 노란깃발',
  },
  {
    id: 't2',
    wing: 'top',
    label: '출입증\n발급실',
    name: '출입증발급실',
    x1: -9.0,
    x2: -1.1,
    z1: 4.6,
    z2: 9.0,
    w: 4.4,
    d: 7.9,
    color: '#facc15',
    desc: '60칸 협력사 우편함(5×12 격자), 원목 우편분류함, 접수 책상(코팅기·재단기), 카탈로그 거치대, 스탠드 AC.',
    fix: '60칸 우편함 · 원목분류함 · 코팅/재단기 · 카탈로그랙 · 스탠드AC',
  },
  {
    id: 't3',
    wing: 'top',
    label: '탕비실\n(수도연결)',
    name: '탕비실 (폭 2.2m · 수도 연결)',
    x1: -9.0,
    x2: -1.1,
    z1: 9.0,
    z2: 11.2,
    w: 2.2,
    d: 7.9,
    color: '#fb7185',
    desc: '폭 2.2m 좁은 복도형 수도 연결 탕비실. 커피자판기, LG 백색 냉장고, 우드 수납장, 전자레인지, 안전화/안전모 선반.',
    fix: '수도배관 · 커피자판기 · LG냉장고 · 전자레인지 · 안전모 선반',
  },
  {
    id: 't4',
    wing: 'top',
    label: '공동근로\n복지기금실',
    name: '공동근로복지기금실 (현 회의실)',
    x1: -9.0,
    x2: -1.1,
    z1: 11.2,
    z2: 17.4,
    w: 6.2,
    d: 7.9,
    color: '#818cf8',
    desc: '1번 기둥(Z=12.75m) 뒤편 출입문 + 1·2번 기둥 사이 화이트 미닫이창. 대형 회의테이블(14석), 벽면 대기의자(7), 75인치 TV, 스탠드 AC.',
    fix: '1번 기둥 뒤 출입문 · 복도 화이트 미닫이창 · 회의테이블(14석) · 75"TV',
  },
  {
    id: 't5',
    wing: 'top',
    label: '소회의실',
    name: '소회의실',
    x1: -9.0,
    x2: -1.1,
    z1: 17.4,
    z2: 22.8,
    w: 5.4,
    d: 7.9,
    color: '#c084fc',
    desc: '2번 TV·달력 기둥(Z=18.85m) 바로 우측에 출입문과 청색 소회의실 명판 배치. 오크 테이블(8석), 벽면 철제 캐비넷 6통, 스탠드 AC.',
    fix: '2번 기둥 우측 출입문(청색 명판) · 오크테이블(8석) · 철제캐비넷(6) · 스탠드AC',
  },
  {
    id: 't6',
    wing: 'top',
    label: '상생협력부\n(3열 18석)',
    name: '상생협력부 (기존 복도벽)',
    x1: -9.0,
    x2: -1.1,
    z1: 22.8,
    z2: 37.2,
    w: 14.4,
    d: 7.9,
    color: '#3b82f6',
    desc: '블루 파티션 3열(18석) + 코너 L책상 + 부서장석 + 내부 회의존(6석). 대형 금고, 복합기 2대, 분리수거함 3종.',
    fix: '블루파티션 3열(18석) · 코너석 · 부서장석 · 금고 · 복합기(2)',
  },
  {
    id: 't7',
    wing: 'top',
    label: '끝단 휴게\n/탕비실',
    name: '끝단 휴게/탕비실',
    x1: -9.0,
    x2: -1.1,
    z1: 37.2,
    z2: 42.8,
    w: 5.6,
    d: 7.9,
    color: '#14b8a6',
    desc: '다크우드 책장, 분리수거함, 대형 냉장고, 회의테이블(4석), 민트 L파티션, 브라운 암체어, 건습식 청소기, 오크 락커.',
    fix: '다크우드책장 · 대형냉장고 · 브라운암체어 · 건습식청소기 · 오크락커',
  },
  {
    id: 'b1',
    wing: 'bottom',
    label: '여직원\n휴게실',
    name: '여직원휴게실',
    x1: 1.1,
    x2: 9.0,
    z1: 0.0,
    z2: 4.6,
    w: 4.6,
    d: 7.9,
    color: '#f472b6',
    desc: '온돌 우드 평상 데크 + 접이식 좌식 테이블 + 방석, 베이지 철제 락커 5열, 전신거울, 벽걸이 AC.',
    fix: '온돌평상 · 좌식테이블/방석 · 베이지락커(5열) · 벽걸이AC',
  },
  {
    id: 'b2',
    wing: 'bottom',
    label: '외부 회의실\n(교섭장·고정)',
    name: '외부 회의실 (하청노조 교섭장)',
    x1: 1.1,
    x2: 9.0,
    z1: 4.6,
    z2: 9.0,
    w: 4.4,
    d: 7.9,
    color: '#a78bfa',
    desc: '위치·크기 절대 고정 구역! 오크 우드 패널 벽체, 월넛 대형 회의테이블 + 검정 가죽 중역의자 8석, 후면 콘솔 + 의자 3석, 정수기.',
    fix: '월넛대형테이블(8석) · 오크우드벽체 · 후면콘솔(3석) · 정수기',
  },
  {
    id: 'b3',
    wing: 'bottom',
    label: '안전게시판·\n캐비닛열',
    name: 'Z=9m 안전게시판 · 번호부착 철제캐비닛열',
    x1: 1.1,
    x2: 9.0,
    z1: 9.0,
    z2: 10.0,
    w: 1.0,
    d: 7.9,
    color: '#34d399',
    desc: 'Z=9.0m 벽면 녹색 [모두를 위한 안전] 게시판과 번호(01~08) 부착 철제 캐비닛 1열 + 상단 화분 배치.',
    fix: '모두를 위한 안전 게시판 · 번호 캐비닛(01~08) · 상단 화분',
  },
  {
    id: 'b4',
    wing: 'bottom',
    label: '동반성장부\n(4열 24석)',
    name: '동반성장부 (기둥 사이 4열 24석)',
    x1: 1.1,
    x2: 9.0,
    z1: 10.0,
    z2: 29.6,
    w: 19.6,
    d: 7.9,
    color: '#10b981',
    desc: '6.1m 간격 기둥(Z=12.75·18.85·24.95·31.05m) 사이 보행 통로에 맞춰 4열 × 6석(24석) 민트 파티션 배치. 2번 기둥 TV·달력·후지필름 복합기, 3번 기둥 TV·원형시계·대형화분·로봇청소기(뒤편 상생협력부 양개 유리문).',
    fix: '기둥별 정합 4열(24석) · 기둥 TV(2)·원형시계 · 후지필름 복합기 · 로봇청소기 · 복도 유리파티션',
  },
  {
    id: 'b5',
    wing: 'bottom',
    label: '부서장석 &\n내부회의',
    name: '부서장석 & 내부회의 (Z=32m 화이트벽)',
    x1: 1.1,
    x2: 9.0,
    z1: 29.6,
    z2: 32.0,
    w: 2.4,
    d: 7.9,
    color: '#2dd4bf',
    desc: '4번 기둥(Z=31.05m)과 [월중행사] 유리파티션으로 구분된 부서장석 & 내부회의존. 좌측 Z=32m 화이트 벽면에 핵심가치·사훈 액자 및 연간 달력 부착.',
    fix: '월중행사 유리파티션 · 부서장 책상 · 6인 회의석 · Z=32m 핵심가치/사훈/달력',
  },
  {
    id: 'b6',
    wing: 'bottom',
    label: '상생·동반\n담당실',
    name: '상생·동반 담당실 (기존 위치)',
    x1: 1.1,
    x2: 9.0,
    z1: 32.0,
    z2: 37.5,
    w: 5.5,
    d: 7.9,
    color: '#f59e0b',
    desc: '원래 복도 측 벽이 없는 오픈형 담당임원실. 내부 Z=32.0m 벽면 우드 인테리어·가로결 우드벽·카펫 타일 바닥·원목 회의테이블 6석·오렌지 블라인드·담당 L책상 + 스탠드AC.',
    fix: '복도측 벽 없음(오픈형) · 담당실 내측 우드인테리어벽 · 오렌지블라인드 · 담당 L책상 · 6인 원목테이블',
    isOpenOffice: true,
  },
  {
    id: 'b7',
    wing: 'bottom',
    label: '끝단 상담\n/회의실',
    name: '끝단 상담/회의실 (복도 좌측 출입문)',
    x1: 1.1,
    x2: 9.0,
    z1: 37.5,
    z2: 42.8,
    w: 5.3,
    d: 7.9,
    color: '#06b6d4',
    desc: '임원실 끝 우드기둥(상생·동반 담당) 바로 뒤 끝단 복도(Z=38.3m) 좌측 출입문으로 진입. 하부 우드 웨인스코팅 마감, 원목 회의테이블(6석), 오크장.',
    fix: '끝단 복도 좌측 출입문 · 하부 우드 웨인스코팅 · 원목테이블(6) · 환풍기(3)',
  },
  {
    id: 'c1',
    wing: 'center',
    label: '보일러/\n세척실(수도)',
    name: '보일러/세척실 (정면 창문형 출입문 · 수도)',
    x1: -1.1,
    x2: 1.1,
    z1: 39.2,
    z2: 42.8,
    w: 3.6,
    d: 2.2,
    color: '#94a3b8',
    desc: '끝단 전실(Z=37.5~39.2m) 정면 샌드위치판넬 벽과 직사각 유리창 부착 외여닫이 문(우측 소화기 배치). 좌측 끝단 회의실 문, 우측 끝단 탕비실 문과 삼면 연결.',
    fix: 'Z=39.2m 정면 유리창문 · 우측 코너 소화기 · 수도배관 · 가스보일러 · 싱크대 · 냉장고',
  },
];

// ============================================================================
// SHARED FIXED FRONT ROOMS ACROSS PLANS 1 ~ 5
// ============================================================================
const SHARED_REMODEL_ROOMS: RoomZone[] = [
  {
    id: 'r_idcard',
    wing: 'bottom',
    label: '출입증발급실\n(우편함 통합)',
    name: '출입증 발급실 (방문대기·60칸 우편함 통합)',
    x1: 1.1,
    x2: 9.0,
    z1: 0.0,
    z2: 4.6,
    w: 4.6,
    d: 7.9,
    color: '#facc15',
    desc: '화합실 우측 정문 최외곽 통유리 공간! 접수 카운터·코팅/재단기·60칸 협력사 우편함·원목 분류함을 일체화.',
    fix: '통유리 가벽/문 · 60칸 우편함 통합 · 원목분류함 · 접수카운터 · 코팅/재단기 · 천정형AC',
  },
  {
    id: 'r_external',
    wing: 'bottom',
    label: '화합실\n(교섭장·고정)',
    name: '화합실 (외부 회의실 · 하청노조 교섭장 고정)',
    x1: 1.1,
    x2: 9.0,
    z1: 4.6,
    z2: 9.0,
    w: 4.4,
    d: 7.9,
    color: '#a78bfa',
    desc: '2F 카페 우측, 출입증 발급실 좌측에 기존 위치·크기(4.4×7.9m) 그대로 유지되는 대외 교섭 회의실.',
    fix: '위치/크기 그대로 유지 · 통유리 출입구 · 월넛대형테이블(8석) · 오크벽체 · 정수기 · 천정형AC',
  },
];

function buildRoomsForPlan(spec: PlanLayoutSpec, tagline: string): RoomZone[] {
  const pid = spec.id;
  const unionEndZ = spec.unionEndZ ?? 4.6;
  const cafeEndZ = spec.cafeEndZ ?? spec.officeStartZ;
  const dongbanStartZ = spec.dongbanStartZ ?? spec.officeStartZ;
  const sangsaengStartZ = spec.sangsaengStartZ ?? spec.officeStartZ;
  const smallEndZ = spec.smallEndZ ?? spec.officeStartZ;

  const unionW = +unionEndZ.toFixed(1);
  const execW = +(42.8 - spec.execStartZ).toFixed(1);
  const dongbanW = +(spec.execStartZ - dongbanStartZ).toFixed(1);
  const sangsaengW = +(spec.execStartZ - sangsaengStartZ).toFixed(1);
  const cafeW = +(cafeEndZ - 9.0).toFixed(1);
  const grandW = +(spec.grandEndZ - unionEndZ).toFixed(1);
  const medW = +(spec.medEndZ - spec.grandEndZ).toFixed(1);
  const smallW = +(smallEndZ - spec.medEndZ).toFixed(1);
  const isSymmetricOffice = Math.abs(dongbanW - sangsaengW) < 0.05;

  return [
    {
      id: 'r_union',
      wing: 'top',
      label: `협의회·복지\n통합실(${unionW}m)`,
      name: `사내협력사 협의회 · 공동근로복지기금 통합실 (${unionW}m)`,
      x1: -9.0,
      x2: -1.1,
      z1: 0.0,
      z2: unionEndZ,
      w: unionW,
      d: 7.9,
      color: '#fb923c',
      desc: `대회의실 우측 정문 최외곽에 ${unionW}m 폭으로 배치된 사내협력사 협의회·공동근로복지기금 통합실. 보안 구역 바깥 독립 출입 동선 확보.`,
      fix: '신규 방음벽/문 · 가죽암체어(6) · 녹색테이블(2) · 중역책상 · 대형거울 · 냉장고',
    },
    ...SHARED_REMODEL_ROOMS,
    // TOP (-X) CONSECUTIVE 3 MEETING ROOMS (대 → 중 → 소, 대·중 화상회의 장비 내장!)
    {
      id: `${pid}_grand`,
      wing: 'top',
      label: `대회의실\n(${spec.grandSeats}석·화상)`,
      name: `대회의실 (${spec.grandSeats}석 · ${grandW}m · 화상·일반회의 겸용)`,
      x1: -9.0,
      x2: -1.1,
      z1: unionEndZ,
      z2: spec.grandEndZ,
      w: grandW,
      d: 7.9,
      color: '#818cf8',
      desc: `협의회·복지통합실 좌측에 ${grandW}m 폭(${(grandW * 7.9).toFixed(1)}㎡)으로 확대 배치된 ${spec.grandSeats}인 대형 컨퍼런스룸! 초대형 LED 월·PTZ 화상카메라·어레이 마이크를 기본 탑재해 일반 대형회의와 원격 화상회의를 모두 지원.`,
      fix: `${spec.grandSeats}석 테이블/배석 · 130" LED월 · PTZ 화상카메라 · 사운드바/마이크 · 통유리 방음벽 · 예약패드`,
    },
    {
      id: `${pid}_medium`,
      wing: 'top',
      label: `중회의실\n(${spec.medSeats}석·화상)`,
      name: `중회의실 (${spec.medSeats}석 · ${medW}m · 화상·일반회의 겸용)`,
      x1: -9.0,
      x2: -1.1,
      z1: spec.grandEndZ,
      z2: spec.medEndZ,
      w: medW,
      d: 7.9,
      color: '#38bdf8',
      desc: `대회의실과 소회의실 사이에 ${medW}m 폭으로 연속 배치된 ${spec.medSeats}인 중회의실! 듀얼 75인치 4K 디스플레이·PTZ 카메라·LED 링조명을 갖춰 실무 화상회의와 일반 회의를 겸용.`,
      fix: `${spec.medSeats}석 컨퍼런스 테이블 · 듀얼 75" 4K 화상장비 · PTZ 카메라/링조명 · 흡음벽 · 예약패드`,
    },
    {
      id: `${pid}_small`,
      wing: 'top',
      label: `소회의실\n(${spec.smallSeats}석)`,
      name: `소회의실 (${spec.smallSeats}인 집중 미팅룸 · ${smallW}m)`,
      x1: -9.0,
      x2: -1.1,
      z1: spec.medEndZ,
      z2: smallEndZ,
      w: smallW,
      d: 7.9,
      color: '#2dd4bf',
      desc: `상생협력부 바로 우측에 연속 배치된 ${spec.smallSeats}인 아담한 통유리 소회의실(${smallW}m). ${
        Math.abs(spec.medEndZ - cafeEndZ) < 0.05
          ? `동반성장부·다락 카페 경계벽(Z=${cafeEndZ}m)과 이음룸·마루방 벽체를 정확히 일직선으로 정합!`
          : '팀 단위 협의·협력사 1:1 면담에 최적화.'
      }`,
      fix: `${spec.smallSeats}석 원목 테이블 · 65" 벽걸이 디스플레이 · 통유리 방음가벽 · 예약패드 · 천정형AC`,
    },
    // TOP (-X) OPEN OFFICE (상생협력부)
    {
      id: `${pid}_sangsaeng`,
      wing: 'top',
      label: isSymmetricOffice ? `상생협력부\n(${sangsaengW}m 대칭)` : `상생협력부\n(${sangsaengW}m 개방)`,
      name: `상생협력부 오픈 오피스 (${sangsaengW}m · ${(sangsaengW * 7.9).toFixed(1)}㎡)`,
      x1: -9.0,
      x2: -1.1,
      z1: sangsaengStartZ,
      z2: spec.execStartZ,
      w: sangsaengW,
      d: 7.9,
      color: '#3b82f6',
      desc: `${tagline} ${sangsaengW}m(${(sangsaengW * 7.9).toFixed(1)}㎡) 개방형 상생협력부! 복도벽 전면 철거, 3열 18석 + 부서장석 + 내부 콤팩트 복합기 배치.`,
      fix: `${sangsaengW}m 개방형 · 복도벽 철거 · 3열 18석+부서장석 · 내장 복합기 · 천정형AC(3)`,
      isOpenOffice: true,
    },
    // TOP (-X) REAR 2F SHARED CABINET ARCHIVE ROOM (1F·2F 모두 캐비넷 전용, 담당실과 동일 폭!)
    {
      id: `${pid}_cabinet2f`,
      wing: 'top',
      label: `2F 공용 캐비넷실\n(${execW}m·전용)`,
      name: `동반·상생 공용 2F 캐비넷실 (1F·2F 캐비넷 전용 · ${execW}m · 담당실과 동일 폭)`,
      x1: -9.0,
      x2: -1.1,
      z1: spec.execStartZ,
      z2: 42.8,
      w: execW,
      d: 7.9,
      color: '#6366f1',
      desc: `끝단 상생·동반 담당실 바로 건너편에 동일 폭(${execW}m)으로 신설한 양부서 공용 2층 캐비넷 전용실! 1층과 2층 모두 철제 문서 캐비넷과 아카이브 박스만 고밀도 수납(안전 계단·와이어 난간·통유리 출입문).`,
      fix: `담당실과 동일폭(${execW}m) · 1F+2F 캐비넷 전용 · 철골복층/안전계단/와이어난간 · 통유리문`,
      hasMezzanine: true,
    },
    // BOTTOM (+X) 2F PANORAMIC GLASS MEZZANINE CAFE & LOUNGE
    {
      id: `${pid}_cafe`,
      wing: 'bottom',
      label: `2F 창의 카페\n(${cafeW}m·영감다락)`,
      name: `2F 통유리 창의 카페 (${cafeW}m · 1F 바리스타 카페 / 2F 창의 영감 스튜디오)`,
      x1: 1.1,
      x2: 9.0,
      z1: 9.0,
      z2: cafeEndZ,
      w: cafeW,
      d: 7.9,
      color: '#f472b6',
      desc: `화합실과 동반성장부 사이에 신설한 복도 전면 통유리 2층 창의 카페! 1층은 바리스타 카페·탕비 공간, 2층은 "쉬는 게 쉬는 게 아닌" 비정형 창의 영감 스튜디오(마그네틱 포스트잇 아이디어 보드 · 큐레이션 서가 · 창측 좌식 사색 데스크 · 빈백 브레인스토밍 팟 ${spec.beanbagCount}석)로 구성.`,
      fix: `복도 전면 통유리+양개유리문 · 동반 경계 불투명 방음벽 · 1F 에스프레소/싱크/정수기 · 2F 아이디어보드/서가/노트북데스크/빈백(${spec.beanbagCount}석)`,
      hasMezzanine: true,
    },
    // BOTTOM (+X) OPEN OFFICE (동반성장부 — Z=32m 벽 전면 철거!)
    {
      id: `${pid}_dongban`,
      wing: 'bottom',
      label: `동반성장부\n(${dongbanW}m 확장)`,
      name: `동반성장부 완전 개방 오피스 (${dongbanW}m · Z=32m벽 철거 · ${(dongbanW * 7.9).toFixed(1)}㎡)`,
      x1: 1.1,
      x2: 9.0,
      z1: dongbanStartZ,
      z2: spec.execStartZ,
      w: dongbanW,
      d: 7.9,
      color: '#10b981',
      desc: `끝단 상생·동반 담당실 우측에서 통유리 2F 카페까지 이어지는 ${dongbanW}m(${(dongbanW * 7.9).toFixed(1)}㎡) 완전 개방형 동반성장부! 기존 Z=32m 벽을 전면 철거해 여유로운 4열 24석 + 부서장석 + 내장 복합기 배치.`,
      fix: `Z=32m 벽 전면 철거 · ${dongbanW}m 확장 개방형 · 4열 24석+부서장석 · 내장 복합기 · 천정형AC(3)`,
      isOpenOffice: true,
    },
    // BOTTOM (+X) RELOCATED EXECUTIVE SUITE (기존 이음 스튜디오 끝단 위치로 이동!)
    {
      id: `${pid}_director`,
      wing: 'bottom',
      label: `상생·동반\n담당실(${execW}m)`,
      name: `상생·동반 담당실 (끝단 정숙존 이동 · ${execW}m · 공용기록관과 동일 폭)`,
      x1: 1.1,
      x2: 9.0,
      z1: spec.execStartZ,
      z2: 42.8,
      w: execW,
      d: 7.9,
      color: '#f59e0b',
      desc: `기존 이음 스튜디오 위치(+X 끝단, ${execW}m)로 이전한 개방형 상생·동반 담당임원실! 보일러실 철거로 끝단 복도가 시원하게 열리며, 우드 아트월·담당 L형 책상·6인 접견 테이블·우븐 러그·오렌지 블라인드 완비.`,
      fix: `끝단 정숙존 이동(${execW}m) · 복도 개방형 · 우드 아트월 · 담당 L책상 · 6인 접견테이블 · 천정형AC`,
      isOpenOffice: true,
    },
  ];
}

export const ROOMS_PLAN1: RoomZone[] = buildRoomsForPlan(
  PLAN_LAYOUT_SPECS.plan1,
  '1안 최적화 표준 평면 (갤러리 화이트 · Z=16.2m 벽체 일직선 정합 · 50석 동행홀 · 22.1m 동반성장부)!'
);
export const ROOMS_PLAN2: RoomZone[] = buildRoomsForPlan(
  PLAN_LAYOUT_SPECS.plan2,
  '2안 대칭 최대 오피스 평면 (노르딕 쿨그레이 · 21.6m 대칭 오피스)!'
);
export const ROOMS_PLAN3: RoomZone[] = buildRoomsForPlan(
  PLAN_LAYOUT_SPECS.plan3,
  '3안 네이버 1784 바이오필릭 인테리어 (1안 최적화 평면 · 노출콘크리트·자작나무·포레스트그린)!'
);
export const ROOMS_PLAN4: RoomZone[] = buildRoomsForPlan(
  PLAN_LAYOUT_SPECS.plan4,
  '4안 삼성 R&D 프리미엄 인테리어 (1안 최적화 평면 · 펄화이트·브러시드 티타늄·로열딥네이비)!'
);
export const ROOMS_PLAN5: RoomZone[] = buildRoomsForPlan(
  PLAN_LAYOUT_SPECS.plan5,
  '5안 글로벌 부티크 호텔 라운지 인테리어 (2안 21.6m 최대 오피스 평면 · 스모크월넛·트래버틴·샴페인골드)!'
);
export const ROOMS_PLAN6: RoomZone[] = buildRoomsForPlan(
  PLAN_LAYOUT_SPECS.plan6,
  '6안 마리타임 오션 브리지 인테리어 (1안 최적화 평면 · 요트 티크데크·딥오션네이비·새틴브론즈)!'
);
export const ROOMS_PLAN7: RoomZone[] = buildRoomsForPlan(
  PLAN_LAYOUT_SPECS.plan7,
  '7안 자펜디 젠 아틀리에 인테리어 (2안 21.6m 최대 오피스 평면 · 라임워시·내추럴애쉬·한지광천정)!'
);
export const ROOMS_PLAN8: RoomZone[] = buildRoomsForPlan(
  PLAN_LAYOUT_SPECS.plan8,
  '8안 성수·소호 로프트 브릭 인테리어 (1안 최적화 평면 · 테라코타 브릭·스틸 트러스·코냑 레더)!'
);

export const ROOMS_BY_MODE: Record<SceneMode, RoomZone[]> = {
  before: ROOMS_BEFORE,
  plan1: ROOMS_PLAN1,
  plan2: ROOMS_PLAN2,
  plan3: ROOMS_PLAN3,
  plan4: ROOMS_PLAN4,
  plan5: ROOMS_PLAN5,
  plan6: ROOMS_PLAN6,
  plan7: ROOMS_PLAN7,
  plan8: ROOMS_PLAN8,
};

export interface RoomThemeEntry {
  short: string;
  label: string;
  name: string;
  doorSign: string;
}

export const NAMING_THEME_OPTIONS: {
  id: NamingTheme;
  label: string;
  subtitle: string;
}[] = [
  {
    id: 'business',
    label: '비즈니스·컨퍼런스',
    subtitle: '그랜드 컨퍼런스홀 · 브리핑룸 · 허들룸 · 웰컴데스크 · 크리에이티브 브루',
  },
  {
    id: 'value',
    label: '상생가치·우리말',
    subtitle: '동행홀 · 이음룸 · 마루방 · 화합마당 · 한마음 복지실 · 상상 다락',
  },
  {
    id: 'naver',
    label: '네이버·아틀리에',
    subtitle: '아고라 타운홀 · 브릿지 랩 · 포커스 팟 · 파트너스 커먼즈 · 아틀리에 다락',
  },
  {
    id: 'samsung',
    label: '삼성·테크캠퍼스',
    subtitle: '시너지 오디토리움 · 텔레프레즌스 · 애자일 스크럼 · 스마트 패스허브 · 인스피레이션 바',
  },
  {
    id: 'maritime',
    label: 'HD삼호·오션형',
    subtitle: '오션 컨퍼런스홀 · 브릿지룸 · 앵커룸 · 하버 교섭라운지 · 더 데크 라운지',
  },
  {
    id: 'boutique',
    label: '부티크·호텔라운지',
    subtitle: '그랜드 살롱 · 이그제큐티브 스위트 · 아틀리에룸 · 프론트 컨시어지 · 더 로스터리',
  },
  {
    id: 'global',
    label: '글로벌 영문형',
    subtitle: 'Grand Synergy Hall · Connect Suite · Trust Huddle · Welcome Concierge · Think Loft',
  },
  {
    id: 'innovation',
    label: '창의·스튜디오형',
    subtitle: '비전 아레나 · 싱크 스튜디오 · 스파크룸 · 라운드테이블 · 브레인 브루 로프트',
  },
];

export const ROOM_NAMING_THEMES: Record<NamingTheme, Record<RoomNamingRole, RoomThemeEntry>> = {
  business: {
    grand: {
      short: '그랜드 컨퍼런스홀',
      label: '그랜드 컨퍼런스\n(대형·화상겸용)',
      name: '그랜드 컨퍼런스홀 (Grand Conference Hall · 화상/일반 겸용)',
      doorSign: 'GRAND CONFERENCE HALL · 화상겸용',
    },
    medium: {
      short: '브리핑 컨퍼런스룸',
      label: '브리핑 컨퍼런스\n(화상겸용)',
      name: '브리핑 컨퍼런스룸 (Briefing Conference Room · 화상/일반 겸용)',
      doorSign: 'BRIEFING CONFERENCE · 화상겸용',
    },
    small: {
      short: '포커스 허들룸',
      label: '포커스 허들룸\n(집중미팅)',
      name: '포커스 허들룸 (Focus Huddle Room · 소규모 집중 협의)',
      doorSign: 'FOCUS HUDDLE ROOM',
    },
    external: {
      short: '상생 교섭룸 (화합)',
      label: '상생 교섭룸\n(대외교섭·고정)',
      name: '상생 교섭룸 · 화합실 (대외 교섭 컨퍼런스 · 고정)',
      doorSign: '상생 교섭룸 · PARTNERS NEGOTIATION',
    },
    union: {
      short: '협력사 협의·복지 라운지',
      label: '협의·복지 라운지\n(통합실)',
      name: '협력사 협의·공동복지 라운지 (협의회 · 근로복지기금 통합)',
      doorSign: '협력사 협의 · 공동복지 라운지',
    },
    idcard: {
      short: '웰컴 패스·메일 데스크',
      label: '웰컴 패스데스크\n(출입·우편통합)',
      name: '웰컴 패스·메일 데스크 (출입증 발급 · 방문안내 · 우편함 통합)',
      doorSign: 'WELCOME PASS & MAIL DESK',
    },
    cafeLoft: {
      short: '크리에이티브 브루 라운지',
      label: '크리에이티브 브루\n(1F바·2F창의)',
      name: '크리에이티브 브루 라운지 (1F 에스프레소 바 · 2F 창의 아이디어 스튜디오)',
      doorSign: 'CREATIVE BREW LOUNGE · 2F STUDIO',
    },
    cabinet2F: {
      short: '공용 아카이브 2F',
      label: '공용 아카이브\n(1·2F 캐비넷)',
      name: '동반·상생 공용 아카이브 (1F·2F 문서·캐비넷 전용)',
      doorSign: 'SHARED ARCHIVE · 1F-2F CABINET',
    },
  },
  value: {
    grand: {
      short: '동행홀 (컨퍼런스)',
      label: '동행홀\n(대형컨퍼런스)',
      name: '동행홀 (대형 컨퍼런스 · 화상/일반 겸용)',
      doorSign: '동행홀 · 대형 컨퍼런스 (화상겸용)',
    },
    medium: {
      short: '이음룸 (화상브리핑)',
      label: '이음룸\n(화상브리핑)',
      name: '이음룸 (화상 브리핑 컨퍼런스룸)',
      doorSign: '이음룸 · 화상 브리핑룸',
    },
    small: {
      short: '마루방 (집중협의)',
      label: '마루방\n(집중협의실)',
      name: '마루방 (집중 협의 · 1:1 면담룸)',
      doorSign: '마루방 · 집중 협의실',
    },
    external: {
      short: '화합마당 (교섭장)',
      label: '화합마당\n(대외교섭·고정)',
      name: '화합마당 (하청노조 대외교섭 회의실 · 고정)',
      doorSign: '화합마당 · 대외교섭 컨퍼런스',
    },
    union: {
      short: '한마음 협의·복지실',
      label: '한마음 복지실\n(협의·기금통합)',
      name: '한마음 협의·복지실 (사내협력사 협의회 · 공동근로복지기금)',
      doorSign: '한마음 협의 · 근로복지실',
    },
    idcard: {
      short: '마중 안내·출입센터',
      label: '마중 출입센터\n(출입·우편통합)',
      name: '마중 안내·출입센터 (출입증 발급 · 협력사 우편함 통합)',
      doorSign: '마중 안내 · 출입증 발급센터',
    },
    cafeLoft: {
      short: '상상 다락 · 영감 카페',
      label: '상상 다락 카페\n(1F카페·2F창의)',
      name: '상상 다락 · 영감 카페 (1F 바리스타 카페 · 2F 창의 영감 스튜디오)',
      doorSign: '상상 다락 · 1F CAFE / 2F 영감 스튜디오',
    },
    cabinet2F: {
      short: '공용 기록관 2F',
      label: '공용 기록관\n(1·2F 캐비넷)',
      name: '동반·상생 공용 기록관 (1F·2F 캐비넷 전용 아카이브)',
      doorSign: '동반·상생 공용 기록관 (2F)',
    },
  },
  naver: {
    grand: {
      short: '아고라 타운홀',
      label: '아고라 타운홀\n(컨퍼런스·VC)',
      name: '아고라 타운홀 (Agora Townhall · 대형 컨퍼런스/화상)',
      doorSign: 'AGORA TOWNHALL · VC READY',
    },
    medium: {
      short: '브릿지 랩',
      label: '브릿지 랩\n(화상스튜디오)',
      name: '브릿지 랩 (Bridge VC Lab · 협업 브리핑룸)',
      doorSign: 'BRIDGE VC LAB · COLLABORATION',
    },
    small: {
      short: '포커스 팟',
      label: '포커스 팟\n(집중허들룸)',
      name: '포커스 팟 (Focus Pod · 6인 집중 허들룸)',
      doorSign: 'FOCUS POD · HUDDLE',
    },
    external: {
      short: '다이얼로그 룸',
      label: '다이얼로그 룸\n(교섭장·고정)',
      name: '다이얼로그 룸 (화합 대외교섭 컨퍼런스 · 고정)',
      doorSign: 'DIALOGUE ROOM · 화합 교섭장',
    },
    union: {
      short: '파트너스 커먼즈',
      label: '파트너스 커먼즈\n(협의·복지통합)',
      name: '파트너스 커먼즈 (협력사 협의회 · 공동근로복지기금 라운지)',
      doorSign: 'PARTNERS COMMONS · 협의/복지',
    },
    idcard: {
      short: '웰컴 게이트 · 컨시어지',
      label: '웰컴 게이트\n(출입·우편통합)',
      name: '웰컴 게이트 · 컨시어지 (스마트 출입증 발급 · 60칸 메일월)',
      doorSign: 'WELCOME GATE · PASS CONCIERGE',
    },
    cafeLoft: {
      short: '아틀리에 다락 · 로스터리',
      label: '아틀리에 다락\n(1F바·2F창의)',
      name: '아틀리에 다락 · 로스터리 (1F 스페셜티 바 · 2F 사유·창의 스튜디오)',
      doorSign: 'ATELIER LOFT · ROASTERY & STUDIO',
    },
    cabinet2F: {
      short: '라이브러리 아카이브 2F',
      label: '라이브러리 기록관\n(1·2F 캐비넷)',
      name: '라이브러리 아카이브 2F (동반·상생 1·2층 캐비넷 전용)',
      doorSign: 'LIBRARY ARCHIVE · 1F & 2F',
    },
  },
  samsung: {
    grand: {
      short: '시너지 오디토리움',
      label: '시너지 오디토리움\n(컨퍼런스·VC)',
      name: '시너지 오디토리움 (Synergy Auditorium · 50석 컨퍼런스홀)',
      doorSign: 'SYNERGY AUDITORIUM · 4K VC',
    },
    medium: {
      short: '커넥트 텔레프레즌스',
      label: '텔레프레즌스\n(화상컨퍼런스)',
      name: '커넥트 텔레프레즌스 스위트 (Connect Telepresence · 화상겸용)',
      doorSign: 'CONNECT TELEPRESENCE SUITE',
    },
    small: {
      short: '애자일 스크럼 룸',
      label: '애자일 스크럼\n(팀허들룸)',
      name: '애자일 스크럼 룸 (Agile Scrum Room · 신속 실무 협의)',
      doorSign: 'AGILE SCRUM ROOM',
    },
    external: {
      short: '컨센서스 스위트',
      label: '컨센서스 스위트\n(교섭장·고정)',
      name: '컨센서스 스위트 (화합실 · 대외 교섭 컨퍼런스룸)',
      doorSign: 'CONSENSUS SUITE · 대외교섭장',
    },
    union: {
      short: '상생 거버넌스·복지 허브',
      label: '거버넌스·복지허브\n(협의·기금)',
      name: '상생 거버넌스·복지 허브 (협력사 협의회 · 공동근로복지기금)',
      doorSign: 'GOVERNANCE & WELFARE HUB',
    },
    idcard: {
      short: '스마트 패스·메일 허브',
      label: '스마트 패스허브\n(출입·우편)',
      name: '스마트 패스·메일 허브 (디지털 출입증 발급 · 우편함 통합)',
      doorSign: 'SMART PASS & MAIL HUB',
    },
    cafeLoft: {
      short: '인스피레이션 랩 · 커피바',
      label: '인스피레이션 랩\n(1F바·2F창의)',
      name: '인스피레이션 랩 · 커피바 (1F 스마트 에스프레소 바 · 2F 창의 랩)',
      doorSign: 'INSPIRATION LAB · COFFEE BAR',
    },
    cabinet2F: {
      short: '스마트 아카이브 볼트 2F',
      label: '아카이브 볼트\n(1·2F 캐비넷)',
      name: '스마트 아카이브 볼트 2F (1F·2F 고밀도 캐비넷 전용)',
      doorSign: 'SMART ARCHIVE VAULT · 2F',
    },
  },
  maritime: {
    grand: {
      short: '오션 컨퍼런스홀',
      label: '오션 컨퍼런스\n(대형·화상)',
      name: '오션 컨퍼런스홀 (Ocean Conference Hall · HD삼호 메인홀)',
      doorSign: 'OCEAN CONFERENCE HALL · VC',
    },
    medium: {
      short: '브릿지 커맨드룸',
      label: '브릿지 룸\n(화상브리핑)',
      name: '브릿지 커맨드룸 (Bridge Briefing Room · 화상/전략 회의)',
      doorSign: 'BRIDGE BRIEFING ROOM · VC',
    },
    small: {
      short: '앵커 허들룸',
      label: '앵커 허들룸\n(집중미팅)',
      name: '앵커 허들룸 (Anchor Huddle Room · 소규모 집중 협의)',
      doorSign: 'ANCHOR HUDDLE ROOM',
    },
    external: {
      short: '하버 교섭라운지',
      label: '하버 교섭라운지\n(화합실·고정)',
      name: '하버 교섭라운지 (Harbor Dialogue · 화합 대외교섭장)',
      doorSign: 'HARBOR DIALOGUE · 화합 교섭장',
    },
    union: {
      short: '원팀 파트너스·복지센터',
      label: '원팀 복지센터\n(협의·기금)',
      name: '원팀 파트너스·복지센터 (사내협력사 협의회 · 근로복지기금)',
      doorSign: 'ONE-TEAM PARTNERS & WELFARE',
    },
    idcard: {
      short: '보딩 게이트 · 출입데스크',
      label: '보딩 출입데스크\n(출입·우편)',
      name: '보딩 게이트 · 출입데스크 (출입증 발급 · 방문객 안내 · 우편함)',
      doorSign: 'BOARDING GATE · PASS DESK',
    },
    cafeLoft: {
      short: '더 데크 · 크리에이티브 바',
      label: '더 데크 라운지\n(1F카페·2F창의)',
      name: '더 데크 · 크리에이티브 라운지 (1F 바리스타 바 · 2F 창의 데크)',
      doorSign: 'THE DECK · CAFE & CREATIVE LOFT',
    },
    cabinet2F: {
      short: '쉽야드 아카이브 2F',
      label: '쉽야드 아카이브\n(1·2F 캐비넷)',
      name: '쉽야드 아카이브 2F (동반·상생 공용 1·2층 캐비넷실)',
      doorSign: 'SHIPYARD ARCHIVE · 2F CABINET',
    },
  },
  boutique: {
    grand: {
      short: '그랜드 살롱',
      label: '그랜드 살롱\n(컨퍼런스홀)',
      name: '그랜드 살롱 (Grand Salon · 플래그십 컨퍼런스홀)',
      doorSign: 'GRAND SALON · CONFERENCE',
    },
    medium: {
      short: '이그제큐티브 스위트',
      label: '이그제큐티브 스위트\n(화상브리핑)',
      name: '이그제큐티브 브리핑 스위트 (Executive Suite · 화상겸용)',
      doorSign: 'EXECUTIVE BRIEFING SUITE',
    },
    small: {
      short: '아틀리에 미팅룸',
      label: '아틀리에 룸\n(소규모미팅)',
      name: '아틀리에 미팅룸 (Atelier Room · 프라이빗 집중 협의)',
      doorSign: 'ATELIER MEETING ROOM',
    },
    external: {
      short: '디플로맷 룸 (교섭)',
      label: '디플로맷 룸\n(대외교섭·고정)',
      name: '디플로맷 룸 (Diplomat Room · 화합 대외교섭 컨퍼런스)',
      doorSign: 'DIPLOMAT ROOM · 화합 교섭장',
    },
    union: {
      short: '파트너스 클럽 · 복지라운지',
      label: '파트너스 클럽\n(협의·복지)',
      name: '파트너스 클럽 · 복지라운지 (사내협력사 협의회 · 공동복지기금)',
      doorSign: 'PARTNERS CLUB & WELFARE LOUNGE',
    },
    idcard: {
      short: '프론트 컨시어지 · 메일룸',
      label: '프론트 컨시어지\n(출입·우편)',
      name: '프론트 컨시어지 · 메일룸 (호텔식 출입안내 · 발급 · 우편함)',
      doorSign: 'FRONT CONCIERGE & MAIL ROOM',
    },
    cafeLoft: {
      short: '더 로스터리 · 창의 로프트',
      label: '더 로스터리\n(1F바·2F창의)',
      name: '더 로스터리 · 크리에이티브 로프트 (1F 에스프레소 바 · 2F 창의 서재)',
      doorSign: 'THE ROASTERY · CREATIVE LOFT',
    },
    cabinet2F: {
      short: '프라이빗 아카이브 2F',
      label: '프라이빗 아카이브\n(1·2F 캐비넷)',
      name: '프라이빗 아카이브 2F (동반·상생 1·2층 캐비넷 라이브러리)',
      doorSign: 'PRIVATE ARCHIVE LIBRARY · 2F',
    },
  },
  global: {
    grand: {
      short: 'Grand Synergy Hall',
      label: 'Grand Synergy\n(Conference)',
      name: 'Grand Synergy Hall (Flagship Hybrid Conference Hall)',
      doorSign: 'GRAND SYNERGY HALL · HYBRID VC',
    },
    medium: {
      short: 'Partner Connect Suite',
      label: 'Connect Suite\n(Briefing·VC)',
      name: 'Partner Connect Suite (Executive Briefing & Hybrid VC)',
      doorSign: 'PARTNER CONNECT SUITE · VC',
    },
    small: {
      short: 'Trust Huddle Room',
      label: 'Trust Huddle\n(Focus Room)',
      name: 'Trust Huddle Room (Private Collaboration & Focus)',
      doorSign: 'TRUST HUDDLE ROOM',
    },
    external: {
      short: 'Harmony Dialogue Suite',
      label: 'Harmony Suite\n(Negotiation)',
      name: 'Harmony Dialogue Suite (External Negotiation Conference)',
      doorSign: 'HARMONY DIALOGUE SUITE',
    },
    union: {
      short: 'Partners & Welfare Hub',
      label: 'Partners Hub\n(Council·Fund)',
      name: 'Partners Council & Joint Welfare Fund Hub',
      doorSign: 'PARTNERS & WELFARE HUB',
    },
    idcard: {
      short: 'Welcome & Pass Concierge',
      label: 'Pass Concierge\n(Badge·Mail)',
      name: 'Welcome Desk & Security Pass · Mail Concierge',
      doorSign: 'WELCOME & PASS CONCIERGE',
    },
    cafeLoft: {
      short: 'The Think Loft',
      label: 'The Think Loft\n(Cafe·Studio)',
      name: 'The Think Loft (1F Barista Cafe · 2F Creative Ideation Loft)',
      doorSign: 'THE THINK LOFT · CAFE & STUDIO',
    },
    cabinet2F: {
      short: 'Shared Archive Vault 2F',
      label: 'Archive Vault\n(1F·2F)',
      name: 'Shared Archive Vault 2F (1F & 2F Cabinet Archive)',
      doorSign: 'SHARED ARCHIVE VAULT · 2F',
    },
  },
  innovation: {
    grand: {
      short: '비전 아레나',
      label: '비전 아레나\n(대형컨퍼런스)',
      name: '비전 아레나 (Vision Arena · 타운홀 & 대형 컨퍼런스)',
      doorSign: 'VISION ARENA · TOWNHALL VC',
    },
    medium: {
      short: '싱크 스튜디오',
      label: '싱크 스튜디오\n(화상브리핑)',
      name: '싱크 스튜디오 (Sync Studio · 화상 브리핑 & 워크숍)',
      doorSign: 'SYNC STUDIO · HYBRID VC',
    },
    small: {
      short: '스파크 룸',
      label: '스파크 룸\n(아이디어허들)',
      name: '스파크 룸 (Spark Room · 빠른 아이디어 미팅)',
      doorSign: 'SPARK ROOM · HUDDLE',
    },
    external: {
      short: '라운드테이블 룸',
      label: '라운드테이블\n(상생교섭장)',
      name: '라운드테이블 룸 (화합 대외교섭 컨퍼런스 · 고정)',
      doorSign: 'ROUNDTABLE · 화합 교섭룸',
    },
    union: {
      short: '투게더 웰페어 라운지',
      label: '투게더 라운지\n(협의·복지)',
      name: '투게더 웰페어 라운지 (협력사 협의회 · 공동근로복지기금)',
      doorSign: 'TOGETHER WELFARE LOUNGE',
    },
    idcard: {
      short: '퍼스트 터치 · 출입라운지',
      label: '퍼스트 터치\n(출입·우편)',
      name: '퍼스트 터치 · 출입라운지 (출입증 발급 · 웰컴 · 우편함)',
      doorSign: 'FIRST TOUCH · PASS LOUNGE',
    },
    cafeLoft: {
      short: '브레인 브루 · 아이디어 로프트',
      label: '브레인 브루\n(1F바·2F창의)',
      name: '브레인 브루 · 아이디어 로프트 (1F 카페 · 2F 브레인스토밍 스튜디오)',
      doorSign: 'BRAIN BREW · IDEA LOFT',
    },
    cabinet2F: {
      short: '지식 아카이브 2F',
      label: '지식 아카이브\n(1·2F 캐비넷)',
      name: '지식 아카이브 2F (동반·상생 1·2층 캐비넷 전용)',
      doorSign: 'KNOWLEDGE ARCHIVE · 2F',
    },
  },
};

export function getRoomNamingRole(roomId: string): RoomNamingRole | null {
  if (roomId.endsWith('_grand')) return 'grand';
  if (roomId.endsWith('_medium')) return 'medium';
  if (roomId.endsWith('_small')) return 'small';
  if (roomId === 'r_external') return 'external';
  if (roomId === 'r_union') return 'union';
  if (roomId === 'r_idcard') return 'idcard';
  if (roomId.endsWith('_cafe')) return 'cafeLoft';
  if (roomId.endsWith('_cabinet2f')) return 'cabinet2F';
  return null;
}

export function getRoomsForModeAndTheme(mode: SceneMode, theme: NamingTheme): RoomZone[] {
  const baseRooms = ROOMS_BY_MODE[mode];
  if (mode === 'before') return baseRooms;
  const map = ROOM_NAMING_THEMES[theme];
  return baseRooms.map((r) => {
    const role = getRoomNamingRole(r.id);
    if (!role) return r;
    const entry = map[role];
    return {
      ...r,
      label: entry.label,
      name: entry.name,
    };
  });
}

export const SQM_TO_PY = 1 / 3.3058;

export function formatArea(w: number, d: number) {
  const sqm = w * d;
  const py = sqm * SQM_TO_PY;
  return {
    sqm: sqm.toFixed(1),
    py: py.toFixed(1),
  };
}
