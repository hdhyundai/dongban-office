import React, { useEffect, useRef } from 'react';
import {
  BUILDING_SPEC,
  PLAN_SUMMARIES,
  SECURITY_GATE_Z,
  getRoomsForModeAndTheme,
} from '../data/floorPlanData';
import type {
  CameraPose,
  MezzanineConfig,
  NamingTheme,
  RoomZone,
  SceneMode,
} from '../types/simulator';

interface MinimapCanvasProps {
  pose: CameraPose;
  mode: SceneMode;
  namingTheme: NamingTheme;
  mezzanine: MezzanineConfig;
  selectedRoomId: string | null;
  walkMode?: boolean;
  onNavigatePoint: (x: number, z: number, hitRoom: RoomZone | null) => void;
}

const CANVAS_W = 440;
const CANVAS_H = 186;
const PAD_X = 8;
const PAD_Y = 8;
const INNER_W = CANVAS_W - PAD_X * 2;
const INNER_H = CANVAS_H - PAD_Y * 2;

function worldToMap(x: number, z: number) {
  return {
    mx: CANVAS_W - PAD_X - (z / 42.8) * INNER_W,
    my: PAD_Y + ((x + 9.0) / 18.0) * INNER_H,
  };
}

function mapToWorld(mx: number, my: number) {
  return {
    z: ((CANVAS_W - PAD_X - mx) / INNER_W) * 42.8,
    x: ((my - PAD_Y) / INNER_H) * 18.0 - 9.0,
  };
}

