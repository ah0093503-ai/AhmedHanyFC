import { TeamKitConfig } from '../game/types';

interface TeamBadgeSvgProps {
  kit: TeamKitConfig;
  size?: number;
  className?: string;
}

export function TeamBadgeSvg({
  kit,
  size = 48,
  className = '',
}: TeamBadgeSvgProps) {
  const {
    badgeShape,
    badgeEmblem,
    badgePrimary,
    badgeAccent,
    badgeText,
  } = kit;

  const monogram = (badgeText || 'AH').slice(0, 3).toUpperCase();

  const renderShape = (scale: number, fill: string, stroke?: string) => {
    const t = scale === 1 ? undefined : `translate(${32 * (1 - scale)}, ${32 * (1 - scale)}) scale(${scale})`;
    if (badgeShape === 'circle') {
      return (
        <circle
          cx="32"
          cy="32"
          r="26"
          fill={fill}
          stroke={stroke}
          strokeWidth={stroke ? 2.2 : undefined}
          transform={t}
        />
      );
    }
    if (badgeShape === 'diamond') {
      return (
        <polygon
          points="32,4 58,32 32,60 6,32"
          fill={fill}
          stroke={stroke}
          strokeWidth={stroke ? 2.2 : undefined}
          transform={t}
        />
      );
    }
    if (badgeShape === 'banner') {
      return (
        <polygon
          points="10,6 54,6 54,44 32,59 10,44"
          fill={fill}
          stroke={stroke}
          strokeWidth={stroke ? 2.2 : undefined}
          transform={t}
        />
      );
    }
    // shield
    return (
      <path
        d="M10 8 H54 V35 C54 48 32 58 32 58 C32 58 10 48 10 35 Z"
        fill={fill}
        stroke={stroke}
        strokeWidth={stroke ? 2.2 : undefined}
        transform={t}
      />
    );
  };

  const renderEmblem = () => {
    if (badgeEmblem === 'star') {
      return (
        <polygon
          points="32,12 34.8,18.2 41.5,18.8 36.4,23.2 38,29.8 32,26.2 26,29.8 27.6,23.2 22.5,18.8 29.2,18.2"
          fill={badgeAccent}
        />
      );
    }
    if (badgeEmblem === 'crown') {
      return (
        <path
          d="M21 26 L23 15 L28.5 21 L32 13 L35.5 21 L41 15 L43 26 Z"
          fill={badgeAccent}
        />
      );
    }
    if (badgeEmblem === 'wings') {
      return (
        <path
          d="M16 18 L27 23 L25 27 L18 24 Z M48 18 L37 23 L39 27 L46 24 Z M32 15 L35 23 L29 23 Z"
          fill={badgeAccent}
        />
      );
    }
    if (badgeEmblem === 'bolt') {
      return (
        <polygon
          points="34,12 25,22 31,22 28,31 39,20 33,20"
          fill={badgeAccent}
        />
      );
    }
    if (badgeEmblem === 'flame') {
      return (
        <path
          d="M32 12 C37 18 39 22 36 27 C34 29 30 29 28 27 C25 23 28 17 32 12 Z"
          fill={badgeAccent}
        />
      );
    }
    // ball
    return (
      <g>
        <circle cx="32" cy="21" r="7.5" fill="none" stroke={badgeAccent} strokeWidth="2" />
        <polygon points="32,16.5 35.5,19.2 34.2,23.5 29.8,23.5 28.5,19.2" fill={badgeAccent} />
      </g>
    );
  };

  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 64 64"
      className={className}
      aria-label={kit.teamName}
    >
      {renderShape(1, badgeAccent)}
      {renderShape(0.84, badgePrimary)}
      {renderEmblem()}
      <text
        x="32"
        y="43"
        textAnchor="middle"
        dominantBaseline="middle"
        fill="#ffffff"
        fontSize={monogram.length >= 3 ? '12.5' : '15'}
        fontWeight="900"
        fontFamily="Chakra Petch, sans-serif"
      >
        {monogram}
      </text>
    </svg>
  );
}
