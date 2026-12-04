import React from 'react';
import type { BadgeShape, NPCCharacter } from '../../types/world.ts';

/**
 * 16-bit Pixel-Styled Colour + Shape Badge.
 */
export const ShapeBadgeSvg: React.FC<{
  shape: BadgeShape;
  color: string;
  size?: number;
}> = ({ shape, color, size = 24 }) => {
  return (
    <svg width={size} height={size} viewBox="0 0 14 14" shapeRendering="crispEdges" aria-hidden="true">
      {shape === 'circle' && (
        <g>
          <rect x="4" y="2" width="6" height="10" fill="#1F262B" />
          <rect x="2" y="4" width="10" height="6" fill="#1F262B" />
          <rect x="4" y="3" width="6" height="8" fill={color} />
          <rect x="3" y="4" width="8" height="6" fill={color} />
          <rect x="5" y="4" width="2" height="2" fill="#FFFFFF" opacity="0.55" />
        </g>
      )}
      {shape === 'square' && (
        <g>
          <rect x="2" y="2" width="10" height="10" fill="#1F262B" />
          <rect x="3" y="3" width="8" height="8" fill={color} />
          <rect x="4" y="4" width="2" height="2" fill="#FFFFFF" opacity="0.55" />
        </g>
      )}
      {shape === 'triangle' && (
        <g>
          <rect x="6" y="1" width="2" height="2" fill="#1F262B" />
          <rect x="4" y="3" width="6" height="3" fill="#1F262B" />
          <rect x="2" y="6" width="10" height="4" fill="#1F262B" />
          <rect x="1" y="10" width="12" height="2" fill="#1F262B" />
          <rect x="6" y="3" width="2" height="2" fill={color} />
          <rect x="5" y="5" width="4" height="3" fill={color} />
          <rect x="3" y="8" width="8" height="3" fill={color} />
        </g>
      )}
      {shape === 'diamond' && (
        <g>
          <rect x="6" y="1" width="2" height="12" fill="#1F262B" />
          <rect x="4" y="3" width="6" height="8" fill="#1F262B" />
          <rect x="2" y="5" width="10" height="4" fill="#1F262B" />
          <rect x="6" y="2" width="2" height="10" fill={color} />
          <rect x="4" y="4" width="6" height="6" fill={color} />
          <rect x="3" y="6" width="8" height="2" fill={color} />
        </g>
      )}
      {shape === 'star' && (
        <g>
          <rect x="6" y="1" width="2" height="11" fill="#1F262B" />
          <rect x="2" y="4" width="10" height="3" fill="#1F262B" />
          <rect x="4" y="7" width="6" height="3" fill="#1F262B" />
          <rect x="3" y="10" width="3" height="2" fill="#1F262B" />
          <rect x="8" y="10" width="3" height="2" fill="#1F262B" />
          <rect x="6" y="2" width="2" height="8" fill={color} />
          <rect x="3" y="5" width="8" height="2" fill={color} />
          <rect x="4" y="7" width="6" height="2" fill={color} />
        </g>
      )}
    </svg>
  );
};

/**
 * 1990s 16-Bit SNES/GBA RPG Pixel-Art Portrait (20x20 crisp pixel grid).
 */
