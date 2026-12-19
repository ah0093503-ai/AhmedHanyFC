import * as THREE from 'three';
import { RoomEnvironment } from 'three/examples/jsm/environments/RoomEnvironment.js';
import { GAME_ASSETS, StarPartnerId } from './assets';
import { sfx } from './audio';
import {
  BallVisual,
  createBallModel,
  createOpenWorldHub,
  createPlayerModel,
  createStadium,
  createTrainingProps,
  createTrophyModel,
  OpenWorldHubVisual,
  PlayerVisual,
  StadiumVisual,
  TrainingPropsVisual,
  TrophyVisual,
} from './models';
import { createGameTextures, GameTextureSet } from './textures';
import { ChaoualiCommentator } from './commentator';
import { STREET_BALLERS_ROSTER } from './streetTournament';
import {
  getMentalityShift,
  getTacticalPlanDef,
  TACTICAL_PLAN_ORDER,
} from './tactics';
import {
  DEFAULT_SQUAD_LINEUP,
  buildOnlineSquadPayload,
} from './cards';
import type {
  OnlineInputFrame,
  OnlineMatchSnapshot,
  OnlinePlayerPayload,
  OnlinePlayerSnapshot,
} from './onlineProtocol';
import {
  DEFAULT_AI_BEHAVIOR,
  DEFAULT_AUDIO_VOLUMES,
  DEFAULT_GAME_SETTINGS,
  DEFAULT_TACTICAL_GAMEPLAN,
  DEFAULT_TEAM_KIT,
  LARGE_2V2_GOAL_DIMS,
  PITCH_CONFIGS,
  type AIBehaviorConfig,
  type BallStyle,
  type BenchSubHud,
  type CameraMode,
  type CelebrationStyle,
  type DerbyPlayerId,
  type Difficulty,
  type FrameRateOption,
  type GameMode,
  type GameplaySpeed,
  type GameSettings,
  type GraphicsQuality,
  type HudSnapshot,
  type Language,
  type MatchConfig,
  type MatchPhase,
  type MatchStats,
  type OnlineGameMode,
  type OnlineSquadSlot,
  type PitchDimensions,
  type PlayerMatchStat,
  type RadarDot,
  type ReplayKind,
  type RestartKind,
  type SetPieceResult,
  type SetPieceState,
  type SkillMoveType,
  type SquadMemberHud,
  type StadiumLightingLevel,
  type StadiumTheme,
  type StreetCupMatchMeta,
  type TacticalGameplanConfig,
  type TeamControlStyle,
  type TeamKitConfig,
  type TournamentMatchMeta,
  type TrainingDrillStage,
} from './types';

interface PlayerEntity {
  id: string;
  cardId?: string;
  ovr?: number;
  name: string;
  number: number;
  photoUrl: string | null;
  skinTone?: string;
  hairColor?: string;
  team: 'home' | 'away';
  role: 'gk' | 'def' | 'mid' | 'fwd';
  isCaptain: boolean;
  pos: THREE.Vector3;
  vel: THREE.Vector3;
  homeAnchor: THREE.Vector2;
  facing: number;
  stamina: number;
  pacMult: number;
  shoMult: number;
  pasMult: number;
  driMult: number;
  defMult: number;
  kickCooldown: number;
  stealCooldown: number;
  kickAnimTimer: number;
  throwAnimTimer: number;
  slideTimer: number;
  skillTimer: number;
  skillSpinRemaining: number;
  jumpTimer: number;
  diveTilt: number;
  runCycle: number;
  goals: number;
  assists: number;
  shots: number;
  passes: number;
  tackles: number;
  saves: number;
  visual: PlayerVisual;
}

interface BallState {
  pos: THREE.Vector3;
  vel: THREE.Vector3;
  spinZ: number;
  radius: number;
  carrierIndex: number | null;
  lastTouchTeam: 'home' | 'away' | null;
  lastTouchPlayerId: string | null;
  lastTouchPlayerName: string;
  lastTouchPlayerPhoto: string | null;
  assistCandidateId: string | null;
  assistCandidateTeam: 'home' | 'away' | null;
}

interface Particle {
  mesh: THREE.Mesh;
  vel: THREE.Vector3;
  life: number;
  maxLife: number;
  active: boolean;
}

interface ConfettiPiece {
  mesh: THREE.Mesh;
  vel: THREE.Vector3;
  rotSpeed: THREE.Vector3;
  life: number;
  maxLife: number;
  active: boolean;
}

const _v2 = new THREE.Vector3();
const _v3 = new THREE.Vector3();
const _v4 = new THREE.Vector3();
const _mat4 = new THREE.Matrix4();
const _quat = new THREE.Quaternion();
const _axis = new THREE.Vector3();

