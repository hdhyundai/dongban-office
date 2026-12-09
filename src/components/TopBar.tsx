import React from 'react';
import { Footprints, Grid3X3, RotateCcw, Sparkles } from 'lucide-react';
import { BUILDING_SPEC, NAMING_THEME_OPTIONS } from '../data/floorPlanData';
import type { NamingTheme, SceneMode } from '../types/simulator';

interface TopBarProps {
  mode: SceneMode;
  namingTheme: NamingTheme;
  showGrid: boolean;
  walkMode: boolean;
  onModeChange: (mode: SceneMode) => void;
  onNamingThemeChange: (theme: NamingTheme) => void;
  onToggleWalkMode: () => void;
  onToggleGrid: () => void;
  onResetCamera: () => void;
}

const MODE_BUTTONS: {
  id: SceneMode;
  label: string;
  activeClass: string;
  idleClass: string;
}[] = [
  {
    id: 'before',
    label: '리모델링 전',
    activeClass: 'bg-amber-500 text-slate-950 border-white ring-1 ring-amber-200 shadow-sm',
    idleClass: 'bg-amber-950/55 text-amber-200 border-amber-500/60 hover:bg-amber-900/70 hover:border-amber-400',
  },
  {
    id: 'plan1',
    label: '1안 · 강남 프라임타워',
    activeClass: 'bg-slate-100 text-slate-950 border-white ring-1 ring-white/60 shadow-sm',
    idleClass: 'bg-slate-800/95 text-slate-200 border-slate-500/80 hover:bg-slate-700 hover:text-white hover:border-slate-300',
  },
  {
    id: 'plan2',
    label: '2안 · 여의도 파크원',
    activeClass: 'bg-teal-400 text-slate-950 border-white ring-1 ring-teal-200 shadow-sm',
    idleClass: 'bg-slate-800/95 text-slate-200 border-slate-500/80 hover:bg-slate-700 hover:text-white hover:border-teal-400/80',
  },
  {
    id: 'plan3',
    label: '3안 · 분당 네이버1784',
    activeClass: 'bg-emerald-500 text-slate-950 border-white ring-1 ring-emerald-200 shadow-sm',
    idleClass: 'bg-slate-800/95 text-slate-200 border-slate-500/80 hover:bg-slate-700 hover:text-white hover:border-emerald-400/80',
  },
  {
    id: 'plan4',
    label: '4안 · 수원·판교 삼성R&D',
    activeClass: 'bg-blue-500 text-white border-white ring-1 ring-blue-200 shadow-sm',
    idleClass: 'bg-slate-800/95 text-slate-200 border-slate-500/80 hover:bg-slate-700 hover:text-white hover:border-blue-400/80',
  },
  {
    id: 'plan5',
    label: '5안 · 판교 카카오아지트',
    activeClass: 'bg-amber-400 text-slate-950 border-white ring-1 ring-amber-200 shadow-sm',
    idleClass: 'bg-slate-800/95 text-slate-200 border-slate-500/80 hover:bg-slate-700 hover:text-white hover:border-amber-400/80',
  },
  {
    id: 'plan6',
    label: '6안 · 판교 HD현대GRC',
    activeClass: 'bg-cyan-400 text-slate-950 border-white ring-1 ring-cyan-200 shadow-sm',
    idleClass: 'bg-slate-800/95 text-slate-200 border-slate-500/80 hover:bg-slate-700 hover:text-white hover:border-cyan-400/80',
  },
  {
    id: 'plan7',
    label: '7안 · 용산 아모레본사',
    activeClass: 'bg-stone-300 text-slate-950 border-white ring-1 ring-stone-100 shadow-sm',
    idleClass: 'bg-slate-800/95 text-slate-200 border-slate-500/80 hover:bg-slate-700 hover:text-white hover:border-stone-300/80',
  },
  {
    id: 'plan8',
    label: '8안 · 성수 크리에이티브',
    activeClass: 'bg-orange-400 text-slate-950 border-white ring-1 ring-orange-200 shadow-sm',
    idleClass: 'bg-slate-800/95 text-slate-200 border-slate-500/80 hover:bg-slate-700 hover:text-white hover:border-orange-400/80',
  },
];

