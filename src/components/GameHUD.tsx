import {
  ArrowLeftRight,
  BarChart3,
  Camera,
  ChevronDown,
  ChevronUp,
  Clapperboard,
  ClipboardList,
  Compass,
  FastForward,
  Gamepad2,
  Globe,
  Mic,
  MicOff,
  Pause,
  Settings,
  Shield,
  Smile,
  Trophy,
  Users,
  Volume2,
  VolumeX,
  Wifi,
} from 'lucide-react';
import { useState } from 'react';
import { COPY } from '../game/i18n';
import { getTacticalPlanDef } from '../game/tactics';
import {
  AHMED_PHOTO_URL,
  CameraMode,
  GameMode,
  HudSnapshot,
  Language,
  TeamControlStyle,
} from '../game/types';
import { TeamBadgeSvg } from './TeamBadgeSvg';

interface GameHUDProps {
  hud: HudSnapshot;
  lang: Language;
  muted: boolean;
  commentaryEnabled: boolean;
  showTouchControls: boolean;
  isTouchDevice: boolean;
  onToggleLanguage: () => void;
  onToggleMute: () => void;
  onToggleCommentary: () => void;
  onToggleTouchControls: () => void;
  onChangeCamera: (cam: CameraMode) => void;
  onChangeControlStyle: (style: TeamControlStyle) => void;
  onSelectSquadPlayer: (index: number) => void;
  onTogglePause: () => void;
  onOpenSettings: () => void;
  onOpenPlayerStats: () => void;
  onOpenTactics: () => void;
  onCycleTactics: () => void;
  onOpenSubstitutions?: () => void;
  onDiveDirection?: (dir: 'left' | 'center' | 'right') => void;
  onEnterPortalMode: (mode: GameMode) => void;
  onReturnOpenWorld: () => void;
  onSkipGoalCelebration: () => void;
  onSkipReplay: () => void;
  onSkipTrophy: () => void;
  onSendEmote?: (emoji: string) => void;
  activeEmote?: {
    emoji: string;
    senderName: string;
    side: 'home' | 'away';
    id: number;
  } | null;
}

const MATCH_EMOTES = ['😭', '😂', '🔥', '👏', '🏆', '😤', '🤯', '❤️'] as const;

function formatClock(sec: number): string {
  const s = Math.max(0, Math.ceil(sec));
  const mins = Math.floor(s / 60);
  const rem = s % 60;
  return `${String(mins).padStart(2, '0')}:${String(rem).padStart(2, '0')}`;
}

function getInitials(name: string): string {
  const parts = name.trim().split(/\s+/);
  if (parts.length >= 2) {
    return `${parts[0][0] ?? ''}${parts[1][0] ?? ''}`.toUpperCase();
  }
  return (name.slice(0, 2) || 'FC').toUpperCase();
}

