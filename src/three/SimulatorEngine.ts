import * as THREE from 'three';
import { OrbitControls } from 'three/examples/jsm/controls/OrbitControls.js';
import { RoomEnvironment } from 'three/examples/jsm/environments/RoomEnvironment.js';
import {
  CAM_PRESETS,
  PLAN_LAYOUT_SPECS,
  PLAN_SUMMARIES,
  ROOM_NAMING_THEMES,
  ROOMS_BY_MODE,
} from '../data/floorPlanData';
import type {
  CameraPose,
  DisplayOptions,
  MezzanineConfig,
  NamingTheme,
  RoomNamingRole,
  RoomZone,
  SceneMode,
  WalkAction,
} from '../types/simulator';
import { createMaterialLibrary, type MaterialLibrary } from './materials';
import { buildCornerMezzanineStructures } from './mezzanineBuilder';
import {
  PLAN_INTERIOR_PALETTES,
  buildRemodelPlan1,
  buildRemodelPlan2,
  buildRemodelPlan3,
  buildRemodelPlan4,
  buildRemodelPlan5,
  buildRemodelPlan6,
  buildRemodelPlan7,
  buildRemodelPlan8,
} from './remodelBuilders';
import {
  buildBeforeScene,
  buildGridOverlay,
  buildSharedShellAndFixedRooms,
} from './sceneBuilders';
import {
  createProceduralTextures,
  updateSignMeshText,
  type ProceduralTextures,
} from './textures';

type RemodelMode = Exclude<SceneMode, 'before'>;

interface OriginalMaterialState {
  transparent: boolean;
  opacity: number;
  depthWrite: boolean;
}

interface CameraGoal {
  pos: THREE.Vector3;
  tgt: THREE.Vector3;
}

interface TourWaypoint {
  pos: [number, number, number];
  lookAt: [number, number, number];
  caption: string;
  duration: number;
  minStay?: number;
}

interface RookiePatrolData {
  waypoints: [number, number][];
  speed: number;
  pauseSec: number;
  phaseOffset: number;
  lidarTurret: THREE.Object3D;
  eyes: THREE.Mesh[];
}

interface RookieBotHandle {
  bot: THREE.Group;
  data: RookiePatrolData;
  segMoveDurations: number[];
  totalCycle: number;
}

export interface EngineCallbacks {
  onPoseUpdate: (pose: CameraPose) => void;
  onContextLost: (lost: boolean) => void;
  getLabelElement: (roomId: string) => HTMLButtonElement | null;
  onWalkModeChange?: (active: boolean) => void;
  onAutoTourChange?: (active: boolean) => void;
  onTourCaptionChange?: (caption: string | null) => void;
}

function detectSoftwareWebGL(): boolean {
  try {
    const gl = document.createElement('canvas').getContext('webgl2');
    if (!gl) return true;
    const ext = gl.getExtension('WEBGL_debug_renderer_info');
    const param = ext ? ext.UNMASKED_RENDERER_WEBGL : gl.RENDERER;
    const gpu = String(gl.getParameter(param));
    gl.getExtension('WEBGL_lose_context')?.loseContext();
    return /SwiftShader|llvmpipe|softpipe|Software|Basic Render/i.test(gpu);
  } catch {
    return true;
  }
}

function shortestAngleDiff(current: number, target: number): number {
  return Math.atan2(Math.sin(target - current), Math.cos(target - current));
}

function dampAngle(current: number, target: number, lambda: number, dt: number): number {
  return current + shortestAngleDiff(current, target) * (1 - Math.exp(-lambda * dt));
}

function smootherstep(x: number): number {
  const t = THREE.MathUtils.clamp(x, 0, 1);
  return t * t * t * (t * (t * 6 - 15) + 10);
}

export class SimulatorEngine {
  private container: HTMLElement;
  private callbacks: EngineCallbacks;
  private isSoftwareGl: boolean;
  private clampedAniso: number;

  private scene: THREE.Scene;
  private camera: THREE.PerspectiveCamera;
  private renderer: THREE.WebGLRenderer;
  private controls: OrbitControls;
  private envRenderTarget: THREE.WebGLRenderTarget | null = null;

  private tex: ProceduralTextures;
  private mats: MaterialLibrary;
  private sharedMaterialsSet: Set<THREE.Material>;
  private fadeableWallMaterials: THREE.MeshStandardMaterial[];
  private originalMatStates = new WeakMap<THREE.Material, OriginalMaterialState>();

  private sharedGroup = new THREE.Group();
  private beforeGroup = new THREE.Group();
  private planGroups: Record<RemodelMode, THREE.Group> = {
    plan1: new THREE.Group(),
    plan2: new THREE.Group(),
    plan3: new THREE.Group(),
    plan4: new THREE.Group(),
    plan5: new THREE.Group(),
    plan6: new THREE.Group(),
    plan7: new THREE.Group(),
    plan8: new THREE.Group(),
  };
  private mezGroup = new THREE.Group();
  private xrayGroup = new THREE.Group();
  private mezXrayGroup = new THREE.Group();
  private gridGroup = new THREE.Group();

  private mode: SceneMode = 'before';
  private namingTheme: NamingTheme = 'value';
  private currentMezConfig: MezzanineConfig;
  private display: DisplayOptions = {
    showLabels: true,
    showGrid: false,
    wallTransparent: false,
    xray: false,
  };

  private keys: Record<string, boolean> = {};
  private cameraGoal: CameraGoal | null = null;
  private cameraGoalElapsed = 0;
  private labelAnchors: { id: string; pos: THREE.Vector3 }[] = [];

  // 1st-Person Walkthrough & Auto-Tour State
  private walkMode = false;
  private eyeHeight = 1.65;
  private walkPos = new THREE.Vector3(0, 1.65, -4.0);
  private walkYaw = 0; // 0 = looking +Z
  private walkPitch = 0.146;
  private targetWalkPos = new THREE.Vector3(0, 1.65, -4.0);
  private targetWalkYaw = 0;
  private targetWalkPitch = 0.146;
  private walkActions: Partial<Record<WalkAction, boolean>> = {};
  private isPointerLooking = false;
  private isPointerMoving = false;
  private activePointerId: number | null = null;
  private lastPointerX = 0;
  private lastPointerY = 0;

  private autoTour = false;
  private tourSpeedMultiplier = 1.0;
  private tourWaypointIdx = 0;
  private tourSegmentElapsed = 0;
  private tourSegStartPos = new THREE.Vector3(0, 1.65, -4.0);
  private tourSegStartYaw = 0;
  private tourSegStartPitch = 0.146;
  private tourSegEndPos = new THREE.Vector3(0, 1.65, -4.0);
  private tourSegEndYaw = 0;
  private tourSegEndPitch = 0.146;
  private tourSegDuration = 3.0;
  private tourCmdPos = new THREE.Vector3(0, 1.65, -4.0);
  private tourCmdYaw = 0;
  private tourCmdPitch = 0.146;
  private lastReportedCaption: string | null = null;

  // Naver 1784 Autonomous Rookie Delivery Robots
  private rookieBots: RookieBotHandle[] = [];
  private rookieElapsed = 0;

  // Render scheduling (on-demand + software-GL fence pacing)
  private disposed = false;
  private frameId = 0;
  private renderBusy = false;
  private renderDirty = false;
  private lastTickTime = 0;
  private resizeObserver: ResizeObserver;

  // Pre-allocated math vectors & raycast helpers (zero GC in render loop)
  private readonly _projVec = new THREE.Vector3();
  private readonly _fwdVec = new THREE.Vector3();
  private readonly _rgtVec = new THREE.Vector3();
  private readonly _mvVec = new THREE.Vector3();
  private readonly _upVec = new THREE.Vector3(0, 1, 0);
  private readonly _raycaster = new THREE.Raycaster();
  private readonly _ndcVec = new THREE.Vector2();
  private readonly _walkPlane = new THREE.Plane(new THREE.Vector3(0, 1, 0), -1.65);
  private readonly _hitPoint = new THREE.Vector3();

