import React from 'react';
import {
  BUILDING_SPEC,
  PLAN_SUMMARIES,
  SECURITY_GATE_Z,
  getRoomsForModeAndTheme,
} from '../data/floorPlanData';
import type {
  MezzanineConfig,
  NamingTheme,
  RoomZone,
  SceneMode,
} from '../types/simulator';

interface FloorPlan2DFallbackProps {
  mode: SceneMode;
  namingTheme: NamingTheme;
  mezzanine: MezzanineConfig;
  selectedRoomId: string | null;
  reason: string | null;
  isContextLost: boolean;
  onSelectRoom: (room: RoomZone) => void;
  onRetryWebGL: () => void;
}

const SVG_W = 1040;
const SVG_H = 480;
const PAD_L = 56;
const PAD_R = 56;
const PAD_T = 54;
const PAD_B = 54;
const INNER_W = SVG_W - PAD_L - PAD_R;
const INNER_H = SVG_H - PAD_T - PAD_B;

function toSvg(x: number, z: number) {
  return {
    sx: SVG_W - PAD_R - (z / BUILDING_SPEC.lengthZ) * INNER_W,
    sy: PAD_T + ((x + BUILDING_SPEC.widthX / 2) / BUILDING_SPEC.widthX) * INNER_H,
  };
}

