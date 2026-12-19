import { GAME_ASSETS, StarPartnerId } from './assets';

export type GameMode =
  | 'open_world'
  | 'tournament'
  | 'squad_5v5'
  | '1v1'
  | 'ahmed_vs_zaki'
  | 'shared_goal'
  | '2v2'
  | '5v5'
  | 'penalties'
  | 'free_kicks'
  | 'training';
export type Difficulty = 'easy' | 'medium' | 'hard';
export type SkillMoveType = 'rainbow' | 'ronaldo' | 'roulette' | 'heel_to_heel';
export type CameraMode = 'dynamic_wide' | 'broadcast' | 'action' | 'overhead';
export type GraphicsQuality = 'low' | 'medium' | 'high' | 'ultra';
export type FrameRateOption = 30 | 60 | 90;
export type StadiumLightingLevel = 'low' | 'medium' | 'high';
export type GameplaySpeed = -1 | 0 | 1 | 2;
export type Language = 'ar' | 'en';
export type StadiumTheme = 'night_champions' | 'grand_dome' | 'daylight_classic';
export type BallStyle =
  | 'ucl_star'
  | 'ucl_bluered'
  | 'classic_leather'
  | 'pro2027';
export type TeamControlStyle = 'auto_switch' | 'squad_sync';
export type SetPieceResult = 'goal' | 'miss' | 'pending';
export type SetPieceState = 'none' | 'aiming' | 'runup' | 'flight' | 'result';
export type RestartKind = 'none' | 'kick_in' | 'corner' | 'goal_kick';
export type AIPassSupportStyle = 'triangular' | 'balanced' | 'direct';
export type AIPressingStyle = 'tactical_high' | 'mid_block' | 'compact';
export type CelebrationStyle = 'siuuu' | 'knee_slide' | 'airplane' | 'team_salute';
export type TacticalPlanId =
  | 'balanced'
  | 'tiki_taka'
  | 'high_press'
  | 'counter_wings'
  | 'park_bus';
export type TacticalMentality = 'defensive' | 'balanced' | 'attacking';

export interface TacticalGameplanConfig {
  planId: TacticalPlanId;
  mentality: TacticalMentality;
}

export const DEFAULT_TACTICAL_GAMEPLAN: TacticalGameplanConfig = {
  planId: 'balanced',
  mentality: 'balanced',
};

export interface AIBehaviorConfig {
  enabled: boolean;
  inertia: number;
  passSupport: AIPassSupportStyle;
  pressing: AIPressingStyle;
  zonalMarking: boolean;
  firstTouchControl: boolean;
  ballSpinDecay: number;
}

export const DEFAULT_AI_BEHAVIOR: AIBehaviorConfig = {
  enabled: true,
  inertia: 0.92,
  passSupport: 'triangular',
  pressing: 'tactical_high',
  zonalMarking: true,
  firstTouchControl: true,
  ballSpinDecay: 0.98,
};

export interface AudioVolumeSettings {
  commentary: number;
  crowd: number;
  sfx: number;
}

export const DEFAULT_AUDIO_VOLUMES: AudioVolumeSettings = {
  commentary: 85,
  crowd: 80,
  sfx: 85,
};

export interface GameSettings {
  graphicsQuality: GraphicsQuality;
  frameRate: FrameRateOption;
  stadiumLighting: StadiumLightingLevel;
  gameplaySpeed: GameplaySpeed;
  realisticPhysics: boolean;
  cameraMode: CameraMode;
  realismModApplied: boolean;
  aiBehavior: AIBehaviorConfig;
  audioVolumes: AudioVolumeSettings;
}

export const DEFAULT_GAME_SETTINGS: GameSettings = {
  graphicsQuality: 'medium',
  frameRate: 60,
  stadiumLighting: 'high',
  gameplaySpeed: 0,
  realisticPhysics: true,
  cameraMode: 'dynamic_wide',
  realismModApplied: true,
  aiBehavior: DEFAULT_AI_BEHAVIOR,
  audioVolumes: DEFAULT_AUDIO_VOLUMES,
};