export const MinimapCanvas: React.FC<MinimapCanvasProps> = ({
  pose,
  mode,
  namingTheme,
  mezzanine,
  selectedRoomId,
  walkMode = false,
  onNavigatePoint,
}) => {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const activeRooms = getRoomsForModeAndTheme(mode, namingTheme);

    ctx.clearRect(0, 0, CANVAS_W, CANVAS_H);

    // Subtle dark blueprint backdrop
    ctx.fillStyle = '#070d1a';
    ctx.fillRect(0, 0, CANVAS_W, CANVAS_H);

    // Central Corridor (Z=0.0 ~ 39.2m before vestibule, or open to 42.8m in remodel plans)
    const c1 = worldToMap(-1.1, mode === 'before' ? 39.2 : 42.8);
    const c2 = worldToMap(1.1, 0.0);
    ctx.fillStyle = 'rgba(148, 163, 184, 0.16)';
    ctx.fillRect(c1.mx, c1.my, c2.mx - c1.mx, c2.my - c1.my);

    // Active Mode Zones
    activeRooms.forEach((r) => {
      const p1 = worldToMap(r.x1, r.z2);
      const p2 = worldToMap(r.x2, r.z1);
      const isSelected = r.id === selectedRoomId;

      ctx.fillStyle = isSelected ? `${r.color}58` : `${r.color}26`;
      ctx.fillRect(p1.mx, p1.my, p2.mx - p1.mx, p2.my - p1.my);

      ctx.strokeStyle = isSelected ? '#ffffff' : r.color;
      ctx.lineWidth = isSelected ? 1.8 : 1;
      ctx.strokeRect(p1.mx, p1.my, p2.mx - p1.mx, p2.my - p1.my);
    });

    // Dynamic Desk Islands for 동반성장부 (4 rows) & 상생협력부 (3 rows)
    const dongbanRoom = activeRooms.find(
      (r) => r.id === 'b4' || r.id.endsWith('_dongban')
    );
    if (dongbanRoom) {
      const staffSpan = Math.max(10.8, dongbanRoom.z2 - 3.9 - (dongbanRoom.z1 + 1.65));
      const dPitch = staffSpan / 3;
      const rowZs =
        mode === 'before'
          ? [11.15, 15.8, 21.9, 27.95]
          : [
              dongbanRoom.z1 + 1.65,
              dongbanRoom.z1 + 1.65 + dPitch,
              dongbanRoom.z1 + 1.65 + dPitch * 2,
              dongbanRoom.z1 + 1.65 + dPitch * 3,
            ];
      ctx.fillStyle = '#34d399';
      rowZs.forEach((cz) => {
        const d1 = worldToMap(2.3, cz + 0.72);
        const d2 = worldToMap(6.6, cz - 0.72);
        ctx.fillRect(d1.mx, d1.my, d2.mx - d1.mx, d2.my - d1.my);
      });
    }

    const sangsaengRoom = activeRooms.find(
      (r) => r.id === 't6' || r.id.endsWith('_sangsaeng')
    );
    if (sangsaengRoom) {
      const sSpan = Math.max(9.2, sangsaengRoom.z2 - 4.4 - (sangsaengRoom.z1 + 2.1));
      const sPitch = sSpan / 2;
      const rowZs =
        mode === 'before'
          ? [24.8, 28.4, 32.0]
          : [
              sangsaengRoom.z1 + 2.1,
              sangsaengRoom.z1 + 2.1 + sPitch,
              sangsaengRoom.z1 + 2.1 + sPitch * 2,
            ];
      ctx.fillStyle = '#60a5fa';
      rowZs.forEach((cz) => {
        const d1 = worldToMap(-7.2, cz + 0.72);
        const d2 = worldToMap(-2.9, cz - 0.72);
        ctx.fillRect(d1.mx, d1.my, d2.mx - d1.mx, d2.my - d1.my);
      });
    }

    // Remodeling Mode Overlays: 2F Cafe Loft (pink) + 2F Shared Cabinet Archive (emerald) + Security Gate
    if (mode !== 'before') {
      PLAN_SUMMARIES[mode].mezzanineAnchors.forEach((anchor) => {
        const wX = Math.min(mezzanine.w, anchor.maxW);
        const lZ = Math.min(mezzanine.l, anchor.maxL);
        const m1 = worldToMap(anchor.xMin, anchor.zStart + lZ);
        const m2 = worldToMap(anchor.xMin + wX, anchor.zStart);
        const isCafe = anchor.kind === 'cafeLoft';

        ctx.fillStyle = isCafe ? 'rgba(244, 114, 182, 0.34)' : 'rgba(99, 102, 241, 0.36)';
        ctx.fillRect(m1.mx, m1.my, m2.mx - m1.mx, m2.my - m1.my);
        ctx.strokeStyle = isCafe ? '#f472b6' : '#818cf8';
        ctx.lineWidth = 1.6;
        ctx.setLineDash([4, 2]);
        ctx.strokeRect(m1.mx, m1.my, m2.mx - m1.mx, m2.my - m1.my);
        ctx.setLineDash([]);
      });

      const gateZ = SECURITY_GATE_Z[mode];
      const gTop = worldToMap(-1.1, gateZ);
      const gBot = worldToMap(1.1, gateZ);
      ctx.strokeStyle = '#f87171';
      ctx.lineWidth = 3;
      ctx.setLineDash([3, 2]);
      ctx.beginPath();
      ctx.moveTo(gTop.mx, gTop.my);
      ctx.lineTo(gBot.mx, gBot.my);
      ctx.stroke();
      ctx.setLineDash([]);
    }

    // Existing Water Plumbing Line (-X Z=9.0~11.2m) + Remodel Floor Branch to +X 2F Cafe
    const pipeFrontA = worldToMap(-9.0, 9.0);
    const pipeFrontB = worldToMap(-9.0, 11.2);
    ctx.strokeStyle = '#38bdf8';
    ctx.lineWidth = 3.2;
    ctx.beginPath();
    ctx.moveTo(pipeFrontA.mx, pipeFrontA.my + 2);
    ctx.lineTo(pipeFrontB.mx, pipeFrontB.my + 2);
    ctx.stroke();

    if (mode !== 'before') {
      const branchStart = worldToMap(-8.6, 9.5);
      const branchEnd = worldToMap(5.2, 9.5);
      ctx.strokeStyle = '#38bdf8';
      ctx.lineWidth = 1.8;
      ctx.setLineDash([4, 3]);
      ctx.beginPath();
      ctx.moveTo(branchStart.mx, branchStart.my);
      ctx.lineTo(branchEnd.mx, branchEnd.my);
      ctx.stroke();
      ctx.setLineDash([]);
    }

    // Structural Columns along X=+1.45m (exact 6.1m bays aligned with desk aisles)
    ctx.fillStyle = '#e2e8f0';
    BUILDING_SPEC.columnPositionsZ.forEach((cz) => {
      const cp1 = worldToMap(1.1, cz + 0.35);
      const cp2 = worldToMap(1.8, cz - 0.35);
      ctx.fillRect(cp1.mx, cp1.my, cp2.mx - cp1.mx, cp2.my - cp1.my);
    });

    // Before-Mode ONLY: Existing Z=32.0m Wall, Rear Boiler Plumbing & Z=39.2m Boiler Vestibule
    if (mode === 'before') {
      const pWallA = worldToMap(1.1, 32.0);
      const pWallB = worldToMap(9.0, 32.0);
      ctx.strokeStyle = '#fbbf24';
      ctx.lineWidth = 2.6;
      ctx.beginPath();
      ctx.moveTo(pWallA.mx, pWallA.my);
      ctx.lineTo(pWallB.mx, pWallB.my);
      ctx.stroke();

      const pipeRearA = worldToMap(-1.1, 37.5);
      const pipeRearB = worldToMap(-1.1, 42.8);
      ctx.strokeStyle = '#38bdf8';
      ctx.lineWidth = 3.0;
      ctx.beginPath();
      ctx.moveTo(pipeRearA.mx, pipeRearA.my);
      ctx.lineTo(pipeRearB.mx, pipeRearB.my);
      ctx.stroke();

      ctx.strokeStyle = '#f8fafc';
      ctx.lineWidth = 2;
      const fA = worldToMap(-1.1, 39.2);
      const fB = worldToMap(1.1, 39.2);
      const rB = worldToMap(1.1, 42.8);
      const lB = worldToMap(-1.1, 42.8);
      ctx.beginPath();
      ctx.moveTo(lB.mx, lB.my);
      ctx.lineTo(fA.mx, fA.my);
      ctx.lineTo(fB.mx, fB.my);
      ctx.lineTo(rB.mx, rB.my);
      ctx.stroke();
    }

    // Live Camera Frustum & Position Marker
    const camP = worldToMap(pose.posX, pose.posZ);
    const tgtP = worldToMap(pose.tgtX, pose.tgtZ);
    const ang = Math.atan2(tgtP.my - camP.my, tgtP.mx - camP.mx);

    ctx.save();
    ctx.translate(camP.mx, camP.my);
    ctx.rotate(ang);
    ctx.fillStyle = walkMode
      ? 'rgba(52, 211, 153, 0.52)'
      : 'rgba(56, 189, 248, 0.42)';
    ctx.beginPath();
    ctx.moveTo(0, 0);
    ctx.arc(0, 0, walkMode ? 24 : 20, -0.48, 0.48);
    ctx.closePath();
    ctx.fill();
    ctx.restore();

    ctx.fillStyle = walkMode ? '#34d399' : '#38bdf8';
    ctx.beginPath();
    ctx.arc(camP.mx, camP.my, walkMode ? 4.6 : 4, 0, Math.PI * 2);
    ctx.fill();
    ctx.strokeStyle = '#ffffff';
    ctx.lineWidth = 1.4;
    ctx.stroke();
  }, [pose, mode, namingTheme, mezzanine, selectedRoomId, walkMode]);

  const handleClick = (e: React.MouseEvent<HTMLCanvasElement>) => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const rect = canvas.getBoundingClientRect();
    const mx = (e.clientX - rect.left) * (CANVAS_W / rect.width);
    const my = (e.clientY - rect.top) * (CANVAS_H / rect.height);
    const { x, z } = mapToWorld(mx, my);

    const cx = Math.max(-8.6, Math.min(8.6, x));
    const cz = Math.max(0.5, Math.min(42.0, z));
    const activeRooms = getRoomsForModeAndTheme(mode, namingTheme);
    const hit =
      activeRooms.find((r) => cx >= r.x1 && cx <= r.x2 && cz >= r.z1 && cz <= r.z2) ?? null;

    onNavigatePoint(cx, cz, hit);
  };

  const activeAnchors = mode !== 'before' ? PLAN_SUMMARIES[mode].mezzanineAnchors : [];

  return (
    <div className="flex flex-col items-center gap-1.5 w-full">
      <div className="w-full flex items-center justify-between text-[11px] text-slate-400 px-0.5 font-mono tabular-nums">
        <span className="text-amber-300">◀ 끝단 (Z=42.8m)</span>
        <span className="text-slate-300 font-sans">상단열 (-X)</span>
        <span className="text-slate-300">정문 입구 (Z=0.0m) ▶</span>
      </div>
      <canvas
        ref={canvasRef}
        width={CANVAS_W}
        height={CANVAS_H}
        onClick={handleClick}
        className="w-full max-w-[480px] h-auto rounded-lg border border-slate-700/80 cursor-crosshair"
        aria-label="2D 실측 평면도 — 클릭하여 해당 구역으로 이동"
      />
      <div className="w-full flex flex-wrap items-center justify-between gap-2 text-[11px] text-slate-400 px-0.5">
        {mode === 'before' ? (
          <span className="flex items-center gap-2">
            <span className="text-amber-300">금색선: 기존 벽(Z=32m)</span>
            <span className="text-sky-400">하늘선: 기존 수도관(전면·보일러실)</span>
          </span>
        ) : (
          <span className="flex flex-wrap items-center gap-2 font-mono tabular-nums text-slate-300">
            <span className="text-sky-400">하늘점선: 2F 카페 급배수 분기</span>
            <span>·</span>
            <span className="text-red-400">적색점선: 보안게이트(Z={SECURITY_GATE_Z[mode]}m)</span>
            <span>·</span>
            <span className="text-pink-400">핑크점선: 2F 복층 카페</span>
            <span>·</span>
            <span className="text-indigo-400">보라점선: 2F 공용 캐비넷실 ({activeAnchors.length}개소)</span>
          </span>
        )}
      </div>
    </div>
  );
};