function detectSoftwareWebGL(): boolean {
  try {
    const canvas = document.createElement('canvas');
    const gl = canvas.getContext('webgl2');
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

const STAR_META: Record<
  StarPartnerId,
  {
    name: string;
    number: number;
    photo: string;
    skin: string;
    hair: string;
  }
> = {
  messi: {
    name: 'Messi',
    number: 19,
    photo: GAME_ASSETS.players.messi,
    skin: '#e0b088',
    hair: '#27201c',
  },
  ronaldo: {
    name: 'Ronaldo',
    number: 7,
    photo: GAME_ASSETS.players.ronaldo,
    skin: '#d49a6f',
    hair: '#18181b',
  },
  neymar: {
    name: 'Neymar Jr',
    number: 11,
    photo: GAME_ASSETS.players.neymar,
    skin: '#c88c60',
    hair: '#785a3c',
  },
  dembele: {
    name: 'Dembélé',
    number: 10,
    photo: GAME_ASSETS.players.dembele,
    skin: '#6e4730',
    hair: '#111827',
  },
};

const DERBY_STAR_META: Record<
  DerbyPlayerId,
  {
    name: string;
    nameAr: string;
    number: number;
    photo: string | null;
    skin: string;
    hair: string;
  }
> = {
  ahmed: {
    name: 'Ahmed Hany',
    nameAr: 'أحمد هاني',
    number: 10,
    photo: GAME_ASSETS.players.ahmed,
    skin: '#d9a679',
    hair: '#18181b',
  },
  zaki: {
    name: 'Zaki Mohamed',
    nameAr: 'ذكي محمد',
    number: 9,
    photo: null,
    skin: '#be8257',
    hair: '#09090b',
  },
  ibrahim: {
    name: 'Ibrahim Rabi',
    nameAr: 'إبراهيم ربيع',
    number: 8,
    photo: null,
    skin: '#cf976b',
    hair: '#1f2937',
  },
};

interface ReplayPlayerSample {
  x: number;
  y: number;
  z: number;
  facing: number;
  diveTilt: number;
  bodyY: number;
  bodyRotX: number;
  lLegX: number;
  rLegX: number;
  lKneeX: number;
  rKneeX: number;
  lArmX: number;
  lArmZ: number;
  rArmX: number;
  rArmZ: number;
  lElbowX: number;
  rElbowX: number;
}

interface ReplayFrameSample {
  ballX: number;
  ballY: number;
  ballZ: number;
  ballQuat: THREE.Quaternion;
  players: ReplayPlayerSample[];
}

interface LiveResumeSnapshot {
  ballPos: THREE.Vector3;
  ballVel: THREE.Vector3;
  ballSpinZ: number;
  carrierIndex: number | null;
  players: {
    x: number;
    z: number;
    vx: number;
    vz: number;
    facing: number;
    diveTilt: number;
  }[];
}

export class FootballEngine {
  private container: HTMLElement;
  private onHudUpdate: (snapshot: HudSnapshot) => void;
  private onMatchEnd: (snapshot: HudSnapshot) => void;
  private onEnterOpenWorldPortal?: (mode: GameMode) => void;

  private renderer!: THREE.WebGLRenderer;
  private scene!: THREE.Scene;
  private camera!: THREE.PerspectiveCamera;
  private textures!: GameTextureSet;
  private pmremEnvTex: THREE.Texture | null = null;
  private isSoftwareGl = false;

  private stadium: StadiumVisual | null = null;
  private trainingProps: TrainingPropsVisual | null = null;
  private openWorldHub: OpenWorldHubVisual | null = null;
  private nearbyPortalMode: GameMode | null = null;
  private currentLang: Language = 'ar';
  private ballVisual!: BallVisual;
  private players: PlayerEntity[] = [];
  private referee: {
    pos: THREE.Vector3;
    vel: THREE.Vector3;
    facing: number;
    runCycle: number;
    visual: PlayerVisual;
  } | null = null;
  private activeHomeIndex = 0;

  private mode: GameMode = '2v2';
  private stadiumTheme: StadiumTheme = 'night_champions';
  private ballStyle: BallStyle = 'ucl_star';
  private partner2v2: StarPartnerId = 'messi';
  private twoVTwoWithGk = false;
  private derbyHomePlayer: DerbyPlayerId = 'ahmed';
  private derbyAwayPlayer: DerbyPlayerId = 'zaki';
  private streetRivalId = 'zaki';
  private awayDisplayName = 'Away FC';
  private awayDisplayNameAr = 'الفريق الضيف';
  private controlStyle: TeamControlStyle = 'auto_switch';
  private teamKit: TeamKitConfig = { ...DEFAULT_TEAM_KIT };
  private tactics: TacticalGameplanConfig = { ...DEFAULT_TACTICAL_GAMEPLAN };
  private onTacticsChange?: (tactics: TacticalGameplanConfig) => void;
  private difficulty: Difficulty = 'medium';
  private cameraMode: CameraMode = DEFAULT_GAME_SETTINGS.cameraMode;
  private graphicsQuality: GraphicsQuality =
    DEFAULT_GAME_SETTINGS.graphicsQuality;
  private targetFps: FrameRateOption = DEFAULT_GAME_SETTINGS.frameRate;
  private stadiumLighting: StadiumLightingLevel =
    DEFAULT_GAME_SETTINGS.stadiumLighting;
  private gameplaySpeed: GameplaySpeed = DEFAULT_GAME_SETTINGS.gameplaySpeed;
  private realisticPhysics = DEFAULT_GAME_SETTINGS.realisticPhysics;
  private realismModApplied = DEFAULT_GAME_SETTINGS.realismModApplied;
  private aiBehavior: AIBehaviorConfig = { ...DEFAULT_AI_BEHAVIOR };
  private dims: PitchDimensions = PITCH_CONFIGS['2v2'];

  private phase: MatchPhase = 'menu';
  private homeScore = 0;
  private awayScore = 0;
  private matchDuration = 120;
  private timeRemaining = 120;
  private countdownTimer = 0;
  private goalTimer = 0;
  private netRippleTimer = 0;
  private netRippleSide: 'home' | 'away' | null = null;
  private lastScorerName = '';
  private lastScorerPhoto: string | null = null;
  private lastScorerTeam: 'home' | 'away' | null = null;
  private celebrationStyle: CelebrationStyle = 'siuuu';
  private celebrationScorerIdx = 0;
  private celebrationElapsed = 0;
  private celebrationDuration = 4.1;
  private celebrationTarget = new THREE.Vector3();
  private celebrationCameraSide = 1;
  private celebrationBurstFired = false;
  private celebrationSkipHudSent = false;
  private hasTriggeredKickoffCall = false;
  private tournamentMeta: TournamentMatchMeta | null = null;
  private streetCupMeta: StreetCupMatchMeta | null = null;
  private goldenGoalActive = false;
  private shootoutActive = false;
  private regHomeScore = 0;
  private regAwayScore = 0;
  private decidedByPenalties = false;
  private penaltyHomeScore = 0;
  private penaltyAwayScore = 0;
  private commentator = new ChaoualiCommentator();

  // Squad 5+3 Custom Cards & Substitutions
  private customSquadData?: { starters: OnlineSquadSlot[]; subs: OnlineSquadSlot[] };
  private usedSubIndices = new Set<number>();
  private activeTeamStarters: OnlineSquadSlot[] = [];

  // Authoritative Online Multiplayer Client State
  private isOnlineMatch = false;
  private onlineSide: 'home' | 'away' = 'home';
  private onlineRoomCode: string | null = null;
  private onlineOpponentName: string | null = null;
  private onlinePingMs: number | null = null;
  private onOnlineInput?: (frame: Omit<OnlineInputFrame, 'seq'>) => void;
  private onlineInputAccum = 0;
  private onlineFulltimeSent = false;
  private onlinePrevBallPos = new THREE.Vector3();

  // Shot Protection Shield (prevents instant steal off shooter's foot)
  private ballShotShieldTimer = 0;
  private ballShotShieldTeam: 'home' | 'away' | null = null;
  private passAssistTargetIdx = -1;
  private passAssistTimer = 0;

  // Slow-Motion Instant Replay System (Circular Frame Ring Buffer)
  private readonly maxReplayFrames = 135;
  private replayRing: ReplayFrameSample[] = [];
  private replayHead = 0;
  private replayCount = 0;
  private replayCaptureAccum = 0;
  private replayPlaybackPos = 0;
  private replayOrderedFrames: ReplayFrameSample[] = [];
  private replayElapsed = 0;
  private replayKind: ReplayKind | null = null;
  private replaySubjectName = '';
  private replaySpeed = 0.4;
  private replaySkipSent = false;
  private goalReplayDone = false;
  private pendingSaveReplayTimer = 0;
  private pendingSaveReplayName = '';
  private saveReplayCooldown = 0;
  private liveResumeSnapshot: LiveResumeSnapshot | null = null;
  private replayStartPos = new THREE.Vector3();

  // 3D Champions Cup Trophy Lift Ceremony
  private trophyVisual: TrophyVisual | null = null;
  private trophyTimer = 0;
  private trophyElapsed = 0;
  private trophySkipSent = false;

  private crowdExcitement = 0.25;
  private crowdAnimAccum = 0;

  private trainingDrillStage: TrainingDrillStage = 'dribble';
  private trainingDrillsCompleted = 0;
  private trainingTargetPos = new THREE.Vector2(3.5, 0);
  private trainingPassHoldTimer = 0;

  private setPieceRound = 1;
  private setPieceMaxRounds = 5;
  private setPieceTurn: 'home' | 'away' = 'home';
  private setPieceState: SetPieceState = 'none';
  private homeKickResults: SetPieceResult[] = [];
  private awayKickResults: SetPieceResult[] = [];
  private setPieceAim = { z: 0, y: 1.15 };
  private setPieceTimer = 0;
  private setPieceShooterIdx = 0;
  private setPieceGkIdx = 0;
  private setPieceWallIndices: number[] = [];
  private setPieceGkDiveDir = 0;
  private setPieceGkTargetZ = 0;
  private setPieceGkReaction = 0;
  private setPieceShotPower = 0.72;
  private setPieceShotFinesse = false;
  private setPieceSpot = new THREE.Vector3(14, 0, 0);
  private setPieceAiTarget = { z: 0, y: 1.0, power: 0.72, finesse: false };
  private setPieceTargetGroup!: THREE.Group;
  private setPieceRingMat!: THREE.MeshBasicMaterial;
  private setPieceDotMat!: THREE.MeshBasicMaterial;
  private setPieceArcGeo!: THREE.SphereGeometry;
  private setPieceRingGeo!: THREE.RingGeometry;
  private setPieceCenterGeo!: THREE.CircleGeometry;
  private setPieceArcDots: THREE.Mesh[] = [];

  // 5v5 / Cup Out-of-Bounds Foot Restarts (Kick-In, Corner, Goal Kick)
  private restartPhase: 'none' | 'whistle_delay' | 'ready' = 'none';
  private restartKind: RestartKind = 'none';
  private restartTeam: 'home' | 'away' | null = null;
  private restartSpot = new THREE.Vector3();
  private restartTakerIdx = -1;
  private restartTimer = 0;
  private restartActionTaken = false;

  private stats: MatchStats = {
    homeShots: 0,
    awayShots: 0,
    homePasses: 0,
    awayPasses: 0,
    homePossessionTime: 0,
    awayPossessionTime: 0,
  };

  private ball: BallState = {
    pos: new THREE.Vector3(0, 0.23, 0),
    vel: new THREE.Vector3(0, 0, 0),
    spinZ: 0,
    radius: 0.23,
    carrierIndex: null,
    lastTouchTeam: null,
    lastTouchPlayerId: 'h1',
    lastTouchPlayerName: 'Ahmed Hany',
    lastTouchPlayerPhoto: GAME_ASSETS.players.ahmed,
    assistCandidateId: null,
    assistCandidateTeam: null,
  };

  private particles: Particle[] = [];
  private particleGeo!: THREE.SphereGeometry;
  private dustMat!: THREE.MeshBasicMaterial;
  private trailMat!: THREE.MeshBasicMaterial;
  private trailCooldown = 0;
  private confetti: ConfettiPiece[] = [];
  private confettiGeo!: THREE.PlaneGeometry;
  private confettiMats: THREE.MeshBasicMaterial[] = [];

  private keys = new Set<string>();
  private virtualMove = { x: 0, z: 0, sprint: false };
  private chargeType: 'none' | 'shoot' | 'pass' | 'through' | 'cross' = 'none';
  private shotCharge = 0;
  private virtualFinesse = false;
  private teamPressVirtual = false;
  private autoSwitchCooldown = 0;

  private frameId = 0;
  private lastTimeMs = 0;
  private lastRenderMs = 0;
  private hudEmitTimer = 0;
  private attractAngle = 0;
  private disposed = false;
  private webglError: string | null = null;
  private resizeObserver: ResizeObserver | null = null;

  private camPos = new THREE.Vector3(0, 17, 22);
  private camLook = new THREE.Vector3(0, 0, 0);
  private keyLight!: THREE.DirectionalLight;
  private hemiLight!: THREE.HemisphereLight;
  private rimLight!: THREE.DirectionalLight;

  constructor(
    container: HTMLElement,
    onHudUpdate: (snapshot: HudSnapshot) => void,
    onMatchEnd: (snapshot: HudSnapshot) => void,
    onEnterOpenWorldPortal?: (mode: GameMode) => void,
  ) {
    this.container = container;
    this.onHudUpdate = onHudUpdate;
    this.onMatchEnd = onMatchEnd;
    this.onEnterOpenWorldPortal = onEnterOpenWorldPortal;

    this.initRendererAndScene();
    this.setupMatchObjects('2v2', 'night_champions', 'messi');
    this.bindEvents();
    this.lastTimeMs = performance.now();
    this.emitHud();
    this.startLoop();
  }

  private initRendererAndScene() {
    this.isSoftwareGl = detectSoftwareWebGL();
    try {
      this.renderer = new THREE.WebGLRenderer({
        antialias: !this.isSoftwareGl,
        powerPreference: 'high-performance',
      });
    } catch {
      this.webglError = 'WebGL is unavailable on this device.';
      return;
    }

    this.renderer.outputColorSpace = THREE.SRGBColorSpace;
    this.renderer.toneMapping = THREE.ACESFilmicToneMapping;
    this.renderer.toneMappingExposure = 1.1;
    this.renderer.setPixelRatio(
      this.isSoftwareGl ? 1 : Math.min(window.devicePixelRatio || 1, 1.5),
    );
    this.renderer.shadowMap.enabled = !this.isSoftwareGl;
    this.renderer.shadowMap.type = THREE.PCFShadowMap;

    const w = Math.max(1, this.container.clientWidth);
    const h = Math.max(1, this.container.clientHeight);
    this.renderer.setSize(w, h);
    this.renderer.domElement.style.display = 'block';
    this.renderer.domElement.style.width = '100%';
    this.renderer.domElement.style.height = '100%';
    this.container.appendChild(this.renderer.domElement);

    this.scene = new THREE.Scene();
    this.scene.background = new THREE.Color('#091118');
    this.scene.fog = new THREE.FogExp2('#091118', 0.0085);

    this.camera = new THREE.PerspectiveCamera(44, w / h, 0.5, 250);
    this.camera.position.copy(this.camPos);
    this.camera.lookAt(this.camLook);

    const isCompactTouch =
      typeof window !== 'undefined' &&
      (window.innerWidth <= 900 ||
        (typeof navigator !== 'undefined' && navigator.maxTouchPoints > 0));
    if (!this.isSoftwareGl && !isCompactTouch) {
      try {
        const pmrem = new THREE.PMREMGenerator(this.renderer);
        this.pmremEnvTex = pmrem.fromScene(new RoomEnvironment(), 0.04).texture;
        this.scene.environment = this.pmremEnvTex;
        pmrem.dispose();
      } catch {
        this.pmremEnvTex = null;
      }
    }

    this.hemiLight = new THREE.HemisphereLight('#93c5fd', '#14261c', 0.8);
    this.hemiLight.position.set(0, 45, 0);
    this.scene.add(this.hemiLight);

    this.keyLight = new THREE.DirectionalLight('#fff6e5', 1.95);
    this.keyLight.position.set(18, 34, 20);
    this.keyLight.castShadow = !this.isSoftwareGl;
    this.keyLight.shadow.mapSize.width = 1024;
    this.keyLight.shadow.mapSize.height = 1024;
    const d = 32;
    this.keyLight.shadow.camera.left = -d;
    this.keyLight.shadow.camera.right = d;
    this.keyLight.shadow.camera.top = d;
    this.keyLight.shadow.camera.bottom = -d;
    this.keyLight.shadow.camera.near = 2;
    this.keyLight.shadow.camera.far = 95;
    this.keyLight.shadow.bias = -0.0005;
    this.keyLight.shadow.normalBias = 0.02;
    this.scene.add(this.keyLight);

    this.rimLight = new THREE.DirectionalLight('#bae6fd', 0.7);
    this.rimLight.position.set(-22, 18, -20);
    this.scene.add(this.rimLight);

    this.textures = createGameTextures(
      this.renderer.capabilities.getMaxAnisotropy(),
    );

    this.ballVisual = createBallModel(this.textures, this.ballStyle);
    this.scene.add(this.ballVisual.root);
    this.scene.add(this.ballVisual.shadowDisc);

    this.particleGeo = new THREE.SphereGeometry(0.14, 8, 8);
    this.dustMat = new THREE.MeshBasicMaterial({
      color: '#cbd5e1',
      transparent: true,
      opacity: 0.45,
      depthWrite: false,
    });
    this.trailMat = new THREE.MeshBasicMaterial({
      color: '#fbbf24',
      transparent: true,
      opacity: 0.55,
      depthWrite: false,
    });
    for (let i = 0; i < 20; i++) {
      const mesh = new THREE.Mesh(this.particleGeo, this.dustMat);
      mesh.visible = false;
      this.scene.add(mesh);
      this.particles.push({
        mesh,
        vel: new THREE.Vector3(),
        life: 0,
        maxLife: 0.4,
        active: false,
      });
    }

    // Celebration Confetti Pool
    this.confettiGeo = new THREE.PlaneGeometry(0.16, 0.09);
    const confettiPalette = ['#fbbf24', '#34d399', '#ef4444', '#38bdf8'];
    this.confettiMats = confettiPalette.map(
      (hex) =>
        new THREE.MeshBasicMaterial({
          color: hex,
          side: THREE.DoubleSide,
          transparent: true,
          opacity: 0.92,
          depthWrite: false,
        }),
    );
    for (let i = 0; i < 36; i++) {
      const mesh = new THREE.Mesh(
        this.confettiGeo,
        this.confettiMats[i % this.confettiMats.length],
      );
      mesh.visible = false;
      this.scene.add(mesh);
      this.confetti.push({
        mesh,
        vel: new THREE.Vector3(),
        rotSpeed: new THREE.Vector3(),
        life: 0,
        maxLife: 2.2,
        active: false,
      });
    }

    // 3D Set-Piece Aiming Reticle & Curved Preview Dots
    this.setPieceTargetGroup = new THREE.Group();
    this.setPieceRingGeo = new THREE.RingGeometry(0.28, 0.38, 24);
    this.setPieceRingGeo.rotateY(-Math.PI / 2);
    this.setPieceRingMat = new THREE.MeshBasicMaterial({
      color: '#d9f92b',
      transparent: true,
      opacity: 0.92,
      side: THREE.DoubleSide,
      depthWrite: false,
    });
    const reticleRing = new THREE.Mesh(this.setPieceRingGeo, this.setPieceRingMat);
    this.setPieceTargetGroup.add(reticleRing);

    this.setPieceCenterGeo = new THREE.CircleGeometry(0.08, 12);
    this.setPieceCenterGeo.rotateY(-Math.PI / 2);
    this.setPieceDotMat = new THREE.MeshBasicMaterial({
      color: '#38bdf8',
      transparent: true,
      opacity: 0.88,
      side: THREE.DoubleSide,
      depthWrite: false,
    });
    const reticleDot = new THREE.Mesh(this.setPieceCenterGeo, this.setPieceDotMat);
    this.setPieceTargetGroup.add(reticleDot);
    this.setPieceTargetGroup.visible = false;
    this.scene.add(this.setPieceTargetGroup);

    this.setPieceArcGeo = new THREE.SphereGeometry(0.075, 8, 8);
    for (let i = 0; i < 8; i++) {
      const dot = new THREE.Mesh(this.setPieceArcGeo, this.setPieceDotMat);
      dot.visible = false;
      this.scene.add(dot);
      this.setPieceArcDots.push(dot);
    }

    if (!this.isSoftwareGl) {
      this.renderer.compile(this.scene, this.camera);
    }
  }

  private applyRealismVisuals() {
    if (!this.stadium) return;
    const isLightPerf = this.graphicsQuality === 'low';
    if (isLightPerf) {
      this.stadium.pitchMat.roughness = 0.88;
      this.stadium.pitchMat.metalness = 0.0;
      this.stadium.pitchMat.normalScale.set(0.18, 0.18);
      if (this.stadium.beamMat) {
        this.stadium.beamMat.visible = false;
        this.stadium.beamMat.opacity = 0;
      }
      this.stadium.lampGlowMat.emissiveIntensity = 0.25;
      return;
    }

    if (this.stadium.beamMat) {
      this.stadium.beamMat.visible = true;
    }
    if (this.realismModApplied) {
      this.stadium.pitchMat.roughness = 0.68;
      this.stadium.pitchMat.metalness = 0.06;
      this.stadium.pitchMat.normalScale.set(0.48, 0.48);
      if (this.stadium.beamMat) {
        this.stadium.beamMat.opacity =
          this.stadiumLighting === 'low' ? 0.038 : 0.072;
      }
      this.stadium.lampGlowMat.emissiveIntensity =
        this.stadiumTheme === 'daylight_classic' ? 0.55 : 2.1;
    } else {
      this.stadium.pitchMat.roughness = 0.84;
      this.stadium.pitchMat.metalness = 0.02;
      this.stadium.pitchMat.normalScale.set(0.3, 0.3);
      if (this.stadium.beamMat) {
        this.stadium.beamMat.opacity = 0.032;
      }
      this.stadium.lampGlowMat.emissiveIntensity =
        this.stadiumTheme === 'daylight_classic' ? 0.35 : 1.25;
    }
  }

  private applyStadiumThemeLighting(theme: StadiumTheme) {
    if (!this.scene) return;
    const lightMult =
      (this.stadiumLighting === 'low'
        ? 0.76
        : this.stadiumLighting === 'medium'
          ? 0.94
          : 1.16) * (this.realismModApplied ? 1.07 : 0.96);

    if (this.renderer) {
      const baseExp =
        this.stadiumLighting === 'low'
          ? 0.96
          : this.stadiumLighting === 'medium'
            ? 1.08
            : 1.18;
      this.renderer.toneMappingExposure =
        baseExp + (this.realismModApplied ? 0.06 : -0.02);
    }

    if (theme === 'daylight_classic') {
      this.scene.background = new THREE.Color('#93c5fd');
      this.scene.fog = new THREE.FogExp2('#bfdbfe', 0.0042);
      this.keyLight.color.set('#fffbeb');
      this.keyLight.intensity = 2.15 * lightMult;
      this.hemiLight.color.set('#dbeafe');
      this.hemiLight.groundColor.set('#1e3a24');
      this.hemiLight.intensity = 0.96 * lightMult;
      this.rimLight.intensity =
        (this.realismModApplied ? 0.82 : 0.6) * lightMult;
    } else if (theme === 'grand_dome') {
      this.scene.background = new THREE.Color('#334155');
      this.scene.fog = new THREE.FogExp2('#475569', 0.0055);
      this.keyLight.color.set('#fef3c7');
      this.keyLight.intensity = 2.05 * lightMult;
      this.hemiLight.color.set('#e2e8f0');
      this.hemiLight.groundColor.set('#1e293b');
      this.hemiLight.intensity = 0.9 * lightMult;
      this.rimLight.intensity =
        (this.realismModApplied ? 0.95 : 0.72) * lightMult;
    } else {
      this.scene.background = new THREE.Color('#091118');
      this.scene.fog = new THREE.FogExp2('#091118', 0.0072);
      this.keyLight.color.set('#fff6e5');
      this.keyLight.intensity = 1.98 * lightMult;
      this.hemiLight.color.set('#93c5fd');
      this.hemiLight.groundColor.set('#14261c');
      this.hemiLight.intensity = 0.84 * lightMult;
      this.rimLight.intensity =
        (this.realismModApplied ? 1.02 : 0.74) * lightMult;
    }

    if (this.graphicsQuality === 'low') {
      this.rimLight.intensity *= 0.4;
    }

    this.applyRealismVisuals();
  }

  private isCompactArenaMode(): boolean {
    return (
      this.mode === '2v2' ||
      this.mode === '1v1' ||
      this.mode === 'ahmed_vs_zaki' ||
      this.mode === 'shared_goal'
    );
  }

  private isSoloUserLocked(): boolean {
    return (
      this.mode === '1v1' ||
      this.mode === 'ahmed_vs_zaki' ||
      this.mode === 'shared_goal' ||
      this.mode === 'open_world'
    );
  }

  private clearEntities() {
    if (this.stadium) {
      this.scene.remove(this.stadium.root);
      this.stadium.dispose();
      this.stadium = null;
    }
    if (this.trainingProps) {
      this.scene.remove(this.trainingProps.root);
      this.trainingProps.dispose();
      this.trainingProps = null;
    }
    if (this.openWorldHub) {
      this.scene.remove(this.openWorldHub.root);
      this.openWorldHub.dispose();
      this.openWorldHub = null;
    }
    if (this.trophyVisual) {
      this.scene.remove(this.trophyVisual.root);
      this.trophyVisual.dispose();
      this.trophyVisual = null;
    }
    for (const p of this.players) {
      this.scene.remove(p.visual.root);
      p.visual.dispose();
    }
    this.players = [];
    if (this.referee) {
      this.scene.remove(this.referee.visual.root);
      this.referee.visual.dispose();
      this.referee = null;
    }
  }

  private resolvePitchDimensions(mode: GameMode): PitchDimensions {
    const base = PITCH_CONFIGS[mode];
    if (mode === '2v2' && this.twoVTwoWithGk) {
      return {
        ...base,
        ...LARGE_2V2_GOAL_DIMS,
      };
    }
    return { ...base };
  }

  private setupMatchObjects(
    mode: GameMode,
    theme: StadiumTheme,
    partner2v2: StarPartnerId,
  ) {
    if (!this.scene) return;
    this.mode = mode;
    this.stadiumTheme = theme;
    this.partner2v2 = partner2v2;
    this.dims = this.resolvePitchDimensions(mode);
    this.nearbyPortalMode = null;
    this.applyStadiumThemeLighting(theme);
    this.clearEntities();

    this.stadium = createStadium(mode, theme, this.dims, this.textures);
    this.scene.add(this.stadium.root);
    this.applyRealismVisuals();

    if (mode === 'training') {
      this.trainingProps = createTrainingProps();
      this.scene.add(this.trainingProps.root);
      this.trainingTargetPos.set(3.5, 0);
      this.trainingProps.targetRing.position.set(3.5, 0.032, 0);
      this.trainingProps.targetGlow.position.set(3.5, 0.028, 0);
    } else if (mode === 'open_world') {
      this.openWorldHub = createOpenWorldHub(this.textures, this.currentLang);
      this.scene.add(this.openWorldHub.root);
    }

    const hl = this.dims.halfLength;
    const hw = this.dims.halfWidth;

    const addPlayer = (
      id: string,
      name: string,
      number: number,
      photoUrl: string | null,
      team: 'home' | 'away',
      role: 'gk' | 'def' | 'mid' | 'fwd',
      isCaptain: boolean,
      ax: number,
      az: number,
      skinTone: string,
      hairColor: string,
      kitPrimary?: string,
      kitSecondary?: string,
    ) => {
      const isHome = team === 'home';
      const isOutfieldHome = isHome && role !== 'gk';
      const homeClean = this.teamKit.primaryColor.replace('#', '');
      const homeLum =
        homeClean.length === 6
          ? parseInt(homeClean.slice(0, 2), 16) * 0.299 +
            parseInt(homeClean.slice(2, 4), 16) * 0.587 +
            parseInt(homeClean.slice(4, 6), 16) * 0.114
          : 80;
      const homeIsLight = homeLum > 180;

      // Resolve Tournament rival kit colors with contrast protection against user's kit
      let oppPrimary = homeIsLight ? '#1e293b' : '#f8fafc';
      let oppSecondary = homeIsLight ? '#38bdf8' : '#1e293b';
      if (this.tournamentMeta?.opponentClub && !isHome && role !== 'gk') {
        const club = this.tournamentMeta.opponentClub;
        const parseRgb = (hex: string): [number, number, number] => {
          const c = hex.replace('#', '');
          if (c.length !== 6) return [120, 120, 120];
          return [
            parseInt(c.slice(0, 2), 16),
            parseInt(c.slice(2, 4), 16),
            parseInt(c.slice(4, 6), 16),
          ];
        };
        const [hr, hg, hb] = parseRgb(this.teamKit.primaryColor);
        const [or, og, ob] = parseRgb(club.primaryColor);
        const dist = Math.hypot(hr - or, hg - og, hb - ob);
        if (dist >= 85) {
          oppPrimary = club.primaryColor;
          oppSecondary = club.secondaryColor;
        } else {
          const [sr, sg, sb] = parseRgb(club.secondaryColor);
          const sDist = Math.hypot(hr - sr, hg - sg, hb - sb);
          if (sDist >= 85) {
            oppPrimary = club.secondaryColor;
            oppSecondary = club.primaryColor;
          }
        }
      }

      const primary =
        kitPrimary ??
        (role === 'gk'
          ? isHome
            ? '#10b981'
            : '#f59e0b'
          : isHome
            ? this.teamKit.primaryColor
            : oppPrimary);
      const secondary =
        kitSecondary ??
        (role === 'gk'
          ? '#0f172a'
          : isHome
            ? this.teamKit.secondaryColor
            : oppSecondary);
      const shortsColor =
        role === 'gk'
          ? '#0f172a'
          : isHome
            ? this.teamKit.shortsColor
            : this.tournamentMeta?.opponentClub
              ? oppSecondary
              : homeIsLight
                ? '#0f172a'
                : '#f8fafc';
      const socksColor =
        role === 'gk'
          ? '#0f172a'
          : isHome
            ? this.teamKit.socksColor
            : this.tournamentMeta?.opponentClub
              ? oppPrimary
              : homeIsLight
                ? '#1e293b'
                : '#f8fafc';

      const visual = createPlayerModel({
        name,
        primaryColor: primary,
        secondaryColor: secondary,
        shortsColor,
        socksColor,
        skinTone,
        hairColor,
        number,
        isCaptain,
        isGoalkeeper: role === 'gk',
        isReferee: false,
        kitOpts: isOutfieldHome
          ? {
              pattern: this.teamKit.pattern,
              badgeShape: this.teamKit.badgeShape,
              badgeEmblem: this.teamKit.badgeEmblem,
              badgePrimary: this.teamKit.badgePrimary,
              badgeAccent: this.teamKit.badgeAccent,
              badgeText: this.teamKit.badgeText,
              frontText: this.teamKit.teamName,
            }
          : undefined,
        textures: this.textures,
      });

      const facing = isHome ? Math.PI / 2 : -Math.PI / 2;
      const entity: PlayerEntity = {
        id,
        name,
        number,
        photoUrl,
        skinTone,
        hairColor,
        team,
        role,
        isCaptain,
        pos: new THREE.Vector3(ax, 0, az),
        vel: new THREE.Vector3(0, 0, 0),
        homeAnchor: new THREE.Vector2(ax, az),
        facing,
        stamina: 1,
        pacMult: 1,
        shoMult: 1,
        pasMult: 1,
        driMult: 1,
        defMult: 1,
        kickCooldown: 0,
        stealCooldown: 0,
        kickAnimTimer: 0,
        throwAnimTimer: 0,
        slideTimer: 0,
        skillTimer: 0,
        skillSpinRemaining: 0,
        jumpTimer: 0,
        diveTilt: 0,
        runCycle: Math.random() * Math.PI * 2,
        goals: 0,
        assists: 0,
        shots: 0,
        passes: 0,
        tackles: 0,
        saves: 0,
        visual,
      };
      visual.root.position.copy(entity.pos);
      visual.root.rotation.y = facing;
      this.scene.add(visual.root);
      this.players.push(entity);
      return entity;
    };

    if (mode === 'open_world') {
      this.awayDisplayName = 'Open World';
      this.awayDisplayNameAr = 'العالم المفتوح';
      // FIFA-style Open World Campus: Captain Ahmed Hany + Roaming Superstars + Practice GK
      addPlayer(
        'h1',
        'Ahmed Hany',
        10,
        GAME_ASSETS.players.ahmed,
        'home',
        'fwd',
        true,
        -2.5,
        0,
        '#d9a679',
        '#18181b',
      );
      addPlayer(
        'h2',
        STAR_META.messi.name,
        STAR_META.messi.number,
        STAR_META.messi.photo,
        'home',
        'mid',
        false,
        -8,
        -6.5,
        STAR_META.messi.skin,
        STAR_META.messi.hair,
      );
      addPlayer(
        'h3',
        STAR_META.ronaldo.name,
        STAR_META.ronaldo.number,
        STAR_META.ronaldo.photo,
        'home',
        'fwd',
        false,
        6,
        -6.5,
        STAR_META.ronaldo.skin,
        STAR_META.ronaldo.hair,
      );
      addPlayer(
        'h4',
        STAR_META.neymar.name,
        STAR_META.neymar.number,
        STAR_META.neymar.photo,
        'home',
        'mid',
        false,
        -7,
        6.8,
        STAR_META.neymar.skin,
        STAR_META.neymar.hair,
      );
      addPlayer(
        'a1',
        'Zaki Mohamed',
        9,
        null,
        'away',
        'fwd',
        false,
        7.5,
        6.5,
        '#be8257',
        '#09090b',
        '#0284c7',
        '#f8fafc',
      );
      addPlayer(
        'a2',
        'Mano (GK)',
        1,
        null,
        'away',
        'gk',
        false,
        hl - 1.1,
        0,
        '#cf9467',
        '#09090b',
      );
    } else if (mode === '1v1') {
      const oppClub = this.tournamentMeta?.opponentClub;
      const cupStar = oppClub?.roster?.[0];
      const starId = oppClub?.starLeader;
      const rival = cupStar
        ? {
            name: cupStar.name,
            number: cupStar.number,
            photo: cupStar.photoUrl ?? null,
            skin: cupStar.skin,
            hair: cupStar.hair,
          }
        : starId === 'zaki'
          ? DERBY_STAR_META.zaki
          : starId === 'ibrahim'
            ? DERBY_STAR_META.ibrahim
            : starId
              ? STAR_META[starId]
              : STAR_META[partner2v2];
      this.awayDisplayName = oppClub ? oppClub.name : rival.name;
      this.awayDisplayNameAr = oppClub ? oppClub.nameAr : rival.name;
      // 1v1 Pure Duel (Mini Goals): User controls selected squad player (or Ahmed Hany) vs Rival
      const pick1v1 = this.customSquadData?.starters?.[0];
      const h1 = addPlayer(
        'h1',
        pick1v1 ? pick1v1.name : 'Ahmed Hany',
        pick1v1 ? pick1v1.number : 10,
        pick1v1 ? pick1v1.photoUrl : GAME_ASSETS.players.ahmed,
        'home',
        'fwd',
        true,
        -hl * 0.28,
        0,
        pick1v1 ? pick1v1.skin : '#d9a679',
        pick1v1 ? pick1v1.hair : '#18181b',
      );
      if (pick1v1) {
        h1.cardId = pick1v1.id;
        this.applySlotMultipliers(h1, pick1v1);
      }
      addPlayer(
        'a1',
        rival.name,
        rival.number,
        rival.photo,
        'away',
        'fwd',
        false,
        hl * 0.28,
        0,
        rival.skin,
        rival.hair,
      );
    } else if (mode === 'ahmed_vs_zaki') {
      // Trio Rivalry Derby (Mini Goals, NO Goalkeepers): Pick any of Ahmed Hany, Zaki Mohamed, or Ibrahim Rabi!
      const homeStar = DERBY_STAR_META[this.derbyHomePlayer];
      const awayStar = DERBY_STAR_META[this.derbyAwayPlayer];
      this.awayDisplayName = awayStar.name;
      this.awayDisplayNameAr = awayStar.nameAr;

      addPlayer(
        'h1',
        homeStar.name,
        homeStar.number,
        homeStar.photo,
        'home',
        'fwd',
        true,
        -hl * 0.25,
        0,
        homeStar.skin,
        homeStar.hair,
      );
      addPlayer(
        'a1',
        awayStar.name,
        awayStar.number,
        awayStar.photo,
        'away',
        'fwd',
        false,
        hl * 0.25,
        0,
        awayStar.skin,
        awayStar.hair,
        '#0284c7',
        '#f8fafc',
      );
    } else if (mode === 'shared_goal') {
      const opp =
        this.streetCupMeta?.opponent ??
        STREET_BALLERS_ROSTER.find((b) => b.id === this.streetRivalId) ??
        STREET_BALLERS_ROSTER[1];
      this.awayDisplayName = opp.name;
      this.awayDisplayNameAr = opp.nameAr;

      const parseRgb = (hex: string): [number, number, number] => {
        const c = hex.replace('#', '');
        if (c.length !== 6) return [120, 120, 120];
        return [
          parseInt(c.slice(0, 2), 16),
          parseInt(c.slice(2, 4), 16),
          parseInt(c.slice(4, 6), 16),
        ];
      };
      const [hr, hg, hb] = parseRgb(this.teamKit.primaryColor);
      const [or, og, ob] = parseRgb(opp.jerseyColor);
      const dist = Math.hypot(hr - or, hg - og, hb - ob);
      const oppPrimary = dist >= 85 ? opp.jerseyColor : '#0284c7';
      const oppSecondary = dist >= 85 ? opp.accentColor : '#f8fafc';

      addPlayer(
        'h1',
        'Ahmed Hany',
        10,
        GAME_ASSETS.players.ahmed,
        'home',
        'fwd',
        true,
        -hl * 0.42,
        -1.8,
        '#d9a679',
        '#18181b',
      );
      addPlayer(
        'a1',
        opp.name,
        opp.number,
        opp.photoUrl ?? null,
        'away',
        'fwd',
        false,
        -hl * 0.42,
        1.8,
        opp.skin,
        opp.hair,
        oppPrimary,
        oppSecondary,
      );
      addPlayer(
        'a2',
        opp.id === 'mano' ? 'Youssef (GK)' : 'Mano (GK)',
        1,
        null,
        'away',
        'gk',
        false,
        hl - 0.95,
        0,
        '#cf9467',
        '#09090b',
      );
    } else if (mode === 'training') {
      this.awayDisplayName = 'Mano (GK)';
      this.awayDisplayNameAr = 'مانو';
      // Training Ground: Ahmed Hany (#10) + Messi (#30) support partner + Mano (GK #1)
      addPlayer(
        'h1',
        'Ahmed Hany',
        10,
        GAME_ASSETS.players.ahmed,
        'home',
        'fwd',
        true,
        -5.5,
        0,
        '#d9a679',
        '#18181b',
      );
      addPlayer(
        'h2',
        STAR_META.messi.name,
        STAR_META.messi.number,
        STAR_META.messi.photo,
        'home',
        'mid',
        false,
        -0.5,
        4.6,
        STAR_META.messi.skin,
        STAR_META.messi.hair,
      );
      addPlayer(
        'a1',
        'Mano (GK)',
        1,
        null,
        'away',
        'gk',
        false,
        hl - 0.95,
        0,
        '#cf9467',
        '#09090b',
      );
    } else if (mode === '2v2') {
      const partner = STAR_META[partner2v2];
      const oppClub = this.tournamentMeta?.opponentClub;
      const cupRoster = oppClub?.roster;
      const starId = oppClub?.starLeader;
      const rival1 = cupRoster?.[0]
        ? {
            name: cupRoster[0].name,
            number: cupRoster[0].number,
            photo: cupRoster[0].photoUrl ?? null,
            skin: cupRoster[0].skin,
            hair: cupRoster[0].hair,
          }
        : starId === 'zaki'
          ? DERBY_STAR_META.zaki
          : starId === 'ibrahim'
            ? DERBY_STAR_META.ibrahim
            : starId
              ? STAR_META[starId]
              : partner2v2 === 'dembele'
                ? STAR_META.ronaldo
                : STAR_META.dembele;
      const rival2 = cupRoster?.[2] ?? cupRoster?.[1];
      this.awayDisplayName = oppClub ? oppClub.name : rival1.name;
      this.awayDisplayNameAr = oppClub ? oppClub.nameAr : rival1.name;
      const planDef = getTacticalPlanDef(this.tactics);
      const mShift = getMentalityShift(this.tactics.mentality);
      const s0 = planDef.slots2v2[0];
      const s1 = planDef.slots2v2[1];
      const h1x = THREE.MathUtils.clamp((s0.xRatio + mShift.xShift) * hl, -hl + 2.5, -1.6);
      const h2x = THREE.MathUtils.clamp((s1.xRatio + mShift.xShift) * hl, -hl + 2.5, -2.5);
      // Home: selected 2 squad players (or default Ahmed Hany + superstar partner)
      const pick2A = this.customSquadData?.starters?.[0];
      const pick2B = this.customSquadData?.starters?.[1];
      const pHome1 = addPlayer(
        'h1',
        pick2A ? pick2A.name : 'Ahmed Hany',
        pick2A ? pick2A.number : 10,
        pick2A ? pick2A.photoUrl : GAME_ASSETS.players.ahmed,
        'home',
        s0.role,
        true,
        h1x,
        s0.zRatio * hw,
        pick2A ? pick2A.skin : '#d9a679',
        pick2A ? pick2A.hair : '#18181b',
      );
      if (pick2A) {
        pHome1.cardId = pick2A.id;
        this.applySlotMultipliers(pHome1, pick2A);
      }
      const pHome2 = addPlayer(
        'h2',
        pick2B ? pick2B.name : partner.name,
        pick2B ? pick2B.number : partner.number,
        pick2B ? pick2B.photoUrl : partner.photo,
        'home',
        s1.role,
        false,
        h2x,
        s1.zRatio * hw,
        pick2B ? pick2B.skin : partner.skin,
        pick2B ? pick2B.hair : partner.hair,
      );
      if (pick2B) {
        pHome2.cardId = pick2B.id;
        this.applySlotMultipliers(pHome2, pick2B);
      }
      // Away: Rival club duo
      addPlayer(
        'a1',
        rival1.name,
        rival1.number,
        rival1.photo,
        'away',
        'fwd',
        false,
        hl * 0.25,
        0,
        rival1.skin,
        rival1.hair,
      );
      addPlayer(
        'a2',
        rival2 ? rival2.name : 'Zaki Mohamed',
        rival2 ? rival2.number : 9,
        rival2 ? (rival2.photoUrl ?? null) : null,
        'away',
        'def',
        false,
        hl * 0.62,
        0,
        rival2 ? rival2.skin : '#be8257',
        rival2 ? rival2.hair : '#09090b',
      );

      // Optional 2v2 Goalkeepers (when With GKs / Large Goals mode is selected)
      if (this.twoVTwoWithGk) {
        const cupGk = cupRoster?.find((r) => r.role === 'gk');
        addPlayer(
          'h_gk',
          'Youssef (GK)',
          1,
          null,
          'home',
          'gk',
          false,
          -hl + 0.95,
          0,
          '#dba97d',
          '#1f2937',
        );
        addPlayer(
          'a_gk',
          cupGk ? cupGk.name : 'Mano (GK)',
          cupGk ? cupGk.number : 1,
          cupGk ? (cupGk.photoUrl ?? null) : null,
          'away',
          'gk',
          false,
          hl - 0.95,
          0,
          cupGk ? cupGk.skin : '#cf9467',
          cupGk ? cupGk.hair : '#09090b',
        );
      }
    } else if (mode === 'penalties') {
      this.awayDisplayName = 'Away XI';
      this.awayDisplayNameAr = 'المنافس';
      // Penalty Shootout: 5 Home takers + User GK vs 5 Away takers + Away GK
      addPlayer(
        'h1',
        'Ahmed Hany',
        10,
        GAME_ASSETS.players.ahmed,
        'home',
        'fwd',
        true,
        -4,
        -2.2,
        '#d9a679',
        '#18181b',
      );
      addPlayer(
        'h2',
        STAR_META.messi.name,
        STAR_META.messi.number,
        STAR_META.messi.photo,
        'home',
        'fwd',
        false,
        -5,
        -3.5,
        STAR_META.messi.skin,
        STAR_META.messi.hair,
      );
      addPlayer(
        'h3',
        STAR_META.ronaldo.name,
        STAR_META.ronaldo.number,
        STAR_META.ronaldo.photo,
        'home',
        'fwd',
        false,
        -6,
        -4.8,
        STAR_META.ronaldo.skin,
        STAR_META.ronaldo.hair,
      );
      addPlayer(
        'h4',
        STAR_META.neymar.name,
        STAR_META.neymar.number,
        STAR_META.neymar.photo,
        'home',
        'mid',
        false,
        -7,
        -6.0,
        STAR_META.neymar.skin,
        STAR_META.neymar.hair,
      );
      addPlayer(
        'h5',
        'Mazen',
        8,
        null,
        'home',
        'mid',
        false,
        -8,
        -7.2,
        '#dba97d',
        '#1f2937',
      );
      addPlayer(
        'h6',
        'Youssef (GK)',
        1,
        null,
        'home',
        'gk',
        false,
        -hl + 2,
        0,
        '#dba97d',
        '#1f2937',
      );

      addPlayer(
        'a1',
        STAR_META.dembele.name,
        STAR_META.dembele.number,
        STAR_META.dembele.photo,
        'away',
        'fwd',
        false,
        -4,
        2.2,
        STAR_META.dembele.skin,
        STAR_META.dembele.hair,
      );
      addPlayer(
        'a2',
        'Nabil',
        7,
        null,
        'away',
        'mid',
        false,
        -5,
        3.5,
        '#c48a5c',
        '#09090b',
      );
      addPlayer(
        'a3',
        'Zaki',
        2,
        null,
        'away',
        'def',
        false,
        -6,
        4.8,
        '#e2b58b',
        '#18181b',
      );
      addPlayer(
        'a4',
        'Fares',
        3,
        null,
        'away',
        'def',
        false,
        -7,
        6.0,
        '#be8257',
        '#111827',
      );
      addPlayer(
        'a5',
        'Tariq',
        9,
        null,
        'away',
        'fwd',
        false,
        -8,
        7.2,
        '#cf9467',
        '#09090b',
      );
      addPlayer(
        'a6',
        'Mano (GK)',
        1,
        null,
        'away',
        'gk',
        false,
        hl - 0.5,
        0,
        '#cf9467',
        '#09090b',
      );
    } else if (mode === 'free_kicks') {
      this.awayDisplayName = 'Mano XI';
      this.awayDisplayNameAr = 'فريق مانو';
      // Alternating Free Kick Challenge: User superstars + Home GK vs Away takers + wall + Mano (GK)
      addPlayer(
        'h1',
        'Ahmed Hany',
        10,
        GAME_ASSETS.players.ahmed,
        'home',
        'fwd',
        true,
        5,
        -3,
        '#d9a679',
        '#18181b',
      );
      addPlayer(
        'h2',
        STAR_META.messi.name,
        STAR_META.messi.number,
        STAR_META.messi.photo,
        'home',
        'fwd',
        false,
        -4,
        -4,
        STAR_META.messi.skin,
        STAR_META.messi.hair,
      );
      addPlayer(
        'h3',
        STAR_META.ronaldo.name,
        STAR_META.ronaldo.number,
        STAR_META.ronaldo.photo,
        'home',
        'fwd',
        false,
        -5,
        -5,
        STAR_META.ronaldo.skin,
        STAR_META.ronaldo.hair,
      );
      addPlayer(
        'h4',
        STAR_META.neymar.name,
        STAR_META.neymar.number,
        STAR_META.neymar.photo,
        'home',
        'mid',
        false,
        -6,
        -6,
        STAR_META.neymar.skin,
        STAR_META.neymar.hair,
      );
      addPlayer(
        'h5',
        'Youssef (GK)',
        1,
        null,
        'home',
        'gk',
        false,
        hl - 0.45,
        0,
        '#dba97d',
        '#1f2937',
      );

      addPlayer(
        'a1',
        STAR_META.dembele.name,
        STAR_META.dembele.number,
        STAR_META.dembele.photo,
        'away',
        'fwd',
        false,
        16,
        -1.5,
        STAR_META.dembele.skin,
        STAR_META.dembele.hair,
      );
      addPlayer(
        'a2',
        DERBY_STAR_META.zaki.name,
        DERBY_STAR_META.zaki.number,
        DERBY_STAR_META.zaki.photo,
        'away',
        'fwd',
        false,
        16,
        -0.8,
        DERBY_STAR_META.zaki.skin,
        DERBY_STAR_META.zaki.hair,
      );
      addPlayer(
        'a3',
        DERBY_STAR_META.ibrahim.name,
        DERBY_STAR_META.ibrahim.number,
        DERBY_STAR_META.ibrahim.photo,
        'away',
        'mid',
        false,
        16,
        -0.1,
        DERBY_STAR_META.ibrahim.skin,
        DERBY_STAR_META.ibrahim.hair,
      );
      addPlayer(
        'a4',
        'Mazen',
        7,
        null,
        'away',
        'def',
        false,
        14,
        2.5,
        '#c48a5c',
        '#09090b',
      );
      addPlayer(
        'a5',
        'Mano (GK)',
        1,
        null,
        'away',
        'gk',
        false,
        hl - 0.5,
        1.1,
        '#cf9467',
        '#09090b',
      );
    } else if (mode === 'squad_5v5') {
      const squad =
        this.customSquadData ?? buildOnlineSquadPayload(DEFAULT_SQUAD_LINEUP);
      this.activeTeamStarters = squad.starters.map((s) => ({ ...s }));
      const planDef = getTacticalPlanDef(this.tactics);
      const mShift = getMentalityShift(this.tactics.mentality);
      const slotPos = (idx: number) => {
        const s = planDef.slots5v5[idx];
        return {
          role: s.role,
          x: THREE.MathUtils.clamp((s.xRatio + mShift.xShift) * hl, -hl + 2.8, -1.6),
          z: THREE.MathUtils.clamp(s.zRatio * hw, -hw + 1.8, hw - 1.8),
        };
      };

      const gkSlot = squad.starters[0];
      if (gkSlot) {
        const gkEnt = addPlayer(
          'h_0',
          gkSlot.name,
          gkSlot.number,
          gkSlot.photoUrl,
          'home',
          'gk',
          false,
          -hl + 1.0,
          0,
          gkSlot.skin,
          gkSlot.hair,
        );
        gkEnt.cardId = gkSlot.id;
        gkEnt.ovr = gkSlot.ovr;
        this.applySlotMultipliers(gkEnt, gkSlot);
      }

      for (let i = 1; i < 5; i++) {
        const slot = squad.starters[i];
        const sp = slotPos(i - 1);
        if (!slot) continue;
        const ent = addPlayer(
          `h_${i}`,
          slot.name,
          slot.number,
          slot.photoUrl,
          'home',
          sp.role,
          i === 3 || i === 4,
          sp.x,
          sp.z,
          slot.skin,
          slot.hair,
        );
        ent.cardId = slot.id;
        ent.ovr = slot.ovr;
        this.applySlotMultipliers(ent, slot);
      }

      const oppClub = this.tournamentMeta?.opponentClub;
      this.awayDisplayName = oppClub ? oppClub.name : 'All-Stars FC';
      this.awayDisplayNameAr = oppClub ? oppClub.nameAr : 'نجوم العالم';
      const cupRoster = oppClub?.roster;
      const awayCoords: {
        id: string;
        ax: number;
        az: number;
        role: 'fwd' | 'mid' | 'def' | 'gk';
        fallbackName: string;
        fallbackNum: number;
        fallbackPhoto: string | null;
        fallbackSkin: string;
        fallbackHair: string;
      }[] = [
        {
          id: 'a1',
          ax: hl * 0.16,
          az: 0,
          role: 'fwd',
          fallbackName: STAR_META.dembele.name,
          fallbackNum: STAR_META.dembele.number,
          fallbackPhoto: STAR_META.dembele.photo,
          fallbackSkin: STAR_META.dembele.skin,
          fallbackHair: STAR_META.dembele.hair,
        },
        {
          id: 'a2',
          ax: hl * 0.36,
          az: -hw * 0.36,
          role: 'mid',
          fallbackName: 'Bellingham',
          fallbackNum: 5,
          fallbackPhoto: GAME_ASSETS.players.bellingham,
          fallbackSkin: '#b9825c',
          fallbackHair: '#111827',
        },
        {
          id: 'a3',
          ax: hl * 0.58,
          az: -hw * 0.34,
          role: 'def',
          fallbackName: 'Van Dijk',
          fallbackNum: 4,
          fallbackPhoto: GAME_ASSETS.players.vandijk,
          fallbackSkin: '#c78c62',
          fallbackHair: '#111827',
        },
        {
          id: 'a4',
          ax: hl * 0.58,
          az: hw * 0.34,
          role: 'def',
          fallbackName: 'De Bruyne',
          fallbackNum: 17,
          fallbackPhoto: GAME_ASSETS.players.debruyne,
          fallbackSkin: '#e6b895',
          fallbackHair: '#b4783a',
        },
        {
          id: 'a5',
          ax: hl - 1.0,
          az: 0,
          role: 'gk',
          fallbackName: 'Courtois (GK)',
          fallbackNum: 1,
          fallbackPhoto: GAME_ASSETS.players.courtois,
          fallbackSkin: '#e2b492',
          fallbackHair: '#3b2b20',
        },
      ];
      awayCoords.forEach((slot, sIdx) => {
        const rp = cupRoster?.[sIdx];
        addPlayer(
          slot.id,
          rp ? rp.name : slot.fallbackName,
          rp ? rp.number : slot.fallbackNum,
          rp ? (rp.photoUrl ?? null) : slot.fallbackPhoto,
          'away',
          rp ? rp.role : slot.role,
          false,
          slot.ax,
          slot.az,
          rp ? rp.skin : slot.fallbackSkin,
          rp ? rp.hair : slot.fallbackHair,
        );
      });
    } else {
      // 5v5 All-Stars: Ahmed Hany + Messi + Ronaldo + Neymar Jr + Youssef GK (positioned by active Tactical Gameplan)
      const planDef = getTacticalPlanDef(this.tactics);
      const mShift = getMentalityShift(this.tactics.mentality);
      const slotPos = (idx: number) => {
        const s = planDef.slots5v5[idx];
        return {
          role: s.role,
          x: THREE.MathUtils.clamp((s.xRatio + mShift.xShift) * hl, -hl + 2.8, -1.6),
          z: THREE.MathUtils.clamp(s.zRatio * hw, -hw + 1.8, hw - 1.8),
        };
      };
      const sp0 = slotPos(0);
      const sp1 = slotPos(1);
      const sp2 = slotPos(2);
      const sp3 = slotPos(3);

      addPlayer(
        'h1',
        'Ahmed Hany',
        10,
        GAME_ASSETS.players.ahmed,
        'home',
        sp0.role,
        true,
        sp0.x,
        sp0.z,
        '#d9a679',
        '#18181b',
      );
      addPlayer(
        'h2',
        STAR_META.messi.name,
        STAR_META.messi.number,
        STAR_META.messi.photo,
        'home',
        sp1.role,
        false,
        sp1.x,
        sp1.z,
        STAR_META.messi.skin,
        STAR_META.messi.hair,
      );
      addPlayer(
        'h3',
        STAR_META.ronaldo.name,
        STAR_META.ronaldo.number,
        STAR_META.ronaldo.photo,
        'home',
        sp2.role,
        false,
        sp2.x,
        sp2.z,
        STAR_META.ronaldo.skin,
        STAR_META.ronaldo.hair,
      );
      addPlayer(
        'h4',
        STAR_META.neymar.name,
        STAR_META.neymar.number,
        STAR_META.neymar.photo,
        'home',
        sp3.role,
        false,
        sp3.x,
        sp3.z,
        STAR_META.neymar.skin,
        STAR_META.neymar.hair,
      );
      addPlayer(
        'h5',
        'Youssef (GK)',
        1,
        null,
        'home',
        'gk',
        false,
        -hl + 1.0,
        0,
        '#dba97d',
        '#1f2937',
      );

      // Away 5v5 led by Tournament Rival Club Full 5-Player Roster (or default Dembélé XI)
      const oppClub = this.tournamentMeta?.opponentClub;
      this.awayDisplayName = oppClub ? oppClub.name : 'World All-Stars';
      this.awayDisplayNameAr = oppClub ? oppClub.nameAr : 'نجوم العالم';
      const cupRoster = oppClub?.roster;
      const cupLeaderId = oppClub?.starLeader;
      const fallbackLead =
        cupLeaderId === 'zaki'
          ? DERBY_STAR_META.zaki
          : cupLeaderId === 'ibrahim'
            ? DERBY_STAR_META.ibrahim
            : cupLeaderId
              ? STAR_META[cupLeaderId]
              : STAR_META.dembele;
      const awaySlots: {
        id: string;
        ax: number;
        az: number;
        role: 'fwd' | 'mid' | 'def' | 'gk';
        fallbackName: string;
        fallbackNum: number;
        fallbackPhoto: string | null;
        fallbackSkin: string;
        fallbackHair: string;
      }[] = [
        {
          id: 'a1',
          ax: hl * 0.16,
          az: 0,
          role: 'fwd',
          fallbackName: fallbackLead.name,
          fallbackNum: fallbackLead.number,
          fallbackPhoto: fallbackLead.photo,
          fallbackSkin: fallbackLead.skin,
          fallbackHair: fallbackLead.hair,
        },
        {
          id: 'a2',
          ax: hl * 0.36,
          az: -hw * 0.36,
          role: 'mid',
          fallbackName: 'Mazen',
          fallbackNum: 7,
          fallbackPhoto: null,
          fallbackSkin: '#c48a5c',
          fallbackHair: '#09090b',
        },
        {
          id: 'a3',
          ax: hl * 0.58,
          az: -hw * 0.34,
          role: 'def',
          fallbackName: 'Zaki',
          fallbackNum: 2,
          fallbackPhoto: null,
          fallbackSkin: '#e2b58b',
          fallbackHair: '#18181b',
        },
        {
          id: 'a4',
          ax: hl * 0.58,
          az: hw * 0.34,
          role: 'def',
          fallbackName: 'Fares',
          fallbackNum: 3,
          fallbackPhoto: null,
          fallbackSkin: '#be8257',
          fallbackHair: '#111827',
        },
        {
          id: 'a5',
          ax: hl - 1.0,
          az: 0,
          role: 'gk',
          fallbackName: 'Mano (GK)',
          fallbackNum: 1,
          fallbackPhoto: null,
          fallbackSkin: '#cf9467',
          fallbackHair: '#09090b',
        },
      ];

      awaySlots.forEach((slot, sIdx) => {
        const rp = cupRoster?.[sIdx];
        addPlayer(
          slot.id,
          rp ? rp.name : slot.fallbackName,
          rp ? rp.number : slot.fallbackNum,
          rp ? (rp.photoUrl ?? null) : slot.fallbackPhoto,
          'away',
          rp ? rp.role : slot.role,
          false,
          slot.ax,
          slot.az,
          rp ? rp.skin : slot.fallbackSkin,
          rp ? rp.hair : slot.fallbackHair,
        );
      });
    }

    const refVisual = createPlayerModel({
      name: 'REFEREE',
      primaryColor: '#111827',
      secondaryColor: '#334155',
      shortsColor: '#0f172a',
      skinTone: '#d9a679',
      hairColor: '#111827',
      number: 0,
      isCaptain: false,
      isGoalkeeper: false,
      isReferee: true,
      textures: this.textures,
    });
    this.referee = {
      pos: new THREE.Vector3(0, 0, -hw * 0.42),
      vel: new THREE.Vector3(0, 0, 0),
      facing: 0,
      runCycle: 0,
      visual: refVisual,
    };
    refVisual.root.position.copy(this.referee.pos);
    this.scene.add(refVisual.root);

    this.initReplayPool();
    this.activeHomeIndex = 0;
    this.resetPositions();
  }

  private applySlotMultipliers(ent: PlayerEntity, slot: OnlineSquadSlot) {
    ent.pacMult = 0.88 + (slot.stats.pac - 70) * 0.0085;
    ent.shoMult = 0.88 + (slot.stats.sho - 70) * 0.008;
    ent.pasMult = 0.88 + (slot.stats.pas - 70) * 0.008;
    ent.driMult = 0.88 + (slot.stats.dri - 70) * 0.008;
    ent.defMult = 0.88 + (slot.stats.def - 70) * 0.0075;
  }

  private createVisualForOnlinePlayer(snapP: OnlinePlayerSnapshot): PlayerVisual {
    const isUserSide = snapP.team === this.onlineSide;
    const isOutfieldUser = isUserSide && snapP.role !== 'gk';
    const homeClean = this.teamKit.primaryColor.replace('#', '');
    const homeLum =
      homeClean.length === 6
        ? parseInt(homeClean.slice(0, 2), 16) * 0.299 +
          parseInt(homeClean.slice(2, 4), 16) * 0.587 +
          parseInt(homeClean.slice(4, 6), 16) * 0.114
        : 80;
    const homeIsLight = homeLum > 180;
    const primary =
      snapP.role === 'gk'
        ? isUserSide
          ? '#10b981'
          : '#f59e0b'
        : isUserSide
          ? this.teamKit.primaryColor
          : homeIsLight
            ? '#1e293b'
            : '#f8fafc';
    const secondary =
      snapP.role === 'gk'
        ? '#0f172a'
        : isUserSide
          ? this.teamKit.secondaryColor
          : homeIsLight
            ? '#38bdf8'
            : '#1e293b';
    const shortsColor =
      snapP.role === 'gk'
        ? '#0f172a'
        : isUserSide
          ? this.teamKit.shortsColor
          : homeIsLight
            ? '#0f172a'
            : '#f8fafc';
    const socksColor =
      snapP.role === 'gk'
        ? '#0f172a'
        : isUserSide
          ? this.teamKit.socksColor
          : homeIsLight
            ? '#1e293b'
            : '#f8fafc';

    return createPlayerModel({
      name: snapP.name,
      primaryColor: primary,
      secondaryColor: secondary,
      shortsColor,
      socksColor,
      skinTone: '#d9a679',
      hairColor: '#18181b',
      number: snapP.number,
      isCaptain: snapP.number === 10,
      isGoalkeeper: snapP.role === 'gk',
      isReferee: false,
      kitOpts: isOutfieldUser
        ? {
            pattern: this.teamKit.pattern,
            badgeShape: this.teamKit.badgeShape,
            badgeEmblem: this.teamKit.badgeEmblem,
            badgePrimary: this.teamKit.badgePrimary,
            badgeAccent: this.teamKit.badgeAccent,
            badgeText: this.teamKit.badgeText,
            frontText: this.teamKit.teamName,
          }
        : undefined,
      textures: this.textures,
    });
  }

  private resetPositions() {
    const startBallX = this.mode === 'shared_goal' ? -3.5 : 0;
    this.ball.pos.set(startBallX, this.ball.radius, 0);
    this.ball.vel.set(0, 0, 0);
    this.ball.spinZ = 0;
    this.ball.carrierIndex = null;
    this.ball.lastTouchTeam = null;
    this.ball.lastTouchPlayerId = null;
    this.ball.assistCandidateId = null;
    this.ball.assistCandidateTeam = null;
    this.ballVisual.root.position.copy(this.ball.pos);
    this.ballVisual.shadowDisc.position.set(startBallX, 0.016, 0);

    for (const p of this.players) {
      p.pos.set(p.homeAnchor.x, 0, p.homeAnchor.y);
      p.vel.set(0, 0, 0);
      p.facing =
        this.mode === 'shared_goal'
          ? p.role === 'gk'
            ? -Math.PI / 2
            : Math.PI / 2
          : p.team === 'home'
            ? Math.PI / 2
            : -Math.PI / 2;
      p.kickCooldown = 0;
      p.stealCooldown = 0;
      p.kickAnimTimer = 0;
      p.throwAnimTimer = 0;
      p.slideTimer = 0;
      p.skillTimer = 0;
      p.skillSpinRemaining = 0;
      p.jumpTimer = 0;
      p.diveTilt = 0;
      p.stamina = 1;
      p.visual.root.position.copy(p.pos);
      p.visual.root.rotation.y = p.facing;
      p.visual.bodyGroup.rotation.set(0.05, 0, 0);
      p.visual.bodyGroup.position.y = 0;
      p.visual.leftLeg.rotation.set(0, 0, 0);
      p.visual.rightLeg.rotation.set(0, 0, 0);
      p.visual.leftKnee.rotation.x = 0.14;
      p.visual.rightKnee.rotation.x = 0.14;
      p.visual.leftArm.rotation.set(0, 0, -0.14);
      p.visual.rightArm.rotation.set(0, 0, 0.14);
      p.visual.leftElbow.rotation.x = -0.52;
      p.visual.rightElbow.rotation.x = -0.52;
    }
    this.clearConfetti();
    if (this.camera && Math.abs(this.camera.fov - 44) > 0.05) {
      this.camera.fov = 44;
      this.camera.updateProjectionMatrix();
    }
    if (this.referee) {
      this.referee.pos.set(0, 0, -this.dims.halfWidth * 0.42);
      this.referee.vel.set(0, 0, 0);
      this.referee.facing = 0;
      this.referee.visual.root.position.copy(this.referee.pos);
      this.referee.visual.root.rotation.y = 0;
      this.referee.visual.bodyGroup.rotation.set(0.04, 0, 0);
      this.referee.visual.bodyGroup.position.y = 0;
      this.referee.visual.leftKnee.rotation.x = 0.12;
      this.referee.visual.rightKnee.rotation.x = 0.12;
      this.referee.visual.leftElbow.rotation.x = -0.45;
      this.referee.visual.rightElbow.rotation.x = -0.45;
    }
    const userTeam = this.isOnlineMatch ? this.onlineSide : 'home';
    const firstOutfield = this.players.findIndex(
      (p) => p.team === userTeam && p.role !== 'gk',
    );
    this.activeHomeIndex =
      firstOutfield >= 0
        ? firstOutfield
        : Math.max(
            0,
            this.players.findIndex((p) => p.team === userTeam),
          );
    this.passAssistTargetIdx = -1;
    this.passAssistTimer = 0;
    this.resetRestartState();
  }

  private resetRestartState() {
    this.restartPhase = 'none';
    this.restartKind = 'none';
    this.restartTeam = null;
    this.restartTakerIdx = -1;
    this.restartTimer = 0;
    this.restartActionTaken = false;
  }

  private isOutOfBoundsRestartMode(): boolean {
    return (
      (this.mode === '5v5' ||
        this.mode === 'squad_5v5' ||
        this.mode === 'tournament') &&
      !this.shootoutActive
    );
  }

  private isPenaltyMode(): boolean {
    return this.mode === 'penalties' || this.shootoutActive;
  }

  private isSetPieceMode(): boolean {
    return (
      this.mode === 'penalties' ||
      this.mode === 'free_kicks' ||
      this.shootoutActive
    );
  }

  private getDifficultyProfile() {
    if (this.difficulty === 'easy') {
      return {
        awaySpeedScale: 0.56,
        aiSteerScale: 0.58,
        gkSpeed: 4.0,
        gkBoxReach: 0.98,
        shotPowerMin: 0.3,
        shotPowerSpan: 0.24,
        shotSpreadScale: 2.35,
        shotFinesseChance: 0.05,
        passProb: 0.02,
        aiStealReach: 0.46,
        stealCooldownOnUser: 1.75,
        setPieceGkRead: 0.18,
        setPieceGkSpeed: 4.0,
        setPieceGkReaction: 0.36,
        aiSetPieceMissSpread: 1.15,
        aiSetPiecePowerMin: 0.42,
        aiSetPiecePowerSpan: 0.24,
        aiSetPieceFinesseChance: 0.12,
      };
    }
    if (this.difficulty === 'hard') {
      return {
        awaySpeedScale: 1.04,
        aiSteerScale: 1.14,
        gkSpeed: 8.1,
        gkBoxReach: 1.46,
        shotPowerMin: 0.6,
        shotPowerSpan: 0.3,
        shotSpreadScale: 1.12,
        shotFinesseChance: 0.48,
        passProb: 0.065,
        aiStealReach: 0.78,
        stealCooldownOnUser: 0.68,
        setPieceGkRead: 0.74,
        setPieceGkSpeed: 9.0,
        setPieceGkReaction: 0.05,
        aiSetPieceMissSpread: 0.74,
        aiSetPiecePowerMin: 0.66,
        aiSetPiecePowerSpan: 0.28,
        aiSetPieceFinesseChance: 0.55,
      };
    }
    return {
      awaySpeedScale: 0.76,
      aiSteerScale: 0.78,
      gkSpeed: 5.35,
      gkBoxReach: 1.12,
      shotPowerMin: 0.36,
      shotPowerSpan: 0.28,
      shotSpreadScale: 1.88,
      shotFinesseChance: 0.14,
      passProb: 0.032,
      aiStealReach: 0.56,
      stealCooldownOnUser: 1.38,
      setPieceGkRead: 0.34,
      setPieceGkSpeed: 5.4,
      setPieceGkReaction: 0.22,
      aiSetPieceMissSpread: 0.96,
      aiSetPiecePowerMin: 0.48,
      aiSetPiecePowerSpan: 0.26,
      aiSetPieceFinesseChance: 0.22,
    };
  }

  private triggerOutOfBoundsRestart(
    kind: Exclude<RestartKind, 'none'>,
    rawX: number,
    rawZ: number,
  ) {
    if (this.phase !== 'playing' || this.restartPhase !== 'none') return;
    const hl = this.dims.halfLength;
    const hw = this.dims.halfWidth;
    const endSign = rawX >= 0 ? 1 : -1;
    const sideSign = rawZ >= 0 ? 1 : -1;

    this.restartPhase = 'whistle_delay';
    this.restartKind = kind;
    this.restartTimer = 0.48;
    this.restartActionTaken = false;
    this.chargeType = 'none';
    this.shotCharge = 0;
    this.ball.carrierIndex = null;

    if (kind === 'kick_in') {
      this.restartTeam =
        this.ball.lastTouchTeam === 'home' ? 'away' : 'home';
      this.restartSpot.set(
        THREE.MathUtils.clamp(rawX, -hl + 0.6, hl - 0.6),
        0,
        sideSign * (hw - 0.18),
      );
    } else if (kind === 'corner') {
      this.restartTeam = endSign > 0 ? 'home' : 'away';
      this.restartSpot.set(
        endSign * (hl - 0.45),
        0,
        sideSign * (hw - 0.45),
      );
    } else {
      this.restartTeam = endSign > 0 ? 'away' : 'home';
      this.restartSpot.set(
        endSign * (hl - 3.6),
        0,
        sideSign * 1.4,
      );
    }

    sfx.playWhistle(false);
    this.commentator.trigger(kind);
    this.emitHud();
  }

  private prepareRestartSettle() {
    const hl = this.dims.halfLength;
    const hw = this.dims.halfWidth;
    const team = this.restartTeam ?? 'home';
    const attackDir = team === 'home' ? 1 : -1;

    this.restartPhase = 'ready';
    this.restartTimer = team === 'home' ? 7.0 : 0.95;
    this.restartActionTaken = false;
    this.chargeType = 'none';
    this.shotCharge = 0;

    // Pick taker: GK for goal kick if available, else closest outfield teammate
    let takerIdx = -1;
    if (this.restartKind === 'goal_kick') {
      takerIdx = this.players.findIndex(
        (p) => p.team === team && p.role === 'gk',
      );
    }
    if (takerIdx < 0) {
      let bestDist = Infinity;
      for (let i = 0; i < this.players.length; i++) {
        const p = this.players[i];
        if (p.team !== team || p.role === 'gk') continue;
        const d = Math.hypot(
          p.pos.x - this.restartSpot.x,
          p.pos.z - this.restartSpot.z,
        );
        if (d < bestDist) {
          bestDist = d;
          takerIdx = i;
        }
      }
    }
    if (takerIdx < 0) {
      takerIdx = this.players.findIndex((p) => p.team === team);
    }
    if (takerIdx < 0) takerIdx = 0;
    this.restartTakerIdx = takerIdx;
    if (team === 'home') {
      this.activeHomeIndex = takerIdx;
    }

    // Place ball cleanly on the pitch spot for a foot restart
    this.ball.pos.set(this.restartSpot.x, this.ball.radius, this.restartSpot.z);
    this.ball.vel.set(0, 0, 0);
    this.ball.spinZ = 0;
    this.ball.carrierIndex = null;

    // Position all players cleanly and clear opponents out of 4.2m buffer
    const spotX = this.restartSpot.x;
    const spotZ = this.restartSpot.z;
    const inDirX =
      Math.abs(spotX) > hl - 1.2
        ? -Math.sign(spotX)
        : attackDir * 0.65;
    const inDirZ =
      Math.abs(spotZ) > hw - 1.2
        ? -Math.sign(spotZ)
        : -Math.sign(spotZ || 1) * 0.35;
    const inLen = Math.hypot(inDirX, inDirZ) || 1;
    const fx = inDirX / inLen;
    const fz = inDirZ / inLen;

    for (let i = 0; i < this.players.length; i++) {
      const p = this.players[i];
      p.vel.set(0, 0, 0);
      p.slideTimer = 0;
      p.kickAnimTimer = 0;
      p.skillTimer = 0;
      p.jumpTimer = 0;
      p.diveTilt = 0;
      p.kickCooldown = 0;

      if (i === takerIdx) {
        p.pos.set(
          THREE.MathUtils.clamp(spotX - fx * 0.78, -hl + 0.35, hl - 0.35),
          0,
          THREE.MathUtils.clamp(spotZ - fz * 0.78, -hw + 0.35, hw - 0.35),
        );
        p.facing = Math.atan2(fx, fz);
        continue;
      }

      if (p.role === 'gk') {
        const gkX = (p.team === 'home' ? -1 : 1) * (hl - 1.2);
        p.pos.set(gkX, 0, THREE.MathUtils.clamp(spotZ * 0.25, -1.6, 1.6));
        p.facing = Math.atan2(spotX - p.pos.x, spotZ - p.pos.z);
        continue;
      }

      if (this.restartKind === 'corner') {
        const oppGoalX = attackDir * hl;
        if (p.team === team) {
          p.pos.set(
            THREE.MathUtils.clamp(
              oppGoalX - attackDir * (4.2 + (i % 3) * 2.1),
              -hl + 1.2,
              hl - 1.2,
            ),
            0,
            THREE.MathUtils.clamp(((i % 5) - 2) * 2.0, -hw + 1.5, hw - 1.5),
          );
        } else {
          p.pos.set(
            THREE.MathUtils.clamp(
              oppGoalX - attackDir * (3.2 + (i % 3) * 1.9),
              -hl + 1.2,
              hl - 1.2,
            ),
            0,
            THREE.MathUtils.clamp(((i % 5) - 2) * 1.8, -hw + 1.5, hw - 1.5),
          );
        }
      } else if (this.restartKind === 'goal_kick') {
        p.pos.set(
          THREE.MathUtils.clamp(p.homeAnchor.x * 0.75 + attackDir * 2.5, -hl + 2, hl - 2),
          0,
          THREE.MathUtils.clamp(p.homeAnchor.y, -hw + 1.5, hw - 1.5),
        );
      } else {
        // Kick-in: keep teammates within support distance & push opponents back 4.2m
        const dx = p.pos.x - spotX;
        const dz = p.pos.z - spotZ;
        const dist = Math.hypot(dx, dz) || 1;
        const minClear = p.team === team ? 2.4 : 4.2;
        if (dist < minClear) {
          p.pos.set(
            THREE.MathUtils.clamp(spotX + (dx / dist) * minClear, -hl + 0.8, hl - 0.8),
            0,
            THREE.MathUtils.clamp(spotZ + (dz / dist) * minClear, -hw + 0.8, hw - 0.8),
          );
        }
      }
      p.facing = Math.atan2(spotX - p.pos.x, spotZ - p.pos.z);
    }

    this.syncPlayersToVisualImmediate();
    this.emitHud();
  }

  private updateRestartPlay(simDt: number, dt: number) {
    this.pendingSaveReplayTimer = 0;

    if (this.restartPhase === 'whistle_delay') {
      this.updateBallPhysics(simDt, false);
      this.restartTimer -= dt;
      if (this.restartTimer <= 0) {
        this.prepareRestartSettle();
      }
      return;
    }

    if (this.restartPhase === 'ready') {
      this.ball.pos.set(
        this.restartSpot.x,
        this.ball.radius,
        this.restartSpot.z,
      );
      this.ball.vel.set(0, 0, 0);
      this.ball.spinZ = 0;
      this.ball.carrierIndex = null;
      this.ballVisual.root.position.copy(this.ball.pos);
      this.ballVisual.shadowDisc.position.set(
        this.ball.pos.x,
        0.016,
        this.ball.pos.z,
      );

      const taker = this.players[this.restartTakerIdx];
      if (taker) {
        if (this.restartTeam === 'home') {
          const input = this.getCombinedMoveInput();
          let mx = input.x;
          let mz = input.z;
          if (this.cameraMode === 'action') {
            const tx = mx;
            mx = -mz;
            mz = tx;
          }
          if (Math.hypot(mx, mz) > 0.12) {
            const aimAng = Math.atan2(mx, mz);
            taker.facing = this.dampAngle(taker.facing, aimAng, 14, dt);
          }
        } else {
          const mate = this.findPassTarget(taker, false, 0.45);
          if (mate) {
            const aimAng = Math.atan2(
              mate.pos.x - taker.pos.x,
              mate.pos.z - taker.pos.z,
            );
            taker.facing = this.dampAngle(taker.facing, aimAng, 12, dt);
          }
        }
        const fx = Math.sin(taker.facing);
        const fz = Math.cos(taker.facing);
        taker.pos.set(
          THREE.MathUtils.clamp(
            this.restartSpot.x - fx * 0.74,
            -this.dims.halfLength + 0.35,
            this.dims.halfLength - 0.35,
          ),
          0,
          THREE.MathUtils.clamp(
            this.restartSpot.z - fz * 0.74,
            -this.dims.halfWidth + 0.35,
            this.dims.halfWidth - 0.35,
          ),
        );
      }

      this.restartTimer -= dt;
      if (this.restartTimer <= 0) {
        const autoType: 'pass' | 'cross' =
          this.restartKind === 'corner' ? 'cross' : 'pass';
        this.executeFootRestart(autoType);
      }
    }
  }

  private executeFootRestart(
    actionType: 'pass' | 'through' | 'cross' | 'shoot',
  ) {
    if (this.restartPhase !== 'ready' || this.restartActionTaken) return;
    this.restartActionTaken = true;

    const taker = this.players[this.restartTakerIdx] ?? this.players[0];
    if (taker) {
      taker.kickCooldown = 0;
      this.ball.pos.set(
        this.restartSpot.x,
        this.ball.radius,
        this.restartSpot.z,
      );
      this.ball.vel.set(0, 0, 0);

      if (this.restartKind === 'corner') {
        if (actionType === 'pass') {
          this.performPass(taker, false, 0.42);
        } else {
          this.performCross(taker, 0.72);
        }
      } else if (this.restartKind === 'goal_kick') {
        if (actionType === 'pass' || actionType === 'through') {
          this.performPass(taker, actionType === 'through', 0.52);
        } else {
          this.performCross(taker, 0.68);
        }
      } else {
        // Kick-in: always kicked cleanly with the foot
        if (actionType === 'cross') {
          this.performCross(taker, 0.54);
        } else if (actionType === 'through' || actionType === 'shoot') {
          this.performPass(taker, true, 0.55);
        } else {
          this.performPass(taker, false, 0.42);
        }
      }
      taker.kickAnimTimer = 0.3;
      taker.kickCooldown = 0.28;
    }

    this.resetRestartState();
    this.emitHud();
  }

  private hideSetPieceGuides() {
    if (this.setPieceTargetGroup) this.setPieceTargetGroup.visible = false;
    for (const dot of this.setPieceArcDots) {
      dot.visible = false;
    }
  }

  // Public Controls
  public startMatch(config: MatchConfig) {
    sfx.unlock();
    this.isOnlineMatch = false;
    this.onlineRoomCode = null;
    this.onlineOpponentName = null;
    this.onlinePingMs = null;
    this.onlineFulltimeSent = false;
    this.usedSubIndices.clear();
    this.customSquadData = config.customSquad;
    this.difficulty = config.difficulty;
    this.matchDuration = config.durationSeconds;
    this.timeRemaining = config.durationSeconds;
    this.controlStyle = config.controlStyle;
    this.homeScore = 0;
    this.awayScore = 0;
    this.regHomeScore = 0;
    this.regAwayScore = 0;
    this.decidedByPenalties = false;
    this.penaltyHomeScore = 0;
    this.penaltyAwayScore = 0;
    this.shootoutActive = false;
    this.lastScorerName = '';
    this.lastScorerPhoto = null;
    this.lastScorerTeam = null;
    this.hasTriggeredKickoffCall = false;
    this.ballShotShieldTimer = 0;
    this.ballShotShieldTeam = null;
    this.pendingSaveReplayTimer = 0;
    this.saveReplayCooldown = 0;
    this.replayKind = null;
    this.replaySubjectName = '';
    this.goalReplayDone = false;
    this.liveResumeSnapshot = null;
    this.resetRestartState();
    if (this.ballVisual) {
      this.ballVisual.root.visible = true;
      this.ballVisual.shadowDisc.visible = true;
    }
    this.commentator.reset();
    this.chargeType = 'none';
    this.shotCharge = 0;
    this.stats = {
      homeShots: 0,
      awayShots: 0,
      homePasses: 0,
      awayPasses: 0,
      homePossessionTime: 0,
      awayPossessionTime: 0,
    };

    if (config.ballStyle !== this.ballStyle) {
      this.ballStyle = config.ballStyle;
      this.ballVisual.setStyle(config.ballStyle);
    }

    const kitChanged =
      config.teamKit !== undefined &&
      JSON.stringify(config.teamKit) !== JSON.stringify(this.teamKit);
    if (config.teamKit) {
      this.teamKit = { ...config.teamKit };
    }
    if (config.tactics) {
      this.tactics = { ...config.tactics };
    }

    const nextDerbyHome = config.derbyHomePlayer ?? this.derbyHomePlayer;
    const nextDerbyAway = config.derbyAwayPlayer ?? this.derbyAwayPlayer;
    const derbyChanged =
      nextDerbyHome !== this.derbyHomePlayer ||
      nextDerbyAway !== this.derbyAwayPlayer;
    this.derbyHomePlayer = nextDerbyHome;
    this.derbyAwayPlayer = nextDerbyAway;

    const nextTwoVTwoWithGk =
      config.twoVTwoWithGk !== undefined
        ? config.twoVTwoWithGk
        : this.twoVTwoWithGk;
    const twoVTwoGkChanged = nextTwoVTwoWithGk !== this.twoVTwoWithGk;
    this.twoVTwoWithGk = nextTwoVTwoWithGk;

    const nextStreetRivalId = config.streetRivalId ?? this.streetRivalId;
    const streetRivalChanged = nextStreetRivalId !== this.streetRivalId;
    this.streetRivalId = nextStreetRivalId;

    const nextTournamentMeta = config.tournamentMeta ?? null;
    const tournamentChanged =
      JSON.stringify(nextTournamentMeta) !== JSON.stringify(this.tournamentMeta);
    this.tournamentMeta = nextTournamentMeta;

    const nextStreetCupMeta = config.streetCupMeta ?? null;
    const streetCupChanged =
      JSON.stringify(nextStreetCupMeta) !== JSON.stringify(this.streetCupMeta);
    this.streetCupMeta = nextStreetCupMeta;
    this.goldenGoalActive = false;

    if (
      kitChanged ||
      tournamentChanged ||
      streetCupChanged ||
      streetRivalChanged ||
      derbyChanged ||
      twoVTwoGkChanged ||
      config.customSquad !== undefined ||
      config.mode === 'squad_5v5' ||
      config.mode !== this.mode ||
      config.stadiumTheme !== this.stadiumTheme ||
      config.partner2v2 !== this.partner2v2 ||
      this.players.length === 0
    ) {
      this.setupMatchObjects(
        config.mode,
        config.stadiumTheme,
        config.partner2v2,
      );
    } else {
      this.applyTacticalFormationToHomeTeam(true);
      this.resetPositions();
    }

    this.resetReplayBuffer();
    this.crowdExcitement = 0.35;
    this.nearbyPortalMode = null;
    this.trainingDrillStage = 'dribble';
    this.trainingDrillsCompleted = 0;
    this.trainingTargetPos.set(3.5, 0);
    this.trainingPassHoldTimer = 0;
    for (const p of this.players) {
      p.goals = 0;
      p.assists = 0;
      p.shots = 0;
      p.passes = 0;
      p.tackles = 0;
      p.saves = 0;
    }

    if (this.isSetPieceMode()) {
      this.setPieceRound = 1;
      this.setPieceMaxRounds = 5;
      this.setPieceTurn = 'home';
      this.homeKickResults = [];
      this.awayKickResults = [];
      this.setupSetPieceRound();
      this.countdownTimer = 1.4;
    } else if (config.mode === 'training') {
      this.setPieceState = 'none';
      this.homeKickResults = [];
      this.awayKickResults = [];
      this.hideSetPieceGuides();
      this.countdownTimer = 0.9;
      if (this.trainingProps) {
        this.trainingProps.targetRing.visible = true;
        this.trainingProps.targetGlow.visible = true;
        this.trainingProps.targetRing.position.set(3.5, 0.032, 0);
        this.trainingProps.targetGlow.position.set(3.5, 0.028, 0);
      }
    } else if (config.mode === 'open_world') {
      this.setPieceState = 'none';
      this.homeKickResults = [];
      this.awayKickResults = [];
      this.hideSetPieceGuides();
      this.countdownTimer = 0.55;
    } else {
      this.setPieceState = 'none';
      this.homeKickResults = [];
      this.awayKickResults = [];
      this.hideSetPieceGuides();
      this.countdownTimer = 2.0;
    }

    this.phase = 'countdown';
    sfx.playWhistle(false);
    sfx.playCrowdCheerSwell(0.55);
    this.emitHud();
  }

  public setPreviewSetup(
    mode: GameMode,
    theme: StadiumTheme,
    ballStyle: BallStyle,
    partner2v2: StarPartnerId,
    derbyHomePlayer?: DerbyPlayerId,
    derbyAwayPlayer?: DerbyPlayerId,
    twoVTwoWithGk?: boolean,
    streetRivalId?: string,
  ) {
    if (ballStyle !== this.ballStyle) {
      this.ballStyle = ballStyle;
      this.ballVisual?.setStyle(ballStyle);
    }
    const nextDh = derbyHomePlayer ?? this.derbyHomePlayer;
    const nextDa = derbyAwayPlayer ?? this.derbyAwayPlayer;
    const derbyChanged =
      nextDh !== this.derbyHomePlayer || nextDa !== this.derbyAwayPlayer;
    this.derbyHomePlayer = nextDh;
    this.derbyAwayPlayer = nextDa;

    const nextGk =
      twoVTwoWithGk !== undefined ? twoVTwoWithGk : this.twoVTwoWithGk;
    const gkChanged = nextGk !== this.twoVTwoWithGk;
    this.twoVTwoWithGk = nextGk;

    const nextStreetRival = streetRivalId ?? this.streetRivalId;
    const streetChanged = nextStreetRival !== this.streetRivalId;
    this.streetRivalId = nextStreetRival;

    if (
      this.phase === 'menu' &&
      (mode !== this.mode ||
        theme !== this.stadiumTheme ||
        partner2v2 !== this.partner2v2 ||
        derbyChanged ||
        gkChanged ||
        streetChanged)
    ) {
      this.setupMatchObjects(mode, theme, partner2v2);
      this.emitHud();
    }
  }

  public setTeamKit(kit: TeamKitConfig) {
    this.teamKit = { ...kit };
    if (this.phase === 'menu') {
      this.setupMatchObjects(this.mode, this.stadiumTheme, this.partner2v2);
    }
    this.emitHud();
  }

  public setTacticsChangeListener(
    listener: (tactics: TacticalGameplanConfig) => void,
  ) {
    this.onTacticsChange = listener;
  }

  public setTacticalPlan(tactics: TacticalGameplanConfig) {
    this.tactics = { ...tactics };
    this.applyTacticalFormationToHomeTeam(this.phase === 'menu');
    this.emitHud();
  }

  public cycleTacticalPlan() {
    const idx = TACTICAL_PLAN_ORDER.indexOf(this.tactics.planId);
    const nextPlanId =
      TACTICAL_PLAN_ORDER[(idx + 1) % TACTICAL_PLAN_ORDER.length];
    const next: TacticalGameplanConfig = {
      ...this.tactics,
      planId: nextPlanId,
    };
    this.setTacticalPlan(next);
    this.onTacticsChange?.(next);
    sfx.playPass();
  }

  private applyTacticalFormationToHomeTeam(snapPositions: boolean) {
    const planDef = getTacticalPlanDef(this.tactics);
    const mShift = getMentalityShift(this.tactics.mentality);
    const hl = this.dims.halfLength;
    const hw = this.dims.halfWidth;
    const homeOutfield = this.players.filter(
      (p) => p.team === 'home' && p.role !== 'gk',
    );

    if ((this.mode === '5v5' || this.mode === 'squad_5v5') && homeOutfield.length >= 4) {
      for (let i = 0; i < 4; i++) {
        const s = planDef.slots5v5[i];
        const pl = homeOutfield[i];
        pl.role = s.role;
        const nx = THREE.MathUtils.clamp(
          (s.xRatio + mShift.xShift) * hl,
          -hl + 2.8,
          -1.6,
        );
        const nz = THREE.MathUtils.clamp(s.zRatio * hw, -hw + 1.8, hw - 1.8);
        pl.homeAnchor.set(nx, nz);
        if (snapPositions) {
          pl.pos.set(nx, 0, nz);
          pl.visual.root.position.copy(pl.pos);
        }
      }
    } else if (this.mode === '2v2' && homeOutfield.length >= 2) {
      for (let i = 0; i < 2; i++) {
        const s = planDef.slots2v2[i];
        const pl = homeOutfield[i];
        pl.role = s.role;
        const nx = THREE.MathUtils.clamp(
          (s.xRatio + mShift.xShift) * hl,
          -hl + 2.5,
          -1.6,
        );
        const nz = THREE.MathUtils.clamp(s.zRatio * hw, -hw + 1.8, hw - 1.8);
        pl.homeAnchor.set(nx, nz);
        if (snapPositions) {
          pl.pos.set(nx, 0, nz);
          pl.visual.root.position.copy(pl.pos);
        }
      }
    } else if (
      (this.mode === '1v1' || this.mode === 'ahmed_vs_zaki') &&
      homeOutfield.length >= 1
    ) {
      const pl = homeOutfield[0];
      const baseX = this.mode === '1v1' ? -0.28 : -0.25;
      const nx = THREE.MathUtils.clamp(
        (baseX + mShift.xShift * 0.7) * hl,
        -hl + 2.5,
        -1.5,
      );
      pl.homeAnchor.set(nx, 0);
      if (snapPositions) {
        pl.pos.set(nx, 0, 0);
        pl.visual.root.position.copy(pl.pos);
      }
    }
  }

  public handleResize() {
    if (!this.renderer || !this.camera || !this.container) return;
    const w = Math.max(1, this.container.clientWidth);
    const h = Math.max(1, this.container.clientHeight);
    this.camera.aspect = w / h;
    this.camera.updateProjectionMatrix();
    this.renderer.setSize(w, h);
  }

  public setControlStyle(style: TeamControlStyle) {
    this.controlStyle = style;
    this.emitHud();
  }

  public setCameraMode(mode: CameraMode) {
    this.cameraMode = mode;
    this.emitHud();
  }

  public applySettings(settings: GameSettings) {
    this.graphicsQuality = settings.graphicsQuality;
    this.targetFps = settings.frameRate;
    this.stadiumLighting = settings.stadiumLighting;
    this.gameplaySpeed = settings.gameplaySpeed;
    this.realisticPhysics = settings.realisticPhysics;
    this.realismModApplied = settings.realismModApplied;
    this.cameraMode = settings.cameraMode;
    this.aiBehavior = settings.aiBehavior
      ? { ...settings.aiBehavior }
      : { ...DEFAULT_AI_BEHAVIOR };

    const vols = settings.audioVolumes ?? DEFAULT_AUDIO_VOLUMES;
    sfx.setVolumes(vols.sfx / 100, vols.crowd / 100);
    this.commentator.setVolume(vols.commentary / 100);

    if (this.renderer && !this.isSoftwareGl) {
      const dprCap =
        this.graphicsQuality === 'low'
          ? 1
          : this.graphicsQuality === 'medium'
            ? 1.25
            : this.graphicsQuality === 'high'
              ? 1.5
              : 2;
      this.renderer.setPixelRatio(
        Math.min(window.devicePixelRatio || 1, dprCap),
      );

      const useShadows = this.graphicsQuality !== 'low';
      if (this.scene) {
        this.scene.environment = useShadows ? this.pmremEnvTex : null;
      }
      this.renderer.shadowMap.enabled = useShadows;
      this.renderer.shadowMap.type =
        this.graphicsQuality === 'high' || this.graphicsQuality === 'ultra'
          ? THREE.PCFSoftShadowMap
          : THREE.PCFShadowMap;

      if (this.keyLight) {
        this.keyLight.castShadow = useShadows;
        const size =
          this.graphicsQuality === 'ultra' ? 2048 : 1024;
        if (this.keyLight.shadow.mapSize.width !== size) {
          this.keyLight.shadow.mapSize.set(size, size);
          this.keyLight.shadow.map?.dispose();
          this.keyLight.shadow.map = null;
        }
      }
      this.renderer.shadowMap.needsUpdate = true;
    }

    this.applyStadiumThemeLighting(this.stadiumTheme);
    this.emitHud();
  }

  public setCommentaryEnabled(enabled: boolean) {
    this.commentator.setEnabled(enabled);
    this.emitHud();
  }

  public setCommentaryVoiceEnabled(voice: boolean) {
    this.commentator.setVoiceEnabled(voice);
  }

  public setCommentaryLanguage(lang: Language) {
    this.currentLang = lang;
    this.commentator.setLanguage(lang);
    if (this.mode === 'open_world' && this.scene) {
      if (this.openWorldHub) {
        this.scene.remove(this.openWorldHub.root);
        this.openWorldHub.dispose();
      }
      this.openWorldHub = createOpenWorldHub(this.textures, lang);
      this.scene.add(this.openWorldHub.root);
    }
    this.emitHud();
  }

  public selectSquadPlayer(index: number) {
    if (this.phase !== 'playing' && this.phase !== 'countdown') return;
    if (this.isSoloUserLocked()) {
      this.activeHomeIndex = 0;
      this.emitHud();
      return;
    }
    const userTeam = this.isOnlineMatch ? this.onlineSide : 'home';
    const p = this.players[index];
    if (p && p.team === userTeam) {
      this.activeHomeIndex = index;
      this.autoSwitchCooldown = 1.1;
      if (this.isOnlineMatch) {
        this.emitOnlineAction('switch', 0);
      }
      this.emitHud();
    }
  }

  public togglePause() {
    if (this.phase === 'playing') {
      this.phase = 'paused';
      this.chargeType = 'none';
      this.shotCharge = 0;
      this.emitHud();
    } else if (this.phase === 'paused') {
      this.phase = 'playing';
      this.emitHud();
    }
  }

  public setPausedFromOrientation(paused: boolean) {
    if (this.isOnlineMatch) return;
    if (paused && this.phase === 'playing') {
      this.phase = 'paused';
      this.chargeType = 'none';
      this.shotCharge = 0;
      this.emitHud();
    } else if (!paused && this.phase === 'paused') {
      this.phase = 'playing';
      this.emitHud();
    }
  }

  public returnToMenu() {
    this.isOnlineMatch = false;
    this.onlineRoomCode = null;
    this.onlineOpponentName = null;
    this.onlinePingMs = null;
    this.onlineFulltimeSent = false;
    this.usedSubIndices.clear();
    this.phase = 'menu';
    this.shootoutActive = false;
    this.chargeType = 'none';
    this.shotCharge = 0;
    this.setPieceState = 'none';
    this.replayKind = null;
    this.replaySubjectName = '';
    this.liveResumeSnapshot = null;
    this.resetRestartState();
    if (this.trophyVisual) {
      this.scene.remove(this.trophyVisual.root);
      this.trophyVisual.dispose();
      this.trophyVisual = null;
    }
    if (this.ballVisual) {
      this.ballVisual.root.visible = true;
      this.ballVisual.shadowDisc.visible = true;
    }
    this.hideSetPieceGuides();
    this.commentator.reset();
    this.resetPositions();
    this.emitHud();
  }

  public skipGoalCelebration() {
    if (this.phase !== 'goal' || this.celebrationElapsed < 0.85) return;
    this.finishGoalCelebrationPhase();
  }

  public skipReplay() {
    if (this.phase !== 'replay' || this.replayElapsed < 0.55) return;
    this.finishReplayPhase();
  }

  public skipTrophyCeremony() {
    if (this.phase !== 'trophy' || this.trophyElapsed < 1.1) return;
    this.finishTrophyCeremony();
  }

  public setVirtualInput(moveX: number, moveZ: number, sprint: boolean) {
    this.virtualMove.x = moveX;
    this.virtualMove.z = moveZ;
    this.virtualMove.sprint = sprint;
  }

  public setVirtualPress(active: boolean) {
    this.teamPressVirtual = active;
  }

  public setVirtualFinesse(active: boolean) {
    this.virtualFinesse = active;
  }

  private isFinesseHeld(): boolean {
    return (
      this.virtualFinesse || this.keys.has('KeyZ') || this.keys.has('AltLeft')
    );
  }

  private isHomeControllingBall(): boolean {
    const active = this.players[this.activeHomeIndex];
    if (!active) return false;
    if (this.ball.carrierIndex === this.activeHomeIndex) return true;
    const userTeam = this.isOnlineMatch ? this.onlineSide : 'home';
    const dist = Math.hypot(
      this.ball.pos.x - active.pos.x,
      this.ball.pos.z - active.pos.z,
    );
    const oppCarrying =
      this.ball.carrierIndex !== null &&
      this.players[this.ball.carrierIndex]?.team !== userTeam;
    return !oppCarrying && dist < 2.65 && this.ball.pos.y < 1.85;
  }

  public setOnlineInputHandler(
    cb?: (frame: Omit<OnlineInputFrame, 'seq'>) => void,
  ) {
    this.onOnlineInput = cb;
  }

  public setOnlinePing(ms: number | null) {
    this.onlinePingMs = ms;
  }

  public triggerPenaltyGkDiveZone(dir: 'left' | 'center' | 'right') {
    sfx.unlock();
    if (this.phase !== 'playing' || !this.isSetPieceMode()) return;
    if (this.setPieceTurn !== 'away' || this.setPieceState === 'result') return;
    if (this.isOnlineMatch) {
      const diveAction =
        dir === 'left'
          ? 'dive_left'
          : dir === 'right'
            ? 'dive_right'
            : 'dive_center';
      this.emitOnlineAction(diveAction, 0.7);
      sfx.playPass();
      return;
    }
    const gk = this.players[this.setPieceGkIdx];
    if (!gk) return;
    const d = dir === 'left' ? -1 : dir === 'right' ? 1 : 0;
    this.setPieceGkDiveDir = d === 0 ? 0.01 : d;
    gk.jumpTimer = 0.4;
    gk.diveTilt = d * 0.9;
    gk.vel.z = d * 7.8;
    sfx.playPass();
  }

  public substitutePlayer(starterIndex: number, subIndex: number): boolean {
    if (this.usedSubIndices.has(subIndex) || this.usedSubIndices.size >= 3) {
      return false;
    }
    const squad =
      this.customSquadData ?? buildOnlineSquadPayload(DEFAULT_SQUAD_LINEUP);
    const subSlot = squad.subs[subIndex];
    if (!subSlot) return false;

    const userTeam = this.isOnlineMatch ? this.onlineSide : 'home';
    const userPlayers = this.players
      .map((p, idx) => ({ p, idx }))
      .filter((x) => x.p.team === userTeam);
    const target = userPlayers[starterIndex];
    if (!target) return false;

    this.usedSubIndices.add(subIndex);

    if (this.isOnlineMatch) {
      sfx.playPass();
      this.emitHud();
      return true;
    }

    const old = target.p;
    this.scene.remove(old.visual.root);
    old.visual.dispose();

    const newVisual = createPlayerModel({
      name: subSlot.name,
      primaryColor:
        old.role === 'gk' ? '#10b981' : this.teamKit.primaryColor,
      secondaryColor:
        old.role === 'gk' ? '#0f172a' : this.teamKit.secondaryColor,
      shortsColor:
        old.role === 'gk' ? '#0f172a' : this.teamKit.shortsColor,
      socksColor:
        old.role === 'gk' ? '#0f172a' : this.teamKit.socksColor,
      skinTone: subSlot.skin,
      hairColor: subSlot.hair,
      number: subSlot.number,
      isCaptain: false,
      isGoalkeeper: old.role === 'gk',
      isReferee: false,
      kitOpts:
        old.role !== 'gk'
          ? {
              pattern: this.teamKit.pattern,
              badgeShape: this.teamKit.badgeShape,
              badgeEmblem: this.teamKit.badgeEmblem,
              badgePrimary: this.teamKit.badgePrimary,
              badgeAccent: this.teamKit.badgeAccent,
              badgeText: this.teamKit.badgeText,
              frontText: this.teamKit.teamName,
            }
          : undefined,
      textures: this.textures,
    });
    newVisual.root.position.copy(old.pos);
    newVisual.root.rotation.y = old.facing;
    this.scene.add(newVisual.root);

    old.id = `${old.id}_sub${subIndex}`;
    old.cardId = subSlot.id;
    old.ovr = subSlot.ovr;
    old.name = subSlot.name;
    old.number = subSlot.number;
    old.photoUrl = subSlot.photoUrl;
    old.skinTone = subSlot.skin;
    old.hairColor = subSlot.hair;
    old.stamina = 1;
    old.visual = newVisual;
    this.applySlotMultipliers(old, subSlot);

    sfx.playPass();
    this.commentator.trigger('skill', subSlot.name);
    this.emitHud();
    return true;
  }

  public startOnlineMatch(params: {
    roomCode: string;
    mode: OnlineGameMode;
    side: 'home' | 'away';
    homeProfile: OnlinePlayerPayload;
    awayProfile: OnlinePlayerPayload;
    stadiumTheme: StadiumTheme;
    ballStyle: BallStyle;
    controlStyle: TeamControlStyle;
    teamKit: TeamKitConfig;
  }) {
    sfx.unlock();
    this.isOnlineMatch = true;
    this.onlineSide = params.side;
    this.onlineRoomCode = params.roomCode;
    const opp =
      params.side === 'home' ? params.awayProfile : params.homeProfile;
    const mine =
      params.side === 'home' ? params.homeProfile : params.awayProfile;
    this.onlineOpponentName = opp.displayName;
    this.customSquadData = mine.squad;
    this.usedSubIndices.clear();
    this.teamKit = { ...params.teamKit };
    this.controlStyle = params.controlStyle;
    this.ballStyle = params.ballStyle;
    this.ballVisual?.setStyle(params.ballStyle);
    this.tournamentMeta = null;
    this.streetCupMeta = null;
    this.shootoutActive = false;
    this.goldenGoalActive = false;
    this.decidedByPenalties = false;
    this.homeScore = 0;
    this.awayScore = 0;
    this.lastScorerName = '';
    this.lastScorerTeam = null;
    this.homeKickResults = [];
    this.awayKickResults = [];
    this.chargeType = 'none';
    this.shotCharge = 0;
    this.onlineFulltimeSent = false;
    this.onlineInputAccum = 0;
    this.commentator.reset();

    this.setupMatchObjects(params.mode, params.stadiumTheme, 'messi');
    this.awayDisplayName = opp.displayName;
    this.awayDisplayNameAr = opp.displayName;
    if (params.mode === 'penalties') {
      this.setPieceSpot.set(this.dims.halfLength - 8.6, 0, 0);
      this.setPieceRound = 1;
      this.setPieceMaxRounds = 5;
      this.setPieceTurn = params.side === 'home' ? 'home' : 'away';
      this.setPieceState = 'aiming';
      this.setPieceAim = { z: 0, y: 1.05 };
    } else {
      this.setPieceState = 'none';
      this.hideSetPieceGuides();
    }
    this.phase = 'countdown';
    this.countdownTimer = 4.0;
    sfx.playWhistle(false);
    sfx.playCrowdCheerSwell(0.55);
    this.emitHud();
  }

  public applyOnlineSnapshot(snap: OnlineMatchSnapshot) {
    if (!this.isOnlineMatch) return;
    const userSide = this.onlineSide;
    const prevPhase = this.phase;

    if (this.phase !== 'paused' || snap.phase === 'fulltime') {
      this.phase = snap.phase;
    }
    this.mode = snap.mode;
    this.timeRemaining = snap.timeRemaining;
    this.countdownTimer = snap.countdownValue;
    this.homeScore = userSide === 'home' ? snap.homeScore : snap.awayScore;
    this.awayScore = userSide === 'home' ? snap.awayScore : snap.homeScore;
    this.setPieceRound = snap.setPieceRound;
    this.setPieceMaxRounds = snap.setPieceMaxRounds;
    this.setPieceTurn =
      userSide === 'home'
        ? snap.setPieceTurn
        : snap.setPieceTurn === 'home'
          ? 'away'
          : 'home';
    this.setPieceState = snap.setPieceState;
    this.homeKickResults =
      userSide === 'home'
        ? [...snap.homeKickResults]
        : [...snap.awayKickResults];
    this.awayKickResults =
      userSide === 'home'
        ? [...snap.awayKickResults]
        : [...snap.homeKickResults];
    this.lastScorerName = snap.lastScorerName;
    this.lastScorerTeam =
      snap.lastScorerTeam === null
        ? null
        : snap.lastScorerTeam === userSide
          ? 'home'
          : 'away';

    if (snap.phase === 'goal' && prevPhase !== 'goal') {
      this.netRippleTimer = 1.1;
      this.netRippleSide = snap.lastScorerTeam === 'home' ? 'away' : 'home';
      this.crowdExcitement = 1;
      sfx.playGoalCheer();
      this.commentator.trigger(
        snap.lastScorerTeam === userSide ? 'goal_home' : 'goal_away',
        snap.lastScorerName,
      );
    } else if (snap.phase === 'playing' && prevPhase === 'countdown') {
      sfx.playWhistle(false);
    }

    const structureChanged =
      this.players.length !== snap.players.length ||
      snap.players.some(
        (sp, idx) =>
          !this.players[idx] ||
          this.players[idx].id !== sp.id ||
          this.players[idx].name !== sp.name ||
          this.players[idx].number !== sp.number,
      );

    if (structureChanged) {
      for (const oldP of this.players) {
        this.scene.remove(oldP.visual.root);
        oldP.visual.dispose();
      }
      this.players = snap.players.map((sp) => {
        const visual = this.createVisualForOnlinePlayer(sp);
        visual.root.position.set(sp.x, 0, sp.z);
        visual.root.rotation.y = sp.facing;
        this.scene.add(visual.root);
        return {
          id: sp.id,
          name: sp.name,
          number: sp.number,
          photoUrl: sp.photoUrl ?? null,
          team: sp.team,
          role: sp.role,
          isCaptain: sp.number === 10,
          pos: new THREE.Vector3(sp.x, 0, sp.z),
          vel: new THREE.Vector3(0, 0, 0),
          homeAnchor: new THREE.Vector2(sp.x, sp.z),
          facing: sp.facing,
          stamina: sp.stamina,
          pacMult: 1,
          shoMult: 1,
          pasMult: 1,
          driMult: 1,
          defMult: 1,
          kickCooldown: 0,
          stealCooldown: 0,
          kickAnimTimer: 0,
          throwAnimTimer: 0,
          slideTimer: sp.slideTimer,
          skillTimer: sp.skillTimer,
          skillSpinRemaining: 0,
          jumpTimer: 0,
          diveTilt: sp.diveTilt,
          runCycle: Math.random() * Math.PI * 2,
          goals: 0,
          assists: 0,
          shots: 0,
          passes: 0,
          tackles: 0,
          saves: 0,
          visual,
        };
      });
    } else {
      for (let i = 0; i < snap.players.length; i++) {
        const sp = snap.players[i];
        const p = this.players[i];
        const nx = THREE.MathUtils.lerp(p.pos.x, sp.x, 0.58);
        const nz = THREE.MathUtils.lerp(p.pos.z, sp.z, 0.58);
        p.vel.set((sp.x - p.pos.x) * 20, 0, (sp.z - p.pos.z) * 20);
        p.pos.set(nx, 0, nz);
        p.facing = sp.facing;
        p.stamina = sp.stamina;
        p.slideTimer = sp.slideTimer;
        p.skillTimer = sp.skillTimer;
        p.diveTilt = sp.diveTilt;
      }
    }

    const activeIdx = snap.players.findIndex(
      (p) => p.team === userSide && p.isActive,
    );
    this.activeHomeIndex =
      activeIdx >= 0
        ? activeIdx
        : Math.max(
            0,
            snap.players.findIndex((p) => p.team === userSide),
          );

    if (snap.mode === 'penalties') {
      this.setPieceSpot.set(this.dims.halfLength - 8.6, 0, 0);
      this.setPieceShooterIdx = 0;
      this.setPieceGkIdx = 1;
    }

    this.onlinePrevBallPos.copy(this.ball.pos);
    this.ball.pos.set(snap.ball.x, snap.ball.y, snap.ball.z);
    this.ball.vel.set(
      (this.ball.pos.x - this.onlinePrevBallPos.x) * 28,
      (this.ball.pos.y - this.onlinePrevBallPos.y) * 28,
      (this.ball.pos.z - this.onlinePrevBallPos.z) * 28,
    );
    this.ball.carrierIndex = snap.ball.carrierId
      ? snap.players.findIndex((p) => p.id === snap.ball.carrierId)
      : null;
    if (this.ball.carrierIndex === -1) this.ball.carrierIndex = null;

    if (this.ballVisual) {
      this.ballVisual.root.position.copy(this.ball.pos);
      this.ballVisual.shadowDisc.position.set(
        this.ball.pos.x,
        0.016,
        this.ball.pos.z,
      );
      const heightFactor = THREE.MathUtils.clamp(1 - this.ball.pos.y / 6, 0.35, 1);
      this.ballVisual.shadowDisc.scale.setScalar(heightFactor);
      const speedH = Math.hypot(this.ball.vel.x, this.ball.vel.z);
      if (speedH > 0.15) {
        _axis.set(this.ball.vel.z, 0, -this.ball.vel.x).normalize();
        const angle = (speedH * 0.033) / this.ball.radius;
        _quat.setFromAxisAngle(_axis, angle);
        this.ballVisual.ballMesh.quaternion.premultiply(_quat);
      }
    }

    this.emitHud();

    if (snap.phase === 'fulltime' && !this.onlineFulltimeSent) {
      this.onlineFulltimeSent = true;
      sfx.playWhistle(true);
      const won = this.homeScore > this.awayScore;
      const draw = this.homeScore === this.awayScore;
      this.commentator.trigger(
        won ? 'fulltime_win' : draw ? 'fulltime_draw' : 'fulltime_loss',
      );
      const hudSnap = this.buildSnapshot();
      this.onHudUpdate(hudSnap);
      this.onMatchEnd(hudSnap);
    }
  }

  public abortOnlineMatch(awardedWin: boolean) {
    if (!this.isOnlineMatch || this.onlineFulltimeSent) return;
    if (awardedWin) {
      this.homeScore = Math.max(this.homeScore, this.awayScore + 1, 3);
    } else {
      this.awayScore = Math.max(this.awayScore, this.homeScore + 1, 3);
    }
    this.onlineFulltimeSent = true;
    this.finishMatch();
  }

  private getOnlineMoveVector(): { moveX: number; moveZ: number; sprint: boolean } {
    const inp = this.getCombinedMoveInput();
    if (this.mode === 'penalties') {
      return {
        moveX: inp.z,
        moveZ: inp.x,
        sprint: inp.sprint,
      };
    }
    let mx = inp.x;
    let mz = inp.z;
    if (this.cameraMode === 'action') {
      const sign = this.onlineSide === 'away' ? -1 : 1;
      const tx = mx;
      mx = -mz * sign;
      mz = tx * sign;
    }
    return { moveX: mx, moveZ: mz, sprint: inp.sprint };
  }

  private emitOnlineAction(
    action: OnlineInputFrame['action'],
    actionPower: number,
  ) {
    if (!this.isOnlineMatch || !this.onOnlineInput) return;
    const mv = this.getOnlineMoveVector();
    this.onOnlineInput({
      moveX: mv.moveX,
      moveZ: mv.moveZ,
      sprint: mv.sprint,
      press: this.isTeamPressHeld(),
      action,
      power: actionPower,
      finesse: this.isFinesseHeld(),
    });
  }

  public triggerPassOrSwitch() {
    this.startActionCharge('pass');
    this.releaseActionCharge('pass');
  }

  public triggerThroughBall() {
    this.startActionCharge('through');
    this.releaseActionCharge('through');
  }

  public triggerCross() {
    this.startActionCharge('cross');
    this.releaseActionCharge('cross');
  }

  public startShootCharge() {
    this.startActionCharge('shoot');
  }

  public releaseShoot() {
    this.releaseActionCharge('shoot');
  }

  public startActionCharge(type: 'shoot' | 'pass' | 'through' | 'cross') {
    sfx.unlock();
    if (this.phase !== 'playing') return;

    if (this.isSetPieceMode()) {
      if (this.setPieceTurn === 'away') {
        this.triggerPenaltyGkDive();
        return;
      }
      if (this.setPieceState === 'aiming') {
        this.chargeType = type === 'pass' || type === 'through' ? 'shoot' : type;
        this.shotCharge = 0.14;
      }
      return;
    }

    if (this.isOnlineMatch) {
      if (!this.isHomeControllingBall() && (type === 'pass' || type === 'through')) {
        this.emitOnlineAction('switch', 0);
        return;
      }
      this.chargeType = type;
      this.shotCharge = 0.14;
      return;
    }

    if (this.restartPhase !== 'none') {
      if (this.restartPhase === 'ready' && this.restartTeam === 'home') {
        this.executeFootRestart(type);
      }
      return;
    }

    const active = this.players[this.activeHomeIndex];
    if (!active) return;

    // In PES: if defending (ball not near you), Pass switches player or jockeys; Shoot lunges tackle
    if (!this.isHomeControllingBall()) {
      if (type === 'pass' || type === 'through') {
        const dist = Math.hypot(
          this.ball.pos.x - active.pos.x,
          this.ball.pos.z - active.pos.z,
        );
        if (dist < 2.3) {
          this.performStandingTackle(active);
        } else {
          this.switchActivePlayer();
        }
        return;
      }
      if (type === 'shoot' || type === 'cross') {
        this.performStandingTackle(active);
        return;
      }
    }

    this.chargeType = type;
    this.shotCharge = 0.08;
  }

  public releaseActionCharge(type: 'shoot' | 'pass' | 'through' | 'cross') {
    const mappedType =
      this.isSetPieceMode() && (type === 'pass' || type === 'through')
        ? 'shoot'
        : type;
    if (this.chargeType !== mappedType) return;
    const power = this.shotCharge;
    this.chargeType = 'none';
    this.shotCharge = 0;

    if (this.phase !== 'playing') return;

    if (this.isOnlineMatch) {
      if (this.isSetPieceMode()) {
        if (this.setPieceState === 'aiming' && this.setPieceTurn === 'home') {
          this.emitOnlineAction('shoot', Math.max(0.35, power));
          this.hideSetPieceGuides();
        }
        return;
      }
      this.emitOnlineAction(type, Math.max(0.28, power));
      return;
    }

    if (this.isSetPieceMode()) {
      if (
        this.setPieceState === 'aiming' &&
        this.setPieceTurn === 'home'
      ) {
        this.setPieceShotPower = Math.max(0.28, power);
        this.setPieceShotFinesse = this.isFinesseHeld();
        this.setPieceState = 'runup';
        this.setPieceTimer = 0.42;
        this.hideSetPieceGuides();
        this.emitHud();
      }
      return;
    }

    if (this.restartPhase !== 'none') return;

    const active = this.players[this.activeHomeIndex];
    if (!active) return;

    if (type === 'shoot') {
      this.performShootOrTackle(active, power, this.isFinesseHeld());
    } else if (type === 'pass') {
      if (this.isHomeControllingBall()) {
        active.kickCooldown = 0;
        this.performPass(active, false, power);
      } else {
        this.switchActivePlayer();
      }
    } else if (type === 'through') {
      if (this.isHomeControllingBall()) {
        active.kickCooldown = 0;
        this.performPass(active, true, power);
      } else {
        this.switchActivePlayer();
      }
    } else if (type === 'cross') {
      if (this.isHomeControllingBall() && active.kickCooldown <= 0) {
        this.performCross(active, power);
      }
    }
  }

  public triggerSkillOrSlide(skillType: SkillMoveType = 'ronaldo') {
    sfx.unlock();
    if (this.phase !== 'playing') return;
    if (this.isOnlineMatch) {
      if (this.isSetPieceMode()) {
        if (this.setPieceTurn === 'away') {
          this.triggerPenaltyGkDive();
        }
        return;
      }
      this.emitOnlineAction('skill', 0.65);
      return;
    }
    if (this.isSetPieceMode()) {
      if (this.setPieceTurn === 'away') {
        this.triggerPenaltyGkDive();
      }
      return;
    }
    if (this.restartPhase !== 'none') return;
    const active = this.players[this.activeHomeIndex];
    if (!active) return;

    if (this.isHomeControllingBall()) {
      if (active.skillTimer > 0) return;
      const moveInput = this.getCombinedMoveInput();
      let fx = Math.sin(active.facing);
      let fz = Math.cos(active.facing);
      if (Math.hypot(moveInput.x, moveInput.z) > 0.2) {
        let ax = moveInput.x;
        let az = moveInput.z;
        if (this.cameraMode === 'action') {
          const tx = ax;
          ax = -az;
          az = tx;
        }
        const len = Math.hypot(ax, az) || 1;
        fx = ax / len;
        fz = az / len;
        active.facing = Math.atan2(fx, fz);
      }

      // Pick side away from closest opponent for Ronaldo Chop / Roulette
      let bestSide = 1;
      let nearestOppDist = 6.0;
      for (const opp of this.players) {
        if (opp.team === active.team || opp.role === 'gk') continue;
        const dx = opp.pos.x - active.pos.x;
        const dz = opp.pos.z - active.pos.z;
        const d = Math.hypot(dx, dz);
        if (d < nearestOppDist) {
          nearestOppDist = d;
          const cross = fx * dz - fz * dx;
          bestSide = cross >= 0 ? -1 : 1;
        }
      }

      if (skillType === 'rainbow') {
        // Rainbow Flick: loft the ball over the defender & surge past
        active.skillTimer = 0.48;
        active.stealCooldown = 0.56;
        active.kickCooldown = 0.34;
        active.jumpTimer = 0.32;
        active.diveTilt = 0;
        this.ball.carrierIndex = null;
        this.ball.pos.set(
          active.pos.x + fx * 0.45,
          Math.max(0.45, this.ball.pos.y + 0.2),
          active.pos.z + fz * 0.45,
        );
        this.ball.vel.set(fx * 10.2, 6.9, fz * 10.2);
        this.ball.spinZ = 0;
        this.ball.lastTouchTeam = active.team;
        this.ball.lastTouchPlayerId = active.id;
        this.ball.lastTouchPlayerName = active.name;
        this.ball.lastTouchPlayerPhoto = active.photoUrl;
        active.vel.x = fx * 11.4;
        active.vel.z = fz * 11.4;
        sfx.playKick(0.32);
      } else if (skillType === 'roulette') {
        // Zidane 360 Roulette Spin
        active.skillTimer = 0.42;
        active.skillSpinRemaining = bestSide * Math.PI * 2;
        active.stealCooldown = 0.48;
        active.vel.x = fx * 10.8 + fz * bestSide * 2.4;
        active.vel.z = fz * 10.8 - fx * bestSide * 2.4;
        active.diveTilt = bestSide * 0.16;
        sfx.playPass();
      } else if (skillType === 'heel_to_heel') {
        // Heel-to-Heel Explosive Knock-On Burst
        active.skillTimer = 0.32;
        active.stealCooldown = 0.46;
        active.kickCooldown = 0.18;
        this.ball.carrierIndex = null;
        this.ball.pos.set(
          active.pos.x + fx * 0.58,
          this.ball.radius,
          active.pos.z + fz * 0.58,
        );
        this.ball.vel.set(fx * 12.6, 0.35, fz * 12.6);
        this.ball.lastTouchTeam = active.team;
        this.ball.lastTouchPlayerId = active.id;
        this.ball.lastTouchPlayerName = active.name;
        this.ball.lastTouchPlayerPhoto = active.photoUrl;
        active.vel.x = fx * 13.4;
        active.vel.z = fz * 13.4;
        active.diveTilt = 0;
        sfx.playPass();
      } else {
        // Ronaldo Chop / Stepover Cut
        active.skillTimer = 0.34;
        active.stealCooldown = 0.46;
        active.vel.x = fx * 11.2 + fz * bestSide * 4.8;
        active.vel.z = fz * 11.2 - fx * bestSide * 4.8;
        active.diveTilt = bestSide * 0.32;
        sfx.playPass();
      }

      this.spawnParticle(
        active.pos.x,
        0.14,
        active.pos.z,
        -fx * 2.2,
        1.4,
        -fz * 2.2,
        false,
      );
      this.commentator.trigger('skill', active.name);
    } else {
      // PES Sliding Tackle!
      if (active.slideTimer > 0) return;
      active.slideTimer = 0.42;
      const fx = Math.sin(active.facing);
      const fz = Math.cos(active.facing);
      active.vel.x = fx * 13.8;
      active.vel.z = fz * 13.8;
      for (let k = 0; k < 3; k++) {
        this.spawnParticle(
          active.pos.x,
          0.12,
          active.pos.z,
          -fx * (1.8 + k * 0.6),
          1.4,
          -fz * (1.8 + k * 0.6),
          false,
        );
      }
      sfx.playKick(0.35);
    }
  }

  private performStandingTackle(p: PlayerEntity) {
    if (p.kickAnimTimer > 0) return;
    const dx = this.ball.pos.x - p.pos.x;
    const dz = this.ball.pos.z - p.pos.z;
    const dist = Math.hypot(dx, dz) || 1;
    const lx = dist < 3.5 ? dx / dist : Math.sin(p.facing);
    const lz = dist < 3.5 ? dz / dist : Math.cos(p.facing);
    p.facing = Math.atan2(lx, lz);
    p.vel.x += lx * 7.8;
    p.vel.z += lz * 7.8;
    p.kickAnimTimer = 0.26;
    this.spawnParticle(p.pos.x, 0.14, p.pos.z, -lx * 2, 1.5, -lz * 2, false);
  }

  private findNextSwitchIndex(): number {
    let bestIdx = -1;
    let bestDist = Infinity;
    const userTeam = this.isOnlineMatch ? this.onlineSide : 'home';
    for (let i = 0; i < this.players.length; i++) {
      if (i === this.activeHomeIndex) continue;
      const p = this.players[i];
      if (p.team !== userTeam || p.role === 'gk') continue;
      const d = Math.hypot(
        p.pos.x - this.ball.pos.x,
        p.pos.z - this.ball.pos.z,
      );
      if (d < bestDist) {
        bestDist = d;
        bestIdx = i;
      }
    }
    return bestIdx;
  }

  public switchActivePlayer() {
    if (this.phase !== 'playing') return;
    if (this.isOnlineMatch) {
      this.emitOnlineAction('switch', 0);
      return;
    }
    if (this.isSoloUserLocked()) {
      this.activeHomeIndex = 0;
      return;
    }
    const bestIdx = this.findNextSwitchIndex();
    if (bestIdx !== -1) {
      this.activeHomeIndex = bestIdx;
      this.autoSwitchCooldown = 0.9;
      this.emitHud();
    }
  }

  private isTeamPressHeld(): boolean {
    return (
      this.teamPressVirtual || this.keys.has('KeyC') || this.keys.has('KeyF')
    );
  }

  private bindEvents() {
    const onKeyDown = (e: KeyboardEvent) => {
      if (
        ['ArrowUp', 'ArrowDown', 'ArrowLeft', 'ArrowRight', 'Space'].includes(
          e.code,
        )
      ) {
        e.preventDefault();
      }
      if (e.repeat) return;
      this.keys.add(e.code);

      if (e.code === 'Escape' || e.code === 'KeyP') {
        this.togglePause();
        return;
      }
      if (this.phase === 'goal') {
        if (e.code === 'Space' || e.code === 'Enter' || e.code === 'KeyE') {
          this.skipGoalCelebration();
        }
        return;
      }
      if (this.phase === 'replay') {
        if (e.code === 'Space' || e.code === 'Enter' || e.code === 'KeyE') {
          this.skipReplay();
        }
        return;
      }
      if (this.phase === 'trophy') {
        if (e.code === 'Space' || e.code === 'Enter' || e.code === 'KeyE') {
          this.skipTrophyCeremony();
        }
        return;
      }
      if (this.phase !== 'playing') return;

      if (
        this.mode === 'open_world' &&
        this.nearbyPortalMode &&
        (e.code === 'Enter' || e.code === 'KeyE')
      ) {
        this.onEnterOpenWorldPortal?.(this.nearbyPortalMode);
        return;
      }

      if (e.code === 'Space' || e.code === 'KeyJ') {
        this.startActionCharge('shoot');
      } else if (e.code === 'KeyE' || e.code === 'KeyK') {
        this.startActionCharge('pass');
      } else if (e.code === 'KeyR' || e.code === 'KeyU') {
        this.startActionCharge('through');
      } else if (e.code === 'KeyG' || e.code === 'KeyI') {
        this.startActionCharge('cross');
      } else if (e.code === 'KeyV' || e.code === 'KeyX') {
        this.triggerSkillOrSlide();
      } else if (e.code === 'KeyQ' || e.code === 'Tab' || e.code === 'KeyL') {
        e.preventDefault();
        this.switchActivePlayer();
      } else if (e.code === 'KeyT') {
        this.cycleTacticalPlan();
      } else if (
        ['Digit1', 'Digit2', 'Digit3', 'Digit4', 'Digit5'].includes(e.code)
      ) {
        const slot = Number(e.code.replace('Digit', '')) - 1;
        const homePlayers = this.players
          .map((p, idx) => ({ p, idx }))
          .filter((x) => x.p.team === 'home');
        if (homePlayers[slot]) {
          this.selectSquadPlayer(homePlayers[slot].idx);
        }
      }
    };

    const onKeyUp = (e: KeyboardEvent) => {
      this.keys.delete(e.code);
      if (e.code === 'Space' || e.code === 'KeyJ') {
        this.releaseActionCharge('shoot');
      } else if (e.code === 'KeyE' || e.code === 'KeyK') {
        this.releaseActionCharge('pass');
      } else if (e.code === 'KeyR' || e.code === 'KeyU') {
        this.releaseActionCharge('through');
      } else if (e.code === 'KeyG' || e.code === 'KeyI') {
        this.releaseActionCharge('cross');
      }
    };

    const onBlur = () => {
      this.keys.clear();
      this.chargeType = 'none';
      this.shotCharge = 0;
    };

    const canvas = this.renderer?.domElement;
    const onContextLost = (e: Event) => {
      e.preventDefault();
      this.webglError = 'WebGL context lost. Restoring...';
      this.emitHud();
    };
    const onContextRestored = () => {
      this.webglError = null;
      this.emitHud();
    };

    window.addEventListener('keydown', onKeyDown);
    window.addEventListener('keyup', onKeyUp);
    window.addEventListener('blur', onBlur);
    canvas?.addEventListener('webglcontextlost', onContextLost);
    canvas?.addEventListener('webglcontextrestored', onContextRestored);

    this.resizeObserver = new ResizeObserver(() => {
      if (!this.renderer || !this.camera) return;
      const w = Math.max(1, this.container.clientWidth);
      const h = Math.max(1, this.container.clientHeight);
      this.camera.aspect = w / h;
      this.camera.updateProjectionMatrix();
      this.renderer.setSize(w, h);
    });
    this.resizeObserver.observe(this.container);

    this.unbindListeners = () => {
      window.removeEventListener('keydown', onKeyDown);
      window.removeEventListener('keyup', onKeyUp);
      window.removeEventListener('blur', onBlur);
      canvas?.removeEventListener('webglcontextlost', onContextLost);
      canvas?.removeEventListener('webglcontextrestored', onContextRestored);
    };
  }

  private unbindListeners: () => void = () => {};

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
      const state = sync && gl.getSyncParameter(sync, gl.SYNC_STATUS);
      if (state === gl.UNSIGNALED) {
        this.frameId = window.setTimeout(poll, 5);
      } else {
        if (sync) gl.deleteSync(sync);
        this.frameId = window.setTimeout(cb, 80);
      }
    };
    this.frameId = window.setTimeout(poll, 5);
  }

  private startLoop() {
    this.lastRenderMs = performance.now();
    const tick = () => {
      if (this.disposed) return;
      const now = performance.now();

      if (!this.isSoftwareGl) {
        const targetCap =
          this.phase === 'menu' ? Math.min(this.targetFps, 30) : this.targetFps;
        if (targetCap < 90) {
          const minFrameMs = 1000 / targetCap - 1.5;
          if (now - this.lastRenderMs < minFrameMs) {
            this.frameId = requestAnimationFrame(tick);
            return;
          }
        }
      }
      this.lastRenderMs = now;

      const dt = Math.min(0.05, Math.max(0.001, (now - this.lastTimeMs) / 1000));
      this.lastTimeMs = now;

      try {
        this.update(dt);
        if (this.renderer && this.scene && this.camera) {
          this.renderer.render(this.scene, this.camera);
        }
      } catch (err) {
        console.warn('Frame step recovered:', err);
      }

      if (this.isSoftwareGl) {
        this.afterDraw(tick);
      } else {
        this.frameId = requestAnimationFrame(tick);
      }
    };

    if (this.isSoftwareGl) {
      this.afterDraw(tick);
    } else {
      this.frameId = requestAnimationFrame(tick);
    }
  }

  private spawnParticle(
    x: number,
    y: number,
    z: number,
    vx: number,
    vy: number,
    vz: number,
    isTrail: boolean,
  ) {
    for (const pt of this.particles) {
      if (!pt.active) {
        pt.active = true;
        pt.life = isTrail ? 0.25 : 0.36;
        pt.maxLife = pt.life;
        pt.mesh.material = isTrail ? this.trailMat : this.dustMat;
        pt.mesh.position.set(x, y, z);
        pt.mesh.scale.setScalar(isTrail ? 0.9 : 0.7);
        pt.mesh.visible = true;
        pt.vel.set(vx, vy, vz);
        return;
      }
    }
  }

  private updateParticles(dt: number) {
    for (const pt of this.particles) {
      if (!pt.active) continue;
      pt.life -= dt;
      if (pt.life <= 0) {
        pt.active = false;
        pt.mesh.visible = false;
        continue;
      }
      pt.mesh.position.addScaledVector(pt.vel, dt);
      const t = pt.life / pt.maxLife;
      pt.mesh.scale.setScalar(0.35 + t * 0.7);
    }
  }

  private clearConfetti() {
    for (const c of this.confetti) {
      c.active = false;
      c.mesh.visible = false;
    }
  }

  private spawnConfettiBurst(x: number, y: number, z: number, count: number) {
    let spawned = 0;
    for (const c of this.confetti) {
      if (c.active) continue;
      c.active = true;
      c.life = 1.8 + Math.random() * 1.1;
      c.maxLife = c.life;
      c.mesh.position.set(
        x + (Math.random() - 0.5) * 1.4,
        y + Math.random() * 0.8,
        z + (Math.random() - 0.5) * 1.4,
      );
      c.mesh.rotation.set(
        Math.random() * Math.PI,
        Math.random() * Math.PI,
        Math.random() * Math.PI,
      );
      const ang = Math.random() * Math.PI * 2;
      const spd = 2.2 + Math.random() * 4.2;
      c.vel.set(
        Math.cos(ang) * spd,
        3.2 + Math.random() * 3.8,
        Math.sin(ang) * spd,
      );
      c.rotSpeed.set(
        (Math.random() - 0.5) * 10,
        (Math.random() - 0.5) * 10,
        (Math.random() - 0.5) * 10,
      );
      c.mesh.scale.setScalar(0.85 + Math.random() * 0.55);
      c.mesh.visible = true;
      spawned += 1;
      if (spawned >= count) break;
    }
  }

  private updateConfetti(dt: number) {
    for (const c of this.confetti) {
      if (!c.active) continue;
      c.life -= dt;
      if (c.life <= 0) {
        c.active = false;
        c.mesh.visible = false;
        continue;
      }
      c.vel.y -= 5.8 * dt;
      c.vel.x *= Math.exp(-1.1 * dt);
      c.vel.z *= Math.exp(-1.1 * dt);
      c.mesh.position.addScaledVector(c.vel, dt);
      if (c.mesh.position.y < 0.04) {
        c.mesh.position.y = 0.04;
        c.vel.set(0, 0, 0);
      } else {
        c.mesh.rotation.x += c.rotSpeed.x * dt;
        c.mesh.rotation.y += c.rotSpeed.y * dt;
        c.mesh.rotation.z += c.rotSpeed.z * dt;
      }
    }
  }

  private getSpeedMultiplier(): number {
    if (this.gameplaySpeed === -1) return 0.86;
    if (this.gameplaySpeed === 0) return 1.04;
    if (this.gameplaySpeed === 2) return 1.26;
    return 1.15;
  }

  private update(dt: number) {
    const simDt = Math.min(0.06, dt * this.getSpeedMultiplier());
    this.animateFlags(simDt);
    this.updateParticles(simDt);
    this.updateConfetti(dt);

    if (this.isOnlineMatch) {
      if (this.phase === 'menu') {
        this.hideSetPieceGuides();
        this.attractAngle += dt * 0.22;
        const r = this.isCompactArenaMode() ? 27 : 36;
        this.camera.position.set(
          Math.sin(this.attractAngle) * r,
          this.isCompactArenaMode() ? 13 : 16.5,
          Math.cos(this.attractAngle) * r * 0.82,
        );
        this.camera.lookAt(0, 1.4, 0);
        this.animateCrowd(dt, false);
        return;
      }
      if (this.phase === 'fulltime') {
        this.hideSetPieceGuides();
        this.animateCrowd(dt, false);
        return;
      }
      if (this.phase === 'playing' && this.chargeType !== 'none') {
        this.shotCharge = Math.min(1, this.shotCharge + simDt * 2.1);
      }
      if (this.phase === 'playing') {
        if (this.isSetPieceMode() && this.setPieceState === 'aiming' && this.setPieceTurn === 'home') {
          const inp = this.getCombinedMoveInput();
          const gw = this.dims.goalHalfWidth;
          const gh = this.dims.goalHeight;
          this.setPieceAim.z = THREE.MathUtils.clamp(inp.x * (gw * 0.9), -gw - 0.35, gw + 0.35);
          this.setPieceAim.y = THREE.MathUtils.clamp(0.95 - inp.z * 0.75, 0.28, gh - 0.12);
          this.updateSetPieceGuides();
        } else {
          this.hideSetPieceGuides();
        }
        this.onlineInputAccum += dt;
        if (this.onlineInputAccum >= 0.033) {
          this.onlineInputAccum = 0;
          const mv = this.getOnlineMoveVector();
          this.onOnlineInput?.({
            moveX: mv.moveX,
            moveZ: mv.moveZ,
            sprint: mv.sprint,
            press: this.isTeamPressHeld(),
            power: 0,
            finesse: this.isFinesseHeld(),
          });
        }
      } else {
        this.hideSetPieceGuides();
      }
      this.netRippleTimer = Math.max(0, this.netRippleTimer - dt);
      this.animatePlayersVisuals(simDt);
      this.animateCrowd(dt, this.phase === 'goal');
      if (this.isSetPieceMode()) {
        this.updateSetPieceCamera(dt);
      } else {
        this.updateCamera(dt);
      }
      return;
    }

    if (this.phase === 'menu') {
      this.hideSetPieceGuides();
      this.attractAngle += dt * 0.22;
      const r = this.isCompactArenaMode() ? 27 : 36;
      this.camera.position.set(
        Math.sin(this.attractAngle) * r,
        this.isCompactArenaMode() ? 13 : 16.5,
        Math.cos(this.attractAngle) * r * 0.82,
      );
      this.camera.lookAt(0, 1.4, 0);
      this.animateCrowd(dt, false);
      return;
    }

    if (this.phase === 'paused' || this.phase === 'fulltime') {
      this.hideSetPieceGuides();
      this.animateCrowd(dt, false);
      return;
    }

    if (this.phase === 'countdown') {
      this.countdownTimer -= dt;
      if (this.isSetPieceMode()) {
        this.updateSetPieceCamera(dt);
      } else {
        this.updateCamera(dt);
      }
      this.animatePlayersVisuals(simDt);
      this.animateCrowd(dt, false);
      if (this.countdownTimer <= 0) {
        this.phase = 'playing';
        sfx.playWhistle(false);
        if (!this.hasTriggeredKickoffCall) {
          this.hasTriggeredKickoffCall = true;
          this.commentator.trigger(
            this.mode === 'ahmed_vs_zaki' ? 'derby_kickoff' : 'kickoff',
          );
        }
        this.emitHud();
      } else {
        this.hudEmitTimer += dt;
        if (this.hudEmitTimer >= 0.12) {
          this.hudEmitTimer = 0;
          this.emitHud();
        }
      }
      return;
    }

    if (this.phase === 'replay') {
      this.updateReplay(dt);
      this.animateCrowd(dt, this.replayKind === 'goal');
      return;
    }

    if (this.phase === 'trophy') {
      this.updateTrophyCeremony(simDt, dt);
      this.animateCrowd(dt, true);
      return;
    }

    if (this.phase === 'goal') {
      this.goalTimer -= dt;
      this.celebrationElapsed += dt;
      this.netRippleTimer = Math.max(0, this.netRippleTimer - dt);
      this.updateBallPhysics(simDt, false);
      this.updateGoalCelebration(simDt, dt);
      this.animateCrowd(dt, true);
      this.updateGoalCamera(dt);

      if (!this.celebrationSkipHudSent && this.celebrationElapsed >= 0.85) {
        this.celebrationSkipHudSent = true;
        this.emitHud();
      }

      if (this.goalTimer <= 0) {
        this.finishGoalCelebrationPhase();
      }
      return;
    }

    if (this.isSetPieceMode()) {
      if (this.chargeType !== 'none') {
        this.shotCharge = Math.min(1, this.shotCharge + simDt * 1.45);
      }
      this.updateSetPiece(simDt, dt);
      this.hudEmitTimer += dt;
      if (this.hudEmitTimer >= 0.1) {
        this.hudEmitTimer = 0;
        this.emitHud();
      }
      return;
    }

    if (
      this.mode !== 'training' &&
      this.mode !== 'open_world' &&
      !this.goldenGoalActive
    ) {
      this.timeRemaining = Math.max(0, this.timeRemaining - dt);
      if (this.timeRemaining <= 0) {
        if (this.streetCupMeta?.isKnockout && this.homeScore === this.awayScore) {
          this.goldenGoalActive = true;
          this.chargeType = 'none';
          this.shotCharge = 0;
          sfx.playWhistle(false);
          sfx.playCrowdCheerSwell(0.9);
          this.commentator.trigger('kickoff');
          this.resetPositions();
          this.phase = 'countdown';
          this.countdownTimer = 1.4;
          this.emitHud();
          return;
        }
        if (this.tournamentMeta?.isKnockout && this.homeScore === this.awayScore) {
          if (this.tournamentMeta.tiebreaker === 'penalties') {
            this.startKnockoutPenaltyShootout();
            return;
          }
          this.goldenGoalActive = true;
          this.chargeType = 'none';
          this.shotCharge = 0;
          sfx.playWhistle(false);
          sfx.playCrowdCheerSwell(0.9);
          this.commentator.trigger('kickoff');
          this.resetPositions();
          this.phase = 'countdown';
          this.countdownTimer = 1.4;
          this.emitHud();
          return;
        }
        this.handlePostMatchComplete();
        return;
      }
    }

    if (this.chargeType !== 'none') {
      const rate = this.chargeType === 'pass' ? 2.6 : 1.95;
      this.shotCharge = Math.min(1, this.shotCharge + simDt * rate);
    }

    this.ballShotShieldTimer = Math.max(0, this.ballShotShieldTimer - simDt);
    if (this.passAssistTimer > 0) {
      this.passAssistTimer = Math.max(0, this.passAssistTimer - simDt);
      if (this.passAssistTimer <= 0) {
        this.passAssistTargetIdx = -1;
      }
    }
    this.saveReplayCooldown = Math.max(0, this.saveReplayCooldown - dt);
    if (this.pendingSaveReplayTimer > 0) {
      this.pendingSaveReplayTimer -= dt;
      if (this.pendingSaveReplayTimer <= 0 && this.replayCount >= 24) {
        this.startReplay('save', this.pendingSaveReplayName);
        return;
      }
    }

    if (!this.isSetPieceMode() && this.restartPhase !== 'none') {
      this.updateRestartPlay(simDt, dt);
      this.animatePlayersVisuals(simDt);
      this.captureReplayFrame(simDt);
      this.animateCrowd(dt, false);
      this.updateCamera(dt);
      this.hudEmitTimer += dt;
      if (this.hudEmitTimer >= 0.1) {
        this.hudEmitTimer = 0;
        this.emitHud();
      }
      return;
    }

    this.crowdExcitement = Math.max(0.18, this.crowdExcitement - dt * 0.14);
    this.autoSwitchCooldown = Math.max(0, this.autoSwitchCooldown - simDt);
    this.updateSmartAutoSwitch();
    this.updateUserControlledPlayer(simDt);
    this.updateAIPlayers(simDt);
    this.updateReferee(simDt);
    this.resolvePlayerCollisions();
    this.updateBallPhysics(simDt, true);
    if (this.mode === 'training') {
      this.updateTrainingDrills(simDt);
    } else if (this.mode === 'open_world') {
      this.updateOpenWorld(simDt);
    }
    this.animatePlayersVisuals(simDt);
    this.captureReplayFrame(simDt);
    this.animateCrowd(dt, false);
    this.updateCamera(dt);

    if (this.ball.lastTouchTeam === 'home') {
      this.stats.homePossessionTime += dt;
    } else if (this.ball.lastTouchTeam === 'away') {
      this.stats.awayPossessionTime += dt;
    }

    this.hudEmitTimer += dt;
    if (this.hudEmitTimer >= 0.12) {
      this.hudEmitTimer = 0;
      this.emitHud();
    }
  }

  private updateSmartAutoSwitch() {
    if (this.isSoloUserLocked() || this.mode === 'training') {
      if (this.mode !== 'training') {
        this.activeHomeIndex = 0;
      }
      return;
    }
    if (this.autoSwitchCooldown > 0 || this.chargeType !== 'none') return;
    if (this.ball.carrierIndex === this.activeHomeIndex) return;
    const active = this.players[this.activeHomeIndex];
    if (!active) return;

    const activeDist = Math.hypot(
      active.pos.x - this.ball.pos.x,
      active.pos.z - this.ball.pos.z,
    );
    if (activeDist < 2.4) return;

    let bestIdx = this.activeHomeIndex;
    let bestDist = activeDist;

    for (let i = 0; i < this.players.length; i++) {
      const p = this.players[i];
      if (p.team !== 'home' || p.role === 'gk') continue;
      const d = Math.hypot(
        p.pos.x - this.ball.pos.x,
        p.pos.z - this.ball.pos.z,
      );
      if (d + 1.25 < bestDist) {
        bestDist = d;
        bestIdx = i;
      }
    }

    if (bestIdx !== this.activeHomeIndex) {
      this.activeHomeIndex = bestIdx;
      this.autoSwitchCooldown = 0.45;
    }
  }

  private getCombinedMoveInput(): { x: number; z: number; sprint: boolean } {
    let x = this.virtualMove.x;
    let z = this.virtualMove.z;
    if (this.keys.has('KeyD') || this.keys.has('ArrowRight')) x += 1;
    if (this.keys.has('KeyA') || this.keys.has('ArrowLeft')) x -= 1;
    if (this.keys.has('KeyS') || this.keys.has('ArrowDown')) z += 1;
    if (this.keys.has('KeyW') || this.keys.has('ArrowUp')) z -= 1;

    const len = Math.hypot(x, z);
    if (len > 1) {
      x /= len;
      z /= len;
    }
    const sprint =
      this.virtualMove.sprint ||
      this.keys.has('ShiftLeft') ||
      this.keys.has('ShiftRight');
    return { x, z, sprint };
  }

  private updateUserControlledPlayer(dt: number) {
    const p = this.players[this.activeHomeIndex];
    if (!p) return;

    p.kickCooldown = Math.max(0, p.kickCooldown - dt);
    p.stealCooldown = Math.max(0, p.stealCooldown - dt);
    p.kickAnimTimer = Math.max(0, p.kickAnimTimer - dt);
    p.throwAnimTimer = Math.max(0, p.throwAnimTimer - dt);
    p.slideTimer = Math.max(0, p.slideTimer - dt);
    p.skillTimer = Math.max(0, p.skillTimer - dt);
    if (Math.abs(p.skillSpinRemaining) > 0.01) {
      const step = Math.sign(p.skillSpinRemaining) * Math.min(Math.abs(p.skillSpinRemaining), dt * 15.5);
      p.skillSpinRemaining -= step;
    } else {
      p.skillSpinRemaining = 0;
    }
    p.jumpTimer = Math.max(0, p.jumpTimer - dt);
    p.diveTilt = THREE.MathUtils.damp(p.diveTilt, 0, 8, dt);

    if (p.slideTimer > 0) {
      p.vel.x *= Math.exp(-3.2 * dt);
      p.vel.z *= Math.exp(-3.2 * dt);
      p.pos.x += p.vel.x * dt;
      p.pos.z += p.vel.z * dt;
      this.clampPlayerToPitch(p);
      return;
    }

    const input = this.getCombinedMoveInput();
    const isMoving = Math.hypot(input.x, input.z) > 0.08;
    const finesse = this.isFinesseHeld();
    const sprinting =
      !finesse && input.sprint && isMoving && p.stamina > 0.05;

    if (sprinting) {
      p.stamina = Math.max(0, p.stamina - dt * 0.28);
      if (Math.random() < 0.14) {
        this.spawnParticle(
          p.pos.x,
          0.12,
          p.pos.z,
          -p.vel.x * 0.15,
          1.1,
          -p.vel.z * 0.15,
          false,
        );
      }
    } else {
      p.stamina = Math.min(1, p.stamina + dt * 0.42);
    }

    let mx = input.x;
    let mz = input.z;
    if (this.cameraMode === 'action') {
      const tempX = mx;
      mx = -mz;
      mz = tempX;
    }

    const baseSpeed = (p.isCaptain ? 7.9 : 7.6) * p.pacMult;
    const staminaFactor = this.realisticPhysics
      ? 0.9 + p.stamina * 0.1
      : 1;
    const targetSpeed =
      (finesse
        ? baseSpeed * 0.76
        : sprinting
          ? baseSpeed * 1.3
          : baseSpeed) * staminaFactor;

    if (p.skillTimer <= 0) {
      const tvx = mx * targetSpeed;
      const tvz = mz * targetSpeed;
      const inertiaScale = this.aiBehavior.enabled
        ? THREE.MathUtils.clamp(1.12 - (this.aiBehavior.inertia - 0.88) * 2.4, 0.86, 1.24)
        : 1.18;
      const baseAccel = this.realisticPhysics
        ? finesse
          ? 18
          : isMoving
            ? 15.5
            : 13.5
        : finesse
          ? 24
          : 21;
      const accelLambda = baseAccel * inertiaScale;
      p.vel.x = THREE.MathUtils.damp(p.vel.x, tvx, accelLambda, dt);
      p.vel.z = THREE.MathUtils.damp(p.vel.z, tvz, accelLambda, dt);
    }

    p.pos.x += p.vel.x * dt;
    p.pos.z += p.vel.z * dt;
    this.clampPlayerToPitch(p);

    const curSpeed = Math.hypot(p.vel.x, p.vel.z);
    if (curSpeed > 0.35) {
      const targetFacing = Math.atan2(p.vel.x, p.vel.z);
      const turnLambda = this.realisticPhysics
        ? finesse
          ? 21
          : curSpeed > 8.2
            ? 14
            : 17.5
        : finesse
          ? 26
          : 22;
      if (this.realisticPhysics) {
        let diff = ((targetFacing - p.facing + Math.PI) % (Math.PI * 2)) - Math.PI;
        if (diff < -Math.PI) diff += Math.PI * 2;
        p.diveTilt = THREE.MathUtils.damp(
          p.diveTilt,
          THREE.MathUtils.clamp(-diff * 0.2, -0.15, 0.15),
          11,
          dt,
        );
      }
      p.facing = this.dampAngle(p.facing, targetFacing, turnLambda, dt);
    }
  }

  private updateAIPlayers(dt: number) {
    const dp = this.getDifficultyProfile();

    const homeChaser = this.findClosestChaser('home');
    const awayChaser = this.findClosestChaser('away');
    const pressHeld = this.isTeamPressHeld();
    const userInput = this.getCombinedMoveInput();
    const syncSquad = this.controlStyle === 'squad_sync';

    for (let i = 0; i < this.players.length; i++) {
      if (i === this.activeHomeIndex) continue;
      const p = this.players[i];

      p.kickCooldown = Math.max(0, p.kickCooldown - dt);
      p.stealCooldown = Math.max(0, p.stealCooldown - dt);
      p.kickAnimTimer = Math.max(0, p.kickAnimTimer - dt);
      p.throwAnimTimer = Math.max(0, p.throwAnimTimer - dt);
      p.slideTimer = Math.max(0, p.slideTimer - dt);
      p.skillTimer = Math.max(0, p.skillTimer - dt);
      p.jumpTimer = Math.max(0, p.jumpTimer - dt);
      p.diveTilt = THREE.MathUtils.damp(p.diveTilt, 0, 7, dt);
      p.stamina = Math.min(1, p.stamina + dt * 0.26);

      const isHome = p.team === 'home';
      const isSharedOutfield = this.mode === 'shared_goal' && p.role !== 'gk';
      const attackDir = isSharedOutfield ? 1 : isHome ? 1 : -1;
      const ownGoalX = isSharedOutfield
        ? -this.dims.halfLength
        : isHome
          ? -this.dims.halfLength
          : this.dims.halfLength;
      const oppGoalX = isSharedOutfield ? this.dims.halfLength : -ownGoalX;

      if (p.role === 'gk') {
        const ballInBox =
          Math.abs(this.ball.pos.x - ownGoalX) < 5.6 &&
          Math.abs(this.ball.pos.z) < this.dims.goalHalfWidth + 2.2;
        const targetX = ballInBox
          ? THREE.MathUtils.lerp(ownGoalX + attackDir * 1.1, this.ball.pos.x, 0.58)
          : ownGoalX + attackDir * 1.15;
        const targetZ = THREE.MathUtils.clamp(
          this.ball.pos.z * 0.78,
          -this.dims.goalHalfWidth + 0.35,
          this.dims.goalHalfWidth - 0.35,
        );

        this.steerPlayerToward(
          p,
          targetX,
          targetZ,
          isHome ? 7.4 : dp.gkSpeed,
          dt,
        );

        const lookAngle = Math.atan2(
          this.ball.pos.x - p.pos.x,
          this.ball.pos.z - p.pos.z,
        );
        p.facing = this.dampAngle(p.facing, lookAngle, 12, dt);

        const dBall = Math.hypot(
          this.ball.pos.x - p.pos.x,
          this.ball.pos.z - p.pos.z,
        );
        const gkReach = isHome ? 1.42 : dp.gkBoxReach;
        if (dBall < gkReach && this.ball.pos.y < 1.75 && p.kickCooldown <= 0) {
          p.diveTilt = Math.sign(this.ball.pos.z - p.pos.z || 1) * 0.58;
          this.performClearance(p, attackDir);
        }
        continue;
      }

      // Open World Campus: roaming superstars jog gently around their zones and cheer
      if (this.mode === 'open_world') {
        const tNow = performance.now() * 0.0008 + i * 1.7;
        const roamX = p.homeAnchor.x + Math.sin(tNow) * 3.2;
        const roamZ = p.homeAnchor.y + Math.cos(tNow * 0.85) * 2.4;
        this.steerPlayerToward(p, roamX, roamZ, 3.8, dt);
        continue;
      }

      const isCarrier = this.ball.carrierIndex === i;
      const isChaser = p === (isHome ? homeChaser : awayChaser);
      const carrier =
        this.ball.carrierIndex !== null
          ? this.players[this.ball.carrierIndex]
          : null;
      const teamHasBall = carrier
        ? carrier.team === p.team
        : this.ball.lastTouchTeam === p.team &&
          Math.hypot(this.ball.vel.x, this.ball.vel.z) > 2.2;

      let targetX = p.homeAnchor.x;
      let targetZ = p.homeAnchor.y;

      if (isCarrier) {
        // AI ball carrier pushes toward goal with difficulty-appropriate evasion
        const evadeAmp = dp.awaySpeedScale < 0.85 ? 2.1 : 3.8;
        let evadeZ = 0;
        let closestDefDist = 5.5;
        for (const opp of this.players) {
          if (opp.team === p.team) continue;
          const dx = opp.pos.x - p.pos.x;
          if (dx * attackDir > -0.4 && dx * attackDir < 4.5) {
            const d = Math.hypot(dx, opp.pos.z - p.pos.z);
            if (d < closestDefDist) {
              closestDefDist = d;
              const awayFromDef = p.pos.z - opp.pos.z;
              evadeZ =
                Math.abs(awayFromDef) > 0.25
                  ? Math.sign(awayFromDef) * evadeAmp
                  : p.pos.z >= 0
                    ? -evadeAmp
                    : evadeAmp;
            }
          }
        }
        targetX = oppGoalX - attackDir * 1.4;
        targetZ = THREE.MathUtils.clamp(
          evadeZ !== 0 ? p.pos.z + evadeZ : p.pos.z * 0.45,
          -this.dims.halfWidth + 1.5,
          this.dims.halfWidth - 1.5,
        );
      } else if (
        isHome &&
        this.passAssistTimer > 0 &&
        this.passAssistTargetIdx === i
      ) {
        targetX = THREE.MathUtils.clamp(
          this.ball.pos.x + this.ball.vel.x * 0.22,
          -this.dims.halfLength + 0.8,
          this.dims.halfLength - 0.8,
        );
        targetZ = THREE.MathUtils.clamp(
          this.ball.pos.z + this.ball.vel.z * 0.22,
          -this.dims.halfWidth + 0.8,
          this.dims.halfWidth - 0.8,
        );
      } else if (isHome && pressHeld && isChaser) {
        if (teamHasBall) {
          targetX = THREE.MathUtils.clamp(
            this.ball.pos.x + 9.5,
            -this.dims.halfLength + 2,
            this.dims.halfLength - 2.0,
          );
          targetZ = THREE.MathUtils.clamp(
            p.homeAnchor.y * 0.8 + (this.ball.pos.z > 0 ? -4.8 : 4.8),
            -this.dims.halfWidth + 1.8,
            this.dims.halfWidth - 1.8,
          );
        } else {
          targetX = this.ball.pos.x;
          targetZ = this.ball.pos.z;
        }
      } else if (isHome && syncSquad) {
        let umx = userInput.x;
        let umz = userInput.z;
        if (this.cameraMode === 'action') {
          const tx = umx;
          umx = -umz;
          umz = tx;
        }
        const activeP = this.players[this.activeHomeIndex];
        const refX = activeP ? activeP.pos.x : this.ball.pos.x;
        targetX = THREE.MathUtils.clamp(
          p.homeAnchor.x + refX * 0.55 + umx * 5.2,
          -this.dims.halfLength + 2.2,
          this.dims.halfLength - 2.2,
        );
        targetZ = THREE.MathUtils.clamp(
          p.homeAnchor.y + umz * 4.5 + this.ball.pos.z * 0.25,
          -this.dims.halfWidth + 1.5,
          this.dims.halfWidth - 1.5,
        );
        if (!teamHasBall && isChaser) {
          targetX = THREE.MathUtils.lerp(targetX, this.ball.pos.x, 0.72);
          targetZ = THREE.MathUtils.lerp(targetZ, this.ball.pos.z, 0.72);
        }
      } else if (isChaser && (!isHome || !teamHasBall)) {
        // Intercept slightly ahead of rolling/dribbling ball so chasers close down quickly
        targetX = THREE.MathUtils.clamp(
          this.ball.pos.x + this.ball.vel.x * 0.14,
          -this.dims.halfLength + 0.6,
          this.dims.halfLength - 0.6,
        );
        targetZ = THREE.MathUtils.clamp(
          this.ball.pos.z + this.ball.vel.z * 0.14,
          -this.dims.halfWidth + 0.6,
          this.dims.halfWidth - 0.6,
        );
      } else {
        const ballShiftX = this.ball.pos.x * 0.56;
        const ballShiftZ = this.ball.pos.z * 0.34;
        const homePlan = isHome ? getTacticalPlanDef(this.tactics) : null;
        const homeMentality = isHome
          ? getMentalityShift(this.tactics.mentality)
          : null;
        const activePassMode = homePlan
          ? homePlan.passSupport
          : this.aiBehavior.passSupport;
        const activePressMode = homePlan
          ? homePlan.pressing
          : this.aiBehavior.pressing;
        const pushScale =
          homePlan && homeMentality
            ? homePlan.forwardPush * homeMentality.pushMult
            : 1;
        const widthScale = homePlan ? homePlan.widthMult : 1;

        if (teamHasBall) {
          const forwardPush =
            (activePassMode === 'direct'
              ? p.role === 'fwd'
                ? 9.2
                : 6.4
              : activePassMode === 'triangular'
                ? p.role === 'fwd'
                  ? 6.6
                  : 4.8
                : p.role === 'fwd'
                  ? 7.4
                  : 5.0) * pushScale;
          if (activePassMode === 'triangular') {
            const carrierX = carrier ? carrier.pos.x : this.ball.pos.x;
            const carrierZ = carrier ? carrier.pos.z : this.ball.pos.z;
            const triangleSign = p.homeAnchor.y >= 0 ? 1 : -1;
            const laneZ =
              Math.abs(carrierZ - p.homeAnchor.y) < 3.4
                ? carrierZ + Math.sign(-carrierZ || triangleSign) * 4.8 * widthScale
                : p.homeAnchor.y * 0.8 * widthScale + ballShiftZ * 0.4;
            targetX = THREE.MathUtils.clamp(
              THREE.MathUtils.lerp(
                p.homeAnchor.x + ballShiftX,
                carrierX + attackDir * forwardPush,
                0.55,
              ),
              -this.dims.halfLength + 2.2,
              this.dims.halfLength - 2.2,
            );
            targetZ = THREE.MathUtils.clamp(
              laneZ,
              -this.dims.halfWidth + 1.6,
              this.dims.halfWidth - 1.6,
            );
          } else {
            targetX = THREE.MathUtils.clamp(
              p.homeAnchor.x + ballShiftX + attackDir * forwardPush,
              -this.dims.halfLength + 2.2,
              this.dims.halfLength - 2.2,
            );
            targetZ = THREE.MathUtils.clamp(
              p.homeAnchor.y * 0.85 * widthScale +
                (Math.abs(this.ball.pos.z - p.homeAnchor.y) < 3.2
                  ? Math.sign(-this.ball.pos.z || 1) * 4.5 * widthScale
                  : ballShiftZ * 0.45),
              -this.dims.halfWidth + 1.6,
              this.dims.halfWidth - 1.6,
            );
          }
        } else {
          const lineOffset =
            activePressMode === 'tactical_high'
              ? -1.2
              : activePressMode === 'compact'
                ? -4.0
                : -2.4;
          const compactZ = activePressMode === 'compact' ? 0.68 : 0.9;
          targetX = THREE.MathUtils.clamp(
            p.homeAnchor.x * 0.84 + ballShiftX - attackDir * Math.abs(lineOffset),
            -this.dims.halfLength + 2.4,
            this.dims.halfLength - 2.4,
          );
          targetZ = THREE.MathUtils.clamp(
            p.homeAnchor.y * compactZ + ballShiftZ * 0.6,
            -this.dims.halfWidth + 1.6,
            this.dims.halfWidth - 1.6,
          );

          if (this.aiBehavior.zonalMarking && (p.role === 'def' || p.role === 'mid')) {
            let markTarget: PlayerEntity | null = null;
            let bestMarkDist = 7.5;
            for (const opp of this.players) {
              if (opp.team === p.team || opp.role === 'gk') continue;
              const d = Math.hypot(opp.pos.x - targetX, opp.pos.z - targetZ);
              if (d < bestMarkDist) {
                bestMarkDist = d;
                markTarget = opp;
              }
            }
            if (markTarget) {
              targetX = THREE.MathUtils.lerp(
                targetX,
                markTarget.pos.x - attackDir * 1.4,
                0.48,
              );
              targetZ = THREE.MathUtils.lerp(targetZ, markTarget.pos.z, 0.48);
            }
          }
        }
      }

      const homePressTactic =
        isHome && getTacticalPlanDef(this.tactics).pressing === 'tactical_high';
      const pressBoost = isCarrier
        ? 1.12
        : isChaser &&
            (this.aiBehavior.pressing === 'tactical_high' || homePressTactic)
          ? 1.14
          : isChaser || (isHome && pressHeld)
            ? 1.1
            : 0.98;
      const baseAiSpd = (isHome ? 7.6 : 7.55 * dp.awaySpeedScale) * p.pacMult;
      const maxSpd = baseAiSpd * pressBoost;
      this.steerPlayerToward(p, targetX, targetZ, maxSpd, dt, !isChaser || isCarrier);

      const distBall = Math.hypot(
        this.ball.pos.x - p.pos.x,
        this.ball.pos.z - p.pos.z,
      );
      if (this.mode === 'training' && isHome) {
        if (this.ball.carrierIndex === i) {
          this.trainingPassHoldTimer += dt;
          if (this.trainingPassHoldTimer > 0.38) {
            this.trainingPassHoldTimer = 0;
            this.performPass(p, false, 0.32);
            this.activeHomeIndex = 0;
            if (this.trainingDrillStage === 'pass') {
              this.advanceTrainingDrill('shoot');
            }
          }
        }
      } else if (distBall < 1.2 && this.ball.pos.y < 1.25 && p.kickCooldown <= 0) {
        if (isHome) {
          if (!this.isSoloUserLocked()) {
            this.activeHomeIndex = i;
            this.autoSwitchCooldown = 0.45;
          }
        } else if (this.ball.carrierIndex === i) {
          const distToOppGoal = Math.hypot(oppGoalX - p.pos.x, 0 - p.pos.z);
          const aiShootDist =
            dp.awaySpeedScale < 0.85
              ? this.isCompactArenaMode()
                ? 9.2
                : 12.0
              : this.isCompactArenaMode()
                ? 11.8
                : 15.6;
          if (distToOppGoal < aiShootDist) {
            const aimZ =
              (Math.random() - 0.5) * this.dims.goalHalfWidth * dp.shotSpreadScale;
            p.facing = Math.atan2(oppGoalX - p.pos.x, aimZ - p.pos.z);
            this.performShootOrTackle(
              p,
              dp.shotPowerMin + Math.random() * dp.shotPowerSpan,
              Math.random() < dp.shotFinesseChance,
            );
          } else if (
            this.mode !== '1v1' &&
            this.mode !== 'ahmed_vs_zaki' &&
            this.mode !== 'shared_goal' &&
            Math.random() < dp.passProb
          ) {
            this.performPass(p, Math.random() < 0.32, 0.45);
          } else {
            const dribbleAngle = Math.atan2(
              oppGoalX - p.pos.x,
              targetZ - p.pos.z,
            );
            p.facing = this.dampAngle(p.facing, dribbleAngle, 14, dt);
          }
        }
      }
    }
  }

  private advanceTrainingDrill(nextStage: TrainingDrillStage) {
    this.trainingDrillsCompleted += 1;
    this.trainingDrillStage = nextStage;
    this.crowdExcitement = Math.min(1, this.crowdExcitement + 0.45);
    sfx.playPass();
    sfx.playCrowdCheerSwell(0.45);
    this.commentator.trigger('training_drill');

    const spots: [number, number][] = [
      [3.5, 0],
      [7.2, -3.4],
      [9.4, 3.2],
      [1.2, -3.2],
    ];
    const [nx, nz] = spots[this.trainingDrillsCompleted % spots.length];
    this.trainingTargetPos.set(nx, nz);
    if (this.trainingProps) {
      this.trainingProps.targetRing.position.set(nx, 0.032, nz);
      this.trainingProps.targetGlow.position.set(nx, 0.028, nz);
      const showRing = nextStage === 'dribble';
      this.trainingProps.targetRing.visible = showRing;
      this.trainingProps.targetGlow.visible = showRing;
    }
    this.emitHud();
  }

  private updateTrainingDrills(dt: number) {
    if (this.trainingProps) {
      const pulse = 1 + Math.sin(performance.now() * 0.006) * 0.08;
      this.trainingProps.targetRing.scale.setScalar(pulse);
    }
    if (this.trainingDrillStage === 'dribble') {
      const d = Math.hypot(
        this.ball.pos.x - this.trainingTargetPos.x,
        this.ball.pos.z - this.trainingTargetPos.y,
      );
      if (d < 1.55) {
        this.advanceTrainingDrill('pass');
      }
    }
    void dt;
  }

  private updateOpenWorld(dt: number) {
    if (!this.openWorldHub) return;
    const t = performance.now() * 0.003;
    const ahmed = this.players[0];
    let nearest: GameMode | null = null;
    let nearestDist = 2.45;

    for (let i = 0; i < this.openWorldHub.portals.length; i++) {
      const portal = this.openWorldHub.portals[i];
      portal.beaconMesh.rotation.y += dt * 1.8;
      portal.beaconMesh.position.y = 2.65 + Math.sin(t + i) * 0.14;
      portal.ringMesh.scale.setScalar(1 + Math.sin(t * 1.4 + i) * 0.06);

      if (ahmed) {
        const d = Math.hypot(ahmed.pos.x - portal.x, ahmed.pos.z - portal.z);
        if (d < nearestDist) {
          nearestDist = d;
          nearest = portal.mode;
        }
      }
    }

    if (nearest !== this.nearbyPortalMode) {
      this.nearbyPortalMode = nearest;
      this.emitHud();
    }
  }

  private updateReferee(dt: number) {
    const ref = this.referee;
    if (!ref) return;

    // Keep referee in midfield keeping ~6.5m distance from the ball
    const desiredX = THREE.MathUtils.clamp(
      this.ball.pos.x * 0.65 - 3.2,
      -this.dims.halfLength + 4,
      this.dims.halfLength - 4,
    );
    const sideOffset = this.ball.pos.z >= 0 ? -5.8 : 5.8;
    const desiredZ = THREE.MathUtils.clamp(
      this.ball.pos.z * 0.35 + sideOffset,
      -this.dims.halfWidth + 2,
      this.dims.halfWidth - 2,
    );

    const dx = desiredX - ref.pos.x;
    const dz = desiredZ - ref.pos.z;
    const dist = Math.hypot(dx, dz);
    if (dist < 0.4) {
      ref.vel.x = THREE.MathUtils.damp(ref.vel.x, 0, 8, dt);
      ref.vel.z = THREE.MathUtils.damp(ref.vel.z, 0, 8, dt);
    } else {
      const spd = Math.min(5.2, dist * 1.25);
      ref.vel.x = THREE.MathUtils.damp(ref.vel.x, (dx / dist) * spd, 8, dt);
      ref.vel.z = THREE.MathUtils.damp(ref.vel.z, (dz / dist) * spd, 8, dt);
    }

    ref.pos.x += ref.vel.x * dt;
    ref.pos.z += ref.vel.z * dt;

    // Always face toward the ball when jogging/watching play
    const lookBall = Math.atan2(
      this.ball.pos.x - ref.pos.x,
      this.ball.pos.z - ref.pos.z,
    );
    ref.facing = this.dampAngle(ref.facing, lookBall, 9, dt);
  }

  private findClosestChaser(team: 'home' | 'away'): PlayerEntity | null {
    let best: PlayerEntity | null = null;
    let bestD = Infinity;
    for (let i = 0; i < this.players.length; i++) {
      const p = this.players[i];
      if (p.team !== team || p.role === 'gk') continue;
      if (team === 'home' && i === this.activeHomeIndex) continue;
      const d = Math.hypot(
        p.pos.x - this.ball.pos.x,
        p.pos.z - this.ball.pos.z,
      );
      if (d < bestD) {
        bestD = d;
        best = p;
      }
    }
    return best;
  }

  private steerPlayerToward(
    p: PlayerEntity,
    tx: number,
    tz: number,
    maxSpeed: number,
    dt: number,
    avoidPlayers = false,
  ) {
    let dx = tx - p.pos.x;
    let dz = tz - p.pos.z;
    const dist = Math.hypot(dx, dz);

    if (avoidPlayers && dist > 0.45) {
      let sepX = 0;
      let sepZ = 0;
      for (const other of this.players) {
        if (other === p) continue;
        const ox = p.pos.x - other.pos.x;
        const oz = p.pos.z - other.pos.z;
        const od = Math.hypot(ox, oz);
        if (od > 0.001 && od < 1.55) {
          const weight = (1.55 - od) / 1.55;
          sepX += (ox / od) * weight * 2.8;
          sepZ += (oz / od) * weight * 2.8;
        }
      }
      dx += sepX;
      dz += sepZ;
    }

    const effDist = Math.hypot(dx, dz);
    if (dist < 0.25) {
      p.vel.x = THREE.MathUtils.damp(p.vel.x, 0, 10, dt);
      p.vel.z = THREE.MathUtils.damp(p.vel.z, 0, 10, dt);
    } else {
      const sp = dist < 1.35 ? maxSpeed * (dist / 1.35) : maxSpeed;
      const tvx = (dx / (effDist || 1)) * sp;
      const tvz = (dz / (effDist || 1)) * sp;
      const aiInertiaScale = this.aiBehavior.enabled
        ? THREE.MathUtils.clamp(1.06 - (this.aiBehavior.inertia - 0.88) * 3.0, 0.78, 1.15)
        : 1.05;
      const diffScale = p.team === 'away' ? this.getDifficultyProfile().aiSteerScale : 1.05;
      p.vel.x = THREE.MathUtils.damp(p.vel.x, tvx, 12.5 * aiInertiaScale * diffScale, dt);
      p.vel.z = THREE.MathUtils.damp(p.vel.z, tvz, 12.5 * aiInertiaScale * diffScale, dt);
    }

    p.pos.x += p.vel.x * dt;
    p.pos.z += p.vel.z * dt;
    this.clampPlayerToPitch(p);

    if (Math.hypot(p.vel.x, p.vel.z) > 0.5) {
      const ang = Math.atan2(p.vel.x, p.vel.z);
      p.facing = this.dampAngle(p.facing, ang, 12, dt);
    }
  }

  private clampPlayerToPitch(p: PlayerEntity) {
    const margin = 0.34;
    p.pos.x = THREE.MathUtils.clamp(
      p.pos.x,
      -this.dims.halfLength + margin,
      this.dims.halfLength - margin,
    );
    p.pos.z = THREE.MathUtils.clamp(
      p.pos.z,
      -this.dims.halfWidth + margin,
      this.dims.halfWidth - margin,
    );
  }

  private resolvePlayerCollisions() {
    const minDist = 1.04;
    for (let i = 0; i < this.players.length; i++) {
      for (let j = i + 1; j < this.players.length; j++) {
        const a = this.players[i];
        const b = this.players[j];
        const dx = b.pos.x - a.pos.x;
        const dz = b.pos.z - a.pos.z;
        const d = Math.hypot(dx, dz);
        if (d < minDist) {
          const nx = d > 0.0001 ? dx / d : 1;
          const nz = d > 0.0001 ? dz / d : 0;
          const overlap = minDist - d;
          const aIsCarrier = this.ball.carrierIndex === i;
          const bIsCarrier = this.ball.carrierIndex === j;
          const shareA = aIsCarrier && !bIsCarrier ? 0.22 : !aIsCarrier && bIsCarrier ? 0.78 : 0.5;
          const shareB = 1 - shareA;

          a.pos.x -= nx * overlap * shareA;
          a.pos.z -= nz * overlap * shareA;
          b.pos.x += nx * overlap * shareB;
          b.pos.z += nz * overlap * shareB;

          // Damp inward relative velocity along collision normal to stop tunneling/jitter
          const relVx = b.vel.x - a.vel.x;
          const relVz = b.vel.z - a.vel.z;
          const relNormal = relVx * nx + relVz * nz;
          if (relNormal < 0) {
            a.vel.x += nx * relNormal * shareA * 0.7;
            a.vel.z += nz * relNormal * shareA * 0.7;
            b.vel.x -= nx * relNormal * shareB * 0.7;
            b.vel.z -= nz * relNormal * shareB * 0.7;
          }

          this.clampPlayerToPitch(a);
          this.clampPlayerToPitch(b);
        }
      }
    }
  }

  private performShootOrTackle(
    p: PlayerEntity,
    charge: number,
    finesse = false,
  ) {
    const dist = Math.hypot(
      this.ball.pos.x - p.pos.x,
      this.ball.pos.z - p.pos.z,
    );

    if (dist > 2.25 || this.ball.pos.y > 2.2) {
      this.performStandingTackle(p);
      return;
    }

    const oppGoalX =
      this.mode === 'shared_goal'
        ? this.dims.halfLength
        : p.team === 'home'
          ? this.dims.halfLength
          : -this.dims.halfLength;
    const fx = Math.sin(p.facing);
    const fz = Math.cos(p.facing);

    const isHeaderOrVolley = this.ball.pos.y > 0.78;
    if (isHeaderOrVolley) {
      p.jumpTimer = 0.32;
    }

    // Finesse R2 shot aims for the far corner and bends inward with Magnus curl
    const farCornerZ =
      finesse && Math.abs(p.pos.z) > 0.6
        ? -Math.sign(p.pos.z) * this.dims.goalHalfWidth * 0.72
        : -p.pos.z * 0.35;
    const gx = oppGoalX - p.pos.x;
    const gz = farCornerZ - p.pos.z;
    const gLen = Math.hypot(gx, gz) || 1;
    const dotGoal = fx * (gx / gLen) + fz * (gz / gLen);

    let dirX = fx;
    let dirZ = fz;
    if (dotGoal > 0.15) {
      dirX = THREE.MathUtils.lerp(fx, gx / gLen, finesse ? 0.65 : 0.45);
      dirZ = THREE.MathUtils.lerp(fz, gz / gLen, finesse ? 0.65 : 0.45);
      const nLen = Math.hypot(dirX, dirZ) || 1;
      dirX /= nLen;
      dirZ /= nLen;
    }

    const power =
      ((finesse ? 17.2 : 19.2) + charge * (finesse ? 11.5 : 14.5)) * p.shoMult;
    const loft = isHeaderOrVolley
      ? 1.4 + charge * 2.4
      : (finesse ? 3.2 : 2.3) + charge * 5.2;

    this.ball.carrierIndex = null;
    this.ball.vel.set(dirX * power, loft, dirZ * power);
    this.ball.spinZ = finesse
      ? Math.sign(p.pos.z || 1) * 7.5
      : (fz * dirX - fx * dirZ) * 4.5;
    this.ball.lastTouchTeam = p.team;
    this.ball.lastTouchPlayerId = p.id;
    this.ball.lastTouchPlayerName = p.name;
    this.ball.lastTouchPlayerPhoto = p.photoUrl;
    this.ballShotShieldTimer = 0.28;
    this.ballShotShieldTeam = p.team;
    p.kickCooldown = 0.36;
    p.kickAnimTimer = 0.3;
    p.shots += 1;

    this.spawnParticle(
      this.ball.pos.x,
      this.ball.pos.y,
      this.ball.pos.z,
      -dirX * 2,
      1.6,
      -dirZ * 2,
      true,
    );

    if (p.team === 'home') this.stats.homeShots += 1;
    else this.stats.awayShots += 1;

    this.crowdExcitement = Math.min(1, this.crowdExcitement + 0.45);
    sfx.playKick(charge);
    if (charge > 0.38) {
      sfx.playCrowdCheerSwell(0.55);
    }
    if (charge > 0.32 || p.team === 'home') {
      this.commentator.trigger(finesse ? 'finesse_shot' : 'shot', p.name);
    }
  }

  private getPassAimDirection(p: PlayerEntity): { x: number; z: number } {
    if (p === this.players[this.activeHomeIndex]) {
      const move = this.getCombinedMoveInput();
      if (Math.hypot(move.x, move.z) > 0.16) {
        let ax = move.x;
        let az = move.z;
        if (this.cameraMode === 'action') {
          const tx = ax;
          ax = -az;
          az = tx;
        }
        const len = Math.hypot(ax, az) || 1;
        return { x: ax / len, z: az / len };
      }
    }
    return { x: Math.sin(p.facing), z: Math.cos(p.facing) };
  }

  private findPassTarget(
    p: PlayerEntity,
    isThroughBall: boolean,
    charge: number,
  ): PlayerEntity | null {
    let bestMate: PlayerEntity | null = null;
    let bestScore = -Infinity;
    const aim = this.getPassAimDirection(p);
    const fx = aim.x;
    const fz = aim.z;
    const desiredDist = isThroughBall ? 7 + charge * 13 : 4.5 + charge * 12;

    for (const mate of this.players) {
      if (mate === p || mate.team !== p.team) continue;
      if (mate.role === 'gk' && charge < 0.45) continue;
      const dx = mate.pos.x - p.pos.x;
      const dz = mate.pos.z - p.pos.z;
      const dist = Math.hypot(dx, dz);
      if (dist < 1.0) continue;
      const dot = (dx / dist) * fx + (dz / dist) * fz;
      const attackDir = p.team === 'home' ? 1 : -1;
      const forwardBonus = isThroughBall
        ? dx * attackDir > -0.5
          ? 0.95
          : -1.1
        : 0;
      const distFit = -Math.abs(dist - desiredDist) * 0.06;
      const score = dot * 3.15 + forwardBonus + distFit;
      if (score > bestScore) {
        bestScore = score;
        bestMate = mate;
      }
    }
    return bestMate;
  }

  private performPass(p: PlayerEntity, isThroughBall: boolean, charge = 0.35) {
    const bestMate = this.findPassTarget(p, isThroughBall, charge);
    const aim = this.getPassAimDirection(p);
    let dirX = aim.x;
    let dirZ = aim.z;

    if (!bestMate) {
      // Solo modes (1v1 / Shared Goal / Trio Derby): Through performs a crisp forward knock-on,
      // Pass performs a controlled directional touch keeping the ball at your feet!
      p.facing = Math.atan2(dirX, dirZ);
      this.ball.carrierIndex = null;
      const pushSpeed =
        (isThroughBall ? 11.4 + charge * 2.2 : 8.4 + charge * 1.4) * p.driMult;
      this.ball.pos.set(
        p.pos.x + dirX * 0.56,
        this.ball.radius,
        p.pos.z + dirZ * 0.56,
      );
      this.ball.vel.set(dirX * pushSpeed, isThroughBall ? 0.4 : 0.15, dirZ * pushSpeed);
      this.ball.spinZ = 0;
      this.ball.lastTouchTeam = p.team;
      this.ball.lastTouchPlayerId = p.id;
      this.ball.lastTouchPlayerName = p.name;
      this.ball.lastTouchPlayerPhoto = p.photoUrl;
      p.vel.x = dirX * (isThroughBall ? 10.6 : 8.2);
      p.vel.z = dirZ * (isThroughBall ? 10.6 : 8.2);
      p.kickCooldown = 0.14;
      p.stealCooldown = 0.32;
      p.kickAnimTimer = 0.2;
      sfx.playPass();
      return;
    }

    const attackDir = p.team === 'home' ? 1 : -1;
    let targetX = bestMate.pos.x + bestMate.vel.x * 0.18;
    let targetZ = bestMate.pos.z + bestMate.vel.z * 0.18;

    if (isThroughBall) {
      const leadDist = THREE.MathUtils.clamp(1.35 + charge * 2.35, 1.35, 3.8);
      targetX = bestMate.pos.x + attackDir * leadDist + bestMate.vel.x * 0.24;
      targetZ = bestMate.pos.z + bestMate.vel.z * 0.24;
    }

    // Clamp pass target comfortably inside pitch boundaries so passes never sail out
    targetX = THREE.MathUtils.clamp(
      targetX,
      -this.dims.halfLength + 1.4,
      this.dims.halfLength - 1.4,
    );
    targetZ = THREE.MathUtils.clamp(
      targetZ,
      -this.dims.halfWidth + 1.1,
      this.dims.halfWidth - 1.1,
    );

    // Subtle defender-lane avoidance so ground & through passes thread past markers cleanly
    const baseDx = targetX - this.ball.pos.x;
    const baseDz = targetZ - this.ball.pos.z;
    const baseDist = Math.hypot(baseDx, baseDz) || 1;
    const nx = baseDx / baseDist;
    const nz = baseDz / baseDist;
    for (const opp of this.players) {
      if (opp.team === p.team || opp.role === 'gk') continue;
      const ox = opp.pos.x - this.ball.pos.x;
      const oz = opp.pos.z - this.ball.pos.z;
      const proj = ox * nx + oz * nz;
      if (proj > 0.6 && proj < baseDist - 0.6) {
        const perp = -nz * ox + nx * oz;
        if (Math.abs(perp) < 1.15) {
          const shift = (perp >= 0 ? -1 : 1) * (1.25 - Math.abs(perp));
          targetX += -nz * shift;
          targetZ += nx * shift;
        }
      }
    }

    const tx = targetX - this.ball.pos.x;
    const tz = targetZ - this.ball.pos.z;
    const dist = Math.hypot(tx, tz) || 1;
    dirX = tx / dist;
    dirZ = tz / dist;

    // Low, crisp ground/driven pass so the ball never floats over the receiver's head
    const loft = isThroughBall ? 0.28 + charge * 0.36 : 0.18 + charge * 0.22;
    const speed =
      (isThroughBall
        ? THREE.MathUtils.clamp(11.4 + dist * 0.68 + charge * 3.0, 11.8, 22.0)
        : THREE.MathUtils.clamp(10.2 + dist * 0.66 + charge * 2.2, 10.5, 20.5)) *
      p.pasMult;

    if (p.team === 'home' && !this.isSoloUserLocked() && this.mode !== 'training') {
      const idx = this.players.indexOf(bestMate);
      if (idx >= 0) {
        this.passAssistTargetIdx = idx;
        this.passAssistTimer = 1.25;
        this.activeHomeIndex = idx;
        this.autoSwitchCooldown = 0.45;
      }
    }

    p.facing = Math.atan2(dirX, dirZ);
    this.ball.carrierIndex = null;
    this.ball.vel.set(dirX * speed, loft, dirZ * speed);
    this.ball.spinZ = 0;
    this.ball.assistCandidateId = p.id;
    this.ball.assistCandidateTeam = p.team;
    this.ball.lastTouchTeam = p.team;
    this.ball.lastTouchPlayerId = p.id;
    this.ball.lastTouchPlayerName = p.name;
    this.ball.lastTouchPlayerPhoto = p.photoUrl;
    p.kickCooldown = 0.24;
    p.kickAnimTimer = 0.22;
    p.passes += 1;

    if (p.team === 'home') this.stats.homePasses += 1;
    else this.stats.awayPasses += 1;

    sfx.playPass();
    if (isThroughBall && p.team === 'home') {
      this.commentator.trigger('through_pass', p.name);
    }
  }

  private performCross(p: PlayerEntity, charge = 0.5) {
    const oppGoalX =
      p.team === 'home' ? this.dims.halfLength : -this.dims.halfLength;
    let bestMate: PlayerEntity | null = null;
    let bestScore = -Infinity;

    for (const mate of this.players) {
      if (mate === p || mate.team !== p.team || mate.role === 'gk') continue;
      const distToBox = Math.hypot(oppGoalX - mate.pos.x, mate.pos.z);
      const score = -distToBox;
      if (score > bestScore) {
        bestScore = score;
        bestMate = mate;
      }
    }

    let dirX = Math.sin(p.facing);
    let dirZ = Math.cos(p.facing);
    let speed = 15 + charge * 6;
    const loft = 6.4 + charge * 3.8;

    if (bestMate) {
      const tx = bestMate.pos.x + bestMate.vel.x * 0.4 - this.ball.pos.x;
      const tz = bestMate.pos.z + bestMate.vel.z * 0.4 - this.ball.pos.z;
      const dist = Math.hypot(tx, tz) || 1;
      dirX = tx / dist;
      dirZ = tz / dist;
      speed = THREE.MathUtils.clamp(11.5 + dist * 0.55 + charge * 3, 12, 22);

      if (p.team === 'home' && !this.isSoloUserLocked() && this.mode !== 'training') {
        const idx = this.players.indexOf(bestMate);
        if (idx >= 0) {
          this.activeHomeIndex = idx;
          this.autoSwitchCooldown = 0.75;
        }
      }
    }

    this.ball.carrierIndex = null;
    this.ball.vel.set(dirX * speed, loft, dirZ * speed);
    this.ball.spinZ = -Math.sign(p.pos.z || 1) * 3.5;
    this.ball.assistCandidateId = p.id;
    this.ball.assistCandidateTeam = p.team;
    this.ball.lastTouchTeam = p.team;
    this.ball.lastTouchPlayerId = p.id;
    this.ball.lastTouchPlayerName = p.name;
    this.ball.lastTouchPlayerPhoto = p.photoUrl;
    p.kickCooldown = 0.34;
    p.kickAnimTimer = 0.28;
    p.passes += 1;
    if (p.team === 'home') this.stats.homePasses += 1;
    else this.stats.awayPasses += 1;
    sfx.playKick(0.5);
  }

  private performStreetGkBackwardThrow(gk: PlayerEntity) {
    gk.pos.x = Math.min(gk.pos.x, this.dims.halfLength - 0.95);
    // GK turns toward the goal and flings the ball backward over his shoulders into mid-street
    gk.facing = Math.PI / 2;
    gk.throwAnimTimer = 0.65;
    gk.kickAnimTimer = 0;
    gk.kickCooldown = 0.72;
    gk.saves += 1;

    const throwZ = (Math.random() - 0.5) * (this.dims.halfWidth * 1.15);
    const throwSpeedX = -(10.8 + Math.random() * 4.4);
    const throwSpeedY = 7.6 + Math.random() * 2.1;

    this.ball.carrierIndex = null;
    this.ball.pos.set(
      gk.pos.x - 0.35,
      Math.max(1.25, this.ball.pos.y),
      gk.pos.z,
    );
    this.ball.vel.set(throwSpeedX, throwSpeedY, throwZ);
    this.ball.spinZ = 0;
    this.ball.lastTouchTeam = gk.team;
    this.ball.lastTouchPlayerId = gk.id;
    this.ball.lastTouchPlayerName = gk.name;
    this.ball.lastTouchPlayerPhoto = gk.photoUrl;

    this.crowdExcitement = Math.min(1, this.crowdExcitement + 0.52);
    sfx.playPass();
    sfx.playCrowdCheerSwell(0.55);
    this.commentator.trigger('street_gk_throw', gk.name);
  }

  private performClearance(gk: PlayerEntity, attackDir: number) {
    if (this.mode === 'shared_goal') {
      this.performStreetGkBackwardThrow(gk);
      return;
    }
    const clearZ = (Math.random() - 0.5) * this.dims.halfWidth * 0.9;
    const dx = attackDir * 13;
    const dz = clearZ - gk.pos.z;
    const len = Math.hypot(dx, dz) || 1;
    this.ball.carrierIndex = null;
    this.ball.vel.set((dx / len) * 20, 5.6, (dz / len) * 20);
    this.ball.spinZ = 0;
    this.ball.lastTouchTeam = gk.team;
    this.ball.lastTouchPlayerId = gk.id;
    this.ball.lastTouchPlayerName = gk.name;
    this.ball.lastTouchPlayerPhoto = gk.photoUrl;
    gk.kickCooldown = 0.45;
    gk.kickAnimTimer = 0.28;
    gk.saves += 1;
    sfx.playKick(0.75);
  }

  private updateBallPhysics(dt: number, checkGoals: boolean) {
    const b = this.ball;

    if (checkGoals && this.restartPhase === 'none') {
      // Check if existing carrier lost control (high bounce or cooldown)
      if (b.carrierIndex !== null) {
        const carrier = this.players[b.carrierIndex];
        if (!carrier || carrier.kickCooldown > 0 || b.pos.y > 1.25) {
          b.carrierIndex = null;
        }
      }

      for (let idx = 0; idx < this.players.length; idx++) {
        const p = this.players[idx];
        if (p.kickCooldown > 0 || p.stealCooldown > 0) continue;
        // In Open World mode, roaming superstars don't steal the ball from Ahmed
        if (this.mode === 'open_world' && idx !== 0 && p.role !== 'gk') continue;
        const dx = b.pos.x - p.pos.x;
        const dz = b.pos.z - p.pos.z;
        const dist = Math.hypot(dx, dz);
        const receivingFriendlyPass =
          b.carrierIndex === null && b.lastTouchTeam === p.team && p.role !== 'gk';
        const reach =
          p.slideTimer > 0 ? 1.38 : receivingFriendlyPass ? 1.18 : 0.96;
        const maxTrapY = receivingFriendlyPass ? 1.48 : 1.25;

        if (dist < reach && b.pos.y < maxTrapY) {
          // Shot Shield: prevent opposing outfield players from snatching the ball right after a shot kick
          if (
            this.ballShotShieldTimer > 0 &&
            this.ballShotShieldTeam !== null &&
            p.team !== this.ballShotShieldTeam &&
            p.role !== 'gk'
          ) {
            continue;
          }

          if (p.role === 'gk' && b.vel.length() > 9.5 && b.carrierIndex === null) {
            const shotSpeed = b.vel.length();
            if (this.mode === 'shared_goal') {
              this.performStreetGkBackwardThrow(p);
            } else {
              const awayX = p.team === 'home' ? 1 : -1;
              b.carrierIndex = null;
              b.vel.set(
                awayX * 11.5,
                3.5,
                THREE.MathUtils.clamp(dz * 6.5, -7.5, 7.5),
              );
              p.diveTilt = Math.sign(dz || 1) * 0.55;
              p.kickCooldown = 0.32;
              p.saves += 1;
              this.crowdExcitement = Math.min(1, this.crowdExcitement + 0.5);
              sfx.playPass();
              sfx.playCrowdCheerSwell(0.6);
              this.commentator.trigger('save', p.name);
            }
            if (
              shotSpeed > 11.2 &&
              this.saveReplayCooldown <= 0 &&
              !this.isSetPieceMode() &&
              this.mode !== 'open_world' &&
              this.mode !== 'training'
            ) {
              this.pendingSaveReplayTimer = 0.34;
              this.pendingSaveReplayName = p.name;
              this.saveReplayCooldown = 9.0;
            }
          } else if (b.carrierIndex === null || b.carrierIndex !== idx) {
            let stoleBall = false;
            if (b.carrierIndex !== null) {
              const prevCarrier = this.players[b.carrierIndex];
              if (prevCarrier && prevCarrier.team === p.team) {
                continue;
              }
              if (prevCarrier && prevCarrier.team !== p.team) {
                // Shot windup shield: user charging shoot cannot have ball poked mid-kick by non-GK
                if (
                  p.role !== 'gk' &&
                  b.carrierIndex === this.activeHomeIndex &&
                  this.chargeType === 'shoot'
                ) {
                  continue;
                }
                if (prevCarrier.skillTimer > 0 && p.slideTimer <= 0) continue;
                const dp = this.getDifficultyProfile();
                const isTackling = p.slideTimer > 0 || p.kickAnimTimer > 0;
                const stealReach =
                  p.team === 'away' && !isTackling
                    ? dp.aiStealReach
                    : Math.min(0.95, 0.74 * p.defMult);
                if (!isTackling && dist > stealReach) continue;
                if (!isTackling && prevCarrier.stealCooldown > 0) continue;
                prevCarrier.stealCooldown =
                  p.team === 'away' ? dp.stealCooldownOnUser : 0.88;
                prevCarrier.kickCooldown = 0.22;
                stoleBall = true;
              }
            }

            if (p.slideTimer > 0) {
              const fx = Math.sin(p.facing);
              const fz = Math.cos(p.facing);
              b.carrierIndex = null;
              b.vel.set(fx * 11.5, 1.4, fz * 11.5);
              p.kickCooldown = 0.32;
              sfx.playPass();
              if (stoleBall) {
                p.tackles += 1;
                this.crowdExcitement = Math.min(1, this.crowdExcitement + 0.3);
                this.commentator.trigger('tackle', p.name);
              }
            } else {
              b.carrierIndex = idx;
              b.spinZ = 0;
              if (stoleBall) {
                p.tackles += 1;
                b.assistCandidateId = null;
                b.assistCandidateTeam = null;
                if (p.team === 'home') {
                  this.crowdExcitement = Math.min(1, this.crowdExcitement + 0.3);
                  this.commentator.trigger('tackle', p.name);
                }
              }
            }

            if (b.lastTouchTeam !== p.team) {
              b.assistCandidateId = null;
              b.assistCandidateTeam = null;
            }
            b.lastTouchTeam = p.team;
            b.lastTouchPlayerId = p.id;
            b.lastTouchPlayerName = p.name;
            b.lastTouchPlayerPhoto = p.photoUrl;

            if (
              p.team === 'home' &&
              idx !== this.activeHomeIndex &&
              !this.isSoloUserLocked() &&
              this.mode !== 'training'
            ) {
              this.activeHomeIndex = idx;
            }
            if (idx === this.passAssistTargetIdx) {
              this.passAssistTargetIdx = -1;
              this.passAssistTimer = 0;
            }
          }
        }
      }
    }

    // Realistic cushioned first-touch & stride-by-stride close-control dribble
    if (checkGoals && b.carrierIndex !== null) {
      const carrier = this.players[b.carrierIndex];
      if (carrier) {
        const fx = Math.sin(carrier.facing);
        const fz = Math.cos(carrier.facing);
        const speed = Math.hypot(carrier.vel.x, carrier.vel.z);
        const isFinesse =
          b.carrierIndex === this.activeHomeIndex && this.isFinesseHeld();
        const strideKnock =
          speed > 7.8
            ? Math.max(0, Math.sin(carrier.runCycle)) *
              (this.realisticPhysics ? 0.2 : 0.12)
            : 0;
        const dribbleDist =
          (isFinesse ? 0.46 : speed > 7.8 ? 0.72 : 0.54) + strideKnock;
        const footStrafe = Math.sin(carrier.runCycle) * 0.06;
        const targetX = carrier.pos.x + fx * dribbleDist + fz * footStrafe;
        const targetZ = carrier.pos.z + fz * dribbleDist - fx * footStrafe;
        const followRate =
          this.realisticPhysics && this.aiBehavior.firstTouchControl
            ? 21.5
            : 26.0;
        const alpha = 1 - Math.exp(-followRate * dt);
        b.pos.x = THREE.MathUtils.lerp(b.pos.x, targetX, alpha);
        b.pos.z = THREE.MathUtils.lerp(b.pos.z, targetZ, alpha);
        b.pos.y = THREE.MathUtils.damp(b.pos.y, b.radius, 18, dt);
        b.vel.x = carrier.vel.x;
        b.vel.z = carrier.vel.z;
        b.vel.y = 0;
      }
    } else {
      if (b.pos.y > b.radius + 0.12 && Math.abs(b.spinZ) > 0.1) {
        const spdXZ = Math.hypot(b.vel.x, b.vel.z) || 1;
        const perpX = -b.vel.z / spdXZ;
        const perpZ = b.vel.x / spdXZ;
        const magnusFactor = this.realismModApplied ? 2.55 : 2.0;
        b.vel.x += perpX * b.spinZ * dt * magnusFactor;
        b.vel.z += perpZ * b.spinZ * dt * magnusFactor;
        const spinKeep = Math.pow(
          THREE.MathUtils.clamp(this.aiBehavior.ballSpinDecay, 0.9, 0.995),
          dt * 60,
        );
        b.spinZ *= spinKeep;
      }

      const speedTotal = b.vel.length();
      this.trailCooldown = Math.max(0, this.trailCooldown - dt);
      if (speedTotal > 16.5 && this.trailCooldown <= 0) {
        this.trailCooldown = 0.04;
        this.spawnParticle(b.pos.x, b.pos.y, b.pos.z, 0, 0.3, 0, true);
      }

      b.vel.y -= 18.8 * dt;
      b.pos.addScaledVector(b.vel, dt);

      if (b.pos.y <= b.radius) {
        b.pos.y = b.radius;
        if (b.vel.y < -1.35) {
          b.vel.y = -b.vel.y * 0.65;
          b.vel.x *= 0.94;
          b.vel.z *= 0.94;
        } else {
          b.vel.y = 0;
        }
        const friction = Math.exp(-1.62 * dt);
        b.vel.x *= friction;
        b.vel.z *= friction;
      } else {
        const airDrag = Math.exp(-0.22 * dt);
        b.vel.x *= airDrag;
        b.vel.z *= airDrag;
      }
    }

    const hl = this.dims.halfLength;
    const hw = this.dims.halfWidth;
    const gw = this.dims.goalHalfWidth;
    const gh = this.dims.goalHeight;
    const gd = this.dims.goalDepth;

    const postRadius = 0.12;
    const goalEnds = this.mode === 'shared_goal' ? [hl] : [-hl, hl];
    goalEnds.forEach((gx) => {
      [-gw, gw].forEach((gz) => {
        if (b.pos.y <= gh + b.radius) {
          const dx = b.pos.x - gx;
          const dz = b.pos.z - gz;
          const d = Math.hypot(dx, dz);
          const minD = b.radius + postRadius;
          if (d > 0.0001 && d < minD) {
            const nx = dx / d;
            const nz = dz / d;
            b.pos.x = gx + nx * minD;
            b.pos.z = gz + nz * minD;
            const dot = b.vel.x * nx + b.vel.z * nz;
            if (dot < 0) {
              b.vel.x -= 1.8 * dot * nx;
              b.vel.z -= 1.8 * dot * nz;
              sfx.playPostClang();
              this.commentator.trigger('post');
            }
          }
        }
      });
    });

    // Horizontal crossbar collision at y = gh across [-gw, gw]
    goalEnds.forEach((gx) => {
      if (Math.abs(b.pos.z) <= gw + postRadius) {
        const dx = b.pos.x - gx;
        const dy = b.pos.y - gh;
        const d = Math.hypot(dx, dy);
        const minD = b.radius + postRadius;
        if (d > 0.0001 && d < minD) {
          const nx = dx / d;
          const ny = dy / d;
          b.pos.x = gx + nx * minD;
          b.pos.y = gh + ny * minD;
          const dot = b.vel.x * nx + b.vel.y * ny;
          if (dot < 0) {
            b.vel.x -= 1.8 * dot * nx;
            b.vel.y -= 1.8 * dot * ny;
            sfx.playPostClang();
            this.commentator.trigger('post');
          }
        }
      }
    });

    const inGoalMouthZ = Math.abs(b.pos.z) < gw - 0.12;
    const underCrossbar = b.pos.y < gh - 0.08;

    if (checkGoals && this.restartPhase === 'none' && inGoalMouthZ && underCrossbar) {
      if (this.mode === 'shared_goal') {
        if (b.pos.x > hl + 0.26) {
          this.handleGoalScored(b.lastTouchTeam ?? 'home');
        }
      } else if (b.pos.x > hl + 0.26) {
        this.handleGoalScored('home');
      } else if (b.pos.x < -hl - 0.26) {
        this.handleGoalScored('away');
      }
    }

    const useOutOfBoundsRestarts =
      checkGoals &&
      this.restartPhase === 'none' &&
      this.isOutOfBoundsRestartMode();

    if (useOutOfBoundsRestarts) {
      if (Math.abs(b.pos.z) > hw + 0.12) {
        this.triggerOutOfBoundsRestart(
          'kick_in',
          b.pos.x,
          Math.sign(b.pos.z) * hw,
        );
      } else if (
        Math.abs(b.pos.x) > hl + 0.12 &&
        !(inGoalMouthZ && b.pos.y < gh)
      ) {
        const crossedAwayEnd = b.pos.x > 0;
        const kind = crossedAwayEnd
          ? b.lastTouchTeam === 'away'
            ? 'corner'
            : 'goal_kick'
          : b.lastTouchTeam === 'home'
            ? 'corner'
            : 'goal_kick';
        this.triggerOutOfBoundsRestart(
          kind,
          Math.sign(b.pos.x) * hl,
          b.pos.z,
        );
      }
    }

    if (this.restartPhase === 'whistle_delay') {
      b.pos.x = THREE.MathUtils.clamp(b.pos.x, -hl - 1.05, hl + 1.05);
      b.pos.z = THREE.MathUtils.clamp(b.pos.z, -hw - 1.05, hw + 1.05);
    } else {
      if (Math.abs(b.pos.x) > hl) {
        const intoActiveGoal =
          inGoalMouthZ &&
          b.pos.y < gh &&
          (this.mode !== 'shared_goal' || b.pos.x > 0);
        if (intoActiveGoal) {
          if (b.pos.x > hl + gd - b.radius) {
            b.pos.x = hl + gd - b.radius;
            b.vel.x *= -0.25;
          } else if (b.pos.x < -(hl + gd - b.radius)) {
            b.pos.x = -(hl + gd - b.radius);
            b.vel.x *= -0.25;
          }
          if (Math.abs(b.pos.z) > gw - b.radius) {
            b.pos.z = Math.sign(b.pos.z) * (gw - b.radius);
            b.vel.z *= -0.35;
          }
        } else if (!useOutOfBoundsRestarts) {
          b.pos.x = Math.sign(b.pos.x) * (hl - b.radius);
          b.vel.x = -b.vel.x * this.dims.wallRebound;
        }
      }

      if (!useOutOfBoundsRestarts && Math.abs(b.pos.z) > hw - b.radius) {
        b.pos.z = Math.sign(b.pos.z) * (hw - b.radius);
        b.vel.z = -b.vel.z * this.dims.wallRebound;
      }
    }

    this.ballVisual.root.position.copy(b.pos);
    const speedH = Math.hypot(b.vel.x, b.vel.z);
    if (speedH > 0.05) {
      _axis.set(b.vel.z, 0, -b.vel.x).normalize();
      const angle = (speedH * dt) / b.radius;
      _quat.setFromAxisAngle(_axis, angle);
      this.ballVisual.ballMesh.quaternion.premultiply(_quat);
    }

    this.ballVisual.shadowDisc.position.set(b.pos.x, 0.016, b.pos.z);
    const heightFactor = THREE.MathUtils.clamp(1 - b.pos.y / 6, 0.35, 1);
    this.ballVisual.shadowDisc.scale.setScalar(heightFactor);
    (this.ballVisual.shadowDisc.material as THREE.MeshBasicMaterial).opacity =
      0.58 * heightFactor;
  }

  private handleGoalScored(scoringTeam: 'home' | 'away') {
    if (this.phase !== 'playing') return;

    if (this.mode === 'open_world') {
      this.netRippleTimer = 1.05;
      this.netRippleSide = scoringTeam === 'home' ? 'away' : 'home';
      this.crowdExcitement = 0.9;
      sfx.playGoalCheer();
      this.ball.carrierIndex = null;
      this.ball.pos.set(0, this.ball.radius, 0);
      this.ball.vel.set(0, 0, 0);
      this.emitHud();
      return;
    }

    this.resetRestartState();
    this.phase = 'goal';
    this.celebrationDuration = this.mode === 'training' ? 1.85 : 4.15;
    this.goalTimer = this.celebrationDuration;
    this.celebrationElapsed = 0;
    this.celebrationBurstFired = false;
    this.celebrationSkipHudSent = false;
    this.netRippleTimer = 1.45;
    this.netRippleSide =
      this.mode === 'shared_goal'
        ? 'away'
        : scoringTeam === 'home'
          ? 'away'
          : 'home';
    this.chargeType = 'none';
    this.shotCharge = 0;
    this.passAssistTargetIdx = -1;
    this.passAssistTimer = 0;
    this.ball.carrierIndex = null;
    this.crowdExcitement = 1.0;

    if (this.mode === 'training' && scoringTeam === 'home') {
      this.advanceTrainingDrill('dribble');
    }

    let scorerIdx = this.players.findIndex(
      (pl) => pl.id === this.ball.lastTouchPlayerId && pl.team === scoringTeam,
    );
    if (scorerIdx < 0) {
      scorerIdx = this.players.findIndex(
        (pl) => pl.team === scoringTeam && pl.role !== 'gk',
      );
    }
    if (scorerIdx < 0) scorerIdx = 0;

    const scorerEntity = this.players[scorerIdx];
    if (scorerEntity) {
      scorerEntity.goals += 1;
      if (
        this.ball.assistCandidateTeam === scoringTeam &&
        this.ball.assistCandidateId &&
        this.ball.assistCandidateId !== scorerEntity.id
      ) {
        const assister = this.players.find(
          (pl) => pl.id === this.ball.assistCandidateId,
        );
        if (assister) assister.assists += 1;
      }
    }

    for (const pl of this.players) {
      pl.slideTimer = 0;
      pl.kickAnimTimer = 0;
      pl.skillTimer = 0;
      pl.jumpTimer = 0;
      pl.diveTilt = 0;
    }

    this.celebrationScorerIdx = scorerIdx;
    this.goalReplayDone = false;
    this.pendingSaveReplayTimer = 0;
    const scorerName = scorerEntity?.name ?? '';
    const stylesAll: CelebrationStyle[] = [
      'siuuu',
      'knee_slide',
      'airplane',
      'team_salute',
    ];
    if (/Ronaldo|Ahmed|Ibrahim/i.test(scorerName)) {
      const pool: CelebrationStyle[] = ['siuuu', 'knee_slide', 'team_salute'];
      this.celebrationStyle = pool[Math.floor(Math.random() * pool.length)];
    } else if (/Messi|Neymar/i.test(scorerName)) {
      const pool: CelebrationStyle[] = ['airplane', 'team_salute', 'knee_slide'];
      this.celebrationStyle = pool[Math.floor(Math.random() * pool.length)];
    } else {
      this.celebrationStyle =
        stylesAll[Math.floor(Math.random() * stylesAll.length)];
    }

    const goalSign =
      this.mode === 'shared_goal' ? 1 : scoringTeam === 'home' ? 1 : -1;
    const scorerZ = scorerEntity ? scorerEntity.pos.z : 0;
    const sideSign = scorerZ >= 0 ? 1 : -1;
    this.celebrationCameraSide = sideSign;
    this.celebrationTarget.set(
      goalSign * (this.dims.halfLength - 2.6),
      0,
      sideSign * Math.max(2.6, this.dims.halfWidth - 2.3),
    );
    this.spawnConfettiBurst(goalSign * (this.dims.halfLength - 0.5), 2.3, 0, 16);
    this.spawnConfettiBurst(
      this.celebrationTarget.x,
      2.7,
      this.celebrationTarget.z,
      14,
    );

    if (scoringTeam === 'home') {
      this.homeScore += 1;
      const homeDefaultName = DERBY_STAR_META[this.derbyHomePlayer].name;
      const homeDefaultPhoto = DERBY_STAR_META[this.derbyHomePlayer].photo;
      this.lastScorerName =
        this.ball.lastTouchTeam === 'home'
          ? this.ball.lastTouchPlayerName
          : this.mode === 'ahmed_vs_zaki'
            ? homeDefaultName
            : 'Ahmed Hany';
      this.lastScorerPhoto =
        this.ball.lastTouchTeam === 'home'
          ? this.ball.lastTouchPlayerPhoto
          : this.mode === 'ahmed_vs_zaki'
            ? homeDefaultPhoto
            : GAME_ASSETS.players.ahmed;
    } else {
      this.awayScore += 1;
      const awayDefaultName =
        this.mode === 'shared_goal'
          ? this.awayDisplayName
          : this.mode === 'ahmed_vs_zaki'
            ? DERBY_STAR_META[this.derbyAwayPlayer].name
            : 'Dembélé';
      this.lastScorerName =
        this.ball.lastTouchTeam === 'away'
          ? this.ball.lastTouchPlayerName
          : awayDefaultName;
      this.lastScorerPhoto =
        this.ball.lastTouchTeam === 'away'
          ? this.ball.lastTouchPlayerPhoto
          : this.mode === 'ahmed_vs_zaki' || this.mode === 'shared_goal'
            ? null
            : GAME_ASSETS.players.dembele;
    }
    this.lastScorerTeam = scoringTeam;

    sfx.playWhistle(false);
    sfx.playGoalCheer();
    this.commentator.trigger(
      scoringTeam === 'home' ? 'goal_home' : 'goal_away',
      this.lastScorerName,
    );
    this.emitHud();
  }

  private finishGoalCelebrationPhase() {
    this.netRippleSide = null;
    this.clearConfetti();
    if (
      !this.goalReplayDone &&
      !this.isSetPieceMode() &&
      this.mode !== 'open_world' &&
      this.mode !== 'training' &&
      this.replayCount >= 28
    ) {
      this.goalReplayDone = true;
      this.startReplay('goal', this.lastScorerName);
      return;
    }
    this.proceedAfterGoalAndReplay();
  }

  private proceedAfterGoalAndReplay() {
    if (Math.abs(this.camera.fov - 44) > 0.05) {
      this.camera.fov = 44;
      this.camera.updateProjectionMatrix();
    }
    if (this.goldenGoalActive) {
      this.handlePostMatchComplete();
      return;
    }
    this.resetPositions();
    this.resetReplayBuffer();
    this.phase = 'countdown';
    this.countdownTimer = this.mode === 'training' ? 0.65 : 1.35;
    this.emitHud();
  }

  private updateGoalCelebration(simDt: number, dt: number) {
    const scorer = this.players[this.celebrationScorerIdx];
    const t = this.celebrationElapsed;
    const sprintEnd = this.mode === 'training' ? 0.62 : 1.05;
    const hl = this.dims.halfLength - 0.85;
    const hw = this.dims.halfWidth - 0.85;
    let huddleIdx = 0;

    for (let i = 0; i < this.players.length; i++) {
      const p = this.players[i];
      p.visual.selectionRing.visible = false;
      p.visual.aimArrow.visible = false;
      p.visual.overheadCursor.visible = false;
      p.visual.overheadNameSprite.visible = false;
      p.visual.nextSwitchCursor.visible = false;
      p.visual.powerBarGroup.visible = false;
      p.visual.teammateRing.visible = false;

      if (i === this.celebrationScorerIdx && scorer) {
        if (t < sprintEnd) {
          this.steerPlayerToward(
            p,
            this.celebrationTarget.x,
            this.celebrationTarget.z,
            7.6,
            simDt,
          );
          p.pos.x = THREE.MathUtils.clamp(p.pos.x + p.vel.x * simDt, -hl, hl);
          p.pos.z = THREE.MathUtils.clamp(p.pos.z + p.vel.z * simDt, -hw, hw);
          const speed = Math.hypot(p.vel.x, p.vel.z);
          p.runCycle += dt * (5.2 + speed * 1.1);
          const s = Math.sin(p.runCycle);
          const c = Math.cos(p.runCycle);
          p.visual.leftLeg.rotation.set(s * 0.78, 0, 0);
          p.visual.rightLeg.rotation.set(-s * 0.78, 0, 0);
          p.visual.leftKnee.rotation.x = 0.25 + Math.max(0, s) * 0.75;
          p.visual.rightKnee.rotation.x = 0.25 + Math.max(0, -s) * 0.75;
          p.visual.bodyGroup.position.y = Math.abs(c) * 0.055;
          p.visual.bodyGroup.rotation.x = 0.16;

          if (this.celebrationStyle === 'airplane') {
            p.diveTilt = Math.sin(t * 5.2) * 0.28;
            p.visual.leftArm.rotation.set(-0.15, 0, -1.36);
            p.visual.rightArm.rotation.set(-0.15, 0, 1.36);
            p.visual.leftElbow.rotation.x = -0.15;
            p.visual.rightElbow.rotation.x = -0.15;
          } else {
            p.diveTilt = 0;
            p.visual.leftArm.rotation.set(-1.9 + s * 0.25, 0, -0.35);
            p.visual.rightArm.rotation.set(-1.9 - s * 0.25, 0, 0.35);
            p.visual.leftElbow.rotation.x = -0.55;
            p.visual.rightElbow.rotation.x = -0.55;
          }
        } else {
          const ct = t - sprintEnd;
          if (this.celebrationStyle === 'siuuu') {
            p.vel.multiplyScalar(Math.exp(-6 * simDt));
            p.pos.x = THREE.MathUtils.clamp(p.pos.x + p.vel.x * simDt, -hl, hl);
            p.pos.z = THREE.MathUtils.clamp(p.pos.z + p.vel.z * simDt, -hw, hw);
            if (ct < 0.62) {
              const jumpPhase = ct / 0.62;
              p.facing += dt * 10.2;
              p.diveTilt = 0;
              p.visual.bodyGroup.position.y = Math.sin(jumpPhase * Math.PI) * 0.85;
              p.visual.bodyGroup.rotation.x = -0.08;
              p.visual.leftLeg.rotation.set(-0.25, 0, -0.08);
              p.visual.rightLeg.rotation.set(-0.25, 0, 0.08);
              p.visual.leftKnee.rotation.x = 0.65;
              p.visual.rightKnee.rotation.x = 0.65;
              p.visual.leftArm.rotation.set(-2.35, 0, -0.42);
              p.visual.rightArm.rotation.set(-2.35, 0, 0.42);
              p.visual.leftElbow.rotation.x = -0.4;
              p.visual.rightElbow.rotation.x = -0.4;
            } else {
              if (!this.celebrationBurstFired) {
                this.celebrationBurstFired = true;
                this.spawnConfettiBurst(p.pos.x, 1.9, p.pos.z, 10);
              }
              const toCam = Math.atan2(
                this.camPos.x - p.pos.x,
                this.camPos.z - p.pos.z,
              );
              p.facing = this.dampAngle(p.facing, toCam, 10, dt);
              p.diveTilt = 0;
              p.visual.bodyGroup.position.y = THREE.MathUtils.damp(
                p.visual.bodyGroup.position.y,
                0,
                16,
                dt,
              );
              p.visual.bodyGroup.rotation.x = THREE.MathUtils.damp(
                p.visual.bodyGroup.rotation.x,
                -0.14,
                12,
                dt,
              );
              p.visual.leftLeg.rotation.set(-0.08, 0, -0.26);
              p.visual.rightLeg.rotation.set(-0.08, 0, 0.26);
              p.visual.leftKnee.rotation.x = 0.16;
              p.visual.rightKnee.rotation.x = 0.16;
              p.visual.leftArm.rotation.set(0.28, 0, -0.82);
              p.visual.rightArm.rotation.set(0.28, 0, 0.82);
              p.visual.leftElbow.rotation.x = -0.22;
              p.visual.rightElbow.rotation.x = -0.22;
            }
          } else if (this.celebrationStyle === 'knee_slide') {
            if (ct < 1.35) {
              p.vel.multiplyScalar(Math.exp(-1.55 * simDt));
              p.pos.x = THREE.MathUtils.clamp(p.pos.x + p.vel.x * simDt, -hl, hl);
              p.pos.z = THREE.MathUtils.clamp(p.pos.z + p.vel.z * simDt, -hw, hw);
              p.diveTilt = 0;
              p.visual.bodyGroup.position.y = -0.1;
              p.visual.bodyGroup.rotation.x = -0.14;
              p.visual.leftLeg.rotation.set(-0.48, 0, -0.06);
              p.visual.rightLeg.rotation.set(-0.4, 0, 0.06);
              p.visual.leftKnee.rotation.x = 1.18;
              p.visual.rightKnee.rotation.x = 1.18;
              p.visual.leftArm.rotation.set(
                -2.15 + Math.sin(ct * 11) * 0.25,
                0,
                -0.38,
              );
              p.visual.rightArm.rotation.set(
                -2.15 - Math.sin(ct * 11) * 0.25,
                0,
                0.38,
              );
              p.visual.leftElbow.rotation.x = -0.85;
              p.visual.rightElbow.rotation.x = -0.85;
              if (Math.random() < 0.35) {
                this.spawnParticle(
                  p.pos.x - Math.sin(p.facing) * 0.35,
                  0.08,
                  p.pos.z - Math.cos(p.facing) * 0.35,
                  -p.vel.x * 0.25,
                  1.1,
                  -p.vel.z * 0.25,
                  false,
                );
              }
            } else {
              p.vel.multiplyScalar(Math.exp(-6 * simDt));
              const toCam = Math.atan2(
                this.camPos.x - p.pos.x,
                this.camPos.z - p.pos.z,
              );
              p.facing = this.dampAngle(p.facing, toCam, 8, dt);
              p.visual.bodyGroup.position.y =
                Math.abs(Math.sin((ct - 1.35) * 4.8)) * 0.28;
              p.visual.bodyGroup.rotation.x = -0.06;
              p.visual.leftLeg.rotation.set(-0.08, 0, -0.1);
              p.visual.rightLeg.rotation.set(0.08, 0, 0.1);
              p.visual.leftKnee.rotation.x = 0.22;
              p.visual.rightKnee.rotation.x = 0.22;
              p.visual.leftArm.rotation.set(-2.45, 0, -0.45);
              p.visual.rightArm.rotation.set(-2.45, 0, 0.45);
              p.visual.leftElbow.rotation.x = -0.35;
              p.visual.rightElbow.rotation.x = -0.35;
            }
          } else if (this.celebrationStyle === 'airplane') {
            p.facing += dt * 1.45;
            const glideSpd = 5.2;
            p.vel.set(Math.sin(p.facing) * glideSpd, 0, Math.cos(p.facing) * glideSpd);
            p.pos.x = THREE.MathUtils.clamp(p.pos.x + p.vel.x * simDt, -hl, hl);
            p.pos.z = THREE.MathUtils.clamp(p.pos.z + p.vel.z * simDt, -hw, hw);
            p.runCycle += dt * 10.5;
            const s = Math.sin(p.runCycle);
            const c = Math.cos(p.runCycle);
            p.diveTilt = Math.sin(ct * 4.5) * 0.34;
            p.visual.bodyGroup.position.y = Math.abs(c) * 0.05;
            p.visual.bodyGroup.rotation.x = 0.16;
            p.visual.leftLeg.rotation.set(s * 0.65, 0, 0);
            p.visual.rightLeg.rotation.set(-s * 0.65, 0, 0);
            p.visual.leftKnee.rotation.x = 0.25 + Math.max(0, s) * 0.6;
            p.visual.rightKnee.rotation.x = 0.25 + Math.max(0, -s) * 0.6;
            p.visual.leftArm.rotation.set(-0.1, 0, -1.42);
            p.visual.rightArm.rotation.set(-0.1, 0, 1.42);
            p.visual.leftElbow.rotation.x = -0.12;
            p.visual.rightElbow.rotation.x = -0.12;
          } else {
            // team_salute
            p.vel.multiplyScalar(Math.exp(-6 * simDt));
            const toCam = Math.atan2(
              this.camPos.x - p.pos.x,
              this.camPos.z - p.pos.z,
            );
            p.facing = this.dampAngle(p.facing, toCam, 9, dt);
            p.diveTilt = 0;
            p.visual.bodyGroup.position.y = Math.abs(Math.sin(ct * 4.6)) * 0.34;
            p.visual.bodyGroup.rotation.x = -0.08;
            p.visual.leftLeg.rotation.set(-0.08, 0, -0.12);
            p.visual.rightLeg.rotation.set(0.08, 0, 0.12);
            p.visual.leftKnee.rotation.x = 0.24;
            p.visual.rightKnee.rotation.x = 0.24;
            p.visual.leftArm.rotation.set(
              -2.55 + Math.sin(ct * 7) * 0.22,
              0,
              -0.48,
            );
            p.visual.rightArm.rotation.set(
              -2.55 - Math.sin(ct * 7) * 0.22,
              0,
              0.48,
            );
            p.visual.leftElbow.rotation.x = -0.28;
            p.visual.rightElbow.rotation.x = -0.28;
          }
        }
      } else if (scorer && p.team === scorer.team && p.role !== 'gk') {
        // Teammates sprint to join scorer & cheer!
        huddleIdx += 1;
        const angle = huddleIdx * 1.35 + 0.6;
        const tx = THREE.MathUtils.clamp(
          scorer.pos.x + Math.cos(angle) * 2.25,
          -hl,
          hl,
        );
        const tz = THREE.MathUtils.clamp(
          scorer.pos.z + Math.sin(angle) * 2.25,
          -hw,
          hw,
        );
        const dist = Math.hypot(tx - p.pos.x, tz - p.pos.z);
        if (dist > 0.7) {
          this.steerPlayerToward(p, tx, tz, 6.4, simDt);
          p.pos.x = THREE.MathUtils.clamp(p.pos.x + p.vel.x * simDt, -hl, hl);
          p.pos.z = THREE.MathUtils.clamp(p.pos.z + p.vel.z * simDt, -hw, hw);
          const speed = Math.hypot(p.vel.x, p.vel.z);
          p.runCycle += dt * (4.6 + speed);
          const s = Math.sin(p.runCycle);
          p.visual.leftLeg.rotation.set(s * 0.68, 0, 0);
          p.visual.rightLeg.rotation.set(-s * 0.68, 0, 0);
          p.visual.leftKnee.rotation.x = 0.22 + Math.max(0, s) * 0.6;
          p.visual.rightKnee.rotation.x = 0.22 + Math.max(0, -s) * 0.6;
          p.visual.bodyGroup.position.y = Math.abs(Math.cos(p.runCycle)) * 0.04;
          p.visual.bodyGroup.rotation.x = 0.12;
          p.visual.leftArm.rotation.set(-1.95, 0, -0.35);
          p.visual.rightArm.rotation.set(-1.95, 0, 0.35);
        } else {
          p.vel.multiplyScalar(Math.exp(-8 * simDt));
          const faceScorer = Math.atan2(
            scorer.pos.x - p.pos.x,
            scorer.pos.z - p.pos.z,
          );
          p.facing = this.dampAngle(p.facing, faceScorer, 9, dt);
          const hop = Math.abs(Math.sin(t * 5.6 + huddleIdx)) * 0.28;
          p.visual.bodyGroup.position.y = hop;
          p.visual.bodyGroup.rotation.x = -0.06;
          p.visual.leftLeg.rotation.set(-0.06, 0, -0.08);
          p.visual.rightLeg.rotation.set(0.06, 0, 0.08);
          p.visual.leftArm.rotation.set(
            -2.4 + Math.sin(t * 9 + huddleIdx) * 0.25,
            0,
            -0.42,
          );
          p.visual.rightArm.rotation.set(
            -2.4 - Math.sin(t * 9 + huddleIdx) * 0.25,
            0,
            0.42,
          );
        }
        p.visual.leftElbow.rotation.x = -0.35;
        p.visual.rightElbow.rotation.x = -0.35;
      } else if (scorer && p.team === scorer.team && p.role === 'gk') {
        // Scoring GK cheers in his box
        p.vel.multiplyScalar(Math.exp(-8 * simDt));
        p.visual.bodyGroup.position.y = Math.abs(Math.sin(t * 5.0)) * 0.22;
        p.visual.bodyGroup.rotation.x = -0.05;
        p.visual.leftArm.rotation.set(-2.35, 0, -0.4);
        p.visual.rightArm.rotation.set(-2.35, 0, 0.4);
        p.visual.leftElbow.rotation.x = -0.45;
        p.visual.rightElbow.rotation.x = -0.45;
      } else {
        // Conceding opponents slump slightly
        p.vel.multiplyScalar(Math.exp(-6 * simDt));
        p.diveTilt = THREE.MathUtils.damp(p.diveTilt, 0, 10, dt);
        p.visual.bodyGroup.position.y = THREE.MathUtils.damp(
          p.visual.bodyGroup.position.y,
          0,
          10,
          dt,
        );
        p.visual.bodyGroup.rotation.x = THREE.MathUtils.damp(
          p.visual.bodyGroup.rotation.x,
          0.22,
          8,
          dt,
        );
        p.visual.leftLeg.rotation.set(-0.04, 0, 0);
        p.visual.rightLeg.rotation.set(0.04, 0, 0);
        p.visual.leftKnee.rotation.x = 0.16;
        p.visual.rightKnee.rotation.x = 0.16;
        p.visual.leftArm.rotation.set(0.12, 0, -0.14);
        p.visual.rightArm.rotation.set(0.12, 0, 0.14);
        p.visual.leftElbow.rotation.x = -0.32;
        p.visual.rightElbow.rotation.x = -0.32;
      }

      p.visual.root.position.copy(p.pos);
      p.visual.root.rotation.y = p.facing;
      p.visual.bodyGroup.rotation.z = p.diveTilt;
    }
  }

  private animatePlayersVisuals(dt: number) {
    const pressHeld = this.isTeamPressHeld();
    const nextSwitchIdx =
      this.phase === 'playing' ? this.findNextSwitchIndex() : -1;
    const nowBob = performance.now() * 0.0055;

    for (let i = 0; i < this.players.length; i++) {
      const p = this.players[i];
      p.visual.root.position.copy(p.pos);
      p.visual.root.rotation.y = p.facing + p.skillSpinRemaining;
      p.visual.bodyGroup.rotation.z = p.diveTilt;

      if (p.slideTimer > 0) {
        p.visual.bodyGroup.rotation.x = THREE.MathUtils.damp(
          p.visual.bodyGroup.rotation.x,
          -0.88,
          16,
          dt,
        );
        p.visual.bodyGroup.position.y = 0.44;
        p.visual.rightLeg.rotation.x = -0.72;
        p.visual.rightKnee.rotation.x = 0.14;
        p.visual.leftLeg.rotation.x = 0.12;
        p.visual.leftKnee.rotation.x = 0.68;
        p.visual.leftArm.rotation.x = 0.45;
        p.visual.rightArm.rotation.x = -0.55;
        p.visual.leftElbow.rotation.x = -0.65;
        p.visual.rightElbow.rotation.x = -0.65;
      } else {
        const jumpHeight =
          p.jumpTimer > 0 ? Math.sin((p.jumpTimer / 0.32) * Math.PI) * 0.55 : 0;
        const tiltLift = Math.abs(Math.sin(p.diveTilt)) * 0.26;

        const speed = Math.hypot(p.vel.x, p.vel.z);
        const targetLean = speed > 0.35 ? Math.min(0.24, 0.08 + speed * 0.013) : 0.05;
        p.visual.bodyGroup.rotation.x = THREE.MathUtils.damp(
          p.visual.bodyGroup.rotation.x,
          targetLean,
          12,
          dt,
        );

        if (speed > 0.35) {
          p.runCycle += dt * (4.6 + speed * 1.12);
          const amp = Math.min(0.84, speed * 0.088);
          const s = Math.sin(p.runCycle);
          const c = Math.cos(p.runCycle);

          // Hip swing: negative X swings leg forward (+Z), positive X pushes back (-Z)
          p.visual.leftLeg.rotation.set(s * amp, 0, 0);
          p.visual.rightLeg.rotation.set(-s * amp, 0, 0);

          // Knee flexion: flex back (+X) during rear push-off/recovery, slight bend on front strike
          p.visual.leftKnee.rotation.x =
            0.22 + Math.max(0, s) * 0.72 + Math.max(0, -c) * 0.36;
          p.visual.rightKnee.rotation.x =
            0.22 + Math.max(0, -s) * 0.72 + Math.max(0, c) * 0.36;

          // Counter-arm swing with bent athletic elbows
          p.visual.leftArm.rotation.set(-s * amp * 0.78, 0, -0.14);
          p.visual.rightArm.rotation.set(s * amp * 0.78, 0, 0.14);
          p.visual.leftElbow.rotation.x = -0.92 - Math.max(0, s) * 0.34;
          p.visual.rightElbow.rotation.x = -0.92 - Math.max(0, -s) * 0.34;

          p.visual.bodyGroup.position.y =
            Math.abs(c) * 0.052 + jumpHeight + tiltLift;
        } else {
          p.visual.leftLeg.rotation.z = 0;
          p.visual.rightLeg.rotation.z = 0;
          p.visual.leftArm.rotation.z = -0.14;
          p.visual.rightArm.rotation.z = 0.14;
          p.visual.leftLeg.rotation.x = THREE.MathUtils.damp(
            p.visual.leftLeg.rotation.x,
            -0.06,
            12,
            dt,
          );
          p.visual.rightLeg.rotation.x = THREE.MathUtils.damp(
            p.visual.rightLeg.rotation.x,
            0.06,
            12,
            dt,
          );
          p.visual.leftKnee.rotation.x = THREE.MathUtils.damp(
            p.visual.leftKnee.rotation.x,
            0.14,
            12,
            dt,
          );
          p.visual.rightKnee.rotation.x = THREE.MathUtils.damp(
            p.visual.rightKnee.rotation.x,
            0.14,
            12,
            dt,
          );
          p.visual.leftArm.rotation.x = THREE.MathUtils.damp(
            p.visual.leftArm.rotation.x,
            0.06,
            12,
            dt,
          );
          p.visual.rightArm.rotation.x = THREE.MathUtils.damp(
            p.visual.rightArm.rotation.x,
            -0.06,
            12,
            dt,
          );
          p.visual.leftElbow.rotation.x = THREE.MathUtils.damp(
            p.visual.leftElbow.rotation.x,
            -0.52,
            12,
            dt,
          );
          p.visual.rightElbow.rotation.x = THREE.MathUtils.damp(
            p.visual.rightElbow.rotation.x,
            -0.52,
            12,
            dt,
          );
          p.visual.bodyGroup.position.y =
            THREE.MathUtils.damp(p.visual.bodyGroup.position.y, 0, 12, dt) +
            jumpHeight +
            tiltLift;
        }
      }

      if (p.throwAnimTimer > 0 && p.slideTimer <= 0) {
        const tNorm = 1 - Math.min(1, p.throwAnimTimer / 0.65);
        // Overhead backward sling behind goalkeeper's back
        const sling = Math.sin(Math.min(1, tNorm * 1.35) * Math.PI * 0.5);
        p.visual.bodyGroup.rotation.x = -0.28 * sling;
        p.visual.leftArm.rotation.set(-0.45 - sling * 2.45, 0, -0.24);
        p.visual.rightArm.rotation.set(-0.45 - sling * 2.45, 0, 0.24);
        p.visual.leftElbow.rotation.x = -0.25;
        p.visual.rightElbow.rotation.x = -0.25;
      } else if (p.kickAnimTimer > 0 && p.slideTimer <= 0) {
        const kNorm = 1 - Math.min(1, p.kickAnimTimer / 0.32);
        const kSwing = Math.sin(kNorm * Math.PI * 1.15);
        p.visual.rightLeg.rotation.x = -kSwing * 0.96;
        p.visual.rightKnee.rotation.x = kSwing > 0 ? 0.16 : 0.72;
        p.visual.leftArm.rotation.x = -0.65;
        p.visual.leftElbow.rotation.x = -1.1;
      }

      const hideOverheadForSetPiece = this.isSetPieceMode();
      const isActive = i === this.activeHomeIndex && this.phase !== 'menu';
      p.visual.selectionRing.visible = isActive;
      p.visual.aimArrow.visible = isActive && !hideOverheadForSetPiece;
      p.visual.overheadCursor.visible = isActive && !hideOverheadForSetPiece;
      p.visual.overheadNameSprite.visible = isActive && !hideOverheadForSetPiece;
      if (isActive && !hideOverheadForSetPiece) {
        const bob = Math.sin(nowBob) * 0.05;
        p.visual.overheadCursor.position.y = 2.12 + bob;
        p.visual.overheadCursor.rotation.y += dt * 1.8;
        p.visual.overheadNameSprite.position.y = 2.54 + bob;
      }

      const isNextSwitch =
        !hideOverheadForSetPiece && i === nextSwitchIdx && !isActive;
      p.visual.nextSwitchCursor.visible = isNextSwitch;
      if (isNextSwitch) {
        p.visual.nextSwitchCursor.position.y =
          2.08 + Math.sin(nowBob + 1.5) * 0.04;
      }

      // PES Floating On-Pitch Power Gauge
      const showGauge =
        isActive &&
        !hideOverheadForSetPiece &&
        this.chargeType !== 'none' &&
        this.shotCharge > 0.02;
      p.visual.powerBarGroup.visible = showGauge;
      if (showGauge) {
        p.visual.powerBarFill.scale.x = Math.max(0.05, this.shotCharge);
        if (this.chargeType === 'pass' || this.chargeType === 'through') {
          p.visual.powerBarMat.color.set(
            this.chargeType === 'through' ? '#38bdf8' : '#22c55e',
          );
        } else if (this.chargeType === 'cross') {
          p.visual.powerBarMat.color.set('#a855f7');
        } else {
          p.visual.powerBarMat.color.set(
            this.shotCharge > 0.72
              ? '#ef4444'
              : this.isFinesseHeld()
                ? '#38bdf8'
                : '#f59e0b',
          );
        }
      }

      const userTeamVisual = this.isOnlineMatch ? this.onlineSide : 'home';
      p.visual.teammateRing.visible =
        !isActive &&
        p.team === userTeamVisual &&
        p.role !== 'gk' &&
        this.phase === 'playing' &&
        (pressHeld || this.controlStyle === 'squad_sync');
    }

    if (this.referee) {
      const ref = this.referee;
      ref.visual.root.position.copy(ref.pos);
      ref.visual.root.rotation.y = ref.facing;
      const spd = Math.hypot(ref.vel.x, ref.vel.z);
      ref.visual.bodyGroup.rotation.x = THREE.MathUtils.damp(
        ref.visual.bodyGroup.rotation.x,
        spd > 0.35 ? 0.12 : 0.04,
        10,
        dt,
      );
      if (spd > 0.35) {
        ref.runCycle += dt * (4.4 + spd * 1.1);
        const s = Math.sin(ref.runCycle);
        const amp = Math.min(0.68, spd * 0.085);
        ref.visual.leftLeg.rotation.x = s * amp;
        ref.visual.rightLeg.rotation.x = -s * amp;
        ref.visual.leftKnee.rotation.x = 0.18 + Math.max(0, s) * 0.65;
        ref.visual.rightKnee.rotation.x = 0.18 + Math.max(0, -s) * 0.65;
        ref.visual.leftArm.rotation.x = -s * amp * 0.75;
        ref.visual.rightArm.rotation.x = s * amp * 0.75;
        ref.visual.leftElbow.rotation.x = -0.85;
        ref.visual.rightElbow.rotation.x = -0.85;
        ref.visual.bodyGroup.position.y = Math.abs(Math.cos(ref.runCycle)) * 0.042;
      } else {
        ref.visual.leftLeg.rotation.x = THREE.MathUtils.damp(ref.visual.leftLeg.rotation.x, 0, 12, dt);
        ref.visual.rightLeg.rotation.x = THREE.MathUtils.damp(ref.visual.rightLeg.rotation.x, 0, 12, dt);
        ref.visual.leftKnee.rotation.x = THREE.MathUtils.damp(ref.visual.leftKnee.rotation.x, 0.12, 12, dt);
        ref.visual.rightKnee.rotation.x = THREE.MathUtils.damp(ref.visual.rightKnee.rotation.x, 0.12, 12, dt);
        ref.visual.leftArm.rotation.x = THREE.MathUtils.damp(ref.visual.leftArm.rotation.x, 0, 12, dt);
        ref.visual.rightArm.rotation.x = THREE.MathUtils.damp(ref.visual.rightArm.rotation.x, 0, 12, dt);
        ref.visual.leftElbow.rotation.x = THREE.MathUtils.damp(ref.visual.leftElbow.rotation.x, -0.45, 12, dt);
        ref.visual.rightElbow.rotation.x = THREE.MathUtils.damp(ref.visual.rightElbow.rotation.x, -0.45, 12, dt);
        ref.visual.bodyGroup.position.y = THREE.MathUtils.damp(ref.visual.bodyGroup.position.y, 0, 12, dt);
      }
    }
  }

  private animateFlags(dt: number) {
    if (!this.stadium) return;
    const t = performance.now() * 0.004;
    for (let i = 0; i < this.stadium.cornerFlags.length; i++) {
      this.stadium.cornerFlags[i].rotation.y = Math.sin(t + i) * 0.28;
    }
    void dt;
  }

  private animateCrowd(dt: number, celebrating: boolean) {
    if (!this.stadium) return;
    this.crowdAnimAccum += dt;
    const minInterval = celebrating ? 0.016 : 0.036;
    if (this.crowdAnimAccum >= minInterval) {
      this.crowdAnimAccum = 0;
      const t = performance.now() * 0.005;
      const count = this.stadium.crowdBaseMatrices.length;
      const energy = celebrating
        ? 0.44
        : this.phase === 'playing' || this.phase === 'countdown'
          ? 0.08 + this.crowdExcitement * 0.2
          : 0.05;
      const freq = celebrating ? 2.7 : 1.55 + this.crowdExcitement * 0.85;

      for (let i = 0; i < count; i++) {
        const wave = Math.sin(t * freq + i * 0.37);
        const bounce = celebrating
          ? Math.abs(wave) * energy
          : Math.max(0, wave) * energy;
        _mat4.copy(this.stadium.crowdBaseMatrices[i]);
        _mat4.elements[13] += bounce;
        this.stadium.crowdMesh.setMatrixAt(i, _mat4);

        _mat4.copy(this.stadium.crowdHeadBaseMatrices[i]);
        _mat4.elements[13] += bounce * 1.05;
        this.stadium.crowdHeadMesh.setMatrixAt(i, _mat4);
      }
      this.stadium.crowdMesh.instanceMatrix.needsUpdate = true;
      this.stadium.crowdHeadMesh.instanceMatrix.needsUpdate = true;

      // Animate supporter English player banners waving in stands
      const banners = this.stadium.crowdBanners;
      for (let i = 0; i < banners.length; i++) {
        const b = banners[i];
        const lift = celebrating
          ? Math.abs(Math.sin(t * 2.9 + b.phase)) * 0.42
          : Math.max(0, Math.sin(t * 1.4 + b.phase)) * (0.08 + this.crowdExcitement * 0.16);
        b.mesh.position.y = b.baseY + lift;
        b.mesh.rotation.z =
          Math.sin(t * (celebrating ? 3.8 : 1.7) + b.phase) *
          (celebrating ? 0.09 : 0.035);
      }
    }

    if (this.netRippleTimer > 0 && this.netRippleSide) {
      const mesh =
        this.netRippleSide === 'home'
          ? this.stadium.leftNetMesh
          : this.stadium.rightNetMesh;
      const pulse = Math.sin(this.netRippleTimer * 28) * 0.16;
      mesh.scale.set(1, 1 + Math.abs(pulse) * 0.22, 1 + pulse);
    } else if (this.stadium) {
      this.stadium.leftNetMesh.scale.set(1, 1, 1);
      this.stadium.rightNetMesh.scale.set(1, 1, 1);
    }
  }

  private setupSetPieceRound() {
    const hl = this.dims.halfLength;
    const gw = this.dims.goalHalfWidth;
    this.chargeType = 'none';
    this.shotCharge = 0;
    this.netRippleTimer = 0;
    this.netRippleSide = null;
    this.setPieceState = 'aiming';
    this.setPieceTimer = 0;
    this.setPieceGkDiveDir = 0;
    this.setPieceGkReaction = 0;
    this.setPieceWallIndices = [];

    for (let i = 0; i < this.players.length; i++) {
      const p = this.players[i];
      p.vel.set(0, 0, 0);
      p.kickCooldown = 0;
      p.stealCooldown = 0;
      p.kickAnimTimer = 0;
      p.slideTimer = 0;
      p.skillTimer = 0;
      p.jumpTimer = 0;
      p.diveTilt = 0;
      p.stamina = 1;
      const sideSign = p.team === 'home' ? -1 : 1;
      p.pos.set(-3.5 - (i % 6) * 0.95, 0, sideSign * (2.6 + (i % 5) * 1.15));
      p.facing = Math.PI / 2;
    }

    const homeTakers = this.players
      .map((p, idx) => ({ p, idx }))
      .filter((x) => x.p.team === 'home' && x.p.role !== 'gk');
    const awayTakers = this.players
      .map((p, idx) => ({ p, idx }))
      .filter((x) => x.p.team === 'away' && x.p.role !== 'gk');
    const homeGkIdx = this.players.findIndex(
      (p) => p.team === 'home' && p.role === 'gk',
    );
    const awayGkIdx = this.players.findIndex(
      (p) => p.team === 'away' && p.role === 'gk',
    );

    if (this.isPenaltyMode()) {
      const spotX = hl - 11;
      this.setPieceSpot.set(spotX, 0, 0);
      this.ball.pos.set(spotX, this.ball.radius, 0);
      this.ball.vel.set(0, 0, 0);
      this.ball.spinZ = 0;
      this.ball.carrierIndex = null;
      this.setPieceAim = { z: 0, y: 1.15 };

      if (this.setPieceTurn === 'home') {
        const taker =
          homeTakers[(this.setPieceRound - 1) % Math.max(1, homeTakers.length)];
        this.setPieceShooterIdx = taker ? taker.idx : 0;
        this.setPieceGkIdx = awayGkIdx >= 0 ? awayGkIdx : this.players.length - 1;
        this.activeHomeIndex = this.setPieceShooterIdx;

        const shooter = this.players[this.setPieceShooterIdx];
        if (shooter) {
          shooter.pos.set(spotX - 2.6, 0, -0.35);
          shooter.facing = Math.atan2(hl - shooter.pos.x, 0 - shooter.pos.z);
        }
        const gk = this.players[this.setPieceGkIdx];
        if (gk) {
          gk.pos.set(hl - 0.35, 0, 0);
          gk.facing = -Math.PI / 2;
        }
      } else {
        const taker =
          awayTakers[(this.setPieceRound - 1) % Math.max(1, awayTakers.length)];
        this.setPieceShooterIdx = taker ? taker.idx : awayTakers[0]?.idx ?? 0;
        this.setPieceGkIdx = homeGkIdx >= 0 ? homeGkIdx : 0;
        this.activeHomeIndex = this.setPieceGkIdx;

        const shooter = this.players[this.setPieceShooterIdx];
        if (shooter) {
          shooter.pos.set(spotX - 2.6, 0, -0.35);
          shooter.facing = Math.atan2(hl - shooter.pos.x, 0 - shooter.pos.z);
        }
        const gk = this.players[this.setPieceGkIdx];
        if (gk) {
          gk.pos.set(hl - 0.35, 0, 0);
          gk.facing = -Math.PI / 2;
        }

        const dp = this.getDifficultyProfile();
        const zoneRoll = Math.random();
        const targetZ =
          zoneRoll < 0.25
            ? (Math.random() - 0.5) * 0.55
            : (zoneRoll < 0.625 ? -1 : 1) *
              (0.48 + Math.random() * 0.38) *
              gw *
              dp.aiSetPieceMissSpread;
        this.setPieceAiTarget = {
          z: targetZ,
          y: 0.42 + Math.random() * 1.42,
          power:
            dp.aiSetPiecePowerMin + Math.random() * dp.aiSetPiecePowerSpan,
          finesse: Math.random() < dp.aiSetPieceFinesseChance,
        };
        this.setPieceTimer = 1.45;
      }
    } else {
      // Free Kick Challenge: alternating turns (Home shoots vs Away GK, Away shoots vs User GK)
      const spots = [
        { x: 7.6, z: -3.0 },
        { x: 5.6, z: 4.4 },
        { x: 3.8, z: 0.2 },
        { x: 6.2, z: -6.5 },
        { x: 2.6, z: 5.0 },
      ];
      const sp = spots[(this.setPieceRound - 1) % spots.length];
      this.setPieceSpot.set(sp.x, 0, sp.z);
      this.ball.pos.set(sp.x, this.ball.radius, sp.z);
      this.ball.vel.set(0, 0, 0);
      this.ball.spinZ = 0;
      this.ball.carrierIndex = null;

      const toGoalX = hl - sp.x;
      const toGoalZ = 0 - sp.z;
      const distGoal = Math.hypot(toGoalX, toGoalZ) || 1;
      const dirX = toGoalX / distGoal;
      const dirZ = toGoalZ / distGoal;

      const isHomeTurn = this.setPieceTurn === 'home';
      const takerPool = isHomeTurn ? homeTakers : awayTakers;
      const taker =
        takerPool[(this.setPieceRound - 1) % Math.max(1, takerPool.length)];
      this.setPieceShooterIdx = taker
        ? taker.idx
        : isHomeTurn
          ? 0
          : awayTakers[0]?.idx ?? 0;
      this.setPieceGkIdx = isHomeTurn
        ? awayGkIdx >= 0
          ? awayGkIdx
          : this.players.length - 1
        : homeGkIdx >= 0
          ? homeGkIdx
          : 0;
      this.activeHomeIndex = isHomeTurn
        ? this.setPieceShooterIdx
        : this.setPieceGkIdx;

      const shooter = this.players[this.setPieceShooterIdx];
      if (shooter) {
        shooter.pos.set(sp.x - dirX * 2.1, 0, sp.z - dirZ * 2.1 - 0.35);
        shooter.facing = Math.atan2(toGoalX, toGoalZ);
      }

      const gk = this.players[this.setPieceGkIdx];
      const gkBiasZ =
        Math.abs(sp.z) < 0.8 ? -1.1 : -Math.sign(sp.z) * 1.35;
      if (gk) {
        gk.pos.set(
          hl - 0.45,
          0,
          isHomeTurn ? THREE.MathUtils.clamp(gkBiasZ, -1.8, 1.8) : 0,
        );
        gk.facing = Math.atan2(sp.x - gk.pos.x, sp.z - gk.pos.z);
      }

      // Line up 3-man defensive wall 9.15m away guarding the near-post corridor
      const nearPostZ = Math.sign(sp.z || 1) * gw * 0.45;
      const wx = hl - sp.x;
      const wz = nearPostZ - sp.z;
      const wLen = Math.hypot(wx, wz) || 1;
      const wnx = wx / wLen;
      const wnz = wz / wLen;
      const perpX = -wnz;
      const perpZ = wnx;

      const wallPool = isHomeTurn ? awayTakers : homeTakers;
      this.setPieceWallIndices = wallPool.slice(0, 3).map((x) => x.idx);
      this.setPieceWallIndices.forEach((wIdx, idx) => {
        const wallP = this.players[wIdx];
        if (!wallP) return;
        const offset = (idx - 1) * 0.64;
        wallP.pos.set(
          sp.x + wnx * 9.15 + perpX * offset,
          0,
          sp.z + wnz * 9.15 + perpZ * offset,
        );
        wallP.facing = Math.atan2(sp.x - wallP.pos.x, sp.z - wallP.pos.z);
      });

      this.setPieceAim = {
        z: Math.sign(sp.z || 1) * gw * 0.56,
        y: 1.55,
      };

      if (!isHomeTurn) {
        const dp = this.getDifficultyProfile();
        const zoneRoll = Math.random();
        const farCornerSign = sp.z >= 0 ? -1 : 1;
        const targetZ =
          zoneRoll < 0.25
            ? (Math.random() - 0.5) * 0.55
            : zoneRoll < 0.65
              ? farCornerSign * (0.44 + Math.random() * 0.4) * gw * dp.aiSetPieceMissSpread
              : -farCornerSign * (0.44 + Math.random() * 0.4) * gw * dp.aiSetPieceMissSpread;
        this.setPieceAiTarget = {
          z: targetZ,
          y: 0.9 + Math.random() * 0.95,
          power:
            dp.aiSetPiecePowerMin + Math.random() * dp.aiSetPiecePowerSpan,
          finesse: Math.random() < dp.aiSetPieceFinesseChance,
        };
        this.setPieceTimer = 1.45;
      }
    }

    if (this.referee) {
      this.referee.pos.set(this.setPieceSpot.x - 4.2, 0, -5.5);
      this.referee.facing = Math.atan2(
        hl - this.referee.pos.x,
        0 - this.referee.pos.z,
      );
    }

    this.syncPlayersToVisualImmediate();
  }

  private syncPlayersToVisualImmediate() {
    for (const p of this.players) {
      p.visual.root.position.copy(p.pos);
      p.visual.root.rotation.y = p.facing;
      p.visual.bodyGroup.rotation.set(0.05, 0, 0);
      p.visual.bodyGroup.position.y = 0;
    }
    this.ballVisual.root.position.copy(this.ball.pos);
    this.ballVisual.shadowDisc.position.set(this.ball.pos.x, 0.016, this.ball.pos.z);
  }

  private triggerPenaltyGkDive() {
    if (this.setPieceState === 'result') return;
    if (this.isOnlineMatch) {
      const input = this.getCombinedMoveInput();
      const dir =
        Math.abs(input.x) > 0.2 ? (input.x < 0 ? 'left' : 'right') : 'center';
      this.triggerPenaltyGkDiveZone(dir);
      return;
    }
    const gk = this.players[this.setPieceGkIdx];
    if (!gk) return;
    const input = this.getCombinedMoveInput();
    const dir = input.x !== 0 ? Math.sign(input.x) : gk.pos.z >= 0 ? -1 : 1;
    this.setPieceGkDiveDir = dir;
    gk.jumpTimer = 0.4;
    gk.diveTilt = dir * 0.9;
    gk.vel.z = dir * 7.8;
    sfx.playPass();
  }

  private launchSetPieceShot(
    targetZ: number,
    targetY: number,
    power: number,
    finesse: boolean,
  ) {
    const hl = this.dims.halfLength;
    const gw = this.dims.goalHalfWidth;
    const shooter = this.players[this.setPieceShooterIdx];
    const gk = this.players[this.setPieceGkIdx];

    if (shooter) {
      shooter.kickAnimTimer = 0.32;
      shooter.vel.set(0, 0, 0);
      shooter.facing = Math.atan2(hl - shooter.pos.x, targetZ - shooter.pos.z);
    }

    const dx = hl + 0.3 - this.ball.pos.x;
    const dz = targetZ - this.ball.pos.z;
    const horizDist = Math.hypot(dx, dz) || 1;

    const isFk = this.mode === 'free_kicks';
    const baseSpeed = isFk ? 17.5 + power * 10.5 : 21.5 + power * 11.5;
    const tFlight = horizDist / baseSpeed;

    // Power calibration: too soft drops short, too hard lifts high
    const powerLiftOffset =
      power > 0.88 ? (power - 0.88) * (isFk ? 6.5 : 3.2) : 0;
    const aimYFinal = Math.max(0.24, targetY + powerLiftOffset);
    const vy = (aimYFinal - this.ball.pos.y + 0.5 * 18.8 * tFlight * tFlight) / tFlight;

    const curlSpin = finesse
      ? (this.ball.pos.z >= 0 ? 1 : -1) * (isFk ? 8.2 : 6.4)
      : (this.ball.pos.z >= 0 ? 1 : -1) * (isFk ? 2.2 : 1.1);

    // Pre-compensate initial horizontal angle slightly for Magnus drift so curlers bend onto target
    const magnusComp = curlSpin * tFlight * (this.realismModApplied ? 0.55 : 0.42);
    const launchDz = dz - magnusComp;
    const launchLen = Math.hypot(dx, launchDz) || 1;

    this.ball.carrierIndex = null;
    this.ball.vel.set(
      (dx / launchLen) * baseSpeed,
      vy,
      (launchDz / launchLen) * baseSpeed,
    );
    this.ball.spinZ = curlSpin;
    this.ball.lastTouchTeam = this.setPieceTurn;
    this.ball.lastTouchPlayerName = shooter?.name ?? 'Ahmed Hany';
    this.ball.lastTouchPlayerPhoto = shooter?.photoUrl ?? null;

    if (this.setPieceTurn === 'home') this.stats.homeShots += 1;
    else this.stats.awayShots += 1;
    if (shooter) shooter.shots += 1;

    // Wall defenders jump on Free Kicks
    if (isFk) {
      for (const wIdx of this.setPieceWallIndices) {
        const wp = this.players[wIdx];
        if (wp) wp.jumpTimer = 0.28;
      }
    }

    // AI Goalkeeper reaction setup (when defending against Home kicks)
    if (gk && this.setPieceTurn === 'home') {
      const dp = this.getDifficultyProfile();
      const readsRight = Math.random() < dp.setPieceGkRead;
      const guessZ = readsRight
        ? THREE.MathUtils.clamp(targetZ, -gw + 0.45, gw - 0.45)
        : (targetZ >= 0 ? -1 : 1) * gw * (0.45 + Math.random() * 0.35);
      this.setPieceGkTargetZ = guessZ;
      this.setPieceGkReaction = dp.setPieceGkReaction;
      this.setPieceGkDiveDir = Math.sign(guessZ - gk.pos.z || 1);
    }

    this.setPieceState = 'flight';
    this.setPieceTimer = 0;
    sfx.playKick(power);
    this.commentator.trigger(finesse ? 'finesse_shot' : 'shot', shooter?.name);
  }

  private resolveSetPieceAttempt(outcome: 'goal' | 'saved' | 'missed') {
    if (this.setPieceState === 'result') return;
    this.setPieceState = 'result';
    this.setPieceTimer = 1.65;

    const shooter = this.players[this.setPieceShooterIdx];
    const gk = this.players[this.setPieceGkIdx];
    const isGoal = outcome === 'goal';
    const resultVal: SetPieceResult = isGoal ? 'goal' : 'miss';

    if (this.setPieceTurn === 'home') {
      this.homeKickResults.push(resultVal);
    } else {
      this.awayKickResults.push(resultVal);
    }

    if (isGoal) {
      if (shooter) shooter.goals += 1;
      if (this.setPieceTurn === 'home') {
        this.homeScore += 1;
        this.commentator.trigger('goal_home', shooter?.name);
      } else {
        this.awayScore += 1;
        this.commentator.trigger('goal_away', shooter?.name);
      }
      this.netRippleTimer = 1.15;
      this.netRippleSide = 'away';
      this.lastScorerName = shooter?.name ?? 'Ahmed Hany';
      this.lastScorerPhoto = shooter?.photoUrl ?? null;
      this.lastScorerTeam = this.setPieceTurn;
      sfx.playWhistle(false);
      sfx.playGoalCheer();
    } else {
      this.lastScorerName = outcome === 'saved' ? gk?.name ?? 'GK' : shooter?.name ?? '';
      this.lastScorerPhoto = outcome === 'saved' ? gk?.photoUrl ?? null : shooter?.photoUrl ?? null;
      this.lastScorerTeam = null;
      if (outcome === 'saved') {
        if (gk) gk.saves += 1;
        sfx.playPass();
        this.commentator.trigger('save', gk?.name);
      } else {
        sfx.playWhistle(false);
      }
    }

    this.emitHud();
  }

  private isPenaltyShootoutDecided(): boolean {
    const hTaken = this.homeKickResults.length;
    const aTaken = this.awayKickResults.length;
    if (hTaken === aTaken && hTaken >= this.setPieceMaxRounds && this.homeScore !== this.awayScore) {
      return true;
    }
    if (hTaken <= this.setPieceMaxRounds && aTaken <= this.setPieceMaxRounds) {
      const hRemaining = this.setPieceMaxRounds - hTaken;
      const aRemaining = this.setPieceMaxRounds - aTaken;
      if (this.homeScore > this.awayScore + aRemaining) return true;
      if (this.awayScore > this.homeScore + hRemaining) return true;
    }
    return false;
  }

  private finishSetPieceMatch() {
    if (this.shootoutActive) {
      const penHome = this.homeScore;
      const penAway = this.awayScore;
      this.homeScore = this.regHomeScore;
      this.awayScore = this.regAwayScore;
      this.penaltyHomeScore = penHome;
      this.penaltyAwayScore = penAway;
      this.decidedByPenalties = true;
      this.shootoutActive = false;
      this.setPieceState = 'none';
      this.chargeType = 'none';
      this.shotCharge = 0;
      this.hideSetPieceGuides();
      this.handlePostMatchComplete();
      return;
    }
    this.phase = 'fulltime';
    this.setPieceState = 'none';
    this.chargeType = 'none';
    this.shotCharge = 0;
    this.hideSetPieceGuides();
    sfx.playWhistle(true);
    this.commentator.trigger(
      this.homeScore > this.awayScore
        ? 'fulltime_win'
        : this.homeScore === this.awayScore
          ? 'fulltime_draw'
          : 'fulltime_loss',
    );
    const snap = this.buildSnapshot();
    this.onHudUpdate(snap);
    this.onMatchEnd(snap);
  }

  private updateSetPieceGuides() {
    const hl = this.dims.halfLength;
    const isAimingByUser =
      this.setPieceState === 'aiming' && this.setPieceTurn === 'home';

    if (!isAimingByUser) {
      this.hideSetPieceGuides();
      return;
    }

    const finesse = this.isFinesseHeld();
    this.setPieceRingMat.color.set(finesse ? '#38bdf8' : '#d9f92b');
    this.setPieceDotMat.color.set(finesse ? '#38bdf8' : '#fbbf24');

    this.setPieceTargetGroup.position.set(
      hl - 0.06,
      this.setPieceAim.y,
      this.setPieceAim.z,
    );
    this.setPieceTargetGroup.visible = true;

    const startX = this.ball.pos.x;
    const startY = this.ball.pos.y;
    const startZ = this.ball.pos.z;
    const endX = hl - 0.06;
    const endY = this.setPieceAim.y;
    const endZ = this.setPieceAim.z;

    const curveDir = (startZ >= 0 ? 1 : -1) * (finesse ? 2.1 : 0.45);
    const arcPeak = this.mode === 'free_kicks' ? 1.85 : 0.35;

    for (let i = 0; i < this.setPieceArcDots.length; i++) {
      const t = (i + 1) / (this.setPieceArcDots.length + 1);
      const dot = this.setPieceArcDots[i];
      const px = THREE.MathUtils.lerp(startX, endX, t);
      const pz =
        THREE.MathUtils.lerp(startZ, endZ, t) +
        Math.sin(t * Math.PI) * curveDir;
      const py =
        THREE.MathUtils.lerp(startY, endY, t) +
        Math.sin(t * Math.PI) * arcPeak;
      dot.position.set(px, Math.max(0.16, py), pz);
      dot.scale.setScalar(0.75 + (1 - t) * 0.45);
      dot.visible = true;
    }
  }

  private updateSetPiece(simDt: number, dt: number) {
    const hl = this.dims.halfLength;
    const gw = this.dims.goalHalfWidth;
    const gh = this.dims.goalHeight;
    const shooter = this.players[this.setPieceShooterIdx];
    const gk = this.players[this.setPieceGkIdx];

    for (const p of this.players) {
      p.kickAnimTimer = Math.max(0, p.kickAnimTimer - simDt);
      p.jumpTimer = Math.max(0, p.jumpTimer - simDt);
      p.diveTilt = THREE.MathUtils.damp(p.diveTilt, 0, 5, simDt);
    }

    if (this.setPieceState === 'aiming') {
      const input = this.getCombinedMoveInput();

      if (this.isSetPieceMode() && this.setPieceTurn === 'away') {
        // User controls goalkeeper laterally along goal line
        if (gk) {
          gk.vel.z = THREE.MathUtils.damp(gk.vel.z, input.x * 4.6, 12, simDt);
          gk.pos.z = THREE.MathUtils.clamp(
            gk.pos.z + gk.vel.z * simDt,
            -gw + 0.42,
            gw - 0.42,
          );
          gk.facing = -Math.PI / 2;
        }
        this.setPieceTimer -= simDt;
        if (this.setPieceTimer <= 0) {
          this.setPieceShotPower = this.setPieceAiTarget.power;
          this.setPieceShotFinesse = this.setPieceAiTarget.finesse;
          this.setPieceState = 'runup';
          this.setPieceTimer = 0.42;
        }
      } else {
        // User aims 3D reticle on goal mouth
        this.setPieceAim.z = THREE.MathUtils.clamp(
          this.setPieceAim.z + input.x * 4.5 * simDt,
          -gw - 0.55,
          gw + 0.55,
        );
        this.setPieceAim.y = THREE.MathUtils.clamp(
          this.setPieceAim.y - input.z * 3.1 * simDt,
          0.24,
          gh + 0.42,
        );
      }
      this.updateSetPieceGuides();
    } else if (this.setPieceState === 'runup') {
      this.hideSetPieceGuides();
      this.setPieceTimer -= simDt;

      if (shooter) {
        this.steerPlayerToward(
          shooter,
          this.ball.pos.x - 0.35,
          this.ball.pos.z - 0.12,
          7.6,
          simDt,
        );
      }

      if (this.isSetPieceMode() && this.setPieceTurn === 'away' && gk) {
        const input = this.getCombinedMoveInput();
        gk.vel.z = THREE.MathUtils.damp(gk.vel.z, input.x * 4.8, 12, simDt);
        gk.pos.z = THREE.MathUtils.clamp(
          gk.pos.z + gk.vel.z * simDt,
          -gw + 0.42,
          gw - 0.42,
        );
      }

      if (this.setPieceTimer <= 0) {
        if (this.isSetPieceMode() && this.setPieceTurn === 'away') {
          this.launchSetPieceShot(
            this.setPieceAiTarget.z,
            this.setPieceAiTarget.y,
            this.setPieceAiTarget.power,
            this.setPieceAiTarget.finesse,
          );
        } else {
          this.launchSetPieceShot(
            this.setPieceAim.z,
            this.setPieceAim.y,
            this.setPieceShotPower,
            this.setPieceShotFinesse,
          );
        }
      }
    } else if (this.setPieceState === 'flight') {
      this.hideSetPieceGuides();
      this.setPieceTimer += simDt;
      if (shooter) {
        shooter.vel.multiplyScalar(Math.exp(-6 * simDt));
      }

      // Goalkeeper dive motion
      if (gk) {
        if (this.isSetPieceMode() && this.setPieceTurn === 'away') {
          if (this.setPieceGkDiveDir !== 0) {
            gk.pos.z = THREE.MathUtils.clamp(
              gk.pos.z + gk.vel.z * simDt,
              -gw + 0.35,
              gw - 0.35,
            );
            gk.vel.z *= Math.exp(-1.6 * simDt);
            gk.diveTilt = THREE.MathUtils.damp(
              gk.diveTilt,
              this.setPieceGkDiveDir * 0.9,
              9,
              simDt,
            );
          } else {
            const input = this.getCombinedMoveInput();
            gk.pos.z = THREE.MathUtils.clamp(
              gk.pos.z + input.x * 5.2 * simDt,
              -gw + 0.35,
              gw - 0.35,
            );
          }
        } else {
          this.setPieceGkReaction = Math.max(0, this.setPieceGkReaction - simDt);
          if (this.setPieceGkReaction <= 0) {
            const gkSpd = this.getDifficultyProfile().setPieceGkSpeed;
            this.steerPlayerToward(gk, hl - 0.35, this.setPieceGkTargetZ, gkSpd, simDt);
            gk.facing = -Math.PI / 2;
            gk.diveTilt = THREE.MathUtils.clamp(
              (this.setPieceGkTargetZ - gk.pos.z) * 0.45,
              -0.88,
              0.88,
            );
          }
        }
      }

      this.updateBallPhysics(simDt, false);

      // Check 3-man wall deflection in Free Kicks
      if (this.mode === 'free_kicks') {
        for (const wIdx of this.setPieceWallIndices) {
          const wp = this.players[wIdx];
          if (!wp) continue;
          const wallReachY = wp.jumpTimer > 0 ? 2.28 : 1.78;
          const dw = Math.hypot(
            this.ball.pos.x - wp.pos.x,
            this.ball.pos.z - wp.pos.z,
          );
          if (dw < 0.56 && this.ball.pos.y < wallReachY && this.ball.vel.x > 0) {
            this.ball.vel.x = -this.ball.vel.x * 0.42;
            this.ball.vel.z += (Math.random() - 0.5) * 4;
            this.ball.vel.y = Math.max(1.5, this.ball.vel.y * 0.5);
            sfx.playPass();
            this.resolveSetPieceAttempt('missed');
            break;
          }
        }
      }

      // Check Goalkeeper Save
      if (this.setPieceState === 'flight' && gk) {
        const dGk = Math.hypot(
          this.ball.pos.x - gk.pos.x,
          this.ball.pos.z - gk.pos.z,
        );
        const reach = this.setPieceGkDiveDir !== 0 ? 1.18 : 0.96;
        if (
          dGk < reach &&
          this.ball.pos.y < gh + 0.12 &&
          this.ball.vel.x > 0
        ) {
          this.ball.vel.x = -Math.abs(this.ball.vel.x) * 0.45 - 3.5;
          this.ball.vel.y = 3.2;
          this.ball.vel.z += Math.sign(this.ball.pos.z - gk.pos.z || 1) * 3.5;
          this.resolveSetPieceAttempt('saved');
        }
      }

      // Check Goal / Miss
      if (this.setPieceState === 'flight') {
        const inGoalZ = Math.abs(this.ball.pos.z) < gw - 0.1;
        const underBar = this.ball.pos.y < gh - 0.08;
        if (this.ball.pos.x > hl + 0.24 && inGoalZ && underBar) {
          this.resolveSetPieceAttempt('goal');
        } else if (
          this.ball.pos.x > hl + 0.5 ||
          this.ball.vel.x < -0.5 ||
          this.setPieceTimer > 2.35
        ) {
          this.resolveSetPieceAttempt('missed');
        }
      }
    } else if (this.setPieceState === 'result') {
      this.netRippleTimer = Math.max(0, this.netRippleTimer - dt);
      this.updateBallPhysics(simDt, false);
      this.setPieceTimer -= dt;

      if (this.setPieceTimer <= 0) {
        if (this.isPenaltyMode()) {
          if (this.isPenaltyShootoutDecided()) {
            this.finishSetPieceMatch();
            return;
          }
        } else if (
          this.homeKickResults.length === this.awayKickResults.length &&
          this.setPieceRound >= this.setPieceMaxRounds &&
          this.homeScore !== this.awayScore
        ) {
          this.finishSetPieceMatch();
          return;
        }
        if (this.setPieceTurn === 'home') {
          this.setPieceTurn = 'away';
        } else {
          this.setPieceRound += 1;
          this.setPieceTurn = 'home';
        }
        this.setupSetPieceRound();
        this.emitHud();
      }
    }

    this.animatePlayersVisuals(simDt);
    this.animateCrowd(dt, this.setPieceState === 'result' && this.netRippleTimer > 0.2);
    this.updateSetPieceCamera(dt);
  }

  private updateSetPieceCamera(dt: number) {
    const hl = this.dims.halfLength;
    const spot = this.setPieceSpot;
    const toGoalX = hl - spot.x;
    const toGoalZ = 0 - spot.z;
    const len = Math.hypot(toGoalX, toGoalZ) || 1;
    const dirX = toGoalX / len;
    const dirZ = toGoalZ / len;

    const backDist = this.isPenaltyMode() ? 7.2 : 6.6;
    const camHeight = this.isPenaltyMode() ? 2.55 : 2.75;

    if (this.setPieceState === 'flight' || this.setPieceState === 'result') {
      _v2.set(
        spot.x - dirX * (backDist * 0.72),
        camHeight + 0.65,
        spot.z - dirZ * (backDist * 0.72),
      );
      _v3.set(
        THREE.MathUtils.lerp(this.ball.pos.x, hl, 0.55),
        1.35,
        THREE.MathUtils.lerp(this.ball.pos.z, 0, 0.45),
      );
    } else {
      _v2.set(
        spot.x - dirX * backDist,
        camHeight,
        spot.z - dirZ * backDist,
      );
      _v3.set(hl, 1.25, this.setPieceAim.z * 0.35);
    }

    if (Math.abs(this.camera.fov - 44) > 0.1) {
      this.camera.fov = THREE.MathUtils.damp(this.camera.fov, 44, 6, dt);
      this.camera.updateProjectionMatrix();
    }

    this.camPos.x = THREE.MathUtils.damp(this.camPos.x, _v2.x, 6.2, dt);
    this.camPos.y = THREE.MathUtils.damp(this.camPos.y, _v2.y, 6.2, dt);
    this.camPos.z = THREE.MathUtils.damp(this.camPos.z, _v2.z, 6.2, dt);

    this.camLook.x = THREE.MathUtils.damp(this.camLook.x, _v3.x, 7.5, dt);
    this.camLook.y = THREE.MathUtils.damp(this.camLook.y, _v3.y, 7.5, dt);
    this.camLook.z = THREE.MathUtils.damp(this.camLook.z, _v3.z, 7.5, dt);

    this.camera.position.copy(this.camPos);
    this.camera.lookAt(this.camLook);
  }

  private updateCamera(dt: number) {
    const active = this.players[this.activeHomeIndex];
    const focusX = active
      ? THREE.MathUtils.lerp(this.ball.pos.x, active.pos.x, 0.34)
      : this.ball.pos.x;
    const focusZ = active
      ? THREE.MathUtils.lerp(this.ball.pos.z, active.pos.z, 0.34)
      : this.ball.pos.z;

    const inBox = Math.abs(this.ball.pos.x) > this.dims.halfLength * 0.65;
    const isDynamicWide = this.cameraMode === 'dynamic_wide';
    const targetFov =
      this.chargeType === 'shoot' ||
      (active && Math.hypot(active.vel.x, active.vel.z) > 8.6)
        ? isDynamicWide
          ? 40.5
          : 41.5
        : inBox
          ? isDynamicWide
            ? 35.8
            : 37.5
          : isDynamicWide
            ? 38.2
            : 39;
    if (Math.abs(this.camera.fov - targetFov) > 0.05) {
      this.camera.fov = THREE.MathUtils.damp(this.camera.fov, targetFov, 5.5, dt);
      this.camera.updateProjectionMatrix();
    }

    const compact = this.isCompactArenaMode();
    if (this.cameraMode === 'dynamic_wide') {
      // eFootball / PES 2027 Dynamic Wide stadium camera with rich depth & far stands
      const distZ = compact ? 18.0 : 22.6;
      const heightY = compact ? 9.8 : 11.8;
      const leadX =
        this.ball.carrierIndex !== null
          ? this.players[this.ball.carrierIndex]?.team === 'home'
            ? 2.8
            : -2.0
          : this.ball.vel.x * 0.14;
      _v2.set(focusX * 0.74, heightY, focusZ * 0.34 + distZ);
      _v3.set(focusX * 0.9 + leadX, 0.85, focusZ * 0.45 - 1.4);
    } else if (this.cameraMode === 'broadcast') {
      // Lower telephoto broadcast wide side-angle framing far stands & goals
      const distZ = compact ? 19.5 : 24.5;
      const heightY = compact ? 11.2 : 13.6;
      const leadX =
        this.ball.carrierIndex !== null
          ? this.players[this.ball.carrierIndex]?.team === 'home'
            ? 2.2
            : -1.6
          : 0;
      _v2.set(focusX * 0.72, heightY, focusZ * 0.36 + distZ);
      _v3.set(focusX * 0.88 + leadX, 0.75, focusZ * 0.48 - 1.2);
    } else if (this.cameraMode === 'action') {
      const px = active ? active.pos.x : this.ball.pos.x;
      const pz = active ? active.pos.z : this.ball.pos.z;
      const atkDir = this.isOnlineMatch && this.onlineSide === 'away' ? -1 : 1;
      _v2.set(px - atkDir * 10.8, 6.8, pz * 0.65);
      _v3.set(
        THREE.MathUtils.lerp(px + atkDir * 6.5, this.ball.pos.x, 0.5),
        0.9,
        THREE.MathUtils.lerp(pz, this.ball.pos.z, 0.5),
      );
    } else {
      const heightY = compact ? 26 : 33;
      _v2.set(focusX * 0.45, heightY, focusZ * 0.28 + 11.5);
      _v3.set(focusX * 0.65, 0, focusZ * 0.45);
    }

    this.camPos.x = THREE.MathUtils.damp(this.camPos.x, _v2.x, 7.6, dt);
    this.camPos.y = THREE.MathUtils.damp(this.camPos.y, _v2.y, 7.6, dt);
    this.camPos.z = THREE.MathUtils.damp(this.camPos.z, _v2.z, 7.6, dt);

    this.camLook.x = THREE.MathUtils.damp(this.camLook.x, _v3.x, 9.6, dt);
    this.camLook.y = THREE.MathUtils.damp(this.camLook.y, _v3.y, 9.6, dt);
    this.camLook.z = THREE.MathUtils.damp(this.camLook.z, _v3.z, 9.6, dt);

    this.camera.position.copy(this.camPos);
    this.camera.lookAt(this.camLook);
  }

  private updateGoalCamera(dt: number) {
    const scorer = this.players[this.celebrationScorerIdx];
    const t = this.celebrationElapsed;
    const tx = scorer ? scorer.pos.x : 0;
    const tz = scorer ? scorer.pos.z : 0;
    const goalSign =
      this.mode === 'shared_goal'
        ? 1
        : this.lastScorerTeam === 'home'
          ? 1
          : -1;
    const side = this.celebrationCameraSide;

    let targetFov = 38;
    if (t < 1.05) {
      // Stage 1: Low pitch-side tracking shot following scorer's run
      _v2.set(
        tx - goalSign * 3.8,
        1.75,
        tz + side * 5.6,
      );
      _v3.set(tx + goalSign * 0.4, 1.15, tz);
      targetFov = 39;
    } else if (t < 2.65) {
      // Stage 2: Dramatic close hero orbit around the celebration pose
      const orbitT = (t - 1.05) / 1.6;
      const baseAngle = side > 0 ? 0.5 : -Math.PI + 0.5;
      const ang = baseAngle + orbitT * 1.45 * side;
      _v2.set(
        tx + Math.cos(ang) * 3.85,
        1.42 + Math.sin(orbitT * Math.PI) * 0.35,
        tz + Math.sin(ang) * 3.85,
      );
      _v3.set(tx, 1.12, tz);
      targetFov = 34;
    } else {
      // Stage 3: Stadium crane pull-back framing teammates + stands
      const pullT = Math.min(1, (t - 2.65) / 1.4);
      const ang = (side > 0 ? 1.95 : -1.2) + pullT * 0.45 * side;
      const rad = 4.6 + pullT * 3.1;
      _v2.set(
        tx + Math.cos(ang) * rad,
        2.1 + pullT * 2.1,
        tz + Math.sin(ang) * rad,
      );
      _v3.set(tx, 1.2, tz);
      targetFov = 42;
    }

    _v4.set(
      THREE.MathUtils.clamp(_v2.x, -this.dims.halfLength - 2, this.dims.halfLength + 2),
      _v2.y,
      THREE.MathUtils.clamp(_v2.z, -this.dims.halfWidth - 2.5, this.dims.halfWidth + 2.5),
    );

    const prevFov = this.camera.fov;
    this.camera.fov = THREE.MathUtils.damp(this.camera.fov, targetFov, 4.5, dt);
    if (Math.abs(this.camera.fov - prevFov) > 0.01) {
      this.camera.updateProjectionMatrix();
    }

    this.camPos.x = THREE.MathUtils.damp(this.camPos.x, _v4.x, 5.2, dt);
    this.camPos.y = THREE.MathUtils.damp(this.camPos.y, _v4.y, 5.2, dt);
    this.camPos.z = THREE.MathUtils.damp(this.camPos.z, _v4.z, 5.2, dt);
    this.camLook.lerp(_v3, 1 - Math.exp(-7.5 * dt));

    this.camera.position.copy(this.camPos);
    this.camera.lookAt(this.camLook);
  }

  private dampAngle(current: number, target: number, lambda: number, dt: number) {
    let diff = ((target - current + Math.PI) % (Math.PI * 2)) - Math.PI;
    if (diff < -Math.PI) diff += Math.PI * 2;
    return current + diff * (1 - Math.exp(-lambda * dt));
  }

  private buildSnapshot(): HudSnapshot {
    const active = this.players[this.activeHomeIndex];
    const carrier =
      this.ball.carrierIndex !== null
        ? this.players[this.ball.carrierIndex]
        : null;
    const radarPlayers: RadarDot[] = this.players.map((p, idx) => ({
      x: THREE.MathUtils.clamp(p.pos.x / this.dims.halfLength, -1, 1),
      z: THREE.MathUtils.clamp(p.pos.z / this.dims.halfWidth, -1, 1),
      team: p.team,
      isActive: idx === this.activeHomeIndex,
      isGk: p.role === 'gk',
    }));

    const userTeam = this.isOnlineMatch ? this.onlineSide : 'home';
    const squadMembers: SquadMemberHud[] = [];
    for (let i = 0; i < this.players.length; i++) {
      const p = this.players[i];
      if (p.team !== userTeam) continue;
      squadMembers.push({
        index: i,
        name: p.name,
        number: p.number,
        role: p.role,
        photoUrl: p.photoUrl,
        isActive: i === this.activeHomeIndex,
        cardId: p.cardId,
        ovr: p.ovr,
        stamina: p.stamina,
      });
    }

    const activeSquad =
      this.customSquadData ?? buildOnlineSquadPayload(DEFAULT_SQUAD_LINEUP);
    const benchSubs: BenchSubHud[] =
      this.mode === 'squad_5v5'
        ? activeSquad.subs.map((sub, subIdx) => ({
            subIndex: subIdx,
            cardId: sub.id,
            name: sub.name,
            nameAr: sub.nameAr,
            ovr: sub.ovr,
            position: sub.position,
            number: sub.number,
            photoUrl: sub.photoUrl,
            used: this.usedSubIndices.has(subIdx),
          }))
        : [];

    const playerStats: PlayerMatchStat[] = this.players.map((p) => {
      const rawRating =
        6.0 +
        p.goals * 1.15 +
        p.assists * 0.72 +
        p.shots * 0.14 +
        p.passes * 0.08 +
        p.tackles * 0.36 +
        p.saves * 0.55;
      const rating = Math.round(Math.min(10, rawRating) * 10) / 10;
      return {
        id: p.id,
        name: p.name,
        number: p.number,
        team: p.team,
        role: p.role,
        photoUrl: p.photoUrl,
        goals: p.goals,
        assists: p.assists,
        shots: p.shots,
        passes: p.passes,
        tackles: p.tackles,
        saves: p.saves,
        rating,
      };
    });

    return {
      phase: this.phase,
      mode: this.mode,
      stadiumTheme: this.stadiumTheme,
      ballStyle: this.ballStyle,
      controlStyle: this.controlStyle,
      teamKit: { ...this.teamKit },
      tactics: { ...this.tactics },
      homeScore: this.homeScore,
      awayScore: this.awayScore,
      awayDisplayName: this.awayDisplayName,
      awayDisplayNameAr: this.awayDisplayNameAr,
      timeRemaining: this.timeRemaining,
      countdownValue: Math.ceil(this.countdownTimer),
      lastScorerName: this.lastScorerName,
      lastScorerPhoto: this.lastScorerPhoto,
      lastScorerTeam: this.lastScorerTeam,
      celebrationStyle: this.phase === 'goal' ? this.celebrationStyle : null,
      celebrationCanSkip:
        this.phase === 'goal' && this.celebrationElapsed >= 0.85,
      replayKind:
        this.phase === 'replay' && this.replayKind ? this.replayKind : 'none',
      replaySubjectName: this.phase === 'replay' ? this.replaySubjectName : '',
      replayCanSkip: this.phase === 'replay' && this.replayElapsed >= 0.55,
      trophyCanSkip: this.phase === 'trophy' && this.trophyElapsed >= 1.1,
      shootoutActive: this.shootoutActive,
      activePlayerName: active ? active.name : 'Ahmed Hany',
      activePlayerNumber: active ? active.number : 10,
      activePlayerPhoto: active ? active.photoUrl : GAME_ASSETS.players.ahmed,
      squadMembers,
      benchSubs,
      subsUsedCount: this.usedSubIndices.size,
      isOnlineMatch: this.isOnlineMatch,
      onlineRoomCode: this.onlineRoomCode,
      onlineOpponentName: this.onlineOpponentName,
      onlinePingMs: this.onlinePingMs,
      stamina: active ? active.stamina : 1,
      shotCharge: this.shotCharge,
      chargeType: this.chargeType,
      isFinesse: this.isFinesseHeld(),
      carrierName: carrier ? `#${carrier.number} ${carrier.name}` : null,
      teamPressActive: this.isTeamPressHeld(),
      stats: { ...this.stats },
      cameraMode: this.cameraMode,
      radarPlayers,
      radarBall: {
        x: THREE.MathUtils.clamp(this.ball.pos.x / this.dims.halfLength, -1, 1),
        z: THREE.MathUtils.clamp(this.ball.pos.z / this.dims.halfWidth, -1, 1),
      },
      commentaryText: this.commentator.getCurrent()?.text ?? null,
      commentaryHighlight: this.commentator.getCurrent()?.isHighlight ?? false,
      setPieceRound: this.setPieceRound,
      setPieceMaxRounds: this.setPieceMaxRounds,
      setPieceTurn: this.setPieceTurn,
      setPieceState: this.setPieceState,
      setPieceDiveZone: null,
      freeKickAimSide: null,
      twoVTwoWithGk: this.twoVTwoWithGk,
      restartKind: this.restartKind,
      restartTeam: this.restartTeam,
      homeKickResults: [...this.homeKickResults],
      awayKickResults: [...this.awayKickResults],
      decidedByPenalties: this.decidedByPenalties,
      penaltyHomeScore: this.penaltyHomeScore,
      penaltyAwayScore: this.penaltyAwayScore,
      trainingDrillStage: this.trainingDrillStage,
      trainingDrillsCompleted: this.trainingDrillsCompleted,
      nearbyPortalMode: this.nearbyPortalMode,
      playerStats,
      tournamentMeta: this.tournamentMeta ? { ...this.tournamentMeta } : null,
      streetCupMeta: this.streetCupMeta ? { ...this.streetCupMeta } : null,
      goldenGoalActive: this.goldenGoalActive,
      realismModApplied: this.realismModApplied,
      webglError: this.webglError,
    };
  }

  private initReplayPool() {
    const pCount = this.players.length;
    this.replayRing = [];
    for (let f = 0; f < this.maxReplayFrames; f++) {
      const players: ReplayPlayerSample[] = [];
      for (let i = 0; i < pCount; i++) {
        players.push({
          x: 0,
          y: 0,
          z: 0,
          facing: 0,
          diveTilt: 0,
          bodyY: 0,
          bodyRotX: 0,
          lLegX: 0,
          rLegX: 0,
          lKneeX: 0.14,
          rKneeX: 0.14,
          lArmX: 0,
          lArmZ: -0.14,
          rArmX: 0,
          rArmZ: 0.14,
          lElbowX: -0.52,
          rElbowX: -0.52,
        });
      }
      this.replayRing.push({
        ballX: 0,
        ballY: this.ball.radius,
        ballZ: 0,
        ballQuat: new THREE.Quaternion(),
        players,
      });
    }
    this.replayHead = 0;
    this.replayCount = 0;
    this.replayCaptureAccum = 0;
    this.replayOrderedFrames = [];
  }

  private resetReplayBuffer() {
    this.replayHead = 0;
    this.replayCount = 0;
    this.replayCaptureAccum = 0;
    this.replayOrderedFrames = [];
  }

  private captureReplayFrame(dt: number) {
    if (this.replayRing.length === 0) return;
    this.replayCaptureAccum += dt;
    if (this.replayCaptureAccum < 0.024) return;
    this.replayCaptureAccum = 0;

    const frame = this.replayRing[this.replayHead];
    frame.ballX = this.ball.pos.x;
    frame.ballY = this.ball.pos.y;
    frame.ballZ = this.ball.pos.z;
    frame.ballQuat.copy(this.ballVisual.ballMesh.quaternion);

    const limit = Math.min(frame.players.length, this.players.length);
    for (let i = 0; i < limit; i++) {
      const p = this.players[i];
      const sp = frame.players[i];
      sp.x = p.pos.x;
      sp.y = p.pos.y;
      sp.z = p.pos.z;
      sp.facing = p.facing;
      sp.diveTilt = p.diveTilt;
      sp.bodyY = p.visual.bodyGroup.position.y;
      sp.bodyRotX = p.visual.bodyGroup.rotation.x;
      sp.lLegX = p.visual.leftLeg.rotation.x;
      sp.rLegX = p.visual.rightLeg.rotation.x;
      sp.lKneeX = p.visual.leftKnee.rotation.x;
      sp.rKneeX = p.visual.rightKnee.rotation.x;
      sp.lArmX = p.visual.leftArm.rotation.x;
      sp.lArmZ = p.visual.leftArm.rotation.z;
      sp.rArmX = p.visual.rightArm.rotation.x;
      sp.rArmZ = p.visual.rightArm.rotation.z;
      sp.lElbowX = p.visual.leftElbow.rotation.x;
      sp.rElbowX = p.visual.rightElbow.rotation.x;
    }

    this.replayHead = (this.replayHead + 1) % this.maxReplayFrames;
    this.replayCount = Math.min(this.maxReplayFrames, this.replayCount + 1);
  }

  private startReplay(kind: 'goal' | 'save', subjectName: string) {
    const desiredCount = kind === 'goal' ? 115 : 85;
    const total = Math.min(this.replayCount, desiredCount);
    if (total < 16) {
      if (kind === 'goal') this.proceedAfterGoalAndReplay();
      return;
    }

    const ordered: ReplayFrameSample[] = [];
    const startIdx =
      (this.replayHead - total + this.maxReplayFrames) % this.maxReplayFrames;
    for (let i = 0; i < total; i++) {
      ordered.push(this.replayRing[(startIdx + i) % this.maxReplayFrames]);
    }
    this.replayOrderedFrames = ordered;

    if (kind === 'save') {
      this.liveResumeSnapshot = {
        ballPos: this.ball.pos.clone(),
        ballVel: this.ball.vel.clone(),
        ballSpinZ: this.ball.spinZ,
        carrierIndex: this.ball.carrierIndex,
        players: this.players.map((p) => ({
          x: p.pos.x,
          z: p.pos.z,
          vx: p.vel.x,
          vz: p.vel.z,
          facing: p.facing,
          diveTilt: p.diveTilt,
        })),
      };
    } else {
      this.liveResumeSnapshot = null;
    }

    const lastFrame = ordered[ordered.length - 1];
    this.replayStartPos.set(lastFrame.ballX, lastFrame.ballY, lastFrame.ballZ);
    this.phase = 'replay';
    this.replayKind = kind;
    this.replaySubjectName = subjectName;
    this.replayElapsed = 0;
    this.replayPlaybackPos = 0;
    this.replaySkipSent = false;
    this.chargeType = 'none';
    this.shotCharge = 0;
    this.emitHud();
  }

  private updateReplay(dt: number) {
    const frames = this.replayOrderedFrames;
    if (frames.length < 2) {
      this.finishReplayPhase();
      return;
    }

    this.replayElapsed += dt;
    if (!this.replaySkipSent && this.replayElapsed >= 0.55) {
      this.replaySkipSent = true;
      this.emitHud();
    }

    const maxIdx = frames.length - 1;
    this.replayPlaybackPos = Math.min(
      maxIdx + 14,
      this.replayPlaybackPos + dt * 41.667 * this.replaySpeed,
    );

    const clampedPos = Math.min(maxIdx, this.replayPlaybackPos);
    const i0 = Math.floor(clampedPos);
    const i1 = Math.min(maxIdx, i0 + 1);
    const alpha = clampedPos - i0;
    const f0 = frames[i0];
    const f1 = frames[i1];

    const bx = THREE.MathUtils.lerp(f0.ballX, f1.ballX, alpha);
    const by = THREE.MathUtils.lerp(f0.ballY, f1.ballY, alpha);
    const bz = THREE.MathUtils.lerp(f0.ballZ, f1.ballZ, alpha);
    this.ballVisual.root.position.set(bx, by, bz);
    this.ballVisual.shadowDisc.position.set(bx, 0.016, bz);
    const sScale = Math.max(0.45, 1 - (by - this.ball.radius) * 0.16);
    this.ballVisual.shadowDisc.scale.setScalar(sScale);
    _quat.slerpQuaternions(f0.ballQuat, f1.ballQuat, alpha);
    this.ballVisual.ballMesh.quaternion.copy(_quat);

    const pLimit = Math.min(
      this.players.length,
      f0.players.length,
      f1.players.length,
    );
    for (let i = 0; i < pLimit; i++) {
      const p = this.players[i];
      const s0 = f0.players[i];
      const s1 = f1.players[i];
      const px = THREE.MathUtils.lerp(s0.x, s1.x, alpha);
      const py = THREE.MathUtils.lerp(s0.y, s1.y, alpha);
      const pz = THREE.MathUtils.lerp(s0.z, s1.z, alpha);

      let faceDiff = ((s1.facing - s0.facing + Math.PI) % (Math.PI * 2)) - Math.PI;
      if (faceDiff < -Math.PI) faceDiff += Math.PI * 2;
      const facing = s0.facing + faceDiff * alpha;

      p.visual.root.position.set(px, py, pz);
      p.visual.root.rotation.y = facing;
      p.visual.root.rotation.z = THREE.MathUtils.lerp(
        s0.diveTilt,
        s1.diveTilt,
        alpha,
      );
      p.visual.bodyGroup.position.y = THREE.MathUtils.lerp(s0.bodyY, s1.bodyY, alpha);
      p.visual.bodyGroup.rotation.x = THREE.MathUtils.lerp(s0.bodyRotX, s1.bodyRotX, alpha);
      p.visual.leftLeg.rotation.x = THREE.MathUtils.lerp(s0.lLegX, s1.lLegX, alpha);
      p.visual.rightLeg.rotation.x = THREE.MathUtils.lerp(s0.rLegX, s1.rLegX, alpha);
      p.visual.leftKnee.rotation.x = THREE.MathUtils.lerp(s0.lKneeX, s1.lKneeX, alpha);
      p.visual.rightKnee.rotation.x = THREE.MathUtils.lerp(s0.rKneeX, s1.rKneeX, alpha);
      p.visual.leftArm.rotation.x = THREE.MathUtils.lerp(s0.lArmX, s1.lArmX, alpha);
      p.visual.leftArm.rotation.z = THREE.MathUtils.lerp(s0.lArmZ, s1.lArmZ, alpha);
      p.visual.rightArm.rotation.x = THREE.MathUtils.lerp(s0.rArmX, s1.rArmX, alpha);
      p.visual.rightArm.rotation.z = THREE.MathUtils.lerp(s0.rArmZ, s1.rArmZ, alpha);
      p.visual.leftElbow.rotation.x = THREE.MathUtils.lerp(s0.lElbowX, s1.lElbowX, alpha);
      p.visual.rightElbow.rotation.x = THREE.MathUtils.lerp(s0.rElbowX, s1.rElbowX, alpha);
    }

    const progress = clampedPos / maxIdx;
    this.updateReplayCamera(dt, progress);

    if (this.replayPlaybackPos >= maxIdx + 13) {
      this.finishReplayPhase();
    }
  }

  private updateReplayCamera(dt: number, progress: number) {
    const bx = this.ballVisual.root.position.x;
    const by = this.ballVisual.root.position.y;
    const bz = this.ballVisual.root.position.z;
    const goalDir = this.replayStartPos.x >= 0 ? 1 : -1;

    if (progress < 0.52) {
      const p1 = progress / 0.52;
      _v2.set(
        bx - goalDir * (4.6 - p1 * 1.1),
        1.75 + p1 * 0.45,
        bz + (this.replayStartPos.z >= 0 ? -1 : 1) * (4.4 - p1 * 0.9),
      );
      _v3.set(
        THREE.MathUtils.lerp(bx, this.replayStartPos.x, 0.32),
        Math.max(0.65, by + 0.3),
        bz,
      );
    } else {
      const p2 = (progress - 0.52) / 0.48;
      const orbitAng = (this.replayStartPos.z >= 0 ? 0.55 : -0.55) + p2 * 1.15;
      _v2.set(
        this.replayStartPos.x - goalDir * Math.cos(orbitAng) * 5.2,
        1.55 + Math.sin(p2 * Math.PI) * 0.85,
        this.replayStartPos.z + Math.sin(orbitAng) * 5.2,
      );
      _v3.set(
        THREE.MathUtils.lerp(bx, this.replayStartPos.x, 0.45),
        Math.max(0.7, by + 0.35),
        THREE.MathUtils.lerp(bz, this.replayStartPos.z, 0.45),
      );
    }

    const targetFov = progress > 0.6 ? 34 : 37;
    if (Math.abs(this.camera.fov - targetFov) > 0.05) {
      this.camera.fov = THREE.MathUtils.damp(this.camera.fov, targetFov, 5, dt);
      this.camera.updateProjectionMatrix();
    }

    this.camPos.x = THREE.MathUtils.damp(this.camPos.x, _v2.x, 6.4, dt);
    this.camPos.y = THREE.MathUtils.damp(this.camPos.y, _v2.y, 6.4, dt);
    this.camPos.z = THREE.MathUtils.damp(this.camPos.z, _v2.z, 6.4, dt);
    this.camLook.lerp(_v3, 1 - Math.exp(-8.5 * dt));

    this.camera.position.copy(this.camPos);
    this.camera.lookAt(this.camLook);
  }

  private finishReplayPhase() {
    const kind = this.replayKind;
    this.replayKind = null;
    this.replaySubjectName = '';
    this.replayOrderedFrames = [];

    if (this.camera && Math.abs(this.camera.fov - 44) > 0.05) {
      this.camera.fov = 44;
      this.camera.updateProjectionMatrix();
    }

    if (kind === 'save' && this.liveResumeSnapshot) {
      const snap = this.liveResumeSnapshot;
      this.liveResumeSnapshot = null;
      this.ball.pos.copy(snap.ballPos);
      this.ball.vel.copy(snap.ballVel);
      this.ball.spinZ = snap.ballSpinZ;
      this.ball.carrierIndex = snap.carrierIndex;
      const limit = Math.min(this.players.length, snap.players.length);
      for (let i = 0; i < limit; i++) {
        const p = this.players[i];
        const s = snap.players[i];
        p.pos.set(s.x, 0, s.z);
        p.vel.set(s.vx, 0, s.vz);
        p.facing = s.facing;
        p.diveTilt = s.diveTilt;
        p.visual.root.rotation.z = s.diveTilt;
      }
      this.syncPlayersToVisualImmediate();
      this.resetReplayBuffer();
      this.phase = 'playing';
      this.emitHud();
      return;
    }

    this.liveResumeSnapshot = null;
    this.proceedAfterGoalAndReplay();
  }

  private startKnockoutPenaltyShootout() {
    this.regHomeScore = this.homeScore;
    this.regAwayScore = this.awayScore;
    this.shootoutActive = true;
    this.homeScore = 0;
    this.awayScore = 0;
    this.setPieceRound = 1;
    this.setPieceMaxRounds = 5;
    this.setPieceTurn = 'home';
    this.homeKickResults = [];
    this.awayKickResults = [];

    // Ensure both sides have a goalkeeper (e.g., when Cup is played in 1v1 or 2v2 mode)
    const hasHomeGk = this.players.some((p) => p.team === 'home' && p.role === 'gk');
    const hasAwayGk = this.players.some((p) => p.team === 'away' && p.role === 'gk');
    const hl = this.dims.halfLength;
    const spawnShootoutGk = (
      id: string,
      name: string,
      team: 'home' | 'away',
      x: number,
    ) => {
      const visual = createPlayerModel({
        name,
        primaryColor: team === 'home' ? '#10b981' : '#f59e0b',
        secondaryColor: '#0f172a',
        shortsColor: '#0f172a',
        socksColor: '#0f172a',
        skinTone: '#cf9467',
        hairColor: '#1f2937',
        number: 1,
        isCaptain: false,
        isGoalkeeper: true,
        isReferee: false,
        textures: this.textures,
      });
      const ent: PlayerEntity = {
        id,
        name,
        number: 1,
        photoUrl: null,
        team,
        role: 'gk',
        isCaptain: false,
        pos: new THREE.Vector3(x, 0, 0),
        vel: new THREE.Vector3(0, 0, 0),
        homeAnchor: new THREE.Vector2(x, 0),
        facing: team === 'home' ? Math.PI / 2 : -Math.PI / 2,
        stamina: 1,
        pacMult: 1,
        shoMult: 1,
        pasMult: 1,
        driMult: 1,
        defMult: 1,
        kickCooldown: 0,
        stealCooldown: 0,
        kickAnimTimer: 0,
        throwAnimTimer: 0,
        slideTimer: 0,
        skillTimer: 0,
        skillSpinRemaining: 0,
        jumpTimer: 0,
        diveTilt: 0,
        runCycle: 0,
        goals: 0,
        assists: 0,
        shots: 0,
        passes: 0,
        tackles: 0,
        saves: 0,
        visual,
      };
      this.scene.add(visual.root);
      this.players.push(ent);
    };

    if (!hasHomeGk) {
      spawnShootoutGk('so_hgk', 'Youssef (GK)', 'home', -hl + 1.0);
    }
    if (!hasAwayGk) {
      const oppGk = this.tournamentMeta?.opponentClub?.roster.find(
        (r) => r.role === 'gk',
      );
      spawnShootoutGk('so_agk', oppGk?.name ?? 'Mano (GK)', 'away', hl - 1.0);
    }

    this.setupSetPieceRound();
    this.phase = 'countdown';
    this.countdownTimer = 1.4;
    sfx.playWhistle(false);
    sfx.playCrowdCheerSwell(0.95);
    this.commentator.trigger('kickoff');
    this.emitHud();
  }

  private handlePostMatchComplete() {
    const userWon = this.decidedByPenalties
      ? this.penaltyHomeScore > this.penaltyAwayScore
      : this.homeScore > this.awayScore;
    if (
      (this.tournamentMeta?.round === 'final' ||
        this.streetCupMeta?.round === 'final') &&
      userWon
    ) {
      this.startTrophyCeremony();
      return;
    }
    this.finishMatch();
  }

  private startTrophyCeremony() {
    this.phase = 'trophy';
    this.trophyTimer = 6.2;
    this.trophyElapsed = 0;
    this.trophySkipSent = false;
    this.chargeType = 'none';
    this.shotCharge = 0;
    this.hideSetPieceGuides();
    if (this.ballVisual) {
      this.ballVisual.root.visible = false;
      this.ballVisual.shadowDisc.visible = false;
    }

    if (this.trophyVisual) {
      this.scene.remove(this.trophyVisual.root);
      this.trophyVisual.dispose();
      this.trophyVisual = null;
    }
    this.trophyVisual = createTrophyModel();
    this.trophyVisual.root.position.set(0, 0, 0);
    this.scene.add(this.trophyVisual.root);

    const homeSquad = this.players.filter((p) => p.team === 'home');
    const awaySquad = this.players.filter((p) => p.team === 'away');
    homeSquad.forEach((p, idx) => {
      p.vel.set(0, 0, 0);
      p.diveTilt = 0;
      p.visual.root.rotation.z = 0;
      if (idx === 0) {
        p.pos.set(-0.9, 0, 0);
      } else {
        const side = idx % 2 === 1 ? -1 : 1;
        const rank = Math.ceil(idx / 2);
        p.pos.set(-1.35 - rank * 0.45, 0, side * (1.35 + (rank - 1) * 1.1));
      }
      p.facing = Math.PI / 2;
      p.visual.root.position.copy(p.pos);
      p.visual.root.rotation.y = p.facing;
    });
    awaySquad.forEach((p, idx) => {
      p.vel.set(0, 0, 0);
      p.diveTilt = 0;
      p.visual.root.rotation.z = 0;
      p.pos.set(6.8 + (idx % 2) * 1.1, 0, (idx - 2) * 1.4);
      p.facing = -Math.PI / 2;
      p.visual.root.position.copy(p.pos);
      p.visual.root.rotation.y = p.facing;
    });

    this.spawnConfettiBurst(0, 2.6, 0, 28);
    this.spawnConfettiBurst(-1.2, 2.4, 1.4, 18);
    this.spawnConfettiBurst(-1.2, 2.4, -1.4, 18);
    sfx.playWhistle(true);
    sfx.playGoalCheer();
    this.commentator.trigger('fulltime_win');
    this.emitHud();
  }

  private updateTrophyCeremony(simDt: number, dt: number) {
    this.trophyTimer -= dt;
    this.trophyElapsed += dt;
    const t = this.trophyElapsed;

    if (!this.trophySkipSent && this.trophyElapsed >= 1.1) {
      this.trophySkipSent = true;
      this.emitHud();
    }

    if (this.trophyVisual) {
      this.trophyVisual.cupGroup.rotation.y += dt * 0.85;
      this.trophyVisual.cupGroup.position.y = Math.max(0, Math.sin(t * 2.8) * 0.14);
      this.trophyVisual.haloMesh.rotation.z += dt * 1.4;
      const haloScale = 1 + Math.sin(t * 4) * 0.08;
      this.trophyVisual.haloMesh.scale.setScalar(haloScale);
    }

    if (Math.floor((t - dt) * 0.8) < Math.floor(t * 0.8)) {
      this.spawnConfettiBurst((Math.random() - 0.5) * 3, 2.6, (Math.random() - 0.5) * 3, 18);
    }

    let homeIdx = 0;
    for (const p of this.players) {
      p.visual.selectionRing.visible = false;
      p.visual.aimArrow.visible = false;
      p.visual.overheadCursor.visible = false;
      p.visual.overheadNameSprite.visible = false;
      p.visual.nextSwitchCursor.visible = false;
      p.visual.powerBarGroup.visible = false;
      p.visual.teammateRing.visible = false;

      if (p.team === 'home') {
        const hop =
          homeIdx === 0
            ? Math.abs(Math.sin(t * 3.6)) * 0.24
            : Math.abs(Math.sin(t * 4.8 + homeIdx * 1.1)) * 0.22;
        p.visual.bodyGroup.position.y = hop;
        p.visual.bodyGroup.rotation.x = -0.08;
        p.visual.leftLeg.rotation.set(-0.08, 0, -0.1);
        p.visual.rightLeg.rotation.set(0.08, 0, 0.1);
        p.visual.leftKnee.rotation.x = 0.2;
        p.visual.rightKnee.rotation.x = 0.2;
        const wave = Math.sin(t * 7.2 + homeIdx) * 0.18;
        p.visual.leftArm.rotation.set(-2.55 + wave, 0, -0.42);
        p.visual.rightArm.rotation.set(-2.55 - wave, 0, 0.42);
        p.visual.leftElbow.rotation.x = -0.25;
        p.visual.rightElbow.rotation.x = -0.25;
        homeIdx += 1;
      } else {
        p.visual.bodyGroup.position.y = THREE.MathUtils.damp(
          p.visual.bodyGroup.position.y,
          0,
          10,
          simDt,
        );
      }
    }

    this.updateTrophyCamera(dt);

    if (this.trophyTimer <= 0) {
      this.finishTrophyCeremony();
    }
  }

  private updateTrophyCamera(dt: number) {
    const t = this.trophyElapsed;
    const ang = -0.65 + t * 0.38;
    const dist = 6.4 - Math.min(1.1, t * 0.22);
    _v2.set(Math.cos(ang) * dist, 1.95 + Math.sin(t * 0.7) * 0.3, Math.sin(ang) * dist);
    _v3.set(-0.35, 1.28, 0);

    if (Math.abs(this.camera.fov - 38) > 0.05) {
      this.camera.fov = THREE.MathUtils.damp(this.camera.fov, 38, 4.5, dt);
      this.camera.updateProjectionMatrix();
    }
    this.camPos.x = THREE.MathUtils.damp(this.camPos.x, _v2.x, 4.8, dt);
    this.camPos.y = THREE.MathUtils.damp(this.camPos.y, _v2.y, 4.8, dt);
    this.camPos.z = THREE.MathUtils.damp(this.camPos.z, _v2.z, 4.8, dt);
    this.camLook.lerp(_v3, 1 - Math.exp(-6.5 * dt));

    this.camera.position.copy(this.camPos);
    this.camera.lookAt(this.camLook);
  }

  private finishTrophyCeremony() {
    if (this.trophyVisual) {
      this.scene.remove(this.trophyVisual.root);
      this.trophyVisual.dispose();
      this.trophyVisual = null;
    }
    if (this.ballVisual) {
      this.ballVisual.root.visible = true;
      this.ballVisual.shadowDisc.visible = true;
    }
    this.finishMatch();
  }

  private finishMatch() {
    this.phase = 'fulltime';
    this.chargeType = 'none';
    this.shotCharge = 0;
    this.clearConfetti();
    if (this.camera && Math.abs(this.camera.fov - 44) > 0.05) {
      this.camera.fov = 44;
      this.camera.updateProjectionMatrix();
    }
    sfx.playWhistle(true);
    const won = this.decidedByPenalties
      ? this.penaltyHomeScore > this.penaltyAwayScore
      : this.homeScore > this.awayScore;
    const draw = !this.decidedByPenalties && this.homeScore === this.awayScore;
    this.commentator.trigger(
      won ? 'fulltime_win' : draw ? 'fulltime_draw' : 'fulltime_loss',
    );
    const snap = this.buildSnapshot();
    this.onHudUpdate(snap);
    this.onMatchEnd(snap);
  }

  private emitHud() {
    this.onHudUpdate(this.buildSnapshot());
  }

  public dispose() {
    this.disposed = true;
    cancelAnimationFrame(this.frameId);
    clearTimeout(this.frameId);
    this.unbindListeners();
    this.resizeObserver?.disconnect();
    this.clearEntities();
    this.ballVisual?.dispose();
    this.particleGeo?.dispose();
    this.dustMat?.dispose();
    this.trailMat?.dispose();
    this.confettiGeo?.dispose();
    for (const mat of this.confettiMats) {
      mat.dispose();
    }
    this.setPieceArcGeo?.dispose();
    this.setPieceRingGeo?.dispose();
    this.setPieceCenterGeo?.dispose();
    this.setPieceRingMat?.dispose();
    this.setPieceDotMat?.dispose();
    this.textures?.dispose();
    this.pmremEnvTex?.dispose();
    if (this.renderer) {
      this.renderer.dispose();
      if (this.renderer.domElement.parentNode === this.container) {
        this.container.removeChild(this.renderer.domElement);
      }
    }
  }
}