export type MatchPhase =
  | 'menu'
  | 'countdown'
  | 'playing'
  | 'goal'
  | 'replay'
  | 'trophy'
  | 'paused'
  | 'fulltime';

export type ReplayKind = 'none' | 'goal' | 'save';
export type DerbyPlayerId = 'ahmed' | 'zaki' | 'ibrahim';

export const AHMED_PHOTO_URL = GAME_ASSETS.players.ahmed;

export type KitPattern = 'solid' | 'stripes' | 'sash' | 'hoops' | 'split';
export type BadgeShape = 'shield' | 'circle' | 'diamond' | 'banner';
export type BadgeEmblem = 'star' | 'crown' | 'wings' | 'bolt' | 'flame' | 'ball';

export interface TeamKitConfig {
  teamName: string;
  primaryColor: string;
  secondaryColor: string;
  shortsColor: string;
  socksColor: string;
  pattern: KitPattern;
  badgeShape: BadgeShape;
  badgeEmblem: BadgeEmblem;
  badgePrimary: string;
  badgeAccent: string;
  badgeText: string;
}

export const DEFAULT_TEAM_KIT: TeamKitConfig = {
  teamName: 'AHMED FC',
  primaryColor: '#dc2626',
  secondaryColor: '#f8fafc',
  shortsColor: '#dc2626',
  socksColor: '#dc2626',
  pattern: 'solid',
  badgeShape: 'shield',
  badgeEmblem: 'crown',
  badgePrimary: '#dc2626',
  badgeAccent: '#fbbf24',
  badgeText: 'AH',
};

export type TournamentRound = 'group' | 'qf' | 'sf' | 'final';
export type TournamentFormat = '5v5' | '2v2' | '1v1';
export type TournamentStatus = 'in_progress' | 'champion' | 'eliminated';
export type TournamentTiebreaker = 'penalties' | 'golden_goal';

export interface TournamentClubPlayer {
  name: string;
  nameAr: string;
  number: number;
  role: 'gk' | 'def' | 'mid' | 'fwd';
  skin: string;
  hair: string;
  photoUrl?: string | null;
}

export interface TournamentClub {
  id: string;
  name: string;
  nameAr: string;
  shortCode: string;
  primaryColor: string;
  secondaryColor: string;
  starLeader?: StarPartnerId | 'zaki' | 'ibrahim';
  isUser?: boolean;
  rating: number;
  roster: TournamentClubPlayer[];
}

export interface TournamentMatch {
  id: string;
  round: TournamentRound;
  groupId?: 'A' | 'B' | 'C' | 'D';
  matchday?: number;
  slotIndex: number;
  homeClub: TournamentClub | null;
  awayClub: TournamentClub | null;
  homeScore: number | null;
  awayScore: number | null;
  winnerId: string | null;
  isDraw?: boolean;
  decidedByGoldenGoal?: boolean;
  decidedByPenalties?: boolean;
  penaltyHomeScore?: number;
  penaltyAwayScore?: number;
}

export interface TournamentGroup {
  id: 'A' | 'B' | 'C' | 'D';
  name: string;
  nameAr: string;
  clubIds: string[];
}

export interface GroupStandingRow {
  club: TournamentClub;
  played: number;
  won: number;
  drawn: number;
  lost: number;
  gf: number;
  ga: number;
  gd: number;
  pts: number;
}

export interface TournamentState {
  id: string;
  format: TournamentFormat;
  tiebreaker: TournamentTiebreaker;
  twoVTwoWithGk?: boolean;
  currentRound: TournamentRound;
  status: TournamentStatus;
  groups: TournamentGroup[];
  clubs: TournamentClub[];
  matches: TournamentMatch[];
  championClub: TournamentClub | null;
  userGoalsTotal: number;
  createdAt: number;
}

export interface TournamentMatchMeta {
  matchId: string;
  round: TournamentRound;
  opponentClub: TournamentClub;
  isKnockout: boolean;
  tiebreaker: TournamentTiebreaker;
}

