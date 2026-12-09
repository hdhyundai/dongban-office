import React from 'react';
import {
  ArrowDown,
  ArrowLeft,
  ArrowRight,
  ArrowUp,
  ChevronLeft,
  ChevronRight,
  Eye,
  Footprints,
  Gauge,
  Pause,
  Play,
  RotateCcw,
  RotateCw,
  X,
} from 'lucide-react';
import type { TourStopInfo, WalkAction } from '../types/simulator';

interface WalkthroughOverlayProps {
  eyeHeight: number;
  autoTour: boolean;
  tourSpeed: number;
  tourCaption: string | null;
  tourStopInfo: TourStopInfo | null;
  dockExpanded: boolean;
  onWalkAction: (action: WalkAction, active: boolean) => void;
  onEyeHeightChange: (height: number) => void;
  onTourSpeedChange: (speed: number) => void;
  onToggleAutoTour: () => void;
  onStepTourStop: (direction: 1 | -1) => void;
  onExitWalkMode: () => void;
}

const EYE_PRESETS = [
  { label: '1.35m 착석', value: 1.35 },
  { label: '1.65m 보행', value: 1.65 },
  { label: '2.40m 기본뷰', value: 2.4 },
] as const;

const TOUR_SPEED_PRESETS = [
  { label: '0.6x', value: 0.6 },
  { label: '0.8x', value: 0.8 },
  { label: '1.0x', value: 1.0 },
  { label: '1.2x', value: 1.2 },
  { label: '1.5x', value: 1.5 },
  { label: '2.0x', value: 2.0 },
] as const;

interface HoldButtonProps {
  action: WalkAction;
  label: string;
  onWalkAction: (action: WalkAction, active: boolean) => void;
  children: React.ReactNode;
}

const HoldPadButton: React.FC<HoldButtonProps> = ({
  action,
  label,
  onWalkAction,
  children,
}) => {
  const stop = () => onWalkAction(action, false);
  return (
    <button
      type="button"
      aria-label={label}
      title={label}
      onPointerDown={(e) => {
        e.preventDefault();
        onWalkAction(action, true);
      }}
      onPointerUp={stop}
      onPointerLeave={stop}
      onPointerCancel={stop}
      onBlur={stop}
      className="flex items-center justify-center w-9 h-9 rounded-lg bg-slate-800 hover:bg-emerald-500/25 active:bg-emerald-500 active:text-slate-950 text-slate-100 border border-slate-700/90 transition-colors cursor-pointer select-none touch-none"
    >
      {children}
    </button>
  );
};

