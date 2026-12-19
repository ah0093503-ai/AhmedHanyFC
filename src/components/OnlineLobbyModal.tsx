import {
  Check,
  Copy,
  Globe,
  Loader2,
  Shield,
  Target,
  User,
  Users,
  Wifi,
  X,
} from 'lucide-react';
import { useState } from 'react';
import { computeTeamOvr, getCardById, getUpgradedCard } from '../game/cards';
import type { OnlineLobbyStatus } from '../game/onlineClient';
import type {
  CardLevelsMap,
  Language,
  OnlineGameMode,
  SquadLineupConfig,
} from '../game/types';

interface OnlineLobbyModalProps {
  open: boolean;
  lang: Language;
  status: OnlineLobbyStatus;
  roomCode: string | null;
  errorMessage: string | null;
  selectedMode: OnlineGameMode;
  squad: SquadLineupConfig;
  ownedCardIds: string[];
  cardLevels?: CardLevelsMap;
  selected1v1CardId: string;
  selected2v2CardIds: [string, string];
  pingMs: number | null;
  onSelectMode: (mode: OnlineGameMode) => void;
  onSelect1v1Card: (cardId: string) => void;
  onSelect2v2Cards: (pair: [string, string]) => void;
  onQuickMatch: () => void;
  onCancelSearch: () => void;
  onCreateRoom: () => void;
  onJoinRoom: (code: string) => void;
  onOpenSquadBuilder: () => void;
  onClose: () => void;
}

