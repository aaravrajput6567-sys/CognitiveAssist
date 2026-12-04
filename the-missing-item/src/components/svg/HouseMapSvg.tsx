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

/**
 * 1990s 2D Top-Down RPG Home & Garden Tilemap (SNES/GBA crisp-edge SVG).
 * Preserves large accessible spot plaques inside rooms and a tactile tap grid below.
 */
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
    <div style={{ width: '100%', display: 'flex', flexDirection: 'column', gap: '0.9rem' }}>
      <svg
        viewBox="0 0 800 475"
        role="img"
        aria-label="90s 2D top-down home map showing rooms and hiding spots"
        shapeRendering="crispEdges"
        style={{
          width: '100%',
          height: 'auto',
          borderRadius: '8px',
          border: '3px solid var(--border-strong)',
          background: '#6FB965',
          boxShadow: 'var(--shadow-card)',
        }}
      >
        <defs>
          {/* 16-bit Top-Down Wood Floor Tile */}
          <pattern id="tmi-wood-tile" width="24" height="12" patternUnits="userSpaceOnUse">
            <rect width="24" height="12" fill="#E8C798" />
            <rect x="0" y="0" width="24" height="1" fill="#C99E67" />
            <rect x="0" y="6" width="24" height="1" fill="#D5AD76" />
            <rect x="12" y="0" width="1" height="6" fill="#C99E67" />
            <rect x="4" y="6" width="1" height="6" fill="#C99E67" />
          </pattern>

          {/* 16-bit Kitchen Checkerboard Tile */}
          <pattern id="tmi-kitchen-tile" width="20" height="20" patternUnits="userSpaceOnUse">
            <rect width="20" height="20" fill="#FFF7E2" />
            <rect x="0" y="0" width="10" height="10" fill="#F2DFBA" />
            <rect x="10" y="10" width="10" height="10" fill="#F2DFBA" />
          </pattern>

          {/* 16-bit Bathroom Sky Tile */}
          <pattern id="tmi-bath-tile" width="16" height="16" patternUnits="userSpaceOnUse">
            <rect width="16" height="16" fill="#E0F2FE" />
            <rect x="0" y="0" width="16" height="1" fill="#BAE6FD" />
            <rect x="0" y="0" width="1" height="16" fill="#BAE6FD" />
          </pattern>

          {/* 16-bit Meadow Grass Tile */}
          <pattern id="tmi-grass-tile" width="24" height="24" patternUnits="userSpaceOnUse">
            <rect width="24" height="24" fill="#77C36A" />
            <rect x="4" y="6" width="3" height="3" fill="#5CA850" />
            <rect x="16" y="15" width="3" height="3" fill="#8CD67E" />
            <rect x="18" y="4" width="2" height="2" fill="#FEF08A" />
          </pattern>
        </defs>

        {/* Outdoor Meadow Grass */}
        <rect x="0" y="0" width="800" height="475" fill="url(#tmi-grass-tile)" />

        {/* Wooden Courtyard Picket Fence Border */}
        <rect x="12" y="14" width="776" height="448" fill="none" stroke="#6D4C2F" strokeWidth="6" />

        {/* Reddish-Brown Shingle Roof Eave Trim Across Top of House */}
        <rect x="30" y="24" width="740" height="22" fill="#B45309" stroke="#1F262B" strokeWidth="3" />
        <rect x="30" y="24" width="740" height="6" fill="#D97706" />

        {/* Main Indoor House Footprint */}
        <rect x="35" y="45" width="730" height="295" fill="url(#tmi-wood-tile)" stroke="#1F262B" strokeWidth="4" />

        {/* Individual Room Floor Textures */}
        <rect x="38" y="48" width="230" height="145" fill="url(#tmi-kitchen-tile)" />
        <rect x="272" y="48" width="246" height="145" fill="url(#tmi-wood-tile)" />
        <rect x="522" y="48" width="240" height="145" fill="#FDE6C4" />
        <rect x="38" y="197" width="230" height="140" fill="url(#tmi-wood-tile)" />
        {/* Hallway Red Woven Pixel Runner Rug */}
        <rect x="272" y="197" width="246" height="140" fill="#EAD7BA" />
        <rect x="300" y="218" width="190" height="106" fill="#C2410C" stroke="#7C2D12" strokeWidth="2" />
        <rect x="310" y="226" width="170" height="90" fill="#DC2626" />
        {/* Bathroom */}
        <rect x="522" y="197" width="240" height="140" fill="url(#tmi-bath-tile)" />

        {/* Thick 16-bit Interior Walls with Doorway Gaps */}
        <line x1="270" y1="45" x2="270" y2="115" stroke="#1F262B" strokeWidth="5" />
        <line x1="270" y1="155" x2="270" y2="255" stroke="#1F262B" strokeWidth="5" />
        <line x1="270" y1="295" x2="270" y2="340" stroke="#1F262B" strokeWidth="5" />

        <line x1="520" y1="45" x2="520" y2="115" stroke="#1F262B" strokeWidth="5" />
        <line x1="520" y1="155" x2="520" y2="255" stroke="#1F262B" strokeWidth="5" />
        <line x="520" y1="295" x2="520" y2="340" stroke="#1F262B" strokeWidth="5" />

        <line x1="35" y1="195" x2="120" y2="195" stroke="#1F262B" strokeWidth="5" />
        <line x1="165" y1="195" x2="375" y2="195" stroke="#1F262B" strokeWidth="5" />
        <line x1="420" y1="195" x2="615" y2="195" stroke="#1F262B" strokeWidth="5" />
        <line x1="660" y1="195" x2="765" y2="195" stroke="#1F262B" strokeWidth="5" />

        {/* Outdoor Front Porch Cobblestone Deck & Garden Patio */}
        <rect x="55" y="348" width="280" height="108" fill="#E7D8BE" stroke="#1F262B" strokeWidth="3.5" />
        <rect x="59" y="352" width="272" height="10" fill="#C9B48D" />
        <rect x="370" y="348" width="380" height="108" fill="#A7F3A0" stroke="#1F262B" strokeWidth="3.5" />
        {/* Pixel Garden Pathway */}
        <rect x="388" y="388" width="340" height="44" fill="#D6D3D1" stroke="#57534E" strokeWidth="2" />

        {/* Pixel Room Headers */}
        <g fontFamily="'Silkscreen', monospace" fontSize="11" fontWeight="700">
          <rect x="44" y="54" width="90" height="18" fill="#1F262B" />
          <text x="50" y="67" fill="#FEF08A">KITCHEN</text>

          <rect x="280" y="54" width="124" height="18" fill="#1F262B" />
          <text x="286" y="67" fill="#FEF08A">LIVING RM</text>

          <rect x="528" y="54" width="98" height="18" fill="#1F262B" />
          <text x="534" y="67" fill="#FEF08A">BEDROOM</text>

          <rect x="44" y="203" width="76" height="18" fill="#1F262B" />
          <text x="50" y="216" fill="#FEF08A">STUDY</text>

          <rect x="280" y="203" width="96" height="18" fill="#1F262B" />
          <text x="286" y="216" fill="#FEF08A">HALLWAY</text>

          <rect x="528" y="203" width="106" height="18" fill="#1F262B" />
          <text x="534" y="216" fill="#FEF08A">BATHROOM</text>

          <rect x="64" y="356" width="194" height="18" fill="#1F262B" />
          <text x="70" y="369" fill="#FEF08A">PORCH (OUTDOORS)</text>

          <rect x="378" y="356" width="204" height="18" fill="#14532D" />
          <text x="384" y="369" fill="#DCFCE7">GARDEN (OUTDOORS)</text>
        </g>

        {/* Pixel Window & Adjacent Landmark Props */}
        {/* Living Room Window */}
        <rect x="360" y="40" width="70" height="10" fill="#60A5FA" stroke="#1F262B" strokeWidth="2" />
        <line x1="395" y1="40" x2="395" y2="50" stroke="#1F262B" strokeWidth="2" />
        {/* Study Window */}
        <rect x="30" y="255" width="10" height="55" fill="#60A5FA" stroke="#1F262B" strokeWidth="2" />
        {/* Pixel Tall Floor Lamp (Living Room) */}
        <rect x="476" y="96" width="16" height="16" fill="#F4B840" stroke="#1F262B" strokeWidth="2" />
        <rect x="481" y="112" width="6" height="6" fill="#78350F" />
        {/* Pixel Brass Teapot (Kitchen) */}
        <rect x="224" y="106" width="16" height="14" fill="#D97706" stroke="#1F262B" strokeWidth="2" />
        <rect x="228" y="102" width="8" height="4" fill="#FBBF24" />
        {/* Pixel Marigold Vase (Study) */}
        <rect x="224" y="264" width="14" height="14" fill="#F59E0B" stroke="#1F262B" strokeWidth="2" />
        <rect x="226" y="258" width="10" height="6" fill="#22C55E" />
        {/* Pixel Stone Birdbath (Garden) */}
        <rect x="690" y="390" width="26" height="22" fill="#94A3B8" stroke="#1F262B" strokeWidth="2" />
        <rect x="694" y="394" width="18" height="14" fill="#38BDF8" />

        {/* Interactive 16-Bit Room Quest Markers */}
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
            : '#FFFDF8';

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
              {/* Stepped pixel shadow */}
              <rect x="-79" y="-23" width="164" height="52" fill="#1F262B" />
              <rect
                x="-82"
                y="-26"
                width="164"
                height="52"
                fill={fill}
                stroke="#1F262B"
                strokeWidth={isSelected || isTarget ? '3.5' : '2.5'}
              />
              {/* Top pixel highlight */}
              <rect x="-79" y="-23" width="158" height="4" fill="#FFFFFF" opacity="0.55" />

              {(isSelected || isTarget) && (
                <text x="-72" y="3" fontSize="14" fontWeight="900" fill="#1F262B">
                  {isTarget ? '★' : '▶'}
                </text>
              )}

              <text
                x="0"
                y="-3"
                textAnchor="middle"
                fontSize="13"
                fontWeight="800"
                fill="#1F262B"
              >
                {spot.name}
              </text>
              <text
                x="0"
                y="15"
                textAnchor="middle"
                fontSize="10.5"
                fontWeight="700"
                fill="#45515C"
              >
                {spot.adjacentLabel ? `Near ${spot.adjacentLabel}` : spot.room}
              </text>
            </g>
          );
        })}
      </svg>

      {/* Accessible Large Tactile Slot Buttons Below Map */}
      <div
        style={{
          display: 'grid',
          gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))',
          gap: '0.7rem',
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
              className="tmi-retro-tile"
              style={{
                minHeight: '60px',
                padding: '0.65rem 0.9rem',
                background: isTarget
                  ? 'var(--ca-green)'
                  : isSelected
                  ? 'var(--ca-primary)'
                  : 'var(--bg-surface)',
                color: isTarget || isSelected ? '#1F262B' : 'var(--text-main)',
                opacity: isDimmed && !isTarget ? 0.45 : 1,
                textAlign: 'left',
                fontWeight: 800,
              }}
            >
              <div style={{ fontSize: '0.98rem' }}>
                {isTarget ? '★ ' : isSelected ? '▶ ' : ''}
                {spot.name}
              </div>
              <div style={{ fontSize: '0.78rem', opacity: 0.85 }}>
                {spot.room} • {spot.properties.join(', ')}
              </div>
            </button>
          );
        })}
      </div>
    </div>
  );
};
