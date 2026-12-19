import {
  Check,
  ChevronLeft,
  ChevronRight,
  ChevronsLeft,
  ChevronsRight,
  Eye,
  Gauge,
} from 'lucide-react';
import { COPY } from '../game/i18n';
import { Language } from '../game/types';

interface ModManagerModalProps {
  open: boolean;
  lang: Language;
  realismModApplied: boolean;
  onClose: () => void;
  onApplyPatch: () => void;
  onDisablePatch: () => void;
}

export function ModManagerModal({
  open,
  lang,
  realismModApplied,
  onClose,
  onApplyPatch,
  onDisablePatch,
}: ModManagerModalProps) {
  if (!open) return null;

  const t = COPY[lang];
  const isRtl = lang === 'ar';

  return (
    <div
      dir={isRtl ? 'rtl' : 'ltr'}
      className="fixed inset-0 z-40 flex items-center justify-center bg-black/78 p-3 sm:p-5 overflow-y-auto"
    >
      <div className="w-full max-w-3xl rounded-xl border border-cyan-400/50 bg-[#091522]/98 shadow-2xl overflow-hidden">
        {/* Top Header */}
        <div className="flex items-center justify-between border-b border-white/10 bg-[#0b1b2d] px-4 py-3 sm:px-6">
          <div className="flex items-center gap-3">
            <button
              type="button"
              onClick={onClose}
              aria-label="Back"
              className="flex h-8 w-8 items-center justify-center rounded-lg border border-white/20 bg-slate-900/90 text-slate-200 hover:border-cyan-400/60 hover:text-white transition-colors cursor-pointer"
            >
              {isRtl ? (
                <ChevronRight className="h-4 w-4" />
              ) : (
                <ChevronLeft className="h-4 w-4" />
              )}
            </button>
            <span className="font-display text-sm sm:text-base font-bold tracking-wider text-slate-100 uppercase">
              {t.modManagerHeader}
            </span>
          </div>

          {realismModApplied && (
            <span className="inline-flex items-center gap-1.5 text-xs font-bold text-[#d9f92b]">
              <Check className="h-3.5 w-3.5" />
              <span>{t.modActiveBadge}</span>
            </span>
          )}
        </div>

        {/* Main Patch Card */}
        <div className="p-4 sm:p-6 space-y-4">
          <div className="text-center">
            <h2 className="font-display text-xl sm:text-2xl font-extrabold tracking-wide text-white uppercase italic">
              <span className="text-white">AhmedHanyFC </span>
              <span className="text-[#d9f92b]">{t.modTitle}</span>
            </h2>
          </div>

          {/* Visuals Panel (Cyan) */}
          <div className="rounded-lg border border-cyan-400/55 bg-[#0c1c2e] p-4 shadow-inner">
            <div className="flex items-center gap-2.5 mb-2.5">
              <Eye className="h-5 w-5 text-cyan-300 shrink-0" />
              <h3 className="font-display text-base sm:text-lg font-extrabold tracking-wide text-cyan-300 uppercase">
                {t.modVisualsTitle}
              </h3>
            </div>
            <ul className="space-y-1.5 text-xs sm:text-sm text-slate-200">
              {t.modVisualsList.map((item) => (
                <li key={item} className="flex items-start gap-2">
                  <span className="mt-1.5 h-1.5 w-1.5 rounded-full bg-cyan-300 shrink-0" />
                  <span>{item}</span>
                </li>
              ))}
            </ul>
          </div>

          {/* Gameplay Panel (Neon Yellow) */}
          <div className="rounded-lg border border-[#d9f92b]/65 bg-[#0e1d2a] p-4 shadow-inner">
            <div className="flex items-center gap-2.5 mb-2.5">
              <Gauge className="h-5 w-5 text-[#d9f92b] shrink-0" />
              <h3 className="font-display text-base sm:text-lg font-extrabold tracking-wide text-[#d9f92b] uppercase">
                {t.modGameplayTitle}
              </h3>
            </div>
            <ul className="space-y-1.5 text-xs sm:text-sm text-slate-200">
              {t.modGameplayList.map((item) => (
                <li key={item} className="flex items-start gap-2">
                  <span className="mt-1.5 h-1.5 w-1.5 rounded-full bg-[#d9f92b] shrink-0" />
                  <span>{item}</span>
                </li>
              ))}
            </ul>
          </div>

          {/* Action Buttons */}
          <div className="flex flex-wrap items-center justify-between gap-3 pt-1">
            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={onClose}
                className="rounded-lg border border-white/20 bg-[#1a2736] px-5 py-2.5 text-xs sm:text-sm font-bold text-slate-200 hover:bg-[#24364a] transition-colors cursor-pointer"
              >
                {t.modCancel}
              </button>
              {realismModApplied && (
                <button
                  type="button"
                  onClick={() => {
                    onDisablePatch();
                    onClose();
                  }}
                  className="rounded-lg border border-rose-400/40 bg-rose-500/15 px-4 py-2.5 text-xs sm:text-sm font-bold text-rose-300 hover:bg-rose-500/25 transition-colors cursor-pointer"
                >
                  {t.modDisable}
                </button>
              )}
            </div>

            <button
              type="button"
              onClick={() => {
                onApplyPatch();
                onClose();
              }}
              className="flex-1 sm:flex-initial flex items-center justify-center gap-2 rounded-lg bg-[#d9f92b] px-6 py-2.5 text-xs sm:text-sm font-extrabold text-slate-950 hover:bg-[#e8ff5c] transition-colors cursor-pointer shadow-lg whitespace-nowrap"
            >
              <ChevronsRight className="h-4 w-4" />
              <span>{t.modApply}</span>
              <ChevronsLeft className="h-4 w-4" />
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
