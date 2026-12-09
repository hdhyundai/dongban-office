import React from 'react';
import { Navigation, X } from 'lucide-react';
import { formatArea } from '../data/floorPlanData';
import type { RoomZone } from '../types/simulator';

interface RoomInspectorCardProps {
  room: RoomZone;
  dockExpanded: boolean;
  onClose: () => void;
  onFlyToRoom: (room: RoomZone) => void;
}

export const RoomInspectorCard: React.FC<RoomInspectorCardProps> = React.memo(({
  room,
  dockExpanded,
  onClose,
  onFlyToRoom,
}) => {
  const { sqm, py } = formatArea(room.w, room.d);
  const wingLabel =
    room.wing === 'top'
      ? '상단열 (-X)'
      : room.wing === 'bottom'
      ? '하단열 (+X 창측)'
      : '중앙 끝단';

  return (
    <div
      className={`fixed left-1/2 -translate-x-1/2 z-30 w-[min(460px,92vw)] rounded-xl bg-[#0b1120]/95 border border-slate-700/80 shadow-2xl p-4 transition-all duration-200 ${
        dockExpanded ? 'bottom-[290px]' : 'bottom-16'
      }`}
    >
      <div className="flex items-start justify-between gap-3">
        <div className="min-w-0">
          <div className="flex flex-wrap items-center gap-x-2 gap-y-0.5 text-xs text-slate-400 font-mono tabular-nums">
            <span
              className="inline-block w-2 h-2 rounded-sm shrink-0"
              style={{ backgroundColor: room.color }}
              aria-hidden="true"
            />
            <span className="font-sans text-slate-300">{wingLabel}</span>
            <span aria-hidden="true">·</span>
            <span>
              {room.w.toFixed(1)}×{room.d.toFixed(1)}m
            </span>
            <span aria-hidden="true">·</span>
            <span className="text-emerald-300 font-semibold">
              {sqm}㎡ ({py}평)
            </span>
            {room.isOpenOffice && (
              <>
                <span aria-hidden="true">·</span>
                <span className="font-sans text-sky-300 font-semibold">복도벽 철거 오픈형</span>
              </>
            )}
            {room.hasMezzanine && (
              <>
                <span aria-hidden="true">·</span>
                <span className="font-sans text-cyan-300 font-semibold">부분 2층 복층 적용</span>
              </>
            )}
          </div>
          <h2 className="text-sm font-bold text-slate-50 mt-1">{room.name}</h2>
        </div>

        <div className="flex items-center gap-1 shrink-0">
          <button
            type="button"
            onClick={() => onFlyToRoom(room)}
            className="flex items-center gap-1 px-2.5 py-1.5 rounded-lg bg-emerald-500/15 hover:bg-emerald-500/25 text-emerald-300 text-xs font-semibold transition-colors cursor-pointer"
          >
            <Navigation className="w-3.5 h-3.5" />
            <span>이동</span>
          </button>
          <button
            type="button"
            onClick={onClose}
            aria-label="구역 상세 닫기"
            className="p-1.5 rounded-lg text-slate-400 hover:text-white hover:bg-slate-800 transition-colors cursor-pointer"
          >
            <X className="w-4 h-4" />
          </button>
        </div>
      </div>

      <p className="text-xs text-slate-200 leading-relaxed mt-2">{room.desc}</p>

      <div className="mt-2.5 pt-2.5 border-t border-slate-800 text-[11px] text-sky-300 leading-relaxed">
        <span className="text-slate-400 mr-1.5">주요 비품</span>
        {room.fix}
      </div>
    </div>
  );
});
