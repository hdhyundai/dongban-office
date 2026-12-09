import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { BottomControlDock } from './components/BottomControlDock';
import { FloorPlan2DFallback } from './components/FloorPlan2DFallback';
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
  TourStopInfo,
  WalkAction,
} from './types/simulator';

export default function App() {
  const canvasMountRef = useRef<HTMLDivElement | null>(null);
  const engineRef = useRef<SimulatorEngine | null>(null);
  const labelRefs = useRef<Record<string, HTMLButtonElement | null>>({});

  const [mode, setMode] = useState<SceneMode>('plan5');
  const [namingTheme, setNamingTheme] = useState<NamingTheme>('value');
  const [walkMode, setWalkMode] = useState<boolean>(true);
  const [autoTour, setAutoTour] = useState<boolean>(true);
  const [tourSpeed, setTourSpeed] = useState<number>(1.0);
  const [tourCaption, setTourCaption] = useState<string | null>(null);
  const [tourStopInfo, setTourStopInfo] = useState<TourStopInfo | null>(null);
  const [eyeHeight, setEyeHeight] = useState<number>(2.4);
  const remodelEyeHeightRef = useRef<number>(2.4);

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
  const [webglError, setWebglError] = useState<string | null>(null);
  const [retryNonce, setRetryNonce] = useState<number>(0);
  const [pose, setPose] = useState<CameraPose>({
    posX: 6,
    posY: 44,
    posZ: 21.4,
    tgtX: 0,
    tgtZ: 21.4,
  });

  const initialStateRef = useRef({
    mode,
    namingTheme,
    mezzanine,
    display,
    tourSpeed,
    eyeHeight,
  });
  initialStateRef.current = {
    mode,
    namingTheme,
    mezzanine,
    display,
    tourSpeed,
    eyeHeight,
  };

  const activeRooms = useMemo(
    () => getRoomsForModeAndTheme(mode, namingTheme),
    [mode, namingTheme]
  );

  const selectedRoom = useMemo(
    () => (selectedRoomId ? activeRooms.find((r) => r.id === selectedRoomId) ?? null : null),
    [activeRooms, selectedRoomId]
  );

  // Mount Three.js SimulatorEngine once in isolated container (with resilient retry on WebGL failure)
  useEffect(() => {
    const mountEl = canvasMountRef.current;
    if (!mountEl) return;

    setWebglError(null);
    setContextLost(false);

    const snapshot = initialStateRef.current;
    let engine: SimulatorEngine;
    try {
      engine = new SimulatorEngine(
        mountEl,
        snapshot.mezzanine,
        {
          onPoseUpdate: (nextPose) => setPose(nextPose),
          onContextLost: (lost) => setContextLost(lost),
          getLabelElement: (roomId) => labelRefs.current[roomId] ?? null,
          onWalkModeChange: (active) => setWalkMode(active),
          onAutoTourChange: (active) => setAutoTour(active),
          onTourCaptionChange: (caption) => setTourCaption(caption),
          onTourStopChange: (info) => setTourStopInfo(info),
        },
        snapshot.namingTheme,
        snapshot.mode
      );
      engine.setDisplayOptions(snapshot.display);
      engine.setEyeHeight(snapshot.eyeHeight);
      engine.setTourSpeed(snapshot.tourSpeed);
      engine.setAutoTour(true);
      engineRef.current = engine;
    } catch (err) {
      const msg = err instanceof Error ? err.message : 'WebGL 컨텍스트를 생성할 수 없습니다.';
      setWebglError(msg);
      engineRef.current = null;
      return;
    }

    return () => {
      engine.dispose();
      engineRef.current = null;
    };
  }, [retryNonce]);

  // Re-project 3D room labels cleanly whenever mode or naming theme updates
  useEffect(() => {
    engineRef.current?.requestRender();
  }, [mode, namingTheme]);

  // Only stream camera pose into React state while the 2D Minimap tab is actually visible
  useEffect(() => {
    engineRef.current?.setPoseUpdatesEnabled(dockExpanded && activeTab === 'minimap');
  }, [dockExpanded, activeTab]);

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
    const nextEyeHeight = nextMode === 'before' ? 1.65 : remodelEyeHeightRef.current;
    setMode(nextMode);
    setEyeHeight(nextEyeHeight);
    setActivePresetId(null);
    if (engineRef.current) {
      engineRef.current.setMode(nextMode);
      engineRef.current.setEyeHeight(nextEyeHeight);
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

  const handleEyeHeightChange = useCallback(
    (nextHeight: number) => {
      setEyeHeight(nextHeight);
      if (mode !== 'before') {
        remodelEyeHeightRef.current = nextHeight;
      }
      engineRef.current?.setEyeHeight(nextHeight);
    },
    [mode]
  );

  const handleTourSpeedChange = useCallback((nextSpeed: number) => {
    setTourSpeed(nextSpeed);
    engineRef.current?.setTourSpeed(nextSpeed);
  }, []);

  const handleStepTourStop = useCallback((direction: 1 | -1) => {
    setActivePresetId(null);
    engineRef.current?.stepTourStop(direction);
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
      const nextEyeHeight = remodelEyeHeightRef.current;
      setMode('plan1');
      setEyeHeight(nextEyeHeight);
      setActivePresetId(null);
      engineRef.current?.setMode('plan1');
      engineRef.current?.setEyeHeight(nextEyeHeight);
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

  const handleToggleGrid = useCallback(() => {
    setDisplay((prev) => {
      const next = { ...prev, showGrid: !prev.showGrid };
      engineRef.current?.setDisplayOptions(next);
      return next;
    });
  }, []);

  const handleResetCamera = useCallback(() => {
    setActivePresetId('overview');
    engineRef.current?.flyToPreset('overview');
  }, []);

  const handleExitWalkMode = useCallback(() => {
    engineRef.current?.setWalkMode(false);
  }, []);

  const handleCloseRoom = useCallback(() => {
    setSelectedRoomId(null);
  }, []);

  const handleToggleDock = useCallback(() => {
    setDockExpanded((prev) => !prev);
  }, []);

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
              style={{ display: 'none', top: 0, left: 0, willChange: 'transform' }}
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

      {/* Interactive 2D Blueprint Fallback when WebGL is temporarily unavailable or lost */}
      {(contextLost || webglError) && (
        <FloorPlan2DFallback
          mode={mode}
          namingTheme={namingTheme}
          mezzanine={mezzanine}
          selectedRoomId={selectedRoom?.id ?? null}
          reason={webglError}
          isContextLost={contextLost}
          onSelectRoom={handleInspectLabel}
          onRetryWebGL={() => setRetryNonce((n) => n + 1)}
        />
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
        onToggleGrid={handleToggleGrid}
        onResetCamera={handleResetCamera}
      />

      {/* 1.65m 1st-Person Walkthrough Controller Overlay */}
      {walkMode && !contextLost && !webglError && (
        <WalkthroughOverlay
          eyeHeight={eyeHeight}
          autoTour={autoTour}
          tourSpeed={tourSpeed}
          tourCaption={tourCaption}
          tourStopInfo={tourStopInfo}
          dockExpanded={dockExpanded}
          onWalkAction={handleWalkAction}
          onEyeHeightChange={handleEyeHeightChange}
          onTourSpeedChange={handleTourSpeedChange}
          onToggleAutoTour={handleToggleAutoTour}
          onStepTourStop={handleStepTourStop}
          onExitWalkMode={handleExitWalkMode}
        />
      )}

      {/* Room Detail Inspector Card */}
      {selectedRoom && (
        <RoomInspectorCard
          room={selectedRoom}
          dockExpanded={dockExpanded}
          onClose={handleCloseRoom}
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
        onToggleExpanded={handleToggleDock}
        onTabChange={setActiveTab}
        onModeChange={handleModeChange}
        onNamingThemeChange={handleNamingThemeChange}
        onToggleWalkMode={handleToggleWalkMode}
        onToggleAutoTour={handleToggleAutoTour}
        onTourSpeedChange={handleTourSpeedChange}
        onStepTourStop={handleStepTourStop}
        onSelectPreset={handleSelectPreset}
        onMezzanineChange={handleMezzanineChange}
        onDisplayChange={handleDisplayChange}
        onSelectRoom={handleSelectRoom}
        onNavigateMinimap={handleNavigateMinimap}
      />
    </main>
  );
}
