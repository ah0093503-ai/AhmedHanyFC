import {
  ArrowUpCircle,
  Coins,
  Gem,
  Package,
  Shield,
  ShoppingBag,
  SkipForward,
  Sparkles,
  Trophy,
  X,
} from 'lucide-react';
import { useEffect, useRef, useState } from 'react';
import { sfx } from '../game/audio';
import {
  CARD_LEAGUES,
  getCardUpgradeCost,
  getUpgradedCard,
  MAX_CARD_LEVEL,
  PACK_DEFINITIONS,
  PLAYER_CARDS,
  rollPackCard,
} from '../game/cards';
import type {
  CardLevelsMap,
  Language,
  PackTierId,
  PlayerCard,
} from '../game/types';
import { NationFlag, PlayerCardView } from './PlayerCardView';

type WalkoutStage = 'idle' | 'shaking' | 'nation' | 'club' | 'position' | 'reveal';

interface PackShopModalProps {
  open: boolean;
  lang: Language;
  gems: number;
  upgradeCoins: number;
  ownedCardIds: string[];
  cardLevels: CardLevelsMap;
  onClose: () => void;
  onOpenStore: () => void;
  onUpgradeCard: (cardId: string) => void;
  onOpenPackResult: (params: {
    cost: number;
    card: PlayerCard;
    isDuplicate: boolean;
    refundGems: number;
  }) => void;
}

