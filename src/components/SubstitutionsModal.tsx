import { ArrowLeftRight, X } from 'lucide-react';
import { useState } from 'react';
import type { BenchSubHud, Language, SquadMemberHud } from '../game/types';

interface SubstitutionsModalProps {
  open: boolean;
  lang: Language;
  starters: SquadMemberHud[];
  benchSubs: BenchSubHud[];
  subsUsedCount: number;
  onSubstitute: (starterIndex: number, subIndex: number) => void;
  onClose: () => void;
}

export function SubstitutionsModal({
  open,
  lang,
  starters,
  benchSubs,
  subsUsedCount,
  onSubstitute,
  onClose,
}: SubstitutionsModalProps) {
  const [selectedStarter, setSelectedStarter] = useState<number | null>(null);
  if (!open) return null;
  const isAr = lang === 'ar';

  return (
    <div
      dir={isAr ? 'rtl' : 'ltr'}
      className="fixed inset-0 z-40 flex items-center justify-center bg-black/75 p-3 sm:p-5"
    >
      <div className="flex w-full max-w-2xl max-h-[90%] flex-col overflow-hidden rounded-2xl border border-amber-400/40 bg-[#091321] shadow-2xl">
        <div className="flex items-center justify-between border-b border-white/10 bg-[#0e1c30] px-4 py-3">
          <div className="flex items-center gap-2">
            <ArrowLeftRight className="h-5 w-5 text-amber-300" />
            <div>
              <h3 className="font-display text-sm sm:text-base font-extrabold text-white">
                {isAr ? 'تبديلات الفريق (3 بدلاء)' : 'Squad Substitutions (3 Subs)'}
              </h3>
              <p className="text-[11px] text-slate-300">
                {isAr
                  ? `التبديلات المستخدمة: ${subsUsedCount} / 3 — اختر لاعباً من الملعب ثم البديل`
                  : `Subs used: ${subsUsedCount} / 3 — Pick an active player then a bench sub`}
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="flex h-9 w-9 items-center justify-center rounded-lg border border-white/15 bg-slate-800 text-slate-200 hover:bg-slate-700 cursor-pointer"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        <div className="flex-1 overflow-y-auto overscroll-contain p-4 grid grid-cols-1 sm:grid-cols-2 gap-4">
          {/* Active On-Pitch Players */}
          <div className="space-y-2">
            <div className="text-xs font-extrabold text-emerald-300">
              {isAr ? 'اللاعبون في الملعب (5)' : 'On Pitch (5)'}
            </div>
            {starters.map((p, idx) => {
              const stamPct = Math.round((p.stamina ?? 1) * 100);
              const active = selectedStarter === idx;
              return (
                <button
                  key={`${p.index}-${p.number}-${p.name}`}
                  type="button"
                  onClick={() => setSelectedStarter(idx)}
                  className={`flex w-full items-center justify-between gap-2 rounded-xl border p-2.5 text-start transition-colors cursor-pointer ${
                    active
                      ? 'border-amber-400 bg-amber-500/20'
                      : 'border-white/10 bg-slate-900/80 hover:border-white/25'
                  }`}
                >
                  <div className="flex items-center gap-2 min-w-0">
                    <span className="flex h-7 w-7 items-center justify-center rounded-full bg-slate-800 border border-amber-300/40 text-[10px] font-black text-amber-200 shrink-0">
                      #{p.number}
                    </span>
                    <div className="min-w-0">
                      <div className="truncate text-xs font-bold text-white">
                        {p.name}
                      </div>
                      <div className="text-[10px] text-slate-400 uppercase">
                        {p.role} {p.ovr ? `· OVR ${p.ovr}` : ''}
                      </div>
                    </div>
                  </div>
                  <div className="w-16 shrink-0 text-end">
                    <div className="text-[10px] font-bold text-emerald-300 tabular-nums">
                      {stamPct}%
                    </div>
                    <div className="mt-0.5 h-1.5 w-full overflow-hidden rounded bg-slate-800">
                      <div
                        className="h-full bg-emerald-400"
                        style={{ width: `${Math.max(5, stamPct)}%` }}
                      />
                    </div>
                  </div>
                </button>
              );
            })}
          </div>

          {/* 3 Bench Subs */}
          <div className="space-y-2">
            <div className="text-xs font-extrabold text-amber-300">
              {isAr ? 'دكة البدلاء (3)' : 'Bench Substitutes (3)'}
            </div>
            {benchSubs.map((sub) => {
              const canSwap = selectedStarter !== null && !sub.used;
              return (
                <button
                  key={`sub-${sub.subIndex}-${sub.cardId}`}
                  type="button"
                  disabled={!canSwap}
                  onClick={() => {
                    if (selectedStarter === null || sub.used) return;
                    onSubstitute(selectedStarter, sub.subIndex);
                    setSelectedStarter(null);
                    onClose();
                  }}
                  className={`flex w-full items-center justify-between gap-2 rounded-xl border p-2.5 text-start transition-colors ${
                    sub.used
                      ? 'border-white/5 bg-slate-900/40 opacity-45 cursor-not-allowed'
                      : canSwap
                        ? 'border-emerald-400/70 bg-emerald-500/15 hover:bg-emerald-500/25 cursor-pointer'
                        : 'border-white/10 bg-slate-900/80 opacity-80 cursor-default'
                  }`}
                >
                  <div className="flex items-center gap-2 min-w-0">
                    <span className="flex h-7 w-7 items-center justify-center rounded-full bg-amber-400/20 border border-amber-300/60 text-[10px] font-black text-amber-200 shrink-0">
                      {sub.ovr}
                    </span>
                    <div className="min-w-0">
                      <div className="truncate text-xs font-bold text-white">
                        {isAr ? sub.nameAr : sub.name}
                      </div>
                      <div className="text-[10px] text-amber-300 uppercase">
                        {sub.position} · #{sub.number}
                      </div>
                    </div>
                  </div>
                  <span className="rounded-md bg-slate-950/70 px-2 py-1 text-[10px] font-extrabold text-emerald-300 shrink-0">
                    {sub.used
                      ? isAr
                        ? 'تم نزوله'
                        : 'USED'
                      : selectedStarter !== null
                        ? isAr
                          ? 'دخول الآن'
                          : 'SWAP IN'
                        : isAr
                          ? '100% لياقة'
                          : '100% FIT'}
                  </span>
                </button>
              );
            })}
          </div>
        </div>
      </div>
    </div>
  );
}
