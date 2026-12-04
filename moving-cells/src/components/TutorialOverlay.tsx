import { useState } from 'react';

interface TutorialOverlayProps {
  onClose: () => void;
}

const SLIDES = [
  {
    title: 'Memorize cell positions',
    desc: 'Watch carefully where the bright blue cells start.',
  },
  {
    title: 'Cells move',
    desc: 'Keep your eyes on the moving blue squares as they glide.',
  },
  {
    title: 'Cells stop',
    desc: 'Notice the new spots where those cells come to rest.',
  },
  {
    title: 'Guess cell positions',
    desc: 'Tap the squares where the blue cells landed!',
  },
] as const;

export function TutorialOverlay({ onClose }: TutorialOverlayProps) {
  const [step, setStep] = useState(0);

  return (
    <div className="mc-overlay" role="dialog" aria-modal="true" aria-labelledby="mc-tutorial-title">
      <div className="mc-card">
        {/* Top bar matching the screenshots: back arrow + X button */}
        <div
          style={{
            width: '100%',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'space-between',
          }}
        >
          <button
            type="button"
            onClick={() => setStep((s) => Math.max(0, s - 1))}
            disabled={step === 0}
            aria-label="Previous step"
            style={{
              width: 36,
              height: 36,
              borderRadius: '999px',
              border: 'none',
              background: 'transparent',
              color: 'var(--text-main)',
              opacity: step === 0 ? 0.35 : 1,
              fontSize: '1.35rem',
              fontWeight: 800,
              display: 'inline-flex',
              alignItems: 'center',
              justifyContent: 'center',
            }}
          >
            ←
          </button>

          <button
            type="button"
            onClick={onClose}
            aria-label="Close instructions"
            style={{
              width: 32,
              height: 32,
              borderRadius: '999px',
              border: 'none',
              background: '#0F172A',
              color: '#FFFFFF',
              fontSize: '1rem',
              fontWeight: 900,
              display: 'inline-flex',
              alignItems: 'center',
              justifyContent: 'center',
            }}
          >
            ✕
          </button>
        </div>

        <h2
          id="mc-tutorial-title"
          style={{
            margin: 0,
            fontFamily: 'var(--font-display)',
            fontSize: '1.45rem',
            fontWeight: 800,
          }}
        >
          {SLIDES[step].title}
        </h2>

        {/* Visual Diagram matching the 4 uploaded screenshots */}
        <div
          style={{
            width: '100%',
            height: 205,
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
          }}
        >
          <svg width="220" height="200" viewBox="0 0 220 200" fill="none" aria-hidden="true">
            {step === 0 && (
              <>
                <rect x="64" y="54" width="42" height="42" rx="3" fill="#FFFFFF" stroke="#CBD5E1" strokeWidth="1.5" />
                <rect x="114" y="54" width="42" height="42" rx="3" fill="#00A8FF" stroke="#0284C7" strokeWidth="1.5" />
                <rect x="64" y="104" width="42" height="42" rx="3" fill="#00A8FF" stroke="#0284C7" strokeWidth="1.5" />
                <rect x="114" y="104" width="42" height="42" rx="3" fill="#FFFFFF" stroke="#CBD5E1" strokeWidth="1.5" />
              </>
            )}

            {step === 1 && (
              <>
                {/* Center static white tiles + blue vacated outlines */}
                <rect x="64" y="54" width="42" height="42" rx="3" fill="#FFFFFF" stroke="#CBD5E1" strokeWidth="1.5" />
                <rect x="114" y="54" width="42" height="42" rx="3" fill="rgba(56,189,248,0.08)" stroke="#38BDF8" strokeWidth="1.5" />
                <rect x="64" y="104" width="42" height="42" rx="3" fill="rgba(56,189,248,0.08)" stroke="#38BDF8" strokeWidth="1.5" />
                <rect x="114" y="104" width="42" height="42" rx="3" fill="#FFFFFF" stroke="#CBD5E1" strokeWidth="1.5" />

                {/* Diagonal trails for top-right blue tile */}
                <rect x="128" y="42" width="42" height="42" rx="3" fill="#00A8FF" fillOpacity="0.16" />
                <rect x="140" y="32" width="42" height="42" rx="3" fill="#00A8FF" fillOpacity="0.30" />
                <rect x="152" y="22" width="42" height="42" rx="3" fill="#00A8FF" stroke="#0284C7" strokeWidth="1.5" />

                {/* Diagonal trails for bottom-left blue tile */}
                <rect x="50" y="116" width="42" height="42" rx="3" fill="#00A8FF" fillOpacity="0.16" />
                <rect x="38" y="126" width="42" height="42" rx="3" fill="#00A8FF" fillOpacity="0.30" />
                <rect x="24" y="138" width="42" height="42" rx="3" fill="#00A8FF" stroke="#0284C7" strokeWidth="1.5" />
              </>
            )}

            {step === 2 && (
              <>
                <rect x="64" y="54" width="42" height="42" rx="3" fill="#FFFFFF" stroke="#CBD5E1" strokeWidth="1.5" />
                <rect x="114" y="104" width="42" height="42" rx="3" fill="#FFFFFF" stroke="#CBD5E1" strokeWidth="1.5" />
                <rect x="152" y="22" width="42" height="42" rx="3" fill="#00A8FF" stroke="#0284C7" strokeWidth="1.5" />
                <rect x="24" y="138" width="42" height="42" rx="3" fill="#00A8FF" stroke="#0284C7" strokeWidth="1.5" />
              </>
            )}

            {step === 3 && (
              <>
                <rect x="64" y="54" width="42" height="42" rx="3" fill="#FFFFFF" stroke="#CBD5E1" strokeWidth="1.5" />
                <rect x="114" y="104" width="42" height="42" rx="3" fill="#FFFFFF" stroke="#CBD5E1" strokeWidth="1.5" />
                <rect x="152" y="22" width="42" height="42" rx="3" fill="#FFFFFF" stroke="#CBD5E1" strokeWidth="1.5" />
                <rect x="24" y="138" width="42" height="42" rx="3" fill="#FFFFFF" stroke="#CBD5E1" strokeWidth="1.5" />
              </>
            )}
          </svg>
        </div>

        <p style={{ margin: 0, color: 'var(--text-dim)', fontWeight: 600, fontSize: '0.94rem' }}>
          {SLIDES[step].desc}
        </p>

        {/* 4 Progress Dots */}
        <div className="mc-dots-bar" aria-label={`Step ${step + 1} of 4`}>
          {SLIDES.map((s, idx) => (
            <button
              key={s.title}
              type="button"
              onClick={() => setStep(idx)}
              aria-label={`View step ${idx + 1}: ${s.title}`}
              className={`mc-dot ${idx === step ? 'active' : ''}`}
              style={{ border: 'none', padding: 0 }}
            />
          ))}
        </div>

        {step < SLIDES.length - 1 ? (
          <button
            type="button"
            className="mc-continue-btn"
            onClick={() => setStep((s) => s + 1)}
          >
            Next
          </button>
        ) : (
          <button type="button" className="mc-continue-btn" onClick={onClose}>
            Got it — Let&apos;s Play!
          </button>
        )}
      </div>
    </div>
  );
}
