import type { SymbolColor, SymbolKind } from '../types/game';

export function SymbolRaceIcon({ size = 44 }: { size?: number }) {
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 64 64"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      aria-hidden="true"
    >
      <rect width="64" height="64" rx="12" fill="#E6F2F5" />
      {/* Orange circle with right arrow */}
      <circle cx="28" cy="21" r="12" fill="#EA4310" stroke="#9A2A08" strokeWidth="2.5" />
      <path
        d="M22 21H33M33 21L28.5 16.5M33 21L28.5 25.5"
        stroke="#0F172A"
        strokeWidth="3"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      {/* Blue circle with left arrow */}
      <circle cx="28" cy="45" r="12" fill="#0EA5E9" stroke="#0369A1" strokeWidth="2.5" />
      <path
        d="M34 45H23M23 45L27.5 40.5M23 45L27.5 49.5"
        stroke="#0F172A"
        strokeWidth="3"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      {/* Top-right green coordination corner badge */}
      <path d="M40 0H54C59.5228 0 64 4.47715 64 10V22H46C42.6863 22 40 19.3137 40 16V0Z" fill="#00C853" />
      <path
        d="M46 11H51L54 8M46 11L51 11L54 14M56 8L58 8M56 14L58 14"
        stroke="#052E16"
        strokeWidth="2.2"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  );
}

interface SymbolDiscProps {
  kind: SymbolKind;
  color: SymbolColor;
  size?: number;
  holdProgress?: number; // 0..1 when active cross token
  dimmed?: boolean;
}

export function SymbolDiscSvg({
  kind,
  color,
  size = 86,
  holdProgress = 0,
  dimmed = false,
}: SymbolDiscProps) {
  const fill = color === 'orange' ? '#F03E0D' : '#0CA5EC';
  const rim = color === 'orange' ? '#A32203' : '#0369A1';
  const radius = 44;
  const ringRadius = 49;
  const circumference = 2 * Math.PI * ringRadius;
  const showHoldRing = kind === 'cross' && holdProgress > 0;

  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 112 112"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      style={{
        opacity: dimmed ? 0.88 : 1,
        filter: 'drop-shadow(0 6px 10px rgba(15, 23, 42, 0.16))',
        overflow: 'visible',
      }}
    >
      {showHoldRing && (
        <>
          <circle
            cx="56"
            cy="56"
            r={ringRadius}
            stroke="rgba(15, 23, 42, 0.14)"
            strokeWidth="6"
          />
          <circle
            cx="56"
            cy="56"
            r={ringRadius}
            stroke="#00C853"
            strokeWidth="6"
            strokeLinecap="round"
            strokeDasharray={circumference}
            strokeDashoffset={circumference * (1 - Math.min(1, Math.max(0, holdProgress)))}
            transform="rotate(-90 56 56)"
          />
        </>
      )}

      <circle cx="56" cy="56" r={radius} fill={fill} stroke={rim} strokeWidth="5" />

      {kind === 'arrow_left' && (
        <path
          d="M77 56H35M35 56L52 39M35 56L52 73"
          stroke="#FFFFFF"
          strokeWidth="10"
          strokeLinecap="round"
          strokeLinejoin="round"
        />
      )}

      {kind === 'arrow_right' && (
        <path
          d="M35 56H77M77 56L60 39M77 56L60 73"
          stroke="#FFFFFF"
          strokeWidth="10"
          strokeLinecap="round"
          strokeLinejoin="round"
        />
      )}

      {kind === 'cross' && (
        <path
          d="M38 38L74 74M74 38L38 74"
          stroke="#FFFFFF"
          strokeWidth="10"
          strokeLinecap="round"
        />
      )}
    </svg>
  );
}
