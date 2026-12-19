/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import type { User } from 'firebase/auth';
import { useEffect, useRef, useState } from 'react';
import { AIBehaviorModal } from './components/AIBehaviorModal';
import { ControlsGuideModal } from './components/ControlsGuideModal';
import { GameHUD } from './components/GameHUD';
import { KitCustomizerModal } from './components/KitCustomizerModal';
import { MenuOverlay } from './components/MenuOverlay';
import { ModManagerModal } from './components/ModManagerModal';
import {
  OnlineFaceOffOverlay,
  type OnlineMatchupInfo,
} from './components/OnlineFaceOffOverlay';
import { OnlineLobbyModal } from './components/OnlineLobbyModal';
import { PackShopModal } from './components/PackShopModal';
import { PlayerStatsModal } from './components/PlayerStatsModal';
import { SettingsModal } from './components/SettingsModal';
import { SquadBuilderModal } from './components/SquadBuilderModal';
import { StoreModal } from './components/StoreModal';
import { StreetCupModal } from './components/StreetCupModal';
import { SubstitutionsModal } from './components/SubstitutionsModal';
import { TacticsModal } from './components/TacticsModal';
import { TouchControls } from './components/TouchControls';
import { TournamentBracketModal } from './components/TournamentBracketModal';
import { WelcomeCoachModal } from './components/WelcomeCoachModal';
import { StarPartnerId } from './game/assets';
import { sfx } from './game/audio';
import {
  ALL_CARD_IDS,
  buildUpgradedOnlineSquadPayload,
  calculateMatchGemsReward,
  cardIdsToOnlineSlots,
  DEFAULT_OWNED_CARD_IDS,
  DEFAULT_SQUAD_LINEUP,
  getCardUpgradeCost,
  isOwnerAccountEmail,
  MAX_CARD_LEVEL,
  OWNER_GEMS,
  OWNER_UPGRADE_COINS,
  sanitizeSquadLineup,
  STARTING_GEMS,
  STARTING_UPGRADE_COINS,
  type StorePackage,
} from './game/cards';
import {
  decideTopupOrderAdmin,
  deriveAccountCode,
  fetchAllTopupOrdersAdmin,
  fetchMyTopupOrders,
  findClubByAccountCodeAdmin,
  loadCloudClubProfile,
  markTopupOrderClaimed,
  saveCloudClubProfile,
  sendOwnerGiftAdmin,
  signInWithGoogleClub,
  signOutClub,
  submitCustomTopupOrder,
  submitTopupOrder,
  subscribeFirebaseAuth,
} from './game/firebaseClub';
import { FootballEngine } from './game/FootballEngine';
import { OnlineLobbyStatus, OnlineMatchClient } from './game/onlineClient';
import type { OnlinePlayerPayload } from './game/onlineProtocol';
import {
  createNewStreetCup,
  getStreetOpponentForMatch,
  recordUserStreetMatchResult,
} from './game/streetTournament';
import {
  createTournamentBracket,
  getOpponentForMatch,
  recordUserTournamentMatchResult,
  syncUserClubInTournament,
} from './game/tournament';
import {
  AHMED_PHOTO_URL,
  AIBehaviorConfig,
  BallStyle,
  CameraMode,
  CardLevelsMap,
  CareerRecord,
  DEFAULT_AI_BEHAVIOR,
  DEFAULT_AUDIO_VOLUMES,
  DEFAULT_GAME_SETTINGS,
  DEFAULT_TACTICAL_GAMEPLAN,
  DEFAULT_TEAM_KIT,
  DerbyPlayerId,
  Difficulty,
  GameMode,
  GameSettings,
  GemRewardBreakdown,
  HudSnapshot,
  Language,
  MatchConfig,
  OnlineGameMode,
  PlayerCard,
  PlayerCareerStat,
  PlayerMatchStat,
  SquadLineupConfig,
  StadiumTheme,
  StreetCupMatch,
  StreetCupState,
  TacticalGameplanConfig,
  TeamControlStyle,
  TeamKitConfig,
  TopupOrder,
  TournamentFormat,
  TournamentMatch,
  TournamentState,
  TournamentTiebreaker,
} from './game/types';

const CAREER_STORAGE_KEY = 'ahmedhanyfc_career_v1';
const PLAYER_STATS_STORAGE_KEY = 'ahmedhanyfc_player_stats_v1';
const SETTINGS_STORAGE_KEY = 'ahmedhanyfc_settings_v2';
const KIT_STORAGE_KEY = 'ahmedhanyfc_kit_v1';
const TACTICS_STORAGE_KEY = 'ahmedhanyfc_tactics_v1';
const TOURNAMENT_STORAGE_KEY = 'ahmedhanyfc_tournament_v1';
const STREET_CUP_STORAGE_KEY = 'ahmedhanyfc_street_cup_v1';
const ONBOARDED_STORAGE_KEY = 'ahmedhanyfc_onboarded_v2';
const GEMS_STORAGE_KEY = 'ahmedhanyfc_gems_v1';
const UPGRADE_COINS_STORAGE_KEY = 'ahmedhanyfc_upgrade_coins_v1';
const CARD_LEVELS_STORAGE_KEY = 'ahmedhanyfc_card_levels_v1';
const CARDS_STORAGE_KEY = 'ahmedhanyfc_cards_v1';
const SQUAD_STORAGE_KEY = 'ahmedhanyfc_squad_v1';
const ONLINE_WINS_STORAGE_KEY = 'ahmedhanyfc_online_wins_v1';
const STARTER_GIFT_KEY = 'ahmedhanyfc_starter_gift_v1';
const ACCOUNT_CODE_STORAGE_KEY = 'ahmedhanyfc_account_code_v1';

function loadGuestAccountCode(): string {
  try {
    const raw = localStorage.getItem(ACCOUNT_CODE_STORAGE_KEY);
    if (raw && /^[0-9]{6,12}$/.test(raw)) return raw;
    const generated = String(1000000 + Math.floor(Math.random() * 9000000));
    localStorage.setItem(ACCOUNT_CODE_STORAGE_KEY, generated);
    return generated;
  } catch {
    return '1000001';
  }
}

function loadGems(): number {
  try {
    const raw = localStorage.getItem(GEMS_STORAGE_KEY);
    if (raw === null) return STARTING_GEMS;
    const parsed = Number(raw);
    return Number.isFinite(parsed) && parsed >= 0 ? Math.round(parsed) : STARTING_GEMS;
  } catch {
    return STARTING_GEMS;
  }
}

function loadUpgradeCoins(): number {
  try {
    const raw = localStorage.getItem(UPGRADE_COINS_STORAGE_KEY);
    if (raw === null) return STARTING_UPGRADE_COINS;
    const parsed = Number(raw);
    return Number.isFinite(parsed) && parsed >= 0
      ? Math.round(parsed)
      : STARTING_UPGRADE_COINS;
  } catch {
    return STARTING_UPGRADE_COINS;
  }
}

function loadCardLevels(): CardLevelsMap {
  try {
    const raw = localStorage.getItem(CARD_LEVELS_STORAGE_KEY);
    if (!raw) return {};
    const parsed = JSON.parse(raw) as Record<string, unknown>;
    if (!parsed || typeof parsed !== 'object' || Array.isArray(parsed)) return {};
    const out: CardLevelsMap = {};
    for (const [k, v] of Object.entries(parsed)) {
      const n = Math.floor(Number(v));
      if (Number.isFinite(n) && n > 0) out[k] = Math.min(MAX_CARD_LEVEL, n);
    }
    return out;
  } catch {
    return {};
  }
}

function loadOwnedCards(): string[] {
  try {
    const raw = localStorage.getItem(CARDS_STORAGE_KEY);
    if (!raw) return [...DEFAULT_OWNED_CARD_IDS];
    const parsed = JSON.parse(raw);
    if (!Array.isArray(parsed)) return [...DEFAULT_OWNED_CARD_IDS];
    return Array.from(
      new Set([
        ...DEFAULT_OWNED_CARD_IDS,
        ...parsed.filter((x): x is string => typeof x === 'string'),
      ]),
    );
  } catch {
    return [...DEFAULT_OWNED_CARD_IDS];
  }
}

function loadSquad(ownedIds: string[]): SquadLineupConfig {
  try {
    const raw = localStorage.getItem(SQUAD_STORAGE_KEY);
    if (!raw) return sanitizeSquadLineup(DEFAULT_SQUAD_LINEUP, ownedIds);
    const parsed = JSON.parse(raw) as Partial<SquadLineupConfig>;
    return sanitizeSquadLineup(parsed, ownedIds);
  } catch {
    return sanitizeSquadLineup(DEFAULT_SQUAD_LINEUP, ownedIds);
  }
}

function loadOnlineWins(): number {
  try {
    const val = Number(localStorage.getItem(ONLINE_WINS_STORAGE_KEY) || '0');
    return Number.isFinite(val) && val > 0 ? Math.round(val) : 0;
  } catch {
    return 0;
  }
}

function loadStarterGiftPending(): boolean {
  try {
    return localStorage.getItem(STARTER_GIFT_KEY) !== '1';
  } catch {
    return false;
  }
}

function loadStreetCup(teamKit: TeamKitConfig): StreetCupState {
  try {
    const raw = localStorage.getItem(STREET_CUP_STORAGE_KEY);
    if (!raw) return createNewStreetCup(teamKit);
    const parsed = JSON.parse(raw) as StreetCupState;
    if (
      !parsed ||
      !Array.isArray(parsed.groups) ||
      parsed.groups.length !== 4 ||
      !Array.isArray(parsed.matches) ||
      parsed.matches.length < 31
    ) {
      return createNewStreetCup(teamKit);
    }
    return parsed;
  } catch {
    return createNewStreetCup(teamKit);
  }
}

function loadTactics(): TacticalGameplanConfig {
  try {
    const raw = localStorage.getItem(TACTICS_STORAGE_KEY);
    if (!raw) return { ...DEFAULT_TACTICAL_GAMEPLAN };
    const parsed = JSON.parse(raw) as Partial<TacticalGameplanConfig>;
    return { ...DEFAULT_TACTICAL_GAMEPLAN, ...parsed };
  } catch {
    return { ...DEFAULT_TACTICAL_GAMEPLAN };
  }
}

function loadTournament(kit: TeamKitConfig): TournamentState {
  try {
    const raw = localStorage.getItem(TOURNAMENT_STORAGE_KEY);
    if (!raw) return createTournamentBracket(kit, '5v5');
    const parsed = JSON.parse(raw) as TournamentState;
    if (
      !parsed ||
      !Array.isArray(parsed.groups) ||
      parsed.groups.length !== 4 ||
      !Array.isArray(parsed.clubs) ||
      parsed.clubs.length !== 16 ||
      !Array.isArray(parsed.matches) ||
      parsed.matches.length < 31
    ) {
      return createTournamentBracket(kit, '5v5');
    }
    const synced = syncUserClubInTournament(parsed, kit);
    return {
      ...synced,
      twoVTwoWithGk: Boolean(parsed.twoVTwoWithGk),
    };
  } catch {
    return createTournamentBracket(kit, '5v5');
  }
}