export interface StreetBaller {
  id: string;
  name: string;
  nameAr: string;
  number: number;
  skin: string;
  hair: string;
  jerseyColor: string;
  accentColor: string;
  photoUrl?: string | null;
  rating: number;
  isUser?: boolean;
}

export interface StreetCupMatch {
  id: string;
  round: TournamentRound;
  groupId?: 'A' | 'B' | 'C' | 'D';
  matchday?: number;
  slotIndex: number;
  homeBaller: StreetBaller | null;
  awayBaller: StreetBaller | null;
  homeScore: number | null;
  awayScore: number | null;
  winnerId: string | null;
  isDraw?: boolean;
  decidedByGoldenGoal?: boolean;
}

export interface StreetCupGroup {
  id: 'A' | 'B' | 'C' | 'D';
  name: string;
  nameAr: string;
  ballerIds: string[];
}

export interface StreetGroupStandingRow {
  baller: StreetBaller;
  played: number;
  won: number;
  drawn: number;
  lost: number;
  gf: number;
  ga: number;
  gd: number;
  pts: number;
}

export interface StreetCupState {
  id: string;
  currentRound: TournamentRound;
  status: TournamentStatus;
  groups: StreetCupGroup[];
  ballers: StreetBaller[];
  matches: StreetCupMatch[];
  championBaller: StreetBaller | null;
  userGoalsTotal: number;
  createdAt: number;
}

export interface StreetCupMatchMeta {
  matchId: string;
  round: TournamentRound;
  opponent: StreetBaller;
  isKnockout: boolean;
}

export type CardPosition = 'GK' | 'DEF' | 'MID' | 'FWD';
export type CardRarity = 'starter' | 'bronze' | 'gold' | 'icon';
export type PackTierId = 'bronze' | 'gold' | 'legend';

export interface CardStats {
  pac: number;
  sho: number;
  pas: number;
  dri: number;
  def: number;
  phy: number;
}

export interface PlayerCard {
  id: string;
  name: string;
  nameAr: string;
  shortName: string;
  number: number;
  ovr: number;
  position: CardPosition;
  rarity: CardRarity;
  nationCode: string;
  nationName: string;
  nationNameAr?: string;
  clubTag: string;
  clubName?: string;
  clubNameAr?: string;
  league?: string;
  leagueAr?: string;
  accentColor: string;
  skin: string;
  hair: string;
  photoUrl: string | null;
  stats: CardStats;
  isFreeStarter?: boolean;
}

export type CardLevelsMap = Record<string, number>;

export interface SquadLineupConfig {
  starters: string[]; // exactly 5 card IDs: [GK, DEF, MID, FWD1, FWD2]
  subs: string[]; // exactly 3 card IDs: [SUB1, SUB2, SUB3]
}

export interface GemRewardBreakdown {
  total: number;
  base: number;
  resultBonus: number;
  goalBonus: number;
  cupBonus: number;
  onlineBonus: number;
  upgradeCoinsTotal?: number;
  difficulty: Difficulty;
  labelKey: 'win' | 'draw' | 'loss' | 'cup';
}

export type TopupOrderStatus = 'pending' | 'approved' | 'rejected';
export type TopupOrderKind = 'gems' | 'coins' | 'card';

export interface TopupOrder {
  id: string;
  ownerId: string;
  displayName: string;
  packageId: string;
  packageTitle: string;
  kind: TopupOrderKind;
  amount: number;
  cardId?: string;
  priceEgp: number;
  walletType?: string;
  senderPhone: string;
  referenceCode: string;
  status: TopupOrderStatus;
  claimed: boolean;
  createdAtMs: number;
}

export type OnlineGameMode = 'squad_5v5' | '2v2' | '1v1' | 'penalties';

export interface OnlineSquadSlot {
  id: string;
  name: string;
  nameAr: string;
  number: number;
  ovr: number;
  position: CardPosition;
  photoUrl: string | null;
  skin: string;
  hair: string;
  stats: CardStats;
}

