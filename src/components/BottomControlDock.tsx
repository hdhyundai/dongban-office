import React, { useState } from 'react';
import {
  Camera,
  ChevronDown,
  ChevronLeft,
  ChevronRight,
  ChevronUp,
  Eye,
  Footprints,
  GitCompareArrows,
  Layers,
  Map as MapIcon,
  Pause,
  Play,
  ShieldCheck,
  Sparkles,
  TableProperties,
} from 'lucide-react';
import {
  CAM_PRESETS,
  NAMING_THEME_OPTIONS,
  PLAN_SUMMARIES,
  ROOM_NAMING_THEMES,
  SQM_TO_PY,
  formatArea,
  getRoomsForModeAndTheme,
} from '../data/floorPlanData';
import { PLAN_INTERIOR_PALETTES } from '../three/remodelBuilders';
import type {
  CameraPose,
  DisplayOptions,
  DockTab,
  MezzanineConfig,
  MezzanineLayout,
  NamingTheme,
  RoomZone,
  SceneMode,
  WingZone,
} from '../types/simulator';
import { MinimapCanvas } from './MinimapCanvas';

interface BottomControlDockProps {
  expanded: boolean;
  activeTab: DockTab;
  mode: SceneMode;
  namingTheme: NamingTheme;
  walkMode: boolean;
  autoTour: boolean;
  tourSpeed: number;
  mezzanine: MezzanineConfig;
  display: DisplayOptions;
  pose: CameraPose;
  selectedRoomId: string | null;
  activePresetId: string | null;
  onToggleExpanded: () => void;
  onTabChange: (tab: DockTab) => void;
  onModeChange: (mode: SceneMode) => void;
  onNamingThemeChange: (theme: NamingTheme) => void;
  onToggleWalkMode: () => void;
  onToggleAutoTour: () => void;
  onTourSpeedChange: (speed: number) => void;
  onStepTourStop: (direction: 1 | -1) => void;
  onSelectPreset: (presetId: string) => void;
  onMezzanineChange: (next: MezzanineConfig) => void;
  onDisplayChange: (patch: Partial<DisplayOptions>) => void;
  onSelectRoom: (room: RoomZone) => void;
  onNavigateMinimap: (x: number, z: number, hitRoom: RoomZone | null) => void;
}

const PLAN_IDS: Exclude<SceneMode, 'before'>[] = [
  'plan1',
  'plan2',
  'plan3',
  'plan4',
  'plan5',
  'plan6',
  'plan7',
  'plan8',
];

function hexToCss(hex: number): string {
  return `#${hex.toString(16).padStart(6, '0')}`;
}

