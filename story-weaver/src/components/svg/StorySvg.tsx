import React, { useState } from 'react';
import {
  Bell,
  BookOpen,
  Coffee,
  Feather,
  Flower2,
  Gift,
  Lamp,
  Leaf,
  Moon,
  Music,
  ShoppingBag,
  Sparkles,
  Star,
  Sun,
  Utensils,
} from 'lucide-react';
import type { ChoiceOption, SceneArtKey } from '../../types/story.ts';

/**
 * Storyteller Portrait (Dadi Asha) with colour + star shape badge.
 */
export const StorytellerPortraitSvg: React.FC<{ size?: number }> = ({ size = 78 }) => {
  return (
    <div style={{ position: 'relative', display: 'inline-flex', alignItems: 'center', justifyContent: 'center' }}>
      <svg
        width={size}
        height={size}
        viewBox="0 0 100 100"
        aria-label="Storyteller Dadi Asha"
        style={{
          borderRadius: '18px',
          border: '2.5px solid #23292D',
          background: '#FEF3C7',
          boxShadow: '2px 2px 0px #23292D',
        }}
      >
        <path d="M 16 98 C 16 70, 84 70, 84 98 Z" fill="#D97706" stroke="#23292D" strokeWidth="2.5" />
        <path d="M 28 76 L 50 98 L 36 98 Z" fill="#FDE68A" />
        <circle cx="50" cy="40" r="24" fill="#CBD5E1" stroke="#23292D" strokeWidth="2.5" />
        <circle cx="50" cy="45" r="20" fill="#D69E74" stroke="#23292D" strokeWidth="2.5" />
        <path d="M 30 40 C 35 23, 65 23, 70 40 C 60 32, 40 32, 30 40 Z" fill="#CBD5E1" />
        <circle cx="50" cy="36" r="2.5" fill="#DC2626" />
        <circle cx="42" cy="46" r="2.4" fill="#23292D" />
        <circle cx="58" cy="46" r="2.4" fill="#23292D" />
        <g fill="none" stroke="#23292D" strokeWidth="1.8">
          <circle cx="42" cy="46" r="6" />
          <circle cx="58" cy="46" r="6" />
          <line x1="48" y1="46" x2="52" y2="46" />
        </g>
        <path d="M 42 56 Q 50 62 58 56" fill="none" stroke="#23292D" strokeWidth="2.5" strokeLinecap="round" />
      </svg>

      <span
        style={{
          position: 'absolute',
          bottom: '-6px',
          right: '-6px',
          background: '#FFFFFF',
          borderRadius: '999px',
          padding: '3px',
          border: '2px solid #23292D',
          display: 'inline-flex',
        }}
        title="Storyteller badge (star)"
      >
        <svg width="18" height="18" viewBox="0 0 24 24" aria-hidden="true">
          <polygon
            points="12,2 15,8.5 22,9.5 17,14.5 18.2,21.5 12,18 5.8,21.5 7,14.5 2,9.5 9,8.5"
            fill="#F4B840"
            stroke="#23292D"
            strokeWidth="2"
          />
        </svg>
      </span>
    </div>
  );
};

interface ScenePalette {
  skyTop: string;
  skyBottom: string;
  ground: string;
  accent: string;
  title: string;
  ambientTip: string;
  propLabel: string;
}

