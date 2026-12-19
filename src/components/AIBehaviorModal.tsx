import {
  Check,
  ChevronLeft,
  ChevronRight,
  Code2,
  Cpu,
  Play,
  Sliders,
} from 'lucide-react';
import { useEffect, useState } from 'react';
import { COPY } from '../game/i18n';
import {
  AIBehaviorConfig,
  AIPassSupportStyle,
  AIPressingStyle,
  DEFAULT_AI_BEHAVIOR,
  Language,
} from '../game/types';

interface AIBehaviorModalProps {
  open: boolean;
  lang: Language;
  aiBehavior: AIBehaviorConfig;
  onClose: () => void;
  onApply: (next: AIBehaviorConfig) => void;
}

type ModalTab = 'behavior' | 'code';

const PRESETS: { id: string; cfg: AIBehaviorConfig }[] = [
  {
    id: 'balanced',
    cfg: { ...DEFAULT_AI_BEHAVIOR },
  },
  {
    id: 'tikitaka',
    cfg: {
      enabled: true,
      inertia: 0.9,
      passSupport: 'triangular',
      pressing: 'mid_block',
      zonalMarking: true,
      firstTouchControl: true,
      ballSpinDecay: 0.985,
    },
  },
  {
    id: 'high_press',
    cfg: {
      enabled: true,
      inertia: 0.91,
      passSupport: 'direct',
      pressing: 'tactical_high',
      zonalMarking: true,
      firstTouchControl: true,
      ballSpinDecay: 0.98,
    },
  },
  {
    id: 'counter',
    cfg: {
      enabled: true,
      inertia: 0.94,
      passSupport: 'direct',
      pressing: 'compact',
      zonalMarking: true,
      firstTouchControl: true,
      ballSpinDecay: 0.97,
    },
  },
];

