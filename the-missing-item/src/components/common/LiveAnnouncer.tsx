import React, { useEffect, useState } from 'react';
import { Volume2 } from 'lucide-react';
import { speechService } from '../../services/speechService.ts';

export const LiveAnnouncer: React.FC<{ announcement?: string }> = ({ announcement }) => {
  const [caption, setCaption] = useState<string | null>(null);

  useEffect(() => {
    return speechService.subscribeCaptions(setCaption);
  }, []);

  const visibleText = caption || announcement || null;

  return (
    <>
      <div
        aria-live="polite"
        aria-atomic="true"
        style={{
          position: 'absolute',
          width: '1px',
          height: '1px',
          overflow: 'hidden',
          clip: 'rect(0, 0, 0, 0)',
          whiteSpace: 'nowrap',
        }}
      >
        {visibleText}
      </div>

      {caption && (
        <aside className="tmi-caption-banner" aria-label="Spoken audio caption">
          <Volume2 size={20} style={{ flexShrink: 0, color: '#D97706' }} />
          <span>{caption}</span>
        </aside>
      )}
    </>
  );
};
