import Link from 'next/link';
import Navbar from '@/components/layout/Navbar';
import CompanySearch from '@/components/search/CompanySearch';
import { featuredCompanies, dashboardStats } from '@/lib/mockData';
import styles from './page.module.css';

export default function HomePage() {
  return (
    <div className="page-content">
      <Navbar />

      {/* ── Hero ─────────────────────────────────── */}
      <section className={styles.hero}>
        <div className={`container ${styles.heroInner}`}>
          {/* Badge */}
          <div className={`${styles.heroBadge} animate-fade-in`}>
            <span className={styles.badgeDot} />
            AI-Powered Investment Intelligence
          </div>

          <h1 className={`${styles.heroTitle} animate-fade-in-up`}>
            Professional Research.<br />
            <span className="gradient-text">Institutional Quality.</span>
          </h1>

          <p className={`${styles.heroSubtitle} animate-fade-in-up delay-200`}>
            Generate comprehensive investment reports for any publicly traded company in seconds.
            Covering financials, sentiment, risk scores, and analyst consensus.
          </p>

          {/* Search */}
          <div className={`${styles.searchWrapper} animate-fade-in-up delay-300`}>
            <CompanySearch size="large" placeholder="Search by company name or ticker (e.g. AAPL, Tesla)" />
          </div>

          {/* Quick-pick tickers */}
          <div className={`${styles.quickPicks} animate-fade-in-up delay-400`}>
            <span className={styles.quickPicksLabel}>Popular:</span>
            {['AAPL', 'NVDA', 'MSFT', 'GOOGL', 'TSLA', 'AMZN'].map((ticker) => (
              <Link key={ticker} href={`/report/${ticker}`} className={styles.quickPickChip} id={`quick-pick-${ticker}`}>
                {ticker}
              </Link>
            ))}
          </div>
        </div>
      </section>

      {/* ── Stats bar ─────────────────────────────── */}
      <section className={styles.statsBar}>
        <div className={`container ${styles.statsInner}`}>
          {dashboardStats.map((stat, i) => (
            <div key={i} className={styles.stat}>
              <span className={styles.statIcon}>{stat.icon}</span>
              <span className={styles.statValue}>{stat.value}</span>
              <span className={styles.statLabel}>{stat.label}</span>
            </div>
          ))}
        </div>
      </section>

      {/* ── Featured companies ──────────────────────── */}
      <section className={styles.featured}>
        <div className="container">
          <div className={styles.sectionHeader}>
            <div>
              <h2 className={styles.sectionTitle}>Trending Companies</h2>
              <p className={styles.sectionSubtitle}>Most viewed investment reports today</p>
            </div>
          </div>

          <div className={styles.companiesGrid}>
            {featuredCompanies.map((company, i) => {
              const isPos = company.change >= 0;
              return (
                <Link
                  key={company.ticker}
                  href={`/report/${company.ticker}`}
                  className={`card ${styles.companyCard} animate-fade-in-up`}
                  style={{ animationDelay: `${i * 80}ms` }}
                  id={`featured-company-${company.ticker}`}
                >
                  <div className={styles.companyCardTop}>
                    <div className={styles.companyLogoPlaceholder}>
                      {company.ticker.slice(0, 2)}
                    </div>
                    <div className={`${styles.changeChip} ${isPos ? styles.changePos : styles.changeNeg}`}>
                      {isPos ? '▲' : '▼'} {Math.abs(company.changePercent).toFixed(2)}%
                    </div>
                  </div>

                  <div className={styles.companyTicker}>{company.ticker}</div>
                  <div className={styles.companyName}>{company.name}</div>
                  <div className={styles.companySector}>{company.sector}</div>

                  <div className={styles.companyPriceRow}>
                    <span className={styles.companyPrice}>${company.price.toFixed(2)}</span>
                    <span className={`${styles.companyChange} ${isPos ? styles.changePos : styles.changeNeg}`}>
                      {isPos ? '+' : ''}{company.change.toFixed(2)}
                    </span>
                  </div>

                  <div className={styles.viewReport}>
                    View Report <span>→</span>
                  </div>
                </Link>
              );
            })}
          </div>
        </div>
      </section>

      {/* ── Feature highlights ────────────────────── */}
      <section className={styles.features}>
        <div className="container">
          <div className={styles.sectionHeader}>
            <h2 className={styles.sectionTitle}>Everything you need to invest smarter</h2>
            <p className={styles.sectionSubtitle}>
              From raw financials to committee-grade analysis, InvestIQ delivers institutional-quality research at your fingertips.
            </p>
          </div>
          <div className={styles.featuresGrid}>
            {[
              { icon: '📊', title: 'Financial Analysis', desc: 'Revenue, EPS, margins, debt ratios, and free cash flow — all in one place with year-over-year comparisons.' },
              { icon: '🧠', title: 'AI Investment Score', desc: 'Multi-dimensional composite scoring across fundamentals, growth, momentum, valuation, and risk.' },
              { icon: '📰', title: 'News Sentiment', desc: 'Real-time news monitoring with NLP-powered sentiment classification to surface what matters most.' },
              { icon: '🏛️', title: 'Committee Consensus', desc: 'Virtual analyst committee with diverse perspectives — CIO, quant, macro, ESG — for balanced insight.' },
              { icon: '🎯', title: 'Price Targets', desc: 'Data-driven 12-month price targets with upside/downside calculations and confidence intervals.' },
              { icon: '⚡', title: 'Instant Reports', desc: 'Generate a full investment report for any public company in under 3 seconds, available 24/7.' },
            ].map((f, i) => (
              <div
                key={i}
                className={`card ${styles.featureCard} animate-fade-in-up`}
                style={{ animationDelay: `${i * 80}ms` }}
              >
                <div className={styles.featureIcon}>{f.icon}</div>
                <h3 className={styles.featureTitle}>{f.title}</h3>
                <p className={styles.featureDesc}>{f.desc}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* ── CTA ──────────────────────────────────── */}
      <section className={styles.ctaSection}>
        <div className={`container ${styles.ctaInner}`}>
          <div className={styles.ctaGlow} />
          <h2 className={styles.ctaTitle}>Ready to elevate your investment process?</h2>
          <p className={styles.ctaSubtitle}>
            Join 12,000+ investors and analysts using InvestIQ for institutional-grade research.
          </p>
          <div className={styles.ctaActions}>
            <Link href="/report/AAPL" className="btn btn-primary" style={{ padding: '14px 32px', fontSize: '16px' }} id="cta-try-report">
              Try a Sample Report →
            </Link>
            <Link href="#" className="btn btn-secondary" style={{ padding: '14px 32px', fontSize: '16px' }}>
              Schedule Demo
            </Link>
          </div>
        </div>
      </section>

      {/* ── Footer ──────────────────────────────────── */}
      <footer className={styles.footer}>
        <div className={`container ${styles.footerInner}`}>
          <span className={styles.footerLogo}>Invest<span className="gradient-text">IQ</span></span>
          <span className={styles.footerCopy}>© 2025 InvestIQ. For informational purposes only. Not financial advice.</span>
        </div>
      </footer>
    </div>
  );
}