export const NpcPortraitSvg: React.FC<{
  npc: NPCCharacter;
  size?: number;
}> = ({ npc, size = 84 }) => {
  const hasGlasses =
    npc.id === 'npc_savitri' || npc.id === 'npc_ramesh' || npc.id === 'npc_mohan';
  const hasBindi = npc.id === 'npc_savitri' || npc.id === 'npc_ananya';
  const hasBraidOrLongHair = npc.id === 'npc_savitri' || npc.id === 'npc_ananya' || npc.id === 'npc_kavya';

  return (
    <div style={{ position: 'relative', display: 'inline-flex', alignItems: 'center', justifyContent: 'center' }}>
      <svg
        width={size}
        height={size}
        viewBox="0 0 20 20"
        shapeRendering="crispEdges"
        aria-label={`${npc.name} (${npc.relation})`}
        style={{
          borderRadius: '6px',
          border: '3px solid #1F262B',
          background: npc.badgeBg,
          boxShadow: '3px 3px 0px #1F262B',
        }}
      >
        <rect x="0" y="0" width="20" height="20" fill={npc.badgeBg} />
        <rect x="0" y="0" width="2" height="2" fill="#FFFFFF" opacity="0.4" />
        <rect x="18" y="0" width="2" height="2" fill="#FFFFFF" opacity="0.4" />

        <rect x="3" y="15" width="14" height="5" fill="#1F262B" />
        <rect x="4" y="16" width="12" height="4" fill={npc.shirtColor} />
        <rect x="8" y="14" width="4" height="2" fill={npc.skinTone} />
        <rect x="7" y="16" width="6" height="1" fill="#FFFDF8" opacity="0.7" />
        {hasBraidOrLongHair && <rect x="4" y="9" width="12" height="6" fill={npc.hairColor} />}

        <rect x="5" y="2" width="10" height="4" fill="#1F262B" />
        <rect x="4" y="4" width="12" height="5" fill="#1F262B" />
        <rect x="6" y="3" width="8" height="3" fill={npc.hairColor} />
        <rect x="5" y="5" width="10" height="4" fill={npc.hairColor} />

        <rect x="5" y="7" width="10" height="7" fill="#1F262B" />
        <rect x="6" y="6" width="8" height="8" fill={npc.skinTone} />
        <rect x="5" y="8" width="10" height="4" fill={npc.skinTone} />

        <rect x="6" y="6" width="8" height="2" fill={npc.hairColor} />
        <rect x="6" y="7" width="2" height="1" fill={npc.hairColor} />
        <rect x="12" y="7" width="2" height="1" fill={npc.hairColor} />

        {hasBindi && <rect x="9" y="8" width="2" height="1" fill="#DC2626" />}

        <rect x="7" y="9" width="2" height="2" fill="#1F262B" />
        <rect x="11" y="9" width="2" height="2" fill="#1F262B" />
        <rect x="7" y="9" width="1" height="1" fill="#FFFFFF" />
        <rect x="11" y="9" width="1" height="1" fill="#FFFFFF" />

        {hasGlasses && (
          <g fill="none">
            <rect x="6" y="8" width="4" height="4" stroke="#475569" strokeWidth="0.8" />
            <rect x="10" y="8" width="4" height="4" stroke="#475569" strokeWidth="0.8" />
          </g>
        )}

        <rect x="6" y="11" width="1" height="1" fill="#F43F5E" opacity="0.45" />
        <rect x="13" y="11" width="1" height="1" fill="#F43F5E" opacity="0.45" />
        <rect x="8" y="12" width="4" height="1" fill="#7C2D12" />
      </svg>

      <span
        style={{
          position: 'absolute',
          bottom: '-6px',
          right: '-6px',
          background: '#FFFDF8',
          borderRadius: '4px',
          padding: '2px',
          border: '2px solid #1F262B',
          boxShadow: '2px 2px 0px #1F262B',
          display: 'inline-flex',
        }}
        title={`${npc.name} badge (${npc.shape})`}
      >
        <ShapeBadgeSvg shape={npc.shape} color={npc.color} size={20} />
      </span>
    </div>
  );
};

/**
 * Full-body 16-bit 2D Overworld Pixel Sprite for an NPC (16x24 grid).
 * Faces left by default so the walking NPC looks toward the player.
 */