  constructor(
    container: HTMLElement,
    initialMez: MezzanineConfig,
    callbacks: EngineCallbacks,
    initialNamingTheme: NamingTheme = 'value'
  ) {
    this.container = container;
    this.callbacks = callbacks;
    this.currentMezConfig = { ...initialMez };
    this.namingTheme = initialNamingTheme;
    this.isSoftwareGl = detectSoftwareWebGL();

    const width = Math.max(1, container.clientWidth);
    const height = Math.max(1, container.clientHeight);

    this.scene = new THREE.Scene();
    this.scene.background = new THREE.Color(0x090f1d);
    this.scene.fog = new THREE.FogExp2(0x090f1d, 0.0034);

    this.camera = new THREE.PerspectiveCamera(43, width / height, 0.1, 180);
    this.camera.position.set(6, 44, 21.4);
    this.camera.up.set(0, 1, 0);

    this.renderer = new THREE.WebGLRenderer({
      antialias: !this.isSoftwareGl,
      powerPreference: 'high-performance',
    });
    this.renderer.setSize(width, height);
    this.renderer.setPixelRatio(
      this.isSoftwareGl ? 1 : Math.min(window.devicePixelRatio, 2)
    );
    this.renderer.outputColorSpace = THREE.SRGBColorSpace;
    this.renderer.toneMapping = THREE.ACESFilmicToneMapping;
    this.renderer.toneMappingExposure = 1.12;
    this.renderer.shadowMap.enabled = !this.isSoftwareGl;
    this.renderer.shadowMap.type = THREE.PCFSoftShadowMap;
    this.renderer.domElement.style.display = 'block';
    this.renderer.domElement.style.width = '100%';
    this.renderer.domElement.style.height = '100%';
    this.renderer.domElement.style.outline = 'none';
    container.appendChild(this.renderer.domElement);

    // Studio environment reflection via PMREMGenerator + RoomEnvironment
    const pmrem = new THREE.PMREMGenerator(this.renderer);
    this.envRenderTarget = pmrem.fromScene(new RoomEnvironment(), 0.04);
    this.scene.environment = this.envRenderTarget.texture;
    pmrem.dispose();

    this.controls = new OrbitControls(this.camera, this.renderer.domElement);
    this.controls.target.set(0, 0, 21.4);
    this.controls.enableDamping = !this.isSoftwareGl;
    this.controls.dampingFactor = 0.077;
    this.controls.panSpeed = 1.1;
    this.controls.rotateSpeed = 1.1;
    this.controls.zoomSpeed = 1.1;
    this.controls.maxPolarAngle = Math.PI * 0.495;
    this.controls.minDistance = 1.2;
    this.controls.maxDistance = 76;
    this.controls.addEventListener('start', this.handleControlsStart);
    this.controls.addEventListener('change', this.handleControlsChange);

    const maxAniso = this.renderer.capabilities.getMaxAnisotropy();
    this.clampedAniso = Math.max(1, Math.min(maxAniso, 8));
    this.tex = createProceduralTextures(maxAniso);
    this.mats = createMaterialLibrary(this.tex);

    this.sharedMaterialsSet = new Set(
      Object.values(this.mats).filter((v): v is THREE.Material => v instanceof THREE.Material)
    );
    this.fadeableWallMaterials = [
      this.mats.wallFadeable,
      this.mats.wallBeigeFadeable,
      this.mats.wallOakFadeable,
      this.mats.wallSandwichFadeable,
      this.mats.wallTambaFadeable,
      this.mats.wallTechWhiteFadeable,
      this.mats.wallGreigeFadeable,
      this.mats.wallAcousticSlateFadeable,
      this.mats.wallTechWoodFadeable,
    ];

    this.gridGroup.visible = false;
    this.xrayGroup.visible = false;
    this.mezXrayGroup.visible = false;
    this.scene.add(
      this.sharedGroup,
      this.beforeGroup,
      this.planGroups.plan1,
      this.planGroups.plan2,
      this.planGroups.plan3,
      this.planGroups.plan4,
      this.planGroups.plan5,
      this.planGroups.plan6,
      this.planGroups.plan7,
      this.planGroups.plan8,
      this.mezGroup,
      this.xrayGroup,
      this.mezXrayGroup,
      this.gridGroup
    );

    this.setupLighting();

    const buildCtx = {
      sharedGroup: this.sharedGroup,
      beforeGroup: this.beforeGroup,
      xrayGroup: this.xrayGroup,
      gridGroup: this.gridGroup,
      mats: this.mats,
      tex: this.tex,
      anisotropy: this.clampedAniso,
    };

    const remodelCtx = {
      mats: this.mats,
      tex: this.tex,
      anisotropy: this.clampedAniso,
      initialNamingTheme: this.namingTheme,
    };

    buildGridOverlay(buildCtx);
    buildSharedShellAndFixedRooms(buildCtx);
    buildBeforeScene(buildCtx);
    buildRemodelPlan1(this.planGroups.plan1, remodelCtx);
    buildRemodelPlan2(this.planGroups.plan2, remodelCtx);
    buildRemodelPlan3(this.planGroups.plan3, remodelCtx);
    buildRemodelPlan4(this.planGroups.plan4, remodelCtx);
    buildRemodelPlan5(this.planGroups.plan5, remodelCtx);
    buildRemodelPlan6(this.planGroups.plan6, remodelCtx);
    buildRemodelPlan7(this.planGroups.plan7, remodelCtx);
    buildRemodelPlan8(this.planGroups.plan8, remodelCtx);

    this.collectRookieBots();
    this.rebuildActiveMezzanine();
    this.refreshLabelAnchors();
    this.applySceneVisibility();

    if (!this.isSoftwareGl) {
      this.renderer.compile(this.scene, this.camera);
    }

    // Event Listeners
    const dom = this.renderer.domElement;
    dom.addEventListener('webglcontextlost', this.handleContextLost, false);
    dom.addEventListener('webglcontextrestored', this.handleContextRestored, false);
    dom.addEventListener('pointerdown', this.handlePointerDown);
    dom.addEventListener('pointermove', this.handlePointerMove);
    dom.addEventListener('pointerup', this.handlePointerUp);
    dom.addEventListener('pointercancel', this.handlePointerUp);
    dom.addEventListener('wheel', this.handleWheel, { passive: false });
    dom.addEventListener('dblclick', this.handleDoubleClick);
    dom.addEventListener('contextmenu', this.handleContextMenu);
    window.addEventListener('keydown', this.handleKeyDown);
    window.addEventListener('keyup', this.handleKeyUp);

    this.resizeObserver = new ResizeObserver(this.handleResize);
    this.resizeObserver.observe(container);

    this.lastTickTime = performance.now();
    this.requestRender();
  }

  private setupLighting() {
    this.scene.add(new THREE.HemisphereLight(0xfffdf8, 0x3b475a, 0.94));

    const sun = new THREE.DirectionalLight(0xfff8e8, 1.32);
    sun.position.set(26, 22, 21.4);
    sun.target.position.set(0, 0, 21.4);
    this.scene.add(sun.target);

    if (!this.isSoftwareGl) {
      sun.castShadow = true;
      sun.shadow.mapSize.set(4096, 4096);
      sun.shadow.camera.near = 2;
      sun.shadow.camera.far = 70;
      sun.shadow.camera.left = -24;
      sun.shadow.camera.right = 24;
      sun.shadow.camera.top = 24;
      sun.shadow.camera.bottom = -24;
      sun.shadow.bias = -0.00035;
      sun.shadow.normalBias = 0.018;
      sun.shadow.radius = 2;
    }
    this.scene.add(sun);

    // Cool architectural sky bounce from -X wing + soft warm skylight rim from +Z
    const fill = new THREE.DirectionalLight(0xe0f2fe, 0.52);
    fill.position.set(-22, 16, 21.4);
    this.scene.add(fill);

    const rim = new THREE.DirectionalLight(0xffedd5, 0.34);
    rim.position.set(14, 12, 46);
    this.scene.add(rim);
  }

  private refreshLabelAnchors() {
    const rooms = ROOMS_BY_MODE[this.mode];
    this.labelAnchors = rooms.map((r) => ({
      id: r.id,
      pos: new THREE.Vector3((r.x1 + r.x2) / 2, 2.75, (r.z1 + r.z2) / 2),
    }));
  }

  private rebuildActiveMezzanine() {
    const activePlan: RemodelMode = this.mode === 'before' ? 'plan1' : this.mode;
    const anchors = PLAN_SUMMARIES[activePlan].mezzanineAnchors;
    const cafeTheme = PLAN_INTERIOR_PALETTES[activePlan].cafeTheme;
    buildCornerMezzanineStructures(
      this.mezGroup,
      this.mezXrayGroup,
      this.currentMezConfig,
      anchors,
      this.mats,
      this.tex,
      this.sharedMaterialsSet,
      this.namingTheme,
      this.clampedAniso,
      cafeTheme
    );
  }

  public setMode(mode: SceneMode) {
    this.mode = mode;
    if (mode !== 'before') {
      this.rebuildActiveMezzanine();
    }
    this.refreshLabelAnchors();
    this.applySceneVisibility();
    this.applyMaterialOverrides();
    if (this.autoTour) {
      const wps = this.getTourWaypoints();
      if (wps[0]) {
        const pose0 = this.computeWaypointPose(wps[0]);
        this.walkPos.set(wps[0].pos[0], wps[0].pos[1], wps[0].pos[2]);
        this.walkYaw = pose0.yaw;
        this.walkPitch = pose0.pitch;
        this.tourCmdPos.copy(this.walkPos);
        this.tourCmdYaw = this.walkYaw;
        this.tourCmdPitch = this.walkPitch;
        this.syncWalkTargetsToCurrent();
        this.applyWalkPoseToCamera();
        this.beginTourSegment(wps.length > 1 ? 1 : 0, wps);
      }
    }
    this.lastTickTime = performance.now();
    this.requestRender();
  }

  public setNamingTheme(theme: NamingTheme) {
    this.namingTheme = theme;
    const themeMap = ROOM_NAMING_THEMES[theme];
    const groups = [
      this.sharedGroup,
      this.planGroups.plan1,
      this.planGroups.plan2,
      this.planGroups.plan3,
      this.planGroups.plan4,
      this.planGroups.plan5,
      this.planGroups.plan6,
      this.planGroups.plan7,
      this.planGroups.plan8,
      this.mezGroup,
    ];

    groups.forEach((grp) => {
      grp.traverse((obj) => {
        if (obj instanceof THREE.Mesh && obj.userData?.namingRole) {
          const role = obj.userData.namingRole as RoomNamingRole;
          const entry = themeMap[role];
          if (entry) {
            updateSignMeshText(obj, entry.doorSign);
          }
        }
      });
    });

    if (this.autoTour) {
      const wps = this.getTourWaypoints();
      this.reportTourCaption(wps[this.tourWaypointIdx]?.caption ?? null);
    }
    this.requestRender();
  }

  public setDisplayOptions(options: DisplayOptions) {
    this.display = { ...options };
    this.gridGroup.visible = this.display.showGrid;
    this.applySceneVisibility();
    this.applyMaterialOverrides();
    this.updateLabelsDOM();
    this.requestRender();
  }

  public updateMezzanine(config: MezzanineConfig) {
    this.currentMezConfig = { ...config };
    this.rebuildActiveMezzanine();
    this.applySceneVisibility();
    this.applyMaterialOverrides();
    this.requestRender();
  }

  // ==================== 1.65m EYE-LEVEL WALKTHROUGH & AUTO-TOUR ====================

  private syncWalkTargetsToCurrent() {
    this.targetWalkPos.copy(this.walkPos);
    this.targetWalkYaw = this.walkYaw;
    this.targetWalkPitch = this.walkPitch;
  }

  private applyWalkPoseToCamera() {
    this.walkPos.x = THREE.MathUtils.clamp(this.walkPos.x, -8.45, 8.45);
    this.walkPos.z = THREE.MathUtils.clamp(this.walkPos.z, -4.8, 42.2);
    this.walkPos.y = THREE.MathUtils.clamp(this.walkPos.y, 1.05, 3.78);
    this.walkPitch = THREE.MathUtils.clamp(this.walkPitch, -0.98, 0.98);

    this.targetWalkPos.x = THREE.MathUtils.clamp(this.targetWalkPos.x, -8.45, 8.45);
    this.targetWalkPos.z = THREE.MathUtils.clamp(this.targetWalkPos.z, -4.8, 42.2);
    this.targetWalkPos.y = THREE.MathUtils.clamp(this.targetWalkPos.y, 1.05, 3.78);
    this.targetWalkPitch = THREE.MathUtils.clamp(this.targetWalkPitch, -0.98, 0.98);

    const cosP = Math.cos(this.walkPitch);
    const fx = Math.sin(this.walkYaw) * cosP;
    const fy = Math.sin(this.walkPitch);
    const fz = Math.cos(this.walkYaw) * cosP;

    this.camera.position.copy(this.walkPos);
    this.controls.target.set(
      this.walkPos.x + fx * 3.0,
      this.walkPos.y + fy * 3.0,
      this.walkPos.z + fz * 3.0
    );
    this.camera.lookAt(this.controls.target);
  }

