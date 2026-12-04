import React from 'react';

export const MascotIcon: React.FC<{ size?: number }> = ({ size = 34 }) => (
  <svg width={size} height={size} viewBox="0 0 48 48" aria-hidden="true">
    {/* Log underneath */}
    <rect x="6" y="34" width="36" height="9" rx="4.5" fill="#B45309" stroke="#23292D" strokeWidth="2" />
    <circle cx="38" cy="38.5" r="4" fill="#FDE68A" stroke="#23292D" strokeWidth="1.5" />
    {/* Cute Blue Mascot */}
    <path
      d="M 13 31 C 13 17, 18 11, 21 8 C 22.5 11, 25.5 11, 27 8 C 30 11, 35 17, 35 31 C 35 35, 13 35, 13 31 Z"
      fill="#0EA5E9"
      stroke="#23292D"
      strokeWidth="2.2"
    />
    <ellipse cx="21" cy="18" rx="4" ry="2.2" fill="#7DD3FC" opacity="0.7" />
    <circle cx="20" cy="24" r="3.4" fill="#FFFFFF" stroke="#23292D" strokeWidth="1.2" />
    <circle cx="28" cy="24" r="3.4" fill="#FFFFFF" stroke="#23292D" strokeWidth="1.2" />
    <circle cx="20.6" cy="24" r="1.6" fill="#1F262B" />
    <circle cx="27.4" cy="24" r="1.6" fill="#1F262B" />
    <path d="M 21 29 Q 24 31.5 27 29" fill="none" stroke="#1F262B" strokeWidth="1.6" strokeLinecap="round" />
  </svg>
);
