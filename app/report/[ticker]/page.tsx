'use client';

import { use, useEffect, useState } from 'react';
import Link from 'next/link';
import Navbar from '@/components/layout/Navbar';
import CompanySearch from '@/components/search/CompanySearch';
import LoadingAnimation from '@/components/ui/LoadingAnimation';
import CompanySummaryCard from '@/components/cards/CompanySummaryCard';
import FinancialCard from '@/components/cards/FinancialCard';
import NewsCard from '@/components/cards/NewsCard';
import ScoreCard from '@/components/cards/ScoreCard';
import RecommendationCard from '@/components/cards/RecommendationCard';
import AgentCard from '@/components/cards/AgentCard';
import CommitteeDecisionCard from '@/components/cards/CommitteeDecisionCard';
import {
  mockCompanies,
  getFinancialMetrics,
  getNewsItems,
  getOverallScore,
  getRecommendation,
  getAgentAnalyses,
  getCommitteeDecision,
} from '@/lib/mockData';
import styles from './page.module.css';

interface ReportPageProps {
  params: Promise<{ ticker: string }>;
}

type TabKey = 'overview' | 'committee' | 'financials' | 'news';

export default function ReportPage({ params }: ReportPageProps) {
  const { ticker: rawTicker } = use(params);
  const ticker = rawTicker.toUpperCase();
  const [isLoading, setIsLoading] = useState(true);
  const [activeTab, setActiveTab] = useState<TabKey>('overview');

  // Simulate AI processing loading — reset whenever ticker changes
  useEffect(() => {
    const t = setTimeout(() => setIsLoading(false), 1800);
    return () => {
      clearTimeout(t);
      setIsLoading(true); // reset for next ticker navigation
    };
  }, [ticker]);

  // Get data — fallback for unknown tickers
  const fallbackTicker = mockCompanies[ticker] ? ticker : 'AAPL';
  const company = mockCompanies[ticker] ?? {
    ...mockCompanies.AAPL,
    ticker,
    name: `${ticker} Corporation`,
    description: 'A publicly traded company. Detailed financial data and analysis is available for this security.',
  };
  const financials        = getFinancialMetrics(fallbackTicker);
  const news              = getNewsItems(fallbackTicker);
  const score             = getOverallScore(fallbackTicker);
  const recommendation    = getRecommendation(fallbackTicker);
  const agents            = getAgentAnalyses(fallbackTicker);
  const committeeDecision = getCommitteeDecision(fallbackTicker);

  const tabs: { key: TabKey; label: string; icon: string }[] = [
    { key: 'overview',   label: 'Overview',   icon: '📋' },
    { key: 'committee',  label: 'AI Committee', icon: '🤖' },
    { key: 'financials', label: 'Financials',  icon: '📊' },
    { key: 'news',       label: `News (${news.length})`, icon: '📰' },
  ];

  return (
    <div className="page-content">
      <Navbar />

      {/* ── Topbar ──────────────────────────────── */}
      <div className={styles.topbar}>
        <div className={`container ${styles.topbarInner}`}>
          <nav className={styles.breadcrumb} aria-label="Breadcrumb">
            <Link href="/" className={styles.breadcrumbLink}>Home</Link>
            <span className={styles.breadcrumbSep}>›</span>
            <span className={styles.breadcrumbCurrent}>Report</span>
            <span className={styles.breadcrumbSep}>›</span>
            <span className={styles.breadcrumbTicker}>{ticker}</span>
          </nav>
          <div className={styles.searchMini}>
            <CompanySearch placeholder="Search another company..." />
          </div>
        </div>
      </div>

      {/* ── Loading ──────────────────────────────── */}
      {isLoading ? (
        <div className={`container ${styles.loadingContainer}`}>
          <LoadingAnimation
            message={`Running AI Committee Analysis for ${ticker}`}
            submessage="Financial Analyst, News Analyst, and Risk Analyst are processing the data..."
          />
        </div>
      ) : (
        <main className={`container ${styles.main}`}>

          {/* Company Summary */}
          <div className="animate-fade-in-up">
            <CompanySummaryCard company={company} />
          </div>

          {/* Tabs */}
          <div className={styles.tabs} role="tablist" aria-label="Report sections">
            {tabs.map((tab) => (
              <button
                key={tab.key}
                className={`${styles.tab} ${activeTab === tab.key ? styles.activeTab : ''}`}
                onClick={() => setActiveTab(tab.key)}
                role="tab"
                aria-selected={activeTab === tab.key}
                id={`tab-${tab.key}`}
              >
                <span className={styles.tabIcon}>{tab.icon}</span>
                {tab.label}
                {tab.key === 'committee' && (
                  <span className={styles.aiBadge}>AI</span>
                )}
              </button>
            ))}
          </div>

          {/* ── Overview Tab ──────────────────────── */}
          {activeTab === 'overview' && (
            <div className={styles.overviewGrid}>
              <div className={`${styles.spanFull} animate-fade-in-up`}>
                <ScoreCard data={score} />
              </div>
              <div className={`${styles.spanFull} animate-fade-in-up delay-100`}>
                <RecommendationCard data={recommendation} ticker={ticker} />
              </div>
            </div>
          )}

          {/* ── AI Committee Tab ─────────────────── */}
          {activeTab === 'committee' && (
            <div className={styles.committeeSection}>
              {/* Section header */}
              <div className={styles.committeeSectionHeader}>
                <div className={styles.committeeTitleRow}>
                  <div className={styles.aiPulse}>
                    <span className={styles.aiPulseDot} />
                    <span className={styles.aiPulseRing} />
                  </div>
                  <h2 className={styles.committeeTitle}>AI Investment Committee</h2>
                </div>
                <p className={styles.committeeSubtitle}>
                  Three specialized AI agents independently analyze {ticker} — then the Investment Committee Agent synthesizes their findings into a final verdict.
                </p>
              </div>

              {/* Pipeline diagram label */}
              <div className={styles.pipelineRow}>
                <div className={styles.pipelineStep}>
                  <span>📊</span> Financial Analyst
                </div>
                <div className={styles.pipelineArrow}>→</div>
                <div className={styles.pipelineStep}>
                  <span>📰</span> News Analyst
                </div>
                <div className={styles.pipelineArrow}>→</div>
                <div className={styles.pipelineStep}>
                  <span>🛡️</span> Risk Analyst
                </div>
                <div className={styles.pipelineArrow}>→</div>
                <div className={`${styles.pipelineStep} ${styles.pipelineStepFinal}`}>
                  <span>🏛️</span> Committee Decision
                </div>
              </div>

              {/* 3 agent cards in a grid */}
              <div className={styles.agentsGrid}>
                {agents.map((agent, i) => (
                  <AgentCard key={agent.agentId} agent={agent} index={i} />
                ))}
              </div>

              {/* Divider with label */}
              <div className={styles.committeeDivider}>
                <div className={styles.committeeDividerLine} />
                <span className={styles.committeeDividerLabel}>
                  🏛️ Investment Committee Final Verdict
                </span>
                <div className={styles.committeeDividerLine} />
              </div>

              {/* Committee decision card */}
              <div className="animate-fade-in-up delay-300">
                <CommitteeDecisionCard decision={committeeDecision} />
              </div>
            </div>
          )}

          {/* ── Financials Tab ────────────────────── */}
          {activeTab === 'financials' && (
            <div className={styles.financialsSection}>
              <div className={styles.financialsHeader}>
                <h2 className={styles.sectionTitle}>Key Financial Metrics</h2>
                <p className={styles.sectionSubtitle}>Trailing twelve months (TTM) data</p>
              </div>
              <div className={styles.financialsGrid}>
                {financials.map((metric, i) => (
                  <FinancialCard key={metric.label} metric={metric} animationDelay={i * 80} />
                ))}
              </div>
            </div>
          )}

          {/* ── News Tab ──────────────────────────── */}
          {activeTab === 'news' && (
            <div className={styles.newsSection}>
              <div className={styles.newsHeader}>
                <h2 className={styles.sectionTitle}>Latest News & Sentiment</h2>
                <div className={styles.sentimentSummary}>
                  {['positive', 'negative', 'neutral'].map((s) => {
                    const count = news.filter(n => n.sentiment === s).length;
                    const colors: Record<string, string> = { positive: '#10b981', negative: '#ef4444', neutral: '#f59e0b' };
                    return count > 0 ? (
                      <span
                        key={s}
                        className={styles.sentimentChip}
                        style={{ color: colors[s], background: `${colors[s]}18` }}
                      >
                        {count} {s}
                      </span>
                    ) : null;
                  })}
                </div>
              </div>
              <div className={styles.newsList}>
                {news.map((item, i) => (
                  <NewsCard key={item.id} news={item} index={i} />
                ))}
              </div>
            </div>
          )}

          {/* Disclaimer */}
          <div className={styles.disclaimer}>
            <span className={styles.disclaimerIcon}>ℹ</span>
            This report is generated for informational purposes only and does not constitute financial advice.
            All analysis is powered by mock data. Always conduct your own due diligence before making investment decisions.
          </div>
        </main>
      )}
    </div>
  );
}