const SCENE_PALETTES: Record<SceneArtKey, ScenePalette> = {
  bakery: {
    skyTop: '#FEF3C7',
    skyBottom: '#FDE68A',
    ground: '#F59E0B',
    accent: '#D97706',
    title: 'Warm Bake Shop',
    ambientTip: 'Ding! Fresh warmth drifts from the oven.',
    propLabel: 'Ring Shop Bell',
  },
  garden: {
    skyTop: '#DBEAFE',
    skyBottom: '#E0F2FE',
    ground: '#86EFAC',
    accent: '#15803D',
    title: 'Courtyard Garden',
    ambientTip: 'Flutter! Petals sway gently in the breeze.',
    propLabel: 'Shake Marigolds',
  },
  river: {
    skyTop: '#E0F2FE',
    skyBottom: '#BAE6FD',
    ground: '#38BDF8',
    accent: '#0369A1',
    title: 'Quiet Riverbank',
    ambientTip: 'Splash! Soft silver ripples dance past the pier.',
    propLabel: 'Ripple the Water',
  },
  bazaar: {
    skyTop: '#FFEDD5',
    skyBottom: '#FED7AA',
    ground: '#FDBA74',
    accent: '#EA580C',
    title: 'Morning Bazaar',
    ambientTip: 'Buzz! Neighbours greet each other down the sunny lane.',
    propLabel: 'Peek at the Stall',
  },
  terrace: {
    skyTop: '#DBEAFE',
    skyBottom: '#FEF9C3',
    ground: '#FDE68A',
    accent: '#CA8A04',
    title: 'Breezy Rooftop',
    ambientTip: 'Whoosh! The cool breeze whistles across the terrace.',
    propLabel: 'Catch the Breeze',
  },
  kitchen: {
    skyTop: '#CBD5E1',
    skyBottom: '#FEF3C7',
    ground: '#D6D3D1',
    accent: '#92400E',
    title: 'Monsoon Kitchen',
    ambientTip: 'Steam rises warmly from the bubbling chai kettle!',
    propLabel: 'Tap the Kettle',
  },
  courtyard: {
    skyTop: '#FCE7F3',
    skyBottom: '#FEF3C7',
    ground: '#FDE68A',
    accent: '#BE185D',
    title: 'Sunny Courtyard',
    ambientTip: 'Sparkle! Bright patterns glow across the veranda.',
    propLabel: 'Shine the Lamp',
  },
  postoffice: {
    skyTop: '#ECFCCB',
    skyBottom: '#DCFCE7',
    ground: '#BEF264',
    accent: '#4D7C0F',
    title: 'Oak Lane Gate',
    ambientTip: 'Tring-tring! Bicycle bells ring cheerfully down the lane.',
    propLabel: 'Ring Bike Bell',
  },
  grove: {
    skyTop: '#E0F2FE',
    skyBottom: '#DCFCE7',
    ground: '#86EFAC',
    accent: '#166534',
    title: 'Mango Orchard',
    ambientTip: 'Chirp! Songbirds call sweetly from high branches.',
    propLabel: 'Listen to Birds',
  },
  library: {
    skyTop: '#EDE9FE',
    skyBottom: '#FEF7E8',
    ground: '#E7D8BE',
    accent: '#6D28D9',
    title: 'Quiet Book Room',
    ambientTip: 'Rustle! Crisp pages turn gently beside the window.',
    propLabel: 'Open Book Page',
  },
};

