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
    unionEndZ: 4.6,
    smallStartZ: 4.6,
    smallEndZ: 9.0,
    grandStartZ: 9.0,
    grandEndZ: 17.4,
    medStartZ: 17.4,
    medEndZ: 21.7,
    cafeEndZ: 16.2,
    dongbanStartZ: 16.2,
    sangsaengStartZ: 21.7,
    securityGateZ: 9.0,
    grandSeats: 50,
    medSeats: 14,
    smallSeats: 10,
    beanbagCount: 6,
  },
  // 2안: 1안 기준 평면 적용 + 여의도 파크원(Parc.1) 하이테크 단청 레드 철골 인테리어
  plan2: {
    id: 'plan2',
    execStartZ: 37.6,
    officeStartZ: 16.2,
    unionEndZ: 4.6,
    smallStartZ: 4.6,
    smallEndZ: 9.0,
    grandStartZ: 9.0,
    grandEndZ: 17.4,
    medStartZ: 17.4,
    medEndZ: 21.7,
    cafeEndZ: 16.2,
    dongbanStartZ: 16.2,
    sangsaengStartZ: 21.7,
    securityGateZ: 9.0,
    grandSeats: 50,
    medSeats: 14,
    smallSeats: 10,
    beanbagCount: 6,
  },
  // 3안: 1안 기준 평면 적용 + 네이버 1784 바이오필릭 그린 플래그십 인테리어
  plan3: {
    id: 'plan3',
    execStartZ: 37.6,
    officeStartZ: 16.2,
    unionEndZ: 4.6,
    smallStartZ: 4.6,
    smallEndZ: 9.0,
    grandStartZ: 9.0,
    grandEndZ: 17.4,
    medStartZ: 17.4,
    medEndZ: 21.7,
    cafeEndZ: 16.2,
    dongbanStartZ: 16.2,
    sangsaengStartZ: 21.7,
    securityGateZ: 9.0,
    grandSeats: 50,
    medSeats: 14,
    smallSeats: 10,
    beanbagCount: 6,
  },
  // 4안: 1안 기준 평면 적용 + 삼성 R&D 프리미엄 테크 미니멀 인테리어
  plan4: {
    id: 'plan4',
    execStartZ: 37.6,
    officeStartZ: 16.2,
    unionEndZ: 4.6,
    smallStartZ: 4.6,
    smallEndZ: 9.0,
    grandStartZ: 9.0,
    grandEndZ: 17.4,
    medStartZ: 17.4,
    medEndZ: 21.7,
    cafeEndZ: 16.2,
    dongbanStartZ: 16.2,
    sangsaengStartZ: 21.7,
    securityGateZ: 9.0,
    grandSeats: 50,
    medSeats: 14,
    smallSeats: 10,
    beanbagCount: 6,
  },
  // 5안: 1안 기준 평면 적용 + 글로벌 부티크 호텔 라운지 인테리어
  plan5: {
    id: 'plan5',
    execStartZ: 37.6,
    officeStartZ: 16.2,
    unionEndZ: 4.6,
    smallStartZ: 4.6,
    smallEndZ: 9.0,
    grandStartZ: 9.0,
    grandEndZ: 17.4,
    medStartZ: 17.4,
    medEndZ: 21.7,
    cafeEndZ: 16.2,
    dongbanStartZ: 16.2,
    sangsaengStartZ: 21.7,
    securityGateZ: 9.0,
    grandSeats: 50,
    medSeats: 14,
    smallSeats: 10,
    beanbagCount: 6,
  },
  // 6안: 1안 기준 평면 적용 + 마리타임 오션 브리지 인테리어
  plan6: {
    id: 'plan6',
    execStartZ: 37.6,
    officeStartZ: 16.2,
    unionEndZ: 4.6,
    smallStartZ: 4.6,
    smallEndZ: 9.0,
    grandStartZ: 9.0,
    grandEndZ: 17.4,
    medStartZ: 17.4,
    medEndZ: 21.7,
    cafeEndZ: 16.2,
    dongbanStartZ: 16.2,
    sangsaengStartZ: 21.7,
    securityGateZ: 9.0,
    grandSeats: 50,
    medSeats: 14,
    smallSeats: 10,
    beanbagCount: 6,
  },
  // 7안: 1안 기준 평면 적용 + 자펜디 젠 아틀리에 인테리어
  plan7: {
    id: 'plan7',
    execStartZ: 37.6,
    officeStartZ: 16.2,
    unionEndZ: 4.6,
    smallStartZ: 4.6,
    smallEndZ: 9.0,
    grandStartZ: 9.0,
    grandEndZ: 17.4,
    medStartZ: 17.4,
    medEndZ: 21.7,
    cafeEndZ: 16.2,
    dongbanStartZ: 16.2,
    sangsaengStartZ: 21.7,
    securityGateZ: 9.0,
    grandSeats: 50,
    medSeats: 14,
    smallSeats: 10,
    beanbagCount: 6,
  },
  // 8안: 1안 기준 평면 적용 + 성수·소호 로프트 브릭 인테리어
  plan8: {
    id: 'plan8',
    execStartZ: 37.6,
    officeStartZ: 16.2,
    unionEndZ: 4.6,
    smallStartZ: 4.6,
    smallEndZ: 9.0,
    grandStartZ: 9.0,
    grandEndZ: 17.4,
    medStartZ: 17.4,
    medEndZ: 21.7,
    cafeEndZ: 16.2,
    dongbanStartZ: 16.2,
    sangsaengStartZ: 21.7,
    securityGateZ: 9.0,
    grandSeats: 50,
    medSeats: 14,
    smallSeats: 10,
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
    shortTitle: '1안 · 강남 프라임타워',
    title: '1안 [강남 테헤란로 프라임타워]: 3.8m 웜화이트 노출 콘크리트 천장 · 와이어 현수 브론즈 링 & 양방향 펜던트 · 포세린 복도',
    subtitle:
      '강남 프라임 오피스 레퍼런스 · 마루방(4.4m) → 동행홀(8.4m·50석) → 이음룸(4.3m) + 상생 2열(12석)+부서장석+6인테이블 / 동반 4열(24석)+부서장석+6인테이블',
    plumbingNote: '3.8m 웜화이트 노출 콘크리트 천장 & 와이어 케이블 조명 · 포세린 타일 복도 · 웜그레이 투톤 카펫 · 월넛 오크 슬랫 & 브론즈 링 펜던트',
    mezzanineNote: '끝단 공용기록관(5.2m) + 전면 통유리 2F 상상다락카페(7.2m · 플루티드 오크 바 · 비앙코 포세린 상판 · 투명 유리 난간 · 하부 22mm 간접 LED)',
    securityNote: '보안 출입문 Z=9.0m · 화합마당/상상다락카페 및 마루방/동행홀 사이 경계벽 일직선 정합',
    grandHallNote: '연속 3개 회의실: 마루방 4.4m(10석) → 동행홀 8.4m(50석·양측10석씩 20인테이블+배석30석) → 이음룸 4.3m(14석)',
    mezzanineAnchors: makeAnchorsForPlan(PLAN_LAYOUT_SPECS.plan1),
  },
  plan2: {
    id: 'plan2',
    shortTitle: '2안 · 여의도 파크원',
    title: '2안 [여의도 파크원(Parc.1)]: 3.8m 딥차콜 노출 콘크리트 천장 · 와이어 현수 건메탈/레드 조명 · 단청 레드 메가컬럼',
    subtitle:
      '여의도 파크원(Parc.1) 하이테크 헤드쿼터 레퍼런스 · 창외 단청 레드 철골 실루엣 · 혼드 화강석 복도 · 마루방(4.4m) → 동행홀(8.4m·50석) → 이음룸(4.3m) · 상생 2열(12석) / 동반 4열(24석)',
    plumbingNote: '1안 평면 동일 + 3.8m 딥차콜 노출 천장 & 블랙 스파이럴 덕트 · 단청 레드 외주 철골 & 건메탈 포탈 · 혼드 화강석 복도 · 차콜 카펫',
    mezzanineNote: '1안 평면 동일(5.2m 캐비넷 · 7.2m 카페) · 단청 레드 스틸 계단 스트링어 · 혼드 화강석 바 · 블랙 스틸 난간',
    securityNote: '보안 출입문 Z=9.0m 정합 · 화합마당/상상다락카페 및 마루방/동행홀 사이 경계벽 일직선 정합',
    grandHallNote: '마루방 4.4m(10석) → 동행홀 8.4m(50석·20인테이블+30석배석) → 이음룸 4.3m(14석) (소프트셀 흡음 패브릭 + 헤어라인 스틸)',
    mezzanineAnchors: makeAnchorsForPlan(PLAN_LAYOUT_SPECS.plan2),
  },
  plan3: {
    id: 'plan3',
    shortTitle: '3안 · 분당 네이버 1784',
    title: '3안 [분당 네이버 1784 테크 컨버전스]: 3.8m 화이트 뿜칠 노출 콘크리트 천장 · 와이어 현수 ERCO 스팟 레일 · 루키 로봇',
    subtitle:
      '분당 네이버 1784 테크 사옥 레퍼런스 · 극도로 정돈된 5000K 화이트 미니멀 오피스 · 페일 애쉬 데스크 & 쿨그레이 파티션 · 상생 2열(12석) / 동반 4열(24석)',
    plumbingNote: '1안 평면 동일 + 3.8m 화이트 뿜칠 노출 콘크리트 천장 & 와이어 현수 ERCO 원통형 스팟 레일 · 무턱 테라조 복도 · 네이버 그린 극소 포인트 · 루키 로봇',
    mezzanineNote: '1안 평면 동일(5.2m 캐비넷 · 7.2m 카페) · 페일 애쉬 & 화이트 테라조 1F 콜드브루 바 + 2F 필로소피 라운지 전면 서가 & 투명 유리 난간',
    securityNote: '보안 출입문 Z=9.0m 정합 · 화이트 미니멀 워크스테이션 + 블랙 메쉬체어 + 1인 화이트 포커스 부스',
    grandHallNote: '마루방 4.4m(10석) → 동행홀 8.4m(50석·20인테이블+30석배석) → 이음룸 4.3m(14석) (라이트 프로스팅 유리 + 화이트 미니멀 음향벽)',
    mezzanineAnchors: makeAnchorsForPlan(PLAN_LAYOUT_SPECS.plan3),
  },
  plan4: {
    id: 'plan4',
    shortTitle: '4안 · 수원·판교 삼성 R&D',
    title: '4안 [수원·판교 삼성 R&D 캠퍼스]: 3.8m 노출 콘크리트 천장 · 와이어 현수 5000K 바리솔 광패널 · 마루방 인조잔디 3200K 창의존',
    subtitle:
      '삼성 R&D 캠퍼스 레퍼런스 · 5000K 클린테크 랩과 3200K 따뜻한 창의존·2F 리빙 로프트의 극적 대비 · 우드 데스크 & 쿨 블루그레이 파티션',
    plumbingNote: '1안 평면 동일 + 3.8m 라이트 쿨그레이 노출 천장 & 와이어 현수 플로팅 바리솔 광패널 · 브러시드 티타늄 덕트/기둥 · 블루그레이 카펫 · 도트 에칭 유리',
    mezzanineNote: '1안 평면 동일(5.2m 캐비넷 · 7.2m 카페) · 1F 5000K 코리안 화이트 스마트 바 vs 2F 따뜻한 오크·3200K 리빙 로프트 대비',
    securityNote: '보안 출입문 Z=9.0m 정합 · 글래스 애자일 스크럼 포드 + 삼성 플립 프로 55" 이젤 + 스마트 공기청정 타워',
    grandHallNote: '마루방 4.4m(10석·인조잔디 바닥·플립 프로·2.65m 롱케이블 3200K 돔 펜던트·원형 카페 테이블 2세트) → 동행홀 8.4m(50석) → 이음룸 4.3m(14석)',
    mezzanineAnchors: makeAnchorsForPlan(PLAN_LAYOUT_SPECS.plan4),
  },
  plan5: {
    id: 'plan5',
    shortTitle: '5안 · 판교 카카오 아지트',
    title: '5안 [판교 카카오 아지트]: 3.8m 웜아이보리 노출 천장 · 와이어 현수 자작 루버 래프트 & 롱코드 돔 펜던트 · 실내 생목 · 무빙월',
    subtitle:
      '판교 카카오 아지트 친환경 바이오필릭 오피스 레퍼런스 · 내추럴 자작·오크 올우드 & 올리브 세이지·머스타드 패브릭 · 상생 2열(12석) / 동반 4열(24석)',
    plumbingNote: '1안 평면 동일 + 3.8m 웜아이보리 노출 콘크리트 천장 & 와이어 현수 자작나무 루버 래프트 · 2.76m 롱코드 돔 펜던트 · 실내 생목 · 북 아지트 서가',
    mezzanineNote: '1안 평면 동일(5.2m 캐비넷 · 7.2m 카페) · 자작나무 슬랫 바 · 원형 벤치 실내 생목 플랜터 · 2F 북 아지트 전면 서가 & 오크-글래스 난간',
    securityNote: '보안 출입문 Z=9.0m 정합 · 친환경 바이오필릭 콜라보 라운지 + 자작나무 포커스 부스 + 내추럴 오크 워크스테이션',
    grandHallNote: '마루방 4.4m(10석) → 동행홀 8.4m(50석·후면 스위치온 무빙월 천장 트랙 & 폴딩 도어) → 이음룸 4.3m(14석)',
    mezzanineAnchors: makeAnchorsForPlan(PLAN_LAYOUT_SPECS.plan5),
  },
  plan6: {
    id: 'plan6',
    shortTitle: '6안 · 판교 HD현대 GRC',
    title: '6안 [판교 HD현대 글로벌R&D센터(GRC)]: 3.8m 노출 콘크리트 천장 · 4.5m 와이어 현수 오픈 알루미늄 스마트 그리드 · 오크 데크',
    subtitle:
      '판교 HD현대 GRC 스마트 큐브 사옥 레퍼런스 · 3.28m 와이어 현수 4.5m 오픈 알루미늄 격자 & 90mm 슬릿 LED · 절제된 HD 그린/블루 포인트',
    plumbingNote: '1안 평면 동일 + 3.8m 로우 콘크리트 노출 천장 & 4.5m 와이어 현수 오픈 알루미늄 스마트 그리드(복층 우회) · 외주 스틸 프레임 · 혼드 화강석 복도',
    mezzanineNote: '1안 평면 동일(5.2m 캐비넷 · 7.2m 카페) · 내추럴 오크 커뮤니케이션 데크 & 2단 스텝 시팅 벤치 · 혼드 화강석 바 · 오크-글래스 난간',
    securityNote: '보안 출입문 Z=9.0m 정합 · HD 그린·딥블루 트윈 게이트 라이트 · 스마트 알루미늄 그리드 오피스',
    grandHallNote: '마루방 4.4m(10석) → 동행홀 8.4m(50석·130" LED월 상단 HD 그린/블루 아이덴티티 바) → 이음룸 4.3m(14석)',
    mezzanineAnchors: makeAnchorsForPlan(PLAN_LAYOUT_SPECS.plan6),
  },
  plan7: {
    id: 'plan7',
    shortTitle: '7안 · 용산 아모레퍼시픽',
    title: '7안 [용산 아모레퍼시픽 본사]: 3.8m 치퍼필드 정밀 노출콘크리트 · 1.2m 오픈 와플 천장 & 초슬림 와이어 펜던트 · 백색 루버',
    subtitle:
      '데이비드 치퍼필드 설계 용산 아모레퍼시픽 본사 레퍼런스 · 몰딩 없는 20mm 섀도우 갭 디테일 · 창외 백색 알루미늄 수직 루버 · 3800K 자연 산란광',
    plumbingNote: '1안 평면 동일 + 3.8m 정밀 노출콘크리트 슬래브 & 직부 1.2m 오픈 와플 천장 · 2.8m 초슬림 블랙 와이어 펜던트 · 소프트셀 흡음 회의실',
    mezzanineNote: '1안 평면 동일(5.2m 캐비넷 · 7.2m 카페) · 노출콘크리트 슬래브 & 현무암(바살트) 모놀리스 바 · 세라믹 티 스테이션 · 투명 유리 난간',
    securityNote: '보안 출입문 Z=9.0m 정합 · 정제된 미니멀 갤러리 동선 · 라이트 애쉬 데스크 & 웜 토프 패브릭 파티션',
    grandHallNote: '마루방 4.4m(10석) → 동행홀 8.4m(50석·20인테이블+30석배석) → 이음룸 4.3m(14석) (소프트셀 흡음 패브릭 + 20mm 섀도우 갭)',
    mezzanineAnchors: makeAnchorsForPlan(PLAN_LAYOUT_SPECS.plan7),
  },
  plan8: {
    id: 'plan8',
    shortTitle: '8안 · 성수 크리에이티브',
    title: '8안 [성수 크리에이티브 스튜디오]: 3.8m 로우 노출 콘크리트 · 블랙 H빔 & 복층 우회 스파이럴 덕트 · 2.95m 와이어 트랙 스팟',
    subtitle:
      '성수동 플래그십(무신사 N1·젠틀몬스터) 레퍼런스 · 다크 마이크로시멘트 · 로우 콘크리트 · 헤어라인 스테인리스 · 스모크 다크오크 데스크 & 코냑 레더',
    plumbingNote: '1안 평면 동일 + 3.8m 로우 노출 콘크리트 & 블랙 H빔 · 2F 복층 구간 완전 우회 스파이럴 공조덕트 · 2.95m 와이어 현수 트랙 스팟 & 2.72m 인더스트리얼 돔 펜던트',
    mezzanineNote: '1안 평면 동일(5.2m 캐비넷 · 7.2m 카페) · 공조 배관 간섭 제로 쾌적 2F 로프트 · 모놀리식 헤어라인 스테인리스 쇼룸 바 · 블랙 스틸 난간 · 코냑 레더',
    securityNote: '보안 출입문 Z=9.0m 정합 · 전구간 다크 마이크로시멘트 · 스틸 라이브러리 + 와이어 트랙 스팟 라운지',
    grandHallNote: '마루방 4.4m(10석) → 동행홀 8.4m(50석·20인테이블+30석배석) → 이음룸 4.3m(14석) (매트 다크 슬레이트 + 헤어라인 스테인리스 · 3×4 크리탈 유리)',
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
    label: '연속 3개 회의실 (마루방·동행홀·이음룸)',
    shortLabel: '연속 3회의실',
    pos: [4.2, 12.2, 13.8],
    tgt: [-5.2, 1.1, 13.4],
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
    label: '상생협력부 (개방형 오피스)',
    shortLabel: '상생협력부',
    pos: [1.6, 9.2, 23.8],
    tgt: [-5.2, 0.9, 29.8],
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
    pos: [0.0, 2.5, 1.2],
    tgt: [0.0, 1.75, 24.0],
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
    label: '상생협력부\n(2열 12석)',
    name: '상생협력부 (2열 12석 + 부서장석 + 6인 테이블)',
    x1: -9.0,
    x2: -1.1,
    z1: 22.8,
    z2: 37.2,
    w: 14.4,
    d: 7.9,
    color: '#3b82f6',
    desc: '워크스테이션 2열(12석) + 동반성장부와 동일한 구조의 부서장 책상 & 6인 회의 테이블 배치. 대형 금고, 복합기 2대, 분리수거함 3종.',
    fix: '워크스테이션 2열(12석) · 부서장 책상 · 6인 회의 테이블 · 금고 · 복합기(2)',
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
  const smallStartZ = spec.smallStartZ ?? spec.medEndZ;
  const smallEndZ = spec.smallEndZ ?? spec.officeStartZ;
  const grandStartZ = spec.grandStartZ ?? unionEndZ;
  const grandEndZ = spec.grandEndZ;
  const medStartZ = spec.medStartZ ?? spec.grandEndZ;
  const medEndZ = spec.medEndZ;

  const unionW = +unionEndZ.toFixed(1);
  const execW = +(42.8 - spec.execStartZ).toFixed(1);
  const dongbanW = +(spec.execStartZ - dongbanStartZ).toFixed(1);
  const sangsaengW = +(spec.execStartZ - sangsaengStartZ).toFixed(1);
  const cafeW = +(cafeEndZ - 9.0).toFixed(1);
  const grandW = +(grandEndZ - grandStartZ).toFixed(1);
  const medW = +(medEndZ - medStartZ).toFixed(1);
  const smallW = +(smallEndZ - smallStartZ).toFixed(1);
  const isSymmetricOffice = Math.abs(dongbanW - sangsaengW) < 0.05;
  const isMaruFront = smallStartZ < grandStartZ;

  const meetingRooms: RoomZone[] = (
    [
      {
        id: `${pid}_small`,
        wing: 'top',
        label: `소회의실\n(${spec.smallSeats}석·${smallW}m)`,
        name: `소회의실 (${spec.smallSeats}인 집중 미팅룸 · ${smallW}m)`,
        x1: -9.0,
        x2: -1.1,
        z1: smallStartZ,
        z2: smallEndZ,
        w: smallW,
        d: 7.9,
        color: '#2dd4bf',
        desc: isMaruFront
          ? `화합마당(Z=4.6~9.0m) 바로 맞은편에 동일 폭(${smallW}m)으로 대칭 배치된 ${spec.smallSeats}인 집중 협의실(마루방)! 화합마당·상상다락카페 경계벽(Z=9.0m) 및 복도 출입문(Z=9.0m)과 벽체가 정확히 일직선으로 정합됩니다.`
          : `상생협력부 바로 우측에 연속 배치된 ${spec.smallSeats}인 아담한 통유리 소회의실(${smallW}m). 팀 단위 협의·협력사 1:1 면담에 최적화.`,
        fix: `${spec.smallSeats}석 원목 테이블 · 65" 벽걸이 디스플레이 · 통유리 방음가벽 · 예약패드 · 천정형AC`,
      },
      {
        id: `${pid}_grand`,
        wing: 'top',
        label: `대회의실\n(${spec.grandSeats}석·${grandW}m)`,
        name: `대회의실 (${spec.grandSeats}석 · ${grandW}m · 화상·일반회의 겸용)`,
        x1: -9.0,
        x2: -1.1,
        z1: grandStartZ,
        z2: grandEndZ,
        w: grandW,
        d: 7.9,
        color: '#818cf8',
        desc: isMaruFront
          ? `마루방 좌측(Z=${grandStartZ.toFixed(1)}~${grandEndZ.toFixed(1)}m)에 기존 대비 20% 확장된 ${grandW}m 폭(${(grandW * 7.9).toFixed(1)}㎡)으로 배치된 ${spec.grandSeats}인 대형 컨퍼런스홀(동행홀)! 초대형 LED 월·PTZ 화상카메라·어레이 마이크를 기본 탑재해 일반 대형회의와 원격 화상회의를 모두 지원.`
          : `협의회·복지통합실 좌측에 ${grandW}m 폭(${(grandW * 7.9).toFixed(1)}㎡)으로 확대 배치된 ${spec.grandSeats}인 대형 컨퍼런스룸! 초대형 LED 월·PTZ 화상카메라·어레이 마이크를 기본 탑재해 일반 대형회의와 원격 화상회의를 모두 지원.`,
        fix: `${spec.grandSeats}석 테이블/배석 · 130" LED월 · PTZ 화상카메라 · 사운드바/마이크 · 통유리 방음벽 · 예약패드`,
      },
      {
        id: `${pid}_medium`,
        wing: 'top',
        label: `중회의실\n(${spec.medSeats}석·${medW}m)`,
        name: `중회의실 (${spec.medSeats}석 · ${medW}m · 화상·일반회의 겸용)`,
        x1: -9.0,
        x2: -1.1,
        z1: medStartZ,
        z2: medEndZ,
        w: medW,
        d: 7.9,
        color: '#38bdf8',
        desc: isMaruFront
          ? `동행홀 좌측(Z=${medStartZ.toFixed(1)}~${medEndZ.toFixed(1)}m, 상생협력부 우측)에 ${medW}m 폭으로 배치된 ${spec.medSeats}인 중회의실(이음룸)! 듀얼 75인치 4K 디스플레이·PTZ 카메라·LED 링조명을 갖춰 실무 화상회의와 일반 회의를 겸용.`
          : `대회의실과 소회의실 사이에 ${medW}m 폭으로 연속 배치된 ${spec.medSeats}인 중회의실! 듀얼 75인치 4K 디스플레이·PTZ 카메라·LED 링조명을 갖춰 실무 화상회의와 일반 회의를 겸용.`,
        fix: `${spec.medSeats}석 컨퍼런스 테이블 · 듀얼 75" 4K 화상장비 · PTZ 카메라/링조명 · 흡음벽 · 예약패드`,
      },
    ] satisfies RoomZone[]
  ).sort((a, b) => a.z1 - b.z1);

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
      desc: `정문 최외곽(-X, Z=0.0~${unionW}m)에 출입증 발급실과 대칭 폭(${unionW}m)으로 배치된 사내협력사 협의회·공동근로복지기금 통합실. 보안 출입문 바깥 독립 출입 동선 확보.`,
      fix: '신규 방음벽/문 · 가죽암체어(6) · 녹색테이블(2) · 중역책상 · 대형거울 · 냉장고',
    },
    ...SHARED_REMODEL_ROOMS,
    ...meetingRooms,
    // TOP (-X) OPEN OFFICE (상생협력부)
    {
      id: `${pid}_sangsaeng`,
      wing: 'top',
      label: isSymmetricOffice ? `상생협력부\n(2열12석·${sangsaengW}m)` : `상생협력부\n(2열12석·${sangsaengW}m)`,
      name: `상생협력부 오픈 오피스 (${sangsaengW}m · 2열 12석 + 부서장석 + 6인 회의 테이블)`,
      x1: -9.0,
      x2: -1.1,
      z1: sangsaengStartZ,
      z2: spec.execStartZ,
      w: sangsaengW,
      d: 7.9,
      color: '#3b82f6',
      desc: `${tagline} ${sangsaengW}m(${(sangsaengW * 7.9).toFixed(1)}㎡) 개방형 상생협력부! 복도벽 전면 철거, 1안 표준 파티션 + 내추럴 오크 데스크 + 블랙 메쉬 의자 2열(12석)과 동반성장부와 동일 구조의 부서장 책상 & 6인 회의 테이블 배치.`,
      fix: `${sangsaengW}m 개방형 · 1안 표준 파티션 통일 · 오크 데스크 2열(12석) · 부서장 책상 + 6인 회의 테이블 · 블랙 체어 · 천정형AC(3)`,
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
      label: `동반성장부\n(4열24석·${dongbanW}m)`,
      name: `동반성장부 완전 개방 오피스 (${dongbanW}m · 4열 24석 + 부서장석 + 6인 회의 테이블)`,
      x1: 1.1,
      x2: 9.0,
      z1: dongbanStartZ,
      z2: spec.execStartZ,
      w: dongbanW,
      d: 7.9,
      color: '#10b981',
      desc: `끝단 상생·동반 담당실 우측에서 통유리 2F 카페까지 이어지는 ${dongbanW}m(${(dongbanW * 7.9).toFixed(1)}㎡) 완전 개방형 동반성장부! 기존 Z=32m 벽을 전면 철거하고 1안 표준 파티션 + 내추럴 오크 데스크 + 블랙 메쉬체어 4열(24석)과 부서장 책상 & 6인 회의 테이블 배치.`,
      fix: `Z=32m 벽 전면 철거 · 1안 표준 파티션 통일 · 오크 데스크 4열(24석) · 부서장 책상 + 6인 회의 테이블 · 블랙 체어 · 천정형AC(3)`,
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
      desc: `기존 이음 스튜디오 위치(+X 끝단, ${execW}m)로 이전한 개방형 상생·동반 담당임원실! 보일러실 철거로 끝단 복도가 시원하게 열리며, 우드 아트월·담당 L형 오크 책상·6인 접견 테이블(블랙 체어)·우븐 러그·오렌지 블라인드 완비.`,
      fix: `끝단 정숙존 이동(${execW}m) · 복도 개방형 · 우드 아트월 · 담당 L책상(오크) · 6인 접견테이블(블랙 체어) · 천정형AC`,
      isOpenOffice: true,
    },
  ];
}

