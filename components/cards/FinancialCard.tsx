import { FinancialMetric } from '@/types';
import styles from './FinancialCard.module.css';

interface FinancialCardProps {
  metric: FinancialMetric;
  animationDelay?: number;
}

export default function FinancialCard({ metric, animationDelay = 0 }: FinancialCardProps) {
  const isPositive = metric.change >= 0;

  return (
    <div
      className={`card ${styles.card} animate-fade-in-up`}
      style={{
        animationDelay: `${animationDelay}ms`,
        '--card-color': metric.color,
      } as React.CSSProperties}
      id={`financial-card-${metric.label.toLowerCase().replace(/\s+/g, '-')}`}
    >
      {/* Glow accent */}
      <div className={styles.glow} />

      {/* Icon */}
      <div className={styles.iconWrapper}>
        <span className={styles.icon}>{metric.icon}</span>
      </div>

      {/* Value */}
      <div className={styles.value}>{metric.value}</div>
      <div className={styles.label}>{metric.label}</div>

      <div className="divider" style={{ margin: '12px 0' }} />

      {/* Change */}
      <div className={styles.changeRow}>
        <span className={`${styles.change} ${isPositive ? styles.positive : styles.negative}`}>
          <span className={styles.changeIcon}>{isPositive ? '↑' : '↓'}</span>
          {Math.abs(metric.change).toFixed(1)}%
        </span>
        <span className={styles.changeLabel}>{metric.changeLabel}</span>
      </div>

      {/* Mini bar */}
      <div className="progress-bar" style={{ marginTop: '10px' }}>
        <div
          className="progress-fill"
          style={{
            width: `${Math.min(Math.abs(metric.change) * 5, 100)}%`,
            background: isPositive ? 'var(--positive)' : 'var(--negative)',
          }}
        />
      </div>
    </div>
  );
}
