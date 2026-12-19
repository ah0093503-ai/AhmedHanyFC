import {
  BarChart3,
  ClipboardList,
  Cloud,
  Coins,
  Compass,
  Crosshair,
  Crown,
  Dumbbell,
  Flame,
  Gem,
  Keyboard,
  Layers,
  Package,
  Play,
  RotateCcw,
  Settings,
  Shield,
  ShoppingBag,
  Sparkles,
  Star,
  Target,
  Trophy,
  User,
  Users,
  Wifi,
} from 'lucide-react';
import { useState } from 'react';
import { GAME_ASSETS, StarPartnerId } from '../game/assets';
import { computeTeamOvr, getCardById, getUpgradedCard } from '../game/cards';
import { COPY } from '../game/i18n';
import { STREET_BALLERS_ROSTER } from '../game/streetTournament';
import { TACTICAL_PLAN_ORDER, TACTICAL_PLANS } from '../game/tactics';
import { getActiveUserMatch, getOpponentForMatch } from '../game/tournament';
import {
  AHMED_PHOTO_URL,
  BallStyle,
  CareerRecord,
  CardLevelsMap,
  DerbyPlayerId,
  Difficulty,
  GameMode,
  GemRewardBreakdown,
  HudSnapshot,
  Language,
  MatchConfig,
  SquadLineupConfig,
  StadiumTheme,
  TacticalGameplanConfig,
  TeamControlStyle,
  TeamKitConfig,
  TournamentMatch,
  TournamentState,
} from '../game/types';
import { TeamBadgeSvg } from './TeamBadgeSvg';

interface MenuOverlayProps {
  hud: HudSnapshot;
  lang: Language;
  isTouchDevice: boolean;
  selectedMode: GameMode;
  selectedPartner: StarPartnerId;
  selectedDerbyHome: DerbyPlayerId;
  selectedDerbyAway: DerbyPlayerId;
  selectedStadium: StadiumTheme;
  selectedBall: BallStyle;
  selectedControlStyle: TeamControlStyle;
  selectedDifficulty: Difficulty;
  selectedDuration: number;
  selected2v2WithGk: boolean;
  selectedStreetRivalId: string;
  career: CareerRecord;
  teamKit: TeamKitConfig;
  tactics: TacticalGameplanConfig;
  tournament: TournamentState;
  gems: number;
  upgradeCoins?: number;
  ownedCardCount: number;
  ownedCardIds?: string[];
  cardLevels?: CardLevelsMap;
  selected1v1CardId?: string;
  selected2v2CardIds?: [string, string];
  squad: SquadLineupConfig;
  lastGemReward: GemRewardBreakdown | null;
  firebaseUserLabel: string | null;
  accountCode?: string;
  firebaseBusy: boolean;
  isOwnerVip?: boolean;
  onSelect1v1Card?: (cardId: string) => void;
  onSelect2v2Cards?: (pair: [string, string]) => void;
  onSelectMode: (mode: GameMode) => void;
  onSelectPartner: (partner: StarPartnerId) => void;
  onSelectDerbyHome: (player: DerbyPlayerId) => void;
  onSelectDerbyAway: (player: DerbyPlayerId) => void;
  onSelectStadium: (theme: StadiumTheme) => void;
  onSelectBall: (ball: BallStyle) => void;
  onSelectControlStyle: (style: TeamControlStyle) => void;
  onSelectDifficulty: (diff: Difficulty) => void;
  onSelectDuration: (seconds: number) => void;
  onSelect2v2WithGk: (withGk: boolean) => void;
  onSelectStreetRival: (id: string) => void;
  onSelectTactics: (next: TacticalGameplanConfig) => void;
  onStartMatch: (cfg: MatchConfig) => void;
  onResume: () => void;
  onReturnToMenu: () => void;
  onOpenSettings: () => void;
  onOpenControlsGuide: () => void;
  onOpenCoachIntro: () => void;
  onOpenPlayerStats: () => void;
  onOpenKitStudio: () => void;
  onOpenTactics: () => void;
  onOpenTournamentBracket: () => void;
  onOpenStreetCup: () => void;
  onOpenOnlineLobby: () => void;
  onOpenPackShop: () => void;
  onOpenStore: () => void;
  onOpenSquadBuilder: () => void;
  onGoogleSyncClick: () => void;
  onPlayTournamentMatch: (match: TournamentMatch) => void;
}