export const ROOMS_PLAN1: RoomZone[] = buildRoomsForPlan(
  PLAN_LAYOUT_SPECS.plan1,
  '1안 강남 프라임타워 (크림 포세린 · 웜토프 카펫 · 오크 수직 루버 · 샴페인 브론즈)'
);
export const ROOMS_PLAN2: RoomZone[] = buildRoomsForPlan(
  PLAN_LAYOUT_SPECS.plan2,
  '2안 여의도 파크원 (단청 레드 외주 철골 · 건메탈 포털 · 다크 차콜 카펫 · 다크 월넛 데스크)'
);
export const ROOMS_PLAN3: RoomZone[] = buildRoomsForPlan(
  PLAN_LAYOUT_SPECS.plan3,
  '3안 분당 네이버 1784 (퓨어 화이트 복사냉방 천장 · ERCO 스팟 · 화이트 데스크·체어 · 루키 로봇)'
);
export const ROOMS_PLAN4: RoomZone[] = buildRoomsForPlan(
  PLAN_LAYOUT_SPECS.plan4,
  '4안 수원·판교 삼성 R&D (5000K 바리솔 클린테크 Lab · 쿨블루그레이 · 마루방 인조잔디 원형 카페존)'
);
export const ROOMS_PLAN5: RoomZone[] = buildRoomsForPlan(
  PLAN_LAYOUT_SPECS.plan5,
  '5안 판교 카카오 아지트 (친환경 자작나무 올우드 · 대형 실내 생목 · 북 아지트 서가 · 스위치온 무빙월)'
);
export const ROOMS_PLAN6: RoomZone[] = buildRoomsForPlan(
  PLAN_LAYOUT_SPECS.plan6,
  '6안 판교 HD현대 GRC (4.5m 알루미늄 슬릿 그리드 · 천연 화강석 · 딥네이비 카펫 · 오크 커뮤니케이션 데크)'
);
export const ROOMS_PLAN7: RoomZone[] = buildRoomsForPlan(
  PLAN_LAYOUT_SPECS.plan7,
  '7안 용산 아모레퍼시픽 본사 (치퍼필드 노출콘크리트 · 1.2m 와플 천장 · 280mm 백색 루버 · 로우파티션 · 소프트셀)'
);
export const ROOMS_PLAN8: RoomZone[] = buildRoomsForPlan(
  PLAN_LAYOUT_SPECS.plan8,
  '8안 성수 크리에이티브 스튜디오 (4.0m 노출 H빔·덕트 · 다크 마이크로시멘트 · 헤어라인 스테인리스 · 코냑 레더)'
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
    const widthTag =
      role === 'small' || role === 'grand' || role === 'medium' || role === 'external'
        ? `${r.w.toFixed(1)}m`
        : null;
    const baseFirstLine = entry.label.split('\n')[0];
    const themedLabel = widthTag ? `${baseFirstLine}\n(${widthTag})` : entry.label;
    return {
      ...r,
      label: themedLabel,
      name: `${entry.name} · 폭 ${r.w.toFixed(1)}m`,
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