  public setWalkMode(enabled: boolean, startAtEntrance = false) {
    if (this.walkMode === enabled && !startAtEntrance) return;
    this.walkMode = enabled;
    this.cameraGoal = null;

    if (enabled) {
      this.controls.enabled = false;
      this.camera.fov = 54;
      this.camera.updateProjectionMatrix();
      this.renderer.domElement.style.cursor = 'grab';

      if (startAtEntrance || this.camera.position.y > 4.2) {
        this.walkPos.set(0, this.eyeHeight, -4.0);
        this.walkYaw = 0;
        this.walkPitch = 0.146;
      } else {
        this.walkPos.set(
          THREE.MathUtils.clamp(this.camera.position.x, -8.3, 8.3),
          THREE.MathUtils.clamp(this.camera.position.y, 1.15, 3.75),
          THREE.MathUtils.clamp(this.camera.position.z, -4.8, 41.8)
        );
        this.camera.getWorldDirection(this._fwdVec);
        this.walkYaw = Math.atan2(this._fwdVec.x, this._fwdVec.z);
        this.walkPitch = THREE.MathUtils.clamp(
          Math.asin(THREE.MathUtils.clamp(this._fwdVec.y, -0.95, 0.95)),
          -0.65,
          0.65
        );
      }
      this.syncWalkTargetsToCurrent();
      this.applyWalkPoseToCamera();
    } else {
      if (this.autoTour) {
        this.autoTour = false;
        this.reportTourCaption(null);
        this.callbacks.onAutoTourChange?.(false);
      }
      this.walkActions = {};
      this.isPointerLooking = false;
      this.isPointerMoving = false;
      this.activePointerId = null;
      this.camera.fov = 43;
      this.camera.updateProjectionMatrix();
      this.controls.enabled = true;
      this.renderer.domElement.style.cursor = '';
    }

    this.callbacks.onWalkModeChange?.(enabled);
    this.lastTickTime = performance.now();
    this.requestRender();
  }

  public setEyeHeight(height: number) {
    this.eyeHeight = THREE.MathUtils.clamp(height, 1.15, 3.65);
    if (this.walkMode) {
      if (this.autoTour) {
        this.setAutoTour(false);
      }
      this.targetWalkPos.y = this.eyeHeight;
      this.lastTickTime = performance.now();
      this.requestRender();
    }
  }

  public setWalkAction(action: WalkAction, active: boolean) {
    this.walkActions[action] = active;
    if (active) {
      if (!this.walkMode) {
        this.setWalkMode(true, false);
      }
      if (this.autoTour) {
        this.setAutoTour(false);
      }
      this.lastTickTime = performance.now();
      this.requestRender();
    }
  }

  private computeWaypointPose(wp: TourWaypoint) {
    const dx = wp.lookAt[0] - wp.pos[0];
    const dy = wp.lookAt[1] - wp.pos[1];
    const dz = wp.lookAt[2] - wp.pos[2];
    const horiz = Math.max(0.01, Math.hypot(dx, dz));
    return {
      yaw: Math.atan2(dx, dz),
      pitch: THREE.MathUtils.clamp(Math.atan2(dy, horiz), -0.95, 0.95),
    };
  }

  private beginTourSegment(idx: number, waypoints: TourWaypoint[]) {
    const len = waypoints.length;
    if (len === 0) return;
    this.tourWaypointIdx = ((idx % len) + len) % len;
    this.tourSegmentElapsed = 0;

    this.tourSegStartPos.copy(this.tourCmdPos);
    this.tourSegStartYaw = this.tourCmdYaw;
    this.tourSegStartPitch = this.tourCmdPitch;

    const target = waypoints[this.tourWaypointIdx];
    this.tourSegEndPos.set(target.pos[0], target.pos[1], target.pos[2]);
    const endPose = this.computeWaypointPose(target);
    this.tourSegEndYaw = endPose.yaw;
    this.tourSegEndPitch = endPose.pitch;

    const moveDist = this.tourSegStartPos.distanceTo(this.tourSegEndPos);
    const yawDelta = Math.abs(shortestAngleDiff(this.tourSegStartYaw, this.tourSegEndYaw));
    const pitchDelta = Math.abs(this.tourSegEndPitch - this.tourSegStartPitch);

    // Scale speed by 1.1x over previous pace (~1.63 m/s walk, ~0.63 rad/s turn) while keeping C2 smoothness
    const speedScale = 1.21;
    this.tourSegDuration =
      Math.max(
        target.duration,
        moveDist / 1.35,
        yawDelta / 0.52,
        pitchDelta / 0.45,
        2.4
      ) / speedScale;
    this.reportTourCaption(target.caption);
  }

  public setAutoTour(enabled: boolean) {
    if (enabled) {
      if (!this.walkMode) {
        this.setWalkMode(true, true);
      }
      this.autoTour = true;
      const wps = this.getTourWaypoints();
      if (wps[0]) {
        const pose0 = this.computeWaypointPose(wps[0]);
        this.walkPos.set(wps[0].pos[0], wps[0].pos[1], wps[0].pos[2]);
        this.walkYaw = pose0.yaw;
        this.walkPitch = pose0.pitch;
        this.tourCmdPos.copy(this.walkPos);
        this.tourCmdYaw = this.walkYaw;
        this.tourCmdPitch = this.walkPitch;
        this.syncWalkTargetsToCurrent();
        this.applyWalkPoseToCamera();
        this.beginTourSegment(wps.length > 1 ? 1 : 0, wps);
      }
      this.callbacks.onAutoTourChange?.(true);
      this.lastTickTime = performance.now();
      this.requestRender();
    } else {
      this.autoTour = false;
      this.syncWalkTargetsToCurrent();
      this.reportTourCaption(null);
      this.callbacks.onAutoTourChange?.(false);
      this.requestRender();
    }
  }

  public setTourSpeed(multiplier: number) {
    this.tourSpeedMultiplier = THREE.MathUtils.clamp(multiplier, 0.35, 2.5);
    this.requestRender();
  }

  private reportTourCaption(caption: string | null) {
    if (caption === this.lastReportedCaption) return;
    this.lastReportedCaption = caption;
    this.callbacks.onTourCaptionChange?.(caption);
  }

  private getMezStairGeometry(anchor: {
    xMin: number;
    zStart: number;
    maxW: number;
    maxL: number;
    kind: 'cafeLoft' | 'cabinetArchive';
    stairSide: 'zMin' | 'zMax';
    corridorSide: 'xMin' | 'xMax';
  }) {
    const h1 = this.currentMezConfig.h1;
    const slab = Math.max(0.15, this.currentMezConfig.slab);
    const deckY = h1 + slab;
    const clear2F = Math.max(0.65, 4.0 - deckY);
    const eyeY2F = Math.min(3.74, deckY + Math.max(0.55, clear2F * 0.62));

    const wX = Math.min(this.currentMezConfig.w, anchor.maxW);
    const lZ = Math.min(this.currentMezConfig.l, anchor.maxL);
    const xMin = anchor.xMin;
    const xMax = xMin + wX;
    const xMid = (xMin + xMax) / 2;
    const zMin = anchor.zStart;
    const zMax = zMin + lZ;
    const zMid = (zMin + zMax) / 2;

    const stairW = 0.8;
    const landingLen = 0.74;
    const stairX =
      anchor.corridorSide === 'xMin' ? xMin - stairW / 2 - 0.02 : xMax + stairW / 2 + 0.02;

    const minEntranceZone = Math.min(1.65, Math.max(1.18, lZ * 0.34));
    const maxAvailableForStairRun = Math.max(1.38, lZ - landingLen - minEntranceZone - 0.06);
    const topLandingCenterZ =
      anchor.stairSide === 'zMax' ? zMax - landingLen / 2 - 0.04 : zMin + landingLen / 2 + 0.04;
    const stairTopEdgeZ =
      anchor.stairSide === 'zMax'
        ? topLandingCenterZ - landingLen / 2
        : topLandingCenterZ + landingLen / 2;
    const descendDir = anchor.stairSide === 'zMax' ? -1 : 1;

    let runLen = Math.min(2.15, maxAvailableForStairRun);
    if (anchor.kind === 'cafeLoft' && anchor.stairSide === 'zMax' && stairTopEdgeZ > 14.6) {
      runLen = Math.min(runLen, Math.max(1.65, stairTopEdgeZ - 13.24));
    }
    const stairBottomZ = stairTopEdgeZ + descendDir * runLen;
    const clearBayStartZ = anchor.stairSide === 'zMax' ? zMin + 0.14 : stairBottomZ + 0.2;
    const clearBayEndZ = anchor.stairSide === 'zMax' ? stairBottomZ - 0.2 : zMax - 0.14;
    const doorMidZ = (clearBayStartZ + clearBayEndZ) / 2;

    return {
      xMin,
      xMax,
      xMid,
      zMin,
      zMax,
      zMid,
      wX,
      lZ,
      deckY,
      eyeY2F,
      stairX,
      topLandingCenterZ,
      stairTopEdgeZ,
      stairBottomZ,
      doorMidZ,
    };
  }

