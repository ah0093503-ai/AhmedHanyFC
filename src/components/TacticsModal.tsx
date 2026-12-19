import { Check, ClipboardList, RotateCcw, X } from 'lucide-react';
import { useEffect, useState } from 'react';
import { GAME_ASSETS } from '../game/assets';
import { COPY } from '../game/i18n';
import {
  getMentalityShift,
  TACTICAL_PLAN_ORDER,
  TACTICAL_PLANS,
} from '../game/tactics';
import {
  AHMED_PHOTO_URL,
  DEFAULT_TACTICAL_GAMEPLAN,
  Language,
  TacticalGameplanConfig,
  TacticalMentality,
  TeamKitConfig,
} from '../game/types';

interface TacticsModalProps {
  open: boolean;
  lang: Language;
  tactics: TacticalGameplanConfig;
  teamKit: TeamKitConfig;
  onClose: () => void;
  onSave: (next: TacticalGameplanConfig) => void;
}

const MENTALITIES: TacticalMentality[] = ['defensive', 'balanced', 'attacking'];

export function TacticsModal({
  open,
  lang,
  tactics,
  teamKit,
  onClose,
  onSave,
}: TacticsModalProps) {
  const [draft, setDraft] = useState<TacticalGameplanConfig>(tactics);
  const [failedPhotos, setFailedPhotos] = useState<Record<string, boolean>>({});

  useEffect(() => {
    if (open) {
      setDraft(tactics);
    }
  }, [open, tactics]);

  if (!open) return null;

  const t = COPY[lang];
  const isRtl = lang === 'ar';
  const activeDef = TACTICAL_PLANS[draft.planId] ?? TACTICAL_PLANS.balanced;
  const mentalityShift = getMentalityShift(draft.mentality);

  const squadTokens = [
    {
      name: t.playerNames.ahmed,
      number: 10,
      photo: AHMED_PHOTO_URL,
      slot: activeDef.slots5v5[0],
    },
    {
      name: t.playerNames.messi,
      number: 19,
      photo: GAME_ASSETS.players.messi,
      slot: activeDef.slots5v5[1],
    },
    {
      name: t.playerNames.ronaldo,
      number: 7,
      photo: GAME_ASSETS.players.ronaldo,
      slot: activeDef.slots5v5[2],
    },
    {
      name: t.playerNames.neymar,
      number: 11,
      photo: GAME_ASSETS.players.neymar,
      slot: activeDef.slots5v5[3],
    },
  ];

  const markFailed = (url: string) => {
    setFailedPhotos((prev) => (prev[url] ? prev : { ...prev, [url]: true }));
  };

  const roleText = (role: 'def' | 'mid' | 'fwd') => {
    if (role === 'fwd') return lang === 'ar' ? 'مهاجم' : 'FWD';
    if (role === 'mid') return lang === 'ar' ? 'وسط' : 'MID';
    return lang === 'ar' ? 'دفاع' : 'DEF';
  };

  return (
    <div
      dir={isRtl ? 'rtl' : 'ltr'}
      className="fixed inset-0 z-40 flex items-center justify-center bg-black/80 p-3 sm:p-5 overflow-y-auto"
    >
      <div className="w-full max-w-4xl max-h-[92%] overflow-y-auto overscroll-contain rounded-xl border border-white/15 bg-[#0d151e] p-4 sm:p-6 shadow-2xl">
        {/* Header */}
        <div className="flex items-start justify-between gap-3 border-b border-white/10 pb-3.5">
          <div className="flex items-center gap-3 min-w-0">
            <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-lg border border-emerald-400/40 bg-emerald-500/15 text-emerald-300">
              <ClipboardList className="h-5 w-5" />
            </div>
            <div className="min-w-0">
              <h2 className="font-display text-lg sm:text-xl font-extrabold text-white truncate">
                {t.tacticsModalTitle}
              </h2>
              <p className="text-xs text-slate-400 mt-0.5 leading-snug">
                {t.tacticsModalSub}
              </p>
            </div>
          </div>

          <button
            type="button"
            onClick={onClose}
            aria-label={t.controlsClose}
            className="flex h-10 w-10 shrink-0 items-center justify-center rounded-lg border border-white/15 bg-slate-900 text-slate-300 hover:bg-slate-800 hover:text-white transition-colors cursor-pointer"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        {/* Two-Column Tactical Board & Plan Picker */}
        <div className="mt-4 grid grid-cols-1 lg:grid-cols-12 gap-4 items-stretch">
          {/* Pitch Preview Column */}
          <div className="lg:col-span-5 flex flex-col justify-between gap-3 rounded-xl border border-white/10 bg-[#091119] p-3.5">
            <div className="flex items-center justify-between text-xs">
              <span className="font-bold text-slate-300">
                {t.tacticsPitchTitle}
              </span>
              <span className="font-display font-extrabold text-emerald-400 tabular-nums">
                {activeDef.formationCode}
              </span>
            </div>

            {/* 2D Vertical Pitch Board (Attacking Upward) */}
            <div
              dir="ltr"
              className="relative mx-auto w-full max-w-[300px] aspect-[3/4] overflow-hidden rounded-lg border-2 border-white/30 bg-[#14532d] shadow-inner select-none"
            >
              {/* Alternating Mowed Turf Stripes */}
              <div
                className="absolute inset-0 opacity-35"
                style={{
                  backgroundImage:
                    'repeating-linear-gradient(0deg, rgba(16,185,129,0.22) 0px, rgba(16,185,129,0.22) 28px, transparent 28px, transparent 56px)',
                }}
              />

              {/* Pitch Chalk Lines */}
              <div className="absolute inset-x-3 top-3 bottom-3 border border-white/45 pointer-events-none">
                {/* Halfway Line & Center Circle */}
                <div className="absolute inset-x-0 top-1/2 h-px bg-white/45" />
                <div className="absolute left-1/2 top-1/2 h-16 w-16 -translate-x-1/2 -translate-y-1/2 rounded-full border border-white/45" />
                <div className="absolute left-1/2 top-1/2 h-1.5 w-1.5 -translate-x-1/2 -translate-y-1/2 rounded-full bg-white/70" />
                {/* Top Attacking Box */}
                <div className="absolute left-1/2 top-0 h-12 w-28 -translate-x-1/2 border-x border-b border-white/45" />
                {/* Bottom Home Defending Box */}
                <div className="absolute left-1/2 bottom-0 h-12 w-28 -translate-x-1/2 border-x border-t border-white/45" />
              </div>

              {/* Home GK (Youssef #1) */}
              <div
                className="absolute -translate-x-1/2 -translate-y-1/2 flex flex-col items-center transition-all duration-300"
                style={{ left: '50%', top: '89%' }}
              >
                <div className="flex h-8 w-8 items-center justify-center rounded-full border-2 border-emerald-300 bg-emerald-700 text-[10px] font-extrabold text-white shadow-md">
                  GK
                </div>
                <span className="mt-0.5 rounded bg-black/70 px-1.5 py-0.5 text-[9px] font-bold text-emerald-200 whitespace-nowrap">
                  #1
                </span>
              </div>

              {/* 4 Outfield Stars Positioned by Selected Formation + Mentality */}
              {squadTokens.map((player) => {
                const xRatio = Math.max(
                  -0.78,
                  Math.min(-0.08, player.slot.xRatio + mentalityShift.xShift),
                );
                // xRatio (-0.78 own half -> -0.08 halfway) maps to vertical pitch % (top 40% .. bottom 76%)
                const topPct = 36 + ((-xRatio - 0.08) / 0.7) * 40;
                const leftPct = 50 + player.slot.zRatio * 54;
                const photoOk =
                  Boolean(player.photo) && !failedPhotos[player.photo];

                return (
                  <div
                    key={player.number}
                    className="absolute -translate-x-1/2 -translate-y-1/2 flex flex-col items-center transition-all duration-300"
                    style={{
                      left: `${Math.max(14, Math.min(86, leftPct))}%`,
                      top: `${Math.max(20, Math.min(78, topPct))}%`,
                    }}
                  >
                    <div
                      className="relative h-9 w-9 overflow-hidden rounded-full border-2 shadow-lg"
                      style={{
                        borderColor: teamKit.secondaryColor || '#fbbf24',
                        backgroundColor: teamKit.primaryColor || '#dc2626',
                      }}
                    >
                      {photoOk ? (
                        <img
                          src={player.photo}
                          alt={player.name}
                          referrerPolicy="no-referrer"
                          onError={() => markFailed(player.photo)}
                          className="h-full w-full object-cover object-top"
                        />
                      ) : (
                        <div className="flex h-full w-full items-center justify-center text-[10px] font-extrabold text-white">
                          #{player.number}
                        </div>
                      )}
                    </div>
                    <span className="mt-0.5 rounded bg-black/80 px-1.5 py-0.5 text-[9px] font-bold text-white whitespace-nowrap tabular-nums">
                      #{player.number} · {roleText(player.slot.role)}
                    </span>
                  </div>
                );
              })}
            </div>

            {/* Tactical Profile Bars */}
            <div className="grid grid-cols-2 gap-2 pt-1">
              {(
                [
                  [t.tacticsAttrAttack, activeDef.ratings.attack, 'bg-amber-400'],
                  [t.tacticsAttrPossession, activeDef.ratings.possession, 'bg-sky-400'],
                  [t.tacticsAttrDefense, activeDef.ratings.defense, 'bg-emerald-400'],
                  [t.tacticsAttrPress, activeDef.ratings.pressing, 'bg-rose-400'],
                ] as const
              ).map(([label, val, barColor]) => (
                <div
                  key={label}
                  className="rounded-lg border border-white/10 bg-slate-900/80 px-2.5 py-1.5"
                >
                  <div className="flex items-center justify-between text-[11px] font-semibold text-slate-300 mb-1">
                    <span>{label}</span>
                    <span className="text-white tabular-nums">{val}/5</span>
                  </div>
                  <div className="grid grid-cols-5 gap-1">
                    {[1, 2, 3, 4, 5].map((step) => (
                      <div
                        key={step}
                        className={`h-1.5 rounded-sm ${
                          step <= val ? barColor : 'bg-slate-800'
                        }`}
                      />
                    ))}
                  </div>
                </div>
              ))}
            </div>
          </div>

          {/* Plan Selection & Mentality Column */}
          <div className="lg:col-span-7 flex flex-col justify-between gap-3.5">
            <div className="space-y-2">
              {TACTICAL_PLAN_ORDER.map((planId) => {
                const def = TACTICAL_PLANS[planId];
                const copy = t.tacticsPlans[planId];
                const active = draft.planId === planId;
                return (
                  <button
                    key={planId}
                    type="button"
                    onClick={() => setDraft((d) => ({ ...d, planId }))}
                    className={`w-full min-h-[60px] rounded-lg border px-3.5 py-2.5 text-start transition-colors cursor-pointer ${
                      active
                        ? 'border-emerald-400 bg-emerald-500/15'
                        : 'border-white/10 bg-slate-900/80 hover:border-white/25'
                    }`}
                  >
                    <div className="flex items-center justify-between gap-2">
                      <div className="flex items-center gap-2 min-w-0">
                        <span className="font-display text-sm font-extrabold text-white truncate">
                          {copy.name}
                        </span>
                        <span className="text-xs font-semibold text-emerald-300 whitespace-nowrap">
                          · {copy.badge}
                        </span>
                      </div>
                      <span
                        className={`font-display text-xs font-extrabold tabular-nums shrink-0 ${
                          active ? 'text-amber-300' : 'text-slate-400'
                        }`}
                      >
                        {def.formationCode}
                      </span>
                    </div>
                    <p className="mt-1 text-xs text-slate-300 leading-snug">
                      {copy.desc}
                    </p>
                  </button>
                );
              })}
            </div>

            {/* Mentality Segmented Switch */}
            <div>
              <div className="text-xs font-bold text-slate-400 mb-1.5">
                {t.tacticsMentalityLabel}
              </div>
              <div className="grid grid-cols-3 gap-1.5 rounded-lg border border-white/10 bg-slate-900 p-1">
                {MENTALITIES.map((m) => {
                  const active = draft.mentality === m;
                  const activeCls =
                    m === 'attacking'
                      ? 'bg-rose-500 text-white'
                      : m === 'defensive'
                        ? 'bg-sky-400 text-slate-950'
                        : 'bg-emerald-400 text-slate-950';
                  return (
                    <button
                      key={m}
                      type="button"
                      onClick={() => setDraft((d) => ({ ...d, mentality: m }))}
                      className={`min-h-[44px] rounded-md px-3 py-2 text-xs font-extrabold transition-colors cursor-pointer whitespace-nowrap ${
                        active
                          ? activeCls
                          : 'text-slate-300 hover:bg-slate-800 hover:text-white'
                      }`}
                    >
                      {t.tacticsMentalityNames[m]}
                    </button>
                  );
                })}
              </div>
              <p className="mt-2 text-[11px] text-slate-400">
                {t.tacticsHotkeyHint}
              </p>
            </div>

            {/* Footer Actions */}
            <div className="flex flex-col sm:flex-row items-stretch sm:items-center justify-between gap-2.5 border-t border-white/10 pt-3">
              <button
                type="button"
                onClick={() => setDraft({ ...DEFAULT_TACTICAL_GAMEPLAN })}
                className="min-h-[44px] inline-flex items-center justify-center gap-1.5 rounded-lg border border-white/15 bg-slate-900 px-4 py-2 text-xs font-bold text-slate-200 hover:bg-slate-800 transition-colors cursor-pointer whitespace-nowrap"
              >
                <RotateCcw className="h-3.5 w-3.5" />
                <span>{t.tacticsReset}</span>
              </button>

              <button
                type="button"
                onClick={() => {
                  onSave(draft);
                  onClose();
                }}
                className="min-h-[46px] inline-flex items-center justify-center gap-1.5 rounded-lg bg-emerald-500 px-6 py-2.5 text-sm font-extrabold text-slate-950 hover:bg-emerald-400 transition-colors cursor-pointer shadow-lg whitespace-nowrap"
              >
                <Check className="h-4 w-4" />
                <span>{t.tacticsApply}</span>
              </button>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
