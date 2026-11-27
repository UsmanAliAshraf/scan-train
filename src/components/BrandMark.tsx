/** Minimal brand mark: a scanning reticle beside a condensed wordmark. */
export function BrandMark({ compact = false }: { compact?: boolean }) {
  return (
    <div className={`brand${compact ? ' brand--compact' : ''}`}>
      <svg className="brand__mark" viewBox="0 0 32 32" aria-hidden="true">
        <circle cx="16" cy="16" r="11" fill="none" stroke="currentColor" strokeWidth="3" />
        <path d="M16 1.5v6M16 24.5v6M1.5 16h6M24.5 16h6" stroke="currentColor" strokeWidth="3" strokeLinecap="round" />
        <circle cx="16" cy="16" r="3.5" fill="currentColor" />
      </svg>
      <span className="brand__word">
        SCAN<span className="brand__word-accent">TRAIN</span>
      </span>
    </div>
  );
}
