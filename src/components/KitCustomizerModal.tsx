import { Check, Palette, RotateCcw, Shield, Shirt, X } from 'lucide-react';
import { useEffect, useState } from 'react';
import { COPY } from '../game/i18n';
import {
  BadgeEmblem,
  BadgeShape,
  DEFAULT_TEAM_KIT,
  KitPattern,
  Language,
  TeamKitConfig,
} from '../game/types';
import { TeamBadgeSvg } from './TeamBadgeSvg';

interface KitCustomizerModalProps {
  open: boolean;
  lang: Language;
  kit: TeamKitConfig;
  onClose: () => void;
  onSave: (nextKit: TeamKitConfig) => void;
}

const SWATCH_COLORS = [
  '#dc2626',
  '#0284c7',
  '#1d4ed8',
  '#10b981',
  '#eab308',
  '#f97316',
  '#7c3aed',
  '#0f172a',
  '#f8fafc',
];

const KIT_PRESETS: { label: string; kit: TeamKitConfig }[] = [
  {
    label: 'Ahmed Classic',
    kit: { ...DEFAULT_TEAM_KIT },
  },
  {
    label: 'Royal White',
    kit: {
      teamName: 'AHMED FC',
      primaryColor: '#f8fafc',
      secondaryColor: '#eab308',
      shortsColor: '#f8fafc',
      socksColor: '#f8fafc',
      pattern: 'sash',
      badgeShape: 'circle',
      badgeEmblem: 'crown',
      badgePrimary: '#1e293b',
      badgeAccent: '#fbbf24',
      badgeText: 'AH',
    },
  },
  {
    label: 'Champions Blue',
    kit: {
      teamName: 'AHMED FC',
      primaryColor: '#1d4ed8',
      secondaryColor: '#38bdf8',
      shortsColor: '#0f172a',
      socksColor: '#1d4ed8',
      pattern: 'stripes',
      badgeShape: 'shield',
      badgeEmblem: 'star',
      badgePrimary: '#1d4ed8',
      badgeAccent: '#38bdf8',
      badgeText: 'AH',
    },
  },
  {
    label: 'Emerald Elite',
    kit: {
      teamName: 'AHMED FC',
      primaryColor: '#059669',
      secondaryColor: '#fbbf24',
      shortsColor: '#0f172a',
      socksColor: '#059669',
      pattern: 'hoops',
      badgeShape: 'diamond',
      badgeEmblem: 'wings',
      badgePrimary: '#065f46',
      badgeAccent: '#fbbf24',
      badgeText: 'FC',
    },
  },
  {
    label: 'Obsidian Gold',
    kit: {
      teamName: 'AHMED FC',
      primaryColor: '#0f172a',
      secondaryColor: '#f59e0b',
      shortsColor: '#0f172a',
      socksColor: '#0f172a',
      pattern: 'split',
      badgeShape: 'banner',
      badgeEmblem: 'bolt',
      badgePrimary: '#0f172a',
      badgeAccent: '#f59e0b',
      badgeText: '10',
    },
  },
];

function isLightHex(hex: string): boolean {
  const clean = hex.replace('#', '');
  if (clean.length !== 6) return false;
  const r = parseInt(clean.slice(0, 2), 16);
  const g = parseInt(clean.slice(2, 4), 16);
  const b = parseInt(clean.slice(4, 6), 16);
  return r * 0.299 + g * 0.587 + b * 0.114 > 186;
}

