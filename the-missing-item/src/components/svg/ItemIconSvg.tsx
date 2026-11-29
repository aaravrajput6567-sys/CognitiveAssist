import React from 'react';
import { Glasses, KeyRound, ShoppingBag, Tv, Umbrella, Mail } from 'lucide-react';
import type { MissingItemDef } from '../../types/world.ts';

export const ItemIconSvg: React.FC<{ iconKey: MissingItemDef['iconKey']; size?: number }> = ({
  iconKey,
  size = 38,
}) => {
  switch (iconKey) {
    case 'glasses':
      return <Glasses size={size} />;
    case 'keys':
      return <KeyRound size={size} />;
    case 'purse':
      return <ShoppingBag size={size} />;
    case 'remote':
      return <Tv size={size} />;
    case 'umbrella':
      return <Umbrella size={size} />;
    case 'letter':
      return <Mail size={size} />;
  }
};
