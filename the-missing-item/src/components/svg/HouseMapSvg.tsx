import React from 'react';
import type { HidingSpot } from '../../types/world.ts';

interface HouseMapSvgProps {
  spots: readonly HidingSpot[];
  selectedSpotId: string | null;
  revealedTargetId?: string | null;
  dimmedSpotIds?: ReadonlySet<string>;
  onSelectSpot: (spot: HidingSpot) => void;
  disabled?: boolean;
}

export const HouseMapSvg: React.FC<HouseMapSvgProps> = ({
  spots,
  selectedSpotId,
  revealedTargetId = null,
  dimmedSpotIds,
  onSelectSpot,
  disabled = false,
}) => {
  const activeIds = new Set(spots.map((s) => s.id));

  return (
    <div style={{ width: '100%', display: 'flex', flexDirection: 'column', gap: '0.85rem' }}>
      {/* Clean Interactive SVG Home Blueprint */}
      <svg
        viewBox="0 0 800 475"
        role="img"
        aria-label="Home floor plan showing rooms and hiding spots"
        style={{
          width: '100%',
          height: 'auto',
          borderRadius: '18px',
          border: '2.5px solid var(--border-strong)',
          background: '#FAF7F2',
          boxShadow: 'var(--shadow-subtle)',
        }}
      >
        {/* Roof & Exterior Lawn */}
        <rect x="0" y="0" width="800" height="475" fill="#EAF6E5" />
        <rect x="35" y="45" width="730" height="295" rx="18" fill="#FFFFFF" stroke="#23292D" strokeWidth="3.5" />

        {/* Indoor Room Dividers */}
        <line x1="270" y1="45" x2="270" y2="340" stroke="#23292D" strokeWidth="2.5" />
        <line x1="520" y1="45" x2="520" y2="340" stroke="#23292D" strokeWidth="2.5" />
        <line x1="35" y1="195" x2="765" y2="195" stroke="#23292D" strokeWidth="2.5" />

        {/* Outdoor Porch & Garden */}
        <rect x="55" y="348" width="280" height="108" rx="14" fill="#FEF7E8" stroke="#23292D" strokeWidth="2.5" />
        <rect x="370" y="348" width="380" height="108" rx="14" fill="#DCFCE7" stroke="#23292D" strokeWidth="2.5" />

        {/* Room Labels */}
        <text x="55" y="72" fontSize="14" fontWeight="800" fill="#47535E">KITCHEN</text>
        <text x="290" y="72" fontSize="14" fontWeight="800" fill="#47535E">LIVING ROOM</text>
        <text x="540" y="72" fontSize="14" fontWeight="800" fill="#47535E">BEDROOM</text>
        <text x="55" y="220" fontSize="14" fontWeight="800" fill="#47535E">STUDY</text>
        <text x="290" y="220" fontSize="14" fontWeight="800" fill="#47535E">HALLWAY</text>
        <text x="540" y="220" fontSize="14" fontWeight="800" fill="#47535E">BATHROOM</text>
        <text x="75" y="372" fontSize="14" fontWeight="800" fill="#47535E">FRONT PORCH (OUTDOORS)</text>
        <text x="390" y="372" fontSize="14" fontWeight="800" fill="#166534">GARDEN (OUTDOORS)</text>

        {/* Window & Landmark Visual Anchors */}
        <rect x="360" y="42" width="70" height="8" fill="#6B9AC4" stroke="#23292D" strokeWidth="1.5" />
        <rect x="32" y="255" width="8" height="55" fill="#6B9AC4" stroke="#23292D" strokeWidth="1.5" />
        {/* Floor Lamp near Sofa */}
        <circle cx="478" cy="112" r="11" fill="#F4B840" stroke="#23292D" strokeWidth="2" />
        {/* Brass Teapot near Kitchen Table */}
        <circle cx="222" cy="115" r="9" fill="#D97706" stroke="#23292D" strokeWidth="2" />
        {/* Marigold Vase near Study Window */}
        <circle cx="220" cy="272" r="9" fill="#F59E0B" stroke="#23292D" strokeWidth="2" />
        {/* Birdbath near Garden Bench */}
        <circle cx="695" cy="402" r="12" fill="#93C5FD" stroke="#23292D" strokeWidth="2" />

        {/* Interactive Spot Nodes */}
        {spots.map((spot) => {
          if (!activeIds.has(spot.id)) return null;
          const isSelected = selectedSpotId === spot.id;
          const isTarget = revealedTargetId === spot.id;
          const isDimmed = Boolean(dimmedSpotIds?.has(spot.id));

          const fill = isTarget
            ? '#8FC975'
            : isSelected
            ? '#F4B840'
            : isDimmed
            ? '#E5E7EB'
            : '#FEF7E8';

          return (
            <g
              key={spot.id}
              transform={`translate(${spot.svgX}, ${spot.svgY})`}
              onClick={() => !disabled && onSelectSpot(spot)}
              onKeyDown={(e) => {
                if (!disabled && (e.key === 'Enter' || e.key === ' ')) {
                  e.preventDefault();
                  onSelectSpot(spot);
                }
              }}
              tabIndex={disabled ? -1 : 0}
              role="button"
              aria-label={`Choose ${spot.name} in ${spot.room}`}
              aria-pressed={isSelected}
              style={{
                cursor: disabled ? 'default' : 'pointer',
                opacity: isDimmed && !isTarget ? 0.45 : 1,
              }}
            >
              <rect
                x="-82"
                y="-26"
                width="164"
                height="52"
                rx="13"
                fill={fill}
                stroke="#23292D"
                strokeWidth={isSelected || isTarget ? '3.5' : '2.2'}
              />
              <text
                x="0"
                y="-2"
                textAnchor="middle"
                fontSize="13.5"
                fontWeight="800"
                fill="#23292D"
              >
                {spot.name}
              </text>
              <text
                x="0"
                y="15"
                textAnchor="middle"
                fontSize="11"
                fontWeight="600"
                fill="#47535E"
              >
                {spot.adjacentLabel ? `Near ${spot.adjacentLabel}` : spot.room}
              </text>
            </g>
          );
        })}
      </svg>

      {/* Accessible Large Tap Grid Below Map (Mobile & Keyboard Friendly) */}
      <div
        style={{
          display: 'grid',
          gridTemplateColumns: 'repeat(auto-fit, minmax(190px, 1fr))',
          gap: '0.65rem',
        }}
      >
        {spots.map((spot) => {
          const isSelected = selectedSpotId === spot.id;
          const isTarget = revealedTargetId === spot.id;
          const isDimmed = Boolean(dimmedSpotIds?.has(spot.id));

          return (
            <button
              key={spot.id}
              type="button"
              disabled={disabled}
              onClick={() => onSelectSpot(spot)}
              aria-pressed={isSelected}
              style={{
                minHeight: '58px',
                padding: '0.6rem 0.85rem',
                borderRadius: '14px',
                border: '2.5px solid var(--border-strong)',
                background: isTarget
                  ? 'var(--ca-green)'
                  : isSelected
                  ? 'var(--ca-primary)'
                  : 'var(--bg-surface)',
                color: isTarget || isSelected ? '#23292D' : 'var(--text-main)',
                boxShadow: isSelected || isTarget ? 'var(--shadow-card)' : 'var(--shadow-subtle)',
                opacity: isDimmed && !isTarget ? 0.45 : 1,
                textAlign: 'left',
                fontWeight: 800,
              }}
            >
              <div style={{ fontSize: '0.96rem' }}>{spot.name}</div>
              <div style={{ fontSize: '0.78rem', opacity: 0.8 }}>
                {spot.room} • {spot.properties.join(', ')}
              </div>
            </button>
          );
        })}
      </div>
    </div>
  );
};