export function GameHUD({
  hud,
  lang,
  muted,
  commentaryEnabled,
  showTouchControls,
  isTouchDevice,
  onToggleLanguage,
  onToggleMute,
  onToggleCommentary,
  onToggleTouchControls,
  onChangeCamera,
  onChangeControlStyle,
  onSelectSquadPlayer,
  onTogglePause,
  onOpenSettings,
  onOpenPlayerStats,
  onOpenTactics,
  onCycleTactics,
  onOpenSubstitutions,
  onDiveDirection,
  onEnterPortalMode,
  onReturnOpenWorld,
  onSkipGoalCelebration,
  onSkipReplay,
  onSkipTrophy,
  onSendEmote,
  activeEmote,
}: GameHUDProps) {
  const [dockCollapsed, setDockCollapsed] = useState(true);
  const [emoteMenuOpen, setEmoteMenuOpen] = useState(false);
  const [failedPhotos, setFailedPhotos] = useState<Record<string, boolean>>({});
  const t = COPY[lang];
  const isRtl = lang === 'ar';

  const isInMatch = hud.phase !== 'menu';
  const isGoalCinema = hud.phase === 'goal';
  const isReplayCinema = hud.phase === 'replay';
  const isTrophyCinema = hud.phase === 'trophy';
  const isCinematicPhase = isGoalCinema || isReplayCinema || isTrophyCinema;
  const isSetPieceMode =
    hud.mode === 'penalties' ||
    hud.mode === 'free_kicks' ||
    hud.shootoutActive;
  const isPenaltyShootout = hud.mode === 'penalties' || hud.shootoutActive;
  const isTrainingMode = hud.mode === 'training';
  const isOpenWorldMode = hud.mode === 'open_world';
  const isSoloUserMode =
    hud.mode === '1v1' ||
    hud.mode === 'ahmed_vs_zaki' ||
    hud.mode === 'training' ||
    isOpenWorldMode;

  const getPortalModeTitle = (mode: GameMode): string => {
    switch (mode) {
      case 'training':
        return t.modeTrainingTitle;
      case '1v1':
        return t.mode1v1Title;
      case 'ahmed_vs_zaki':
        return t.modeZakiTitle;
      case '2v2':
        return t.mode2v2Title;
      case '5v5':
        return t.mode5v5Title;
      case 'squad_5v5':
        return t.modeSquad5v5Title;
      case 'penalties':
        return t.modePenaltiesTitle;
      case 'free_kicks':
        return t.modeFreeKicksTitle;
      case 'tournament':
        return t.modeTournamentTitle;
      default:
        return t.modeOpenWorldTitle;
    }
  };
  const activePhoto = hud.activePlayerPhoto || AHMED_PHOTO_URL;
  const activePhotoOk = !failedPhotos[activePhoto];

  const markPhotoFailed = (url: string) => {
    setFailedPhotos((prev) => (prev[url] ? prev : { ...prev, [url]: true }));
  };

  const cameraOptions: [CameraMode, string][] = [
    ['dynamic_wide', t.cameraDynamicWide],
    ['broadcast', t.cameraBroadcast],
    ['action', t.cameraAction],
    ['overhead', t.cameraOverhead],
  ];
  const currentCameraLabel =
    cameraOptions.find(([key]) => key === hud.cameraMode)?.[1] ??
    t.cameraDynamicWide;
  const cycleCamera = () => {
    const idx = cameraOptions.findIndex(([key]) => key === hud.cameraMode);
    const next = cameraOptions[(idx + 1) % cameraOptions.length][0];
    onChangeCamera(next);
  };

  const renderBottomEssentialDock = () => (
    <div className="flex flex-wrap items-center justify-center gap-1.5 sm:gap-2 rounded-lg border border-white/15 bg-[#0b131b]/94 px-2 py-1.5 sm:px-3 shadow-xl max-w-[96vw]">
      {/* Mobile Camera Cycle Pill */}
      <button
        type="button"
        onClick={cycleCamera}
        className="md:hidden flex items-center gap-1 rounded border border-emerald-400/40 bg-emerald-500/15 px-2 py-1 text-[11px] font-semibold text-emerald-200 cursor-pointer whitespace-nowrap"
      >
        <Camera className="h-3.5 w-3.5 text-emerald-300 shrink-0" />
        <span>{currentCameraLabel}</span>
      </button>

      {/* Desktop Camera Switcher */}
      <div className="hidden md:flex items-center gap-0.5 rounded bg-slate-900/90 p-0.5 border border-white/10">
        <Camera className="mx-1 h-3.5 w-3.5 text-slate-400 shrink-0" />
        {cameraOptions.map(([camKey, label]) => (
          <button
            key={camKey}
            type="button"
            onClick={() => onChangeCamera(camKey)}
            className={`rounded px-2 py-0.5 text-[11px] font-semibold transition-colors whitespace-nowrap cursor-pointer ${
              hud.cameraMode === camKey
                ? 'bg-emerald-500 text-slate-950'
                : 'text-slate-300 hover:bg-slate-800 hover:text-white'
            }`}
          >
            {label}
          </button>
        ))}
      </div>

      {/* Sound Toggle */}
      <button
        type="button"
        onClick={onToggleMute}
        className="flex items-center gap-1 rounded border border-white/10 bg-slate-900/90 px-2 py-1 text-[11px] font-semibold text-slate-200 hover:bg-slate-800 cursor-pointer whitespace-nowrap"
      >
        {muted ? (
          <VolumeX className="h-3.5 w-3.5 text-rose-400" />
        ) : (
          <Volume2 className="h-3.5 w-3.5 text-emerald-400" />
        )}
        <span>{muted ? 'Mute' : 'SFX'}</span>
      </button>

      {/* Chaouali Commentary Toggle */}
      <button
        type="button"
        onClick={onToggleCommentary}
        className={`flex items-center gap-1 rounded border px-2 py-1 text-[11px] font-semibold cursor-pointer whitespace-nowrap ${
          commentaryEnabled
            ? 'border-amber-400/60 bg-amber-500/20 text-amber-300'
            : 'border-white/10 bg-slate-900/90 text-slate-400 hover:bg-slate-800'
        }`}
      >
        {commentaryEnabled ? (
          <Mic className="h-3.5 w-3.5 text-amber-300" />
        ) : (
          <MicOff className="h-3.5 w-3.5 text-slate-500" />
        )}
        <span>{t.commentatorToggle}</span>
      </button>

      {/* Language Toggle */}
      <button
        type="button"
        onClick={onToggleLanguage}
        className="flex items-center gap-1 rounded border border-white/10 bg-slate-900/90 px-2 py-1 text-[11px] font-semibold text-slate-200 hover:bg-slate-800 cursor-pointer whitespace-nowrap"
      >
        <Globe className="h-3.5 w-3.5 text-sky-400" />
        <span>{lang === 'ar' ? 'EN' : 'عربي'}</span>
      </button>

      {/* Single Settings Hub Button (Houses Graphics, Speed, Realism Mod & AI Behavior) */}
      <button
        type="button"
        onClick={onOpenSettings}
        className="flex items-center gap-1 rounded border border-cyan-400/45 bg-cyan-500/18 px-2.5 py-1 text-[11px] font-bold text-cyan-200 hover:bg-cyan-500/28 cursor-pointer whitespace-nowrap"
      >
        <Settings className="h-3.5 w-3.5 text-cyan-300" />
        <span className="hidden sm:inline">{t.settingsBtn}</span>
        <span className="sm:hidden">{lang === 'ar' ? 'الإعدادات' : 'Settings'}</span>
      </button>
    </div>
  );

  const renderInMatchDockControls = () => (
    <div className="flex flex-wrap items-center justify-center gap-1.5 rounded-lg border border-white/15 bg-[#0b131b]/92 px-2.5 py-1.5 shadow-xl">
      <div className="flex items-center gap-0.5 rounded bg-slate-900/90 p-0.5 border border-white/10">
        <Camera className="mx-1 h-3.5 w-3.5 text-slate-400 shrink-0" />
        {cameraOptions.map(([camKey, label]) => (
          <button
            key={camKey}
            type="button"
            onClick={() => onChangeCamera(camKey)}
            className={`rounded px-2 py-0.5 text-[11px] font-semibold transition-colors whitespace-nowrap cursor-pointer ${
              hud.cameraMode === camKey
                ? 'bg-emerald-500 text-slate-950'
                : 'text-slate-300 hover:bg-slate-800 hover:text-white'
            }`}
          >
            {label}
          </button>
        ))}
      </div>

      {!isSoloUserMode && !isSetPieceMode && (
        <>
          <button
            type="button"
            onClick={() =>
              onChangeControlStyle(
                hud.controlStyle === 'auto_switch' ? 'squad_sync' : 'auto_switch',
              )
            }
            className={`flex items-center gap-1 rounded border px-2 py-1 text-[11px] font-semibold cursor-pointer whitespace-nowrap ${
              hud.controlStyle === 'squad_sync'
                ? 'border-emerald-400/60 bg-emerald-500/20 text-emerald-300'
                : 'border-white/10 bg-slate-900/90 text-slate-200 hover:bg-slate-800'
            }`}
          >
            <Users className="h-3.5 w-3.5" />
            <span>
              {hud.controlStyle === 'squad_sync' ? t.controlSync : t.controlAuto}
            </span>
          </button>

          <button
            type="button"
            onClick={onCycleTactics}
            className="flex items-center gap-1 rounded border border-emerald-400/50 bg-emerald-500/15 px-2 py-1 text-[11px] font-bold text-emerald-200 hover:bg-emerald-500/25 cursor-pointer whitespace-nowrap"
          >
            <ClipboardList className="h-3.5 w-3.5 text-emerald-300" />
            <span>{t.tacticsPlans[hud.tactics.planId].name}</span>
          </button>
        </>
      )}

      <button
        type="button"
        onClick={onToggleMute}
        className="flex items-center gap-1 rounded border border-white/10 bg-slate-900/90 px-2 py-1 text-[11px] font-semibold text-slate-200 hover:bg-slate-800 cursor-pointer whitespace-nowrap"
      >
        {muted ? (
          <VolumeX className="h-3.5 w-3.5 text-rose-400" />
        ) : (
          <Volume2 className="h-3.5 w-3.5 text-emerald-400" />
        )}
        <span>{muted ? 'Mute' : 'SFX'}</span>
      </button>

      <button
        type="button"
        onClick={onToggleCommentary}
        className={`flex items-center gap-1 rounded border px-2 py-1 text-[11px] font-semibold cursor-pointer whitespace-nowrap ${
          commentaryEnabled
            ? 'border-amber-400/60 bg-amber-500/20 text-amber-300'
            : 'border-white/10 bg-slate-900/90 text-slate-400 hover:bg-slate-800'
        }`}
      >
        {commentaryEnabled ? (
          <Mic className="h-3.5 w-3.5 text-amber-300" />
        ) : (
          <MicOff className="h-3.5 w-3.5 text-slate-500" />
        )}
        <span>{t.commentatorToggle}</span>
      </button>

      <button
        type="button"
        onClick={onToggleTouchControls}
        className={`flex items-center gap-1 rounded border px-2 py-1 text-[11px] font-semibold cursor-pointer whitespace-nowrap ${
          showTouchControls
            ? 'border-amber-400/60 bg-amber-500/20 text-amber-300'
            : 'border-white/10 bg-slate-900/90 text-slate-300 hover:bg-slate-800'
        }`}
      >
        <Gamepad2 className="h-3.5 w-3.5" />
        <span>{t.touchToggle}</span>
      </button>

      <button
        type="button"
        onClick={onToggleLanguage}
        className="flex items-center gap-1 rounded border border-white/10 bg-slate-900/90 px-2 py-1 text-[11px] font-semibold text-slate-200 hover:bg-slate-800 cursor-pointer whitespace-nowrap"
      >
        <Globe className="h-3.5 w-3.5 text-sky-400" />
        <span>{lang === 'ar' ? 'English' : 'عربي'}</span>
      </button>
    </div>
  );

  return (
    <div
      dir={isRtl ? 'rtl' : 'ltr'}
      className="pointer-events-none fixed inset-0 z-10 flex flex-col justify-between p-2.5 sm:p-4"
    >
      {/* Cinema Letterbox Bars during Goal Celebration Cutscene */}
      {isGoalCinema && (
        <>
          <div className="pointer-events-none fixed inset-x-0 top-0 z-20 flex h-8 sm:h-10 items-center justify-between bg-black/95 px-4 sm:px-6 border-b border-amber-400/30">
            <div className="flex items-center gap-2 text-[11px] font-extrabold tracking-widest text-amber-300 uppercase">
              <Clapperboard className="h-3.5 w-3.5 text-amber-400" />
              <span>{t.goalCinemaTag}</span>
            </div>
            {hud.commentaryText && (
              <p className="hidden sm:block max-w-lg truncate text-xs font-bold text-amber-100">
                {hud.commentaryText}
              </p>
            )}
            <span className="font-display text-xs font-extrabold text-slate-300 tabular-nums">
              {hud.teamKit.teamName} {hud.homeScore} - {hud.awayScore}{' '}
              {hud.isOnlineMatch && hud.onlineOpponentName
                ? hud.onlineOpponentName
                : hud.tournamentMeta
                  ? lang === 'ar'
                    ? hud.tournamentMeta.opponentClub.nameAr
                    : hud.tournamentMeta.opponentClub.name
                  : hud.mode === 'ahmed_vs_zaki' || hud.mode === 'shared_goal'
                    ? lang === 'ar'
                      ? hud.awayDisplayNameAr
                      : hud.awayDisplayName
                    : t.awayTeam}
            </span>
          </div>
          <div className="pointer-events-none fixed inset-x-0 bottom-0 z-20 h-7 sm:h-9 bg-black/95 border-t border-amber-400/20" />
        </>
      )}

      {/* Broadcast Slow-Mo Instant Replay Letterbox Bars */}
      {isReplayCinema && (
        <>
          <div className="pointer-events-none fixed inset-x-0 top-0 z-20 flex h-9 sm:h-10 items-center justify-between bg-black/95 px-4 sm:px-6 border-b border-rose-500/40">
            <div className="flex items-center gap-2 text-[11px] font-extrabold tracking-widest text-white uppercase">
              <span className="inline-block h-2 w-2 rounded-full bg-rose-500 animate-pulse" />
              <Clapperboard className="h-3.5 w-3.5 text-rose-400" />
              <span>
                {hud.replayKind === 'save' ? t.replaySaveTag : t.replayGoalTag}
              </span>
            </div>
            <span className="rounded border border-amber-400/60 bg-amber-400/15 px-2 py-0.5 text-[10px] font-extrabold tracking-wider text-amber-300">
              {t.replaySlowMoBadge}
            </span>
          </div>
          <div className="pointer-events-none fixed inset-x-0 bottom-0 z-20 h-7 sm:h-9 bg-black/95 border-t border-rose-500/30" />
        </>
      )}

      {/* Champions Trophy Lift Ceremony Letterbox Bars */}
      {isTrophyCinema && (
        <>
          <div className="pointer-events-none fixed inset-x-0 top-0 z-20 flex h-9 sm:h-10 items-center justify-between bg-black/95 px-4 sm:px-6 border-b border-amber-400/50">
            <div className="flex items-center gap-2 text-[11px] font-extrabold tracking-widest text-amber-300 uppercase">
              <Trophy className="h-3.5 w-3.5 text-amber-400" />
              <span>{t.trophyCeremonyTag}</span>
            </div>
            <span className="font-display text-xs font-extrabold text-amber-100">
              {hud.teamKit.teamName}
            </span>
          </div>
          <div className="pointer-events-none fixed inset-x-0 bottom-0 z-20 h-7 sm:h-9 bg-black/95 border-t border-amber-400/35" />
        </>
      )}

      {/* Top Broadcast Row (tucked away during goal/replay/trophy cinema cutscenes) */}
      {isInMatch && !isCinematicPhase ? (
        <div className="flex items-start justify-between gap-2">
          {/* Top-Left Broadcast Scoreboard + Stamina/Attack Bar */}
          <div
            dir="ltr"
            className="pointer-events-auto flex flex-col items-start gap-1.5 shrink-0"
          >
            <div className="flex items-center gap-1.5">
              {/* Broadcast Score Bug */}
              <div className="flex items-stretch overflow-hidden rounded-md border border-white/20 bg-[#0d141d]/94 shadow-xl">
                {/* Custom Home Club Block */}
                <div
                  className="flex items-center gap-1.5 px-2 py-1 sm:px-2.5 sm:py-1.5"
                  style={{ backgroundColor: hud.teamKit.primaryColor }}
                >
                  <TeamBadgeSvg
                    kit={hud.teamKit}
                    size={22}
                    className="shrink-0"
                  />
                  <div className="h-6 w-6 shrink-0 overflow-hidden rounded-full border border-white/70 bg-slate-900">
                    {activePhotoOk ? (
                      <img
                        src={activePhoto}
                        alt={hud.activePlayerName}
                        referrerPolicy="no-referrer"
                        onError={() => markPhotoFailed(activePhoto)}
                        className="h-full w-full object-cover object-top"
                      />
                    ) : (
                      <div className="flex h-full w-full items-center justify-center text-[10px] font-bold text-white">
                        AH
                      </div>
                    )}
                  </div>
                  <span
                    className="font-display text-xs sm:text-sm font-extrabold tracking-wider whitespace-nowrap drop-shadow-sm"
                    style={{
                      color:
                        parseInt(hud.teamKit.primaryColor.replace('#', '').slice(0, 2) || '0', 16) *
                          0.299 +
                          parseInt(hud.teamKit.primaryColor.replace('#', '').slice(2, 4) || '0', 16) *
                            0.587 +
                          parseInt(hud.teamKit.primaryColor.replace('#', '').slice(4, 6) || '0', 16) *
                            0.114 >
                        186
                          ? '#0f172a'
                          : '#ffffff',
                    }}
                  >
                    {(hud.teamKit.badgeText || 'AH').toUpperCase()}
                  </span>
                </div>

                {/* Score Digits */}
                <div className="flex items-center gap-1.5 bg-[#0e1724] px-2.5 sm:px-3 font-display text-base sm:text-lg font-extrabold text-white tabular-nums">
                  <span>{hud.homeScore}</span>
                  <span className="text-slate-500 text-sm">-</span>
                  <span>{hud.awayScore}</span>
                </div>

                {/* Away Club Block */}
                {(() => {
                  const rivalClub = hud.tournamentMeta?.opponentClub ?? null;
                  const bg = rivalClub ? rivalClub.primaryColor : '#f1f5f9';
                  const clean = bg.replace('#', '');
                  const isLightBg =
                    clean.length === 6
                      ? parseInt(clean.slice(0, 2), 16) * 0.299 +
                          parseInt(clean.slice(2, 4), 16) * 0.587 +
                          parseInt(clean.slice(4, 6), 16) * 0.114 >
                        180
                      : true;
                  const awayText = isLightBg ? '#0f172a' : '#ffffff';
                  const awayLabel = isOpenWorldMode
                    ? 'HUB'
                    : hud.isOnlineMatch && hud.onlineOpponentName
                      ? hud.onlineOpponentName.slice(0, 8)
                      : rivalClub
                        ? rivalClub.shortCode
                        : hud.mode === 'ahmed_vs_zaki' || hud.mode === 'shared_goal'
                          ? (lang === 'ar'
                              ? hud.awayDisplayNameAr
                              : hud.awayDisplayName
                            ).slice(0, 7)
                          : isTrainingMode
                            ? 'MANO'
                            : 'OPP';
                  return (
                    <div
                      className="flex items-center gap-1.5 px-2 py-1 sm:px-2.5 sm:py-1.5"
                      style={{ backgroundColor: bg }}
                    >
                      <span
                        className="font-display text-xs sm:text-sm font-extrabold tracking-wider whitespace-nowrap"
                        style={{ color: awayText }}
                      >
                        {awayLabel}
                      </span>
                      <Shield
                        className="h-4 w-4 shrink-0"
                        style={{
                          color: isLightBg ? '#64748b' : '#e2e8f0',
                          fill: rivalClub ? rivalClub.secondaryColor : '#cbd5e1',
                        }}
                      />
                    </div>
                  );
                })()}

                {/* Match Half + Clock OR Knockout Stage OR Golden Goal */}
                <div className="flex items-center gap-1.5 border-l border-white/15 bg-[#121c29] px-2.5 py-1 text-xs sm:text-sm font-bold tabular-nums">
                  {isOpenWorldMode ? (
                    <>
                      <span className="text-amber-300 text-[11px]">HUB</span>
                      <span className="font-display text-white">2027</span>
                    </>
                  ) : isSetPieceMode ? (
                    <>
                      <span className="text-amber-300 text-[11px]">
                        {isPenaltyShootout ? 'PEN' : 'FK'}
                      </span>
                      <span className="font-display text-white">
                        {hud.setPieceRound}/{hud.setPieceMaxRounds}
                      </span>
                    </>
                  ) : isTrainingMode ? (
                    <>
                      <span className="text-cyan-300 text-[11px]">TRN</span>
                      <span className="font-display text-white">
                        {hud.trainingDrillsCompleted}
                      </span>
                    </>
                  ) : hud.goldenGoalActive ? (
                    <>
                      <span className="text-amber-300 text-[11px]">GG</span>
                      <span className="font-display text-amber-200">LIVE</span>
                    </>
                  ) : (
                    <>
                      <span className="text-slate-400 text-[11px]">
                        {hud.tournamentMeta
                          ? hud.tournamentMeta.round === 'final'
                            ? 'FIN'
                            : hud.tournamentMeta.round.toUpperCase()
                          : '1H'}
                      </span>
                      <span className="font-display text-white">
                        {formatClock(hud.timeRemaining)}
                      </span>
                    </>
                  )}
                </div>
              </div>

              {/* Pause, Player Stats, Settings & Open World Hub Buttons */}
              <button
                type="button"
                onClick={onTogglePause}
                aria-label={t.pausedTitle}
                className="flex h-8 w-8 sm:h-9 sm:w-9 items-center justify-center rounded-md border border-white/20 bg-[#15202e]/95 text-slate-100 hover:bg-slate-700 transition-colors cursor-pointer shadow-lg shrink-0"
              >
                <Pause className="h-4 w-4" />
              </button>
              <button
                type="button"
                onClick={onOpenPlayerStats}
                aria-label={t.playerStatsBtn}
                title={t.playerStatsBtn}
                className="flex h-8 w-8 sm:h-9 sm:w-9 items-center justify-center rounded-md border border-amber-400/35 bg-[#1e1a12]/95 text-amber-200 hover:bg-amber-900/50 transition-colors cursor-pointer shadow-lg shrink-0"
              >
                <BarChart3 className="h-4 w-4" />
              </button>
              <button
                type="button"
                onClick={onOpenSettings}
                aria-label={t.settingsBtn}
                className="flex h-8 w-8 sm:h-9 sm:w-9 items-center justify-center rounded-md border border-cyan-400/35 bg-[#112233]/95 text-cyan-200 hover:bg-cyan-900/60 transition-colors cursor-pointer shadow-lg shrink-0"
              >
                <Settings className="h-4 w-4" />
              </button>
              {!isSetPieceMode && !isOpenWorldMode && !isTrainingMode && (
                <button
                  type="button"
                  onClick={onOpenTactics}
                  aria-label={t.tacticsBtn}
                  title={t.tacticsBtn}
                  className="flex h-8 sm:h-9 items-center gap-1 rounded-md border border-emerald-400/45 bg-[#0f241f]/95 px-2 sm:px-2.5 text-[11px] font-bold text-emerald-200 hover:bg-emerald-900/60 transition-colors cursor-pointer shadow-lg shrink-0 whitespace-nowrap"
                >
                  <ClipboardList className="h-3.5 w-3.5 text-emerald-300" />
                  <span className="tabular-nums">
                    {getTacticalPlanDef(hud.tactics).formationCode}
                  </span>
                </button>
              )}
              {!isSetPieceMode &&
                !isOpenWorldMode &&
                !isTrainingMode &&
                hud.benchSubs.length > 0 &&
                hud.phase === 'playing' &&
                onOpenSubstitutions && (
                  <button
                    type="button"
                    onClick={onOpenSubstitutions}
                    aria-label={t.subsBtn}
                    title={t.subsBtn}
                    className="flex h-8 sm:h-9 items-center gap-1 rounded-md border border-amber-400/55 bg-[#241b0f]/95 px-2 sm:px-2.5 text-[11px] font-bold text-amber-200 hover:bg-amber-900/60 transition-colors cursor-pointer shadow-lg shrink-0 whitespace-nowrap"
                  >
                    <ArrowLeftRight className="h-3.5 w-3.5 text-amber-300" />
                    <span className="hidden sm:inline">{t.subsBtn}</span>
                    <span className="tabular-nums text-amber-300">
                      ({Math.max(0, 3 - hud.subsUsedCount)})
                    </span>
                  </button>
                )}
              {!isOpenWorldMode && !hud.isOnlineMatch && (
                <button
                  type="button"
                  onClick={onReturnOpenWorld}
                  aria-label={t.openWorldBackHub}
                  title={t.openWorldBackHub}
                  className="hidden sm:flex h-9 items-center gap-1 rounded-md border border-emerald-400/35 bg-[#0f241f]/95 px-2.5 text-[11px] font-bold text-emerald-200 hover:bg-emerald-900/60 transition-colors cursor-pointer shadow-lg shrink-0 whitespace-nowrap"
                >
                  <Compass className="h-3.5 w-3.5 text-emerald-300" />
                  <span>{t.modeOpenWorldTitle}</span>
                </button>
              )}
            </div>

            {/* STAMINA / Shootout Pips & Active Charge Bar */}
            <div className="flex flex-wrap items-center gap-2">
              {hud.isOnlineMatch && (
                <div className="flex items-center gap-1.5 rounded border border-emerald-400/45 bg-[#0b1b18]/92 px-2 py-1 text-[10px] font-bold text-emerald-200 shadow-md">
                  <Wifi className="h-3 w-3 text-emerald-400" />
                  {hud.onlineRoomCode && (
                    <span className="tracking-wider">{hud.onlineRoomCode}</span>
                  )}
                  <span className="text-slate-400">·</span>
                  <span className="tabular-nums">
                    {hud.onlinePingMs !== null ? `${hud.onlinePingMs}ms` : 'LIVE'}
                  </span>
                </div>
              )}
              {isSetPieceMode ? (
                <div className="flex items-center gap-2.5 rounded border border-white/15 bg-[#0c141d]/90 px-2.5 py-1 shadow-md">
                  <div className="flex items-center gap-1">
                    {Array.from({
                      length: Math.max(
                        hud.setPieceMaxRounds,
                        hud.homeKickResults.length,
                      ),
                    }).map((_, idx) => {
                      const res = hud.homeKickResults[idx];
                      return (
                        <span
                          key={idx}
                          className={`h-2.5 w-2.5 rounded-full border ${
                            res === 'goal'
                              ? 'border-emerald-300 bg-emerald-400'
                              : res === 'miss'
                                ? 'border-rose-300 bg-rose-500'
                                : 'border-white/30 bg-slate-800'
                          }`}
                        />
                      );
                    })}
                  </div>
                  {isSetPieceMode && (
                    <>
                      <span className="text-[10px] text-slate-500">|</span>
                      <div className="flex items-center gap-1">
                        {Array.from({
                          length: Math.max(
                            hud.setPieceMaxRounds,
                            hud.awayKickResults.length,
                          ),
                        }).map((_, idx) => {
                          const res = hud.awayKickResults[idx];
                          return (
                            <span
                              key={idx}
                              className={`h-2.5 w-2.5 rounded-full border ${
                                res === 'goal'
                                  ? 'border-amber-200 bg-amber-400'
                                  : res === 'miss'
                                    ? 'border-slate-500 bg-slate-600'
                                    : 'border-white/25 bg-slate-800'
                              }`}
                            />
                          );
                        })}
                      </div>
                    </>
                  )}
                </div>
              ) : (
                <div className="flex items-center gap-2 rounded border border-white/15 bg-[#0c141d]/88 px-2.5 py-1 shadow-md">
                  <span className="text-[10px] font-bold tracking-wider text-slate-300 uppercase whitespace-nowrap">
                    STAMINA / ATTACK
                  </span>
                  <div className="h-2 w-24 sm:w-28 overflow-hidden rounded-sm bg-slate-800/95 border border-white/10">
                    <div
                      className="h-full origin-left"
                      style={{
                        width: '100%',
                        transform: `scaleX(${Math.max(0.06, hud.stamina)})`,
                        background:
                          'linear-gradient(90deg, #22c55e 0%, #eab308 60%, #f97316 100%)',
                      }}
                    />
                  </div>
                </div>
              )}

              {hud.chargeType !== 'none' && hud.shotCharge > 0.02 && (
                <div className="flex items-center gap-1.5 rounded border border-amber-400/40 bg-[#0c141d]/92 px-2 py-1 shadow-md">
                  <span
                    className={`text-[10px] font-bold uppercase whitespace-nowrap ${
                      hud.chargeType === 'cross'
                        ? 'text-purple-300'
                        : hud.chargeType === 'pass' ||
                            hud.chargeType === 'through'
                          ? 'text-sky-300'
                          : hud.isFinesse
                            ? 'text-cyan-300'
                            : 'text-orange-300'
                    }`}
                  >
                    {hud.chargeType === 'cross'
                      ? t.crossPower
                      : hud.chargeType === 'pass' ||
                          hud.chargeType === 'through'
                        ? t.passPower
                        : hud.isFinesse
                          ? t.finesseShot
                          : t.shotPower}
                  </span>
                  <div className="h-2 w-16 overflow-hidden rounded-sm bg-slate-800">
                    <div
                      className={`h-full origin-left ${
                        hud.chargeType === 'cross'
                          ? 'bg-purple-400'
                          : hud.chargeType === 'through'
                            ? 'bg-emerald-400'
                            : hud.chargeType === 'pass'
                              ? 'bg-sky-400'
                              : hud.shotCharge > 0.72
                                ? 'bg-rose-500'
                                : hud.isFinesse
                                  ? 'bg-cyan-400'
                                  : 'bg-orange-400'
                      }`}
                      style={{
                        width: '100%',
                        transform: `scaleX(${Math.min(1, hud.shotCharge)})`,
                      }}
                    />
                  </div>
                </div>
              )}
            </div>
          </div>

          {/* Top-Center Compact Strip + Top-Edge Live Commentary */}
          <div className="pointer-events-auto flex-1 min-w-0 flex flex-col items-center gap-1">
            {hud.commentaryText && (
              <div
                className={`hidden md:flex max-w-md items-center gap-1.5 rounded-md border px-2.5 py-1 shadow-lg pointer-events-none ${
                  hud.commentaryHighlight
                    ? 'border-amber-400/75 bg-[#121821]/92 text-amber-100'
                    : 'border-white/20 bg-[#0b131b]/88 text-slate-100'
                }`}
              >
                <span className="flex items-center gap-1 rounded bg-amber-500 px-1.5 py-0.5 text-[10px] font-extrabold text-slate-950 shrink-0">
                  <Mic className="h-2.5 w-2.5" />
                  <span>{t.commentatorBadge}</span>
                </span>
                <p className="text-[11px] font-bold leading-tight truncate">
                  {hud.commentaryText}
                </p>
              </div>
            )}

            <button
              type="button"
              onClick={() => setDockCollapsed((c) => !c)}
              className="hidden md:flex items-center gap-1 rounded border border-white/15 bg-[#0c151f]/85 px-2.5 py-0.5 text-[10px] font-semibold text-slate-300 hover:text-white cursor-pointer"
            >
              {dockCollapsed ? (
                <>
                  <ChevronDown className="h-3 w-3" />
                  <span>{t.showControls}</span>
                </>
              ) : (
                <>
                  <ChevronUp className="h-3 w-3" />
                  <span>{t.hideControls}</span>
                </>
              )}
            </button>

            {!dockCollapsed && (
              <div className="hidden md:flex flex-col items-center gap-1">
                {renderInMatchDockControls()}

                {hud.squadMembers.length > 0 && (
                  <div className="flex items-center gap-1 rounded-md border border-white/15 bg-[#0b131b]/88 px-2 py-1 shadow">
                    {hud.squadMembers.map((member, idx) => {
                      const hasPhoto =
                        Boolean(member.photoUrl) &&
                        !failedPhotos[member.photoUrl as string];
                      return (
                        <button
                          key={`${member.index}-${member.number}`}
                          type="button"
                          onClick={() => onSelectSquadPlayer(member.index)}
                          className={`flex items-center gap-1 rounded border px-1.5 py-0.5 text-[10px] transition-colors cursor-pointer ${
                            member.isActive
                              ? 'border-lime-400 bg-lime-400/20 text-white'
                              : 'border-white/10 bg-slate-900/90 text-slate-300 hover:border-white/30'
                          }`}
                        >
                          <span className="font-bold text-lime-300 tabular-nums">
                            {idx + 1}
                          </span>
                          <div className="h-4 w-4 shrink-0 overflow-hidden rounded-full border border-white/25 bg-slate-800">
                            {hasPhoto ? (
                              <img
                                src={member.photoUrl!}
                                alt={member.name}
                                referrerPolicy="no-referrer"
                                onError={() => markPhotoFailed(member.photoUrl!)}
                                className="h-full w-full object-cover object-top"
                              />
                            ) : (
                              <div className="flex h-full w-full items-center justify-center bg-red-700 text-[8px] font-bold text-white">
                                {member.number}
                              </div>
                            )}
                          </div>
                          <span className="font-semibold whitespace-nowrap">
                            {member.name.split(' ')[0]}
                          </span>
                        </button>
                      );
                    })}
                  </div>
                )}
              </div>
            )}
          </div>

          {/* Top-Right Translucent Wireframe Pitch Radar */}
          <div
            dir="ltr"
            className="relative h-16 w-28 sm:h-20 sm:w-36 shrink-0 overflow-hidden rounded-sm border border-white/45 bg-black/40 shadow-lg"
          >
            {/* Halfway line & center circle */}
            <div className="absolute inset-y-0 left-1/2 w-px bg-white/40" />
            <div className="absolute left-1/2 top-1/2 h-6 w-6 sm:h-7 sm:w-7 -translate-x-1/2 -translate-y-1/2 rounded-full border border-white/40" />
            <div className="absolute left-1/2 top-1/2 h-1 w-1 -translate-x-1/2 -translate-y-1/2 rounded-full bg-white/60" />
            {/* Left & Right penalty boxes */}
            <div className="absolute left-0 top-1/2 h-9 sm:h-11 w-4 sm:w-5 -translate-y-1/2 border border-l-0 border-white/40" />
            <div className="absolute left-0 top-1/2 h-4 sm:h-5 w-1.5 sm:w-2 -translate-y-1/2 border border-l-0 border-white/40" />
            <div className="absolute right-0 top-1/2 h-9 sm:h-11 w-4 sm:w-5 -translate-y-1/2 border border-r-0 border-white/40" />
            <div className="absolute right-0 top-1/2 h-4 sm:h-5 w-1.5 sm:w-2 -translate-y-1/2 border border-r-0 border-white/40" />

            {/* Player Dots: Crimson Red (Home) vs Crisp White (Away) */}
            {hud.radarPlayers.map((dot, idx) => (
              <div
                key={idx}
                className={`absolute -translate-x-1/2 -translate-y-1/2 rounded-full ${
                  dot.isActive
                    ? 'h-2.5 w-2.5 bg-red-500 ring-1 ring-lime-300 z-20'
                    : dot.team === 'home'
                      ? dot.isGk
                        ? 'h-2 w-2 bg-emerald-400'
                        : 'h-2 w-2 bg-red-500'
                      : dot.isGk
                        ? 'h-2 w-2 bg-amber-400'
                        : 'h-2 w-2 bg-white'
                }`}
                style={{
                  left: `${50 + dot.x * 45}%`,
                  top: `${50 + dot.z * 43}%`,
                }}
              />
            ))}

            {/* Ball Dot */}
            <div
              className="absolute h-1.5 w-1.5 -translate-x-1/2 -translate-y-1/2 rounded-full bg-amber-300 ring-1 ring-white z-30"
              style={{
                left: `${50 + hud.radarBall.x * 45}%`,
                top: `${50 + hud.radarBall.z * 43}%`,
              }}
            />
          </div>
        </div>
      ) : !isInMatch ? (
        <div className="flex items-start justify-center">
          <div className="pointer-events-auto flex items-center gap-4 rounded-lg border border-white/15 bg-[#0b131b]/95 px-4 py-2 shadow-lg">
            <div className="h-8 w-8 overflow-hidden rounded-full border border-amber-400 bg-slate-800 shrink-0">
              {!failedPhotos[AHMED_PHOTO_URL] ? (
                <img
                  src={AHMED_PHOTO_URL}
                  alt="Ahmed Hany"
                  referrerPolicy="no-referrer"
                  onError={() => markPhotoFailed(AHMED_PHOTO_URL)}
                  className="h-full w-full object-cover object-top"
                />
              ) : (
                <div className="flex h-full w-full items-center justify-center bg-red-700 text-xs font-bold">
                  AH
                </div>
              )}
            </div>
            <span className="font-display text-base font-bold tracking-wide text-white whitespace-nowrap">
              {t.clubName}
            </span>
            <span className="text-slate-500" aria-hidden="true">
              ·
            </span>
            <span className="hidden sm:inline text-xs text-slate-300 whitespace-nowrap">
              {t.subtitle}
            </span>
          </div>
        </div>
      ) : null}

      {/* Top-Edge Stacked Ribbons (Mobile Commentary + Non-Intrusive Mode Guides) */}
      {isInMatch && hud.phase === 'playing' && (
        <div className="flex flex-col items-center gap-1.5 mt-1 mb-auto pointer-events-none">
          {hud.commentaryText && (
            <div className="md:hidden w-[94%] max-w-sm">
              <div
                className={`flex items-center gap-1.5 rounded-md border px-2.5 py-1 shadow-lg ${
                  hud.commentaryHighlight
                    ? 'border-amber-400/75 bg-[#121821]/92 text-amber-100'
                    : 'border-white/20 bg-[#0b131b]/88 text-slate-100'
                }`}
              >
                <span className="flex items-center gap-1 rounded bg-amber-500 px-1.5 py-0.5 text-[9px] font-extrabold text-slate-950 shrink-0">
                  <Mic className="h-2.5 w-2.5" />
                  <span>{t.commentatorBadge}</span>
                </span>
                <p className="text-[11px] font-bold leading-tight truncate">
                  {hud.commentaryText}
                </p>
              </div>
            </div>
          )}

          {isTrainingMode && (
            <div className="flex flex-wrap items-center justify-center gap-2 rounded-lg border border-emerald-400/45 bg-[#0b131b]/88 px-3 py-1 text-center shadow-lg max-w-[94vw]">
              <span className="text-[11px] sm:text-xs font-extrabold text-emerald-300">
                {hud.trainingDrillStage === 'dribble'
                  ? t.trainingDrillDribble
                  : hud.trainingDrillStage === 'pass'
                    ? isTouchDevice || showTouchControls
                      ? t.trainingDrillPass.replace(/\s*\(E\)/g, '')
                      : t.trainingDrillPass
                    : isTouchDevice || showTouchControls
                      ? t.trainingDrillShoot.replace(/\s*\([^)]*Space[^)]*\)/g, '')
                      : t.trainingDrillShoot}
              </span>
              <span className="rounded border border-white/15 bg-slate-900 px-2 py-0.5 text-[10px] font-bold text-amber-300 tabular-nums shrink-0">
                {t.trainingDrillsBadge}: {hud.trainingDrillsCompleted}
              </span>
            </div>
          )}

          {isOpenWorldMode &&
            (hud.nearbyPortalMode ? (
              <div className="pointer-events-auto flex flex-wrap items-center justify-center gap-2 rounded-lg border-2 border-amber-400/80 bg-[#0b131b]/95 px-3.5 py-1.5 text-center shadow-2xl max-w-[94vw]">
                <div className="flex items-center gap-1.5">
                  <Compass className="h-3.5 w-3.5 text-amber-300 shrink-0" />
                  <span className="font-display text-xs sm:text-sm font-extrabold text-white">
                    {getPortalModeTitle(hud.nearbyPortalMode)}
                  </span>
                </div>
                <button
                  type="button"
                  onClick={() => onEnterPortalMode(hud.nearbyPortalMode!)}
                  className="min-h-[36px] rounded-md bg-emerald-500 px-3 py-1.5 text-[11px] sm:text-xs font-extrabold text-slate-950 hover:bg-emerald-400 transition-colors cursor-pointer shadow"
                >
                  {isTouchDevice || showTouchControls
                    ? t.openWorldEnterPortal
                    : `${t.openWorldEnterPortal} (E / Enter)`}
                </button>
              </div>
            ) : (
              <div className="flex items-center gap-1.5 rounded-lg border border-amber-400/35 bg-[#0b131b]/85 px-3 py-1 text-center shadow-lg max-w-[94vw]">
                <Compass className="h-3.5 w-3.5 text-amber-300 shrink-0" />
                <span className="text-[11px] sm:text-xs font-bold text-slate-200">
                  {t.openWorldExploreHint}
                </span>
              </div>
            ))}

          {hud.goldenGoalActive && (
            <div className="rounded-lg border border-amber-400/75 bg-[#141922]/92 px-3.5 py-1 text-center shadow-lg max-w-[94vw]">
              <span className="text-[11px] sm:text-xs font-extrabold text-amber-300">
                {t.cupGoldenGoalBanner}
              </span>
            </div>
          )}

          {hud.shootoutActive && (
            <div className="rounded-lg border border-rose-400/75 bg-[#141922]/92 px-3.5 py-1 text-center shadow-lg max-w-[94vw]">
              <span className="text-[11px] sm:text-xs font-extrabold text-rose-300">
                {t.cupPenaltiesShootoutBanner}
              </span>
            </div>
          )}

          {isSetPieceMode && hud.setPieceState === 'aiming' && (
            <div className="rounded-md border border-white/15 bg-[#0b131b]/85 px-3 py-1 text-center shadow-lg max-w-[94vw]">
              <span className="text-[11px] sm:text-xs font-bold text-slate-100">
                {isPenaltyShootout
                  ? hud.setPieceTurn === 'away'
                    ? isTouchDevice || showTouchControls
                      ? t.touchPenaltySaveHint
                      : t.penaltySaveHint
                    : isTouchDevice || showTouchControls
                      ? t.touchPenaltyKickHint
                      : t.penaltyKickHint
                  : hud.setPieceTurn === 'away'
                    ? isTouchDevice || showTouchControls
                      ? t.touchFreeKickSaveHint
                      : t.freeKickSaveHint
                    : isTouchDevice || showTouchControls
                      ? t.touchFreeKickHint
                      : t.freeKickHint}
              </span>
            </div>
          )}

          {!isSetPieceMode && hud.restartKind !== 'none' && (
            <div className="flex flex-wrap items-center justify-center gap-2 rounded-lg border border-amber-400/55 bg-[#0b131b]/90 px-3.5 py-1 text-center shadow-lg max-w-[94vw]">
              <span className="font-display text-xs sm:text-sm font-extrabold text-amber-300">
                {hud.restartKind === 'kick_in'
                  ? t.restartKickInTitle
                  : hud.restartKind === 'corner'
                    ? t.restartCornerTitle
                    : t.restartGoalKickTitle}
              </span>
              <span className="text-[11px] font-bold text-white">
                {hud.restartTeam === 'home'
                  ? t.clubName
                  : lang === 'ar'
                    ? hud.awayDisplayNameAr
                    : hud.awayDisplayName}
              </span>
              {hud.restartTeam === 'home' && (
                <span className="text-[10px] sm:text-xs font-semibold text-emerald-300">
                  ·{' '}
                  {isTouchDevice || showTouchControls
                    ? t.touchRestartUserHint
                    : t.restartUserHint}
                </span>
              )}
            </div>
          )}
        </div>
      )}

      {/* Floating In-Match Emoji Reaction Bubble & Quick Picker */}
      {isInMatch &&
        (hud.phase === 'playing' ||
          hud.phase === 'goal' ||
          hud.phase === 'countdown') && (
          <>
            {activeEmote && (
              <div
                key={activeEmote.id}
                className={`pointer-events-none fixed top-20 sm:top-24 z-30 flex items-center gap-2 rounded-2xl border-2 px-3.5 py-2 shadow-2xl animate-bounce ${
                  activeEmote.side === 'away'
                    ? 'right-4 border-rose-400/80 bg-[#1a0d16]/92'
                    : 'left-4 border-amber-400/80 bg-[#0b1523]/92'
                }`}
              >
                <span className="text-3xl sm:text-4xl leading-none">
                  {activeEmote.emoji}
                </span>
                <span className="max-w-[120px] truncate text-[11px] font-black text-white">
                  {activeEmote.senderName}
                </span>
              </div>
            )}

            {onSendEmote && (
              <div className="pointer-events-auto fixed top-16 sm:top-[72px] left-1/2 -translate-x-1/2 z-30 flex flex-col items-center gap-1.5">
                <button
                  type="button"
                  onClick={() => setEmoteMenuOpen((v) => !v)}
                  className={`flex h-9 w-9 items-center justify-center rounded-full border shadow-lg transition-transform active:scale-95 cursor-pointer ${
                    emoteMenuOpen
                      ? 'border-amber-300 bg-amber-400 text-slate-950'
                      : 'border-white/25 bg-[#0b131b]/88 text-amber-300 hover:bg-slate-800'
                  }`}
                  aria-label="Reactions"
                >
                  <Smile className="h-5 w-5" />
                </button>
                {emoteMenuOpen && (
                  <div className="flex items-center gap-1 rounded-2xl border border-amber-400/50 bg-[#09121e]/95 px-2 py-1.5 shadow-2xl">
                    {MATCH_EMOTES.map((em) => (
                      <button
                        key={em}
                        type="button"
                        onClick={() => {
                          onSendEmote(em);
                          setEmoteMenuOpen(false);
                        }}
                        className="flex h-9 w-9 items-center justify-center rounded-xl text-xl hover:bg-white/15 active:scale-110 transition-transform cursor-pointer"
                      >
                        {em}
                      </button>
                    ))}
                  </div>
                )}
              </div>
            )}
          </>
        )}

      {/* Center Match Overlays: Countdown, Set-Piece Result & Goal Celebration */}
      <div className="flex flex-col items-center justify-center my-auto pointer-events-none">
        {hud.phase === 'countdown' && !hud.isOnlineMatch && (
          <div className="rounded-xl border border-amber-400/50 bg-[#0b131b]/95 px-10 py-5 text-center shadow-2xl">
            <div className="font-display text-5xl sm:text-6xl font-bold text-amber-400 tabular-nums">
              {hud.countdownValue > 0 ? hud.countdownValue : t.kickoffGo}
            </div>
          </div>
        )}

        {isSetPieceMode &&
          hud.phase === 'playing' &&
          hud.setPieceState === 'result' && (
            <div className="rounded-xl border-2 border-white/25 bg-[#0b131b]/92 px-8 py-4 text-center shadow-2xl">
              <div
                className={`font-display text-4xl sm:text-5xl font-extrabold tracking-wider ${
                  hud.lastScorerTeam !== null
                    ? 'text-amber-400'
                    : hud.lastScorerName.includes('(GK)')
                      ? 'text-cyan-300'
                      : 'text-rose-400'
                }`}
              >
                {hud.lastScorerTeam !== null
                  ? t.goalBanner
                  : hud.lastScorerName.includes('(GK)')
                    ? t.savedBanner
                    : t.missedBanner}
              </div>
              {hud.lastScorerName && (
                <div className="mt-1 text-sm font-bold text-white">
                  {hud.lastScorerName}
                </div>
              )}
            </div>
          )}

        {isPenaltyShootout &&
          hud.phase === 'playing' &&
          hud.setPieceTurn === 'away' &&
          (hud.setPieceState === 'aiming' || hud.setPieceState === 'runup') &&
          onDiveDirection && (
            <div className="pointer-events-auto mt-3 flex items-center gap-2 rounded-xl border border-cyan-400/50 bg-[#0b131b]/90 px-3 py-2 shadow-xl">
              <button
                type="button"
                onClick={() => onDiveDirection('left')}
                className="min-h-[38px] rounded-lg border border-white/15 bg-slate-800 px-3 py-1.5 text-xs font-extrabold text-cyan-200 hover:bg-cyan-500/20 cursor-pointer"
              >
                {lang === 'ar' ? 'ارتمي يسار' : 'Dive Left'}
              </button>
              <button
                type="button"
                onClick={() => onDiveDirection('center')}
                className="min-h-[38px] rounded-lg border border-white/15 bg-slate-800 px-3 py-1.5 text-xs font-extrabold text-amber-200 hover:bg-amber-500/20 cursor-pointer"
              >
                {lang === 'ar' ? 'في النص' : 'Stay Center'}
              </button>
              <button
                type="button"
                onClick={() => onDiveDirection('right')}
                className="min-h-[38px] rounded-lg border border-white/15 bg-slate-800 px-3 py-1.5 text-xs font-extrabold text-cyan-200 hover:bg-cyan-500/20 cursor-pointer"
              >
                {lang === 'ar' ? 'ارتمي يمين' : 'Dive Right'}
              </button>
            </div>
          )}
      </div>

      {/* Bottom: Broadcast Lower-Third Celebration Card OR Menu Dock */}
      <div className="flex flex-col items-center">
        {isGoalCinema && (
          <div className="pointer-events-auto relative z-30 mb-7 sm:mb-9 w-full max-w-xl overflow-hidden rounded-xl border-2 border-amber-400/80 bg-[#0b131b]/95 shadow-2xl">
            <div className="flex items-center justify-between gap-3 px-4 py-3 sm:px-5 sm:py-3.5">
              <div className="flex items-center gap-3 min-w-0">
                {hud.lastScorerPhoto && !failedPhotos[hud.lastScorerPhoto] ? (
                  <div className="h-14 w-14 sm:h-16 sm:w-16 shrink-0 overflow-hidden rounded-full border-2 border-amber-400 bg-slate-800 shadow-lg">
                    <img
                      src={hud.lastScorerPhoto}
                      alt={hud.lastScorerName}
                      referrerPolicy="no-referrer"
                      onError={() => markPhotoFailed(hud.lastScorerPhoto!)}
                      className="h-full w-full object-cover object-top"
                    />
                  </div>
                ) : (
                  <div
                    className={`flex h-14 w-14 shrink-0 items-center justify-center rounded-full border-2 border-amber-400 text-lg font-extrabold ${
                      hud.lastScorerTeam === 'away'
                        ? 'bg-slate-100 text-slate-950'
                        : 'bg-red-700 text-white'
                    }`}
                  >
                    {getInitials(hud.lastScorerName || 'FC')}
                  </div>
                )}

                <div className="min-w-0">
                  <div className="flex flex-wrap items-center gap-2">
                    <span className="font-display text-2xl sm:text-3xl font-extrabold tracking-wide text-amber-400 leading-none">
                      {t.goalBanner}
                    </span>
                    {hud.celebrationStyle && (
                      <span className="rounded bg-amber-400/15 border border-amber-400/50 px-2 py-0.5 text-[10px] sm:text-[11px] font-extrabold text-amber-300">
                        {t.celebrationNames[hud.celebrationStyle]}
                      </span>
                    )}
                  </div>
                  <div className="mt-1 truncate text-sm sm:text-base font-bold text-white">
                    {t.scoredBy} {hud.lastScorerName}
                  </div>
                  <div className="mt-0.5 text-xs font-semibold text-emerald-400 tabular-nums">
                    {hud.teamKit.teamName} {hud.homeScore} — {hud.awayScore}{' '}
                    {hud.isOnlineMatch && hud.onlineOpponentName
                      ? hud.onlineOpponentName
                      : hud.tournamentMeta
                        ? lang === 'ar'
                          ? hud.tournamentMeta.opponentClub.nameAr
                          : hud.tournamentMeta.opponentClub.name
                        : hud.mode === 'ahmed_vs_zaki' || hud.mode === 'shared_goal'
                          ? lang === 'ar'
                            ? hud.awayDisplayNameAr
                            : hud.awayDisplayName
                          : t.awayTeam}
                  </div>
                </div>
              </div>

              {hud.celebrationCanSkip && (
                <button
                  type="button"
                  onClick={onSkipGoalCelebration}
                  className="flex shrink-0 items-center gap-1.5 rounded-lg border border-white/20 bg-slate-800/95 px-3 py-2 text-xs font-extrabold text-white hover:bg-slate-700 hover:border-amber-400/60 transition-colors cursor-pointer shadow"
                >
                  <FastForward className="h-3.5 w-3.5 text-amber-300" />
                  <span>{t.skipCelebration}</span>
                </button>
              )}
            </div>
          </div>
        )}

        {isReplayCinema && (
          <div className="pointer-events-auto relative z-30 mb-7 sm:mb-9 w-full max-w-lg overflow-hidden rounded-xl border-2 border-rose-400/75 bg-[#0b131b]/95 shadow-2xl">
            <div className="flex items-center justify-between gap-3 px-4 py-3">
              <div className="flex items-center gap-3 min-w-0">
                <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full border border-rose-400/60 bg-rose-500/20">
                  <Clapperboard className="h-5 w-5 text-rose-300" />
                </span>
                <div className="min-w-0">
                  <div className="flex items-center gap-2">
                    <span className="font-display text-sm sm:text-base font-extrabold text-rose-300">
                      {hud.replayKind === 'save' ? t.replaySaveTag : t.replayGoalTag}
                    </span>
                    <span className="rounded bg-amber-400/20 px-1.5 py-0.5 text-[10px] font-bold text-amber-300">
                      {t.replaySlowMoBadge}
                    </span>
                  </div>
                  {hud.replaySubjectName && (
                    <div className="truncate text-xs sm:text-sm font-bold text-white mt-0.5">
                      {hud.replaySubjectName}
                    </div>
                  )}
                </div>
              </div>

              {hud.replayCanSkip && (
                <button
                  type="button"
                  onClick={onSkipReplay}
                  className="flex shrink-0 items-center gap-1.5 rounded-lg border border-white/20 bg-slate-800/95 px-3 py-2 text-xs font-extrabold text-white hover:bg-slate-700 hover:border-rose-400/60 transition-colors cursor-pointer shadow"
                >
                  <FastForward className="h-3.5 w-3.5 text-rose-300" />
                  <span>{t.skipReplay}</span>
                </button>
              )}
            </div>
          </div>
        )}

        {isTrophyCinema && (
          <div className="pointer-events-auto relative z-30 mb-7 sm:mb-9 w-full max-w-xl overflow-hidden rounded-xl border-2 border-amber-400/85 bg-[#0b131b]/95 shadow-2xl">
            <div className="flex items-center justify-between gap-3 px-4 py-3 sm:px-5">
              <div className="flex items-center gap-3 min-w-0">
                <TeamBadgeSvg kit={hud.teamKit} size={46} className="shrink-0" />
                <div className="min-w-0">
                  <div className="font-display text-lg sm:text-2xl font-extrabold text-amber-300 truncate">
                    {t.trophyLiftTitle}
                  </div>
                  <div className="text-xs sm:text-sm font-bold text-slate-200 truncate">
                    {t.trophyLiftSub}
                  </div>
                </div>
              </div>
              {hud.trophyCanSkip && (
                <button
                  type="button"
                  onClick={onSkipTrophy}
                  className="flex shrink-0 items-center gap-1.5 rounded-lg border border-white/20 bg-slate-800/95 px-3 py-2 text-xs font-extrabold text-white hover:bg-slate-700 hover:border-amber-400/60 transition-colors cursor-pointer shadow"
                >
                  <FastForward className="h-3.5 w-3.5 text-amber-300" />
                  <span>{t.skipCelebration}</span>
                </button>
              )}
            </div>
          </div>
        )}

        {!isInMatch && (
          <div className="pointer-events-auto flex flex-col items-center">
            {renderBottomEssentialDock()}
          </div>
        )}
      </div>
    </div>
  );
}