function JerseyVectorPreview({
  kit,
  side,
}: {
  kit: TeamKitConfig;
  side: 'front' | 'back';
}) {
  const textColor = isLightHex(kit.primaryColor) ? '#0f172a' : '#ffffff';
  const hoopContrast =
    kit.pattern === 'hoops' && isLightHex(kit.secondaryColor)
      ? '#0f172a'
      : textColor;
  const clipId = `jerseyClip-${side}`;

  return (
    <svg viewBox="0 0 180 200" className="h-36 sm:h-40 w-auto drop-shadow-lg">
      <defs>
        <clipPath id={clipId}>
          <path d="M56 20 L74 16 Q90 28 106 16 L124 20 L160 52 L144 82 L128 72 L128 176 L52 176 L52 72 L36 82 L20 52 Z" />
        </clipPath>
      </defs>

      {/* Base Shirt Silhouette */}
      <g clipPath={`url(#${clipId})`}>
        <rect x="0" y="0" width="180" height="200" fill={kit.primaryColor} />

        {kit.pattern === 'stripes' && (
          <g fill={kit.secondaryColor}>
            <rect x="52" y="10" width="12" height="175" />
            <rect x="84" y="10" width="12" height="175" />
            <rect x="116" y="10" width="12" height="175" />
          </g>
        )}
        {kit.pattern === 'hoops' && (
          <g fill={kit.secondaryColor}>
            <rect x="20" y="74" width="140" height="30" />
            <rect x="20" y="110" width="140" height="6" opacity="0.55" />
          </g>
        )}
        {kit.pattern === 'sash' && (
          <polygon
            points="48,15 76,15 138,180 110,180"
            fill={kit.secondaryColor}
          />
        )}
        {kit.pattern === 'split' && (
          <rect x="90" y="0" width="90" height="200" fill={kit.secondaryColor} />
        )}

        {/* Sleeve cuff trims */}
        <rect x="18" y="45" width="32" height="12" transform="rotate(-55 28 60)" fill={kit.secondaryColor} />
        <rect x="130" y="45" width="32" height="12" transform="rotate(55 152 60)" fill={kit.secondaryColor} />
      </g>

      {/* Shirt Outline & Collar */}
      <path
        d="M56 20 L74 16 Q90 28 106 16 L124 20 L160 52 L144 82 L128 72 L128 176 L52 176 L52 72 L36 82 L20 52 Z"
        fill="none"
        stroke="rgba(255,255,255,0.22)"
        strokeWidth="2"
      />
      <path
        d="M72 16 Q90 34 108 16"
        fill="none"
        stroke={kit.secondaryColor}
        strokeWidth="4.5"
        strokeLinecap="round"
      />

      {side === 'front' ? (
        <>
          {/* Mini Left-Chest Crest */}
          <g transform="translate(100, 44) scale(0.32)">
            <circle cx="32" cy="32" r="28" fill={kit.badgeAccent} />
            <circle cx="32" cy="32" r="22" fill={kit.badgePrimary} />
            <text
              x="32"
              y="35"
              textAnchor="middle"
              dominantBaseline="middle"
              fill="#ffffff"
              fontSize="19"
              fontWeight="900"
            >
              {(kit.badgeText || 'AH').slice(0, 2).toUpperCase()}
            </text>
          </g>
          {/* Chest Sponsor / Team Name */}
          <text
            x="90"
            y="92"
            textAnchor="middle"
            dominantBaseline="middle"
            fill={hoopContrast}
            fontSize="11.5"
            fontWeight="900"
            fontFamily="Chakra Petch, sans-serif"
          >
            {(kit.teamName || 'AHMED FC').slice(0, 11).toUpperCase()}
          </text>
          <text
            x="90"
            y="128"
            textAnchor="middle"
            dominantBaseline="middle"
            fill={textColor}
            fontSize="22"
            fontWeight="900"
            fontFamily="Chakra Petch, sans-serif"
          >
            10
          </text>
        </>
      ) : (
        <>
          <text
            x="90"
            y="56"
            textAnchor="middle"
            dominantBaseline="middle"
            fill={textColor}
            fontSize="10"
            fontWeight="800"
            fontFamily="Chakra Petch, sans-serif"
          >
            AHMED HANY
          </text>
          <text
            x="90"
            y="104"
            textAnchor="middle"
            dominantBaseline="middle"
            fill={hoopContrast}
            fontSize="56"
            fontWeight="900"
            fontFamily="Chakra Petch, sans-serif"
          >
            10
          </text>
        </>
      )}
    </svg>
  );
}

