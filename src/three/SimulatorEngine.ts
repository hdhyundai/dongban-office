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
  pos: [number, number];
  lookAt: [number, number, number];
  caption: string;
  duration: number;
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

function dampAngle(current: number, target: number, lambda: number, dt: number): number {
  const diff = Math.atan2(Math.sin(target - current), Math.cos(target - current));
  return current + diff * (1 - Math.exp(-lambda * dt));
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
  private labelAnchors: { id: string; pos: THREE.Vector3 }[] = [];

  // 1st-Person Walkthrough & Auto-Tour State
  private walkMode = false;
  private eyeHeight = 1.65;
  private walkPos = new THREE.Vector3(0, 1.65, 1.4);
  private walkYaw = 0; // 0 = looking +Z
  private walkPitch = -0.04;
  private walkActions: Partial<Record<WalkAction, boolean>> = {};
  private isPointerLooking = false;
  private activePointerId: number | null = null;
  private lastPointerX = 0;
  private lastPointerY = 0;

  private autoTour = false;
  private tourWaypointIdx = 0;
  private tourSegmentElapsed = 0;
  private lastReportedCaption: string | null = null;

  // Render scheduling (on-demand + software-GL fence pacing)
  private disposed = false;
  private frameId = 0;
  private renderBusy = false;
  private renderDirty = false;
  private lastTickTime = 0;
  private resizeObserver: ResizeObserver;

  // Pre-allocated math vectors (zero GC in render loop)
  private readonly _projVec = new THREE.Vector3();
  private readonly _fwdVec = new THREE.Vector3();
  private readonly _rgtVec = new THREE.Vector3();
  private readonly _mvVec = new THREE.Vector3();
  private readonly _upVec = new THREE.Vector3(0, 1, 0);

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
    this.controls.dampingFactor = 0.07;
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
      this.tourWaypointIdx = 0;
      this.tourSegmentElapsed = 0;
      this.reportTourCaption(this.getTourWaypoints()[0]?.caption ?? null);
    }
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

  private applyWalkPoseToCamera() {
    this.walkPos.x = THREE.MathUtils.clamp(this.walkPos.x, -8.45, 8.45);
    this.walkPos.z = THREE.MathUtils.clamp(this.walkPos.z, -0.5, 42.1);
    this.walkPos.y = this.eyeHeight;
    this.walkPitch = THREE.MathUtils.clamp(this.walkPitch, -0.78, 0.78);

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
        this.walkPos.set(0, this.eyeHeight, 1.4);
        this.walkYaw = 0;
        this.walkPitch = -0.04;
      } else {
        this.walkPos.set(
          THREE.MathUtils.clamp(this.camera.position.x, -8.3, 8.3),
          this.eyeHeight,
          THREE.MathUtils.clamp(this.camera.position.z, 0.4, 41.8)
        );
        this.camera.getWorldDirection(this._fwdVec);
        this.walkYaw = Math.atan2(this._fwdVec.x, this._fwdVec.z);
        this.walkPitch = THREE.MathUtils.clamp(
          Math.asin(THREE.MathUtils.clamp(this._fwdVec.y, -0.95, 0.95)),
          -0.55,
          0.55
        );
      }
      this.applyWalkPoseToCamera();
    } else {
      if (this.autoTour) {
        this.autoTour = false;
        this.reportTourCaption(null);
        this.callbacks.onAutoTourChange?.(false);
      }
      this.walkActions = {};
      this.isPointerLooking = false;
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
    this.eyeHeight = THREE.MathUtils.clamp(height, 1.15, 3.2);
    if (this.walkMode) {
      this.walkPos.y = this.eyeHeight;
      this.applyWalkPoseToCamera();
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

  public setAutoTour(enabled: boolean) {
    if (enabled) {
      if (!this.walkMode) {
        this.setWalkMode(true, true);
      }
      this.autoTour = true;
      this.tourWaypointIdx = 0;
      this.tourSegmentElapsed = 0;
      const wps = this.getTourWaypoints();
      if (wps[0]) {
        this.walkPos.set(wps[0].pos[0], this.eyeHeight, wps[0].pos[1]);
        const dx = wps[0].lookAt[0] - this.walkPos.x;
        const dy = wps[0].lookAt[1] - this.walkPos.y;
        const dz = wps[0].lookAt[2] - this.walkPos.z;
        const horiz = Math.max(0.01, Math.hypot(dx, dz));
        this.walkYaw = Math.atan2(dx, dz);
        this.walkPitch = THREE.MathUtils.clamp(Math.atan2(dy, horiz), -0.65, 0.65);
        this.applyWalkPoseToCamera();
        this.reportTourCaption(wps[0].caption);
      }
      this.callbacks.onAutoTourChange?.(true);
      this.lastTickTime = performance.now();
      this.requestRender();
    } else {
      this.autoTour = false;
      this.reportTourCaption(null);
      this.callbacks.onAutoTourChange?.(false);
    }
  }

  private reportTourCaption(caption: string | null) {
    if (caption === this.lastReportedCaption) return;
    this.lastReportedCaption = caption;
    this.callbacks.onTourCaptionChange?.(caption);
  }

  private getTourWaypoints(): TourWaypoint[] {
    if (this.mode === 'before') {
      return [
        {
          pos: [0, 1.4],
          lookAt: [2.4, 1.5, 4.6],
          caption: '정문 로비 · 여직원휴게실 & 출입증발급실 (리모델링 전)',
          duration: 4.5,
        },
        {
          pos: [0, 12.2],
          lookAt: [4.8, 1.4, 15.2],
          caption: '동반성장부 4열 24석 & 1·2번 기둥 복도',
          duration: 5.0,
        },
        {
          pos: [0, 24.0],
          lookAt: [-4.5, 1.5, 25.0],
          caption: '3번 기둥 뒤 상생협력부 양개 유리문 & 부서장석',
          duration: 5.0,
        },
        {
          pos: [0, 34.5],
          lookAt: [5.0, 1.45, 34.8],
          caption: '기존 상생·동반 담당실 & Z=39.2m 보일러실 전실',
          duration: 5.0,
        },
      ];
    }

    const names = ROOM_NAMING_THEMES[this.namingTheme];
    const spec = PLAN_LAYOUT_SPECS[this.mode];
    const cafeEndZ = spec.cafeEndZ ?? spec.officeStartZ;
    const dongbanStartZ = spec.dongbanStartZ ?? spec.officeStartZ;
    const sangsaengStartZ = spec.sangsaengStartZ ?? spec.officeStartZ;
    const securityGateZ = spec.securityGateZ ?? spec.officeStartZ;
    const cafeMidZ = (9.0 + cafeEndZ) / 2;
    const dongbanMidZ = (dongbanStartZ + spec.execStartZ) / 2;
    const sangsaengMidZ = (sangsaengStartZ + spec.execStartZ) / 2;
    const endMidZ = (spec.execStartZ + 42.8) / 2;

    return [
      {
        pos: [0, 1.4],
        lookAt: [2.4, 1.5, 4.4],
        caption: `정문 로비 · ${names.idcard.short} & ${names.union.short}`,
        duration: 4.4,
      },
      {
        pos: [0, 8.2],
        lookAt: [-5.0, 1.5, 10.2],
        caption: `${names.grand.short}(${spec.grandSeats}석) · ${names.medium.short} · ${names.small.short} & ${names.external.short}`,
        duration: 5.2,
      },
      {
        pos: [0, cafeMidZ],
        lookAt: [5.2, 2.0, cafeMidZ],
        caption: `${names.cafeLoft.short} (전면 통유리 · 1F 바리스타 카페 / 2F 창의 영감 스튜디오)`,
        duration: 5.2,
      },
      {
        pos: [0, securityGateZ - 1.1],
        lookAt: [0, 1.55, securityGateZ + 5.5],
        caption: `보안게이트(Z=${securityGateZ}m) 통과 · 개방형 오피스 진입`,
        duration: 4.5,
      },
      {
        pos: [0, dongbanMidZ - 2.2],
        lookAt: [5.4, 1.35, dongbanMidZ],
        caption: '동반성장부 완전 개방 오피스 (Z=32m 벽 전면 철거)',
        duration: 5.0,
      },
      {
        pos: [0, sangsaengMidZ + 1.8],
        lookAt: [-5.4, 1.35, sangsaengMidZ + 1.8],
        caption: '상생협력부 개방형 오픈 오피스',
        duration: 5.0,
      },
      {
        pos: [0, spec.execStartZ + 1.2],
        lookAt: [4.8, 1.5, endMidZ],
        caption: '끝단 상생·동반 담당실 (복도 완전 개방)',
        duration: 5.0,
      },
      {
        pos: [0, 39.4],
        lookAt: [-4.8, 1.9, endMidZ],
        caption: `${names.cabinet2F.short} (1F·2F 캐비넷 전용) & 끝단 갤러리`,
        duration: 5.2,
      },
    ];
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

    // 1. Auto-Tour guided interpolation
    if (this.autoTour) {
      const wps = this.getTourWaypoints();
      const target = wps[this.tourWaypointIdx];
      if (!target) return false;

      this.reportTourCaption(target.caption);

      this.walkPos.x = THREE.MathUtils.damp(this.walkPos.x, target.pos[0], 1.75, dt);
      this.walkPos.z = THREE.MathUtils.damp(this.walkPos.z, target.pos[1], 1.75, dt);
      this.walkPos.y = this.eyeHeight;

      const dx = target.lookAt[0] - this.walkPos.x;
      const dy = target.lookAt[1] - this.walkPos.y;
      const dz = target.lookAt[2] - this.walkPos.z;
      const horiz = Math.max(0.01, Math.hypot(dx, dz));
      const targetYaw = Math.atan2(dx, dz);
      const targetPitch = THREE.MathUtils.clamp(Math.atan2(dy, horiz), -0.65, 0.65);

      this.walkYaw = dampAngle(this.walkYaw, targetYaw, 2.4, dt);
      this.walkPitch = THREE.MathUtils.damp(this.walkPitch, targetPitch, 2.4, dt);

      this.applyWalkPoseToCamera();

      this.tourSegmentElapsed += dt;
      const dist = Math.hypot(this.walkPos.x - target.pos[0], this.walkPos.z - target.pos[1]);
      if (this.tourSegmentElapsed >= target.duration || (dist < 0.22 && this.tourSegmentElapsed > 2.2)) {
        this.tourWaypointIdx = (this.tourWaypointIdx + 1) % wps.length;
        this.tourSegmentElapsed = 0;
      }
      return true;
    }

    // 2. Manual keyboard + on-screen walk pad movement & turning
    const moveSpeed = 3.8 * dt;
    const yawSpeed = 1.45 * dt;
    const pitchSpeed = 0.95 * dt;
    let moved = false;

    if (this.walkActions.lookLeft || this.keys['KeyQ']) {
      this.walkYaw += yawSpeed;
      moved = true;
    }
    if (this.walkActions.lookRight || this.keys['KeyE']) {
      this.walkYaw -= yawSpeed;
      moved = true;
    }
    if (this.walkActions.lookUp) {
      this.walkPitch = THREE.MathUtils.clamp(this.walkPitch + pitchSpeed, -0.78, 0.78);
      moved = true;
    }
    if (this.walkActions.lookDown) {
      this.walkPitch = THREE.MathUtils.clamp(this.walkPitch - pitchSpeed, -0.78, 0.78);
      moved = true;
    }

    const fwdX = Math.sin(this.walkYaw);
    const fwdZ = Math.cos(this.walkYaw);
    // Right-hand coordinate system (+Y up): forward × up = (-cos(yaw), 0, sin(yaw))
    const rgtX = -Math.cos(this.walkYaw);
    const rgtZ = Math.sin(this.walkYaw);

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
      this.walkPos.x += (mx / mag) * moveSpeed;
      this.walkPos.z += (mz / mag) * moveSpeed;
      moved = true;
    }

    if (moved) {
      this.applyWalkPoseToCamera();
    }
    return moved;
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
      this.walkPos.set(standX, this.eyeHeight, standZ);
      this.walkYaw = Math.atan2(cx - standX, cz - standZ + (Math.abs(cx - standX) < 0.2 ? 1 : 0));
      this.walkPitch = -0.06;
      this.applyWalkPoseToCamera();
      this.requestRender();
      return;
    }

    this.cameraGoal = {
      pos: new THREE.Vector3(cx, 6.5, Math.max(0.6, cz - 4.2)),
      tgt: new THREE.Vector3(cx, 0.8, cz),
    };
    this.lastTickTime = performance.now();
    this.requestRender();
  }

  public flyToPoint(x: number, z: number) {
    const cx = THREE.MathUtils.clamp(x, -8.4, 8.4);
    const cz = THREE.MathUtils.clamp(z, 0.5, 41.8);

    if (this.walkMode) {
      if (this.autoTour) this.setAutoTour(false);
      this.walkPos.set(cx, this.eyeHeight, cz);
      this.applyWalkPoseToCamera();
      this.requestRender();
      return;
    }

    this.cameraGoal = {
      pos: new THREE.Vector3(cx, 5.2, Math.max(0.5, cz - 4.0)),
      tgt: new THREE.Vector3(cx, 0.8, cz + 0.5),
    };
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
    this.mezGroup.visible = isRemodel;
    this.xrayGroup.visible = this.display.xray;
    this.mezXrayGroup.visible = this.display.xray && isRemodel;
  }

  /**
   * Composable material state updater: cleanly combines X-Ray and Wall Transparency
   * across all 6 mode groups (including per-plan wallpaper & wainscot materials).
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

    const speed = 10.5 * dt;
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

    const lambda = 6.5;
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
      const dt = Math.min(0.05, Math.max(0.001, (now - this.lastTickTime) / 1000));
      this.lastTickTime = now;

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

      const needsAnotherFrame =
        moved ||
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
    if (!this.walkMode || e.button !== 0) return;
    this.isPointerLooking = true;
    this.activePointerId = e.pointerId;
    this.lastPointerX = e.clientX;
    this.lastPointerY = e.clientY;
    this.renderer.domElement.style.cursor = 'grabbing';
    try {
      this.renderer.domElement.setPointerCapture(e.pointerId);
    } catch {
      // Ignore if pointer capture is unavailable
    }
    if (this.autoTour) {
      this.setAutoTour(false);
    }
  };

  private handlePointerMove = (e: PointerEvent) => {
    if (!this.walkMode || !this.isPointerLooking || e.pointerId !== this.activePointerId) return;
    const dx = e.clientX - this.lastPointerX;
    const dy = e.clientY - this.lastPointerY;
    this.lastPointerX = e.clientX;
    this.lastPointerY = e.clientY;

    this.walkYaw -= dx * 0.0044;
    this.walkPitch = THREE.MathUtils.clamp(this.walkPitch - dy * 0.0034, -0.78, 0.78);
    this.applyWalkPoseToCamera();
    this.requestRender();
  };

  private handlePointerUp = (e: PointerEvent) => {
    if (!this.isPointerLooking || e.pointerId !== this.activePointerId) return;
    this.isPointerLooking = false;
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