  private getTourWaypoints(): TourWaypoint[] {
    if (this.mode === 'before') {
      return [
        {
          pos: [0, 1.65, -4.0],
          lookAt: [0, 2.24, 0.0],
          caption: '동반성장부 · 상생협력부 정문 간판 & 출입구 (외부 출발)',
          duration: 3.0,
          minStay: 1.4,
        },
        {
          pos: [0, 1.65, -2.25],
          lookAt: [0, 2.15, 0.3],
          caption: '동반성장부 · 상생협력부 정문 포털 진입',
          duration: 2.8,
          minStay: 0.8,
        },
        {
          pos: [0, 1.65, 1.0],
          lookAt: [0, 1.55, 7.2],
          caption: '정문 통과 · 로비 복도 (리모델링 전)',
          duration: 3.0,
          minStay: 1.2,
        },
        {
          pos: [0, 1.65, 2.3],
          lookAt: [-4.5, 1.45, 2.55],
          caption: '여직원휴게실 (-X, Z=0~4.6m)',
          duration: 3.4,
        },
        {
          pos: [0, 1.65, 2.3],
          lookAt: [4.5, 1.45, 2.85],
          caption: '출입증 발급실 (+X, Z=0~4.6m)',
          duration: 3.4,
        },
        {
          pos: [0, 1.65, 6.8],
          lookAt: [-4.8, 1.45, 7.1],
          caption: '사내협력사 협의회 (-X, Z=4.6~9.0m)',
          duration: 3.4,
        },
        {
          pos: [0, 1.65, 6.8],
          lookAt: [5.0, 1.45, 7.35],
          caption: '외부 회의실 / 하청노조 교섭장 (+X, Z=4.6~9.0m)',
          duration: 3.6,
        },
        {
          pos: [0, 1.65, 10.1],
          lookAt: [-3.8, 1.45, 10.1],
          caption: 'Z=9.0m 중문 통과 · 탕비실(-X) & 안전게시판(+X)',
          duration: 3.6,
          minStay: 1.8,
        },
        {
          pos: [0, 1.65, 12.15],
          lookAt: [-4.8, 1.45, 14.2],
          caption: '공동근로복지기금실 (-X, Z=11.2~17.4m)',
          duration: 3.8,
          minStay: 2.0,
        },
        {
          pos: [2.3, 1.65, 13.8],
          lookAt: [5.2, 1.35, 19.8],
          caption: '동반성장부 4열 24석 개방 사무실 (+X, Z=10.0~29.6m)',
          duration: 4.5,
          minStay: 2.2,
        },
        {
          pos: [0, 1.65, 18.1],
          lookAt: [-4.6, 1.45, 20.1],
          caption: '소회의실 (-X, Z=17.4~22.8m) · 2번 기둥 복도',
          duration: 3.6,
          minStay: 1.8,
        },
        {
          pos: [0, 1.65, 24.95],
          lookAt: [-5.2, 1.45, 29.0],
          caption: '3번 기둥 뒤 상생협력부 유리문 & 개방 사무실 (-X, Z=22.8~37.2m)',
          duration: 4.2,
          minStay: 2.2,
        },
        {
          pos: [2.4, 1.65, 30.8],
          lookAt: [5.2, 1.35, 30.8],
          caption: '동반성장부 부서장석 & 내부회의 (+X, Z=29.6~32.0m)',
          duration: 3.6,
          minStay: 1.8,
        },
        {
          pos: [0, 1.65, 34.7],
          lookAt: [5.5, 1.45, 34.7],
          caption: '기존 상생·동반 담당실 (Z=32.0~37.5m, Z=32m 막힌 벽)',
          duration: 4.0,
          minStay: 2.0,
        },
        {
          pos: [0, 1.65, 38.3],
          lookAt: [4.8, 1.45, 39.8],
          caption: '끝단 상담/회의실 (+X, Z=37.5~42.8m)',
          duration: 3.6,
          minStay: 1.8,
        },
        {
          pos: [0, 1.65, 38.3],
          lookAt: [-4.8, 1.45, 39.8],
          caption: '끝단 휴게/탕비실 (-X, Z=37.2~42.8m)',
          duration: 3.6,
          minStay: 1.8,
        },
        {
          pos: [0, 1.65, 38.9],
          lookAt: [0.2, 1.45, 42.2],
          caption: 'Z=39.2m 끝단 보일러/세척실 전실',
          duration: 3.8,
          minStay: 2.0,
        },
      ];
    }

    const names = ROOM_NAMING_THEMES[this.namingTheme];
    const spec = PLAN_LAYOUT_SPECS[this.mode];
    const anchors = PLAN_SUMMARIES[this.mode].mezzanineAnchors;
    const cafeAnchor = anchors.find((a) => a.kind === 'cafeLoft') ?? anchors[0];
    const cabAnchor = anchors.find((a) => a.kind === 'cabinetArchive') ?? anchors[1];
    const cafeG = this.getMezStairGeometry(cafeAnchor);
    const cabG = this.getMezStairGeometry(cabAnchor);

    const unionEndZ = spec.unionEndZ ?? 4.6;
    const unionMidZ = unionEndZ / 2;
    const grandEndZ = spec.grandEndZ ?? unionEndZ + 6.4;
    const grandMidZ = (unionEndZ + grandEndZ) / 2;
    const grandDoorZ = unionEndZ + Math.min(1.25, (grandEndZ - unionEndZ) * 0.24);
    const medEndZ = spec.medEndZ ?? grandEndZ + 3.6;
    const medMidZ = (grandEndZ + medEndZ) / 2;
    const smallEndZ = spec.smallEndZ ?? spec.officeStartZ;
    const smallMidZ = (medEndZ + smallEndZ) / 2;

    const cafeEndZ = spec.cafeEndZ ?? spec.officeStartZ;
    const dongbanStartZ = spec.dongbanStartZ ?? spec.officeStartZ;
    const sangsaengStartZ = spec.sangsaengStartZ ?? spec.officeStartZ;
    const securityGateZ = spec.securityGateZ ?? spec.officeStartZ;
    const dongbanMidZ = (dongbanStartZ + spec.execStartZ) / 2;
    const sangsaengMidZ = (sangsaengStartZ + spec.execStartZ) / 2;
    const endMidZ = (spec.execStartZ + 42.8) / 2;

    const eye1F = 1.65;
    const midCafeStairY = (eye1F + cafeG.eyeY2F) / 2;
    const midCafeStairZ = (cafeG.stairBottomZ + cafeG.topLandingCenterZ) / 2;
    const midCabStairY = (eye1F + cabG.eyeY2F) / 2;
    const midCabStairZ = (cabG.stairBottomZ + cabG.topLandingCenterZ) / 2;

    const wps: TourWaypoint[] = [
      // 0. Outside Main Entrance facing "동반성장부 · 상생협력부" signboard cleanly
      {
        pos: [0, eye1F, -4.0],
        lookAt: [0, 2.24, 0.0],
        caption: '동반성장부 · 상생협력부 정문 간판 & 출입구 (외부 출발)',
        duration: 3.0,
        minStay: 1.4,
      },
      // 1. Approaching portal while keeping entrance signboard in upper frame
      {
        pos: [0, eye1F, -2.25],
        lookAt: [0, 2.15, 0.3],
        caption: '동반성장부 · 상생협력부 정문 포털 진입',
        duration: 2.8,
        minStay: 0.8,
      },
      // 2. Entering Main Corridor
      {
        pos: [0, eye1F, 1.0],
        lookAt: [0, 1.58, 7.8],
        caption: '정문 통과 · 중앙 메인 복도 진입',
        duration: 3.0,
        minStay: 1.2,
      },
      // 2. ID Card Room (+X, 0 ~ 4.6m)
      {
        pos: [0.25, eye1F, 2.1],
        lookAt: [4.6, 1.35, 2.1],
        caption: `${names.idcard.short} 입구 (+X, 우편함 통합)`,
        duration: 2.6,
      },
      {
        pos: [3.25, eye1F, 2.45],
        lookAt: [5.4, 1.25, 3.8],
        caption: `${names.idcard.short} 내부 · 출입증 데스크 & 60구 우편함 월`,
        duration: 3.4,
      },
      {
        pos: [0.0, eye1F, 2.2],
        lookAt: [-2.2, 1.45, unionMidZ + 0.4],
        caption: '중앙 복도로 이동 · 협의회·복지통합실 방향',
        duration: 2.4,
      },
      // 3. Union & Welfare Room (-X, 0 ~ unionEndZ)
      {
        pos: [-2.55, eye1F, unionMidZ],
        lookAt: [-5.6, 1.2, unionMidZ],
        caption: `${names.union.short} 내부 · 라운지 소파 & 담당자 데스크`,
        duration: 3.6,
      },
      {
        pos: [0.0, eye1F, Math.max(4.0, unionMidZ + 1.2)],
        lookAt: [1.5, 1.45, 6.8],
        caption: `중앙 복도로 이동 · ${names.external.short} 방향`,
        duration: 2.5,
      },
      // 4. Harmony / External Meeting Room (+X, 4.6 ~ 9.0m)
      {
        pos: [2.75, eye1F, 6.8],
        lookAt: [6.4, 1.4, 6.8],
        caption: `${names.external.short} 내부 · 8인 월넛 테이블 & 4K 디스플레이`,
        duration: 3.6,
      },
      {
        pos: [0.0, eye1F, 7.2],
        lookAt: [-2.0, 1.55, grandDoorZ + 0.3],
        caption: `중앙 복도로 이동 · ${names.grand.short} 방향`,
        duration: 2.4,
      },
      // 5. Grand Conference Hall (-X, unionEndZ ~ grandEndZ)
      {
        pos: [-2.5, eye1F, grandMidZ + 0.3],
        lookAt: [-5.2, 1.75, unionEndZ + 0.4],
        caption: `${names.grand.short}(${spec.grandSeats}석) · 130" 화상 LED 월 & 보트형 회의 테이블`,
        duration: 4.0,
      },
      {
        pos: [0.0, eye1F, grandDoorZ + 0.4],
        lookAt: [1.8, 1.5, cafeG.doorMidZ],
        caption: `복도 이동 · ${names.cafeLoft.short} 방향`,
        duration: 2.5,
      },
      // 6. 2F Cafe Loft — 1F Barista Cafe
      {
        pos: [3.6, eye1F, cafeG.doorMidZ + 0.4],
        lookAt: [6.8, 1.35, cafeG.zMid + 0.4],
        caption: `${names.cafeLoft.short} 1층 · 에스프레소 바 · 디저트 쇼케이스 · 창가 바`,
        duration: 3.8,
      },
      // 7. 2F Cafe Loft — Ascend Stairs to 2F Creative Studio -> Inspect 2F -> Descend
      {
        pos: [cafeG.stairX, eye1F, cafeG.stairBottomZ - 0.55],
        lookAt: [cafeG.stairX, cafeG.eyeY2F, cafeG.topLandingCenterZ],
        caption: `${names.cafeLoft.short} · 2층 창의 스튜디오 계단 상승`,
        duration: 2.6,
      },
      {
        pos: [cafeG.stairX, midCafeStairY, midCafeStairZ],
        lookAt: [cafeG.xMid, cafeG.eyeY2F - 0.15, cafeG.topLandingCenterZ - 0.4],
        caption: `${names.cafeLoft.short} 2층으로 올라가는 중`,
        duration: 2.4,
      },
      {
        pos: [cafeG.stairX, cafeG.eyeY2F, cafeG.topLandingCenterZ],
        lookAt: [cafeG.xMid + 0.8, cafeG.eyeY2F - 0.25, cafeG.zMid],
        caption: `${names.cafeLoft.short} 2층 도착 · 포스트잇 아이디어 월 & 빈백 라운지`,
        duration: 2.8,
      },
      {
        pos: [cafeG.xMin + 1.35, cafeG.eyeY2F, cafeG.zMid + 0.3],
        lookAt: [cafeG.xMid + 1.1, cafeG.eyeY2F - 0.25, cafeG.zMax - 0.35],
        caption: `${names.cafeLoft.short} 2층 내부 · 브레인스토밍 월 & 창가 싱크 카운터`,
        duration: 4.0,
      },
      {
        pos: [cafeG.xMin + 1.5, cafeG.eyeY2F, cafeG.zMin + 1.1],
        lookAt: [cafeG.xMax - 0.8, cafeG.eyeY2F - 0.28, cafeG.zMax - 0.8],
        caption: `${names.cafeLoft.short} 2층 전체 조망 · 오크 서가 & 토고 빈백`,
        duration: 3.6,
      },
      {
        pos: [cafeG.stairX, cafeG.eyeY2F, cafeG.topLandingCenterZ],
        lookAt: [cafeG.stairX, eye1F, cafeG.stairBottomZ - 0.5],
        caption: `2층 창의 스튜디오 관람 완료 · 1층 복도로 하강`,
        duration: 2.4,
      },
      {
        pos: [cafeG.stairX, midCafeStairY, midCafeStairZ],
        lookAt: [0.0, eye1F, medMidZ],
        caption: '1층 복도로 내려가는 중',
        duration: 2.4,
      },
      // 8. Medium Video Conference Room (-X, grandEndZ ~ medEndZ)
      {
        pos: [0.0, eye1F, medMidZ],
        lookAt: [-5.5, 1.5, medMidZ],
        caption: `${names.medium.short}(${spec.medSeats}석 · 화상겸용) 입구 (-X)`,
        duration: 2.4,
      },
      {
        pos: [-2.6, eye1F, medMidZ],
        lookAt: [-8.4, 1.65, medMidZ],
        caption: `${names.medium.short} 내부 · 듀얼 75" 화상 디스플레이 & PTZ 카메라`,
        duration: 3.6,
      },
      {
        pos: [0.0, eye1F, medMidZ + 0.4],
        lookAt: [0.0, 1.55, smallMidZ + 1.2],
        caption: '복도 이동 · 다음 구역 진입',
        duration: 2.2,
      },
    ];

    // 9 & 10. Small Huddle Room vs Security Gate in exact physical Z order
    if (smallEndZ <= securityGateZ + 0.05) {
      wps.push(
        {
          pos: [-2.55, eye1F, smallMidZ],
          lookAt: [-8.2, 1.5, smallMidZ],
          caption: `${names.small.short}(${spec.smallSeats}석) 내부 · 집중 허들 테이블 & 65" 스크린`,
          duration: 3.4,
        },
        {
          pos: [0.0, eye1F, securityGateZ - 0.9],
          lookAt: [0.0, 1.55, securityGateZ + 6.5],
          caption: `보안게이트(Z=${securityGateZ}m) 통과 · 개방형 업무존 진입`,
          duration: 3.2,
        }
      );
    } else {
      wps.push(
        {
          pos: [0.0, eye1F, securityGateZ - 0.9],
          lookAt: [0.0, 1.55, securityGateZ + 6.5],
          caption: `보안게이트(Z=${securityGateZ}m) 통과 · 개방형 업무존 진입`,
          duration: 3.2,
        },
        {
          pos: [-2.55, eye1F, smallMidZ],
          lookAt: [-8.2, 1.5, smallMidZ],
          caption: `${names.small.short}(${spec.smallSeats}석) 내부 · 집중 허들 테이블 & 65" 스크린`,
          duration: 3.4,
        },
        {
          pos: [0.0, eye1F, smallMidZ + 0.6],
          lookAt: [1.5, 1.45, Math.max(cafeEndZ + 1.5, dongbanMidZ - 4.0)],
          caption: '복도 복귀 · 개방형 업무존 이동',
          duration: 2.2,
        }
      );
    }

    // 11. Dongban Open Office (+X, dongbanStartZ ~ execStartZ)
    wps.push(
      {
        pos: [0.0, eye1F, Math.max(cafeEndZ + 1.5, dongbanMidZ - 4.0)],
        lookAt: [5.2, 1.3, dongbanMidZ - 1.5],
        caption: `동반성장부 개방형 오피스 전면부 (+X, Z=${dongbanStartZ.toFixed(1)}~${spec.execStartZ.toFixed(1)}m)`,
        duration: 3.8,
      },
      {
        pos: [2.4, eye1F, dongbanMidZ + 2.2],
        lookAt: [5.4, 1.3, spec.execStartZ - 1.6],
        caption: '동반성장부 워크스테이션 · 협업 포드 & 부서장석 (Z=32m 벽 철거)',
        duration: 4.0,
      },
      // 12. Sangsaeng Open Office (-X, sangsaengStartZ ~ execStartZ)
      {
        pos: [0.0, eye1F, sangsaengMidZ - 2.6],
        lookAt: [-5.2, 1.3, sangsaengMidZ],
        caption: `상생협력부 개방형 오피스 전면부 (-X, Z=${sangsaengStartZ.toFixed(1)}~${spec.execStartZ.toFixed(1)}m)`,
        duration: 3.8,
      },
      {
        pos: [-2.4, eye1F, sangsaengMidZ + 2.6],
        lookAt: [-5.4, 1.3, spec.execStartZ - 1.6],
        caption: '상생협력부 대칭 오피스 · 폰부스/서가 & 부서장석',
        duration: 4.0,
      },
      // 13. Relocated Open Executive Suite (+X, execStartZ ~ 42.8m)
      {
        pos: [0.0, eye1F, spec.execStartZ + 1.0],
        lookAt: [5.6, 1.45, endMidZ],
        caption: `상생·동반 담당실 진입 (+X 끝단 오픈, Z=${spec.execStartZ.toFixed(1)}~42.8m)`,
        duration: 3.2,
      },
      {
        pos: [3.2, eye1F, endMidZ],
        lookAt: [7.2, 1.4, endMidZ + 0.6],
        caption: '상생·동반 담당실 내부 · 임원 데스크 · 6인 응접 테이블 & 라운지 체어',
        duration: 4.0,
      },
      // 14. 2F Shared Cabinet Archive — 1F Vault (-X, execStartZ ~ 42.8m)
      {
        pos: [0.0, eye1F, cabG.doorMidZ],
        lookAt: [cabG.xMid, 1.4, cabG.zMid],
        caption: `${names.cabinet2F.short} · 1F 캐비넷 전용실 입구 (-X)`,
        duration: 2.8,
      },
      {
        pos: [cabG.xMax - 0.85, eye1F, cabG.doorMidZ],
        lookAt: [cabG.xMin + 0.8, 1.3, cabG.zMid],
        caption: `${names.cabinet2F.short} 1층 · 양측 캐비넷 뱅크 & 중앙 분류 아일랜드`,
        duration: 3.8,
      },
      // 15. 2F Shared Cabinet Archive — Ascend Stairs -> Inspect 2F -> Descend -> Far Hall Vista
      {
        pos: [cabG.stairX, eye1F, cabG.stairBottomZ + 0.45],
        lookAt: [cabG.stairX, cabG.eyeY2F, cabG.topLandingCenterZ],
        caption: `${names.cabinet2F.short} · 2층 아카이브 데크 계단 상승`,
        duration: 2.6,
      },
      {
        pos: [cabG.stairX, midCabStairY, midCabStairZ],
        lookAt: [cabG.xMid, cabG.eyeY2F - 0.15, cabG.topLandingCenterZ + 0.3],
        caption: `${names.cabinet2F.short} 2층으로 올라가는 중`,
        duration: 2.4,
      },
      {
        pos: [cabG.stairX, cabG.eyeY2F, cabG.topLandingCenterZ],
        lookAt: [cabG.xMid - 0.5, cabG.eyeY2F - 0.2, cabG.zMid],
        caption: `${names.cabinet2F.short} 2층 도착 · 전고 캐비넷 & 인덱스 아카이브 박스`,
        duration: 2.8,
      },
      {
        pos: [cabG.xMid + 0.35, cabG.eyeY2F, cabG.zMid],
        lookAt: [cabG.xMin + 0.4, cabG.eyeY2F - 0.25, cabG.zMid + 0.35],
        caption: `${names.cabinet2F.short} 2층 내부 · 고밀도 서류 아카이브 & 후면 바인더 랙`,
        duration: 3.8,
      },
      {
        pos: [cabG.stairX, cabG.eyeY2F, cabG.topLandingCenterZ],
        lookAt: [cabG.stairX, eye1F, cabG.stairBottomZ + 0.45],
        caption: `2층 캐비넷실 관람 완료 · 1층 복도로 하강`,
        duration: 2.4,
      },
      {
        pos: [cabG.stairX, midCabStairY, midCabStairZ],
        lookAt: [0.0, eye1F, 40.2],
        caption: '1층 끝단 복도로 내려가는 중',
        duration: 2.4,
      },
      {
        pos: [0.0, eye1F, 40.6],
        lookAt: [0.0, 1.7, 22.0],
        caption: '끝단 복도 42.8m 전체 역방향 파노라마 (보일러실 완전 철거)',
        duration: 4.2,
      }
    );

    return wps;
  }