function loadTeamKit(): TeamKitConfig {
  try {
    const raw = localStorage.getItem(KIT_STORAGE_KEY);
    if (!raw) return { ...DEFAULT_TEAM_KIT };
    const parsed = JSON.parse(raw) as Partial<TeamKitConfig>;
    return { ...DEFAULT_TEAM_KIT, ...parsed };
  } catch {
    return { ...DEFAULT_TEAM_KIT };
  }
}

function loadPlayerCareerStats(): PlayerCareerStat[] {
  try {
    const raw = localStorage.getItem(PLAYER_STATS_STORAGE_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? (parsed as PlayerCareerStat[]) : [];
  } catch {
    return [];
  }
}

function mergeMatchIntoCareer(
  prev: PlayerCareerStat[],
  matchStats: PlayerMatchStat[],
): PlayerCareerStat[] {
  if (matchStats.length === 0) return prev;
  let mvpKey = '';
  let maxRating = -1;
  for (const s of matchStats) {
    if (s.rating > maxRating) {
      maxRating = s.rating;
      mvpKey = `${s.name}#${s.number}`;
    }
  }
  const map = new Map<string, PlayerCareerStat>();
  for (const item of prev) {
    map.set(item.key, { ...item });
  }
  for (const s of matchStats) {
    const key = `${s.name}#${s.number}`;
    const existing = map.get(key);
    const isMvp = key === mvpKey ? 1 : 0;
    if (existing) {
      existing.matches += 1;
      existing.goals += s.goals;
      existing.assists += s.assists;
      existing.shots += s.shots;
      existing.passes += s.passes;
      existing.tackles += s.tackles;
      existing.saves += s.saves;
      existing.bestRating = Math.max(existing.bestRating, s.rating);
      existing.ratingSum = Number((existing.ratingSum + s.rating).toFixed(2));
      existing.mvpCount += isMvp;
      if (!existing.photoUrl && s.photoUrl) existing.photoUrl = s.photoUrl;
    } else {
      map.set(key, {
        key,
        name: s.name,
        number: s.number,
        role: s.role,
        photoUrl: s.photoUrl,
        matches: 1,
        goals: s.goals,
        assists: s.assists,
        shots: s.shots,
        passes: s.passes,
        tackles: s.tackles,
        saves: s.saves,
        bestRating: s.rating,
        ratingSum: s.rating,
        mvpCount: isMvp,
      });
    }
  }
  return Array.from(map.values());
}

function loadNeedsOnboarding(): boolean {
  try {
    return localStorage.getItem(ONBOARDED_STORAGE_KEY) !== '1';
  } catch {
    return false;
  }
}

function detectTouchOrCompactScreen(): boolean {
  if (typeof window === 'undefined') return false;
  const coarsePointer =
    typeof window.matchMedia === 'function' &&
    window.matchMedia('(pointer: coarse)').matches;
  const hasTouchPoints =
    typeof navigator !== 'undefined' && navigator.maxTouchPoints > 0;
  return coarsePointer || hasTouchPoints || window.innerWidth <= 1024;
}

const DEFAULT_CAREER: CareerRecord = {
  matchesPlayed: 0,
  wins: 0,
  goalsScored: 0,
  currentStreak: 0,
  bestStreak: 0,
  cupsWon: 0,
};

function loadCareer(): CareerRecord {
  try {
    const raw = localStorage.getItem(CAREER_STORAGE_KEY);
    if (!raw) return DEFAULT_CAREER;
    const parsed = JSON.parse(raw) as Partial<CareerRecord>;
    return {
      matchesPlayed: Number(parsed.matchesPlayed) || 0,
      wins: Number(parsed.wins) || 0,
      goalsScored: Number(parsed.goalsScored) || 0,
      currentStreak: Number(parsed.currentStreak) || 0,
      bestStreak: Number(parsed.bestStreak) || 0,
      cupsWon: Number(parsed.cupsWon) || 0,
    };
  } catch {
    return DEFAULT_CAREER;
  }
}

function loadSettings(): GameSettings {
  try {
    const raw = localStorage.getItem(SETTINGS_STORAGE_KEY);
    if (!raw) return DEFAULT_GAME_SETTINGS;
    const parsed = JSON.parse(raw) as Partial<GameSettings>;
    return {
      graphicsQuality:
        parsed.graphicsQuality ?? DEFAULT_GAME_SETTINGS.graphicsQuality,
      frameRate: parsed.frameRate ?? DEFAULT_GAME_SETTINGS.frameRate,
      stadiumLighting:
        parsed.stadiumLighting ?? DEFAULT_GAME_SETTINGS.stadiumLighting,
      gameplaySpeed:
        parsed.gameplaySpeed !== undefined
          ? parsed.gameplaySpeed
          : DEFAULT_GAME_SETTINGS.gameplaySpeed,
      realisticPhysics:
        parsed.realisticPhysics !== undefined
          ? parsed.realisticPhysics
          : DEFAULT_GAME_SETTINGS.realisticPhysics,
      cameraMode: parsed.cameraMode ?? DEFAULT_GAME_SETTINGS.cameraMode,
      realismModApplied:
        parsed.realismModApplied !== undefined
          ? parsed.realismModApplied
          : DEFAULT_GAME_SETTINGS.realismModApplied,
      aiBehavior: parsed.aiBehavior
        ? { ...DEFAULT_AI_BEHAVIOR, ...parsed.aiBehavior }
        : { ...DEFAULT_AI_BEHAVIOR },
      audioVolumes: parsed.audioVolumes
        ? { ...DEFAULT_AUDIO_VOLUMES, ...parsed.audioVolumes }
        : { ...DEFAULT_AUDIO_VOLUMES },
    };
  } catch {
    return DEFAULT_GAME_SETTINGS;
  }
}

const INITIAL_HUD: HudSnapshot = {
  phase: 'menu',
  mode: '2v2',
  stadiumTheme: 'night_champions',
  ballStyle: 'ucl_star',
  controlStyle: 'auto_switch',
  teamKit: DEFAULT_TEAM_KIT,
  tactics: DEFAULT_TACTICAL_GAMEPLAN,
  homeScore: 0,
  awayScore: 0,
  awayDisplayName: 'Away FC',
  awayDisplayNameAr: 'الفريق الضيف',
  timeRemaining: 120,
  countdownValue: 3,
  lastScorerName: '',
  lastScorerPhoto: null,
  lastScorerTeam: null,
  celebrationStyle: null,
  celebrationCanSkip: false,
  replayKind: 'none',
  replaySubjectName: '',
  replayCanSkip: false,
  trophyCanSkip: false,
  shootoutActive: false,
  activePlayerName: 'Ahmed Hany',
  activePlayerNumber: 10,
  activePlayerPhoto: AHMED_PHOTO_URL,
  squadMembers: [],
  benchSubs: [],
  subsUsedCount: 0,
  isOnlineMatch: false,
  onlineRoomCode: null,
  onlineOpponentName: null,
  onlinePingMs: null,
  stamina: 1,
  shotCharge: 0,
  chargeType: 'none',
  isFinesse: false,
  carrierName: null,
  teamPressActive: false,
  stats: {
    homeShots: 0,
    awayShots: 0,
    homePasses: 0,
    awayPasses: 0,
    homePossessionTime: 0,
    awayPossessionTime: 0,
  },
  cameraMode: DEFAULT_GAME_SETTINGS.cameraMode,
  radarPlayers: [],
  radarBall: { x: 0, z: 0 },
  commentaryText: null,
  commentaryHighlight: false,
  setPieceRound: 1,
  setPieceMaxRounds: 5,
  setPieceTurn: 'home',
  setPieceState: 'none',
  setPieceDiveZone: null,
  freeKickAimSide: null,
  twoVTwoWithGk: false,
  restartKind: 'none',
  restartTeam: null,
  homeKickResults: [],
  awayKickResults: [],
  decidedByPenalties: false,
  penaltyHomeScore: 0,
  penaltyAwayScore: 0,
  trainingDrillStage: 'dribble',
  trainingDrillsCompleted: 0,
  nearbyPortalMode: null,
  playerStats: [],
  tournamentMeta: null,
  streetCupMeta: null,
  goldenGoalActive: false,
  realismModApplied: DEFAULT_GAME_SETTINGS.realismModApplied,
  webglError: null,
};

export default function App() {
  const canvasMountRef = useRef<HTMLDivElement>(null);
  const engineRef = useRef<FootballEngine | null>(null);

  const [hud, setHud] = useState<HudSnapshot>(INITIAL_HUD);
  const [lang, setLang] = useState<Language>('ar');
  const [selectedMode, setSelectedMode] = useState<GameMode>('2v2');
  const [selectedPartner, setSelectedPartner] =
    useState<StarPartnerId>('messi');
  const [selectedDerbyHome, setSelectedDerbyHome] =
    useState<DerbyPlayerId>('ahmed');
  const [selectedDerbyAway, setSelectedDerbyAway] =
    useState<DerbyPlayerId>('zaki');
  const [selectedStadium, setSelectedStadium] =
    useState<StadiumTheme>('night_champions');
  const [selectedBall, setSelectedBall] = useState<BallStyle>('ucl_star');
  const [selectedControlStyle, setSelectedControlStyle] =
    useState<TeamControlStyle>('auto_switch');
  const [selectedDifficulty, setSelectedDifficulty] =
    useState<Difficulty>('medium');
  const [selectedDuration, setSelectedDuration] = useState<number>(120);
  const [selected2v2WithGk, setSelected2v2WithGk] = useState<boolean>(false);
  const [selectedStreetRivalId, setSelectedStreetRivalId] =
    useState<string>('zaki');
  const [muted, setMuted] = useState(false);
  const [commentaryEnabled, setCommentaryEnabled] = useState(true);
  const [isTouchDevice, setIsTouchDevice] = useState<boolean>(
    detectTouchOrCompactScreen,
  );
  const [isPortrait, setIsPortrait] = useState<boolean>(() =>
    typeof window !== 'undefined'
      ? window.innerHeight > window.innerWidth
      : false,
  );
  const [showTouchControls, setShowTouchControls] = useState<boolean>(
    detectTouchOrCompactScreen,
  );
  const [settingsOpen, setSettingsOpen] = useState(false);
  const [modManagerOpen, setModManagerOpen] = useState(false);
  const [aiBehaviorOpen, setAiBehaviorOpen] = useState(false);
  const [controlsGuideOpen, setControlsGuideOpen] = useState(false);
  const [playerStatsOpen, setPlayerStatsOpen] = useState(false);
  const [kitStudioOpen, setKitStudioOpen] = useState(false);
  const [tacticsOpen, setTacticsOpen] = useState(false);
  const [tournamentOpen, setTournamentOpen] = useState(false);
  const [streetCupOpen, setStreetCupOpen] = useState(false);
  const [packShopOpen, setPackShopOpen] = useState(false);
  const [storeOpen, setStoreOpen] = useState(false);
  const [squadBuilderOpen, setSquadBuilderOpen] = useState(false);
  const [onlineLobbyOpen, setOnlineLobbyOpen] = useState(false);
  const [subsModalOpen, setSubsModalOpen] = useState(false);
  const [starterGiftOpen, setStarterGiftOpen] = useState<boolean>(false);
  const [needsOnboarding, setNeedsOnboarding] = useState<boolean>(false);
  const [coachModalOpen, setCoachModalOpen] = useState<boolean>(false);
  const [gameSettings, setGameSettings] = useState<GameSettings>(loadSettings);
  const [teamKit, setTeamKit] = useState<TeamKitConfig>(loadTeamKit);
  const [tactics, setTactics] = useState<TacticalGameplanConfig>(loadTactics);
  const [tournament, setTournament] = useState<TournamentState>(() =>
    loadTournament(loadTeamKit()),
  );
  const [streetCup, setStreetCup] = useState<StreetCupState>(() =>
    loadStreetCup(loadTeamKit()),
  );
  const [career, setCareer] = useState<CareerRecord>(loadCareer);
  const [careerPlayerStats, setCareerPlayerStats] = useState<PlayerCareerStat[]>(
    loadPlayerCareerStats,
  );
  const [lastMatchPlayerStats, setLastMatchPlayerStats] = useState<
    PlayerMatchStat[]
  >([]);
  const [gems, setGems] = useState<number>(loadGems);
  const [upgradeCoins, setUpgradeCoins] = useState<number>(loadUpgradeCoins);
  const [cardLevels, setCardLevels] = useState<CardLevelsMap>(loadCardLevels);
  const [myOrders, setMyOrders] = useState<TopupOrder[]>([]);
  const [adminOrders, setAdminOrders] = useState<TopupOrder[]>([]);
  const [ownedCardIds, setOwnedCardIds] = useState<string[]>(loadOwnedCards);
  const [squad, setSquad] = useState<SquadLineupConfig>(() =>
    loadSquad(loadOwnedCards()),
  );
  const [onlineWins, setOnlineWins] = useState<number>(loadOnlineWins);
  const [lastGemReward, setLastGemReward] = useState<GemRewardBreakdown | null>(
    null,
  );

  // Online multiplayer & Firebase club sync state
  const onlineClientRef = useRef<OnlineMatchClient | null>(null);
  const [onlineStatus, setOnlineStatus] = useState<OnlineLobbyStatus>('idle');
  const [onlineRoomCode, setOnlineRoomCode] = useState<string | null>(null);
  const [onlineError, setOnlineError] = useState<string | null>(null);
  const [onlineMode, setOnlineMode] = useState<OnlineGameMode>('squad_5v5');
  const [onlinePingMs, setOnlinePingMs] = useState<number | null>(null);
  const [onlineMatchup, setOnlineMatchup] = useState<OnlineMatchupInfo | null>(
    null,
  );
  const [selected1v1CardId, setSelected1v1CardId] = useState<string>(
    'ahmed_hany_starter',
  );
  const [selected2v2CardIds, setSelected2v2CardIds] = useState<[string, string]>(
    ['ahmed_hany_starter', 'zaki_starter'],
  );
  const [activeEmote, setActiveEmote] = useState<{
    emoji: string;
    senderName: string;
    side: 'home' | 'away';
    id: number;
  } | null>(null);
  const emoteTimerRef = useRef<number | null>(null);
  const onlineSideRef = useRef<'home' | 'away'>('home');
  const [firebaseUser, setFirebaseUser] = useState<User | null>(null);
  const [firebaseBusy, setFirebaseBusy] = useState(false);
  const [accountCode, setAccountCode] = useState<string>(loadGuestAccountCode);

  const isOwnerVip = isOwnerAccountEmail(
    firebaseUser?.email,
    Boolean(firebaseUser?.emailVerified),
  );

  const lastMatchDifficultyRef = useRef<Difficulty>(selectedDifficulty);
  const latestConfigRef = useRef({
    stadiumTheme: selectedStadium,
    ballStyle: selectedBall,
    controlStyle: selectedControlStyle,
    difficulty: selectedDifficulty,
    durationSeconds: selectedDuration,
    partner2v2: selectedPartner,
    derbyHomePlayer: selectedDerbyHome,
    derbyAwayPlayer: selectedDerbyAway,
    twoVTwoWithGk: selected2v2WithGk,
    streetRivalId: selectedStreetRivalId,
    teamKit,
    tactics,
    squad,
    cardLevels,
    tournamentFormat: tournament.format,
  });
  latestConfigRef.current = {
    stadiumTheme: selectedStadium,
    ballStyle: selectedBall,
    controlStyle: selectedControlStyle,
    difficulty: selectedDifficulty,
    durationSeconds: selectedDuration,
    partner2v2: selectedPartner,
    derbyHomePlayer: selectedDerbyHome,
    derbyAwayPlayer: selectedDerbyAway,
    twoVTwoWithGk: selected2v2WithGk,
    streetRivalId: selectedStreetRivalId,
    teamKit,
    tactics,
    squad,
    cardLevels,
    tournamentFormat: tournament.format,
  };

  const cloudSnapshotRef = useRef({
    displayName: teamKit.teamName,
    gems,
    upgradeCoins,
    cardLevels,
    ownedCardIds,
    squad,
    career,
    onlineWins,
  });
  cloudSnapshotRef.current = {
    displayName: firebaseUser?.displayName || teamKit.teamName,
    gems,
    upgradeCoins,
    cardLevels,
    ownedCardIds,
    squad,
    career,
    onlineWins,
  };

  const dismissCoachModal = () => {
    setCoachModalOpen(false);
    setNeedsOnboarding(false);
    try {
      localStorage.setItem(ONBOARDED_STORAGE_KEY, '1');
    } catch {
      // Ignore storage quota errors
    }
  };

  const dismissStarterGift = () => {
    setStarterGiftOpen(false);
    try {
      localStorage.setItem(STARTER_GIFT_KEY, '1');
    } catch {
      // Ignore storage errors
    }
  };

  useEffect(() => {
    const mount = canvasMountRef.current;
    if (!mount) return;

    const engine = new FootballEngine(
      mount,
      (snapshot) => {
        setHud(snapshot);
        if (
          snapshot.phase !== 'menu' &&
          snapshot.mode !== 'open_world' &&
          snapshot.mode !== 'training' &&
          snapshot.playerStats.length > 0
        ) {
          setLastMatchPlayerStats(snapshot.playerStats);
        }
      },
      (finalSnap) => {
        const won = finalSnap.decidedByPenalties
          ? finalSnap.penaltyHomeScore > finalSnap.penaltyAwayScore
          : finalSnap.homeScore > finalSnap.awayScore;
        const drew =
          !finalSnap.decidedByPenalties &&
          finalSnap.homeScore === finalSnap.awayScore;
        const wonCupFinal =
          ((Boolean(finalSnap.tournamentMeta) &&
            finalSnap.tournamentMeta?.round === 'final') ||
            (Boolean(finalSnap.streetCupMeta) &&
              finalSnap.streetCupMeta?.round === 'final')) &&
          won;

        if (finalSnap.mode !== 'open_world' && finalSnap.mode !== 'training') {
          const reward = calculateMatchGemsReward({
            difficulty: finalSnap.isOnlineMatch
              ? 'medium'
              : lastMatchDifficultyRef.current,
            won,
            drew,
            goalsFor: finalSnap.homeScore,
            isOnline: finalSnap.isOnlineMatch,
            isCupMatch: Boolean(
              finalSnap.tournamentMeta || finalSnap.streetCupMeta,
            ),
            wonCupFinal,
            advancedCupRound: Boolean(
              (finalSnap.tournamentMeta || finalSnap.streetCupMeta) && won,
            ),
          });
          setLastGemReward(reward);
          setGems((prev) => {
            const next = prev + reward.total;
            try {
              localStorage.setItem(GEMS_STORAGE_KEY, String(next));
            } catch {
              // Ignore storage quota errors
            }
            return next;
          });
          if ((reward.upgradeCoinsTotal ?? 0) > 0) {
            setUpgradeCoins((prev) => {
              const next = prev + (reward.upgradeCoinsTotal ?? 0);
              try {
                localStorage.setItem(UPGRADE_COINS_STORAGE_KEY, String(next));
              } catch {
                // Ignore storage quota errors
              }
              return next;
            });
          }
          if (finalSnap.isOnlineMatch && won) {
            setOnlineWins((prev) => {
              const next = prev + 1;
              try {
                localStorage.setItem(ONLINE_WINS_STORAGE_KEY, String(next));
              } catch {
                // Ignore storage quota errors
              }
              return next;
            });
          }
        } else {
          setLastGemReward(null);
        }

        setCareer((prev) => {
          const nextStreak = won ? prev.currentStreak + 1 : 0;
          const next: CareerRecord = {
            matchesPlayed: prev.matchesPlayed + 1,
            wins: prev.wins + (won ? 1 : 0),
            goalsScored: prev.goalsScored + finalSnap.homeScore,
            currentStreak: nextStreak,
            bestStreak: Math.max(prev.bestStreak, nextStreak),
            cupsWon: prev.cupsWon + (wonCupFinal ? 1 : 0),
          };
          try {
            localStorage.setItem(CAREER_STORAGE_KEY, JSON.stringify(next));
          } catch {
            // Ignore storage quota errors
          }
          return next;
        });

        if (finalSnap.tournamentMeta) {
          const meta = finalSnap.tournamentMeta;
          setTournament((prev) => {
            const updated = recordUserTournamentMatchResult(
              prev,
              meta.matchId,
              finalSnap.homeScore,
              finalSnap.awayScore,
              {
                decidedByGoldenGoal: finalSnap.goldenGoalActive,
                decidedByPenalties: finalSnap.decidedByPenalties,
                penaltyUserScore: finalSnap.penaltyHomeScore,
                penaltyOppScore: finalSnap.penaltyAwayScore,
              },
            );
            try {
              localStorage.setItem(
                TOURNAMENT_STORAGE_KEY,
                JSON.stringify(updated),
              );
            } catch {
              // Ignore storage quota errors
            }
            return updated;
          });
        }

        if (finalSnap.streetCupMeta) {
          const meta = finalSnap.streetCupMeta;
          setStreetCup((prev) => {
            const updated = recordUserStreetMatchResult(
              prev,
              meta.matchId,
              finalSnap.homeScore,
              finalSnap.awayScore,
            );
            try {
              localStorage.setItem(
                STREET_CUP_STORAGE_KEY,
                JSON.stringify(updated),
              );
            } catch {
              // Ignore storage quota errors
            }
            return updated;
          });
        }

        if (
          finalSnap.mode !== 'open_world' &&
          finalSnap.mode !== 'training' &&
          finalSnap.playerStats.length > 0
        ) {
          setLastMatchPlayerStats(finalSnap.playerStats);
          setCareerPlayerStats((prev) => {
            const updated = mergeMatchIntoCareer(prev, finalSnap.playerStats);
            try {
              localStorage.setItem(
                PLAYER_STATS_STORAGE_KEY,
                JSON.stringify(updated),
              );
            } catch {
              // Ignore storage quota errors
            }
            return updated;
          });
        }
      },
      (portalMode) => {
        if (portalMode === 'tournament') {
          setSelectedMode('tournament');
          engine.returnToMenu();
          setTournamentOpen(true);
          return;
        }
        const cfg = latestConfigRef.current;
        setSelectedMode(portalMode);
        lastMatchDifficultyRef.current = cfg.difficulty;
        setLastGemReward(null);
        engine.startMatch({
          mode: portalMode,
          stadiumTheme: cfg.stadiumTheme,
          ballStyle: cfg.ballStyle,
          controlStyle: cfg.controlStyle,
          difficulty: cfg.difficulty,
          durationSeconds: cfg.durationSeconds,
          partner2v2: cfg.partner2v2,
          derbyHomePlayer: cfg.derbyHomePlayer,
          derbyAwayPlayer: cfg.derbyAwayPlayer,
          twoVTwoWithGk: cfg.twoVTwoWithGk,
          teamKit: cfg.teamKit,
          tactics: cfg.tactics,
          customSquad:
            portalMode === 'squad_5v5'
              ? buildUpgradedOnlineSquadPayload(cfg.squad, cfg.cardLevels)
              : portalMode === '1v1'
                ? {
                    starters: cardIdsToOnlineSlots([selected1v1CardId], cfg.cardLevels),
                    subs: [],
                  }
                : portalMode === '2v2'
                  ? {
                      starters: cardIdsToOnlineSlots(selected2v2CardIds, cfg.cardLevels),
                      subs: [],
                    }
                  : undefined,
        });
      },
    );
    engine.applySettings(gameSettings);
    engine.setTeamKit(teamKit);
    engine.setTacticalPlan(tactics);
    engine.setOnlineInputHandler((frame) => {
      onlineClientRef.current?.sendInput(frame);
    });
    engine.setTacticsChangeListener((nextTactics) => {
      setTactics(nextTactics);
      try {
        localStorage.setItem(TACTICS_STORAGE_KEY, JSON.stringify(nextTactics));
      } catch {
        // Ignore storage errors
      }
    });
    engineRef.current = engine;

    return () => {
      engine.dispose();
      engineRef.current = null;
    };
  }, []);

  // Online WebSocket match client lifecycle
  useEffect(() => {
    const client = new OnlineMatchClient({
      onStatusChange: (status, detail) => {
        setOnlineStatus(status);
        if (status === 'error') {
          setOnlineError(detail ?? 'Connection error');
        } else {
          setOnlineError(null);
        }
        if (status === 'waiting_friend' || status === 'matched' || status === 'playing') {
          if (detail) setOnlineRoomCode(detail);
        }
        if (status === 'idle') {
          setOnlineRoomCode(null);
        }
      },
      onRoomCreated: (code, mode) => {
        setOnlineRoomCode(code);
        setOnlineMode(mode);
      },
      onMatchStart: (payload) => {
        const cfg = latestConfigRef.current;
        setOnlineLobbyOpen(false);
        setSquadBuilderOpen(false);
        setPackShopOpen(false);
        setLastGemReward(null);
        setOnlineMatchup({
          roomCode: payload.roomCode,
          mode: payload.mode,
          side: payload.side,
          homeProfile: payload.homeProfile,
          awayProfile: payload.awayProfile,
        });
        onlineSideRef.current = payload.side;
        lastMatchDifficultyRef.current = 'medium';
        engineRef.current?.startOnlineMatch({
          roomCode: payload.roomCode,
          mode: payload.mode,
          side: payload.side,
          homeProfile: payload.homeProfile,
          awayProfile: payload.awayProfile,
          stadiumTheme: cfg.stadiumTheme,
          ballStyle: cfg.ballStyle,
          controlStyle: cfg.controlStyle,
          teamKit: cfg.teamKit,
        });
      },
      onSnapshot: (snapshot) => {
        engineRef.current?.applyOnlineSnapshot(snapshot);
      },
      onOpponentLeft: (awardedWin) => {
        engineRef.current?.abortOnlineMatch(awardedWin);
      },
      onPingMs: (ms) => {
        setOnlinePingMs(ms);
        engineRef.current?.setOnlinePing(ms);
      },
      onEmote: ({ side, senderName, emoji }) => {
        const displaySide: 'home' | 'away' =
          side === onlineSideRef.current ? 'home' : 'away';
        setActiveEmote({ emoji, senderName, side: displaySide, id: Date.now() });
        sfx.playPass();
        if (emoteTimerRef.current) window.clearTimeout(emoteTimerRef.current);
        emoteTimerRef.current = window.setTimeout(() => {
          setActiveEmote(null);
        }, 2800);
      },
    });
    onlineClientRef.current = client;
    return () => {
      client.dispose();
      onlineClientRef.current = null;
    };
  }, []);

  // Firebase Auth & Firestore cloud club synchronization
  const applyClaimedOrders = async (orders: TopupOrder[]) => {
    const claimable = orders.filter((o) => o.status === 'approved' && !o.claimed);
    if (claimable.length === 0) return orders;
    const updated = [...orders];
    for (const ord of claimable) {
      try {
        await markTopupOrderClaimed(ord.id);
        if (ord.kind === 'gems') {
          setGems((prev) => {
            const next = prev + ord.amount;
            try {
              localStorage.setItem(GEMS_STORAGE_KEY, String(next));
            } catch {
              // Ignore storage quota errors
            }
            return next;
          });
        } else if (ord.kind === 'coins') {
          setUpgradeCoins((prev) => {
            const next = prev + ord.amount;
            try {
              localStorage.setItem(UPGRADE_COINS_STORAGE_KEY, String(next));
            } catch {
              // Ignore storage quota errors
            }
            return next;
          });
        } else if (ord.kind === 'card' && ord.cardId) {
          const cid = ord.cardId;
          setOwnedCardIds((prev) => {
            if (prev.includes(cid)) return prev;
            const next = [...prev, cid];
            try {
              localStorage.setItem(CARDS_STORAGE_KEY, JSON.stringify(next));
            } catch {
              // Ignore storage quota errors
            }
            return next;
          });
        }
        const idx = updated.findIndex((x) => x.id === ord.id);
        if (idx >= 0) updated[idx] = { ...updated[idx], claimed: true };
      } catch (err) {
        console.warn('Order claim deferred:', err);
      }
    }
    return updated;
  };

  const refreshStoreOrders = async (userOverride?: User | null) => {
    const u = userOverride !== undefined ? userOverride : firebaseUser;
    if (!u) {
      setMyOrders([]);
      setAdminOrders([]);
      return;
    }
    const vip = isOwnerAccountEmail(u.email, Boolean(u.emailVerified));
    try {
      const mine = await fetchMyTopupOrders(u.uid);
      const processed = await applyClaimedOrders(mine);
      setMyOrders(processed);
    } catch (err) {
      console.warn('Load my topup orders skipped:', err);
    }
    if (vip) {
      try {
        const all = await fetchAllTopupOrdersAdmin();
        setAdminOrders(all);
      } catch (err) {
        console.warn('Load admin topup orders skipped:', err);
      }
    }
  };

  useEffect(() => {
    const unsub = subscribeFirebaseAuth(async (user) => {
      setFirebaseUser(user);
      if (!user) {
        setMyOrders([]);
        setAdminOrders([]);
        setAccountCode(loadGuestAccountCode());
        return;
      }
      setAccountCode(deriveAccountCode(user.uid));
      const ownerVip = isOwnerAccountEmail(
        user.email,
        Boolean(user.emailVerified),
      );
      if (ownerVip) {
        setGems(OWNER_GEMS);
        setUpgradeCoins(OWNER_UPGRADE_COINS);
        setOwnedCardIds([...ALL_CARD_IDS]);
        setStarterGiftOpen(false);
        try {
          localStorage.setItem(STARTER_GIFT_KEY, '1');
          localStorage.setItem(GEMS_STORAGE_KEY, String(OWNER_GEMS));
          localStorage.setItem(
            UPGRADE_COINS_STORAGE_KEY,
            String(OWNER_UPGRADE_COINS),
          );
          localStorage.setItem(CARDS_STORAGE_KEY, JSON.stringify(ALL_CARD_IDS));
        } catch {
          // Ignore storage quota errors
        }
      }
      setFirebaseBusy(true);
      try {
        const cur = cloudSnapshotRef.current;
        const merged = await loadCloudClubProfile(user.uid, {
          displayName: user.displayName || cur.displayName || 'AhmedHanyFC',
          gems: ownerVip ? OWNER_GEMS : cur.gems,
          upgradeCoins: ownerVip ? OWNER_UPGRADE_COINS : cur.upgradeCoins,
          cardLevels: cur.cardLevels,
          ownedCardIds: ownerVip ? [...ALL_CARD_IDS] : cur.ownedCardIds,
          squad: cur.squad,
          careerWins: cur.career.wins,
          careerMatches: cur.career.matchesPlayed,
          onlineWins: cur.onlineWins,
        });
        const nextGems = ownerVip ? OWNER_GEMS : merged.gems;
        const nextCoins = ownerVip
          ? OWNER_UPGRADE_COINS
          : (merged.upgradeCoins ?? STARTING_UPGRADE_COINS);
        const nextLevels = merged.cardLevels ?? {};
        setGems(nextGems);
        setUpgradeCoins(nextCoins);
        setCardLevels(nextLevels);
        setOwnedCardIds(ownerVip ? [...ALL_CARD_IDS] : merged.ownedCardIds);
        setSquad(merged.squad);
        setOnlineWins(merged.onlineWins);
        if (merged.accountCode) {
          setAccountCode(merged.accountCode);
        }
        try {
          localStorage.setItem(GEMS_STORAGE_KEY, String(nextGems));
          localStorage.setItem(UPGRADE_COINS_STORAGE_KEY, String(nextCoins));
          localStorage.setItem(
            CARD_LEVELS_STORAGE_KEY,
            JSON.stringify(nextLevels),
          );
          localStorage.setItem(
            CARDS_STORAGE_KEY,
            JSON.stringify(ownerVip ? ALL_CARD_IDS : merged.ownedCardIds),
          );
          localStorage.setItem(SQUAD_STORAGE_KEY, JSON.stringify(merged.squad));
          localStorage.setItem(
            ONLINE_WINS_STORAGE_KEY,
            String(merged.onlineWins),
          );
        } catch {
          // Ignore storage quota errors
        }
        await refreshStoreOrders(user);
      } catch (err) {
        console.warn('Cloud club sync skipped:', err);
      } finally {
        setFirebaseBusy(false);
      }
    });
    return () => unsub();
  }, []);

  // Debounced auto-save to Firestore whenever club inventory changes while signed in
  useEffect(() => {
    if (!firebaseUser) return;
    const timer = window.setTimeout(() => {
      saveCloudClubProfile(firebaseUser.uid, {
        displayName: firebaseUser.displayName || teamKit.teamName,
        gems,
        upgradeCoins,
        cardLevels,
        ownedCardIds,
        squad,
        careerWins: career.wins,
        careerMatches: career.matchesPlayed,
        onlineWins,
      }).catch((err) => {
        console.warn('Cloud save retry failed:', err);
      });
    }, 900);
    return () => window.clearTimeout(timer);
  }, [
    firebaseUser,
    gems,
    upgradeCoins,
    cardLevels,
    ownedCardIds,
    squad,
    career.wins,
    career.matchesPlayed,
    onlineWins,
    teamKit.teamName,
  ]);

  const forceCssLandscape = isTouchDevice && isPortrait;

  useEffect(() => {
    const activateTouchMode = () => {
      setIsTouchDevice(true);
      setShowTouchControls(true);
      const orientationApi = screen.orientation as ScreenOrientation & {
        lock?: (lockType: string) => Promise<void>;
      };
      if (orientationApi && typeof orientationApi.lock === 'function') {
        orientationApi.lock('landscape').catch(() => {
          // Automatic CSS landscape fallback handles browsers without OS lock
        });
      }
    };
    const updateOrientation = () => {
      const portrait = window.innerHeight > window.innerWidth;
      setIsPortrait(portrait);
      if (detectTouchOrCompactScreen()) {
        setIsTouchDevice(true);
        setShowTouchControls(true);
      }
      window.setTimeout(() => {
        engineRef.current?.handleResize();
      }, 60);
    };
    const onPointerDown = (e: PointerEvent) => {
      if (e.pointerType === 'touch') {
        activateTouchMode();
      }
    };
    updateOrientation();
    window.addEventListener('pointerdown', onPointerDown, { passive: true });
    window.addEventListener('touchstart', activateTouchMode, { passive: true });
    window.addEventListener('resize', updateOrientation);
    window.addEventListener('orientationchange', updateOrientation);
    return () => {
      window.removeEventListener('pointerdown', onPointerDown);
      window.removeEventListener('touchstart', activateTouchMode);
      window.removeEventListener('resize', updateOrientation);
      window.removeEventListener('orientationchange', updateOrientation);
    };
  }, []);

  useEffect(() => {
    const timer = window.setTimeout(() => {
      engineRef.current?.handleResize();
    }, 50);
    return () => window.clearTimeout(timer);
  }, [forceCssLandscape]);

  const handleSelectMode = (mode: GameMode) => {
    setSelectedMode(mode);
    const previewMode: GameMode =
      mode === 'tournament' ? tournament.format : mode;
    const previewWithGk =
      mode === 'tournament'
        ? Boolean(tournament.twoVTwoWithGk)
        : selected2v2WithGk;
    engineRef.current?.setPreviewSetup(
      previewMode,
      selectedStadium,
      selectedBall,
      selectedPartner,
      selectedDerbyHome,
      selectedDerbyAway,
      previewWithGk,
      selectedStreetRivalId,
    );
  };

  const handleSelectPartner = (partner: StarPartnerId) => {
    setSelectedPartner(partner);
    engineRef.current?.setPreviewSetup(
      selectedMode === 'tournament' ? tournament.format : selectedMode,
      selectedStadium,
      selectedBall,
      partner,
      selectedDerbyHome,
      selectedDerbyAway,
      selectedMode === 'tournament'
        ? Boolean(tournament.twoVTwoWithGk)
        : selected2v2WithGk,
      selectedStreetRivalId,
    );
  };

  const handleSelectDerbyHome = (player: DerbyPlayerId) => {
    setSelectedDerbyHome(player);
    engineRef.current?.setPreviewSetup(
      selectedMode === 'tournament' ? tournament.format : selectedMode,
      selectedStadium,
      selectedBall,
      selectedPartner,
      player,
      selectedDerbyAway,
      selectedMode === 'tournament'
        ? Boolean(tournament.twoVTwoWithGk)
        : selected2v2WithGk,
      selectedStreetRivalId,
    );
  };

  const handleSelectDerbyAway = (player: DerbyPlayerId) => {
    setSelectedDerbyAway(player);
    engineRef.current?.setPreviewSetup(
      selectedMode === 'tournament' ? tournament.format : selectedMode,
      selectedStadium,
      selectedBall,
      selectedPartner,
      selectedDerbyHome,
      player,
      selectedMode === 'tournament'
        ? Boolean(tournament.twoVTwoWithGk)
        : selected2v2WithGk,
      selectedStreetRivalId,
    );
  };

  const handleSelectStadium = (theme: StadiumTheme) => {
    setSelectedStadium(theme);
    engineRef.current?.setPreviewSetup(
      selectedMode === 'tournament' ? tournament.format : selectedMode,
      theme,
      selectedBall,
      selectedPartner,
      selectedDerbyHome,
      selectedDerbyAway,
      selectedMode === 'tournament'
        ? Boolean(tournament.twoVTwoWithGk)
        : selected2v2WithGk,
      selectedStreetRivalId,
    );
  };

  const handleSelectBall = (ball: BallStyle) => {
    setSelectedBall(ball);
    engineRef.current?.setPreviewSetup(
      selectedMode === 'tournament' ? tournament.format : selectedMode,
      selectedStadium,
      ball,
      selectedPartner,
      selectedDerbyHome,
      selectedDerbyAway,
      selectedMode === 'tournament'
        ? Boolean(tournament.twoVTwoWithGk)
        : selected2v2WithGk,
      selectedStreetRivalId,
    );
  };

  const handleSelect2v2WithGk = (withGk: boolean) => {
    setSelected2v2WithGk(withGk);
    engineRef.current?.setPreviewSetup(
      selectedMode === 'tournament' ? tournament.format : selectedMode,
      selectedStadium,
      selectedBall,
      selectedPartner,
      selectedDerbyHome,
      selectedDerbyAway,
      withGk,
      selectedStreetRivalId,
    );
  };

  const handleSelectStreetRival = (rivalId: string) => {
    setSelectedStreetRivalId(rivalId);
    engineRef.current?.setPreviewSetup(
      selectedMode === 'tournament' ? tournament.format : selectedMode,
      selectedStadium,
      selectedBall,
      selectedPartner,
      selectedDerbyHome,
      selectedDerbyAway,
      selectedMode === 'tournament'
        ? Boolean(tournament.twoVTwoWithGk)
        : selected2v2WithGk,
      rivalId,
    );
  };

  const handleSelectControlStyle = (style: TeamControlStyle) => {
    setSelectedControlStyle(style);
    engineRef.current?.setControlStyle(style);
  };

  const handleStartMatch = (cfg: MatchConfig) => {
    setSelectedMode(cfg.mode);
    setSelectedPartner(cfg.partner2v2);
    if (cfg.derbyHomePlayer) setSelectedDerbyHome(cfg.derbyHomePlayer);
    if (cfg.derbyAwayPlayer) setSelectedDerbyAway(cfg.derbyAwayPlayer);
    if (cfg.twoVTwoWithGk !== undefined) {
      setSelected2v2WithGk(cfg.twoVTwoWithGk);
    }
    if (cfg.streetRivalId) {
      setSelectedStreetRivalId(cfg.streetRivalId);
    }
    setSelectedStadium(cfg.stadiumTheme);
    setSelectedBall(cfg.ballStyle);
    setSelectedControlStyle(cfg.controlStyle);
    lastMatchDifficultyRef.current = cfg.difficulty;
    setLastGemReward(null);
    const enrichedCfg: MatchConfig = {
      ...cfg,
      customSquad:
        cfg.customSquad ??
        (cfg.mode === 'squad_5v5'
          ? buildUpgradedOnlineSquadPayload(squad, cardLevels)
          : cfg.mode === '1v1'
            ? {
                starters: cardIdsToOnlineSlots([selected1v1CardId], cardLevels),
                subs: [],
              }
            : cfg.mode === '2v2'
              ? {
                  starters: cardIdsToOnlineSlots(selected2v2CardIds, cardLevels),
                  subs: [],
                }
              : undefined),
    };
    engineRef.current?.startMatch(enrichedCfg);
  };

  const handleChangeCamera = (cam: CameraMode) => {
    setGameSettings((prev) => {
      const next = { ...prev, cameraMode: cam };
      try {
        localStorage.setItem(SETTINGS_STORAGE_KEY, JSON.stringify(next));
      } catch {
        // Ignore storage errors
      }
      return next;
    });
    engineRef.current?.setCameraMode(cam);
  };

  const handleSaveSettings = (next: GameSettings) => {
    setGameSettings(next);
    try {
      localStorage.setItem(SETTINGS_STORAGE_KEY, JSON.stringify(next));
    } catch {
      // Ignore storage errors
    }
    engineRef.current?.applySettings(next);
  };

  const handleSaveTeamKit = (nextKit: TeamKitConfig) => {
    setTeamKit(nextKit);
    try {
      localStorage.setItem(KIT_STORAGE_KEY, JSON.stringify(nextKit));
    } catch {
      // Ignore storage errors
    }
    setTournament((prev) => {
      const synced = syncUserClubInTournament(prev, nextKit);
      try {
        localStorage.setItem(TOURNAMENT_STORAGE_KEY, JSON.stringify(synced));
      } catch {
        // Ignore storage errors
      }
      return synced;
    });
    engineRef.current?.setTeamKit(nextKit);
  };

  const handleSaveTactics = (nextTactics: TacticalGameplanConfig) => {
    setTactics(nextTactics);
    try {
      localStorage.setItem(TACTICS_STORAGE_KEY, JSON.stringify(nextTactics));
    } catch {
      // Ignore storage errors
    }
    engineRef.current?.setTacticalPlan(nextTactics);
  };

  const handleNewTournament = (
    fmt: TournamentFormat = tournament.format,
    tb: TournamentTiebreaker = tournament.tiebreaker,
    withGk: boolean = Boolean(tournament.twoVTwoWithGk),
  ) => {
    const fresh = createTournamentBracket(teamKit, fmt, tb, withGk);
    setTournament(fresh);
    try {
      localStorage.setItem(TOURNAMENT_STORAGE_KEY, JSON.stringify(fresh));
    } catch {
      // Ignore storage errors
    }
    if (selectedMode === 'tournament') {
      engineRef.current?.setPreviewSetup(
        fmt,
        selectedStadium,
        selectedBall,
        selectedPartner,
        selectedDerbyHome,
        selectedDerbyAway,
        withGk,
      );
    }
  };

  const handleChangeTournamentFormat = (fmt: TournamentFormat) => {
    const hasPlayed = tournament.matches.some(
      (m) => m.homeScore !== null && m.awayScore !== null,
    );
    if (hasPlayed && tournament.status === 'in_progress') return;
    handleNewTournament(fmt, tournament.tiebreaker, Boolean(tournament.twoVTwoWithGk));
  };

  const handleChangeTournamentTiebreaker = (tb: TournamentTiebreaker) => {
    setTournament((prev) => {
      const updated: TournamentState = { ...prev, tiebreaker: tb };
      try {
        localStorage.setItem(TOURNAMENT_STORAGE_KEY, JSON.stringify(updated));
      } catch {
        // Ignore storage errors
      }
      return updated;
    });
  };

  const handleChangeTournament2v2Gk = (withGk: boolean) => {
    setSelected2v2WithGk(withGk);
    setTournament((prev) => {
      const updated: TournamentState = { ...prev, twoVTwoWithGk: withGk };
      try {
        localStorage.setItem(TOURNAMENT_STORAGE_KEY, JSON.stringify(updated));
      } catch {
        // Ignore storage errors
      }
      return updated;
    });
    if (selectedMode === 'tournament') {
      engineRef.current?.setPreviewSetup(
        tournament.format,
        selectedStadium,
        selectedBall,
        selectedPartner,
        selectedDerbyHome,
        selectedDerbyAway,
        withGk,
      );
    }
  };

  const handlePlayTournamentMatch = (match: TournamentMatch) => {
    const opponent = getOpponentForMatch(match);
    if (!opponent) return;
    setTournamentOpen(false);
    const roundDifficulty: Difficulty =
      match.round === 'final'
        ? 'hard'
        : match.round === 'sf' && selectedDifficulty === 'easy'
          ? 'medium'
          : selectedDifficulty;
    lastMatchDifficultyRef.current = roundDifficulty;
    setLastGemReward(null);
    engineRef.current?.startMatch({
      mode: tournament.format,
      stadiumTheme:
        match.round === 'final' ? 'night_champions' : selectedStadium,
      ballStyle: selectedBall,
      controlStyle: selectedControlStyle,
      difficulty: roundDifficulty,
      durationSeconds: selectedDuration,
      partner2v2: selectedPartner,
      derbyHomePlayer: selectedDerbyHome,
      derbyAwayPlayer: selectedDerbyAway,
      twoVTwoWithGk: Boolean(tournament.twoVTwoWithGk),
      teamKit,
      tactics,
      tournamentMeta: {
        matchId: match.id,
        round: match.round,
        opponentClub: opponent,
        isKnockout: match.round !== 'group',
        tiebreaker: tournament.tiebreaker,
      },
    });
  };

  const handleNewStreetCup = () => {
    const fresh = createNewStreetCup(teamKit);
    setStreetCup(fresh);
    try {
      localStorage.setItem(STREET_CUP_STORAGE_KEY, JSON.stringify(fresh));
    } catch {
      // Ignore storage errors
    }
  };

  const handlePlayStreetCupMatch = (match: StreetCupMatch) => {
    const opp = getStreetOpponentForMatch(match);
    if (!opp) return;
    setStreetCupOpen(false);
    setSelectedMode('shared_goal');
    setSelectedStreetRivalId(opp.id);
    const roundDifficulty: Difficulty =
      match.round === 'final'
        ? 'hard'
        : match.round === 'sf' && selectedDifficulty === 'easy'
          ? 'medium'
          : selectedDifficulty;
    lastMatchDifficultyRef.current = roundDifficulty;
    setLastGemReward(null);
    engineRef.current?.startMatch({
      mode: 'shared_goal',
      stadiumTheme: selectedStadium,
      ballStyle: selectedBall,
      controlStyle: selectedControlStyle,
      difficulty: roundDifficulty,
      durationSeconds: selectedDuration,
      partner2v2: selectedPartner,
      derbyHomePlayer: selectedDerbyHome,
      derbyAwayPlayer: selectedDerbyAway,
      twoVTwoWithGk: selected2v2WithGk,
      streetRivalId: opp.id,
      teamKit,
      tactics,
      streetCupMeta: {
        matchId: match.id,
        round: match.round,
        opponent: opp,
        isKnockout: match.round !== 'group',
      },
    });
  };

  const handleApplyRealismMod = () => {
    const next: GameSettings = {
      ...gameSettings,
      realismModApplied: true,
      realisticPhysics: true,
      stadiumLighting: 'high',
      graphicsQuality:
        gameSettings.graphicsQuality === 'low' ||
        gameSettings.graphicsQuality === 'medium'
          ? 'high'
          : gameSettings.graphicsQuality,
      cameraMode: 'dynamic_wide',
    };
    handleSaveSettings(next);
    setModManagerOpen(false);
  };

  const handleDisableRealismMod = () => {
    const next: GameSettings = {
      ...gameSettings,
      realismModApplied: false,
    };
    handleSaveSettings(next);
    setModManagerOpen(false);
  };

  const handleApplyAIBehavior = (nextAi: AIBehaviorConfig) => {
    const next: GameSettings = {
      ...gameSettings,
      aiBehavior: { ...nextAi },
    };
    handleSaveSettings(next);
  };

  const handleToggleMute = () => {
    setMuted((prev) => {
      const next = !prev;
      sfx.setMuted(next);
      engineRef.current?.setCommentaryVoiceEnabled(!next);
      return next;
    });
  };

  const handleToggleCommentary = () => {
    setCommentaryEnabled((prev) => {
      const next = !prev;
      engineRef.current?.setCommentaryEnabled(next);
      return next;
    });
  };

  const handleToggleLanguage = () => {
    setLang((prev) => {
      const next = prev === 'ar' ? 'en' : 'ar';
      engineRef.current?.setCommentaryLanguage(next);
      return next;
    });
  };

  const handleOpenPackResult = (params: {
    cost: number;
    card: PlayerCard;
    isDuplicate: boolean;
    refundGems: number;
  }) => {
    setGems((prev) => {
      const next = Math.max(0, prev - params.cost + params.refundGems);
      try {
        localStorage.setItem(GEMS_STORAGE_KEY, String(next));
      } catch {
        // Ignore storage quota errors
      }
      return next;
    });
    if (!params.isDuplicate) {
      setOwnedCardIds((prev) => {
        if (prev.includes(params.card.id)) return prev;
        const next = [...prev, params.card.id];
        try {
          localStorage.setItem(CARDS_STORAGE_KEY, JSON.stringify(next));
        } catch {
          // Ignore storage quota errors
        }
        return next;
      });
    }
  };

  const handleUpgradeCard = (cardId: string) => {
    const currentLevel = cardLevels[cardId] ?? 0;
    if (currentLevel >= MAX_CARD_LEVEL) return;
    const cost = getCardUpgradeCost(currentLevel);
    if (upgradeCoins < cost) return;
    const nextCoins = upgradeCoins - cost;
    const nextLevels: CardLevelsMap = {
      ...cardLevels,
      [cardId]: currentLevel + 1,
    };
    setUpgradeCoins(nextCoins);
    setCardLevels(nextLevels);
    try {
      localStorage.setItem(UPGRADE_COINS_STORAGE_KEY, String(nextCoins));
      localStorage.setItem(CARD_LEVELS_STORAGE_KEY, JSON.stringify(nextLevels));
    } catch {
      // Ignore storage quota errors
    }
  };

  const handleSubmitTopupOrder = async (params: {
    pkg: StorePackage;
    senderPhone: string;
    referenceCode: string;
    walletType?: string;
  }) => {
    if (!firebaseUser) {
      throw new Error('Please sign in first');
    }
    const created = await submitTopupOrder({
      uid: firebaseUser.uid,
      displayName: firebaseUser.displayName || teamKit.teamName || 'AhmedHanyFC',
      pkg: params.pkg,
      senderPhone: params.senderPhone,
      referenceCode: params.referenceCode,
      walletType: params.walletType,
    });
    setMyOrders((prev) => [created, ...prev]);
    if (isOwnerVip) {
      setAdminOrders((prev) => [created, ...prev]);
    }
  };

  const handleSubmitCustomTopup = async (params: {
    walletType: string;
    senderPhone: string;
    amountEgp: number;
    kind: 'gems' | 'coins';
    referenceCode: string;
  }) => {
    if (!firebaseUser) {
      throw new Error('Please sign in first');
    }
    const created = await submitCustomTopupOrder({
      uid: firebaseUser.uid,
      displayName: firebaseUser.displayName || teamKit.teamName || 'AhmedHanyFC',
      walletType: params.walletType,
      senderPhone: params.senderPhone,
      amountEgp: params.amountEgp,
      kind: params.kind,
      referenceCode: params.referenceCode,
    });
    setMyOrders((prev) => [created, ...prev]);
    if (isOwnerVip) {
      setAdminOrders((prev) => [created, ...prev]);
    }
  };

  const handleAdminLookupAccount = async (code: string) => {
    if (!isOwnerVip) return null;
    return findClubByAccountCodeAdmin(code);
  };

  const handleAdminSendGift = async (params: {
    targetUid: string;
    targetDisplayName: string;
    kind: 'gems' | 'coins';
    amount: number;
  }) => {
    if (!isOwnerVip) {
      throw new Error('Owner account required');
    }
    await sendOwnerGiftAdmin(params);
    await refreshStoreOrders();
  };

  const handleAdminDecideOrder = async (
    orderId: string,
    status: 'approved' | 'rejected',
  ) => {
    await decideTopupOrderAdmin(orderId, status);
    await refreshStoreOrders();
  };

  const handleUpdateSquad = (next: SquadLineupConfig) => {
    const clean = sanitizeSquadLineup(next, ownedCardIds);
    setSquad(clean);
    try {
      localStorage.setItem(SQUAD_STORAGE_KEY, JSON.stringify(clean));
    } catch {
      // Ignore storage quota errors
    }
  };

  const buildOnlineProfile = (mode: OnlineGameMode = onlineMode): OnlinePlayerPayload => {
    const baseSquad = buildUpgradedOnlineSquadPayload(squad, cardLevels);
    if (mode === '1v1') {
      const [pick] = cardIdsToOnlineSlots([selected1v1CardId], cardLevels);
      if (pick) {
        const rest = baseSquad.starters.filter((s) => s.id !== pick.id);
        return {
          displayName: firebaseUser?.displayName || teamKit.teamName || 'AhmedHanyFC',
          teamKit,
          squad: { starters: [pick, ...rest].slice(0, 5), subs: baseSquad.subs },
        };
      }
    }
    if (mode === '2v2') {
      const [p1, p2] = cardIdsToOnlineSlots(selected2v2CardIds, cardLevels);
      const chosenIds = new Set([p1?.id, p2?.id].filter(Boolean));
      const rest = baseSquad.starters.filter((s) => !chosenIds.has(s.id));
      const starters = [p1, p2, ...rest].filter(Boolean).slice(0, 5);
      return {
        displayName: firebaseUser?.displayName || teamKit.teamName || 'AhmedHanyFC',
        teamKit,
        squad: { starters, subs: baseSquad.subs },
      };
    }
    return {
      displayName: firebaseUser?.displayName || teamKit.teamName || 'AhmedHanyFC',
      teamKit,
      squad: baseSquad,
    };
  };

  const handleSendEmote = (emoji: string) => {
    if (hud.isOnlineMatch) {
      onlineClientRef.current?.sendEmote(emoji);
    } else {
      setActiveEmote({
        emoji,
        senderName: teamKit.teamName || 'AHMED FC',
        side: 'home',
        id: Date.now(),
      });
      sfx.playPass();
      if (emoteTimerRef.current) window.clearTimeout(emoteTimerRef.current);
      emoteTimerRef.current = window.setTimeout(() => {
        setActiveEmote(null);
      }, 2800);
    }
  };

  const handleGoogleSyncClick = async () => {
    if (firebaseBusy) return;
    setFirebaseBusy(true);
    try {
      if (firebaseUser) {
        await signOutClub();
      } else {
        await signInWithGoogleClub();
      }
    } catch (err) {
      console.warn('Google sign-in flow cancelled or unavailable:', err);
    } finally {
      setFirebaseBusy(false);
    }
  };

  const handleSubstitute = (starterIndex: number, subIndex: number) => {
    const ok = engineRef.current?.substitutePlayer(starterIndex, subIndex);
    if (ok && hud.isOnlineMatch) {
      onlineClientRef.current?.sendSubstitution(starterIndex, subIndex);
    }
    setSubsModalOpen(false);
  };

  return (
    <div className="fixed inset-0 overflow-hidden bg-[#090e12]">
      <div
        className={
          forceCssLandscape
            ? 'fixed top-1/2 left-1/2 h-[100dvw] w-[100dvh] -translate-x-1/2 -translate-y-1/2 rotate-90 overflow-hidden bg-[#090e12]'
            : 'relative h-full w-full overflow-hidden bg-[#090e12]'
        }
      >
        {/* Dedicated WebGL Container */}
        <div ref={canvasMountRef} className="fixed inset-0 h-full w-full" />

        {/* WebGL Error / Fallback Screen */}
        {hud.webglError && (
          <div className="fixed inset-0 z-30 flex items-center justify-center bg-[#090e12] p-6 text-center">
            <div className="max-w-md rounded-xl border border-white/15 bg-[#0e1720] p-6">
              <img
                src={AHMED_PHOTO_URL}
                alt="AhmedHanyFC"
                referrerPolicy="no-referrer"
                className="mx-auto mb-4 h-24 w-24 rounded-full border-2 border-amber-400 object-cover object-top"
              />
              <h2 className="font-display text-2xl font-bold text-white">
                AhmedHanyFC
              </h2>
              <p className="mt-2 text-sm text-rose-300">{hud.webglError}</p>
            </div>
          </div>
        )}

        {/* Broadcast Scoreboard & Collapsible Bottom Dock */}
        <GameHUD
          hud={hud}
          lang={lang}
          muted={muted}
          commentaryEnabled={commentaryEnabled}
          showTouchControls={showTouchControls}
          isTouchDevice={isTouchDevice}
          onToggleLanguage={handleToggleLanguage}
          onToggleMute={handleToggleMute}
          onToggleCommentary={handleToggleCommentary}
          onToggleTouchControls={() => setShowTouchControls((prev) => !prev)}
          onChangeCamera={handleChangeCamera}
          onChangeControlStyle={handleSelectControlStyle}
          onSelectSquadPlayer={(idx) => engineRef.current?.selectSquadPlayer(idx)}
          onTogglePause={() => engineRef.current?.togglePause()}
          onOpenSettings={() => setSettingsOpen(true)}
          onOpenPlayerStats={() => setPlayerStatsOpen(true)}
          onOpenTactics={() => setTacticsOpen(true)}
          onOpenSubstitutions={() => setSubsModalOpen(true)}
          onDiveDirection={(dir) =>
            engineRef.current?.triggerPenaltyGkDiveZone(dir)
          }
          onCycleTactics={() => engineRef.current?.cycleTacticalPlan()}
          onEnterPortalMode={(portalMode) => {
            if (portalMode === 'tournament') {
              setSelectedMode('tournament');
              engineRef.current?.returnToMenu();
              setTournamentOpen(true);
              return;
            }
            handleStartMatch({
              mode: portalMode,
              stadiumTheme: selectedStadium,
              ballStyle: selectedBall,
              controlStyle: selectedControlStyle,
              difficulty: selectedDifficulty,
              durationSeconds: selectedDuration,
              partner2v2: selectedPartner,
              twoVTwoWithGk: selected2v2WithGk,
              streetRivalId: selectedStreetRivalId,
              teamKit,
              tactics,
            });
          }}
          onReturnOpenWorld={() =>
            handleStartMatch({
              mode: 'open_world',
              stadiumTheme: selectedStadium,
              ballStyle: selectedBall,
              controlStyle: selectedControlStyle,
              difficulty: selectedDifficulty,
              durationSeconds: selectedDuration,
              partner2v2: selectedPartner,
              derbyHomePlayer: selectedDerbyHome,
              derbyAwayPlayer: selectedDerbyAway,
              twoVTwoWithGk: selected2v2WithGk,
              teamKit,
              tactics,
            })
          }
          onSkipGoalCelebration={() => engineRef.current?.skipGoalCelebration()}
          onSkipReplay={() => engineRef.current?.skipReplay()}
          onSkipTrophy={() => engineRef.current?.skipTrophyCeremony()}
          onSendEmote={handleSendEmote}
          activeEmote={activeEmote}
        />

        {/* Lobby, Pause, and Full-Time Summary Overlays */}
        <MenuOverlay
          hud={hud}
          lang={lang}
          isTouchDevice={isTouchDevice}
          selectedMode={selectedMode}
          selectedPartner={selectedPartner}
          selectedDerbyHome={selectedDerbyHome}
          selectedDerbyAway={selectedDerbyAway}
          selectedStadium={selectedStadium}
          selectedBall={selectedBall}
          selectedControlStyle={selectedControlStyle}
          selectedDifficulty={selectedDifficulty}
          selectedDuration={selectedDuration}
          selected2v2WithGk={selected2v2WithGk}
          selectedStreetRivalId={selectedStreetRivalId}
          career={career}
          teamKit={teamKit}
          tactics={tactics}
          tournament={tournament}
          gems={gems}
          upgradeCoins={upgradeCoins}
          ownedCardCount={ownedCardIds.length}
          ownedCardIds={ownedCardIds}
          cardLevels={cardLevels}
          selected1v1CardId={selected1v1CardId}
          selected2v2CardIds={selected2v2CardIds}
          squad={squad}
          lastGemReward={lastGemReward}
          firebaseUserLabel={firebaseUser?.displayName || firebaseUser?.email || null}
          accountCode={accountCode}
          firebaseBusy={firebaseBusy}
          isOwnerVip={isOwnerVip}
          onSelect1v1Card={setSelected1v1CardId}
          onSelect2v2Cards={setSelected2v2CardIds}
          onSelectMode={handleSelectMode}
          onSelectPartner={handleSelectPartner}
          onSelectDerbyHome={handleSelectDerbyHome}
          onSelectDerbyAway={handleSelectDerbyAway}
          onSelectStadium={handleSelectStadium}
          onSelectBall={handleSelectBall}
          onSelectControlStyle={handleSelectControlStyle}
          onSelectDifficulty={setSelectedDifficulty}
          onSelectDuration={setSelectedDuration}
          onSelect2v2WithGk={handleSelect2v2WithGk}
          onSelectStreetRival={handleSelectStreetRival}
          onSelectTactics={handleSaveTactics}
          onStartMatch={handleStartMatch}
          onResume={() => engineRef.current?.togglePause()}
          onReturnToMenu={() => {
            if (hud.isOnlineMatch) {
              onlineClientRef.current?.leaveRoom();
            }
            setOnlineMatchup(null);
            setSubsModalOpen(false);
            engineRef.current?.returnToMenu();
          }}
          onOpenSettings={() => setSettingsOpen(true)}
          onOpenControlsGuide={() => setControlsGuideOpen(true)}
          onOpenCoachIntro={() => setCoachModalOpen(true)}
          onOpenPlayerStats={() => setPlayerStatsOpen(true)}
          onOpenKitStudio={() => setKitStudioOpen(true)}
          onOpenTactics={() => setTacticsOpen(true)}
          onOpenTournamentBracket={() => setTournamentOpen(true)}
          onOpenStreetCup={() => setStreetCupOpen(true)}
          onOpenOnlineLobby={() => setOnlineLobbyOpen(true)}
          onOpenPackShop={() => setPackShopOpen(true)}
          onOpenStore={() => {
            setStoreOpen(true);
            void refreshStoreOrders();
          }}
          onOpenSquadBuilder={() => setSquadBuilderOpen(true)}
          onGoogleSyncClick={handleGoogleSyncClick}
          onPlayTournamentMatch={handlePlayTournamentMatch}
        />

      {/* eFootball-style Gameplay & Graphics Settings Modal */}
      <SettingsModal
        open={settingsOpen}
        lang={lang}
        settings={gameSettings}
        showTouchControls={showTouchControls}
        controlStyle={selectedControlStyle}
        onToggleTouchControls={() => setShowTouchControls((prev) => !prev)}
        onChangeControlStyle={handleSelectControlStyle}
        onOpenModManager={() => setModManagerOpen(true)}
        onOpenAIBehavior={() => setAiBehaviorOpen(true)}
        onClose={() => setSettingsOpen(false)}
        onSave={handleSaveSettings}
      />

      {/* Realism & Gameplay Mod Manager Modal */}
      <ModManagerModal
        open={modManagerOpen}
        lang={lang}
        realismModApplied={gameSettings.realismModApplied}
        onClose={() => setModManagerOpen(false)}
        onApplyPatch={handleApplyRealismMod}
        onDisablePatch={handleDisableRealismMod}
      />

      {/* AI Behavior & FootballAI Script Modal */}
      <AIBehaviorModal
        open={aiBehaviorOpen}
        lang={lang}
        aiBehavior={gameSettings.aiBehavior}
        onClose={() => setAiBehaviorOpen(false)}
        onApply={handleApplyAIBehavior}
      />

      {/* Organized Keyboard & Skill Controls Guide Modal */}
      <ControlsGuideModal
        open={controlsGuideOpen}
        lang={lang}
        onClose={() => setControlsGuideOpen(false)}
      />

      {/* Detailed Player Match & Career Stats Modal */}
      <PlayerStatsModal
        open={playerStatsOpen}
        lang={lang}
        matchStats={
          hud.phase !== 'menu' &&
          hud.mode !== 'open_world' &&
          hud.playerStats.length > 0
            ? hud.playerStats
            : lastMatchPlayerStats
        }
        careerStats={careerPlayerStats}
        onClose={() => setPlayerStatsOpen(false)}
        onResetCareer={() => {
          setCareerPlayerStats([]);
          try {
            localStorage.removeItem(PLAYER_STATS_STORAGE_KEY);
          } catch {
            // Ignore storage errors
          }
        }}
      />

      {/* Jersey, Kit & Badge Studio Modal */}
      <KitCustomizerModal
        open={kitStudioOpen}
        lang={lang}
        kit={teamKit}
        onClose={() => setKitStudioOpen(false)}
        onSave={handleSaveTeamKit}
      />

      {/* Tactical Gameplans & Formations Modal */}
      <TacticsModal
        open={tacticsOpen}
        lang={lang}
        tactics={tactics}
        teamKit={teamKit}
        onClose={() => setTacticsOpen(false)}
        onSave={handleSaveTactics}
      />

      {/* Champions Cup Knockout Bracket & Trophy Modal */}
      <TournamentBracketModal
        open={tournamentOpen}
        lang={lang}
        tournament={tournament}
        teamKit={teamKit}
        cupsWon={career.cupsWon}
        onClose={() => setTournamentOpen(false)}
        onChangeFormat={handleChangeTournamentFormat}
        onChangeTiebreaker={handleChangeTournamentTiebreaker}
        onChange2v2WithGk={handleChangeTournament2v2Gk}
        onNewTournament={handleNewTournament}
        onPlayMatch={handlePlayTournamentMatch}
      />

      {/* Side Street Shared-Goal Cup Modal */}
      <StreetCupModal
        open={streetCupOpen}
        lang={lang}
        streetCup={streetCup}
        onClose={() => setStreetCupOpen(false)}
        onNewStreetCup={handleNewStreetCup}
        onPlayMatch={handlePlayStreetCupMatch}
      />

      {/* Interactive First-Time Captain Ahmed Hany Coach Walkthrough */}
      <WelcomeCoachModal
        open={coachModalOpen}
        lang={lang}
        mandatory={needsOnboarding}
        onClose={dismissCoachModal}
        onStartTraining={() => {
          dismissCoachModal();
          handleStartMatch({
            mode: 'training',
            stadiumTheme: selectedStadium,
            ballStyle: selectedBall,
            controlStyle: selectedControlStyle,
            difficulty: selectedDifficulty,
            durationSeconds: selectedDuration,
            partner2v2: selectedPartner,
            teamKit,
          });
        }}
      />

      {/* Online Multiplayer Arena Modal */}
      <OnlineLobbyModal
        open={onlineLobbyOpen}
        lang={lang}
        status={onlineStatus}
        roomCode={onlineRoomCode}
        errorMessage={onlineError}
        selectedMode={onlineMode}
        squad={squad}
        ownedCardIds={ownedCardIds}
        cardLevels={cardLevels}
        selected1v1CardId={selected1v1CardId}
        selected2v2CardIds={selected2v2CardIds}
        pingMs={onlinePingMs}
        onSelectMode={setOnlineMode}
        onSelect1v1Card={setSelected1v1CardId}
        onSelect2v2Cards={setSelected2v2CardIds}
        onQuickMatch={() =>
          onlineClientRef.current?.quickJoin(onlineMode, buildOnlineProfile(onlineMode))
        }
        onCancelSearch={() => onlineClientRef.current?.cancelQuickJoin()}
        onCreateRoom={() =>
          onlineClientRef.current?.createRoom(onlineMode, buildOnlineProfile(onlineMode))
        }
        onJoinRoom={(code) =>
          onlineClientRef.current?.joinRoom(code, buildOnlineProfile(onlineMode))
        }
        onOpenSquadBuilder={() => {
          setOnlineLobbyOpen(false);
          setSquadBuilderOpen(true);
        }}
        onClose={() => {
          if (
            onlineStatus === 'searching' ||
            onlineStatus === 'waiting_friend'
          ) {
            onlineClientRef.current?.leaveRoom();
          }
          setOnlineLobbyOpen(false);
        }}
      />

      {/* Gold-Shield Card Packs & Collection Modal */}
      <PackShopModal
        open={packShopOpen}
        lang={lang}
        gems={gems}
        upgradeCoins={upgradeCoins}
        ownedCardIds={ownedCardIds}
        cardLevels={cardLevels}
        onClose={() => setPackShopOpen(false)}
        onOpenStore={() => {
          setPackShopOpen(false);
          setStoreOpen(true);
          void refreshStoreOrders();
        }}
        onUpgradeCard={handleUpgradeCard}
        onOpenPackResult={handleOpenPackResult}
      />

      {/* Real-Money EGP Top-Up Store (All Wallets + Owner Direct Transfers) */}
      <StoreModal
        open={storeOpen}
        lang={lang}
        gems={gems}
        upgradeCoins={upgradeCoins}
        accountCode={accountCode}
        isSignedIn={Boolean(firebaseUser)}
        isOwnerVip={isOwnerVip}
        myOrders={myOrders}
        adminOrders={adminOrders}
        onClose={() => setStoreOpen(false)}
        onRequireSignIn={() => {
          void handleGoogleSyncClick();
        }}
        onSubmitOrder={handleSubmitTopupOrder}
        onSubmitCustomTopup={handleSubmitCustomTopup}
        onAdminLookupAccount={handleAdminLookupAccount}
        onAdminSendGift={handleAdminSendGift}
        onAdminDecideOrder={handleAdminDecideOrder}
        onRefreshOrders={() => {
          void refreshStoreOrders();
        }}
      />

      {/* 5 Starters + 3 Bench Subs Squad Builder Modal */}
      <SquadBuilderModal
        open={squadBuilderOpen}
        lang={lang}
        ownedCardIds={ownedCardIds}
        squad={squad}
        tactics={tactics}
        cardLevels={cardLevels}
        upgradeCoins={upgradeCoins}
        onUpdateSquad={handleUpdateSquad}
        onSelectTactics={handleSaveTactics}
        onUpgradeCard={handleUpgradeCard}
        onOpenTactics={() => {
          setSquadBuilderOpen(false);
          setTacticsOpen(true);
        }}
        onStartSquadMatch={() => {
          setSquadBuilderOpen(false);
          handleStartMatch({
            mode: 'squad_5v5',
            stadiumTheme: selectedStadium,
            ballStyle: selectedBall,
            controlStyle: selectedControlStyle,
            difficulty: selectedDifficulty,
            durationSeconds: selectedDuration,
            partner2v2: selectedPartner,
            teamKit,
            tactics,
            customSquad: buildUpgradedOnlineSquadPayload(squad, cardLevels),
          });
        }}
        onOpenPackShop={() => {
          setSquadBuilderOpen(false);
          setPackShopOpen(true);
        }}
        onClose={() => setSquadBuilderOpen(false)}
      />

      {/* Live In-Match Substitutions Modal */}
      <SubstitutionsModal
        open={subsModalOpen && hud.phase === 'playing'}
        lang={lang}
        starters={hud.squadMembers}
        benchSubs={hud.benchSubs}
        subsUsedCount={hud.subsUsedCount}
        onSubstitute={handleSubstitute}
        onClose={() => setSubsModalOpen(false)}
      />

      {/* Dramatic Pre-Match Star Player VS Face-Off Overlay */}
      <OnlineFaceOffOverlay
        open={
          hud.isOnlineMatch &&
          hud.phase === 'countdown' &&
          onlineMatchup !== null
        }
        lang={lang}
        matchup={onlineMatchup}
        countdownValue={hud.countdownValue}
      />

      {/* Free Starter Card & Welcome Gems Banner */}
      {starterGiftOpen && !isOwnerVip && !coachModalOpen && hud.phase === 'menu' && (
        <div
          dir={lang === 'ar' ? 'rtl' : 'ltr'}
          className="fixed bottom-4 left-4 right-4 z-30 mx-auto max-w-md rounded-2xl border-2 border-amber-400/70 bg-[#0b1526]/95 p-4 shadow-2xl"
        >
          <div className="flex items-center justify-between gap-3">
            <div className="flex items-center gap-3 min-w-0">
              <img
                src={AHMED_PHOTO_URL}
                alt="Ahmed Hany #10"
                referrerPolicy="no-referrer"
                className="h-12 w-12 shrink-0 rounded-full border-2 border-amber-400 object-cover object-top"
              />
              <div>
                <div className="text-xs font-extrabold text-amber-300">
                  {lang === 'ar'
                    ? 'هديتك المجانية: كارت أحمد هاني + 40 جوهرة + 120 عملة تطوير!'
                    : 'Free Gift: Ahmed Hany Card + 40 Gems + 120 Upgrade Coins!'}
                </div>
                <p className="mt-0.5 text-[11px] text-slate-300">
                  {lang === 'ar'
                    ? 'اجمع الجواهر وعملات التطوير أو اشحن من المتجر وطور كروت النجوم.'
                    : 'Earn gems & coins in matches or visit the Store to upgrade your stars.'}
                </p>
              </div>
            </div>
            <div className="flex shrink-0 flex-col gap-1.5">
              <button
                type="button"
                onClick={() => {
                  dismissStarterGift();
                  setPackShopOpen(true);
                }}
                className="rounded-lg bg-amber-400 px-3 py-1.5 text-[11px] font-extrabold text-slate-950 hover:bg-amber-300 cursor-pointer"
              >
                {lang === 'ar' ? 'افتح المتجر' : 'Open Packs'}
              </button>
              <button
                type="button"
                onClick={dismissStarterGift}
                className="rounded-lg border border-white/15 bg-slate-800 px-3 py-1 text-[10px] font-bold text-slate-300 hover:bg-slate-700 cursor-pointer"
              >
                {lang === 'ar' ? 'حسناً' : 'Got it'}
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Optional On-Screen Touch / Mouse Controls */}
      <TouchControls
        visible={showTouchControls && hud.phase === 'playing'}
        lang={lang}
        rotatedLandscape={forceCssLandscape}
        onMove={(x, z, sprint) =>
          engineRef.current?.setVirtualInput(x, z, sprint)
        }
        onPassStart={() => engineRef.current?.startActionCharge('pass')}
        onPassRelease={() => engineRef.current?.releaseActionCharge('pass')}
        onThroughStart={() => engineRef.current?.startActionCharge('through')}
        onThroughRelease={() =>
          engineRef.current?.releaseActionCharge('through')
        }
        onCrossStart={() => engineRef.current?.startActionCharge('cross')}
        onCrossRelease={() => engineRef.current?.releaseActionCharge('cross')}
        onShootStart={() => engineRef.current?.startShootCharge()}
        onShootRelease={() => engineRef.current?.releaseShoot()}
        onSkillOrSlide={() => engineRef.current?.triggerSkillOrSlide()}
        onSwitchPlayer={() => engineRef.current?.switchActivePlayer()}
        onPressChange={(active) => engineRef.current?.setVirtualPress(active)}
      />
      </div>
    </div>
  );
}
