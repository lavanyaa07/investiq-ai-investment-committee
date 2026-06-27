'use client';

import { useEffect, useState } from 'react';
import { CommitteeDecision, InvestmentAction, AgentType } from '@/types';
import styles from './CommitteeDecisionCard.module.css';

interface CommitteeDecisionCardProps {
  decision: CommitteeDecision;
}

const actionConfig: Record<InvestmentAction, {
  color: string; bg: string; border: string; glow: string; label: string; icon: string; desc: string;
}> = {
  INVEST:    { color: '#10b981', bg: 'rgba(16,185,129,0.1)',  border: 'rgba(16,185,129,0.3)',  glow: 'rgba(16,185,129,0.12)',  label: 'INVEST',    icon: '↑', desc: 'Strong conviction buy' },
  WATCHLIST: { color: '#f59e0b', bg: 'rgba(245,158,11,0.1)', border: 'rgba(245,158,11,0.3)', glow: 'rgba(245,158,11,0.1)', label: 'WATCHLIST', icon: '→', desc: 'Monitor for entry point' },
  PASS:      { color: '#ef4444', bg: 'rgba(239,68,68,0.1)',  border: 'rgba(239,68,68,0.3)',  glow: 'rgba(239,68,68,0.08)',  label: 'PASS',      icon: '↓', desc: 'Avoid at current levels' },
};

const agentMeta: Record<AgentType, { name: string; icon: string; color: string }> = {
  financial: { name: 'Financial Analyst', icon: '📊', color: '#6366f1' },
  news:      { name: 'News Analyst',      icon: '📰', color: '#06b6d4' },
  risk:      { name: 'Risk Analyst',      icon: '🛡️', color: '#f59e0b' },
  committee: { name: 'Committee Chair',  icon: '🏛️', color: '#8b5cf6' },
};

export default function CommitteeDecisionCard({ decision }: CommitteeDecisionCardProps) {
  const [animated, setAnimated] = useState(false);
  const rec = actionConfig[decision.finalRecommendation];

  useEffect(() => {
    const t = setTimeout(() => setAnimated(true), 300);
    return () => clearTimeout(t);
  }, []);

  return (
    <div className={`${styles.card}`} id="committee-decision-card">
      {/* Ambient background */}
      <div className={styles.ambientBg} style={{ background: `radial-gradient(ellipse 80% 60% at 50% 0%, ${rec.glow} 0%, transparent 70%)` }} />

      <div className={styles.inner}>
        {/* Header with agent icon */}
        <div className={styles.header}>
          <div className={styles.agentBadge}>
            <div className={styles.agentIconRing}>
              <span className={styles.agentIcon}>🏛️</span>
            </div>
            <div className={styles.agentLabel}>
              <span className={styles.agentTitle}>Investment Committee Agent</span>
              <span className={styles.agentSubtitle}>Synthesizing all analyst outputs</span>
            </div>
          </div>

          {/* Final verdict */}
          <div className={styles.verdictBlock}>
            <div
              className={styles.verdictBadge}
              style={{ color: rec.color, background: rec.bg, borderColor: rec.border, boxShadow: `0 4px 20px ${rec.glow}` }}
              id="committee-final-verdict"
            >
              <span className={styles.verdictIcon}>{rec.icon}</span>
              {rec.label}
            </div>
            <span className={styles.verdictDesc} style={{ color: rec.color }}>{rec.desc}</span>
          </div>
        </div>

        {/* Confidence ring + vote breakdown */}
        <div className={styles.metricsStrip}>
          {/* SVG confidence gauge */}
          <div className={styles.gaugeWrap}>
            {(() => {
              const r = 32;
              const circ = 2 * Math.PI * r;
              const offset = circ * (1 - decision.confidence / 100);
              return (
                <svg width="80" height="80" viewBox="0 0 80 80">
                  <circle cx="40" cy="40" r={r} fill="none" stroke="rgba(255,255,255,0.05)" strokeWidth="7" />
                  <circle
                    cx="40" cy="40" r={r}
                    fill="none"
                    stroke={rec.color}
                    strokeWidth="7"
                    strokeLinecap="round"
                    strokeDasharray={circ}
                    strokeDashoffset={animated ? offset : circ}
                    style={{
                      transform: 'rotate(-90deg)',
                      transformOrigin: 'center',
                      transition: 'stroke-dashoffset 1.2s cubic-bezier(0.4,0,0.2,1)',
                      filter: `drop-shadow(0 0 6px ${rec.color}80)`,
                    }}
                  />
                  <text x="40" y="36" textAnchor="middle" fill={rec.color} fontSize="16" fontWeight="800" fontFamily="Inter, sans-serif">
                    {decision.confidence}
                  </text>
                  <text x="40" y="50" textAnchor="middle" fill="rgba(255,255,255,0.3)" fontSize="9" fontFamily="Inter, sans-serif">
                    CONFIDENCE
                  </text>
                </svg>
              );
            })()}
          </div>

          {/* Agent votes */}
          <div className={styles.votesList}>
            <div className={styles.votesTitle}>Agent Votes</div>
            {decision.agentVotes.map((vote) => {
              const meta = agentMeta[vote.agentId];
              const voteRec = actionConfig[vote.vote];
              return (
                <div key={vote.agentId} className={styles.voteRow}>
                  <div className={styles.voteAgent}>
                    <span className={styles.voteAgentIcon} style={{ color: meta.color }}>{meta.icon}</span>
                    <span className={styles.voteAgentName}>{meta.name}</span>
                    <span className={styles.voteWeight}>({vote.weight}% weight)</span>
                  </div>
                  <span
                    className={styles.voteLabel}
                    style={{ color: voteRec.color, background: voteRec.bg, borderColor: voteRec.border }}
                  >
                    {voteRec.icon} {vote.vote}
                  </span>
                </div>
              );
            })}
          </div>
        </div>

        <div className={styles.divider} />

        {/* Consensus summary */}
        <div className={styles.summarySection}>
          <div className={styles.sectionLabel}>
            <span className={styles.sectionLabelIcon}>🧠</span>
            Committee Summary
          </div>
          <p className={styles.summaryText}>{decision.consensusSummary}</p>
        </div>

        {/* Key factors */}
        <div className={styles.factorsSection}>
          <div className={styles.sectionLabel}>
            <span className={styles.sectionLabelIcon}>⚡</span>
            Key Decision Factors
          </div>
          <div className={styles.factorsList}>
            {decision.keyFactors.map((factor, i) => (
              <div
                key={i}
                className={styles.factorItem}
                style={{ animationDelay: `${i * 60}ms` }}
              >
                <div className={styles.factorDot} style={{ background: rec.color }} />
                <span className={styles.factorText}>{factor}</span>
              </div>
            ))}
          </div>
        </div>

        {/* Dissent note */}
        {decision.dissent && (
          <div className={styles.dissentBox}>
            <span className={styles.dissentIcon}>📌</span>
            <div>
              <div className={styles.dissentTitle}>Dissenting Note</div>
              <p className={styles.dissentText}>{decision.dissent}</p>
            </div>
          </div>
        )}

        {/* Footer */}
        <div className={styles.cardFooter}>
          <span className={styles.meetingDate}>📅 Committee meeting: {decision.meetingDate}</span>
          <span className={styles.disclaimer}>Not financial advice · Mock data only</span>
        </div>
      </div>
    </div>
  );
}
