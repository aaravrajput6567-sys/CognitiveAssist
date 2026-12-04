export function MovingCellsIcon({ size = 44 }: { size?: number }) {
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 64 64"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      aria-hidden="true"
    >
      <rect width="64" height="64" rx="12" fill="#E6F4FC" />
      {/* 2x2 Grid motif matching Moving Cells */}
      <rect x="13" y="13" width="17" height="17" rx="3" fill="#FFFFFF" stroke="#94A3B8" strokeWidth="2" />
      <rect x="34" y="13" width="17" height="17" rx="3" fill="#00A8FF" stroke="#0284C7" strokeWidth="2" />
      <rect x="13" y="34" width="17" height="17" rx="3" fill="#00A8FF" stroke="#0284C7" strokeWidth="2" />
      <rect x="34" y="34" width="17" height="17" rx="3" fill="#FFFFFF" stroke="#94A3B8" strokeWidth="2" />
    </svg>
  );
}