export interface MatchConfig {
  mode: GameMode;
  difficulty: Difficulty;
  durationSeconds: number;
  stadiumTheme: StadiumTheme;
  ballStyle: BallStyle;
  controlStyle: TeamControlStyle;
  partner2v2: StarPartnerId;
  twoVTwoWithGk?: boolean;
  derbyHomePlayer?: DerbyPlayerId;
  derbyAwayPlayer?: DerbyPlayerId;
  streetRivalId?: string;
  streetCupMeta?: StreetCupMatchMeta;
  teamKit?: TeamKitConfig;
  tactics?: TacticalGameplanConfig;
  tournamentMeta?: TournamentMatchMeta;
  customSquad?: {
    starters: OnlineSquadSlot[];
    subs: OnlineSquadSlot[];
  };
}

export interface MatchStats {
  homeShots: number;
  awayShots: number;
  homePasses: number;
  awayPasses: number;
  homePossessionTime: number;
  awayPossessionTime: number;
}

export interface RadarDot {
  x: number; // normalized -1..1
  z: number; // normalized -1..1
  team: 'home' | 'away';
  isActive: boolean;
  isGk: boolean;
}

export interface SquadMemberHud {
  index: number;
  cardId?: string;
  name: string;
  number: number;
  role: 'gk' | 'def' | 'mid' | 'fwd';
  ovr?: number;
  stamina?: number;
  photoUrl: string | null;
  isActive: boolean;
}

export interface BenchSubHud {
  subIndex: number;
  cardId: string;
  name: string;
  nameAr: string;
  number: number;
  position: CardPosition;
  ovr: number;
  photoUrl: string | null;
  used: boolean;
}

export type TrainingDrillStage = 'dribble' | 'pass' | 'shoot';

export interface PlayerMatchStat {
  id: string;
  name: string;
  number: number;
  team: 'home' | 'away';
  role: 'gk' | 'def' | 'mid' | 'fwd';
  photoUrl: string | null;
  goals: number;
  assists: number;
  shots: number;
  passes: number;
  tackles: number;
  saves: number;
  rating: number;
}

export interface PlayerCareerStat {
  key: string;
  name: string;
  number: number;
  role: 'gk' | 'def' | 'mid' | 'fwd';
  photoUrl: string | null;
  matches: number;
  goals: number;
  assists: number;
  shots: number;
  passes: number;
  tackles: number;
  saves: number;
  bestRating: number;
  ratingSum: number;
  mvpCount: number;
}

export interface HudSnapshot {
  phase: MatchPhase;
  mode: GameMode;
  stadiumTheme: StadiumTheme;
  ballStyle: BallStyle;
  controlStyle: TeamControlStyle;
  teamKit: TeamKitConfig;
  tactics: TacticalGameplanConfig;
  homeScore: number;
  awayScore: number;
  awayDisplayName: string;
  awayDisplayNameAr: string;
  timeRemaining: number;
  countdownValue: number;
  lastScorerName: string;
  lastScorerPhoto: string | null;
  lastScorerTeam: 'home' | 'away' | null;
  celebrationStyle: CelebrationStyle | null;
  celebrationCanSkip: boolean;
  replayKind: ReplayKind;
  replaySubjectName: string;
  replayCanSkip: boolean;
  trophyCanSkip: boolean;
  shootoutActive: boolean;
  activePlayerName: string;
  activePlayerNumber: number;
  activePlayerPhoto: string | null;
  squadMembers: SquadMemberHud[];
  benchSubs: BenchSubHud[];
  subsUsedCount: number;
  isOnlineMatch: boolean;
  onlineRoomCode: string | null;
  onlineOpponentName: string | null;
  onlinePingMs: number | null;
  stamina: number; // 0..1
  shotCharge: number; // 0..1
  chargeType: 'none' | 'shoot' | 'pass' | 'through' | 'cross';
  isFinesse: boolean;
  carrierName: string | null;
  teamPressActive: boolean;
  stats: MatchStats;
  cameraMode: CameraMode;
  radarPlayers: RadarDot[];
  radarBall: { x: number; z: number };
  commentaryText: string | null;
  commentaryHighlight: boolean;
  setPieceRound: number;
  setPieceMaxRounds: number;
  setPieceTurn: 'home' | 'away';
  setPieceState: SetPieceState;
  setPieceDiveZone: 'left' | 'center' | 'right' | null;
  freeKickAimSide: 'left' | 'right' | null;
  twoVTwoWithGk: boolean;
  homeKickResults: SetPieceResult[];
  awayKickResults: SetPieceResult[];
  restartKind: RestartKind;
  restartTeam: 'home' | 'away' | null;
  decidedByPenalties: boolean;
  penaltyHomeScore: number;
  penaltyAwayScore: number;
  trainingDrillStage: TrainingDrillStage;
  trainingDrillsCompleted: number;
  nearbyPortalMode: GameMode | null;
  playerStats: PlayerMatchStat[];
  tournamentMeta: TournamentMatchMeta | null;
  streetCupMeta: StreetCupMatchMeta | null;
  goldenGoalActive: boolean;
  realismModApplied: boolean;
  webglError: string | null;
}