  private hasActiveWalkActions(): boolean {
    return Boolean(
      this.walkActions.forward ||
        this.walkActions.backward ||
        this.walkActions.strafeLeft ||
        this.walkActions.strafeRight ||
        this.walkActions.lookLeft ||
        this.walkActions.lookRight ||
        this.walkActions.lookUp ||
        this.walkActions.lookDown
    );
  }

  private stepWalkMode(dt: number): boolean {
    if (!this.walkMode) return false;

    // 1. C2 Quintic S-Curve + Steadicam Trailing Auto-Tour (Sequential 1F + 2F Coverage)
    if (this.autoTour) {
      const wps = this.getTourWaypoints();
      if (wps.length === 0) return false;

      const speedMult = this.tourSpeedMultiplier;
      this.tourSegmentElapsed += dt * speedMult;
      const rawU = THREE.MathUtils.clamp(
        this.tourSegmentElapsed / Math.max(0.2, this.tourSegDuration),
        0,
        1
      );
      const u = smootherstep(rawU);

      this.tourCmdPos.lerpVectors(this.tourSegStartPos, this.tourSegEndPos, u);
      const yawDiff = shortestAngleDiff(this.tourSegStartYaw, this.tourSegEndYaw);
      this.tourCmdYaw = this.tourSegStartYaw + yawDiff * u;
      this.tourCmdPitch = THREE.MathUtils.lerp(this.tourSegStartPitch, this.tourSegEndPitch, u);

      // Soft Steadicam low-pass trailing rounds doorway corners with zero sudden acceleration
      const posLambda = 5.57 * Math.max(0.75, speedMult);
      const rotLambda = 6.05 * Math.max(0.75, speedMult);
      this.walkPos.x = THREE.MathUtils.damp(this.walkPos.x, this.tourCmdPos.x, posLambda, dt);
      this.walkPos.y = THREE.MathUtils.damp(this.walkPos.y, this.tourCmdPos.y, posLambda, dt);
      this.walkPos.z = THREE.MathUtils.damp(this.walkPos.z, this.tourCmdPos.z, posLambda, dt);
      this.walkYaw = dampAngle(this.walkYaw, this.tourCmdYaw, rotLambda, dt);
      this.walkPitch = THREE.MathUtils.damp(this.walkPitch, this.tourCmdPitch, rotLambda, dt);

      this.syncWalkTargetsToCurrent();
      this.applyWalkPoseToCamera();

      if (rawU >= 1) {
        this.beginTourSegment((this.tourWaypointIdx + 1) % wps.length, wps);
      }
      return true;
    }

    // 2. Manual Damped Mouse + Keyboard + Walk Pad Navigation (Active when Paused)
    const moveSpeed = 4.356 * dt;
    const yawSpeed = 1.518 * dt;
    const pitchSpeed = 1.034 * dt;
    let inputActive = false;

    if (this.walkActions.lookLeft || this.keys['KeyQ']) {
      this.targetWalkYaw += yawSpeed;
      inputActive = true;
    }
    if (this.walkActions.lookRight || this.keys['KeyE']) {
      this.targetWalkYaw -= yawSpeed;
      inputActive = true;
    }
    if (this.walkActions.lookUp) {
      this.targetWalkPitch = THREE.MathUtils.clamp(this.targetWalkPitch + pitchSpeed, -0.98, 0.98);
      inputActive = true;
    }
    if (this.walkActions.lookDown) {
      this.targetWalkPitch = THREE.MathUtils.clamp(this.targetWalkPitch - pitchSpeed, -0.98, 0.98);
      inputActive = true;
    }

    const fwdX = Math.sin(this.targetWalkYaw);
    const fwdZ = Math.cos(this.targetWalkYaw);
    // Right-hand coordinate system (+Y up): forward × up = (-cos(yaw), 0, sin(yaw))
    const rgtX = -Math.cos(this.targetWalkYaw);
    const rgtZ = Math.sin(this.targetWalkYaw);

    let mx = 0;
    let mz = 0;
    if (this.walkActions.forward || this.keys['KeyW'] || this.keys['ArrowUp']) {
      mx += fwdX;
      mz += fwdZ;
    }
    if (this.walkActions.backward || this.keys['KeyS'] || this.keys['ArrowDown']) {
      mx -= fwdX;
      mz -= fwdZ;
    }
    if (this.walkActions.strafeRight || this.keys['KeyD'] || this.keys['ArrowRight']) {
      mx += rgtX;
      mz += rgtZ;
    }
    if (this.walkActions.strafeLeft || this.keys['KeyA'] || this.keys['ArrowLeft']) {
      mx -= rgtX;
      mz -= rgtZ;
    }

    const mag = Math.hypot(mx, mz);
    if (mag > 1e-5) {
      this.targetWalkPos.x = THREE.MathUtils.clamp(
        this.targetWalkPos.x + (mx / mag) * moveSpeed,
        -8.45,
        8.45
      );
      this.targetWalkPos.z = THREE.MathUtils.clamp(
        this.targetWalkPos.z + (mz / mag) * moveSpeed,
        -4.8,
        42.2
      );
      inputActive = true;
    }

    const prevX = this.walkPos.x;
    const prevY = this.walkPos.y;
    const prevZ = this.walkPos.z;
    const prevYaw = this.walkYaw;
    const prevPitch = this.walkPitch;

    this.walkPos.x = THREE.MathUtils.damp(this.walkPos.x, this.targetWalkPos.x, 6.655, dt);
    this.walkPos.y = THREE.MathUtils.damp(this.walkPos.y, this.targetWalkPos.y, 6.655, dt);
    this.walkPos.z = THREE.MathUtils.damp(this.walkPos.z, this.targetWalkPos.z, 6.655, dt);
    this.walkYaw = dampAngle(this.walkYaw, this.targetWalkYaw, 8.69, dt);
    this.walkPitch = THREE.MathUtils.damp(this.walkPitch, this.targetWalkPitch, 8.69, dt);

    const remainingPos =
      Math.abs(this.walkPos.x - this.targetWalkPos.x) +
      Math.abs(this.walkPos.y - this.targetWalkPos.y) +
      Math.abs(this.walkPos.z - this.targetWalkPos.z);
    const remainingYaw = Math.abs(shortestAngleDiff(this.walkYaw, this.targetWalkYaw));
    const remainingPitch = Math.abs(this.targetWalkPitch - this.walkPitch);

    const settling = remainingPos > 0.002 || remainingYaw > 0.001 || remainingPitch > 0.001;
    if (!settling) {
      this.walkPos.copy(this.targetWalkPos);
      this.walkYaw = this.targetWalkYaw;
      this.walkPitch = this.targetWalkPitch;
    }

    const moved =
      inputActive ||
      Math.abs(this.walkPos.x - prevX) > 1e-5 ||
      Math.abs(this.walkPos.y - prevY) > 1e-5 ||
      Math.abs(this.walkPos.z - prevZ) > 1e-5 ||
      Math.abs(this.walkYaw - prevYaw) > 1e-5 ||
      Math.abs(this.walkPitch - prevPitch) > 1e-5;

    if (moved || settling) {
      this.applyWalkPoseToCamera();
    }
    return inputActive || settling;
  }

