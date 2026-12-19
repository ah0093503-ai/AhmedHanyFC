import {
  Camera,
  Check,
  ChevronLeft,
  ChevronRight,
  Cpu,
  Gamepad2,
  Gauge,
  Image as ImageIcon,
  Lightbulb,
  Mic,
  Monitor,
  Sparkles,
  UserCheck,
  Users,
  Volume2,
  VolumeX,
} from 'lucide-react';
import { useEffect, useState } from 'react';
import { GAME_ASSETS } from '../game/assets';
import { COPY } from '../game/i18n';
import {
  AudioVolumeSettings,
  CameraMode,
  DEFAULT_AUDIO_VOLUMES,
  DEFAULT_GAME_SETTINGS,
  FrameRateOption,
  GameplaySpeed,
  GameSettings,
  GraphicsQuality,
  Language,
  StadiumLightingLevel,
  TeamControlStyle,
} from '../game/types';

interface SettingsModalProps {
  open: boolean;
  lang: Language;
  settings: GameSettings;
  showTouchControls: boolean;
  controlStyle: TeamControlStyle;
  onToggleTouchControls: () => void;
  onChangeControlStyle: (style: TeamControlStyle) => void;
  onOpenModManager: () => void;
  onOpenAIBehavior: () => void;
  onClose: () => void;
  onSave: (next: GameSettings) => void;
}

const GRAPHICS_STEPS: GraphicsQuality[] = ['high', 'medium', 'low'];
const LIGHTING_STEPS: StadiumLightingLevel[] = ['low', 'medium', 'high'];
const SPEED_STEPS: GameplaySpeed[] = [-1, 0, 1, 2];
const FPS_OPTIONS: FrameRateOption[] = [60, 30, 90];

