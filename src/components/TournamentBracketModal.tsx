import { Play, RotateCcw, Shield, Trophy, Users, X } from 'lucide-react';
import { useEffect, useState } from 'react';
import { COPY } from '../game/i18n';
import {
  computeGroupStandings,
  getActiveUserMatch,
  getOpponentForMatch,
} from '../game/tournament';
import {
  Language,
  TeamKitConfig,
  TournamentClub,
  TournamentFormat,
  TournamentMatch,
  TournamentRound,
  TournamentState,
  TournamentTiebreaker,
} from '../game/types';
import { TeamBadgeSvg } from './TeamBadgeSvg';

interface TournamentBracketModalProps {
  open: boolean;
  lang: Language;
  tournament: TournamentState;
  teamKit: TeamKitConfig;
  cupsWon: number;
  onClose: () => void;
  onChangeFormat: (fmt: TournamentFormat) => void;
  onChangeTiebreaker: (tb: TournamentTiebreaker) => void;
  onChange2v2WithGk: (withGk: boolean) => void;
  onNewTournament: (fmt?: TournamentFormat) => void;
  onPlayMatch: (match: TournamentMatch) => void;
}

function ChampionsCupTrophySvg({
  won,
  size = 76,
}: {
  won: boolean;
  size?: number;
}) {
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 96 96"
      fill="none"
      aria-hidden="true"
      className="shrink-0"
    >
      <defs>
        <linearGradient
          id="cupGold"
          x1="18"
          y1="10"
          x2="78"
          y2="86"
          gradientUnits="userSpaceOnUse"
        >
          <stop offset="0%" stopColor={won ? '#fef08a' : '#e2e8f0'} />
          <stop offset="45%" stopColor={won ? '#f59e0b' : '#94a3b8'} />
          <stop offset="100%" stopColor={won ? '#b45309' : '#475569'} />
        </linearGradient>
        <linearGradient
          id="cupBase"
          x1="30"
          y1="68"
          x2="66"
          y2="88"
          gradientUnits="userSpaceOnUse"
        >
          <stop offset="0%" stopColor="#334155" />
          <stop offset="100%" stopColor="#0f172a" />
        </linearGradient>
      </defs>
      {/* Left & Right Handles */}
      <path
        d="M27 22H16C14 35 19 45 29 47"
        stroke="url(#cupGold)"
        strokeWidth="5"
        strokeLinecap="round"
      />
      <path
        d="M69 22H80C82 35 77 45 67 47"
        stroke="url(#cupGold)"
        strokeWidth="5"
        strokeLinecap="round"
      />
      {/* Cup Bowl */}
      <path
        d="M26 14H70L65 44C63 54 56 60 48 60C40 60 33 54 31 44L26 14Z"
        fill="url(#cupGold)"
        stroke={won ? '#fef9c3' : '#cbd5e1'}
        strokeWidth="2"
      />
      {/* Rim Highlight */}
      <rect
        x="23"
        y="11"
        width="50"
        height="5"
        rx="2.5"
        fill={won ? '#fef08a' : '#cbd5e1'}
      />
      {/* Stem */}
      <path d="M43 59H53L56 72H40L43 59Z" fill="url(#cupGold)" />
      {/* Pedestal */}
      <rect
        x="30"
        y="72"
        width="36"
        height="8"
        rx="2"
        fill="url(#cupBase)"
        stroke="url(#cupGold)"
        strokeWidth="1.5"
      />
      <rect
        x="24"
        y="80"
        width="48"
        height="7"
        rx="2"
        fill="url(#cupBase)"
        stroke="url(#cupGold)"
        strokeWidth="1.5"
      />
      {/* Center Star */}
      <polygon
        points="48,24 51.2,30.6 58.5,31.6 53.2,36.8 54.5,44 48,40.5 41.5,44 42.8,36.8 37.5,31.6 44.8,30.6"
        fill={won ? '#fffbeb' : '#e2e8f0'}
        opacity="0.9"
      />
    </svg>
  );
}

