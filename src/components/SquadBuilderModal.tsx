import {
  ArrowLeftRight,
  ArrowUpCircle,
  ClipboardList,
  Coins,
  Play,
  Shield,
  Users,
  X,
} from 'lucide-react';
import { useState } from 'react';
import {
  getCardById,
  getCardUpgradeCost,
  getUpgradedCard,
  MAX_CARD_LEVEL,
} from '../game/cards';
import { COPY } from '../game/i18n';
import { TACTICAL_PLAN_ORDER, TACTICAL_PLANS } from '../game/tactics';
import type {
  CardLevelsMap,
  Language,
  SquadLineupConfig,
  TacticalGameplanConfig,
  TacticalMentality,
} from '../game/types';
import { PlayerCardView } from './PlayerCardView';

interface SquadBuilderModalProps {
  open: boolean;
  lang: Language;
  ownedCardIds: string[];
  squad: SquadLineupConfig;
  tactics: TacticalGameplanConfig;
  cardLevels: CardLevelsMap;
  upgradeCoins: number;
  onUpdateSquad: (next: SquadLineupConfig) => void;
  onSelectTactics: (next: TacticalGameplanConfig) => void;
  onUpgradeCard: (cardId: string) => void;
  onOpenTactics: () => void;
  onStartSquadMatch: () => void;
  onOpenPackShop: () => void;
  onClose: () => void;
}

type SelectedSlot =
  | { kind: 'starter'; index: number }
  | { kind: 'sub'; index: number }
  | null;

const STARTER_LABELS_AR = ['حارس (GK)', 'مدافع (DEF)', 'وسط (MID)', 'مهاجم 1', 'مهاجم 2'];
const STARTER_LABELS_EN = ['GK', 'DEF', 'MID', 'FWD 1', 'FWD 2'];