export const NpcSpriteSvg: React.FC<{
  npc: NPCCharacter;
  size?: number;
  stepFrame?: 0 | 1;
}> = ({ npc, size = 96, stepFrame = 0 }) => {
  const hasGlasses =
    npc.id === 'npc_savitri' || npc.id === 'npc_ramesh' || npc.id === 'npc_mohan';
  const hasSariOrDress = npc.id === 'npc_savitri' || npc.id === 'npc_ananya' || npc.id === 'npc_kavya';
  const pantsColor = hasSariOrDress ? npc.shirtColor : '#334155';

  return (
    <svg
      width={size}
      height={Math.round(size * 1.4)}
      viewBox="0 0 16 24"
      shapeRendering="crispEdges"
      aria-label={`${npc.name} character sprite`}
    >
      {/* Ground shadow */}
      <rect x="3" y="21" width="10" height="2" fill="#1F262B" opacity="0.28" />

      {/* Hair crown + back braid */}
      <rect x="4" y="1" width="8" height="2" fill="#1F262B" />
      <rect x="3" y="3" width="10" height="4" fill="#1F262B" />
      <rect x="5" y="2" width="6" height="2" fill={npc.hairColor} />
      <rect x="4" y="3" width="8" height="3" fill={npc.hairColor} />
      {hasSariOrDress && <rect x="10" y="5" width="3" height="6" fill={npc.hairColor} />}

      {/* Head / Face (facing slightly left toward player) */}
      <rect x="4" y="5" width="7" height="5" fill={npc.skinTone} />
      <rect x="5" y="7" width="1" height="2" fill="#1F262B" />
      <rect x="8" y="7" width="1" height="2" fill="#1F262B" />
      {hasGlasses && (
        <g fill="none">
          <rect x="4" y="6" width="3" height="3" stroke="#475569" strokeWidth="0.6" />
          <rect x="7" y="6" width="3" height="3" stroke="#475569" strokeWidth="0.6" />
        </g>
      )}
      <rect x="6" y="9" width="2" height="1" fill="#7C2D12" />

      {/* Torso / Shirt or Kurta */}
      <rect x="3" y="10" width="10" height="6" fill="#1F262B" />
      <rect x="4" y="11" width="8" height="5" fill={npc.shirtColor} />
      {/* Scarf / Sash */}
      <rect x="5" y="11" width="2" height="4" fill="#FFFDF8" opacity="0.65" />

      {/* Swinging Arm */}
      {stepFrame === 0 ? (
        <rect x="3" y="12" width="2" height="3" fill={npc.skinTone} />
      ) : (
        <rect x="2" y="11" width="2" height="3" fill={npc.skinTone} />
      )}

      {/* Legs / Feet (2-frame retro 90s walk stride) */}
      <rect x="4" y="16" width="8" height="3" fill={pantsColor} />
      {stepFrame === 0 ? (
        <g>
          <rect x="4" y="19" width="3" height="2" fill={pantsColor} />
          <rect x="9" y="19" width="3" height="2" fill={pantsColor} />
          <rect x="4" y="21" width="3" height="1" fill="#1F262B" />
          <rect x="9" y="21" width="3" height="1" fill="#1F262B" />
        </g>
      ) : (
        <g>
          <rect x="3" y="18" width="3" height="3" fill={pantsColor} />
          <rect x="10" y="18" width="3" height="2" fill={pantsColor} />
          <rect x="2" y="21" width="4" height="1" fill="#1F262B" />
          <rect x="10" y="20" width="3" height="1" fill="#1F262B" />
        </g>
      )}
    </svg>
  );
};

/**
 * Friendly Senior Player Pixel Sprite ("YOU") standing on the left facing right.
 */
export const PlayerSpriteSvg: React.FC<{ size?: number }> = ({ size = 94 }) => {
  return (
    <svg
      width={size}
      height={Math.round(size * 1.4)}
      viewBox="0 0 16 24"
      shapeRendering="crispEdges"
      aria-label="Your character"
    >
      <rect x="3" y="21" width="10" height="2" fill="#1F262B" opacity="0.28" />

      {/* Hair */}
      <rect x="4" y="1" width="8" height="2" fill="#1F262B" />
      <rect x="3" y="3" width="10" height="4" fill="#1F262B" />
      <rect x="4" y="2" width="8" height="4" fill="#E2E8F0" />

      {/* Face facing right */}
      <rect x="5" y="5" width="7" height="5" fill="#D9A077" />
      <rect x="7" y="7" width="1" height="2" fill="#1F262B" />
      <rect x="10" y="7" width="1" height="2" fill="#1F262B" />
      <rect x="8" y="9" width="2" height="1" fill="#7C2D12" />
      <rect x="9" y="6" width="1" height="1" fill="#DC2626" />

      {/* Warm Amber Sweater / Sari */}
      <rect x="3" y="10" width="10" height="6" fill="#1F262B" />
      <rect x="4" y="11" width="8" height="5" fill="#F4B840" />
      <rect x="9" y="11" width="2" height="4" fill="#B45309" />
      <rect x="11" y="12" width="2" height="3" fill="#D9A077" />

      {/* Skirt / Boots */}
      <rect x="4" y="16" width="8" height="5" fill="#0F766E" />
      <rect x="4" y="21" width="3" height="1" fill="#1F262B" />
      <rect x="9" y="21" width="3" height="1" fill="#1F262B" />
    </svg>
  );
};