export const TopBar: React.FC<TopBarProps> = React.memo(({
  mode,
  namingTheme,
  showGrid,
  walkMode,
  onModeChange,
  onNamingThemeChange,
  onToggleWalkMode,
  onToggleGrid,
  onResetCamera,
}) => {
  return (
    <header className="pointer-events-none fixed top-0 inset-x-0 z-30 flex flex-col gap-2 px-4 py-3">
      <div className="flex items-center justify-between gap-3">
        {/* Left: Minimal Brand & Exact Building Spec */}
        <div className="pointer-events-auto flex items-baseline gap-3 px-3.5 py-2 rounded-xl bg-[#0b1120]/95 border border-slate-600/80 shadow-lg min-w-0">
          <h1 className="text-sm font-bold tracking-tight text-slate-50 whitespace-nowrap shrink-0">
            HD현대삼호 3D 리모델링 시뮬레이터
          </h1>
          <span className="hidden 2xl:inline text-xs text-slate-400 font-mono tabular-nums whitespace-nowrap">
            {BUILDING_SPEC.widthX.toFixed(1)}×{BUILDING_SPEC.lengthZ.toFixed(1)}m · {BUILDING_SPEC.totalSqm}㎡ ({BUILDING_SPEC.totalPy}평) · 층고 {BUILDING_SPEC.ceilingY.toFixed(1)}m
          </span>
        </div>

        {/* Right: 9-Mode Switcher + 2.5m Walk Mode + Grid & Overview */}
        <div className="pointer-events-auto flex items-center gap-1.5 p-1.5 rounded-xl bg-[#0b1120]/95 border border-slate-600/85 shadow-lg shrink-0 max-w-full overflow-x-auto">
          <div className="flex items-center gap-1.5 bg-slate-950/90 p-1 rounded-lg border border-slate-700/80">
            {MODE_BUTTONS.map((btn, idx) => {
              const isActive = mode === btn.id;
              return (
                <React.Fragment key={btn.id}>
                  <button
                    type="button"
                    onClick={() => onModeChange(btn.id)}
                    className={`px-2.5 py-1.5 rounded-md text-xs font-bold border transition-all whitespace-nowrap shrink-0 cursor-pointer ${
                      isActive ? btn.activeClass : btn.idleClass
                    }`}
                  >
                    {btn.label}
                  </button>
                  {idx === 0 && (
                    <div
                      aria-hidden="true"
                      className="w-0.5 h-5 bg-amber-400/70 mx-0.5 shrink-0 rounded-full"
                    />
                  )}
                </React.Fragment>
              );
            })}
          </div>

          <div className="w-px h-6 bg-slate-600/90 mx-0.5 shrink-0" />

          <button
            type="button"
            onClick={onToggleWalkMode}
            title="2.5m 기본뷰 워킹뷰 자동투어 시작 / 종료 (1F·2F 전 구역 순차 관람)"
            className={`flex items-center gap-1.5 px-2.5 py-1.5 rounded-lg text-xs font-bold border transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
              walkMode
                ? 'bg-emerald-500 text-slate-950 border-white shadow-sm'
                : 'bg-emerald-500/20 text-emerald-300 hover:bg-emerald-500/30 border-emerald-400/60'
            }`}
          >
            <Footprints className="w-3.5 h-3.5" />
            <span>2.5m 워킹뷰</span>
          </button>

          <button
            type="button"
            onClick={onToggleGrid}
            title="1m 건축 실측 그리드 토글"
            className={`flex items-center gap-1.5 px-2.5 py-1.5 rounded-lg text-xs font-bold border transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
              showGrid
                ? 'bg-sky-500 text-slate-950 border-white'
                : 'bg-slate-800/95 text-slate-200 border-slate-500/80 hover:text-white hover:bg-slate-700'
            }`}
          >
            <Grid3X3 className="w-3.5 h-3.5" />
            <span className="hidden md:inline">1m 그리드</span>
          </button>

          <button
            type="button"
            onClick={onResetCamera}
            title="전체 조감도로 카메라 초기화"
            className="flex items-center gap-1 px-2.5 py-1.5 rounded-lg text-xs font-bold bg-slate-800/95 text-slate-200 border border-slate-500/80 hover:text-white hover:bg-slate-700 transition-colors whitespace-nowrap shrink-0 cursor-pointer"
          >
            <RotateCcw className="w-3.5 h-3.5" />
            <span className="hidden md:inline">조감도</span>
          </button>
        </div>
      </div>

      {/* Slim Secondary Strip: Real-Time Meeting Room Naming Theme Switcher (Remodeling Plans) */}
      {mode !== 'before' && (
        <div className="flex items-center justify-between gap-2">
          <div className="pointer-events-auto inline-flex items-center gap-1.5 px-2.5 py-1.5 rounded-xl bg-[#0b1120]/95 border border-slate-600/85 shadow-md max-w-full overflow-x-auto">
            <span className="flex items-center gap-1 text-[11px] font-bold text-amber-300 whitespace-nowrap shrink-0 pr-1.5 border-r border-slate-600/80">
              <Sparkles className="w-3 h-3" />
              <span>공간 네이밍 (8종)</span>
            </span>
            <div className="flex items-center gap-1.5 bg-slate-950/90 p-1 rounded-lg border border-slate-700/80">
              {NAMING_THEME_OPTIONS.map((opt) => {
                const active = namingTheme === opt.id;
                return (
                  <button
                    key={opt.id}
                    type="button"
                    title={opt.subtitle}
                    onClick={() => onNamingThemeChange(opt.id)}
                    className={`px-2.5 py-1 rounded-md text-[11px] font-bold border transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                      active
                        ? 'bg-amber-400 text-slate-950 border-white ring-1 ring-amber-200 shadow-sm'
                        : 'bg-slate-800/95 text-slate-200 border-slate-500/80 hover:text-white hover:bg-slate-700 hover:border-amber-400/70'
                    }`}
                  >
                    {opt.label}
                  </button>
                );
              })}
            </div>
          </div>
        </div>
      )}
    </header>
  );
});