export function SquadBuilderModal({
  open,
  lang,
  ownedCardIds,
  squad,
  tactics,
  cardLevels,
  upgradeCoins,
  onUpdateSquad,
  onSelectTactics,
  onUpgradeCard,
  onOpenTactics,
  onStartSquadMatch,
  onOpenPackShop,
  onClose,
}: SquadBuilderModalProps) {
  const [selectedSlot, setSelectedSlot] = useState<SelectedSlot>(null);
  if (!open) return null;

  const isAr = lang === 'ar';
  const t = COPY[lang];
  const starterRawCards = squad.starters.map(getCardById);
  const starterCards = starterRawCards.map((c) =>
    getUpgradedCard(c, cardLevels[c.id] || 0),
  );
  const subRawCards = squad.subs.map(getCardById);
  const subCards = subRawCards.map((c) =>
    getUpgradedCard(c, cardLevels[c.id] || 0),
  );
  const teamOvr =
    starterCards.length > 0
      ? Math.round(
          starterCards.reduce((sum, c) => sum + c.ovr, 0) / starterCards.length,
        )
      : 75;

  const activeIds = new Set([...squad.starters, ...squad.subs]);
  const reserveCards = ownedCardIds
    .filter((id) => !activeIds.has(id))
    .map((id) => getUpgradedCard(getCardById(id), cardLevels[id] || 0))
    .sort((a, b) => b.ovr - a.ovr);

  const selectedCardId = selectedSlot
    ? selectedSlot.kind === 'starter'
      ? squad.starters[selectedSlot.index]
      : squad.subs[selectedSlot.index]
    : squad.starters[3] || squad.starters[0];
  const selectedRaw = selectedCardId ? getCardById(selectedCardId) : null;
  const selectedLevel = selectedCardId ? cardLevels[selectedCardId] || 0 : 0;
  const selectedCard = selectedRaw
    ? getUpgradedCard(selectedRaw, selectedLevel)
    : null;
  const selectedNextCard =
    selectedRaw && selectedLevel < MAX_CARD_LEVEL
      ? getUpgradedCard(selectedRaw, selectedLevel + 1)
      : null;
  const upgradeCost = getCardUpgradeCost(selectedLevel);
  const canUpgradeSelected =
    Boolean(selectedRaw) &&
    selectedLevel < MAX_CARD_LEVEL &&
    upgradeCoins >= upgradeCost;

  const swapOrPlace = (targetSlot: NonNullable<SelectedSlot>) => {
    if (!selectedSlot) {
      setSelectedSlot(targetSlot);
      return;
    }
    if (
      selectedSlot.kind === targetSlot.kind &&
      selectedSlot.index === targetSlot.index
    ) {
      setSelectedSlot(null);
      return;
    }
    const nextStarters = [...squad.starters];
    const nextSubs = [...squad.subs];
    const getVal = (s: NonNullable<SelectedSlot>) =>
      s.kind === 'starter' ? nextStarters[s.index] : nextSubs[s.index];
    const setVal = (s: NonNullable<SelectedSlot>, val: string) => {
      if (s.kind === 'starter') nextStarters[s.index] = val;
      else nextSubs[s.index] = val;
    };

    const a = getVal(selectedSlot);
    const b = getVal(targetSlot);
    setVal(selectedSlot, b);
    setVal(targetSlot, a);
    onUpdateSquad({ starters: nextStarters, subs: nextSubs });
    setSelectedSlot(null);
  };

  const assignReserveCard = (cardId: string) => {
    if (!selectedSlot) return;
    const nextStarters = [...squad.starters];
    const nextSubs = [...squad.subs];
    if (selectedSlot.kind === 'starter') {
      nextStarters[selectedSlot.index] = cardId;
    } else {
      nextSubs[selectedSlot.index] = cardId;
    }
    onUpdateSquad({ starters: nextStarters, subs: nextSubs });
    setSelectedSlot(null);
  };

  return (
    <div
      dir={isAr ? 'rtl' : 'ltr'}
      className="fixed inset-0 z-40 flex items-center justify-center bg-black/80 p-3 sm:p-5"
    >
      <div className="flex w-full max-w-5xl max-h-[92%] flex-col overflow-hidden rounded-2xl border border-emerald-400/35 bg-[#08121f] shadow-2xl">
        {/* Header */}
        <div className="flex flex-wrap items-center justify-between gap-3 border-b border-white/10 bg-[#0d192b] px-4 py-3 sm:px-5">
          <div className="flex items-center gap-2.5">
            <Users className="h-5 w-5 text-emerald-400 shrink-0" />
            <div>
              <h2 className="font-display text-base sm:text-lg font-extrabold text-white">
                {isAr
                  ? 'التشكيلة + خطط اللعب + تطوير اللاعبين'
                  : 'Squad Builder, Tactics & Upgrades'}
              </h2>
              <p className="text-[11px] text-slate-300">
                {selectedSlot
                  ? isAr
                    ? 'اختر خانة أخرى للتبديل أو طوّر اللاعب المختار أو اختر كرتاً بالأسفل'
                    : 'Tap another slot to swap, upgrade the selected star, or pick from reserves'
                  : isAr
                    ? 'اضغط على أي لاعب لتبديله أو لتطويره بعملات التطوير'
                    : 'Tap any starter or substitute card to swap or upgrade'}
              </p>
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <div className="flex items-center gap-1 rounded-lg border border-amber-400/50 bg-amber-500/15 px-2.5 py-1.5 text-xs font-black text-amber-200 tabular-nums">
              <Coins className="h-3.5 w-3.5 text-amber-300" />
              <span>{upgradeCoins.toLocaleString('en-US')}</span>
            </div>
            <div className="flex items-center gap-1.5 rounded-lg border border-emerald-400/55 bg-emerald-500/15 px-2.5 py-1.5 text-xs font-black text-emerald-200 tabular-nums">
              <Shield className="h-4 w-4 text-emerald-300" />
              <span>OVR {teamOvr}</span>
            </div>
            <button
              type="button"
              onClick={onStartSquadMatch}
              className="flex min-h-[40px] items-center gap-1.5 rounded-xl bg-emerald-500 px-3.5 py-2 text-xs sm:text-sm font-black text-slate-950 hover:bg-emerald-400 cursor-pointer shadow-lg"
            >
              <Play className="h-4 w-4" />
              <span>{isAr ? 'العب بتشكيلتي' : 'Play Squad Match'}</span>
            </button>
            <button
              type="button"
              onClick={onClose}
              className="flex h-10 w-10 items-center justify-center rounded-lg border border-white/15 bg-slate-800/80 text-slate-200 hover:bg-slate-700 cursor-pointer"
            >
              <X className="h-4 w-4" />
            </button>
          </div>
        </div>

        {/* Body */}
        <div className="flex-1 overflow-y-auto overscroll-contain p-3.5 sm:p-4 space-y-4">
          {/* Quick Upgrade Bar for Selected Card */}
          {selectedCard && selectedRaw && (
            <div className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-amber-400/55 bg-gradient-to-r from-[#241a08] via-[#131d2f] to-[#0d1c30] px-4 py-3">
              <div className="flex items-center gap-3 min-w-0">
                <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl border border-amber-300/60 bg-amber-500/20 text-base font-black text-amber-200 tabular-nums">
                  {selectedCard.ovr}
                </div>
                <div className="min-w-0">
                  <div className="flex items-center gap-2 flex-wrap">
                    <span className="font-display text-sm font-black text-white truncate">
                      {isAr ? selectedCard.nameAr : selectedCard.name}
                    </span>
                    <span className="rounded bg-amber-400/20 border border-amber-400/45 px-2 py-0.5 text-[10px] font-black text-amber-200 tabular-nums">
                      Lv.{selectedLevel} / {MAX_CARD_LEVEL}
                    </span>
                    {selectedNextCard && (
                      <span className="text-[11px] font-bold text-emerald-300 tabular-nums">
                        → OVR {selectedNextCard.ovr} (+1)
                      </span>
                    )}
                  </div>
                  <div className="mt-0.5 text-[11px] text-slate-300">
                    {selectedLevel >= MAX_CARD_LEVEL
                      ? isAr
                        ? 'اللاعب وصل لأعلى مستوى تطوير!'
                        : 'Card has reached max level!'
                      : isAr
                        ? `التكلفة: ${upgradeCost.toLocaleString('en-US')} عملة تطوير (متاح: ${upgradeCoins.toLocaleString('en-US')})`
                        : `Cost: ${upgradeCost.toLocaleString('en-US')} Coins (You have: ${upgradeCoins.toLocaleString('en-US')})`}
                  </div>
                </div>
              </div>

              <button
                type="button"
                disabled={!canUpgradeSelected}
                onClick={() => onUpgradeCard(selectedRaw.id)}
                className={`inline-flex min-h-[42px] items-center gap-1.5 rounded-xl px-4 py-2 text-xs font-black transition-colors cursor-pointer ${
                  selectedLevel >= MAX_CARD_LEVEL
                    ? 'bg-emerald-500/20 text-emerald-300 border border-emerald-400/40 cursor-default'
                    : canUpgradeSelected
                      ? 'bg-amber-400 text-slate-950 hover:bg-amber-300 shadow'
                      : 'bg-slate-800 text-slate-400 border border-white/10 cursor-not-allowed'
                }`}
              >
                <ArrowUpCircle className="h-4 w-4" />
                <span>
                  {selectedLevel >= MAX_CARD_LEVEL
                    ? isAr
                      ? 'تطوير كامل MAX'
                      : 'MAX LEVEL'
                    : isAr
                      ? `ترقية +1 (${upgradeCost.toLocaleString('en-US')})`
                      : `Upgrade +1 (${upgradeCost.toLocaleString('en-US')})`}
                </span>
              </button>
            </div>
          )}

          {/* Inline Tactics & Mentality Panel */}
          <div className="rounded-2xl border border-emerald-400/30 bg-[#0b1929] p-3.5 space-y-2.5">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div className="flex items-center gap-2">
                <ClipboardList className="h-4 w-4 text-emerald-400" />
                <span className="text-xs font-extrabold text-white">
                  {isAr ? 'خطة اللعب والتشكيل داخل المباراة' : 'Match Tactics & Mentality'}
                </span>
              </div>
              <div className="flex flex-wrap items-center gap-1.5">
                {(['defensive', 'balanced', 'attacking'] as TacticalMentality[]).map(
                  (m) => {
                    const active = tactics.mentality === m;
                    const label =
                      m === 'defensive'
                        ? isAr
                          ? 'دفاعي'
                          : 'DEF'
                        : m === 'attacking'
                          ? isAr
                            ? 'هجومي'
                            : 'ATT'
                          : isAr
                            ? 'متوازن'
                            : 'BAL';
                    return (
                      <button
                        key={m}
                        type="button"
                        onClick={() => onSelectTactics({ ...tactics, mentality: m })}
                        className={`rounded-lg px-2.5 py-1 text-[10px] font-black cursor-pointer transition-colors ${
                          active
                            ? m === 'attacking'
                              ? 'bg-rose-500 text-white'
                              : m === 'defensive'
                                ? 'bg-sky-500 text-slate-950'
                                : 'bg-emerald-500 text-slate-950'
                            : 'bg-slate-800/80 text-slate-300 hover:text-white'
                        }`}
                      >
                        {label}
                      </button>
                    );
                  },
                )}
                <button
                  type="button"
                  onClick={onOpenTactics}
                  className="rounded-lg border border-emerald-400/45 bg-emerald-500/15 px-2.5 py-1 text-[10px] font-extrabold text-emerald-200 hover:bg-emerald-500/25 cursor-pointer"
                >
                  {isAr ? 'اللوحة الكاملة' : 'Full Board'}
                </button>
              </div>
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
                    className={`min-h-[40px] rounded-lg border px-2 py-1.5 text-start transition-colors cursor-pointer flex items-center justify-between gap-1 ${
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

          {/* 5 Starters Pitch Zone */}
          <div className="rounded-2xl border border-emerald-400/35 bg-gradient-to-b from-[#0b2a1e] via-[#0a2319] to-[#081a14] p-3.5 sm:p-4">
            <div className="mb-3 flex items-center justify-between">
              <span className="text-xs font-extrabold text-emerald-300">
                {isAr ? 'التشكيلة الأساسية (5 لاعبين)' : 'Starting 5 Pitch Lineup'}
              </span>
              <span className="flex items-center gap-1 text-[11px] text-slate-300">
                <ArrowLeftRight className="h-3.5 w-3.5 text-amber-300" />
                {isAr ? 'المراكز والتطوير يؤثران على الملعب 3D' : 'Stats & upgrades power 3D players'}
              </span>
            </div>

            <div className="flex flex-wrap items-center justify-center gap-3">
              {starterCards.map((card, idx) => {
                const isSel =
                  selectedSlot?.kind === 'starter' && selectedSlot.index === idx;
                const lvl = cardLevels[card.id] || 0;
                return (
                  <div key={`st-${idx}-${card.id}`} className="flex flex-col items-center gap-1">
                    <span className="rounded bg-black/50 px-2 py-0.5 text-[10px] font-extrabold text-emerald-200">
                      {isAr ? STARTER_LABELS_AR[idx] : STARTER_LABELS_EN[idx]}
                    </span>
                    <PlayerCardView
                      card={card}
                      lang={lang}
                      size="sm"
                      level={lvl}
                      selected={isSel}
                      onClick={() => swapOrPlace({ kind: 'starter', index: idx })}
                    />
                  </div>
                );
              })}
            </div>
          </div>

          {/* 3 Substitutes Bench Zone */}
          <div className="rounded-2xl border border-amber-400/35 bg-[#0c1627] p-3.5 sm:p-4">
            <div className="mb-3 flex items-center justify-between">
              <span className="text-xs font-extrabold text-amber-300">
                {isAr
                  ? 'دكة البدلاء (3 بدلاء جاهزين للتبديل داخل المباراة)'
                  : 'Substitutes Bench (3 Live In-Match Subs)'}
              </span>
            </div>
            <div className="flex flex-wrap items-center justify-center gap-3">
              {subCards.map((card, idx) => {
                const isSel =
                  selectedSlot?.kind === 'sub' && selectedSlot.index === idx;
                const lvl = cardLevels[card.id] || 0;
                return (
                  <div key={`sb-${idx}-${card.id}`} className="flex flex-col items-center gap-1">
                    <span className="rounded bg-amber-500/20 border border-amber-400/40 px-2 py-0.5 text-[10px] font-extrabold text-amber-200">
                      {isAr ? `بديل ${idx + 1}` : `SUB ${idx + 1}`}
                    </span>
                    <PlayerCardView
                      card={card}
                      lang={lang}
                      size="sm"
                      level={lvl}
                      selected={isSel}
                      onClick={() => swapOrPlace({ kind: 'sub', index: idx })}
                    />
                  </div>
                );
              })}
            </div>
          </div>

          {/* Reserve Club Cards */}
          <div className="rounded-2xl border border-white/10 bg-[#0b1320] p-3.5 sm:p-4">
            <div className="mb-3 flex items-center justify-between gap-2">
              <span className="text-xs font-extrabold text-slate-200">
                {isAr
                  ? `كروت النادي الإضافية (${reserveCards.length})`
                  : `Reserve Club Cards (${reserveCards.length})`}
              </span>
              <button
                type="button"
                onClick={onOpenPackShop}
                className="rounded-lg border border-amber-400/50 bg-amber-500/15 px-3 py-1.5 text-[11px] font-extrabold text-amber-200 hover:bg-amber-500/25 cursor-pointer"
              >
                {isAr ? '+ افتح بكجات لنجوم أقوى' : '+ Open Packs for Stars'}
              </button>
            </div>

            {reserveCards.length === 0 ? (
              <p className="py-4 text-center text-xs text-slate-400">
                {isAr
                  ? 'كل كروتك الحالية مستخدمة في التشكيلة 5+3. افتح بكجات بالجواهر لضم نجوم جدد!'
                  : 'All your cards are active in the 5+3 lineup. Open Packs with Gems to recruit more stars!'}
              </p>
            ) : (
              <div className="flex flex-wrap items-center justify-center gap-2.5">
                {reserveCards.map((card) => (
                  <PlayerCardView
                    key={`res-${card.id}`}
                    card={card}
                    lang={lang}
                    size="xs"
                    level={cardLevels[card.id] || 0}
                    onClick={() => {
                      if (!selectedSlot) {
                        onUpdateSquad({
                          ...squad,
                          starters: squad.starters.map((s, i) =>
                            i === 3 ? card.id : s,
                          ),
                        });
                      } else {
                        assignReserveCard(card.id);
                      }
                    }}
                  />
                ))}
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
