import { Award, BarChart3, RotateCcw, Trophy, X } from 'lucide-react';
import { useState } from 'react';
import { COPY } from '../game/i18n';
import {
  Language,
  PlayerCareerStat,
  PlayerMatchStat,
} from '../game/types';

interface PlayerStatsModalProps {
  open: boolean;
  lang: Language;
  matchStats: PlayerMatchStat[];
  careerStats: PlayerCareerStat[];
  onClose: () => void;
  onResetCareer: () => void;
}

function getInitials(name: string): string {
  const parts = name.trim().split(/\s+/);
  if (parts.length >= 2) {
    return `${parts[0][0] ?? ''}${parts[1][0] ?? ''}`.toUpperCase();
  }
  return (name.slice(0, 2) || 'FC').toUpperCase();
}

function ratingColor(rating: number): string {
  if (rating >= 8.2) return 'border-emerald-400/50 bg-emerald-500/20 text-emerald-300';
  if (rating >= 7.0) return 'border-amber-400/50 bg-amber-500/20 text-amber-300';
  return 'border-white/15 bg-slate-800 text-slate-200';
}

export function PlayerStatsModal({
  open,
  lang,
  matchStats,
  careerStats,
  onClose,
  onResetCareer,
}: PlayerStatsModalProps) {
  const [tab, setTab] = useState<'match' | 'career'>('match');
  const [failedPhotos, setFailedPhotos] = useState<Record<string, boolean>>({});

  if (!open) return null;

  const t = COPY[lang];
  const isRtl = lang === 'ar';

  const markPhotoFailed = (url: string) => {
    setFailedPhotos((prev) => (prev[url] ? prev : { ...prev, [url]: true }));
  };

  const sortedMatchStats = [...matchStats].sort((a, b) => {
    if (b.rating !== a.rating) return b.rating - a.rating;
    if (b.goals !== a.goals) return b.goals - a.goals;
    return b.assists - a.assists;
  });

  const mvpPlayer = sortedMatchStats[0] ?? null;

  const sortedCareerStats = [...careerStats].sort((a, b) => {
    const scoreA = a.goals * 3 + a.assists * 2 + a.mvpCount * 2 + a.saves * 0.5;
    const scoreB = b.goals * 3 + b.assists * 2 + b.mvpCount * 2 + b.saves * 0.5;
    if (scoreB !== scoreA) return scoreB - scoreA;
    const avgA = a.matches > 0 ? a.ratingSum / a.matches : 0;
    const avgB = b.matches > 0 ? b.ratingSum / b.matches : 0;
    return avgB - avgA;
  });

  return (
    <div
      dir={isRtl ? 'rtl' : 'ltr'}
      className="fixed inset-0 z-40 flex items-center justify-center bg-black/80 p-3 sm:p-4"
    >
      <div className="w-full max-w-4xl max-h-[92%] flex flex-col overflow-hidden rounded-xl border border-white/15 bg-[#0d151e] shadow-2xl">
        {/* Header */}
        <div className="flex items-center justify-between border-b border-white/10 px-4 py-3.5 sm:px-6">
          <div className="flex items-center gap-2.5">
            <div className="flex h-9 w-9 items-center justify-center rounded-lg border border-amber-400/40 bg-amber-500/15 text-amber-300 shrink-0">
              <BarChart3 className="h-5 w-5" />
            </div>
            <div>
              <h2 className="font-display text-base sm:text-lg font-extrabold text-white">
                {t.playerStatsTitle}
              </h2>
              <p className="text-[11px] text-slate-400">{t.clubName}</p>
            </div>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label={t.controlsClose}
            className="flex h-8 w-8 items-center justify-center rounded-lg border border-white/10 bg-slate-900 text-slate-300 hover:bg-slate-800 hover:text-white cursor-pointer"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        {/* Tabs */}
        <div className="flex items-center justify-between gap-2 border-b border-white/10 bg-[#0a1119] px-4 py-2.5 sm:px-6">
          <div className="flex items-center gap-1.5">
            <button
              type="button"
              onClick={() => setTab('match')}
              className={`rounded-md px-3 py-1.5 text-xs font-bold transition-colors cursor-pointer ${
                tab === 'match'
                  ? 'bg-emerald-500 text-slate-950'
                  : 'border border-white/10 bg-slate-900 text-slate-300 hover:text-white'
              }`}
            >
              {t.statsTabMatch}
            </button>
            <button
              type="button"
              onClick={() => setTab('career')}
              className={`rounded-md px-3 py-1.5 text-xs font-bold transition-colors cursor-pointer ${
                tab === 'career'
                  ? 'bg-amber-400 text-slate-950'
                  : 'border border-white/10 bg-slate-900 text-slate-300 hover:text-white'
              }`}
            >
              {t.statsTabCareer}
            </button>
          </div>

          {tab === 'career' && sortedCareerStats.length > 0 && (
            <button
              type="button"
              onClick={onResetCareer}
              className="flex items-center gap-1 rounded-md border border-rose-400/35 bg-rose-500/12 px-2.5 py-1 text-[11px] font-bold text-rose-200 hover:bg-rose-500/22 cursor-pointer"
            >
              <RotateCcw className="h-3 w-3" />
              <span>{t.statsResetCareer}</span>
            </button>
          )}
        </div>

        {/* Body */}
        <div className="flex-1 overflow-y-auto p-4 sm:p-6">
          {tab === 'match' ? (
            sortedMatchStats.length === 0 ? (
              <div className="flex flex-col items-center justify-center rounded-xl border border-white/10 bg-[#091017] py-12 px-4 text-center">
                <Trophy className="h-10 w-10 text-slate-500 mb-3" />
                <p className="text-sm font-semibold text-slate-300 max-w-sm">
                  {t.statsNoMatchYet}
                </p>
              </div>
            ) : (
              <div className="space-y-4">
                {/* Man of the Match Banner */}
                {mvpPlayer && (
                  <div className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-amber-400/40 bg-amber-500/10 px-4 py-3">
                    <div className="flex items-center gap-3">
                      <div className="h-12 w-12 overflow-hidden rounded-full border-2 border-amber-400 bg-slate-800 shrink-0">
                        {mvpPlayer.photoUrl &&
                        !failedPhotos[mvpPlayer.photoUrl] ? (
                          <img
                            src={mvpPlayer.photoUrl}
                            alt={mvpPlayer.name}
                            referrerPolicy="no-referrer"
                            onError={() =>
                              markPhotoFailed(mvpPlayer.photoUrl!)
                            }
                            className="h-full w-full object-cover object-top"
                          />
                        ) : (
                          <div className="flex h-full w-full items-center justify-center bg-amber-600 text-xs font-extrabold text-slate-950">
                            {getInitials(mvpPlayer.name)}
                          </div>
                        )}
                      </div>
                      <div>
                        <div className="flex items-center gap-1.5 text-[11px] font-extrabold text-amber-300">
                          <Award className="h-3.5 w-3.5" />
                          <span>{t.manOfTheMatch}</span>
                        </div>
                        <div className="font-display text-base font-extrabold text-white">
                          {mvpPlayer.name}{' '}
                          <span className="text-xs text-slate-300">
                            #{mvpPlayer.number}
                          </span>
                        </div>
                      </div>
                    </div>

                    <div className="flex items-center gap-3 tabular-nums">
                      <div className="text-center">
                        <div className="text-[10px] text-slate-400">
                          {t.statGoals}
                        </div>
                        <div className="font-display text-base font-extrabold text-white">
                          {mvpPlayer.goals}
                        </div>
                      </div>
                      <div className="text-center">
                        <div className="text-[10px] text-slate-400">
                          {t.statAssists}
                        </div>
                        <div className="font-display text-base font-extrabold text-white">
                          {mvpPlayer.assists}
                        </div>
                      </div>
                      <div className="text-center">
                        <div className="text-[10px] text-slate-400">
                          {t.statShots}
                        </div>
                        <div className="font-display text-base font-extrabold text-white">
                          {mvpPlayer.shots}
                        </div>
                      </div>
                      <div className="rounded-lg border border-amber-400/60 bg-amber-400 px-3 py-1.5 text-center text-slate-950">
                        <div className="text-[9px] font-bold uppercase">
                          {t.statRating}
                        </div>
                        <div className="font-display text-lg font-extrabold leading-none">
                          {mvpPlayer.rating.toFixed(1)}
                        </div>
                      </div>
                    </div>
                  </div>
                )}

                {/* Per-Player Match Table */}
                <div className="overflow-x-auto rounded-xl border border-white/10 bg-[#091017]">
                  <table className="w-full min-w-[620px] text-xs">
                    <thead>
                      <tr className="border-b border-white/10 bg-slate-900/80 text-slate-400">
                        <th className="px-3 py-2.5 text-start font-bold">
                          {t.statPlayer}
                        </th>
                        <th className="px-2 py-2.5 text-center font-bold">
                          {t.statGoals}
                        </th>
                        <th className="px-2 py-2.5 text-center font-bold">
                          {t.statAssists}
                        </th>
                        <th className="px-2 py-2.5 text-center font-bold">
                          {t.statShots}
                        </th>
                        <th className="px-2 py-2.5 text-center font-bold">
                          {t.statPasses}
                        </th>
                        <th className="px-2 py-2.5 text-center font-bold">
                          {t.statTackles}
                        </th>
                        <th className="px-2 py-2.5 text-center font-bold">
                          {t.statSaves}
                        </th>
                        <th className="px-3 py-2.5 text-center font-bold">
                          {t.statRating}
                        </th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-white/5 tabular-nums">
                      {sortedMatchStats.map((p, idx) => {
                        const isMvp = idx === 0;
                        const photoOk =
                          Boolean(p.photoUrl) && !failedPhotos[p.photoUrl!];
                        return (
                          <tr
                            key={p.id}
                            className={
                              p.team === 'home'
                                ? 'bg-red-950/12 hover:bg-red-950/20'
                                : 'bg-slate-900/20 hover:bg-slate-800/35'
                            }
                          >
                            <td className="px-3 py-2.5">
                              <div className="flex items-center gap-2.5">
                                <div
                                  className={`h-8 w-8 overflow-hidden rounded-full border shrink-0 bg-slate-800 ${
                                    p.team === 'home'
                                      ? 'border-red-400'
                                      : 'border-slate-300'
                                  }`}
                                >
                                  {photoOk ? (
                                    <img
                                      src={p.photoUrl!}
                                      alt={p.name}
                                      referrerPolicy="no-referrer"
                                      onError={() =>
                                        markPhotoFailed(p.photoUrl!)
                                      }
                                      className="h-full w-full object-cover object-top"
                                    />
                                  ) : (
                                    <div
                                      className={`flex h-full w-full items-center justify-center text-[10px] font-extrabold ${
                                        p.team === 'home'
                                          ? 'bg-red-700 text-white'
                                          : 'bg-slate-200 text-slate-900'
                                      }`}
                                    >
                                      #{p.number}
                                    </div>
                                  )}
                                </div>
                                <div className="min-w-0">
                                  <div className="flex items-center gap-1.5 font-bold text-white truncate">
                                    <span>{p.name}</span>
                                    {isMvp && (
                                      <Award className="h-3.5 w-3.5 text-amber-400 shrink-0" />
                                    )}
                                  </div>
                                  <div className="flex items-center gap-1.5 text-[10px]">
                                    <span
                                      className={`font-bold ${
                                        p.team === 'home'
                                          ? 'text-red-400'
                                          : 'text-slate-300'
                                      }`}
                                    >
                                      {p.team === 'home'
                                        ? t.homeTeam
                                        : t.awayTeam}
                                    </span>
                                    <span className="text-slate-500">·</span>
                                    <span className="text-slate-400 uppercase">
                                      #{p.number} {p.role}
                                    </span>
                                  </div>
                                </div>
                              </div>
                            </td>
                            <td className="px-2 py-2.5 text-center font-bold text-white">
                              {p.goals}
                            </td>
                            <td className="px-2 py-2.5 text-center font-semibold text-sky-300">
                              {p.assists}
                            </td>
                            <td className="px-2 py-2.5 text-center text-slate-200">
                              {p.shots}
                            </td>
                            <td className="px-2 py-2.5 text-center text-slate-200">
                              {p.passes}
                            </td>
                            <td className="px-2 py-2.5 text-center text-slate-200">
                              {p.tackles}
                            </td>
                            <td className="px-2 py-2.5 text-center text-emerald-300 font-semibold">
                              {p.saves}
                            </td>
                            <td className="px-3 py-2.5 text-center">
                              <span
                                className={`inline-block rounded border px-2 py-0.5 font-display text-xs font-extrabold ${ratingColor(p.rating)}`}
                              >
                                {p.rating.toFixed(1)}
                              </span>
                            </td>
                          </tr>
                        );
                      })}
                    </tbody>
                  </table>
                </div>
              </div>
            )
          ) : sortedCareerStats.length === 0 ? (
            <div className="flex flex-col items-center justify-center rounded-xl border border-white/10 bg-[#091017] py-12 px-4 text-center">
              <BarChart3 className="h-10 w-10 text-slate-500 mb-3" />
              <p className="text-sm font-semibold text-slate-300 max-w-sm">
                {t.statsNoMatchYet}
              </p>
            </div>
          ) : (
            <div className="overflow-x-auto rounded-xl border border-white/10 bg-[#091017]">
              <table className="w-full min-w-[660px] text-xs">
                <thead>
                  <tr className="border-b border-white/10 bg-slate-900/80 text-slate-400">
                    <th className="px-3 py-2.5 text-start font-bold">
                      {t.statPlayer}
                    </th>
                    <th className="px-2 py-2.5 text-center font-bold">
                      {t.statMatches}
                    </th>
                    <th className="px-2 py-2.5 text-center font-bold">
                      {t.statGoals}
                    </th>
                    <th className="px-2 py-2.5 text-center font-bold">
                      {t.statAssists}
                    </th>
                    <th className="px-2 py-2.5 text-center font-bold">
                      {t.statShots}
                    </th>
                    <th className="px-2 py-2.5 text-center font-bold">
                      {t.statPasses}
                    </th>
                    <th className="px-2 py-2.5 text-center font-bold">
                      {t.statTackles}
                    </th>
                    <th className="px-2 py-2.5 text-center font-bold">
                      {t.statSaves}
                    </th>
                    <th className="px-2 py-2.5 text-center font-bold">
                      {t.statMvp}
                    </th>
                    <th className="px-3 py-2.5 text-center font-bold">
                      {t.statRating}
                    </th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-white/5 tabular-nums">
                  {sortedCareerStats.map((c) => {
                    const avgRating =
                      c.matches > 0 ? c.ratingSum / c.matches : 6.5;
                    const photoOk =
                      Boolean(c.photoUrl) && !failedPhotos[c.photoUrl!];
                    return (
                      <tr key={c.key} className="hover:bg-slate-800/35">
                        <td className="px-3 py-2.5">
                          <div className="flex items-center gap-2.5">
                            <div className="h-8 w-8 overflow-hidden rounded-full border border-amber-400/50 bg-slate-800 shrink-0">
                              {photoOk ? (
                                <img
                                  src={c.photoUrl!}
                                  alt={c.name}
                                  referrerPolicy="no-referrer"
                                  onError={() => markPhotoFailed(c.photoUrl!)}
                                  className="h-full w-full object-cover object-top"
                                />
                              ) : (
                                <div className="flex h-full w-full items-center justify-center bg-slate-700 text-[10px] font-extrabold text-white">
                                  #{c.number}
                                </div>
                              )}
                            </div>
                            <div className="min-w-0">
                              <div className="font-bold text-white truncate">
                                {c.name}
                              </div>
                              <div className="text-[10px] text-slate-400 uppercase">
                                #{c.number} · {c.role}
                              </div>
                            </div>
                          </div>
                        </td>
                        <td className="px-2 py-2.5 text-center text-slate-200">
                          {c.matches}
                        </td>
                        <td className="px-2 py-2.5 text-center font-extrabold text-amber-300">
                          {c.goals}
                        </td>
                        <td className="px-2 py-2.5 text-center font-semibold text-sky-300">
                          {c.assists}
                        </td>
                        <td className="px-2 py-2.5 text-center text-slate-200">
                          {c.shots}
                        </td>
                        <td className="px-2 py-2.5 text-center text-slate-200">
                          {c.passes}
                        </td>
                        <td className="px-2 py-2.5 text-center text-slate-200">
                          {c.tackles}
                        </td>
                        <td className="px-2 py-2.5 text-center text-emerald-300 font-semibold">
                          {c.saves}
                        </td>
                        <td className="px-2 py-2.5 text-center font-bold text-amber-400">
                          {c.mvpCount}
                        </td>
                        <td className="px-3 py-2.5 text-center">
                          <span
                            className={`inline-block rounded border px-2 py-0.5 font-display text-xs font-extrabold ${ratingColor(avgRating)}`}
                          >
                            {avgRating.toFixed(1)}
                          </span>
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          )}
        </div>

        {/* Footer */}
        <div className="flex justify-end border-t border-white/10 bg-[#0a1119] px-4 py-3 sm:px-6">
          <button
            type="button"
            onClick={onClose}
            className="rounded-lg bg-slate-800 px-5 py-2 text-xs font-bold text-white hover:bg-slate-700 transition-colors cursor-pointer"
          >
            {t.controlsClose}
          </button>
        </div>
      </div>
    </div>
  );
}
