import {
  ChevronLeft,
  ChevronRight,
  Dumbbell,
  Play,
  Sparkles,
  X,
} from 'lucide-react';
import { useEffect, useState } from 'react';
import { COPY } from '../game/i18n';
import { AHMED_PHOTO_URL, Language } from '../game/types';

interface WelcomeCoachModalProps {
  open: boolean;
  lang: Language;
  mandatory?: boolean;
  onClose: () => void;
  onStartTraining: () => void;
}

export function WelcomeCoachModal({
  open,
  lang,
  mandatory = false,
  onClose,
  onStartTraining,
}: WelcomeCoachModalProps) {
  const [stepIndex, setStepIndex] = useState(0);
  const [photoFailed, setPhotoFailed] = useState(false);

  useEffect(() => {
    if (open) {
      setStepIndex(0);
    }
  }, [open]);

  if (!open) return null;

  const t = COPY[lang];
  const isRtl = lang === 'ar';
  const steps = t.coachSteps;
  const totalSteps = steps.length;
  const activeStep = steps[Math.min(stepIndex, totalSteps - 1)];
  const isLastStep = stepIndex >= totalSteps - 1;
  const canDismiss = !mandatory || isLastStep;

  return (
    <div
      dir={isRtl ? 'rtl' : 'ltr'}
      className="fixed inset-0 z-40 flex items-center justify-center bg-black/80 p-3 sm:p-4"
    >
      <div className="w-full max-w-lg rounded-xl border border-amber-400/35 bg-[#0d151e] p-5 sm:p-6 shadow-2xl">
        {/* Coach Header with Ahmed Hany Portrait */}
        <div className="flex items-start justify-between gap-3 border-b border-white/10 pb-4">
          <div className="flex items-center gap-3.5">
            <div className="h-16 w-16 sm:h-18 sm:w-18 shrink-0 overflow-hidden rounded-xl border-2 border-amber-400 bg-slate-800 shadow-lg">
              {!photoFailed ? (
                <img
                  src={AHMED_PHOTO_URL}
                  alt={t.playerNames.ahmed}
                  referrerPolicy="no-referrer"
                  onError={() => setPhotoFailed(true)}
                  className="h-full w-full object-cover object-top"
                />
              ) : (
                <div className="flex h-full w-full items-center justify-center bg-red-700 text-xl font-extrabold text-white">
                  AH
                </div>
              )}
            </div>
            <div>
              <div className="flex flex-wrap items-center gap-1.5">
                <div className="inline-flex items-center gap-1 rounded bg-amber-500/15 border border-amber-400/30 px-2 py-0.5 text-[11px] font-bold text-amber-300">
                  <Sparkles className="h-3 w-3" />
                  <span>{t.coachWelcomeRole}</span>
                </div>
                {mandatory && !isLastStep && (
                  <span className="rounded bg-rose-500/15 border border-rose-400/40 px-2 py-0.5 text-[10px] font-extrabold text-rose-200">
                    {t.coachMandatoryBadge}
                  </span>
                )}
              </div>
              <h2 className="mt-1 font-display text-lg sm:text-xl font-extrabold text-white leading-snug">
                {t.coachWelcomeTitle}
              </h2>
            </div>
          </div>

          {canDismiss && (
            <button
              type="button"
              onClick={onClose}
              aria-label={t.controlsClose}
              className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg border border-white/10 bg-slate-900 text-slate-300 hover:bg-slate-800 hover:text-white cursor-pointer"
            >
              <X className="h-4 w-4" />
            </button>
          )}
        </div>

        {/* Step Progress Indicator */}
        <div className="mt-4 flex items-center gap-1.5">
          {steps.map((step, idx) => (
            <button
              key={step.title}
              type="button"
              onClick={() => setStepIndex(idx)}
              className={`h-1.5 flex-1 rounded-full transition-colors cursor-pointer ${
                idx === stepIndex
                  ? 'bg-amber-400'
                  : idx < stepIndex
                    ? 'bg-emerald-500/80'
                    : 'bg-slate-800 hover:bg-slate-700'
              }`}
              aria-label={step.title}
            />
          ))}
        </div>

        {/* Active Step Speech Bubble */}
        <div className="mt-4 rounded-xl border border-white/10 bg-[#091017] p-4 space-y-2.5">
          <div className="flex items-center justify-between gap-2">
            <h3 className="font-display text-base font-extrabold text-emerald-300">
              {activeStep.title}
            </h3>
            <span className="text-[11px] font-bold text-slate-400 tabular-nums shrink-0">
              {stepIndex + 1} / {totalSteps}
            </span>
          </div>

          <p className="text-sm text-slate-100 leading-relaxed">
            {activeStep.body}
          </p>

          <div className="rounded-lg border border-cyan-400/25 bg-cyan-500/10 px-3 py-2 text-xs text-cyan-200 leading-relaxed">
            {activeStep.tip}
          </div>
        </div>

        {/* Navigation & Action Buttons */}
        <div className="mt-5 flex flex-col sm:flex-row items-stretch sm:items-center justify-between gap-2.5">
          <div className="flex items-center gap-2">
            <button
              type="button"
              disabled={stepIndex === 0}
              onClick={() => setStepIndex((prev) => Math.max(0, prev - 1))}
              className="flex flex-1 sm:flex-initial items-center justify-center gap-1 rounded-lg border border-white/15 bg-slate-900 px-3 py-2.5 text-xs font-bold text-slate-200 hover:bg-slate-800 disabled:opacity-40 disabled:cursor-not-allowed cursor-pointer"
            >
              {isRtl ? (
                <ChevronRight className="h-4 w-4" />
              ) : (
                <ChevronLeft className="h-4 w-4" />
              )}
              <span>{t.coachPrev}</span>
            </button>

            {!isLastStep && (
              <button
                type="button"
                onClick={() =>
                  setStepIndex((prev) => Math.min(totalSteps - 1, prev + 1))
                }
                className={`flex flex-1 sm:flex-initial items-center justify-center gap-1 rounded-lg px-4 py-2.5 text-xs font-extrabold transition-colors cursor-pointer ${
                  mandatory
                    ? 'bg-amber-400 text-slate-950 hover:bg-amber-300 shadow-lg'
                    : 'border border-amber-400/45 bg-amber-500/15 text-amber-200 hover:bg-amber-500/25'
                }`}
              >
                <span>{t.coachNext}</span>
                {isRtl ? (
                  <ChevronLeft className="h-4 w-4" />
                ) : (
                  <ChevronRight className="h-4 w-4" />
                )}
              </button>
            )}
          </div>

          {canDismiss && (
            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={onStartTraining}
                className="flex flex-1 sm:flex-initial items-center justify-center gap-1.5 rounded-lg border border-cyan-400/45 bg-cyan-500/18 px-3.5 py-2.5 text-xs font-extrabold text-cyan-200 hover:bg-cyan-500/28 transition-colors cursor-pointer whitespace-nowrap"
              >
                <Dumbbell className="h-4 w-4 text-cyan-300" />
                <span>{t.coachStartTraining}</span>
              </button>

              <button
                type="button"
                onClick={onClose}
                className="flex flex-1 sm:flex-initial items-center justify-center gap-1.5 rounded-lg bg-emerald-500 px-4 py-2.5 text-xs font-extrabold text-slate-950 hover:bg-emerald-400 transition-colors cursor-pointer whitespace-nowrap"
              >
                <Play className="h-3.5 w-3.5 fill-current" />
                <span>{t.coachEnterLobby}</span>
              </button>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
