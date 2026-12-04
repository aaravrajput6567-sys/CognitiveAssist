import React from 'react';

export const WordSearchIcon: React.FC<{ size?: number }> = ({ size = 36 }) => (
  <svg width={size} height={size} viewBox="0 0 40 40" aria-hidden="true">
    <rect x="3" y="3" width="34" height="34" rx="8" fill="#FFFDF8" stroke="#EF4444" strokeWidth="2.5" />
    {/* Vertical cyan & pink word highlights */}
    <rect x="13" y="7" width="6" height="26" rx="3" fill="#22D3EE" opacity="0.7" />
    <rect x="21" y="13" width="6" height="20" rx="3" fill="#F472B6" opacity="0.7" />
    {/* Tiny red target ring */}
    <circle cx="29" cy="11" r="5" fill="#EF4444" stroke="#23292D" strokeWidth="1.5" />
    <circle cx="29" cy="11" r="2" fill="#23292D" />
    {/* Mini grid letters */}
    <g fontSize="6" fontWeight="800" fill="#1E293B" textAnchor="middle">
      <text x="9" y="12">W</text>
      <text x="16" y="12">O</text>
      <text x="9" y="21">R</text>
      <text x="16" y="21">D</text>
      <text x="24" y="21">S</text>
      <text x="16" y="30">E</text>
      <text x="24" y="30">A</text>
    </g>
  </svg>
);
