import { SymbolDiscSvg } from './SymbolSvg';

interface InstructionsModalProps {
  onContinue: () => void;
}

export function InstructionsModal({ onContinue }: InstructionsModalProps) {
  return (
    <div className="sr-overlay" role="dialog" aria-modal="true" aria-labelledby="sr-instructions-title">
      <div className="sr-instructions-card">
        <div
          style={{
            width: '100%',
            display: 'flex',
            alignItems: 'center',
            gap: '0.85rem',
            paddingBottom: '0.75rem',
            borderBottom: '1px solid rgba(148, 163, 184, 0.35)',
          }}
        >
          <div
            style={{
              width: 36,
              height: 36,
              borderRadius: '999px',
              background: '#CBD5E1',
              color: '#FFFFFF',
              fontWeight: 900,
              fontSize: '1.2rem',
              display: 'inline-flex',
              alignItems: 'center',
              justifyContent: 'center',
              flexShrink: 0,
            }}
            aria-hidden="true"
          >
            ?
          </div>
          <h2
            id="sr-instructions-title"
            style={{
              margin: 0,
              fontFamily: 'var(--font-display)',
              fontSize: '1.45rem',
              fontWeight: 900,
              color: 'var(--text-main)',
            }}
          >
            Instructions
          </h2>
        </div>

        <p
          style={{
            margin: '1rem 0',
            textAlign: 'center',
            color: 'var(--text-dim)',
            fontSize: '0.98rem',
            lineHeight: 1.45,
            fontWeight: 600,
          }}
        >
          Follow the instructions according to the symbol that appears:
        </p>

        <div style={{ width: '100%', display: 'flex', flexDirection: 'column', gap: '0.55rem' }}>
          <div className="sr-rule-row">
            <SymbolDiscSvg kind="circle" color="blue" size={38} />
            <span>Touch the side of the same color</span>
          </div>

          <div className="sr-rule-row">
            <SymbolDiscSvg kind="arrow_left" color="blue" size={38} />
            <span>Touch the left side</span>
          </div>

          <div className="sr-rule-row">
            <SymbolDiscSvg kind="arrow_right" color="blue" size={38} />
            <span>Touch the right side</span>
          </div>

          <div className="sr-rule-row highlight">
            <SymbolDiscSvg kind="cross" color="blue" size={38} />
            <span>Do not touch</span>
          </div>
        </div>

        <button
          type="button"
          className="sr-continue-btn"
          onClick={onContinue}
          style={{ marginTop: '1.25rem' }}
        >
          Continue
        </button>
      </div>
    </div>
  );
}
