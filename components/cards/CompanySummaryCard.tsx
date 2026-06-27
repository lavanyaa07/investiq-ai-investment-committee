import { Company } from '@/types';
import styles from './CompanySummaryCard.module.css';

interface CompanySummaryCardProps {
  company: Company;
}

export default function CompanySummaryCard({ company }: CompanySummaryCardProps) {
  const isPositive = company.change >= 0;

  return (
    <div className={`card ${styles.card}`}>
      {/* Top row */}
      <div className={styles.header}>
        <div className={styles.logoWrapper}>
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img
            src={company.logo}
            alt={`${company.name} logo`}
            className={styles.logo}
            onError={(e) => {
              const t = e.currentTarget;
              t.style.display = 'none';
              const fallback = t.nextElementSibling as HTMLElement;
              if (fallback) fallback.style.display = 'flex';
            }}
          />
          <div className={styles.logoFallback} style={{ display: 'none' }}>
            {company.ticker.slice(0, 2)}
          </div>
        </div>

        <div className={styles.identity}>
          <div className={styles.nameRow}>
            <h1 className={styles.companyName}>{company.name}</h1>
            <span className={styles.ticker}>{company.ticker}</span>
            <span className={styles.exchange}>{company.exchange}</span>
          </div>
          <div className={styles.meta}>
            <span className={styles.metaBadge}>{company.sector}</span>
            <span className={styles.separator}>·</span>
            <span className={styles.industry}>{company.industry}</span>
          </div>
        </div>

        <div className={styles.priceBlock}>
          <div className={styles.price}>${company.price.toFixed(2)}</div>
          <div className={`${styles.change} ${isPositive ? styles.positive : styles.negative}`}>
            <span className={styles.changeArrow}>{isPositive ? '▲' : '▼'}</span>
            <span>{isPositive ? '+' : ''}{company.change.toFixed(2)}</span>
            <span className={styles.changePercent}>
              ({isPositive ? '+' : ''}{company.changePercent.toFixed(2)}%)
            </span>
          </div>
          <div className={styles.marketCap}>
            Market Cap: <strong>{company.marketCap}</strong>
          </div>
        </div>
      </div>

      <div className="divider" />

      {/* Description */}
      <p className={styles.description}>{company.description}</p>

      {/* Quick stats row */}
      <div className={styles.quickStats}>
        <div className={styles.stat}>
          <span className={styles.statLabel}>Exchange</span>
          <span className={styles.statValue}>{company.exchange}</span>
        </div>
        <div className={styles.stat}>
          <span className={styles.statLabel}>Sector</span>
          <span className={styles.statValue}>{company.sector}</span>
        </div>
        <div className={styles.stat}>
          <span className={styles.statLabel}>Market Cap</span>
          <span className={styles.statValue}>{company.marketCap}</span>
        </div>
        <div className={styles.stat}>
          <span className={styles.statLabel}>Last Price</span>
          <span className={`${styles.statValue} ${isPositive ? styles.positive : styles.negative}`}>
            ${company.price.toFixed(2)}
          </span>
        </div>
      </div>
    </div>
  );
}
