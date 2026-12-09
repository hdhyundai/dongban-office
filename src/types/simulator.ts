export type SceneMode = 'before' | 'plan1' | 'plan2' | 'plan3' | 'plan4' | 'plan5' | 'plan6' | 'plan7' | 'plan8';

export type NamingTheme =
  | 'business'
  | 'value'
  | 'naver'
  | 'samsung'
  | 'maritime'
  | 'boutique'
  | 'global'
  | 'innovation';

export type RoomNamingRole =
  | 'grand'
  | 'medium'
  | 'small'
  | 'external'
  | 'union'
  | 'idcard'
  | 'cafeLoft'
  | 'cabinet2F';

export type WalkAction =
  | 'forward'
  | 'backward'
  | 'strafeLeft'
  | 'strafeRight'
  | 'lookLeft'
  | 'lookRight'
  | 'lookUp'
  | 'lookDown';

export type MezzanineLayout = 'A' | 'B';

export type MezzanineKind = 'cafeLoft' | 'cabinetArchive';

export type WingZone = 'top' | 'bottom' | 'center';

export type DockTab = 'compare' | 'camera' | 'mezzanine' | 'minimap' | 'rooms' | 'display';

export interface RoomZone {
  id: string;
  wing: WingZone;
  label: string;
  name: string;
  x1: number;
  x2: number;
  z1: number;
  z2: number;
  /** Length along corridor Z-axis (meters) */
  w: number;
  /** Depth along X-axis (meters) */
  d: number;
  color: string;
  desc: string;
  fix: string;
  /** Whether this zone is an open office without corridor wall */
  isOpenOffice?: boolean;
  /** Whether this zone hosts a 2F steel-frame mezzanine structure */
  hasMezzanine?: boolean;
}

export interface MezzanineAnchor {
  xMin: number;
  zStart: number;
  defaultW: number;
  defaultL: number;
  maxW: number;
  maxL: number;
  zoneName: string;
  /** Specialized mezzanine program: 2F Cafe+Beanbag Nap Loft or 1F+2F Shared Cabinet Archive */
  kind: MezzanineKind;
  /** Role for dynamic room naming theme */
  namingRole: 'cafeLoft' | 'cabinet2F';
  /** Which side stairs sit on: 'zMax' (toward +Z) or 'zMin' (toward -Z) */
  stairSide: 'zMax' | 'zMin';
  /** Which side faces the central corridor: 'xMin' (+X wing) or 'xMax' (-X wing) */
  corridorSide: 'xMin' | 'xMax';
  /** Number of beanbag nap seats on 2F loft (cafeLoft only) */
  beanbagCount?: number;
}

export interface PlanLayoutSpec {
  id: Exclude<SceneMode, 'before'>;
  /** Start Z of the symmetric rear Executive Suite (+X) & 2F Shared Cabinet Room (-X) */
  execStartZ: number;
  /** Default Start Z of the Open Offices (동반 +X & 상생 -X) and Security Gate Z */
  officeStartZ: number;
  /** Optional custom end Z for 협의회·복지통합실 (-X, default 4.6m) */
  unionEndZ?: number;
  /** Optional custom start Z for 소회의실/마루방 (-X, default medEndZ) */
  smallStartZ?: number;
  /** Optional custom end Z for 소회의실/마루방 (-X, default officeStartZ) */
  smallEndZ?: number;
  /** Optional custom start Z for 대회의실/동행홀 (-X, default unionEndZ) */
  grandStartZ?: number;
  /** End Z for 대회의실/동행홀 (-X) */
  grandEndZ: number;
  /** Optional custom start Z for 중회의실/이음룸 (-X, default grandEndZ) */
  medStartZ?: number;
  /** End Z for 중회의실/이음룸 (-X) */
  medEndZ: number;
  /** Optional custom end Z for 2F Cafe (+X, default officeStartZ) */
  cafeEndZ?: number;
  /** Optional custom start Z for 동반성장부 (+X, default officeStartZ) */
  dongbanStartZ?: number;
  /** Optional custom start Z for 상생협력부 (-X, default officeStartZ) */
  sangsaengStartZ?: number;
  /** Optional custom Security Gate Z position (default officeStartZ) */
  securityGateZ?: number;
  /** Capacity counts for the 3 consecutive meeting rooms */
  grandSeats: number;
  medSeats: number;
  smallSeats: number;
  /** Beanbag sofa count on 2F cafe lounge */
  beanbagCount: number;
}

export interface PlanSummary {
  id: Exclude<SceneMode, 'before'>;
  shortTitle: string;
  title: string;
  subtitle: string;
  plumbingNote: string;
  mezzanineNote: string;
  securityNote: string;
  grandHallNote: string;
  mezzanineAnchors: MezzanineAnchor[];
}

export interface CameraPreset {
  id: string;
  label: string;
  shortLabel: string;
  pos: [number, number, number];
  tgt: [number, number, number];
}

export interface MezzanineConfig {
  layout: MezzanineLayout;
  h1: number;
  slab: number;
  w: number;
  l: number;
}

export interface DisplayOptions {
  showLabels: boolean;
  showGrid: boolean;
  wallTransparent: boolean;
  xray: boolean;
}

export interface CameraPose {
  posX: number;
  posY: number;
  posZ: number;
  tgtX: number;
  tgtZ: number;
}

export interface TourStopInfo {
  stopId: string;
  currentTitle: string;
  prevTitle: string;
  nextTitle: string;
  currentIndex: number;
  totalStops: number;
}

