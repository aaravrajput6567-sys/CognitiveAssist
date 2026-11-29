import React from 'react';
import type { BadgeShape, NPCCharacter } from '../../types/world.ts';

export const ShapeBadgeSvg: React.FC<{
  shape: BadgeShape;
  color: string;
  size?: number;
}> = ({ shape, color, size = 24 }) => {
  return (
    <svg width={size} height={size} viewBox="0 0 28 28" aria-hidden="true">
      {shape === 'circle' && (
        <circle cx="14" cy="14" r="10" fill={color} stroke="#23292D" strokeWidth="2.5" />
      )}
      {shape === 'square' && (
        <rect x="4" y="4" width="20" height="20" rx="4" fill={color} stroke="#23292D" strokeWidth="2.5" />
      )}
      {shape === 'triangle' && (
        <polygon points="14,3 25,24 3,24" fill={color} stroke="#23292D" strokeWidth="2.5" strokeLinejoin="round" />
      )}
      {shape === 'diamond' && (
        <polygon points="14,2 26,14 14,26 2,14" fill={color} stroke="#23292D" strokeWidth="2.5" strokeLinejoin="round" />
      )}
      {shape === 'star' && (
        <polygon
          points="14,2 17.5,9.5 25.5,10.5 19.5,16 21,24.5 14,20.5 7,24.5 8.5,16 2.5,10.5 10.5,9.5"
          fill={color}
          stroke="#23292D"
          strokeWidth="2.2"
          strokeLinejoin="round"
        />
      )}
    </svg>
  );
};

export const NpcPortraitSvg: React.FC<{
  npc: NPCCharacter;
  size?: number;
}> = ({ npc, size = 84 }) => {
  return (
    <div style={{ position: 'relative', display: 'inline-flex', alignItems: 'center', justifyContent: 'center' }}>
      <svg
        width={size}
        height={size}
        viewBox="0 0 100 100"
        aria-label={`${npc.name} (${npc.relation})`}
        style={{
          borderRadius: '18px',
          border: '2.5px solid #23292D',
          background: npc.badgeBg,
          boxShadow: '2px 2px 0px #23292D',
        }}
      >
        {/* Shoulders / Shirt */}
        <path d="M 18 98 C 18 72, 82 72, 82 98 Z" fill={npc.shirtColor} stroke="#23292D" strokeWidth="2.5" />
        {/* Hair Back */}
        <circle cx="50" cy="40" r="25" fill={npc.hairColor} stroke="#23292D" strokeWidth="2.5" />
        {/* Face */}
        <circle cx="50" cy="45" r="20" fill={npc.skinTone} stroke="#23292D" strokeWidth="2.5" />
        {/* Hair Fringe */}
        <path d="M 30 40 C 34 24, 66 24, 70 40 C 62 32, 38 32, 30 40 Z" fill={npc.hairColor} />
        {/* Eyes */}
        <circle cx="42" cy="45" r="2.6" fill="#23292D" />
        <circle cx="58" cy="45" r="2.6" fill="#23292D" />
        {/* Spectacles for elders Savitri / Ramesh / Mohan */}
        {(npc.id === 'npc_savitri' || npc.id === 'npc_ramesh' || npc.id === 'npc_mohan') && (
          <g fill="none" stroke="#23292D" strokeWidth="1.8">
            <circle cx="42" cy="45" r="6" />
            <circle cx="58" cy="45" r="6" />
            <line x1="48" y1="45" x2="52" y2="45" />
          </g>
        )}
        {/* Warm Smile */}
        <path d="M 42 54 Q 50 61 58 54" fill="none" stroke="#23292D" strokeWidth="2.5" strokeLinecap="round" />
      </svg>

      {/* Distinct Colour + Shape Badge */}
      <span
        style={{
          position: 'absolute',
          bottom: '-6px',
          right: '-6px',
          background: '#FFFFFF',
          borderRadius: '999px',
          padding: '2px',
          border: '1.5px solid #23292D',
          display: 'inline-flex',
        }}
        title={`${npc.name} badge (${npc.shape})`}
      >
        <ShapeBadgeSvg shape={npc.shape} color={npc.color} size={22} />
      </span>
    </div>
  );
};
