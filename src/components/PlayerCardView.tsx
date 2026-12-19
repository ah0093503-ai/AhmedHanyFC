import { useState } from 'react';
import type { Language, PlayerCard } from '../game/types';

interface PlayerCardViewProps {
  card: PlayerCard;
  lang?: Language;
  size?: 'xs' | 'sm' | 'md' | 'lg';
  selected?: boolean;
  locked?: boolean;
  badgeTag?: string;
  level?: number;
  onClick?: () => void;
}

export function NationFlag({ code, className }: { code: string; className?: string }) {
  const cls = className || 'h-3 w-4.5 rounded-[2px] border border-white/30';
  switch (code) {
    case 'EG':
      return (
        <svg viewBox="0 0 24 16" className="h-3 w-4.5 rounded-[2px] border border-white/30">
          <rect width="24" height="5.3" fill="#ce1126" />
          <rect y="5.3" width="24" height="5.4" fill="#ffffff" />
          <rect y="10.7" width="24" height="5.3" fill="#000000" />
          <circle cx="12" cy="8" r="1.4" fill="#c09300" />
        </svg>
      );
    case 'AR':
      return (
        <svg viewBox="0 0 24 16" className="h-3 w-4.5 rounded-[2px] border border-white/30">
          <rect width="24" height="5.3" fill="#74acdf" />
          <rect y="5.3" width="24" height="5.4" fill="#ffffff" />
          <rect y="10.7" width="24" height="5.3" fill="#74acdf" />
          <circle cx="12" cy="8" r="1.4" fill="#f6b40e" />
        </svg>
      );
    case 'PT':
      return (
        <svg viewBox="0 0 24 16" className="h-3 w-4.5 rounded-[2px] border border-white/30">
          <rect width="9" height="16" fill="#006600" />
          <rect x="9" width="15" height="16" fill="#ff0000" />
          <circle cx="9" cy="8" r="2.2" fill="#ffcc00" />
        </svg>
      );
    case 'BR':
      return (
        <svg viewBox="0 0 24 16" className="h-3 w-4.5 rounded-[2px] border border-white/30">
          <rect width="24" height="16" fill="#009c3b" />
          <polygon points="12,2 21,8 12,14 3,8" fill="#ffdf00" />
          <circle cx="12" cy="8" r="2.4" fill="#002776" />
        </svg>
      );
    case 'FR':
      return (
        <svg viewBox="0 0 24 16" className="h-3 w-4.5 rounded-[2px] border border-white/30">
          <rect width="8" height="16" fill="#002395" />
          <rect x="8" width="8" height="16" fill="#ffffff" />
          <rect x="16" width="8" height="16" fill="#ed2939" />
        </svg>
      );
    case 'ES':
      return (
        <svg viewBox="0 0 24 16" className="h-3 w-4.5 rounded-[2px] border border-white/30">
          <rect width="24" height="4" fill="#aa151b" />
          <rect y="4" width="24" height="8" fill="#f1bf00" />
          <rect y="12" width="24" height="4" fill="#aa151b" />
        </svg>
      );
    case 'HR':
      return (
        <svg viewBox="0 0 24 16" className="h-3 w-4.5 rounded-[2px] border border-white/30">
          <rect width="24" height="5.3" fill="#ff0000" />
          <rect y="5.3" width="24" height="5.4" fill="#ffffff" />
          <rect y="10.7" width="24" height="5.3" fill="#171796" />
        </svg>
      );
    case 'NL':
      return (
        <svg viewBox="0 0 24 16" className="h-3 w-4.5 rounded-[2px] border border-white/30">
          <rect width="24" height="5.3" fill="#ae1c28" />
          <rect y="5.3" width="24" height="5.4" fill="#ffffff" />
          <rect y="10.7" width="24" height="5.3" fill="#21468b" />
        </svg>
      );
    case 'BE':
      return (
        <svg viewBox="0 0 24 16" className="h-3 w-4.5 rounded-[2px] border border-white/30">
          <rect width="8" height="16" fill="#000000" />
          <rect x="8" width="8" height="16" fill="#fae042" />
          <rect x="16" width="8" height="16" fill="#ed2939" />
        </svg>
      );
    case 'NO':
      return (
        <svg viewBox="0 0 24 16" className="h-3 w-4.5 rounded-[2px] border border-white/30">
          <rect width="24" height="16" fill="#ba0c2f" />
          <rect x="6" width="4" height="16" fill="#ffffff" />
          <rect y="6" width="24" height="4" fill="#ffffff" />
          <rect x="7" width="2" height="16" fill="#00205b" />
          <rect y="7" width="24" height="2" fill="#00205b" />
        </svg>
      );
    case 'DE':
      return (
        <svg viewBox="0 0 24 16" className={cls}>
          <rect width="24" height="5.3" fill="#000000" />
          <rect y="5.3" width="24" height="5.4" fill="#dd0000" />
          <rect y="10.7" width="24" height="5.3" fill="#ffce00" />
        </svg>
      );
    case 'IT':
      return (
        <svg viewBox="0 0 24 16" className={cls}>
          <rect width="8" height="16" fill="#009246" />
          <rect x="8" width="8" height="16" fill="#ffffff" />
          <rect x="16" width="8" height="16" fill="#ce2b37" />
        </svg>
      );
    case 'MA':
      return (
        <svg viewBox="0 0 24 16" className={cls}>
          <rect width="24" height="16" fill="#c1272d" />
          <circle cx="12" cy="8" r="3" fill="none" stroke="#006233" strokeWidth="1.4" />
        </svg>
      );
    case 'DZ':
      return (
        <svg viewBox="0 0 24 16" className={cls}>
          <rect width="12" height="16" fill="#006233" />
          <rect x="12" width="12" height="16" fill="#ffffff" />
          <circle cx="12" cy="8" r="3.2" fill="#d21034" />
        </svg>
      );
    case 'SN':
      return (
        <svg viewBox="0 0 24 16" className={cls}>
          <rect width="8" height="16" fill="#00853f" />
          <rect x="8" width="8" height="16" fill="#fdef42" />
          <rect x="16" width="8" height="16" fill="#e31b23" />
          <circle cx="12" cy="8" r="1.8" fill="#00853f" />
        </svg>
      );
    case 'NG':
      return (
        <svg viewBox="0 0 24 16" className={cls}>
          <rect width="8" height="16" fill="#008751" />
          <rect x="8" width="8" height="16" fill="#ffffff" />
          <rect x="16" width="8" height="16" fill="#008751" />
        </svg>
      );
    case 'PL':
      return (
        <svg viewBox="0 0 24 16" className={cls}>
          <rect width="24" height="8" fill="#ffffff" />
          <rect y="8" width="24" height="8" fill="#dc143c" />
        </svg>
      );
    case 'UY':
      return (
        <svg viewBox="0 0 24 16" className={cls}>
          <rect width="24" height="16" fill="#ffffff" />
          <rect y="3" width="24" height="2" fill="#0038a8" />
          <rect y="7" width="24" height="2" fill="#0038a8" />
          <rect y="11" width="24" height="2" fill="#0038a8" />
          <rect width="9" height="8" fill="#ffffff" />
          <circle cx="4.5" cy="4" r="2.2" fill="#fcd116" />
        </svg>
      );
    case 'KR':
      return (
        <svg viewBox="0 0 24 16" className={cls}>
          <rect width="24" height="16" fill="#ffffff" />
          <circle cx="12" cy="8" r="3.4" fill="#cd2e3a" />
          <path d="M8.6 8a3.4 3.4 0 0 0 6.8 0z" fill="#0047a0" />
        </svg>
      );
    case 'SI':
      return (
        <svg viewBox="0 0 24 16" className={cls}>
          <rect width="24" height="5.3" fill="#ffffff" />
          <rect y="5.3" width="24" height="5.4" fill="#005ce6" />
          <rect y="10.7" width="24" height="5.3" fill="#ed1c24" />
        </svg>
      );
    default:
      // England / UK Cross
      return (
        <svg viewBox="0 0 24 16" className={cls}>
          <rect width="24" height="16" fill="#ffffff" />
          <rect x="10" width="4" height="16" fill="#ce1124" />
          <rect y="6" width="24" height="4" fill="#ce1124" />
        </svg>
      );
  }
}

