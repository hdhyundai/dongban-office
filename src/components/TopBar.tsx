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
}[] = [
  { id: 'before', label: '리모델링 전', activeClass: 'bg-amber-500 text-slate-950 shadow-sm' },
  { id: 'plan1', label: '1안 · 표준(화이트)', activeClass: 'bg-slate-100 text-slate-950 shadow-sm' },
  { id: 'plan2', label: '2안 · 최대오피스', activeClass: 'bg-sky-400 text-slate-950 shadow-sm' },
  { id: 'plan3', label: '3안 · 네이버 1784', activeClass: 'bg-emerald-500 text-slate-950 shadow-sm' },
  { id: 'plan4', label: '4안 · 삼성 R&D', activeClass: 'bg-blue-500 text-white shadow-sm' },
  { id: 'plan5', label: '5안 · 부티크 라운지', activeClass: 'bg-amber-400 text-slate-950 shadow-sm' },
  { id: 'plan6', label: '6안 · 마리타임', activeClass: 'bg-cyan-400 text-slate-950 shadow-sm' },
  { id: 'plan7', label: '7안 · 자펜디 젠', activeClass: 'bg-stone-300 text-slate-950 shadow-sm' },
  { id: 'plan8', label: '8안 · 로프트 브릭', activeClass: 'bg-orange-400 text-slate-950 shadow-sm' },
];

export const TopBar: React.FC<TopBarProps> = ({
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
        <div className="pointer-events-auto flex items-baseline gap-3 px-3.5 py-2 rounded-xl bg-[#0b1120]/94 border border-slate-700/70 shadow-lg min-w-0">
          <h1 className="text-sm font-bold tracking-tight text-slate-50 whitespace-nowrap shrink-0">
            HD현대삼호 3D 리모델링 시뮬레이터
          </h1>
          <span className="hidden 2xl:inline text-xs text-slate-400 font-mono tabular-nums whitespace-nowrap">
            {BUILDING_SPEC.widthX.toFixed(1)}×{BUILDING_SPEC.lengthZ.toFixed(1)}m · {BUILDING_SPEC.totalSqm}㎡ ({BUILDING_SPEC.totalPy}평) · 층고 {BUILDING_SPEC.ceilingY.toFixed(1)}m
          </span>
        </div>

        {/* Right: 6-Mode Switcher + 1.65m Walk Mode + Grid & Overview */}
        <div className="pointer-events-auto flex items-center gap-1.5 p-1 rounded-xl bg-[#0b1120]/94 border border-slate-700/70 shadow-lg shrink-0 max-w-full overflow-x-auto">
          <div className="flex items-center gap-1 bg-slate-900/90 p-0.5 rounded-lg">
            {MODE_BUTTONS.map((btn) => {
              const isActive = mode === btn.id;
              return (
                <button
                  key={btn.id}
                  type="button"
                  onClick={() => onModeChange(btn.id)}
                  className={`px-2.5 py-1.5 rounded-md text-xs font-semibold transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                    isActive
                      ? btn.activeClass
                      : 'text-slate-300 hover:text-white hover:bg-slate-800'
                  }`}
                >
                  {btn.label}
                </button>
              );
            })}
          </div>

          <div className="w-px h-5 bg-slate-700/80 mx-0.5 shrink-0" />

          <button
            type="button"
            onClick={onToggleWalkMode}
            title="1.65m 1인칭 워킹뷰 자동투어 시작 / 종료 (1F·2F 전 구역 순차 관람)"
            className={`flex items-center gap-1.5 px-2.5 py-1.5 rounded-lg text-xs font-semibold transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
              walkMode
                ? 'bg-emerald-500 text-slate-950 shadow-sm'
                : 'bg-emerald-500/15 text-emerald-300 hover:bg-emerald-500/25 border border-emerald-500/35'
            }`}
          >
            <Footprints className="w-3.5 h-3.5" />
            <span>1.65m 워킹뷰</span>
          </button>

          <button
            type="button"
            onClick={onToggleGrid}
            title="1m 건축 실측 그리드 토글"
            className={`flex items-center gap-1.5 px-2.5 py-1.5 rounded-lg text-xs font-semibold transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
              showGrid
                ? 'bg-sky-500 text-slate-950'
                : 'text-slate-300 hover:text-white hover:bg-slate-800'
            }`}
          >
            <Grid3X3 className="w-3.5 h-3.5" />
            <span className="hidden md:inline">1m 그리드</span>
          </button>

          <button
            type="button"
            onClick={onResetCamera}
            title="전체 조감도로 카메라 초기화"
            className="flex items-center gap-1 px-2.5 py-1.5 rounded-lg text-xs font-semibold text-slate-300 hover:text-white hover:bg-slate-800 transition-colors whitespace-nowrap shrink-0 cursor-pointer"
          >
            <RotateCcw className="w-3.5 h-3.5" />
            <span className="hidden md:inline">조감도</span>
          </button>
        </div>
      </div>

      {/* Slim Secondary Strip: Real-Time Meeting Room Naming Theme Switcher (Remodeling Plans) */}
      {mode !== 'before' && (
        <div className="flex items-center justify-between gap-2">
          <div className="pointer-events-auto inline-flex items-center gap-1.5 px-2.5 py-1 rounded-xl bg-[#0b1120]/94 border border-slate-700/70 shadow-md max-w-full overflow-x-auto">
            <span className="flex items-center gap-1 text-[11px] font-semibold text-amber-300 whitespace-nowrap shrink-0 pr-1">
              <Sparkles className="w-3 h-3" />
              <span>공간 네이밍 (8종)</span>
            </span>
            <div className="flex items-center gap-1 bg-slate-900/90 p-0.5 rounded-lg">
              {NAMING_THEME_OPTIONS.map((opt) => {
                const active = namingTheme === opt.id;
                return (
                  <button
                    key={opt.id}
                    type="button"
                    title={opt.subtitle}
                    onClick={() => onNamingThemeChange(opt.id)}
                    className={`px-2 py-1 rounded-md text-[11px] font-semibold transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                      active
                        ? 'bg-amber-400 text-slate-950 shadow-sm'
                        : 'text-slate-300 hover:text-white hover:bg-slate-800'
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
};
