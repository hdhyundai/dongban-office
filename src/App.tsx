import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { BottomControlDock } from './components/BottomControlDock';
import { RoomInspectorCard } from './components/RoomInspectorCard';
import { TopBar } from './components/TopBar';
import { WalkthroughOverlay } from './components/WalkthroughOverlay';
import { INITIAL_MEZZANINE, getRoomsForModeAndTheme } from './data/floorPlanData';
import { SimulatorEngine } from './three/SimulatorEngine';
import type {
  CameraPose,
  DisplayOptions,
  DockTab,
  MezzanineConfig,
  NamingTheme,
  RoomZone,
  SceneMode,
  WalkAction,
} from './types/simulator';

export default function App() {
  const canvasMountRef = useRef<HTMLDivElement | null>(null);
  const engineRef = useRef<SimulatorEngine | null>(null);
  const labelRefs = useRef<Record<string, HTMLButtonElement | null>>({});
  const lastPosePushRef = useRef<number>(0);

  const [mode, setMode] = useState<SceneMode>('plan5');
  const [namingTheme, setNamingTheme] = useState<NamingTheme>('value');
  const [walkMode, setWalkMode] = useState<boolean>(true);
  const [autoTour, setAutoTour] = useState<boolean>(true);
  const [tourSpeed, setTourSpeed] = useState<number>(1.0);
  const [tourCaption, setTourCaption] = useState<string | null>(null);
  const [eyeHeight, setEyeHeight] = useState<number>(1.65);

  const [mezzanine, setMezzanine] = useState<MezzanineConfig>(INITIAL_MEZZANINE);
  const [display, setDisplay] = useState<DisplayOptions>({
    showLabels: true,
    showGrid: false,
    wallTransparent: false,
    xray: false,
  });
  const [dockExpanded, setDockExpanded] = useState<boolean>(false);
  const [activeTab, setActiveTab] = useState<DockTab>('compare');
  const [selectedRoomId, setSelectedRoomId] = useState<string | null>(null);
  const [activePresetId, setActivePresetId] = useState<string | null>(null);
  const [contextLost, setContextLost] = useState<boolean>(false);
  const [pose, setPose] = useState<CameraPose>({
    posX: 6,
    posY: 44,
    posZ: 21.4,
    tgtX: 0,
    tgtZ: 21.4,
  });

  const activeRooms = useMemo(
    () => getRoomsForModeAndTheme(mode, namingTheme),
    [mode, namingTheme]
  );

  const selectedRoom = useMemo(
    () => (selectedRoomId ? activeRooms.find((r) => r.id === selectedRoomId) ?? null : null),
    [activeRooms, selectedRoomId]
  );

  // Mount Three.js SimulatorEngine once in isolated container
  useEffect(() => {
    const mountEl = canvasMountRef.current;
    if (!mountEl) return;

    const engine = new SimulatorEngine(
      mountEl,
      INITIAL_MEZZANINE,
      {
        onPoseUpdate: (nextPose) => {
          const now = performance.now();
          if (now - lastPosePushRef.current > 50) {
            lastPosePushRef.current = now;
            setPose(nextPose);
          }
        },
        onContextLost: (lost) => setContextLost(lost),
        getLabelElement: (roomId) => labelRefs.current[roomId] ?? null,
        onWalkModeChange: (active) => setWalkMode(active),
        onAutoTourChange: (active) => setAutoTour(active),
        onTourCaptionChange: (caption) => setTourCaption(caption),
      },
      'value'
    );
    engine.setMode('plan5');
    engine.setAutoTour(true);
    engineRef.current = engine;

    return () => {
      engine.dispose();
      engineRef.current = null;
    };
  }, []);

  // Re-project 3D room labels cleanly whenever mode or naming theme updates
  useEffect(() => {
    engineRef.current?.requestRender();
  }, [mode, namingTheme]);

  // Keyboard shortcuts: 'H' toggles HUD dock, 'Escape' closes room card or exits walk mode
  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (
        e.target instanceof HTMLInputElement ||
        e.target instanceof HTMLTextAreaElement
      ) {
        return;
      }
      if (e.key === 'h' || e.key === 'H') {
        setDockExpanded((prev) => !prev);
      } else if (e.key === 'Escape') {
        setSelectedRoomId((prev) => {
          if (prev) return null;
          engineRef.current?.setWalkMode(false);
          return null;
        });
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, []);

  const handleModeChange = useCallback((nextMode: SceneMode) => {
    setMode(nextMode);
    setActivePresetId(null);
    if (engineRef.current) {
      engineRef.current.setMode(nextMode);
      engineRef.current.setAutoTour(true);
    }
  }, []);

  const handleNamingThemeChange = useCallback((nextTheme: NamingTheme) => {
    setNamingTheme(nextTheme);
    engineRef.current?.setNamingTheme(nextTheme);
  }, []);

  const handleToggleWalkMode = useCallback(() => {
    if (!walkMode) {
      engineRef.current?.setAutoTour(true);
      setActivePresetId(null);
    } else {
      engineRef.current?.setWalkMode(false);
    }
  }, [walkMode]);

  const handleToggleAutoTour = useCallback(() => {
    if (!autoTour) {
      engineRef.current?.setAutoTour(true);
      setActivePresetId(null);
    } else {
      engineRef.current?.setAutoTour(false);
    }
  }, [autoTour]);

  const handleEyeHeightChange = useCallback((nextHeight: number) => {
    setEyeHeight(nextHeight);
    engineRef.current?.setEyeHeight(nextHeight);
  }, []);

  const handleTourSpeedChange = useCallback((nextSpeed: number) => {
    setTourSpeed(nextSpeed);
    engineRef.current?.setTourSpeed(nextSpeed);
  }, []);

  const handleWalkAction = useCallback((action: WalkAction, active: boolean) => {
    engineRef.current?.setWalkAction(action, active);
  }, []);

  const handleDisplayChange = useCallback(
    (patch: Partial<DisplayOptions>) => {
      setDisplay((prev) => {
        const next = { ...prev, ...patch };
        engineRef.current?.setDisplayOptions(next);
        return next;
      });
    },
    []
  );

  const handleMezzanineChange = useCallback((next: MezzanineConfig) => {
    setMezzanine(next);
    engineRef.current?.updateMezzanine(next);
    if (mode === 'before') {
      setMode('plan1');
      setActivePresetId(null);
      engineRef.current?.setMode('plan1');
      engineRef.current?.setAutoTour(true);
    }
  }, [mode]);

  const handleSelectPreset = useCallback((presetId: string) => {
    setActivePresetId(presetId);
    engineRef.current?.flyToPreset(presetId);
  }, []);

  const handleSelectRoom = useCallback((room: RoomZone) => {
    setSelectedRoomId(room.id);
    setActivePresetId(null);
    engineRef.current?.flyToRoom(room);
  }, []);

  const handleInspectLabel = useCallback((room: RoomZone) => {
    setSelectedRoomId(room.id);
  }, []);

  const handleNavigateMinimap = useCallback(
    (x: number, z: number, hitRoom: RoomZone | null) => {
      setActivePresetId(null);
      if (hitRoom) setSelectedRoomId(hitRoom.id);
      engineRef.current?.flyToPoint(x, z);
    },
    []
  );

  return (
    <main className="relative w-full h-full overflow-hidden bg-[#090f1d] select-none">
      {/* Isolated WebGL Canvas Container */}
      <div ref={canvasMountRef} className="w-full h-full" />

      {/* 3D Projected Room Labels Layer */}
      <div className="pointer-events-none fixed inset-0 z-10 overflow-hidden">
        {activeRooms.map((room) => {
          const isSelected = selectedRoom?.id === room.id;
          return (
            <button
              key={`${mode}-${room.id}`}
              type="button"
              ref={(el) => {
                labelRefs.current[room.id] = el;
              }}
              onClick={() => handleInspectLabel(room)}
              style={{ display: 'none', top: 0, left: 0 }}
              className={`pointer-events-auto absolute px-1.5 py-0.5 rounded-md text-[10.5px] leading-[1.18] font-bold text-center whitespace-pre-line border shadow-md transition-colors cursor-pointer ${
                isSelected
                  ? 'bg-emerald-500 text-slate-950 border-emerald-200 z-20'
                  : 'bg-[#0b1120]/88 text-slate-100 border-slate-600/80 hover:bg-emerald-500 hover:text-slate-950 hover:border-emerald-200'
              }`}
            >
              {room.label}
            </button>
          );
        })}
      </div>

      {/* WebGL Context Lost Recovery Banner */}
      {contextLost && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-[#090f1d]/95 p-6">
          <div className="max-w-sm rounded-xl bg-slate-900 border border-slate-700 p-5 text-center space-y-2">
            <h2 className="text-sm font-bold text-white">3D 그래픽 컨텍스트가 일시 중단되었습니다</h2>
            <p className="text-xs text-slate-300 leading-relaxed">
              브라우저 GPU 리소스가 복구되면 자동으로 화면이 다시 렌더링됩니다.
            </p>
          </div>
        </div>
      )}

      {/* Top Header Bar + Live Naming Theme Switcher */}
      <TopBar
        mode={mode}
        namingTheme={namingTheme}
        showGrid={display.showGrid}
        walkMode={walkMode}
        onModeChange={handleModeChange}
        onNamingThemeChange={handleNamingThemeChange}
        onToggleWalkMode={handleToggleWalkMode}
        onToggleGrid={() => handleDisplayChange({ showGrid: !display.showGrid })}
        onResetCamera={() => handleSelectPreset('overview')}
      />

      {/* 1.65m 1st-Person Walkthrough Controller Overlay */}
      {walkMode && (
        <WalkthroughOverlay
          eyeHeight={eyeHeight}
          autoTour={autoTour}
          tourSpeed={tourSpeed}
          tourCaption={tourCaption}
          dockExpanded={dockExpanded}
          onWalkAction={handleWalkAction}
          onEyeHeightChange={handleEyeHeightChange}
          onTourSpeedChange={handleTourSpeedChange}
          onToggleAutoTour={handleToggleAutoTour}
          onExitWalkMode={() => engineRef.current?.setWalkMode(false)}
        />
      )}

      {/* Room Detail Inspector Card */}
      {selectedRoom && (
        <RoomInspectorCard
          room={selectedRoom}
          dockExpanded={dockExpanded}
          onClose={() => setSelectedRoomId(null)}
          onFlyToRoom={handleSelectRoom}
        />
      )}

      {/* Unified Collapsible Bottom Control Dock */}
      <BottomControlDock
        expanded={dockExpanded}
        activeTab={activeTab}
        mode={mode}
        namingTheme={namingTheme}
        walkMode={walkMode}
        autoTour={autoTour}
        tourSpeed={tourSpeed}
        mezzanine={mezzanine}
        display={display}
        pose={pose}
        selectedRoomId={selectedRoom?.id ?? null}
        activePresetId={activePresetId}
        onToggleExpanded={() => setDockExpanded((prev) => !prev)}
        onTabChange={setActiveTab}
        onModeChange={handleModeChange}
        onNamingThemeChange={handleNamingThemeChange}
        onToggleWalkMode={handleToggleWalkMode}
        onToggleAutoTour={handleToggleAutoTour}
        onTourSpeedChange={handleTourSpeedChange}
        onSelectPreset={handleSelectPreset}
        onMezzanineChange={handleMezzanineChange}
        onDisplayChange={handleDisplayChange}
        onSelectRoom={handleSelectRoom}
        onNavigateMinimap={handleNavigateMinimap}
      />
    </main>
  );
}