export const BottomControlDock: React.FC<BottomControlDockProps> = React.memo(({
  expanded,
  activeTab,
  mode,
  namingTheme,
  walkMode,
  autoTour,
  tourSpeed,
  mezzanine,
  display,
  pose,
  selectedRoomId,
  activePresetId,
  onToggleExpanded,
  onTabChange,
  onModeChange,
  onNamingThemeChange,
  onToggleWalkMode,
  onToggleAutoTour,
  onTourSpeedChange,
  onStepTourStop,
  onSelectPreset,
  onMezzanineChange,
  onDisplayChange,
  onSelectRoom,
  onNavigateMinimap,
}) => {
  const [wingFilter, setWingFilter] = useState<'all' | WingZone>('all');

  const activeRooms = getRoomsForModeAndTheme(mode, namingTheme);
  const activePlanKey: Exclude<SceneMode, 'before'> = mode === 'before' ? 'plan1' : mode;
  const activeAnchors = PLAN_SUMMARIES[activePlanKey].mezzanineAnchors;
  const currentThemeNames = ROOM_NAMING_THEMES[namingTheme];

  const maxSharedW = Math.min(...activeAnchors.map((a) => a.maxW));
  const maxSharedL = Math.max(...activeAnchors.map((a) => a.maxL));
  const clampedW = Math.min(mezzanine.w, maxSharedW);
  const clampedL = Math.min(mezzanine.l, maxSharedL);
  const h2 = Math.max(0, 4.0 - mezzanine.slab - mezzanine.h1);
  const totalMezSqm = activeAnchors.reduce(
    (acc, a) => acc + Math.min(mezzanine.w, a.maxW) * Math.min(mezzanine.l, a.maxL),
    0
  );
  const totalMezPy = totalMezSqm * SQM_TO_PY;
  const isCodeExtension = h2 > 1.5;

  const filteredRooms =
    wingFilter === 'all' ? activeRooms : activeRooms.filter((r) => r.wing === wingFilter);

  const topCount = activeRooms.filter((r) => r.wing === 'top').length;
  const bottomCount = activeRooms.filter((r) => r.wing === 'bottom').length;
  const centerCount = activeRooms.filter((r) => r.wing === 'center').length;

  const tabs: { id: DockTab; label: string; icon: React.ComponentType<{ className?: string }> }[] = [
    { id: 'compare', label: '1~8안 비교·컬러', icon: GitCompareArrows },
    { id: 'mezzanine', label: '2F 복층 (카페·캐비넷)', icon: Layers },
    { id: 'camera', label: '카메라·워킹뷰', icon: Camera },
    { id: 'minimap', label: '2D 실측 평면도', icon: MapIcon },
    { id: 'rooms', label: `구역 면적표 (${activeRooms.length})`, icon: TableProperties },
    { id: 'display', label: '표시 옵션', icon: Eye },
  ];

  const handleLayoutSwitch = (layout: MezzanineLayout) => {
    onMezzanineChange({
      ...mezzanine,
      layout,
      h1: layout === 'A' ? 2.42 : 2.38,
    });
  };

  return (
    <div className="pointer-events-none fixed bottom-3 left-1/2 -translate-x-1/2 z-30 w-[min(1080px,96vw)] flex flex-col items-center">
      {/* Collapse / Expand Handle */}
      <button
        type="button"
        onClick={onToggleExpanded}
        className="pointer-events-auto mb-1.5 flex items-center gap-1.5 px-3.5 py-1 rounded-lg bg-[#0b1120]/95 hover:bg-slate-800 border border-slate-700/80 text-xs font-semibold text-slate-200 shadow-lg transition-colors cursor-pointer"
      >
        {expanded ? (
          <>
            <ChevronDown className="w-3.5 h-3.5 text-emerald-400" />
            <span>컨트롤 접기 (H)</span>
          </>
        ) : (
          <>
            <ChevronUp className="w-3.5 h-3.5 text-emerald-400" />
            <span>1~8안 비교·컬러 및 시뮬레이터 컨트롤 펼치기 (H)</span>
          </>
        )}
      </button>

      {/* Unified Collapsible Bottom Control Dock */}
      {expanded && (
        <section
          aria-label="3D 리모델링 시뮬레이터 컨트롤"
          className="pointer-events-auto w-full rounded-2xl bg-[#0b1120]/95 border border-slate-700/80 shadow-2xl overflow-hidden"
        >
          {/* Tab Bar */}
          <div className="flex items-center justify-between gap-2 px-3 py-2 border-b border-slate-800 bg-slate-900/70 overflow-x-auto">
            <div className="flex items-center gap-1">
              {tabs.map((tab) => {
                const Icon = tab.icon;
                const active = activeTab === tab.id;
                return (
                  <button
                    key={tab.id}
                    type="button"
                    onClick={() => onTabChange(tab.id)}
                    className={`flex items-center gap-1.5 px-2.5 py-1.5 rounded-lg text-xs font-semibold transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                      active
                        ? 'bg-emerald-500/20 text-emerald-300 border border-emerald-500/40'
                        : 'text-slate-300 hover:text-white hover:bg-slate-800 border border-transparent'
                    }`}
                  >
                    <Icon className="w-3.5 h-3.5" />
                    <span>{tab.label}</span>
                  </button>
                );
              })}
            </div>

            <div className="hidden lg:flex items-center gap-2 text-[11px] text-slate-400 whitespace-nowrap shrink-0 pr-1">
              <span>좌드래그 회전</span>
              <span aria-hidden="true">·</span>
              <span>우드래그 이동</span>
              <span aria-hidden="true">·</span>
              <span>휠 줌</span>
              <span aria-hidden="true">·</span>
              <span>WASD/QE 보행</span>
            </div>
          </div>

          {/* Tab Panel Content */}
          <div className="p-3.5">
            {/* 0. PLAN 1 ~ 8 COMPARISON MATRIX + INTERIOR FINISH PALETTES */}
            {activeTab === 'compare' && (
              <div className="space-y-2.5">
                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-2">
                  {PLAN_IDS.map((pid) => {
                    const info = PLAN_SUMMARIES[pid];
                    const palette = PLAN_INTERIOR_PALETTES[pid];
                    const isSelected = mode === pid;
                    const accentStyles: Record<
                      Exclude<SceneMode, 'before'>,
                      { active: string; idle: string; title: string }
                    > = {
                      plan1: {
                        active: 'border-slate-300 bg-slate-200/12',
                        idle: 'border-slate-800 hover:border-slate-400/50 bg-slate-900/75',
                        title: 'text-slate-100',
                      },
                      plan2: {
                        active: 'border-teal-400 bg-teal-500/12',
                        idle: 'border-slate-800 hover:border-teal-500/50 bg-slate-900/75',
                        title: 'text-teal-300',
                      },
                      plan3: {
                        active: 'border-emerald-400 bg-emerald-500/12',
                        idle: 'border-slate-800 hover:border-emerald-500/50 bg-slate-900/75',
                        title: 'text-emerald-300',
                      },
                      plan4: {
                        active: 'border-blue-400 bg-blue-500/12',
                        idle: 'border-slate-800 hover:border-blue-500/50 bg-slate-900/75',
                        title: 'text-blue-300',
                      },
                      plan5: {
                        active: 'border-amber-400 bg-amber-500/12',
                        idle: 'border-slate-800 hover:border-amber-500/50 bg-slate-900/75',
                        title: 'text-amber-300',
                      },
                      plan6: {
                        active: 'border-cyan-400 bg-cyan-500/12',
                        idle: 'border-slate-800 hover:border-cyan-500/50 bg-slate-900/75',
                        title: 'text-cyan-300',
                      },
                      plan7: {
                        active: 'border-stone-300 bg-stone-300/12',
                        idle: 'border-slate-800 hover:border-stone-400/50 bg-slate-900/75',
                        title: 'text-stone-200',
                      },
                      plan8: {
                        active: 'border-orange-400 bg-orange-500/12',
                        idle: 'border-slate-800 hover:border-orange-500/50 bg-slate-900/75',
                        title: 'text-orange-300',
                      },
                    };
                    const st = accentStyles[pid];

                    return (
                      <button
                        key={pid}
                        type="button"
                        onClick={() => onModeChange(pid)}
                        className={`text-left p-2.5 rounded-xl border transition-colors cursor-pointer space-y-1.5 ${
                          isSelected ? st.active : st.idle
                        }`}
                      >
                        <div className="flex items-center justify-between gap-1">
                          <span className={`text-[11.5px] font-bold truncate ${st.title}`}>
                            {info.shortTitle}
                          </span>
                          {isSelected && (
                            <span className="text-[10px] font-semibold text-white shrink-0">선택</span>
                          )}
                        </div>

                        {/* Per-plan interior wallpaper / wainscot / molding / partition swatch strip */}
                        <div className="flex items-center gap-1.5 pt-0.5">
                          <div className="flex items-center gap-0.5 shrink-0" aria-hidden="true">
                            <span
                              className="w-2.5 h-2.5 rounded-xs border border-slate-500/70"
                              style={{ backgroundColor: hexToCss(palette.upperWallHex) }}
                              title="상부 도배·도색"
                            />
                            <span
                              className="w-2.5 h-2.5 rounded-xs border border-slate-500/70"
                              style={{ backgroundColor: hexToCss(palette.lowerWainscotHex) }}
                              title="하부 웨인스코팅"
                            />
                            <span
                              className="w-2.5 h-2.5 rounded-xs border border-slate-500/70"
                              style={{ backgroundColor: hexToCss(palette.moldingTrimHex) }}
                              title="몰딩 포인트"
                            />
                            <span
                              className="w-2.5 h-2.5 rounded-xs border border-slate-500/70"
                              style={{ backgroundColor: hexToCss(palette.dongbanFeltHex) }}
                              title="오피스 파티션"
                            />
                          </div>
                          <span className="text-[10px] font-semibold text-slate-200 truncate">
                            {palette.paletteName}
                          </span>
                        </div>

                        <div className="text-[10px] text-slate-400 leading-snug space-y-0.5 pt-1 border-t border-slate-800/80">
                          <div className="text-slate-300 line-clamp-1">· {info.plumbingNote}</div>
                          <div className="line-clamp-1">· {palette.finishSummary}</div>
                        </div>
                      </button>
                    );
                  })}
                </div>

                {/* Common Architectural Rules + Live Naming Theme Summary */}
                <div className="flex flex-wrap items-center justify-between gap-2 px-3 py-2 rounded-lg bg-slate-900/80 border border-slate-800 text-[11px]">
                  <div className="flex items-center gap-1.5 text-slate-300 min-w-0">
                    <ShieldCheck className="w-3.5 h-3.5 text-amber-400 shrink-0" />
                    <span className="truncate">
                      건축 구성:{' '}
                      <strong className="text-amber-300 font-semibold">1~8안 (강남 프라임·여의도 파크원·분당 네이버1784·삼성R&amp;D·카카오아지트·HD현대GRC·용산 아모레·성수 로프트)</strong> ·{' '}
                      <strong className="text-emerald-300 font-semibold">공간 네이밍 8종 × 8개 구역 일괄 전환</strong>
                    </span>
                  </div>
                  <button
                    type="button"
                    onClick={() => onModeChange(mode === 'before' ? 'plan1' : 'before')}
                    className="px-2.5 py-1 rounded-md bg-amber-500/20 hover:bg-amber-500/30 text-amber-300 font-semibold transition-colors whitespace-nowrap cursor-pointer shrink-0"
                  >
                    {mode === 'before' ? '1안 리모델링 보기' : '리모델링 전(현재)과 비교'}
                  </button>
                </div>
              </div>
            )}

            {/* 1. CAMERA PRESETS & 2.5m WALKTHROUGH LAUNCHER */}
            {activeTab === 'camera' && (
              <div className="space-y-2.5">
                <div className="flex flex-wrap items-center justify-between gap-2 px-3 py-2 rounded-xl bg-slate-900/90 border border-emerald-500/30">
                  <div className="flex items-center gap-2 text-xs text-slate-200">
                    <Footprints className="w-4 h-4 text-emerald-400 shrink-0" />
                    <span className="font-semibold">2.5m 기본뷰 워킹뷰 &amp; 자동 투어</span>
                    <span className="hidden md:inline text-[11px] text-slate-400">
                      — 복도를 걸으며 좌우·앞뒤로 오피스 컬러·몰딩·비품을 직접 살필 수 있습니다.
                    </span>
                  </div>
                  <div className="flex flex-wrap items-center gap-1.5">
                    <button
                      type="button"
                      onClick={onToggleWalkMode}
                      className={`flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-semibold transition-colors cursor-pointer ${
                        walkMode
                          ? 'bg-emerald-500 text-slate-950'
                          : 'bg-emerald-500/20 hover:bg-emerald-500/30 text-emerald-300 border border-emerald-500/40'
                      }`}
                    >
                      <Footprints className="w-3.5 h-3.5" />
                      <span>{walkMode ? '워킹뷰 종료' : '2.5m 보행 시작'}</span>
                    </button>
                    <button
                      type="button"
                      onClick={onToggleAutoTour}
                      className={`flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-semibold transition-colors cursor-pointer ${
                        autoTour
                          ? 'bg-amber-500 text-slate-950'
                          : 'bg-slate-800 hover:bg-slate-700 text-slate-100 border border-slate-700'
                      }`}
                    >
                      {autoTour ? <Pause className="w-3.5 h-3.5" /> : <Play className="w-3.5 h-3.5" />}
                      <span>{autoTour ? '자동투어 정지' : '자동투어 재생'}</span>
                    </button>
                    <button
                      type="button"
                      onClick={() => onStepTourStop(-1)}
                      className="flex items-center gap-0.5 px-2.5 py-1.5 rounded-lg text-xs font-semibold bg-slate-800 hover:bg-slate-700 text-slate-100 border border-slate-700 transition-colors cursor-pointer"
                    >
                      <ChevronLeft className="w-3.5 h-3.5" />
                      <span>이전</span>
                    </button>
                    <button
                      type="button"
                      onClick={() => onStepTourStop(1)}
                      className="flex items-center gap-0.5 px-2.5 py-1.5 rounded-lg text-xs font-bold bg-emerald-500 hover:bg-emerald-400 text-slate-950 border border-emerald-200/70 transition-colors cursor-pointer"
                    >
                      <span>다음 보기</span>
                      <ChevronRight className="w-3.5 h-3.5" />
                    </button>
                    <div className="flex items-center gap-1 bg-slate-950/90 p-1 rounded-lg border border-slate-700/80">
                      <span className="text-[10.5px] font-semibold text-slate-400 px-1.5">속도</span>
                      {[0.6, 0.8, 1.0, 1.2, 1.5, 2.0].map((sp) => {
                        const activeSp = Math.abs(tourSpeed - sp) < 0.02;
                        return (
                          <button
                            key={sp}
                            type="button"
                            onClick={() => onTourSpeedChange(sp)}
                            className={`px-1.5 py-0.5 rounded text-[11px] font-bold transition-colors cursor-pointer border ${
                              activeSp
                                ? 'bg-amber-400 text-slate-950 border-white/80'
                                : 'bg-slate-800 text-slate-300 border-slate-700 hover:text-white hover:bg-slate-700'
                            }`}
                          >
                            {sp}x
                          </button>
                        );
                      })}
                    </div>
                  </div>
                </div>

                <div className="grid grid-cols-2 sm:grid-cols-5 gap-2">
                  {CAM_PRESETS.map((preset) => {
                    const isActive = !walkMode && activePresetId === preset.id;
                    return (
                      <button
                        key={preset.id}
                        type="button"
                        onClick={() => onSelectPreset(preset.id)}
                        className={`px-3 py-2 rounded-lg text-left text-xs font-semibold transition-colors truncate cursor-pointer border ${
                          isActive
                            ? 'bg-emerald-500/20 border-emerald-400/50 text-emerald-200'
                            : 'bg-slate-900/80 border-slate-800 text-slate-200 hover:bg-slate-800 hover:border-slate-700'
                        }`}
                      >
                        {preset.label}
                      </button>
                    );
                  })}
                </div>
              </div>
            )}

            {/* 2. PARTIAL CORNER MEZZANINE REAL-TIME SIMULATOR */}
            {activeTab === 'mezzanine' && (
              <div className="grid grid-cols-1 md:grid-cols-12 gap-4 items-center">
                <div className="md:col-span-4 space-y-2">
                  <div className="flex items-baseline justify-between gap-2">
                    <span className="text-xs font-semibold text-slate-200 truncate">
                      2F 복층 카페 + 끝단 2F 공용 캐비넷실 ({activeAnchors.length}개소)
                    </span>
                    <span className="font-mono text-xs font-semibold text-emerald-400 tabular-nums shrink-0">
                      +{totalMezSqm.toFixed(1)}㎡ (+{totalMezPy.toFixed(1)}평)
                    </span>
                  </div>

                  <div className="grid grid-cols-2 gap-1.5 bg-slate-900 p-1 rounded-lg border border-slate-800">
                    <button
                      type="button"
                      onClick={() => handleLayoutSwitch('A')}
                      className={`py-2 px-2 rounded-md text-xs font-semibold transition-colors cursor-pointer ${
                        mezzanine.layout === 'A'
                          ? 'bg-emerald-500 text-slate-950'
                          : 'text-slate-300 hover:bg-slate-800'
                      }`}
                    >
                      <div>오픈 브레인스토밍형 (추천)</div>
                      <div className="text-[10px] font-normal opacity-85 mt-0.5">
                        2F 개방 창의·아이디어존 · 1F 카페
                      </div>
                    </button>
                    <button
                      type="button"
                      onClick={() => handleLayoutSwitch('B')}
                      className={`py-2 px-2 rounded-md text-xs font-semibold transition-colors cursor-pointer ${
                        mezzanine.layout === 'B'
                          ? 'bg-emerald-500 text-slate-950'
                          : 'text-slate-300 hover:bg-slate-800'
                      }`}
                    >
                      <div>집중 몰입 부스형</div>
                      <div className="text-[10px] font-normal opacity-85 mt-0.5">
                        2F 우드칸막이 창의부스 · 1F 카페
                      </div>
                    </button>
                  </div>

                  <div className="flex items-center justify-between text-[11px] text-slate-400">
                    <span>
                      2층 유효고:{' '}
                      <strong className="font-mono text-slate-100 tabular-nums">
                        {h2.toFixed(2)}m
                      </strong>
                    </span>
                    <span
                      className={`font-semibold ${
                        isCodeExtension ? 'text-amber-300' : 'text-emerald-300'
                      }`}
                    >
                      {isCodeExtension
                        ? '1.5m 초과 (영암군청 증축검토)'
                        : '1.5m 이하 (다락 적합 · 소방보완)'}
                    </span>
                  </div>
                </div>

                <div className="md:col-span-5 space-y-2.5">
                  <div>
                    <div className="flex justify-between text-xs mb-1">
                      <span className="text-slate-300">1층 카페·캐비넷실 유효 층고 (H1)</span>
                      <span className="font-mono font-semibold text-white tabular-nums">
                        {mezzanine.h1.toFixed(2)}m
                      </span>
                    </div>
                    <input
                      type="range"
                      min={2.15}
                      max={2.55}
                      step={0.01}
                      value={mezzanine.h1}
                      onChange={(e) =>
                        onMezzanineChange({ ...mezzanine, h1: parseFloat(e.target.value) })
                      }
                      className="sim-slider"
                    />
                  </div>

                  <div className="grid grid-cols-2 gap-3">
                    <div>
                      <div className="flex justify-between text-xs mb-1">
                        <span className="text-slate-300">복층 길이 (Z)</span>
                        <span className="font-mono font-semibold text-white tabular-nums">
                          {clampedL.toFixed(1)}m
                        </span>
                      </div>
                      <input
                        type="range"
                        min={3.4}
                        max={maxSharedL}
                        step={0.1}
                        value={clampedL}
                        onChange={(e) =>
                          onMezzanineChange({ ...mezzanine, l: parseFloat(e.target.value) })
                        }
                        className="sim-slider"
                      />
                    </div>
                    <div>
                      <div className="flex justify-between text-xs mb-1">
                        <span className="text-slate-300">복층 폭 (X)</span>
                        <span className="font-mono font-semibold text-white tabular-nums">
                          {clampedW.toFixed(1)}m
                        </span>
                      </div>
                      <input
                        type="range"
                        min={3.8}
                        max={maxSharedW}
                        step={0.1}
                        value={clampedW}
                        onChange={(e) =>
                          onMezzanineChange({ ...mezzanine, w: parseFloat(e.target.value) })
                        }
                        className="sim-slider"
                      />
                    </div>
                  </div>
                </div>

                <div className="md:col-span-3 flex flex-col gap-2">
                  <label className="flex items-center justify-between px-3 py-2 rounded-lg bg-slate-900 border border-slate-800 hover:border-indigo-500/50 cursor-pointer text-xs">
                    <span className="font-semibold text-indigo-200">X-Ray 철골 투시</span>
                    <input
                      type="checkbox"
                      checked={display.xray}
                      onChange={(e) => onDisplayChange({ xray: e.target.checked })}
                      className="accent-indigo-400 w-4 h-4 cursor-pointer"
                    />
                  </label>
                  <button
                    type="button"
                    onClick={() => {
                      if (mode === 'before') onModeChange('plan1');
                      onSelectPreset('mezzanine');
                    }}
                    className="w-full px-3 py-2 rounded-lg bg-slate-800 hover:bg-slate-700 text-xs font-semibold text-slate-100 transition-colors cursor-pointer"
                  >
                    2F 복층 카페로 시점 이동
                  </button>
                </div>
              </div>
            )}

            {/* 3. INTERACTIVE 2D MINIMAP */}
            {activeTab === 'minimap' && (
              <div className="flex flex-col sm:flex-row items-center gap-4">
                <div className="flex-1 w-full">
                  <MinimapCanvas
                    pose={pose}
                    mode={mode}
                    namingTheme={namingTheme}
                    mezzanine={mezzanine}
                    selectedRoomId={selectedRoomId}
                    walkMode={walkMode}
                    onNavigatePoint={onNavigateMinimap}
                  />
                </div>
                <div className="sm:w-56 shrink-0 text-xs text-slate-300 space-y-2 border-t sm:border-t-0 sm:border-l border-slate-800 pt-2.5 sm:pt-0 sm:pl-4">
                  <div className="font-semibold text-slate-100">평면도 조작 안내</div>
                  <p className="text-[11px] text-slate-400 leading-relaxed">
                    {walkMode
                      ? '워킹뷰 중 평면도를 클릭하면 해당 좌표로 즉시 눈높이 보행 이동합니다.'
                      : '평면도 위 구역을 클릭하면 3D 카메라가 해당 위치로 이동하며 구역 상세 스펙을 표시합니다.'}
                  </p>
                  <div className="text-[11px] font-mono text-slate-400 tabular-nums pt-1 border-t border-slate-800/80">
                    시점: X {pose.posX.toFixed(1)} · Y {pose.posY.toFixed(2)} · Z {pose.posZ.toFixed(1)}m
                  </div>
                </div>
              </div>
            )}

            {/* 4. DYNAMIC ZONE AREA INVENTORY TABLE + NAMING THEME PREVIEW */}
            {activeTab === 'rooms' && (
              <div className="space-y-2">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <div className="flex items-center gap-1 bg-slate-900 p-0.5 rounded-lg border border-slate-800">
                    {(
                      [
                        { id: 'all', label: `전체 (${activeRooms.length})` },
                        { id: 'top', label: `상단열 -X (${topCount})` },
                        { id: 'bottom', label: `하단열 +X (${bottomCount})` },
                        { id: 'center', label: `중앙 끝단 (${centerCount})` },
                      ] as const
                    ).map((f) => (
                      <button
                        key={f.id}
                        type="button"
                        onClick={() => setWingFilter(f.id)}
                        className={`px-2.5 py-1 rounded-md text-[11px] font-semibold transition-colors whitespace-nowrap cursor-pointer ${
                          wingFilter === f.id
                            ? 'bg-slate-700 text-white'
                            : 'text-slate-400 hover:text-slate-200'
                        }`}
                      >
                        {f.label}
                      </button>
                    ))}
                  </div>

                  {mode !== 'before' && (
                    <div className="flex items-center gap-1.5 text-[11px] text-amber-300 min-w-0">
                      <Sparkles className="w-3.5 h-3.5 shrink-0" />
                      <span className="truncate max-w-[540px]">
                        적용 네이밍: {currentThemeNames.grand.short} · {currentThemeNames.medium.short} · {currentThemeNames.external.short} · {currentThemeNames.union.short} · {currentThemeNames.idcard.short} · {currentThemeNames.cafeLoft.short}
                      </span>
                    </div>
                  )}
                </div>

                <div className="max-h-44 overflow-y-auto rounded-lg border border-slate-800">
                  <table className="w-full text-xs text-left border-collapse">
                    <thead className="bg-slate-900 text-slate-400 sticky top-0 text-[11px]">
                      <tr>
                        <th className="py-1.5 px-2.5 font-semibold">구역명</th>
                        <th className="py-1.5 px-2.5 font-semibold">치수 (Z×X)</th>
                        <th className="py-1.5 px-2.5 font-semibold text-right">면적 (㎡ / 평)</th>
                        <th className="py-1.5 px-2.5 font-semibold hidden md:table-cell">주요 구성</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-slate-800/80">
                      {filteredRooms.map((r) => {
                        const { sqm, py } = formatArea(r.w, r.d);
                        const isSelected = selectedRoomId === r.id;
                        return (
                          <tr
                            key={r.id}
                            onClick={() => onSelectRoom(r)}
                            className={`cursor-pointer transition-colors ${
                              isSelected
                                ? 'bg-emerald-500/20 text-white'
                                : 'hover:bg-slate-800/70 text-slate-200'
                            }`}
                          >
                            <td className="py-1.5 px-2.5 font-semibold whitespace-nowrap">
                              {r.name}
                            </td>
                            <td className="py-1.5 px-2.5 font-mono text-slate-300 tabular-nums whitespace-nowrap">
                              {r.w.toFixed(1)}×{r.d.toFixed(1)}m
                            </td>
                            <td className="py-1.5 px-2.5 font-mono text-right text-emerald-300 font-semibold tabular-nums whitespace-nowrap">
                              {sqm}㎡ ({py}평)
                            </td>
                            <td className="py-1.5 px-2.5 text-[11px] text-slate-400 truncate max-w-[300px] hidden md:table-cell">
                              {r.fix}
                            </td>
                          </tr>
                        );
                      })}
                    </tbody>
                  </table>
                </div>
              </div>
            )}

            {/* 5. DISPLAY OPTIONS & NAMING THEME MATRIX */}
            {activeTab === 'display' && (
              <div className="space-y-2.5">
                <div className="grid grid-cols-2 sm:grid-cols-4 gap-2.5">
                  <label className="flex items-center justify-between px-3 py-2.5 rounded-lg bg-slate-900 border border-slate-800 hover:border-slate-700 cursor-pointer text-xs">
                    <span className="font-semibold text-slate-200">3D 공간 라벨</span>
                    <input
                      type="checkbox"
                      checked={display.showLabels}
                      onChange={(e) => onDisplayChange({ showLabels: e.target.checked })}
                      className="accent-emerald-500 w-4 h-4 cursor-pointer"
                    />
                  </label>

                  <label className="flex items-center justify-between px-3 py-2.5 rounded-lg bg-slate-900 border border-slate-800 hover:border-slate-700 cursor-pointer text-xs">
                    <span className="font-semibold text-slate-200">1m 실측 그리드</span>
                    <input
                      type="checkbox"
                      checked={display.showGrid}
                      onChange={(e) => onDisplayChange({ showGrid: e.target.checked })}
                      className="accent-sky-500 w-4 h-4 cursor-pointer"
                    />
                  </label>

                  <label className="flex items-center justify-between px-3 py-2.5 rounded-lg bg-slate-900 border border-slate-800 hover:border-slate-700 cursor-pointer text-xs">
                    <span className="font-semibold text-slate-200">내벽 반투명 투시</span>
                    <input
                      type="checkbox"
                      checked={display.wallTransparent}
                      onChange={(e) => onDisplayChange({ wallTransparent: e.target.checked })}
                      className="accent-emerald-500 w-4 h-4 cursor-pointer"
                    />
                  </label>

                  <label className="flex items-center justify-between px-3 py-2.5 rounded-lg bg-slate-900 border border-slate-800 hover:border-indigo-500/50 cursor-pointer text-xs">
                    <span className="font-semibold text-indigo-200">X-Ray 철골 구조</span>
                    <input
                      type="checkbox"
                      checked={display.xray}
                      onChange={(e) => onDisplayChange({ xray: e.target.checked })}
                      className="accent-indigo-400 w-4 h-4 cursor-pointer"
                    />
                  </label>
                </div>

                {/* 8 Diverse Corporate Space Naming Themes Comparison Cards (4×2 Matrix) */}
                <div className="space-y-1.5">
                  <div className="flex items-center justify-between text-[11px] text-slate-400">
                    <span className="font-semibold text-amber-300">
                      공간 네이밍 테마 8종 (컨퍼런스룸 · 협의회/복지 · 출입안내 · 교섭장 · 카페 · 캐비넷 일괄 적용)
                    </span>
                  </div>
                  <div className="grid grid-cols-2 lg:grid-cols-4 gap-2 max-h-40 overflow-y-auto pr-0.5">
                    {NAMING_THEME_OPTIONS.map((opt) => {
                      const active = namingTheme === opt.id;
                      return (
                        <button
                          key={opt.id}
                          type="button"
                          onClick={() => onNamingThemeChange(opt.id)}
                          className={`text-left px-2.5 py-2 rounded-lg border transition-colors cursor-pointer ${
                            active
                              ? 'bg-amber-500/15 border-amber-400/70 text-amber-200'
                              : 'bg-slate-900/80 border-slate-800 text-slate-300 hover:bg-slate-800'
                          }`}
                        >
                          <div className="text-[11.5px] font-bold truncate">{opt.label}</div>
                          <div className="text-[10px] text-slate-400 truncate mt-0.5">
                            {opt.subtitle}
                          </div>
                        </button>
                      );
                    })}
                  </div>
                </div>
              </div>
            )}
          </div>
        </section>
      )}
    </div>
  );
});
