import React from 'react';
import type { MissingItemDef } from '../../types/world.ts';

/**
 * 1990s 16-bit Pixel-Art Inventory Sprites (16x16 grid with crispEdges).
 */
export const ItemIconSvg: React.FC<{
  iconKey: MissingItemDef['iconKey'] | 'magnifier' | 'trophy';
  size?: number;
}> = ({ iconKey, size = 38 }) => {
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 16 16"
      shapeRendering="crispEdges"
      aria-hidden="true"
    >
      {iconKey === 'glasses' && (
        <g>
          {/* Temple arms */}
          <rect x="2" y="5" width="2" height="1" fill="#1F262B" />
          <rect x="12" y="5" width="2" height="1" fill="#1F262B" />
          <rect x="1" y="6" width="1" height="2" fill="#1F262B" />
          <rect x="14" y="6" width="1" height="2" fill="#1F262B" />
          {/* Left & right frames */}
          <rect x="2" y="6" width="5" height="5" fill="#B45309" />
          <rect x="9" y="6" width="5" height="5" fill="#B45309" />
          <rect x="3" y="7" width="3" height="3" fill="#BAE6FD" />
          <rect x="10" y="7" width="3" height="3" fill="#BAE6FD" />
          {/* Shine pixels */}
          <rect x="3" y="7" width="1" height="1" fill="#FFFFFF" />
          <rect x="10" y="7" width="1" height="1" fill="#FFFFFF" />
          {/* Bridge */}
          <rect x="7" y="7" width="2" height="1" fill="#1F262B" />
        </g>
      )}

      {iconKey === 'keys' && (
        <g>
          {/* Brass Key Ring */}
          <rect x="3" y="2" width="5" height="5" fill="#1F262B" />
          <rect x="4" y="3" width="3" height="3" fill="#F4B840" />
          <rect x="5" y="4" width="1" height="1" fill="#FFFDF8" />
          {/* Key Blade */}
          <rect x="7" y="6" width="6" height="2" fill="#D97706" />
          <rect x="7" y="6" width="6" height="1" fill="#FBBF24" />
          {/* Key Teeth */}
          <rect x="10" y="8" width="1" height="2" fill="#B45309" />
          <rect x="12" y="8" width="2" height="3" fill="#B45309" />
          {/* Second Key */}
          <rect x="3" y="7" width="2" height="6" fill="#94A3B8" />
          <rect x="5" y="10" width="2" height="1" fill="#64748B" />
          <rect x="5" y="12" width="2" height="1" fill="#64748B" />
        </g>
      )}

      {iconKey === 'purse' && (
        <g>
          {/* Handle */}
          <rect x="5" y="2" width="6" height="1" fill="#78350F" />
          <rect x="4" y="3" width="1" height="3" fill="#78350F" />
          <rect x="11" y="3" width="1" height="3" fill="#78350F" />
          {/* Body Outline & Fill */}
          <rect x="2" y="5" width="12" height="9" fill="#1F262B" />
          <rect x="3" y="6" width="10" height="7" fill="#D97706" />
          <rect x="3" y="6" width="10" height="3" fill="#F59E0B" />
          {/* Gold Clasp */}
          <rect x="7" y="8" width="2" height="2" fill="#FEF08A" />
        </g>
      )}

      {iconKey === 'remote' && (
        <g>
          {/* Remote Body */}
          <rect x="5" y="1" width="6" height="14" fill="#1F262B" />
          <rect x="6" y="2" width="4" height="12" fill="#475569" />
          {/* Power Button (Warm Red) */}
          <rect x="8" y="3" width="1" height="1" fill="#EF4444" />
          {/* D-Pad */}
          <rect x="7" y="5" width="2" height="2" fill="#F4B840" />
          {/* Channel Buttons */}
          <rect x="6" y="8" width="1" height="1" fill="#CBD5E1" />
          <rect x="9" y="8" width="1" height="1" fill="#CBD5E1" />
          <rect x="6" y="10" width="1" height="1" fill="#CBD5E1" />
          <rect x="9" y="10" width="1" height="1" fill="#CBD5E1" />
          <rect x="7" y="12" width="2" height="1" fill="#94A3B8" />
        </g>
      )}

      {iconKey === 'umbrella' && (
        <g>
          {/* Canopy */}
          <rect x="7" y="2" width="2" height="1" fill="#1D4ED8" />
          <rect x="4" y="3" width="8" height="2" fill="#2563EB" />
          <rect x="2" y="5" width="12" height="3" fill="#3B82F6" />
          {/* Canopy Stripes */}
          <rect x="6" y="3" width="4" height="5" fill="#F4B840" />
          {/* Shaft */}
          <rect x="7" y="8" width="2" height="5" fill="#78350F" />
          {/* Curved Handle */}
          <rect x="7" y="13" width="3" height="2" fill="#92400E" />
          <rect x="9" y="12" width="1" height="2" fill="#92400E" />
        </g>
      )}

      {iconKey === 'letter' && (
        <g>
          {/* Envelope */}
          <rect x="1" y="3" width="14" height="10" fill="#1F262B" />
          <rect x="2" y="4" width="12" height="8" fill="#FFFDF8" />
          {/* Flap Diagonal Steps */}
          <rect x="2" y="4" width="2" height="1" fill="#CBD5E1" />
          <rect x="12" y="4" width="2" height="1" fill="#CBD5E1" />
          <rect x="4" y="5" width="2" height="1" fill="#CBD5E1" />
          <rect x="10" y="5" width="2" height="1" fill="#CBD5E1" />
          <rect x="6" y="6" width="4" height="2" fill="#CBD5E1" />
          {/* Red Wax Seal */}
          <rect x="7" y="7" width="2" height="2" fill="#DC2626" />
          {/* Stamp */}
          <rect x="11" y="5" width="2" height="2" fill="#F4B840" />
        </g>
      )}

      {iconKey === 'magnifier' && (
        <g>
          {/* Rim */}
          <rect x="4" y="2" width="6" height="1" fill="#1F262B" />
          <rect x="3" y="3" width="8" height="6" fill="#1F262B" />
          <rect x="4" y="9" width="6" height="1" fill="#1F262B" />
          {/* Lens */}
          <rect x="4" y="3" width="6" height="6" fill="#93C5FD" />
          <rect x="5" y="4" width="2" height="2" fill="#FFFFFF" />
          {/* Handle */}
          <rect x="10" y="9" width="2" height="2" fill="#B45309" />
          <rect x="11" y="10" width="2" height="2" fill="#92400E" />
          <rect x="12" y="11" width="2" height="3" fill="#78350F" />
          <rect x="13" y="12" width="1" height="2" fill="#1F262B" />
        </g>
      )}

      {iconKey === 'trophy' && (
        <g>
          {/* Cup */}
          <rect x="4" y="2" width="8" height="5" fill="#F4B840" />
          <rect x="5" y="3" width="2" height="3" fill="#FEF08A" />
          <rect x="2" y="3" width="2" height="3" fill="#D97706" />
          <rect x="12" y="3" width="2" height="3" fill="#D97706" />
          <rect x="5" y="7" width="6" height="2" fill="#D97706" />
          {/* Stem & Base */}
          <rect x="7" y="9" width="2" height="3" fill="#B45309" />
          <rect x="4" y="12" width="8" height="2" fill="#78350F" />
          <rect x="3" y="14" width="10" height="1" fill="#1F262B" />
        </g>
      )}
    </svg>
  );
};