  public flyToPreset(presetId: string) {
    if (this.walkMode) {
      this.setWalkMode(false);
    }

    // Dynamic 2F Cafe Loft focus (+X wing)
    if ((presetId === 'mezzanine' || presetId === 'cafe') && this.mode !== 'before') {
      const anchors = PLAN_SUMMARIES[this.mode].mezzanineAnchors;
      const cafeAnchor = anchors.find((a) => a.kind === 'cafeLoft') ?? anchors[0];
      const wX = Math.min(this.currentMezConfig.w, cafeAnchor.maxW);
      const lZ = Math.min(this.currentMezConfig.l, cafeAnchor.maxL);
      const cx = cafeAnchor.xMin + wX / 2;
      const cz = cafeAnchor.zStart + lZ / 2;
      this.cameraGoal = {
        pos: new THREE.Vector3(-2.1, 5.2, THREE.MathUtils.clamp(cz + 4.4, 10.5, 26.0)),
        tgt: new THREE.Vector3(cx, 1.9, cz - 0.4),
      };
      this.cameraGoalElapsed = 0;
      this.lastTickTime = performance.now();
      this.requestRender();
      return;
    }

    // Dynamic 2F Shared Cabinet Archive Room focus (-X rear wing)
    if (presetId === 'cabinet2f' && this.mode !== 'before') {
      const anchors = PLAN_SUMMARIES[this.mode].mezzanineAnchors;
      const cabAnchor = anchors.find((a) => a.kind === 'cabinetArchive') ?? anchors[1];
      if (cabAnchor) {
        const wX = Math.min(this.currentMezConfig.w, cabAnchor.maxW);
        const lZ = Math.min(this.currentMezConfig.l, cabAnchor.maxL);
        const cx = cabAnchor.xMin + wX / 2;
        const cz = cabAnchor.zStart + lZ / 2;
        this.cameraGoal = {
          pos: new THREE.Vector3(2.4, 5.2, Math.max(28.0, cz - 5.6)),
          tgt: new THREE.Vector3(cx, 1.9, cz),
        };
        this.cameraGoalElapsed = 0;
        this.lastTickTime = performance.now();
        this.requestRender();
        return;
      }
    }

    // Dynamic Relocated Far-End Executive Suite + Opposite 2F Cabinet Room focus
    if (presetId === 'director' && this.mode !== 'before') {
      const spec = PLAN_LAYOUT_SPECS[this.mode];
      const endMidZ = (spec.execStartZ + 42.8) / 2;
      this.cameraGoal = {
        pos: new THREE.Vector3(0.0, 7.6, spec.execStartZ - 6.0),
        tgt: new THREE.Vector3(0.6, 1.5, endMidZ),
      };
      this.cameraGoalElapsed = 0;
      this.lastTickTime = performance.now();
      this.requestRender();
      return;
    }

    // Dynamic Consecutive 3 Meeting Rooms (Grand · Medium · Small) focus
    if (presetId === 'grandhall' && this.mode !== 'before') {
      const spec = PLAN_LAYOUT_SPECS[this.mode];
      const unionEndZ = spec.unionEndZ ?? 4.6;
      const smallEndZ = spec.smallEndZ ?? spec.officeStartZ;
      const midZ = (unionEndZ + smallEndZ) / 2;
      this.cameraGoal = {
        pos: new THREE.Vector3(3.6, 10.6, smallEndZ - 1.5),
        tgt: new THREE.Vector3(-5.1, 1.1, midZ),
      };
      this.cameraGoalElapsed = 0;
      this.lastTickTime = performance.now();
      this.requestRender();
      return;
    }

    const preset = CAM_PRESETS.find((p) => p.id === presetId);
    if (!preset) return;
    this.cameraGoal = {
      pos: new THREE.Vector3(...preset.pos),
      tgt: new THREE.Vector3(...preset.tgt),
    };
    this.cameraGoalElapsed = 0;
    this.lastTickTime = performance.now();
    this.requestRender();
  }

  public flyToRoom(room: RoomZone) {
    const cx = (room.x1 + room.x2) / 2;
    const cz = (room.z1 + room.z2) / 2;

    if (this.walkMode) {
      if (this.autoTour) this.setAutoTour(false);
      // Stand near corridor threshold looking into the selected room at eye level
      const standX = room.wing === 'top' ? -0.4 : room.wing === 'bottom' ? 0.4 : 0;
      const standZ = THREE.MathUtils.clamp(cz, 1.2, 39.5);
      this.targetWalkPos.set(standX, this.eyeHeight, standZ);
      this.targetWalkYaw = Math.atan2(cx - standX, cz - standZ + (Math.abs(cx - standX) < 0.2 ? 1 : 0));
      this.targetWalkPitch = -0.06;
      this.lastTickTime = performance.now();
      this.requestRender();
      return;
    }

    this.cameraGoal = {
      pos: new THREE.Vector3(cx, 6.5, Math.max(0.6, cz - 4.2)),
      tgt: new THREE.Vector3(cx, 0.8, cz),
    };
    this.cameraGoalElapsed = 0;
    this.lastTickTime = performance.now();
    this.requestRender();
  }

  public flyToPoint(x: number, z: number) {
    const cx = THREE.MathUtils.clamp(x, -8.4, 8.4);
    const cz = THREE.MathUtils.clamp(z, 0.5, 41.8);

    if (this.walkMode) {
      if (this.autoTour) this.setAutoTour(false);
      this.targetWalkPos.set(cx, this.walkPos.y, cz);
      this.lastTickTime = performance.now();
      this.requestRender();
      return;
    }

    this.cameraGoal = {
      pos: new THREE.Vector3(cx, 5.2, Math.max(0.5, cz - 4.0)),
      tgt: new THREE.Vector3(cx, 0.8, cz + 0.5),
    };
    this.cameraGoalElapsed = 0;
    this.lastTickTime = performance.now();
    this.requestRender();
  }

  private applySceneVisibility() {
    const isRemodel = this.mode !== 'before';
    this.beforeGroup.visible = this.mode === 'before';
    this.planGroups.plan1.visible = this.mode === 'plan1';
    this.planGroups.plan2.visible = this.mode === 'plan2';
    this.planGroups.plan3.visible = this.mode === 'plan3';
    this.planGroups.plan4.visible = this.mode === 'plan4';
    this.planGroups.plan5.visible = this.mode === 'plan5';
    this.planGroups.plan6.visible = this.mode === 'plan6';
    this.planGroups.plan7.visible = this.mode === 'plan7';
    this.planGroups.plan8.visible = this.mode === 'plan8';
    this.mezGroup.visible = isRemodel;
    this.xrayGroup.visible = this.display.xray;
    this.mezXrayGroup.visible = this.display.xray && isRemodel;
  }