export const WalkthroughOverlay: React.FC<WalkthroughOverlayProps> = React.memo(({
  eyeHeight,
  autoTour,
  tourSpeed,
  tourCaption,
  tourStopInfo,
  dockExpanded,
  onWalkAction,
  onEyeHeightChange,
  onTourSpeedChange,
  onToggleAutoTour,
  onStepTourStop,
  onExitWalkMode,
}) => {
  const activeCaption = tourCaption ?? tourStopInfo?.currentTitle ?? null;

  return (
    <>
      {/* Bottom Tour Zone Caption & Instant Prev/Next Room Jump Bar */}
      {(activeCaption || tourStopInfo) && (
        <div
          className={`pointer-events-none fixed left-4 right-4 md:right-[320px] z-30 flex justify-center transition-all duration-200 ${
            dockExpanded ? 'bottom-[312px]' : 'bottom-14'
          }`}
        >
          <div className="pointer-events-auto px-2.5 py-2 rounded-xl bg-[#0f1c3f]/95 border border-sky-400/65 shadow-2xl flex items-center gap-2 max-w-full">
            <button
              type="button"
              onClick={() => onStepTourStop(-1)}
              title={tourStopInfo ? `이전 구역: ${tourStopInfo.prevTitle}` : '이전 구역 보기'}
              className="flex items-center gap-0.5 px-2.5 py-1.5 rounded-lg bg-slate-800/90 hover:bg-slate-700 text-slate-100 border border-slate-600/80 text-xs font-bold whitespace-nowrap shrink-0 transition-colors cursor-pointer"
            >
              <ChevronLeft className="w-3.5 h-3.5 shrink-0" />
              <span>이전</span>
            </button>

            <div className="flex items-center gap-2 min-w-0 px-1">
              <span
                className={`inline-flex items-center gap-1 px-2 py-0.5 rounded-md text-[11px] font-extrabold whitespace-nowrap shrink-0 ${
                  autoTour
                    ? 'bg-sky-400 text-slate-950'
                    : 'bg-slate-700 text-slate-100 border border-slate-500/70'
                }`}
              >
                <Footprints className="w-3 h-3 shrink-0" />
                <span>
                  {tourStopInfo
                    ? `${tourStopInfo.currentIndex + 1}/${tourStopInfo.totalStops}`
                    : autoTour
                      ? `투어 ${tourSpeed}x`
                      : '보행뷰'}
                </span>
              </span>
              {activeCaption && (
                <span className="text-xs font-semibold text-white truncate max-w-[34vw] md:max-w-[320px]">
                  {activeCaption}
                </span>
              )}
            </div>

            <button
              type="button"
              onClick={() => onStepTourStop(1)}
              title={tourStopInfo ? `다음 구역: ${tourStopInfo.nextTitle}` : '다음 구역 보기'}
              className="flex items-center gap-1 px-3 py-1.5 rounded-lg bg-emerald-500 hover:bg-emerald-400 active:bg-emerald-300 text-slate-950 border border-emerald-200/80 text-xs font-extrabold whitespace-nowrap shrink-0 shadow-md transition-colors cursor-pointer"
            >
              <span>
                다음 보기
                {tourStopInfo ? ` · ${tourStopInfo.nextTitle}` : ''}
              </span>
              <ChevronRight className="w-3.5 h-3.5 shrink-0" />
            </button>
          </div>
        </div>
      )}

      {/* Compact On-Screen 1st-Person Walking & 360° Look Controller Pad */}
      <aside
        aria-label="1인칭 보행 시점 조작 패드"
        className={`fixed right-4 z-30 w-[300px] rounded-2xl bg-[#0b1120]/95 border border-slate-700/85 shadow-2xl p-3 space-y-2.5 transition-all duration-200 ${
          dockExpanded ? 'bottom-[308px]' : 'bottom-14'
        }`}
      >
        {/* Header Bar */}
        <div className="flex items-center justify-between gap-2 pb-2 border-b border-slate-800">
          <div className="flex items-center gap-1.5 min-w-0">
            <Footprints className="w-4 h-4 text-emerald-400 shrink-0" />
            <span className="text-xs font-bold text-slate-50 truncate">
              1인칭 보행뷰 ({eyeHeight.toFixed(2)}m)
            </span>
          </div>
          <div className="flex items-center gap-1 shrink-0">
            <button
              type="button"
              onClick={onToggleAutoTour}
              className={`flex items-center gap-1 px-2 py-1 rounded-md text-[11px] font-semibold transition-colors cursor-pointer ${
                autoTour
                  ? 'bg-amber-500 text-slate-950'
                  : 'bg-emerald-500/20 text-emerald-300 hover:bg-emerald-500/30 border border-emerald-500/40'
              }`}
            >
              {autoTour ? <Pause className="w-3 h-3" /> : <Play className="w-3 h-3" />}
              <span>{autoTour ? '정지' : '자동투어'}</span>
            </button>
            <button
              type="button"
              onClick={onExitWalkMode}
              aria-label="워킹뷰 종료"
              title="워킹뷰 종료 (조감도 복귀)"
              className="p-1 rounded-md text-slate-400 hover:text-white hover:bg-slate-800 transition-colors cursor-pointer"
            >
              <X className="w-4 h-4" />
            </button>
          </div>
        </div>

        {/* Instant Prev / Next Room Jump Controls */}
        <div className="grid grid-cols-2 gap-1.5">
          <button
            type="button"
            onClick={() => onStepTourStop(-1)}
            title={tourStopInfo ? `이전 구역: ${tourStopInfo.prevTitle}` : '이전 구역 보기'}
            className="flex items-center justify-center gap-1 py-1.5 px-2 rounded-lg bg-slate-800/95 hover:bg-slate-700 text-slate-100 border border-slate-700 text-[11px] font-bold transition-colors cursor-pointer"
          >
            <ChevronLeft className="w-3.5 h-3.5 shrink-0" />
            <span className="truncate">이전 보기</span>
          </button>
          <button
            type="button"
            onClick={() => onStepTourStop(1)}
            title={tourStopInfo ? `다음 구역: ${tourStopInfo.nextTitle}` : '다음 구역 보기'}
            className="flex items-center justify-center gap-1 py-1.5 px-2 rounded-lg bg-emerald-500 hover:bg-emerald-400 text-slate-950 border border-emerald-200/70 text-[11px] font-extrabold transition-colors cursor-pointer"
          >
            <span className="truncate">다음 보기</span>
            <ChevronRight className="w-3.5 h-3.5 shrink-0" />
          </button>
        </div>

        {/* Auto-Tour Speed Control */}
        <div className="space-y-1">
          <div className="flex items-center justify-between text-[10.5px] font-semibold text-slate-300 px-0.5">
            <span className="flex items-center gap-1">
              <Gauge className="w-3.5 h-3.5 text-amber-400" />
              <span>자동투어 속도 조절</span>
            </span>
            <span className="font-mono text-amber-300">{tourSpeed}x</span>
          </div>
          <div className="grid grid-cols-6 gap-1 bg-slate-900 p-1 rounded-lg border border-slate-800">
            {TOUR_SPEED_PRESETS.map((sp) => {
              const active = Math.abs(tourSpeed - sp.value) < 0.02;
              return (
                <button
                  key={sp.value}
                  type="button"
                  onClick={() => onTourSpeedChange(sp.value)}
                  className={`py-1 rounded-md text-[10.5px] font-bold transition-colors cursor-pointer border ${
                    active
                      ? 'bg-amber-400 text-slate-950 border-white/80'
                      : 'bg-slate-800/75 text-slate-300 border-slate-700/80 hover:text-white hover:bg-slate-700'
                  }`}
                >
                  {sp.label}
                </button>
              );
            })}
          </div>
        </div>

        {/* Eye-Height Presets */}
        <div className="grid grid-cols-3 gap-1 bg-slate-900 p-1 rounded-lg border border-slate-800">
          {EYE_PRESETS.map((preset) => {
            const active = Math.abs(eyeHeight - preset.value) < 0.05;
            return (
              <button
                key={preset.value}
                type="button"
                onClick={() => onEyeHeightChange(preset.value)}
                className={`py-1 rounded-md text-[11px] font-semibold transition-colors cursor-pointer ${
                  active
                    ? 'bg-emerald-500 text-slate-950'
                    : 'text-slate-300 hover:text-white hover:bg-slate-800'
                }`}
              >
                {preset.label}
              </button>
            );
          })}
        </div>

        {/* Dual Hold Pads: Move (WASD) + Look (360° Head Turn) */}
        <div className="grid grid-cols-2 gap-3 pt-0.5">
          {/* Movement D-Pad */}
          <div className="flex flex-col items-center gap-1">
            <span className="text-[10.5px] font-semibold text-slate-400 mb-0.5">
              걸어 이동 (WASD)
            </span>
            <HoldPadButton action="forward" label="앞으로 걷기" onWalkAction={onWalkAction}>
              <ArrowUp className="w-4 h-4" />
            </HoldPadButton>
            <div className="flex items-center gap-1">
              <HoldPadButton action="strafeLeft" label="왼쪽 게걸음" onWalkAction={onWalkAction}>
                <ArrowLeft className="w-4 h-4" />
              </HoldPadButton>
              <HoldPadButton action="backward" label="뒤로 걷기" onWalkAction={onWalkAction}>
                <ArrowDown className="w-4 h-4" />
              </HoldPadButton>
              <HoldPadButton action="strafeRight" label="오른쪽 게걸음" onWalkAction={onWalkAction}>
                <ArrowRight className="w-4 h-4" />
              </HoldPadButton>
            </div>
          </div>

          {/* Look-Around 360° Pad */}
          <div className="flex flex-col items-center gap-1">
            <span className="text-[10.5px] font-semibold text-slate-400 mb-0.5 flex items-center gap-1">
              <Eye className="w-3 h-3 text-sky-400" />
              <span>좌우·상하 살피기</span>
            </span>
            <HoldPadButton action="lookUp" label="위(천장·2층) 올려다보기" onWalkAction={onWalkAction}>
              <ArrowUp className="w-4 h-4 text-sky-300" />
            </HoldPadButton>
            <div className="flex items-center gap-1">
              <HoldPadButton action="lookLeft" label="왼쪽으로 고개 돌리기 (Q)" onWalkAction={onWalkAction}>
                <RotateCcw className="w-4 h-4 text-sky-300" />
              </HoldPadButton>
              <HoldPadButton action="lookDown" label="아래(바닥·비품) 내려다보기" onWalkAction={onWalkAction}>
                <ArrowDown className="w-4 h-4 text-sky-300" />
              </HoldPadButton>
              <HoldPadButton action="lookRight" label="오른쪽으로 고개 돌리기 (E)" onWalkAction={onWalkAction}>
                <RotateCw className="w-4 h-4 text-sky-300" />
              </HoldPadButton>
            </div>
          </div>
        </div>

        <p className="text-[10.5px] text-slate-400 text-center leading-snug pt-1 border-t border-slate-800/80">
          {autoTour
            ? '다음 보기 클릭 시 바로 옆 구역 이동 · 정지 시 자유 이동'
            : '다음 보기 클릭 시 옆 구역 이동 · 드래그(회전) · WASD(이동)'}
        </p>
      </aside>
    </>
  );
});