export function TournamentBracketModal({
  open,
  lang,
  tournament,
  teamKit,
  cupsWon,
  onClose,
  onChangeFormat,
  onChangeTiebreaker,
  onChange2v2WithGk,
  onNewTournament,
  onPlayMatch,
}: TournamentBracketModalProps) {
  const [activeTab, setActiveTab] = useState<'groups' | 'bracket' | 'squads'>(
    tournament.currentRound === 'group' ? 'groups' : 'bracket',
  );

  useEffect(() => {
    if (open) {
      setActiveTab(tournament.currentRound === 'group' ? 'groups' : 'bracket');
    }
  }, [open, tournament.currentRound]);

  if (!open) return null;

  const t = COPY[lang];
  const isRtl = lang === 'ar';
  const activeMatch = getActiveUserMatch(tournament);
  const activeOpponent = activeMatch ? getOpponentForMatch(activeMatch) : null;

  const qfMatches = tournament.matches.filter((m) => m.round === 'qf');
  const sfMatches = tournament.matches.filter((m) => m.round === 'sf');
  const finalMatch = tournament.matches.find((m) => m.round === 'final');

  const getRoundLabel = (round: TournamentRound): string => {
    if (round === 'group') return t.cupRoundGroup;
    if (round === 'qf') return t.cupRoundQf;
    if (round === 'sf') return t.cupRoundSf;
    return t.cupRoundFinal;
  };

  const getClubDisplayName = (club: TournamentClub | null): string => {
    if (!club) return 'TBD';
    return lang === 'ar' ? club.nameAr : club.name;
  };

  const renderClubRow = (
    club: TournamentClub | null,
    score: number | null,
    isWinner: boolean,
    isLoser: boolean,
  ) => {
    return (
      <div
        className={`flex items-center justify-between gap-2 px-2.5 py-2 text-xs transition-colors ${
          isWinner
            ? 'bg-emerald-500/12 text-white font-bold'
            : isLoser
              ? 'text-slate-500'
              : club?.isUser
                ? 'text-amber-200 font-bold'
                : 'text-slate-200'
        }`}
      >
        <div className="flex items-center gap-2 min-w-0">
          {club?.isUser ? (
            <TeamBadgeSvg kit={teamKit} size={18} className="shrink-0" />
          ) : club ? (
            <span
              className="flex h-4.5 w-4.5 shrink-0 items-center justify-center rounded-sm border border-white/25 text-[8px] font-extrabold"
              style={{
                backgroundColor: club.primaryColor,
                color: club.secondaryColor,
              }}
            >
              {club.shortCode.slice(0, 2)}
            </span>
          ) : (
            <Shield className="h-4 w-4 text-slate-600 shrink-0" />
          )}
          <span className="truncate">{getClubDisplayName(club)}</span>
        </div>
        <span className="font-display font-extrabold tabular-nums shrink-0">
          {score !== null ? score : '-'}
        </span>
      </div>
    );
  };

  const renderMatchCard = (match: TournamentMatch) => {
    const isNextUserMatch = activeMatch?.id === match.id;
    const hasPlayed =
      match.homeScore !== null &&
      match.awayScore !== null &&
      (Boolean(match.winnerId) || Boolean(match.isDraw));
    const homeWon = Boolean(match.winnerId) && match.winnerId === match.homeClub?.id;
    const awayWon = Boolean(match.winnerId) && match.winnerId === match.awayClub?.id;

    return (
      <div
        key={match.id}
        className={`rounded-lg border overflow-hidden transition-colors ${
          isNextUserMatch
            ? 'border-amber-400 bg-[#15202b] shadow-lg'
            : match.homeClub?.isUser || match.awayClub?.isUser
              ? 'border-emerald-400/40 bg-[#111b24]'
              : 'border-white/12 bg-[#0c141d]'
        }`}
      >
        <div className="flex items-center justify-between gap-2 border-b border-white/8 bg-black/25 px-2.5 py-1 text-[10px] font-semibold text-slate-400">
          <span>
            {getRoundLabel(match.round)}
            {match.matchday ? ` · MD${match.matchday}` : ''}
          </span>
          {match.decidedByPenalties && (
            <span className="text-rose-300 font-bold tabular-nums">
              {t.cupPenaltiesWinTag} ({match.penaltyHomeScore}-{match.penaltyAwayScore})
            </span>
          )}
          {match.decidedByGoldenGoal && (
            <span className="text-amber-300 font-bold">
              {t.cupGoldenGoalWinTag}
            </span>
          )}
          {isNextUserMatch && (
            <span className="text-emerald-300 font-bold">
              {lang === 'ar' ? 'مباراتك الآن' : 'Up Next'}
            </span>
          )}
        </div>
        {renderClubRow(
          match.homeClub,
          match.homeScore,
          homeWon,
          hasPlayed && !homeWon && !match.isDraw,
        )}
        <div className="h-px bg-white/8" />
        {renderClubRow(
          match.awayClub,
          match.awayScore,
          awayWon,
          hasPlayed && !awayWon && !match.isDraw,
        )}
      </div>
    );
  };

  const hasMatchesPlayed = tournament.matches.some(
    (m) => m.homeScore !== null && m.awayScore !== null,
  );
  const formatLocked = hasMatchesPlayed && tournament.status === 'in_progress';

  return (
    <div
      dir={isRtl ? 'rtl' : 'ltr'}
      className="fixed inset-0 z-30 flex items-center justify-center bg-black/80 p-3 sm:p-5 overflow-y-auto"
    >
      <div className="w-full max-w-5xl max-h-[92%] overflow-y-auto overscroll-contain rounded-xl border border-white/15 bg-[#0d151e] shadow-2xl">
        {/* Top Modal Header */}
        <div className="flex items-center justify-between gap-3 border-b border-white/10 px-4 py-3.5 sm:px-6">
          <div className="flex items-center gap-3 min-w-0">
            <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-lg border border-amber-400/40 bg-amber-500/15">
              <Trophy className="h-5 w-5 text-amber-300" />
            </div>
            <div className="min-w-0">
              <h2 className="font-display text-base sm:text-xl font-extrabold text-white truncate">
                {t.cupStudioTitle}
              </h2>
              <p className="text-[11px] sm:text-xs text-slate-400 truncate">
                {t.cupSubtitle}
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label={t.cupClose}
            className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg border border-white/12 bg-slate-900 text-slate-300 hover:bg-slate-800 hover:text-white transition-colors cursor-pointer"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        {/* Controls & Meta Strip */}
        <div className="flex flex-wrap items-center justify-between gap-3 border-b border-white/10 bg-[#0a1017] px-4 py-2.5 sm:px-6">
          <div className="flex flex-wrap items-center gap-3">
            {/* Format Selector */}
            <div className="flex items-center gap-2">
              <span className="text-xs font-bold text-slate-400">
                {t.cupFormatLabel}:
              </span>
              <div className="flex items-center gap-1 rounded-lg border border-white/10 bg-slate-900 p-0.5">
                {(['5v5', '2v2', '1v1'] as TournamentFormat[]).map((fmt) => (
                  <button
                    key={fmt}
                    type="button"
                    onClick={() => onChangeFormat(fmt)}
                    disabled={formatLocked}
                    className={`rounded-md px-2.5 py-1 text-xs font-bold transition-colors whitespace-nowrap ${
                      tournament.format === fmt
                        ? 'bg-amber-400 text-slate-950'
                        : formatLocked
                          ? 'text-slate-600 cursor-not-allowed'
                          : 'text-slate-300 hover:text-white cursor-pointer'
                    }`}
                  >
                    {fmt.toUpperCase()}
                  </button>
                ))}
              </div>
            </div>

            {/* Knockout Tiebreaker Selector (Penalties vs Golden Goal) */}
            <div className="flex items-center gap-2">
              <span className="text-xs font-bold text-slate-400">
                {t.cupTiebreakerLabel}:
              </span>
              <div className="flex items-center gap-1 rounded-lg border border-white/10 bg-slate-900 p-0.5">
                {(
                  [
                    ['penalties', t.cupTiebreakerPenalties],
                    ['golden_goal', t.cupTiebreakerGolden],
                  ] as [TournamentTiebreaker, string][]
                ).map(([tb, label]) => (
                  <button
                    key={tb}
                    type="button"
                    onClick={() => onChangeTiebreaker(tb)}
                    className={`rounded-md px-2.5 py-1 text-xs font-bold transition-colors whitespace-nowrap cursor-pointer ${
                      tournament.tiebreaker === tb
                        ? 'bg-emerald-400 text-slate-950'
                        : 'text-slate-300 hover:text-white'
                    }`}
                  >
                    {label}
                  </button>
                ))}
              </div>
            </div>

            {tournament.format === '2v2' && (
              <div className="flex items-center gap-2">
                <span className="text-xs font-bold text-slate-400">
                  {t.twoVTwoGoalModeLabel}:
                </span>
                <div className="flex items-center gap-1 rounded-lg border border-white/10 bg-slate-900 p-0.5">
                  <button
                    type="button"
                    onClick={() => onChange2v2WithGk(false)}
                    className={`rounded-md px-2.5 py-1 text-xs font-bold transition-colors whitespace-nowrap cursor-pointer ${
                      !tournament.twoVTwoWithGk
                        ? 'bg-amber-400 text-slate-950'
                        : 'text-slate-300 hover:text-white'
                    }`}
                  >
                    {t.twoVTwoNoGk}
                  </button>
                  <button
                    type="button"
                    onClick={() => onChange2v2WithGk(true)}
                    className={`rounded-md px-2.5 py-1 text-xs font-bold transition-colors whitespace-nowrap cursor-pointer ${
                      tournament.twoVTwoWithGk
                        ? 'bg-emerald-400 text-slate-950'
                        : 'text-slate-300 hover:text-white'
                    }`}
                  >
                    {t.twoVTwoWithGk}
                  </button>
                </div>
              </div>
            )}
          </div>

          <div className="flex flex-wrap items-center gap-3 text-xs text-slate-300 tabular-nums">
            <span>
              {t.cupYourGoals}:{' '}
              <strong className="text-emerald-400">
                {tournament.userGoalsTotal}
              </strong>
            </span>
            <span className="text-slate-600" aria-hidden="true">
              ·
            </span>
            <span>
              {t.cupsWonLabel}:{' '}
              <strong className="text-amber-300">{cupsWon}</strong>
            </span>
            <button
              type="button"
              onClick={() => onNewTournament(tournament.format)}
              className="inline-flex items-center gap-1.5 rounded-md border border-white/15 bg-slate-800 px-3 py-1.5 text-xs font-bold text-slate-100 hover:bg-slate-700 transition-colors cursor-pointer whitespace-nowrap"
            >
              <RotateCcw className="h-3.5 w-3.5" />
              <span>{t.cupNewTournamentBtn}</span>
            </button>
          </div>
        </div>

        {/* Navigation Tabs: Group Stage | Knockout Bracket | Clubs & Squads */}
        <div className="flex items-center gap-2 border-b border-white/10 bg-[#0c131c] px-4 py-2 sm:px-6 overflow-x-auto">
          {(
            [
              ['groups', t.cupTabGroups],
              ['bracket', t.cupTabBracket],
              ['squads', t.cupTabSquads],
            ] as ['groups' | 'bracket' | 'squads', string][]
          ).map(([tabKey, label]) => (
            <button
              key={tabKey}
              type="button"
              onClick={() => setActiveTab(tabKey)}
              className={`rounded-lg px-3.5 py-2 text-xs font-extrabold transition-colors whitespace-nowrap cursor-pointer ${
                activeTab === tabKey
                  ? 'bg-amber-400 text-slate-950'
                  : 'border border-white/10 bg-slate-900/75 text-slate-300 hover:text-white'
              }`}
            >
              {label}
            </button>
          ))}
        </div>

        {/* Status Banner: Champion Trophy Ceremony or Elimination Notice */}
        {tournament.status === 'champion' && (
          <div className="mx-4 mt-4 sm:mx-6 rounded-xl border border-amber-400/55 bg-gradient-to-r from-amber-500/18 via-amber-400/10 to-emerald-500/15 p-4 sm:p-5 flex flex-col sm:flex-row items-center justify-between gap-4">
            <div className="flex items-center gap-4">
              <ChampionsCupTrophySvg won size={76} />
              <div>
                <div className="text-xs font-extrabold text-amber-300">
                  {getClubDisplayName(tournament.championClub)} ·{' '}
                  {tournament.format.toUpperCase()}
                </div>
                <h3 className="font-display text-xl sm:text-2xl font-extrabold text-white mt-0.5">
                  {t.cupChampionTitle}
                </h3>
                <p className="text-xs sm:text-sm text-slate-200 mt-1">
                  {t.cupChampionSub}
                </p>
              </div>
            </div>
            <TeamBadgeSvg kit={teamKit} size={56} className="shrink-0" />
          </div>
        )}

        {tournament.status === 'eliminated' && (
          <div className="mx-4 mt-4 sm:mx-6 rounded-xl border border-rose-400/40 bg-rose-500/10 px-4 py-3.5 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
            <div>
              <h3 className="font-display text-base font-extrabold text-rose-200">
                {t.cupEliminatedTitle} {getRoundLabel(tournament.currentRound)}
              </h3>
              <p className="text-xs text-slate-300 mt-0.5">
                {t.cupEliminatedSub}
                {tournament.championClub
                  ? ` · ${t.cupTrophyStage}: ${getClubDisplayName(tournament.championClub)}`
                  : ''}
              </p>
            </div>
            <button
              type="button"
              onClick={() => onNewTournament(tournament.format)}
              className="rounded-lg bg-amber-400 px-4 py-2 text-xs font-extrabold text-slate-950 hover:bg-amber-300 transition-colors cursor-pointer whitespace-nowrap shrink-0"
            >
              {t.cupNewTournamentBtn}
            </button>
          </div>
        )}

        {/* TAB 1: GROUP STAGE (4 GROUPS x 4 CLUBS + FIXTURES) */}
        {activeTab === 'groups' && (
          <div className="p-4 sm:p-6 grid grid-cols-1 lg:grid-cols-2 gap-4">
            {tournament.groups.map((grp) => {
              const standings = computeGroupStandings(tournament, grp.id);
              const groupMatches = tournament.matches.filter(
                (m) => m.round === 'group' && m.groupId === grp.id,
              );
              const isUserGroup = grp.id === 'A';
              return (
                <div
                  key={grp.id}
                  className={`rounded-xl border p-3.5 space-y-3 ${
                    isUserGroup
                      ? 'border-amber-400/45 bg-[#111b27]'
                      : 'border-white/12 bg-[#0a1119]'
                  }`}
                >
                  <div className="flex items-center justify-between">
                    <span className="font-display text-sm font-extrabold text-white">
                      {lang === 'ar' ? grp.nameAr : grp.name}
                    </span>
                    <span className="text-[10px] font-bold text-emerald-300">
                      Top 2 → QF
                    </span>
                  </div>

                  {/* Standings Table */}
                  <div className="overflow-x-auto">
                    <table className="w-full text-[11px] tabular-nums">
                      <thead>
                        <tr className="border-b border-white/10 text-slate-400 text-start">
                          <th className="py-1 px-1 text-start">#</th>
                          <th className="py-1 px-1 text-start">
                            {lang === 'ar' ? 'النادي' : 'Club'}
                          </th>
                          <th className="py-1 px-1 text-center">{t.cupColPlayed}</th>
                          <th className="py-1 px-1 text-center">{t.cupColWon}</th>
                          <th className="py-1 px-1 text-center">{t.cupColDrawn}</th>
                          <th className="py-1 px-1 text-center">{t.cupColLost}</th>
                          <th className="py-1 px-1 text-center">{t.cupColGd}</th>
                          <th className="py-1 px-1 text-center text-amber-300">
                            {t.cupColPts}
                          </th>
                        </tr>
                      </thead>
                      <tbody>
                        {standings.map((row, idx) => (
                          <tr
                            key={row.club.id}
                            className={`border-b border-white/5 ${
                              idx < 2 ? 'bg-emerald-500/8' : ''
                            }`}
                          >
                            <td className="py-1.5 px-1 font-bold text-slate-400">
                              <span
                                className={
                                  idx < 2 ? 'text-emerald-400' : 'text-slate-500'
                                }
                              >
                                {idx + 1}
                              </span>
                            </td>
                            <td className="py-1.5 px-1">
                              <div className="flex items-center gap-1.5 min-w-0">
                                {row.club.isUser ? (
                                  <TeamBadgeSvg
                                    kit={teamKit}
                                    size={15}
                                    className="shrink-0"
                                  />
                                ) : (
                                  <span
                                    className="flex h-3.5 w-3.5 shrink-0 items-center justify-center rounded-sm text-[7px] font-extrabold"
                                    style={{
                                      backgroundColor: row.club.primaryColor,
                                      color: row.club.secondaryColor,
                                    }}
                                  >
                                    {row.club.shortCode.slice(0, 1)}
                                  </span>
                                )}
                                <span
                                  className={`truncate font-bold ${
                                    row.club.isUser
                                      ? 'text-amber-300'
                                      : 'text-slate-100'
                                  }`}
                                >
                                  {getClubDisplayName(row.club)}
                                </span>
                              </div>
                            </td>
                            <td className="py-1.5 px-1 text-center text-slate-300">
                              {row.played}
                            </td>
                            <td className="py-1.5 px-1 text-center text-slate-300">
                              {row.won}
                            </td>
                            <td className="py-1.5 px-1 text-center text-slate-400">
                              {row.drawn}
                            </td>
                            <td className="py-1.5 px-1 text-center text-slate-400">
                              {row.lost}
                            </td>
                            <td className="py-1.5 px-1 text-center text-slate-300">
                              {row.gd > 0 ? `+${row.gd}` : row.gd}
                            </td>
                            <td className="py-1.5 px-1 text-center font-extrabold text-white">
                              {row.pts}
                            </td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>

                  {/* Group Fixtures */}
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                    {groupMatches.map(renderMatchCard)}
                  </div>
                </div>
              );
            })}
          </div>
        )}

        {/* TAB 2: 4-COLUMN KNOCKOUT BRACKET GRID */}
        {activeTab === 'bracket' && (
          <div className="p-4 sm:p-6 overflow-x-auto">
            <div className="grid grid-cols-1 md:grid-cols-4 gap-4 min-w-[680px]">
              {/* Quarter-Finals */}
              <div className="flex flex-col gap-3">
                <div className="text-xs font-bold text-slate-400 pb-1 border-b border-white/10">
                  {t.cupRoundQf}
                </div>
                <div className="flex flex-col gap-3">
                  {qfMatches.map(renderMatchCard)}
                </div>
              </div>

              {/* Semi-Finals */}
              <div className="flex flex-col">
                <div className="text-xs font-bold text-slate-400 pb-1 border-b border-white/10 mb-3">
                  {t.cupRoundSf}
                </div>
                <div className="flex-1 flex flex-col justify-around gap-4 py-4">
                  {sfMatches.map(renderMatchCard)}
                </div>
              </div>

              {/* Grand Final */}
              <div className="flex flex-col">
                <div className="text-xs font-bold text-amber-300 pb-1 border-b border-amber-400/30 mb-3">
                  {t.cupRoundFinal}
                </div>
                <div className="flex-1 flex flex-col justify-center">
                  {finalMatch && renderMatchCard(finalMatch)}
                </div>
              </div>

              {/* Championship Trophy Column */}
              <div className="flex flex-col">
                <div className="text-xs font-bold text-amber-300 pb-1 border-b border-amber-400/30 mb-3">
                  {t.cupTrophyStage}
                </div>
                <div className="flex-1 flex flex-col items-center justify-center rounded-xl border border-white/12 bg-[#0a1017] p-4 text-center">
                  <ChampionsCupTrophySvg
                    won={tournament.championClub !== null}
                    size={84}
                  />
                  {tournament.championClub ? (
                    <div className="mt-3 flex flex-col items-center gap-1.5">
                      {tournament.championClub.isUser ? (
                        <TeamBadgeSvg kit={teamKit} size={32} />
                      ) : (
                        <span
                          className="flex h-7 w-7 items-center justify-center rounded-md border border-white/25 text-xs font-extrabold"
                          style={{
                            backgroundColor:
                              tournament.championClub.primaryColor,
                            color: tournament.championClub.secondaryColor,
                          }}
                        >
                          {tournament.championClub.shortCode}
                        </span>
                      )}
                      <div className="font-display text-sm font-extrabold text-amber-300">
                        {getClubDisplayName(tournament.championClub)}
                      </div>
                    </div>
                  ) : (
                    <div className="mt-3 text-xs font-semibold text-slate-400">
                      {t.cupRoundFinal}
                    </div>
                  )}
                </div>
              </div>
            </div>
          </div>
        )}

        {/* TAB 3: ALL 16 CLUBS & NAMED 5-PLAYER ROSTERS */}
        {activeTab === 'squads' && (
          <div className="p-4 sm:p-6 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
            {tournament.clubs.map((club) => (
              <div
                key={club.id}
                className={`rounded-xl border p-3 space-y-2 ${
                  club.isUser
                    ? 'border-amber-400/50 bg-[#121d2b]'
                    : 'border-white/12 bg-[#0a1119]'
                }`}
              >
                <div className="flex items-center justify-between gap-2 border-b border-white/10 pb-2">
                  <div className="flex items-center gap-2 min-w-0">
                    {club.isUser ? (
                      <TeamBadgeSvg kit={teamKit} size={22} className="shrink-0" />
                    ) : (
                      <span
                        className="flex h-6 w-6 shrink-0 items-center justify-center rounded border border-white/25 text-[9px] font-extrabold"
                        style={{
                          backgroundColor: club.primaryColor,
                          color: club.secondaryColor,
                        }}
                      >
                        {club.shortCode}
                      </span>
                    )}
                    <div className="truncate font-display text-xs font-extrabold text-white">
                      {getClubDisplayName(club)}
                    </div>
                  </div>
                  <span className="rounded bg-white/10 px-1.5 py-0.5 text-[10px] font-extrabold text-amber-300 tabular-nums shrink-0">
                    {club.rating}
                  </span>
                </div>

                <div className="space-y-1">
                  <div className="flex items-center gap-1 text-[10px] font-bold text-slate-400">
                    <Users className="h-3 w-3" />
                    <span>{t.cupRosterTitle}</span>
                  </div>
                  {club.roster.map((player) => (
                    <div
                      key={`${club.id}-${player.number}-${player.name}`}
                      className="flex items-center justify-between gap-2 text-[11px]"
                    >
                      <span className="truncate text-slate-200">
                        <span className="text-amber-300 font-bold tabular-nums">
                          #{player.number}
                        </span>{' '}
                        {lang === 'ar' ? player.nameAr : player.name}
                      </span>
                      <span className="text-[9px] font-bold uppercase text-slate-400 shrink-0">
                        {player.role}
                      </span>
                    </div>
                  ))}
                </div>
              </div>
            ))}
          </div>
        )}

        {/* Footer Primary CTA */}
        <div className="flex flex-wrap items-center justify-between gap-3 border-t border-white/10 bg-[#0a1017] px-4 py-3.5 sm:px-6">
          <button
            type="button"
            onClick={onClose}
            className="rounded-lg border border-white/15 bg-slate-800 px-4 py-2.5 text-xs sm:text-sm font-bold text-slate-200 hover:bg-slate-700 transition-colors cursor-pointer"
          >
            {t.cupClose}
          </button>

          {activeMatch && activeOpponent ? (
            <button
              type="button"
              onClick={() => onPlayMatch(activeMatch)}
              className="flex items-center gap-2 rounded-lg bg-emerald-500 px-6 py-2.5 text-sm font-extrabold text-slate-950 hover:bg-emerald-400 transition-colors cursor-pointer shadow-lg whitespace-nowrap"
            >
              <Play className="h-4 w-4 fill-current" />
              <span>
                {t.cupNextMatchBtn}: {getRoundLabel(activeMatch.round)} vs{' '}
                {getClubDisplayName(activeOpponent)}
              </span>
            </button>
          ) : (
            <button
              type="button"
              onClick={() => onNewTournament(tournament.format)}
              className="flex items-center gap-2 rounded-lg bg-amber-400 px-6 py-2.5 text-sm font-extrabold text-slate-950 hover:bg-amber-300 transition-colors cursor-pointer shadow-lg whitespace-nowrap"
            >
              <Trophy className="h-4 w-4" />
              <span>{t.cupNewTournamentBtn}</span>
            </button>
          )}
        </div>
      </div>
    </div>
  );
}