function renderStickerGlyph(opt: ChoiceOption, x: number, y: number) {
  switch (opt.iconKey) {
    case 'sweet':
    case 'cake':
    case 'food':
    case 'bread':
    case 'cookie':
      return (
        <g transform={`translate(${x}, ${y})`}>
          <ellipse cx="0" cy="8" rx="20" ry="6" fill="#FFFFFF" stroke="#23292D" strokeWidth="2" />
          <circle cx="-7" cy="2" r="6" fill="#F4B840" stroke="#23292D" strokeWidth="1.8" />
          <circle cx="6" cy="2" r="6" fill="#F59E0B" stroke="#23292D" strokeWidth="1.8" />
          <circle cx="0" cy="-4" r="6" fill="#FBBF24" stroke="#23292D" strokeWidth="1.8" />
        </g>
      );
    case 'flower':
    case 'leaf':
      return (
        <g transform={`translate(${x}, ${y})`}>
          <circle cx="0" cy="0" r="13" fill="#F59E0B" stroke="#23292D" strokeWidth="2" />
          <circle cx="0" cy="0" r="5" fill="#FEF08A" stroke="#23292D" strokeWidth="1.5" />
          <path d="M 0 13 L 0 23" stroke="#15803D" strokeWidth="3" strokeLinecap="round" />
        </g>
      );
    case 'bird':
    case 'butterfly':
    case 'animal':
      return (
        <g transform={`translate(${x}, ${y})`}>
          <ellipse cx="0" cy="2" rx="12" ry="9" fill="#22C55E" stroke="#23292D" strokeWidth="2" />
          <circle cx="-8" cy="-4" r="7" fill="#4ADE80" stroke="#23292D" strokeWidth="2" />
          <polygon points="-15,-4 -22,-1 -15,2" fill="#F97316" stroke="#23292D" strokeWidth="1.5" />
          <circle cx="-10" cy="-5" r="1.5" fill="#23292D" />
        </g>
      );
    case 'cup':
    case 'tea':
      return (
        <g transform={`translate(${x}, ${y})`}>
          <rect x="-11" y="-4" width="22" height="16" rx="4" fill="#FFFDF8" stroke="#23292D" strokeWidth="2" />
          <path d="M 11 0 C 18 0, 18 9, 11 9" fill="none" stroke="#23292D" strokeWidth="2.5" />
          <path d="M -4 -10 Q -2 -15 -4 -19 M 4 -10 Q 6 -15 4 -19" fill="none" stroke="#B45309" strokeWidth="2" strokeLinecap="round" />
        </g>
      );
    case 'kite':
    case 'star':
    case 'sun':
    case 'moon':
    case 'flag':
      return (
        <g transform={`translate(${x}, ${y})`}>
          <polygon points="0,-16 14,0 0,16 -14,0" fill="#F4B840" stroke="#23292D" strokeWidth="2" />
          <line x1="-14" y1="0" x2="14" y2="0" stroke="#23292D" strokeWidth="1.6" />
          <line x1="0" y1="-16" x2="0" y2="16" stroke="#23292D" strokeWidth="1.6" />
        </g>
      );
    default:
      return (
        <g transform={`translate(${x}, ${y})`}>
          <rect x="-14" y="-10" width="28" height="22" rx="4" fill="#F4B840" stroke="#23292D" strokeWidth="2" />
          <line x1="0" y1="-10" x2="0" y2="12" stroke="#DC2626" strokeWidth="3.5" />
          <line x1="-14" y1="0" x2="14" y2="0" stroke="#DC2626" strokeWidth="3.5" />
        </g>
      );
  }
}

/**
 * Interactive Storybook Stage:
 * Renders rich illustrated Indian environment + character + live visual props from choices!
 * Users can optionally tap the interactive prop hotspot for playful sensory delight.
 */
