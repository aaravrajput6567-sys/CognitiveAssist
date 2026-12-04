import React, { useEffect, useState } from 'react';
import { Volume2 } from 'lucide-react';
import { speechService, type CaptionPayload } from '../../services/speechService.ts';

export const LiveAnnouncer: React.FC = () => {
  const [caption, setCaption] = useState<CaptionPayload | null>(null);

  useEffect(() => {
    return speechService.subscribeCaptions((next) => setCaption(next));
  }, []);

  if (!caption) return null;

  return (
    <div className="sw-caption-banner" role="status" aria-live="polite" aria-atomic="true">
      <Volume2 size={18} style={{ flexShrink: 0, color: 'var(--ca-primary-hover)' }} aria-hidden="true" />
      <span>
        <strong style={{ fontFamily: 'var(--font-display)' }}>{caption.speaker}:</strong>{' '}
        {caption.text}
      </span>
    </div>
  );
};
