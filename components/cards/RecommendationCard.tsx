import { Recommendation, InvestmentAction } from '@/types';
import styles from './RecommendationCard.module.css';

interface RecommendationCardProps {
  data: Recommendation;
  ticker: string;
}

const actionConfig: Record<InvestmentAction, {
  color: string; bg: string; border: string; glow: string; icon: string; label: string;
}> = {
  INVEST: {
    color: '#10b981', bg: 'rgba(16, 185, 129, 0.12)', border: 'rgba(16, 185, 129, 0.25)',
    glow: 'rgba(16, 185, 129, 0.15)', icon: '↑', label: 'INVEST',
  },
  WATCHLIST: {
    color: '#f59e0b', bg: 'rgba(245, 158, 11, 0.12)', border: 'rgba(245, 158, 11, 0.25)',
    glow: 'rgba(245, 158, 11, 0.1)', icon: '→', label: 'WATCHLIST',
  },
  PASS: {
    color: '#ef4444', bg: 'rgba(239, 68, 68, 0.12)', border: 'rgba(239, 68, 68, 0.25)',
    glow: 'rgba(239, 68, 68, 0.1)', icon: '↓', label: 'PASS',
  },
};

export default function RecommendationCard({ data, ticker }: RecommendationCardProps) {
  const config = actionConfig[data.action];
  const upsidePct = data.upside.toFixed(1);
  const isUpside = data.upside >= 0;

  return (
    <div className={`card ${styles.card}`} id="recommendation-card">
      {/* Background glow */}
      <div className={styles.glow} style={{ background: config.glow }} />

      {/* Header */}
      <div className={styles.header}>
        <div>
          <h2 className={styles.title}>Committee Recommendation</h2>
          <p className={styles.subtitle}>{ticker} · {data.timeHorizon} price target</p>
        </div>
        <div
          className={styles.actionBadge}
          style={{ color: config.color, background: config.bg, borderColor: config.border }}
          id="recommendation-action-badge"
        >
          <span className={styles.actionIcon}>{config.icon}</span>
          {config.label}
        </div>
      </div>

      {/* Price targets */}
      <div className={styles.priceRow}>
        <div className={styles.priceBlock}>
          <span className={styles.priceLabel}>Current Price</span>
          <span className={styles.priceValue}>${data.currentPrice.toFixed(2)}</span>
        </div>
        <div className={styles.arrow} style={{ color: config.color }}>→</div>
        <div className={styles.priceBlock}>
          <span className={styles.priceLabel}>12M Price Target</span>
          <span className={styles.priceValue} style={{ color: config.color }}>
            ${data.targetPrice.toFixed(2)}
          </span>
        </div>
        <div
          className={styles.upsideBlock}
          style={{
            color: isUpside ? '#10b981' : '#ef4444',
            background: isUpside ? 'rgba(16,185,129,0.1)' : 'rgba(239,68,68,0.1)',
          }}
        >
          <span className={styles.upsideLabel}>Potential {isUpside ? 'Upside' : 'Downside'}</span>
          <span className={styles.upsideValue}>{isUpside ? '+' : ''}{upsidePct}%</span>
        </div>
      </div>

      {/* Confidence */}
      <div className={styles.confidenceRow}>
        <span className={styles.confidenceLabel}>Committee Confidence</span>
        <span className={styles.confidenceValue} style={{ color: config.color }}>{data.confidence}%</span>
      </div>
      <div className="progress-bar" style={{ marginBottom: '24px' }}>
        <div
          className="progress-fill"
          style={{
            width: `${data.confidence}%`,
            background: `linear-gradient(90deg, ${config.color}99, ${config.color})`,
            boxShadow: `0 0 8px ${config.color}60`,
          }}
        />
      </div>

      <div className="divider" />

      {/* Two column rationale / risks */}
      <div className={styles.reasonsGrid}>
        <div className={styles.reasonsSection}>
          <h3 className={styles.reasonsTitle} style={{ color: '#10b981' }}>
            <span>✓</span> Investment Rationale
          </h3>
          <ul className={styles.reasonsList}>
            {data.rationale.map((r, i) => (
              <li key={i} className={styles.reasonItem}>
                <span className={styles.reasonDot} style={{ background: '#10b981' }} />
                {r}
              </li>
            ))}
          </ul>
        </div>

        <div className={styles.reasonsSection}>
          <h3 className={styles.reasonsTitle} style={{ color: '#ef4444' }}>
            <span>⚠</span> Key Risks
          </h3>
          <ul className={styles.reasonsList}>
            {data.risks.map((r, i) => (
              <li key={i} className={styles.reasonItem}>
                <span className={styles.reasonDot} style={{ background: '#ef4444' }} />
                {r}
              </li>
            ))}
          </ul>
        </div>
      </div>
    </div>
  );
}