export function SettingsModal({
  open,
  lang,
  settings,
  showTouchControls,
  controlStyle,
  onToggleTouchControls,
  onChangeControlStyle,
  onOpenModManager,
  onOpenAIBehavior,
  onClose,
  onSave,
}: SettingsModalProps) {
  const [draft, setDraft] = useState<GameSettings>(settings);

  useEffect(() => {
    if (open) {
      setDraft(settings);
    }
  }, [open, settings]);

  if (!open) return null;

  const t = COPY[lang];
  const isRtl = lang === 'ar';

  const normalizedQuality: GraphicsQuality =
    draft.graphicsQuality === 'ultra' ? 'high' : draft.graphicsQuality;

  const graphicsLabel = (q: GraphicsQuality) => {
    if (q === 'low') return t.graphicsLightPerf;
    if (q === 'medium') return t.graphicsMediumPerf;
    return t.graphicsHighPerf;
  };

  const lightingLabel = (l: StadiumLightingLevel) => {
    if (l === 'low') return t.levelLow;
    if (l === 'medium') return t.levelMedium;
    return t.levelHigh;
  };

  const lightingIndex = LIGHTING_STEPS.indexOf(draft.stadiumLighting);
  const speedIndex = SPEED_STEPS.indexOf(draft.gameplaySpeed);

  const cameraOptions: { id: CameraMode; label: string }[] = [
    { id: 'dynamic_wide', label: t.cameraDynamicWide },
    { id: 'broadcast', label: t.cameraBroadcast },
    { id: 'action', label: t.cameraAction },
    { id: 'overhead', label: t.cameraOverhead },
  ];

  const volumes: AudioVolumeSettings =
    draft.audioVolumes ?? DEFAULT_AUDIO_VOLUMES;

  const setVolumeChannel = (
    channel: keyof AudioVolumeSettings,
    value: number,
  ) => {
    const clamped = Math.max(0, Math.min(100, value));
    setDraft((prev) => ({
      ...prev,
      audioVolumes: {
        ...(prev.audioVolumes ?? DEFAULT_AUDIO_VOLUMES),
        [channel]: clamped,
      },
    }));
  };

  return (
    <div
      dir={isRtl ? 'rtl' : 'ltr'}
      className="fixed inset-0 z-40 flex items-center justify-center bg-black/75 p-3 sm:p-5 overflow-y-auto"
    >
      <div className="w-full max-w-4xl max-h-[92%] flex flex-col rounded-xl border border-cyan-400/40 bg-[#081322]/98 shadow-2xl overflow-hidden">
        {/* Top Header Bar */}
        <div className="flex items-center justify-between border-b border-white/10 bg-[#0b1b30] px-4 py-3 sm:px-6">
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
            <h2 className="font-display text-lg sm:text-xl font-extrabold tracking-wide text-white uppercase">
              {t.settingsTitle}
            </h2>
          </div>
          <span className="hidden sm:inline text-xs font-semibold text-cyan-300/80">
            AhmedHanyFC · 2027
          </span>
        </div>

        {/* Settings Rows */}
        <div className="p-3 sm:p-5 space-y-2.5 overflow-y-auto">
          {/* 1. GRAPHICS QUALITY & PERFORMANCE MODE */}
          <div className="flex flex-col gap-2 rounded-lg border border-cyan-400/30 bg-[#0d1c30] px-3.5 py-3">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2.5">
              <div className="flex items-center gap-2.5 shrink-0">
                <ImageIcon className="h-4 w-4 text-cyan-300 shrink-0" />
                <span className="font-display text-xs sm:text-sm font-bold tracking-wide text-white uppercase">
                  {t.graphicsQuality}
                </span>
              </div>

              <div className="relative flex-1 sm:max-w-lg">
                <div className="relative grid grid-cols-1 sm:grid-cols-3 gap-1.5 rounded-lg bg-[#07111e] p-1 border border-white/10">
                  {GRAPHICS_STEPS.map((step) => {
                    const active = step === normalizedQuality;
                    return (
                      <button
                        key={step}
                        type="button"
                        onClick={() =>
                          setDraft((prev) => ({
                            ...prev,
                            graphicsQuality: step,
                            stadiumLighting:
                              step === 'low'
                                ? 'low'
                                : step === 'medium'
                                  ? 'medium'
                                  : prev.stadiumLighting === 'low'
                                    ? 'high'
                                    : prev.stadiumLighting,
                            frameRate: step === 'low' ? 60 : prev.frameRate,
                          }))
                        }
                        className={`relative flex items-center justify-center gap-2 min-h-[42px] rounded-md py-2 px-3 text-xs font-bold transition-colors cursor-pointer whitespace-nowrap ${
                          active
                            ? step === 'low'
                              ? 'border border-emerald-400/85 bg-emerald-500/20 text-emerald-100 shadow-inner'
                              : 'border border-cyan-400/80 bg-cyan-500/18 text-white shadow-inner'
                            : 'border border-transparent text-slate-300 hover:text-white'
                        }`}
                      >
                        <span
                          className={`h-2.5 w-2.5 shrink-0 rounded-full border ${
                            active
                              ? 'border-white bg-[#d9f92b]'
                              : 'border-slate-600 bg-slate-700'
                          }`}
                        />
                        <span>{graphicsLabel(step)}</span>
                      </button>
                    );
                  })}
                </div>
              </div>
            </div>
            {normalizedQuality === 'low' && (
              <div className="text-[11px] font-semibold text-emerald-300">
                {t.graphicsLightPerfHint}
              </div>
            )}
          </div>

          {/* 2. FRAME RATE */}
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2.5 rounded-lg border border-white/12 bg-[#0d1c30] px-3.5 py-2.5">
            <div className="flex items-center gap-2.5 shrink-0">
              <Monitor className="h-4 w-4 text-cyan-300 shrink-0" />
              <span className="font-display text-xs sm:text-sm font-bold tracking-wide text-white uppercase">
                {t.frameRate}
              </span>
            </div>

            <div className="grid grid-cols-3 gap-2 flex-1 sm:max-w-lg rounded-lg bg-[#07111e] p-1 border border-white/10">
              {FPS_OPTIONS.map((fps) => {
                const active = draft.frameRate === fps;
                return (
                  <button
                    key={fps}
                    type="button"
                    onClick={() =>
                      setDraft((prev) => ({ ...prev, frameRate: fps }))
                    }
                    className={`flex items-center justify-center gap-2 rounded-md py-2 px-3 text-xs font-extrabold tabular-nums transition-colors cursor-pointer whitespace-nowrap ${
                      active
                        ? 'border border-cyan-400 bg-cyan-500/20 text-white'
                        : 'border border-transparent text-slate-400 hover:text-slate-200'
                    }`}
                  >
                    <span>{fps} FPS</span>
                    {active && (
                      <span className="h-2.5 w-2.5 rounded-full bg-[#d9f92b]" />
                    )}
                  </button>
                );
              })}
            </div>
          </div>

          {/* 3. STADIUM LIGHTING */}
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2.5 rounded-lg border border-white/12 bg-[#0d1c30] px-3.5 py-2.5">
            <div className="flex items-center gap-2.5 shrink-0">
              <Lightbulb className="h-4 w-4 text-cyan-300 shrink-0" />
              <span className="font-display text-xs sm:text-sm font-bold tracking-wide text-white uppercase">
                {t.stadiumLighting}
              </span>
            </div>

            <div className="flex-1 sm:max-w-lg">
              <div className="grid grid-cols-3 gap-1.5 rounded-lg bg-[#07111e] p-1 border border-white/10">
                {LIGHTING_STEPS.map((step, idx) => {
                  const active = step === draft.stadiumLighting;
                  const passed = idx <= lightingIndex;
                  return (
                    <button
                      key={step}
                      type="button"
                      onClick={() =>
                        setDraft((prev) => ({ ...prev, stadiumLighting: step }))
                      }
                      className={`flex flex-col items-center justify-center gap-1 rounded-md py-1.5 px-2 text-[11px] font-bold transition-colors cursor-pointer whitespace-nowrap ${
                        active
                          ? 'border border-cyan-400/80 bg-cyan-500/15 text-white'
                          : 'border border-transparent text-slate-400 hover:text-slate-200'
                      }`}
                    >
                      <span
                        className={`h-2.5 w-2.5 rounded-full border ${
                          active
                            ? 'border-white bg-[#d9f92b]'
                            : passed
                              ? 'border-cyan-400 bg-cyan-400'
                              : 'border-slate-600 bg-slate-700'
                        }`}
                      />
                      <span>{lightingLabel(step)}</span>
                    </button>
                  );
                })}
              </div>
            </div>
          </div>

          {/* 4. GAMEPLAY SPEED */}
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2.5 rounded-lg border border-white/12 bg-[#0d1c30] px-3.5 py-2.5">
            <div className="flex items-center gap-2.5 shrink-0">
              <Gauge className="h-4 w-4 text-cyan-300 shrink-0" />
              <span className="font-display text-xs sm:text-sm font-bold tracking-wide text-white uppercase">
                {t.gameplaySpeed}
              </span>
            </div>

            <div className="flex-1 sm:max-w-lg">
              <div className="grid grid-cols-4 gap-1.5 rounded-lg bg-[#07111e] p-1 border border-white/10 tabular-nums">
                {SPEED_STEPS.map((step, idx) => {
                  const active = step === draft.gameplaySpeed;
                  const passed = idx <= speedIndex;
                  const label = step > 0 ? `+${step}` : String(step);
                  return (
                    <button
                      key={step}
                      type="button"
                      onClick={() =>
                        setDraft((prev) => ({ ...prev, gameplaySpeed: step }))
                      }
                      className={`flex flex-col items-center justify-center gap-1 rounded-md py-1.5 px-2 text-xs font-extrabold transition-colors cursor-pointer whitespace-nowrap ${
                        active
                          ? 'border border-cyan-400/80 bg-cyan-500/15 text-white'
                          : 'border border-transparent text-slate-400 hover:text-slate-200'
                      }`}
                    >
                      <span
                        className={`h-2.5 w-2.5 rounded-full border ${
                          active
                            ? 'border-white bg-[#d9f92b]'
                            : passed
                              ? 'border-cyan-400 bg-cyan-400'
                              : 'border-slate-600 bg-slate-700'
                        }`}
                      />
                      <span>{label}</span>
                    </button>
                  );
                })}
              </div>
            </div>
          </div>

          {/* 5. PLAYER PHYSICS */}
          <div className="flex items-center justify-between gap-3 rounded-lg border border-white/12 bg-[#0d1c30] px-3.5 py-2.5">
            <div className="flex items-center gap-2.5 shrink-0">
              <UserCheck className="h-4 w-4 text-cyan-300 shrink-0" />
              <span className="font-display text-xs sm:text-sm font-bold tracking-wide text-white uppercase">
                {t.playerPhysics}
              </span>
            </div>

            <div className="flex items-center gap-3 sm:flex-1 sm:max-w-lg">
              <button
                type="button"
                role="switch"
                aria-checked={draft.realisticPhysics}
                onClick={() =>
                  setDraft((prev) => ({
                    ...prev,
                    realisticPhysics: !prev.realisticPhysics,
                  }))
                }
                className={`relative h-7 w-13 rounded-full border transition-colors cursor-pointer shrink-0 ${
                  draft.realisticPhysics
                    ? 'border-cyan-300 bg-cyan-400'
                    : 'border-white/25 bg-slate-700'
                }`}
              >
                <span
                  className={`absolute top-0.5 h-5.5 w-5.5 rounded-full bg-white shadow transition-transform ${
                    draft.realisticPhysics
                      ? isRtl
                        ? '-translate-x-6'
                        : 'translate-x-6'
                      : isRtl
                        ? '-translate-x-0.5'
                        : 'translate-x-0.5'
                  }`}
                />
              </button>
              <span
                className={`font-display text-xs sm:text-sm font-extrabold tracking-wide ${
                  draft.realisticPhysics ? 'text-cyan-300' : 'text-slate-300'
                }`}
              >
                {draft.realisticPhysics
                  ? t.physicsRealistic
                  : t.physicsArcade}
              </span>
            </div>
          </div>

          {/* 6. CAMERA */}
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2.5 rounded-lg border border-white/12 bg-[#0d1c30] px-3.5 py-2.5">
            <div className="flex items-center gap-2.5 shrink-0">
              <Camera className="h-4 w-4 text-cyan-300 shrink-0" />
              <span className="font-display text-xs sm:text-sm font-bold tracking-wide text-white uppercase">
                {t.cameraLabel}
              </span>
            </div>

            <div className="flex flex-wrap sm:flex-nowrap items-center gap-2 flex-1 sm:max-w-lg">
              <div className="grid grid-cols-2 sm:grid-cols-4 gap-1.5 flex-1 rounded-lg bg-[#07111e] p-1 border border-white/10">
                {cameraOptions.map((opt) => {
                  const active = draft.cameraMode === opt.id;
                  return (
                    <button
                      key={opt.id}
                      type="button"
                      onClick={() =>
                        setDraft((prev) => ({ ...prev, cameraMode: opt.id }))
                      }
                      className={`rounded-md px-2 py-1.5 text-[11px] font-bold transition-colors cursor-pointer truncate ${
                        active
                          ? 'border border-cyan-400 bg-cyan-500/20 text-white'
                          : 'border border-transparent text-slate-400 hover:text-slate-200'
                      }`}
                    >
                      {opt.label}
                    </button>
                  );
                })}
              </div>

              <div className="hidden md:block relative h-10 w-20 shrink-0 overflow-hidden rounded border border-cyan-400/40 bg-slate-900">
                <img
                  src={GAME_ASSETS.stadiums.night_champions}
                  alt="Broadcast Camera Preview"
                  referrerPolicy="no-referrer"
                  className="h-full w-full object-cover opacity-85"
                />
              </div>
            </div>
          </div>

          {/* 7. AUDIO MIXER & VOLUME SLIDERS */}
          <div className="rounded-lg border border-white/12 bg-[#0d1c30] px-3.5 py-3 space-y-2.5">
            <div className="flex items-center gap-2.5">
              <Volume2 className="h-4 w-4 text-cyan-300 shrink-0" />
              <span className="font-display text-xs sm:text-sm font-bold tracking-wide text-white uppercase">
                {t.audioMixerTitle}
              </span>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-2.5">
              {(
                [
                  {
                    key: 'commentary' as const,
                    label: t.audioCommentaryLabel,
                    value: volumes.commentary,
                    Icon: Mic,
                    accentColor: '#fbbf24',
                    iconClass: 'text-amber-300',
                  },
                  {
                    key: 'crowd' as const,
                    label: t.audioCrowdLabel,
                    value: volumes.crowd,
                    Icon: Users,
                    accentColor: '#34d399',
                    iconClass: 'text-emerald-300',
                  },
                  {
                    key: 'sfx' as const,
                    label: t.audioSfxLabel,
                    value: volumes.sfx,
                    Icon: Volume2,
                    accentColor: '#22d3ee',
                    iconClass: 'text-cyan-300',
                  },
                ] as const
              ).map(({ key, label, value, Icon, accentColor, iconClass }) => (
                <div
                  key={key}
                  className="rounded-lg border border-white/10 bg-[#07111e] px-3 py-2 flex flex-col gap-1.5"
                >
                  <div className="flex items-center justify-between gap-2">
                    <button
                      type="button"
                      onClick={() =>
                        setVolumeChannel(
                          key,
                          value > 0 ? 0 : DEFAULT_AUDIO_VOLUMES[key],
                        )
                      }
                      title={label}
                      className="flex items-center gap-1.5 min-w-0 text-start cursor-pointer"
                    >
                      {value <= 0 ? (
                        <VolumeX className="h-3.5 w-3.5 text-rose-400 shrink-0" />
                      ) : (
                        <Icon className={`h-3.5 w-3.5 shrink-0 ${iconClass}`} />
                      )}
                      <span className="text-[11px] font-bold text-slate-200 truncate">
                        {label}
                      </span>
                    </button>
                    <span className="font-mono text-[11px] font-extrabold text-white tabular-nums shrink-0">
                      {value}%
                    </span>
                  </div>
                  <input
                    type="range"
                    min={0}
                    max={100}
                    step={5}
                    value={value}
                    aria-label={label}
                    onChange={(e) =>
                      setVolumeChannel(key, Number(e.target.value))
                    }
                    className="w-full cursor-pointer"
                    style={{ accentColor }}
                  />
                </div>
              ))}
            </div>
          </div>

          {/* 8. MODS, AI BEHAVIOR & QUICK CONTROLS */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
            <div className="rounded-lg border border-white/12 bg-[#0d1c30] px-3.5 py-2.5 flex flex-col gap-2">
              <div className="text-[11px] font-extrabold tracking-wide text-slate-300 uppercase">
                {t.settingsModulesTitle}
              </div>
              <div className="grid grid-cols-2 gap-2">
                <button
                  type="button"
                  onClick={() => {
                    onClose();
                    onOpenModManager();
                  }}
                  className={`flex items-center justify-center gap-1.5 rounded-lg border px-2.5 py-2 text-xs font-bold transition-colors cursor-pointer truncate ${
                    settings.realismModApplied
                      ? 'border-[#d9f92b]/70 bg-[#d9f92b]/14 text-[#e9ff66] hover:bg-[#d9f92b]/22'
                      : 'border-white/15 bg-[#07111e] text-slate-200 hover:border-white/30'
                  }`}
                >
                  {settings.realismModApplied ? (
                    <Check className="h-3.5 w-3.5 text-[#d9f92b] shrink-0" />
                  ) : (
                    <Sparkles className="h-3.5 w-3.5 text-slate-300 shrink-0" />
                  )}
                  <span className="truncate">{t.modManagerBtn}</span>
                </button>
                <button
                  type="button"
                  onClick={() => {
                    onClose();
                    onOpenAIBehavior();
                  }}
                  className="flex items-center justify-center gap-1.5 rounded-lg border border-cyan-400/50 bg-cyan-500/15 px-2.5 py-2 text-xs font-bold text-cyan-200 hover:bg-cyan-500/25 transition-colors cursor-pointer truncate"
                >
                  <Cpu className="h-3.5 w-3.5 text-cyan-300 shrink-0" />
                  <span className="truncate">{t.aiBehaviorBtn}</span>
                </button>
              </div>
            </div>

            <div className="rounded-lg border border-white/12 bg-[#0d1c30] px-3.5 py-2.5 flex flex-col gap-2">
              <div className="text-[11px] font-extrabold tracking-wide text-slate-300 uppercase">
                {t.settingsQuickTogglesTitle}
              </div>
              <div className="grid grid-cols-2 gap-2">
                <button
                  type="button"
                  onClick={onToggleTouchControls}
                  className={`flex items-center justify-center gap-1.5 rounded-lg border px-2.5 py-2 text-xs font-bold transition-colors cursor-pointer truncate ${
                    showTouchControls
                      ? 'border-amber-400/60 bg-amber-500/18 text-amber-200'
                      : 'border-white/15 bg-[#07111e] text-slate-300'
                  }`}
                >
                  <Gamepad2 className="h-3.5 w-3.5 shrink-0" />
                  <span className="truncate">{t.touchToggle}</span>
                </button>
                <button
                  type="button"
                  onClick={() =>
                    onChangeControlStyle(
                      controlStyle === 'auto_switch'
                        ? 'squad_sync'
                        : 'auto_switch',
                    )
                  }
                  className={`flex items-center justify-center gap-1.5 rounded-lg border px-2.5 py-2 text-xs font-bold transition-colors cursor-pointer truncate ${
                    controlStyle === 'squad_sync'
                      ? 'border-emerald-400/60 bg-emerald-500/18 text-emerald-200'
                      : 'border-white/15 bg-[#07111e] text-slate-200'
                  }`}
                >
                  <Users className="h-3.5 w-3.5 shrink-0" />
                  <span className="truncate">
                    {controlStyle === 'squad_sync'
                      ? t.controlSync
                      : t.controlAuto}
                  </span>
                </button>
              </div>
            </div>
          </div>
        </div>

        {/* Footer Actions */}
        <div className="flex items-center justify-between gap-3 border-t border-white/10 bg-[#0b1828] px-4 py-3 sm:px-6">
          <button
            type="button"
            onClick={() => setDraft(DEFAULT_GAME_SETTINGS)}
            className="rounded-lg border border-white/20 bg-[#152436] px-4 py-2.5 text-xs sm:text-sm font-bold text-slate-200 hover:bg-[#1e324a] transition-colors cursor-pointer whitespace-nowrap"
          >
            {t.restoreDefault}
          </button>

          <button
            type="button"
            onClick={() => {
              onSave(draft);
              onClose();
            }}
            className="rounded-lg bg-[#d9f92b] px-6 py-2.5 text-xs sm:text-sm font-extrabold text-slate-950 hover:bg-[#e5ff4d] transition-colors cursor-pointer shadow-lg whitespace-nowrap"
          >
            {t.saveApply}
          </button>
        </div>
      </div>
    </div>
  );
}
