import { Crown, Shield, Swords } from 'lucide-react';
import {
  computeOnlineTeamOvr,
  getStarPlayerCardFromProfile,
} from '../game/cards';
import type { OnlinePlayerPayload } from '../game/onlineProtocol';
import type { Language, OnlineGameMode } from '../game/types';
import { PlayerCardView } from './PlayerCardView';

export interface OnlineMatchupInfo {
  roomCode: string;
  mode: OnlineGameMode;
  side: 'home' | 'away';
  homeProfile: OnlinePlayerPayload;
  awayProfile: OnlinePlayerPayload;
}

interface OnlineFaceOffOverlayProps {
  open: boolean;
  lang: Language;
  matchup: OnlineMatchupInfo | null;
  countdownValue: number;
}

export function OnlineFaceOffOverlay({
  open,
  lang,
  matchup,
  countdownValue,
}: OnlineFaceOffOverlayProps) {
  if (!open || !matchup) return null;

  const isAr = lang === 'ar';
  const myProfile =
    matchup.side === 'home' ? matchup.homeProfile : matchup.awayProfile;
  const oppProfile =
    matchup.side === 'home' ? matchup.awayProfile : matchup.homeProfile;

  const myStar = getStarPlayerCardFromProfile(myProfile);
  const oppStar = getStarPlayerCardFromProfile(oppProfile);
  const myTeamOvr = computeOnlineTeamOvr(myProfile);
  const oppTeamOvr = computeOnlineTeamOvr(oppProfile);

  const modeLabel =
    matchup.mode === 'squad_5v5'
      ? isAr
        ? 'تشكيلتي (5+3) أونلاين'
        : 'Custom Squad (5+3) Online'
      : matchup.mode === '2v2'
        ? isAr
          ? '2 ضد 2 أونلاين'
          : '2v2 Online Duo'
        : matchup.mode === '1v1'
          ? isAr
            ? '1 ضد 1 أونلاين'
            : '1v1 Online Duel'
          : isAr
            ? 'ركلات الجزاء أونلاين'
            : 'Penalties Online';

  const compareRows: Array<{ label: string; myVal: number; oppVal: number }> = [
    { label: 'OVR', myVal: myStar.ovr, oppVal: oppStar.ovr },
    { label: 'PAC', myVal: myStar.stats.pac, oppVal: oppStar.stats.pac },
    { label: 'SHO', myVal: myStar.stats.sho, oppVal: oppStar.stats.sho },
    { label: 'DRI', myVal: myStar.stats.dri, oppVal: oppStar.stats.dri },
  ];

  const myColor = myProfile.teamKit?.primaryColor || '#10b981';
  const oppColor = oppProfile.teamKit?.primaryColor || '#ef4444';

  return (
    <div
      dir={isAr ? 'rtl' : 'ltr'}
      className="fixed inset-0 z-40 flex flex-col items-center justify-between overflow-hidden bg-[#050a14]/92 px-3 py-3 sm:px-6 sm:py-5 select-none pointer-events-auto"
      style={{
        backgroundImage:
          'radial-gradient(circle at 22% 48%, rgba(16,185,129,0.22), transparent 44%), radial-gradient(circle at 78% 48%, rgba(251,191,36,0.22), transparent 44%), linear-gradient(180deg, rgba(4,9,18,0.92) 0%, rgba(7,15,30,0.88) 50%, rgba(4,9,18,0.96) 100%)',
      }}
    >
      {/* Top Bar: Match Found & Room Code */}
      <div className="flex w-full max-w-4xl items-center justify-between gap-3 border-b border-amber-400/25 pb-2">
        <div className="flex items-center gap-2 min-w-0">
          <Swords className="h-4 w-4 sm:h-5 sm:w-5 text-amber-400 shrink-0" />
          <div className="min-w-0">
            <div className="font-display text-xs sm:text-base font-black tracking-wide text-amber-300 truncate">
              {isAr ? 'تم إيجاد خصم! مواجهة النجوم' : 'MATCH FOUND · STAR FACE-OFF'}
            </div>
            <div className="text-[10px] sm:text-xs font-bold text-slate-300 truncate">
              {modeLabel}
            </div>
          </div>
        </div>

        <div className="flex items-center gap-2 shrink-0">
          <span className="rounded-lg border border-amber-400/40 bg-slate-900/90 px-2.5 py-1 font-display text-[11px] sm:text-xs font-black tracking-widest text-amber-200 tabular-nums">
            #{matchup.roomCode}
          </span>
          <div className="flex h-8 w-8 sm:h-10 sm:w-10 items-center justify-center rounded-full border-2 border-amber-400 bg-[#0b1629] font-display text-base sm:text-xl font-black text-amber-300 tabular-nums shadow-[0_0_20px_rgba(251,191,36,0.45)]">
            {countdownValue > 0 ? countdownValue : 'GO'}
          </div>
        </div>
      </div>

      {/* Center Stage: Your Highest Star vs Opponent Highest Star Standing Side-by-Side */}
      <div
        dir="ltr"
        className="flex flex-1 w-full max-w-5xl items-center justify-center gap-3 sm:gap-8 md:gap-14 my-1 sm:my-2 min-h-0"
      >
        {/* MY STAR SIDE */}
        <div className="flex flex-col items-center gap-1.5 sm:gap-2.5 min-w-0">
          <div className="flex items-center gap-1.5 text-center">
            <span
              className="h-3 w-3 rounded-full border border-white/50 shrink-0"
              style={{ backgroundColor: myColor }}
            />
            <span className="font-display text-xs sm:text-base font-black text-white truncate max-w-[120px] sm:max-w-[190px]">
              {myProfile.displayName}
            </span>
          </div>

          <div className="relative flex flex-col items-center">
            {/* Soft Emerald/Gold Spotlight Floor Glow */}
            <div className="pointer-events-none absolute -bottom-2 h-6 w-32 sm:w-44 rounded-full bg-emerald-400/30 blur-xl" />
            <div className="hidden sm:block md:hidden">
              <PlayerCardView
                card={myStar}
                lang={lang}
                size="md"
                badgeTag={isAr ? 'نجمك' : 'YOU'}
              />
            </div>
            <div className="hidden md:block">
              <PlayerCardView
                card={myStar}
                lang={lang}
                size="lg"
                badgeTag={isAr ? 'نجمك' : 'YOU'}
              />
            </div>
            <div className="block sm:hidden">
              <PlayerCardView
                card={myStar}
                lang={lang}
                size="sm"
                badgeTag={isAr ? 'نجمك' : 'YOU'}
              />
            </div>
          </div>

          <div className="flex items-center gap-1.5 rounded-lg border border-emerald-400/40 bg-emerald-500/15 px-2.5 py-0.5 text-[10px] sm:text-xs font-extrabold text-emerald-200">
            <Crown className="h-3 w-3 text-amber-300 shrink-0" />
            <span>
              {isAr ? `أعلى تقييم · فريق ${myTeamOvr}` : `Top Star · Team ${myTeamOvr}`}
            </span>
          </div>
        </div>

        {/* CENTER VS EMBLEM */}
        <div className="relative flex flex-col items-center justify-center shrink-0">
          <div className="h-14 sm:h-24 w-px bg-gradient-to-b from-transparent via-amber-400/70 to-transparent" />
          <div className="my-1.5 flex h-12 w-12 sm:h-16 sm:w-16 items-center justify-center rounded-full border-2 border-amber-400 bg-gradient-to-b from-[#1a2942] to-[#0a1324] shadow-[0_0_28px_rgba(251,191,36,0.5)]">
            <span className="font-display text-lg sm:text-2xl font-black italic tracking-tighter text-amber-300">
              VS
            </span>
          </div>
          <div className="text-[10px] sm:text-xs font-extrabold tracking-widest text-amber-200/90 uppercase">
            {countdownValue > 0
              ? isAr
                ? `يبدأ بعد ${countdownValue}`
                : `KICKOFF ${countdownValue}`
              : isAr
                ? 'انطلاق!'
                : 'KICKOFF!'}
          </div>
          <div className="h-14 sm:h-24 w-px bg-gradient-to-b from-amber-400/70 via-amber-400/30 to-transparent" />
        </div>

        {/* OPPONENT STAR SIDE */}
        <div className="flex flex-col items-center gap-1.5 sm:gap-2.5 min-w-0">
          <div className="flex items-center gap-1.5 text-center">
            <span
              className="h-3 w-3 rounded-full border border-white/50 shrink-0"
              style={{ backgroundColor: oppColor }}
            />
            <span className="font-display text-xs sm:text-base font-black text-white truncate max-w-[120px] sm:max-w-[190px]">
              {oppProfile.displayName}
            </span>
          </div>

          <div className="relative flex flex-col items-center">
            {/* Soft Gold/Amber Spotlight Floor Glow */}
            <div className="pointer-events-none absolute -bottom-2 h-6 w-32 sm:w-44 rounded-full bg-amber-400/30 blur-xl" />
            <div className="hidden sm:block md:hidden">
              <PlayerCardView
                card={oppStar}
                lang={lang}
                size="md"
                badgeTag={isAr ? 'الخصم' : 'RIVAL'}
              />
            </div>
            <div className="hidden md:block">
              <PlayerCardView
                card={oppStar}
                lang={lang}
                size="lg"
                badgeTag={isAr ? 'الخصم' : 'RIVAL'}
              />
            </div>
            <div className="block sm:hidden">
              <PlayerCardView
                card={oppStar}
                lang={lang}
                size="sm"
                badgeTag={isAr ? 'الخصم' : 'RIVAL'}
              />
            </div>
          </div>

          <div className="flex items-center gap-1.5 rounded-lg border border-amber-400/40 bg-amber-500/15 px-2.5 py-0.5 text-[10px] sm:text-xs font-extrabold text-amber-200">
            <Shield className="h-3 w-3 text-amber-300 shrink-0" />
            <span>
              {isAr ? `أعلى تقييم · فريق ${oppTeamOvr}` : `Top Star · Team ${oppTeamOvr}`}
            </span>
          </div>
        </div>
      </div>

      {/* Bottom Compact Head-to-Head Stat Comparison */}
      <div
        dir="ltr"
        className="grid w-full max-w-2xl grid-cols-4 gap-2 sm:gap-4 border-t border-white/15 pt-2"
      >
        {compareRows.map((row) => {
          const myLeads = row.myVal > row.oppVal;
          const oppLeads = row.oppVal > row.myVal;
          return (
            <div
              key={row.label}
              className="flex flex-col items-center rounded-lg border border-white/10 bg-slate-900/75 px-2 py-1"
            >
              <div className="flex w-full items-center justify-between font-display text-xs sm:text-sm font-black tabular-nums">
                <span className={myLeads ? 'text-emerald-300' : 'text-slate-300'}>
                  {row.myVal}
                </span>
                <span className="text-[9px] sm:text-[10px] font-bold tracking-wider text-amber-300">
                  {row.label}
                </span>
                <span className={oppLeads ? 'text-amber-300' : 'text-slate-300'}>
                  {row.oppVal}
                </span>
              </div>
              <div className="mt-0.5 flex h-1 w-full overflow-hidden rounded-full bg-slate-800">
                <div
                  className={myLeads ? 'bg-emerald-400' : 'bg-slate-500'}
                  style={{
                    width: `${(row.myVal / Math.max(1, row.myVal + row.oppVal)) * 100}%`,
                  }}
                />
                <div
                  className={oppLeads ? 'bg-amber-400' : 'bg-slate-600'}
                  style={{
                    width: `${(row.oppVal / Math.max(1, row.myVal + row.oppVal)) * 100}%`,
                  }}
                />
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}
