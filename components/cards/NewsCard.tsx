import { NewsItem } from '@/types';
import styles from './NewsCard.module.css';

interface NewsCardProps {
  news: NewsItem;
  index?: number;
}

const sentimentConfig = {
  positive: { label: 'Positive', color: 'var(--positive)', bg: 'var(--positive-bg)', icon: '↑' },
  negative: { label: 'Negative', color: 'var(--negative)', bg: 'var(--negative-bg)', icon: '↓' },
  neutral:  { label: 'Neutral',  color: 'var(--neutral-color)',  bg: 'var(--neutral-bg)',  icon: '→' },
};

export default function NewsCard({ news, index = 0 }: NewsCardProps) {
  const sentiment = sentimentConfig[news.sentiment];

  return (
    <div
      className={`card ${styles.card} animate-fade-in-up`}
      style={{ animationDelay: `${index * 80}ms` }}
      id={`news-card-${news.id}`}
    >
      {/* Sentiment accent bar */}
      <div className={styles.accentBar} style={{ background: sentiment.color }} />

      <div className={styles.inner}>
        {/* Header */}
        <div className={styles.header}>
          <div className={styles.metaRow}>
            <span className={styles.source}>{news.source}</span>
            <span className={styles.dot}>·</span>
            <span className={styles.publishedAt}>{news.publishedAt}</span>
            <span className={styles.categoryBadge}>{news.category}</span>
          </div>
          <div
            className={styles.sentimentBadge}
            style={{ color: sentiment.color, background: sentiment.bg }}
          >
            <span>{sentiment.icon}</span>
            {sentiment.label}
          </div>
        </div>

        {/* Title */}
        <h3 className={styles.title}>{news.title}</h3>

        {/* Summary */}
        <p className={styles.summary}>{news.summary}</p>

        {/* Footer */}
        <div className={styles.footer}>
          <a href={news.url} className={styles.readMore} id={`news-read-more-${news.id}`}>
            Read full article
            <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
              <line x1="5" y1="12" x2="19" y2="12" />
              <polyline points="12 5 19 12 12 19" />
            </svg>
          </a>
        </div>
      </div>
    </div>
  );
}
