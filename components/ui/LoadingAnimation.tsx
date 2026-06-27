import styles from './LoadingAnimation.module.css';

interface LoadingAnimationProps {
  message?: string;
  submessage?: string;
}

export default function LoadingAnimation({
  message = 'Generating Investment Report',
  submessage = 'Analyzing financial data, news sentiment, and market indicators...',
}: LoadingAnimationProps) {
  const steps = [
    { label: 'Fetching financial statements', done: true },
    { label: 'Analyzing market sentiment', done: true },
    { label: 'Computing risk scores', done: false },
    { label: 'Building analyst consensus', done: false },
  ];

  return (
    <div className={styles.container} role="status" aria-label={message}>
      {/* Animated rings */}
      <div className={styles.rings}>
        <div className={styles.ring} />
        <div className={styles.ring} />
        <div className={styles.ring} />
        <div className={styles.core}>
          <svg width="28" height="28" viewBox="0 0 24 24" fill="none">
            <path d="M3 17L9 11L13 15L21 7" stroke="url(#loadGrad)" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round" />
            <path d="M17 7H21V11" stroke="url(#loadGrad)" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round" />
            <defs>
              <linearGradient id="loadGrad" x1="3" y1="17" x2="21" y2="7" gradientUnits="userSpaceOnUse">
                <stop stopColor="#6366f1" />
                <stop offset="1" stopColor="#06b6d4" />
              </linearGradient>
            </defs>
          </svg>
        </div>
      </div>

      <h2 className={styles.title}>{message}</h2>
      <p className={styles.subtitle}>{submessage}</p>

      {/* Progress steps */}
      <div className={styles.steps}>
        {steps.map((step, i) => (
          <div key={i} className={`${styles.step} ${step.done ? styles.done : styles.pending}`}>
            <div className={styles.stepIcon}>
              {step.done ? (
                <svg width="12" height="12" viewBox="0 0 12 12" fill="none">
                  <path d="M2 6L5 9L10 3" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" />
                </svg>
              ) : (
                <div className={styles.stepSpinner} />
              )}
            </div>
            <span className={styles.stepLabel}>{step.label}</span>
          </div>
        ))}
      </div>

      {/* Shimmer bar */}
      <div className={styles.shimmerBar}>
        <div className={styles.shimmerFill} />
      </div>
    </div>
  );
}