export const BeatSceneSvg: React.FC<{
  sceneKey: SceneArtKey;
  width?: number | string;
  height?: number;
  collectedChoices?: readonly ChoiceOption[];
  interactive?: boolean;
}> = ({
  sceneKey,
  width = '100%',
  height = 205,
  collectedChoices = [],
  interactive = false,
}) => {
  const pal = SCENE_PALETTES[sceneKey] ?? SCENE_PALETTES.garden;
  const [tipBanner, setTipBanner] = useState<string | null>(null);

  const handlePropTap = () => {
    if (!interactive) return;
    setTipBanner(pal.ambientTip);
    window.setTimeout(() => setTipBanner(null), 2600);
  };

  return (
    <div style={{ width: '100%', maxWidth: '680px', position: 'relative' }}>
      <svg
        viewBox="0 0 680 210"
        role="img"
        aria-label={`${pal.title} interactive story illustration`}
        style={{
          width,
          height: `${height}px`,
          borderRadius: '18px',
          border: '2.5px solid var(--border-strong)',
          background: pal.skyTop,
          boxShadow: 'var(--shadow-card)',
          display: 'block',
        }}
      >
        <defs>
          <linearGradient id={`sw-sky-${sceneKey}`} x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor={pal.skyTop} />
            <stop offset="100%" stopColor={pal.skyBottom} />
          </linearGradient>
        </defs>

        {/* Sky & Horizon */}
        <rect x="0" y="0" width="680" height="210" fill={`url(#sw-sky-${sceneKey})`} />

        {/* Friendly Sun or Monsoon Clouds */}
        {sceneKey === 'kitchen' ? (
          <g fill="#E2E8F0" stroke="#23292D" strokeWidth="2">
            <rect x="490" y="24" width="110" height="30" rx="15" />
            <line x1="510" y1="62" x2="505" y2="76" stroke="#38BDF8" strokeWidth="2.5" strokeLinecap="round" />
            <line x1="540" y1="62" x2="535" y2="78" stroke="#38BDF8" strokeWidth="2.5" strokeLinecap="round" />
            <line x1="570" y1="62" x2="565" y2="76" stroke="#38BDF8" strokeWidth="2.5" strokeLinecap="round" />
          </g>
        ) : (
          <g className="sw-animate-float">
            <circle cx="590" cy="48" r="28" fill="#F4B840" stroke="#23292D" strokeWidth="2.5" />
            <circle cx="590" cy="48" r="34" fill="none" stroke="#F4B840" strokeWidth="2" strokeDasharray="5 6" />
          </g>
        )}

        {/* Drifting Clouds */}
        <g fill="#FFFFFF" stroke="#23292D" strokeWidth="2">
          <rect x="46" y="26" width="84" height="24" rx="12" />
          <rect x="192" y="40" width="66" height="20" rx="10" />
        </g>

        {/* Ground Layer */}
        <rect x="0" y="132" width="680" height="78" fill={pal.ground} />
        <line x1="0" y1="132" x2="680" y2="132" stroke="#23292D" strokeWidth="2.5" />

        {/* Detailed Scene Backdrop */}
        {(sceneKey === 'bakery' || sceneKey === 'bazaar' || sceneKey === 'kitchen') && (
          <g>
            {/* Shop / Home Archway */}
            <rect x="175" y="54" width="270" height="84" rx="10" fill="#FFFDF8" stroke="#23292D" strokeWidth="2.5" />
            <path d="M 162 58 L 190 28 L 430 28 L 458 58 Z" fill={pal.accent} stroke="#23292D" strokeWidth="2.5" />
            {/* Counter Desk */}
            <rect x="200" y="102" width="220" height="36" rx="6" fill="#D97706" stroke="#23292D" strokeWidth="2.5" />
            <rect x="206" y="106" width="208" height="8" fill="#FEF3C7" />
          </g>
        )}

        {(sceneKey === 'garden' || sceneKey === 'grove' || sceneKey === 'postoffice') && (
          <g>
            {/* Garden Trees & Wooden Bench */}
            <rect x="92" y="84" width="18" height="54" fill="#92400E" stroke="#23292D" strokeWidth="2.2" />
            <circle cx="101" cy="64" r="34" fill="#8FC975" stroke="#23292D" strokeWidth="2.5" />
            <rect x="480" y="88" width="16" height="50" fill="#92400E" stroke="#23292D" strokeWidth="2.2" />
            <circle cx="488" cy="68" r="28" fill="#4ADE80" stroke="#23292D" strokeWidth="2.5" />
            {/* Bench / Table */}
            <rect x="230" y="114" width="160" height="22" rx="6" fill="#D97706" stroke="#23292D" strokeWidth="2.2" />
            <circle cx="170" cy="158" r="9" fill="#F59E0B" stroke="#23292D" strokeWidth="2" />
            <circle cx="525" cy="160" r="9" fill="#EC4899" stroke="#23292D" strokeWidth="2" />
          </g>
        )}

        {sceneKey === 'river' && (
          <g>
            {/* Pier & Bobbing Sailboat */}
            <rect x="40" y="118" width="130" height="20" rx="4" fill="#B45309" stroke="#23292D" strokeWidth="2.2" />
            <g className="sw-animate-float">
              <path d="M 240 142 Q 335 175 430 142 Z" fill="#D97706" stroke="#23292D" strokeWidth="2.5" />
              <line x1="335" y1="142" x2="335" y2="74" stroke="#23292D" strokeWidth="2.5" />
              <polygon points="335,76 392,110 335,120" fill="#FEF08A" stroke="#23292D" strokeWidth="2" />
            </g>
            <path d="M 190 175 Q 230 165 270 175 T 350 175 T 430 175" fill="none" stroke="#FFFFFF" strokeWidth="3" strokeLinecap="round" />
          </g>
        )}

        {(sceneKey === 'terrace' || sceneKey === 'courtyard' || sceneKey === 'library') && (
          <g>
            <rect x="178" y="64" width="264" height="74" rx="10" fill="#FFFDF8" stroke="#23292D" strokeWidth="2.5" />
            <polygon points="310,24 342,50 310,76 278,50" fill="#F4B840" stroke="#23292D" strokeWidth="2.2" />
            <rect x="215" y="108" width="190" height="28" rx="6" fill="#B45309" stroke="#23292D" strokeWidth="2.2" />
          </g>
        )}

        {/* Friendly Friendly Character Figure on Left */}
        <g transform="translate(132, 118)">
          <rect x="-14" y="14" width="28" height="28" rx="8" fill={pal.accent} stroke="#23292D" strokeWidth="2.2" />
          <circle cx="0" cy="-2" r="14" fill="#D69E74" stroke="#23292D" strokeWidth="2.2" />
          <path d="M -14 -4 C -10 -18, 10 -18, 14 -4" fill="#1E293B" />
          <circle cx="-5" cy="-2" r="2" fill="#23292D" />
          <circle cx="5" cy="-2" r="2" fill="#23292D" />
          <path d="M -5 5 Q 0 9 5 5" fill="none" stroke="#23292D" strokeWidth="2" strokeLinecap="round" />
        </g>

        {/* Patient-Chosen Collectible Stickers Placed Right Into the Story Scene */}
        {collectedChoices.slice(0, 3).map((opt, idx) =>
          renderStickerGlyph(opt, 275 + idx * 72, 92)
        )}

        {/* Interactive Hotspot Prop */}
        {interactive && (
          <g
            transform="translate(565, 162)"
            onClick={handlePropTap}
            role="button"
            tabIndex={0}
            aria-label={pal.propLabel}
            onKeyDown={(e) => {
              if (e.key === 'Enter' || e.key === ' ') {
                e.preventDefault();
                handlePropTap();
              }
            }}
            style={{ cursor: 'pointer' }}
          >
            <rect x="-68" y="-18" width="136" height="36" rx="18" fill="#FFFDF8" stroke="#23292D" strokeWidth="2.2" />
            <circle cx="-48" cy="0" r="9" fill="#F4B840" stroke="#23292D" strokeWidth="1.8" />
            <text x="8" y="4" textAnchor="middle" fontSize="11.5" fontWeight="800" fill="#23292D">
              {pal.propLabel}
            </text>
          </g>
        )}

        {/* Scene Plaque */}
        <rect x="16" y="162" width="166" height="30" rx="8" fill="#FFFFFF" stroke="#23292D" strokeWidth="2.2" />
        <text x="99" y="182" textAnchor="middle" fontSize="13" fontWeight="800" fill="#23292D">
          {pal.title}
        </text>
      </svg>

      {tipBanner && (
        <div
          className="sw-animate-pop"
          style={{
            position: 'absolute',
            top: '12px',
            right: '12px',
            background: '#FFFDF8',
            color: '#23292D',
            border: '2px solid #23292D',
            borderRadius: '12px',
            padding: '0.4rem 0.85rem',
            fontWeight: 800,
            fontSize: '0.86rem',
            boxShadow: '2px 2px 0px #23292D',
          }}
        >
          ✨ {tipBanner}
        </div>
      )}
    </div>
  );
};

