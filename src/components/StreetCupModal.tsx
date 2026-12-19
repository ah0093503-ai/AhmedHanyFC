import { Play, RotateCcw, Trophy, Users, X } from 'lucide-react';
import { useEffect, useState } from 'react';
import { COPY } from '../game/i18n';
import {
  getActiveUserStreetMatch,
  getStreetGroupStandings,
  getStreetRoundLabel,
  STREET_BALLERS_ROSTER,
} from '../game/streetTournament';
import {
  AHMED_PHOTO_URL,
  Language,
  StreetBaller,
  StreetCupMatch,
  StreetCupState,
} from '../game/types';

interface StreetCupModalProps {
  open: boolean;
  lang: Language;
  streetCup: StreetCupState;
  onClose: () => void;
  onNewStreetCup: () => void;
  onPlayMatch: (match: StreetCupMatch) => void;
}

export function StreetCupModal({
  open,
  lang,
  streetCup,
  onClose,
  onNewStreetCup,
  onPlayMatch,
}: StreetCupModalProps) {
  const [activeTab, setActiveTab] = useState<'groups' | 'bracket' | 'roster'>(
    streetCup.currentRound === 'group' ? 'groups' : 'bracket',
  );

  useEffect(() => {
    if (open) {
      setActiveTab(streetCup.currentRound === 'group' ? 'groups' : 'bracket');
    }
  }, [open, streetCup.currentRound]);

  if (!open) return null;

  const t = COPY[lang];
  const isRtl = lang === 'ar';
  const activeMatch = getActiveUserStreetMatch(streetCup);

  const qfMatches = streetCup.matches.filter((m) => m.round === 'qf');
  const sfMatches = streetCup.matches.filter((m) => m.round === 'sf');
  const finalMatch = streetCup.matches.find((m) => m.round === 'final') ?? null;
  const roster =
    streetCup.ballers.length > 0 ? streetCup.ballers : STREET_BALLERS_ROSTER;

  const isUserBaller = (b: StreetBaller | null | undefined) =>
    Boolean(b && (b.isUser || b.id === 'ahmed'));

  const getBallerLabel = (b: StreetBaller | null | undefined) => {
    if (!b) return 'TBD';
    return lang === 'ar' ? b.nameAr : b.name;
  };

  const renderBallerAvatar = (
    b: StreetBaller | null | undefined,
    sizeClass = 'h-7 w-7',
  ) => {
    if (!b) {
      return (
        <div
          className={`${sizeClass} rounded-full border border-white/15 bg-slate-800 flex items-center justify-center text-[10px] font-bold text-slate-400 shrink-0`}
        >
          ?
        </div>
      );
    }
    if (b.photoUrl || b.id === 'ahmed') {
      return (
        <img
          src={b.photoUrl ?? AHMED_PHOTO_URL}
          alt={b.name}
          referrerPolicy="no-referrer"
          className={`${sizeClass} rounded-full border-2 border-amber-400 object-cover object-top shrink-0`}
        />
      );
    }
    return (
      <div
        className={`${sizeClass} rounded-full border border-white/25 flex items-center justify-center text-[10px] font-extrabold text-white shrink-0 tabular-nums`}
        style={{ backgroundColor: b.jerseyColor }}
      >
        #{b.number}
      </div>
    );
  };

  const renderKnockoutCard = (m: StreetCupMatch) => {
    const home = m.homeBaller;
    const away = m.awayBaller;
    const hasBoth = home !== null && away !== null;
    const isUserMatch = isUserBaller(home) || isUserBaller(away);
    const played = m.homeScore !== null && m.awayScore !== null;
    const isActive = activeMatch?.id === m.id;
    const homeWon = played && home !== null && m.winnerId === home.id;
    const awayWon = played && away !== null && m.winnerId === away.id;

    return (
      <div
        key={m.id}
        className={`rounded-lg border p-2.5 transition-colors ${
          isActive
            ? 'border-amber-400 bg-amber-500/12'
            : isUserMatch
              ? 'border-emerald-400/40 bg-slate-900/95'
              : 'border-white/10 bg-[#0b121b]'
        }`}
      >
        <div className="flex items-center justify-between gap-2 py-1">
          <div className="flex items-center gap-2 min-w-0">
            {renderBallerAvatar(home, 'h-6 w-6')}
            <span
              className={`truncate text-xs font-bold ${
                isUserBaller(home)
                  ? 'text-amber-300'
                  : homeWon
                    ? 'text-emerald-300'
                    : 'text-slate-100'
              }`}
            >
              {getBallerLabel(home)}
            </span>
          </div>
          <span className="font-display text-sm font-extrabold text-white tabular-nums shrink-0">
            {played ? m.homeScore : '-'}
          </span>
        </div>

        <div className="my-0.5 h-px bg-white/8" />

        <div className="flex items-center justify-between gap-2 py-1">
          <div className="flex items-center gap-2 min-w-0">
            {renderBallerAvatar(away, 'h-6 w-6')}
            <span
              className={`truncate text-xs font-bold ${
                isUserBaller(away)
                  ? 'text-amber-300'
                  : awayWon
                    ? 'text-emerald-300'
                    : 'text-slate-100'
              }`}
            >
              {getBallerLabel(away)}
            </span>
          </div>
          <span className="font-display text-sm font-extrabold text-white tabular-nums shrink-0">
            {played ? m.awayScore : '-'}
          </span>
        </div>

        {isActive && hasBoth && (
          <button
            type="button"
            onClick={() => onPlayMatch(m)}
            className="mt-2 w-full min-h-[38px] flex items-center justify-center gap-1.5 rounded-md bg-amber-400 px-3 py-1.5 text-xs font-extrabold text-slate-950 hover:bg-amber-300 transition-colors cursor-pointer"
          >
            <Play className="h-3.5 w-3.5 fill-current" />
            <span>{t.streetCupNextMatchBtn}</span>
          </button>
        )}
      </div>
    );
  };

  return (
    <div
      dir={isRtl ? 'rtl' : 'ltr'}
      className="fixed inset-0 z-30 flex items-center justify-center bg-black/80 p-3 sm:p-5 overflow-y-auto"
    >
      <div className="w-full max-w-5xl max-h-[92%] overflow-y-auto overscroll-contain rounded-xl border border-amber-400/30 bg-[#0d1622] shadow-2xl">
        {/* Header */}
        <div className="flex items-center justify-between gap-3 border-b border-white/10 px-4 py-3.5 sm:px-6">
          <div className="flex items-center gap-3 min-w-0">
            <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-lg border border-amber-400/50 bg-amber-500/15">
              <Trophy className="h-5 w-5 text-amber-300" />
            </div>
            <div className="min-w-0">
              <h2 className="font-display text-base sm:text-xl font-extrabold text-white truncate">
                {t.streetCupStudioTitle}
              </h2>
              <p className="text-[11px] sm:text-xs text-slate-400 truncate">
                {t.streetCupSubtitle}
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label={t.cupClose}
            className="flex h-10 w-10 shrink-0 items-center justify-center rounded-lg border border-white/12 bg-slate-900 text-slate-300 hover:bg-slate-800 hover:text-white transition-colors cursor-pointer"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        {/* Status Banner */}
        {streetCup.status === 'champion' ? (
          <div className="mx-4 mt-3 sm:mx-6 rounded-lg border border-amber-400/60 bg-amber-500/15 px-4 py-3 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
            <div>
              <div className="font-display text-sm sm:text-base font-extrabold text-amber-300">
                {t.streetCupChampionTitle}
              </div>
              <p className="text-xs text-amber-100/90 mt-0.5">
                {t.streetCupChampionSub}
              </p>
            </div>
            <button
              type="button"
              onClick={onNewStreetCup}
              className="inline-flex items-center justify-center gap-1.5 min-h-[42px] rounded-lg bg-amber-400 px-4 py-2 text-xs font-extrabold text-slate-950 hover:bg-amber-300 transition-colors cursor-pointer shrink-0"
            >
              <RotateCcw className="h-3.5 w-3.5" />
              <span>{t.streetCupNewTournamentBtn}</span>
            </button>
          </div>
        ) : streetCup.status === 'eliminated' ? (
          <div className="mx-4 mt-3 sm:mx-6 rounded-lg border border-rose-400/50 bg-rose-500/12 px-4 py-3 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
            <div>
              <div className="font-display text-sm sm:text-base font-extrabold text-rose-300">
                {t.streetCupEliminatedTitle}{' '}
                {getStreetRoundLabel(streetCup.currentRound, lang)}
              </div>
              <p className="text-xs text-rose-100/85 mt-0.5">
                {t.streetCupEliminatedSub}
              </p>
            </div>
            <button
              type="button"
              onClick={onNewStreetCup}
              className="inline-flex items-center justify-center gap-1.5 min-h-[42px] rounded-lg bg-rose-500 px-4 py-2 text-xs font-extrabold text-white hover:bg-rose-400 transition-colors cursor-pointer shrink-0"
            >
              <RotateCcw className="h-3.5 w-3.5" />
              <span>{t.streetCupNewTournamentBtn}</span>
            </button>
          </div>
        ) : null}

        {/* Action Strip + Tabs */}
        <div className="flex flex-wrap items-center justify-between gap-3 border-b border-white/10 bg-[#0a111a] px-4 py-2.5 sm:px-6 mt-3">
          <div className="flex items-center gap-1.5">
            {(
              [
                ['groups', t.cupTabGroups],
                ['bracket', t.cupTabBracket],
                ['roster', t.streetCupTabRoster],
              ] as const
            ).map(([tabKey, label]) => (
              <button
                key={tabKey}
                type="button"
                onClick={() => setActiveTab(tabKey)}
                className={`min-h-[38px] rounded-lg border px-3 py-1.5 text-xs font-bold transition-colors cursor-pointer ${
                  activeTab === tabKey
                    ? 'border-amber-400 bg-amber-400 text-slate-950'
                    : 'border-white/10 bg-slate-900 text-slate-300 hover:text-white'
                }`}
              >
                {label}
              </button>
            ))}
          </div>

          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={onNewStreetCup}
              className="inline-flex items-center gap-1.5 min-h-[38px] rounded-lg border border-white/15 bg-slate-900 px-3 py-1.5 text-xs font-bold text-slate-200 hover:bg-slate-800 transition-colors cursor-pointer"
            >
              <RotateCcw className="h-3.5 w-3.5" />
              <span>{t.streetCupNewTournamentBtn}</span>
            </button>
            {activeMatch && (
              <button
                type="button"
                onClick={() => onPlayMatch(activeMatch)}
                className="inline-flex items-center gap-1.5 min-h-[40px] rounded-lg bg-emerald-500 px-4 py-1.5 text-xs font-extrabold text-slate-950 hover:bg-emerald-400 transition-colors cursor-pointer"
              >
                <Play className="h-3.5 w-3.5 fill-current" />
                <span>{t.streetCupNextMatchBtn}</span>
              </button>
            )}
          </div>
        </div>

        {/* Body Content */}
        <div className="p-4 sm:p-6">
          {activeTab === 'groups' && (
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {streetCup.groups.map((grp) => {
                const rows = getStreetGroupStandings(streetCup, grp.id);
                const grpMatches = streetCup.matches.filter(
                  (m) =>
                    m.round === 'group' &&
                    m.groupId === grp.id &&
                    (isUserBaller(m.homeBaller) || isUserBaller(m.awayBaller)),
                );
                return (
                  <div
                    key={grp.id}
                    className="rounded-xl border border-white/12 bg-[#0a1018] p-3.5 space-y-3"
                  >
                    <div className="flex items-center justify-between">
                      <span className="font-display text-sm font-extrabold text-amber-300">
                        {lang === 'ar' ? grp.nameAr : grp.name}
                      </span>
                      <span className="text-[11px] font-semibold text-slate-400">
                        {t.cupRoundGroup}
                      </span>
                    </div>

                    <table className="w-full text-xs tabular-nums">
                      <thead>
                        <tr className="border-b border-white/10 text-slate-400">
                          <th className="py-1.5 text-start font-semibold">#</th>
                          <th className="py-1.5 text-center font-semibold">
                            {t.cupColPlayed}
                          </th>
                          <th className="py-1.5 text-center font-semibold">
                            {t.cupColWon}
                          </th>
                          <th className="py-1.5 text-center font-semibold">
                            {t.cupColGd}
                          </th>
                          <th className="py-1.5 text-end font-semibold text-amber-300">
                            {t.cupColPts}
                          </th>
                        </tr>
                      </thead>
                      <tbody>
                        {rows.map((row, idx) => {
                          const isTop2 = idx < 2;
                          const isUser = isUserBaller(row.baller);
                          return (
                            <tr
                              key={row.baller.id}
                              className={`border-b border-white/5 ${
                                isUser ? 'bg-amber-500/10' : ''
                              }`}
                            >
                              <td className="py-2 pe-2">
                                <div className="flex items-center gap-2 min-w-0">
                                  <span
                                    className={`w-4 text-[11px] font-extrabold ${
                                      isTop2
                                        ? 'text-emerald-400'
                                        : 'text-slate-500'
                                    }`}
                                  >
                                    {idx + 1}
                                  </span>
                                  {renderBallerAvatar(row.baller, 'h-6 w-6')}
                                  <span
                                    className={`truncate font-bold ${
                                      isUser
                                        ? 'text-amber-300'
                                        : 'text-slate-100'
                                    }`}
                                  >
                                    {lang === 'ar'
                                      ? row.baller.nameAr
                                      : row.baller.name}
                                  </span>
                                </div>
                              </td>
                              <td className="py-2 text-center text-slate-300">
                                {row.played}
                              </td>
                              <td className="py-2 text-center text-slate-300">
                                {row.won}
                              </td>
                              <td className="py-2 text-center text-slate-300">
                                {row.gd > 0 ? `+${row.gd}` : row.gd}
                              </td>
                              <td className="py-2 text-end font-extrabold text-white">
                                {row.pts}
                              </td>
                            </tr>
                          );
                        })}
                      </tbody>
                    </table>

                    {grpMatches.length > 0 && (
                      <div className="space-y-1.5 pt-1 border-t border-white/10">
                        {grpMatches.map((m) => {
                          const played =
                            m.homeScore !== null && m.awayScore !== null;
                          const isNext = activeMatch?.id === m.id;
                          return (
                            <div
                              key={m.id}
                              className={`flex items-center justify-between gap-2 rounded-lg border px-2.5 py-2 text-xs ${
                                isNext
                                  ? 'border-amber-400/70 bg-amber-500/12'
                                  : 'border-white/8 bg-slate-900/60'
                              }`}
                            >
                              <span className="font-bold text-slate-200 truncate">
                                {getBallerLabel(m.homeBaller)} vs{' '}
                                {getBallerLabel(m.awayBaller)}
                              </span>
                              {played ? (
                                <span className="font-display font-extrabold text-emerald-300 tabular-nums shrink-0">
                                  {m.homeScore} - {m.awayScore}
                                </span>
                              ) : isNext ? (
                                <button
                                  type="button"
                                  onClick={() => onPlayMatch(m)}
                                  className="inline-flex items-center gap-1 rounded bg-amber-400 px-2.5 py-1 text-[11px] font-extrabold text-slate-950 hover:bg-amber-300 cursor-pointer shrink-0"
                                >
                                  <Play className="h-3 w-3 fill-current" />
                                  <span>{t.startMatch}</span>
                                </button>
                              ) : (
                                <span className="text-[11px] text-slate-500 shrink-0">
                                  —
                                </span>
                              )}
                            </div>
                          );
                        })}
                      </div>
                    )}
                  </div>
                );
              })}
            </div>
          )}

          {activeTab === 'bracket' && (
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              <div className="space-y-2.5">
                <div className="text-xs font-extrabold text-sky-300">
                  {t.cupRoundQf}
                </div>
                {qfMatches.map(renderKnockoutCard)}
              </div>
              <div className="space-y-2.5">
                <div className="text-xs font-extrabold text-emerald-300">
                  {t.cupRoundSf}
                </div>
                {sfMatches.map(renderKnockoutCard)}
              </div>
              <div className="space-y-2.5">
                <div className="text-xs font-extrabold text-amber-300">
                  {t.cupRoundFinal}
                </div>
                {finalMatch && renderKnockoutCard(finalMatch)}
              </div>
            </div>
          )}

          {activeTab === 'roster' && (
            <div>
              <div className="flex items-center gap-2 mb-3">
                <Users className="h-4 w-4 text-amber-300" />
                <span className="text-xs font-extrabold text-slate-200">
                  {t.streetCupRosterTitle}
                </span>
              </div>
              <div className="grid grid-cols-2 sm:grid-cols-4 gap-2.5">
                {roster.map((baller) => (
                  <div
                    key={baller.id}
                    className={`flex items-center gap-2.5 rounded-lg border p-2.5 ${
                      isUserBaller(baller)
                        ? 'border-amber-400/60 bg-amber-500/12'
                        : 'border-white/10 bg-[#0a1018]'
                    }`}
                  >
                    {renderBallerAvatar(baller, 'h-9 w-9')}
                    <div className="min-w-0">
                      <div className="truncate text-xs font-extrabold text-white">
                        {lang === 'ar' ? baller.nameAr : baller.name}
                      </div>
                      <div className="text-[11px] font-bold text-amber-300 tabular-nums">
                        #{baller.number}
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