export interface CareerRecord {
  matchesPlayed: number;
  wins: number;
  goalsScored: number;
  currentStreak: number;
  bestStreak: number;
  cupsWon: number;
}

export interface PitchDimensions {
  halfLength: number; // X axis (-halfLength .. +halfLength)
  halfWidth: number; // Z axis (-halfWidth .. +halfWidth)
  goalHalfWidth: number;
  goalHeight: number;
  goalDepth: number;
  wallRebound: number;
}

export const PITCH_CONFIGS: Record<GameMode, PitchDimensions> = {
  open_world: {
    halfLength: 27,
    halfWidth: 17.5,
    goalHalfWidth: 3.3,
    goalHeight: 2.44,
    goalDepth: 2.1,
    wallRebound: 0.72,
  },
  tournament: {
    halfLength: 25,
    halfWidth: 15.5,
    goalHalfWidth: 3.5,
    goalHeight: 2.55,
    goalDepth: 2.3,
    wallRebound: 0.68,
  },
  '1v1': {
    halfLength: 14.5,
    halfWidth: 9.2,
    goalHalfWidth: 0.92,
    goalHeight: 1.05,
    goalDepth: 0.85,
    wallRebound: 0.84,
  },
  ahmed_vs_zaki: {
    halfLength: 16.5,
    halfWidth: 10.6,
    goalHalfWidth: 0.95,
    goalHeight: 1.08,
    goalDepth: 0.88,
    wallRebound: 0.8,
  },
  shared_goal: {
    halfLength: 14.5,
    halfWidth: 9.8,
    goalHalfWidth: 2.85,
    goalHeight: 2.38,
    goalDepth: 1.95,
    wallRebound: 0.84,
  },
  '2v2': {
    halfLength: 16.5,
    halfWidth: 11,
    goalHalfWidth: 1.05,
    goalHeight: 1.15,
    goalDepth: 0.95,
    wallRebound: 0.78,
  },
  '5v5': {
    halfLength: 25,
    halfWidth: 15.5,
    goalHalfWidth: 3.5,
    goalHeight: 2.55,
    goalDepth: 2.3,
    wallRebound: 0.68,
  },
  squad_5v5: {
    halfLength: 25,
    halfWidth: 15.5,
    goalHalfWidth: 3.5,
    goalHeight: 2.55,
    goalDepth: 2.3,
    wallRebound: 0.68,
  },
  penalties: {
    halfLength: 25,
    halfWidth: 15.5,
    goalHalfWidth: 3.66,
    goalHeight: 2.44,
    goalDepth: 2.3,
    wallRebound: 0.55,
  },
  free_kicks: {
    halfLength: 25,
    halfWidth: 15.5,
    goalHalfWidth: 3.66,
    goalHeight: 2.44,
    goalDepth: 2.3,
    wallRebound: 0.55,
  },
  training: {
    halfLength: 21,
    halfWidth: 13.5,
    goalHalfWidth: 3.3,
    goalHeight: 2.44,
    goalDepth: 2.1,
    wallRebound: 0.62,
  },
};

export const LARGE_2V2_GOAL_DIMS = {
  goalHalfWidth: 2.95,
  goalHeight: 2.38,
  goalDepth: 2.0,
} as const;