  /**
   * Composable material state updater: cleanly combines X-Ray and Wall Transparency
   * across all 9 mode groups (including per-plan wallpaper & wainscot materials).
   */
  private applyMaterialOverrides() {
    const groupsToScan = [
      this.sharedGroup,
      this.beforeGroup,
      this.planGroups.plan1,
      this.planGroups.plan2,
      this.planGroups.plan3,
      this.planGroups.plan4,
      this.planGroups.plan5,
      this.planGroups.plan6,
      this.planGroups.plan7,
      this.planGroups.plan8,
    ];

    groupsToScan.forEach((grp) => {
      grp.traverse((ch) => {
        if (ch instanceof THREE.Mesh && ch.material && !Array.isArray(ch.material)) {
          const m = ch.material;
          if (!this.originalMatStates.has(m)) {
            this.originalMatStates.set(m, {
              transparent: m.transparent,
              opacity: m.opacity,
              depthWrite: m.depthWrite,
            });
          }
          const orig = this.originalMatStates.get(m)!;
          m.transparent = orig.transparent;
          m.opacity = orig.opacity;
          m.depthWrite = orig.depthWrite;
        }
      });
    });

    if (this.display.wallTransparent) {
      this.fadeableWallMaterials.forEach((m) => {
        m.transparent = true;
        m.opacity = 0.22;
        m.depthWrite = false;
      });
      groupsToScan.forEach((grp) => {
        grp.traverse((ch) => {
          if (ch instanceof THREE.Mesh && ch.material && !Array.isArray(ch.material)) {
            const m = ch.material;
            if (m.userData?.isFadeableWall) {
              m.transparent = true;
              m.opacity = 0.22;
              m.depthWrite = false;
            }
          }
        });
      });
    }

    if (this.display.xray) {
      groupsToScan.forEach((grp) => {
        grp.traverse((ch) => {
          if (ch instanceof THREE.Mesh && ch.material && !Array.isArray(ch.material)) {
            const m = ch.material;
            const orig = this.originalMatStates.get(m);
            if (orig && !orig.transparent) {
              m.transparent = true;
              m.opacity = 0.2;
              m.depthWrite = false;
            }
          }
        });
      });
    }

    groupsToScan.forEach((grp) => {
      grp.traverse((ch) => {
        if (ch instanceof THREE.Mesh && ch.material && !Array.isArray(ch.material)) {
          ch.material.needsUpdate = true;
        }
      });
    });
  }

  private hasActiveKeys(): boolean {
    return Boolean(
      this.keys['KeyW'] ||
        this.keys['ArrowUp'] ||
        this.keys['KeyS'] ||
        this.keys['ArrowDown'] ||
        this.keys['KeyA'] ||
        this.keys['ArrowLeft'] ||
        this.keys['KeyD'] ||
        this.keys['ArrowRight'] ||
        (this.walkMode && (this.keys['KeyQ'] || this.keys['KeyE']))
    );
  }

  private stepOrbitWASD(dt: number): boolean {
    if (this.walkMode || !this.hasActiveKeys()) return false;

    const speed = 11.55 * dt;
    this.camera.getWorldDirection(this._fwdVec);
    this._fwdVec.y = 0;
    if (this._fwdVec.lengthSq() > 1e-6) {
      this._fwdVec.normalize();
    } else {
      this._fwdVec.set(0, 0, 1);
    }
    this._rgtVec.crossVectors(this._fwdVec, this._upVec).normalize();

    this._mvVec.set(0, 0, 0);
    if (this.keys['KeyW'] || this.keys['ArrowUp']) this._mvVec.add(this._fwdVec);
    if (this.keys['KeyS'] || this.keys['ArrowDown']) this._mvVec.sub(this._fwdVec);
    if (this.keys['KeyD'] || this.keys['ArrowRight']) this._mvVec.add(this._rgtVec);
    if (this.keys['KeyA'] || this.keys['ArrowLeft']) this._mvVec.sub(this._rgtVec);

    if (this._mvVec.lengthSq() > 1e-6) {
      this.cameraGoal = null;
      this._mvVec.normalize().multiplyScalar(speed);
      this.camera.position.add(this._mvVec);
      this.controls.target.add(this._mvVec);
      return true;
    }
    return false;
  }

  private stepCameraGoal(dt: number): boolean {
    if (this.walkMode || !this.cameraGoal) return false;

    this.cameraGoalElapsed += dt;
    const easeRamp = Math.min(1, this.cameraGoalElapsed / 0.32);
    const lambda = 1.76 + 3.3 * easeRamp;
    const { pos, tgt } = this.cameraGoal;

    this.camera.position.x = THREE.MathUtils.damp(this.camera.position.x, pos.x, lambda, dt);
    this.camera.position.y = THREE.MathUtils.damp(this.camera.position.y, pos.y, lambda, dt);
    this.camera.position.z = THREE.MathUtils.damp(this.camera.position.z, pos.z, lambda, dt);

    this.controls.target.x = THREE.MathUtils.damp(this.controls.target.x, tgt.x, lambda, dt);
    this.controls.target.y = THREE.MathUtils.damp(this.controls.target.y, tgt.y, lambda, dt);
    this.controls.target.z = THREE.MathUtils.damp(this.controls.target.z, tgt.z, lambda, dt);

    const posDistSq = this.camera.position.distanceToSquared(pos);
    const tgtDistSq = this.controls.target.distanceToSquared(tgt);
    if (posDistSq < 0.002 && tgtDistSq < 0.002) {
      this.camera.position.copy(pos);
      this.controls.target.copy(tgt);
      this.cameraGoal = null;
      return false;
    }
    return true;
  }

  private collectRookieBots() {
    this.rookieBots = [];
    this.planGroups.plan3.traverse((obj) => {
      if (obj instanceof THREE.Group && obj.userData?.rookiePatrol) {
        const data = obj.userData.rookiePatrol as RookiePatrolData;
        const pts = data.waypoints;
        if (pts.length < 2) return;
        const segMoveDurations: number[] = [];
        let totalCycle = 0;
        for (let i = 0; i < pts.length; i++) {
          const [x1, z1] = pts[i];
          const [x2, z2] = pts[(i + 1) % pts.length];
          const dist = Math.hypot(x2 - x1, z2 - z1);
          const moveSec = Math.max(0.5, dist / data.speed);
          segMoveDurations.push(moveSec);
          totalCycle += moveSec + data.pauseSec;
        }
        this.rookieBots.push({ bot: obj, data, segMoveDurations, totalCycle });
      }
    });
  }

  private stepRookieRobots(dt: number) {
    if (this.mode !== 'plan3' || this.rookieBots.length === 0) return;
    this.rookieElapsed += dt;

    for (let b = 0; b < this.rookieBots.length; b++) {
      const { bot, data, segMoveDurations, totalCycle } = this.rookieBots[b];
      const pts = data.waypoints;
      const n = pts.length;
      if (totalCycle <= 0 || n < 2) continue;

      const t = (this.rookieElapsed + data.phaseOffset) % totalCycle;
      let acc = 0;
      let segIdx = 0;
      let segTime = 0;
      for (let i = 0; i < n; i++) {
        const span = segMoveDurations[i] + data.pauseSec;
        if (t <= acc + span || i === n - 1) {
          segIdx = i;
          segTime = Math.max(0, t - acc);
          break;
        }
        acc += span;
      }

      const moveSec = segMoveDurations[segIdx];
      const [sx, sz] = pts[segIdx];
      const nextIdx = (segIdx + 1) % n;
      const [ex, ez] = pts[nextIdx];
      const afterIdx = (nextIdx + 1) % n;
      const [ax, az] = pts[afterIdx];

      const curYaw = Math.atan2(ex - sx, ez - sz);
      const nextYaw = Math.atan2(ax - ex, az - ez);

      let isMoving = false;
      let targetYaw = curYaw;
      if (segTime <= moveSec) {
        isMoving = true;
        const u = smootherstep(segTime / moveSec);
        bot.position.x = sx + (ex - sx) * u;
        bot.position.z = sz + (ez - sz) * u;
      } else {
        bot.position.x = ex;
        bot.position.z = ez;
        const pauseElapsed = segTime - moveSec;
        const turnLead = Math.min(0.6, data.pauseSec * 0.45);
        if (pauseElapsed > data.pauseSec - turnLead) {
          targetYaw = nextYaw;
        }
      }

      bot.rotation.y = dampAngle(bot.rotation.y, targetYaw, 5.2, dt);
      bot.position.y = isMoving ? Math.sin(this.rookieElapsed * 9.0 + b * 2.1) * 0.004 : 0;
      data.lidarTurret.rotation.y += dt * 4.4;

      const blinkCycle = (this.rookieElapsed + b * 1.7) % 4.6;
      const eyeScale = blinkCycle > 4.44 ? 0.16 : 1.0;
      for (let ei = 0; ei < data.eyes.length; ei++) {
        data.eyes[ei].scale.z = eyeScale;
      }
    }
  }

  private updateLabelsDOM() {
    const w = this.renderer.domElement.clientWidth;
    const h = this.renderer.domElement.clientHeight;
    const show = this.display.showLabels;

    for (let i = 0; i < this.labelAnchors.length; i++) {
      const anchor = this.labelAnchors[i];
      const el = this.callbacks.getLabelElement(anchor.id);
      if (!el) continue;

      if (!show) {
        el.style.display = 'none';
        continue;
      }

      this._projVec.copy(anchor.pos).project(this.camera);
      if (
        this._projVec.z > 1 ||
        this._projVec.z < -1 ||
        this._projVec.x < -1.15 ||
        this._projVec.x > 1.15 ||
        this._projVec.y < -1.15 ||
        this._projVec.y > 1.15
      ) {
        el.style.display = 'none';
        continue;
      }

      const sx = (this._projVec.x * 0.5 + 0.5) * w;
      const sy = (this._projVec.y * -0.5 + 0.5) * h;
      el.style.display = 'block';
      el.style.transform = `translate3d(${sx.toFixed(1)}px, ${sy.toFixed(1)}px, 0) translate(-50%, -50%)`;
    }
  }