export function MenuOverlay({
  hud,
  lang,
  isTouchDevice,
  selectedMode,
  selectedPartner,
  selectedDerbyHome,
  selectedDerbyAway,
  selectedStadium,
  selectedBall,
  selectedControlStyle,
  selectedDifficulty,
  selectedDuration,
  selected2v2WithGk,
  selectedStreetRivalId,
  career,
  teamKit,
  tactics,
  tournament,
  gems,
  upgradeCoins = 0,
  ownedCardCount,
  ownedCardIds = [],
  cardLevels = {},
  selected1v1CardId = 'ahmed_hany_starter',
  selected2v2CardIds = ['ahmed_hany_starter', 'zaki_starter'],
  squad,
  lastGemReward,
  firebaseUserLabel,
  accountCode,
  firebaseBusy,
  isOwnerVip = false,
  onSelect1v1Card,
  onSelect2v2Cards,
  onSelectMode,
  onSelectPartner,
  onSelectDerbyHome,
  onSelectDerbyAway,
  onSelectStadium,
  onSelectBall,
  onSelectControlStyle,
  onSelectDifficulty,
  onSelectDuration,
  onSelect2v2WithGk,
  onSelectStreetRival,
  onSelectTactics,
  onStartMatch,
  onResume,
  onReturnToMenu,
  onOpenSettings,
  onOpenControlsGuide,
  onOpenCoachIntro,
  onOpenPlayerStats,
  onOpenKitStudio,
  onOpenTactics,
  onOpenTournamentBracket,
  onOpenStreetCup,
  onOpenOnlineLobby,
  onOpenPackShop,
  onOpenStore,
  onOpenSquadBuilder,
  onGoogleSyncClick,
  onPlayTournamentMatch,
}: MenuOverlayProps) {
  const teamOvr = computeTeamOvr(squad);
  const [failedPhotos, setFailedPhotos] = useState<Record<string, boolean>>({});
  const t = COPY[lang];
  const isRtl = lang === 'ar';
  const isSetPieceMode =
    selectedMode === 'penalties' || selectedMode === 'free_kicks';
  const isTrainingMode = selectedMode === 'training';
  const isOpenWorldMode = selectedMode === 'open_world';
  const isTournamentMode = selectedMode === 'tournament';
  const isSoloUserMode =
    selectedMode === '1v1' ||
    selectedMode === 'ahmed_vs_zaki' ||
    selectedMode === 'shared_goal' ||
    selectedMode === 'training' ||
    isOpenWorldMode;
  const hideTeamControl = isSetPieceMode || isSoloUserMode;
  const hideDuration = isSetPieceMode || isTrainingMode || isOpenWorldMode;
  const activeCupMatch = getActiveUserMatch(tournament);
  const activeCupOpponent = activeCupMatch
    ? getOpponentForMatch(activeCupMatch)
    : null;

  const partnerOptions: {
    id: StarPartnerId;
    name: string;
    shortSub: string;
    number: number;
    photo: string;
  }[] = [
    {
      id: 'messi',
      name: t.playerNames.messi,
      shortSub: lang === 'ar' ? 'Messi · #19' : '#19 · FWD',
      number: 19,
      photo: GAME_ASSETS.players.messi,
    },
    {
      id: 'ronaldo',
      name: t.playerNames.ronaldo,
      shortSub: lang === 'ar' ? 'Ronaldo · #7' : '#7 · ST',
      number: 7,
      photo: GAME_ASSETS.players.ronaldo,
    },
    {
      id: 'neymar',
      name: t.playerNames.neymar,
      shortSub: lang === 'ar' ? 'Neymar · #11' : '#11 · LW',
      number: 11,
      photo: GAME_ASSETS.players.neymar,
    },
    {
      id: 'dembele',
      name: t.playerNames.dembele,
      shortSub: lang === 'ar' ? 'Dembélé · #10' : '#10 · RW',
      number: 10,
      photo: GAME_ASSETS.players.dembele,
    },
  ];

  const allStarLineup = [
    {
      name: t.playerNames.ahmed,
      number: 10,
      photo: GAME_ASSETS.players.ahmed,
    },
    {
      name: t.playerNames.messi,
      number: 19,
      photo: GAME_ASSETS.players.messi,
    },
    {
      name: t.playerNames.ronaldo,
      number: 7,
      photo: GAME_ASSETS.players.ronaldo,
    },
    {
      name: t.playerNames.neymar,
      number: 11,
      photo: GAME_ASSETS.players.neymar,
    },
    {
      name: t.playerNames.mano,
      number: 1,
      photo: null as string | null,
    },
  ];

  const markPhotoFailed = (url: string) => {
    setFailedPhotos((prev) => (prev[url] ? prev : { ...prev, [url]: true }));
  };

  if (
    hud.phase === 'playing' ||
    hud.phase === 'countdown' ||
    hud.phase === 'goal' ||
    hud.phase === 'replay' ||
    hud.phase === 'trophy'
  ) {
    return null;
  }

  const currentConfig: MatchConfig = {
    mode: selectedMode,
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
  };

  // Pause Modal
  if (hud.phase === 'paused') {
    return (
      <div
        dir={isRtl ? 'rtl' : 'ltr'}
        className="fixed inset-0 z-20 flex items-center justify-center bg-black/70 p-4"
      >
        <div className="w-full max-w-md rounded-xl border border-white/15 bg-[#0d151e] p-6 shadow-2xl">
          <div className="flex items-center gap-3 pb-4 border-b border-white/10">
            <div className="h-12 w-12 overflow-hidden rounded-full border-2 border-amber-400 shrink-0">
              {!failedPhotos[AHMED_PHOTO_URL] ? (
                <img
                  src={AHMED_PHOTO_URL}
                  alt="Ahmed Hany"
                  referrerPolicy="no-referrer"
                  onError={() => markPhotoFailed(AHMED_PHOTO_URL)}
                  className="h-full w-full object-cover object-top"
                />
              ) : (
                <div className="flex h-full w-full items-center justify-center bg-blue-700 font-bold">
                  AH
                </div>
              )}
            </div>
            <div>
              <h2 className="font-display text-xl font-bold text-white">
                {t.pausedTitle}
              </h2>
              <p className="text-xs text-slate-400">
                {t.clubName} · {hud.mode.toUpperCase()}
              </p>
            </div>
          </div>

          <div className="mt-5 flex flex-col gap-3">
            <button
              type="button"
              onClick={onResume}
              className="flex items-center justify-center gap-2 rounded-lg bg-emerald-500 px-5 py-3 text-sm font-bold text-slate-950 hover:bg-emerald-400 transition-colors cursor-pointer"
            >
              <Play className="h-4 w-4" />
              <span>{t.resume}</span>
            </button>

            {!hud.isOnlineMatch && (
              <button
                type="button"
                onClick={() =>
                  onStartMatch({
                    ...currentConfig,
                    mode:
                      hud.tournamentMeta || hud.streetCupMeta
                        ? hud.mode
                        : currentConfig.mode,
                    twoVTwoWithGk: hud.tournamentMeta
                      ? hud.twoVTwoWithGk
                      : currentConfig.twoVTwoWithGk,
                    streetRivalId:
                      hud.streetCupMeta?.opponent.id ??
                      currentConfig.streetRivalId,
                    tournamentMeta: hud.tournamentMeta ?? undefined,
                    streetCupMeta: hud.streetCupMeta ?? undefined,
                  })
                }
                className="flex items-center justify-center gap-2 rounded-lg border border-white/15 bg-slate-800 px-5 py-3 text-sm font-bold text-white hover:bg-slate-700 transition-colors cursor-pointer"
              >
                <RotateCcw className="h-4 w-4" />
                <span>{t.restart}</span>
              </button>
            )}

            <button
              type="button"
              onClick={onOpenTactics}
              className="flex items-center justify-center gap-2 rounded-lg border border-emerald-400/45 bg-emerald-500/15 px-5 py-2.5 text-sm font-bold text-emerald-200 hover:bg-emerald-500/25 transition-colors cursor-pointer"
            >
              <ClipboardList className="h-4 w-4 text-emerald-300" />
              <span>
                {t.tacticsBtn} · {t.tacticsPlans[tactics.planId].name}
              </span>
            </button>

            <button
              type="button"
              onClick={onOpenPlayerStats}
              className="flex items-center justify-center gap-2 rounded-lg border border-amber-400/45 bg-amber-500/15 px-5 py-2.5 text-sm font-bold text-amber-200 hover:bg-amber-500/25 transition-colors cursor-pointer"
            >
              <BarChart3 className="h-4 w-4 text-amber-300" />
              <span>{t.playerStatsBtn}</span>
            </button>

            <button
              type="button"
              onClick={onOpenSettings}
              className="flex items-center justify-center gap-2 rounded-lg border border-cyan-400/45 bg-cyan-500/15 px-5 py-2.5 text-sm font-bold text-cyan-200 hover:bg-cyan-500/25 transition-colors cursor-pointer"
            >
              <Settings className="h-4 w-4 text-cyan-300" />
              <span>{t.settingsBtn}</span>
            </button>

            <button
              type="button"
              onClick={onReturnToMenu}
              className="rounded-lg border border-white/10 bg-transparent px-5 py-2.5 text-sm font-semibold text-slate-300 hover:bg-white/5 transition-colors cursor-pointer"
            >
              {t.backMenu}
            </button>
          </div>
        </div>
      </div>
    );
  }

  // Fulltime Summary
  if (hud.phase === 'fulltime') {
    const won = hud.decidedByPenalties
      ? hud.penaltyHomeScore > hud.penaltyAwayScore
      : hud.homeScore > hud.awayScore;
    const drew = !hud.decidedByPenalties && hud.homeScore === hud.awayScore;
    const totalPoss =
      hud.stats.homePossessionTime + hud.stats.awayPossessionTime || 1;
    const homePossPct = Math.round(
      (hud.stats.homePossessionTime / totalPoss) * 100,
    );
    const awayPossPct = 100 - homePossPct;
    const cupMeta = hud.tournamentMeta;
    const streetMeta = hud.streetCupMeta;
    const cupRoundLabel = cupMeta
      ? cupMeta.round === 'group'
        ? t.cupRoundGroup
        : cupMeta.round === 'qf'
          ? t.cupRoundQf
          : cupMeta.round === 'sf'
            ? t.cupRoundSf
            : t.cupRoundFinal
      : '';
    const streetRoundLabel = streetMeta
      ? streetMeta.round === 'group'
        ? t.cupRoundGroup
        : streetMeta.round === 'qf'
          ? t.cupRoundQf
          : streetMeta.round === 'sf'
            ? t.cupRoundSf
            : t.cupRoundFinal
      : '';
    const cupOppName = cupMeta
      ? lang === 'ar'
        ? cupMeta.opponentClub.nameAr
        : cupMeta.opponentClub.name
      : streetMeta
        ? lang === 'ar'
          ? streetMeta.opponent.nameAr
          : streetMeta.opponent.name
        : null;

    return (
      <div
        dir={isRtl ? 'rtl' : 'ltr'}
        className="fixed inset-0 z-20 flex items-center justify-center bg-black/75 p-4"
      >
        <div className="w-full max-w-lg max-h-[92%] overflow-y-auto overscroll-contain rounded-xl border border-white/15 bg-[#0d151e] p-5 sm:p-7 shadow-2xl">
          <div className="flex items-center justify-between border-b border-white/10 pb-4">
            <div className="flex items-center gap-3">
              <div className="h-14 w-14 overflow-hidden rounded-full border-2 border-amber-400 shrink-0">
                {!failedPhotos[AHMED_PHOTO_URL] ? (
                  <img
                    src={AHMED_PHOTO_URL}
                    alt="Ahmed Hany"
                    referrerPolicy="no-referrer"
                    onError={() => markPhotoFailed(AHMED_PHOTO_URL)}
                    className="h-full w-full object-cover object-top"
                  />
                ) : (
                  <div className="flex h-full w-full items-center justify-center bg-blue-700 font-bold">
                    AH
                  </div>
                )}
              </div>
              <div>
                <div className="text-xs font-semibold text-amber-400">
                  {cupMeta
                    ? `${t.modeTournamentTitle} · ${cupRoundLabel}`
                    : streetMeta
                      ? `${t.streetCupBtnLabel} · ${streetRoundLabel}`
                      : `${t.fulltimeTitle} · ${hud.mode.toUpperCase()}`}
                  {hud.goldenGoalActive ? ` · ${t.cupGoldenGoalWinTag}` : ''}
                  {hud.decidedByPenalties
                    ? ` · ${t.cupPenaltiesWinTag} (${hud.penaltyHomeScore}-${hud.penaltyAwayScore})`
                    : ''}
                </div>
                <h2 className="font-display text-xl sm:text-2xl font-bold text-white">
                  {cupMeta
                    ? won
                      ? cupMeta.round === 'final'
                        ? t.cupChampionTitle
                        : t.cupAdvanceTitle
                      : drew
                        ? t.draw
                        : `${t.cupEliminatedTitle} ${cupRoundLabel}`
                    : streetMeta
                      ? won
                        ? streetMeta.round === 'final'
                          ? t.streetCupChampionTitle
                          : t.streetCupAdvanceTitle
                        : drew
                          ? t.draw
                          : `${t.streetCupEliminatedTitle} ${streetRoundLabel}`
                      : won
                        ? t.victory
                        : drew
                          ? t.draw
                          : t.defeat}
                </h2>
              </div>
            </div>
            <Trophy
              className={`h-8 w-8 shrink-0 ${
                won ? 'text-amber-400' : 'text-slate-500'
              }`}
            />
          </div>

          {((cupMeta && won && cupMeta.round === 'final') ||
            (streetMeta && won && streetMeta.round === 'final')) && (
            <div className="mt-4 rounded-lg border border-amber-400/50 bg-amber-500/15 px-3.5 py-2.5 flex items-center gap-3">
              <TeamBadgeSvg kit={teamKit} size={34} className="shrink-0" />
              <div className="text-xs text-amber-100 leading-snug">
                {streetMeta ? t.streetCupChampionSub : t.cupChampionSub}
              </div>
            </div>
          )}

          <div className="my-5 flex items-center justify-around rounded-lg bg-[#091017] border border-white/10 py-4 px-4">
            <div className="text-center">
              <div className="text-xs text-red-400 font-bold">
                {cupMeta ? teamKit.teamName : t.homeTeam}
              </div>
              <div className="font-display text-4xl font-extrabold text-white tabular-nums mt-1">
                {hud.homeScore}
              </div>
            </div>
            <div className="flex flex-col items-center">
              <span className="font-display text-xl text-slate-500">-</span>
              {hud.decidedByPenalties && (
                <span className="mt-1 rounded bg-rose-500/20 border border-rose-400/40 px-2 py-0.5 text-[10px] font-extrabold text-rose-200 tabular-nums">
                  {t.cupPenaltiesWinTag}: {hud.penaltyHomeScore}-{hud.penaltyAwayScore}
                </span>
              )}
            </div>
            <div className="text-center">
              <div className="text-xs text-slate-200 font-bold">
                {hud.isOnlineMatch && hud.onlineOpponentName
                  ? hud.onlineOpponentName
                  : cupOppName
                    ? cupOppName
                    : hud.mode === 'ahmed_vs_zaki' || hud.mode === 'shared_goal'
                      ? lang === 'ar'
                        ? hud.awayDisplayNameAr
                        : hud.awayDisplayName
                      : t.awayTeam}
              </div>
              <div className="font-display text-4xl font-extrabold text-white tabular-nums mt-1">
                {hud.awayScore}
              </div>
            </div>
          </div>

          {hud.mode === 'penalties' ||
          hud.mode === 'free_kicks' ||
          hud.decidedByPenalties ? (
            <div className="space-y-3 text-sm">
              <div className="flex items-center justify-between border-b border-white/5 pb-2 text-slate-200">
                <span className="text-xs text-slate-400">{t.homeTeam}</span>
                <div className="flex items-center gap-1.5">
                  {hud.homeKickResults.map((res, idx) => (
                    <span
                      key={idx}
                      className={`h-3 w-3 rounded-full border ${
                        res === 'goal'
                          ? 'border-emerald-300 bg-emerald-400'
                          : 'border-rose-300 bg-rose-500'
                      }`}
                    />
                  ))}
                </div>
              </div>
              {(hud.mode === 'penalties' || hud.decidedByPenalties) && (
                <div className="flex items-center justify-between border-b border-white/5 pb-2 text-slate-200">
                  <span className="text-xs text-slate-400">{t.awayTeam}</span>
                  <div className="flex items-center gap-1.5">
                    {hud.awayKickResults.map((res, idx) => (
                      <span
                        key={idx}
                        className={`h-3 w-3 rounded-full border ${
                          res === 'goal'
                            ? 'border-emerald-300 bg-emerald-400'
                            : 'border-rose-300 bg-rose-500'
                        }`}
                      />
                    ))}
                  </div>
                </div>
              )}
              <div className="flex items-center justify-between border-b border-white/5 pb-2 text-slate-200">
                <span className="font-display font-bold text-red-400 tabular-nums w-16">
                  {hud.stats.homeShots}
                </span>
                <span className="text-xs text-slate-400">{t.shots}</span>
                <span className="font-display font-bold text-slate-100 tabular-nums w-16 text-end">
                  {hud.stats.awayShots}
                </span>
              </div>
            </div>
          ) : (
            <div className="space-y-2.5 text-sm">
              {[
                [t.shots, hud.stats.homeShots, hud.stats.awayShots],
                [t.passes, hud.stats.homePasses, hud.stats.awayPasses],
                [t.possession, `${homePossPct}%`, `${awayPossPct}%`],
              ].map(([label, hv, av]) => (
                <div
                  key={String(label)}
                  className="flex items-center justify-between border-b border-white/5 pb-2 text-slate-200"
                >
                  <span className="font-display font-bold text-red-400 tabular-nums w-16">
                    {hv}
                  </span>
                  <span className="text-xs text-slate-400">{label}</span>
                  <span className="font-display font-bold text-slate-100 tabular-nums w-16 text-end">
                    {av}
                  </span>
                </div>
              ))}
            </div>
          )}

          {lastGemReward && lastGemReward.total > 0 && (
            <div className="mt-4 rounded-xl border border-amber-400/45 bg-gradient-to-r from-amber-500/18 to-yellow-500/10 px-4 py-3">
              <div className="flex items-center justify-between gap-2">
                <div className="flex items-center gap-2">
                  <Gem className="h-5 w-5 text-amber-300 shrink-0" />
                  <div>
                    <div className="text-xs font-extrabold text-amber-200">
                      {lang === 'ar' ? 'جوائز المباراة' : 'Match Gems Earned'}
                    </div>
                    <div className="text-[11px] text-slate-300">
                      {lang === 'ar'
                        ? `أساسي +${lastGemReward.base}${lastGemReward.resultBonus ? ` · نتيجة +${lastGemReward.resultBonus}` : ''}${lastGemReward.goalBonus ? ` · أهداف +${lastGemReward.goalBonus}` : ''}${lastGemReward.cupBonus ? ` · بطولة +${lastGemReward.cupBonus}` : ''}${lastGemReward.onlineBonus ? ` · أونلاين +${lastGemReward.onlineBonus}` : ''}`
                        : `Base +${lastGemReward.base}${lastGemReward.resultBonus ? ` · Result +${lastGemReward.resultBonus}` : ''}${lastGemReward.goalBonus ? ` · Goals +${lastGemReward.goalBonus}` : ''}${lastGemReward.cupBonus ? ` · Cup +${lastGemReward.cupBonus}` : ''}${lastGemReward.onlineBonus ? ` · Online +${lastGemReward.onlineBonus}` : ''}`}
                    </div>
                  </div>
                </div>
                <div className="text-end shrink-0">
                  <div className="font-display text-lg font-black text-amber-300 tabular-nums">
                    +{lastGemReward.total} {t.gemsLabel}
                  </div>
                  {(lastGemReward.upgradeCoinsTotal ?? 0) > 0 && (
                    <div className="inline-flex items-center gap-1 text-xs font-extrabold text-cyan-300 tabular-nums">
                      <Coins className="h-3.5 w-3.5 text-cyan-300" />
                      <span>
                        +{lastGemReward.upgradeCoinsTotal}{' '}
                        {lang === 'ar' ? 'عملة تطوير' : 'Coins'}
                      </span>
                    </div>
                  )}
                </div>
              </div>
              {gems >= 100 && (
                <button
                  type="button"
                  onClick={() => {
                    onReturnToMenu();
                    onOpenPackShop();
                  }}
                  className="mt-2.5 flex w-full items-center justify-center gap-1.5 rounded-lg bg-amber-400 px-3 py-2 text-xs font-extrabold text-slate-950 hover:bg-amber-300 transition-colors cursor-pointer"
                >
                  <Package className="h-3.5 w-3.5" />
                  <span>
                    {lang === 'ar'
                      ? `افتح بكجات الآن (رصيدك ${gems.toLocaleString('en-US')} جوهرة)`
                      : `Open Packs Now (${gems.toLocaleString('en-US')} Gems)`}
                  </span>
                </button>
              )}
              {gems < 100 && (
                <button
                  type="button"
                  onClick={() => {
                    onReturnToMenu();
                    onOpenStore();
                  }}
                  className="mt-2.5 flex w-full items-center justify-center gap-1.5 rounded-lg border border-emerald-400/50 bg-emerald-500/20 px-3 py-2 text-xs font-extrabold text-emerald-200 hover:bg-emerald-500/30 transition-colors cursor-pointer"
                >
                  <ShoppingBag className="h-3.5 w-3.5" />
                  <span>
                    {lang === 'ar'
                      ? 'المتجر: اشحن جواهر وعملات تطوير الآن'
                      : 'Store: Top up Gems & Upgrade Coins'}
                  </span>
                </button>
              )}
            </div>
          )}

          <div className="mt-5 flex flex-col gap-2.5">
            <button
              type="button"
              onClick={onOpenPlayerStats}
              className="flex w-full items-center justify-center gap-2 rounded-lg border border-amber-400/45 bg-amber-500/15 px-4 py-2.5 text-sm font-bold text-amber-200 hover:bg-amber-500/25 transition-colors cursor-pointer"
            >
              <BarChart3 className="h-4 w-4 text-amber-300" />
              <span>{t.playerStatsBtn}</span>
            </button>

            <div className="grid grid-cols-2 gap-3">
              {hud.tournamentMeta ? (
                <button
                  type="button"
                  onClick={() => {
                    onReturnToMenu();
                    onOpenTournamentBracket();
                  }}
                  className="flex items-center justify-center gap-2 rounded-lg bg-amber-400 px-4 py-3 text-sm font-extrabold text-slate-950 hover:bg-amber-300 transition-colors cursor-pointer"
                >
                  <Trophy className="h-4 w-4" />
                  <span>{t.cupOpenBracketBtn}</span>
                </button>
              ) : hud.streetCupMeta ? (
                <button
                  type="button"
                  onClick={() => {
                    onReturnToMenu();
                    onOpenStreetCup();
                  }}
                  className="flex items-center justify-center gap-2 rounded-lg bg-amber-400 px-4 py-3 text-sm font-extrabold text-slate-950 hover:bg-amber-300 transition-colors cursor-pointer"
                >
                  <Trophy className="h-4 w-4" />
                  <span>{t.streetCupOpenBracketBtn}</span>
                </button>
              ) : hud.isOnlineMatch ? (
                <button
                  type="button"
                  onClick={() => {
                    onReturnToMenu();
                    onOpenOnlineLobby();
                  }}
                  className="flex items-center justify-center gap-2 rounded-lg bg-emerald-500 px-4 py-3 text-sm font-bold text-slate-950 hover:bg-emerald-400 transition-colors cursor-pointer"
                >
                  <Wifi className="h-4 w-4" />
                  <span>{t.onlinePlayBtn}</span>
                </button>
              ) : (
                <button
                  type="button"
                  onClick={() => onStartMatch(currentConfig)}
                  className="flex items-center justify-center gap-2 rounded-lg bg-emerald-500 px-4 py-3 text-sm font-bold text-slate-950 hover:bg-emerald-400 transition-colors cursor-pointer"
                >
                  <RotateCcw className="h-4 w-4" />
                  <span>{t.playAgain}</span>
                </button>
              )}
              <button
                type="button"
                onClick={onReturnToMenu}
                className="flex items-center justify-center gap-2 rounded-lg border border-white/15 bg-slate-800 px-4 py-3 text-sm font-bold text-white hover:bg-slate-700 transition-colors cursor-pointer"
              >
                <span>{t.switchMode}</span>
              </button>
            </div>
          </div>
        </div>
      </div>
    );
  }

  // Main Lobby / Mode Select Overlay over live 3D rotating stadium
  return (
    <div
      dir={isRtl ? 'rtl' : 'ltr'}
      className="pointer-events-none fixed inset-0 z-20 flex items-center justify-center p-2.5 sm:p-4 pb-20 sm:pb-16 overflow-y-auto"
    >
      <div className="pointer-events-auto w-full max-w-4xl max-h-[92%] overflow-y-auto overscroll-contain rounded-xl border border-white/15 bg-[#0b131c]/94 p-3.5 sm:p-5 shadow-2xl">
        {/* Hero Header (Touch-friendly on mobile & tablet with Ahmed Hany Coach Guide button) */}
        <div className="flex flex-col sm:flex-row items-center gap-3 sm:gap-4 pb-3.5 border-b border-white/10">
          <div className="relative h-14 w-14 sm:h-18 sm:w-18 shrink-0 overflow-hidden rounded-xl border-2 border-amber-400 bg-slate-800 shadow-lg">
            {!failedPhotos[AHMED_PHOTO_URL] ? (
              <img
                src={AHMED_PHOTO_URL}
                alt="Ahmed Hany — Captain of AhmedHanyFC"
                referrerPolicy="no-referrer"
                onError={() => markPhotoFailed(AHMED_PHOTO_URL)}
                className="h-full w-full object-cover object-top"
              />
            ) : (
              <div className="flex h-full w-full items-center justify-center bg-blue-700 text-xl font-extrabold text-white">
                AH
              </div>
            )}
          </div>

          <div className="flex-1 text-center sm:text-start min-w-0 w-full">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
              <div className="flex flex-wrap items-center justify-center sm:justify-start gap-2 text-[11px] sm:text-xs font-semibold text-emerald-400">
                <span>{t.careerTitle} · #10</span>
                {isOwnerVip && (
                  <span className="inline-flex items-center gap-1 rounded-md border border-yellow-300/70 bg-gradient-to-r from-amber-500/35 to-yellow-400/25 px-2 py-0.5 text-[10px] font-black text-yellow-200">
                    <Crown className="h-3 w-3 text-yellow-300 shrink-0" />
                    <span>{lang === 'ar' ? 'حساب المالك VIP' : 'VIP OWNER'}</span>
                  </span>
                )}
                <span className="inline-flex items-center gap-1 rounded-md border border-amber-400/50 bg-amber-500/20 px-2 py-0.5 text-amber-200 font-extrabold tabular-nums">
                  <Gem className="h-3.5 w-3.5 text-amber-300" />
                  <span>
                    {gems.toLocaleString('en-US')} {t.gemsLabel}
                  </span>
                </span>
                <span className="inline-flex items-center gap-1 rounded-md border border-cyan-400/50 bg-cyan-500/20 px-2 py-0.5 text-cyan-200 font-extrabold tabular-nums">
                  <Coins className="h-3.5 w-3.5 text-cyan-300" />
                  <span>
                    {upgradeCoins.toLocaleString('en-US')}{' '}
                    {lang === 'ar' ? 'عملة تطوير' : 'Coins'}
                  </span>
                </span>
              </div>
              <div className="flex flex-wrap items-center justify-center sm:justify-end gap-2">
                <button
                  type="button"
                  onClick={onOpenOnlineLobby}
                  className="inline-flex items-center gap-1.5 min-h-[40px] rounded-lg border border-emerald-400/60 bg-emerald-500 px-3 py-2 text-xs font-extrabold text-slate-950 hover:bg-emerald-400 transition-colors cursor-pointer whitespace-nowrap shadow"
                >
                  <Wifi className="h-3.5 w-3.5 shrink-0" />
                  <span>{t.onlinePlayBtn}</span>
                </button>
                <button
                  type="button"
                  onClick={onOpenStore}
                  className="inline-flex items-center gap-1.5 min-h-[40px] rounded-lg border border-rose-400/60 bg-gradient-to-r from-rose-500/25 to-amber-500/25 px-3 py-2 text-xs font-extrabold text-rose-100 hover:from-rose-500/35 hover:to-amber-500/35 transition-colors cursor-pointer whitespace-nowrap shadow"
                >
                  <ShoppingBag className="h-3.5 w-3.5 text-amber-300 shrink-0" />
                  <span>{lang === 'ar' ? 'المتجر' : 'Store'}</span>
                </button>
                <button
                  type="button"
                  onClick={onOpenPackShop}
                  className="inline-flex items-center gap-1.5 min-h-[40px] rounded-lg border border-amber-400/60 bg-amber-500/22 px-3 py-2 text-xs font-extrabold text-amber-200 hover:bg-amber-500/32 transition-colors cursor-pointer whitespace-nowrap"
                >
                  <Package className="h-3.5 w-3.5 text-amber-300 shrink-0" />
                  <span>
                    {t.packStoreBtn} ({ownedCardCount})
                  </span>
                </button>
                <button
                  type="button"
                  onClick={onOpenSquadBuilder}
                  className="inline-flex items-center gap-1.5 min-h-[40px] rounded-lg border border-sky-400/55 bg-sky-500/20 px-3 py-2 text-xs font-extrabold text-sky-200 hover:bg-sky-500/30 transition-colors cursor-pointer whitespace-nowrap"
                >
                  <Layers className="h-3.5 w-3.5 text-sky-300 shrink-0" />
                  <span>
                    {t.squadBuilderBtn} · OVR {teamOvr}
                  </span>
                </button>
                <button
                  type="button"
                  disabled={firebaseBusy}
                  onClick={onGoogleSyncClick}
                  className={`inline-flex items-center gap-2 min-h-[42px] rounded-lg border px-3 py-1.5 text-xs font-bold transition-colors cursor-pointer whitespace-nowrap ${
                    firebaseUserLabel
                      ? 'border-emerald-400/55 bg-emerald-500/18 text-emerald-200 hover:bg-emerald-500/28'
                      : 'border-white/20 bg-slate-800/80 text-slate-200 hover:bg-slate-700'
                  }`}
                >
                  <Cloud className="h-3.5 w-3.5 shrink-0" />
                  <span className="flex flex-col items-start leading-tight">
                    <span>
                      {firebaseUserLabel
                        ? `${t.cloudConnectedLabel}: ${firebaseUserLabel.slice(0, 12)}`
                        : t.cloudSyncBtn}
                    </span>
                    {accountCode && (
                      <span
                        dir="ltr"
                        className="text-[10px] font-black text-amber-300 tabular-nums tracking-wider"
                      >
                        ID: {accountCode}
                      </span>
                    )}
                  </span>
                </button>
                <button
                  type="button"
                  onClick={onOpenTournamentBracket}
                  className="inline-flex items-center gap-1.5 min-h-[40px] rounded-lg border border-amber-400/50 bg-amber-500/18 px-3 py-2 text-xs font-bold text-amber-200 hover:bg-amber-500/28 transition-colors cursor-pointer whitespace-nowrap"
                >
                  <Trophy className="h-3.5 w-3.5 text-amber-300 shrink-0" />
                  <span>{t.cupBtnLabel}</span>
                </button>
                <button
                  type="button"
                  onClick={onOpenStreetCup}
                  className="inline-flex items-center gap-1.5 min-h-[40px] rounded-lg border border-orange-400/50 bg-orange-500/18 px-3 py-2 text-xs font-bold text-orange-200 hover:bg-orange-500/28 transition-colors cursor-pointer whitespace-nowrap"
                >
                  <Star className="h-3.5 w-3.5 text-orange-300 shrink-0" />
                  <span>{t.streetCupBtnLabel}</span>
                </button>
                <button
                  type="button"
                  onClick={onOpenTactics}
                  className="inline-flex items-center gap-1.5 min-h-[40px] rounded-lg border border-emerald-400/50 bg-emerald-500/18 px-3 py-2 text-xs font-bold text-emerald-200 hover:bg-emerald-500/28 transition-colors cursor-pointer whitespace-nowrap"
                >
                  <ClipboardList className="h-3.5 w-3.5 text-emerald-300 shrink-0" />
                  <span>{t.tacticsBtn}</span>
                </button>
                <button
                  type="button"
                  onClick={onOpenKitStudio}
                  className="inline-flex items-center gap-1.5 min-h-[40px] rounded-lg border border-sky-400/45 bg-sky-500/15 px-3 py-2 text-xs font-bold text-sky-200 hover:bg-sky-500/25 transition-colors cursor-pointer whitespace-nowrap"
                >
                  <TeamBadgeSvg kit={teamKit} size={16} className="shrink-0" />
                  <span>{t.kitCustomizeBtn}</span>
                </button>
                <button
                  type="button"
                  onClick={onOpenPlayerStats}
                  className="inline-flex items-center gap-1.5 min-h-[40px] rounded-lg border border-emerald-400/45 bg-emerald-500/15 px-3 py-2 text-xs font-bold text-emerald-200 hover:bg-emerald-500/25 transition-colors cursor-pointer whitespace-nowrap"
                >
                  <BarChart3 className="h-3.5 w-3.5 text-emerald-300 shrink-0" />
                  <span>{t.playerStatsBtn}</span>
                </button>
                <button
                  type="button"
                  onClick={onOpenCoachIntro}
                  className="inline-flex items-center gap-1.5 min-h-[40px] rounded-lg border border-amber-400/45 bg-amber-500/15 px-3 py-2 text-xs font-bold text-amber-200 hover:bg-amber-500/25 transition-colors cursor-pointer whitespace-nowrap"
                >
                  <Sparkles className="h-3.5 w-3.5 text-amber-300 shrink-0" />
                  <span>{t.coachIntroBtn}</span>
                </button>
              </div>
            </div>
            <h1 className="font-display text-xl sm:text-2xl font-extrabold tracking-tight text-white mt-0.5">
              {t.clubName}
            </h1>

            <div className="mt-1.5 flex flex-wrap items-center justify-center sm:justify-start gap-x-3 gap-y-1 text-[11px] sm:text-xs text-slate-300 tabular-nums">
              <span>
                {t.matches}:{' '}
                <strong className="text-white">{career.matchesPlayed}</strong>
              </span>
              <span className="text-slate-600" aria-hidden="true">
                ·
              </span>
              <span>
                {t.wins}:{' '}
                <strong className="text-emerald-400">{career.wins}</strong>
              </span>
              <span className="text-slate-600" aria-hidden="true">
                ·
              </span>
              <span>
                {t.goals}:{' '}
                <strong className="text-amber-400">{career.goalsScored}</strong>
              </span>
              <span className="text-slate-600" aria-hidden="true">
                ·
              </span>
              <span>
                {t.streak}:{' '}
                <strong className="text-sky-400">{career.bestStreak}</strong>
              </span>
              <span className="text-slate-600" aria-hidden="true">
                ·
              </span>
              <span>
                {t.cupsWonLabel}:{' '}
                <strong className="text-amber-300">{career.cupsWon}</strong>
              </span>
            </div>
          </div>
        </div>

        {/* Mobile & Tablet Friendly Mode Selection */}
        <div className="mt-3.5">
          <div className="text-xs font-bold text-slate-400 mb-2">
            {t.chooseMode}
          </div>
          <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-5 gap-2 sm:gap-2.5">
            {(
              [
                {
                  id: 'open_world' as GameMode,
                  title: t.modeOpenWorldTitle,
                  short: t.modeOpenWorldShort,
                  Icon: Compass,
                  activeClass: 'border-amber-400 bg-amber-500/20',
                  iconClass: 'text-amber-300',
                },
                {
                  id: 'tournament' as GameMode,
                  title: t.modeTournamentTitle,
                  short: t.modeTournamentShort,
                  Icon: Trophy,
                  activeClass: 'border-amber-400 bg-amber-500/20',
                  iconClass: 'text-amber-300',
                },
                {
                  id: 'training' as GameMode,
                  title: t.modeTrainingTitle,
                  short: t.modeTrainingShort,
                  Icon: Dumbbell,
                  activeClass: 'border-cyan-400 bg-cyan-500/15',
                  iconClass: 'text-cyan-400',
                },
                {
                  id: '1v1' as GameMode,
                  title: t.mode1v1Title,
                  short: t.mode1v1Short,
                  Icon: User,
                  activeClass: 'border-sky-400 bg-sky-500/15',
                  iconClass: 'text-sky-400',
                },
                {
                  id: 'ahmed_vs_zaki' as GameMode,
                  title: t.modeZakiTitle,
                  short: t.modeZakiShort,
                  Icon: Flame,
                  activeClass: 'border-rose-400 bg-rose-500/15',
                  iconClass: 'text-rose-400',
                },
                {
                  id: 'shared_goal' as GameMode,
                  title: t.modeSharedGoalTitle,
                  short: t.modeSharedGoalShort,
                  Icon: Star,
                  activeClass: 'border-orange-400 bg-orange-500/20',
                  iconClass: 'text-orange-300',
                },
                {
                  id: '2v2' as GameMode,
                  title: t.mode2v2Title,
                  short: t.mode2v2Short,
                  Icon: Shield,
                  activeClass: 'border-emerald-400 bg-emerald-500/15',
                  iconClass: 'text-emerald-400',
                },
                {
                  id: '5v5' as GameMode,
                  title: t.mode5v5Title,
                  short: t.mode5v5Short,
                  Icon: Users,
                  activeClass: 'border-amber-400 bg-amber-500/15',
                  iconClass: 'text-amber-400',
                },
                {
                  id: 'squad_5v5' as GameMode,
                  title: t.modeSquad5v5Title,
                  short: t.modeSquad5v5Short,
                  Icon: Layers,
                  activeClass: 'border-amber-400 bg-amber-500/20',
                  iconClass: 'text-amber-300',
                },
                {
                  id: 'penalties' as GameMode,
                  title: t.modePenaltiesTitle,
                  short: t.modePenaltiesShort,
                  Icon: Target,
                  activeClass: 'border-rose-400 bg-rose-500/15',
                  iconClass: 'text-rose-400',
                },
                {
                  id: 'free_kicks' as GameMode,
                  title: t.modeFreeKicksTitle,
                  short: t.modeFreeKicksShort,
                  Icon: Crosshair,
                  activeClass: 'border-indigo-400 bg-indigo-500/15',
                  iconClass: 'text-indigo-400',
                },
              ] as const
            ).map(({ id, title, short, Icon, activeClass, iconClass }) => {
              const active = selectedMode === id;
              return (
                <button
                  key={id}
                  type="button"
                  onClick={() => onSelectMode(id)}
                  className={`min-h-[58px] text-start rounded-lg border p-2.5 sm:p-3 transition-colors cursor-pointer flex flex-col justify-between ${
                    active
                      ? activeClass
                      : 'border-white/10 bg-slate-900/80 hover:border-white/25'
                  }`}
                >
                  <div className="flex items-center justify-between gap-1.5 min-w-0">
                    <span className="font-display text-xs sm:text-[13px] font-extrabold text-white truncate leading-snug">
                      {title}
                    </span>
                    <Icon
                      className={`h-4 w-4 shrink-0 ${
                        active ? iconClass : 'text-slate-500'
                      }`}
                    />
                  </div>
                  <div className="mt-1 text-[11px] text-slate-300 truncate leading-tight">
                    {short}
                  </div>
                </button>
              );
            })}
          </div>
        </div>

        {/* Mode-Linked Setup Section */}
        <div className="mt-3">
          {isTournamentMode ? (
            <div className="rounded-lg border border-amber-400/45 bg-amber-500/10 px-3.5 py-2.5 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
              <div className="space-y-0.5 min-w-0">
                <div className="text-xs font-extrabold text-amber-300">
                  {t.modeTournamentInfoTitle}
                </div>
                <p className="text-[11px] text-slate-200 leading-snug">
                  {activeCupMatch && activeCupOpponent
                    ? `${
                        activeCupMatch.round === 'group'
                          ? t.cupRoundGroup
                          : activeCupMatch.round === 'qf'
                            ? t.cupRoundQf
                            : activeCupMatch.round === 'sf'
                              ? t.cupRoundSf
                              : t.cupRoundFinal
                      } · ${tournament.format.toUpperCase()} vs ${
                        lang === 'ar'
                          ? activeCupOpponent.nameAr
                          : activeCupOpponent.name
                      }`
                    : t.modeTournamentInfoDesc}
                </p>
              </div>
              <button
                type="button"
                onClick={onOpenTournamentBracket}
                className="inline-flex items-center justify-center gap-1.5 rounded-lg border border-amber-300/60 bg-amber-400 px-3.5 py-2 text-xs font-extrabold text-slate-950 hover:bg-amber-300 transition-colors cursor-pointer shrink-0 whitespace-nowrap"
              >
                <Trophy className="h-3.5 w-3.5" />
                <span>{t.cupOpenBracketBtn}</span>
              </button>
            </div>
          ) : selectedMode === 'squad_5v5' ? (
            <div className="rounded-lg border border-amber-400/45 bg-amber-500/12 px-3.5 py-2.5 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
              <div className="space-y-0.5 min-w-0">
                <div className="text-xs font-extrabold text-amber-300">
                  {t.modeSquad5v5Title} · OVR {teamOvr}
                </div>
                <p className="text-[11px] text-slate-200 leading-snug">
                  {t.modeSquad5v5Desc}
                </p>
              </div>
              <div className="flex flex-wrap items-center gap-2 shrink-0">
                <button
                  type="button"
                  onClick={onOpenSquadBuilder}
                  className="inline-flex items-center justify-center gap-1.5 rounded-lg border border-sky-400/60 bg-sky-500/20 px-3 py-2 text-xs font-extrabold text-sky-200 hover:bg-sky-500/30 transition-colors cursor-pointer whitespace-nowrap"
                >
                  <Layers className="h-3.5 w-3.5" />
                  <span>{t.squadBuilderBtn}</span>
                </button>
                <button
                  type="button"
                  onClick={onOpenPackShop}
                  className="inline-flex items-center justify-center gap-1.5 rounded-lg border border-amber-300/60 bg-amber-400 px-3 py-2 text-xs font-extrabold text-slate-950 hover:bg-amber-300 transition-colors cursor-pointer whitespace-nowrap"
                >
                  <Package className="h-3.5 w-3.5" />
                  <span>{t.packStoreBtn}</span>
                </button>
              </div>
            </div>
          ) : selectedMode === 'open_world' ? (
            <div className="rounded-lg border border-amber-400/40 bg-amber-500/10 px-3.5 py-2.5 flex flex-col sm:flex-row sm:items-center justify-between gap-2.5">
              <div className="space-y-0.5">
                <div className="text-xs font-extrabold text-amber-300">
                  {t.modeOpenWorldInfoTitle}
                </div>
                <p className="text-[11px] text-slate-200 leading-snug">
                  {t.modeOpenWorldInfoDesc}
                </p>
              </div>
              <div className="flex items-center gap-1.5 shrink-0">
                {allStarLineup.slice(0, 4).map((star) => (
                  <div
                    key={star.name}
                    title={star.name}
                    className="h-8 w-8 overflow-hidden rounded-full border border-amber-300/60 bg-slate-800 shrink-0"
                  >
                    {star.photo && !failedPhotos[star.photo] ? (
                      <img
                        src={star.photo}
                        alt={star.name}
                        referrerPolicy="no-referrer"
                        onError={() => markPhotoFailed(star.photo!)}
                        className="h-full w-full object-cover object-top"
                      />
                    ) : (
                      <div className="flex h-full w-full items-center justify-center bg-amber-700 text-[10px] font-bold text-white">
                        #{star.number}
                      </div>
                    )}
                  </div>
                ))}
              </div>
            </div>
          ) : selectedMode === '2v2' || selectedMode === '1v1' ? (
            <>
              <div className="mb-3 rounded-lg border border-amber-400/35 bg-amber-500/10 p-2.5">
                <div className="mb-1.5 flex items-center justify-between">
                  <span className="text-[11px] font-extrabold text-amber-300">
                    {selectedMode === '1v1'
                      ? lang === 'ar'
                        ? 'اختر لاعبك من تشكيلتك:'
                        : 'Pick your player from squad:'
                      : lang === 'ar'
                        ? 'اختر لاعبين اثنين من تشكيلتك:'
                        : 'Pick 2 players from squad:'}
                  </span>
                  <span className="text-[10px] font-bold text-slate-300 tabular-nums">
                    {selectedMode === '1v1' ? '1 / 1' : '2 / 2'}
                  </span>
                </div>
                <div className="flex gap-2 overflow-x-auto pb-1">
                  {Array.from(
                    new Set([...squad.starters, ...squad.subs, ...ownedCardIds]),
                  )
                    .map((id) => getUpgradedCard(getCardById(id), cardLevels[id] || 0))
                    .sort((a, b) => b.ovr - a.ovr)
                    .map((card) => {
                      const picked =
                        selectedMode === '1v1'
                          ? selected1v1CardId === card.id
                          : selected2v2CardIds.includes(card.id);
                      return (
                        <button
                          key={card.id}
                          type="button"
                          onClick={() => {
                            if (selectedMode === '1v1') {
                              onSelect1v1Card?.(card.id);
                            } else if (onSelect2v2Cards) {
                              const [a, b] = selected2v2CardIds;
                              if (a !== card.id && b !== card.id) {
                                onSelect2v2Cards([b, card.id]);
                              }
                            }
                          }}
                          className={`shrink-0 flex items-center gap-2 rounded-lg border px-2 py-1.5 text-start cursor-pointer transition-colors ${
                            picked
                              ? 'border-amber-400 bg-amber-400/25'
                              : 'border-white/12 bg-slate-900/85 hover:border-white/30'
                          }`}
                        >
                          <div className="h-8 w-8 shrink-0 overflow-hidden rounded-full border border-white/25 bg-slate-800">
                            {card.photoUrl ? (
                              <img
                                src={card.photoUrl}
                                alt={card.name}
                                className="h-full w-full object-cover object-top"
                              />
                            ) : (
                              <div className="flex h-full w-full items-center justify-center bg-slate-700 text-[10px] font-black text-white">
                                #{card.number}
                              </div>
                            )}
                          </div>
                          <div className="min-w-0">
                            <div className="text-[11px] font-black text-white whitespace-nowrap">
                              {lang === 'ar' ? card.nameAr : card.shortName}
                            </div>
                            <div className="text-[10px] font-bold text-amber-300 tabular-nums">
                              {card.ovr} · {card.position}
                            </div>
                          </div>
                        </button>
                      );
                    })}
                </div>
              </div>
              <div className="text-xs font-bold text-slate-400 mb-1.5">
                {selectedMode === '1v1' ? t.rival1v1Label : t.partnerLabel}
              </div>
              <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
                {partnerOptions.map((star) => {
                  const active = selectedPartner === star.id;
                  return (
                    <button
                      key={star.id}
                      type="button"
                      onClick={() => onSelectPartner(star.id)}
                      className={`min-h-[54px] flex items-center gap-2.5 rounded-lg border p-2.5 text-start transition-colors cursor-pointer ${
                        active
                          ? selectedMode === '1v1'
                            ? 'border-sky-400 bg-sky-500/15'
                            : 'border-amber-400 bg-amber-500/15'
                          : 'border-white/10 bg-slate-900/80 hover:border-white/25'
                      }`}
                    >
                      <div className="h-9 w-9 shrink-0 overflow-hidden rounded-full border border-white/25 bg-slate-800">
                        {!failedPhotos[star.photo] ? (
                          <img
                            src={star.photo}
                            alt={star.name}
                            referrerPolicy="no-referrer"
                            onError={() => markPhotoFailed(star.photo)}
                            className="h-full w-full object-cover object-top"
                          />
                        ) : (
                          <div className="flex h-full w-full items-center justify-center bg-blue-700 text-xs font-bold text-white">
                            #{star.number}
                          </div>
                        )}
                      </div>
                      <div className="min-w-0">
                        <div className="truncate text-xs font-bold text-white">
                          {star.name}
                        </div>
                        <div className="truncate text-[10px] font-semibold text-amber-400 tabular-nums">
                          {star.shortSub}
                        </div>
                      </div>
                    </button>
                  );
                })}
              </div>
              {selectedMode === '2v2' && (
                <div className="mt-3 rounded-lg border border-white/10 bg-slate-900/70 p-2.5">
                  <div className="text-[11px] font-bold text-slate-300 mb-1.5">
                    {t.twoVTwoGoalModeLabel}
                  </div>
                  <div className="grid grid-cols-2 gap-2">
                    <button
                      type="button"
                      onClick={() => onSelect2v2WithGk(false)}
                      className={`min-h-[44px] rounded-md border px-3 py-2 text-xs font-extrabold transition-colors cursor-pointer ${
                        !selected2v2WithGk
                          ? 'border-amber-400 bg-amber-400 text-slate-950'
                          : 'border-white/12 bg-slate-950/70 text-slate-200 hover:border-white/25'
                      }`}
                    >
                      {t.twoVTwoNoGk}
                    </button>
                    <button
                      type="button"
                      onClick={() => onSelect2v2WithGk(true)}
                      className={`min-h-[44px] rounded-md border px-3 py-2 text-xs font-extrabold transition-colors cursor-pointer ${
                        selected2v2WithGk
                          ? 'border-emerald-400 bg-emerald-400 text-slate-950'
                          : 'border-white/12 bg-slate-950/70 text-slate-200 hover:border-white/25'
                      }`}
                    >
                      {t.twoVTwoWithGk}
                    </button>
                  </div>
                </div>
              )}
            </>
          ) : selectedMode === 'ahmed_vs_zaki' ? (
            <div className="rounded-lg border border-rose-400/35 bg-rose-500/8 px-3.5 py-3 space-y-2.5">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <div className="text-xs font-extrabold text-rose-300">
                  {t.modeZakiInfoTitle}
                </div>
                <p className="text-[11px] text-slate-300 leading-snug">
                  {t.modeZakiInfoDesc}
                </p>
              </div>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                {/* Home Player Pick */}
                <div className="space-y-1.5">
                  <div className="text-[11px] font-bold text-red-300">
                    {t.derbyHomeLabel}
                  </div>
                  <div className="grid grid-cols-3 gap-1.5">
                    {(
                      [
                        {
                          id: 'ahmed' as DerbyPlayerId,
                          name: t.playerNames.ahmed,
                          num: 10,
                          photo: AHMED_PHOTO_URL as string | null,
                        },
                        {
                          id: 'zaki' as DerbyPlayerId,
                          name: t.playerNames.zaki,
                          num: 9,
                          photo: null,
                        },
                        {
                          id: 'ibrahim' as DerbyPlayerId,
                          name: t.playerNames.ibrahim,
                          num: 8,
                          photo: null,
                        },
                      ] as const
                    ).map((dp) => {
                      const active = selectedDerbyHome === dp.id;
                      return (
                        <button
                          key={`dh-${dp.id}`}
                          type="button"
                          onClick={() => onSelectDerbyHome(dp.id)}
                          className={`min-h-[50px] flex flex-col items-center justify-center gap-1 rounded-lg border px-1.5 py-1.5 text-center transition-colors cursor-pointer ${
                            active
                              ? 'border-red-400 bg-red-500/22 text-white'
                              : 'border-white/10 bg-slate-900/80 text-slate-300 hover:border-white/25'
                          }`}
                        >
                          <div className="h-6 w-6 overflow-hidden rounded-full border border-white/30 bg-red-800 flex items-center justify-center text-[9px] font-extrabold text-white shrink-0">
                            {dp.photo && !failedPhotos[dp.photo] ? (
                              <img
                                src={dp.photo}
                                alt={dp.name}
                                referrerPolicy="no-referrer"
                                onError={() => markPhotoFailed(dp.photo!)}
                                className="h-full w-full object-cover object-top"
                              />
                            ) : (
                              `#${dp.num}`
                            )}
                          </div>
                          <span className="w-full truncate text-[10px] font-bold">
                            {dp.name}
                          </span>
                        </button>
                      );
                    })}
                  </div>
                </div>

                {/* Away Rival Pick */}
                <div className="space-y-1.5">
                  <div className="text-[11px] font-bold text-sky-300">
                    {t.derbyAwayLabel}
                  </div>
                  <div className="grid grid-cols-3 gap-1.5">
                    {(
                      [
                        {
                          id: 'ahmed' as DerbyPlayerId,
                          name: t.playerNames.ahmed,
                          num: 10,
                          photo: AHMED_PHOTO_URL as string | null,
                        },
                        {
                          id: 'zaki' as DerbyPlayerId,
                          name: t.playerNames.zaki,
                          num: 9,
                          photo: null,
                        },
                        {
                          id: 'ibrahim' as DerbyPlayerId,
                          name: t.playerNames.ibrahim,
                          num: 8,
                          photo: null,
                        },
                      ] as const
                    ).map((dp) => {
                      const active = selectedDerbyAway === dp.id;
                      return (
                        <button
                          key={`da-${dp.id}`}
                          type="button"
                          onClick={() => onSelectDerbyAway(dp.id)}
                          className={`min-h-[50px] flex flex-col items-center justify-center gap-1 rounded-lg border px-1.5 py-1.5 text-center transition-colors cursor-pointer ${
                            active
                              ? 'border-sky-400 bg-sky-500/22 text-white'
                              : 'border-white/10 bg-slate-900/80 text-slate-300 hover:border-white/25'
                          }`}
                        >
                          <div className="h-6 w-6 overflow-hidden rounded-full border border-white/30 bg-sky-800 flex items-center justify-center text-[9px] font-extrabold text-white shrink-0">
                            {dp.photo && !failedPhotos[dp.photo] ? (
                              <img
                                src={dp.photo}
                                alt={dp.name}
                                referrerPolicy="no-referrer"
                                onError={() => markPhotoFailed(dp.photo!)}
                                className="h-full w-full object-cover object-top"
                              />
                            ) : (
                              `#${dp.num}`
                            )}
                          </div>
                          <span className="w-full truncate text-[10px] font-bold">
                            {dp.name}
                          </span>
                        </button>
                      );
                    })}
                  </div>
                </div>
              </div>
            </div>
          ) : selectedMode === 'shared_goal' ? (
            <div className="rounded-lg border border-orange-400/45 bg-orange-500/10 px-3.5 py-3 space-y-2.5">
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2.5">
                <div className="space-y-0.5 min-w-0">
                  <div className="text-xs font-extrabold text-orange-300">
                    {t.modeSharedGoalInfoTitle}
                  </div>
                  <p className="text-[11px] text-slate-200 leading-snug">
                    {t.modeSharedGoalInfoDesc}
                  </p>
                </div>
                <button
                  type="button"
                  onClick={onOpenStreetCup}
                  className="inline-flex items-center justify-center gap-1.5 min-h-[42px] rounded-lg border border-amber-300/60 bg-amber-400 px-3.5 py-2 text-xs font-extrabold text-slate-950 hover:bg-amber-300 transition-colors cursor-pointer shrink-0 whitespace-nowrap"
                >
                  <Trophy className="h-3.5 w-3.5" />
                  <span>{t.streetCupBtnLabel}</span>
                </button>
              </div>
              <div>
                <div className="text-[11px] font-bold text-slate-300 mb-1.5">
                  {t.streetRivalLabel}
                </div>
                <div className="grid grid-cols-3 sm:grid-cols-5 gap-1.5">
                  {STREET_BALLERS_ROSTER.filter((b) => b.id !== 'ahmed').map(
                    (baller) => {
                      const active = selectedStreetRivalId === baller.id;
                      return (
                        <button
                          key={baller.id}
                          type="button"
                          onClick={() => onSelectStreetRival(baller.id)}
                          className={`min-h-[44px] flex items-center gap-2 rounded-lg border px-2 py-1.5 text-start transition-colors cursor-pointer ${
                            active
                              ? 'border-orange-400 bg-orange-500/22 text-white'
                              : 'border-white/10 bg-slate-900/80 text-slate-200 hover:border-white/25'
                          }`}
                        >
                          <div
                            className="h-6 w-6 rounded-full border border-white/25 flex items-center justify-center text-[9px] font-extrabold text-white shrink-0 tabular-nums"
                            style={{ backgroundColor: baller.jerseyColor }}
                          >
                            #{baller.number}
                          </div>
                          <span className="truncate text-[11px] font-bold">
                            {lang === 'ar' ? baller.nameAr : baller.name}
                          </span>
                        </button>
                      );
                    },
                  )}
                </div>
              </div>
            </div>
          ) : selectedMode === 'training' ? (
            <div className="rounded-lg border border-cyan-400/35 bg-cyan-500/8 px-3.5 py-2.5 flex flex-col sm:flex-row sm:items-center justify-between gap-2.5">
              <div className="space-y-0.5">
                <div className="text-xs font-extrabold text-cyan-300">
                  {t.modeTrainingInfoTitle}
                </div>
                <p className="text-[11px] text-slate-300 leading-snug">
                  {t.modeTrainingInfoDesc}
                </p>
              </div>
              <div className="flex items-center gap-1.5 shrink-0">
                {allStarLineup.slice(0, 2).map((star) => (
                  <div
                    key={star.name}
                    title={star.name}
                    className="h-8 w-8 overflow-hidden rounded-full border border-cyan-300/60 bg-slate-800 shrink-0"
                  >
                    {star.photo && !failedPhotos[star.photo] ? (
                      <img
                        src={star.photo}
                        alt={star.name}
                        referrerPolicy="no-referrer"
                        onError={() => markPhotoFailed(star.photo!)}
                        className="h-full w-full object-cover object-top"
                      />
                    ) : (
                      <div className="flex h-full w-full items-center justify-center bg-cyan-700 text-[10px] font-bold text-white">
                        #{star.number}
                      </div>
                    )}
                  </div>
                ))}
                <div
                  title={t.playerNames.mano}
                  className="flex h-8 w-8 items-center justify-center rounded-full border border-emerald-400/60 bg-emerald-800 text-[10px] font-extrabold text-white shrink-0"
                >
                  GK
                </div>
              </div>
            </div>
          ) : selectedMode === '5v5' ? (
            <div className="rounded-lg border border-amber-400/25 bg-slate-900/85 px-3.5 py-2.5 space-y-2">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <span className="text-xs font-bold text-amber-300">
                  {t.mode5v5LineupTitle}
                </span>
                <span className="text-[11px] font-semibold text-slate-400">
                  {t.mode5v5LineupSub}
                </span>
              </div>
              <div className="grid grid-cols-2 sm:grid-cols-5 gap-2">
                {allStarLineup.map((star) => (
                  <div
                    key={star.name}
                    className="flex items-center gap-2 rounded-md border border-white/10 bg-slate-950/60 px-2 py-1.5"
                  >
                    <div className="h-7 w-7 overflow-hidden rounded-full border border-amber-400/70 bg-slate-800 shrink-0">
                      {star.photo && !failedPhotos[star.photo] ? (
                        <img
                          src={star.photo}
                          alt={star.name}
                          referrerPolicy="no-referrer"
                          onError={() => markPhotoFailed(star.photo!)}
                          className="h-full w-full object-cover object-top"
                        />
                      ) : (
                        <div className="flex h-full w-full items-center justify-center bg-emerald-700 text-[10px] font-extrabold text-white">
                          #{star.number}
                        </div>
                      )}
                    </div>
                    <div className="min-w-0">
                      <div className="truncate text-[11px] font-bold text-slate-100">
                        {star.name}
                      </div>
                      <div className="text-[10px] font-semibold text-amber-300 tabular-nums">
                        #{star.number}
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          ) : (
            <div
              className={`rounded-lg border px-3.5 py-2.5 flex flex-col sm:flex-row sm:items-center justify-between gap-2.5 ${
                selectedMode === 'penalties'
                  ? 'border-rose-400/35 bg-rose-500/8'
                  : 'border-cyan-400/35 bg-cyan-500/8'
              }`}
            >
              <div className="space-y-0.5">
                <div
                  className={`text-xs font-extrabold ${
                    selectedMode === 'penalties'
                      ? 'text-rose-300'
                      : 'text-cyan-300'
                  }`}
                >
                  {selectedMode === 'penalties'
                    ? t.modePenaltiesInfoTitle
                    : t.modeFreeKicksInfoTitle}
                </div>
                <p className="text-[11px] text-slate-300 leading-snug">
                  {selectedMode === 'penalties'
                    ? t.modePenaltiesInfoDesc
                    : t.modeFreeKicksInfoDesc}
                </p>
              </div>
              <div className="flex items-center gap-1.5 shrink-0">
                {allStarLineup.slice(0, 4).map((star) => (
                  <div
                    key={star.name}
                    title={star.name}
                    className="h-8 w-8 overflow-hidden rounded-full border border-white/30 bg-slate-800 shrink-0"
                  >
                    {star.photo && !failedPhotos[star.photo] ? (
                      <img
                        src={star.photo}
                        alt={star.name}
                        referrerPolicy="no-referrer"
                        onError={() => markPhotoFailed(star.photo!)}
                        className="h-full w-full object-cover object-top"
                      />
                    ) : (
                      <div className="flex h-full w-full items-center justify-center bg-blue-700 text-[10px] font-bold text-white">
                        #{star.number}
                      </div>
                    )}
                  </div>
                ))}
              </div>
            </div>
          )}
        </div>

        {/* Stadium & Ball Photo Selectors */}
        <div className="mt-3.5 grid grid-cols-1 sm:grid-cols-2 gap-3">
          {/* Stadiums with Real Photo Thumbnails */}
          <div>
            <div className="text-xs font-bold text-slate-400 mb-1.5">
              {t.stadiumLabel}
            </div>
            <div className="grid grid-cols-3 gap-2">
              {(
                [
                  [
                    'night_champions',
                    t.stadiumNight,
                    GAME_ASSETS.stadiums.night_champions,
                  ],
                  ['grand_dome', t.stadiumDome, GAME_ASSETS.stadiums.grand_dome],
                  [
                    'daylight_classic',
                    t.stadiumDay,
                    GAME_ASSETS.stadiums.daylight_classic,
                  ],
                ] as [StadiumTheme, string, string][]
              ).map(([th, label, thumb]) => (
                <button
                  key={th}
                  type="button"
                  onClick={() => onSelectStadium(th)}
                  className={`group overflow-hidden rounded-lg border text-center transition-colors cursor-pointer ${
                    selectedStadium === th
                      ? 'border-emerald-400 bg-emerald-500/15'
                      : 'border-white/10 bg-slate-900/90 hover:border-white/25'
                  }`}
                >
                  <div className="h-12 w-full overflow-hidden bg-slate-800">
                    <img
                      src={thumb}
                      alt={label}
                      referrerPolicy="no-referrer"
                      className="h-full w-full object-cover"
                    />
                  </div>
                  <div
                    className={`py-1 px-1 text-[11px] font-bold truncate ${
                      selectedStadium === th ? 'text-emerald-300' : 'text-slate-200'
                    }`}
                  >
                    {label}
                  </div>
                </button>
              ))}
            </div>
          </div>

          {/* Match Balls with Real UCL Ball Photos */}
          <div>
            <div className="text-xs font-bold text-slate-400 mb-1.5">
              {t.ballLabel}
            </div>
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
              {(
                [
                  ['ucl_star', t.ballUclStar, GAME_ASSETS.balls.ucl_star],
                  [
                    'ucl_bluered',
                    t.ballUclBlueRed,
                    GAME_ASSETS.balls.ucl_bluered,
                  ],
                  ['classic_leather', t.ballClassic, null],
                  ['pro2027', t.ballPro, null],
                ] as [BallStyle, string, string | null][]
              ).map(([b, label, thumb]) => {
                const active = selectedBall === b;
                return (
                  <button
                    key={b}
                    type="button"
                    onClick={() => onSelectBall(b)}
                    className={`flex flex-col items-center justify-center gap-1.5 rounded-lg border p-2 transition-colors cursor-pointer ${
                      active
                        ? 'border-amber-400 bg-amber-500/15 text-amber-300'
                        : 'border-white/10 bg-slate-900/90 text-slate-200 hover:border-white/25'
                    }`}
                  >
                    <div
                      className={`relative h-11 w-11 shrink-0 overflow-hidden rounded-full border-2 bg-[#0b131c] shadow-inner ${
                        active ? 'border-amber-300' : 'border-white/25'
                      }`}
                    >
                      {thumb ? (
                        <img
                          src={thumb}
                          alt={label}
                          referrerPolicy="no-referrer"
                          className="h-full w-full object-cover scale-110"
                        />
                      ) : b === 'classic_leather' ? (
                        <svg viewBox="0 0 64 64" className="h-full w-full">
                          <defs>
                            <radialGradient id="leatherGrad" cx="35%" cy="30%" r="70%">
                              <stop offset="0%" stopColor="#fef3c7" />
                              <stop offset="60%" stopColor="#d6d3d1" />
                              <stop offset="100%" stopColor="#57534e" />
                            </radialGradient>
                          </defs>
                          <circle cx="32" cy="32" r="31" fill="url(#leatherGrad)" />
                          <polygon points="32,19 43,27 39,40 25,40 21,27" fill="#1c1917" />
                          <polygon points="32,1 40,9 24,9" fill="#1c1917" />
                          <polygon points="6,24 14,19 13,34 4,36" fill="#1c1917" />
                          <polygon points="58,24 50,19 51,34 60,36" fill="#1c1917" />
                          <polygon points="18,57 25,47 39,47 46,57" fill="#1c1917" />
                          <path d="M32 19V9 M43 27L50 22 M21 27L14 22 M39 40L44 49 M25 40L20 49" stroke="#292524" strokeWidth="1.6" />
                        </svg>
                      ) : (
                        <svg viewBox="0 0 64 64" className="h-full w-full">
                          <defs>
                            <radialGradient id="pro27Grad" cx="32%" cy="28%" r="72%">
                              <stop offset="0%" stopColor="#ffffff" />
                              <stop offset="68%" stopColor="#e2e8f0" />
                              <stop offset="100%" stopColor="#64748b" />
                            </radialGradient>
                          </defs>
                          <circle cx="32" cy="32" r="31" fill="url(#pro27Grad)" />
                          <polygon points="32,16 44,26 38,42 26,42 20,26" fill="#0f172a" />
                          <polygon points="32,19 40,26 36,38 28,38 24,26" fill="#10b981" />
                          <path d="M32 16L32 2 M44 26L60 20 M20 26L4 20 M38 42L50 58 M26 42L14 58" stroke="#06b6d4" strokeWidth="2.4" />
                          <circle cx="32" cy="32" r="3.5" fill="#d9f92b" />
                        </svg>
                      )}
                      <div className="pointer-events-none absolute inset-0 rounded-full bg-gradient-to-br from-white/25 via-transparent to-black/35" />
                    </div>
                    <span className="w-full truncate text-center text-[11px] font-bold">
                      {label}
                    </span>
                  </button>
                );
              })}
            </div>
          </div>
        </div>

        {/* Team Control, Difficulty & Duration */}
        <div
          className={`mt-3.5 grid grid-cols-1 gap-3 ${
            hideTeamControl && hideDuration
              ? 'sm:grid-cols-1'
              : hideTeamControl || hideDuration
                ? 'sm:grid-cols-2'
                : 'sm:grid-cols-3'
          }`}
        >
          {!hideTeamControl && (
            <div>
              <div className="text-xs font-bold text-slate-400 mb-1.5">
                {t.controlLabel}
              </div>
              <div className="grid grid-cols-2 gap-1 rounded-lg bg-slate-900 p-1 border border-white/10">
                {(
                  [
                    ['auto_switch', t.controlAuto],
                    ['squad_sync', t.controlSync],
                  ] as [TeamControlStyle, string][]
                ).map(([cs, label]) => (
                  <button
                    key={cs}
                    type="button"
                    onClick={() => onSelectControlStyle(cs)}
                    className={`min-h-[42px] rounded-md py-2 px-2 text-xs font-bold transition-colors cursor-pointer truncate ${
                      selectedControlStyle === cs
                        ? 'bg-sky-400 text-slate-950'
                        : 'text-slate-300 hover:text-white'
                    }`}
                  >
                    {label}
                  </button>
                ))}
              </div>
            </div>
          )}

          <div>
            <div className="text-xs font-bold text-slate-400 mb-1.5">
              {t.difficultyLabel}
            </div>
            <div className="grid grid-cols-3 gap-1 rounded-lg bg-slate-900 p-1 border border-white/10">
              {(
                [
                  ['easy', t.easy],
                  ['medium', t.medium],
                  ['hard', t.hard],
                ] as [Difficulty, string][]
              ).map(([d, label]) => (
                <button
                  key={d}
                  type="button"
                  onClick={() => onSelectDifficulty(d)}
                  className={`min-h-[42px] rounded-md py-2 px-2 text-xs font-bold transition-colors cursor-pointer whitespace-nowrap ${
                    selectedDifficulty === d
                      ? 'bg-white text-slate-950'
                      : 'text-slate-300 hover:text-white'
                  }`}
                >
                  {label}
                </button>
              ))}
            </div>
          </div>

          {!hideDuration && (
            <div>
              <div className="text-xs font-bold text-slate-400 mb-1.5">
                {t.durationLabel}
              </div>
              <div className="grid grid-cols-3 gap-1 rounded-lg bg-slate-900 p-1 border border-white/10 tabular-nums">
                {[
                  [90, '1:30'],
                  [120, '2:00'],
                  [180, '3:00'],
                ].map(([secs, label]) => (
                  <button
                    key={secs}
                    type="button"
                    onClick={() => onSelectDuration(Number(secs))}
                    className={`min-h-[42px] rounded-md py-2 px-2 text-xs font-bold transition-colors cursor-pointer whitespace-nowrap ${
                      selectedDuration === secs
                        ? 'bg-white text-slate-950'
                        : 'text-slate-300 hover:text-white'
                    }`}
                  >
                    {label}
                  </button>
                ))}
              </div>
            </div>
          )}
        </div>

        {/* Tactical Gameplans Quick Selector */}
        {!isSetPieceMode && !isTrainingMode && !isOpenWorldMode && (
          <div className="mt-3.5 rounded-lg border border-emerald-400/25 bg-slate-900/75 p-2.5 sm:p-3">
            <div className="flex flex-wrap items-center justify-between gap-2 mb-2">
              <div className="flex items-center gap-2 min-w-0">
                <ClipboardList className="h-4 w-4 text-emerald-400 shrink-0" />
                <span className="text-xs font-bold text-slate-200">
                  {t.tacticsBtn}
                </span>
                <span className="text-[11px] font-semibold text-emerald-300 truncate">
                  · {t.tacticsPlans[tactics.planId].name} ·{' '}
                  {t.tacticsMentalityNames[tactics.mentality]}
                </span>
              </div>
              <button
                type="button"
                onClick={onOpenTactics}
                className="min-h-[34px] rounded-md border border-emerald-400/40 bg-emerald-500/15 px-2.5 py-1 text-[11px] font-bold text-emerald-200 hover:bg-emerald-500/25 transition-colors cursor-pointer whitespace-nowrap"
              >
                {t.tacticsPitchTitle}
              </button>
            </div>
            <div className="grid grid-cols-2 sm:grid-cols-5 gap-1.5">
              {TACTICAL_PLAN_ORDER.map((planId) => {
                const active = tactics.planId === planId;
                const def = TACTICAL_PLANS[planId];
                return (
                  <button
                    key={planId}
                    type="button"
                    onClick={() => onSelectTactics({ ...tactics, planId })}
                    className={`min-h-[44px] rounded-md border px-2 py-1.5 text-start transition-colors cursor-pointer flex items-center justify-between gap-1 ${
                      active
                        ? 'border-emerald-400 bg-emerald-500/20 text-white'
                        : 'border-white/10 bg-slate-950/65 text-slate-300 hover:border-white/25 hover:text-white'
                    }`}
                  >
                    <span className="text-[11px] font-bold truncate">
                      {t.tacticsPlans[planId].name}
                    </span>
                    <span className="text-[10px] font-extrabold text-amber-300 tabular-nums shrink-0">
                      {def.formationCode}
                    </span>
                  </button>
                );
              })}
            </div>
          </div>
        )}

        {/* Simplified Controls Summary + Primary Kick Off CTA */}
        <div className="mt-4 flex flex-col sm:flex-row items-center justify-between gap-3 border-t border-white/10 pt-3.5">
          <div className="flex flex-wrap items-center justify-center sm:justify-start gap-2">
            <span className="text-xs text-slate-300 text-center sm:text-start leading-relaxed">
              {selectedMode === 'penalties'
                ? isTouchDevice
                  ? t.touchPenaltyKickHint
                  : t.penaltyKickHint
                : selectedMode === 'free_kicks'
                  ? isTouchDevice
                    ? t.touchFreeKickHint
                    : t.freeKickHint
                  : isTouchDevice
                    ? t.touchControlsShortHint
                    : t.controlsShortHint}
            </span>
            {!isTouchDevice && (
              <button
                type="button"
                onClick={onOpenControlsGuide}
                className="inline-flex items-center gap-1.5 min-h-[38px] rounded-md border border-cyan-400/40 bg-cyan-500/12 px-3 py-1.5 text-xs font-bold text-cyan-200 hover:bg-cyan-500/22 transition-colors cursor-pointer whitespace-nowrap"
              >
                <Keyboard className="h-3.5 w-3.5 text-cyan-300" />
                <span>{t.controlsGuideBtn}</span>
              </button>
            )}
          </div>

          <button
            type="button"
            onClick={() => {
              if (isTournamentMode) {
                if (activeCupMatch) {
                  onPlayTournamentMatch(activeCupMatch);
                } else {
                  onOpenTournamentBracket();
                }
              } else {
                onStartMatch(currentConfig);
              }
            }}
            className="w-full sm:w-auto min-h-[50px] flex items-center justify-center gap-2 rounded-lg bg-emerald-500 px-8 py-3.5 text-base font-extrabold text-slate-950 hover:bg-emerald-400 transition-colors cursor-pointer shadow-lg whitespace-nowrap shrink-0"
          >
            <Play className="h-5 w-5 fill-current" />
            <span>{t.startMatch}</span>
          </button>
        </div>
      </div>
    </div>
  );
}