export function AIBehaviorModal({
  open,
  lang,
  aiBehavior,
  onClose,
  onApply,
}: AIBehaviorModalProps) {
  const [draft, setDraft] = useState<AIBehaviorConfig>(aiBehavior);
  const [tab, setTab] = useState<ModalTab>('behavior');

  useEffect(() => {
    if (open) {
      setDraft(aiBehavior);
    }
  }, [open, aiBehavior]);

  if (!open) return null;

  const t = COPY[lang];
  const isRtl = lang === 'ar';

  const presetLabel = (id: string) => {
    if (id === 'tikitaka') return t.aiPresetTikiTaka;
    if (id === 'high_press') return t.aiPresetHighPress;
    if (id === 'counter') return t.aiPresetCounter;
    return t.aiPresetBalanced;
  };

  const passSupportCode =
    draft.passSupport === 'triangular'
      ? 'TRIANGULAR'
      : draft.passSupport === 'direct'
        ? 'DIRECT_RUNS'
        : 'BALANCED';

  const pressingCode =
    draft.pressing === 'tactical_high'
      ? 'TACTICAL_HIGH'
      : draft.pressing === 'compact'
        ? 'COMPACT_BLOCK'
        : 'MID_BLOCK';

  return (
    <div
      dir={isRtl ? 'rtl' : 'ltr'}
      className="fixed inset-0 z-40 flex items-center justify-center bg-black/80 p-3 sm:p-5 overflow-y-auto"
    >
      <div className="w-full max-w-3xl max-h-[92%] overflow-y-auto overscroll-contain rounded-xl border border-cyan-400/50 bg-[#08131f]/98 shadow-2xl">
        {/* Top Header */}
        <div className="flex flex-wrap items-center justify-between gap-2 border-b border-white/10 bg-[#0b1b2d] px-4 py-3 sm:px-6">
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
              {t.aiModuleHeader}
            </span>
          </div>

          {/* Mode Tabs: Behavior Prompt vs FootballAI Script */}
          <div className="flex items-center gap-1 rounded-lg border border-white/10 bg-slate-950/90 p-1">
            <button
              type="button"
              onClick={() => setTab('behavior')}
              className={`flex items-center gap-1.5 rounded-md px-3 py-1 text-xs font-bold transition-colors cursor-pointer ${
                tab === 'behavior'
                  ? 'bg-cyan-400 text-slate-950'
                  : 'text-slate-300 hover:text-white'
              }`}
            >
              <Sliders className="h-3.5 w-3.5" />
              <span>{t.aiTabPrompt}</span>
            </button>
            <button
              type="button"
              onClick={() => setTab('code')}
              className={`flex items-center gap-1.5 rounded-md px-3 py-1 text-xs font-bold transition-colors cursor-pointer ${
                tab === 'code'
                  ? 'bg-cyan-400 text-slate-950'
                  : 'text-slate-300 hover:text-white'
              }`}
            >
              <Code2 className="h-3.5 w-3.5" />
              <span>{t.aiTabCode}</span>
            </button>
          </div>
        </div>

        {tab === 'behavior' ? (
          <div className="p-4 sm:p-6 space-y-4">
            {/* Title */}
            <div className="flex items-center justify-center gap-2.5 text-center">
              <Cpu className="h-6 w-6 text-cyan-300 shrink-0" />
              <h2 className="font-display text-xl sm:text-2xl font-extrabold tracking-wide text-white uppercase">
                {t.aiModuleTitle}
              </h2>
            </div>

            {/* Behavior List Card */}
            <div className="rounded-lg border border-cyan-400/35 bg-[#0b1827] p-4 space-y-2">
              <div className="text-xs sm:text-sm font-extrabold tracking-wide text-cyan-300 uppercase">
                {t.aiSectionTitle}
              </div>
              <ul className="space-y-1.5 text-xs sm:text-sm text-slate-200">
                {t.aiBehaviorsList.map((item) => (
                  <li key={item} className="flex items-start gap-2">
                    <span className="mt-1.5 h-1.5 w-1.5 rounded-full bg-cyan-300 shrink-0" />
                    <span>{item}</span>
                  </li>
                ))}
              </ul>
            </div>

            {/* Live AI Engine Controls */}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              {/* Pass Support */}
              <div className="rounded-lg border border-white/10 bg-[#0d1c2e] p-3">
                <div className="text-xs font-bold text-slate-300 mb-2">
                  {t.aiPassSupportLabel}
                </div>
                <div className="grid grid-cols-3 gap-1">
                  {(
                    [
                      ['triangular', t.aiPassTriangular],
                      ['balanced', t.aiPassBalanced],
                      ['direct', t.aiPassDirect],
                    ] as [AIPassSupportStyle, string][]
                  ).map(([val, label]) => (
                    <button
                      key={val}
                      type="button"
                      onClick={() =>
                        setDraft((d) => ({ ...d, passSupport: val, enabled: true }))
                      }
                      className={`rounded-md py-1.5 px-1 text-[11px] font-bold transition-colors cursor-pointer truncate ${
                        draft.passSupport === val
                          ? 'bg-cyan-400 text-slate-950'
                          : 'bg-slate-900/90 text-slate-300 hover:text-white'
                      }`}
                    >
                      {label}
                    </button>
                  ))}
                </div>
              </div>

              {/* Defensive Pressing */}
              <div className="rounded-lg border border-white/10 bg-[#0d1c2e] p-3">
                <div className="text-xs font-bold text-slate-300 mb-2">
                  {t.aiPressingLabel}
                </div>
                <div className="grid grid-cols-3 gap-1">
                  {(
                    [
                      ['tactical_high', t.aiPressHigh],
                      ['mid_block', t.aiPressMid],
                      ['compact', t.aiPressCompact],
                    ] as [AIPressingStyle, string][]
                  ).map(([val, label]) => (
                    <button
                      key={val}
                      type="button"
                      onClick={() =>
                        setDraft((d) => ({ ...d, pressing: val, enabled: true }))
                      }
                      className={`rounded-md py-1.5 px-1 text-[11px] font-bold transition-colors cursor-pointer truncate ${
                        draft.pressing === val
                          ? 'bg-amber-400 text-slate-950'
                          : 'bg-slate-900/90 text-slate-300 hover:text-white'
                      }`}
                    >
                      {label}
                    </button>
                  ))}
                </div>
              </div>

              {/* Inertia Slider */}
              <div className="rounded-lg border border-white/10 bg-[#0d1c2e] p-3">
                <div className="flex items-center justify-between text-xs font-bold text-slate-300 mb-2">
                  <span>{t.aiInertiaLabel}</span>
                  <span className="text-cyan-300 tabular-nums">
                    {draft.inertia.toFixed(2)}
                  </span>
                </div>
                <div className="grid grid-cols-4 gap-1">
                  {[0.86, 0.9, 0.92, 0.95].map((val) => (
                    <button
                      key={val}
                      type="button"
                      onClick={() =>
                        setDraft((d) => ({ ...d, inertia: val, enabled: true }))
                      }
                      className={`rounded-md py-1.5 text-xs font-bold tabular-nums transition-colors cursor-pointer ${
                        Math.abs(draft.inertia - val) < 0.015
                          ? 'bg-cyan-400 text-slate-950'
                          : 'bg-slate-900/90 text-slate-300 hover:text-white'
                      }`}
                    >
                      {val.toFixed(2)}
                    </button>
                  ))}
                </div>
              </div>

              {/* Ball Spin & Toggles */}
              <div className="rounded-lg border border-white/10 bg-[#0d1c2e] p-3 space-y-2">
                <div className="flex items-center justify-between gap-2">
                  <span className="text-xs font-bold text-slate-300">
                    {t.aiZonalLabel}
                  </span>
                  <button
                    type="button"
                    onClick={() =>
                      setDraft((d) => ({ ...d, zonalMarking: !d.zonalMarking }))
                    }
                    className={`rounded-md px-3 py-1 text-[11px] font-extrabold transition-colors cursor-pointer ${
                      draft.zonalMarking
                        ? 'bg-emerald-500 text-slate-950'
                        : 'bg-slate-800 text-slate-400'
                    }`}
                  >
                    {draft.zonalMarking ? 'ON' : 'OFF'}
                  </button>
                </div>
                <div className="flex items-center justify-between gap-2">
                  <span className="text-xs font-bold text-slate-300">
                    {t.aiFirstTouchLabel}
                  </span>
                  <button
                    type="button"
                    onClick={() =>
                      setDraft((d) => ({
                        ...d,
                        firstTouchControl: !d.firstTouchControl,
                      }))
                    }
                    className={`rounded-md px-3 py-1 text-[11px] font-extrabold transition-colors cursor-pointer ${
                      draft.firstTouchControl
                        ? 'bg-emerald-500 text-slate-950'
                        : 'bg-slate-800 text-slate-400'
                    }`}
                  >
                    {draft.firstTouchControl ? 'ON' : 'OFF'}
                  </button>
                </div>
              </div>
            </div>

            {/* Engine Badge Divider */}
            <div className="flex items-center justify-center pt-1">
              <div className="inline-flex items-center gap-2 rounded-full border border-cyan-400/50 bg-[#0d2033] px-4 py-1 text-xs font-extrabold tracking-wider text-cyan-200 uppercase">
                <Cpu className="h-3.5 w-3.5 text-amber-300" />
                <span>{t.aiEngineBadge}</span>
              </div>
            </div>

            {/* Load Preset Row + Apply CTA */}
            <div className="flex flex-col gap-3 border-t border-white/10 pt-3">
              <div className="flex flex-wrap items-center gap-1.5">
                <span className="text-[11px] font-bold text-slate-400 mr-1">
                  {t.aiLoadPreset}
                </span>
                {PRESETS.map((p) => {
                  const active =
                    draft.passSupport === p.cfg.passSupport &&
                    draft.pressing === p.cfg.pressing &&
                    Math.abs(draft.inertia - p.cfg.inertia) < 0.015;
                  return (
                    <button
                      key={p.id}
                      type="button"
                      onClick={() => setDraft({ ...p.cfg })}
                      className={`rounded-md border px-2.5 py-1.5 text-[11px] font-bold transition-colors cursor-pointer ${
                        active
                          ? 'border-cyan-400 bg-cyan-500/20 text-cyan-200'
                          : 'border-white/15 bg-slate-900/90 text-slate-300 hover:text-white'
                      }`}
                    >
                      {presetLabel(p.id)}
                    </button>
                  );
                })}
              </div>

              <div className="flex items-center justify-end gap-2">
                <button
                  type="button"
                  onClick={onClose}
                  className="rounded-lg border border-white/20 bg-[#182534] px-5 py-2.5 text-xs sm:text-sm font-bold text-slate-200 hover:bg-[#223449] transition-colors cursor-pointer"
                >
                  {t.modCancel}
                </button>
                <button
                  type="button"
                  onClick={() => {
                    onApply({ ...draft, enabled: true });
                    onClose();
                  }}
                  className="flex items-center gap-2 rounded-lg bg-cyan-400 px-6 py-2.5 text-xs sm:text-sm font-extrabold text-slate-950 hover:bg-cyan-300 transition-colors cursor-pointer shadow-lg"
                >
                  <Check className="h-4 w-4" />
                  <span>{t.aiApplyLogic}</span>
                </button>
              </div>
            </div>
          </div>
        ) : (
          /* FootballAI Script IDE View (inspired by Image 1) */
          <div dir="ltr" className="p-4 sm:p-6">
            <div className="rounded-xl border border-cyan-400/45 bg-[#070f1a] shadow-2xl overflow-hidden">
              {/* Editor Window Top Bar */}
              <div className="flex items-center justify-between border-b border-white/10 bg-[#0d1929] px-4 py-2.5">
                <div className="flex items-center gap-3">
                  <div className="flex items-center gap-1.5">
                    <span className="h-2.5 w-2.5 rounded-full bg-rose-500" />
                    <span className="h-2.5 w-2.5 rounded-full bg-amber-400" />
                    <span className="h-2.5 w-2.5 rounded-full bg-emerald-400" />
                  </div>
                  <span className="rounded bg-[#13243a] px-2.5 py-0.5 font-mono text-xs font-semibold text-amber-300 border border-white/10">
                    gameplay_ai.ts
                  </span>
                </div>

                <button
                  type="button"
                  onClick={() => {
                    onApply({ ...draft, enabled: true });
                    onClose();
                  }}
                  className="flex items-center gap-1.5 rounded-md bg-cyan-400 px-3 py-1.5 text-xs font-extrabold text-slate-950 hover:bg-cyan-300 transition-colors cursor-pointer"
                >
                  <Play className="h-3.5 w-3.5 fill-current" />
                  <span>{t.aiRunSimulation}</span>
                </button>
              </div>

              {/* Code Lines */}
              <div className="p-4 sm:p-5 font-mono text-xs sm:text-sm leading-6 overflow-x-auto text-slate-200">
                <pre className="whitespace-pre">
                  <code>
                    <span className="text-sky-400">class</span>{' '}
                    <span className="text-amber-300">FootballAI</span> {'{\n'}
                    {'  '}
                    <span className="text-sky-400">constructor</span>() {'{\n'}
                    {'    '}
                    <span className="text-cyan-300">this</span>.inertia ={' '}
                    <span className="text-amber-300">
                      {draft.inertia.toFixed(2)}
                    </span>
                    {';\n'}
                    {'    '}
                    <span className="text-cyan-300">this</span>.passSupport ={' '}
                    <span className="text-emerald-300">
                      &quot;{passSupportCode}&quot;
                    </span>
                    {';\n'}
                    {'    '}
                    <span className="text-cyan-300">this</span>.pressing ={' '}
                    <span className="text-emerald-300">
                      &quot;{pressingCode}&quot;
                    </span>
                    {';\n'}
                    {'    '}
                    <span className="text-cyan-300">this</span>.zonalMarking ={' '}
                    <span className="text-amber-300">
                      {String(draft.zonalMarking)}
                    </span>
                    {';\n'}
                    {'  }\n\n'}
                    {'  '}
                    <span className="text-yellow-300">updatePlayer</span>
                    (player, ball) {'{\n'}
                    {'    '}
                    <span className="text-slate-500">
                      {'// Realistic momentum & inertia'}
                    </span>
                    {'\n'}
                    {'    '}player.vx *={' '}
                    <span className="text-cyan-300">this</span>.inertia;{'\n'}
                    {'    '}player.vz *={' '}
                    <span className="text-cyan-300">this</span>.inertia;{'\n\n'}
                    {'    '}
                    <span className="text-slate-500">
                      {'// Smart off-the-ball runs'}
                    </span>
                    {'\n'}
                    {'    '}
                    <span className="text-sky-400">if</span> (!player.hasBall){' '}
                    {'{\n'}
                    {'      '}player.
                    <span className="text-yellow-300">moveToOpenSpace</span>
                    (ball.x +{' '}
                    <span className="text-amber-300">
                      {draft.passSupport === 'direct'
                        ? '9.0'
                        : draft.passSupport === 'triangular'
                          ? '6.2'
                          : '4.8'}
                    </span>
                    );{'\n'}
                    {'    }\n\n'}
                    {'    '}
                    <span className="text-slate-500">
                      {'// Authentic ball physics'}
                    </span>
                    {'\n'}
                    {'    '}ball.spin *={' '}
                    <span className="text-amber-300">
                      {draft.ballSpinDecay.toFixed(2)}
                    </span>
                    {';\n'}
                    {'    '}ball.
                    <span className="text-yellow-300">applyBouncePhysics</span>
                    ({String(draft.firstTouchControl)});{'\n'}
                    {'  }\n'}
                    {'}'}
                  </code>
                </pre>
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