export function PlayerCardView({
  card,
  size = 'md',
  selected = false,
  locked = false,
  badgeTag,
  level = 0,
  onClick,
}: PlayerCardViewProps) {
  const [imgError, setImgError] = useState(false);

  const dims =
    size === 'xs'
      ? 'w-[104px] h-[148px]'
      : size === 'sm'
        ? 'w-[132px] h-[188px]'
        : size === 'lg'
          ? 'w-[216px] h-[306px]'
          : 'w-[164px] h-[232px]';

  const frameGradient =
    card.rarity === 'icon'
      ? 'from-[#fce38a] via-[#d4af37] to-[#8a6518]'
      : card.rarity === 'gold'
        ? 'from-[#fde68a] via-[#eab308] to-[#92620f]'
        : card.rarity === 'bronze'
          ? 'from-[#f0b97a] via-[#b87333] to-[#6e3f16]'
          : 'from-[#cbd5e1] via-[#c7a14a] to-[#64748b]';

  const ovrClass =
    size === 'xs'
      ? 'text-[17px]'
      : size === 'sm'
        ? 'text-[22px]'
        : size === 'lg'
          ? 'text-[34px]'
          : 'text-[26px]';

  const nameClass =
    size === 'xs'
      ? 'text-[9px]'
      : size === 'sm'
        ? 'text-[11px]'
        : size === 'lg'
          ? 'text-[16px]'
          : 'text-[13px]';

  const statClass =
    size === 'xs'
      ? 'text-[8px]'
      : size === 'sm'
        ? 'text-[10px]'
        : size === 'lg'
          ? 'text-[14px]'
          : 'text-[11.5px]';

  const displayPos =
    card.position === 'FWD'
      ? 'ST'
      : card.position === 'MID'
        ? 'CM'
        : card.position === 'DEF'
          ? 'CB'
          : 'GK';

  const showPhoto = Boolean(card.photoUrl) && !imgError;

  return (
    <button
      type="button"
      onClick={onClick}
      disabled={!onClick}
      className={`group relative ${dims} shrink-0 select-none text-left transition-transform duration-150 ${
        onClick ? 'cursor-pointer hover:-translate-y-1 active:scale-95' : 'cursor-default'
      } ${selected ? 'ring-2 ring-emerald-400 rounded-2xl scale-[1.03]' : ''}`}
      style={{
        clipPath:
          'polygon(50% 0%, 84% 5%, 97% 12%, 97% 84%, 50% 100%, 3% 84%, 3% 12%, 16% 5%)',
      }}
    >
      {/* Outer Gold Metallic Bevel Shield */}
      <div
        className={`absolute inset-0 bg-gradient-to-b ${frameGradient} p-[2.5px]`}
      >
        {/* Inner Dark Navy Shield Body */}
        <div
          className="relative h-full w-full overflow-hidden bg-gradient-to-b from-[#0b1830] via-[#071124] to-[#040a16]"
          style={{
            clipPath:
              'polygon(50% 0.8%, 83.5% 5.5%, 96.5% 12.2%, 96.5% 83.5%, 50% 99%, 3.5% 83.5%, 3.5% 12.2%, 16.5% 5.5%)',
          }}
        >
          {/* Inner thin gold border hairline */}
          <div
            className="pointer-events-none absolute inset-[3px] border border-[#f6d365]/45 rounded-b-[40%]"
          />

          {/* Golden Diagonal Stadium Rays Behind Player (EA FC motif) */}
          <div
            className="pointer-events-none absolute inset-x-0 top-3 h-[58%] opacity-45"
            style={{
              background:
                'radial-gradient(circle at 60% 38%, rgba(251,191,36,0.45), transparent 62%), conic-gradient(from 210deg at 60% 50%, transparent 0deg, rgba(250,204,21,0.28) 25deg, transparent 52deg, rgba(250,204,21,0.22) 85deg, transparent 115deg)',
            }}
          />

          {/* Top Tiny Crest Marker */}
          <div className="relative z-20 flex justify-center pt-1">
            <span className="rounded-sm border border-amber-300/45 bg-slate-950/75 px-1.5 py-[1px] text-[7px] font-black tracking-widest text-amber-300">
              {card.clubTag}
            </span>
          </div>

          {/* Badge Tag & Upgrade Level */}
          {(badgeTag || level > 0) && (
            <div className="absolute right-2 top-3 z-30 flex items-center gap-1">
              {level > 0 && (
                <span className="rounded bg-cyan-400 px-1 py-0.5 text-[8px] font-black text-slate-950 shadow">
                  +{level}
                </span>
              )}
              {badgeTag && (
                <span className="rounded bg-emerald-400 px-1.5 py-0.5 text-[8px] font-black uppercase text-slate-950 shadow">
                  {badgeTag}
                </span>
              )}
            </div>
          )}

          {/* Left Header Column: OVR, POS, Flag, Club Shield */}
          <div className="absolute left-2.5 sm:left-3 top-4 sm:top-5 z-20 flex flex-col items-center leading-none">
            <span
              className={`font-display ${ovrClass} font-black tracking-tight text-amber-100 drop-shadow-[0_1px_2px_rgba(0,0,0,0.9)] tabular-nums`}
            >
              {card.ovr}
            </span>
            <span className="mt-0.5 font-display text-[9px] sm:text-[10px] font-extrabold tracking-wider text-amber-300">
              {displayPos}
            </span>
            <div className="my-1">
              <NationFlag code={card.nationCode} />
            </div>
            <div
              className="flex h-4 w-4 sm:h-5 sm:w-5 items-center justify-center rounded-full border border-amber-300/60 bg-slate-900/90 text-[7px] font-black text-amber-200 shadow"
            >
              #{card.number}
            </div>
          </div>

          {/* Player Cutout Portrait (Right/Center Upper Torso) */}
          <div className="absolute right-1.5 top-3.5 h-[53%] w-[70%] overflow-hidden">
            {showPhoto ? (
              <img
                src={card.photoUrl!}
                alt={card.name}
                loading="lazy"
                decoding="async"
                onError={() => setImgError(true)}
                className="h-full w-full object-cover object-top scale-105"
                style={{
                  maskImage:
                    'linear-gradient(to bottom, black 72%, transparent 100%)',
                  WebkitMaskImage:
                    'linear-gradient(to bottom, black 72%, transparent 100%)',
                }}
              />
            ) : (
              /* Custom Stylized Jersey + Silhouette for Clubmates without photo */
              <div className="flex h-full w-full flex-col items-center justify-end pb-2">
                <div
                  className="h-7 w-7 sm:h-9 sm:w-9 rounded-full border-2 border-amber-300/70 shadow-lg flex items-center justify-center text-[10px] font-black text-white"
                  style={{ backgroundColor: card.skin }}
                >
                  <span className="rounded bg-black/50 px-1 text-[8px]">
                    {card.number}
                  </span>
                </div>
                <div
                  className="mt-1 h-8 sm:h-11 w-12 sm:w-14 rounded-t-xl border-t-2 border-amber-300/75 flex items-center justify-center shadow-inner"
                  style={{ backgroundColor: card.accentColor }}
                >
                  <span className="font-display text-xs sm:text-sm font-black text-slate-950">
                    #{card.number}
                  </span>
                </div>
              </div>
            )}
          </div>

          {/* Bottom Name Banner + 6-Stat 2x3 Grid */}
          <div className="absolute inset-x-2 bottom-2.5 sm:bottom-3 z-20 flex flex-col items-center">
            <div className="w-[88%] border-b border-amber-300/55 pb-0.5 text-center">
              <div
                className={`font-display ${nameClass} font-black tracking-wide text-amber-50 truncate drop-shadow`}
              >
                {card.shortName || card.name}
              </div>
            </div>

            <div
              dir="ltr"
              className={`mt-1 grid w-[82%] grid-cols-2 gap-x-2 gap-y-0.5 font-display ${statClass} font-bold tabular-nums`}
            >
              <div className="flex items-center justify-between text-amber-100">
                <span className="font-extrabold">{card.stats.pac}</span>
                <span className="text-amber-300/80 text-[0.82em]">PAC</span>
              </div>
              <div className="flex items-center justify-between text-amber-100">
                <span className="font-extrabold">{card.stats.dri}</span>
                <span className="text-amber-300/80 text-[0.82em]">DRI</span>
              </div>
              <div className="flex items-center justify-between text-amber-100">
                <span className="font-extrabold">{card.stats.sho}</span>
                <span className="text-amber-300/80 text-[0.82em]">SHO</span>
              </div>
              <div className="flex items-center justify-between text-amber-100">
                <span className="font-extrabold">{card.stats.def}</span>
                <span className="text-amber-300/80 text-[0.82em]">DEF</span>
              </div>
              <div className="flex items-center justify-between text-amber-100">
                <span className="font-extrabold">{card.stats.pas}</span>
                <span className="text-amber-300/80 text-[0.82em]">PAS</span>
              </div>
              <div className="flex items-center justify-between text-amber-100">
                <span className="font-extrabold">{card.stats.phy}</span>
                <span className="text-amber-300/80 text-[0.82em]">PHY</span>
              </div>
            </div>
          </div>

          {locked && (
            <div className="absolute inset-0 z-30 flex items-center justify-center bg-slate-950/70 backdrop-blur-[1px]">
              <span className="rounded-md border border-amber-400/50 bg-slate-900/90 px-2 py-0.5 text-[10px] font-extrabold text-amber-300">
                LOCKED
              </span>
            </div>
          )}
        </div>
      </div>
    </button>
  );
}