export function PackShopModal({
  open,
  lang,
  gems,
  upgradeCoins,
  ownedCardIds,
  cardLevels,
  onClose,
  onOpenStore,
  onUpgradeCard,
  onOpenPackResult,
}: PackShopModalProps) {
  const [tab, setTab] = useState<'packs' | 'collection'>('packs');
  const [leagueFilter, setLeagueFilter] = useState<string>('all');
  const [selectedCardId, setSelectedCardId] = useState<string | null>(null);
  const [stage, setStage] = useState<WalkoutStage>('idle');
  const [activePackId, setActivePackId] = useState<PackTierId | null>(null);
  const [revealed, setRevealed] = useState<{
    card: PlayerCard;
    isDuplicate: boolean;
    refundGems: number;
  } | null>(null);

  const timersRef = useRef<number[]>([]);

  const clearTimers = () => {
    for (const id of timersRef.current) {
      window.clearTimeout(id);
    }
    timersRef.current = [];
  };

  useEffect(() => {
    return () => clearTimers();
  }, []);

  if (!open) return null;
  const isAr = lang === 'ar';

  const handleBuyPack = (packId: PackTierId, cost: number) => {
    if (gems < cost || stage !== 'idle') return;
    clearTimers();
    const outcome = rollPackCard(packId, ownedCardIds);
    setActivePackId(packId);
    setRevealed(outcome);
    setStage('shaking');
    sfx.playWhistle(false);

    // Step 1 -> 2: National Team Reveal (المنتخب)
    timersRef.current.push(
      window.setTimeout(() => {
        setStage('nation');
        sfx.playPass();
      }, 750),
    );
    // Step 2 -> 3: Club & League Reveal (النادي والدوري)
    timersRef.current.push(
      window.setTimeout(() => {
        setStage('club');
        sfx.playPass();
      }, 1900),
    );
    // Step 3 -> 4: Position & OVR Tease (المركز)
    timersRef.current.push(
      window.setTimeout(() => {
        setStage('position');
        sfx.playCrowdCheerSwell(0.45);
      }, 3050),
    );
    // Step 4 -> 5: Full Gold Shield Card Reveal (اللاعب)
    timersRef.current.push(
      window.setTimeout(() => {
        setStage('reveal');
        sfx.playGoalCheer();
        onOpenPackResult({
          cost,
          card: outcome.card,
          isDuplicate: outcome.isDuplicate,
          refundGems: outcome.refundGems,
        });
      }, 4100),
    );
  };

  const handleSkipWalkout = () => {
    if (!revealed || stage === 'idle' || stage === 'reveal') return;
    clearTimers();
    setStage('reveal');
    sfx.playGoalCheer();
    const cost =
      PACK_DEFINITIONS.find((p) => p.id === activePackId)?.costGems ?? 0;
    onOpenPackResult({
      cost,
      card: revealed.card,
      isDuplicate: revealed.isDuplicate,
      refundGems: revealed.refundGems,
    });
  };

  const filteredCards = PLAYER_CARDS.filter(
    (c) => leagueFilter === 'all' || c.league === leagueFilter,
  ).sort((a, b) => {
    const aOwned = ownedCardIds.includes(a.id) ? 1 : 0;
    const bOwned = ownedCardIds.includes(b.id) ? 1 : 0;
    if (aOwned !== bOwned) return bOwned - aOwned;
    const aOvr = getUpgradedCard(a, cardLevels[a.id] || 0).ovr;
    const bOvr = getUpgradedCard(b, cardLevels[b.id] || 0).ovr;
    return bOvr - aOvr;
  });

  const selectedRawCard = selectedCardId
    ? PLAYER_CARDS.find((c) => c.id === selectedCardId) ?? null
    : null;
  const selectedOwned = selectedRawCard
    ? ownedCardIds.includes(selectedRawCard.id)
    : false;
  const selectedLevel = selectedRawCard ? cardLevels[selectedRawCard.id] || 0 : 0;
  const selectedCost = getCardUpgradeCost(selectedLevel);
  const selectedCardDisplay = selectedRawCard
    ? getUpgradedCard(selectedRawCard, selectedLevel)
    : null;
  const selectedNextCard = selectedRawCard
    ? getUpgradedCard(selectedRawCard, selectedLevel + 1)
    : null;

  const displayPos = (pos: PlayerCard['position']) =>
    pos === 'FWD' ? 'ST' : pos === 'MID' ? 'CM' : pos === 'DEF' ? 'CB' : 'GK';

  const posLabelAr = (pos: PlayerCard['position']) =>
    pos === 'FWD'
      ? 'مهاجم'
      : pos === 'MID'
        ? 'خط وسط'
        : pos === 'DEF'
          ? 'مدافع'
          : 'حارس مرمى';

  const rarityGlow =
    revealed?.card.rarity === 'icon'
      ? 'from-amber-400/40 via-yellow-500/20 to-transparent'
      : revealed?.card.rarity === 'gold'
        ? 'from-yellow-400/35 via-amber-500/15 to-transparent'
        : 'from-orange-500/30 via-amber-700/15 to-transparent';

  return (
    <div
      dir={isAr ? 'rtl' : 'ltr'}
      className="fixed inset-0 z-40 flex items-center justify-center bg-black/85 p-2 sm:p-4"
    >
      <div className="relative flex w-full max-w-5xl max-h-[94%] flex-col overflow-hidden rounded-2xl border border-amber-400/40 bg-[#08101f] shadow-2xl">
        {/* Header */}
        <div className="flex flex-wrap items-center justify-between gap-2 border-b border-white/10 bg-[#0c182b] px-3 py-2.5 sm:px-5 sm:py-3">
          <div className="flex items-center gap-2.5 min-w-0">
            <Package className="h-5 w-5 text-amber-400 shrink-0" />
            <div className="min-w-0">
              <h2 className="font-display text-sm sm:text-lg font-extrabold text-white truncate">
                {isAr ? 'البكجات والكروت والتطوير' : 'Packs, Cards & Upgrades'}
              </h2>
              <p className="text-[10px] sm:text-[11px] text-slate-400">
                {isAr
                  ? `المفتوح: ${ownedCardIds.length} / ${PLAYER_CARDS.length} لاعب من كل الدوريات`
                  : `Unlocked: ${ownedCardIds.length} / ${PLAYER_CARDS.length} players across all leagues`}
              </p>
            </div>
          </div>

          <div className="flex items-center gap-2">
            <div className="flex items-center gap-1 rounded-lg border border-cyan-400/45 bg-cyan-500/15 px-2.5 py-1 text-[11px] font-black text-cyan-200 tabular-nums">
              <Gem className="h-3.5 w-3.5 text-cyan-300" />
              <span>{gems.toLocaleString('en-US')}</span>
            </div>
            <div className="flex items-center gap-1 rounded-lg border border-amber-400/45 bg-amber-500/15 px-2.5 py-1 text-[11px] font-black text-amber-200 tabular-nums">
              <Coins className="h-3.5 w-3.5 text-amber-300" />
              <span>{upgradeCoins.toLocaleString('en-US')}</span>
            </div>
            <button
              type="button"
              onClick={onOpenStore}
              className="hidden sm:inline-flex items-center gap-1.5 rounded-lg bg-emerald-500 px-3 py-1.5 text-[11px] font-black text-slate-950 hover:bg-emerald-400 cursor-pointer"
            >
              <ShoppingBag className="h-3.5 w-3.5" />
              <span>{isAr ? 'شحن المتجر' : 'Store'}</span>
            </button>
            <button
              type="button"
              onClick={() => {
                clearTimers();
                setStage('idle');
                onClose();
              }}
              className="flex h-9 w-9 items-center justify-center rounded-lg border border-white/15 bg-slate-800/80 text-slate-200 hover:bg-slate-700 cursor-pointer"
            >
              <X className="h-4 w-4" />
            </button>
          </div>
        </div>

        {/* Sub-Tabs */}
        {stage === 'idle' && (
          <div className="flex flex-wrap items-center justify-between gap-2 border-b border-white/10 bg-[#0a1324] px-3 py-2 sm:px-5">
            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={() => setTab('packs')}
                className={`min-h-[36px] rounded-lg px-3.5 py-1.5 text-xs font-extrabold cursor-pointer transition-colors ${
                  tab === 'packs'
                    ? 'bg-amber-400 text-slate-950'
                    : 'bg-slate-800/80 text-slate-300 hover:text-white'
                }`}
              >
                {isAr ? 'فتح البكجات' : 'Open Packs'}
              </button>
              <button
                type="button"
                onClick={() => setTab('collection')}
                className={`min-h-[36px] rounded-lg px-3.5 py-1.5 text-xs font-extrabold cursor-pointer transition-colors ${
                  tab === 'collection'
                    ? 'bg-amber-400 text-slate-950'
                    : 'bg-slate-800/80 text-slate-300 hover:text-white'
                }`}
              >
                {isAr
                  ? `الكروت والتطوير (${ownedCardIds.length})`
                  : `Cards & Upgrades (${ownedCardIds.length})`}
              </button>
            </div>
            <button
              type="button"
              onClick={onOpenStore}
              className="sm:hidden inline-flex items-center gap-1 rounded-lg bg-emerald-500 px-3 py-1.5 text-[11px] font-black text-slate-950 cursor-pointer"
            >
              <ShoppingBag className="h-3.5 w-3.5" />
              <span>{isAr ? 'شحن' : 'Store'}</span>
            </button>
          </div>
        )}

        {/* Body */}
        <div className="flex-1 overflow-y-auto overscroll-contain p-3 sm:p-5">
          {stage !== 'idle' && revealed ? (
            /* CINEMATIC 4-STAGE WALKOUT: SHAKING -> NATION -> CLUB -> POSITION -> FULL CARD */
            <div
              className={`relative flex min-h-[360px] sm:min-h-[420px] flex-col items-center justify-center overflow-hidden rounded-2xl border border-amber-400/35 bg-gradient-to-b ${rarityGlow} bg-[#060d1c] p-4 text-center`}
            >
              {/* Walkout Progress Step Indicator */}
              {stage !== 'shaking' && (
                <div className="mb-4 flex items-center gap-2 text-[10px] sm:text-xs font-extrabold">
                  {(['nation', 'club', 'position', 'reveal'] as const).map(
                    (s, i) => {
                      const activeIdx = ['nation', 'club', 'position', 'reveal'].indexOf(stage);
                      const isDone = i <= activeIdx;
                      const label =
                        s === 'nation'
                          ? isAr
                            ? '1. المنتخب'
                            : '1. Nation'
                          : s === 'club'
                            ? isAr
                              ? '2. النادي'
                              : '2. Club'
                            : s === 'position'
                              ? isAr
                                ? '3. المركز'
                                : '3. Position'
                              : isAr
                                ? '4. اللاعب'
                                : '4. Player';
                      return (
                        <span
                          key={s}
                          className={`rounded-md px-2 py-0.5 ${
                            isDone
                              ? 'bg-amber-400 text-slate-950'
                              : 'bg-slate-800/80 text-slate-500'
                          }`}
                        >
                          {label}
                        </span>
                      );
                    },
                  )}
                </div>
              )}

              {stage !== 'reveal' && (
                <button
                  type="button"
                  onClick={handleSkipWalkout}
                  className="absolute left-3 top-3 inline-flex items-center gap-1 rounded-lg border border-white/20 bg-slate-900/80 px-2.5 py-1 text-[11px] font-bold text-slate-200 hover:bg-slate-800 cursor-pointer"
                >
                  <SkipForward className="h-3.5 w-3.5" />
                  <span>{isAr ? 'تخطي' : 'Skip'}</span>
                </button>
              )}

              {stage === 'shaking' && (
                <div className="flex flex-col items-center gap-4">
                  <div className="flex h-48 w-36 animate-bounce items-center justify-center rounded-2xl border-2 border-amber-300 bg-gradient-to-b from-amber-400/40 via-[#122442] to-[#071020] shadow-[0_0_70px_rgba(251,191,36,0.55)]">
                    <Sparkles className="h-14 w-14 text-amber-300 animate-spin" />
                  </div>
                  <div className="font-display text-lg font-black text-amber-300">
                    {isAr
                      ? `جاري فتح ${PACK_DEFINITIONS.find((p) => p.id === activePackId)?.titleAr ?? 'البكج'}...`
                      : 'Opening Pack...'}
                  </div>
                </div>
              )}

              {stage === 'nation' && (
                <div className="flex flex-col items-center gap-4 animate-pulse">
                  <div className="text-xs font-extrabold tracking-widest text-amber-300 uppercase">
                    {isAr ? 'المنتخب' : 'NATIONAL TEAM'}
                  </div>
                  <div className="rounded-2xl border-2 border-amber-400/70 bg-slate-950/70 p-4 shadow-[0_0_60px_rgba(251,191,36,0.45)]">
                    <NationFlag
                      code={revealed.card.nationCode}
                      className="h-24 w-36 sm:h-28 sm:w-44 rounded-lg border border-white/40 shadow-2xl"
                    />
                  </div>
                  <div className="font-display text-2xl sm:text-4xl font-black text-white drop-shadow">
                    {isAr
                      ? revealed.card.nationNameAr || revealed.card.nationName
                      : revealed.card.nationName}
                  </div>
                </div>
              )}

              {stage === 'club' && (
                <div className="flex flex-col items-center gap-4 animate-pulse">
                  <div className="text-xs font-extrabold tracking-widest text-amber-300 uppercase">
                    {isAr ? 'النادي والدوري' : 'CLUB & LEAGUE'}
                  </div>
                  <div
                    className="flex h-32 w-32 sm:h-36 sm:w-36 flex-col items-center justify-center rounded-full border-4 border-amber-300 shadow-[0_0_65px_rgba(251,191,36,0.5)]"
                    style={{
                      background: `radial-gradient(circle, ${revealed.card.accentColor}cc, #0a1426 85%)`,
                    }}
                  >
                    <Shield className="h-12 w-12 text-white mb-1 drop-shadow" />
                    <span className="font-display text-lg sm:text-xl font-black tracking-wider text-white">
                      {revealed.card.clubTag}
                    </span>
                  </div>
                  <div className="font-display text-2xl sm:text-4xl font-black text-white">
                    {isAr
                      ? revealed.card.clubNameAr || revealed.card.clubName || revealed.card.clubTag
                      : revealed.card.clubName || revealed.card.clubTag}
                  </div>
                  <div className="rounded-lg border border-amber-400/40 bg-amber-500/15 px-3 py-1 text-xs font-extrabold text-amber-200">
                    {isAr
                      ? revealed.card.leagueAr || revealed.card.league
                      : revealed.card.league}
                  </div>
                </div>
              )}

              {stage === 'position' && (
                <div className="flex flex-col items-center gap-3 animate-pulse">
                  <div className="text-xs font-extrabold tracking-widest text-amber-300 uppercase">
                    {isAr ? 'المركز والتقييم' : 'POSITION & RATING'}
                  </div>
                  <div className="flex h-32 w-32 sm:h-40 sm:w-40 flex-col items-center justify-center rounded-2xl border-4 border-amber-300 bg-gradient-to-b from-[#1e2f4f] to-[#0a1324] shadow-[0_0_70px_rgba(251,191,36,0.6)]">
                    <span className="font-display text-5xl sm:text-6xl font-black text-amber-300 leading-none">
                      {displayPos(revealed.card.position)}
                    </span>
                    <span className="mt-1 font-display text-sm font-black text-white/90">
                      #{revealed.card.number}
                    </span>
                  </div>
                  <div className="font-display text-xl sm:text-3xl font-black text-white">
                    {isAr ? posLabelAr(revealed.card.position) : displayPos(revealed.card.position)}{' '}
                    · <span className="text-amber-300">{revealed.card.ovr}+</span>
                  </div>
                </div>
              )}

              {stage === 'reveal' && (
                <div className="flex flex-col items-center gap-3.5">
                  <div className="flex items-center gap-2 rounded-lg border border-amber-300/65 bg-amber-400/18 px-3.5 py-1 text-xs font-extrabold text-amber-200">
                    <Trophy className="h-4 w-4 text-amber-300" />
                    <span>
                      {revealed.isDuplicate
                        ? isAr
                          ? `كرت مكرر · استرجعت +${revealed.refundGems} جوهرة`
                          : `Duplicate · Refunded +${revealed.refundGems} Gems`
                        : isAr
                          ? 'نجم جديد انضم لناديك!'
                          : 'New Star Signed!'}
                    </span>
                  </div>

                  <div className="drop-shadow-[0_0_48px_rgba(251,191,36,0.5)]">
                    <PlayerCardView
                      card={getUpgradedCard(
                        revealed.card,
                        cardLevels[revealed.card.id] || 0,
                      )}
                      lang={lang}
                      size="lg"
                      level={cardLevels[revealed.card.id] || 0}
                      badgeTag={
                        revealed.isDuplicate ? `+${revealed.refundGems}G` : 'NEW'
                      }
                    />
                  </div>

                  <div className="font-display text-base sm:text-xl font-black text-white">
                    {isAr ? revealed.card.nameAr : revealed.card.name} ·{' '}
                    <span className="text-amber-300">
                      {isAr
                        ? revealed.card.clubNameAr || revealed.card.clubName
                        : revealed.card.clubName}
                    </span>
                  </div>

                  <div className="flex flex-wrap items-center justify-center gap-2.5">
                    <button
                      type="button"
                      onClick={() => {
                        setStage('idle');
                        setRevealed(null);
                      }}
                      className="min-h-[42px] rounded-xl bg-emerald-500 px-6 py-2 text-sm font-black text-slate-950 hover:bg-emerald-400 cursor-pointer"
                    >
                      {isAr ? 'استلام والعودة' : 'Claim & Continue'}
                    </button>
                    <button
                      type="button"
                      onClick={() => {
                        setSelectedCardId(revealed.card.id);
                        setStage('idle');
                        setRevealed(null);
                        setTab('collection');
                      }}
                      className="min-h-[42px] inline-flex items-center gap-1.5 rounded-xl border border-amber-400/50 bg-amber-500/20 px-4 py-2 text-xs font-extrabold text-amber-200 hover:bg-amber-500/30 cursor-pointer"
                    >
                      <ArrowUpCircle className="h-4 w-4" />
                      <span>{isAr ? 'تطوير اللاعب' : 'Upgrade Card'}</span>
                    </button>
                  </div>
                </div>
              )}
            </div>
          ) : tab === 'packs' ? (
            <div className="space-y-4">
              <div className="flex flex-wrap items-center justify-between gap-2 rounded-xl border border-amber-400/35 bg-amber-500/10 px-4 py-2.5 text-xs text-amber-100">
                <span>
                  {isAr
                    ? 'افتح باقات من كل الدوريات مع أنيميشن كشف كامل: المنتخب ← النادي ← المركز ← اللاعب!'
                    : 'Open packs across all major leagues with full walkout reveal: Nation → Club → Position → Card!'}
                </span>
                <button
                  type="button"
                  onClick={onOpenStore}
                  className="inline-flex items-center gap-1 rounded-lg bg-emerald-500 px-3 py-1.5 text-[11px] font-black text-slate-950 hover:bg-emerald-400 cursor-pointer shrink-0"
                >
                  <ShoppingBag className="h-3.5 w-3.5" />
                  <span>{isAr ? 'اشحن جواهر (5000 بـ 50ج)' : 'Top Up (5000G / 50 EGP)'}</span>
                </button>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                {PACK_DEFINITIONS.map((pack) => {
                  const canAfford = gems >= pack.costGems;
                  const borderTheme =
                    pack.id === 'legend'
                      ? 'border-amber-300/80 bg-gradient-to-b from-[#1a243d] to-[#0a1222] shadow-[0_0_28px_rgba(251,191,36,0.22)]'
                      : pack.id === 'gold'
                        ? 'border-yellow-400/60 bg-gradient-to-b from-[#162036] to-[#091120]'
                        : 'border-amber-700/70 bg-gradient-to-b from-[#151c2d] to-[#09101d]';
                  const badgeColor =
                    pack.id === 'legend'
                      ? 'bg-amber-400 text-slate-950'
                      : pack.id === 'gold'
                        ? 'bg-yellow-500 text-slate-950'
                        : 'bg-amber-700 text-white';

                  return (
                    <div
                      key={pack.id}
                      className={`flex flex-col justify-between rounded-2xl border p-4 ${borderTheme}`}
                    >
                      <div>
                        <div className="flex items-center justify-between gap-2">
                          <span
                            className={`rounded-md px-2 py-0.5 text-[10px] font-black uppercase ${badgeColor}`}
                          >
                            OVR {pack.minOvr}–{pack.maxOvr}
                          </span>
                          <Sparkles className="h-4 w-4 text-amber-300" />
                        </div>

                        <h3 className="mt-3 font-display text-lg font-black text-white">
                          {isAr ? pack.titleAr : pack.titleEn}
                        </h3>
                        <p className="mt-1 text-xs text-slate-300 leading-relaxed">
                          {isAr ? pack.subtitleAr : pack.subtitleEn}
                        </p>

                        <div className="mt-3 grid grid-cols-3 gap-1.5 rounded-lg border border-white/10 bg-black/30 p-2 text-center text-[10px] tabular-nums">
                          <div>
                            <div className="text-amber-500 font-bold">
                              {pack.weights.bronze}%
                            </div>
                            <div className="text-slate-400">
                              {isAr ? 'برونز' : 'Bronze'}
                            </div>
                          </div>
                          <div>
                            <div className="text-yellow-300 font-bold">
                              {pack.weights.gold}%
                            </div>
                            <div className="text-slate-400">
                              {isAr ? 'ذهبي' : 'Gold'}
                            </div>
                          </div>
                          <div>
                            <div className="text-amber-200 font-bold">
                              {pack.weights.icon}%
                            </div>
                            <div className="text-slate-400">
                              {isAr ? 'أساطير' : 'Icon'}
                            </div>
                          </div>
                        </div>
                      </div>

                      <button
                        type="button"
                        disabled={!canAfford}
                        onClick={() => handleBuyPack(pack.id, pack.costGems)}
                        className={`mt-4 flex min-h-[44px] w-full items-center justify-center gap-2 rounded-xl px-4 py-2.5 text-sm font-black transition-colors ${
                          canAfford
                            ? 'bg-amber-400 text-slate-950 hover:bg-amber-300 cursor-pointer shadow-lg'
                            : 'bg-slate-800 text-slate-500 cursor-not-allowed'
                        }`}
                      >
                        <Gem className="h-4 w-4" />
                        <span className="tabular-nums">{pack.costGems}</span>
                        <span>
                          {canAfford
                            ? isAr
                              ? 'افتح البكج'
                              : 'Open Pack'
                            : isAr
                              ? 'اشحن جواهر'
                              : 'Need Gems'}
                        </span>
                      </button>
                    </div>
                  );
                })}
              </div>
            </div>
          ) : (
            <div className="space-y-4">
              {/* League Filters */}
              <div className="flex flex-wrap items-center gap-1.5">
                {CARD_LEAGUES.map((lg) => (
                  <button
                    key={lg.id}
                    type="button"
                    onClick={() => setLeagueFilter(lg.id)}
                    className={`rounded-lg px-2.5 py-1 text-[11px] font-extrabold cursor-pointer transition-colors ${
                      leagueFilter === lg.id
                        ? 'bg-amber-400 text-slate-950'
                        : 'border border-white/10 bg-slate-900 text-slate-300 hover:bg-slate-800'
                    }`}
                  >
                    {isAr ? lg.labelAr : lg.labelEn}
                  </button>
                ))}
              </div>

              {/* Selected Card Upgrade Inspector */}
              {selectedCardDisplay && selectedNextCard && (
                <div className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-cyan-400/50 bg-[#0d1c33] p-3.5 shadow-xl">
                  <div className="flex items-center gap-3">
                    <PlayerCardView
                      card={selectedCardDisplay}
                      lang={lang}
                      size="xs"
                      level={selectedLevel}
                      locked={!selectedOwned}
                    />
                    <div>
                      <div className="font-display text-sm sm:text-base font-black text-white">
                        {isAr ? selectedCardDisplay.nameAr : selectedCardDisplay.name}{' '}
                        <span className="text-amber-300">
                          OVR {selectedCardDisplay.ovr}
                        </span>
                      </div>
                      <div className="text-[11px] text-slate-300">
                        {isAr
                          ? `${selectedCardDisplay.clubNameAr || selectedCardDisplay.clubName} · ${selectedCardDisplay.leagueAr || selectedCardDisplay.league}`
                          : `${selectedCardDisplay.clubName} · ${selectedCardDisplay.league}`}
                      </div>
                      <div className="mt-1 text-[11px] font-extrabold text-cyan-300">
                        {selectedLevel >= MAX_CARD_LEVEL
                          ? isAr
                            ? 'أقصى مستوى تطوير (+6 MAX)'
                            : 'MAX Upgrade Level (+6)'
                          : isAr
                            ? `التطوير التالي: +${selectedLevel} ← +${selectedLevel + 1} (OVR ${selectedNextCard.ovr}) · التكلفة تضاعف كل مرة`
                            : `Next: +${selectedLevel} → +${selectedLevel + 1} (OVR ${selectedNextCard.ovr}) · Doubles each level`}
                      </div>
                    </div>
                  </div>

                  <div className="flex items-center gap-2">
                    {selectedOwned && selectedLevel < MAX_CARD_LEVEL ? (
                      <button
                        type="button"
                        disabled={upgradeCoins < selectedCost}
                        onClick={() => {
                          onUpgradeCard(selectedCardDisplay.id);
                          sfx.playCrowdCheerSwell(0.45);
                        }}
                        className={`inline-flex min-h-[42px] items-center gap-2 rounded-xl px-4 py-2 text-xs font-black transition-colors ${
                          upgradeCoins >= selectedCost
                            ? 'bg-cyan-400 text-slate-950 hover:bg-cyan-300 cursor-pointer shadow'
                            : 'bg-slate-800 text-slate-500 cursor-not-allowed'
                        }`}
                      >
                        <ArrowUpCircle className="h-4 w-4" />
                        <span className="tabular-nums">
                          {selectedCost.toLocaleString('en-US')}
                        </span>
                        <span>
                          {isAr ? 'عملة تطوير · طوّر الآن' : 'Coins · Upgrade'}
                        </span>
                      </button>
                    ) : !selectedOwned ? (
                      <span className="rounded-lg border border-white/15 bg-slate-900 px-3 py-2 text-[11px] font-bold text-slate-400">
                        {isAr ? 'افتح الكرت أولاً من البكجات أو المتجر' : 'Unlock card first'}
                      </span>
                    ) : (
                      <span className="rounded-lg border border-amber-400/50 bg-amber-500/20 px-3 py-2 text-[11px] font-black text-amber-200">
                        MAX +6
                      </span>
                    )}
                    <button
                      type="button"
                      onClick={() => setSelectedCardId(null)}
                      className="rounded-lg border border-white/10 bg-slate-800 px-2.5 py-2 text-[11px] text-slate-300 cursor-pointer"
                    >
                      ✕
                    </button>
                  </div>
                </div>
              )}

              <div className="flex flex-wrap items-center justify-center gap-3">
                {filteredCards.map((raw) => {
                  const owned = ownedCardIds.includes(raw.id);
                  const lvl = cardLevels[raw.id] || 0;
                  const c = getUpgradedCard(raw, lvl);
                  return (
                    <PlayerCardView
                      key={c.id}
                      card={c}
                      lang={lang}
                      size="sm"
                      level={lvl}
                      selected={selectedCardId === c.id}
                      locked={!owned}
                      badgeTag={
                        c.isFreeStarter ? (isAr ? 'مجاني' : 'FREE') : undefined
                      }
                      onClick={() => setSelectedCardId(c.id)}
                    />
                  );
                })}
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
