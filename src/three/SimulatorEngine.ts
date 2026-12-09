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
  TourStopInfo,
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
  cruiseSpeed?: number;
  stopId: string;
  stopTitle: string;
  isPrimary?: boolean;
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
  onTourStopChange?: (info: TourStopInfo | null) => void;
}

export class WebGLUnavailableError extends Error {
  public readonly reason: string;

  constructor(reason: string) {
    super(reason || 'WebGL context could not be created');
    this.name = 'WebGLUnavailableError';
    this.reason = reason;
  }
}

function createSafeWebGLRenderer(): {
  renderer: THREE.WebGLRenderer;
  isSoftwareGl: boolean;
} {
  const canvas = document.createElement('canvas');
  let creationErrorReason = '';
  const onCreationError = (event: Event) => {
    const status = (event as WebGLContextEvent).statusMessage;
    if (status) creationErrorReason = status;
  };
  canvas.addEventListener('webglcontextcreationerror', onCreationError, false);

  const attempts: Array<{
    type: 'webgl2' | 'webgl';
    attrs: WebGLContextAttributes;
  }> = [
    {
      type: 'webgl2',
      attrs: {
        antialias: true,
        alpha: false,
        stencil: false,
        depth: true,
        powerPreference: 'default',
      },
    },
    {
      type: 'webgl2',
      attrs: {
        antialias: false,
        alpha: false,
        stencil: false,
        depth: true,
        powerPreference: 'low-power',
        failIfMajorPerformanceCaveat: false,
      },
    },
    {
      type: 'webgl',
      attrs: {
        antialias: false,
        alpha: false,
        stencil: false,
        depth: true,
        powerPreference: 'low-power',
        failIfMajorPerformanceCaveat: false,
      },
    },
  ];

  let gl: WebGL2RenderingContext | WebGLRenderingContext | null = null;
  let chosenAntialias = false;

  for (const attempt of attempts) {
    try {
      const ctx = canvas.getContext(attempt.type, attempt.attrs) as
        | WebGL2RenderingContext
        | WebGLRenderingContext
        | null;
      if (ctx && !ctx.isContextLost()) {
        gl = ctx;
        chosenAntialias = Boolean(attempt.attrs.antialias);
        break;
      }
    } catch {
      // Try next fallback configuration
    }
  }

  canvas.removeEventListener('webglcontextcreationerror', onCreationError, false);

  if (!gl) {
    throw new WebGLUnavailableError(creationErrorReason);
  }

  let isSoftwareGl = false;
  try {
    const ext = gl.getExtension('WEBGL_debug_renderer_info');
    const param = ext ? ext.UNMASKED_RENDERER_WEBGL : gl.RENDERER;
    const gpu = String(gl.getParameter(param) ?? '');
    isSoftwareGl = /SwiftShader|llvmpipe|softpipe|Software|Basic Render/i.test(gpu);
  } catch {
    isSoftwareGl = true;
  }

  const renderer = new THREE.WebGLRenderer({
    canvas,
    context: gl,
    antialias: chosenAntialias,
    alpha: false,
    stencil: false,
    depth: true,
  });

  return { renderer, isSoftwareGl };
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
  private hemiLight!: THREE.HemisphereLight;
  private keyLight!: THREE.DirectionalLight;
  private fillLight!: THREE.DirectionalLight;
  private rimLight!: THREE.DirectionalLight;
  // Constant-count 3-PointLight pool so NUM_POINT_LIGHTS never changes across modes (0 shader recompiles)
  private accentLights: THREE.PointLight[] = [];

  private tex: ProceduralTextures;
  private mats: MaterialLibrary;
  private sharedMaterialsSet: Set<THREE.Material>;
  private sharedTexturesSet: Set<THREE.Texture>;
  private fadeableWallMaterials: THREE.MeshStandardMaterial[];
  private originalMatStates = new WeakMap<THREE.Material, OriginalMaterialState>();
  private hasActiveMaterialOverride = false;

  private sharedGroup = new THREE.Group();
  private activeModeGroup: THREE.Group | null = null;
  private modeGroupCache = new Map<SceneMode, THREE.Group>();
  private modeNamingCache = new Map<SceneMode, NamingTheme>();
  private readonly maxCachedModes = 3;
  private mezGroup = new THREE.Group();
  private xrayGroup = new THREE.Group();
  private mezXrayGroup = new THREE.Group();
  private gridGroup = new THREE.Group();

  private mode: SceneMode = 'plan5';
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
  private eyeHeight = 2.4;
  private walkPos = new THREE.Vector3(0, 2.4, -4.0);
  private walkYaw = 0; // 0 = looking +Z
  private walkPitch = 0.146;
  private targetWalkPos = new THREE.Vector3(0, 2.4, -4.0);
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
  private tourSegStartPos = new THREE.Vector3(0, 2.5, 22.3);
  private tourSegStartYaw = 0;
  private tourSegStartPitch = 0;
  private tourSegEndPos = new THREE.Vector3(0, 2.5, 22.3);
  private tourSegEndYaw = 0;
  private tourSegEndPitch = 0;
  private tourSegDuration = 3.0;
  private tourCmdPos = new THREE.Vector3(0, 2.5, 22.3);
  private tourCmdYaw = 0;
  private tourCmdPitch = 0;
  private lastReportedCaption: string | null = null;
  private lastReportedStopKey = '';

  // Naver 1784 Autonomous Rookie Delivery Robots
  private rookieBots: RookieBotHandle[] = [];
  private rookieElapsed = 0;

  // Render scheduling (on-demand + software-GL fence pacing)
  private disposed = false;
  private contextIsLost = false;
  private frameId = 0;
  private mezShadowTimer: number | null = null;
  private renderBusy = false;
  private renderDirty = false;
  private lastTickTime = 0;
  private viewportWidth = 1;
  private viewportHeight = 1;
  private labelStateCache = new Map<string, { visible: boolean; x: number; y: number }>();
  private labelsAllHidden = false;
  private poseUpdatesEnabled = false;
  private lastPoseEmitTime = 0;
  private lastEmittedPose = { posX: NaN, posY: NaN, posZ: NaN, tgtX: NaN, tgtZ: NaN };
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
    initialNamingTheme: NamingTheme = 'value',
    initialMode: SceneMode = 'plan5'
  ) {
    this.container = container;
    this.callbacks = callbacks;
    this.currentMezConfig = { ...initialMez };
    this.namingTheme = initialNamingTheme;
    this.mode = initialMode;

    const width = Math.max(1, container.clientWidth);
    const height = Math.max(1, container.clientHeight);
    this.viewportWidth = width;
    this.viewportHeight = height;

    this.scene = new THREE.Scene();
    this.scene.background = new THREE.Color(0x090f1d);
    this.scene.fog = new THREE.FogExp2(0x090f1d, 0.0034);

    this.camera = new THREE.PerspectiveCamera(43, width / height, 0.1, 180);
    this.camera.position.set(6, 44, 21.4);
    this.camera.up.set(0, 1, 0);

    // Create a single WebGL context safely without triggering Three.js console errors if blocked
    const { renderer, isSoftwareGl } = createSafeWebGLRenderer();
    this.renderer = renderer;
    this.isSoftwareGl = isSoftwareGl;

    this.renderer.setSize(width, height);
    this.renderer.setPixelRatio(
      this.isSoftwareGl ? 1 : Math.min(window.devicePixelRatio, 1.5)
    );
    this.renderer.outputColorSpace = THREE.SRGBColorSpace;
    this.renderer.toneMapping = THREE.ACESFilmicToneMapping;
    this.renderer.toneMappingExposure = 1.12;
    this.renderer.shadowMap.enabled = !this.isSoftwareGl;
    this.renderer.shadowMap.type = THREE.PCFShadowMap;
    this.renderer.shadowMap.autoUpdate = false;
    this.renderer.shadowMap.needsUpdate = true;
    this.renderer.domElement.style.display = 'block';
    this.renderer.domElement.style.width = '100%';
    this.renderer.domElement.style.height = '100%';
    this.renderer.domElement.style.outline = 'none';
    container.appendChild(this.renderer.domElement);

    // Studio environment reflection via PMREMGenerator + RoomEnvironment (hardware GL only)
    if (!this.isSoftwareGl) {
      try {
        const pmrem = new THREE.PMREMGenerator(this.renderer);
        this.envRenderTarget = pmrem.fromScene(new RoomEnvironment(), 0.032);
        this.scene.environment = this.envRenderTarget.texture;
        this.scene.environmentIntensity = 0.72;
        pmrem.dispose();
      } catch {
        this.envRenderTarget = null;
      }
    }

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
    this.clampedAniso = this.isSoftwareGl ? 1 : Math.max(1, Math.min(maxAniso, 4));
    this.tex = createProceduralTextures(this.clampedAniso);
    this.mats = createMaterialLibrary(this.tex);

    this.sharedMaterialsSet = new Set(
      Object.values(this.mats).filter((v): v is THREE.Material => v instanceof THREE.Material)
    );
    this.sharedTexturesSet = new Set(
      Object.values(this.tex).filter((v): v is THREE.Texture => v instanceof THREE.Texture)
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
      this.mezGroup,
      this.xrayGroup,
      this.mezXrayGroup,
      this.gridGroup
    );

    this.setupLighting();

    const sharedBuildCtx = {
      sharedGroup: this.sharedGroup,
      beforeGroup: new THREE.Group(),
      xrayGroup: this.xrayGroup,
      gridGroup: this.gridGroup,
      mats: this.mats,
      tex: this.tex,
      anisotropy: this.clampedAniso,
    };

    buildGridOverlay(sharedBuildCtx);
    buildSharedShellAndFixedRooms(sharedBuildCtx);

    // Build ONLY the initially active mode so GPU memory, lights, and shader compilation stay lightweight
    this.mountModeGroup(this.mode);
    if (this.mode !== 'before') {
      this.rebuildActiveMezzanine();
    }
    this.refreshLabelAnchors();
    this.applySceneVisibility();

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

  private disposeMaterialWithOwnedTextures(mat: THREE.Material) {
    if (this.sharedMaterialsSet.has(mat)) return;
    const std = mat as THREE.MeshStandardMaterial;
    const texKeys: Array<'map' | 'bumpMap' | 'roughnessMap' | 'metalnessMap' | 'emissiveMap' | 'alphaMap'> = [
      'map',
      'bumpMap',
      'roughnessMap',
      'metalnessMap',
      'emissiveMap',
      'alphaMap',
    ];
    for (const key of texKeys) {
      const t = std[key];
      if (t instanceof THREE.Texture && !this.sharedTexturesSet.has(t)) {
        t.dispose();
      }
    }
    mat.dispose();
  }

  private disposeGroupResources(group: THREE.Object3D) {
    group.traverse((obj) => {
      if (obj instanceof THREE.Mesh || obj instanceof THREE.Line) {
        if (!obj.geometry.userData?.isSharedGeometry) {
          obj.geometry.dispose();
        }
        const mat = obj.material;
        if (Array.isArray(mat)) {
          mat.forEach((m) => this.disposeMaterialWithOwnedTextures(m));
        } else if (mat) {
          this.disposeMaterialWithOwnedTextures(mat);
        }
      }
    });
  }

  private applyNamingThemeToGroup(grp: THREE.Group, theme: NamingTheme) {
    const themeMap = ROOM_NAMING_THEMES[theme];
    grp.traverse((obj) => {
      if (obj instanceof THREE.Mesh && obj.userData?.namingRole) {
        const role = obj.userData.namingRole as RoomNamingRole;
        const entry = themeMap[role];
        if (entry) {
          updateSignMeshText(obj, entry.doorSign);
        }
      }
    });
  }

  private mountModeGroup(mode: SceneMode) {
    if (this.activeModeGroup) {
      this.scene.remove(this.activeModeGroup);
      this.activeModeGroup = null;
    }

    let nextGroup = this.modeGroupCache.get(mode);
    if (nextGroup) {
      // LRU refresh: move to end of insertion order
      this.modeGroupCache.delete(mode);
      this.modeGroupCache.set(mode, nextGroup);
      if (this.modeNamingCache.get(mode) !== this.namingTheme) {
        this.applyNamingThemeToGroup(nextGroup, this.namingTheme);
        this.modeNamingCache.set(mode, this.namingTheme);
      }
    } else {
      nextGroup = new THREE.Group();
      const remodelCtx = {
        mats: this.mats,
        tex: this.tex,
        anisotropy: this.clampedAniso,
        initialNamingTheme: this.namingTheme,
      };

      switch (mode) {
        case 'before':
          buildBeforeScene({
            sharedGroup: this.sharedGroup,
            beforeGroup: nextGroup,
            xrayGroup: this.xrayGroup,
            gridGroup: this.gridGroup,
            mats: this.mats,
            tex: this.tex,
            anisotropy: this.clampedAniso,
          });
          break;
        case 'plan1':
          buildRemodelPlan1(nextGroup, remodelCtx);
          break;
        case 'plan2':
          buildRemodelPlan2(nextGroup, remodelCtx);
          break;
        case 'plan3':
          buildRemodelPlan3(nextGroup, remodelCtx);
          break;
        case 'plan4':
          buildRemodelPlan4(nextGroup, remodelCtx);
          break;
        case 'plan5':
          buildRemodelPlan5(nextGroup, remodelCtx);
          break;
        case 'plan6':
          buildRemodelPlan6(nextGroup, remodelCtx);
          break;
        case 'plan7':
          buildRemodelPlan7(nextGroup, remodelCtx);
          break;
        case 'plan8':
          buildRemodelPlan8(nextGroup, remodelCtx);
          break;
      }

      this.modeGroupCache.set(mode, nextGroup);
      this.modeNamingCache.set(mode, this.namingTheme);

      // Evict oldest cached mode group if over LRU cap to bound GPU memory
      while (this.modeGroupCache.size > this.maxCachedModes) {
        const oldestKey = this.modeGroupCache.keys().next().value as SceneMode | undefined;
        if (!oldestKey || oldestKey === mode) break;
        const evicted = this.modeGroupCache.get(oldestKey);
        this.modeGroupCache.delete(oldestKey);
        this.modeNamingCache.delete(oldestKey);
        if (evicted) {
          this.disposeGroupResources(evicted);
        }
      }
    }

    this.activeModeGroup = nextGroup;
    this.scene.add(nextGroup);
    this.collectRookieBots(mode === 'plan3' ? nextGroup : null);
  }

  private setupLighting() {
    this.hemiLight = new THREE.HemisphereLight(0xfffdf8, 0x3b475a, 1.04);
    this.scene.add(this.hemiLight);

    const sun = new THREE.DirectionalLight(0xfff8e8, 1.32);
    sun.position.set(26, 22, 21.4);
    sun.target.position.set(0, 0, 21.4);
    this.scene.add(sun.target);

    if (!this.isSoftwareGl) {
      sun.castShadow = true;
      sun.shadow.mapSize.set(1024, 1024);
      sun.shadow.camera.near = 2;
      sun.shadow.camera.far = 70;
      sun.shadow.camera.left = -24;
      sun.shadow.camera.right = 24;
      sun.shadow.camera.top = 24;
      sun.shadow.camera.bottom = -24;
      sun.shadow.bias = -0.00045;
      sun.shadow.normalBias = 0.022;
      sun.shadow.radius = 2;
    }
    this.keyLight = sun;
    this.scene.add(sun);

    // Cool architectural sky bounce from -X wing + soft warm skylight rim from +Z
    this.fillLight = new THREE.DirectionalLight(0xe0f2fe, 0.58);
    this.fillLight.position.set(-22, 16, 21.4);
    this.scene.add(this.fillLight);

    this.rimLight = new THREE.DirectionalLight(0xffedd5, 0.36);
    this.rimLight.position.set(14, 12, 46);
    this.scene.add(this.rimLight);

    // Fixed pool of 3 PointLights (constant count across all modes => zero WebGL shader recompilation!)
    this.accentLights = [
      new THREE.PointLight(0xfff7ea, 0, 26, 1.35),
      new THREE.PointLight(0xfff7ea, 0, 26, 1.35),
      new THREE.PointLight(0xfff7ea, 0, 26, 1.35),
    ];
    this.accentLights.forEach((l) => this.scene.add(l));

    this.applyPlanLightingMood(this.mode);
  }

  private applyPlanLightingMood(mode: SceneMode) {
    const moodMap: Record<
      SceneMode,
      {
        bg: number;
        hemiSky: number;
        hemiGround: number;
        hemiInt: number;
        keyCol: number;
        keyInt: number;
        fillCol: number;
        fillInt: number;
        rimCol: number;
        rimInt: number;
        exposure: number;
        envInt: number;
      }
    > = {
      before: {
        bg: 0xdbe2ea,
        hemiSky: 0xffffff,
        hemiGround: 0x475569,
        hemiInt: 0.95,
        keyCol: 0xfff8eb,
        keyInt: 1.28,
        fillCol: 0xe0f2fe,
        fillInt: 0.48,
        rimCol: 0xffedd5,
        rimInt: 0.3,
        exposure: 1.0,
        envInt: 0.72,
      },
      plan1: {
        // 1안 강남 프라임타워 (3500K~4000K 세련된 웜 화이트)
        bg: 0xe4e8ee,
        hemiSky: 0xfffbf2,
        hemiGround: 0x4a4640,
        hemiInt: 0.88,
        keyCol: 0xfff3de,
        keyInt: 1.32,
        fillCol: 0xedf2fa,
        fillInt: 0.5,
        rimCol: 0xffe8c8,
        rimInt: 0.34,
        exposure: 1.04,
        envInt: 0.76,
      },
      plan2: {
        // 2안 여의도 파크원 (4000K 하이테크 건축광)
        bg: 0xdde4ec,
        hemiSky: 0xf6f9fc,
        hemiGround: 0x383e46,
        hemiInt: 0.86,
        keyCol: 0xf7fbff,
        keyInt: 1.36,
        fillCol: 0xe2ebf5,
        fillInt: 0.5,
        rimCol: 0xe8eff8,
        rimInt: 0.34,
        exposure: 1.02,
        envInt: 0.8,
      },
      plan3: {
        // 3안 분당 네이버 1784 (4500K 퓨어 화이트 하이키)
        bg: 0xeef2f5,
        hemiSky: 0xffffff,
        hemiGround: 0x5c6468,
        hemiInt: 0.96,
        keyCol: 0xf5faff,
        keyInt: 1.34,
        fillCol: 0xeef6fc,
        fillInt: 0.56,
        rimCol: 0xf0faf4,
        rimInt: 0.32,
        exposure: 1.06,
        envInt: 0.75,
      },
      plan4: {
        // 4안 수원·판교 삼성 R&D (5000K 클린 테크 랩)
        bg: 0xeaf0f7,
        hemiSky: 0xf8fbff,
        hemiGround: 0x4b5869,
        hemiInt: 0.94,
        keyCol: 0xf0f7ff,
        keyInt: 1.38,
        fillCol: 0xdbeafe,
        fillInt: 0.58,
        rimCol: 0xe2eeff,
        rimInt: 0.34,
        exposure: 1.05,
        envInt: 0.82,
      },
      plan5: {
        // 5안 판교 카카오 아지트 (3800K 따뜻한 친환경 자연광)
        bg: 0xefeae0,
        hemiSky: 0xfff8eb,
        hemiGround: 0x5c5346,
        hemiInt: 0.9,
        keyCol: 0xffedd0,
        keyInt: 1.3,
        fillCol: 0xf5eee0,
        fillInt: 0.48,
        rimCol: 0xffdfad,
        rimInt: 0.36,
        exposure: 1.05,
        envInt: 0.74,
      },
      plan6: {
        // 6안 판교 HD현대 GRC (4200K 정밀 스마트 R&D 중립광)
        bg: 0xe3e8ee,
        hemiSky: 0xf8fafc,
        hemiGround: 0x3f4752,
        hemiInt: 0.88,
        keyCol: 0xfaf8f2,
        keyInt: 1.34,
        fillCol: 0xe2ebf5,
        fillInt: 0.52,
        rimCol: 0xf0ebe0,
        rimInt: 0.34,
        exposure: 1.03,
        envInt: 0.78,
      },
      plan7: {
        // 7안 용산 아모레퍼시픽 (3800K 치퍼필드 루버 부드러운 자연 산란광)
        bg: 0xe8e5de,
        hemiSky: 0xfbf8f2,
        hemiGround: 0x524f49,
        hemiInt: 0.84,
        keyCol: 0xfff2dc,
        keyInt: 1.24,
        fillCol: 0xf0ece4,
        fillInt: 0.52,
        rimCol: 0xffe8c4,
        rimInt: 0.32,
        exposure: 1.02,
        envInt: 0.72,
      },
      plan8: {
        // 8안 성수 크리에이티브 (3000K 드라마틱 스팟·로우키 로프트)
        bg: 0xd6d2cc,
        hemiSky: 0xfff1dc,
        hemiGround: 0x2e2a27,
        hemiInt: 0.72,
        keyCol: 0xffe2ba,
        keyInt: 1.42,
        fillCol: 0xe6d6c8,
        fillInt: 0.42,
        rimCol: 0xffcb94,
        rimInt: 0.4,
        exposure: 1.06,
        envInt: 0.76,
      },
    };

    const m = moodMap[mode];
    if (this.scene.background instanceof THREE.Color) {
      this.scene.background.setHex(m.bg);
    }
    if (this.scene.fog instanceof THREE.FogExp2 || this.scene.fog instanceof THREE.Fog) {
      this.scene.fog.color.setHex(m.bg);
    }
    this.hemiLight.color.setHex(m.hemiSky);
    this.hemiLight.groundColor.setHex(m.hemiGround);
    this.hemiLight.intensity = m.hemiInt + (mode === 'before' ? 0 : 0.14);
    this.keyLight.color.setHex(m.keyCol);
    this.keyLight.intensity = m.keyInt;
    this.fillLight.color.setHex(m.fillCol);
    this.fillLight.intensity = m.fillInt + (mode === 'before' ? 0 : 0.12);
    this.rimLight.color.setHex(m.rimCol);
    this.rimLight.intensity = m.rimInt;
    this.renderer.toneMappingExposure = m.exposure;
    if (!this.isSoftwareGl && this.scene.environment) {
      this.scene.environmentIntensity = m.envInt;
    }

    // Configure the fixed 3-PointLight pool without ever adding/removing lights
    if (this.accentLights.length === 3) {
      const [l0, l1, l2] = this.accentLights;
      if (mode === 'before') {
        l0.intensity = 0;
        l1.intensity = 0;
        l2.intensity = 0;
      } else if (mode === 'plan4') {
        // Plan 4 Samsung R&D: Cool 5000K office spine + Warm 3200K 마루방 turf + Warm 3200K 2F loft
        l0.color.setHex(0xf0f7ff);
        l0.intensity = 2.05;
        l0.distance = 28;
        l0.decay = 1.3;
        l0.position.set(0.0, 3.45, 27.5);

        l1.color.setHex(0xffe6bd);
        l1.intensity = 1.95;
        l1.distance = 12;
        l1.decay = 1.4;
        l1.position.set(-4.95, 3.1, 14.3);

        l2.color.setHex(0xffe6bd);
        l2.intensity = 1.85;
        l2.distance = 12;
        l2.decay = 1.4;
        l2.position.set(5.2, 3.55, 16.5);
      } else if (mode === 'plan8') {
        // Plan 8 Seongsu Loft: 3 dramatic warm 3200K gallery spotlight pools
        const spots: Array<[number, number, number]> = [
          [4.8, 3.1, 12.6],
          [-5.0, 3.1, 12.6],
          [0.0, 3.1, 41.2],
        ];
        this.accentLights.forEach((light, idx) => {
          light.color.setHex(0xffd9a0);
          light.intensity = 2.15;
          light.distance = 15;
          light.decay = 1.4;
          light.position.set(spots[idx][0], spots[idx][1], spots[idx][2]);
        });
      } else {
        const moodHex =
          mode === 'plan2'
            ? 0xf4f8fc
            : mode === 'plan3'
            ? 0xf5faff
            : mode === 'plan5'
            ? 0xfff0d4
            : mode === 'plan6'
            ? 0xf5f8fc
            : mode === 'plan7'
            ? 0xfff4e0
            : 0xfff7ea;
        const moodInt = mode === 'plan3' ? 2.1 : 1.95;
        const zs = [10.5, 25.5, 38.5];
        this.accentLights.forEach((light, idx) => {
          light.color.setHex(moodHex);
          light.intensity = moodInt;
          light.distance = 27;
          light.decay = 1.3;
          light.position.set(0.0, 3.45, zs[idx]);
        });
      }
    }
  }

  private markShadowMapDirty() {
    if (this.renderer.shadowMap.enabled) {
      this.renderer.shadowMap.needsUpdate = true;
    }
  }

  private refreshLabelAnchors() {
    const rooms = ROOMS_BY_MODE[this.mode];
    this.labelAnchors = rooms.map((r) => ({
      id: r.id,
      pos: new THREE.Vector3((r.x1 + r.x2) / 2, 2.75, (r.z1 + r.z2) / 2),
    }));
    this.labelStateCache.clear();
    this.labelsAllHidden = false;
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
    const modeChanged = this.mode !== mode;
    this.mode = mode;
    if (modeChanged || !this.activeModeGroup) {
      this.mountModeGroup(mode);
    }
    if (mode !== 'before') {
      this.rebuildActiveMezzanine();
    }
    this.refreshLabelAnchors();
    this.applySceneVisibility();
    this.applyMaterialOverrides();
    this.applyPlanLightingMood(mode);
    this.markShadowMapDirty();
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
    } else if (this.walkMode) {
      const wps = this.getTourWaypoints();
      this.tourWaypointIdx = 0;
      if (wps[0]) {
        this.reportTourCaption(wps[0].caption);
        this.reportTourStopInfo(wps, 0);
      }
    }
    this.lastTickTime = performance.now();
    this.requestRender();
  }

  public setNamingTheme(theme: NamingTheme) {
    if (this.namingTheme === theme) return;
    this.namingTheme = theme;
    this.applyNamingThemeToGroup(this.sharedGroup, theme);
    this.applyNamingThemeToGroup(this.mezGroup, theme);
    if (this.activeModeGroup) {
      this.applyNamingThemeToGroup(this.activeModeGroup, theme);
      this.modeNamingCache.set(this.mode, theme);
    }

    if (this.walkMode) {
      const wps = this.getTourWaypoints();
      const safeIdx = Math.min(this.tourWaypointIdx, Math.max(0, wps.length - 1));
      if (wps[safeIdx]) {
        this.reportTourCaption(wps[safeIdx].caption);
        this.reportTourStopInfo(wps, safeIdx);
      }
    }
    this.requestRender();
  }

  public setPoseUpdatesEnabled(enabled: boolean) {
    this.poseUpdatesEnabled = enabled;
    if (enabled) {
      this.lastPoseEmitTime = 0;
      this.emitPoseIfNeeded(performance.now(), true);
    }
  }

  public setDisplayOptions(options: DisplayOptions) {
    const prev = this.display;
    const matChanged =
      prev.wallTransparent !== options.wallTransparent || prev.xray !== options.xray;
    const labelChanged = prev.showLabels !== options.showLabels;
    const gridChanged = prev.showGrid !== options.showGrid;
    if (!matChanged && !labelChanged && !gridChanged) return;

    this.display = { ...options };
    this.gridGroup.visible = this.display.showGrid;
    this.applySceneVisibility();
    if (matChanged) {
      this.applyMaterialOverrides();
      this.markShadowMapDirty();
    }
    if (labelChanged) {
      this.labelsAllHidden = false;
      this.labelStateCache.clear();
      this.updateLabelsDOM();
    }
    this.requestRender();
  }

  public updateMezzanine(config: MezzanineConfig) {
    this.currentMezConfig = { ...config };
    this.rebuildActiveMezzanine();
    this.applySceneVisibility();
    if (this.display.wallTransparent || this.display.xray || this.hasActiveMaterialOverride) {
      this.applyMaterialOverrides();
    }
    // Debounce shadow map rebuild during continuous mezzanine slider drags for silky 60fps interaction
    if (this.mezShadowTimer !== null) {
      window.clearTimeout(this.mezShadowTimer);
    }
    this.mezShadowTimer = window.setTimeout(() => {
      this.mezShadowTimer = null;
      if (!this.disposed) {
        this.markShadowMapDirty();
        this.requestRender();
      }
    }, 110);
    this.requestRender();
  }

  // ==================== 1.65m EYE-LEVEL WALKTHROUGH & AUTO-TOUR ====================

  private syncWalkTargetsToCurrent() {
    this.targetWalkPos.copy(this.walkPos);
    this.targetWalkYaw = this.walkYaw;
    this.targetWalkPitch = this.walkPitch;
  }

  private clampOutOfMezzanineSlab(pos: THREE.Vector3) {
    if (this.mode === 'before') return;
    const h1 = this.currentMezConfig.h1;
    const slab = Math.max(0.15, this.currentMezConfig.slab);
    const deckY = h1 + slab;
    // Wide exclusion band prevents horizontal camera slicing through the 2F floor slab or ceiling joists
    const slabBot = Math.max(1.55, h1 - 0.34);
    const slabTop = deckY + 0.34;
    // Bias mid slightly above deckY so 1F walkthroughs at 2.5m duck cleanly under the 1F ceiling
    const slabMid = deckY + 0.08;

    const anchors = PLAN_SUMMARIES[this.mode].mezzanineAnchors;
    for (const anchor of anchors) {
      const wX = Math.min(this.currentMezConfig.w, anchor.maxW);
      const lZ = Math.min(this.currentMezConfig.l, anchor.maxL);
      const xMin = anchor.xMin - 0.28;
      const xMax = anchor.xMin + wX + 0.28;
      const zMin = anchor.zStart - 0.28;
      const zMax = anchor.zStart + lZ + 0.28;

      if (pos.x >= xMin && pos.x <= xMax && pos.z >= zMin && pos.z <= zMax) {
        if (pos.y > slabBot && pos.y < slabTop) {
          pos.y = pos.y < slabMid ? slabBot : slabTop;
        }
      }
    }
  }

  private applyWalkPoseToCamera() {
    this.walkPos.x = THREE.MathUtils.clamp(this.walkPos.x, -8.45, 8.45);
    this.walkPos.z = THREE.MathUtils.clamp(this.walkPos.z, -4.8, 42.2);
    this.walkPos.y = THREE.MathUtils.clamp(this.walkPos.y, 1.05, 3.78);
    this.clampOutOfMezzanineSlab(this.walkPos);
    this.walkPitch = THREE.MathUtils.clamp(this.walkPitch, -0.98, 0.98);

    this.targetWalkPos.x = THREE.MathUtils.clamp(this.targetWalkPos.x, -8.45, 8.45);
    this.targetWalkPos.z = THREE.MathUtils.clamp(this.targetWalkPos.z, -4.8, 42.2);
    this.targetWalkPos.y = THREE.MathUtils.clamp(this.targetWalkPos.y, 1.05, 3.78);
    this.clampOutOfMezzanineSlab(this.targetWalkPos);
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
        const wps = this.getTourWaypoints();
        if (wps[0]) {
          const pose0 = this.computeWaypointPose(wps[0]);
          this.walkPos.set(wps[0].pos[0], this.eyeHeight, wps[0].pos[2]);
          this.walkYaw = pose0.yaw;
          this.walkPitch = pose0.pitch;
          this.tourWaypointIdx = 0;
          this.reportTourCaption(wps[0].caption);
          this.reportTourStopInfo(wps, 0);
        } else {
          this.walkPos.set(0, this.eyeHeight, -4.0);
          this.walkYaw = 0;
          this.walkPitch = 0.146;
        }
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
        const wps = this.getTourWaypoints();
        if (wps.length > 0) {
          const safeIdx = Math.min(this.tourWaypointIdx, wps.length - 1);
          this.reportTourCaption(wps[safeIdx].caption);
          this.reportTourStopInfo(wps, safeIdx);
        }
      }
      this.syncWalkTargetsToCurrent();
      this.applyWalkPoseToCamera();
    } else {
      if (this.autoTour) {
        this.autoTour = false;
        this.callbacks.onAutoTourChange?.(false);
      }
      this.reportTourCaption(null);
      this.clearTourStopInfo();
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
        const wps = this.getTourWaypoints();
        const target = wps[this.tourWaypointIdx];
        if (target) {
          this.tourSegStartPos.y = this.eyeHeight;
          this.clampOutOfMezzanineSlab(this.tourSegStartPos);
          this.tourSegEndPos.y = target.pos[1];
          const endPose = this.computeWaypointPose(target);
          this.tourSegEndYaw = endPose.yaw;
          this.tourSegEndPitch = endPose.pitch;
        }
      }
      this.targetWalkPos.y = this.eyeHeight;
      this.clampOutOfMezzanineSlab(this.targetWalkPos);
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

  private getOrderedTourStops(waypoints: TourWaypoint[]) {
    const stops: Array<{ stopId: string; stopTitle: string; primaryIdx: number }> = [];
    const indexById = new Map<string, number>();

    for (let i = 0; i < waypoints.length; i++) {
      const wp = waypoints[i];
      const existing = indexById.get(wp.stopId);
      if (existing === undefined) {
        indexById.set(wp.stopId, stops.length);
        stops.push({ stopId: wp.stopId, stopTitle: wp.stopTitle, primaryIdx: i });
      } else if (wp.isPrimary) {
        stops[existing].primaryIdx = i;
      }
    }
    return stops;
  }

  private clearTourStopInfo() {
    if (this.lastReportedStopKey === '') return;
    this.lastReportedStopKey = '';
    this.callbacks.onTourStopChange?.(null);
  }

  private reportTourStopInfo(waypoints: TourWaypoint[], wpIdx: number) {
    const stops = this.getOrderedTourStops(waypoints);
    if (stops.length === 0) {
      this.clearTourStopInfo();
      return;
    }
    const safeWp = waypoints[Math.max(0, Math.min(wpIdx, waypoints.length - 1))];
    const curStopIdx = Math.max(
      0,
      stops.findIndex((s) => s.stopId === safeWp.stopId)
    );
    const prevStop = stops[(curStopIdx - 1 + stops.length) % stops.length];
    const curStop = stops[curStopIdx];
    const nextStop = stops[(curStopIdx + 1) % stops.length];
    const key = `${this.mode}|${this.namingTheme}|${curStopIdx}|${curStop.stopTitle}|${nextStop.stopTitle}`;
    if (key === this.lastReportedStopKey) return;
    this.lastReportedStopKey = key;
    this.callbacks.onTourStopChange?.({
      stopId: curStop.stopId,
      currentTitle: curStop.stopTitle,
      prevTitle: prevStop.stopTitle,
      nextTitle: nextStop.stopTitle,
      currentIndex: curStopIdx,
      totalStops: stops.length,
    });
  }

  private beginTourSegment(idx: number, waypoints: TourWaypoint[], overrideDurationSec?: number) {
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

    if (overrideDurationSec !== undefined) {
      this.tourSegDuration = Math.max(0.65, overrideDurationSec);
    } else {
      const moveDist = this.tourSegStartPos.distanceTo(this.tourSegEndPos);
      const yawDelta = Math.abs(shortestAngleDiff(this.tourSegStartYaw, this.tourSegEndYaw));
      const pitchDelta = Math.abs(this.tourSegEndPitch - this.tourSegStartPitch);

      const walkSpeed = target.cruiseSpeed ?? 1.55;
      const speedScale = 1.21;
      this.tourSegDuration =
        Math.max(
          target.duration,
          moveDist / walkSpeed,
          yawDelta / 0.6,
          pitchDelta / 0.5,
          1.9
        ) / speedScale;
    }
    this.reportTourCaption(target.caption);
    this.reportTourStopInfo(waypoints, this.tourWaypointIdx);
  }

  public stepTourStop(direction: 1 | -1) {
    if (!this.walkMode) {
      this.setWalkMode(true, false);
    }
    const wps = this.getTourWaypoints();
    const stops = this.getOrderedTourStops(wps);
    if (stops.length === 0) return;

    const safeIdx = Math.max(0, Math.min(this.tourWaypointIdx, wps.length - 1));
    const curStopId = wps[safeIdx]?.stopId;
    const curStopIdx = Math.max(
      0,
      stops.findIndex((s) => s.stopId === curStopId)
    );
    const nextStopIdx = (curStopIdx + direction + stops.length) % stops.length;
    const targetWpIdx = stops[nextStopIdx].primaryIdx;
    const targetWp = wps[targetWpIdx];
    if (!targetWp) return;

    const pose = this.computeWaypointPose(targetWp);
    const curInOpenCorridor = Math.abs(this.walkPos.x) <= 0.95 && this.walkPos.y <= 2.8;
    const dstInOpenCorridor = Math.abs(targetWp.pos[0]) <= 0.95 && targetWp.pos[1] <= 2.8;
    const canGlideCorridor = curInOpenCorridor && dstInOpenCorridor;

    if (this.autoTour) {
      if (canGlideCorridor) {
        this.tourCmdPos.copy(this.walkPos);
        this.tourCmdYaw = this.walkYaw;
        this.tourCmdPitch = this.walkPitch;
        this.beginTourSegment(targetWpIdx, wps, 1.05);
      } else {
        // Snap cleanly to the next stop so skipping from inside a room or 2F never slices walls or slabs
        this.walkPos.set(targetWp.pos[0], targetWp.pos[1], targetWp.pos[2]);
        this.walkYaw = pose.yaw;
        this.walkPitch = pose.pitch;
        this.tourCmdPos.copy(this.walkPos);
        this.tourCmdYaw = pose.yaw;
        this.tourCmdPitch = pose.pitch;
        this.syncWalkTargetsToCurrent();
        this.applyWalkPoseToCamera();
        this.beginTourSegment(targetWpIdx, wps, 0.75);
      }
    } else {
      this.tourWaypointIdx = targetWpIdx;
      if (!canGlideCorridor) {
        this.walkPos.set(targetWp.pos[0], targetWp.pos[1], targetWp.pos[2]);
        this.walkYaw = pose.yaw;
        this.walkPitch = pose.pitch;
      }
      this.targetWalkPos.set(targetWp.pos[0], targetWp.pos[1], targetWp.pos[2]);
      this.targetWalkYaw = pose.yaw;
      this.targetWalkPitch = pose.pitch;
      this.tourCmdPos.copy(this.targetWalkPos);
      this.tourCmdYaw = pose.yaw;
      this.tourCmdPitch = pose.pitch;
      this.applyWalkPoseToCamera();
      this.reportTourCaption(targetWp.caption);
      this.reportTourStopInfo(wps, targetWpIdx);
    }

    this.lastTickTime = performance.now();
    this.requestRender();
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
      const wps = this.getTourWaypoints();
      const safeIdx = Math.max(0, Math.min(this.tourWaypointIdx, wps.length - 1));
      if (this.walkMode && wps[safeIdx]) {
        this.reportTourCaption(wps[safeIdx].caption);
        this.reportTourStopInfo(wps, safeIdx);
      } else {
        this.reportTourCaption(null);
      }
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
    const eyeY1FUnder = Math.min(this.eyeHeight, h1 - 0.32);
    const eyeY2F = Math.min(3.72, Math.max(deckY + 0.86, deckY + clear2F * 0.65));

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
      eyeY1FUnder,
      eyeY2F,
      stairX,
      topLandingCenterZ,
      stairTopEdgeZ,
      stairBottomZ,
      doorMidZ,
    };
  }

  private getTourWaypoints(): TourWaypoint[] {
    const eye1F = this.eyeHeight;
    if (this.mode === 'before') {
      const beforeDoorY = Math.min(eye1F, 1.85);
      return [
        // 1. Start at Office Zone Central Corridor (identical flow to Remodel Plans)
        {
          pos: [0.0, eye1F, 16.5],
          lookAt: [0.0, 1.55, 35.0],
          caption: '동반·상생 사무실 입구 중앙 복도 출발 (리모델링 전 · 눈높이 1.65m)',
          duration: 2.2,
          stopId: 'before_corridor',
          stopTitle: '사무실 입구 중앙',
          isPrimary: true,
        },
        // 2A. Dongban Growth Office — Corridor Overview (clear bay Z=21.8m between Col 2 & Col 3)
        {
          pos: [-0.25, eye1F, 21.8],
          lookAt: [5.6, 1.38, 25.2],
          caption: '중앙 복도에서 본 동반성장부 전체 조망 (+X, Z=9.0~32.0m)',
          duration: 2.6,
          stopId: 'before_dongban',
          stopTitle: '동반성장부 사무실',
          isPrimary: true,
        },
        // 2B. Dongban Growth Office — Step Inside Open Workzone
        {
          pos: [2.6, eye1F, 22.4],
          lookAt: [5.8, 1.35, 29.0],
          caption: '동반성장부 사무실 내부 진입 · 기존 4열 24석 워크스테이션 & 부서장 구역',
          duration: 3.0,
          stopId: 'before_dongban',
          stopTitle: '동반성장부 사무실',
        },
        {
          pos: [0.0, eye1F, 23.6],
          lookAt: [-4.5, 1.45, 25.2],
          caption: '동반성장부 관람 완료 · 맞은편 상생협력부 출입문으로 이동',
          duration: 1.8,
          stopId: 'before_dongban',
          stopTitle: '동반성장부 사무실',
        },
        // 3A. Sangsaeng Cooperation Office — Corridor Overview at Wide Double Door (Z=24.95m)
        {
          pos: [0.35, eye1F, 24.95],
          lookAt: [-5.4, 1.4, 29.5],
          caption: '중앙 복도에서 본 상생협력부 양개 유리문 & 전체 조망 (-X, Z=22.8~37.2m)',
          duration: 2.5,
          stopId: 'before_sangsaeng',
          stopTitle: '상생협력부 사무실',
          isPrimary: true,
        },
        // 3B. Sangsaeng Cooperation Office — Orthogonal Door Entry (X=-1.1, Z=24.95)
        {
          pos: [-2.5, beforeDoorY, 24.95],
          lookAt: [-5.8, 1.38, 31.5],
          caption: '상생협력부 출입문 통과 내부 진입 · 기존 2열 12석 워크스테이션',
          duration: 2.6,
          stopId: 'before_sangsaeng',
          stopTitle: '상생협력부 사무실',
        },
        // 3C. Sangsaeng Cooperation Office — Deeper Aisle View
        {
          pos: [-2.4, beforeDoorY, 31.0],
          lookAt: [-6.0, 1.35, 35.4],
          caption: '상생협력부 내부 · 부서장석 · 6인 회의 테이블 & 대형 금고',
          duration: 2.7,
          stopId: 'before_sangsaeng',
          stopTitle: '상생협력부 사무실',
        },
        {
          pos: [-2.5, beforeDoorY, 24.95],
          lookAt: [0.2, 1.5, 24.95],
          caption: '상생협력부 출입문으로 복도 복귀',
          duration: 1.8,
          stopId: 'before_sangsaeng',
          stopTitle: '상생협력부 사무실',
        },
        {
          pos: [0.0, eye1F, 25.4],
          lookAt: [0.0, 1.55, 36.5],
          caption: '중앙 복도 직진 · 기존 상생·동반 담당실 방향으로 이동',
          duration: 2.1,
          cruiseSpeed: 2.8,
          stopId: 'before_sangsaeng',
          stopTitle: '상생협력부 사무실',
        },
        // 4A. Existing Executive Suite (+X, Z=32.0~37.5m, open corridor side at Z=33.4m)
        {
          pos: [-0.25, eye1F, 33.4],
          lookAt: [5.6, 1.42, 34.7],
          caption: '중앙 복도에서 본 기존 상생·동반 담당실 (+X, Z=32.0~37.5m)',
          duration: 2.5,
          stopId: 'before_director',
          stopTitle: '상생·동반 담당실',
          isPrimary: true,
        },
        {
          pos: [2.4, beforeDoorY, 33.4],
          lookAt: [6.4, 1.38, 34.9],
          caption: '기존 상생·동반 담당실 내부 진입 · 임원 책상 · 6인 응접 테이블 & 우드 벽체',
          duration: 2.9,
          stopId: 'before_director',
          stopTitle: '상생·동반 담당실',
        },
        {
          pos: [0.0, eye1F, 33.8],
          lookAt: [0.0, 1.5, 39.2],
          caption: '상생·동반 담당실 관람 완료 · 복도 끝단 전실로 이동',
          duration: 1.9,
          stopId: 'before_director',
          stopTitle: '상생·동반 담당실',
        },
        // 5. Corridor End Vestibule (Z=38.3m): 끝단 상담/회의실 (+X), 끝단 휴게/탕비실 (-X), 보일러실 (Z=39.2m)
        {
          pos: [0.0, eye1F, 38.3],
          lookAt: [4.8, 1.4, 40.0],
          caption: '복도 끝단 전실 도착 · 좌측 끝단 상담/회의실 & 정면 보일러/세척실',
          duration: 2.4,
          stopId: 'before_end',
          stopTitle: '끝단 상담·휴게실',
          isPrimary: true,
        },
        {
          pos: [2.45, beforeDoorY, 38.3],
          lookAt: [5.2, 1.35, 40.2],
          caption: '끝단 상담/회의실 출입문 통과 내부 진입 (+X, Z=37.5~42.8m)',
          duration: 2.6,
          stopId: 'before_end',
          stopTitle: '끝단 상담·휴게실',
        },
        {
          pos: [0.0, beforeDoorY, 38.3],
          lookAt: [-4.8, 1.4, 40.2],
          caption: '전실 복귀 · 맞은편 끝단 휴게/탕비실 출입문 정렬',
          duration: 1.6,
          stopId: 'before_end',
          stopTitle: '끝단 상담·휴게실',
        },
        {
          pos: [-2.45, beforeDoorY, 38.3],
          lookAt: [-5.8, 1.35, 40.4],
          caption: '끝단 휴게/탕비실 출입문 통과 내부 진입 (-X, Z=37.2~42.8m)',
          duration: 2.6,
          stopId: 'before_end',
          stopTitle: '끝단 상담·휴게실',
        },
        {
          pos: [0.0, eye1F, 38.0],
          lookAt: [0.0, 1.55, 18.0],
          caption: '끝단 관람 완료 · 중앙 복도 회전하여 전면 회의실 방향으로 이동',
          duration: 2.1,
          cruiseSpeed: 3.0,
          stopId: 'before_end',
          stopTitle: '끝단 상담·휴게실',
        },
        // 6. Small Meeting Room (-X, Z=17.4~22.8m, door at X=-1.1, Z=18.1m)
        {
          pos: [0.35, eye1F, 18.1],
          lookAt: [-4.6, 1.4, 20.1],
          caption: '중앙 복도에서 본 소회의실 출입문 (-X, Z=17.4~22.8m)',
          duration: 2.3,
          stopId: 'before_small',
          stopTitle: '소회의실',
          isPrimary: true,
        },
        {
          pos: [-2.45, beforeDoorY, 18.1],
          lookAt: [-5.2, 1.35, 20.3],
          caption: '소회의실 출입문 통과 내부 진입 · 8석 오크 회의테이블 & 철제 캐비넷 6통',
          duration: 2.7,
          stopId: 'before_small',
          stopTitle: '소회의실',
        },
        {
          pos: [0.35, eye1F, 18.1],
          lookAt: [-4.2, 1.45, 13.5],
          caption: '소회의실 출입문으로 복도 복귀 · 공동근로복지기금실로 이동',
          duration: 1.6,
          stopId: 'before_small',
          stopTitle: '소회의실',
        },
        // 7. Joint Labor Welfare Fund Room (-X, Z=11.2~17.4m, open door at X=-1.1, Z=12.15m)
        {
          pos: [0.35, eye1F, 12.15],
          lookAt: [-4.8, 1.42, 14.3],
          caption: '중앙 복도에서 본 공동근로복지기금실 출입문 (-X, Z=11.2~17.4m)',
          duration: 2.3,
          stopId: 'before_welfare',
          stopTitle: '공동근로복지기금실',
          isPrimary: true,
        },
        {
          pos: [-2.45, beforeDoorY, 12.15],
          lookAt: [-5.4, 1.38, 14.4],
          caption: '공동근로복지기금실 내부 진입 · 14석 대형 회의테이블 & 75인치 TV',
          duration: 2.8,
          stopId: 'before_welfare',
          stopTitle: '공동근로복지기금실',
        },
        {
          pos: [0.25, eye1F, 12.15],
          lookAt: [0.0, 1.5, 8.0],
          caption: '공동근로복지기금실 퇴실 · 중앙 유리 출입문(Z=9.0m) 통과',
          duration: 1.6,
          stopId: 'before_welfare',
          stopTitle: '공동근로복지기금실',
        },
        // 8. Pass centered through Z=9.0m Existing Frosted Glass Double Doors
        {
          pos: [0.0, beforeDoorY, 9.0],
          lookAt: [0.0, 1.5, 6.2],
          caption: 'Z=9.0m 기존 중앙 유리 출입문 안전 통과 · 전면 로비 구역 진입',
          duration: 1.8,
          stopId: 'before_external',
          stopTitle: '외부 회의실',
        },
        // 9. External Meeting Room (+X, Z=4.6~9.0m, door at X=+1.1, Z=6.8m)
        {
          pos: [-0.35, eye1F, 6.8],
          lookAt: [5.2, 1.42, 6.8],
          caption: '중앙 복도에서 본 외부 회의실 / 하청노조 교섭장 (+X, Z=4.6~9.0m)',
          duration: 2.3,
          stopId: 'before_external',
          stopTitle: '외부 회의실',
          isPrimary: true,
        },
        {
          pos: [2.55, beforeDoorY, 6.8],
          lookAt: [5.5, 1.38, 6.9],
          caption: '외부 회의실 출입문 통과 내부 진입 · 월넛 8석 테이블 & 오크 우드 벽체',
          duration: 2.7,
          stopId: 'before_external',
          stopTitle: '외부 회의실',
        },
        {
          pos: [-0.35, eye1F, 6.8],
          lookAt: [-4.5, 1.42, 6.8],
          caption: '외부 회의실 퇴실 · 맞은편 출입증 발급실 출입문 정렬',
          duration: 1.5,
          stopId: 'before_external',
          stopTitle: '외부 회의실',
        },
        // 10. ID Card Issuance Room (-X, Z=4.6~9.0m, door at X=-1.1, Z=6.8m)
        {
          pos: [0.35, eye1F, 6.8],
          lookAt: [-4.5, 1.4, 6.6],
          caption: '중앙 복도에서 본 기존 출입증 발급실 (-X, Z=4.6~9.0m)',
          duration: 2.2,
          stopId: 'before_idcard',
          stopTitle: '출입증 발급실',
          isPrimary: true,
        },
        {
          pos: [-2.45, beforeDoorY, 6.8],
          lookAt: [-4.8, 1.32, 6.3],
          caption: '출입증 발급실 출입문 통과 내부 진입 · 60칸 협력사 우편함 & 접수 데스크',
          duration: 2.6,
          stopId: 'before_idcard',
          stopTitle: '출입증 발급실',
        },
        {
          pos: [0.25, eye1F, 6.8],
          lookAt: [0.0, 1.5, 2.3],
          caption: '출입증 발급실 퇴실 · 전면 사내협력사협의회로 이동',
          duration: 1.5,
          stopId: 'before_idcard',
          stopTitle: '출입증 발급실',
        },
        // 11. Partner Association Room (-X, Z=0.0~4.6m, door at X=-1.1, Z=2.3m)
        {
          pos: [0.35, eye1F, 2.3],
          lookAt: [-4.6, 1.4, 2.3],
          caption: '중앙 복도에서 본 사내협력사협의회 (-X, Z=0.0~4.6m)',
          duration: 2.2,
          stopId: 'before_partner',
          stopTitle: '사내협력사 협의회',
          isPrimary: true,
        },
        {
          pos: [-2.45, beforeDoorY, 2.3],
          lookAt: [-5.2, 1.35, 2.3],
          caption: '사내협력사협의회 내부 진입 · 가죽 암체어 · 녹색 유리 테이블 & 중역 책상',
          duration: 2.6,
          stopId: 'before_partner',
          stopTitle: '사내협력사 협의회',
        },
        {
          pos: [0.25, eye1F, 2.3],
          lookAt: [4.6, 1.4, 2.3],
          caption: '사내협력사협의회 퇴실 · 맞은편 여직원휴게실로 이동',
          duration: 1.5,
          stopId: 'before_partner',
          stopTitle: '사내협력사 협의회',
        },
        // 12. Women's Lounge (+X, Z=0.0~4.6m, door at X=+1.1, Z=2.3m)
        {
          pos: [-0.35, eye1F, 2.3],
          lookAt: [4.6, 1.35, 2.3],
          caption: '중앙 복도에서 본 여직원휴게실 (+X, Z=0.0~4.6m)',
          duration: 2.2,
          stopId: 'before_women',
          stopTitle: '여직원휴게실',
          isPrimary: true,
        },
        {
          pos: [2.5, beforeDoorY, 2.3],
          lookAt: [5.4, 1.25, 2.3],
          caption: '여직원휴게실 내부 진입 · 온돌 평상 데크 · 좌식 테이블 & 베이지 락커',
          duration: 2.6,
          stopId: 'before_women',
          stopTitle: '여직원휴게실',
        },
        {
          pos: [0.0, beforeDoorY, 2.3],
          lookAt: [0.0, 1.65, -3.5],
          caption: '여직원휴게실 퇴실 · 정문 메인 출입구로 이동',
          duration: 1.5,
          stopId: 'before_women',
          stopTitle: '여직원휴게실',
        },
        // 13. Main Entrance Arrival (identical ending & loop return to Remodel Plans)
        {
          pos: [0.0, eye1F, 0.8],
          lookAt: [0.0, 1.65, -3.5],
          caption: '동반성장부 · 상생협력부 정문 메인 출입구 도착 (리모델링 전 전체 투어 완료)',
          duration: 2.4,
          stopId: 'before_entrance',
          stopTitle: '정문 출입구',
          isPrimary: true,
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
    const unionDoorZ = 2.3;
    const extDoorZ = 6.8;
    const idDoorZ = 2.4;

    const smallStartZ = spec.smallStartZ ?? spec.medEndZ;
    const smallEndZ = spec.smallEndZ ?? spec.officeStartZ;
    const smallMidZ = (smallStartZ + smallEndZ) / 2;
    const smallDoorZ = (smallStartZ + smallEndZ) / 2;

    const grandStartZ = spec.grandStartZ ?? unionEndZ;
    const grandEndZ = spec.grandEndZ ?? grandStartZ + 6.4;
    const grandMidZ = (grandStartZ + grandEndZ) / 2;
    const grandDoorZ = grandStartZ + Math.min(1.25, (grandEndZ - grandStartZ) * 0.24);

    const medStartZ = spec.medStartZ ?? grandEndZ;
    const medEndZ = spec.medEndZ ?? medStartZ + 3.6;
    const medMidZ = (medStartZ + medEndZ) / 2;
    const medDoorZ = (medStartZ + medEndZ) / 2;

    const isMaruFront = smallStartZ < grandStartZ;

    const dongbanStartZ = spec.dongbanStartZ ?? spec.officeStartZ;
    const sangsaengStartZ = spec.sangsaengStartZ ?? spec.officeStartZ;
    const securityGateZ = spec.securityGateZ ?? spec.officeStartZ;
    const endMidZ = (spec.execStartZ + 42.8) / 2;
    const execDoorZ = spec.execStartZ + 1.05;
    const officeEntryZ = Math.max(dongbanStartZ, sangsaengStartZ);

    // Strict physical clearance heights:
    // - Door headers are at Y=2.22m~2.26m & security door track is at Y=2.58m -> dip to doorPassY (<= 1.88m)
    // - Under-mezzanine 1F ceiling is at h1 (default 2.42m) -> dip to underMezY (<= 1.88m) BEFORE entering
    const doorPassY = Math.min(eye1F, 1.88);
    const underMezY = Math.min(eye1F, this.currentMezConfig.h1 - 0.38, 1.88);
    // Cafe glass storefront wall is at X=+1.10m with its ONLY double-door opening centered at Z=10.75m
    const cafeGlassDoorZ = 10.75;

    const midCafeStairY = (underMezY + cafeG.eyeY2F) / 2;
    const midCafeStairZ = (cafeG.stairBottomZ + cafeG.topLandingCenterZ) / 2;
    const midCabStairY = (underMezY + cabG.eyeY2F) / 2;
    const midCabStairZ = (cabG.stairBottomZ + cabG.topLandingCenterZ) / 2;

    // 100% Wall-Collision-Free, Door-Header-Free, Railing-Free & Mezzanine-Slab-Free Tour Route:
    // 1. Every enclosed room doorway crossing dips to doorPassY (<= 1.88m) BEFORE crossing X=±1.10m at exact doorZ.
    // 2. Security gate crossing at Z=securityGateZ passes centered at X=0.0, Y=doorPassY below the 2.58m track.
    // 3. Cafe 1F & 2F enter/exit strictly through the X=+1.10m, Z=10.75m double doors, walk inside the X=1.58m
    //    stair aisle, ascend to topLandingCenterZ at eyeY2F, and step orthogonally onto the 2F deck (never clipping
    //    the glass wall, wire railing, or 2F floor slab).
    // 4. Rear Cabinet 1F & 2F enter 1F at underMezY via cabG.doorMidZ, and ascend/descend 2F orthogonally via
    //    topLandingCenterZ (never clipping the 2F slab or railing).
    const wps: TourWaypoint[] = [
      // 1. Start at Office Zone Entrance Center
      {
        pos: [0.0, eye1F, officeEntryZ - 0.3],
        lookAt: [0.0, 1.55, spec.execStartZ],
        caption: '동반·상생 사무실 입구 중앙 복도 출발 (좌측 동반성장부 · 우측 상생협력부)',
        duration: 2.2,
        stopId: 'office_corridor',
        stopTitle: '사무실 입구 중앙',
        isPrimary: true,
      },
      // 2A. Dongban Growth Office — Corridor Wide Overview FIRST (clear bay Z=25.85m, past Col 3 at 24.95m)
      {
        pos: [-0.25, eye1F, 25.85],
        lookAt: [6.4, 1.45, 29.0],
        caption: `중간 복도에서 본 동반성장부 전체 조망 (+X, Z=${dongbanStartZ.toFixed(1)}~${spec.execStartZ.toFixed(1)}m)`,
        duration: 2.7,
        stopId: 'dongban',
        stopTitle: '동반성장부 사무실',
        isPrimary: true,
      },
      // 2B. Dongban Growth Office — Step Inside (+X = 2.75m, open zone, clear of X=1.45 columns)
      {
        pos: [2.75, eye1F, 27.8],
        lookAt: [6.6, 1.36, 33.8],
        caption: '동반성장부 사무실 내부 진입 · 4열(24석) 워크스테이션 · 부서장석 & 6인 회의 테이블',
        duration: 3.0,
        stopId: 'dongban',
        stopTitle: '동반성장부 사무실',
      },
      // 3A. Sangsaeng Cooperation Office — Corridor Wide Overview FIRST
      {
        pos: [0.25, eye1F, 28.6],
        lookAt: [-6.4, 1.45, 32.8],
        caption: `중간 복도에서 본 상생협력부 전체 조망 (-X, Z=${sangsaengStartZ.toFixed(1)}~${spec.execStartZ.toFixed(1)}m)`,
        duration: 2.6,
        stopId: 'sangsaeng',
        stopTitle: '상생협력부 사무실',
        isPrimary: true,
      },
      // 3B. Sangsaeng Cooperation Office — Step Inside
      {
        pos: [-2.45, eye1F, 32.6],
        lookAt: [-6.4, 1.36, 36.4],
        caption: '상생협력부 사무실 내부 진입 · 2열(12석) 워크스테이션 · 부서장석 & 6인 회의 테이블',
        duration: 2.8,
        stopId: 'sangsaeng',
        stopTitle: '상생협력부 사무실',
      },
      {
        pos: [0.0, eye1F, spec.execStartZ - 0.85],
        lookAt: [0.0, 1.55, 40.5],
        caption: '상생협력부 관람 완료 · 중앙 복도로 복귀하여 임원실 출입문 앞으로 이동',
        duration: 2.0,
        stopId: 'sangsaeng',
        stopTitle: '상생협력부 사무실',
      },
      // 4A. Executive Suite (임원실) — Corridor Overview -> Dip to doorPassY -> Orthogonal Door Entry -> Exit
      {
        pos: [-0.25, eye1F, execDoorZ],
        lookAt: [6.2, 1.45, endMidZ + 0.3],
        caption: `중간 복도에서 본 상생·동반 담당실(임원실) 출입문 & 전체 조망 (+X, Z=${spec.execStartZ.toFixed(1)}~42.8m)`,
        duration: 2.4,
        stopId: 'director',
        stopTitle: '상생·동반 담당실(임원실)',
        isPrimary: true,
      },
      {
        pos: [0.25, doorPassY, execDoorZ],
        lookAt: [6.6, 1.42, endMidZ + 0.3],
        caption: '임원실 출입문 정렬 · 시선 높이 조정 후 안전 통과',
        duration: 1.3,
        stopId: 'director',
        stopTitle: '상생·동반 담당실(임원실)',
      },
      {
        pos: [2.85, doorPassY, execDoorZ],
        lookAt: [7.1, 1.38, endMidZ + 0.5],
        caption: '상생·동반 담당실(임원실) 출입문 통과 내부 진입 · 임원 데스크 · 6인 응접 테이블 & 라운지',
        duration: 3.0,
        stopId: 'director',
        stopTitle: '상생·동반 담당실(임원실)',
      },
      {
        pos: [0.25, doorPassY, execDoorZ],
        lookAt: [-4.5, 1.65, cabG.doorMidZ],
        caption: '임원실 출입문으로 복도 복귀 · 맞은편 공용기록관 조망',
        duration: 1.5,
        stopId: 'director',
        stopTitle: '상생·동반 담당실(임원실)',
      },
      // 5A. Rear Mezzanine 1F (공용기록관) — Corridor Wide Overview -> Dip outside 1F door -> Enter 1F -> Exit
      {
        pos: [0.35, eye1F, cabG.doorMidZ],
        lookAt: [-5.4, 1.85, cabG.zMid],
        caption: `중간 복도에서 본 ${names.cabinet2F.short} 전체 조망 (1층 출입문 · 복층 구조 · 계단 한눈에 보기)`,
        duration: 2.5,
        stopId: 'cabinet1f',
        stopTitle: `${names.cabinet2F.short} 1층`,
        isPrimary: true,
      },
      {
        pos: [-1.45, underMezY, cabG.doorMidZ],
        lookAt: [cabG.xMin + 1.0, 1.32, cabG.zMid],
        caption: `${names.cabinet2F.short} 1층 출입문 앞 정렬 (복층 하부 안전 통과 높이)`,
        duration: 1.4,
        stopId: 'cabinet1f',
        stopTitle: `${names.cabinet2F.short} 1층`,
      },
      {
        pos: [cabG.xMax - 0.9, underMezY, cabG.doorMidZ],
        lookAt: [cabG.xMin + 0.8, 1.28, cabG.zMid],
        caption: `${names.cabinet2F.short} 1층 출입문 통과 내부 진입 · 양측 캐비넷 뱅크 & 중앙 분류 아일랜드`,
        duration: 2.9,
        stopId: 'cabinet1f',
        stopTitle: `${names.cabinet2F.short} 1층`,
      },
      {
        pos: [-1.45, underMezY, cabG.doorMidZ],
        lookAt: [cabG.stairX, 1.95, cabG.stairBottomZ],
        caption: `${names.cabinet2F.short} 1층 출입문으로 복도 복귀 · 2층 외부 계단 진입부로 이동`,
        duration: 1.5,
        stopId: 'cabinet1f',
        stopTitle: `${names.cabinet2F.short} 1층`,
      },
      // 5B. Rear Mezzanine 2F — Corridor Staircase Front View -> Stair Base -> Ascend -> Orthogonal Deck Entry -> Return
      {
        pos: [0.15, eye1F, cabG.stairBottomZ + 0.55],
        lookAt: [cabG.stairX - 0.25, cabG.eyeY2F - 0.15, cabG.topLandingCenterZ],
        caption: `중간 복도에서 본 ${names.cabinet2F.short} 2층 진입 계단 & 난간 전경`,
        duration: 2.3,
        stopId: 'cabinet2f',
        stopTitle: `${names.cabinet2F.short} 2층`,
        isPrimary: true,
      },
      {
        pos: [cabG.stairX, underMezY, cabG.stairBottomZ + 0.25],
        lookAt: [cabG.stairX, cabG.eyeY2F - 0.1, cabG.topLandingCenterZ],
        caption: `${names.cabinet2F.short} 외부 계단 시작점 정렬 · 2층 상승 시작`,
        duration: 1.4,
        stopId: 'cabinet2f',
        stopTitle: `${names.cabinet2F.short} 2층`,
      },
      {
        pos: [cabG.stairX, midCabStairY, midCabStairZ],
        lookAt: [cabG.stairX, cabG.eyeY2F - 0.08, cabG.topLandingCenterZ],
        caption: `${names.cabinet2F.short} 외부 계단을 따라 2층 상부 계단참으로 상승`,
        duration: 1.8,
        stopId: 'cabinet2f',
        stopTitle: `${names.cabinet2F.short} 2층`,
      },
      {
        pos: [cabG.stairX, cabG.eyeY2F, cabG.topLandingCenterZ],
        lookAt: [cabG.xMid, cabG.eyeY2F - 0.16, cabG.topLandingCenterZ],
        caption: `${names.cabinet2F.short} 2층 상부 계단참 도착 · 출입 게이트 통과`,
        duration: 1.5,
        stopId: 'cabinet2f',
        stopTitle: `${names.cabinet2F.short} 2층`,
      },
      {
        pos: [cabG.xMax - 0.95, cabG.eyeY2F, cabG.topLandingCenterZ],
        lookAt: [cabG.xMin + 0.6, cabG.eyeY2F - 0.2, cabG.zMid],
        caption: `${names.cabinet2F.short} 2층 데크 진입 (난간 회피 직교 동선)`,
        duration: 1.5,
        stopId: 'cabinet2f',
        stopTitle: `${names.cabinet2F.short} 2층`,
      },
      {
        pos: [cabG.xMax - 0.95, cabG.eyeY2F, cabG.zMid],
        lookAt: [cabG.xMin + 0.4, cabG.eyeY2F - 0.24, cabG.zMid + 0.25],
        caption: `${names.cabinet2F.short} 2층 내부 관람 · 전고 캐비넷 & 고밀도 서류 아카이브`,
        duration: 2.9,
        stopId: 'cabinet2f',
        stopTitle: `${names.cabinet2F.short} 2층`,
      },
      {
        pos: [cabG.xMax - 0.95, cabG.eyeY2F, cabG.topLandingCenterZ],
        lookAt: [cabG.stairX, cabG.eyeY2F - 0.12, cabG.topLandingCenterZ],
        caption: '2층 관람 완료 · 상부 계단참 게이트로 복귀',
        duration: 1.4,
        stopId: 'cabinet2f',
        stopTitle: `${names.cabinet2F.short} 2층`,
      },
      {
        pos: [cabG.stairX, cabG.eyeY2F, cabG.topLandingCenterZ],
        lookAt: [cabG.stairX, underMezY, cabG.stairBottomZ],
        caption: '상부 계단참을 통해 외부 계단으로 하강 시작',
        duration: 1.4,
        stopId: 'cabinet2f',
        stopTitle: `${names.cabinet2F.short} 2층`,
      },
      {
        pos: [cabG.stairX, midCabStairY, midCabStairZ],
        lookAt: [cabG.stairX, underMezY, cabG.stairBottomZ + 0.25],
        caption: '외부 계단을 내려가 1층으로 안전하게 하강',
        duration: 1.7,
        stopId: 'cabinet2f',
        stopTitle: `${names.cabinet2F.short} 2층`,
      },
      {
        pos: [cabG.stairX, underMezY, cabG.stairBottomZ + 0.25],
        lookAt: [0.0, eye1F, spec.execStartZ - 2.0],
        caption: '계단 하강 완료 · 중앙 복도로 복귀',
        duration: 1.4,
        stopId: 'cabinet2f',
        stopTitle: `${names.cabinet2F.short} 2층`,
      },
      // 6. Pivot around toward -Z along central corridor spine toward front rooms
      {
        pos: [0.0, eye1F, spec.execStartZ - 1.2],
        lookAt: [0.0, 1.58, 12.0],
        caption: '중앙 복도 회전 · 전면 회의실 및 복층 카페 방향으로 직진',
        duration: 1.9,
        cruiseSpeed: 3.0,
        stopId: 'cabinet2f',
        stopTitle: `${names.cabinet2F.short} 2층`,
      },
    ];

    // Helper for 100% collision-free Front Cafe 1F + 2F visit (enters/exits strictly via X=1.10m, Z=10.75m double door)
    const pushFrontCafeWaypoints = (afterExitLookAt: [number, number, number], afterExitCaption: string) => {
      wps.push(
        // Cafe Wide Corridor Overview (column-free bay Z=13.45m, clear of Col 1 at 12.75m)
        {
          pos: [-0.35, eye1F, 13.45],
          lookAt: [4.8, 2.15, 13.8],
          caption: `중간 복도에서 본 ${names.cafeLoft.short} 1·2층 복층 전경 및 유리 파사드 조망`,
          duration: 2.5,
          stopId: 'cafe1f',
          stopTitle: `${names.cafeLoft.short} 1층`,
          isPrimary: true,
        },
        // Align outside Cafe double doors at Z=10.75m & dip below 2.26m door header / 2.42m ceiling
        {
          pos: [-0.25, underMezY, cafeGlassDoorZ],
          lookAt: [5.4, 1.45, 12.6],
          caption: `${names.cafeLoft.short} 양개 유리 출입문(Z=10.75m) 정면 정렬`,
          duration: 1.5,
          stopId: 'cafe1f',
          stopTitle: `${names.cafeLoft.short} 1층`,
        },
        // Pass orthogonally through X=1.10m double door into open interior vestibule (X=1.58m)
        {
          pos: [cafeG.stairX, underMezY, cafeGlassDoorZ],
          lookAt: [6.4, 1.38, 12.8],
          caption: `${names.cafeLoft.short} 양개 출입문 통과 · 1층 로비 진입`,
          duration: 1.4,
          stopId: 'cafe1f',
          stopTitle: `${names.cafeLoft.short} 1층`,
        },
        // Step inside 1F Barista Cafe under mezzanine ceiling (Y=underMezY <= 1.88m)
        {
          pos: [3.25, underMezY, cafeGlassDoorZ],
          lookAt: [6.8, 1.32, 13.4],
          caption: `${names.cafeLoft.short} 1층 내부 관람 · 에스프레소 바 · 디저트 쇼케이스 · 창가 바`,
          duration: 3.0,
          stopId: 'cafe1f',
          stopTitle: `${names.cafeLoft.short} 1층`,
        },
        // Step back to interior stair aisle (X=1.58m, between X=1.10 glass wall and X=2.00 mezzanine edge)
        {
          pos: [cafeG.stairX, underMezY, cafeGlassDoorZ],
          lookAt: [cafeG.stairX, 1.85, cafeG.stairBottomZ],
          caption: '1층 카페 관람 완료 · 내부 통로를 따라 2층 복층 계단 진입부로 이동',
          duration: 1.4,
          stopId: 'cafe1f',
          stopTitle: `${names.cafeLoft.short} 1층`,
        },
        // Cafe 2F — Foot of Staircase View FIRST (inside glass wall, clear of mezzanine slab!)
        {
          pos: [cafeG.stairX, underMezY, cafeG.stairBottomZ - 0.3],
          lookAt: [cafeG.stairX + 0.35, cafeG.eyeY2F - 0.12, cafeG.topLandingCenterZ],
          caption: `${names.cafeLoft.short} 2층 진입 계단 시작점 · 복층 라운지 상승 시작`,
          duration: 2.1,
          stopId: 'cafe2f',
          stopTitle: `${names.cafeLoft.short} 2층`,
          isPrimary: true,
        },
        // Ascend along X=1.58m stair flight
        {
          pos: [cafeG.stairX, midCafeStairY, midCafeStairZ],
          lookAt: [cafeG.stairX, cafeG.eyeY2F - 0.08, cafeG.topLandingCenterZ],
          caption: `${names.cafeLoft.short} 계단을 따라 2층 상부 계단참으로 상승`,
          duration: 1.8,
          stopId: 'cafe2f',
          stopTitle: `${names.cafeLoft.short} 2층`,
        },
        // Arrive at Top Landing (above 2F slab!)
        {
          pos: [cafeG.stairX, cafeG.eyeY2F, cafeG.topLandingCenterZ],
          lookAt: [cafeG.xMid, cafeG.eyeY2F - 0.16, cafeG.topLandingCenterZ],
          caption: `${names.cafeLoft.short} 2층 상부 계단참 도착 · 2층 라운지 게이트 통과`,
          duration: 1.5,
          stopId: 'cafe2f',
          stopTitle: `${names.cafeLoft.short} 2층`,
        },
        // Step orthogonally onto 2F deck through open stair gate (NEVER cuts through wire railing!)
        {
          pos: [cafeG.xMin + 1.35, cafeG.eyeY2F, cafeG.topLandingCenterZ],
          lookAt: [cafeG.xMax - 0.8, cafeG.eyeY2F - 0.22, cafeG.zMid],
          caption: `${names.cafeLoft.short} 2층 복층 데크 진입`,
          duration: 1.5,
          stopId: 'cafe2f',
          stopTitle: `${names.cafeLoft.short} 2층`,
        },
        // Glide to center of 2F Loft
        {
          pos: [cafeG.xMin + 1.35, cafeG.eyeY2F, cafeG.zMid],
          lookAt: [cafeG.xMax - 0.8, cafeG.eyeY2F - 0.24, cafeG.zMin + 0.9],
          caption: `${names.cafeLoft.short} 2층 내부 관람 · 브레인스토밍 월 · 오크 서가 & 토고 빈백 라운지`,
          duration: 3.0,
          stopId: 'cafe2f',
          stopTitle: `${names.cafeLoft.short} 2층`,
        },
        // Return orthogonally to top landing gate -> descend stair -> exit through Z=10.75m double door!
        {
          pos: [cafeG.xMin + 1.35, cafeG.eyeY2F, cafeG.topLandingCenterZ],
          lookAt: [cafeG.stairX, cafeG.eyeY2F - 0.12, cafeG.topLandingCenterZ],
          caption: '2층 관람 완료 · 상부 계단참 게이트로 복귀',
          duration: 1.4,
          stopId: 'cafe2f',
          stopTitle: `${names.cafeLoft.short} 2층`,
        },
        {
          pos: [cafeG.stairX, cafeG.eyeY2F, cafeG.topLandingCenterZ],
          lookAt: [cafeG.stairX, underMezY, cafeG.stairBottomZ],
          caption: '상부 계단참에서 1층으로 계단 하강 시작',
          duration: 1.4,
          stopId: 'cafe2f',
          stopTitle: `${names.cafeLoft.short} 2층`,
        },
        {
          pos: [cafeG.stairX, midCafeStairY, midCafeStairZ],
          lookAt: [cafeG.stairX, underMezY, cafeGlassDoorZ],
          caption: '계단을 내려가 1층 카페 출입문 통로로 안전하게 하강',
          duration: 1.7,
          stopId: 'cafe2f',
          stopTitle: `${names.cafeLoft.short} 2층`,
        },
        {
          pos: [cafeG.stairX, underMezY, cafeG.stairBottomZ - 0.3],
          lookAt: [cafeG.stairX, underMezY, cafeGlassDoorZ],
          caption: '계단 하강 완료 · 카페 양개 출입문(Z=10.75m)으로 이동',
          duration: 1.4,
          stopId: 'cafe2f',
          stopTitle: `${names.cafeLoft.short} 2층`,
        },
        {
          pos: [cafeG.stairX, underMezY, cafeGlassDoorZ],
          lookAt: [-0.35, underMezY, cafeGlassDoorZ],
          caption: `${names.cafeLoft.short} 양개 출입문 정렬 · 중앙 복도로 퇴장`,
          duration: 1.3,
          stopId: 'cafe2f',
          stopTitle: `${names.cafeLoft.short} 2층`,
        },
        {
          pos: [-0.25, underMezY, cafeGlassDoorZ],
          lookAt: afterExitLookAt,
          caption: afterExitCaption,
          duration: 1.6,
          stopId: 'cafe2f',
          stopTitle: `${names.cafeLoft.short} 2층`,
        }
      );
    };

    if (isMaruFront) {
      // Plans 1, 3~8: Front corridor sweep (Z = 21.7m -> 0.0m) with doorPassY doorway clearance
      wps.push(
        // 7A. Medium Conference Room (이음룸, -X, 17.4 ~ 21.7m)
        {
          pos: [0.35, eye1F, medDoorZ],
          lookAt: [-5.5, 1.5, medMidZ],
          caption: `중간 복도에서 본 ${names.medium.short}(${spec.medSeats}석 · 화상겸용) 출입문 & 전체 조망`,
          duration: 2.4,
          cruiseSpeed: 3.8,
          stopId: 'medium',
          stopTitle: `${names.medium.short}(${spec.medSeats}석)`,
          isPrimary: true,
        },
        {
          pos: [-0.25, doorPassY, medDoorZ],
          lookAt: [-6.5, 1.5, medMidZ],
          caption: `${names.medium.short} 출입문 정렬 · 안전 통과`,
          duration: 1.3,
          stopId: 'medium',
          stopTitle: `${names.medium.short}(${spec.medSeats}석)`,
        },
        {
          pos: [-2.45, doorPassY, medDoorZ],
          lookAt: [-8.2, 1.58, medMidZ],
          caption: `${names.medium.short} 출입문 통과 내부 진입 · ${spec.medSeats}인 회의 테이블 & 듀얼 75" 화상 디스플레이`,
          duration: 2.9,
          stopId: 'medium',
          stopTitle: `${names.medium.short}(${spec.medSeats}석)`,
        },
        {
          pos: [0.25, doorPassY, medDoorZ],
          lookAt: [0.0, 1.55, grandMidZ],
          caption: `${names.medium.short} 출입문을 통해 중앙 복도로 복귀`,
          duration: 1.5,
          stopId: 'medium',
          stopTitle: `${names.medium.short}(${spec.medSeats}석)`,
        },
        // 8A. Grand Conference Hall (동행홀, -X, 9.0 ~ 17.4m)
        {
          pos: [0.35, eye1F, grandMidZ + 0.8],
          lookAt: [-5.4, 1.55, grandMidZ - 0.2],
          caption: `중간 복도에서 본 ${names.grand.short}(${spec.grandSeats}석) 전체 조망`,
          duration: 2.4,
          stopId: 'grand',
          stopTitle: `${names.grand.short}(${spec.grandSeats}석)`,
          isPrimary: true,
        },
        {
          pos: [-0.25, doorPassY, grandDoorZ],
          lookAt: [-5.6, 1.55, grandMidZ],
          caption: `${names.grand.short} 출입문 정면 정렬 · 안전 통과`,
          duration: 1.4,
          stopId: 'grand',
          stopTitle: `${names.grand.short}(${spec.grandSeats}석)`,
        },
        {
          pos: [-2.55, doorPassY, grandDoorZ],
          lookAt: [-6.4, 1.62, grandMidZ + 0.6],
          caption: `${names.grand.short}(${spec.grandSeats}석) 내부 진입 · 130" 화상 LED 월 & 20인 테이블(양측 10석) + 30석 배석`,
          duration: 3.1,
          stopId: 'grand',
          stopTitle: `${names.grand.short}(${spec.grandSeats}석)`,
        },
        {
          pos: [0.15, doorPassY, grandDoorZ],
          lookAt: [4.2, 2.15, 13.8],
          caption: `${names.grand.short} 출입문으로 복도 복귀 · 맞은편 ${names.cafeLoft.short} 복층 조망`,
          duration: 1.6,
          stopId: 'grand',
          stopTitle: `${names.grand.short}(${spec.grandSeats}석)`,
        }
      );

      // 9 & 10. Front Cafe 1F & 2F (100% through X=1.10m, Z=10.75m double door & interior stair aisle!)
      pushFrontCafeWaypoints(
        [0.0, 1.5, securityGateZ - 1.5],
        `${names.cafeLoft.short} 양개 출입문으로 중앙 복도 복귀 · 보안 출입문 통과 준비`
      );

      wps.push(
        // Pass centered through Z=9.0m Security Automatic Sliding Doors at safe doorPassY (below 2.58m track!)
        {
          pos: [0.0, doorPassY, securityGateZ + 0.45],
          lookAt: [0.0, 1.5, securityGateZ - 2.4],
          caption: `보안 출입문(Z=${securityGateZ}m) 중앙 자동문 정렬`,
          duration: 1.3,
          stopId: 'small',
          stopTitle: `${names.small.short}(${spec.smallSeats}석)`,
        },
        {
          pos: [0.0, doorPassY, securityGateZ - 0.65],
          lookAt: [-4.8, 1.5, smallMidZ],
          caption: `보안 출입문(Z=${securityGateZ}m) 통과 · ${names.small.short} 방향으로 이동`,
          duration: 1.3,
          stopId: 'small',
          stopTitle: `${names.small.short}(${spec.smallSeats}석)`,
        },
        // 11A. Small Huddle Room (마루방, -X, 4.6 ~ 9.0m)
        {
          pos: [0.35, eye1F, smallDoorZ],
          lookAt: [-5.4, 1.5, smallMidZ],
          caption: `중간 복도에서 본 ${names.small.short}(${spec.smallSeats}석) 전체 조망`,
          duration: 2.3,
          stopId: 'small',
          stopTitle: `${names.small.short}(${spec.smallSeats}석)`,
          isPrimary: true,
        },
        {
          pos: [-0.25, doorPassY, smallDoorZ],
          lookAt: [-6.4, 1.48, smallMidZ],
          caption: `${names.small.short} 출입문 정렬 · 안전 통과`,
          duration: 1.3,
          stopId: 'small',
          stopTitle: `${names.small.short}(${spec.smallSeats}석)`,
        },
        {
          pos: [-2.45, doorPassY, smallDoorZ],
          lookAt: [-8.0, 1.48, smallMidZ],
          caption: `${names.small.short}(${spec.smallSeats}석) 출입문 통과 내부 진입 · ${spec.smallSeats}인 회의 테이블 & 65" 스크린`,
          duration: 2.8,
          stopId: 'small',
          stopTitle: `${names.small.short}(${spec.smallSeats}석)`,
        },
        {
          pos: [0.15, doorPassY, smallDoorZ],
          lookAt: [5.4, 1.45, extDoorZ],
          caption: `${names.small.short} 출입문으로 복도 복귀 · 맞은편 ${names.external.short} 조망`,
          duration: 1.5,
          stopId: 'small',
          stopTitle: `${names.small.short}(${spec.smallSeats}석)`,
        },
        // 12A. External Meeting Room / Harmony Hall (화합마당, +X, 4.6 ~ 9.0m)
        {
          pos: [-0.35, eye1F, extDoorZ],
          lookAt: [5.4, 1.45, extDoorZ],
          caption: `중간 복도에서 본 맞은편 ${names.external.short} (외부회의실 · 교섭장) 전체 조망`,
          duration: 2.3,
          stopId: 'external',
          stopTitle: names.external.short,
          isPrimary: true,
        },
        {
          pos: [0.25, doorPassY, extDoorZ],
          lookAt: [6.2, 1.4, extDoorZ],
          caption: `${names.external.short} 출입문 정렬 · 안전 통과`,
          duration: 1.3,
          stopId: 'external',
          stopTitle: names.external.short,
        },
        {
          pos: [2.65, doorPassY, extDoorZ],
          lookAt: [6.6, 1.38, extDoorZ],
          caption: `${names.external.short} 출입문 통과 내부 진입 · 8인 월넛 테이블 & 4K 디스플레이`,
          duration: 2.8,
          stopId: 'external',
          stopTitle: names.external.short,
        },
        {
          pos: [-0.15, doorPassY, extDoorZ],
          lookAt: [-4.8, 1.4, unionDoorZ],
          caption: `${names.external.short} 출입문으로 복도 복귀 · 전면 ${names.union.short} 방향으로 이동`,
          duration: 1.5,
          stopId: 'external',
          stopTitle: names.external.short,
        },
        // 13A. Union & Welfare Room (한마음 복지실, -X, 0.0 ~ 4.6m)
        {
          pos: [0.35, eye1F, unionDoorZ],
          lookAt: [-5.2, 1.4, unionMidZ],
          caption: `중간 복도에서 본 ${names.union.short} (협의회·복지통합실) 전체 조망`,
          duration: 2.3,
          stopId: 'union',
          stopTitle: names.union.short,
          isPrimary: true,
        },
        {
          pos: [-0.25, doorPassY, unionDoorZ],
          lookAt: [-5.8, 1.3, unionMidZ],
          caption: `${names.union.short} 출입문 정렬 · 안전 통과`,
          duration: 1.3,
          stopId: 'union',
          stopTitle: names.union.short,
        },
        {
          pos: [-2.45, doorPassY, unionDoorZ],
          lookAt: [-6.0, 1.25, unionMidZ],
          caption: `${names.union.short} 출입문 통과 내부 진입 · 라운지 소파 & 담당자 데스크`,
          duration: 2.8,
          stopId: 'union',
          stopTitle: names.union.short,
        },
        {
          pos: [0.15, doorPassY, unionDoorZ],
          lookAt: [5.2, 1.4, idDoorZ],
          caption: `${names.union.short} 출입문으로 복도 복귀 · 맞은편 ${names.idcard.short} 조망`,
          duration: 1.5,
          stopId: 'union',
          stopTitle: names.union.short,
        },
        // 14A. Front Main Entrance & Welcome Desk (방문웰컴데스크, +X, 0.0 ~ 4.6m)
        {
          pos: [-0.35, eye1F, idDoorZ],
          lookAt: [5.2, 1.4, idDoorZ],
          caption: `중간 복도에서 본 제일 앞 메인실 · ${names.idcard.short} 전체 조망`,
          duration: 2.3,
          stopId: 'idcard',
          stopTitle: names.idcard.short,
          isPrimary: true,
        },
        {
          pos: [0.25, doorPassY, idDoorZ],
          lookAt: [5.4, 1.32, 3.2],
          caption: `${names.idcard.short} 출입문 정렬 · 안전 통과`,
          duration: 1.3,
          stopId: 'idcard',
          stopTitle: names.idcard.short,
        },
        {
          pos: [2.85, doorPassY, idDoorZ],
          lookAt: [5.6, 1.28, 3.6],
          caption: `${names.idcard.short} 출입문 통과 내부 진입 · 출입증 발급 데스크 & 60구 우편함 월`,
          duration: 2.8,
          stopId: 'idcard',
          stopTitle: names.idcard.short,
        },
        {
          pos: [0.0, doorPassY, idDoorZ],
          lookAt: [0.0, 1.68, -3.5],
          caption: `${names.idcard.short} 출입문으로 복도 복귀 · 정문 메인 출입구로 이동`,
          duration: 1.5,
          stopId: 'idcard',
          stopTitle: names.idcard.short,
        },
        {
          pos: [0.0, eye1F, 0.8],
          lookAt: [0.0, 1.68, -3.5],
          caption: '동반성장부 · 상생협력부 정문 메인 출입구 도착 (1·2층 전체 투어 완료)',
          duration: 2.4,
          stopId: 'idcard',
          stopTitle: names.idcard.short,
        }
      );
    } else {
      // Plan 2: Pass Z=16.4m security gate centered at doorPassY -> Small -> Medium -> Front Cafe 1F/2F -> Grand -> External -> Union -> Welcome
      wps.push(
        {
          pos: [0.0, doorPassY, securityGateZ + 0.5],
          lookAt: [0.0, 1.5, securityGateZ - 2.5],
          caption: `보안 출입문(Z=${securityGateZ}m) 중앙 자동문 정렬`,
          duration: 1.4,
          cruiseSpeed: 3.6,
          stopId: 'small',
          stopTitle: `${names.small.short}(${spec.smallSeats}석)`,
        },
        {
          pos: [0.0, doorPassY, securityGateZ - 0.6],
          lookAt: [-4.8, 1.5, smallMidZ],
          caption: `보안 출입문(Z=${securityGateZ}m) 안전 통과`,
          duration: 1.3,
          stopId: 'small',
          stopTitle: `${names.small.short}(${spec.smallSeats}석)`,
        },
        // Small Huddle Room (마루방, -X, 13.6 ~ 16.4m)
        {
          pos: [0.35, eye1F, smallDoorZ],
          lookAt: [-5.4, 1.5, smallMidZ],
          caption: `중간 복도에서 본 ${names.small.short}(${spec.smallSeats}석) 전체 조망`,
          duration: 2.3,
          stopId: 'small',
          stopTitle: `${names.small.short}(${spec.smallSeats}석)`,
          isPrimary: true,
        },
        {
          pos: [-0.25, doorPassY, smallDoorZ],
          lookAt: [-6.4, 1.48, smallMidZ],
          caption: `${names.small.short} 출입문 정렬 · 안전 통과`,
          duration: 1.3,
          stopId: 'small',
          stopTitle: `${names.small.short}(${spec.smallSeats}석)`,
        },
        {
          pos: [-2.45, doorPassY, smallDoorZ],
          lookAt: [-8.0, 1.48, smallMidZ],
          caption: `${names.small.short}(${spec.smallSeats}석) 출입문 통과 내부 진입 · 집중 허들 테이블 & 65" 스크린`,
          duration: 2.8,
          stopId: 'small',
          stopTitle: `${names.small.short}(${spec.smallSeats}석)`,
        },
        {
          pos: [0.25, doorPassY, smallDoorZ],
          lookAt: [-5.2, 1.5, medMidZ],
          caption: `${names.small.short} 출입문으로 복도 복귀 · ${names.medium.short} 방향으로 이동`,
          duration: 1.5,
          stopId: 'small',
          stopTitle: `${names.small.short}(${spec.smallSeats}석)`,
        },
        // Medium Conference Room (이음룸, -X, 10.0 ~ 13.6m)
        {
          pos: [0.35, eye1F, medDoorZ],
          lookAt: [-5.5, 1.5, medMidZ],
          caption: `중간 복도에서 본 ${names.medium.short}(${spec.medSeats}석 · 화상겸용) 전체 조망`,
          duration: 2.3,
          stopId: 'medium',
          stopTitle: `${names.medium.short}(${spec.medSeats}석)`,
          isPrimary: true,
        },
        {
          pos: [-0.25, doorPassY, medDoorZ],
          lookAt: [-6.5, 1.52, medMidZ],
          caption: `${names.medium.short} 출입문 정렬 · 안전 통과`,
          duration: 1.3,
          stopId: 'medium',
          stopTitle: `${names.medium.short}(${spec.medSeats}석)`,
        },
        {
          pos: [-2.45, doorPassY, medDoorZ],
          lookAt: [-8.2, 1.58, medMidZ],
          caption: `${names.medium.short} 출입문 통과 내부 진입 · 듀얼 75" 화상 디스플레이 & PTZ 카메라`,
          duration: 2.8,
          stopId: 'medium',
          stopTitle: `${names.medium.short}(${spec.medSeats}석)`,
        },
        {
          pos: [0.15, doorPassY, medDoorZ],
          lookAt: [4.2, 2.15, 13.6],
          caption: `${names.medium.short} 출입문으로 복도 복귀 · 맞은편 ${names.cafeLoft.short} 조망`,
          duration: 1.5,
          stopId: 'medium',
          stopTitle: `${names.medium.short}(${spec.medSeats}석)`,
        }
      );

      // Front Cafe 1F & 2F (100% through X=1.10m, Z=10.75m double door & interior stair aisle!)
      pushFrontCafeWaypoints(
        [-5.4, 1.55, grandMidZ],
        `${names.cafeLoft.short} 양개 출입문으로 중앙 복도 복귀 · ${names.grand.short} 방향으로 이동`
      );

      wps.push(
        // Grand Conference Hall (동행홀, -X, 4.6 ~ 10.0m)
        {
          pos: [0.35, eye1F, grandMidZ + 0.4],
          lookAt: [-5.4, 1.55, grandMidZ],
          caption: `중간 복도에서 본 ${names.grand.short}(${spec.grandSeats}석) 전체 조망`,
          duration: 2.3,
          stopId: 'grand',
          stopTitle: `${names.grand.short}(${spec.grandSeats}석)`,
          isPrimary: true,
        },
        {
          pos: [-0.25, doorPassY, grandDoorZ],
          lookAt: [-5.6, 1.55, grandMidZ],
          caption: `${names.grand.short} 출입문 정면 정렬 · 안전 통과`,
          duration: 1.3,
          stopId: 'grand',
          stopTitle: `${names.grand.short}(${spec.grandSeats}석)`,
        },
        {
          pos: [-2.55, doorPassY, grandDoorZ],
          lookAt: [-6.4, 1.62, grandMidZ + 0.4],
          caption: `${names.grand.short}(${spec.grandSeats}석) 내부 진입 · 130" 화상 LED 월 & 20인 테이블(양측 10석) + 30석 배석`,
          duration: 3.0,
          stopId: 'grand',
          stopTitle: `${names.grand.short}(${spec.grandSeats}석)`,
        },
        {
          pos: [0.15, doorPassY, grandDoorZ],
          lookAt: [5.4, 1.45, extDoorZ],
          caption: `${names.grand.short} 출입문으로 복도 복귀 · 맞은편 ${names.external.short} 조망`,
          duration: 1.5,
          stopId: 'grand',
          stopTitle: `${names.grand.short}(${spec.grandSeats}석)`,
        },
        // External Meeting Room (화합마당, +X, 4.6 ~ 9.0m)
        {
          pos: [-0.35, eye1F, extDoorZ],
          lookAt: [5.4, 1.45, extDoorZ],
          caption: `중간 복도에서 본 맞은편 ${names.external.short} 전체 조망`,
          duration: 2.3,
          stopId: 'external',
          stopTitle: names.external.short,
          isPrimary: true,
        },
        {
          pos: [0.25, doorPassY, extDoorZ],
          lookAt: [6.2, 1.4, extDoorZ],
          caption: `${names.external.short} 출입문 정렬 · 안전 통과`,
          duration: 1.3,
          stopId: 'external',
          stopTitle: names.external.short,
        },
        {
          pos: [2.65, doorPassY, extDoorZ],
          lookAt: [6.6, 1.38, extDoorZ],
          caption: `${names.external.short} 출입문 통과 내부 진입 · 8인 월넛 테이블 & 4K 디스플레이`,
          duration: 2.8,
          stopId: 'external',
          stopTitle: names.external.short,
        },
        {
          pos: [-0.15, doorPassY, extDoorZ],
          lookAt: [-4.8, 1.4, unionDoorZ],
          caption: `${names.external.short} 출입문으로 복도 복귀 · 전면 ${names.union.short} 방향으로 이동`,
          duration: 1.5,
          stopId: 'external',
          stopTitle: names.external.short,
        },
        // Union & Welfare Room (한마음 복지실, -X, 0.0 ~ 4.6m)
        {
          pos: [0.35, eye1F, unionDoorZ],
          lookAt: [-5.2, 1.4, unionMidZ],
          caption: `중간 복도에서 본 ${names.union.short} 전체 조망`,
          duration: 2.3,
          stopId: 'union',
          stopTitle: names.union.short,
          isPrimary: true,
        },
        {
          pos: [-0.25, doorPassY, unionDoorZ],
          lookAt: [-5.8, 1.3, unionMidZ],
          caption: `${names.union.short} 출입문 정렬 · 안전 통과`,
          duration: 1.3,
          stopId: 'union',
          stopTitle: names.union.short,
        },
        {
          pos: [-2.45, doorPassY, unionDoorZ],
          lookAt: [-6.0, 1.25, unionMidZ],
          caption: `${names.union.short} 출입문 통과 내부 진입 · 라운지 소파 & 담당자 데스크`,
          duration: 2.8,
          stopId: 'union',
          stopTitle: names.union.short,
        },
        {
          pos: [0.15, doorPassY, unionDoorZ],
          lookAt: [5.2, 1.4, idDoorZ],
          caption: `${names.union.short} 출입문으로 복도 복귀 · 맞은편 ${names.idcard.short} 조망`,
          duration: 1.5,
          stopId: 'union',
          stopTitle: names.union.short,
        },
        // Welcome Desk (방문웰컴데스크, +X, 0.0 ~ 4.6m)
        {
          pos: [-0.35, eye1F, idDoorZ],
          lookAt: [5.2, 1.4, idDoorZ],
          caption: `중간 복도에서 본 제일 앞 메인실 · ${names.idcard.short} 전체 조망`,
          duration: 2.3,
          stopId: 'idcard',
          stopTitle: names.idcard.short,
          isPrimary: true,
        },
        {
          pos: [0.25, doorPassY, idDoorZ],
          lookAt: [5.4, 1.32, 3.2],
          caption: `${names.idcard.short} 출입문 정렬 · 안전 통과`,
          duration: 1.3,
          stopId: 'idcard',
          stopTitle: names.idcard.short,
        },
        {
          pos: [2.85, doorPassY, idDoorZ],
          lookAt: [5.6, 1.28, 3.6],
          caption: `${names.idcard.short} 출입문 통과 내부 진입 · 출입증 발급 데스크 & 60구 우편함 월`,
          duration: 2.8,
          stopId: 'idcard',
          stopTitle: names.idcard.short,
        },
        {
          pos: [0.0, doorPassY, idDoorZ],
          lookAt: [0.0, 1.68, -3.5],
          caption: `${names.idcard.short} 출입문으로 복도 복귀 · 정문 메인 출입구로 이동`,
          duration: 1.5,
          stopId: 'idcard',
          stopTitle: names.idcard.short,
        },
        {
          pos: [0.0, eye1F, 0.8],
          lookAt: [0.0, 1.68, -3.5],
          caption: '동반성장부 · 상생협력부 정문 메인 출입구 도착 (1·2층 전체 투어 완료)',
          duration: 2.4,
          stopId: 'idcard',
          stopTitle: names.idcard.short,
        }
      );
    }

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

      // Crisp Steadicam tracking follows orthogonal doorway & stair corners closely without clipping jambs
      const posLambda = 9.8 * Math.max(0.8, speedMult);
      const rotLambda = 6.8 * Math.max(0.8, speedMult);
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
      const meetingsEndZ = Math.max(
        spec.grandEndZ,
        spec.medEndZ,
        spec.smallEndZ ?? spec.officeStartZ
      );
      const midZ = (unionEndZ + meetingsEndZ) / 2;
      this.cameraGoal = {
        pos: new THREE.Vector3(3.6, 10.6, meetingsEndZ - 1.5),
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
      // Stand on opposite side of central corridor in a column-free bay looking wide into the selected room
      const standX = room.wing === 'top' ? 0.35 : room.wing === 'bottom' ? -0.35 : 0;
      let standZ = THREE.MathUtils.clamp(cz, 1.2, 40.5);
      if (room.wing === 'bottom') {
        const colZs = [12.75, 18.85, 24.95, 31.05, 37.15];
        for (const colZ of colZs) {
          if (Math.abs(standZ - colZ) < 1.35) {
            standZ = standZ <= colZ ? colZ - 1.65 : colZ + 1.65;
            break;
          }
        }
      }
      this.targetWalkPos.set(standX, this.eyeHeight, standZ);
      this.targetWalkYaw = Math.atan2(cx - standX, cz - standZ + (Math.abs(cx - standX) < 0.2 ? 1 : 0));
      this.targetWalkPitch = -0.05;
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
    if (this.activeModeGroup) {
      this.activeModeGroup.visible = true;
    }
    this.mezGroup.visible = isRemodel;
    this.xrayGroup.visible = this.display.xray;
    this.mezXrayGroup.visible = this.display.xray && isRemodel;
  }

  /**
   * Composable material state updater: cleanly combines X-Ray and Wall Transparency
   * across the shared shell and active mode group without redundant needsUpdate shader flushes.
   */
  private applyMaterialOverrides() {
    const wantsOverride = this.display.wallTransparent || this.display.xray;
    if (!wantsOverride && !this.hasActiveMaterialOverride) {
      return;
    }

    const uniqueMats = new Set<THREE.Material>();
    const groupsToScan: THREE.Group[] = [this.sharedGroup];
    if (this.activeModeGroup) {
      groupsToScan.push(this.activeModeGroup);
    }

    for (let g = 0; g < groupsToScan.length; g++) {
      groupsToScan[g].traverse((ch) => {
        if (ch instanceof THREE.Mesh && ch.material && !Array.isArray(ch.material)) {
          uniqueMats.add(ch.material);
        }
      });
    }
    for (let i = 0; i < this.fadeableWallMaterials.length; i++) {
      uniqueMats.add(this.fadeableWallMaterials[i]);
    }

    const fadeableSet = new Set<THREE.Material>(this.fadeableWallMaterials);

    uniqueMats.forEach((m) => {
      if (!this.originalMatStates.has(m)) {
        this.originalMatStates.set(m, {
          transparent: m.transparent,
          opacity: m.opacity,
          depthWrite: m.depthWrite,
        });
      }
      const orig = this.originalMatStates.get(m)!;
      const prevTransparent = m.transparent;

      let nextTransparent = orig.transparent;
      let nextOpacity = orig.opacity;
      let nextDepthWrite = orig.depthWrite;

      if (this.display.wallTransparent && (fadeableSet.has(m) || m.userData?.isFadeableWall)) {
        nextTransparent = true;
        nextOpacity = 0.22;
        nextDepthWrite = false;
      }

      if (this.display.xray && !orig.transparent) {
        nextTransparent = true;
        nextOpacity = 0.2;
        nextDepthWrite = false;
      }

      m.transparent = nextTransparent;
      m.opacity = nextOpacity;
      m.depthWrite = nextDepthWrite;
      if (prevTransparent !== nextTransparent) {
        m.needsUpdate = true;
      }
    });

    this.hasActiveMaterialOverride = wantsOverride;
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

  private collectRookieBots(plan3Group: THREE.Group | null) {
    this.rookieBots = [];
    if (!plan3Group) return;
    plan3Group.traverse((obj) => {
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
    const show = this.display.showLabels;
    if (!show) {
      if (this.labelsAllHidden) return;
      for (let i = 0; i < this.labelAnchors.length; i++) {
        const el = this.callbacks.getLabelElement(this.labelAnchors[i].id);
        if (el) el.style.display = 'none';
      }
      this.labelStateCache.clear();
      this.labelsAllHidden = true;
      return;
    }
    this.labelsAllHidden = false;

    const w = this.viewportWidth;
    const h = this.viewportHeight;

    for (let i = 0; i < this.labelAnchors.length; i++) {
      const anchor = this.labelAnchors[i];
      const el = this.callbacks.getLabelElement(anchor.id);
      if (!el) continue;

      const prev = this.labelStateCache.get(anchor.id);
      this._projVec.copy(anchor.pos).project(this.camera);
      if (
        this._projVec.z > 1 ||
        this._projVec.z < -1 ||
        this._projVec.x < -1.15 ||
        this._projVec.x > 1.15 ||
        this._projVec.y < -1.15 ||
        this._projVec.y > 1.15
      ) {
        if (!prev || prev.visible) {
          el.style.display = 'none';
          this.labelStateCache.set(anchor.id, { visible: false, x: -9999, y: -9999 });
        }
        continue;
      }

      const sx = Math.round((this._projVec.x * 0.5 + 0.5) * w * 2) * 0.5;
      const sy = Math.round((this._projVec.y * -0.5 + 0.5) * h * 2) * 0.5;
      if (!prev || !prev.visible) {
        el.style.display = 'block';
        el.style.transform = `translate3d(${sx}px, ${sy}px, 0) translate(-50%, -50%)`;
        this.labelStateCache.set(anchor.id, { visible: true, x: sx, y: sy });
      } else if (prev.x !== sx || prev.y !== sy) {
        el.style.transform = `translate3d(${sx}px, ${sy}px, 0) translate(-50%, -50%)`;
        prev.x = sx;
        prev.y = sy;
      }
    }
  }

  private emitPoseIfNeeded(now: number, force = false) {
    if (!this.poseUpdatesEnabled) return;
    if (!force && now - this.lastPoseEmitTime < 90) return;
    const posX = this.camera.position.x;
    const posY = this.camera.position.y;
    const posZ = this.camera.position.z;
    const tgtX = this.controls.target.x;
    const tgtZ = this.controls.target.z;
    const lp = this.lastEmittedPose;
    if (
      !force &&
      Math.abs(posX - lp.posX) < 0.02 &&
      Math.abs(posY - lp.posY) < 0.02 &&
      Math.abs(posZ - lp.posZ) < 0.02 &&
      Math.abs(tgtX - lp.tgtX) < 0.02 &&
      Math.abs(tgtZ - lp.tgtZ) < 0.02
    ) {
      return;
    }
    lp.posX = posX;
    lp.posY = posY;
    lp.posZ = posZ;
    lp.tgtX = tgtX;
    lp.tgtZ = tgtZ;
    this.lastPoseEmitTime = now;
    this.callbacks.onPoseUpdate({ posX, posY, posZ, tgtX, tgtZ });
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
    if (this.disposed || this.contextIsLost) return;
    if (this.renderBusy) {
      this.renderDirty = true;
      return;
    }
    this.renderBusy = true;
    this.frameId = requestAnimationFrame(() => {
      if (this.disposed || this.contextIsLost) {
        this.renderBusy = false;
        return;
      }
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
      this.emitPoseIfNeeded(now);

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
    this.viewportWidth = width;
    this.viewportHeight = height;
    this.labelStateCache.clear();
    this.camera.aspect = width / height;
    this.camera.updateProjectionMatrix();
    this.renderer.setSize(width, height);
    this.requestRender();
  };

  private handleContextLost = (e: Event) => {
    e.preventDefault();
    this.contextIsLost = true;
    this.renderBusy = false;
    cancelAnimationFrame(this.frameId);
    clearTimeout(this.frameId);
    this.callbacks.onContextLost(true);
  };

  private handleContextRestored = () => {
    this.contextIsLost = false;
    this.renderBusy = false;
    this.markShadowMapDirty();
    this.callbacks.onContextLost(false);
    this.lastTickTime = performance.now();
    this.requestRender();
  };

  public dispose() {
    this.disposed = true;
    cancelAnimationFrame(this.frameId);
    clearTimeout(this.frameId);
    if (this.mezShadowTimer !== null) {
      window.clearTimeout(this.mezShadowTimer);
      this.mezShadowTimer = null;
    }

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

    // Dispose all cached mode groups (detached or active) and remaining scene resources
    this.modeGroupCache.forEach((grp) => {
      if (grp.parent) grp.parent.remove(grp);
      this.disposeGroupResources(grp);
    });
    this.modeGroupCache.clear();
    this.modeNamingCache.clear();
    this.disposeGroupResources(this.scene);
    this.activeModeGroup = null;

    this.mats.dispose();
    this.tex.dispose();
    this.envRenderTarget?.dispose();
    this.renderer.dispose();

    if (dom.parentElement === this.container) {
      this.container.removeChild(dom);
    }
  }
}