export const FloorPlan2DFallback: React.FC<FloorPlan2DFallbackProps> = ({
  mode,
  namingTheme,
  mezzanine,
  selectedRoomId,
  reason,
  isContextLost,
  onSelectRoom,
  onRetryWebGL,
}) => {
  const rooms = getRoomsForModeAndTheme(mode, namingTheme);
  const corridorEndZ = mode === 'before' ? 39.2 : BUILDING_SPEC.lengthZ;
  const cA = toSvg(-1.1, corridorEndZ);
  const cB = toSvg(1.1, 0);
  const gateZ = mode !== 'before' ? SECURITY_GATE_Z[mode] : null;
  const planTitle =
    mode === 'before'
      ? '리모델링 전 (현황 실측 도면)'
      : `${PLAN_SUMMARIES[mode].shortTitle} · ${PLAN_SUMMARIES[mode].title}`;

  return (
    <div className="fixed inset-0 z-10 flex flex-col items-center justify-center bg-[#090f1d] px-4 pt-20 pb-24 overflow-hidden">
      {/* Compact Non-Blocking WebGL Recovery Strip */}
      <div className="mb-3 flex flex-wrap items-center justify-center gap-3 rounded-xl border border-amber-400/30 bg-slate-900/92 px-4 py-2 text-xs text-slate-200 shadow-lg backdrop-blur">
        <span className="font-semibold text-amber-300">
          {isContextLost
            ? '3D 그래픽 컨텍스트가 일시 중단되어 2D 실측 평면도로 전환되었습니다.'
            : '브라우저의 WebGL 그래픽이 일시 제한되어 2D 실측 평면도 모드로 표시 중입니다.'}
        </span>
        {reason && (
          <span className="hidden xl:inline text-[11px] text-slate-400">
            (브라우저 탭을 새로 열거나 새로고침하면 3D가 복구됩니다)
          </span>
        )}
        <div className="flex items-center gap-1.5">
          <button
            type="button"
            onClick={onRetryWebGL}
            className="rounded-lg bg-emerald-500 hover:bg-emerald-400 px-3 py-1 text-[11px] font-bold text-slate-950 transition-colors cursor-pointer"
          >
            3D 뷰 다시 시도
          </button>
          <button
            type="button"
            onClick={() => window.location.reload()}
            className="rounded-lg border border-slate-600 bg-slate-800 hover:bg-slate-700 px-3 py-1 text-[11px] font-semibold text-slate-100 transition-colors cursor-pointer"
          >
            새로고침
          </button>
        </div>
      </div>

      {/* High-Precision Interactive 2D Architectural Blueprint */}
      <div className="w-full max-w-[1160px] rounded-2xl border border-slate-700/80 bg-[#0b1324] p-4 shadow-2xl">
        <div className="mb-2 flex flex-wrap items-center justify-between gap-2 px-1 text-xs">
          <div className="flex items-center gap-2">
            <span className="font-bold text-white">{planTitle}</span>
            <span className="font-mono text-[11px] text-slate-400">
              {BUILDING_SPEC.lengthZ}m × {BUILDING_SPEC.widthX}m ({BUILDING_SPEC.totalSqm.toFixed(1)}㎡)
            </span>
          </div>
          <span className="text-[11px] text-slate-400">
            각 실(Room)을 클릭하면 상세 면적과 구성을 확인할 수 있습니다
          </span>
        </div>

        <svg
          viewBox={`0 0 ${SVG_W} ${SVG_H}`}
          className="w-full h-auto max-h-[62vh] rounded-xl border border-slate-800 bg-[#070d1a]"
          role="img"
          aria-label="2D 실측 평면도"
        >
          {/* Subtle Architectural Grid */}
          <defs>
            <pattern id="bpGrid" width="22" height="22" patternUnits="userSpaceOnUse">
              <path
                d="M 22 0 L 0 0 0 22"
                fill="none"
                stroke="rgba(148,163,184,0.08)"
                strokeWidth="1"
              />
            </pattern>
          </defs>
          <rect x={PAD_L} y={PAD_T} width={INNER_W} height={INNER_H} fill="url(#bpGrid)" />

          {/* Dimension Headers */}
          <text x={PAD_L} y={28} fill="#fbbf24" fontSize="12" fontWeight="600">
            ◀ 끝단 (Z=42.8m)
          </text>
          <text
            x={SVG_W / 2}
            y={28}
            fill="#cbd5e1"
            fontSize="12"
            fontWeight="600"
            textAnchor="middle"
          >
            상단열 (-X · 협의회 / 회의실 / 상생협력부)
          </text>
          <text
            x={SVG_W - PAD_R}
            y={28}
            fill="#34d399"
            fontSize="12"
            fontWeight="600"
            textAnchor="end"
          >
            정문 입구 (Z=0.0m) ▶
          </text>
          <text
            x={SVG_W / 2}
            y={SVG_H - 18}
            fill="#94a3b8"
            fontSize="12"
            fontWeight="600"
            textAnchor="middle"
          >
            하단열 (+X · 화합마당 / 상상다락카페 / 동반성장부)
          </text>

          {/* Central Corridor */}
          <rect
            x={cA.sx}
            y={cA.sy}
            width={cB.sx - cA.sx}
            height={cB.sy - cA.sy}
            fill="rgba(148, 163, 184, 0.14)"
            stroke="rgba(148, 163, 184, 0.3)"
            strokeWidth="1"
          />
          <text
            x={(cA.sx + cB.sx) / 2}
            y={(cA.sy + cB.sy) / 2 + 4}
            fill="#94a3b8"
            fontSize="11"
            fontWeight="600"
            textAnchor="middle"
          >
            중앙 복도 (폭 2.2m)
          </text>

          {/* Interactive Room Zones */}
          {rooms.map((room) => {
            const p1 = toSvg(room.x1, room.z2);
            const p2 = toSvg(room.x2, room.z1);
            const w = Math.max(2, p2.sx - p1.sx);
            const h = Math.max(2, p2.sy - p1.sy);
            const cx = p1.sx + w / 2;
            const cy = p1.sy + h / 2;
            const isSelected = room.id === selectedRoomId;
            const lines = room.label.split('\n');
            const area = ((room.x2 - room.x1) * (room.z2 - room.z1)).toFixed(1);

            return (
              <g
                key={room.id}
                onClick={() => onSelectRoom(room)}
                className="cursor-pointer transition-opacity hover:opacity-95"
              >
                <rect
                  x={p1.sx}
                  y={p1.sy}
                  width={w}
                  height={h}
                  fill={isSelected ? `${room.color}55` : `${room.color}28`}
                  stroke={isSelected ? '#ffffff' : room.color}
                  strokeWidth={isSelected ? 2.5 : 1.4}
                  rx={3}
                />
                {w > 34 && h > 28 && (
                  <>
                    <text
                      x={cx}
                      y={cy - (lines.length > 1 ? 6 : 2)}
                      fill="#f8fafc"
                      fontSize={w < 70 ? 10 : 12}
                      fontWeight="700"
                      textAnchor="middle"
                    >
                      {lines[0]}
                    </text>
                    {lines[1] && (
                      <text
                        x={cx}
                        y={cy + 9}
                        fill="#cbd5e1"
                        fontSize={w < 70 ? 9 : 10.5}
                        fontWeight="600"
                        textAnchor="middle"
                      >
                        {lines[1]}
                      </text>
                    )}
                    <text
                      x={cx}
                      y={cy + (lines[1] ? 23 : 14)}
                      fill="#94a3b8"
                      fontSize="9.5"
                      fontFamily="monospace"
                      textAnchor="middle"
                    >
                      {area}㎡
                    </text>
                  </>
                )}
              </g>
            );
          })}

          {/* Mezzanine Overlays */}
          {mode !== 'before' &&
            PLAN_SUMMARIES[mode].mezzanineAnchors.map((anchor, idx) => {
              const wX = Math.min(mezzanine.w, anchor.maxW);
              const lZ = Math.min(mezzanine.l, anchor.maxL);
              const m1 = toSvg(anchor.xMin, anchor.zStart + lZ);
              const m2 = toSvg(anchor.xMin + wX, anchor.zStart);
              const isCafe = anchor.kind === 'cafeLoft';
              return (
                <rect
                  key={`${anchor.kind}-${idx}`}
                  x={m1.sx}
                  y={m1.sy}
                  width={m2.sx - m1.sx}
                  height={m2.sy - m1.sy}
                  fill={isCafe ? 'rgba(244,114,182,0.22)' : 'rgba(99,102,241,0.24)'}
                  stroke={isCafe ? '#f472b6' : '#818cf8'}
                  strokeWidth="2"
                  strokeDasharray="6 4"
                  pointerEvents="none"
                />
              );
            })}

          {/* Security Gate Line */}
          {gateZ !== null && (() => {
            const gTop = toSvg(-1.1, gateZ);
            const gBot = toSvg(1.1, gateZ);
            return (
              <g pointerEvents="none">
                <line
                  x1={gTop.sx}
                  y1={gTop.sy}
                  x2={gBot.sx}
                  y2={gBot.sy}
                  stroke="#f87171"
                  strokeWidth="4"
                  strokeDasharray="5 3"
                />
                <text
                  x={gTop.sx}
                  y={gTop.sy - 6}
                  fill="#fca5a5"
                  fontSize="10"
                  fontWeight="700"
                  textAnchor="middle"
                >
                  출입문 Z={gateZ}m
                </text>
              </g>
            );
          })()}

          {/* Structural Columns */}
          {BUILDING_SPEC.columnPositionsZ.map((cz) => {
            const cp1 = toSvg(1.1, cz + 0.35);
            const cp2 = toSvg(1.8, cz - 0.35);
            return (
              <rect
                key={cz}
                x={cp1.sx}
                y={cp1.sy}
                width={cp2.sx - cp1.sx}
                height={cp2.sy - cp1.sy}
                fill="#e2e8f0"
                pointerEvents="none"
              />
            );
          })}
        </svg>
      </div>
    </div>
  );
};