export const ChoiceOptionSvg: React.FC<{ iconKey: string; size?: number }> = ({
  iconKey,
  size = 38,
}) => {
  switch (iconKey) {
    case 'flower':
      return <Flower2 size={size} color="#D97706" />;
    case 'leaf':
      return <Leaf size={size} color="#15803D" />;
    case 'tea':
    case 'cup':
      return <Coffee size={size} color="#92400E" />;
    case 'sun':
      return <Sun size={size} color="#CA8A04" />;
    case 'moon':
      return <Moon size={size} color="#4F46E5" />;
    case 'star':
      return <Star size={size} color="#D97706" />;
    case 'music':
      return <Music size={size} color="#2563EB" />;
    case 'bell':
      return <Bell size={size} color="#D97706" />;
    case 'book':
    case 'card':
      return <BookOpen size={size} color="#7C3AED" />;
    case 'lamp':
    case 'lantern':
      return <Lamp size={size} color="#D97706" />;
    case 'box':
    case 'ribbon':
    case 'cloth':
    case 'craft':
      return <Gift size={size} color="#DB2777" />;
    case 'bird':
    case 'butterfly':
      return <Feather size={size} color="#0284C7" />;
    case 'sweet':
    case 'cake':
    case 'food':
    case 'bread':
    case 'cookie':
    case 'fruit':
    case 'spice':
      return <Utensils size={size} color="#B45309" />;
    case 'bag':
      return <ShoppingBag size={size} color="#0F766E" />;
    default:
      return <Sparkles size={size} color="#D97706" />;
  }
};