  private afterDraw(cb: () => void) {
    const gl = this.renderer.getContext() as WebGL2RenderingContext;
    if (!gl || typeof gl.fenceSync !== 'function') {
      this.frameId = window.setTimeout(cb, 80);
      return;
    }
    const sync = gl.fenceSync(gl.SYNC_GPU_COMMANDS_COMPLETE, 0);
    gl.flush();
    const poll = () => {
      if (this.disposed) {
        if (sync) gl.deleteSync(sync);
        return;
      }
      const state = sync ? gl.getSyncParameter(sync, gl.SYNC_STATUS) : gl.SIGNALED;
      if (state === gl.UNSIGNALED) {
        this.frameId = window.setTimeout(poll, 5);
      } else {
        if (sync) gl.deleteSync(sync);
        this.frameId = window.setTimeout(cb, 80);
      }
    };
    this.frameId = window.setTimeout(poll, 5);
  }

  public requestRender = () => {
    if (this.disposed) return;
    if (this.renderBusy) {
      this.renderDirty = true;
      return;
    }
    this.renderBusy = true;
    this.frameId = requestAnimationFrame(() => {
      if (this.disposed) return;
      this.renderDirty = false;

      const now = performance.now();
      const rawDt = (now - this.lastTickTime) / 1000;
      const dt = Math.min(0.05, Math.max(0.001, rawDt));
      const animDt = Math.min(0.12, Math.max(0.001, rawDt));
      this.lastTickTime = now;

      this.stepRookieRobots(animDt);

      let moved = false;
      if (this.walkMode) {
        moved = this.stepWalkMode(dt);
      } else {
        const movedByKeys = this.stepOrbitWASD(dt);
        const movedByGoal = this.stepCameraGoal(dt);
        const controlsMoved = this.controls.update();
        moved = movedByKeys || movedByGoal || (!this.isSoftwareGl && controlsMoved);
      }

      this.renderer.render(this.scene, this.camera);
      this.updateLabelsDOM();

      this.callbacks.onPoseUpdate({
        posX: this.camera.position.x,
        posY: this.camera.position.y,
        posZ: this.camera.position.z,
        tgtX: this.controls.target.x,
        tgtZ: this.controls.target.z,
      });

      const hasLiveSceneAnim = this.mode === 'plan3' && this.rookieBots.length > 0;
      const needsAnotherFrame =
        moved ||
        hasLiveSceneAnim ||
        this.autoTour ||
        this.hasActiveKeys() ||
        this.hasActiveWalkActions();

      const done = () => {
        this.renderBusy = false;
        if (this.disposed) return;
        if (this.renderDirty || needsAnotherFrame) {
          this.requestRender();
        }
      };

      if (this.isSoftwareGl) {
        this.afterDraw(done);
      } else {
        done();
      }
    });
  };

  private handlePointerDown = (e: PointerEvent) => {
    if (!this.walkMode) return;
    if (e.button !== 0 && e.button !== 2) return;

    if (this.autoTour) {
      this.setAutoTour(false);
    }

    this.activePointerId = e.pointerId;
    this.lastPointerX = e.clientX;
    this.lastPointerY = e.clientY;
    if (e.button === 0) {
      this.isPointerLooking = true;
      this.isPointerMoving = false;
    } else {
      this.isPointerMoving = true;
      this.isPointerLooking = false;
    }
    this.renderer.domElement.style.cursor = 'grabbing';
    try {
      this.renderer.domElement.setPointerCapture(e.pointerId);
    } catch {
      // Ignore if pointer capture is unavailable
    }
  };

  private handlePointerMove = (e: PointerEvent) => {
    if (!this.walkMode || e.pointerId !== this.activePointerId) return;
    const dx = e.clientX - this.lastPointerX;
    const dy = e.clientY - this.lastPointerY;
    this.lastPointerX = e.clientX;
    this.lastPointerY = e.clientY;

    if (this.isPointerLooking) {
      this.targetWalkYaw -= dx * 0.00374;
      this.targetWalkPitch = THREE.MathUtils.clamp(
        this.targetWalkPitch - dy * 0.00286,
        -0.98,
        0.98
      );
      this.lastTickTime = performance.now();
      this.requestRender();
    } else if (this.isPointerMoving) {
      const fwdX = Math.sin(this.targetWalkYaw);
      const fwdZ = Math.cos(this.targetWalkYaw);
      const rgtX = -Math.cos(this.targetWalkYaw);
      const rgtZ = Math.sin(this.targetWalkYaw);
      const moveScale = 0.0143;
      this.targetWalkPos.x = THREE.MathUtils.clamp(
        this.targetWalkPos.x + (-dx * rgtX + dy * fwdX) * moveScale,
        -8.45,
        8.45
      );
      this.targetWalkPos.z = THREE.MathUtils.clamp(
        this.targetWalkPos.z + (-dx * rgtZ + dy * fwdZ) * moveScale,
        -4.8,
        42.2
      );
      this.lastTickTime = performance.now();
      this.requestRender();
    }
  };

  private handlePointerUp = (e: PointerEvent) => {
    if ((!this.isPointerLooking && !this.isPointerMoving) || e.pointerId !== this.activePointerId) {
      return;
    }
    this.isPointerLooking = false;
    this.isPointerMoving = false;
    this.activePointerId = null;
    if (this.walkMode) {
      this.renderer.domElement.style.cursor = 'grab';
    }
    try {
      this.renderer.domElement.releasePointerCapture(e.pointerId);
    } catch {
      // Ignore
    }
  };

  private handleWheel = (e: WheelEvent) => {
    if (!this.walkMode) return;
    e.preventDefault();
    if (this.autoTour) {
      this.setAutoTour(false);
    }
    const step = THREE.MathUtils.clamp(-e.deltaY * 0.0099, -1.98, 1.98);
    const fwdX = Math.sin(this.targetWalkYaw);
    const fwdZ = Math.cos(this.targetWalkYaw);
    this.targetWalkPos.x = THREE.MathUtils.clamp(
      this.targetWalkPos.x + fwdX * step,
      -8.45,
      8.45
    );
    this.targetWalkPos.z = THREE.MathUtils.clamp(
      this.targetWalkPos.z + fwdZ * step,
      -4.8,
      42.2
    );
    this.lastTickTime = performance.now();
    this.requestRender();
  };

  private handleDoubleClick = (e: MouseEvent) => {
    if (!this.walkMode) return;
    if (this.autoTour) {
      this.setAutoTour(false);
    }
    const rect = this.renderer.domElement.getBoundingClientRect();
    if (rect.width <= 0 || rect.height <= 0) return;

    this._ndcVec.set(
      ((e.clientX - rect.left) / rect.width) * 2 - 1,
      -((e.clientY - rect.top) / rect.height) * 2 + 1
    );
    this._raycaster.setFromCamera(this._ndcVec, this.camera);
    // Intersect floor height ~ 1.4m below eye level (1F floor 0m or 2F deck)
    const floorLevelY = Math.max(0, this.walkPos.y - this.eyeHeight);
    this._walkPlane.constant = -floorLevelY;

    if (this._raycaster.ray.intersectPlane(this._walkPlane, this._hitPoint)) {
      const dx = this._hitPoint.x - this.walkPos.x;
      const dz = this._hitPoint.z - this.walkPos.z;
      const dist = Math.hypot(dx, dz);
      // Cap click jump distance to keep navigation bounded indoors
      const scale = dist > 14 ? 14 / dist : 1;
      this.targetWalkPos.x = THREE.MathUtils.clamp(
        this.walkPos.x + dx * scale,
        -8.45,
        8.45
      );
      this.targetWalkPos.z = THREE.MathUtils.clamp(
        this.walkPos.z + dz * scale,
        -4.8,
        42.2
      );
      this.lastTickTime = performance.now();
      this.requestRender();
    }
  };

  private handleContextMenu = (e: MouseEvent) => {
    if (this.walkMode) {
      e.preventDefault();
    }
  };

  private handleControlsStart = () => {
    this.cameraGoal = null;
  };

  private handleControlsChange = () => {
    this.requestRender();
  };

  private handleKeyDown = (e: KeyboardEvent) => {
    if (
      e.target instanceof HTMLInputElement ||
      e.target instanceof HTMLTextAreaElement
    ) {
      return;
    }
    if (
      [
        'KeyW',
        'KeyA',
        'KeyS',
        'KeyD',
        'KeyQ',
        'KeyE',
        'ArrowUp',
        'ArrowDown',
        'ArrowLeft',
        'ArrowRight',
      ].includes(e.code)
    ) {
      if (this.walkMode && this.autoTour) {
        this.setAutoTour(false);
      }
      this.keys[e.code] = true;
      this.lastTickTime = performance.now();
      this.requestRender();
    }
  };

  private handleKeyUp = (e: KeyboardEvent) => {
    this.keys[e.code] = false;
  };

  private handleResize = () => {
    if (this.disposed) return;
    const width = Math.max(1, this.container.clientWidth);
    const height = Math.max(1, this.container.clientHeight);
    this.camera.aspect = width / height;
    this.camera.updateProjectionMatrix();
    this.renderer.setSize(width, height);
    this.requestRender();
  };

  private handleContextLost = (e: Event) => {
    e.preventDefault();
    this.callbacks.onContextLost(true);
  };

  private handleContextRestored = () => {
    this.callbacks.onContextLost(false);
    this.requestRender();
  };

  public dispose() {
    this.disposed = true;
    cancelAnimationFrame(this.frameId);
    clearTimeout(this.frameId);

    this.resizeObserver.disconnect();
    window.removeEventListener('keydown', this.handleKeyDown);
    window.removeEventListener('keyup', this.handleKeyUp);
    this.controls.removeEventListener('start', this.handleControlsStart);
    this.controls.removeEventListener('change', this.handleControlsChange);
    const dom = this.renderer.domElement;
    dom.removeEventListener('webglcontextlost', this.handleContextLost);
    dom.removeEventListener('webglcontextrestored', this.handleContextRestored);
    dom.removeEventListener('pointerdown', this.handlePointerDown);
    dom.removeEventListener('pointermove', this.handlePointerMove);
    dom.removeEventListener('pointerup', this.handlePointerUp);
    dom.removeEventListener('pointercancel', this.handlePointerUp);
    dom.removeEventListener('wheel', this.handleWheel);
    dom.removeEventListener('dblclick', this.handleDoubleClick);
    dom.removeEventListener('contextmenu', this.handleContextMenu);

    this.controls.dispose();

    this.scene.traverse((obj) => {
      if (obj instanceof THREE.Mesh || obj instanceof THREE.Line) {
        obj.geometry.dispose();
        const mat = obj.material;
        if (Array.isArray(mat)) {
          mat.forEach((m) => {
            if (!this.sharedMaterialsSet.has(m)) m.dispose();
          });
        } else if (mat && !this.sharedMaterialsSet.has(mat)) {
          mat.dispose();
        }
      }
    });

    this.mats.dispose();
    this.tex.dispose();
    this.envRenderTarget?.dispose();
    this.renderer.dispose();

    if (dom.parentElement === this.container) {
      this.container.removeChild(dom);
    }
  }
}