export function KitCustomizerModal({
  open,
  lang,
  kit,
  onClose,
  onSave,
}: KitCustomizerModalProps) {
  const [draft, setDraft] = useState<TeamKitConfig>(kit);
  const [tab, setTab] = useState<'jersey' | 'badge'>('jersey');

  useEffect(() => {
    if (open) {
      setDraft({ ...kit });
    }
  }, [open, kit]);

  if (!open) return null;

  const t = COPY[lang];
  const isRtl = lang === 'ar';

  const patterns: [KitPattern, string][] = [
    ['solid', t.kitPatternSolid],
    ['stripes', t.kitPatternStripes],
    ['sash', t.kitPatternSash],
    ['hoops', t.kitPatternHoops],
    ['split', t.kitPatternSplit],
  ];

  const badgeShapes: [BadgeShape, string][] = [
    ['shield', t.badgeShapeShield],
    ['circle', t.badgeShapeCircle],
    ['diamond', t.badgeShapeDiamond],
    ['banner', t.badgeShapeBanner],
  ];

  const badgeEmblems: [BadgeEmblem, string][] = [
    ['crown', t.badgeEmblemCrown],
    ['star', t.badgeEmblemStar],
    ['wings', t.badgeEmblemWings],
    ['bolt', t.badgeEmblemBolt],
    ['flame', t.badgeEmblemFlame],
    ['ball', t.badgeEmblemBall],
  ];

  const renderColorRow = (
    label: string,
    value: string,
    onChange: (hex: string) => void,
  ) => (
    <div>
      <div className="flex items-center justify-between mb-1.5">
        <span className="text-xs font-bold text-slate-300">{label}</span>
        <span className="text-[11px] font-mono text-slate-400 uppercase tabular-nums">
          {value}
        </span>
      </div>
      <div className="flex flex-wrap items-center gap-1.5">
        {SWATCH_COLORS.map((hex) => {
          const active = value.toLowerCase() === hex.toLowerCase();
          return (
            <button
              key={hex}
              type="button"
              onClick={() => onChange(hex)}
              aria-label={hex}
              className={`h-7 w-7 rounded-md border transition-transform cursor-pointer ${
                active
                  ? 'border-amber-400 ring-2 ring-amber-400/60 scale-105'
                  : 'border-white/25 hover:scale-105'
              }`}
              style={{ backgroundColor: hex }}
            />
          );
        })}
        <label className="flex h-7 items-center gap-1 rounded-md border border-white/20 bg-slate-900 px-2 text-[10px] font-bold text-slate-200 cursor-pointer hover:border-white/40">
          <Palette className="h-3 w-3 text-amber-300" />
          <input
            type="color"
            value={value}
            onChange={(e) => onChange(e.target.value)}
            className="h-4 w-4 cursor-pointer bg-transparent border-0 p-0"
          />
        </label>
      </div>
    </div>
  );

  return (
    <div
      dir={isRtl ? 'rtl' : 'ltr'}
      className="fixed inset-0 z-40 flex items-center justify-center bg-black/80 p-3 sm:p-4"
    >
      <div className="w-full max-w-4xl max-h-[92%] flex flex-col overflow-hidden rounded-xl border border-white/15 bg-[#0d151e] shadow-2xl">
        {/* Header */}
        <div className="flex items-center justify-between border-b border-white/10 px-4 py-3.5 sm:px-6">
          <div className="flex items-center gap-2.5">
            <div className="flex h-9 w-9 items-center justify-center rounded-lg border border-amber-400/40 bg-amber-500/15 text-amber-300 shrink-0">
              <Shirt className="h-5 w-5" />
            </div>
            <div>
              <h2 className="font-display text-base sm:text-lg font-extrabold text-white">
                {t.kitStudioTitle}
              </h2>
              <p className="text-[11px] text-slate-400">{t.clubName}</p>
            </div>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label={t.controlsClose}
            className="flex h-8 w-8 items-center justify-center rounded-lg border border-white/10 bg-slate-900 text-slate-300 hover:bg-slate-800 hover:text-white cursor-pointer"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        {/* Main 2-Column Locker Studio */}
        <div className="flex-1 overflow-y-auto p-4 sm:p-6">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-5">
            {/* Left Column: Live Kit & Crest Preview + Presets */}
            <div className="lg:col-span-5 flex flex-col gap-3.5">
              <div className="rounded-xl border border-white/10 bg-[#091017] p-4">
                <div className="flex items-center justify-between gap-2 pb-3 border-b border-white/10">
                  <div className="flex items-center gap-2.5 min-w-0">
                    <TeamBadgeSvg kit={draft} size={46} className="shrink-0" />
                    <div className="min-w-0">
                      <div className="font-display text-sm font-extrabold text-white truncate">
                        {draft.teamName || 'AHMED FC'}
                      </div>
                      <div className="text-[11px] text-slate-400">
                        {t.homeTeam}
                      </div>
                    </div>
                  </div>
                </div>

                {/* Front + Back Jersey Vectors */}
                <div className="mt-4 grid grid-cols-2 gap-3 text-center">
                  <div className="flex flex-col items-center">
                    <JerseyVectorPreview kit={draft} side="front" />
                    <span className="mt-1 text-[11px] font-bold text-slate-400">
                      {t.kitPreviewFront}
                    </span>
                  </div>
                  <div className="flex flex-col items-center">
                    <JerseyVectorPreview kit={draft} side="back" />
                    <span className="mt-1 text-[11px] font-bold text-slate-400">
                      {t.kitPreviewBack}
                    </span>
                  </div>
                </div>

                {/* Shorts & Socks Color Preview Strip */}
                <div className="mt-4 grid grid-cols-2 gap-2 border-t border-white/10 pt-3 text-[11px]">
                  <div className="flex items-center gap-2 rounded-md border border-white/10 bg-slate-900/70 px-2.5 py-1.5">
                    <span
                      className="h-4 w-4 rounded border border-white/30 shrink-0"
                      style={{ backgroundColor: draft.shortsColor }}
                    />
                    <span className="font-semibold text-slate-300 truncate">
                      {t.kitShortsColor}
                    </span>
                  </div>
                  <div className="flex items-center gap-2 rounded-md border border-white/10 bg-slate-900/70 px-2.5 py-1.5">
                    <span
                      className="h-4 w-4 rounded border border-white/30 shrink-0"
                      style={{ backgroundColor: draft.socksColor }}
                    />
                    <span className="font-semibold text-slate-300 truncate">
                      {t.kitSocksColor}
                    </span>
                  </div>
                </div>
              </div>

              {/* Quick Club Presets */}
              <div>
                <div className="text-xs font-bold text-slate-400 mb-1.5">
                  {t.kitPresetsLabel}
                </div>
                <div className="flex flex-wrap gap-1.5">
                  {KIT_PRESETS.map((preset) => (
                    <button
                      key={preset.label}
                      type="button"
                      onClick={() => setDraft({ ...preset.kit })}
                      className="flex items-center gap-1.5 rounded-md border border-white/10 bg-slate-900 px-2.5 py-1.5 text-[11px] font-bold text-slate-200 hover:border-amber-400/60 hover:text-white transition-colors cursor-pointer"
                    >
                      <span
                        className="h-3 w-3 rounded-full border border-white/30"
                        style={{ backgroundColor: preset.kit.primaryColor }}
                      />
                      <span>{preset.label}</span>
                    </button>
                  ))}
                </div>
              </div>
            </div>

            {/* Right Column: Controls */}
            <div className="lg:col-span-7 flex flex-col gap-4">
              {/* Tabs */}
              <div className="flex items-center gap-2 border-b border-white/10 pb-2.5">
                <button
                  type="button"
                  onClick={() => setTab('jersey')}
                  className={`flex items-center gap-1.5 rounded-md px-3.5 py-2 text-xs font-bold transition-colors cursor-pointer ${
                    tab === 'jersey'
                      ? 'bg-emerald-500 text-slate-950'
                      : 'border border-white/10 bg-slate-900 text-slate-300 hover:text-white'
                  }`}
                >
                  <Shirt className="h-3.5 w-3.5" />
                  <span>{t.kitTabJersey}</span>
                </button>
                <button
                  type="button"
                  onClick={() => setTab('badge')}
                  className={`flex items-center gap-1.5 rounded-md px-3.5 py-2 text-xs font-bold transition-colors cursor-pointer ${
                    tab === 'badge'
                      ? 'bg-amber-400 text-slate-950'
                      : 'border border-white/10 bg-slate-900 text-slate-300 hover:text-white'
                  }`}
                >
                  <Shield className="h-3.5 w-3.5" />
                  <span>{t.kitTabBadge}</span>
                </button>
              </div>

              {tab === 'jersey' ? (
                <div className="space-y-4">
                  {/* Team Name on Shirt */}
                  <div>
                    <label className="block text-xs font-bold text-slate-300 mb-1.5">
                      {t.kitTeamNameLabel}
                    </label>
                    <input
                      type="text"
                      maxLength={12}
                      value={draft.teamName}
                      onChange={(e) =>
                        setDraft((prev) => ({
                          ...prev,
                          teamName: e.target.value,
                        }))
                      }
                      placeholder="AHMED FC"
                      className="w-full rounded-lg border border-white/15 bg-slate-900 px-3 py-2 text-sm font-bold text-white outline-none focus:border-emerald-400"
                    />
                  </div>

                  {/* Jersey Pattern */}
                  <div>
                    <div className="text-xs font-bold text-slate-300 mb-1.5">
                      {t.kitPatternLabel}
                    </div>
                    <div className="grid grid-cols-2 sm:grid-cols-5 gap-1.5">
                      {patterns.map(([id, label]) => (
                        <button
                          key={id}
                          type="button"
                          onClick={() =>
                            setDraft((prev) => ({ ...prev, pattern: id }))
                          }
                          className={`rounded-md border px-2 py-2 text-[11px] font-bold transition-colors cursor-pointer ${
                            draft.pattern === id
                              ? 'border-emerald-400 bg-emerald-500/20 text-emerald-200'
                              : 'border-white/10 bg-slate-900 text-slate-300 hover:border-white/25'
                          }`}
                        >
                          {label}
                        </button>
                      ))}
                    </div>
                  </div>

                  {renderColorRow(t.kitPrimaryColor, draft.primaryColor, (hex) =>
                    setDraft((prev) => ({ ...prev, primaryColor: hex })),
                  )}
                  {renderColorRow(
                    t.kitSecondaryColor,
                    draft.secondaryColor,
                    (hex) =>
                      setDraft((prev) => ({ ...prev, secondaryColor: hex })),
                  )}
                  {renderColorRow(t.kitShortsColor, draft.shortsColor, (hex) =>
                    setDraft((prev) => ({ ...prev, shortsColor: hex })),
                  )}
                  {renderColorRow(t.kitSocksColor, draft.socksColor, (hex) =>
                    setDraft((prev) => ({ ...prev, socksColor: hex })),
                  )}
                </div>
              ) : (
                <div className="space-y-4">
                  {/* Badge Monogram */}
                  <div>
                    <label className="block text-xs font-bold text-slate-300 mb-1.5">
                      {t.badgeTextLabel}
                    </label>
                    <input
                      type="text"
                      maxLength={3}
                      value={draft.badgeText}
                      onChange={(e) =>
                        setDraft((prev) => ({
                          ...prev,
                          badgeText: e.target.value.toUpperCase(),
                        }))
                      }
                      placeholder="AH"
                      className="w-32 rounded-lg border border-white/15 bg-slate-900 px-3 py-2 text-sm font-extrabold uppercase text-white outline-none focus:border-amber-400"
                    />
                  </div>

                  {/* Badge Shape */}
                  <div>
                    <div className="text-xs font-bold text-slate-300 mb-1.5">
                      {t.badgeShapeLabel}
                    </div>
                    <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
                      {badgeShapes.map(([shape, label]) => (
                        <button
                          key={shape}
                          type="button"
                          onClick={() =>
                            setDraft((prev) => ({ ...prev, badgeShape: shape }))
                          }
                          className={`rounded-md border px-2.5 py-2 text-xs font-bold transition-colors cursor-pointer ${
                            draft.badgeShape === shape
                              ? 'border-amber-400 bg-amber-500/20 text-amber-200'
                              : 'border-white/10 bg-slate-900 text-slate-300 hover:border-white/25'
                          }`}
                        >
                          {label}
                        </button>
                      ))}
                    </div>
                  </div>

                  {/* Badge Emblem */}
                  <div>
                    <div className="text-xs font-bold text-slate-300 mb-1.5">
                      {t.badgeEmblemLabel}
                    </div>
                    <div className="grid grid-cols-3 sm:grid-cols-6 gap-1.5">
                      {badgeEmblems.map(([emblem, label]) => (
                        <button
                          key={emblem}
                          type="button"
                          onClick={() =>
                            setDraft((prev) => ({
                              ...prev,
                              badgeEmblem: emblem,
                            }))
                          }
                          className={`rounded-md border px-2 py-2 text-[11px] font-bold transition-colors cursor-pointer ${
                            draft.badgeEmblem === emblem
                              ? 'border-amber-400 bg-amber-500/20 text-amber-200'
                              : 'border-white/10 bg-slate-900 text-slate-300 hover:border-white/25'
                          }`}
                        >
                          {label}
                        </button>
                      ))}
                    </div>
                  </div>

                  {renderColorRow(t.badgePrimaryColor, draft.badgePrimary, (hex) =>
                    setDraft((prev) => ({ ...prev, badgePrimary: hex })),
                  )}
                  {renderColorRow(t.badgeAccentColor, draft.badgeAccent, (hex) =>
                    setDraft((prev) => ({ ...prev, badgeAccent: hex })),
                  )}
                </div>
              )}
            </div>
          </div>
        </div>

        {/* Footer */}
        <div className="flex flex-wrap items-center justify-between gap-2 border-t border-white/10 bg-[#0a1119] px-4 py-3 sm:px-6">
          <button
            type="button"
            onClick={() => setDraft({ ...DEFAULT_TEAM_KIT })}
            className="flex items-center gap-1.5 rounded-lg border border-white/15 bg-slate-900 px-3.5 py-2 text-xs font-bold text-slate-300 hover:bg-slate-800 hover:text-white cursor-pointer"
          >
            <RotateCcw className="h-3.5 w-3.5" />
            <span>{t.kitReset}</span>
          </button>

          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={onClose}
              className="rounded-lg border border-white/15 bg-slate-800 px-4 py-2 text-xs font-bold text-slate-200 hover:bg-slate-700 cursor-pointer"
            >
              {t.controlsClose}
            </button>
            <button
              type="button"
              onClick={() => {
                onSave({
                  ...draft,
                  teamName: draft.teamName.trim() || 'AHMED FC',
                  badgeText: draft.badgeText.trim() || 'AH',
                });
                onClose();
              }}
              className="flex items-center gap-1.5 rounded-lg bg-emerald-500 px-5 py-2 text-xs font-extrabold text-slate-950 hover:bg-emerald-400 cursor-pointer shadow"
            >
              <Check className="h-4 w-4" />
              <span>{t.kitSaveApply}</span>
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