export function OnlineLobbyModal({
  open,
  lang,
  status,
  roomCode,
  errorMessage,
  selectedMode,
  squad,
  ownedCardIds,
  cardLevels = {},
  selected1v1CardId,
  selected2v2CardIds,
  pingMs,
  onSelectMode,
  onSelect1v1Card,
  onSelect2v2Cards,
  onQuickMatch,
  onCancelSearch,
  onCreateRoom,
  onJoinRoom,
  onOpenSquadBuilder,
  onClose,
}: OnlineLobbyModalProps) {
  const [joinInput, setJoinInput] = useState('');
  const [copied, setCopied] = useState(false);

  if (!open) return null;
  const isAr = lang === 'ar';
  const teamOvr = computeTeamOvr(squad);

  const pickerCards = Array.from(
    new Set([...squad.starters, ...squad.subs, ...ownedCardIds]),
  )
    .map((id) => getUpgradedCard(getCardById(id), cardLevels[id] || 0))
    .sort((a, b) => b.ovr - a.ovr);

  const toggle2v2Card = (cardId: string) => {
    const [a, b] = selected2v2CardIds;
    if (a === cardId || b === cardId) return;
    onSelect2v2Cards([b, cardId]);
  };

  const handleCopyCode = () => {
    if (!roomCode) return;
    navigator.clipboard?.writeText(roomCode).catch(() => {});
    setCopied(true);
    setTimeout(() => setCopied(false), 1800);
  };

  const modeOptions: {
    id: OnlineGameMode;
    title: string;
    desc: string;
    Icon: typeof Users;
  }[] = [
    {
      id: 'squad_5v5',
      title: isAr ? 'تشكيلتي (5+3)' : 'Squad (5+3)',
      desc: isAr
        ? '5 أساسيين + 3 بدلاء ضد تشكيلة الخصم'
        : '5 starters + 3 live subs vs rival',
      Icon: Users,
    },
    {
      id: '2v2',
      title: isAr ? '2 ضد 2 أونلاين' : '2v2 Online',
      desc: isAr
        ? 'اختر لاعبين اثنين من تشكيلتك للمواجهة'
        : 'Pick 2 players from your squad to duo',
      Icon: Users,
    },
    {
      id: '1v1',
      title: isAr ? '1 ضد 1 أونلاين' : '1v1 Online',
      desc: isAr
        ? 'اختر نجمك من تشكيلتك لمواجهة فردية'
        : 'Pick 1 star from your squad for 1v1',
      Icon: User,
    },
    {
      id: 'penalties',
      title: isAr ? 'ضربات جزاء' : 'Penalties',
      desc: isAr
        ? 'سدد وتصدّى مباشرة ضد حارس حقيقي'
        : 'Shoot and dive live vs human keeper',
      Icon: Target,
    },
  ];

  const isBusy =
    status === 'connecting' ||
    status === 'searching' ||
    status === 'waiting_friend' ||
    status === 'matched';

  return (
    <div
      dir={isAr ? 'rtl' : 'ltr'}
      className="fixed inset-0 z-40 flex items-center justify-center bg-black/80 p-3 sm:p-5"
    >
      <div className="flex w-full max-w-2xl max-h-[92%] flex-col overflow-hidden rounded-2xl border border-cyan-400/40 bg-[#091322] shadow-2xl">
        {/* Header */}
        <div className="flex items-center justify-between border-b border-white/10 bg-[#0d1c30] px-4 py-3 sm:px-5">
          <div className="flex items-center gap-2.5">
            <Globe className="h-5 w-5 text-cyan-400 shrink-0" />
            <div>
              <h2 className="font-display text-base sm:text-lg font-extrabold text-white">
                {isAr ? 'اللعب الأونلاين المباشر' : 'Online Multiplayer Arena'}
              </h2>
              <p className="text-[11px] text-slate-300">
                {isAr
                  ? 'خادم لعب فوري — مطابقة سريعة أو غرفة خاصة مع صديق'
                  : 'Real-time WebSocket match rooms — Quick Match or Friend Code'}
              </p>
            </div>
          </div>

          <div className="flex items-center gap-2">
            {pingMs !== null && (
              <span className="flex items-center gap-1 rounded-md border border-emerald-400/40 bg-emerald-500/15 px-2 py-1 text-[11px] font-bold text-emerald-300 tabular-nums">
                <Wifi className="h-3.5 w-3.5" />
                {pingMs}ms
              </span>
            )}
            <button
              type="button"
              onClick={() => {
                if (isBusy) onCancelSearch();
                onClose();
              }}
              className="flex h-10 w-10 items-center justify-center rounded-lg border border-white/15 bg-slate-800/80 text-slate-200 hover:bg-slate-700 cursor-pointer"
            >
              <X className="h-4 w-4" />
            </button>
          </div>
        </div>

        <div className="flex-1 overflow-y-auto overscroll-contain p-4 sm:p-5 space-y-4">
          {/* Active Squad Preview Strip */}
          <div className="flex flex-wrap items-center justify-between gap-2 rounded-xl border border-amber-400/35 bg-amber-500/10 px-3.5 py-2.5">
            <div className="flex items-center gap-2 text-xs font-bold text-amber-100">
              <Shield className="h-4 w-4 text-amber-300" />
              <span>
                {isAr
                  ? `قوة تشكيلتك الحالية: OVR ${teamOvr}`
                  : `Active Squad Rating: OVR ${teamOvr}`}
              </span>
            </div>
            <button
              type="button"
              disabled={isBusy}
              onClick={onOpenSquadBuilder}
              className="rounded-lg border border-amber-300/60 bg-amber-400/20 px-3 py-1.5 text-[11px] font-extrabold text-amber-200 hover:bg-amber-400/30 cursor-pointer disabled:opacity-50"
            >
              {isAr ? 'تعديل التشكيلة 5+3' : 'Edit 5+3 Squad'}
            </button>
          </div>

          {/* Mode Selection */}
          <div>
            <div className="mb-2 text-xs font-bold text-slate-300">
              {isAr ? 'اختر نوع المباراة الأونلاين' : 'Select Online Mode'}
            </div>
            <div className="grid grid-cols-2 lg:grid-cols-4 gap-2">
              {modeOptions.map(({ id, title, desc, Icon }) => {
                const active = selectedMode === id;
                return (
                  <button
                    key={id}
                    type="button"
                    disabled={isBusy}
                    onClick={() => onSelectMode(id)}
                    className={`min-h-[78px] rounded-xl border p-2.5 text-start transition-colors cursor-pointer disabled:opacity-60 ${
                      active
                        ? 'border-cyan-400 bg-cyan-500/18'
                        : 'border-white/10 bg-slate-900/80 hover:border-white/25'
                    }`}
                  >
                    <div className="flex items-center justify-between gap-1.5">
                      <span className="font-display text-xs font-black text-white">
                        {title}
                      </span>
                      <Icon
                        className={`h-4 w-4 shrink-0 ${
                          active ? 'text-cyan-300' : 'text-slate-500'
                        }`}
                      />
                    </div>
                    <p className="mt-1 text-[10px] text-slate-300 leading-snug">
                      {desc}
                    </p>
                  </button>
                );
              })}
            </div>
          </div>

          {/* Inline Squad Picker for Online 1v1 and 2v2 */}
          {(selectedMode === '1v1' || selectedMode === '2v2') && (
            <div className="rounded-xl border border-amber-400/35 bg-slate-900/85 p-3">
              <div className="mb-2 flex items-center justify-between gap-2">
                <span className="text-xs font-extrabold text-amber-300">
                  {selectedMode === '1v1'
                    ? isAr
                      ? 'اختر لاعبك من تشكيلتك (1 ضد 1):'
                      : 'Choose 1 player from your squad:'
                    : isAr
                      ? 'اختر لاعبين اثنين من تشكيلتك (2 ضد 2):'
                      : 'Choose 2 players from your squad:'}
                </span>
                <span className="text-[10px] font-bold text-slate-400 tabular-nums">
                  {selectedMode === '1v1' ? '1 / 1' : '2 / 2'}
                </span>
              </div>
              <div className="flex gap-2 overflow-x-auto pb-1.5">
                {pickerCards.map((card) => {
                  const isPicked =
                    selectedMode === '1v1'
                      ? selected1v1CardId === card.id
                      : selected2v2CardIds.includes(card.id);
                  return (
                    <button
                      key={card.id}
                      type="button"
                      disabled={isBusy}
                      onClick={() =>
                        selectedMode === '1v1'
                          ? onSelect1v1Card(card.id)
                          : toggle2v2Card(card.id)
                      }
                      className={`shrink-0 flex items-center gap-2 rounded-xl border px-2.5 py-2 text-start transition-colors cursor-pointer disabled:opacity-60 ${
                        isPicked
                          ? 'border-amber-400 bg-amber-400/20'
                          : 'border-white/12 bg-slate-950/75 hover:border-white/30'
                      }`}
                    >
                      <div className="h-9 w-9 shrink-0 overflow-hidden rounded-full border border-white/25 bg-slate-800">
                        {card.photoUrl ? (
                          <img
                            src={card.photoUrl}
                            alt={card.name}
                            className="h-full w-full object-cover object-top"
                          />
                        ) : (
                          <div className="flex h-full w-full items-center justify-center bg-slate-700 text-xs font-black text-white">
                            #{card.number}
                          </div>
                        )}
                      </div>
                      <div className="min-w-0">
                        <div className="text-[11px] font-black text-white whitespace-nowrap">
                          {isAr ? card.nameAr : card.shortName}
                        </div>
                        <div className="flex items-center gap-1.5 text-[10px] font-extrabold text-amber-300 tabular-nums">
                          <span>{card.ovr}</span>
                          <span className="text-slate-400">{card.position}</span>
                        </div>
                      </div>
                    </button>
                  );
                })}
              </div>
            </div>
          )}

          {/* Error Notice */}
          {status === 'error' && errorMessage && (
            <div className="rounded-xl border border-rose-400/50 bg-rose-500/15 px-3.5 py-2.5 text-xs font-bold text-rose-200">
              {errorMessage}
            </div>
          )}

          {/* Active Waiting State OR Action Buttons */}
          {status === 'searching' || status === 'connecting' ? (
            <div className="flex flex-col items-center gap-3 rounded-2xl border border-cyan-400/40 bg-cyan-500/10 p-5 text-center">
              <Loader2 className="h-8 w-8 animate-spin text-cyan-300" />
              <div className="font-display text-sm font-extrabold text-white">
                {status === 'connecting'
                  ? isAr
                    ? 'جاري الاتصال بخادم اللعب...'
                    : 'Connecting to match server...'
                  : isAr
                    ? 'جاري البحث عن منافس حقيقي متصل الآن...'
                    : 'Searching for an online opponent...'}
              </div>
              <p className="text-[11px] text-slate-300">
                {isAr
                  ? 'افتح اللعبة من متصفح آخر أو أرسل كود غرفة لصديقك للعب فوراً'
                  : 'Waiting for another real player in queue — or use a Friend Code to play immediately'}
              </p>
              <button
                type="button"
                onClick={onCancelSearch}
                className="min-h-[42px] rounded-xl border border-rose-400/50 bg-rose-500/20 px-5 py-2 text-xs font-extrabold text-rose-200 hover:bg-rose-500/30 cursor-pointer"
              >
                {isAr ? 'إلغاء البحث' : 'Cancel Search'}
              </button>
            </div>
          ) : status === 'waiting_friend' && roomCode ? (
            <div className="flex flex-col items-center gap-3 rounded-2xl border border-amber-400/50 bg-amber-500/10 p-5 text-center">
              <div className="text-xs font-bold text-amber-200">
                {isAr
                  ? 'أرسل هذا الكود لصديقك ليدخل الغرفة فوراً:'
                  : 'Share this Room Code with your friend to start:'}
              </div>
              <div className="flex items-center gap-2">
                <span className="rounded-xl border border-amber-300 bg-slate-950 px-5 py-2 font-display text-2xl font-black tracking-[0.25em] text-amber-300 select-all">
                  {roomCode}
                </span>
                <button
                  type="button"
                  onClick={handleCopyCode}
                  className="flex h-11 items-center gap-1.5 rounded-xl border border-white/15 bg-slate-800 px-3 text-xs font-bold text-white hover:bg-slate-700 cursor-pointer"
                >
                  {copied ? (
                    <Check className="h-4 w-4 text-emerald-400" />
                  ) : (
                    <Copy className="h-4 w-4" />
                  )}
                  <span>{copied ? (isAr ? 'تم النسخ' : 'Copied') : isAr ? 'نسخ' : 'Copy'}</span>
                </button>
              </div>
              <div className="flex items-center gap-2 text-xs text-slate-300">
                <Loader2 className="h-4 w-4 animate-spin text-amber-300" />
                <span>{isAr ? 'في انتظار دخول صديقك...' : 'Waiting for friend to join...'}</span>
              </div>
              <button
                type="button"
                onClick={onCancelSearch}
                className="min-h-[40px] rounded-lg border border-rose-400/45 bg-rose-500/15 px-4 py-1.5 text-xs font-bold text-rose-200 hover:bg-rose-500/25 cursor-pointer"
              >
                {isAr ? 'إغلاق الغرفة' : 'Close Room'}
              </button>
            </div>
          ) : (
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              {/* Quick Match */}
              <div className="flex flex-col justify-between rounded-xl border border-cyan-400/40 bg-slate-900/80 p-3.5">
                <div>
                  <h3 className="font-display text-sm font-black text-cyan-300">
                    {isAr ? 'مطابقة سريعة (Quick Match)' : 'Quick Matchmaking'}
                  </h3>
                  <p className="mt-1 text-[11px] text-slate-300">
                    {isAr
                      ? 'ابحث عن أي لاعب أونلاين جاهز في نفس المود وابدأ المباراة فوراً.'
                      : 'Automatically match with another live player in this mode.'}
                  </p>
                </div>
                <button
                  type="button"
                  onClick={onQuickMatch}
                  className="mt-3 min-h-[46px] w-full rounded-xl bg-cyan-400 px-4 py-2.5 text-sm font-black text-slate-950 hover:bg-cyan-300 cursor-pointer shadow"
                >
                  {isAr ? 'ابحث عن خصم الآن' : 'Find Opponent'}
                </button>
              </div>

              {/* Friend Room Code */}
              <div className="flex flex-col justify-between rounded-xl border border-amber-400/40 bg-slate-900/80 p-3.5 space-y-2.5">
                <div>
                  <h3 className="font-display text-sm font-black text-amber-300">
                    {isAr ? 'غرفة مع صديق (كود خاص)' : 'Play With a Friend'}
                  </h3>
                  <p className="mt-1 text-[11px] text-slate-300">
                    {isAr
                      ? 'أنشئ غرفة أو أدخل كود صديقك للعب معاً مباشرة.'
                      : 'Create a private code or enter a friend’s code.'}
                  </p>
                </div>
                <button
                  type="button"
                  onClick={onCreateRoom}
                  className="min-h-[42px] w-full rounded-xl border border-amber-300/60 bg-amber-400/20 px-3 py-2 text-xs font-black text-amber-200 hover:bg-amber-400/30 cursor-pointer"
                >
                  {isAr ? 'إنشاء غرفة جديدة بكود' : 'Create Private Room'}
                </button>
                <div className="flex items-center gap-2">
                  <input
                    type="text"
                    maxLength={6}
                    value={joinInput}
                    onChange={(e) => setJoinInput(e.target.value.toUpperCase())}
                    placeholder={isAr ? 'كود الغرفة' : 'ROOM CODE'}
                    className="min-h-[42px] flex-1 rounded-xl border border-white/15 bg-slate-950 px-3 text-center font-display text-sm font-bold tracking-widest text-white uppercase placeholder:text-slate-600 focus:border-cyan-400 focus:outline-none"
                  />
                  <button
                    type="button"
                    disabled={joinInput.trim().length < 4}
                    onClick={() => onJoinRoom(joinInput)}
                    className="min-h-[42px] rounded-xl bg-emerald-500 px-4 text-xs font-black text-slate-950 hover:bg-emerald-400 disabled:bg-slate-800 disabled:text-slate-500 cursor-pointer"
                  >
                    {isAr ? 'دخول' : 'Join'}
                  </button>
                </div>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
